'use client';

type TrackType = 'calm' | 'rain' | 'upbeat' | 'focus';

interface AudioTrack {
  name: string;
  description: string;
  emoji: string;
}

export const trackInfo: Record<TrackType, AudioTrack> = {
  calm: { name: 'Calm Ambient', description: 'Gentle drone tones for relaxation', emoji: '🌙' },
  rain: { name: 'Rain Sounds', description: 'Soothing rain with soft pads', emoji: '🌧️' },
  upbeat: { name: 'Lo-fi Upbeat', description: 'Warm, positive ambient tones', emoji: '☀️' },
  focus: { name: 'Focus Flow', description: 'Neutral tones to sharpen attention', emoji: '🎯' },
};

export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private currentTrack: TrackType | null = null;
  private isPlaying = false;

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.ctx;
  }

  private stopAllNodes() {
    this.activeNodes.forEach(node => {
      try {
        (node as OscillatorNode | AudioBufferSourceNode).stop?.();
        node.disconnect();
      } catch {}
    });
    this.activeNodes = [];
    if (this.masterGain) {
      this.masterGain.disconnect();
      this.masterGain = null;
    }
  }

  private createMasterGain(ctx: AudioContext, volume: number): GainNode {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume * 0.4, ctx.currentTime + 2);
    gain.connect(ctx.destination);
    return gain;
  }

  private playCalm(ctx: AudioContext, master: GainNode) {
    const frequencies = [55, 82.5, 110, 165];
    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.value = freq;

      filter.type = 'lowpass';
      filter.frequency.value = 400;
      filter.Q.value = 0.5;

      oscGain.gain.value = 0.15 / (i + 1);

      // Slow tremolo LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.08 + i * 0.02;
      lfoGain.gain.value = 0.05;
      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);
      lfo.start();

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(master);
      osc.start();

      this.activeNodes.push(osc, lfo);
    });

    // Subtle noise floor
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.015;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 200;
    noise.connect(noiseFilter);
    noiseFilter.connect(master);
    noise.start();
    this.activeNodes.push(noise);
  }

  private playRain(ctx: AudioContext, master: GainNode) {
    // Shaped white noise for rain
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Pink noise approximation
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + white * 0.5362) * 0.11;
      }
    }
    const rain = ctx.createBufferSource();
    rain.buffer = buffer;
    rain.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.3;

    const filter2 = ctx.createBiquadFilter();
    filter2.type = 'highshelf';
    filter2.frequency.value = 4000;
    filter2.gain.value = -6;

    rain.connect(filter);
    filter.connect(filter2);
    filter2.connect(master);
    rain.start();
    this.activeNodes.push(rain);

    // Low rumble
    const rumble = ctx.createOscillator();
    const rumbleGain = ctx.createGain();
    rumble.type = 'sine';
    rumble.frequency.value = 60;
    rumbleGain.gain.value = 0.06;
    rumble.connect(rumbleGain);
    rumbleGain.connect(master);
    rumble.start();
    this.activeNodes.push(rumble);
  }

  private playUpbeat(ctx: AudioContext, master: GainNode) {
    const scale = [261.63, 293.66, 329.63, 392, 440, 523.25]; // C major pentatonic
    let noteIndex = 0;
    const tempo = 0.5;

    const playNote = () => {
      if (!this.isPlaying) return;
      const freq = scale[noteIndex % scale.length];
      noteIndex++;

      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;

      const now = ctx.currentTime;
      env.gain.setValueAtTime(0, now);
      env.gain.linearRampToValueAtTime(0.12, now + 0.05);
      env.gain.exponentialRampToValueAtTime(0.001, now + tempo * 0.9);

      osc.connect(env);
      env.connect(master);
      osc.start(now);
      osc.stop(now + tempo);

      setTimeout(playNote, tempo * 1000 * (0.8 + Math.random() * 0.4));
    };

    playNote();

    // Warm pad background
    [220, 330, 440].forEach((freq, i) => {
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = 'sine';
      pad.frequency.value = freq;
      padGain.gain.value = 0.05 / (i + 1);
      pad.connect(padGain);
      padGain.connect(master);
      pad.start();
      this.activeNodes.push(pad);
    });
  }

  private playFocus(ctx: AudioContext, master: GainNode) {
    // Binaural-like focus tones
    const baseFreq = 200;
    const beatFreq = 10; // Alpha waves

    const left = ctx.createOscillator();
    const right = ctx.createOscillator();
    const merger = ctx.createChannelMerger(2);
    const leftGain = ctx.createGain();
    const rightGain = ctx.createGain();

    left.type = 'sine';
    right.type = 'sine';
    left.frequency.value = baseFreq;
    right.frequency.value = baseFreq + beatFreq;
    leftGain.gain.value = 0.15;
    rightGain.gain.value = 0.15;

    left.connect(leftGain);
    right.connect(rightGain);
    leftGain.connect(merger, 0, 0);
    rightGain.connect(merger, 0, 1);
    merger.connect(master);

    left.start();
    right.start();
    this.activeNodes.push(left, right);

    // Subtle texture
    const bufferSize = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.008;
    const texture = ctx.createBufferSource();
    texture.buffer = buffer;
    texture.loop = true;
    texture.connect(master);
    texture.start();
    this.activeNodes.push(texture);
  }

  async play(track: TrackType, volume: number = 0.7) {
    this.stop();
    const ctx = this.getContext();
    if (ctx.state === 'suspended') await ctx.resume();

    this.currentTrack = track;
    this.isPlaying = true;
    this.masterGain = this.createMasterGain(ctx, volume);

    switch (track) {
      case 'calm': this.playCalm(ctx, this.masterGain); break;
      case 'rain': this.playRain(ctx, this.masterGain); break;
      case 'upbeat': this.playUpbeat(ctx, this.masterGain); break;
      case 'focus': this.playFocus(ctx, this.masterGain); break;
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.linearRampToValueAtTime(0, now + 1.5);
      setTimeout(() => this.stopAllNodes(), 1600);
    } else {
      this.stopAllNodes();
    }
    this.currentTrack = null;
  }

  setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.linearRampToValueAtTime(volume * 0.4, this.ctx.currentTime + 0.5);
    }
  }

  getCurrentTrack() { return this.currentTrack; }
  getIsPlaying() { return this.isPlaying; }
}

export const audioEngine = typeof window !== 'undefined' ? new AmbientAudioEngine() : null;
