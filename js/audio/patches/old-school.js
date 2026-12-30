import { burst, filter, gain, osc, shaper, sustained, tone } from '../dsp.js';

// Saw + square through a sweeping low-pass: scratchy 90s action synth.
export default {
  trim: 0.9,
  sfxTrim: 1.1,

  chain: (ctx, out) => filter(ctx, 'highpass', 70, 0.7, out),

  voice(ctx, input, { freq, peak }, res) {
    const envelope = { attack: 0.004, decay: 0.09, sustain: 0.55, release: 0.1 };
    return sustained(ctx, input, peak, envelope, (amp, t) => {
      const drive = shaper(ctx, res.warm, amp);
      const lowpass = filter(ctx, 'lowpass', 3800, 1.5, drive);
      lowpass.frequency.setValueAtTime(3800, t);
      lowpass.frequency.setTargetAtTime(2000, t, 0.03);
      return [
        osc(ctx, 'sawtooth', freq, gain(ctx, 0.55, lowpass)),
        osc(ctx, 'square', freq, gain(ctx, 0.25, lowpass)),
      ];
    });
  },

  tick(ctx, out, t, accent, res) {
    burst(ctx, out, res.grain, { t, duration: 0.022, level: 1.3, freq: 2600, q: 2.5 });
    tone(ctx, out, { t, duration: 0.008, freq: 1750, type: 'square', level: 0.3 });
    if (accent) tone(ctx, out, { t, duration: 0.028, freq: 135, to: 75, level: 0.5 });
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    burst(ctx, out, res.grain, { t, duration: 0.07, level: 0.45, type: 'lowpass', freq: 3200 });
    tone(ctx, out, { t, duration: 0.13, freq, type: 'square', level: 0.14, lowpass: 2400 });
    tone(ctx, out, { t, duration: 0.09, freq: freq * 2.76, type: 'square', level: 0.05 });
    tone(ctx, out, { t: t + 0.012, duration: 0.05, freq: freq * 4, to: freq * 8, type: 'square', level: 0.06 });
    if (onPulse) burst(ctx, out, res.white, { t: t + 0.02, duration: 0.04, level: 0.4, type: 'highpass', freq: 5000 });
  },

  combo(ctx, out, t, options, res) {
    this.hit(ctx, out, t, options, res);
    const second = t + 0.13;
    tone(ctx, out, { t: second, duration: 0.2, freq: options.freq / 2, to: options.freq / 4, type: 'sawtooth', level: 0.35, lowpass: 900 });
    burst(ctx, out, res.grain, { t: second, duration: 0.22, level: 0.45, freq: 1100, to: 350 });
  },

  critical(ctx, out, t, options, res) {
    tone(ctx, out, { t, duration: 0.16, freq: 120, to: 55, level: 0.55 });
    burst(ctx, out, res.grain, { t, duration: 0.08, level: 0.2, freq: 700 });
  },

  victory(ctx, out, t, { freq }, res) {
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.1, duration: i === 3 ? 0.9 : 0.4, freq: freq * ratio, type: 'sawtooth', level: 0.18, lowpass: 2600 });
      burst(ctx, out, res.grain, { t: t + i * 0.1, duration: 0.05, level: 0.2, freq: 3000 });
    });
  },

  defeat(ctx, out, t, { freq }, res) {
    tone(ctx, out, { t, duration: 0.8, freq: freq * 0.75, to: freq / 5, type: 'sawtooth', level: 0.3, lowpass: 1800, lowpassTo: 250 });
    burst(ctx, out, res.grain, { t, duration: 0.6, level: 0.25, freq: 900, to: 150 });
  },
};
