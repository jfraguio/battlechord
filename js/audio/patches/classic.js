import { burst, filter, gain, osc, sustained, tone } from '../dsp.js';

// Bright additive piano: inharmonic partials with per-partial decay, detuned strings and a crisp hammer.
const PARTIALS = [
  [1, 1, 0],
  [2, 0.5, 0.7],
  [3, 0.32, 0.55],
  [4, 0.22, 0.42],
  [5, 0.15, 0.34],
  [6, 0.11, 0.28],
  [7, 0.08, 0.23],
  [8, 0.06, 0.19],
  [9, 0.045, 0.16],
  [10, 0.032, 0.13],
  [11, 0.024, 0.11],
  [12, 0.018, 0.09],
];

function roomImpulse(ctx) {
  const length = Math.floor(ctx.sampleRate * 1.3);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let seed = channel ? 22222 : 11111;
    for (let i = 0; i < length; i++) {
      seed = (seed * 16807) % 2147483647;
      const noise = (seed / 2147483647) * 2 - 1;
      data[i] = noise * Math.exp(-i / (ctx.sampleRate * 0.32)) * 0.3;
    }
  }
  return buffer;
}

export default {
  trim: 0.75,
  sfxTrim: 0.9,

  chain(ctx, out) {
    const highpass = filter(ctx, 'highpass', 40, 0.7, out);
    const shelf = ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 2600;
    shelf.gain.value = 5.5;
    shelf.connect(highpass);
    const input = filter(ctx, 'lowpass', 12500, 0.5, shelf);
    if (ctx.createConvolver) {
      const convolver = ctx.createConvolver();
      convolver.buffer = roomImpulse(ctx);
      input.connect(gain(ctx, 0.18, convolver));
      convolver.connect(highpass);
    }
    return input;
  },

  voice(ctx, input, { freq, peak }, res) {
    const envelope = { attack: 0.003, decay: 0.42, sustain: 0.28, release: 0.35 };
    burst(ctx, input, res.white, {
      t: ctx.currentTime, duration: 0.02, level: peak * 0.45, type: 'bandpass', freq: Math.min(freq * 8, 6500), q: 1.1,
    });

    return sustained(ctx, input, peak, envelope, (amp, t) => {
      const sources = [];
      for (const [ratio, level, damp] of PARTIALS) {
        const inharmonic = ratio * (1 + 0.00035 * ratio * ratio);
        const partial = gain(ctx, level);
        partial.connect(amp);
        if (damp) {
          partial.gain.setValueAtTime(level, t);
          partial.gain.setTargetAtTime(0, t, damp);
        }
        sources.push(osc(ctx, 'sine', freq * inharmonic, partial));
        if (ratio <= 2) {
          // Second string slightly out of tune gives the note its natural beating.
          sources.push(osc(ctx, 'sine', freq * inharmonic, gain(ctx, level * 0.4, amp), ratio === 1 ? 4 : -3));
        }
      }
      return sources;
    });
  },

  tick(ctx, out, t, accent, res) {
    tone(ctx, out, { t, duration: 0.03, freq: accent ? 880 : 660, type: 'triangle', level: accent ? 0.28 : 0.2, attack: 0.001 });
    burst(ctx, out, res.white, { t, duration: 0.008, level: 0.12, type: 'highpass', freq: 4500 });
  },

  hit(ctx, out, t, { freq, onPulse }, res) {
    tone(ctx, out, { t, duration: 0.16, freq: freq, type: 'triangle', level: 0.2 });
    tone(ctx, out, { t, duration: 0.14, freq: freq * 2, type: 'sine', level: 0.12 });
    burst(ctx, out, res.white, { t, duration: 0.05, level: 0.1, type: 'bandpass', freq: 2200, q: 1.4 });
    if (onPulse) tone(ctx, out, { t: t + 0.04, duration: 0.28, freq: freq * 3, type: 'sine', level: 0.12 });
  },

  combo(ctx, out, t, { freq, onPulse }, res) {
    this.hit(ctx, out, t, { freq, onPulse }, res);
    [1.25, 1.5, 2].forEach((ratio, i) => {
      tone(ctx, out, { t: t + 0.09 + i * 0.075, duration: 0.32, freq: freq * ratio, type: 'sine', level: 0.13 });
    });
    burst(ctx, out, res.white, { t: t + 0.26, duration: 0.28, level: 0.07, attack: 0.04, type: 'bandpass', freq: 3200, q: 1.2 });
  },

  critical(ctx, out, t) {
    tone(ctx, out, { t, duration: 0.12, freq: 440, type: 'triangle', level: 0.28 });
    tone(ctx, out, { t: t + 0.13, duration: 0.16, freq: 330, type: 'triangle', level: 0.26 });
  },

  victory(ctx, out, t, { freq }) {
    [1, 1.25, 1.5, 2].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.12, duration: i === 3 ? 0.9 : 0.35, freq: freq * ratio, type: 'triangle', level: 0.16 });
    });
  },

  defeat(ctx, out, t, { freq }) {
    [1, 0.75, 0.5].forEach((ratio, i) => {
      tone(ctx, out, { t: t + i * 0.16, duration: i === 2 ? 0.7 : 0.25, freq: freq * ratio, type: 'triangle', level: 0.2 });
    });
  },
};
