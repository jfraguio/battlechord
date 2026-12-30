import { burst, gain, osc, shaper, sustained, tone } from '../dsp.js';

// Low registers lose the sub layer so the triad stays readable.
const subLevel = (note) => 0.28 * Math.min(1, Math.max(0, (note - 43) / 17));

// Dry triangle with a little sine sub and a filtered percussive transient.
export default {
  trim: 0.91,
  sfxTrim: 0.84,

  chain: (ctx, out) => gain(ctx, 1, out),

  voice(ctx, input, { note, freq, peak }, res) {
    const envelope = { attack: 0.003, decay: 0.11, sustain: 0.6, release: 0.065 };
    burst(ctx, input, res.white, { t: ctx.currentTime, duration: 0.022, level: peak, freq: Math.min(freq * 6, 6000) });
    return sustained(ctx, input, peak, envelope, (amp) => {
      const drive = shaper(ctx, res.warm, amp);
      return [
        osc(ctx, 'triangle', freq, gain(ctx, 0.75, drive)),
        osc(ctx, 'sine', freq / 2, gain(ctx, subLevel(note), amp)),
      ];
    });
  },

  tick(ctx, out, t, accent, res) {
    tone(ctx, out, { t, duration: 0.032, freq: accent ? 620 : 920, level: accent ? 0.5 : 0.34 });
    burst(ctx, out, res.white, { t, duration: 0.022, level: accent ? 0.45 : 0.3, freq: 1900, q: 6 });
    if (accent) {
      tone(ctx, out, { t, duration: 0.045, freq: 310, level: 0.5 });
      burst(ctx, out, res.white, { t, duration: 0.03, level: 0.35, freq: 700, q: 5 });
    }
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    tone(ctx, out, { t, duration: 0.075, freq: 190, to: 80, level: 0.55 });
    tone(ctx, out, { t, duration: 0.1, freq, type: 'triangle', level: 0.26 });
    burst(ctx, out, res.grain, { t, duration: 0.055, level: 0.3, type: 'highpass', freq: 2800 });
    if (onPulse) burst(ctx, out, res.white, { t, duration: 0.018, level: 0.6, freq: 3500, q: 3 });
  },

  combo(ctx, out, t, options, res) {
    this.hit(ctx, out, t, options, res);
    const second = t + 0.15;
    tone(ctx, out, { t: second, duration: 0.095, freq: 155, to: 55, level: 0.75 });
    tone(ctx, out, { t: second, duration: 0.095, freq: options.freq * 2, type: 'triangle', level: 0.24 });
    burst(ctx, out, res.grain, { t: second, duration: 0.085, level: 0.4, type: 'lowpass', freq: 2500 });
  },

  critical(ctx, out, t, options, res) {
    for (const delay of [0, 0.1]) {
      tone(ctx, out, { t: t + delay, duration: 0.045, freq: 300, level: 0.45 });
      burst(ctx, out, res.white, { t: t + delay, duration: 0.02, level: 0.25, freq: 900, q: 5 });
    }
  },

  victory(ctx, out, t, { freq }, res) {
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.12, duration: i === 3 ? 0.45 : 0.11, freq: freq * ratio, type: 'triangle', level: 0.28 });
      burst(ctx, out, res.white, { t: t + i * 0.12, duration: 0.02, level: 0.3, freq: 1800, q: 4 });
    });
    tone(ctx, out, { t: t + 0.36, duration: 0.14, freq: 190, to: 70, level: 0.6 });
  },

  defeat(ctx, out, t, options, res) {
    tone(ctx, out, { t, duration: 0.2, freq: 150, to: 48, level: 0.8 });
    burst(ctx, out, res.grain, { t, duration: 0.1, level: 0.35, type: 'lowpass', freq: 1500 });
    tone(ctx, out, { t: t + 0.27, duration: 0.35, freq: 110, to: 34, level: 0.85 });
    burst(ctx, out, res.grain, { t: t + 0.27, duration: 0.18, level: 0.4, type: 'lowpass', freq: 800 });
  },
};
