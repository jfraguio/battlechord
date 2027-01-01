import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_DIFFICULTY, DIFFICULTIES, RULES, rulesFor } from '../js/config.js';
import { createSession } from '../js/core/session.js';

const fixed = (...steps) => {
  let i = 0;
  return { next: () => steps[i++ % steps.length] };
};

const level = { chords: ['C'] };

test('normal difficulty keeps the default rules', () => {
  assert.equal(DEFAULT_DIFFICULTY, 'normal');
  const rules = rulesFor('normal');
  assert.equal(rules.initialReserve, RULES.initialReserve);
  assert.equal(rules.maxReserve, RULES.maxReserve);
  assert.deepEqual(rules.hitRewards, RULES.hitRewards);
});

test('difficulty changes the starting reserve, the cap and the reward per chord', () => {
  const expected = {
    easy: { initial: 26, max: 36, reward: 4.5 },
    normal: { initial: 20, max: 30, reward: 3 },
    hard: { initial: 15, max: 26, reward: 2.25 },
    extreme: { initial: 10, max: 20, reward: 1.5 },
  };
  for (const [id, values] of Object.entries(expected)) {
    assert.ok(Object.hasOwn(DIFFICULTIES, id));
    const session = createSession(level, fixed(['C']), rulesFor(id));
    assert.equal(session.reserve, values.initial);
    assert.equal(session.maxReserve, values.max);
    const result = session.hit();
    assert.equal(result.rewards.chord, values.reward);
    assert.equal(session.reserve, Math.min(values.max, values.initial + values.reward));
  }
});

test('a level-defined starting reserve also follows the difficulty', () => {
  const levelWithReserve = { chords: ['C'], initialReserve: 30 };
  assert.equal(createSession(levelWithReserve, fixed(['C']), rulesFor('easy')).reserve, 36);
  assert.equal(createSession(levelWithReserve, fixed(['C']), rulesFor('normal')).reserve, 30);
  assert.equal(createSession(levelWithReserve, fixed(['C']), rulesFor('hard')).reserve, 25);
  assert.equal(createSession(levelWithReserve, fixed(['C']), rulesFor('extreme')).reserve, 20);
});

test('an unknown difficulty falls back to normal', () => {
  const rules = rulesFor('nope');
  assert.equal(rules.initialReserve, RULES.initialReserve);
  assert.deepEqual(rules.hitRewards, RULES.hitRewards);
});
