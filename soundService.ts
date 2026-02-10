
class SoundService {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  private createGain(duration: number, volume: number = 0.1) {
    const gain = this.ctx!.createGain();
    gain.gain.setValueAtTime(volume, this.ctx!.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + duration);
    gain.connect(this.ctx!.destination);
    return gain;
  }

  // --- NEW SOFT WRONG SOUNDS ---

  private playSoftWrongA() {
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.4, 0.08);
    osc.type = 'sine'; // Soft wave
    osc.frequency.setValueAtTime(200, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx!.currentTime + 0.3);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.4);
  }

  private playSoftWrongB() {
    this.init();
    // Double pulse sound
    [0, 0.15].forEach(delay => {
      const osc = this.ctx!.createOscillator();
      const gain = this.createGain(0.1, 0.06);
      osc.type = 'triangle'; // Smooth but distinct
      osc.frequency.setValueAtTime(150, this.ctx!.currentTime + delay);
      osc.connect(gain);
      osc.start(this.ctx!.currentTime + delay);
      osc.stop(this.ctx!.currentTime + delay + 0.1);
    });
  }

  /**
   * Randomly chooses one of two soft wrong sounds.
   * Beginner-friendly and non-jarring.
   */
  playRandomWrongSound() {
    if (this.muted) return;
    const choice = Math.random() > 0.5;
    if (choice) {
      this.playSoftWrongA();
    } else {
      this.playSoftWrongB();
    }
  }

  // --- HACKER VS DEFENDER ---

  playHackerAttackAlert() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.5, 0.05);
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, this.ctx!.currentTime);
    osc.frequency.setValueAtTime(1000, this.ctx!.currentTime + 0.1);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.5);
  }

  playHackerDefenseBlock() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.3, 0.1);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1600, this.ctx!.currentTime + 0.05);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.3);
  }

  playHackerError() {
    this.playRandomWrongSound();
  }

  playHackerVictory() {
    if (this.muted) return;
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime + i * 0.15);
      gain.gain.setValueAtTime(0, this.ctx!.currentTime + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.1, this.ctx!.currentTime + i * 0.15 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + i * 0.15 + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(this.ctx!.currentTime + i * 0.15);
      osc.stop(this.ctx!.currentTime + i * 0.15 + 0.4);
    });
  }

  // --- DEEPFAKE DEFENDER ---

  playDeepfakeAppear() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.4, 0.03);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, this.ctx!.currentTime + 0.2);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.4);
  }

  playDeepfakeSuccess() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.5, 0.08);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx!.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(1320, this.ctx!.currentTime + 0.1); // E6
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.5);
  }

  playDeepfakeFail() {
    this.playRandomWrongSound();
  }

  playDeepfakeRoundEnd() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(1.0, 0.05);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx!.currentTime + 0.5);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 1.0);
  }

  // --- CYBER SECURITY QUIZ ---

  playQuizPop() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.2, 0.05);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx!.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx!.currentTime + 0.05);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.2);
  }

  playQuizCorrect() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx!.createOscillator();
    const gain = this.createGain(0.4, 0.1);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, this.ctx!.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(1046.50, this.ctx!.currentTime + 0.1); // C6
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx!.currentTime + 0.4);
  }

  playQuizWrong() {
    this.playRandomWrongSound();
  }

  playQuizFinish() {
    if (this.muted) return;
    this.init();
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800 + Math.random() * 400, this.ctx!.currentTime);
        gain.gain.setValueAtTime(0.05, this.ctx!.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start();
        osc.stop(this.ctx!.currentTime + 0.5);
      }, i * 200);
    }
  }

  // --- GENERAL / LEGACY ---
  playCorrect() { this.playQuizCorrect(); }
  playWrong() { this.playRandomWrongSound(); }
  playLevelUp() { this.playHackerVictory(); }
}

export const soundService = new SoundService();
