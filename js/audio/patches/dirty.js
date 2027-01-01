import { burst, filter, gain, osc, shaper, sustained, tone } from '../dsp.js';

// Dirty fuzz guitar: detuned saws and pulse slammed through a hard clipper, a bit-crusher and a boxy cabinet.
export default {
  trim: 0.75,
  sfxTrim: 1.15,

  chain: (ctx, out) => filter(ctx, 'highpass', 75, 0.7, out),

  voice(ctx, input, { freq, peak }, res) {
    const envelope = { attack: 0.002, decay: 0.11, sustain: 0.52, release: 0.09 };
    const highpass = filter(ctx, 'highpass', 120, 0.7, input);
    const post = gain(ctx, 0.065, highpass);
    const cabinet = filter(ctx, 'lowpass', 2800, 1.5, post);
    const crush = shaper(ctx, res.crush, cabinet);
    const clip = shaper(ctx, res.hard, crush);
    const preamp = gain(ctx, 16, clip);

    return sustained(ctx, preamp, peak, envelope, (amp, t) => {
      cabinet.frequency.setValueAtTime(3200, t);
      cabinet.frequency.setTargetAtTime(1750, t, 0.055);

      // Pick scrape and a little string noise, crushed along with the notes.
      burst(ctx, amp, res.white, {
        t, duration: 0.02, level: 0.85, type: 'bandpass', freq: Math.min(freq * 7, 5200), q: 1.2,
      });
      burst(ctx, amp, res.grain, {
        t: t + 0.006, duration: 0.028, level: 0.35, type: 'highpass', freq: 2100,
      });

      return [
        osc(ctx, 'sawtooth', freq, gain(ctx, 0.46, amp), -13),
        osc(ctx, 'sawtooth', freq, gain(ctx, 0.46, amp), 13),
        osc(ctx, 'sawtooth', freq, gain(ctx, 0.32, amp)),
        osc(ctx, res.pulse30, freq, gain(ctx, 0.24, amp)),
        osc(ctx, 'square', freq / 2, gain(ctx, 0.18, amp)),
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
    tone(ctx, out, { t, duration: 0.13, freq, type: 'sawtooth', level: 0.14, lowpass: 2400 });
    tone(ctx, out, { t, duration: 0.09, freq: freq * 2.76, type: 'square', level: 0.05 });
    tone(ctx, out, { t: t + 0.012, duration: 0.05, freq: freq * 4, to: freq * 8, type: 'sawtooth', level: 0.06 });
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
