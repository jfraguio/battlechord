import { burst, filter, gain, osc, sustained, tone } from '../dsp.js';

// Triangle and lightly FM'd sine with a short echo and faint stereo tail.
export default {
  trim: 0.88,
  sfxTrim: 1.5,

  chain(ctx, out) {
    const input = gain(ctx, 1, out);
    // Single taps without feedback: one filtered repetition plus a wide, quiet tail.
    for (const [time, level, cutoff, pan] of [[0.098, 0.2, 2400, 0], [0.19, 0.07, 1600, -0.7], [0.263, 0.05, 1200, 0.7]]) {
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = time;
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      input.connect(delay).connect(filter(ctx, 'lowpass', cutoff, 0.5)).connect(gain(ctx, level)).connect(panner).connect(out);
    }
    return input;
  },

  voice(ctx, input, { freq, peak }) {
    const envelope = { attack: 0.01, decay: 0.2, sustain: 0.65, release: 0.16 };
    tone(ctx, input, { t: ctx.currentTime, duration: 0.03, freq: freq * 4, level: peak * 0.45 });
    return sustained(ctx, input, peak, envelope, (amp, t) => {
      const triangle = osc(ctx, 'triangle', freq, gain(ctx, 0.65, amp));
      const sine = osc(ctx, 'sine', freq, gain(ctx, 0.5, amp));
      const depth = gain(ctx, 0, sine.frequency);
      depth.gain.setValueAtTime(freq * 1.1, t);
      depth.gain.setTargetAtTime(freq * 0.18, t, 0.09);
      return [triangle, sine, osc(ctx, 'sine', freq * 3, depth)];
    });
  },

  tick(ctx, out, t, accent, res) {
    tone(ctx, out, { t, duration: 0.04, freq: accent ? 1720 : 1150, level: accent ? 0.4 : 0.28, lowpass: 3000 });
    burst(ctx, out, res.white, { t, duration: 0.007, level: 0.22, freq: 5200, q: 3 });
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    tone(ctx, out, { t, duration: 0.17, freq: freq * 2, level: 0.24, vibrato: { rate: 38, depth: freq * 0.25 } });
    burst(ctx, out, res.white, { t, duration: 0.16, level: 0.22, attack: 0.008, freq: 1500, to: 6500, q: 3 });
    if (onPulse) {
      tone(ctx, out, { t, duration: 0.05, freq: freq * 8, level: 0.18 });
      tone(ctx, out, { t, duration: 0.022, freq: freq * 12, level: 0.1 });
    }
  },

  combo(ctx, out, t, { freq, onPulse }, res) {
    tone(ctx, out, { t, duration: 0.26, freq, to: freq * 2, type: 'triangle', level: 0.28 });
    tone(ctx, out, { t: t + 0.09, duration: 0.32, freq: freq * 3, level: 0.18, lowpass: 3500, lowpassTo: 500 });
    burst(ctx, out, res.white, { t: t + 0.05, duration: 0.24, level: 0.18, attack: 0.05, freq: 800, to: 5500, q: 2 });
    if (onPulse) tone(ctx, out, { t, duration: 0.05, freq: freq * 8, level: 0.2 });
  },

  critical(ctx, out, t) {
    tone(ctx, out, { t, duration: 0.2, freq: 660, to: 330, level: 0.35 });
  },

  victory(ctx, out, t, { freq }) {
    [1, 1.25, 1.5, 2, 3].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.1, duration: i === 4 ? 1 : 0.6, freq: freq * ratio, level: 0.17, attack: 0.01 });
    });
  },

  defeat(ctx, out, t, { freq }, res) {
    tone(ctx, out, { t, duration: 1, freq, to: freq / 4, level: 0.3 });
    tone(ctx, out, { t, duration: 1, freq: freq * 0.75, to: freq / 5, type: 'triangle', level: 0.25, lowpass: 1500, lowpassTo: 250 });
    burst(ctx, out, res.white, { t, duration: 0.7, level: 0.12, attack: 0.05, freq: 2500, to: 200, q: 2 });
  },
};
