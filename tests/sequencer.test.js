import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS, STAGES, getLevel, levelChords } from '../js/core/levels.js';
import { createSequencer } from '../js/core/sequencer.js';
import { CHORDS } from '../js/core/theory.js';

const MAJOR = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR = ['Cm', 'Dbm', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'Abm', 'Am', 'Bbm', 'Bm'];

function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const take = (level, count, seed = 1) => {
  const sequencer = createSequencer(level, seeded(seed));
  return Array.from({ length: count }, () => sequencer.next());
};

const sequenceKeys = (level) => level.progressions.map((steps) => steps.join());

test('there are four stages of ten phases with valid chords, goals and tooltips', () => {
  assert.equal(STAGES.length, 4);
  assert.deepEqual(STAGES.map((stage) => stage.name), ['Major', 'Minor', 'Harmony', 'Progressions']);
  assert.equal(LEVELS.length, 40);
  assert.deepEqual(STAGES.map((stage) => LEVELS.filter((level) => level.stage === stage.id).length), [10, 10, 10, 10]);

  LEVELS.forEach((level, index) => {
    assert.equal(level.id, index + 1);
    assert.equal(level.stage, Math.floor(index / 10) + 1);
    assert.equal(level.phase, (index % 10) + 1);
    assert.equal(level.stageName, STAGES[level.stage - 1].name);
    assert.equal(typeof level.tooltip, 'string');
    assert.ok(level.tooltip.length > 0);
    assert.ok(level.goal.length > 0);
    assert.ok(level.tip.length > 0);
    for (const id of levelChords(level)) assert.ok(CHORDS[id], `${level.id}: ${id}`);
  });
});

test('all 24 major and minor chords are defined in root position', () => {
  assert.equal(Object.keys(CHORDS).length, 24);
  for (const id of MAJOR) {
    const chord = CHORDS[id];
    assert.ok(chord, id);
    assert.equal(chord.notes.length, 3);
    assert.equal(chord.notes[0] % 12, chord.root);
    assert.deepEqual(chord.notes.map((note) => note - chord.notes[0]), [0, 4, 7], id);
  }
  for (const id of MINOR) {
    const chord = CHORDS[id];
    assert.ok(chord, id);
    assert.equal(chord.notes.length, 3);
    assert.equal(chord.notes[0] % 12, chord.root);
    assert.deepEqual(chord.notes.map((note) => note - chord.notes[0]), [0, 3, 7], id);
  }
});

test('stages introduce their chords gradually and complete the repertoire', () => {
  assert.deepEqual(getLevel(1).chords, ['C', 'F']);
  assert.deepEqual(getLevel(2).chords, ['C', 'F', 'G']);
  assert.deepEqual(getLevel(3).chords, ['C', 'F', 'G', 'D', 'A']);
  assert.deepEqual(getLevel(4).chords, ['C', 'F', 'G', 'D', 'A', 'E', 'B']);
  assert.deepEqual(getLevel(1).newChords, ['C', 'F']);
  assert.deepEqual(getLevel(2).newChords, ['G']);
  assert.deepEqual(getLevel(3).newChords, ['D', 'A']);
  assert.deepEqual(getLevel(4).newChords, ['E', 'B']);
  assert.deepEqual(getLevel(5).newChords, ['Bb', 'Eb']);
  assert.deepEqual(getLevel(6).newChords, ['Ab', 'Db']);
  assert.deepEqual(getLevel(7).newChords, ['F#']);
  assert.deepEqual([...getLevel(7).chords].sort(), [...MAJOR].sort());

  assert.deepEqual(getLevel(11).chords, ['Cm', 'Fm']);
  assert.deepEqual(getLevel(12).chords, ['Cm', 'Fm', 'Gm']);
  assert.deepEqual(getLevel(13).newChords, ['Dm', 'Am']);
  assert.deepEqual(getLevel(14).newChords, ['Em', 'Bm']);
  assert.deepEqual(getLevel(15).newChords, ['Bbm', 'Ebm']);
  assert.deepEqual(getLevel(16).newChords, ['Abm', 'Dbm']);
  assert.deepEqual(getLevel(17).newChords, ['F#m']);
  assert.deepEqual([...getLevel(17).chords].sort(), [...MINOR].sort());

  assert.equal(getLevel(21).chords.length, 4);
  assert.equal(getLevel(22).chords.length, 8);
  assert.equal(getLevel(23).chords.length, 12);
  assert.equal(getLevel(24).chords.length, 14);
  assert.equal(getLevel(25).chords.length, 18);
  assert.equal(getLevel(26).chords.length, 24);
  assert.equal(new Set(getLevel(26).chords).size, 24);

  const allMajor = (level) => level.progressions.every((sequence) => sequence.every((id) => MAJOR.includes(id)));
  const allMinor = (level) => level.progressions.every((sequence) => sequence.every((id) => MINOR.includes(id)));
  assert.ok(allMajor(getLevel(8)));
  assert.ok(allMajor(getLevel(9)));
  assert.ok(allMinor(getLevel(18)));
  assert.ok(allMinor(getLevel(19)));
});

test('stage 4 contains the required harmonic progressions', () => {
  const has = (id, sequence) => sequenceKeys(getLevel(id)).includes(sequence.join());
  assert.deepEqual(getLevel(31).chords, ['C', 'Dm', 'Em', 'F', 'G', 'Am']);
  assert.ok(has(32, ['C', 'G', 'C']));
  assert.ok(has(32, ['Am', 'E', 'Am']));
  assert.ok(has(33, ['C', 'F', 'G']));
  assert.ok(has(33, ['Am', 'Dm', 'Em']));
  assert.ok(has(34, ['C', 'G', 'Am', 'F']));
  assert.ok(has(35, ['Am', 'F', 'C', 'G']));
  assert.ok(has(36, ['Dm', 'G', 'C']));
  assert.ok(has(37, ['G', 'D', 'Em', 'C']));
  assert.ok(has(37, ['F', 'C', 'Dm', 'Bb']));
  assert.ok(has(38, ['D', 'A', 'Bm', 'G']));
  assert.ok(has(38, ['Bb', 'F', 'Gm', 'Eb']));
  assert.ok(has(38, ['Em', 'A', 'D']));
  assert.ok(has(39, ['C', 'Am', 'F', 'G']));
  assert.ok(has(39, ['Am', 'Dm', 'E', 'Am']));

  for (let id = 32; id <= 40; id++) {
    assert.ok(getLevel(id).progressions.every((sequence) => sequence.length >= 3), `fase ${id}`);
  }
  assert.ok(!getLevel(40).chords);
});

test('phase 1 shows each new chord, repeats it and then alternates', () => {
  assert.deepEqual(take(getLevel(1), 6).flat(), ['C', 'C', 'F', 'F', 'C', 'F']);
});

test('a new chord is presented twice before mixing', () => {
  const steps = take(getLevel(3), 30).flat();
  const firstD = steps.indexOf('D');
  assert.ok(firstD >= 2);
  assert.equal(steps[firstD + 1], 'D');
});

test('the mix is balanced and never repeats the previous chord', () => {
  const level = getLevel(24);
  for (let seed = 1; seed <= 20; seed++) {
    const steps = take(level, 140, seed).flat();
    steps.slice(1).forEach((id, i) => assert.notEqual(id, steps[i], `seed ${seed}, step ${i}`));
    for (const id of level.chords) {
      const count = steps.filter((step) => step === id).length;
      assert.ok(count >= 8 && count <= 12, `${id}: ${count}`);
    }
  }
});

test('progression-only phases only use prepared sequences', () => {
  const stages = LEVELS.filter((level) => level.progressions?.length && !level.chords?.length);
  assert.ok(stages.length >= 10);
  for (const level of stages) {
    const prepared = sequenceKeys(level);
    for (const step of take(level, 40)) {
      assert.ok(prepared.includes(step.join()), `fase ${level.id}: ${step.join()}`);
    }
  }
});

test('pair and trio phases rotate through varied progressions', () => {
  for (const id of [8, 9, 18, 19, 27, 28, 29]) {
    const unique = new Set(take(getLevel(id), 30, 5).map((step) => step.join()));
    assert.ok(unique.size >= 5, `fase ${id}: only ${unique.size} progressions`);
  }
});

test('final phases mix the contents of each stage', () => {
  for (const id of [10, 20, 30]) {
    const sizes = new Set(take(getLevel(id), 90).map((step) => step.length));
    assert.deepEqual([...sizes].sort(), [1, 2, 3], `fase ${id}`);
  }
  const stage4Sizes = new Set(take(getLevel(40), 100).map((step) => step.length));
  assert.ok(stage4Sizes.has(3) && stage4Sizes.has(4));
});
