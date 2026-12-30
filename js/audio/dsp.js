// Small Web Audio building blocks shared by the six patches.

function noiseBuffer(ctx, seconds, hold = 1, steps = 0) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let value = 0;
  let seed = 12345;
  for (let i = 0; i < length; i++) {
    if (i % hold === 0) {
      seed = (seed * 16807) % 2147483647;
      value = (seed / 2147483647) * 2 - 1;
      if (steps) value = Math.round(value * steps) / steps;
    }
    data[i] = value;
  }
  return buffer;
}

function pulseWave(ctx, duty, harmonics = 40) {
  const real = new Float32Array(harmonics);
  const imag = new Float32Array(harmonics);
  for (let n = 1; n < harmonics; n++) {
    real[n] = (2 / (n * Math.PI)) * Math.sin(2 * Math.PI * n * duty);
    imag[n] = (2 / (n * Math.PI)) * (1 - Math.cos(2 * Math.PI * n * duty));
  }
  return ctx.createPeriodicWave(real, imag);
}

function curve(shape, size = 1024) {
  return Float32Array.from({ length: size }, (_, i) => shape((i / (size - 1)) * 2 - 1));
}

const softClip = (drive) => curve((x) => Math.tanh(x * drive) / Math.tanh(drive));

export function createResources(ctx) {
  return {
    white: noiseBuffer(ctx, 1),
    grain: noiseBuffer(ctx, 1, 14),
    crushed: noiseBuffer(ctx, 1, 9, 3),
    pulse30: pulseWave(ctx, 0.3),
    soft: softClip(1.4),
    warm: softClip(2.2),
    hard: softClip(3),
    crush: curve((x) => Math.round(x * 4) / 4),
  };
}

export function gain(ctx, value, output) {
  const node = ctx.createGain();
  node.gain.value = value;
  if (output) node.connect(output);
  return node;
}

export function filter(ctx, type, frequency, q, output) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  if (output) node.connect(output);
  return node;
}

export function shaper(ctx, shape, output) {
  const node = ctx.createWaveShaper();
  node.curve = shape;
  if (output) node.connect(output);
  return node;
}

export function osc(ctx, type, frequency, output, detune = 0) {
  const node = ctx.createOscillator();
  if (typeof type === 'string') node.type = type;
  else node.setPeriodicWave(type);
  node.frequency.value = frequency;
  node.detune.value = detune;
  if (output) node.connect(output);
  return node;
}

function percussiveEnvelope(ctx, output, t, duration, peak, attack) {
  const node = ctx.createGain();
  node.gain.setValueAtTime(0.0001, t);
  node.gain.linearRampToValueAtTime(peak, t + attack);
  node.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  node.connect(output);
  return node;
}

// One-shot pitched hit, optionally sweeping pitch and filter.
export function tone(ctx, output, {
  t, duration, freq, to, type = 'sine', level = 0.3, attack = 0.002,
  lowpass, lowpassTo, q = 1, vibrato,
}) {
  const env = percussiveEnvelope(ctx, output, t, duration, level, attack);
  let input = env;
  if (lowpass) {
    input = filter(ctx, 'lowpass', lowpass, q, env);
    if (lowpassTo) {
      input.frequency.setValueAtTime(lowpass, t);
      input.frequency.exponentialRampToValueAtTime(lowpassTo, t + duration);
    }
  }
  const source = osc(ctx, type, freq, input);
  source.frequency.setValueAtTime(freq, t);
  if (to) source.frequency.exponentialRampToValueAtTime(to, t + duration);
  if (vibrato) {
    const depth = gain(ctx, vibrato.depth, source.frequency);
    const lfo = osc(ctx, 'sine', vibrato.rate, depth);
    lfo.start(t);
    lfo.stop(t + duration);
  }
  source.start(t);
  source.stop(t + duration + 0.02);
}

// One-shot filtered noise.
export function burst(ctx, output, buffer, {
  t, duration, level = 0.3, attack = 0.001, type = 'bandpass', freq = 2000, to, q = 1,
}) {
  const env = percussiveEnvelope(ctx, output, t, duration, level, attack);
  const band = filter(ctx, type, freq, q, env);
  if (to) {
    band.frequency.setValueAtTime(freq, t);
    band.frequency.exponentialRampToValueAtTime(to, t + duration);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(band);
  source.start(t, (freq % 97) / 100);
  source.stop(t + duration + 0.02);
}

// One-shot two-operator FM, for metallic and ionised sounds.
export function fmTone(ctx, output, { t, duration, freq, ratio, index, level = 0.3, attack = 0.002 }) {
  const env = percussiveEnvelope(ctx, output, t, duration, level, attack);
  const carrier = osc(ctx, 'sine', freq, env);
  const depth = gain(ctx, 0, carrier.frequency);
  depth.gain.setValueAtTime(freq * index, t);
  depth.gain.exponentialRampToValueAtTime(freq * 0.05, t + duration);
  const modulator = osc(ctx, 'sine', freq * ratio, depth);
  for (const source of [carrier, modulator]) {
    source.start(t);
    source.stop(t + duration + 0.02);
  }
}

function hold(param, at) {
  if (param.cancelAndHoldAtTime) {
    param.cancelAndHoldAtTime(at);
  } else {
    const value = param.value;
    param.cancelScheduledValues(at);
    param.setValueAtTime(value, at);
  }
}

/**
 * A sustained voice: `build` connects its sources to the amp node and returns them.
 */
export function sustained(ctx, output, peak, { attack, decay, sustain, release }, build) {
  const start = ctx.currentTime;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(peak, start + attack);
  amp.gain.setTargetAtTime(peak * sustain, start + attack, decay / 3);
  amp.connect(output);

  const sources = build(amp, start);
  for (const source of sources) source.start(start);
  sources[0].onended = () => amp.disconnect();

  function finish(at, time) {
    hold(amp.gain, at);
    amp.gain.linearRampToValueAtTime(0, at + time);
    for (const source of sources) source.stop(at + time + 0.02);
  }

  return {
    releaseTime: release,
    release: () => finish(Math.max(ctx.currentTime, start + attack), release),
    kill: () => finish(ctx.currentTime, 0.008),
  };
}
