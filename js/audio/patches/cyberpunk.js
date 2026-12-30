import { burst, filter, gain, osc, shaper, sustained, tone } from '../dsp.js';

// 30 % pulse plus triangle, with a bit-crushed attack layer.
export default {
  trim: 1.13,
  sfxTrim: 1.4,

  chain: (ctx, out) => filter(ctx, 'lowpass', 7000, 0.5, out),

  voice(ctx, input, { freq, peak }, res) {
    const envelope = { attack: 0.003, decay: 0.1, sustain: 0.55, release: 0.075 };
    const crush = shaper(ctx, res.crush, gain(ctx, peak * 0.3, input));
    tone(ctx, crush, { t: ctx.currentTime, duration: 0.045, freq: freq * 2, type: 'sawtooth', level: 1 });
    return sustained(ctx, input, peak, envelope, (amp) => {
      const drive = shaper(ctx, res.soft, amp);
      return [
        osc(ctx, res.pulse30, freq, gain(ctx, 0.45, drive)),
        osc(ctx, 'triangle', freq, gain(ctx, 0.45, drive)),
      ];
    });
  },

  tick(ctx, out, t, accent, res) {
    burst(ctx, out, res.crushed, { t, duration: 0.016, level: accent ? 1.1 : 0.8, freq: accent ? 5200 : 3200 });
    if (accent) tone(ctx, out, { t: t + 0.018, duration: 0.012, freq: 1200, type: 'square', level: 0.5 });
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    burst(ctx, out, res.crushed, { t, duration: 0.045, level: 0.4, type: 'highpass', freq: 1500 });
    tone(ctx, out, { t, duration: 0.04, freq: freq * 2, type: 'square', level: 0.14 });
    tone(ctx, out, { t: t + 0.04, duration: 0.06, freq: freq * 4, type: 'square', level: 0.11 });
    if (onPulse) {
      for (const delay of [0, 0.012]) {
        tone(ctx, out, { t: t + delay, duration: 0.005, freq: 3500, type: 'square', level: 0.25 });
      }
    }
  },

  combo(ctx, out, t, { freq, onPulse }, res) {
    [1, 1.5, 2, 3, 4].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.045, duration: 0.055, freq: freq * ratio, type: 'square', level: 0.15 });
    });
    burst(ctx, out, res.crushed, { t, duration: 0.05, level: 0.35, type: 'highpass', freq: 1500 });
    burst(ctx, out, res.crushed, { t: t + 0.22, duration: 0.16, level: 0.25, type: 'lowpass', freq: 6000, to: 500 });
    if (onPulse) tone(ctx, out, { t: t + 0.012, duration: 0.008, freq: 3500, type: 'square', level: 0.25 });
  },

  critical(ctx, out, t) {
    tone(ctx, out, { t, duration: 0.07, freq: 880, type: 'square', level: 0.18 });
    tone(ctx, out, { t: t + 0.085, duration: 0.09, freq: 660, type: 'square', level: 0.18 });
  },

  victory(ctx, out, t, { freq }) {
    [1, 1.25, 1.5, 2, 2.5, 3, 4].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.075, duration: i === 6 ? 0.6 : 0.09, freq: freq * ratio, type: 'square', level: 0.14 });
    });
  },

  defeat(ctx, out, t, { freq }, res) {
    [1, 0.84, 0.67, 0.5, 0.33, 0.25].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.11, duration: i === 5 ? 0.35 : 0.11, freq: freq * ratio, type: 'square', level: 0.16 });
    });
    burst(ctx, out, res.crushed, { t: t + 0.55, duration: 0.35, level: 0.2, type: 'lowpass', freq: 3000, to: 200 });
  },
};
