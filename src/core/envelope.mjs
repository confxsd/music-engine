// Linear ADSR amplitude envelope. Times in seconds, sustain is a 0..1 level.
// `gateSec` is how long the key is held (the note's articulated length); the
// release tail plays *after* the gate, so a voice's true length is
// gateSec + release. Short notes that end before attack/decay finish are
// handled by sampling the curve at the gate point and releasing from there.

export function makeEnvelope({ attack = 0.005, decay = 0.04, sustain = 0.7, release = 0.08 } = {}) {
  const levelAtGate = (gateSec) => {
    if (gateSec <= attack) return attack > 0 ? gateSec / attack : 1;
    if (gateSec <= attack + decay) return 1 - (1 - sustain) * ((gateSec - attack) / decay);
    return sustain;
  };

  return {
    release,
    /** total voice length for a given held duration */
    length: (gateSec) => gateSec + release,
    /** amplitude at time t (seconds from note-on) */
    at(t, gateSec) {
      if (t < 0) return 0;
      if (t < gateSec) {
        if (t < attack) return attack > 0 ? t / attack : 1;
        if (t < attack + decay) return 1 - (1 - sustain) * ((t - attack) / decay);
        return sustain;
      }
      if (release <= 0) return 0;
      const rt = t - gateSec;
      if (rt >= release) return 0;
      return levelAtGate(gateSec) * (1 - rt / release);
    },
  };
}
