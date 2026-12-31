import { EXPERIENCE_CONTENT } from '../config/content';

/**
 * Optional, gesture-gated audio controller.
 *
 * Uses a custom soundtrack placed at `public/audio/soundtrack.mp3` if present,
 * and otherwise synthesises a gentle music-box / soft piano ambience with the
 * Web Audio API plus delicate tactile interaction sound effects.
 */
class UniverseAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private customAudioChecked = false;
  private useCustomAudio = false;
  private enabled = false;
  private volume = 0.42;
  private step = 0;

  // Dreamy F major 9 / D minor 9 / Bb maj7 / C6 music-box arpeggio
  private readonly melodyNotes: Array<{ freq: number; bass?: number; vel: number }> = [
    { freq: 523.25, bass: 174.61, vel: 0.7 }, // C5 / F3
    { freq: 659.25, vel: 0.55 }, // E5
    { freq: 783.99, vel: 0.58 }, // G5
    { freq: 698.46, vel: 0.5 }, // F5
    { freq: 659.25, bass: 146.83, vel: 0.65 }, // E5 / D3
    { freq: 587.33, vel: 0.52 }, // D5
    { freq: 523.25, vel: 0.56 }, // C5
    { freq: 440.0, vel: 0.46 }, // A4
    { freq: 587.33, bass: 116.54, vel: 0.62 }, // D5 / Bb2
    { freq: 698.46, vel: 0.58 }, // F5
    { freq: 880.0, vel: 0.64 }, // A5
    { freq: 783.99, vel: 0.5 }, // G5
    { freq: 659.25, bass: 130.81, vel: 0.62 }, // E5 / C3
    { freq: 523.25, vel: 0.48 }, // C5
    { freq: 587.33, vel: 0.5 }, // D5
    { freq: 659.25, vel: 0.42 }, // E5
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private async checkCustomAudio(): Promise<boolean> {
    if (this.customAudioChecked) return this.useCustomAudio;
    this.customAudioChecked = true;
    try {
      const res = await fetch(EXPERIENCE_CONTENT.customAudioUrl, {
        method: 'HEAD',
      });
      if (res.ok && res.headers.get('content-type')?.includes('audio')) {
        const audio = new Audio(EXPERIENCE_CONTENT.customAudioUrl);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = this.volume * 0.7;
        this.customAudio = audio;
        this.useCustomAudio = true;
      }
    } catch {
      this.useCustomAudio = false;
    }
    return this.useCustomAudio;
  }

  public async setEnabled(next: boolean): Promise<void> {
    this.enabled = next;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(next ? this.volume : 0, now, 0.14);

    if (next) {
      const hasCustom = await this.checkCustomAudio();
      if (hasCustom && this.customAudio) {
        this.stopMusicBoxLoop();
        this.customAudio.volume = this.volume * 0.7;
        void this.customAudio.play().catch(() => {
          this.startMusicBoxLoop();
        });
      } else {
        this.startMusicBoxLoop();
      }
      this.startSoftWind();
    } else {
      this.stopMusicBoxLoop();
      this.stopSoftWind();
      this.customAudio?.pause();
    }
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.masterGain && this.enabled) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume * 0.7;
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  private playMusicBoxTone(freq: number, velocity: number, duration = 2.6): void {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest || !this.enabled) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.12, now);
    harmGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.095 * velocity, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  private startMusicBoxLoop(): void {
    if (this.musicTimer !== null) return;
    const tick = () => {
      if (!this.enabled) return;
      const note = this.melodyNotes[this.step % this.melodyNotes.length];
      this.playMusicBoxTone(note.freq, note.vel, 2.8);
      if (note.bass) {
        this.playMusicBoxTone(note.bass, 0.42, 4.2);
      }
      this.step += 1;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 920);
  }

  private stopMusicBoxLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startSoftWind(): void {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest || this.windNode) return;
    try {
      const len = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.8;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      const gain = ctx.createGain();
      gain.gain.value = 0.06;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      source.start();
      this.windNode = source;
    } catch {
      // Soft wind is purely decorative.
    }
  }

  private stopSoftWind(): void {
    if (this.windNode) {
      try {
        this.windNode.stop();
        this.windNode.disconnect();
      } catch {
        // Ignore already-stopped nodes.
      }
      this.windNode = null;
    }
  }

  public playSparkle(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const freqs = [1046.5, 1318.5, 1567.98, 2093.0];
    freqs.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.34, 1.3), idx * 55);
    });
  }

  public playTransition(): void {
    if (!this.enabled) return;
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.42, 2.0), idx * 75);
    });
  }

  public playPaperOpen(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.masterGain;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);
    this.playSparkle();
  }

  public playBlowOut(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.masterGain;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.58);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);
    window.setTimeout(() => this.playSparkle(), 360);
  }

  public playMidnightChime(): void {
    if (!this.enabled) return;
    // Soft bell chime chord
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.58, 3.6), idx * 90);
    });
  }

  public playFireworkPop(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.masterGain;
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.25);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.3);
    window.setTimeout(() => {
      this.playMusicBoxTone(1046.5 + Math.random() * 620, 0.2, 0.9);
    }, 60);
  }

  public playGiftOpen(): void {
    if (!this.enabled) return;
    const arp = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    arp.forEach((f, idx) => {
      window.setTimeout(() => this.playMusicBoxTone(f, 0.45, 2.4), idx * 65);
    });
  }
}

export const audioController = new UniverseAudioController();
