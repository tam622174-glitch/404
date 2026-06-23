class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  public enabled: boolean = false;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Cute short bloop sound
  public playBloop(freq: number = 300, duration: number = 0.15) {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      // Sweeping frequency slightly downwards for a cute effect
      osc.frequency.exponentialRampToValueAtTime(freq * 0.4, this.ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio bloop playback failed:", e);
    }
  }

  // Retro chiptune laser chirp
  public playLaser(upward: boolean = false) {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      const startFreq = upward ? 150 : 1200;
      const endFreq = upward ? 1000 : 80;
      const duration = 0.25;

      osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio laser playback failed:", e);
    }
  }

  // Wailing double oscillator alarm for Panic Button
  public playPanicAlarm(durationSec: number = 1.5) {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = "sawtooth";
      osc2.type = "square";

      // Slight detune for fat sound
      osc1.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc2.frequency.setValueAtTime(444, this.ctx.currentTime);

      // LFO modulation to make the alarm wail wau-wau-wau
      const modulation = this.ctx.createOscillator();
      const modulationGain = this.ctx.createGain();
      
      modulation.frequency.setValueAtTime(6, this.ctx.currentTime); // 6 Hz wail rate
      modulationGain.gain.setValueAtTime(150, this.ctx.currentTime);

      modulation.connect(modulationGain);
      modulationGain.connect(osc1.frequency);
      modulationGain.connect(osc2.frequency);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + durationSec);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      modulation.start();
      osc1.start();
      osc2.start();

      modulation.stop(this.ctx.currentTime + durationSec);
      osc1.stop(this.ctx.currentTime + durationSec);
      osc2.stop(this.ctx.currentTime + durationSec);
    } catch (e) {
      console.warn("Audio alarm playback failed:", e);
    }
  }

  // Fun coin-bloop retro sound
  public playCoin() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "square";
      const now = this.ctx.currentTime;

      // Arpeggio: play 523Hz (C5) then 659Hz (E5) then 880Hz (A5)
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.08);
      osc.frequency.setValueAtTime(880, now + 0.16);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(now + 0.3);
    } catch (e) {
      console.warn("Audio coin playback failed:", e);
    }
  }

  // Synthesized explosion noise
  public playExplosion() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const bufferSize = this.ctx.sampleRate * 0.4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate white noise
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Add low-pass filter to sound deep
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(800, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.4);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.4);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noiseNode.start();
      noiseNode.stop(this.ctx.currentTime + 0.4);
    } catch (e) {
      console.warn("Audio explosion playback failed:", e);
    }
  }

  // Retro sci-fi alien beam
  public playAlienBeam() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(100, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(1800, this.ctx.currentTime + 0.35);
      osc.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 0.7);
      
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.7);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.7);
    } catch (e) {
      console.warn("Alien beam audio failed:", e);
    }
  }

  // Cybernetic stuttering glitch
  public playGlitch() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 7; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(600 + Math.random() * 1400, now + i * 0.05);
        gain.gain.setValueAtTime(0.04, now + i * 0.05);
        gain.gain.setValueAtTime(0, now + i * 0.05 + 0.035);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.04);
      }
    } catch (e) {
      console.warn("Glitch audio failed:", e);
    }
  }

  // Retro arcade cascade downs
  public playArcadeCrash() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const duration = 0.6;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1400, now);
      for (let t = 0; t < 6; t++) {
        const stepTime = now + (t * (duration / 6));
        osc.frequency.setValueAtTime(1400 - (t * 220), stepTime);
      }
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.linearRampToValueAtTime(0.001, now + duration);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + duration);
    } catch (e) {
      console.warn("Arcade crash audio failed:", e);
    }
  }

  // Screaming robot frequency synthesizer modulation
  public playRobotScream() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      
      const osc = this.ctx.createOscillator();
      const modulator = this.ctx.createOscillator();
      const modulatorGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      modulator.type = "sawtooth";

      osc.frequency.setValueAtTime(250, this.ctx.currentTime);
      modulator.frequency.setValueAtTime(50, this.ctx.currentTime);
      modulatorGain.gain.setValueAtTime(300, this.ctx.currentTime);

      modulator.connect(modulatorGain);
      modulatorGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      modulator.start();
      osc.start();

      modulator.stop(this.ctx.currentTime + 0.5);
      osc.stop(this.ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("Robot scream audio failed:", e);
    }
  }

  // Master dispatcher to play a random chaotic noise
  public playRandomChaoticNoise() {
    if (!this.enabled) return;
    const choices = [
      () => this.playPanicAlarm(1.2),
      () => this.playExplosion(),
      () => this.playAlienBeam(),
      () => this.playGlitch(),
      () => this.playArcadeCrash(),
      () => this.playRobotScream()
    ];
    const trigger = choices[Math.floor(Math.random() * choices.length)];
    trigger();
  }
}

export const audioSynth = new SoundSynthesizer();
