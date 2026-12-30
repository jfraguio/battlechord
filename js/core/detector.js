import { matchesChord, pitchClass, pitchClasses } from './theory.js';

export function createDetector() {
  const held = new Map(); // note -> press timestamp
  let target = null;
  let armed = false; // a new press has happened since the target was presented
  let needsRelease = false;

  const isTargetNote = (note) => pitchClasses(target.notes).has(pitchClass(note));

  // Moment at which the last required pitch class entered the held set.
  function completionTime() {
    const firstPress = new Map();
    for (const [note, time] of held) {
      const pc = pitchClass(note);
      firstPress.set(pc, Math.min(time, firstPress.get(pc) ?? Infinity));
    }
    return Math.max(...firstPress.values());
  }

  return {
    setTarget(chord) {
      const repeated = target?.id === chord.id;
      target = chord;
      armed = false;
      needsRelease = repeated && [...held.keys()].some(isTargetNote);
    },

    noteOn(note, time) {
      held.set(note, time);
      if (!needsRelease) armed = true;
    },

    noteOff(note) {
      if (!held.delete(note)) return;
      if (needsRelease && isTargetNote(note)) needsRelease = false;
    },

    clear() {
      held.clear();
      armed = false;
      needsRelease = false;
      target = null;
    },

    check() {
      if (!target || !armed || !matchesChord(held.keys(), target)) return null;
      armed = false;
      return { completedAt: completionTime(), notes: [...held.keys()] };
    },
  };
}
