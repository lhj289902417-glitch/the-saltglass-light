// audio.js — every sound is synthesised with WebAudio: waves and wind from
// filtered noise, a plucked music-box tune written for this game, and small
// effects for clicks, keys and the clockwork crank. No audio files, so the
// game stays silent until the player's first click, as browsers require.

const MELODY = [
  // A slow harbour tune in A minor, one note per beat, 0 = rest.
  440, 0, 523.25, 659.25, 587.33, 0, 523.25, 440,
  392, 0, 440, 523.25, 493.88, 0, 0, 0,
  440, 0, 523.25, 659.25, 783.99, 0, 659.25, 587.33,
  523.25, 0, 493.88, 440, 0, 0, 0, 0,
];
const ROOTS = [110, 87.31, 98, 110]; // A2 F2 G2 A2, one per bar

export class SoundBoard {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.scene = 'harbor';
    this.beat = 0;
    this.nextBeatAt = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.startAmbience();
    this.nextBeatAt = this.ctx.currentTime + 0.4;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  }

  setScene(scene) {
    this.scene = scene;
    if (!this.ctx) return;
    // Waves outside, muffled indoors; fire crackle only in the cottage.
    const t = this.ctx.currentTime;
    const waveLevel = scene === 'harbor' ? 0.16 : scene === 'lamp' ? 0.07 : 0.035;
    this.waveGain.gain.linearRampToValueAtTime(waveLevel, t + 1.2);
    this.fireGain.gain.linearRampToValueAtTime(scene === 'cottage' ? 0.05 : 0.0, t + 1.2);
  }

  noiseBuffer() {
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      // Pinkish noise: white noise softened by a one-pole filter.
      const white = Math.random() * 2 - 1;
      last = last * 0.94 + white * 0.06;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  startAmbience() {
    const ctx = this.ctx;
    const noise = this.noiseBuffer();
    const loop = (filterType, freq, gainValue) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = gainValue;
      src.connect(filter).connect(gain).connect(this.master);
      src.start();
      return gain;
    };
    this.waveGain = loop('lowpass', 480, 0.16);
    this.fireGain = loop('bandpass', 2400, 0.0);
    // Slow swell on the waves, like sets rolling in.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(this.waveGain.gain);
    lfo.start();
  }

  // Called every frame; schedules the music-box tune a little ahead.
  update() {
    if (!this.ctx || this.muted) return;
    const beatLen = 0.62;
    while (this.nextBeatAt < this.ctx.currentTime + 0.35) {
      const note = MELODY[this.beat % MELODY.length];
      if (note) this.pluck(note, this.nextBeatAt, 0.11);
      if (this.beat % 8 === 0) {
        this.pluck(ROOTS[(this.beat / 8) % ROOTS.length], this.nextBeatAt, 0.07);
      }
      if (this.scene === 'lamp' && this.beat % 2 === 0) this.tick(this.nextBeatAt);
      this.beat += 1;
      this.nextBeatAt += beatLen;
    }
    if (this.nextBeatAt < this.ctx.currentTime) this.nextBeatAt = this.ctx.currentTime + 0.1;
  }

  pluck(freq, at, volume) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.value = freq * 2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.6);
    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.35;
    osc.connect(gain);
    harm.connect(harmGain).connect(gain);
    gain.connect(this.master);
    osc.start(at);
    harm.start(at);
    osc.stop(at + 1.7);
    harm.stop(at + 1.7);
  }

  tone(freq, dur, type = 'sine', volume = 0.12, slideTo = null) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const at = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain).connect(this.master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  click() { this.tone(880, 0.07, 'triangle', 0.06); }
  step() { this.tone(140, 0.06, 'sine', 0.025, 90); }
  pickup() { this.tone(660, 0.12, 'triangle', 0.1); setTimeout(() => this.tone(990, 0.16, 'triangle', 0.1), 70); }
  unlock() { this.tone(320, 0.09, 'square', 0.05); setTimeout(() => this.tone(520, 0.14, 'square', 0.05), 110); }
  splash() { this.tone(420, 0.3, 'sine', 0.08, 140); }
  purr() { for (let i = 0; i < 5; i += 1) setTimeout(() => this.tone(72, 0.16, 'sawtooth', 0.035), i * 170); }
  tick(at) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 1900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.018, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
    osc.connect(gain).connect(this.master);
    osc.start(at);
    osc.stop(at + 0.04);
  }
  ratchet() { for (let i = 0; i < 6; i += 1) setTimeout(() => this.tone(1500 - i * 90, 0.04, 'square', 0.045), i * 65); }
  matchStrike() { this.tone(2400, 0.18, 'sawtooth', 0.03, 700); }
  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.pluck(f, this.ctx.currentTime, 0.14), i * 150);
    });
  }
  gull() { this.tone(1350, 0.35, 'sine', 0.035, 900); }
}
