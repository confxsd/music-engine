// Shostakovich — Waltz No. 2 (The Second Waltz). COMPOSITION only — the notes,
// transcribed from the Tenor Sax line of a verified orchestral MIDI (3/4, C
// minor), plus the chord plan and the oom-pah-pah feel. The *sound* comes from a
// style config (src/audio/styles/); render with any style:
//
//   buildWaltz2({ style: "chip8bit", bpm: 168 })
//
// Form: the 16-bar theme + an 8-bar reprise of its opening phrase, looping on the
// V → i turn (~24 bars).

import { ev, waltzBass, waltzChords } from "../core/song.mjs";
import { noteToMidi } from "../core/notes.mjs";
import { arrange } from "../core/arrange.mjs";
import { resolveStyle } from "../styles/index.mjs";

const BAR = 3;

// The famous theme at concert pitch — [startBeat, durationBeats, note].
const THEME = [
  [0, 3, "G4"],
  [3, 2, "Eb4"], [5, 1, "D4"],
  [6, 3.5, "C4"],
  [10, 1, "C4"], [11, 1, "D4"],
  [12, 1, "Eb4"], [13, 1, "C4"], [14, 1, "Eb4"],
  [15, 2, "G4"], [17, 1, "Ab4"],
  [18, 3, "G4"],
  [21, 2, "F4"],
  [24, 3, "F4"],
  [27, 2, "D4"], [29, 1, "C4"],
  [30, 4, "B3"],
  [34, 1, "G3"], [35, 1, "B3"],
  [36, 1, "D4"], [37, 1, "B3"], [38, 1, "D4"],
  [39, 1, "F4"], [40, 1, "G4"], [41, 1, "Ab4"],
  [42, 3, "F#4"],
  [45, 2, "G4"],
];

const CHORDS = {
  Cm: { root: "C2", triad: ["Eb4", "G4"], fifth: ["C3", "G3"], arp: ["C4", "Eb4", "G4", "C5"] },
  G7: { root: "G2", triad: ["B3", "D4", "F4"], fifth: ["G2", "D3"], arp: ["G3", "B3", "D4", "F4"] },
  Fm: { root: "F2", triad: ["Ab3", "C4"], fifth: ["F2", "C3"], arp: ["F3", "Ab3", "C4", "F4"] },
  D7: { root: "D2", triad: ["F#3", "A3", "C4"], fifth: ["D3", "A3"], arp: ["D3", "F#3", "A3", "C4"] },
};

const A = ["Cm", "G7", "Cm", "G7", "Cm", "G7", "Cm", "G7", "Fm", "G7", "G7", "G7", "G7", "Fm", "D7", "G7"];
const PLAN = [...A, ...A.slice(0, 8)]; // 24 bars; ends on G7 → loops to Cm
const REPRISE = 16 * BAR;

export const composition = {
  name: "waltz2",
  bpm: 160,
  beatsPerBar: BAR,
  loopBars: PLAN.length,
  getRoles({ transpose = 12 }) {
    const m = (n) => noteToMidi(n) + transpose;
    const lead = [
      ...THEME.map(([t, d, n]) => ev(t, d, m(n), { vel: 0.95 })),
      ...THEME.filter(([t]) => t < 24).map(([t, d, n]) => ev(t + REPRISE, d, m(n), { vel: 0.82 })),
    ];
    // bell shares the melody notes (arrange adds the octave)
    const bell = lead.map((e) => ({ ...e, dur: Math.min(e.dur, 1.3), vel: e.vel * 0.55 }));
    const bass = waltzBass(0, PLAN.map((c) => ({ root: CHORDS[c].root })), BAR, { dur: 1.0, vel: 0.95 });
    const pah = waltzChords(0, PLAN.map((c) => ({ chord: CHORDS[c].triad })), BAR, { vel: 0.8 });
    const arp = PLAN.map((c, b) => ev(b * BAR, BAR, CHORDS[c].arp, { vel: b >= 16 ? 0.32 : 0.4 }));
    const pad = PLAN.map((c, b) => ev(b * BAR, BAR - 0.05, CHORDS[c].fifth, { vel: 0.85 }));
    const drumBars = PLAN.map(() => "khh");
    return { lead, bell, bass, pah, arp, pad, drumBars };
  },
};

export function buildWaltz2({ style, bpm, sampleRate } = {}) {
  return arrange(composition, resolveStyle(style), { bpm, sampleRate });
}

export default buildWaltz2;
