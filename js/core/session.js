import { RULES } from '../config.js';
import { CHORDS } from './theory.js';

// State of one phase attempt: remaining time, progress and rewards. Pure; time is fed in by the caller.
export function createSession(level, sequencer, rules = RULES) {
  const duration = level.duration ?? rules.phaseDuration;
  const maxReserve = rules.maxReserve;
  const pendingNew = new Set(level.newChords ?? []);
  const hitsPerChord = new Map();
  const stats = { hits: 0, pulseHits: 0, combos: 0, timeGained: 0 };

  const startOffset = rules.startOffset ?? rules.initialReserve - RULES.initialReserve;
  const baseReserve = level.initialReserve ?? RULES.initialReserve;
  let reserve = Math.min(baseReserve + startOffset, maxReserve);
  let elapsed = 0;
  let step = sequencer.next();
  let upcoming = sequencer.next();
  let stepIndex = 0;
  let outcome = null;
  let criticalArmed = true;
  let chainRemaining = 0;
  let chainDuration = 0;

  const currentChord = () => CHORDS[step[stepIndex]];
  const rewardForCount = (count) => rules.hitRewards.find((tier) => count <= tier.upTo).seconds;

  // Time budget for finishing a progression: the rewards of its chords plus the chain bonus.
  function budgetFor(sequence) {
    if (sequence.length <= 1) return 0;
    const pending = new Map();
    let total = rules.comboBonus;
    for (const id of sequence) {
      const extra = pending.get(id) ?? 0;
      const count = (hitsPerChord.get(id) ?? 0) + extra + 1;
      pending.set(id, extra + 1);
      total += rewardForCount(count);
    }
    return total;
  }

  function resetChainBudget(sequence) {
    chainDuration = budgetFor(sequence);
    chainRemaining = chainDuration;
  }

  function presentChord() {
    if (pendingNew.delete(step[stepIndex])) {
      reserve = Math.max(reserve, rules.newChordMinReserve);
    }
  }

  function criticalEvents() {
    if (criticalArmed && reserve <= rules.criticalAt) {
      criticalArmed = false;
      return ['critical'];
    }
    if (!criticalArmed && reserve > rules.criticalRearmAbove) criticalArmed = true;
    return [];
  }

  presentChord();
  resetChainBudget(step);

  return {
    get reserve() { return reserve; },
    get elapsed() { return elapsed; },
    get duration() { return duration; },
    get maxReserve() { return maxReserve; },
    get chainRemaining() { return chainRemaining; },
    get chainDuration() { return chainDuration; },
    get outcome() { return outcome; },
    get critical() { return reserve <= rules.criticalAt; },
    get step() { return step; },
    get stepIndex() { return stepIndex; },
    get upcoming() { return upcoming; },
    get chord() { return currentChord(); },
    stats,

    advance(seconds) {
      if (outcome || seconds <= 0) return [];
      const toWin = duration - elapsed;
      const used = Math.min(seconds, toWin, reserve);
      elapsed += used;
      reserve -= used;
      chainRemaining = Math.max(0, chainRemaining - used);
      elapsed = Math.round(elapsed * 1e6) / 1e6;

      if (elapsed >= duration - 1e-9) {
        elapsed = duration;
        outcome = 'won';
        return ['won'];
      }
      if (reserve <= 1e-9) {
        reserve = 0;
        outcome = 'lost';
        return ['lost'];
      }
      return criticalEvents();
    },

    hit({ onPulse = false } = {}) {
      if (outcome) return null;
      const chord = currentChord();
      const count = (hitsPerChord.get(chord.id) ?? 0) + 1;
      hitsPerChord.set(chord.id, count);

      const comboCompleted = step.length > 1 && stepIndex === step.length - 1;
      const rewards = {
        chord: rewardForCount(count),
        pulse: onPulse ? rules.pulseBonus : 0,
        combo: comboCompleted ? rules.comboBonus : 0,
      };
      const before = reserve;
      reserve = Math.min(maxReserve, reserve + rewards.chord + rewards.pulse + rewards.combo);
      const gained = reserve - before;

      stats.hits += 1;
      stats.timeGained += gained;
      if (onPulse) stats.pulseHits += 1;
      if (comboCompleted) stats.combos += 1;

      const sequence = step;
      const sequenceIndex = stepIndex;
      stepIndex += 1;
      if (stepIndex >= step.length) {
        step = upcoming;
        upcoming = sequencer.next();
        stepIndex = 0;
        resetChainBudget(step);
      }
      presentChord();

      return {
        chord,
        sequence,
        sequenceIndex,
        onPulse,
        comboCompleted,
        rewards,
        before,
        gained,
        events: criticalEvents(),
      };
    },
  };
}
