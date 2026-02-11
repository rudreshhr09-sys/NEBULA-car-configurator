export class AudioSystem {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 0.3; // Low volume default
    }

    playTone(freq, type, duration) {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playClick() {
        // High pitched "tech" blip
        this.playTone(1200, 'sine', 0.1);
        setTimeout(() => this.playTone(600, 'square', 0.05), 50);
    }

    playHover() {
        // Subtle low frequency hum
        this.playTone(200, 'sine', 0.1);
    }

    playSuccess() {
        // Ascending major arpeggio
        this.playTone(440, 'sine', 0.2); // A4
        setTimeout(() => this.playTone(554, 'sine', 0.2), 100); // C#5
        setTimeout(() => this.playTone(659, 'sine', 0.4), 200); // E5
    }

    playError() {
        // Descending dissonant
        this.playTone(300, 'sawtooth', 0.3);
        setTimeout(() => this.playTone(200, 'sawtooth', 0.3), 150);
    }
}
