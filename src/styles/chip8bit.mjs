// "Chip 8-bit" style — classic NES-flavored chiptune: pulse-wave lead, square
// arpeggio sparkle, off-beat pulse stabs, triangle bass, and noise drums. Bright
// and punchy but kept clean (rounded pulses, no aliasing), so it reads as proper
// chiptune rather than raw buzz.

import { presets } from "../core/instruments.mjs";

export const chip8bit = {
  name: "chip8bit",
  bpm: 170,
  transpose: 12,
  master: {
    gain: 0.88,
    reverb: { mix: 0.1, roomSize: 0.7, damp: 0.4 },
    highpass: 30,
    lowpass: 13000,
    softClip: 0.3,
    normalize: 0.93,
    humanize: { time: 0.005, vel: 0.05 },
  },
  roles: {
    lead: { instrument: { ...presets.pulseLead(), gain: 0.3, duty: 0.5, cutoff: 9000 } },
    bell: null,
    arp: { instrument: { ...presets.pulseArp(), gain: 0.12, duty: 0.125, pan: 0.3 }, subdiv: 4 },
    pah: { instrument: { ...presets.pulseStab(), gain: 0.12, duty: 0.25, cutoff: 6000, pan: -0.25 } },
    bass: { instrument: { ...presets.triBass(), gain: 0.4, steps: 0 } },
    pad: null,
    drums: {
      kick: { ...presets.kick(), gain: 0.5 },
      hat: { ...presets.hat(), gain: 0.1, cutoff: 8000, pan: 0.2 },
      pattern: "khh",
      hatVel: 0.4,
    },
  },
};

export default chip8bit;
