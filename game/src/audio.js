// Every sound in Gobble Dash is synthesised live with WebAudio: no audio
// files, no network. A small board of named effects plus a cheerful
// banjo-ish pluck loop for the farmyard and a tenser pulse for the kitchen.
// The context is created lazily on the first player gesture, so browsers
// that block autoplay never throw.

const NOTE_NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteFrequency(note, octave) {
  const semitone = NOTE_NAMES[note[0]] + (note.includes('#') ? 1 : 0);
  const midi = 12 * (octave + 1) + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class SoundBoard {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.mode = 'farm';
    this.noiseBuffer = null;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.context.destination);
      const length = this.context.sampleRate;
      this.noiseBuffer = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    } catch (error) {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone({ frequency = 440, endFrequency = null, type = 'sine', at = 0, length = 0.15, volume = 0.25 }) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + at;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== null) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + length);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + length + 0.05);
  }

  noise({ at = 0, length = 0.2, volume = 0.2, lowpass = 1200 }) {
    if (!this.context || this.muted || !this.noiseBuffer) return;
    const start = this.context.currentTime + at;
    const source = this.context.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
    source.stop(start + length + 0.05);
  }

  // The turkey's signature: three quick descending gobbles.
  gobble() {
    const base = 340;
    [0, 0.09, 0.18].forEach((at, index) => {
      this.tone({ frequency: base - index * 55, endFrequency: base - index * 55 - 120, type: 'square', at, length: 0.09, volume: 0.16 });
    });
  }

  hop() {
    this.tone({ frequency: 300, endFrequency: 620, type: 'triangle', length: 0.12, volume: 0.22 });
  }

  pickup(golden) {
    this.tone({ frequency: noteFrequency('E', 5), type: 'sine', length: 0.1, volume: 0.25 });
    this.tone({ frequency: noteFrequency(golden ? 'B' : 'G', 5), type: 'sine', at: 0.07, length: 0.14, volume: 0.25 });
  }

  dash() {
    this.noise({ length: 0.25, volume: 0.18, lowpass: 2400 });
    this.tone({ frequency: 220, endFrequency: 520, type: 'sawtooth', length: 0.2, volume: 0.1 });
  }

  thud() {
    this.noise({ length: 0.14, volume: 0.3, lowpass: 500 });
    this.tone({ frequency: 120, endFrequency: 60, type: 'sine', length: 0.16, volume: 0.3 });
  }

  hurt() {
    this.tone({ frequency: 520, endFrequency: 140, type: 'sawtooth', length: 0.3, volume: 0.22 });
    this.noise({ length: 0.2, volume: 0.2, lowpass: 900 });
  }

  sizzle() {
    this.noise({ length: 0.5, volume: 0.16, lowpass: 3200 });
  }

  // A short rising alarm while the farmer is about to grab the turkey.
  alarm() {
    this.tone({ frequency: 660, endFrequency: 660, type: 'square', length: 0.09, volume: 0.1 });
    this.tone({ frequency: 660, endFrequency: 660, type: 'square', at: 0.12, length: 0.09, volume: 0.1 });
  }

  hideRustle() {
    this.noise({ length: 0.35, volume: 0.14, lowpass: 900 });
  }

  win() {
    const tune = [['C', 5, 0], ['E', 5, 0.12], ['G', 5, 0.24], ['C', 6, 0.36], ['G', 5, 0.52], ['C', 6, 0.64]];
    tune.forEach(([note, octave, at]) => {
      this.tone({ frequency: noteFrequency(note, octave), type: 'triangle', at, length: 0.22, volume: 0.26 });
    });
  }

  lose() {
    const tune = [['G', 4, 0], ['E', 4, 0.18], ['C', 4, 0.36], ['G', 3, 0.58]];
    tune.forEach(([note, octave, at]) => {
      this.tone({ frequency: noteFrequency(note, octave), type: 'triangle', at, length: 0.28, volume: 0.24 });
    });
  }

  // A light plucked loop: farmyard bounce in the field, a tenser
  // minor pulse once the turkey is inside the kitchen.
  startMusic(mode) {
    this.mode = mode;
    if (!this.context || this.musicTimer) return;
    const farmLine = ['C', 'E', 'G', 'E', 'A', 'G', 'E', 'C'];
    const kitchenLine = ['A', 'C', 'E', 'C', 'A', 'E', 'D', 'B'];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.context || this.context.state !== 'running') return;
      const line = this.mode === 'kitchen' ? kitchenLine : farmLine;
      const note = line[this.musicStep % line.length];
      const octave = this.mode === 'kitchen' ? 3 : 4;
      this.tone({ frequency: noteFrequency(note, octave), type: 'triangle', length: 0.22, volume: 0.07 });
      if (this.musicStep % 2 === 0) {
        this.tone({ frequency: noteFrequency(this.mode === 'kitchen' ? 'A' : 'C', 2), type: 'sine', length: 0.3, volume: 0.09 });
      }
      this.musicStep += 1;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
