import { PULSE } from '../config.js';

const LOOKAHEAD = 0.12;
const INTERVAL = 25;

// Ticks are scheduled on the audio clock; visuals and the pulse bonus read the same grid.
export function createMetronome(engine) {
  let origin = null;
  let period = 0;
  let nextBeat = 0;
  let timer = null;
  let output = null;

  const beatTime = (beat) => origin + beat * period;

  function schedule() {
    const ctx = engine.context;
    while (beatTime(nextBeat) < ctx.currentTime + LOOKAHEAD) {
      const time = beatTime(nextBeat);
      // Skip beats missed while the timer was throttled instead of playing them at once.
      if (time > ctx.currentTime - 0.05) {
        engine.tick(output, Math.max(time, ctx.currentTime), nextBeat % PULSE.beatsPerBar === 0);
      }
      nextBeat += 1;
    }
  }

  function stop() {
    clearInterval(timer);
    output?.disconnect();
    output = null;
    origin = null;
  }

  return {
    start(tempo) {
      stop();
      const ctx = engine.context;
      period = 60 / tempo;
      origin = ctx.currentTime + 0.1;
      nextBeat = 0;
      output = ctx.createGain();
      output.connect(engine.bus('metronome'));
      schedule();
      timer = setInterval(schedule, INTERVAL);
    },
    stop,
    get running() { return origin !== null; },
    beatTime,
    // Index of the last beat at `time`, or -1 before the first one.
    beatAt: (time) => (origin === null || time < origin ? -1 : Math.floor((time - origin) / period)),
    distanceToBeat(time) {
      if (origin === null) return Infinity;
      const beat = Math.max(0, Math.round((time - origin) / period));
      return Math.abs(time - beatTime(beat));
    },
  };
}
