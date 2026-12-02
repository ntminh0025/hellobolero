export class AudioManager {
  constructor() {
    this.ctx = null;
    this.ambientGain = null;
    this.ambientPlaying = false;
    this.timerId = null;
    this.voiceEnabled = false;
  }

  toggleAmbient() {
    if (this.ambientPlaying) {
      this.stopAmbient();
      return false;
    }
    this.startAmbient();
    return true;
  }

  startAmbient() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.055;
      this.ambientGain.connect(this.ctx.destination);

      // Âm thanh không gian bảo tàng nhẹ nhàng theo thang âm ngũ cung (D - F - G - A - C)
      const notes = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66];
      const playTone = () => {
        if (!this.ambientPlaying || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.32, now + 1.4);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);
        osc.connect(g);
        g.connect(this.ambientGain);
        osc.start(now);
        osc.stop(now + 5.0);
      };

      this.ambientPlaying = true;
      playTone();
      this.timerId = setInterval(playTone, 3600);
    } catch {
      this.ambientPlaying = false;
    }
  }

  stopAmbient() {
    this.ambientPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
  }

  speak(text) {
    if (!this.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = 0.96;
      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
      if (viVoice) utter.voice = viVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ TTS
    }
  }

  stopSpeech() {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Bỏ qua
      }
    }
  }
}
