/**
 * Procedural Deep-Sea Ambient Audio Engine (Web Audio API)
 * Zero external audio assets required; gently reacts to symbiosis, heartbeats,
 * iron-scale impacts, and deep-sea mining disruption.
 */
class AbyssAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.droneGain = null;
    this.droneFilter = null;
    this.enabled = true;
    this.initialized = false;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 0.55 : 0;
    this.master.connect(this.ctx.destination);

    // Abyssal low-frequency ocean drone
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.2;

    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = "lowpass";
    this.droneFilter.frequency.value = 135;

    const osc1 = this.ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 46;

    const osc2 = this.ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 69;

    // Gentle filtered water noise
    const noiseLen = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.18;

    osc1.connect(this.droneFilter);
    osc2.connect(this.droneFilter);
    noiseSrc.connect(noiseGain);
    noiseGain.connect(this.droneFilter);

    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.master);

    osc1.start();
    osc2.start();
    noiseSrc.start();

    this.initialized = true;
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(flag ? 0.55 : 0, this.ctx.currentTime, 0.12);
    }
  }

  setAtmosphere(mode) {
    if (!this.initialized || !this.droneFilter) return;
    const now = this.ctx.currentTime;
    if (mode === "warm") {
      this.droneFilter.frequency.setTargetAtTime(190, now, 0.8);
      this.droneGain.gain.setTargetAtTime(0.24, now, 0.8);
    } else if (mode === "threat") {
      this.droneFilter.frequency.setTargetAtTime(90, now, 1.2);
      this.droneGain.gain.setTargetAtTime(0.32, now, 0.8);
    } else if (mode === "quiet") {
      this.droneFilter.frequency.setTargetAtTime(110, now, 1.2);
      this.droneGain.gain.setTargetAtTime(0.11, now, 1.0);
    } else {
      this.droneFilter.frequency.setTargetAtTime(140, now, 0.8);
      this.droneGain.gain.setTargetAtTime(0.2, now, 0.8);
    }
  }

  playHeartbeat(strength = 0.6) {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const beat = (offset, freq, vol) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(vol * strength, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
    };
    beat(0, 66, 0.26);
    beat(0.19, 54, 0.17);
  }

  playSugarChime() {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 440.0, 523.25, 587.33, 659.25];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  playArmorClang() {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    [220, 347, 512].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.35);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  playWarningPulse() {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 260;
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.linearRampToValueAtTime(74, now + 0.55);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  playLightStar() {
    if (!this.initialized || !this.enabled) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99];
    chord.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.055, now + i * 0.06 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 1.4);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 1.45);
    });
  }
}

window.AbyssAudio = AbyssAudio;
