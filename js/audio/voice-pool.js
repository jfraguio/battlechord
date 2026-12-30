// Polyphony limit: release tails are stolen first, then the oldest held voice.
export function createVoicePool(maxVoices, now) {
  let voices = [];

  function release(entry) {
    if (entry.released) return;
    entry.released = true;
    entry.freeAt = now() + entry.voice.releaseTime + 0.05;
    entry.voice.release();
  }

  return {
    noteOn(note, createVoice) {
      this.noteOff(note);
      voices = voices.filter((entry) => !entry.released || now() < entry.freeAt);
      while (voices.length >= maxVoices) {
        const victim = voices.find((entry) => entry.released) ?? voices[0];
        victim.voice.kill();
        voices.splice(voices.indexOf(victim), 1);
      }
      voices.push({ note, voice: createVoice(), released: false, freeAt: Infinity });
    },
    noteOff(note) {
      voices.filter((entry) => entry.note === note).forEach(release);
    },
    releaseAll() {
      voices.forEach(release);
    },
    get size() { return voices.length; },
    get held() { return voices.filter((entry) => !entry.released).length; },
  };
}
