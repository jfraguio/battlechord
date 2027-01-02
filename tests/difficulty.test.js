import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_DIFFICULTY, DIFFICULTIES, RULES, rulesFor } from '../js/config.js';
import { getLevel } from '../js/core/levels.js';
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
  assert.equal(rules.hitReward, RULES.hitReward);
  assert.equal(rules.comboBonus, RULES.comboBonus);
});

test('difficulty changes the starting reserve and every chord still gives one second', () => {
  const expected = {
    easy: { initial: 30, max: 36 },
    normal: { initial: 15, max: 30 },
    hard: { initial: 10, max: 26 },
    extreme: { initial: 5, max: 20 },
  };
  for (const [id, values] of Object.entries(expected)) {
    assert.ok(Object.hasOwn(DIFFICULTIES, id));
    const session = createSession(level, fixed(['C']), rulesFor(id));
    assert.equal(session.reserve, values.initial);
    assert.equal(session.maxReserve, values.max);
    const result = session.hit();
    assert.equal(result.rewards.chord, 1);
    assert.equal(session.reserve, Math.min(values.max, values.initial + 1));
  }
});

test('phase 1 starts with the reserve of the chosen difficulty', () => {
  assert.equal(createSession(getLevel(1), fixed(['C']), rulesFor('easy')).reserve, 30);
  assert.equal(createSession(getLevel(1), fixed(['C']), rulesFor('normal')).reserve, 15);
  assert.equal(createSession(getLevel(1), fixed(['C']), rulesFor('hard')).reserve, 10);
  assert.equal(createSession(getLevel(1), fixed(['C']), rulesFor('extreme')).reserve, 5);
});

test('an unknown difficulty falls back to normal', () => {
  const rules = rulesFor('nope');
  assert.equal(rules.initialReserve, RULES.initialReserve);
  assert.equal(rules.hitReward, RULES.hitReward);
});
