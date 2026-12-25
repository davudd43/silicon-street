// Pure Web Audio API procedural sound synthesizer (no external mp3 dependencies)

class SoundEngineImpl {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(m: boolean): void {
    this.muted = m;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationMs: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delayMs = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  public probeOk(): void {
    this.playTone(1760, 120, 'sine', 0.05);
  }

  public probeShort(): void {
    this.playTone(165, 280, 'sawtooth', 0.07);
    this.playTone(110, 260, 'square', 0.05, 80);
  }

  public biosPostOk(): void {
    this.playTone(980, 130, 'square', 0.045);
  }

  public biosPostFail(): void {
    this.playTone(440, 320, 'square', 0.05, 0);
    this.playTone(440, 320, 'square', 0.05, 420);
    this.playTone(390, 420, 'square', 0.05, 840);
  }

  public solderSizzle(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2600;
    const gain = ctx.createGain();
    gain.gain.value = 0.055;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  public screwTurn(): void {
    this.playTone(320, 45, 'triangle', 0.05, 0);
    this.playTone(540, 40, 'triangle', 0.04, 45);
  }

  public fanSpinUp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.9);
    osc.frequency.exponentialRampToValueAtTime(220, now + 1.8);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.9);
  }

  public cashChime(): void {
    this.playTone(880, 90, 'sine', 0.05, 0);
    this.playTone(1320, 180, 'sine', 0.06, 70);
  }

  public auctionBid(): void {
    this.playTone(620, 70, 'triangle', 0.055);
  }

  public auctionGavel(): void {
    this.playTone(180, 120, 'square', 0.07, 0);
    this.playTone(140, 160, 'square', 0.07, 150);
  }

  public raidAlert(): void {
    this.playTone(680, 220, 'sawtooth', 0.05, 0);
    this.playTone(460, 220, 'sawtooth', 0.05, 220);
    this.playTone(680, 220, 'sawtooth', 0.05, 440);
  }

  public errorBuzz(): void {
    this.playTone(180, 160, 'sawtooth', 0.05);
  }

  public click(): void {
    this.playTone(740, 28, 'triangle', 0.03);
  }
}

export const soundEngine = new SoundEngineImpl();
