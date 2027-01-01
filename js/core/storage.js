import { DEFAULT_DIFFICULTY, DIFFICULTIES, TEMPO } from '../config.js';

const KEY = 'battlechord.save.v1';
export const BUSES = ['master', 'instrument', 'metronome', 'sfx'];
const MOTION = ['auto', 'full', 'reduced'];
const LEVEL_COUNT = 10;
// Renamed or removed skins keep their old saved ids working.
const SKIN_MIGRATIONS = {
  'old-school': 'dirty',
  'industrial-techno': 'techno',
  espacial: 'dirty',
  cyberpunk: 'dirty',
  brutalista: 'dirty',
};

export function defaults() {
  return {
    unlocked: 1,
    completed: [],
    skin: 'dirty',
    volumes: { master: 0.8, instrument: 0.8, metronome: 0.6, sfx: 0.8 },
    muted: { master: false, instrument: false, metronome: false, sfx: false },
    tempo: TEMPO.default,
    difficulty: DEFAULT_DIFFICULTY,
    motion: 'auto',
    midiDevice: 'all',
  };
}

const clamp = (value, min, max, fallback) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function sanitize(raw) {
  const data = defaults();
  if (!raw || typeof raw !== 'object') return data;

  data.unlocked = Math.round(clamp(raw.unlocked, 1, LEVEL_COUNT, 1));
  if (Array.isArray(raw.completed)) {
    data.completed = [...new Set(raw.completed)].filter(
      (id) => Number.isInteger(id) && id >= 1 && id <= LEVEL_COUNT,
    );
  }
  if (typeof raw.skin === 'string') data.skin = SKIN_MIGRATIONS[raw.skin] ?? raw.skin;
  for (const bus of BUSES) {
    data.volumes[bus] = clamp(raw.volumes?.[bus], 0, 1, data.volumes[bus]);
    data.muted[bus] = Boolean(raw.muted?.[bus]);
  }
  data.tempo = Math.round(clamp(raw.tempo, TEMPO.min, TEMPO.max, TEMPO.default));
  if (typeof raw.difficulty === 'string' && Object.hasOwn(DIFFICULTIES, raw.difficulty)) {
    data.difficulty = raw.difficulty;
  }
  if (MOTION.includes(raw.motion)) data.motion = raw.motion;
  if (typeof raw.midiDevice === 'string') data.midiDevice = raw.midiDevice;
  return data;
}

export function completeLevel(data, id) {
  if (!data.completed.includes(id)) data.completed.push(id);
  data.unlocked = Math.max(data.unlocked, Math.min(LEVEL_COUNT, id + 1));
}

export function resetProgress(data) {
  data.unlocked = 1;
  data.completed = [];
  return data;
}

export function unlockAll(data) {
  data.unlocked = LEVEL_COUNT;
  return data;
}

// Storage can be unavailable (private mode, blocked cookies); the game still works without it.
export function load(getStorage = () => globalThis.localStorage) {
  try {
    return sanitize(JSON.parse(getStorage().getItem(KEY)));
  } catch {
    return defaults();
  }
}

export function save(data, getStorage = () => globalThis.localStorage) {
  try {
    getStorage().setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
