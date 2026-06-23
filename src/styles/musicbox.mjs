// "Music box" style — warm, cozy, joyful. Soft triangle/sine voices, bell
// sparkle, flowing arpeggios, no drums. A style is pure config: which instrument
// plays each role, the tempo, the melody octave, and the master FX. The
// composition (notes) is shared; swap the style to re-skin the same piece.

import { presets } from "../core/instruments.mjs";

export const musicbox = {
  name: "musicbox",
  bpm: 150,
  transpose: 12, // melody octave shift (semitones)
  master: {
    gain: 0.9,
    reverb: { mix: 0.2, roomSize: 0.82, damp: 0.46 },
    highpass: 30,
    lowpass: 12000,
    softClip: 0.14,
    normalize: 0.92,
    humanize: { time: 0.006, vel: 0.06 },
  },
  roles: {
    lead: { instrument: { ...presets.musicBox(), cutoff: 4500 } },
    bell: { instrument: { ...presets.bell(), gain: 0.11, pan: 0.1 }, octave: 12 },
    arp: { instrument: { ...presets.celesta(), gain: 0.1, cutoff: 6500, pan: 0.38 }, subdiv: 2 },
    pah: { instrument: { ...presets.softKeys(), pan: -0.24 } },
    bass: { instrument: presets.roundBass() },
    pad: { instrument: presets.warmPad() },
    drums: null,
  },
};

export default musicbox;
