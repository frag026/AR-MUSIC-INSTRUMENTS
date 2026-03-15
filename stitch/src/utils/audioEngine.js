import * as Tone from 'tone';

class AudioEngine {
  constructor() {
    this.initialized = false;
    this.meter = null;
    this.mic = null;
    this.analyser = null;
    this.waveformAnalyser = null;
    this.micStream = null;
    
    this.audioFeatures = {
      volume: 0,
      bass: 0,
      mid: 0,
      high: 0,
    };
  }

  async init() {
    if (this.initialized) return;
    await Tone.start();

    try {
      this.mic = new Tone.UserMedia();
      await this.mic.open();

      this.meter = new Tone.Meter();
      this.mic.connect(this.meter);

      this.analyser = new Tone.Analyser('fft', 64);
      this.mic.connect(this.analyser);

      this.waveformAnalyser = new Tone.Analyser('waveform', 256);
      this.mic.connect(this.waveformAnalyser);

      this.initialized = true;
    } catch (err) {
      console.error('Microphone initialization failed:', err);
      throw err;
    }
  }

  updateAudioFeatures() {
    if (!this.initialized || !this.analyser) return this.audioFeatures;

    const volume = Tone.dbToGain(this.meter.getValue() || -100);
    const fft = this.analyser.getValue();
    
    // Simple frequency banding
    let bassSum = 0;
    let midSum = 0;
    let highSum = 0;
    
    // 64 bins
    for (let i = 0; i < 8; i++) bassSum += Math.max(0, (fft[i] + 100) / 100);
    for (let i = 8; i < 32; i++) midSum += Math.max(0, (fft[i] + 100) / 100);
    for (let i = 32; i < 64; i++) highSum += Math.max(0, (fft[i] + 100) / 100);
    
    this.audioFeatures = {
      volume: Math.min(1, volume * 10), // amplify slightly
      bass: bassSum / 8,
      mid: midSum / 24,
      high: highSum / 32,
    };

    return this.audioFeatures;
  }

  getFrequencyData() {
    if (!this.analyser) return new Float32Array(64);
    return this.analyser.getValue();
  }

  getWaveformData() {
    if (!this.waveformAnalyser) return new Float32Array(256);
    return this.waveformAnalyser.getValue();
  }

  dispose() {
    if (this.mic) {
      this.mic.close();
      this.mic.dispose();
    }
    if (this.meter) this.meter.dispose();
    if (this.analyser) this.analyser.dispose();
    if (this.waveformAnalyser) this.waveformAnalyser.dispose();
    this.initialized = false;
  }
}

export const audioEngine = new AudioEngine();
export default audioEngine;
