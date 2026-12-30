/**
 * Web Audio API procedural synthesizer for KK MindForge.
 * Delivers crisp, musical puzzle-game sound effects (marimba taps,
 * harmonic chimes, gentle feedback) and a warm lo-fi chord progression BGM.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxVolume: number = 0.8;
  private musicVolume: number = 0.4;
  private sfxEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep: number = 0;
  private isBgmPlaying: boolean = false;
  private unlockBound: boolean = false;

  private ensureUnlockListener() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    const resumeAudio = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled && !this.isBgmPlaying) {
        this.startAmbientBgm();
      }
    };
    window.addEventListener('pointerdown', resumeAudio, { passive: true });
    window.addEventListener('keydown', resumeAudio, { passive: true });
  }

  private initCtx() {
    this.ensureUnlockListener();
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public configure(sfxEnabled: boolean, sfxVol: number, musicEnabled: boolean, musicVol: number) {
    this.sfxEnabled = sfxEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    this.musicEnabled = musicEnabled;
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.ensureUnlockListener();

    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(
        this.musicEnabled ? this.musicVolume * 0.22 : 0,
        this.ctx.currentTime,
        0.15
      );
    }

    if (!this.musicEnabled && this.isBgmPlaying) {
      this.stopAmbientBgm();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number,
    targetNode?: AudioNode
  ) {
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(Math.max(0.001, volume), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(targetNode ?? this.ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  // Crisp soft bubble pop for buttons
  public playClick(pitch: number = 640) {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(pitch, 0.065, 'sine', 0.24 * this.sfxVolume, 0, pitch * 1.18);
  }

  // Musical pentatonic marimba tap for keypad digits
  public playKeyPress(digit: number) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 987.77];
    const freq = scale[Math.abs(digit) % scale.length];
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(freq, 0.09, 'triangle', 0.22 * this.sfxVolume, 0, freq * 0.99);
  }

  // Too High hint: clean two-note upward alert chime
  public playGuessHigh() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(587.33, 0.11, 'triangle', 0.24 * this.sfxVolume, 0);
    this.playTone(880.0, 0.16, 'sine', 0.24 * this.sfxVolume, 0.07);
  }

  // Too Low hint: clean two-note warm downward chime
  public playGuessLow() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(523.25, 0.11, 'triangle', 0.24 * this.sfxVolume, 0);
    this.playTone(349.23, 0.16, 'sine', 0.24 * this.sfxVolume, 0.07);
  }

  // Gentle muted double-thump on wrong answer / heart loss
  public playHeartLoss() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(196, 0.12, 'triangle', 0.28 * this.sfxVolume, 0, 110);
    this.playTone(146.83, 0.18, 'sine', 0.25 * this.sfxVolume, 0.09, 82);
  }

  // Bright sparkling chord arpeggio on win / correct answer
  public playCorrect() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.34, 'sine', 0.26 * this.sfxVolume, i * 0.06);
    });
  }

  // Star sparkle chime
  public playStarAward(starIndex: number) {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const pitches = [659.25, 783.99, 987.77, 1318.51];
    const pitch = pitches[Math.min(starIndex, pitches.length - 1)];
    this.playTone(pitch, 0.28, 'sine', 0.28 * this.sfxVolume, 0, pitch * 1.25);
  }

  // Uplifting Victory Fanfare
  public playVictoryFanfare() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.1 },
      { f: 783.99, d: 0.12, t: 0.2 },
      { f: 1046.5, d: 0.28, t: 0.3 },
      { f: 880.0, d: 0.14, t: 0.52 },
      { f: 1046.5, d: 0.45, t: 0.65 },
    ];
    melody.forEach(note => {
      this.playTone(note.f, note.d, 'triangle', 0.28 * this.sfxVolume, note.t);
      this.playTone(note.f * 2, note.d * 0.7, 'sine', 0.1 * this.sfxVolume, note.t);
    });
  }

  // Gentle descending minor cadence for Game Over
  public playGameOver() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.26, 'triangle', 0.24 * this.sfxVolume, idx * 0.15, freq * 0.96);
    });
  }

  // Magical shimmer sweep for hints & powerups
  public playPowerup() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(440, 0.18, 'sine', 0.24 * this.sfxVolume, 0, 880);
    this.playTone(659.25, 0.24, 'triangle', 0.22 * this.sfxVolume, 0.08, 1318.51);
  }

  // Clean woodblock-style timer tick
  public playTimerTick(isUrgent: boolean = false) {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    this.playTone(
      isUrgent ? 1046.5 : 783.99,
      0.045,
      isUrgent ? 'triangle' : 'sine',
      (isUrgent ? 0.24 : 0.12) * this.sfxVolume
    );
  }

  // Warm melodic lo-fi chord progression BGM (Cmaj7 -> Am7 -> Fmaj7 -> G6)
  public startAmbientBgm() {
    if (this.isBgmPlaying || !this.musicEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const master = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, this.ctx.currentTime);

      master.gain.setValueAtTime(this.musicEnabled ? this.musicVolume * 0.22 : 0, this.ctx.currentTime);
      filter.connect(master);
      master.connect(this.ctx.destination);

      this.bgmGain = master;
      this.isBgmPlaying = true;
      this.bgmStep = 0;

      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 329.63], // G6
      ];

      const playStep = () => {
        if (!this.ctx || !this.isBgmPlaying || !this.musicEnabled || this.ctx.state !== 'running') {
          return;
        }
        const chordIdx = Math.floor(this.bgmStep / 4) % chords.length;
        const noteIdx = this.bgmStep % 4;
        const chord = chords[chordIdx];

        // Warm soft pad on beat 0 of each bar
        if (noteIdx === 0) {
          this.playTone(chord[0] * 0.5, 1.8, 'sine', 0.14, 0, undefined, filter);
          this.playTone(chord[2], 1.6, 'sine', 0.07, 0.05, undefined, filter);
        }

        // Gentle plucked arpeggio note
        const arpFreq = chord[noteIdx];
        this.playTone(arpFreq, 0.55, 'triangle', 0.09, 0, undefined, filter);

        this.bgmStep = (this.bgmStep + 1) % (chords.length * 4);
      };

      playStep();
      this.bgmTimer = window.setInterval(playStep, 480);
    } catch {
      this.isBgmPlaying = false;
    }
  }

  public stopAmbientBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmGain && this.ctx) {
      try {
        this.bgmGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
      } catch {
        // ignore
      }
    }
    this.bgmGain = null;
    this.isBgmPlaying = false;
  }

  public toggleBgm() {
    if (this.isBgmPlaying) {
      this.stopAmbientBgm();
    } else {
      this.startAmbientBgm();
    }
  }
}

export const soundFx = new SoundEngine();
