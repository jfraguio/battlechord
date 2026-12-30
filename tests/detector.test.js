import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDetector } from '../js/core/detector.js';
import { CHORDS, matchesChord } from '../js/core/theory.js';

test('accepts any octave, inversion and doubling, but no foreign notes', () => {
  assert.ok(matchesChord([60, 64, 67], CHORDS.C));
  assert.ok(matchesChord([43, 48, 76], CHORDS.C));
  assert.ok(matchesChord([60, 64, 67, 72], CHORDS.C));
  assert.ok(!matchesChord([60, 64], CHORDS.C));
  assert.ok(!matchesChord([60, 64, 67, 62], CHORDS.C));
});

test('validates once the notes are held together, even if pressed one by one', () => {
  const detector = createDetector();
  detector.setTarget(CHORDS.C);
  detector.noteOn(60, 100);
  assert.equal(detector.check(), null);
  detector.noteOn(64, 400);
  assert.equal(detector.check(), null);
  detector.noteOn(67, 900);
  assert.equal(detector.check().completedAt, 900);
  assert.equal(detector.check(), null, 'a held chord counts only once');
});

test('a foreign note blocks the chord until it is released', () => {
  const detector = createDetector();
  detector.setTarget(CHORDS.C);
  [62, 60, 64, 67].forEach((note, i) => detector.noteOn(note, i * 10));
  assert.equal(detector.check(), null);
  detector.noteOff(62);
  assert.equal(detector.check().completedAt, 30, 'timed by the last required note');
});

test('a new target needs at least one new press', () => {
  const detector = createDetector();
  detector.setTarget(CHORDS.C);
  [69, 60, 64, 67].forEach((note) => detector.noteOn(note, 0));
  detector.noteOff(69);
  assert.ok(detector.check());
  detector.setTarget(CHORDS.Am);
  detector.noteOff(67);
  assert.equal(detector.check(), null);
  detector.noteOn(69, 500);
  assert.equal(detector.check().completedAt, 500);
});

test('repeating a chord requires releasing a note and pressing again', () => {
  const detector = createDetector();
  detector.setTarget(CHORDS.C);
  [60, 64, 67].forEach((note) => detector.noteOn(note, 0));
  assert.ok(detector.check());
  detector.setTarget(CHORDS.C);
  detector.noteOn(72, 100);
  assert.equal(detector.check(), null);
  detector.noteOff(64);
  assert.equal(detector.check(), null);
  detector.noteOn(64, 200);
  assert.equal(detector.check().completedAt, 200);
});
