import { burst, filter, gain, osc, shaper, sustained, tone } from '../dsp.js';

// Two detuned saws with a discreet chorus.
export default {
  trim: 1.48,
  sfxTrim: 1.1,

  chain(ctx, out) {
    const input = gain(ctx, 1, out);
    for (const [time, rate, pan] of [[0.014, 0.6, -0.6], [0.019, 0.85, 0.6]]) {
      const delay = ctx.createDelay(0.05);
      delay.delayTime.value = time;
      const depth = gain(ctx, 0.0025, delay.delayTime);
      osc(ctx, 'sine', rate, depth).start();
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      input.connect(delay).connect(gain(ctx, 0.22)).connect(panner).connect(out);
    }
    return input;
  },

  voice(ctx, input, { freq, peak }, res) {
    const envelope = { attack: 0.007, decay: 0.14, sustain: 0.55, release: 0.13 };
    return sustained(ctx, input, peak, envelope, (amp) => {
      const drive = shaper(ctx, res.soft, amp);
      const lowpass = filter(ctx, 'lowpass', 3000, 0.9, drive);
      const mix = gain(ctx, 0.42, lowpass);
      return [-5, 5].map((cents) => osc(ctx, 'sawtooth', freq, mix, cents));
    });
  },

  tick(ctx, out, t, accent, res) {
    tone(ctx, out, { t, duration: 0.018, freq: accent ? 2400 : 1500, to: accent ? 1100 : 700, level: accent ? 0.45 : 0.35 });
    burst(ctx, out, res.white, { t, duration: accent ? 0.03 : 0.012, level: accent ? 0.3 : 0.14, type: 'highpass', freq: accent ? 7000 : 4000 });
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    tone(ctx, out, { t, duration: 0.11, freq, type: 'sawtooth', level: 0.24, lowpass: 5000, lowpassTo: 800 });
    tone(ctx, out, { t, duration: 0.08, freq, to: freq / 2, level: 0.35 });
    if (onPulse) {
      tone(ctx, out, { t, duration: 0.045, freq: freq * 4, type: 'sawtooth', level: 0.12 });
      burst(ctx, out, res.white, { t, duration: 0.022, level: 0.25, type: 'highpass', freq: 6000 });
    }
  },

  combo(ctx, out, t, options, res) {
    const { freq } = options;
    this.hit(ctx, out, t, options, res);
    for (const detune of [1, 1.006]) {
      tone(ctx, out, { t, duration: 0.15, freq: freq * detune, type: 'sawtooth', level: 0.12, lowpass: 6000, lowpassTo: 1500 });
      tone(ctx, out, {
        t: t + 0.11, duration: 0.26, freq: freq * 2 * detune, type: 'sawtooth', level: 0.12,
        lowpass: 5000, lowpassTo: 1200, vibrato: { rate: 18, depth: freq * 0.04 },
      });
    }
  },

  critical(ctx, out, t) {
    tone(ctx, out, { t, duration: 0.17, freq: 220, to: 105, type: 'sawtooth', level: 0.35, lowpass: 1000 });
  },

  victory(ctx, out, t, { freq }) {
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      tone(ctx, out, {
        t: t + i * 0.1, duration: i === 3 ? 1 : 0.4, freq: freq * ratio, type: 'sawtooth', level: 0.18,
        lowpass: 4000, lowpassTo: 1500, vibrato: i === 3 ? { rate: 7, depth: freq * 0.02 } : undefined,
      });
    });
  },

  defeat(ctx, out, t, { freq }) {
    for (const detune of [1, 1.01]) {
      tone(ctx, out, {
        t, duration: 0.9, freq: freq * detune, to: freq / 4, type: 'sawtooth', level: 0.18,
        lowpass: 2500, lowpassTo: 200, vibrato: { rate: 6, depth: 5 },
      });
    }
  },
};
