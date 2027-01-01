import { burst, filter, fmTone, gain, osc, sustained, tone } from '../dsp.js';

// Bright detuned saws with a resonant filter stab: a high, energetic techno synth.
export default {
  trim: 0.55,
  sfxTrim: 1,

  chain(ctx, out) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 8;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.12;
    compressor.connect(out);
    return filter(ctx, 'highpass', 70, 0.7, compressor);
  },

  voice(ctx, input, { freq, peak }) {
    const envelope = { attack: 0.003, decay: 0.14, sustain: 0.55, release: 0.09 };
    const lowpass = filter(ctx, 'lowpass', 5200, 5, input);

    return sustained(ctx, lowpass, peak, envelope, (amp, t) => {
      lowpass.frequency.setValueAtTime(5600, t);
      lowpass.frequency.setTargetAtTime(1700, t, 0.065);

      // Bright metallic strike on top of the filtered stack.
      fmTone(ctx, input, {
        t, duration: 0.055, freq: freq * 2, ratio: 2.01, index: 2.4, level: peak * 0.5,
      });

      const high = freq * 2;
      return [
        osc(ctx, 'sawtooth', high, gain(ctx, 0.36, amp), -9),
        osc(ctx, 'sawtooth', high, gain(ctx, 0.36, amp), 9),
        osc(ctx, 'sawtooth', high, gain(ctx, 0.28, amp)),
        osc(ctx, 'sawtooth', freq, gain(ctx, 0.34, amp)),
        osc(ctx, 'square', freq, gain(ctx, 0.14, amp)),
      ];
    });
  },

  tick(ctx, out, t, accent, res) {
    burst(ctx, out, res.white, { t, duration: 0.01, level: 0.4, type: 'highpass', freq: 3500 });
    tone(ctx, out, { t, duration: 0.006, freq: 3100, type: 'square', level: 0.12 });
    if (accent) fmTone(ctx, out, { t, duration: 0.07, freq: 210, ratio: 1.41, index: 3, level: 0.55 });
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    burst(ctx, out, res.white, { t, duration: 0.035, level: 0.6, freq: 1400, q: 2 });
    fmTone(ctx, out, { t, duration: 0.12, freq: freq * 2, ratio: 2, index: 3, level: 0.32 });
    burst(ctx, out, res.white, { t: t + 0.015, duration: 0.028, level: 0.32, type: 'highpass', freq: 6500 });
    if (onPulse) {
      for (const delay of [0.035, 0.055]) {
        tone(ctx, out, { t: t + delay, duration: 0.007, freq: 2400, type: 'square', level: 0.2 });
      }
    }
  },

  combo(ctx, out, t, { freq, onPulse }, res) {
    tone(ctx, out, { t, duration: 0.11, freq: 180, to: 90, level: 0.36 });
    fmTone(ctx, out, { t, duration: 0.12, freq: freq * 2, ratio: 2, index: 2.5, level: 0.18 });
    burst(ctx, out, res.white, { t, duration: 0.06, level: 0.25, type: 'lowpass', freq: 1800 });
    tone(ctx, out, { t: t + 0.12, duration: 0.2, freq: 130, to: 42, level: 0.47 });
    burst(ctx, out, res.white, { t: t + 0.12, duration: 0.09, level: 0.25, type: 'lowpass', freq: 900 });
    burst(ctx, out, res.white, { t: t + 0.19, duration: 0.19, level: 0.16, attack: 0.02, freq: 5000, to: 1500 });
    if (onPulse) tone(ctx, out, { t, duration: 0.012, freq: 2400, type: 'square', level: 0.22 });
  },

  critical(ctx, out, t) {
    fmTone(ctx, out, { t, duration: 0.2, freq: 160, ratio: 1.41, index: 4, level: 0.4 });
  },

  victory(ctx, out, t, { freq }) {
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      fmTone(ctx, out, { t: t + i * 0.11, duration: i === 3 ? 0.9 : 0.45, freq: freq * ratio * 2, ratio: 2, index: 2, level: 0.22 });
    });
  },

  defeat(ctx, out, t, { freq }, res) {
    burst(ctx, out, res.white, { t, duration: 0.8, level: 0.25, attack: 0.03, freq: 3200, to: 260 });
    tone(ctx, out, { t, duration: 0.7, freq: freq / 2, to: freq / 8, type: 'triangle', level: 0.4 });
    fmTone(ctx, out, { t: t + 0.18, duration: 0.6, freq: freq / 4, ratio: 1.41, index: 4, level: 0.35 });
  },
};
