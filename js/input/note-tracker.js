// Merges the notes held by every input so that a note is released only when no source holds it.
export function createNoteTracker({ onNoteOn, onNoteOff }) {
  const notes = new Map(); // note -> Set of source ids

  function release(source, note, time) {
    const sources = notes.get(note);
    if (!sources?.delete(source) || sources.size) return;
    notes.delete(note);
    onNoteOff(note, time);
  }

  return {
    press(source, note, velocity, time) {
      if (!notes.has(note)) notes.set(note, new Set());
      notes.get(note).add(source);
      onNoteOn(note, velocity, time);
    },
    release,
    releaseWhere(predicate, time) {
      for (const [note, sources] of [...notes]) {
        for (const source of [...sources]) {
          if (predicate(source)) release(source, note, time);
        }
      }
    },
    releaseAll(time) {
      this.releaseWhere(() => true, time);
    },
    held: () => [...notes.keys()],
  };
}
