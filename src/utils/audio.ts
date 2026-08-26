/**
 * Web Audio API procedural synthesizer for Number Quest.
 * Provides high quality retro-arcade and modern orchestral sound effects
 * and ambient atmospheric synthesizer pads without needing external assets.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxVolume: number = 0.8;
  private musicVolume: number = 0.4;
  private sfxEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private bgmNodes: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;
  private isBgmPlaying: boolean = false;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public configure(sfxEnabled: boolean, sfxVol: number, musicEnabled: boolean, musicVol: number) {
    this.sfxEnabled = sfxEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    this.musicEnabled = musicEnabled;
    this.musicVolume = Math.max(0, Math.min(1, musicVol));

    if (this.bgmNodes && this.bgmNodes.gain) {
      this.bgmNodes.gain.gain.setValueAtTime(this.musicEnabled ? this.musicVolume * 0.12 : 0, this.ctx?.currentTime || 0);
    }
  }

  // Quick crisp UI click / tap
  public playClick(pitch: number = 600) {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.5, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.3 * this.sfxVolume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // Keypad press sound
  public playKeyPress(digit: number) {
    const baseFreq = 400 + (digit % 10) * 45;
    this.playClick(baseFreq);
  }

  // Higher Guess Feedback (disabled)
  public playGuessHigh() {}

  // Lower Guess Feedback (disabled)
  public playGuessLow() {}

  // Heart Loss (disabled)
  public playHeartLoss() {}

  // Correct Guess & Victory (sparkling harmonic major triad)
  public playCorrect() {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const now = this.ctx!.currentTime + i * 0.08;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.4 * this.sfxVolume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  // Star Earned Chime (disabled)
  public playStarAward(starIndex: number) {}

  // Level Complete / Victory Fanfare (disabled)
  public playVictoryFanfare() {}

  // Game Over Sound (disabled)
  public playGameOver() {}

  // Hint activation power-up whoosh (disabled)
  public playPowerup() {}

  // Timer Tick (disabled)
  public playTimerTick(isUrgent: boolean = false) {}

  // Ambient Procedural Synth BGM (disabled)
  public startAmbientBgm() {}

  public stopAmbientBgm() {}

  public toggleBgm() {}
}

export const soundFx = new SoundEngine();
