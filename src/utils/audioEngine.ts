import type { BackroomsLevel, BiomeType, SurvivalClass } from '../types/backrooms';

interface AmbientMood {
  progressions: number[][]; // 4-voice warm frequencies in Hz (kept <= 520Hz)
  subRoots: number[];       // quiet warm low-end root notes (50–85Hz)
  padFilterHz: number;      // soft lowpass cutoff
  noteScale: number[];      // gentle warm harmonic notes (220–494Hz)
  warmthLevel: number;      // subtle room/tape bed multiplier
}

function getBiomeMood(biome: BiomeType, sdClass: SurvivalClass): AmbientMood {
  const somber =
    sdClass === 'class-4' || sdClass === 'class-5' || sdClass === 'deadzone';

  switch (biome) {
    case 'poolrooms':
    case 'ocean':
    case 'cave':
      return {
        // Dm9 -> Bbmaj7 -> Gm9 -> Am7 (spacious, tranquil aquatic chords)
        progressions: [
          [146.83, 220.0, 261.63, 329.63],
          [116.54, 174.61, 220.0, 293.66],
          [98.0, 146.83, 220.0, 261.63],
          [110.0, 164.81, 220.0, 261.63],
        ],
        subRoots: [73.42, 58.27, 49.0, 55.0],
        padFilterHz: 390,
        noteScale: [261.63, 293.66, 329.63, 392.0, 440.0],
        warmthLevel: 0.72,
      };

    case 'arcade':
    case 'hotel':
    case 'stopmotion':
    case 'suburbs':
      return {
        // Cmaj9 -> Am9 -> Fmaj9 -> G6sus4 (warm nostalgic analog synth-pad)
        progressions: [
          [130.81, 196.0, 246.94, 293.66],
          [110.0, 164.81, 246.94, 261.63],
          [174.61, 220.0, 261.63, 329.63],
          [196.0, 246.94, 293.66, 329.63],
        ],
        subRoots: [65.41, 55.0, 87.31, 49.0],
        padFilterHz: 440,
        noteScale: [246.94, 261.63, 293.66, 329.63, 392.0],
        warmthLevel: 0.65,
      };

    case 'darkness':
    case 'void':
    case 'hospital_run':
      return {
        // Cm9 -> Abmaj7 -> Fm9 -> Gsus4 (deep nocturnal reflective ambient)
        progressions: [
          [130.81, 155.56, 196.0, 293.66],
          [103.83, 155.56, 196.0, 246.94],
          [87.31, 130.81, 196.0, 233.08],
          [98.0, 146.83, 196.0, 261.63],
        ],
        subRoots: [65.41, 51.91, 43.65, 49.0],
        padFilterHz: somber ? 260 : 320,
        noteScale: [233.08, 261.63, 293.66, 349.23, 392.0],
        warmthLevel: 0.8,
      };

    case 'pipe_tunnel':
    case 'electrical':
    case 'parking_warehouse':
    case 'subway':
      return {
        // Am9 -> Fmaj7 -> Dm9 -> Em7 (deep subterranean warmth, zero harsh buzz)
        progressions: [
          [110.0, 164.81, 196.0, 246.94],
          [87.31, 130.81, 164.81, 220.0],
          [146.83, 174.61, 220.0, 261.63],
          [164.81, 196.0, 246.94, 293.66],
        ],
        subRoots: [55.0, 43.65, 73.42, 82.41],
        padFilterHz: 300,
        noteScale: [220.0, 246.94, 261.63, 329.63, 392.0],
        warmthLevel: 0.85,
      };

    case 'forest':
    case 'wheat':
    case 'desert':
    case 'snow':
      return {
        // Ebmaj9 -> Cm7 -> Abmaj7 -> Bb6 (open twilight horizon pads)
        progressions: [
          [155.56, 196.0, 233.08, 349.23],
          [130.81, 155.56, 196.0, 233.08],
          [103.83, 155.56, 196.0, 261.63],
          [116.54, 174.61, 196.0, 293.66],
        ],
        subRoots: [77.78, 65.41, 51.91, 58.27],
        padFilterHz: 380,
        noteScale: [233.08, 261.63, 311.13, 349.23, 392.0],
        warmthLevel: 0.75,
      };

    case 'yellow_lobby':
    case 'office':
    case 'atrium':
    case 'library':
    default:
      return {
        // Fmaj9 -> Dm7 -> Cmaj9 -> Am7 (calm late-night empty hallway warmth)
        progressions: [
          [174.61, 220.0, 261.63, 329.63],
          [146.83, 174.61, 220.0, 261.63],
          [130.81, 196.0, 246.94, 293.66],
          [110.0, 164.81, 196.0, 261.63],
        ],
        subRoots: [87.31, 73.42, 65.41, 55.0],
        padFilterHz: 360,
        noteScale: [220.0, 261.63, 293.66, 329.63, 392.0],
        warmthLevel: 0.7,
      };
  }
}

class LiminalAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private earSafeFilter: BiquadFilterNode | null = null;

  private padFilter: BiquadFilterNode | null = null;
  private padGain: GainNode | null = null;
  private padVoices: Array<{ oscA: OscillatorNode; oscB: OscillatorNode }> = [];

  private subOsc: OscillatorNode | null = null;
  private subGain: GainNode | null = null;

  private roomWarmthGain: GainNode | null = null;
  private echoSendGain: GainNode | null = null;

  private activeNodes: AudioNode[] = [];
  private activeIntervals: number[] = [];

  private isStarted = false;
  private isMuted = false;
  private volume = 0.35; // gentle default (0..1)
  private chordStep = 0;
  private evolutionPhase = 0;
  private currentMood: AmbientMood = getBiomeMood('yellow_lobby', 'class-1');

  private computeEffectiveGain(): number {
    if (this.isMuted) return 0;
    // Gentle logarithmic-like curve capped at comfortable ear-safe headroom
    return Math.pow(Math.max(0, Math.min(1, this.volume)), 1.65) * 0.42;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master ear-safe chain: gentle lowpass -> soft compressor -> masterGain -> destination
      this.earSafeFilter = this.ctx.createBiquadFilter();
      this.earSafeFilter.type = 'lowpass';
      this.earSafeFilter.frequency.value = 920;
      this.earSafeFilter.Q.value = 0.5;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -20;
      compressor.knee.value = 24;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.04;
      compressor.release.value = 0.35;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.earSafeFilter.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createWarmNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Double-smoothed brownian warmth (completely free of high-frequency hiss)
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = b0 * 0.985 + white * 0.015;
      b1 = b1 * 0.96 + b0 * 0.04;
      data[i] = b1 * 4.2;
    }
    return buffer;
  }

  private createWarmStereoEcho(ctx: AudioContext, dest: AudioNode): GainNode {
    const send = ctx.createGain();
    send.gain.value = 1;

    const delayL = ctx.createDelay(2.0);
    const delayR = ctx.createDelay(2.0);
    delayL.delayTime.value = 0.62;
    delayR.delayTime.value = 0.94;

    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 680;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.44;
    fbR.gain.value = 0.4;

    const wetOut = ctx.createGain();
    wetOut.gain.value = 0.42;

    send.connect(delayL);
    send.connect(delayR);

    delayL.connect(fbL);
    fbL.connect(damp);
    delayR.connect(fbR);
    fbR.connect(damp);

    damp.connect(delayR);
    damp.connect(delayL);

    delayL.connect(wetOut);
    delayR.connect(wetOut);
    wetOut.connect(dest);

    this.activeNodes.push(send, delayL, delayR, damp, fbL, fbR, wetOut);
    return send;
  }

  private buildAmbientGraph(ctx: AudioContext): void {
    if (!this.earSafeFilter) return;
    const now = ctx.currentTime;

    this.echoSendGain = this.createWarmStereoEcho(ctx, this.earSafeFilter);

    // 1. Soft Low-Pass Filtered Ambient Chord Pad (4 dual-oscillator warm voices)
    this.padGain = ctx.createGain();
    this.padGain.gain.setValueAtTime(0.24, now);

    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.setValueAtTime(this.currentMood.padFilterHz, now);
    this.padFilter.Q.value = 0.65;

    // Slow breathing filter LFO (25-second swell cycle)
    const breatheLfo = ctx.createOscillator();
    breatheLfo.type = 'sine';
    breatheLfo.frequency.value = 0.04;
    const breatheDepth = ctx.createGain();
    breatheDepth.gain.value = 75;
    breatheLfo.connect(breatheDepth);
    breatheDepth.connect(this.padFilter.frequency);
    breatheLfo.start(now);

    this.padFilter.connect(this.padGain);
    this.padGain.connect(this.earSafeFilter);
    this.padGain.connect(this.echoSendGain);

    const initialChord = this.currentMood.progressions[0];
    this.padVoices = initialChord.map((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      oscA.type = 'sine';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq, now);
      oscB.detune.setValueAtTime(idx % 2 === 0 ? 5 : -5, now);

      const gA = ctx.createGain();
      const gB = ctx.createGain();
      gA.gain.value = 0.14 / (1 + idx * 0.12);
      gB.gain.value = 0.045 / (1 + idx * 0.12);

      oscA.connect(gA);
      oscB.connect(gB);
      gA.connect(voiceGain);
      gB.connect(voiceGain);
      voiceGain.connect(this.padFilter!);

      oscA.start(now);
      oscB.start(now);
      this.activeNodes.push(oscA, oscB, gA, gB, voiceGain);
      return { oscA, oscB };
    });

    this.activeNodes.push(this.padGain, this.padFilter, breatheLfo, breatheDepth);

    // 2. Quiet Warm Sub-Bass Depth (single clean sine root note)
    this.subGain = ctx.createGain();
    this.subGain.gain.setValueAtTime(0.085, now);
    this.subOsc = ctx.createOscillator();
    this.subOsc.type = 'sine';
    this.subOsc.frequency.setValueAtTime(this.currentMood.subRoots[0], now);
    this.subOsc.connect(this.subGain);
    this.subGain.connect(this.earSafeFilter);
    this.subOsc.start(now);
    this.activeNodes.push(this.subOsc, this.subGain);

    // 3. Subtle Room / Tape Warmth (velvety ultra-low-passed analog air)
    this.roomWarmthGain = ctx.createGain();
    this.roomWarmthGain.gain.setValueAtTime(0.055 * this.currentMood.warmthLevel, now);

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.createWarmNoiseBuffer(ctx, 6);
    noiseSrc.loop = true;

    const warmthLp = ctx.createBiquadFilter();
    warmthLp.type = 'lowpass';
    warmthLp.frequency.value = 210;
    warmthLp.Q.value = 0.5;

    noiseSrc.connect(warmthLp);
    warmthLp.connect(this.roomWarmthGain);
    this.roomWarmthGain.connect(this.earSafeFilter);
    noiseSrc.start(now);
    this.activeNodes.push(noiseSrc, warmthLp, this.roomWarmthGain);

    // 4. Autonomous Gentle Harmonic Notes (soft felt/bell swells every ~6.5s)
    const noteTimer = window.setInterval(() => {
      this.triggerSoftHarmonicNote();
    }, 6500);
    this.activeIntervals.push(noteTimer);

    // 5. Autonomous Chord Progression & Mood Drift (crossfades smoothly every ~15s)
    const chordTimer = window.setInterval(() => {
      this.chordStep = (this.chordStep + 1) % this.currentMood.progressions.length;
      this.evolutionPhase += 0.65;
      this.applyMood(4.2);
    }, 15000);
    this.activeIntervals.push(chordTimer);
  }

  private triggerSoftHarmonicNote(): void {
    if (!this.ctx || !this.earSafeFilter || !this.echoSendGain || !this.isStarted || this.isMuted) {
      return;
    }
    if (Math.random() > 0.68) return;

    const t = this.ctx.currentTime;
    const scale = this.currentMood.noteScale;
    const freq = scale[Math.floor(Math.random() * scale.length)];

    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    lp.type = 'lowpass';
    lp.frequency.value = 640;

    // Very soft bloom attack (0.45s) and long dreamy tail (4.2s)
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.earSafeFilter);
    g.connect(this.echoSendGain);

    osc.start(t);
    osc.stop(t + 4.5);
  }

  private applyMood(glideSeconds = 3.2): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const chord =
      this.currentMood.progressions[
        this.chordStep % this.currentMood.progressions.length
      ];
    const root =
      this.currentMood.subRoots[
        this.chordStep % this.currentMood.subRoots.length
      ];

    this.padVoices.forEach((voice, idx) => {
      const targetFreq = chord[idx % chord.length];
      voice.oscA.frequency.setTargetAtTime(targetFreq, now, glideSeconds);
      voice.oscB.frequency.setTargetAtTime(targetFreq, now, glideSeconds);
    });

    this.subOsc?.frequency.setTargetAtTime(root, now, glideSeconds);

    if (this.padFilter) {
      const subtleDrift =
        this.currentMood.padFilterHz * (0.9 + 0.18 * Math.sin(this.evolutionPhase));
      this.padFilter.frequency.setTargetAtTime(subtleDrift, now, glideSeconds);
    }

    if (this.roomWarmthGain) {
      this.roomWarmthGain.gain.setTargetAtTime(
        0.055 * this.currentMood.warmthLevel,
        now,
        glideSeconds
      );
    }
  }

  public ensureStarted(level?: BackroomsLevel): void {
    if (level) {
      this.currentMood = getBiomeMood(level.biome, level.sdClass);
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (!this.isStarted) {
      this.buildAmbientGraph(ctx);
      this.isStarted = true;
      this.applyMood(1.5);
    }

    this.masterGain.gain.setTargetAtTime(
      this.computeEffectiveGain(),
      ctx.currentTime,
      1.1
    );
  }

  public adaptToLevel(level: BackroomsLevel): void {
    this.currentMood = getBiomeMood(level.biome, level.sdClass);
    this.chordStep = (this.chordStep + 1) % this.currentMood.progressions.length;
    this.evolutionPhase += 0.5;
    if (this.isStarted) {
      this.applyMood(3.0);
    }
  }

  public setVolume(percent: number): void {
    this.volume = Math.max(0, Math.min(1, percent / 100));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.computeEffectiveGain(),
        this.ctx.currentTime,
        0.12
      );
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!muted && !this.isStarted) {
      this.ensureStarted();
      return;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.computeEffectiveGain(),
        this.ctx.currentTime,
        0.35
      );
    }
  }

  public dispose(): void {
    this.activeIntervals.forEach((id) => window.clearInterval(id));
    this.activeIntervals = [];
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore cleanup errors on already-stopped nodes
      }
    });
    this.activeNodes = [];
    this.padVoices = [];
    this.isStarted = false;
  }
}

export const audioEngine = new LiminalAmbientAudioEngine();
