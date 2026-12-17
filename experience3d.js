/**
 * "In the Dark, Together" — Seamless 3D Third-Person OceanX Experience (680 x 1030)
 *
 * Centered around 1 erupting hydrothermal vent inside a tall-walled deep-sea canyon:
 *  - Brighter bioluminescent abyssal backdrop + 3D bioluminescent arrow guiding the player.
 *  - Small circular feeding spot that shifts around the 1 vent every 5 seconds (cannot feed while hiding!).
 *  - Clearly visible 300°C superheated orange/violet hydrothermal eruption pouring from the chimney.
 *  - Juvenile stage: Spawn further back in the canyon, follow bioluminescent trail, feed on shifting
 *    5-second patches while 4 faster predator waves force you to hide under basalt rock shelters
 *    (shell cracks, fast audible heartbeat, red flash & shake — never dies).
 *  - Big 3s Adult Growth Animation (36 white scales bloom).
 *  - Adult Defense (5 escalating predator attacks; real-life foot-folding with Shield Endurance).
 *  - Chemistry Stage (Greed near 300°C eruption + Plume Surge + Chimney Tremor + surprise predators).
 *  - The Reveal -> Deep-Sea Mining Threat -> Meaningful End Screen.
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const W = 680;
const H = 1030;

// DOM references
const mount = document.getElementById("threeMount");
const hudTop = document.getElementById("hudTop");
const tempReadout = document.getElementById("tempReadout");
const lifeFormPill = document.getElementById("lifeFormPill");
const stageProgressFill = document.getElementById("stageProgressFill");
const narrativeLayer = document.querySelector(".narrative-layer");
const narrativeKicker = document.getElementById("narrativeKicker");
const narrativeLine = document.getElementById("narrativeLine");
const narrativeSub = document.getElementById("narrativeSub");
const guideArrow = document.getElementById("guideArrow");
const guideChevron = document.getElementById("guideChevron");
const guideLabel = document.getElementById("guideLabel");
const bioHud = document.getElementById("bioHud");
const bioDot = document.getElementById("bioDot");
const bioTitle = document.getElementById("bioTitle");
const bioState = document.getElementById("bioState");
const bioBarFill = document.getElementById("bioBarFill");
const bioSub = document.getElementById("bioSub");
const promptPill = document.getElementById("promptPill");
const promptText = document.getElementById("promptText");
const heatShimmer = document.getElementById("heatShimmer");
const dangerVignette = document.getElementById("dangerVignette");
const growthBanner = document.getElementById("growthBanner");
const growthEyebrow = document.getElementById("growthEyebrow");
const growthTitle = document.getElementById("growthTitle");
const growthSub = document.getElementById("growthSub");
const titleScreen = document.getElementById("titleScreen");
const endingScreen = document.getElementById("endingScreen");
const startBtn = document.getElementById("startBtn");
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
scene.background = new THREE.Color(0x030814);
scene.fog = new THREE.FogExp2(0x040a18, 0.021);

const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 200);
camera.position.set(0, 7.0, 26);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(W, H, false);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.24;
mount.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0x2d5885, 0x050912, 0.65));
const rimLight = new THREE.DirectionalLight(0x74c6f2, 0.8);
rimLight.position.set(10, 20, 14);
scene.add(rimLight);

// 1 SINGLE HYDROTHERMAL VENT AT (0, 0, -10)
const VENT_POS = new THREE.Vector3(0, 0, -10);

const ventPointLight = new THREE.PointLight(0xff6b24, 16.0, 32, 1.35);
ventPointLight.position.set(0, 5.2, -10);
scene.add(ventPointLight);

const sulfurGlowLight = new THREE.PointLight(0xb55cff, 6.5, 26, 1.45);
sulfurGlowLight.position.set(0, 7.2, -10);
scene.add(sulfurGlowLight);

// --- SOFT PARTICLE TEXTURES ---
function createSoftTex(inner, mid) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext("2d");
  const g = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, inner);
  g.addColorStop(0.5, mid);
  g.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const plumeTex = createSoftTex("rgba(185,115,255,0.75)", "rgba(88,52,130,0.28)");
const lavaJetTex = createSoftTex("rgba(255,215,110,0.98)", "rgba(255,88,24,0.55)");
const sulfurWispTex = createSoftTex("rgba(222,155,255,0.98)", "rgba(168,85,247,0.38)");
const o2WispTex = createSoftTex("rgba(130,235,255,0.98)", "rgba(56,189,248,0.34)");
const sugarGoldTex = createSoftTex("rgba(255,235,160,0.98)", "rgba(245,175,65,0.38)");
const heatEmberTex = createSoftTex("rgba(255,145,65,0.98)", "rgba(239,68,68,0.42)");
const bioOrbTex = createSoftTex("rgba(120,250,255,0.95)", "rgba(45,190,235,0.32)");

// --- VOLCANIC SEAFLOOR + TALL ROCKY CANYON WALLS + DEEP-SEA VENT FLORA ---
function getTerrainHeight(x, z) {
  const dVent = Math.hypot(x - VENT_POS.x, z - VENT_POS.z);
  const mound = Math.max(0, 1 - dVent / 10) * 1.1;
  const wave = Math.sin(x * 0.24) * Math.cos(z * 0.24) * 0.28 + Math.sin(x * 0.55 + z * 0.4) * 0.1;
  return mound + wave;
}

const floorGeo = new THREE.PlaneGeometry(80, 80, 68, 68);
floorGeo.rotateX(-Math.PI / 2);
const posAttr = floorGeo.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  posAttr.setY(i, getTerrainHeight(posAttr.getX(i), posAttr.getZ(i)));
}
floorGeo.computeVertexNormals();
scene.add(
  new THREE.Mesh(
    floorGeo,
    new THREE.MeshStandardMaterial({ color: 0x0f1928, roughness: 0.9, metalness: 0.16, flatShading: true })
  )
);

// Tall Rocky Canyon Walls forming a natural bounded arena (south behind spawn stays OPEN so camera is NEVER blocked!)
const ARENA_CENTER_Z = 0.5;
const ARENA_RX = 13.5;
const ARENA_RZ = 19.0;

const wallMat = new THREE.MeshStandardMaterial({
  color: 0x131d2e,
  roughness: 0.92,
  metalness: 0.18,
  flatShading: true,
});

for (let i = 0; i < 36; i++) {
  const a = (i / 36) * Math.PI * 2;
  // Leave the south side behind the player's camera open so walls NEVER block the camera view!
  if (Math.sin(a) > 0.58) continue;
  const wx = Math.cos(a) * (ARENA_RX + 2.4 + (i % 3) * 0.8);
  const wz = ARENA_CENTER_Z + Math.sin(a) * (ARENA_RZ + 2.4 + (i % 2) * 0.8);
  const h = 8.0 + (i % 4) * 3.0;
  const rockPillar = new THREE.Mesh(new THREE.ConeGeometry(3.0 + (i % 3) * 0.8, h, 7), wallMat);
  rockPillar.position.set(wx, getTerrainHeight(wx, wz) + h * 0.42, wz);
  rockPillar.rotation.y = a + i * 0.5;
  rockPillar.scale.set(1.15, 1, 0.9);
  scene.add(rockPillar);
}

// Deep-Sea "Plants" (scientifically accurate swaying hydrothermal tube worms & glowing sea fans along the walls)
const floraGroups = [];
const stalkMat = new THREE.MeshStandardMaterial({ color: 0x22495c, roughness: 0.7 });
const plumeTipMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
const wormTipMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

for (let i = 0; i < 22; i++) {
  const a = (i / 22) * Math.PI * 2 + 0.12;
  const fx = Math.cos(a) * (ARENA_RX - 0.6 - (i % 2) * 1.1);
  const fz = ARENA_CENTER_Z + Math.sin(a) * (ARENA_RZ - 1.0 - (i % 3) * 0.9);
  const fy = getTerrainHeight(fx, fz);

  const fg = new THREE.Group();
  fg.position.set(fx, fy, fz);
  const count = 3 + (i % 3);
  for (let k = 0; k < count; k++) {
    const h = 1.0 + Math.random() * 1.4;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, h, 6), stalkMat);
    stalk.position.set((Math.random() - 0.5) * 0.7, h * 0.5, (Math.random() - 0.5) * 0.7);
    stalk.rotation.z = (Math.random() - 0.5) * 0.35;
    fg.add(stalk);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), i % 2 === 0 ? plumeTipMat : wormTipMat);
    tip.position.set(stalk.position.x, h, stalk.position.z);
    fg.add(tip);
  }
  fg.userData = { phase: Math.random() * Math.PI * 2 };
  scene.add(fg);
  floraGroups.push(fg);
}

// Brighter Bioluminescent Background Orbs & Deep-Sea Micro-Glows
const bioOrbs = [];
for (let i = 0; i < 55; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: i % 3 === 0 ? sulfurWispTex : bioOrbTex,
      transparent: true,
      opacity: 0.45 + Math.random() * 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const bx = (Math.random() - 0.5) * 34;
  const by = 1.2 + Math.random() * 14;
  const bz = -22 + Math.random() * 38;
  sp.position.set(bx, by, bz);
  sp.scale.setScalar(0.45 + Math.random() * 1.15);
  sp.userData = { baseY: by, phase: Math.random() * Math.PI * 2, speed: 0.8 + Math.random() * 1.4 };
  scene.add(sp);
  bioOrbs.push(sp);
}

// --- 5 UNIQUELY DESIGNED HIDING SPOTS AT VARIED DISTANCES (Outside all feeding spots!) ---
const SHELTERS = [
  { pos: new THREE.Vector3(-8.4, 0, -5.2), style: "arch" }, // Basalt Arch Overhang (left-mid)
  { pos: new THREE.Vector3(9.2, 0, -8.8), style: "slab" }, // Leaning Volcanic Slab Cave (right-mid)
  { pos: new THREE.Vector3(-9.8, 0, -13.6), style: "pillars" }, // Hollow Basalt Column Nook (left-far)
  { pos: new THREE.Vector3(7.4, 0, -1.6), style: "thicket" }, // Dense Tube-Worm & Sea-Fan Thicket (right-near)
  { pos: new THREE.Vector3(-5.2, 0, 1.4), style: "shelf" }, // Low Stepped Volcanic Shelf (left-near)
];

const shelterRockMat = new THREE.MeshStandardMaterial({ color: 0x1a283d, roughness: 0.84, metalness: 0.22, flatShading: true });
const shelterRingMats = [];
const shelterLights = [];

SHELTERS.forEach((s) => {
  const pos = s.pos;
  const y = getTerrainHeight(pos.x, pos.z);
  pos.y = y;

  if (s.style === "arch") {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.58, 7, 12, Math.PI), shelterRockMat);
    arch.position.set(pos.x, y + 0.1, pos.z);
    arch.rotation.y = 0.5;
    scene.add(arch);
  } else if (s.style === "slab") {
    // Angled flat basalt overhang resting on two boulders
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 2.5), shelterRockMat);
    slab.position.set(pos.x, y + 1.55, pos.z);
    slab.rotation.set(0.18, -0.4, -0.28);
    scene.add(slab);
    const prop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), shelterRockMat);
    prop.position.set(pos.x + 1.15, y + 0.65, pos.z - 0.5);
    scene.add(prop);
  } else if (s.style === "pillars") {
    // Cluster of tilted basalt columns forming a sheltered nook
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 1.4 + 1.1;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.58, 2.8 + (k % 2) * 0.7, 6), shelterRockMat);
      col.position.set(pos.x + Math.cos(ang) * 1.45, y + 1.2, pos.z + Math.sin(ang) * 1.45);
      col.rotation.z = -Math.cos(ang) * 0.35;
      col.rotation.x = -Math.sin(ang) * 0.35;
      scene.add(col);
    }
  } else if (s.style === "thicket") {
    // Dense glowing deep-sea tube-worm & fan canopy
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      const r = 1.1 + (k % 2) * 0.55;
      const h = 1.9 + (k % 3) * 0.5;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, h, 6), stalkMat);
      tube.position.set(pos.x + Math.cos(ang) * r, y + h * 0.5, pos.z + Math.sin(ang) * r);
      tube.rotation.z = -Math.cos(ang) * 0.28;
      scene.add(tube);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), k % 2 === 0 ? plumeTipMat : wormTipMat);
      tip.position.set(pos.x + Math.cos(ang) * (r * 0.75), y + h, pos.z + Math.sin(ang) * (r * 0.75));
      scene.add(tip);
    }
  } else {
    // Low stepped volcanic shelf overhang
    const shelf = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.5, 0.5, 7), shelterRockMat);
    shelf.position.set(pos.x, y + 1.35, pos.z);
    shelf.rotation.z = 0.2;
    scene.add(shelf);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.1, 1.3, 6), shelterRockMat);
    stem.position.set(pos.x - 0.9, y + 0.65, pos.z - 0.6);
    scene.add(stem);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 2.3, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x57c8e5, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.position.set(pos.x, y + 0.18, pos.z);
  scene.add(ring);
  shelterRingMats.push(ring.material);

  const sLight = new THREE.PointLight(0x57c8e5, 0.95, 8);
  sLight.position.set(pos.x, y + 1.4, pos.z);
  scene.add(sLight);
  shelterLights.push(sLight);
});

// --- 1 ERUPTING HYDROTHERMAL VENT CHIMNEY (CLEARLY VISIBLE 300°C ERUPTION!) ---
const ventGroup = new THREE.Group();
ventGroup.position.copy(VENT_POS);
scene.add(ventGroup);

const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x1c1e2a, roughness: 0.84, metalness: 0.36, flatShading: true });
const chimneyBase = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.45, 2.8, 10, 4), chimneyMat);
chimneyBase.position.y = 1.4;
ventGroup.add(chimneyBase);

const chimneyTop = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.35, 2.7, 10, 4), chimneyMat);
chimneyTop.position.set(0, 4.05, 0);
ventGroup.add(chimneyTop);

const sideSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.15, 3.1, 8), chimneyMat);
sideSpire.position.set(-1.35, 1.55, 0.6);
sideSpire.rotation.z = 0.12;
ventGroup.add(sideSpire);

// Glowing molten-orange cracks & fiery orifice so the 300°C vent is unmistakable!
const orificeMat = new THREE.MeshBasicMaterial({ color: 0xff9b38 });
const orifice = new THREE.Mesh(new THREE.CircleGeometry(0.75, 18), orificeMat);
orifice.rotation.x = -Math.PI / 2;
orifice.position.y = 5.43;
ventGroup.add(orifice);

// Visible fiery 300°C jet cone erupting straight from the chimney mouth!
const eruptionJetMat = new THREE.MeshBasicMaterial({
  color: 0xff6b24,
  transparent: true,
  opacity: 0.52,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const eruptionJet = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.68, 4.2, 14, 1, true), eruptionJetMat);
eruptionJet.position.y = 7.4;
ventGroup.add(eruptionJet);

// Fiery scorch danger ring around the base of the 300°C chimney
const hotCoreMat = new THREE.MeshBasicMaterial({
  color: 0xff4d26,
  transparent: true,
  opacity: 0.26,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const hotCoreRing = new THREE.Mesh(new THREE.RingGeometry(2.0, 3.45, 40).rotateX(-Math.PI / 2), hotCoreMat);
hotCoreRing.position.set(VENT_POS.x, getTerrainHeight(VENT_POS.x, VENT_POS.z) + 0.18, VENT_POS.z);
scene.add(hotCoreRing);

// --- SMALL CIRCULAR FEEDING SPOT (SHIFTS EVERY 5s AT VARIED REALISTIC DISTANCES FROM THE 1 VENT!) ---
const FEED_SPOTS = [
  new THREE.Vector3(0, 0, -6.2),     // close-front (r ≈ 3.8)
  new THREE.Vector3(-4.6, 0, -7.4),  // mid-left (r ≈ 5.3)
  new THREE.Vector3(5.6, 0, -6.6),   // outer-right edge of plume (r ≈ 6.5)
  new THREE.Vector3(-3.5, 0, -14.2), // mid-back-left (r ≈ 5.5)
  new THREE.Vector3(3.6, 0, -13.2),  // close-back-right (r ≈ 4.8)
  new THREE.Vector3(0.4, 0, -3.5),   // outer-front edge of plume (r ≈ 6.5)
];
FEED_SPOTS.forEach((p) => (p.y = getTerrainHeight(p.x, p.z)));

const feedSpotGroup = new THREE.Group();
scene.add(feedSpotGroup);

const feedDiscMat = new THREE.MeshBasicMaterial({
  color: 0xf5b95b,
  transparent: true,
  opacity: 0.32,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const feedDisc = new THREE.Mesh(new THREE.CircleGeometry(2.15, 36).rotateX(-Math.PI / 2), feedDiscMat);
feedDisc.position.y = 0.16;
feedSpotGroup.add(feedDisc);

const feedBorderMat = new THREE.MeshBasicMaterial({
  color: 0xffdf80,
  transparent: true,
  opacity: 0.85,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const feedBorder = new THREE.Mesh(new THREE.RingGeometry(1.98, 2.22, 36).rotateX(-Math.PI / 2), feedBorderMat);
feedBorder.position.y = 0.18;
feedSpotGroup.add(feedBorder);

const feedColumnMat = new THREE.MeshBasicMaterial({
  color: 0xd8a0ff,
  transparent: true,
  opacity: 0.16,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const feedColumn = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.1, 3.6, 20, 1, true), feedColumnMat);
feedColumn.position.y = 1.9;
feedSpotGroup.add(feedColumn);

const feedSpotLight = new THREE.PointLight(0xf5b95b, 3.2, 9);
feedSpotLight.position.y = 1.4;
feedSpotGroup.add(feedSpotLight);

// --- 3D BIOLUMINESCENT ARROW (FLOATS IN FRONT OF SNAIL POINTING WHERE TO GO!) ---
const bioArrowGroup = new THREE.Group();
scene.add(bioArrowGroup);
const bioArrowSprites = [];
// 7 glowing bioluminescent motes arranged in a crisp 3D arrow shape pointing toward -Z!
const arrowCoords = [
  [0, 0, -1.05], // tip
  [-0.36, 0, -0.62],
  [0.36, 0, -0.62],
  [-0.68, 0, -0.22],
  [0.68, 0, -0.22],
  [0, 0, -0.45],
  [0, 0, 0.15],
];
for (const [ax, ay, az] of arrowCoords) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bioOrbTex,
      color: 0x7ee8ff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.position.set(ax, ay, az);
  sp.scale.setScalar(0.55);
  bioArrowGroup.add(sp);
  bioArrowSprites.push(sp);
}

// Bioluminescent Floor Trail from Far Spawn (z = 16.5) -> Vent
const guideTrailSprites = [];
for (let i = 0; i < 12; i++) {
  const frac = i / 11;
  const gx = Math.sin(frac * Math.PI) * 1.6;
  const gz = lerp(15.2, -4.4, frac);
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bioOrbTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.position.set(gx, getTerrainHeight(gx, gz) + 0.65, gz);
  sp.scale.setScalar(1.05);
  sp.userData = { idx: i };
  scene.add(sp);
  guideTrailSprites.push(sp);
}

// Boiling Water Bubbles very near the vent (visually shows the water is superheated & boiling!)
const ventBubbles = [];
const bubbleGeo = new THREE.SphereGeometry(0.11, 10, 10);
const bubbleMat = new THREE.MeshPhysicalMaterial({
  color: 0xdff6ff,
  roughness: 0.08,
  metalness: 0.1,
  transparent: true,
  opacity: 0.62,
});
for (let i = 0; i < 44; i++) {
  const b = new THREE.Mesh(bubbleGeo, bubbleMat);
  const a = Math.random() * Math.PI * 2;
  const r = 1.55 + Math.random() * 1.95;
  const bx = VENT_POS.x + Math.cos(a) * r;
  const bz = VENT_POS.z + Math.sin(a) * r;
  const baseY = getTerrainHeight(bx, bz) + 0.15;
  b.position.set(bx, baseY + Math.random() * 4.5, bz);
  const sc = 0.45 + Math.random() * 1.2;
  b.scale.setScalar(sc);
  b.userData = {
    angle: a,
    radius: r,
    baseY,
    speedY: 1.6 + Math.random() * 2.2,
    wobble: Math.random() * Math.PI * 2,
    maxH: 3.4 + Math.random() * 3.0,
  };
  scene.add(b);
  ventBubbles.push(b);
}

// Visible 300°C Eruption Plume (fiery orange-amber core + thick dark-violet superheated smoke!)
const plumeSprites = [];
for (let i = 0; i < 64; i++) {
  const isHotCore = i % 3 === 0;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: isHotCore ? lavaJetTex : plumeTex,
      transparent: true,
      opacity: isHotCore ? 0.82 : 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.userData = {
    isHotCore,
    age: Math.random() * 3.5,
    maxAge: isHotCore ? 1.5 + Math.random() * 0.9 : 2.8 + Math.random() * 1.8,
    driftX: (Math.random() - 0.5) * 1.1,
    driftZ: (Math.random() - 0.5) * 1.1,
    speedY: isHotCore ? 2.6 + Math.random() * 1.8 : 1.7 + Math.random() * 1.4,
  };
  scene.add(sp);
  plumeSprites.push(sp);
}

// 3D Sulfur-Intake -> Golden-Sugar VFX
const sulfurFeedWisps = [];
for (let i = 0; i < 28; i++) {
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
  sp.userData = { t: i / 28, isO2, arcSide: (Math.random() - 0.5) * 2.2, arcHeight: 0.7 + Math.random() * 1.5, speed: 0.62 + Math.random() * 0.35 };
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
  sp.userData = { t: i / 20, angle: Math.random() * Math.PI * 2, radius: 0.25 + Math.random() * 0.65, speed: 0.55 + Math.random() * 0.35 };
  scene.add(sp);
  sugarMotes.push(sp);
}

const heatEmbers = [];
for (let i = 0; i < 22; i++) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: heatEmberTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.userData = { t: i / 22, angle: Math.random() * Math.PI * 2 };
  scene.add(sp);
  heatEmbers.push(sp);
}

const feedRipple = new THREE.Mesh(
  new THREE.RingGeometry(0.65, 1.35, 32).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0xf5b95b, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
);
scene.add(feedRipple);

const shockwaveMat = new THREE.MeshBasicMaterial({
  color: 0xffd980,
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const growthShockwave = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.25, 48).rotateX(-Math.PI / 2), shockwaveMat);
scene.add(growthShockwave);

// Ambient Marine Snow
const snowCount = 240;
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 44;
  snowPos[i * 3 + 1] = Math.random() * 24;
  snowPos[i * 3 + 2] = (Math.random() - 0.5) * 44 - 4;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xb8e2ff, size: 0.16, transparent: true, opacity: 0.55 })));

// --- 3D SCALY-FOOT GASTROPOD MODEL ---
const playerGroup = new THREE.Group();
scene.add(playerGroup);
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

const throatGlowMat = new THREE.MeshBasicMaterial({ color: 0xf5b95b, transparent: true, opacity: 0.45 });
const throatGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), throatGlowMat);
throatGlowMesh.scale.set(1.0, 0.65, 1.2);
throatGlowMesh.position.set(0, 0.44, -0.28);
snailGroup.add(throatGlowMesh);

const snailGlowLight = new THREE.PointLight(0xf5b95b, 2.5, 8.5);
snailGlowLight.position.set(0, 0.75, -0.2);
snailGroup.add(snailGlowLight);

const shellGroup = new THREE.Group();
shellGroup.position.set(0, 0.72, 0.15);
snailGroup.add(shellGroup);

const shellMat = new THREE.MeshStandardMaterial({ color: 0xd4c6b2, roughness: 0.65, metalness: 0.08 });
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

// Shell Cracks (Juvenile non-lethal hits)
const crackMeshes = [];
const crackMat = new THREE.MeshBasicMaterial({ color: 0xff5a5a });
[
  { pos: [-0.25, 0.35, -0.55], rot: [0.2, 0.3, 0.5], len: 0.42 },
  { pos: [0.3, 0.28, -0.48], rot: [-0.1, -0.4, -0.6], len: 0.48 },
  { pos: [0.0, 0.58, -0.1], rot: [0.5, 0.1, 0.3], len: 0.52 },
  { pos: [-0.45, 0.12, 0.2], rot: [0.2, 0.9, -0.4], len: 0.45 },
  { pos: [0.25, 0.48, 0.35], rot: [-0.4, 0.2, 0.7], len: 0.46 },
].forEach((spec) => {
  const cm = new THREE.Mesh(new THREE.BoxGeometry(0.045, spec.len, 0.045), crackMat);
  cm.position.set(...spec.pos);
  cm.rotation.set(...spec.rot);
  cm.visible = false;
  shellGroup.add(cm);
  crackMeshes.push(cm);
});

// 36 Individual Patch-Darkening Foot Scales
const scalesGroup = new THREE.Group();
snailGroup.add(scalesGroup);
const scaleMeshes = [];
const scaleGeo = new THREE.BoxGeometry(0.17, 0.25, 0.065);
let scaleIdx = 0;
for (const side of [-1, 1]) {
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(scaleGeo, new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.55, metalness: 0.1 }));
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
        order: i / 9 + row * 0.12,
        patchThreshold: ((scaleIdx * 7) % 36) / 36,
      };
      m.scale.setScalar(0.0001);
      scalesGroup.add(m);
      scaleMeshes.push(m);
      scaleIdx++;
    }
  }
}

const shieldDomeMat = new THREE.MeshBasicMaterial({ color: 0x9bd4ff, transparent: true, opacity: 0, wireframe: true });
const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 12), shieldDomeMat);
shieldDome.position.set(0, 0.55, 0);
snailGroup.add(shieldDome);

// --- 3D PREDATOR FACTORY (Supports MULTIPLE simultaneous predators!) ---
function buildCrabMesh() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xdcd5c9, roughness: 0.6, metalness: 0.05 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), mat);
  body.scale.set(1.25, 0.52, 0.95);
  body.position.y = 0.65;
  g.add(body);
  for (const s of [-1, 1]) {
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 1.35), mat);
    claw.position.set(s * 0.9, 0.55, 0.95);
    claw.rotation.y = -s * 0.35;
    g.add(claw);
    for (let l = 0; l < 3; l++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 1.3, 6), mat);
      leg.position.set(s * 1.15, 0.38, -0.35 + l * 0.35);
      leg.rotation.z = s * 0.95;
      g.add(leg);
    }
  }
  g.visible = false;
  scene.add(g);
  return g;
}

function buildVenomMesh() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 14), new THREE.MeshStandardMaterial({ color: 0x9a8aad, roughness: 0.55 }));
  shell.rotation.x = -Math.PI * 0.42;
  shell.position.set(0, 0.75, -0.4);
  g.add(shell);
  const prob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.4, 8), new THREE.MeshBasicMaterial({ color: 0x7ee8ff }));
  prob.rotation.x = Math.PI / 2;
  prob.position.set(0, 0.5, 0.85);
  g.add(prob);
  g.visible = false;
  scene.add(g);
  return g;
}

const crab1 = buildCrabMesh();
const crab2 = buildCrabMesh();
const venom1 = buildVenomMesh();

// --- UNMISTAKABLE 3D DEEP-SEA MINING MACHINE (Floodlights + Spinning Cutter Drums + Hazard Beacons + Tether) ---
const miningGroup = new THREE.Group();
miningGroup.visible = false;
scene.add(miningGroup);

// Industrial steel & hazard-yellow hull so it is clearly visible in the dark!
const minerSteelMat = new THREE.MeshStandardMaterial({ color: 0x3b4554, roughness: 0.48, metalness: 0.72 });
const minerYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.35 });
const minerHull = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.5, 5.0), minerSteelMat);
miningGroup.add(minerHull);

const hazardBand = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.55, 5.2), minerYellowMat);
hazardBand.position.y = -0.35;
miningGroup.add(hazardBand);

// Heavy umbilical tether cable rising up toward the surface ship
const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 28, 8), minerSteelMat);
tether.position.y = 15.2;
miningGroup.add(tether);

// Twin spinning cutter drums underneath the collector
const cutterDrumMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85, flatShading: true });
const cutterDrumL = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 10), cutterDrumMat);
cutterDrumL.rotation.z = Math.PI / 2;
cutterDrumL.position.set(-1.9, -1.75, 0.4);
miningGroup.add(cutterDrumL);

const cutterDrumR = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 10), cutterDrumMat);
cutterDrumR.rotation.z = Math.PI / 2;
cutterDrumR.position.set(1.9, -1.75, 0.4);
miningGroup.add(cutterDrumR);

// Bright flashing amber warning beacons on top corners
const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c });
const minerBeacons = [];
for (const bx of [-3.3, 3.3]) {
  const bc = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), beaconMat);
  bc.position.set(bx, 1.5, 2.1);
  miningGroup.add(bc);
  minerBeacons.push(bc);
}

// High-intensity white-blue floodlight lenses + visible light cones + real PointLight illuminating the vent!
const lampLensMat = new THREE.MeshBasicMaterial({ color: 0xe6f7ff });
const beamMat = new THREE.MeshBasicMaterial({
  color: 0xbce8ff,
  transparent: true,
  opacity: 0.24,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
for (const bx of [-2.3, 2.3]) {
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), lampLensMat);
  lens.position.set(bx, -1.2, 2.2);
  miningGroup.add(lens);

  const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 14, 20, 1, true), beamMat);
  beam.position.set(bx, -7.8, 1.2);
  miningGroup.add(beam);
}

const minerFloodLight = new THREE.PointLight(0xcfefff, 18, 34, 1.25);
minerFloodLight.position.set(0, -3.5, 1.5);
miningGroup.add(minerFloodLight);

const sparkSprites = [];
function spawn3DBurst(origin, colorHex = 0xffd67a, count = 20, speed = 6) {
  for (let i = 0; i < count; i++) {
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
    sp.scale.setScalar(0.36);
    sp.userData = {
      vel: new THREE.Vector3((Math.random() - 0.5) * speed, 1.2 + Math.random() * speed * 0.65, (Math.random() - 0.5) * speed),
      life: 0.85,
      maxLife: 0.85,
    };
    scene.add(sp);
    sparkSprites.push(sp);
  }
}

// --- CONTINUOUS EXPERIENCE STATE ---
const state = {
  mode: "title",
  phase: "juvenile_find", // juvenile_find -> juvenile_feed -> grow_to_adult -> adult_defend -> chemistry -> reveal -> threat
  phaseTime: 0,
  totalTime: 0,

  pos: new THREE.Vector3(0, 0, 10.5),
  heading: 0,
  keys: {},
  pointerDown: false,
  dragStart: new THREE.Vector2(0, 0),
  dragCurrent: new THREE.Vector2(0, 0),

  // Small circular feeding spot (shifts ONLY after player has fed on it for 10s total!)
  feedSpotIdx: 0,
  feedSpotFedTime: 0,
  feedSpotPos: FEED_SPOTS[0].clone(),

  // Juvenile
  juvenileFeed: 0,
  shellCracks: 0,
  redFlash: 0,
  camShake: 0,

  // Adult & Chemistry
  bodyScale: 0.66,
  scaleBloom: 0,
  armorBlackness: 0,
  shield: 0,
  shieldEnergy: 1,
  shieldBrokenTimer: 0,

  waterTemp: 4,
  heatShimmer: 0,
  plumeSurgeActive: false,
  surgeAimX: 0,
  surgeAimZ: 1,
  surgeDone: false,
  tremorDone: false,
  ventPower: 1,
  symbiosis: 0.15,
  isFeeding: false,
  isHidden: false,

  // Active Juvenile Chasers (supports 1 or 2 predators at once!)
  activeChasers: [],
  juvWavesDone: 0,
  predatorHitCooldown: 0,
  predatorDist: 99,

  // Adult Defense (5 rapid attacks!) & Chemistry surprise predators
  adultStep: 0,
  adultTimer: 0,
  chemPredDone: 0,
  chemPredActive: false,
  chemPredTimer: 0,
  threatStep: 0,

  lastBeat: 0,
  lastChime: 0,
  lightsAdded: 0,
};

const camPosTarget = new THREE.Vector3(0, 5.5, 18);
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

function updateBioHud(title, statusText, pct, subText, colorHex) {
  bioTitle.textContent = title;
  bioState.textContent = statusText;
  bioState.style.color = colorHex;
  bioDot.style.background = colorHex;
  bioDot.style.boxShadow = `0 0 10px ${colorHex}`;
  bioBarFill.style.width = `${clamp(pct * 100, 4, 100)}%`;
  bioSub.textContent = subText;
}

function updateGuideUI(targetVec3, label, colorHex = "#7ee8ff", visible = true) {
  guideArrow.classList.toggle("is-visible", visible);
  bioArrowGroup.visible = visible && Boolean(targetVec3);
  if (!visible || !targetVec3) return;

  const dx = targetVec3.x - state.pos.x;
  const dz = targetVec3.z - state.pos.z;
  const angle = Math.atan2(dx, -dz);

  // Top minimal chevron + 3D bioluminescent arrow hovering right ahead of the snail!
  guideChevron.style.transform = `rotate(${angle}rad)`;
  guideChevron.style.color = colorHex;
  guideLabel.textContent = label;
  guideLabel.style.borderColor = colorHex;

  bioArrowGroup.position.set(state.pos.x, state.pos.y + 1.45 + Math.sin(state.totalTime * 4) * 0.14, state.pos.z);
  bioArrowGroup.rotation.y = -angle;
  bioArrowSprites.forEach((sp, i) => {
    sp.material.color.set(colorHex);
    sp.material.opacity = 0.65 + 0.35 * Math.sin(state.totalTime * 6 - i * 0.5);
  });
}

function showGrowthBanner(eyebrow, title, sub, visible = true) {
  growthEyebrow.textContent = eyebrow;
  growthTitle.textContent = title;
  growthSub.textContent = sub;
  growthBanner.classList.toggle("is-visible", visible);
}

function pickNextFeedSpot() {
  state.feedSpotIdx = (state.feedSpotIdx + 1 + Math.floor(Math.random() * 2)) % FEED_SPOTS.length;
  state.feedSpotPos.copy(FEED_SPOTS[state.feedSpotIdx]);
  state.feedSpotFedTime = 0;
}

function startJourney() {
  state.mode = "playing";
  state.phase = "juvenile_find";
  state.phaseTime = 0;
  state.juvenileFeed = 0;
  state.shellCracks = 0;
  state.redFlash = 0;
  state.camShake = 0;
  state.bodyScale = 0.66;
  state.scaleBloom = 0;
  state.armorBlackness = 0;
  state.shield = 0;
  state.shieldEnergy = 1;
  state.shieldBrokenTimer = 0;
  state.waterTemp = 4;
  state.heatShimmer = 0;
  state.plumeSurgeActive = false;
  state.surgeDone = false;
  state.tremorDone = false;
  state.ventPower = 1;
  state.symbiosis = 0.14;
  state.activeChasers = [];
  state.juvWavesDone = 0;
  state.adultStep = 0;
  state.adultTimer = 0;
  state.chemPredDone = 0;
  state.chemPredActive = false;
  state.threatStep = 0;
  state.predatorDist = 99;
  state.feedSpotIdx = 0;
  state.feedSpotFedTime = 0;
  state.feedSpotPos.copy(FEED_SPOTS[0]);

  chimneyTop.position.set(0, 4.05, 0);
  chimneyTop.rotation.set(0, 0, 0);
  crab1.visible = false;
  crab2.visible = false;
  venom1.visible = false;
  miningGroup.visible = false;
  scene.fog.density = 0.029;

  // Spawn far back in the rocky canyon so the distant vent is faintly visible & grows louder as you approach!
  state.pos.set(0, getTerrainHeight(0, 16.5), 16.5);
  state.heading = 0;
  scene.fog.density = 0.021;

  titleScreen.classList.remove("is-visible");
  endingScreen.classList.remove("is-visible");
  showGrowthBanner("", "", "", false);
  dangerVignette.style.opacity = "0";
  heatShimmer.style.opacity = "0";
  hudTop.classList.add("is-visible");
  bioHud.classList.add("is-visible");
  lifeFormPill.textContent = "JUVENILE • NO SCALES";

  setNarrative(
    "2,400M DEEP • BASALT CANYON",
    "Follow the bioluminescent light to the vent.",
    "Crawl forward through the dark rocky walls toward the erupting hydrothermal chimney."
  );
  setPrompt("Drag (or WASD / ↑) to follow the glowing arrow", true);
  updateBioHud("Juvenile Snail", "Exploring", 0.08, "Follow the bioluminescent arrow to the vent", "#7ee8ff");
  audio.setAtmosphere("default");
}

// --- INPUT ---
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
const releasePointer = () => (state.pointerDown = false);
domCanvas.addEventListener("pointerup", releasePointer);
domCanvas.addEventListener("pointercancel", releasePointer);
window.addEventListener("keydown", (e) => (state.keys[e.code] = true));
window.addEventListener("keyup", (e) => (state.keys[e.code] = false));

startBtn.addEventListener("click", () => {
  audio.init();
  audio.playHeartbeat(0.9);
  startJourney();
});
restartTopBtn.addEventListener("click", () => {
  audio.init();
  startJourney();
});
replayBtn.addEventListener("click", () => {
  audio.init();
  startJourney();
});
leaveLightBtn.addEventListener("click", () => {
  audio.init();
  audio.playLightStar();
  state.lightsAdded += 1;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: sugarGoldTex, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  sp.position.set((Math.random() - 0.5) * 14, 1.5 + Math.random() * 10, -4 + (Math.random() - 0.5) * 10);
  sp.scale.setScalar(0.85 + Math.random() * 0.5);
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
  if (!["adult_defend", "chemistry", "threat"].includes(state.phase)) return false;
  if (state.shieldBrokenTimer > 0) return false;
  if (state.keys.Space) return true;
  if (state.pointerDown) return state.dragCurrent.distanceTo(state.dragStart) < 22;
  return false;
}

function moveSnail(dt, speed = 2.8) {
  const { sx, sy } = getSteerVector();
  if (Math.hypot(sx, sy) > 0.08) {
    const targetHeading = Math.atan2(-sx, sy);
    let diff = targetHeading - state.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.heading += diff * Math.min(1, dt * 6);
  }
  let nx = state.pos.x + sx * speed * dt;
  let nz = state.pos.z - sy * speed * dt;

  // Bounded naturally by the tall rocky canyon walls (elliptical canyon arena!)
  const ex = nx / ARENA_RX;
  const ez = (nz - ARENA_CENTER_Z) / ARENA_RZ;
  const norm = Math.hypot(ex, ez);
  if (norm > 1) {
    nx = (ex / norm) * ARENA_RX;
    nz = ARENA_CENTER_Z + (ez / norm) * ARENA_RZ;
  }

  // Keep outside the solid main chimney base
  const dx = nx - VENT_POS.x;
  const dz = nz - VENT_POS.z;
  const d = Math.hypot(dx, dz);
  if (d < 2.05) {
    const push = 2.05 / Math.max(d, 0.001);
    nx = VENT_POS.x + dx * push;
    nz = VENT_POS.z + dz * push;
  }

  state.pos.x = nx;
  state.pos.z = nz;
  state.pos.y = getTerrainHeight(nx, nz);
}

function getNearestShelter() {
  let best = SHELTERS[0].pos;
  let bestD = Infinity;
  for (const s of SHELTERS) {
    const d = Math.hypot(state.pos.x - s.pos.x, state.pos.z - s.pos.z);
    if (d < bestD) {
      bestD = d;
      best = s.pos;
    }
  }
  return { shelter: best, dist: bestD };
}

function computeThermalState() {
  const dVent = Math.hypot(state.pos.x - VENT_POS.x, state.pos.z - VENT_POS.z);
  const dSpot = Math.hypot(state.pos.x - state.feedSpotPos.x, state.pos.z - state.feedSpotPos.z);

  let temp = 4;
  if (state.ventPower > 0.1) {
    if (dVent < 2.7) temp = lerp(320, 225, clamp((dVent - 2.05) / 0.65, 0, 1));
    else if (dVent < 3.85) temp = lerp(225, 105, (dVent - 2.7) / 1.15);
    else if (dSpot < 2.35) temp = lerp(65, 24, dSpot / 2.35);
    else if (dVent < 7.0) temp = lerp(24, 8, (dVent - 3.85) / 3.15);
    else temp = 4;

    if (state.plumeSurgeActive && dVent < 7.8) {
      temp += 165;
    }
    temp = lerp(4, temp, state.ventPower);
  }
  state.waterTemp = temp;
  tempReadout.textContent = `${Math.round(temp)}°C`;
  tempReadout.style.color = temp > 190 ? "#f87171" : temp > 85 ? "#fb923c" : temp > 16 ? "#f5b95b" : "#7ee8ff";
  return { dVent, dSpot, temp };
}

function updateThirdPersonCam(backDist = 11.2, heightOffset = 6.5) {
  // Zoomed-out 3rd-person POV so the vent, shifting feeding spot & all surrounding hiding spots are clearly visible!
  camPosTarget.set(state.pos.x * 0.65, state.pos.y + heightOffset, state.pos.z + backDist);
  camLookTarget.set(lerp(state.pos.x, VENT_POS.x, 0.28), state.pos.y + 0.9, lerp(state.pos.z - 4.2, VENT_POS.z, 0.28));
}

// --- MAIN UPDATE ---
function update(dt) {
  state.totalTime += dt;
  state.phaseTime += dt;
  state.redFlash = Math.max(0, state.redFlash - dt * 1.4);
  state.camShake = Math.max(0, state.camShake - dt * 2.4);
  state.predatorHitCooldown = Math.max(0, state.predatorHitCooldown - dt);

  // Sway deep-sea flora & pulse bright bioluminescent background orbs
  for (const fg of floraGroups) {
    fg.rotation.z = Math.sin(state.totalTime * 1.4 + fg.userData.phase) * 0.08;
  }
  for (const sp of bioOrbs) {
    sp.position.y = sp.userData.baseY + Math.sin(state.totalTime * sp.userData.speed + sp.userData.phase) * 0.6;
    sp.material.opacity = 0.38 + 0.48 * Math.sin(state.totalTime * 1.8 + sp.userData.phase);
  }

  // Bioluminescent floor trail during juvenile_find
  const showTrail = state.phase === "juvenile_find";
  for (const sp of guideTrailSprites) {
    sp.visible = showTrail;
    if (showTrail) {
      const wave = 0.4 + 0.6 * Math.sin(state.totalTime * 5 - sp.userData.idx * 0.65);
      sp.material.opacity = wave * 0.95;
      sp.scale.setScalar(0.75 + wave * 0.55);
    }
  }

  // Clearly Visible 300°C Hydrothermal Eruption (steady upright fiery jet + aimed plume surge + boiling bubbles!)
  eruptionJetMat.opacity = (state.plumeSurgeActive ? 0.78 : 0.48) * state.ventPower * (0.88 + 0.12 * Math.sin(state.totalTime * 10));
  eruptionJet.scale.set(state.plumeSurgeActive ? 1.32 : 1.0, state.plumeSurgeActive ? 1.25 : 1.0, state.plumeSurgeActive ? 1.32 : 1.0);
  eruptionJet.rotation.z = 0; // Stays steady upright — no side-to-side swaying!

  // Smoothly aim the surge flame toward the user at a readable, slightly slower pace
  const toUserX = state.pos.x - VENT_POS.x;
  const toUserZ = state.pos.z - VENT_POS.z;
  const toUserLen = Math.max(0.001, Math.hypot(toUserX, toUserZ));
  state.surgeAimX = lerp(state.surgeAimX, toUserX / toUserLen, Math.min(1, dt * 1.6));
  state.surgeAimZ = lerp(state.surgeAimZ, toUserZ / toUserLen, Math.min(1, dt * 1.6));

  for (const sp of plumeSprites) {
    sp.userData.age += dt;
    if (sp.userData.age >= sp.userData.maxAge) {
      sp.userData.age = 0;
      sp.position.set(VENT_POS.x + (Math.random() - 0.5) * 0.8, 5.2, VENT_POS.z + (Math.random() - 0.5) * 0.8);
    }
    const t = sp.userData.age / sp.userData.maxAge;
    // During Plume Surge, fiery eruption aims steadily toward the user slightly slower so they can react!
    const surgeSpeed = state.plumeSurgeActive ? (sp.userData.isHotCore ? 3.2 : 2.6) : 0;
    const surgeX = state.surgeAimX * surgeSpeed;
    const surgeZ = state.surgeAimZ * surgeSpeed;
    sp.position.y += sp.userData.speedY * dt * (state.plumeSurgeActive ? 0.22 : 0.3 + 0.7 * state.ventPower);
    sp.position.x += (sp.userData.driftX * (state.plumeSurgeActive ? 0.35 : 1) + surgeX) * dt;
    sp.position.z += (sp.userData.driftZ * (state.plumeSurgeActive ? 0.35 : 1) + surgeZ) * dt;
    sp.scale.setScalar(sp.userData.isHotCore ? lerp(1.5, 3.8, t) : lerp(1.6, 6.2, t));
    sp.material.opacity = Math.sin(t * Math.PI) * (sp.userData.isHotCore ? 0.85 : 0.44) * state.ventPower;
  }

  // Boiling water bubbles right around the hot vent base & flanks!
  for (const b of ventBubbles) {
    b.visible = state.ventPower > 0.12;
    if (!b.visible) continue;
    const boilBoost = state.plumeSurgeActive ? 1.65 : 1.0;
    b.position.y += b.userData.speedY * boilBoost * state.ventPower * dt;
    b.position.x = VENT_POS.x + Math.cos(b.userData.angle) * b.userData.radius + Math.sin(state.totalTime * 5 + b.userData.wobble) * 0.12;
    b.position.z = VENT_POS.z + Math.sin(b.userData.angle) * b.userData.radius + Math.cos(state.totalTime * 4.5 + b.userData.wobble) * 0.12;
    if (b.position.y > b.userData.baseY + b.userData.maxH) {
      b.position.y = b.userData.baseY;
    }
  }

  ventPointLight.intensity = (state.plumeSurgeActive ? 24 : 15) * state.ventPower * (0.9 + 0.1 * Math.sin(state.totalTime * 7));
  sulfurGlowLight.intensity = 6.5 * state.ventPower;
  orificeMat.color.setRGB(state.ventPower, 0.6 * state.ventPower, 0.2 * state.ventPower);
  hotCoreMat.opacity = (state.plumeSurgeActive ? 0.55 : 0.26) * state.ventPower;

  // Small Circular Feeding Spot (shifts ONLY after 10s of total feeding on this spot!)
  const showFeedSpot = ["juvenile_feed", "chemistry"].includes(state.phase) && state.ventPower > 0.2;
  feedSpotGroup.visible = showFeedSpot;
  if (showFeedSpot) {
    if (state.isFeeding) {
      state.feedSpotFedTime += dt;
      if (state.feedSpotFedTime >= 10.0) {
        pickNextFeedSpot();
      }
    }
    feedSpotGroup.position.lerp(state.feedSpotPos, Math.min(1, dt * 6));
    const remainFrac = clamp(1 - state.feedSpotFedTime / 10.0, 0.05, 1);
    const pulse = 0.85 + 0.15 * Math.sin(state.totalTime * 6);
    feedBorder.scale.setScalar(0.68 + 0.32 * remainFrac);
    feedDiscMat.opacity = 0.28 * pulse;
    feedSpotLight.intensity = 3.2 * pulse;
  }

  // Rock shelter glow (bright cyan when juvenile needs to hide!)
  const needHide = state.phase === "juvenile_feed" && state.activeChasers.length > 0;
  const sPulse = 0.65 + 0.35 * Math.sin(state.totalTime * 6.5);
  shelterRingMats.forEach((m, i) => {
    m.opacity = needHide ? 0.78 * sPulse : state.phase === "juvenile_feed" ? 0.18 : 0.05;
    shelterLights[i].intensity = needHide ? 3.8 * sPulse : 0.5;
  });

  // Burst sparks
  for (let i = sparkSprites.length - 1; i >= 0; i--) {
    const sp = sparkSprites[i];
    sp.userData.life -= dt;
    sp.position.addScaledVector(sp.userData.vel, dt);
    sp.material.opacity = clamp(sp.userData.life / sp.userData.maxLife, 0, 1);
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

  // Continuous Hydrothermal Vent Audio Proximity (faint from afar, roars as you approach!)
  const distToVentNow = Math.hypot(state.pos.x - VENT_POS.x, state.pos.z - VENT_POS.z);
  audio.setVentProximity(clamp(1 - (distToVentNow - 4) / 26, 0, 1) * state.ventPower);

  // LOUD, CLEAR HEARTBEAT: speeds up dramatically when predator is near or water is scorching!
  const predStress = state.predatorDist < 12 ? clamp(1 - state.predatorDist / 11, 0, 1) : 0;
  const heatStress = clamp((state.waterTemp - 75) / 150, 0, 1);
  const stress = Math.max(predStress, heatStress);
  const bpm = state.phase === "threat" && state.ventPower < 0.3 ? 30 : lerp(52, 142, stress);
  if (state.mode === "playing" && state.totalTime - state.lastBeat >= 60 / bpm) {
    state.lastBeat = state.totalTime;
    audio.playHeartbeat(0.55 + stress * 0.45);
  }

  if (state.mode === "title") {
    bioArrowGroup.visible = false;
    state.pos.set(0, getTerrainHeight(0, -4.8), -4.8);
    state.bodyScale = 1.12;
    state.scaleBloom = 1;
    state.armorBlackness = 1;
    state.symbiosis = 0.85;
    state.isFeeding = true;
    const a = state.totalTime * 0.22;
    camPosTarget.set(Math.sin(a) * 7.2, 3.8, -5 + Math.cos(a) * 7.2);
    camLookTarget.set(0, 1.8, -7.2);
  } else if (state.mode === "ending") {
    bioArrowGroup.visible = false;
    state.isFeeding = false;
    const a = state.totalTime * 0.14;
    camPosTarget.set(Math.sin(a) * 9, 4.5, Math.cos(a) * 9 - 4);
    camLookTarget.set(0, 4.5, -5);
  } else {
    updateGameplay(dt);
  }

  heatShimmer.style.opacity = String(clamp(state.heatShimmer, 0, 0.95));
  dangerVignette.style.opacity = String(clamp(Math.max(state.redFlash, heatStress * 0.72), 0, 0.88));

  updateFeedingVFX(dt);
  syncSnailVisuals();

  camera.position.lerp(camPosTarget, Math.min(1, dt * 3.8));
  if (state.camShake > 0.01) {
    camera.position.x += (Math.random() - 0.5) * state.camShake * 0.48;
    camera.position.y += (Math.random() - 0.5) * state.camShake * 0.38;
  }
  camera.lookAt(camLookTarget);
}

function spawnJuvenileWave(waveNum) {
  state.activeChasers = [];
  const addChaser = (mesh, kind, startX, startZ, baseSpeed) => {
    mesh.visible = true;
    mesh.position.set(startX, getTerrainHeight(startX, startZ), startZ);
    state.activeChasers.push({
      mesh,
      kind,
      baseSpeed,
      timer: 0,
      dir: startX > 0 ? -1 : 1,
      // Snappy, scary random lunges!
      lungeCooldown: 1.8 + Math.random() * 1.4,
      lungeState: "prowl", // prowl | telegraph | lunging
      lungeTimer: 0,
      lungeDir: new THREE.Vector3(),
    });
  };

  if (waveNum === 0) {
    addChaser(crab1, "crab", 11.5, state.pos.z + 1, 2.35);
    setNarrative("PREDATOR 1 • VENT CRAB!", "It stalks slowly—watch for sudden lunges!", "Hide inside any glowing blue shelter!");
  } else if (waveNum === 1) {
    addChaser(venom1, "venom", -11.5, state.pos.z, 2.45);
    setNarrative("PREDATOR 2 • VENOMOUS SNAIL!", "Scramble into a glowing blue hiding spot!", "Watch out for its sudden lunges!");
  } else if (waveNum === 2) {
    addChaser(crab1, "crab", 11.5, -6, 2.55);
    setNarrative("PREDATOR 3 • PROWLING CRAB!", "Find the nearest hiding spot!", "Listen to your racing heartbeat!");
  } else {
    addChaser(crab1, "crab", 11.5, -5, 2.4);
    addChaser(venom1, "venom", -11.5, -7, 2.4);
    setNarrative("DOUBLE AMBUSH!", "Two predators close in from both sides!", "Duck into any glowing blue shelter now!");
  }
  audio.playWarningPulse();
}

function updateGameplay(dt) {
  state.isFeeding = false;
  state.predatorDist = 99;
  shockwaveMat.opacity = lerp(shockwaveMat.opacity, 0, dt * 3);

  const { dVent, dSpot, temp } = computeThermalState();
  const { shelter: nearShelter, dist: dShelter } = getNearestShelter();
  state.isHidden = dShelter < 2.35;

  // ========== 1) JUVENILE: CRAWL FROM FAR CANYON TO THE ERUPTING VENT ==========
  if (state.phase === "juvenile_find") {
    moveSnail(dt, 3.4);
    updateGuideUI(VENT_POS, "HYDROTHERMAL VENT", "#7ee8ff", true);
    updateThirdPersonCam(10.6, 6.0);
    stageProgressFill.style.width = `${clamp((1 - (dVent - 6.5) / 21) * 10, 2, 10)}%`;

    if (dVent < 6.8) {
      state.phase = "juvenile_feed";
      state.phaseTime = 0;
      state.feedSpotFedTime = 0;
      audio.playSugarChime();
      audio.setAtmosphere("warm");
      setNarrative(
        "HYDROTHERMAL VENT REACHED",
        "Feed on the glowing golden sulfur spot!",
        "Each spot holds 10 seconds of sulfur before shifting—you can't feed while hiding under rocks."
      );
      setPrompt("Move into the small golden circle to absorb sulfur", true);
    }
    return;
  }

  // ========== 2) JUVENILE: 5s SHIFTING FEED SPOT + 4 FAST PREDATOR WAVES ==========
  if (state.phase === "juvenile_feed") {
    moveSnail(dt, state.activeChasers.length > 0 ? 3.45 : 2.95);
    state.heatShimmer = clamp((temp - 110) / 150, 0, 0.85);

    // Trigger 4 escalating predator waves (20%, 42%, 64%, 84%)
    const thresholds = [0.2, 0.42, 0.64, 0.84];
    if (state.activeChasers.length === 0 && state.juvWavesDone < thresholds.length && state.juvenileFeed >= thresholds[state.juvWavesDone]) {
      spawnJuvenileWave(state.juvWavesDone);
    }

    if (state.activeChasers.length > 0) {
      let allGone = true;
      for (const ch of state.activeChasers) {
        ch.timer += dt;
        if (!state.isHidden) {
          allGone = false;
          const toP = new THREE.Vector3(state.pos.x - ch.mesh.position.x, 0, state.pos.z - ch.mesh.position.z);
          const distP = toP.length();
          state.predatorDist = Math.min(state.predatorDist, distP);

          // Slower prowling + infrequent sudden lunges with dramatic SFX!
          ch.lungeCooldown -= dt;
          if (ch.lungeState === "prowl") {
            if (distP > 1.35) {
              toP.normalize();
              ch.mesh.position.x += toP.x * ch.baseSpeed * dt;
              ch.mesh.position.z += toP.z * ch.baseSpeed * dt;
              ch.mesh.lookAt(state.pos.x, ch.mesh.position.y, state.pos.z);
            }
            if (ch.lungeCooldown <= 0 && distP < 9.0 && distP > 1.6) {
              ch.lungeState = "telegraph";
              ch.lungeTimer = 0.26;
              ch.lungeDir.copy(toP).normalize();
            }
          } else if (ch.lungeState === "telegraph") {
            // Brief tense crouch before snapping forward!
            ch.lungeTimer -= dt;
            ch.mesh.lookAt(state.pos.x, ch.mesh.position.y, state.pos.z);
            if (ch.lungeTimer <= 0) {
              ch.lungeState = "lunging";
              ch.lungeTimer = 0.34;
              audio.playLungeSfx();
            }
          } else if (ch.lungeState === "lunging") {
            ch.lungeTimer -= dt;
            ch.mesh.position.x += ch.lungeDir.x * 18.5 * dt;
            ch.mesh.position.z += ch.lungeDir.z * 18.5 * dt;
            if (ch.lungeTimer <= 0) {
              ch.lungeState = "prowl";
              ch.lungeCooldown = 2.3 + Math.random() * 1.6;
            }
          }

          ch.mesh.position.y = getTerrainHeight(ch.mesh.position.x, ch.mesh.position.z) + (ch.kind === "crab" ? 0 : 0.2);

          if (distP <= 1.55 && state.predatorHitCooldown <= 0) {
            state.predatorHitCooldown = 1.25;
            state.shellCracks = Math.min(crackMeshes.length, state.shellCracks + 1);
            state.redFlash = 0.9;
            state.camShake = 1.05;
            audio.playLungeSfx();
            spawn3DBurst(state.pos.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xff6b6b, 14, 5);
            updateBioHud("SHELL CRACKING!", "LUNGED!", state.juvenileFeed, "Quick — get inside a glowing blue hiding spot!", "#f87171");
          }
        } else {
          // Hidden safely! Chasers prowl away
          state.predatorDist = Math.min(state.predatorDist, 4.5);
          ch.mesh.position.x += ch.dir * 4.5 * dt;
          if (ch.timer < 3.6 || Math.abs(ch.mesh.position.x) < 12.5) allGone = false;
        }
      }

      if (!state.isHidden) {
        updateGuideUI(nearShelter, "HIDE UNDER ROCK!", "#57c8e5", true);
        setPrompt("MOVE FAST under a glowing blue rock shelter!", true);
      } else {
        updateGuideUI(null, "", "#57c8e5", false);
        updateBioHud("Hidden Under Rock", "NO FEEDING", state.juvenileFeed, "Safe from predators — leave shelter to feed again", "#57c8e5");
        setPrompt("Safely hidden — wait for predators to pass", true);
      }

      if (allGone) {
        state.activeChasers.forEach((c) => (c.mesh.visible = false));
        state.activeChasers = [];
        state.juvWavesDone += 1;
        setNarrative("COAST CLEAR", "Leave the rock and chase the golden spot!", "The feeding patch shifts every 5 seconds.");
      }
    } else if (!state.isHidden && dSpot <= 2.35 && dVent >= 2.65) {
      // Strictly CANNOT feed if hidden under rock!
      updateGuideUI(null, "", "#f5b95b", false);
      state.isFeeding = true;
      state.symbiosis = lerp(state.symbiosis, 0.96, dt * 2.8);
      state.juvenileFeed = clamp(state.juvenileFeed + dt * 0.123, 0, 1);
      if (state.totalTime - state.lastChime > 1.45) {
        state.lastChime = state.totalTime;
        audio.playSugarChime();
      }
      const secsLeft = Math.max(1, Math.ceil(10 - state.feedSpotFedTime));
      updateBioHud("Growth to Adulthood", `${Math.round(state.juvenileFeed * 100)}%`, state.juvenileFeed, `Feeding on H₂S → Sugar • ${secsLeft}s left in this spot`, "#f5b95b");
      setPrompt(`Absorbing sulfur! ${secsLeft}s left before spot shifts`, true);
    } else {
      updateGuideUI(state.feedSpotPos, "FEEDING SPOT", "#f5b95b", true);
      state.symbiosis = lerp(state.symbiosis, 0.15, dt * 2);
      updateBioHud(
        "Growth to Adulthood",
        state.isHidden ? "HIDING (NO FEED)" : dVent < 2.65 ? "TOO HOT (300°C!)" : "FIND SPOT",
        state.juvenileFeed,
        state.isHidden ? "Leave the rock shelter to absorb sulfur!" : "Follow the golden arrow to the shifting feeding patch",
        dVent < 2.65 ? "#f87171" : "#93acc8"
      );
      setPrompt("Move into the small shifting golden circle", true);
    }

    stageProgressFill.style.width = `${10 + state.juvenileFeed * 24}%`;
    updateThirdPersonCam(11.2, 6.5);

    if (state.juvenileFeed >= 1 && state.activeChasers.length === 0) {
      state.phase = "grow_to_adult";
      state.phaseTime = 0;
      updateGuideUI(null, "", "#f5b95b", false);
      setNarrative("", "", "");
      setPrompt("", false);
      audio.playLightStar();
      audio.playArmorClang();
      spawn3DBurst(state.pos.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xffdf80, 34, 8);
      showGrowthBanner(
        "GROWN TO ADULT",
        "SCALES EMERGED",
        "Your shell heals and 36 pale foot scales bloom. Now fold your scaled foot over your opening to block predators!",
        true
      );
    }
    return;
  }

  // ========== 3) BIG 3.0s GROWTH ANIMATION ==========
  if (state.phase === "grow_to_adult") {
    const t = clamp(state.phaseTime / 3.0, 0, 1);
    const groundY = getTerrainHeight(state.pos.x, state.pos.z);
    growthShockwave.position.set(state.pos.x, groundY + 0.25, state.pos.z);
    growthShockwave.scale.setScalar(lerp(0.6, 8.5, t));
    shockwaveMat.color.setHex(0xffdf80);
    shockwaveMat.opacity = Math.sin(t * Math.PI) * 0.9;

    state.shellCracks = 0;
    state.bodyScale = lerp(0.66, 1.12, t);
    state.scaleBloom = clamp(t * 1.35, 0, 1);
    state.armorBlackness = 0.04;
    state.symbiosis = 1;

    const a = t * Math.PI * 1.35;
    camPosTarget.set(state.pos.x + Math.sin(a) * 3.9, groundY + 1.9, state.pos.z + Math.cos(a) * 3.9);
    camLookTarget.set(state.pos.x, groundY + 0.65, state.pos.z);

    if (t >= 1) {
      showGrowthBanner("", "", "", false);
      state.phase = "adult_defend";
      state.phaseTime = 0;
      state.adultStep = 0;
      state.adultTimer = 0;
      state.shieldEnergy = 1;
      state.shieldBrokenTimer = 0;
      lifeFormPill.textContent = "ADULT • WHITE SCALES";
      setNarrative(
        "ADULT DEFENSE • 5 ATTACKS",
        "No more hiding—fold your scaled foot over your opening!",
        "Time your press & hold (or Space) right before impact. Holding too long breaks your guard!"
      );
      setPrompt("Time your HOLD right before each predator hits!", true);
    }
    return;
  }

  // ========== 4) ADULT PREDATOR DEFENSE (5 RAPID ESCALATING ATTACKS!) ==========
  if (state.phase === "adult_defend") {
    updateShieldMechanics(dt);
    state.isFeeding = dSpot <= 2.35 && state.shield < 0.3;
    state.adultTimer += dt;

    // 3 crisp, escalating attacks (50% shorter adult defense!)
    const attacks = [
      { mesh: crab1, right: true, dur: 2.3, title: "ATTACK 1/3 • VENT CRAB" },
      { mesh: venom1, right: false, dur: 2.1, title: "ATTACK 2/3 • VENOMOUS SNAIL" },
      { mesh: crab2, right: true, dur: 1.85, title: "ATTACK 3/3 • FAST CRAB" },
    ];

    const idx = Math.floor(state.adultStep / 2);
    const isApproaching = state.adultStep % 2 === 1;

    if (idx >= attacks.length) {
      crab1.visible = false;
      crab2.visible = false;
      venom1.visible = false;
      state.phase = "chemistry";
      state.phaseTime = 0;
      state.shield = 0;
      lifeFormPill.textContent = "CHEMISTRY • FORGE IRON";
      setNarrative(
        "THE 300°C IRON-RICH VENT",
        "Now forge your white scales into gleaming black iron.",
        "Chase the shifting feeding spot—or push greedily closer to the fiery 300°C eruption to darken 2.5× faster!"
      );
      setPrompt("Closer to the fiery vent = faster black armour, hotter water!", true);
      return;
    }

    const atk = attacks[idx];
    if (!isApproaching) {
      // Brief recovery breath between attacks
      if (idx > 0) {
        const prev = attacks[idx - 1];
        prev.mesh.position.x += (prev.right ? 1 : -1) * 7.5 * dt;
      }
      if (state.adultTimer > (idx === 0 ? 1.8 : 1.5)) {
        if (idx > 0) attacks[idx - 1].mesh.visible = false;
        state.adultStep += 1;
        state.adultTimer = 0;
        atk.mesh.visible = true;
        audio.playWarningPulse();
        setNarrative(atk.title, atk.right ? "Lunging from the right!" : "Striking from the left!", "Hold right before impact — release afterward to recharge!");
      }
    } else {
      const t = clamp(state.adultTimer / atk.dur, 0, 1);
      const startX = state.pos.x + (atk.right ? 11.5 : -11.5);
      const endX = state.pos.x + (atk.right ? 1.55 : -1.55);
      const px = lerp(startX, endX, t);
      atk.mesh.position.set(px, getTerrainHeight(px, state.pos.z) + (atk.mesh === venom1 ? 0.2 : 0), state.pos.z + 0.35);
      atk.mesh.lookAt(state.pos.x, atk.mesh.position.y, state.pos.z);
      state.predatorDist = Math.abs(px - state.pos.x);

      if (t >= 1) {
        state.adultStep += 1;
        state.adultTimer = 0;
        if (state.shield > 0.45) {
          state.shieldEnergy = Math.max(0, state.shieldEnergy - 0.26);
          if (state.shieldEnergy <= 0.01) state.shieldBrokenTimer = 2.0;
          audio.playArmorClang();
          spawn3DBurst(new THREE.Vector3(state.pos.x + (atk.right ? 0.6 : -0.6), state.pos.y + 0.8, state.pos.z), atk.right ? 0xffd67a : 0x8beeff, 20, 7);
          setNarrative("DEFLECTED!", "Your folded scale-foot blocked the strike!", "Release briefly to recharge your guard!");
        } else {
          state.redFlash = 0.88;
          state.camShake = 0.95;
          audio.playWarningPulse();
          spawn3DBurst(new THREE.Vector3(state.pos.x, state.pos.y + 0.8, state.pos.z), 0xff6b6b, 14, 5);
          setNarrative("GUARD BROKEN / MISSED!", "The hit rattled your shell!", "Time your hold right before the next predator lands!");
        }
      }
    }

    stageProgressFill.style.width = `${34 + (state.adultStep / 6) * 16}%`;
    updateThirdPersonCam(lerp(11.0, 9.2, state.shield), lerp(6.4, 5.2, state.shield));
    return;
  }

  // ========== 5) CHEMISTRY STAGE (1 VENT: GREED + PLUME SURGE + TREMOR + SURPRISE PREDATORS!) ==========
  if (state.phase === "chemistry") {
    updateShieldMechanics(dt);
    const { dVent: dv, dSpot: ds, temp: tp } = computeThermalState();

    // Unpredictable Plume Surge at 32% blackness!
    if (!state.surgeDone && state.armorBlackness >= 0.32) {
      state.surgeDone = true;
      state.plumeSurgeActive = true;
      state.chemPredTimer = 0;
      audio.playWarningPulse();
      setNarrative("300°C PLUME SURGE!", "The fiery eruption swings straight toward you!", "Scramble back before you're half-cooked!");
      setPrompt("SCRAMBLE BACK! Superheated plume surging!", true);
    }
    if (state.plumeSurgeActive) {
      state.chemPredTimer += dt;
      state.camShake = Math.max(state.camShake, 0.28);
      if (state.chemPredTimer > 3.4) {
        state.plumeSurgeActive = false;
        setNarrative("SURGE PASSED", "You survived the sulfide pulse—another patch of scales turns black.", "Move back in to keep forging your iron armour.");
      }
    }

    // Chimney Tremor at 66% blackness (same 1 vent cracks & violently shifts the feeding patch!)
    if (!state.tremorDone && !state.plumeSurgeActive && state.armorBlackness >= 0.66) {
      state.tremorDone = true;
      state.camShake = 1.25;
      audio.playWarningPulse();
      audio.playArmorClang();
      spawn3DBurst(new THREE.Vector3(VENT_POS.x, 4.8, VENT_POS.z), 0xff8a3c, 32, 8);
      chimneyTop.rotation.z = -0.18;
      pickNextFeedSpot();
      setNarrative("CHIMNEY TREMOR!", "Rock cracks off the black smoker—the warm spot shifts!", "Follow the golden arrow to the new feeding patch around the vent!");
    }

    // Surprise predator lunge during Chemistry at 50% & 82% blackness!
    if (!state.chemPredActive && !state.plumeSurgeActive && ((state.chemPredDone === 0 && state.armorBlackness >= 0.5) || (state.chemPredDone === 1 && state.armorBlackness >= 0.82))) {
      state.chemPredActive = true;
      state.chemPredTimer = 0;
      const m = state.chemPredDone === 0 ? crab1 : venom1;
      m.visible = true;
      audio.playWarningPulse();
      setNarrative("SURPRISE PREDATOR!", "A hunter lunges while you're forging armour!", "Hold to fold your iron scales before impact!");
    }
    if (state.chemPredActive) {
      state.chemPredTimer += dt;
      const isCrab = state.chemPredDone === 0;
      const m = isCrab ? crab1 : venom1;
      const t = clamp(state.chemPredTimer / 2.4, 0, 1);
      const px = lerp(state.pos.x + (isCrab ? 11 : -11), state.pos.x + (isCrab ? 1.55 : -1.55), t);
      m.position.set(px, getTerrainHeight(px, state.pos.z) + (isCrab ? 0 : 0.2), state.pos.z + 0.35);
      m.lookAt(state.pos.x, m.position.y, state.pos.z);
      state.predatorDist = Math.abs(px - state.pos.x);
      if (t >= 1) {
        m.visible = false;
        state.chemPredActive = false;
        state.chemPredDone += 1;
        if (state.shield > 0.45) {
          state.shieldEnergy = Math.max(0, state.shieldEnergy - 0.25);
          audio.playArmorClang();
          spawn3DBurst(state.pos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xffd67a, 18, 7);
        } else {
          state.redFlash = 0.85;
          state.camShake = 0.9;
          audio.playWarningPulse();
        }
      }
    }

    // Guide arrow points to shifting 5s feeding spot when outside it
    updateGuideUI(ds > 2.35 ? state.feedSpotPos : null, "FEEDING SPOT", "#f5b95b", ds > 2.35 && !state.plumeSurgeActive);

    // Greed Risk/Reward (cannot feed while hiding under rock!)
    state.heatShimmer = clamp((tp - 80) / 145, 0, 0.95);
    if (state.isHidden) {
      updateBioHud("Hidden Under Rock", "NO FEEDING", state.armorBlackness, "Leave the shelter to forge your black iron scales", "#57c8e5");
    } else if (tp > 215) {
      state.redFlash = Math.max(state.redFlash, 0.65);
      state.camShake = Math.max(state.camShake, 0.42);
      state.isFeeding = true;
      state.armorBlackness = clamp(state.armorBlackness + dt * 0.135, 0, 1);
      updateBioHud("SCALDING! (>220°C)", "BACK UP!", state.armorBlackness, "Half-cooked! Scramble back from the fiery chimney!", "#f87171");
    } else if (tp > 90 && dv < 4.0) {
      state.isFeeding = true;
      state.symbiosis = lerp(state.symbiosis, 1, dt * 3);
      state.armorBlackness = clamp(state.armorBlackness + dt * 0.115, 0, 1);
      if (state.totalTime - state.lastChime > 0.95) {
        state.lastChime = state.totalTime;
        audio.playSugarChime();
      }
      updateBioHud("GREEDY ZONE (2.5× SPEED)", `${Math.round(state.armorBlackness * 100)}% BLACK`, state.armorBlackness, "Close to the 300°C eruption — scales darkening fast!", "#fb923c");
    } else if (ds <= 2.35) {
      state.isFeeding = true;
      state.symbiosis = lerp(state.symbiosis, 0.92, dt * 2.2);
      state.armorBlackness = clamp(state.armorBlackness + dt * 0.058, 0, 1);
      if (state.totalTime - state.lastChime > 1.55) {
        state.lastChime = state.totalTime;
        audio.playSugarChime();
      }
      updateBioHud("Iron-Sulfide Armour", `${Math.round(state.armorBlackness * 100)}% BLACK`, state.armorBlackness, "Safe feeding spot — crawl closer to risk 2.5× speed", "#f5b95b");
    } else {
      state.symbiosis = lerp(state.symbiosis, 0.18, dt * 2);
      updateBioHud("Iron-Sulfide Armour", "COLD WATER", state.armorBlackness, "Follow the arrow to the shifting golden feeding spot", "#93acc8");
    }

    lifeFormPill.textContent = state.armorBlackness > 0.85 ? "ADULT • BLACK IRON" : "FORGING IRON SCALES";
    stageProgressFill.style.width = `${50 + state.armorBlackness * 28}%`;
    updateThirdPersonCam(11.2, 6.5);

    if (state.armorBlackness >= 1 && !state.plumeSurgeActive && !state.chemPredActive) {
      state.phase = "reveal";
      state.phaseTime = 0;
      state.heatShimmer = 0;
      updateGuideUI(null, "", "#f5b95b", false);
      lifeFormPill.textContent = "FULLY ARMOURED";
      audio.playArmorClang();
      audio.setAtmosphere("quiet");
      setNarrative(
        "YOU NEARLY DIED BUILDING THIS",
        "You didn't earn this armour.",
        "Your species evolved it over an extremely long time. Every snail at this vent is born ready to grow it."
      );
      setPrompt("", false);
    }
    return;
  }

  // ========== 6) THE REVEAL (~12s) ==========
  if (state.phase === "reveal") {
    state.isFeeding = true;
    state.heatShimmer = 0;
    const a = state.phaseTime * 0.36;
    camPosTarget.set(state.pos.x + Math.sin(a) * 4.8, state.pos.y + 2.2, state.pos.z + Math.cos(a) * 4.8);
    camLookTarget.set(state.pos.x, state.pos.y + 0.75, state.pos.z);
    stageProgressFill.style.width = `${78 + clamp(state.phaseTime / 12, 0, 1) * 10}%`;

    if (state.phaseTime > 5.8 && state.phaseTime < 5.95) {
      setNarrative(
        "AN INVISIBLE GLOBAL ENGINE",
        "Dark-ocean microbes quietly sustain Earth.",
        "From vent plumes where SUP05 bacteria drift over 1 km, to the Red Sea where dark microbes drive ~34% of carbon fixation."
      );
    }
    if (state.phaseTime > 12.0) {
      state.phase = "threat";
      state.phaseTime = 0;
      state.threatStep = 0;
      miningGroup.visible = true;
      miningGroup.position.set(VENT_POS.x, 19, VENT_POS.z + 1.2);
      lifeFormPill.textContent = "DEEP-SEA MINING";
      audio.setAtmosphere("threat");
      audio.playWarningPulse();
      setNarrative(
        "HUMAN INTERFERENCE • DEEP-SEA MINING",
        "Blinding floodlights pierce the pitch-black ocean.",
        "A deep-sea mining machine descends from a ship above—targeting the iron and metals inside your hydrothermal vent."
      );
      setPrompt("Watch above — a mining machine is descending onto your vent", true);
    }
    return;
  }

  // ========== 7) THE THREAT (~26.5s, CLEAR & UNHURRIED) -> MEANINGFUL END SCREEN ==========
  if (state.phase === "threat") {
    const shielding = isShieldHeld();
    state.shield = lerp(state.shield, shielding ? 1 : 0, Math.min(1, dt * 6));
    if (!shielding) moveSnail(dt, 2.0);

    // Machine steadily descends over 13s, cutter drums spin, amber warning beacons flash!
    const descendT = clamp(state.phaseTime / 13.5, 0, 1);
    miningGroup.position.y = lerp(19.0, 6.8, descendT);
    cutterDrumL.rotation.x += dt * 7.5;
    cutterDrumR.rotation.x -= dt * 7.5;

    const beaconPulse = Math.sin(state.totalTime * 10) > 0 ? 1.0 : 0.25;
    beaconMat.color.setRGB(beaconPulse, 0.62 * beaconPulse, 0.1 * beaconPulse);

    // Once drums near the chimney (t > 6.5s), sparks fly and the vent plume chokes out!
    if (state.phaseTime > 6.5 && state.phaseTime < 15.5 && Math.random() < dt * 4.5) {
      spawn3DBurst(new THREE.Vector3(VENT_POS.x + (Math.random() - 0.5) * 2.2, 5.2, VENT_POS.z), 0xffb347, 6, 5);
      state.camShake = Math.max(state.camShake, 0.22);
    }

    state.ventPower = clamp(1 - (state.phaseTime - 6.5) / 10.5, 0, 1);
    state.symbiosis = lerp(state.symbiosis, state.ventPower * 0.85, dt * 0.9);
    state.isFeeding = state.ventPower > 0.25;
    scene.fog.density = lerp(0.021, 0.056, descendT);

    updateBioHud(
      "Throat-Gland Microbes",
      state.ventPower > 0.45 ? "VENT UNDER ATTACK" : state.ventPower > 0.15 ? "VENT FAILING" : "NO SULFUR FUEL",
      state.symbiosis,
      state.ventPower > 0.2 ? "Mining drums are destroying your vent chimney" : "Your iron armour holds—but the vent is dead",
      "#f87171"
    );

    if (state.phaseTime > 6.5 && state.threatStep === 0) {
      state.threatStep = 1;
      audio.playWarningPulse();
      setNarrative(
        "SEAFLOOR SULFIDE MINING",
        "Spinning cutter drums grind the vent chimney down.",
        "The 300°C hydrothermal plume chokes out. You can still hold your iron scales—watch what happens to the sulfur flow."
      );
      setPrompt("Try folding your iron scales as the vent shuts down", true);
    } else if (state.phaseTime > 13.5 && state.threatStep === 1) {
      state.threatStep = 2;
      setNarrative(
        "THE VENT GOES COLD",
        "Your iron armour doesn't crack. But the sulfur is gone.",
        "Without vent chemicals, the bacteria inside your throat gland slowly dim in the dark."
      );
      setPrompt("", false);
    } else if (state.phaseTime > 20.0 && state.threatStep === 2) {
      state.threatStep = 3;
      audio.setAtmosphere("quiet");
      setNarrative("", "The armour that stops crabs can't protect against losing a home.", "");
    } else if (state.phaseTime > 26.5) {
      state.mode = "ending";
      scene.fog.density = 0.021;
      hudTop.classList.remove("is-visible");
      bioHud.classList.remove("is-visible");
      setNarrative("", "", "");
      setPrompt("", false);
      endingScreen.classList.add("is-visible");
      stageProgressFill.style.width = "100%";
      audio.setAtmosphere("quiet");
    }

    stageProgressFill.style.width = `${88 + clamp(state.phaseTime / 26.5, 0, 1) * 12}%`;
    // Wide dramatic angle showing the entire mining machine, its bright floodlights, the vent & your tiny snail!
    camPosTarget.set(state.pos.x * 0.55, state.pos.y + 6.8, state.pos.z + 13.2);
    camLookTarget.set(VENT_POS.x, lerp(5.2, 3.2, descendT), VENT_POS.z);
  }
}

function updateShieldMechanics(dt) {
  if (state.shieldBrokenTimer > 0) {
    state.shieldBrokenTimer = Math.max(0, state.shieldBrokenTimer - dt);
    state.shield = lerp(state.shield, 0, dt * 10);
    if (state.shieldBrokenTimer === 0) state.shieldEnergy = 0.5;
  } else {
    const shielding = isShieldHeld();
    state.shield = lerp(state.shield, shielding ? 1 : 0, Math.min(1, dt * 8));
    if (shielding) {
      state.shieldEnergy = Math.max(0, state.shieldEnergy - dt * 0.3);
      if (state.shieldEnergy <= 0.01) {
        state.shieldBrokenTimer = 2.1;
        state.camShake = 0.55;
        audio.playWarningPulse();
      }
    } else {
      state.shieldEnergy = Math.min(1, state.shieldEnergy + dt * 0.45);
      moveSnail(dt, 2.85);
    }
  }

  if (state.phase === "adult_defend") {
    if (state.shieldBrokenTimer > 0) {
      updateBioHud("Guard Overstrained!", "RECOVERING", 0.05, "You held too long — scales forced open!", "#f87171");
    } else {
      updateBioHud(
        "Scale-Foot Guard",
        state.shield > 0.45 ? "COVERING OPENING" : "READY",
        state.shieldEnergy,
        "Folds scaled foot over shell opening (can't hold forever!)",
        state.shieldEnergy < 0.3 ? "#f87171" : state.shield > 0.45 ? "#7ee8ff" : "#f5b95b"
      );
    }
  }
}

// --- 3D FEEDING & HEAT VFX ---
function updateFeedingVFX(dt) {
  const feedingStrength = state.isFeeding ? state.ventPower : 0;
  const mouthWorld = new THREE.Vector3(0, 0.4, -0.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), state.heading).add(state.pos);

  for (const sp of sulfurFeedWisps) {
    sp.userData.t = (sp.userData.t + dt * sp.userData.speed) % 1;
    const t = sp.userData.t;
    if (feedingStrength < 0.05 || state.mode === "ending") {
      sp.material.opacity = lerp(sp.material.opacity, 0, dt * 5);
      continue;
    }
    const start = sp.userData.isO2
      ? new THREE.Vector3(state.pos.x + sp.userData.arcSide * 2.2, state.pos.y + 1.8, state.pos.z + 2.5)
      : new THREE.Vector3(VENT_POS.x + sp.userData.arcSide * 0.5, 4.8, VENT_POS.z + sp.userData.arcSide * 0.5);
    const mid = start.clone().lerp(mouthWorld, 0.5);
    mid.y += sp.userData.arcHeight;
    mid.x += sp.userData.arcSide * 0.6;

    const inv = 1 - t;
    sp.position.set(
      inv * inv * start.x + 2 * inv * t * mid.x + t * t * mouthWorld.x,
      inv * inv * start.y + 2 * inv * t * mid.y + t * t * mouthWorld.y,
      inv * inv * start.z + 2 * inv * t * mid.z + t * t * mouthWorld.z
    );
    sp.scale.setScalar(lerp(0.56, 0.16, t));
    sp.material.opacity = Math.sin(t * Math.PI) * 0.9 * feedingStrength;
  }

  for (const sp of sugarMotes) {
    sp.userData.t = (sp.userData.t + dt * sp.userData.speed) % 1;
    const t = sp.userData.t;
    if (feedingStrength < 0.05 || state.mode === "ending") {
      sp.material.opacity = lerp(sp.material.opacity, 0, dt * 5);
      continue;
    }
    const ang = sp.userData.angle + state.totalTime * 1.4;
    const rad = sp.userData.radius * (0.5 + t * 0.8);
    sp.position.set(state.pos.x + Math.cos(ang) * rad, state.pos.y + 0.5 + t * 1.65, state.pos.z + Math.sin(ang) * rad);
    sp.scale.setScalar(lerp(0.28, 0.08, t));
    sp.material.opacity = Math.sin(t * Math.PI) * 0.92 * feedingStrength;
  }

  feedRipple.position.set(state.pos.x, getTerrainHeight(state.pos.x, state.pos.z) + 0.1, state.pos.z);
  const rp = (state.totalTime * 0.85) % 1;
  feedRipple.scale.setScalar(lerp(0.75, 1.85, rp));
  feedRipple.material.opacity = feedingStrength > 0.1 ? (1 - rp) * 0.38 * feedingStrength : 0;

  // Fiery embers always rise from the 300°C chimney + intensify around player when hot!
  for (const sp of heatEmbers) {
    sp.userData.t = (sp.userData.t + dt * 1.35) % 1;
    const t = sp.userData.t;
    const a = sp.userData.angle + state.totalTime * 3.2;
    if (state.heatShimmer > 0.18) {
      sp.position.set(state.pos.x + Math.cos(a) * (0.6 + t * 0.7), state.pos.y + 0.3 + t * 1.8, state.pos.z + Math.sin(a) * (0.6 + t * 0.7));
      sp.material.opacity = Math.sin(t * Math.PI) * state.heatShimmer * 0.95;
    } else if (state.ventPower > 0.2) {
      // Rising fiery sparks directly around the 300°C black smoker!
      sp.position.set(VENT_POS.x + Math.cos(a) * (0.5 + t * 1.6), 5.2 + t * 4.5, VENT_POS.z + Math.sin(a) * (0.5 + t * 1.6));
      sp.material.opacity = Math.sin(t * Math.PI) * 0.8 * state.ventPower;
    } else {
      sp.material.opacity = 0;
    }
    sp.scale.setScalar(lerp(0.38, 0.1, t));
  }
}

function syncSnailVisuals() {
  playerGroup.position.copy(state.pos);
  playerGroup.rotation.y = state.heading;
  snailGroup.scale.setScalar(state.bodyScale);

  crackMeshes.forEach((cm, idx) => (cm.visible = idx < state.shellCracks));

  footMesh.scale.set(lerp(1.05, 0.58, state.shield), lerp(1.0, 0.45, state.shield), 0.48);
  tentacleL.visible = state.shield < 0.4;
  tentacleR.visible = state.shield < 0.4;

  const pulse = 0.78 + 0.22 * Math.sin(state.totalTime * (3 + state.symbiosis * 3.5));
  throatGlowMat.opacity = clamp(state.symbiosis * 0.84 * pulse, 0.04, 0.9);
  snailGlowLight.intensity = 0.3 + state.symbiosis * (state.isFeeding ? 3.8 : 2.0) * pulse;

  shellMat.color.copy(new THREE.Color(0xd4c6b2).lerp(new THREE.Color(0x262f3d), state.armorBlackness));
  shellMat.metalness = lerp(0.08, 0.88, state.armorBlackness);
  shellMat.roughness = lerp(0.65, 0.24, state.armorBlackness);

  for (const m of scaleMeshes) {
    const localGrowth = clamp((state.scaleBloom - m.userData.order * 0.42) / 0.58, 0, 1);
    const s = Math.max(0.0001, localGrowth);
    m.scale.set(s, s, s);
    m.visible = localGrowth > 0.01;

    const patchDark = clamp((state.armorBlackness - m.userData.patchThreshold * 0.72) / 0.28, 0, 1);
    m.material.color.copy(new THREE.Color(0xebe4d8).lerp(new THREE.Color(0x1b2230), patchDark));
    m.material.metalness = lerp(0.1, 0.94, patchDark);
    m.material.roughness = lerp(0.55, 0.2, patchDark);

    const bp = m.userData.basePos;
    m.position.set(lerp(bp.x, bp.x * 0.72, state.shield), lerp(bp.y, bp.y + 0.42, state.shield), lerp(bp.z, bp.z * 0.65, state.shield));
    m.rotation.z = lerp(m.userData.baseRot.z, m.userData.side * 0.08, state.shield);
  }

  shieldDomeMat.opacity = state.shield * 0.18;
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
}

animate();
