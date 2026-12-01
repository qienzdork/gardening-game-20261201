// audio.js — every sound and the music are synthesised live with WebAudio.
// No audio files, no copied tunes: short tones and filtered noise, composed here.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.melodyStep = 0;
  }

  /** Lazily create the audio context on the first user gesture. */
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ensure()) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A splash of filtered noise for watering. */
  splash() {
    if (!this.ensure()) return;
    const dur = 0.35;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }

  play(name) {
    if (!this.ensure()) return;
    switch (name) {
      case 'plant':
        this.tone(320, 0.12, 'sine', 0.2, 0, 520);
        this.tone(520, 0.1, 'sine', 0.12, 0.07);
        break;
      case 'water':
        this.splash();
        this.tone(240, 0.2, 'sine', 0.08, 0.05, 180);
        break;
      case 'harvest':
        this.tone(523, 0.12, 'triangle', 0.2);
        this.tone(659, 0.12, 'triangle', 0.2, 0.09);
        this.tone(784, 0.2, 'triangle', 0.22, 0.18);
        break;
      case 'coin':
        this.tone(988, 0.09, 'square', 0.08);
        this.tone(1319, 0.16, 'square', 0.08, 0.07);
        break;
      case 'dig':
        this.tone(180, 0.12, 'sawtooth', 0.1, 0, 90);
        break;
      case 'error':
        this.tone(160, 0.15, 'square', 0.08, 0, 110);
        break;
      case 'day':
        this.tone(392, 0.14, 'triangle', 0.18);
        this.tone(523, 0.14, 'triangle', 0.18, 0.12);
        this.tone(659, 0.22, 'triangle', 0.18, 0.24);
        break;
      case 'win':
        [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.2, i * 0.13));
        break;
      default:
        break;
    }
  }

  /** A gentle pentatonic loop, one soft note at a time. */
  startMusic() {
    if (this.musicTimer) return;
    const scale = [262, 294, 330, 392, 440, 523, 587, 659];
    const pattern = [0, 2, 4, 7, 4, 2, 5, 3, 0, 2, 4, 5, 7, 5, 3, 2];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn) return;
      const step = pattern[this.melodyStep % pattern.length];
      this.melodyStep++;
      this.tone(scale[step], 0.5, 'sine', 0.05);
      if (this.melodyStep % 4 === 0) this.tone(scale[0] / 2, 0.9, 'sine', 0.035);
    }, 340);
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    return this.musicOn;
  }
}
