import { MAX_VOICES } from '../config.js';
import { midiToFrequency } from '../core/theory.js';
import { BUSES } from '../core/storage.js';
import { SKINS, getSkin } from '../skins.js';
import { createResources, gain } from './dsp.js';
import { createVoicePool } from './voice-pool.js';

export const VOICE_LEVEL = 0.2;

export const velocityGain = (velocity) => 0.2 + 0.8 * (velocity / 127) ** 1.6;

const rootFrequency = (pitch) => midiToFrequency(60 + pitch);

export function createEngine() {
  let ctx = null;
  let resources = null;
  let pool = null;
  const buses = {};
  const inputs = new Map(); // skin id -> entry node of its instrument effects
  const effects = new Map(); // skin id -> loudness trim of its sound effects
  let skin = getSkin();
  let mix = null;

  function applyMix() {
    if (!ctx || !mix) return;
    for (const bus of BUSES) {
      const level = mix.muted[bus] ? 0 : mix.volumes[bus] ** 1.5;
      buses[bus].gain.setTargetAtTime(level, ctx.currentTime, 0.015);
    }
  }

  function init() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    ctx = new AudioContext({ latencyHint: 'interactive' });

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.15;
    limiter.connect(ctx.destination);

    buses.master = gain(ctx, 1, limiter);
    for (const bus of BUSES.slice(1)) buses[bus] = gain(ctx, 1, buses.master);

    resources = createResources(ctx);
    for (const { id, sound } of SKINS) {
      inputs.set(id, sound.chain(ctx, buses.instrument, resources));
      effects.set(id, gain(ctx, sound.sfxTrim, buses.sfx));
    }
    pool = createVoicePool(MAX_VOICES, () => ctx.currentTime);
    applyMix();
    return true;
  }

  function createVoice(target, note, velocity) {
    const params = {
      note,
      freq: midiToFrequency(note),
      peak: VOICE_LEVEL * velocityGain(velocity) * target.sound.trim,
    };
    return target.sound.voice(ctx, inputs.get(target.id), params, resources);
  }

  function effect(name, { pitch = 0, onPulse = false, target = skin } = {}) {
    if (!ctx) return;
    const options = { freq: rootFrequency(pitch), onPulse };
    target.sound[name](ctx, effects.get(target.id), ctx.currentTime + 0.005, options, resources);
  }

  return {
    get context() { return ctx; },
    get activeVoices() { return pool?.held ?? 0; },
    bus: (name) => buses[name],

    // Must be called from a user gesture at least once.
    unlock() {
      if (!ctx && !init()) return Promise.resolve(false);
      if (ctx.state === 'running') return Promise.resolve(true);
      return ctx.resume().then(() => true, () => false);
    },

    setSkin(id) {
      pool?.releaseAll();
      skin = getSkin(id);
    },

    setMix(volumes, muted) {
      mix = { volumes, muted };
      applyMix();
    },

    noteOn(note, velocity) {
      if (ctx) pool.noteOn(note, () => createVoice(skin, note, velocity));
    },
    noteOff(note) {
      pool?.noteOff(note);
    },
    releaseAll() {
      pool?.releaseAll();
    },

    tick(output, time, accent) {
      skin.sound.tick(ctx, output, time, accent, resources);
    },

    hit: (pitch, onPulse) => effect('hit', { pitch, onPulse }),
    combo: (pitch, onPulse) => effect('combo', { pitch, onPulse }),
    critical: () => effect('critical'),
    victory: () => effect('victory'),
    defeat: () => effect('defeat'),

    previewChord(notes, duration = 750) {
      if (!ctx) return;
      // Slightly louder than a normal key press so the chord stands out over the hit effect.
      const voices = notes.map((note) => createVoice(skin, note, 112));
      setTimeout(() => voices.forEach((voice) => voice.release()), duration);
    },

    preview(id, kind) {
      if (!ctx) return;
      const target = getSkin(id);
      if (kind === 'chord') {
        const voices = [60, 64, 67].map((note) => createVoice(target, note, 90));
        setTimeout(() => voices.forEach((voice) => voice.release()), 900);
      } else if (kind === 'ticks') {
        [true, false].forEach((accent, i) => {
          target.sound.tick(ctx, buses.metronome, ctx.currentTime + 0.02 + i * 0.4, accent, resources);
        });
      } else {
        effect(kind, { target });
      }
    },

    // Audio-clock time of what the player was hearing at a given performance.now() timestamp.
    audibleTime(perfTime = performance.now()) {
      if (!ctx) return 0;
      const age = (performance.now() - perfTime) / 1000;
      const stamp = ctx.getOutputTimestamp?.();
      if (stamp?.performanceTime > 0 && stamp.contextTime > 0) {
        const value = stamp.contextTime + (perfTime - stamp.performanceTime) / 1000;
        if (Math.abs(ctx.currentTime - age - value) < 0.5) return value;
      }
      return ctx.currentTime - age - (ctx.outputLatency || ctx.baseLatency || 0);
    },
  };
}
