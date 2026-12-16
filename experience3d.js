/**
 * "In the Dark, Together" — Seamless Continuous 3D Experience (680 x 1030)
 * One unbroken 3rd-person journey:
 *   Larva drifting in the abyss → lands a distance from the hydrothermal vent →
 *   crawls into the mixing zone to absorb H2S (visible violet sulfur streams curving
 *   into the gills → glowing golden throat gland & rising sugar motes!) →
 *   grows from scaleless young snail into iron-scaled adult →
 *   fends off 3D vent crab & venomous Phymorhynchus snail →
 *   quiet evolutionary reveal → deep-sea mining shuts down the vent.
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const W = 680;
const H = 1030;

// DOM references
const mount = document.getElementById("threeMount");
const hudTop = document.getElementById("hudTop");
const lifeFormPill = document.getElementById("lifeFormPill");
const stageProgressFill = document.getElementById("stageProgressFill");
const narrativeLayer = document.querySelector(".narrative-layer");
const narrativeKicker = document.getElementById("narrativeKicker");
const narrativeLine = document.getElementById("narrativeLine");
const narrativeSub = document.getElementById("narrativeSub");
const bioHud = document.getElementById("bioHud");
const bioDot = document.getElementById("bioDot");
const bioState = document.getElementById("bioState");
const bioBarFill = document.getElementById("bioBarFill");
const bioSub = document.getElementById("bioSub");
const promptPill = document.getElementById("promptPill");
const promptText = document.getElementById("promptText");
const dangerVignette = document.getElementById("dangerVignette");
const titleScreen = document.getElementById("titleScreen");
const deathScreen = document.getElementById("deathScreen");
const deathCauseTag = document.getElementById("deathCauseTag");
const deathTitle = document.getElementById("deathTitle");
const deathDesc = document.getElementById("deathDesc");
const endingScreen = document.getElementById("endingScreen");
const startBtn = document.getElementById("startBtn");
const retryBtn = document.getElementById("retryBtn");
const restartTopBtn = document.getElementById("restartTopBtn");
const leaveLightBtn = document.getElementById("leaveLightBtn");
const lightCounter = document.getElementById("lightCounter");
const replayBtn = document.getElementById("replayBtn");
const soundToggle = document.getElementById("soundToggle");
const scienceBtn = document.getElementById("scienceBtn");
const scienceDialog = document.getElementById("scienceDialog");
const closeScienceBtn = document.getElementById("closeScienceBtn");

const audio = new window.AbyssAudio();

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

// --- THREE.JS SCENE ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030711);
scene.fog = new THREE.FogExp2(0x040915, 0.034);

const camera = new THREE.PerspectiveCamera(54, W / H, 0.1, 140);
camera.position.set(0, 4, 14);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(W, H, false);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
mount.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0x2b4f78, 0x05080f, 0.58));

const rimLight = new THREE.DirectionalLight(0x6bb8e8, 0.72);
rimLight.position.set(10, 18, 12);
scene.add(rimLight);

const ventPointLight = new THREE.PointLight(0xff8c3b, 9.5, 28, 1.45);
ventPointLight.position.set(0, 4.2, -10);
scene.add(ventPointLight);

const sulfurGlowLight = new THREE.PointLight(0xb05cff, 5.2, 24, 1.5);
sulfurGlowLight.position.set(0, 6.2, -10);
scene.add(sulfurGlowLight);

// --- 3D VOLCANIC SEAFLOOR & HYDROTHERMAL VENT ---
const VENT_POS = new THREE.Vector3(0, 0, -10);

function getTerrainHeight(x, z) {
  const dVent = Math.hypot(x - VENT_POS.x, z - VENT_POS.z);
  const mound = Math.max(0, 1 - dVent / 11) * 1.15;
  const wave = Math.sin(x * 0.25) * Math.cos(z * 0.25) * 0.32 + Math.sin(x * 0.6 + z * 0.4) * 0.12;
  return mound + wave;
}

const floorGeo = new THREE.PlaneGeometry(76, 76, 68, 68);
floorGeo.rotateX(-Math.PI / 2);
const posAttr = floorGeo.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  posAttr.setY(i, getTerrainHeight(posAttr.getX(i), posAttr.getZ(i)));
}
floorGeo.computeVertexNormals();

const seafloor = new THREE.Mesh(
  floorGeo,
  new THREE.MeshStandardMaterial({
    color: 0x101826,
    roughness: 0.92,
    metalness: 0.15,
    flatShading: true,
  })
);
scene.add(seafloor);

// Scattered basalt rocks
const rockMat = new THREE.MeshStandardMaterial({
  color: 0x161f30,
  roughness: 0.88,
  metalness: 0.2,
  flatShading: true,
});
for (let i = 0; i < 28; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 6.2 + Math.random() * 17;
  const rx = VENT_POS.x + Math.cos(angle) * radius;
  const rz = VENT_POS.z + Math.sin(angle) * radius;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + Math.random() * 0.85, 0), rockMat);
  rock.position.set(rx, getTerrainHeight(rx, rz) + 0.1, rz);
  rock.scale.set(1.2, 0.55 + Math.random() * 0.45, 1.0);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  scene.add(rock);
}

// Hydrothermal Vent Chimney
const ventGroup = new THREE.Group();
ventGroup.position.copy(VENT_POS);
scene.add(ventGroup);

const chimneyMat = new THREE.MeshStandardMaterial({
  color: 0x1c1e2a,
  roughness: 0.84,
  metalness: 0.36,
  flatShading: true,
});
const mainChimney = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 2.35, 5.2, 10, 6), chimneyMat);
mainChimney.position.y = 2.6;
ventGroup.add(mainChimney);

const sideSpire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.15, 3.2, 8), chimneyMat);
sideSpire1.position.set(-1.35, 1.6, 0.6);
sideSpire1.rotation.z = 0.12;
ventGroup.add(sideSpire1);

const sideSpire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.0, 2.5, 8), chimneyMat);
sideSpire2.position.set(1.2, 1.25, -0.5);
sideSpire2.rotation.z = -0.14;
ventGroup.add(sideSpire2);

const orificeMat = new THREE.MeshBasicMaterial({ color: 0xff8a3c });
const orifice = new THREE.Mesh(new THREE.CircleGeometry(0.64, 16), orificeMat);
orifice.rotation.x = -Math.PI / 2;
orifice.position.y = 5.22;
ventGroup.add(orifice);

// Seafloor Mixing Zone Ring (Golden = sulfur + oxygen sweet spot; Red = scorching chimney core)
const mixingRingGeo = new THREE.RingGeometry(3.2, 6.4, 52);
mixingRingGeo.rotateX(-Math.PI / 2);
const mixingRingMat = new THREE.MeshBasicMaterial({
  color: 0xf5b95b,
  transparent: true,
  opacity: 0.16,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const mixingRing = new THREE.Mesh(mixingRingGeo, mixingRingMat);
mixingRing.position.set(VENT_POS.x, 0.72, VENT_POS.z);
scene.add(mixingRing);

const hotCoreGeo = new THREE.RingGeometry(1.9, 3.1, 36);
hotCoreGeo.rotateX(-Math.PI / 2);
const hotCoreMat = new THREE.MeshBasicMaterial({
  color: 0xf87171,
  transparent: true,
  opacity: 0.14,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const hotCoreRing = new THREE.Mesh(hotCoreGeo, hotCoreMat);
hotCoreRing.position.set(VENT_POS.x, 0.92, VENT_POS.z);
scene.add(hotCoreRing);

// --- SOFT PARTICLE TEXTURES ---
function createSoftParticleTexture(innerColor, midColor) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext("2d");
  const g = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.5, midColor);
  g.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const plumeTex = createSoftParticleTexture("rgba(195,130,255,0.7)", "rgba(95,62,135,0.22)");
const sulfurWispTex = createSoftParticleTexture("rgba(218,150,255,0.95)", "rgba(168,85,247,0.35)");
const o2WispTex = createSoftParticleTexture("rgba(125,228,255,0.95)", "rgba(56,189,248,0.28)");
const sugarGoldTex = createSoftParticleTexture("rgba(255,232,155,0.98)", "rgba(245,175,65,0.35)");
const heatEmberTex = createSoftParticleTexture("rgba(255,120,75,0.95)", "rgba(239,68,68,0.3)");

// Rising Hydrothermal Plume Sprites
const plumeSprites = [];
for (let i = 0; i < 44; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: plumeTex,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.userData = {
    age: Math.random() * 4,
    maxAge: 3.2 + Math.random() * 2.2,
    driftX: (Math.random() - 0.5) * 0.9,
    driftZ: (Math.random() - 0.5) * 0.9,
    speedY: 1.5 + Math.random() * 1.4,
  };
  scene.add(sp);
  plumeSprites.push(sp);
}

// --- 3D FEEDING VFX: SULFUR (H2S) & O2 CURVING INTO GILLS → GOLDEN SUGAR RISING FROM THROAT GLAND! ---
const sulfurFeedWisps = [];
for (let i = 0; i < 26; i++) {
  const isO2 = i % 3 === 0;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: isO2 ? o2WispTex : sulfurWispTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.userData = {
    t: i / 26,
    isO2,
    arcSide: (Math.random() - 0.5) * 2.2,
    arcHeight: 0.7 + Math.random() * 1.6,
    speed: 0.55 + Math.random() * 0.35,
  };
  scene.add(sp);
  sulfurFeedWisps.push(sp);
}

const sugarMotes = [];
for (let i = 0; i < 20; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sugarGoldTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.userData = {
    t: i / 20,
    angle: Math.random() * Math.PI * 2,
    radius: 0.25 + Math.random() * 0.65,
    speed: 0.5 + Math.random() * 0.4,
  };
  scene.add(sp);
  sugarMotes.push(sp);
}

const heatEmbers = [];
for (let i = 0; i < 14; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: heatEmberTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.userData = { t: i / 14, angle: Math.random() * Math.PI * 2 };
  scene.add(sp);
  heatEmbers.push(sp);
}

// Soft golden feeding ripple ring beneath the snail when actively absorbing H2S
const feedRippleGeo = new THREE.RingGeometry(0.65, 1.35, 32);
feedRippleGeo.rotateX(-Math.PI / 2);
const feedRippleMat = new THREE.MeshBasicMaterial({
  color: 0xf5b95b,
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const feedRipple = new THREE.Mesh(feedRippleGeo, feedRippleMat);
scene.add(feedRipple);

// Ambient marine snow
const snowCount = 250;
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 48;
  snowPos[i * 3 + 1] = Math.random() * 24;
  snowPos[i * 3 + 2] = (Math.random() - 0.5) * 48 - 6;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
scene.add(
  new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xaad4f5, size: 0.14, transparent: true, opacity: 0.42 })
  )
);

// --- 3D PLAYER MODEL: LARVA → SCALELESS YOUNG SNAIL → IRON-SCALED ADULT ---
const playerGroup = new THREE.Group();
scene.add(playerGroup);

// 1) Larva
const larvaGroup = new THREE.Group();
playerGroup.add(larvaGroup);

const larvaShell = new THREE.Mesh(
  new THREE.SphereGeometry(0.36, 18, 16),
  new THREE.MeshPhysicalMaterial({
    color: 0xcbeeff,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.54,
  })
);
larvaShell.scale.set(0.85, 0.72, 1.15);
larvaGroup.add(larvaShell);

larvaGroup.add(
  new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xf5b95b })
  )
);
larvaGroup.add(new THREE.PointLight(0x88d8ff, 1.8, 6));

// 2) Snail
const snailGroup = new THREE.Group();
playerGroup.add(snailGroup);

const footMat = new THREE.MeshStandardMaterial({ color: 0xb97c68, roughness: 0.75, metalness: 0.05 });
const footMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 0.95, 8, 16), footMat);
footMesh.rotation.x = Math.PI / 2;
footMesh.scale.set(1.05, 1.0, 0.48);
footMesh.position.set(0, 0.22, 0.1);
snailGroup.add(footMesh);

const tentacleGeo = new THREE.ConeGeometry(0.05, 0.42, 8);
tentacleGeo.rotateX(-Math.PI * 0.42);
const tentacleL = new THREE.Mesh(tentacleGeo, footMat);
tentacleL.position.set(-0.2, 0.32, -0.78);
tentacleL.rotation.y = 0.25;
snailGroup.add(tentacleL);

const tentacleR = new THREE.Mesh(tentacleGeo, footMat);
tentacleR.position.set(0.2, 0.32, -0.78);
tentacleR.rotation.y = -0.25;
snailGroup.add(tentacleR);

// Visible Bioluminescent Throat-Gland Glow (pulses gold when converting H2S -> sugar!)
const throatGlowMat = new THREE.MeshBasicMaterial({
  color: 0xf5b95b,
  transparent: true,
  opacity: 0.45,
});
const throatGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), throatGlowMat);
throatGlowMesh.scale.set(1.0, 0.65, 1.2);
throatGlowMesh.position.set(0, 0.44, -0.28);
snailGroup.add(throatGlowMesh);

const snailGlowLight = new THREE.PointLight(0xf5b95b, 2.4, 8.0);
snailGlowLight.position.set(0, 0.75, -0.2);
snailGroup.add(snailGlowLight);

// Coiled Shell
const shellGroup = new THREE.Group();
shellGroup.position.set(0, 0.72, 0.15);
snailGroup.add(shellGroup);

const shellMat = new THREE.MeshStandardMaterial({ color: 0xcabaa5, roughness: 0.65, metalness: 0.1 });
const shellMain = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 20), shellMat);
shellMain.scale.set(0.92, 0.85, 1.08);
shellGroup.add(shellMain);

const shellWhorl1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.24, 12, 24), shellMat);
shellWhorl1.position.set(0.24, 0.12, 0.18);
shellWhorl1.rotation.set(0.35, 0.9, 0.2);
shellGroup.add(shellWhorl1);

const shellApex = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.56, 14), shellMat);
shellApex.position.set(0.54, 0.18, 0.26);
shellApex.rotation.z = -1.25;
shellGroup.add(shellApex);

// 36 Overlapping Foot Scales — HIDDEN while young, EMERGE ONLY when reaching adult!
const scalesGroup = new THREE.Group();
snailGroup.add(scalesGroup);

const scaleMat = new THREE.MeshStandardMaterial({ color: 0xd8cec0, roughness: 0.55, metalness: 0.15 });
const scaleMeshes = [];
const scaleGeo = new THREE.BoxGeometry(0.16, 0.24, 0.06);
for (const side of [-1, 1]) {
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(scaleGeo, scaleMat);
      const t = i / 8;
      const baseX = side * (0.44 + row * 0.08) * (0.75 + Math.sin(t * Math.PI) * 0.35);
      const baseY = 0.18 + row * 0.14;
      const baseZ = lerp(-0.62, 0.72, t);
      m.position.set(baseX, baseY, baseZ);
      m.rotation.set(0.25, side * (0.4 + (t - 0.5) * 0.5), -side * 0.45);
      m.userData = {
        side,
        basePos: new THREE.Vector3(baseX, baseY, baseZ),
        baseRot: m.rotation.clone(),
        order: i / 9 + row * 0.15,
      };
      m.scale.setScalar(0.0001);
      scalesGroup.add(m);
      scaleMeshes.push(m);
    }
  }
}

const shieldDomeMat = new THREE.MeshBasicMaterial({
  color: 0x9bd4ff,
  transparent: true,
  opacity: 0,
  wireframe: true,
});
const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), shieldDomeMat);
shieldDome.position.set(0, 0.55, 0);
snailGroup.add(shieldDome);

// --- 3D PREDATORS & MINING COLLECTOR ---
const crabGroup = new THREE.Group();
crabGroup.visible = false;
scene.add(crabGroup);
const crabMat = new THREE.MeshStandardMaterial({ color: 0xdcd5c9, roughness: 0.6, metalness: 0.05 });
const crabBody = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), crabMat);
crabBody.scale.set(1.25, 0.52, 0.95);
crabBody.position.y = 0.65;
crabGroup.add(crabBody);
for (const s of [-1, 1]) {
  const claw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 1.35), crabMat);
  claw.position.set(s * 0.9, 0.55, 0.95);
  claw.rotation.y = -s * 0.35;
  crabGroup.add(claw);
  for (let l = 0; l < 3; l++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 1.3, 6), crabMat);
    leg.position.set(s * 1.15, 0.38, -0.35 + l * 0.35);
    leg.rotation.z = s * 0.95;
    crabGroup.add(leg);
  }
}

const venomGroup = new THREE.Group();
venomGroup.visible = false;
scene.add(venomGroup);
const venomShell = new THREE.Mesh(
  new THREE.ConeGeometry(0.65, 1.8, 14),
  new THREE.MeshStandardMaterial({ color: 0x8e839e, roughness: 0.55 })
);
venomShell.rotation.x = -Math.PI * 0.42;
venomShell.position.set(0, 0.75, -0.4);
venomGroup.add(venomShell);
const proboscis = new THREE.Mesh(
  new THREE.CylinderGeometry(0.06, 0.09, 1.4, 8),
  new THREE.MeshBasicMaterial({ color: 0x7ee8ff })
);
proboscis.rotation.x = Math.PI / 2;
proboscis.position.set(0, 0.5, 0.85);
venomGroup.add(proboscis);

const miningGroup = new THREE.Group();
miningGroup.visible = false;
scene.add(miningGroup);
miningGroup.add(
  new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.6, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.7, metalness: 0.65 })
  )
);
const beamMat = new THREE.MeshBasicMaterial({
  color: 0x99d6ff,
  transparent: true,
  opacity: 0.08,
  side: THREE.DoubleSide,
  depthWrite: false,
});
for (const bx of [-2.1, 2.1]) {
  const beam = new THREE.Mesh(new THREE.ConeGeometry(3.2, 12, 18, 1, true), beamMat);
  beam.position.set(bx, -6.5, 0.5);
  miningGroup.add(beam);
}

const sparkSprites = [];
function spawn3DSparks(origin, colorHex = 0xffd67a) {
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sugarGoldTex,
        color: colorHex,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.position.copy(origin);
    sp.scale.setScalar(0.32);
    sp.userData = {
      vel: new THREE.Vector3((Math.random() - 0.5) * 6, 1.5 + Math.random() * 4, (Math.random() - 0.5) * 6),
      life: 0.65,
    };
    scene.add(sp);
    sparkSprites.push(sp);
  }
}

// --- CONTINUOUS EXPERIENCE STATE (ONE UNBROKEN JOURNEY) ---
const state = {
  // Continuous flow mode: title -> playing -> ending
  mode: "title",
  // Organic internal milestone (never snaps/teleports the player!):
  // "larva" -> "young" -> "adult_predators" -> "reveal" -> "threat"
  phase: "larva",
  phaseTime: 0,
  totalTime: 0,

  pos: new THREE.Vector3(0, 8.2, 11.5),
  heading: 0,
  keys: {},
  pointerDown: false,
  dragStart: new THREE.Vector2(0, 0),
  dragCurrent: new THREE.Vector2(0, 0),

  // Continuous biological maturity (0.0 -> 1.0 drives young -> adult scales smoothly!)
  maturity: 0, // 0..0.42 = soft young snail (NO scales); 0.42..1.0 = adult scales emerge & turn black-metallic!
  symbiosis: 0.15,
  vitality: 1,
  heatDamage: 0,
  isDead: false,
  shield: 0,
  ventPower: 1,
  zoneStatus: "cold",
  isFeeding: false,

  // Predator encounter state (happens organically once maturity === 1)
  predatorStep: 0,
  predatorTimer: 0,
  threatStep: 0,

  // Audio pacing
  lastBeat: 0,
  lastChime: 0,
  lightsAdded: 0,
};

const camPosTarget = new THREE.Vector3(0, 4, 14);
const camLookTarget = new THREE.Vector3(0, 1, 0);

function setNarrative(kicker, line, sub = "") {
  narrativeKicker.textContent = kicker;
  narrativeLine.textContent = line;
  narrativeSub.textContent = sub;
  narrativeLayer.classList.toggle("is-visible", Boolean(line || kicker));
}

function setPrompt(text, visible = true) {
  promptText.textContent = text;
  promptPill.classList.toggle("is-visible", visible);
}

function updateBioHud(statusText, pct, subText, colorHex) {
  bioState.textContent = statusText;
  bioState.style.color = colorHex;
  bioDot.style.background = colorHex;
  bioDot.style.boxShadow = `0 0 10px ${colorHex}`;
  bioBarFill.style.width = `${clamp(pct * 100, 4, 100)}%`;
  bioSub.textContent = subText;
}

function startContinuousJourney() {
  state.mode = "playing";
  state.phase = "larva";
  state.phaseTime = 0;
  state.isDead = false;
  state.vitality = 1;
  state.heatDamage = 0;
  state.maturity = 0;
  state.symbiosis = 0.12;
  state.shield = 0;
  state.ventPower = 1;
  state.predatorStep = 0;
  state.predatorTimer = 0;
  state.threatStep = 0;
  scene.fog.density = 0.034;

  // Start as tiny larva drifting a distance away from the glowing vent
  state.pos.set(0, 7.6, 10.5);
  state.heading = 0;

  larvaGroup.visible = true;
  snailGroup.visible = false;
  crabGroup.visible = false;
  venomGroup.visible = false;
  miningGroup.visible = false;

  titleScreen.classList.remove("is-visible");
  endingScreen.classList.remove("is-visible");
  deathScreen.classList.remove("is-visible");
  dangerVignette.style.opacity = "0";
  hudTop.classList.add("is-visible");
  bioHud.classList.add("is-visible");
  lifeFormPill.textContent = "LARVA";

  setNarrative(
    "2,400M BELOW THE SUN",
    "Tiny and unprotected in total darkness.",
    "Follow the faint violet sulfur plume rising from the hydrothermal vent ahead."
  );
  setPrompt("Drag (or WASD / ↑) to swim toward the vent", true);
  updateBioHud("Drifting Larva", 0.08, "Follow the warm hydrothermal plume to settle", "#7ee8ff");
  audio.setAtmosphere("default");
}

function retryCurrentPhase() {
  state.isDead = false;
  state.vitality = 1;
  state.heatDamage = 0;
  state.shield = 0;
  dangerVignette.style.opacity = "0";
  deathScreen.classList.remove("is-visible");
  crabGroup.visible = false;
  venomGroup.visible = false;

  if (state.phase === "young") {
    // Respawn gently at a safe distance from the vent so they can crawl back in
    state.pos.set(1.2, getTerrainHeight(1.2, 0.8), 0.8);
    state.heading = 0;
    setPrompt("Crawl into the golden mixing zone — not too close, not too far", true);
  } else if (state.phase === "adult_predators") {
    state.predatorStep = 0;
    state.predatorTimer = 0;
    state.pos.set(0, getTerrainHeight(0, -5.0), -5.0);
    setPrompt("Hold screen (or Space) before the predator strikes!", true);
  }
}

function triggerDeath(causeTag, title, desc) {
  if (state.isDead) return;
  state.isDead = true;
  state.vitality = 0;
  dangerVignette.style.opacity = "0.78";
  deathCauseTag.textContent = causeTag;
  deathTitle.textContent = title;
  deathDesc.textContent = desc;
  deathScreen.classList.add("is-visible");
  setPrompt("", false);
  audio.playWarningPulse();
}

// --- INPUT HANDLING ---
const domCanvas = renderer.domElement;
domCanvas.addEventListener("pointerdown", (e) => {
  audio.init();
  domCanvas.setPointerCapture(e.pointerId);
  state.pointerDown = true;
  state.dragStart.set(e.clientX, e.clientY);
  state.dragCurrent.set(e.clientX, e.clientY);
});
domCanvas.addEventListener("pointermove", (e) => {
  if (!state.pointerDown) return;
  state.dragCurrent.set(e.clientX, e.clientY);
});
const releasePointer = () => {
  state.pointerDown = false;
};
domCanvas.addEventListener("pointerup", releasePointer);
domCanvas.addEventListener("pointercancel", releasePointer);

window.addEventListener("keydown", (e) => {
  state.keys[e.code] = true;
});
window.addEventListener("keyup", (e) => {
  state.keys[e.code] = false;
});

startBtn.addEventListener("click", () => {
  audio.init();
  audio.playHeartbeat(0.75);
  startContinuousJourney();
});
retryBtn.addEventListener("click", () => {
  audio.init();
  retryCurrentPhase();
});
restartTopBtn.addEventListener("click", () => {
  audio.init();
  startContinuousJourney();
});
replayBtn.addEventListener("click", () => {
  audio.init();
  startContinuousJourney();
});

leaveLightBtn.addEventListener("click", () => {
  audio.init();
  audio.playLightStar();
  state.lightsAdded += 1;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sugarGoldTex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sp.position.set((Math.random() - 0.5) * 14, 1.5 + Math.random() * 10, -4 + (Math.random() - 0.5) * 10);
  sp.scale.setScalar(0.8 + Math.random() * 0.5);
  scene.add(sp);
  lightCounter.textContent =
    state.lightsAdded === 1
      ? "1 glowing microbe released into the dark — now you know its name."
      : `${state.lightsAdded} glowing microbes released into the dark.`;
});

soundToggle.addEventListener("click", () => {
  audio.init();
  const next = !audio.enabled;
  audio.setEnabled(next);
  soundToggle.setAttribute("aria-pressed", String(next));
  soundToggle.querySelector(".sound-label").textContent = next ? "Sound: On" : "Sound: Off";
});

scienceBtn.addEventListener("click", () => scienceDialog.showModal());
closeScienceBtn.addEventListener("click", () => scienceDialog.close());
scienceDialog.addEventListener("click", (e) => {
  if (e.target === scienceDialog) scienceDialog.close();
});

function getSteerVector() {
  let sx = 0;
  let sy = 0;
  if (state.keys.KeyA || state.keys.ArrowLeft) sx -= 1;
  if (state.keys.KeyD || state.keys.ArrowRight) sx += 1;
  if (state.keys.KeyW || state.keys.ArrowUp) sy += 1;
  if (state.keys.KeyS || state.keys.ArrowDown) sy -= 1;

  if (state.pointerDown) {
    const dx = state.dragCurrent.x - state.dragStart.x;
    const dy = state.dragStart.y - state.dragCurrent.y;
    if (Math.hypot(dx, dy) > 12) {
      sx = clamp(dx / 65, -1, 1);
      sy = clamp(dy / 65, -1, 1);
    }
  }
  return { sx, sy };
}

function isShieldHeld() {
  if (state.maturity < 0.72) return false; // Can ONLY shield once adult scales have grown!
  if (state.keys.Space) return true;
  if (state.pointerDown) {
    return state.dragCurrent.distanceTo(state.dragStart) < 22;
  }
  return false;
}

function movePlayerOnSeafloor(dt, speed = 3.2) {
  const { sx, sy } = getSteerVector();
  if (Math.hypot(sx, sy) > 0.08) {
    const targetHeading = Math.atan2(-sx, sy);
    let diff = targetHeading - state.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.heading += diff * Math.min(1, dt * 6);
  }
  state.pos.x = clamp(state.pos.x + sx * speed * dt, -14, 14);
  state.pos.z = clamp(state.pos.z - sy * speed * dt, -17, 10);

  const dx = state.pos.x - VENT_POS.x;
  const dz = state.pos.z - VENT_POS.z;
  const d = Math.hypot(dx, dz);
  if (d < 2.2) {
    const push = 2.2 / Math.max(d, 0.001);
    state.pos.x = VENT_POS.x + dx * push;
    state.pos.z = VENT_POS.z + dz * push;
  }
  state.pos.y = getTerrainHeight(state.pos.x, state.pos.z);
}

function evaluateVentZone() {
  const d = Math.hypot(state.pos.x - VENT_POS.x, state.pos.z - VENT_POS.z);
  if (state.ventPower < 0.25) state.zoneStatus = "dead";
  else if (d < 3.15) state.zoneStatus = "hot";
  else if (d <= 6.45) state.zoneStatus = "sweet";
  else state.zoneStatus = "cold";
}

function updateThirdPersonCam(backDist = 5.6, heightOffset = 3.0) {
  camPosTarget.set(state.pos.x * 0.85, state.pos.y + heightOffset, state.pos.z + backDist);
  camLookTarget.set(lerp(state.pos.x, VENT_POS.x, 0.26), state.pos.y + 1.05, state.pos.z - 4.0);
}

// --- MAIN CONTINUOUS UPDATE ---
function update(dt) {
  state.totalTime += dt;
  state.phaseTime += dt;

  // Hydrothermal plume
  for (const sp of plumeSprites) {
    sp.userData.age += dt;
    if (sp.userData.age >= sp.userData.maxAge) {
      sp.userData.age = 0;
      sp.position.set(
        VENT_POS.x + (Math.random() - 0.5) * 0.7,
        5.1,
        VENT_POS.z + (Math.random() - 0.5) * 0.7
      );
    }
    const t = sp.userData.age / sp.userData.maxAge;
    sp.position.y += sp.userData.speedY * dt * (0.25 + 0.75 * state.ventPower);
    sp.position.x += sp.userData.driftX * dt;
    sp.position.z += sp.userData.driftZ * dt;
    const size = lerp(1.1, 5.4, t);
    sp.scale.set(size, size, 1);
    sp.material.opacity = Math.sin(t * Math.PI) * 0.34 * state.ventPower;
  }

  // Vent lights & rings
  ventPointLight.intensity = 9.5 * state.ventPower * (0.9 + 0.1 * Math.sin(state.totalTime * 5));
  sulfurGlowLight.intensity = 5.2 * state.ventPower;
  orificeMat.color.setRGB(state.ventPower, 0.54 * state.ventPower, 0.24 * state.ventPower);
  mixingRingMat.opacity = state.mode === "playing" ? 0.17 * state.ventPower : 0.06 * state.ventPower;
  hotCoreMat.opacity = state.mode === "playing" && state.phase === "young" ? 0.16 * state.ventPower : 0;

  // Sparks
  for (let i = sparkSprites.length - 1; i >= 0; i--) {
    const sp = sparkSprites[i];
    sp.userData.life -= dt;
    sp.position.addScaledVector(sp.userData.vel, dt);
    sp.material.opacity = clamp(sp.userData.life / 0.65, 0, 1);
    if (sp.userData.life <= 0) {
      scene.remove(sp);
      sparkSprites.splice(i, 1);
    }
  }

  // Marine snow
  const sArr = snowGeo.attributes.position.array;
  for (let i = 0; i < snowCount; i++) {
    sArr[i * 3 + 1] -= dt * 0.35;
    if (sArr[i * 3 + 1] < 0) sArr[i * 3 + 1] = 24;
  }
  snowGeo.attributes.position.needsUpdate = true;

  // Heartbeat audio
  const bpm = state.phase === "threat" && state.ventPower < 0.3 ? 28 : 42 + state.symbiosis * 24;
  if (state.mode === "playing" && !state.isDead && state.totalTime - state.lastBeat >= 60 / bpm) {
    state.lastBeat = state.totalTime;
    audio.playHeartbeat(state.phase === "larva" ? 0.25 : 0.35 + state.symbiosis * 0.45);
  }

  if (state.mode === "title") {
    larvaGroup.visible = false;
    snailGroup.visible = true;
    state.pos.set(0, getTerrainHeight(0, -4.8), -4.8);
    state.maturity = 1;
    state.symbiosis = 0.85;
    state.isFeeding = true;
    const a = state.totalTime * 0.22;
    camPosTarget.set(Math.sin(a) * 6.5, 3.2, -5 + Math.cos(a) * 6.5);
    camLookTarget.set(0, 1.4, -6.5);
  } else if (state.mode === "ending") {
    state.isFeeding = false;
    const a = state.totalTime * 0.14;
    camPosTarget.set(Math.sin(a) * 9, 4.5, Math.cos(a) * 9 - 4);
    camLookTarget.set(0, 4.5, -5);
  } else if (!state.isDead) {
    updateContinuousGameplay(dt);
  }

  updateFeedingVFX(dt);
  syncSnailVisuals();

  camera.position.lerp(camPosTarget, Math.min(1, dt * 3.8));
  camera.lookAt(camLookTarget);
}

function updateContinuousGameplay(dt) {
  state.isFeeding = false;

  if (state.phase === "larva") {
    const { sx, sy } = getSteerVector();
    state.pos.x = clamp(state.pos.x + sx * 4.6 * dt, -10, 10);
    state.pos.z = clamp(state.pos.z - sy * 5.2 * dt, -5.0, 13);

    const dXZ = Math.hypot(state.pos.x - VENT_POS.x, state.pos.z - VENT_POS.z);
    const groundY = getTerrainHeight(state.pos.x, state.pos.z);
    const desiredY = lerp(groundY + 0.3, 7.6, clamp((dXZ - 7.5) / 14, 0, 1));
    state.pos.y = lerp(state.pos.y, desiredY, dt * 2.4) + Math.sin(state.totalTime * 3) * 0.015;

    stageProgressFill.style.width = `${clamp((1 - (dXZ - 7.5) / 14) * 16, 4, 16)}%`;
    updateThirdPersonCam(5.2, 2.2);

    // Seamlessly land & metamorphose on the spot (a slight distance from the vent!)
    if (dXZ <= 9.2 && state.pos.y <= groundY + 1.1) {
      state.phase = "young";
      state.phaseTime = 0;
      state.pos.y = groundY;
      larvaGroup.visible = false;
      snailGroup.visible = true;
      lifeFormPill.textContent = "YOUNG SNAIL • NO SCALES";
      audio.playSugarChime();
      audio.setAtmosphere("warm");
      setNarrative(
        "SETTLED ON THE SEAFLOOR",
        "Crawl closer to the vent to feed.",
        "Enter the golden mixing zone so your gills absorb sulfur (H₂S) for your throat-gland bacteria. You have no scales yet."
      );
      setPrompt("Crawl into the golden ring near the vent", true);
    }
    return;
  }

  if (state.phase === "young") {
    movePlayerOnSeafloor(dt, 3.1);
    evaluateVentZone();

    if (state.zoneStatus === "sweet") {
      state.isFeeding = true;
      state.symbiosis = lerp(state.symbiosis, 0.96, dt * 2.5);
      state.vitality = clamp(state.vitality + dt * 0.25, 0, 1);
      state.heatDamage = lerp(state.heatDamage, 0, dt * 3);
      state.maturity = clamp(state.maturity + dt * 0.068, 0, 1);

      if (state.totalTime - state.lastChime > 1.35) {
        state.lastChime = state.totalTime;
        audio.playSugarChime();
      }

      if (state.maturity < 0.42) {
        lifeFormPill.textContent = "YOUNG SNAIL • NO SCALES";
        setNarrative(
          "ABSORBING SULFUR (H₂S)",
          "Violet sulfur in. Golden sugar out.",
          "Watch sulfur stream into your gills—bacteria inside your throat gland turn it into golden energy to help you grow."
        );
        updateBioHud("Feeding on H₂S → Sugar", state.maturity, "Soft young snail (Scales emerge when adult)", "#f5b95b");
        setPrompt("Stay in the golden mixing zone to keep feeding", true);
      } else {
        lifeFormPill.textContent = "GROWING IRON SCALES";
        setNarrative(
          "REACHING ADULTHOOD",
          "Your iron-sulfide scales emerge and turn metallic.",
          "Feeding your bacteria at this iron-rich vent locks excess sulfur and iron into black living armour."
        );
        updateBioHud("Forging Adult Iron Scales", state.maturity, "Pyrite & greigite mineralizing along your foot", "#f5b95b");
        setPrompt("Keep feeding until your iron armour is complete", true);
      }
    } else if (state.zoneStatus === "hot") {
      state.symbiosis = lerp(state.symbiosis, 0.3, dt * 2);
      state.heatDamage = clamp(state.heatDamage + dt * 0.36, 0, 1);
      state.vitality = clamp(state.vitality - dt * 0.32, 0, 1);
      updateBioHud("SCALDING HEAT (>300°C)!", state.vitality, "Back away into the golden mixing zone!", "#f87171");
      setPrompt("TOO HOT! Back away from the chimney!", true);
      if (state.vitality <= 0.01) {
        triggerDeath(
          "SUPERHEATED VENT FLUID",
          "Scalded by the Chimney",
          "Vent fluid erupts at over 300°C. Stay in the golden mixing zone where hot sulfur-rich fluid meets cold seawater."
        );
        return;
      }
    } else {
      state.symbiosis = lerp(state.symbiosis, 0.12, dt * 2);
      state.heatDamage = lerp(state.heatDamage, 0, dt * 3);
      state.vitality = clamp(state.vitality - dt * 0.052, 0, 1);
      updateBioHud("Too Far from Sulfur Plume", state.vitality, "Crawl closer to the golden ring to absorb H₂S", "#93acc8");
      setPrompt("Crawl into the golden ring to feed on sulfur", true);
      if (state.vitality <= 0.01) {
        triggerDeath(
          "NO SULFUR FUEL",
          "Starved in the Dark",
          "Without hydrogen sulfide from the vent, your throat-gland bacteria could not make the sugars you need to survive."
        );
        return;
      }
    }

    dangerVignette.style.opacity = String(clamp(Math.max(state.heatDamage, 1 - state.vitality) * 0.85, 0, 0.85));
    stageProgressFill.style.width = `${16 + state.maturity * 48}%`;
    updateThirdPersonCam(5.5, 3.0);

    // Seamlessly transition into adult predator encounter right where you are!
    if (state.maturity >= 1) {
      state.phase = "adult_predators";
      state.phaseTime = 0;
      state.predatorStep = 0;
      state.predatorTimer = 0;
      dangerVignette.style.opacity = "0";
      lifeFormPill.textContent = "ADULT • IRON SCALES";
      audio.playArmorClang();
      setNarrative(
        "ADULT ARMOUR COMPLETE",
        "Now your iron scales can defend you.",
        "Movement stirs in the dark nearby—press & hold (or Space) to fold your metallic scales when attacked."
      );
      setPrompt("Hold screen (or Space) to test your iron-scale shield", true);
    }
    return;
  }

  if (state.phase === "adult_predators") {
    const shielding = isShieldHeld();
    state.shield = lerp(state.shield, shielding ? 1 : 0, Math.min(1, dt * 8));
    if (!shielding) movePlayerOnSeafloor(dt, 2.3);
    evaluateVentZone();
    state.isFeeding = state.zoneStatus === "sweet" && !shielding;
    state.symbiosis = lerp(state.symbiosis, state.isFeeding ? 0.95 : 0.72, dt * 2);
    state.predatorTimer += dt;

    updateBioHud(
      shielding ? "IRON SCALES LOCKED" : "ADULT ARMOUR READY",
      0.95,
      shielding ? "Soft foot sealed behind black iron-sulfide scales" : "Hold screen (or Space) before impact",
      shielding ? "#7ee8ff" : "#f5b95b"
    );

    if (state.predatorStep === 0 && state.predatorTimer > 2.2) {
      state.predatorStep = 1;
      state.predatorTimer = 0;
      crabGroup.visible = true;
      audio.playWarningPulse();
      setNarrative(
        "HYDROTHERMAL VENT CRAB",
        "A crab lunges to crush your shell.",
        "Hold screen (or Space) to fold your adult iron scales!"
      );
      setPrompt("HOLD NOW to shield!", true);
    } else if (state.predatorStep === 1) {
      const t = clamp(state.predatorTimer / 2.3, 0, 1);
      crabGroup.position.set(
        lerp(state.pos.x + 8.5, state.pos.x + 1.6, t),
        getTerrainHeight(state.pos.x + 1.6, state.pos.z),
        state.pos.z + 0.4
      );
      crabGroup.lookAt(state.pos.x, crabGroup.position.y, state.pos.z);
      if (t >= 1) {
        if (state.shield < 0.45) {
          triggerDeath(
            "PREDATOR STRIKE • VENT CRAB",
            "Caught Unshielded",
            "The crab's crushing claw struck before you folded your scales. Hold the screen (or Space) before impact."
          );
          return;
        }
        state.predatorStep = 2;
        state.predatorTimer = 0;
        audio.playArmorClang();
        spawn3DSparks(new THREE.Vector3(state.pos.x + 0.6, state.pos.y + 0.8, state.pos.z), 0xffd67a);
        setNarrative("ARMOUR HOLDS", "The claw slips off your iron scales.", "Release to breathe—another shadow glides closer.");
        setPrompt("Stay alert...", true);
      }
    } else if (state.predatorStep === 2) {
      crabGroup.position.x = lerp(state.pos.x + 1.6, state.pos.x + 10.5, clamp(state.predatorTimer / 2.2, 0, 1));
      if (state.predatorTimer >= 2.6) {
        crabGroup.visible = false;
        state.predatorStep = 3;
        state.predatorTimer = 0;
        venomGroup.visible = true;
        audio.playWarningPulse();
        setNarrative(
          "VENOMOUS SNAIL (PHYMORHYNCHUS)",
          "It strikes at your foot with a venomous tooth.",
          "Hold tight so your overlapping metallic scales seal your shell!"
        );
        setPrompt("HOLD NOW to block the strike!", true);
      }
    } else if (state.predatorStep === 3) {
      const t = clamp(state.predatorTimer / 2.3, 0, 1);
      venomGroup.position.set(
        lerp(state.pos.x - 7.5, state.pos.x - 1.5, t),
        getTerrainHeight(state.pos.x - 1.5, state.pos.z) + 0.2,
        state.pos.z + 0.3
      );
      venomGroup.lookAt(state.pos.x, venomGroup.position.y, state.pos.z);
      if (t >= 1) {
        if (state.shield < 0.45) {
          triggerDeath(
            "PREDATOR STRIKE • PHYMORHYNCHUS",
            "Pierced by Venom",
            "The predatory snail struck before you sealed your shell. Hold the screen (or Space) to lock your iron scales."
          );
          return;
        }
        state.predatorStep = 4;
        state.predatorTimer = 0;
        audio.playArmorClang();
        spawn3DSparks(new THREE.Vector3(state.pos.x - 0.5, state.pos.y + 0.7, state.pos.z), 0x8beeff);
        setNarrative("UNPIERCED", "The venomous tooth cannot break through.", "Your iron scales hold completely.");
        setPrompt("", false);
      }
    } else if (state.predatorStep === 4) {
      venomGroup.position.x = lerp(state.pos.x - 1.5, state.pos.x - 10, clamp(state.predatorTimer / 2.0, 0, 1));
      if (state.predatorTimer >= 2.5) {
        venomGroup.visible = false;
        state.phase = "reveal";
        state.phaseTime = 0;
        audio.setAtmosphere("quiet");
        setNarrative(
          "EVOLVED OVER MILLIONS OF YEARS",
          "You didn't earn this armour.",
          "Every snail at this vent is born ready to grow it—forged from iron and sulfur, powered by microbes in the dark."
        );
      }
    }

    stageProgressFill.style.width = `${64 + (state.predatorStep / 4) * 16}%`;
    updateThirdPersonCam(lerp(5.4, 4.3, state.shield), lerp(3.0, 2.4, state.shield));
    return;
  }

  if (state.phase === "reveal") {
    state.shield = lerp(state.shield, 0, dt * 4);
    state.isFeeding = true;
    const a = state.phaseTime * 0.42;
    camPosTarget.set(state.pos.x + Math.sin(a) * 4.5, state.pos.y + 2.1, state.pos.z + Math.cos(a) * 4.5);
    camLookTarget.set(state.pos.x, state.pos.y + 0.75, state.pos.z);
    stageProgressFill.style.width = `${80 + clamp(state.phaseTime / 8.5, 0, 1) * 8}%`;

    if (state.phaseTime > 4.2 && state.phaseTime < 4.35) {
      setNarrative(
        "AN INVISIBLE GLOBAL ENGINE",
        "Dark-ocean microbes quietly sustain Earth.",
        "From drifting SUP05 vent plumes to the Red Sea—where dark bacteria drive ~34% of carbon fixation—life thrives without sunlight."
      );
    }
    if (state.phaseTime > 8.8) {
      state.phase = "threat";
      state.phaseTime = 0;
      state.threatStep = 0;
      miningGroup.visible = true;
      miningGroup.position.set(0, 16, -9);
      lifeFormPill.textContent = "MINING DISTURBANCE";
      audio.setAtmosphere("threat");
      audio.playWarningPulse();
      setNarrative(
        "DEEP-SEA MINING DISTURBANCE",
        "Something massive descends from above.",
        "You can still move or hold your iron armour—watch what happens to the sulfur flow."
      );
      setPrompt("Try holding your armour as the vent goes dark", true);
    }
    return;
  }

  if (state.phase === "threat") {
    const shielding = isShieldHeld();
    state.shield = lerp(state.shield, shielding ? 1 : 0, Math.min(1, dt * 6));
    if (!shielding) movePlayerOnSeafloor(dt, 2.0);

    const t = clamp(state.phaseTime / 7.0, 0, 1);
    miningGroup.position.y = lerp(16, 7.2, t);
    state.ventPower = clamp(1 - (state.phaseTime - 1.0) / 5.8, 0, 1);
    state.symbiosis = lerp(state.symbiosis, state.ventPower * 0.85, dt * 1.4);
    state.isFeeding = state.ventPower > 0.25;
    scene.fog.density = lerp(0.034, 0.088, t);

    updateBioHud(
      state.ventPower > 0.25 ? "Vent Plume Failing" : "NO SULFUR — MICROBES DIMMING",
      state.symbiosis,
      "Even iron armour cannot replace a lost vent",
      "#f87171"
    );

    if (state.phaseTime > 3.6 && state.threatStep === 0) {
      state.threatStep = 1;
      setNarrative(
        "THE VENT GOES COLD",
        "Your armour doesn't crack. But the sulfur stops.",
        "The violet streams vanish. Inside your throat gland, your microbes dim."
      );
      setPrompt("", false);
    } else if (state.phaseTime > 7.6 && state.threatStep === 1) {
      state.threatStep = 2;
      setNarrative("", "The armour that stops crabs can't protect against losing a home.", "");
    } else if (state.phaseTime > 11.8) {
      state.mode = "ending";
      scene.fog.density = 0.034;
      hudTop.classList.remove("is-visible");
      bioHud.classList.remove("is-visible");
      setNarrative("", "", "");
      setPrompt("", false);
      endingScreen.classList.add("is-visible");
      stageProgressFill.style.width = "100%";
      audio.setAtmosphere("quiet");
    }

    stageProgressFill.style.width = `${88 + clamp(state.phaseTime / 11.8, 0, 1) * 12}%`;
    updateThirdPersonCam(5.8, 3.2);
  }
}

// --- 3D SULFUR-INTAKE & GOLDEN-SUGAR FEEDING VFX ---
function updateFeedingVFX(dt) {
  const feedingStrength = state.isFeeding ? state.ventPower : 0;
  const mouthWorld = new THREE.Vector3(0, 0.45, -0.45).applyAxisAngle(new THREE.Vector3(0, 1, 0), state.heading).add(state.pos);

  // 1) Violet H2S wisps + Cyan O2 wisps curving straight from vent plume into snail's gills!
  for (const sp of sulfurFeedWisps) {
    sp.userData.t = (sp.userData.t + dt * sp.userData.speed) % 1;
    const t = sp.userData.t;

    if (feedingStrength < 0.05 || state.phase === "larva" || state.mode === "ending") {
      sp.material.opacity = lerp(sp.material.opacity, 0, dt * 5);
      continue;
    }

    const start = sp.userData.isO2
      ? new THREE.Vector3(state.pos.x + sp.userData.arcSide * 2.2, state.pos.y + 1.8, state.pos.z + 2.5)
      : new THREE.Vector3(VENT_POS.x + sp.userData.arcSide * 0.5, 4.2, VENT_POS.z + sp.userData.arcSide * 0.5);

    const mid = start.clone().lerp(mouthWorld, 0.5);
    mid.y += sp.userData.arcHeight;
    mid.x += sp.userData.arcSide * 0.6;

    // Quadratic Bezier curve from vent/seawater -> snail gills
    const inv = 1 - t;
    sp.position.set(
      inv * inv * start.x + 2 * inv * t * mid.x + t * t * mouthWorld.x,
      inv * inv * start.y + 2 * inv * t * mid.y + t * t * mouthWorld.y,
      inv * inv * start.z + 2 * inv * t * mid.z + t * t * mouthWorld.z
    );

    const s = lerp(0.52, 0.16, t);
    sp.scale.setScalar(s);
    sp.material.opacity = Math.sin(t * Math.PI) * 0.85 * feedingStrength;
  }

  // 2) Warm Golden Sugar Motes rising out of the glowing throat gland!
  for (const sp of sugarMotes) {
    sp.userData.t = (sp.userData.t + dt * sp.userData.speed) % 1;
    const t = sp.userData.t;

    if (feedingStrength < 0.05 || state.phase === "larva" || state.mode === "ending") {
      sp.material.opacity = lerp(sp.material.opacity, 0, dt * 5);
      continue;
    }

    const ang = sp.userData.angle + state.totalTime * 1.4;
    const rad = sp.userData.radius * (0.5 + t * 0.8);
    sp.position.set(
      state.pos.x + Math.cos(ang) * rad,
      state.pos.y + 0.55 + t * 1.65,
      state.pos.z + Math.sin(ang) * rad
    );
    sp.scale.setScalar(lerp(0.28, 0.08, t));
    sp.material.opacity = Math.sin(t * Math.PI) * 0.9 * feedingStrength;
  }

  // 3) Soft golden absorption ripple on seafloor beneath snail
  feedRipple.position.set(state.pos.x, state.pos.y + 0.08, state.pos.z);
  const rp = (state.totalTime * 0.85) % 1;
  const rScale = lerp(0.75, 1.85, rp);
  feedRipple.scale.setScalar(rScale);
  feedRippleMat.opacity = feedingStrength > 0.1 && state.phase !== "larva" ? (1 - rp) * 0.35 * feedingStrength : 0;

  // 4) Red-orange thermal embers when dangerously close to the scorching chimney
  for (const sp of heatEmbers) {
    sp.userData.t = (sp.userData.t + dt * 1.2) % 1;
    const t = sp.userData.t;
    if (state.heatDamage < 0.08) {
      sp.material.opacity = 0;
      continue;
    }
    const a = sp.userData.angle + state.totalTime * 3;
    sp.position.set(
      state.pos.x + Math.cos(a) * (0.6 + t * 0.6),
      state.pos.y + 0.3 + t * 1.7,
      state.pos.z + Math.sin(a) * (0.6 + t * 0.6)
    );
    sp.scale.setScalar(lerp(0.32, 0.1, t));
    sp.material.opacity = Math.sin(t * Math.PI) * state.heatDamage * 0.9;
  }
}

function syncSnailVisuals() {
  playerGroup.position.copy(state.pos);
  playerGroup.rotation.y = state.heading;

  const bodyScale = lerp(0.62, 1.14, state.maturity);
  snailGroup.scale.setScalar(bodyScale);

  // Scales emerge ONLY after maturity > 0.42 (reaching adulthood!)
  const scaleBloom = clamp((state.maturity - 0.42) / 0.4, 0, 1);
  const ironMetal = clamp((state.maturity - 0.56) / 0.44, 0, 1);

  footMesh.scale.set(lerp(1.05, 0.65, state.shield), lerp(1.0, 0.55, state.shield), 0.48);
  tentacleL.visible = state.shield < 0.45;
  tentacleR.visible = state.shield < 0.45;

  const pulse = 0.78 + 0.22 * Math.sin(state.totalTime * (3 + state.symbiosis * 3.5));
  throatGlowMat.opacity = clamp(state.symbiosis * 0.82 * pulse, 0.04, 0.9);
  snailGlowLight.intensity = 0.3 + state.symbiosis * (state.isFeeding ? 3.6 : 2.0) * pulse;

  shellMat.color.copy(new THREE.Color(0xcabaa5).lerp(new THREE.Color(0x2a3240), ironMetal));
  shellMat.metalness = lerp(0.1, 0.86, ironMetal);
  shellMat.roughness = lerp(0.65, 0.25, ironMetal);

  scaleMat.color.copy(new THREE.Color(0xdcd3c5).lerp(new THREE.Color(0x1f2633), ironMetal));
  scaleMat.metalness = lerp(0.15, 0.92, ironMetal);
  scaleMat.roughness = lerp(0.55, 0.22, ironMetal);

  for (const m of scaleMeshes) {
    const local = clamp((scaleBloom - m.userData.order * 0.45) / 0.55, 0, 1);
    const s = Math.max(0.0001, local);
    m.scale.set(s, s, s);
    m.visible = local > 0.01;

    const bp = m.userData.basePos;
    m.position.set(
      lerp(bp.x, bp.x * 0.78, state.shield),
      lerp(bp.y, bp.y + 0.36, state.shield),
      lerp(bp.z, bp.z * 0.72, state.shield)
    );
    m.rotation.z = lerp(m.userData.baseRot.z, m.userData.side * 0.12, state.shield);
  }

  shieldDomeMat.opacity = state.shield * 0.16;
  if (larvaGroup.visible) {
    larvaGroup.rotation.y = Math.sin(state.totalTime * 1.5) * 0.25;
  }
}

// --- MAIN LOOP ---
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
}

animate();
