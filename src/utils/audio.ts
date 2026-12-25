import type { AudioPrefs } from '../types/game';

const AUDIO_STORAGE_KEY = 'race_hw_sw_audio_prefs_v1';

// Helper note-to-Hz map (C major / uplifting Mario-Kart arcade vibe)
const N = {
  _: 0,
  // Bass / low octave
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  // Mid octave (chords & bass bounces)
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  // Melody octave
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  // Sparkle octave
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98,
} as const;

// 64 eighth-note steps (8 full bars: 4-bar Verse A + 4-bar Bright Chorus B) at lively ~145 BPM
const STEP_MS = 186;

const LEAD_MELODY: number[] = [
  // Bar 1 (C) — bouncy racing hook
  N.E5, N._, N.G5, N.E5, N.C6, N._, N.G5, N._,
  // Bar 2 (G)
  N.D5, N.E5, N.F5, N.G5, N.B5, N._, N.G5, N._,
  // Bar 3 (Am)
  N.A5, N._, N.E5, N.A5, N.C6, N._, N.B5, N.A5,
  // Bar 4 (F -> G)
  N.G5, N.F5, N.E5, N.F5, N.G5, N._, N._, N.G5,

  // Bar 5 (F — Bright Chorus Lift!)
  N.A5, N._, N.C6, N.A5, N.G5, N.F5, N.E5, N.F5,
  // Bar 6 (G)
  N.G5, N._, N.B5, N.D6, N.C6, N._, N.B5, N.G5,
  // Bar 7 (Em -> Am)
  N.E6, N._, N.D6, N.C6, N.A5, N._, N.C6, N.E6,
  // Bar 8 (Dm -> G -> C turnaround)
  N.D6, N.C6, N.B5, N.A5, N.G5, N._, N.G5, N._,
];

const BASS_LINE: number[] = [
  // Bar 1 (C)
  N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N.B3,
  // Bar 2 (G)
  N.G3, N._, N.D3, N._, N.G3, N._, N.D3, N.G3,
  // Bar 3 (Am)
  N.A3, N._, N.E3, N._, N.A3, N._, N.E3, N.G3,
  // Bar 4 (F -> G)
  N.F3, N._, N.C3, N._, N.G3, N._, N.B3, N.G3,

  // Bar 5 (F)
  N.F3, N._, N.C4, N.F3, N.F3, N._, N.C4, N.A3,
  // Bar 6 (G)
  N.G3, N._, N.D4, N.G3, N.G3, N._, N.D4, N.B3,
  // Bar 7 (Em -> Am)
  N.E3, N._, N.B3, N.E3, N.A3, N._, N.E4, N.A3,
  // Bar 8 (Dm -> G)
  N.D3, N._, N.A3, N.D3, N.G3, N.D3, N.G3, N._,
];

// Chord stabs (played softly on bouncy off-beats / bar starts)
const CHORDS_BY_BAR: number[][] = [
  [N.C4, N.E4, N.G4], // C
  [N.B3, N.D4, N.G4], // G
  [N.C4, N.E4, N.A4], // Am
  [N.C4, N.F4, N.A4], // F
  [N.C4, N.F4, N.A4], // F
  [N.D4, N.G4, N.B4], // G
  [N.E4, N.G4, N.B4], // Em
  [N.D4, N.F4, N.A4], // Dm
];

// Twinkling arpeggio sparkle notes during Chorus (bars 5-8)
const SPARKLE_ARP: number[] = [
  // Bars 1-4 quiet
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  // Bars 5-8 joyful racing sparkles
  N.C6, 0, N.A5, 0, N.F5, 0, N.C6, 0,
  N.D6, 0, N.B5, 0, N.G5, 0, N.D6, 0,
  N.E6, 0, N.B5, 0, N.C6, 0, N.A5, 0,
  N.F5, 0, N.A5, 0, N.G5, 0, N.B5, 0,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private musicEnabled = true;
  private sfxEnabled = true;
  private wantsMusicPlaying = false;
  private paused = false;

  constructor() {
    try {
      const saved = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AudioPrefs>;
        if (typeof parsed.musicEnabled === 'boolean') this.musicEnabled = parsed.musicEnabled;
        if (typeof parsed.sfxEnabled === 'boolean') this.sfxEnabled = parsed.sfxEnabled;
      }
    } catch {
      // Ignore storage errors
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Warm master compressor so music + SFX stay crisp and balanced on classroom speakers
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.masterGain.connect(compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.42, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      // Build reusable short white-noise buffer for crisp hi-hat / snare
      const len = Math.floor(this.ctx.sampleRate * 0.25);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Autoplay blocked until user gesture
      });
    }
    return this.ctx;
  }

  private savePrefs() {
    try {
      localStorage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify({ musicEnabled: this.musicEnabled, sfxEnabled: this.sfxEnabled }),
      );
    } catch {
      // Ignore storage errors
    }
  }

  public getPrefs(): AudioPrefs {
    return {
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled,
    };
  }

  public unlockAndStartMusic() {
    this.wantsMusicPlaying = true;
    this.ensureContext();
    this.syncMusicLoop();
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.savePrefs();
    if (enabled) {
      this.ensureContext();
    }
    this.syncMusicLoop();
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    this.savePrefs();
    if (enabled) {
      this.ensureContext();
      this.playClick();
    }
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    this.syncMusicLoop();
  }

  private syncMusicLoop() {
    const shouldPlay = this.wantsMusicPlaying && this.musicEnabled && !this.paused;
    if (shouldPlay && this.musicTimer === null) {
      this.tickMusic();
      this.musicTimer = window.setInterval(() => {
        this.tickMusic();
      }, STEP_MS);
    } else if (!shouldPlay && this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // ---- Synthesized Drum Voices ----
  private playKick(ctx: AudioContext, dest: AudioNode, time: number, vol = 0.24) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  private playSnare(ctx: AudioContext, dest: AudioNode, time: number, vol = 0.08) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, time);
    filter.Q.setValueAtTime(1.1, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.1);
  }

  private playHat(ctx: AudioContext, dest: AudioNode, time: number, vol = 0.045) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.038);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.045);
  }

  private tickMusic() {
    const ctx = this.ctx;
    const dest = this.musicGain;
    if (!ctx || !dest || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const step = this.stepIndex % LEAD_MELODY.length;
    const barIndex = Math.floor(step / 8);
    const beatStep = step % 8;
    const isChorus = barIndex >= 4;

    // 1. Drums: upbeat kids-racing groove
    if (beatStep === 0 || beatStep === 4 || (isChorus && beatStep === 2)) {
      this.playKick(ctx, dest, now, isChorus ? 0.25 : 0.2);
    }
    if (beatStep === 2 || beatStep === 6) {
      this.playSnare(ctx, dest, now, isChorus ? 0.085 : 0.065);
    }
    if (beatStep % 2 === 1) {
      this.playHat(ctx, dest, now, isChorus ? 0.05 : 0.032);
    }

    // 2. Funky bouncing bassline
    const bassFreq = BASS_LINE[step];
    if (bassFreq > 0) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.24);
    }

    // 3. Soft upbeat chord stabs on beats 0 and 3 (and 6 in chorus)
    if (beatStep === 0 || beatStep === 3 || (isChorus && beatStep === 6)) {
      const chord = CHORDS_BY_BAR[barIndex] || CHORDS_BY_BAR[0];
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.18);
      });
    }

    // 4. Catchy Dual-Voice Lead Melody (warm velvety square + bright triangle)
    const leadFreq = LEAD_MELODY[step];
    if (leadFreq > 0) {
      const oscMain = ctx.createOscillator();
      const oscSub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscMain.type = 'square';
      oscSub.type = 'triangle';
      oscMain.frequency.setValueAtTime(leadFreq, now);
      oscSub.frequency.setValueAtTime(leadFreq, now);
      oscMain.detune.setValueAtTime(4, now);
      oscSub.detune.setValueAtTime(-4, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isChorus ? 2600 : 2000, now);
      filter.Q.setValueAtTime(1.5, now);

      const dur = beatStep === 6 || beatStep === 7 ? 0.19 : 0.24;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isChorus ? 0.095 : 0.075, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      oscMain.connect(filter);
      oscSub.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      oscMain.start(now);
      oscSub.start(now);
      oscMain.stop(now + dur + 0.02);
      oscSub.stop(now + dur + 0.02);
    }

    // 5. Twinkling Chorus Bell Arpeggio
    const sparkleFreq = SPARKLE_ARP[step];
    if (sparkleFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(sparkleFreq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    this.stepIndex = (this.stepIndex + 1) % LEAD_MELODY.length;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    const dest = this.masterGain || ctx?.destination;
    if (!ctx || !dest) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(620, 820, 0.06, 'triangle', 0.11);
  }

  public playEngineStart() {
    if (!this.sfxEnabled) return;
    // Playful race countdown: Beep - Beep - GO! + rev swoosh
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.11, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.11, 0.16);
    this.playTone(1046.5, 1318.51, 0.28, 'triangle', 0.13, 0.32);
    this.playTone(115, 290, 0.36, 'sawtooth', 0.06, 0.28);
  }

  public playBoost() {
    if (!this.sfxEnabled) return;
    // Sparkly arcade turbo chime
    this.playTone(523.25, 659.25, 0.1, 'triangle', 0.13, 0);
    this.playTone(659.25, 783.99, 0.1, 'triangle', 0.13, 0.06);
    this.playTone(783.99, 1046.5, 0.18, 'triangle', 0.14, 0.12);
    this.playTone(1318.51, 1567.98, 0.22, 'sine', 0.1, 0.16);
    this.playTone(220, 720, 0.2, 'sawtooth', 0.035, 0.04);
  }

  public playDropOk() {
    if (!this.sfxEnabled) return;
    this.playTone(587.33, 880, 0.11, 'triangle', 0.12, 0);
    this.playTone(880, 1174.66, 0.16, 'sine', 0.12, 0.07);
    this.playTone(1318.51, 1567.98, 0.18, 'sine', 0.08, 0.12);
  }

  public playWrong() {
    if (!this.sfxEnabled) return;
    this.playTone(280, 200, 0.14, 'triangle', 0.11, 0);
    this.playTone(220, 165, 0.2, 'sawtooth', 0.055, 0.1);
  }

  public playRoundComplete() {
    if (!this.sfxEnabled) return;
    const notes = [N.C5, N.E5, N.G5, N.C6];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.22, 'triangle', 0.13, idx * 0.09);
      this.playTone(n / 2, n / 2, 0.22, 'sine', 0.06, idx * 0.09);
    });
  }

  public playVictory() {
    if (!this.sfxEnabled) return;
    const fanfare = [
      { f: N.C5, d: 0.13, t: 0 },
      { f: N.E5, d: 0.13, t: 0.1 },
      { f: N.G5, d: 0.13, t: 0.2 },
      { f: N.C6, d: 0.26, t: 0.3 },
      { f: N.G5, d: 0.13, t: 0.52 },
      { f: N.C6, d: 0.45, t: 0.64 },
      { f: N.E6, d: 0.45, t: 0.64 },
    ];
    fanfare.forEach((n) => {
      this.playTone(n.f, n.f * 1.005, n.d, 'triangle', 0.13, n.t);
      this.playTone(n.f / 2, n.f / 2, n.d, 'sine', 0.06, n.t);
    });
  }

  public playTickWarning() {
    if (!this.sfxEnabled) return;
    this.playTone(940, 860, 0.065, 'sine', 0.065);
  }
}

export const soundEngine = new SoundEngine();
