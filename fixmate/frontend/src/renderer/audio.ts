/**
 * FixMate Procedural Web Audio Sound Engine
 * Real-time synthesis synchronized strictly to the 90 BPM tour timeline:
 * 1. Warm ambient 90 BPM chord bed (sine/triangle oscillators with gentle lowpass filter)
 * 2. Deep mechanical thumps on power strokes (fastener breakaway, adhesive shear)
 * 3. Quiet precision clicks on UI button/focus cues
 */
export class FixMateAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isPlayingBed: boolean = false;
  private masterGain: GainNode | null = null;
  private nextChordTime: number = 0;
  private chordIndex: number = 0;

  // 90 BPM: 1 beat = 60 / 90 = 0.6667 seconds. 1 measure (4 beats) = 2.6667 seconds
  private readonly beatDurationSec = 60.0 / 90.0;
  private readonly chords = [
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [130.81, 196.0, 261.63, 329.63], // Cmaj7
    [196.0, 246.94, 293.66, 392.0]   // G6
  ];

  constructor() {
    // Lazy initialize on first user gesture
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.35, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public startAmbientBed() {
    this.initContext();
    if (this.isPlayingBed || !this.ctx || !this.masterGain) return;
    this.isPlayingBed = true;
    this.scheduleNextChord();
  }

  public stopAmbientBed() {
    this.isPlayingBed = false;
  }

  private scheduleNextChord() {
    if (!this.isPlayingBed || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const chordFrequencies = this.chords[this.chordIndex % this.chords.length];
    this.chordIndex++;

    const chordDuration = this.beatDurationSec * 4; // 1 bar (2.67s)

    // Synthesize warm polyphonic pad
    chordFrequencies.forEach(freq => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const filter = this.ctx!.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.8);
      gain.gain.linearRampToValueAtTime(0.035, now + chordDuration - 0.4);
      gain.gain.linearRampToValueAtTime(0, now + chordDuration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(now);
      osc.stop(now + chordDuration);
    });

    // Schedule next bar
    setTimeout(() => {
      this.scheduleNextChord();
    }, (chordDuration - 0.1) * 1000);
  }

  /**
   * Deep mechanical thump on power strokes
   */
  public playMechanicalThump(intensity: number = 1.0) {
    this.initContext();
    if (this.isMuted || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.22);

    const amp = 0.45 * Math.min(1.5, intensity);
    gain.gain.setValueAtTime(amp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playBreakawayThump() {
    this.playMechanicalThump(1.3);
  }

  /**
   * Quiet high precision click on button/camera cues
   */
  public playPrecisionClick() {
    this.initContext();
    if (this.isMuted || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1850, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.03);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.035);
  }
}

export const audioEngine = new FixMateAudioEngine();
