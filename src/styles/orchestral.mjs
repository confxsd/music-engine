// "Orchestral" style — symphonic, holy and glorious, aimed at the real sound of
// these pieces (O Fortuna especially). The melody is a CHOIR singing in octaves
// (men + women) for that epic, sacred weight; a pipe ORGAN holds the cathedral
// bed; BRASS hammers the accents; a string tremolo churns underneath; glockenspiel
// adds celestial sparkle; timpani + cymbal carry the grandeur. Balanced bright,
// not bottom-heavy — the glory is in the upper choir and brass, not sub rumble.

import { presets } from "../core/instruments.mjs";

export const orchestral = {
  name: "orchestral",
  bpm: undefined, // let each piece's own tempo stand
  transpose: 12,
  master: {
    gain: 0.78,
    reverb: { mix: 0.32, roomSize: 0.9, damp: 0.28 }, // cathedral
    highpass: 42, // trim the sub mud
    lowpass: 13500, // let the choir/brass shine
    softClip: 0.22,
    normalize: 0.96,
    humanize: { time: 0.008, vel: 0.07 },
  },
  roles: {
    lead: { instrument: { ...presets.choir(), gain: 0.07 } }, // choir in octaves — the voice
    bell: { instrument: { ...presets.glock(), gain: 0.12, pan: 0.18 }, octave: 12 }, // celestial sparkle
    arp: { instrument: { ...presets.sawStrings(), gain: 0.035, stack: [0], pan: 0.32 }, subdiv: 4 }, // string tremolo
    pah: { instrument: { ...presets.brass(), gain: 0.075, pan: -0.2 } }, // glorious accents
    bass: { instrument: { ...presets.contrabass(), stack: [0], gain: 0.2 } }, // deep but not muddy
    pad: { instrument: presets.organ() }, // pipe-organ cathedral bed
    drums: { kick: { ...presets.timpani(), gain: 0.38 }, hat: presets.cymbal(), pattern: "khh", hatVel: 0.45 },
  },
};

export default orchestral;
