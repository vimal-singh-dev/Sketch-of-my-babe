// Delicate procedural Web Audio sparkle chime engine (zero external assets)
class SparkleAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastChimeTime = 0;
  // Soft pentatonic frequencies (E major / C# minor dreamy shimmer)
  private readonly scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      this.ensureContext();
    }
  }

  public isEnabled() {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playSparkle(intensity = 0.5, pitchOffset = 0) {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastChimeTime < 95) return;
    this.lastChimeTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const idx = Math.floor(Math.abs(pitchOffset * this.scale.length + Math.random() * 2)) % this.scale.length;
    const baseFreq = this.scale[idx];

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);

    harm.type = 'triangle';
    harm.frequency.setValueAtTime(baseFreq * 2, now);

    const peak = Math.min(0.08, 0.02 + intensity * 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.22, now);

    osc.connect(gain);
    harm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 0.7);
    harm.stop(now + 0.7);
  }

  public playBloomChord() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  }
}

export const sparkleAudio = new SparkleAudioEngine();
