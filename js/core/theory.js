export const NOTE_LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

export const NOTE_NAMES = [
  'Do', 'Do sostenido', 'Re', 'Re sostenido', 'Mi', 'Fa',
  'Fa sostenido', 'Sol', 'Sol sostenido', 'La', 'La sostenido', 'Si',
];

function chord(id, name, notes) {
  return Object.freeze({ id, name, notes: Object.freeze(notes), root: notes[0] % 12 });
}

// `notes` is the suggested voicing shown in the guide; any octave or inversion is accepted.
export const CHORDS = Object.freeze({
  C: chord('C', 'Do mayor', [60, 64, 67]),
  F: chord('F', 'Fa mayor', [65, 69, 72]),
  G: chord('G', 'Sol mayor', [67, 71, 74]),
  Am: chord('Am', 'La menor', [69, 72, 76]),
  Dm: chord('Dm', 'Re menor', [62, 65, 69]),
  Em: chord('Em', 'Mi menor', [64, 67, 71]),
});

export const pitchClass = (note) => ((note % 12) + 12) % 12;

export const pitchClasses = (notes) => new Set([...notes].map(pitchClass));

export function matchesChord(heldNotes, target) {
  const held = pitchClasses(heldNotes);
  const wanted = pitchClasses(target.notes);
  return held.size === wanted.size && [...wanted].every((pc) => held.has(pc));
}

export const midiToFrequency = (note) => 440 * 2 ** ((note - 69) / 12);
