import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLevel } from '../js/core/levels.js';
import { createSession } from '../js/core/session.js';

// A sequencer that cycles through fixed steps.
const fixed = (...steps) => {
  let i = 0;
  return { next: () => steps[i++ % steps.length] };
};

const level = { chords: ['C', 'F'] };

test('time runs out and the phase is lost', () => {
  const session = createSession(level, fixed(['C'], ['F']));
  assert.equal(session.reserve, 20);
  assert.deepEqual(session.advance(14), []);
  assert.deepEqual(session.advance(1), ['critical']);
  assert.deepEqual(session.advance(30), ['lost']);
  assert.equal(session.elapsed, 20);
  assert.equal(session.hit(), null);
});

test('surviving for the whole duration wins', () => {
  const session = createSession(level, fixed(['C'], ['F']));
  let outcome = [];
  while (!session.outcome) {
    session.hit();
    outcome = session.advance(2);
  }
  assert.deepEqual(outcome, ['won']);
  assert.equal(session.elapsed, 30);
});

test('progressions show a two-second chain bar that starts with the first chord', () => {
  const session = createSession(level, fixed(['C', 'F'], ['C', 'F']));
  assert.equal(session.chainDuration, 2);
  assert.equal(session.chainRemaining, 2);
  assert.equal(session.chainActive, false);
  session.advance(5);
  assert.equal(session.chainRemaining, 2, 'the bar waits for the first chord');
  const first = session.hit();
  assert.equal(first.comboCompleted, false);
  assert.equal(session.chainActive, true);
  session.advance(0.5);
  assert.equal(session.chainRemaining, 1.5);
  session.advance(0.5);
  const combo = session.hit();
  assert.equal(combo.comboCompleted, true);
  assert.equal(combo.rewards.combo, 2);
  assert.equal(session.chainDuration, 2);
  assert.equal(session.chainRemaining, 2);
  assert.equal(session.chainActive, false);
});

test('single-chord steps have no chain bar and an active chain can run out', () => {
  const single = createSession(level, fixed(['C']));
  assert.equal(single.chainDuration, 0);
  assert.equal(single.chainRemaining, 0);

  const pair = createSession(level, fixed(['C', 'F']));
  pair.hit();
  pair.advance(1);
  assert.equal(pair.chainRemaining, 1);
  pair.advance(2);
  assert.equal(pair.chainRemaining, 0);
});

test('a pair or trio only gives the combo bonus before the chain bar runs out', () => {
  const expired = createSession(level, fixed(['C', 'F'], ['C', 'F']));
  expired.hit();
  expired.advance(2);
  const late = expired.hit();
  assert.equal(late.comboCompleted, false);
  assert.equal(late.rewards.combo, 0);
  assert.equal(expired.stats.combos, 0);

  const trio = createSession(level, fixed(['C', 'F', 'G'], ['C', 'F', 'G']));
  assert.equal(trio.hit().comboCompleted, false);
  trio.advance(0.8);
  assert.equal(trio.hit().comboCompleted, false);
  trio.advance(0.8);
  const completed = trio.hit();
  assert.equal(completed.comboCompleted, true);
  assert.equal(completed.rewards.combo, 2);
  assert.equal(trio.stats.combos, 1);
});

test('every correct chord always gives one extra second', () => {
  const session = createSession({ ...level, duration: 100 }, fixed(['C']));
  const rewards = [];
  for (let i = 0; i < 17; i++) {
    session.advance(1);
    rewards.push(session.hit().rewards.chord);
  }
  assert.deepEqual(rewards, Array(17).fill(1));
});

test('bonuses never exceed the maximum reserve and report the real gain', () => {
  const session = createSession(level, fixed(['C'], ['F']));
  for (let i = 0; i < 15; i++) session.hit();
  assert.equal(session.reserve, 30);
  const result = session.hit({ onPulse: true });
  assert.equal(session.reserve, 30);
  assert.equal(result.gained, 0);
  assert.equal(result.rewards.chord, 1);
  assert.equal(result.rewards.pulse, 1);
});

test('a progression is played in order and gives one combo, even with the pulse bonus', () => {
  const session = createSession(level, fixed(['C', 'F', 'G'], ['Am', 'F', 'C']));
  assert.equal(session.chord.id, 'C');
  assert.equal(session.hit().comboCompleted, false);
  assert.equal(session.chord.id, 'F');
  session.hit();
  const before = session.reserve;
  const result = session.hit({ onPulse: true });
  assert.equal(result.comboCompleted, true);
  assert.deepEqual(result.rewards, { chord: 1, pulse: 1, combo: 2 });
  assert.equal(session.reserve, Math.min(30, before + 4));
  assert.equal(session.chord.id, 'Am');
  assert.equal(session.stats.combos, 1);
});

test('a chord appearing for the first time guarantees 10 seconds', () => {
  const session = createSession({ chords: ['C', 'Am'], newChords: ['Am'], initialReserve: 8 }, fixed(['C'], ['Am']));
  assert.equal(session.reserve, 8);
  session.advance(7);
  session.hit();
  assert.equal(session.chord.id, 'Am');
  assert.equal(session.reserve, 10);
});

test('the critical warning re-arms only above 6 seconds', () => {
  const session = createSession({ ...level, initialReserve: 6 }, fixed(['C']));
  assert.deepEqual(session.advance(1), ['critical']);
  assert.deepEqual(session.advance(1), []);
  session.hit();
  session.hit();
  session.hit();
  assert.equal(session.reserve, 7);
  assert.deepEqual(session.advance(2), ['critical']);
});

test('phase 1 starts with the normal reserve', () => {
  assert.equal(createSession(getLevel(1), fixed(['C'])).reserve, 20);
});
