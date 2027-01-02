export const NOTE_LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

export const NOTE_NAMES = [
  'Do', 'Re bemol', 'Re', 'Mi bemol', 'Mi', 'Fa',
  'Fa sostenido', 'Sol', 'La bemol', 'La', 'Si bemol', 'Si',
];

function chord(id, name, notes) {
  return Object.freeze({ id, name, notes: Object.freeze(notes), root: notes[0] % 12 });
}

// 12 major and 12 minor chords in root position (root note as the lowest note), rooted from C4 to B4.
export const CHORDS = Object.freeze({
  C: chord('C', 'Do mayor', [60, 64, 67]),
  Db: chord('Db', 'Re bemol mayor', [61, 65, 68]),
  D: chord('D', 'Re mayor', [62, 66, 69]),
  Eb: chord('Eb', 'Mi bemol mayor', [63, 67, 70]),
  E: chord('E', 'Mi mayor', [64, 68, 71]),
  F: chord('F', 'Fa mayor', [65, 69, 72]),
  'F#': chord('F#', 'Fa sostenido mayor', [66, 70, 73]),
  G: chord('G', 'Sol mayor', [67, 71, 74]),
  Ab: chord('Ab', 'La bemol mayor', [68, 72, 75]),
  A: chord('A', 'La mayor', [69, 73, 76]),
  Bb: chord('Bb', 'Si bemol mayor', [70, 74, 77]),
  B: chord('B', 'Si mayor', [71, 75, 78]),
  Cm: chord('Cm', 'Do menor', [60, 63, 67]),
  Dbm: chord('Dbm', 'Re bemol menor', [61, 64, 68]),
  Dm: chord('Dm', 'Re menor', [62, 65, 69]),
  Ebm: chord('Ebm', 'Mi bemol menor', [63, 66, 70]),
  Em: chord('Em', 'Mi menor', [64, 67, 71]),
  Fm: chord('Fm', 'Fa menor', [65, 68, 72]),
  'F#m': chord('F#m', 'Fa sostenido menor', [66, 69, 73]),
  Gm: chord('Gm', 'Sol menor', [67, 70, 74]),
  Abm: chord('Abm', 'La bemol menor', [68, 71, 75]),
  Am: chord('Am', 'La menor', [69, 72, 76]),
  Bbm: chord('Bbm', 'Si bemol menor', [70, 73, 77]),
  Bm: chord('Bm', 'Si menor', [71, 74, 78]),
});

export const pitchClass = (note) => ((note % 12) + 12) % 12;

export const pitchClasses = (notes) => new Set([...notes].map(pitchClass));

export function matchesChord(heldNotes, target) {
  const held = pitchClasses(heldNotes);
  const wanted = pitchClasses(target.notes);
  return held.size === wanted.size && [...wanted].every((pc) => held.has(pc));
}

export const midiToFrequency = (note) => 440 * 2 ** ((note - 69) / 12);
