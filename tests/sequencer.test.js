import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS, getLevel, levelChords } from '../js/core/levels.js';
import { createSequencer } from '../js/core/sequencer.js';
import { CHORDS } from '../js/core/theory.js';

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

test('there are ten phases using only known chords', () => {
  assert.equal(LEVELS.length, 10);
  for (const level of LEVELS) {
    for (const id of levelChords(level)) assert.ok(CHORDS[id], id);
    assert.equal(typeof level.tooltip, 'string');
    assert.ok(level.tooltip.length > 0);
  }
});

test('phase 1 shows each new chord, repeats it and then alternates', () => {
  assert.deepEqual(take(getLevel(1), 6).flat(), ['C', 'C', 'F', 'F', 'C', 'F']);
});

test('a new chord appears after some known ones, twice in a row, then interleaved', () => {
  const steps = take(getLevel(3), 8).flat();
  assert.equal(steps.indexOf('Am'), 2);
  assert.equal(steps[3], 'Am');
  assert.notEqual(steps[4], 'Am');
  assert.equal(steps[5], 'Am');
});

test('the mix is balanced and never repeats the previous chord', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const steps = take(getLevel(5), 120, seed).flat();
    steps.slice(1).forEach((id, i) => assert.notEqual(id, steps[i], `seed ${seed}, step ${i}`));
    for (const id of getLevel(5).chords) {
      const count = steps.filter((step) => step === id).length;
      assert.ok(count >= 18 && count <= 22, `${id}: ${count}`);
    }
  }
});

test('progression phases only use prepared sequences', () => {
  for (const id of [6, 7, 8, 9]) {
    const level = getLevel(id);
    const prepared = level.progressions.map((steps) => steps.join());
    for (const step of take(level, 60)) assert.ok(prepared.includes(step.join()), step.join());
  }
});

test('pair and trio phases rotate through a varied set of progressions', () => {
  for (const id of [6, 7, 8, 9]) {
    const unique = new Set(take(getLevel(id), 40, 5).map((step) => step.join()));
    assert.ok(unique.size >= 6, `phase ${id}: only ${unique.size} progressions`);
  }
});

test('phase 10 mixes single chords, pairs and trios', () => {
  const sizes = new Set(take(getLevel(10), 40).map((step) => step.length));
  assert.deepEqual([...sizes].sort(), [1, 2, 3]);
});
