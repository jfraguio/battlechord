// Starting values for playtesting; tune them here.
export const RULES = {
  phaseDuration: 30,
  initialReserve: 15,
  maxReserve: 30,
  hitReward: 1,
  pulseBonus: 1,
  comboBonus: 2,
  chainWindow: 2,
  newChordMinReserve: 10,
  criticalAt: 5,
  criticalRearmAbove: 6,
};

// Difficulty changes the starting reserve and the reserve cap.
export const DIFFICULTIES = {
  easy: { label: 'Fácil', initialReserve: 30, maxReserve: 36 },
  normal: { label: 'Normal', initialReserve: 15, maxReserve: 30 },
  hard: { label: 'Difícil', initialReserve: 10, maxReserve: 26 },
  extreme: { label: 'Extremo', initialReserve: 5, maxReserve: 20 },
};

export const DEFAULT_DIFFICULTY = 'normal';

export function rulesFor(difficulty = DEFAULT_DIFFICULTY) {
  const profile = DIFFICULTIES[difficulty] ?? DIFFICULTIES[DEFAULT_DIFFICULTY];
  return {
    ...RULES,
    initialReserve: profile.initialReserve,
    maxReserve: profile.maxReserve,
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
