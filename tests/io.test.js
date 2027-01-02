import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createVoicePool } from '../js/audio/voice-pool.js';
import { completeLevel, defaults, load, resetProgress, sanitize, save, unlockAll } from '../js/core/storage.js';
import { CHORDS } from '../js/core/theory.js';
import { KEY_MAP } from '../js/input/computer-keyboard.js';
import { parseMidiMessage } from '../js/input/midi.js';
import { createNoteTracker } from '../js/input/note-tracker.js';

test('parses MIDI note on, note off and note on with velocity zero', () => {
  assert.deepEqual(parseMidiMessage([0x90, 60, 100]), { type: 'on', note: 60, velocity: 100 });
  assert.deepEqual(parseMidiMessage([0x93, 60, 0]), { type: 'off', note: 60 });
  assert.deepEqual(parseMidiMessage([0x80, 60, 64]), { type: 'off', note: 60 });
  assert.deepEqual(parseMidiMessage([0xb0, 123, 0]), { type: 'panic' });
  assert.equal(parseMidiMessage([0xf8]), null);
});

test('the computer keyboard covers two chromatic octaves from C4', () => {
  assert.deepEqual(Object.values(KEY_MAP).sort((a, b) => a - b), Array.from({ length: 24 }, (_, i) => 60 + i));
  assert.equal(KEY_MAP.KeyZ, 60);
  assert.equal(KEY_MAP.KeyQ, 72);
  for (const chord of Object.values(CHORDS)) {
    for (const note of chord.notes) assert.ok(note >= 60 && note <= 83);
  }
});

test('a note is released only when no input holds it', () => {
  const events = [];
  const tracker = createNoteTracker({
    onNoteOn: (note) => events.push(`on ${note}`),
    onNoteOff: (note) => events.push(`off ${note}`),
  });
  tracker.press('key:KeyZ', 60, 90, 0);
  tracker.press('midi:a', 60, 90, 1);
  tracker.release('key:KeyZ', 60, 2);
  assert.deepEqual(tracker.held(), [60]);
  tracker.releaseAll(3);
  assert.deepEqual(events, ['on 60', 'on 60', 'off 60']);
  assert.deepEqual(tracker.held(), []);
});

test('the voice limit steals release tails before held notes', () => {
  const killed = [];
  const voice = (name) => () => ({ releaseTime: 1, release() {}, kill: () => killed.push(name) });
  const pool = createVoicePool(3, () => 0);
  pool.noteOn(60, voice('a'));
  pool.noteOn(62, voice('b'));
  pool.noteOn(64, voice('c'));
  pool.noteOff(62);
  pool.noteOn(65, voice('d'));
  assert.deepEqual(killed, ['b']);
  pool.noteOn(67, voice('e'));
  assert.deepEqual(killed, ['b', 'a']);
});

function memoryStorage() {
  const items = new Map();
  return { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
}

test('progress and settings survive a reload', () => {
  const storage = memoryStorage();
  const data = defaults();
  data.skin = 'classic';
  data.tempo = 100;
  data.difficulty = 'hard';
  completeLevel(data, 1);
  save(data, () => storage);
  const restored = load(() => storage);
  assert.equal(restored.unlocked, 2);
  assert.deepEqual(restored.completed, [1]);
  assert.equal(restored.skin, 'classic');
  assert.equal(restored.tempo, 100);
  assert.equal(restored.difficulty, 'hard');
});

test('resetting progress keeps the settings', () => {
  const data = defaults();
  data.skin = 'classic';
  data.tempo = 110;
  data.difficulty = 'hard';
  completeLevel(data, 1);
  completeLevel(data, 2);
  resetProgress(data);
  assert.equal(data.unlocked, 1);
  assert.deepEqual(data.completed, []);
  assert.equal(data.skin, 'classic');
  assert.equal(data.tempo, 110);
  assert.equal(data.difficulty, 'hard');
});

test('unlocking all levels keeps progress and settings', () => {
  const data = defaults();
  data.skin = 'techno';
  completeLevel(data, 1);
  unlockAll(data);
  assert.equal(data.unlocked, 40);
  assert.deepEqual(data.completed, [1]);
  assert.equal(data.skin, 'techno');
});

test('old skin ids are migrated to the current names', () => {
  assert.equal(sanitize({ skin: 'old-school' }).skin, 'dirty');
  assert.equal(sanitize({ skin: 'industrial-techno' }).skin, 'techno');
  assert.equal(sanitize({ skin: 'cyberpunk' }).skin, 'dirty');
  assert.equal(sanitize({ skin: 'classic' }).skin, 'classic');
});

test('corrupt or unavailable storage falls back to the defaults', () => {
  const broken = () => { throw new Error('blocked'); };
  assert.deepEqual(load(broken), defaults());
  assert.equal(save(defaults(), broken), false);
  const data = sanitize({ unlocked: 99, tempo: 'x', volumes: { master: 4 }, motion: 'none', difficulty: 'impossible', completed: [2, 2, 'a'] });
  assert.equal(data.unlocked, 40);
  assert.equal(data.tempo, 80);
  assert.equal(data.volumes.master, 1);
  assert.equal(data.motion, 'auto');
  assert.equal(data.difficulty, 'normal');
  assert.deepEqual(data.completed, [2]);
});
