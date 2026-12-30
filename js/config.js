// Starting values for playtesting; tune them here.
export const RULES = {
  phaseDuration: 90,
  initialReserve: 20,
  maxReserve: 30,
  hitRewards: [
    { upTo: 5, seconds: 3 },
    { upTo: 15, seconds: 2 },
    { upTo: Infinity, seconds: 1 },
  ],
  pulseBonus: 1,
  comboBonus: 1,
  newChordMinReserve: 10,
  criticalAt: 5,
  criticalRearmAbove: 6,
};

export const PULSE = {
  window: 0.15,
  beatsPerBar: 4,
  countInBeats: 4,
};

export const TEMPO = { min: 50, max: 140, default: 80 };

export const MAX_VOICES = 16;

export const KEYBOARD_VELOCITY = 90;
