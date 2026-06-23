// Pitch helpers. Note names are scientific pitch notation with middle C = C4
// (so A4 = 440 Hz, MIDI 69). Accidentals: "#" sharp, "b" flat (e.g. "F#4",
// "Eb5"). A rest is null, "_", or "r".

const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function isRest(note) {
  return note == null || note === "_" || note === "r" || note === "rest";
}

/** "Eb5" -> MIDI number, or null for a rest. Throws on malformed input. */
export function noteToMidi(note) {
  if (isRest(note)) return null;
  if (typeof note === "number") return note; // already MIDI
  const m = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(String(note).trim());
  if (!m) throw new Error(`bad note name: ${note}`);
  let semi = SEMITONE[m[1].toUpperCase()];
  if (m[2] === "#") semi += 1;
  else if (m[2] === "b") semi -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + semi;
}

export const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/** Note name (or MIDI number, or rest) -> frequency in Hz. Rests -> 0. */
export function noteToFreq(note) {
  const midi = noteToMidi(note);
  return midi == null ? 0 : midiToFreq(midi);
}

/** Transpose a note name by N semitones, returning a frequency. */
export function transposeFreq(note, semitones) {
  const midi = noteToMidi(note);
  return midi == null ? 0 : midiToFreq(midi + semitones);
}

/** Map a list of note names (a chord) to frequencies, skipping rests. */
export function chordFreqs(notes) {
  return notes.map(noteToFreq).filter((f) => f > 0);
}
