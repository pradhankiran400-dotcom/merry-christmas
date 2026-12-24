// Procedural Web Audio API sound engine — zero external audio assets required.

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noiseBurst(duration: number, filterFreq: number, volume = 0.12, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  public playClick() {
    this.tone(520, 0.06, "triangle", 0.05, 0, 340);
  }

  public playDrop() {
    this.tone(240, 0.14, "sine", 0.09, 0, 460);
    this.tone(420, 0.08, "triangle", 0.04, 0.05, 580);
  }

  public playWhisk() {
    this.noiseBurst(0.14, 900, 0.05, 0);
    this.tone(310, 0.12, "sine", 0.03, 0, 380);
  }

  public playOvenDoor() {
    this.tone(160, 0.18, "triangle", 0.08, 0, 110);
    this.noiseBurst(0.1, 420, 0.05, 0.03);
  }

  public playOvenDing() {
    this.tone(1046.5, 0.65, "sine", 0.09, 0);
    this.tone(1568, 0.7, "sine", 0.05, 0.05);
  }

  public playSprinkle() {
    const base = 700 + Math.random() * 350;
    this.tone(base, 0.07, "sine", 0.05, 0, base * 1.25);
  }

  public playRibbonUntie() {
    this.noiseBurst(0.28, 2200, 0.04, 0);
    this.tone(440, 0.25, "sine", 0.06, 0.04, 660);
    this.tone(660, 0.28, "sine", 0.05, 0.12, 880);
  }

  public playBoxOpen() {
    this.noiseBurst(0.22, 700, 0.05, 0);
    // Warm cozy major-7th arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.45, "sine", 0.065, idx * 0.065);
    });
  }

  public playCrunch() {
    // Layered crisp cookie/chocolate bite
    this.noiseBurst(0.09, 1800, 0.16, 0);
    this.noiseBurst(0.07, 2900, 0.12, 0.04);
    this.noiseBurst(0.08, 1300, 0.1, 0.08);
    this.tone(180, 0.06, "triangle", 0.06, 0, 90);
  }

  public playSip() {
    this.noiseBurst(0.24, 1100, 0.05, 0);
    this.tone(320, 0.22, "sine", 0.05, 0.04, 480);
  }

  public playSqueak() {
    this.tone(620, 0.11, "sine", 0.07, 0, 980);
    this.tone(980, 0.14, "sine", 0.06, 0.09, 760);
  }

  public playSlice() {
    this.noiseBurst(0.16, 1400, 0.07, 0);
    this.tone(420, 0.12, "triangle", 0.04, 0.02, 260);
  }

  public playPetal() {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880];
    const pick = pentatonic[Math.floor(Math.random() * pentatonic.length)];
    this.tone(pick, 0.35, "sine", 0.05, 0);
  }
}

export const soundFX = new CozyAudioEngine();
