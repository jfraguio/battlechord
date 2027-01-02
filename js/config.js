// Starting values for playtesting; tune them here.
export const RULES = {
  phaseDuration: 30,
  initialReserve: 20,
  maxReserve: 30,
  hitRewards: [
    { upTo: 5, seconds: 3 },
    { upTo: 15, seconds: 2 },
    { upTo: Infinity, seconds: 1 },
  ],
  pulseBonus: 1,
  comboBonus: 1,
  chainWindow: 2,
  newChordMinReserve: 10,
  criticalAt: 5,
  criticalRearmAbove: 6,
};

// Difficulty changes the starting reserve, the reserve cap and the time earned per chord.
export const DIFFICULTIES = {
  easy: { label: 'Fácil', initialReserve: 26, maxReserve: 36, rewardScale: 1.5 },
  normal: { label: 'Normal', initialReserve: 20, maxReserve: 30, rewardScale: 1 },
  hard: { label: 'Difícil', initialReserve: 15, maxReserve: 26, rewardScale: 0.75 },
  extreme: { label: 'Extremo', initialReserve: 10, maxReserve: 20, rewardScale: 0.5 },
};

export const DEFAULT_DIFFICULTY = 'normal';

export function rulesFor(difficulty = DEFAULT_DIFFICULTY) {
  const profile = DIFFICULTIES[difficulty] ?? DIFFICULTIES[DEFAULT_DIFFICULTY];
  return {
    ...RULES,
    initialReserve: profile.initialReserve,
    maxReserve: profile.maxReserve,
    startOffset: profile.initialReserve - RULES.initialReserve,
    hitRewards: RULES.hitRewards.map(({ upTo, seconds }) => ({
      upTo,
      seconds: Math.round(seconds * profile.rewardScale * 100) / 100,
    })),
  };
}

export const PULSE = {
  window: 0.15,
  beatsPerBar: 4,
  countInBeats: 4,
};

export const TEMPO = { min: 50, max: 140, default: 80 };

export const MAX_VOICES = 16;

export const KEYBOARD_VELOCITY = 90;
