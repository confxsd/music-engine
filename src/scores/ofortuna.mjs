// Orff — O Fortuna (Carmina Burana). COMPOSITION only — the famous choral
// ostinato transcribed from the Chorus track of a verified orchestral MIDI
// (3/4, D minor, ~132 bpm body). The relentless "Sors immanis" F–E oscillation
// over a hammered D pedal, building through the descending A–G–F–E–D climax,
// with a Bb–A cadence that loops the V back to the i.
//
// The sound comes from a style config (src/audio/styles/):
//   buildOFortuna({ style: "chip8bit" })
//
// Drive comes from the bass pounding every beat + a churning arpeggio + the
// downbeat hammer. ~24 bars, seamless loop.

import { ev } from "../core/song.mjs";
import { noteToMidi } from "../core/notes.mjs";
import { arrange } from "../core/arrange.mjs";
import { resolveStyle } from "../styles/index.mjs";

const BAR = 3;

// Choral top line at concert pitch — [startBeat, durationBeats, note]. Staccato
// (dur < spacing) gives the driving syllabic pulse; held notes end each phrase.
const MELODY = [
  [0, 0.75, "F4"], [1, 0.75, "F4"], [2, 0.75, "E4"], [3, 1.75, "E4"], //  Sors im-ma-nis
  [6, 0.75, "F4"], [7, 0.75, "F4"], [8, 0.75, "E4"], [9, 1.75, "E4"], //  et in-a-nis
  [12, 0.75, "F4"], [13, 0.75, "F4"], [14, 0.75, "E4"], [15, 1.75, "F4"], [17, 1.75, "G4"], [19, 0.75, "F4"], [20, 2.75, "E4"], // rota tu volubilis
  [24, 0.75, "F4"], [25, 0.75, "F4"], [26, 0.75, "E4"], [27, 1.75, "E4"], //  (verse 2)
  [30, 0.75, "F4"], [31, 0.75, "F4"], [32, 0.75, "E4"], [33, 1.75, "E4"],
  [36, 0.75, "F4"], [37, 0.75, "F4"], [38, 0.75, "E4"], [39, 1.75, "F4"], [41, 1.75, "G4"], [43, 0.75, "F4"], [44, 2.75, "E4"],
  [48, 0.75, "A4"], [49, 0.75, "A4"], [50, 0.75, "G4"], [51, 1.75, "G4"], //  climax: rises to A
  [54, 0.75, "A4"], [55, 0.75, "A4"], [56, 0.75, "G4"], [57, 1.75, "G4"],
  [60, 0.75, "A4"], [61, 0.75, "A4"], [62, 0.75, "G4"], [63, 1.75, "F4"], [65, 0.75, "G4"], [66, 1.75, "E4"], [68, 2.75, "D4"], // descent A-G-F-E-D
];

const CHORDS = {
  Dm: { root: "D2", triad: ["D4", "F4", "A4"], fifth: ["D3", "A3"], arp: ["D3", "F3", "A3", "D4"] },
  Bb: { root: "Bb1", triad: ["Bb3", "D4", "F4"], fifth: ["Bb2", "F3"], arp: ["Bb2", "D3", "F3", "Bb3"] },
  A: { root: "A1", triad: ["A3", "C#4", "E4"], fifth: ["A2", "E3"], arp: ["A2", "C#3", "E3", "A3"] },
};

// D-minor pedal for the verses; a Bb–A cadence at the climax (V loops to i).
const PLAN = [...Array(16).fill("Dm"), "Dm", "Dm", "Dm", "Dm", "Dm", "Bb", "A", "A"]; // 24 bars

export const composition = {
  name: "ofortuna",
  bpm: 132,
  beatsPerBar: BAR,
  loopBars: PLAN.length,
  getRoles({ transpose = 12 }) {
    const m = (n) => noteToMidi(n) + transpose;
    const lead = MELODY.map(([t, d, n]) => ev(t, d, m(n), { vel: 0.95 }));
    const bell = lead.map((e) => ({ ...e, dur: Math.min(e.dur, 0.7), vel: e.vel * 0.5 }));

    const bass = [];
    const pah = [];
    const arp = [];
    const pad = [];
    for (let b = 0; b < PLAN.length; b++) {
      const ch = CHORDS[PLAN[b]];
      for (let beat = 0; beat < BAR; beat++) {
        bass.push(ev(b * BAR + beat, 0.5, ch.root, { vel: beat === 0 ? 1.0 : 0.78 })); // pounding pulse
      }
      pah.push(ev(b * BAR, 1.2, ch.triad, { vel: 0.85 })); // downbeat chord hammer
      arp.push(ev(b * BAR, BAR, ch.arp, { vel: 0.5 })); // churning ostinato
      pad.push(ev(b * BAR, BAR - 0.03, ch.fifth, { vel: 0.85 })); // drone
    }
    const drumBars = PLAN.map(() => "khh");
    return { lead, bell, bass, pah, arp, pad, drumBars };
  },
};

export function buildOFortuna({ style, bpm, sampleRate } = {}) {
  return arrange(composition, resolveStyle(style), { bpm, sampleRate });
}

export default buildOFortuna;
