// Public API for the chiptune engine. Import from here.
//
//   import { renderSong, presets, seq, track, encodeWav } from "../audio/index.mjs";
//
// The engine is pure JS with zero dependencies, so the same modules render an
// offline .wav in Node (see tools/renderTrack.mjs) and can drive a Web Audio
// player in the browser.

export { renderSong } from "./core/sequencer.mjs";
export { encodeWav } from "./core/wav.mjs";
export { makeInstrument, presets } from "./core/instruments.mjs";
export { makeEnvelope } from "./core/envelope.mjs";
export { ev, seq, shift, repeat, track, waltzBass, waltzChords, drumPattern } from "./core/song.mjs";
export { noteToFreq, noteToMidi, midiToFreq, transposeFreq, chordFreqs } from "./core/notes.mjs";
