// Instrument = an oscillator config + an envelope + modulation. These are the
// "channels" of the chip. Define your own with makeInstrument(); the presets
// below are a faithful NES-style palette (2 pulse + triangle + noise) tuned to
// sound musical rather than merely retro. Everything here is data — scores tweak
// any field per-track (or per-note via event overrides).

import { makeEnvelope } from "./envelope.mjs";

export function makeInstrument(opts = {}) {
  const { env, ...rest } = opts;
  return {
    type: "pulse",
    duty: 0.5,
    gain: 0.22,
    pan: 0,
    ...rest,
    env: makeEnvelope(env),
  };
}

// --- Pulse leads/harmony (the singing voices) ---------------------------------

export const presets = {
  // Bright, vocal lead with a gentle delayed vibrato — carries the melody.
  pulseLead: () =>
    makeInstrument({
      type: "pulse",
      duty: 0.5,
      gain: 0.26,
      env: { attack: 0.006, decay: 0.08, sustain: 0.72, release: 0.12 },
      vibrato: { cents: 9, rate: 5.2, delay: 0.18 },
      glide: 0.0,
    }),

  // Thinner pulse for inner harmony / counter-lines — sits under the lead.
  pulseHarmony: () =>
    makeInstrument({
      type: "pulse",
      duty: 0.25,
      gain: 0.16,
      env: { attack: 0.006, decay: 0.06, sustain: 0.6, release: 0.1 },
      vibrato: { cents: 6, rate: 5.0, delay: 0.25 },
    }),

  // Short plucky pulse for the waltz "pah-pah" off-beat chord stabs.
  pulseStab: () =>
    makeInstrument({
      type: "pulse",
      duty: 0.25,
      gain: 0.13,
      env: { attack: 0.004, decay: 0.11, sustain: 0.0, release: 0.06 },
    }),

  // Arpeggiated chord shimmer (feed it a chord; it cycles the notes fast).
  pulseArp: () =>
    makeInstrument({
      type: "pulse",
      duty: 0.125,
      gain: 0.12,
      env: { attack: 0.004, decay: 0.05, sustain: 0.55, release: 0.07 },
    }),

  // --- Triangle bass (the "oom") ---------------------------------------------
  triBass: () =>
    makeInstrument({
      type: "triangle",
      steps: 16, // NES-style staircase
      gain: 0.5,
      env: { attack: 0.004, decay: 0.05, sustain: 0.85, release: 0.08 },
    }),

  // --- Warm "music-box" palette (cozy, not raw) ------------------------------

  // Music-box lead: a soft, slightly-belled triangle. Rings on held notes, plinks
  // on quick ones. Rounded with a lowpass so it sings instead of buzzes.
  musicBox: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.3,
      cutoff: 3400,
      env: { attack: 0.004, decay: 1.3, sustain: 0.24, release: 0.5 },
      vibrato: { cents: 7, rate: 4.8, delay: 0.4 },
    }),

  // Bell: pure sine ping, octave up, doubling the lead's onsets for sparkle.
  bell: () =>
    makeInstrument({
      type: "sine",
      gain: 0.12,
      env: { attack: 0.001, decay: 1.0, sustain: 0.0, release: 0.6 },
    }),

  // Celesta: gentle plucked triangle for flowing arpeggios.
  celesta: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.085,
      cutoff: 5200,
      env: { attack: 0.002, decay: 0.32, sustain: 0.0, release: 0.2 },
    }),

  // Soft keys: the cushioned "pah-pah" chord on beats 2 & 3.
  softKeys: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.1,
      cutoff: 2600,
      env: { attack: 0.02, decay: 0.28, sustain: 0.0, release: 0.2 },
    }),

  // Round bass: a fat, lowpassed triangle "oom" with no buzz.
  roundBass: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.34,
      cutoff: 1300,
      env: { attack: 0.012, decay: 0.12, sustain: 0.8, release: 0.22 },
    }),

  // Warm pad: a soft, in-tune sine cushion (open fifths) that glues the mix.
  warmPad: () =>
    makeInstrument({
      type: "sine",
      gain: 0.05,
      cutoff: 2000,
      env: { attack: 0.4, decay: 0.4, sustain: 0.8, release: 0.6 },
    }),

  // --- Orchestral colors (chip approximations of the original's voices) ------

  // Strings: detuned unison pulses + lowpass = a warm, breathing pad. The bed
  // that makes everything sound rich.
  strings: () =>
    makeInstrument({
      type: "pulse",
      duty: 0.5,
      gain: 0.085,
      cutoff: 2400,
      unison: { voices: 3, detune: 13, spread: 0.55 },
      env: { attack: 0.09, decay: 0.3, sustain: 0.85, release: 0.45 },
      vibrato: { cents: 5, rate: 4.6, delay: 0.4 },
    }),

  // French horn: mellow, rounded sustain (the original's pad in the restatement).
  horn: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.13,
      cutoff: 1600,
      unison: { voices: 2, detune: 8, spread: 0.3 },
      env: { attack: 0.05, decay: 0.2, sustain: 0.8, release: 0.3 },
    }),

  // Flute: pure, airy sine for doubling the melody an octave up.
  flute: () =>
    makeInstrument({
      type: "sine",
      gain: 0.12,
      cutoff: 3800,
      env: { attack: 0.035, decay: 0.12, sustain: 0.72, release: 0.22 },
      vibrato: { cents: 9, rate: 5.2, delay: 0.22 },
    }),

  // Glockenspiel: short, bright bell ping for sparkle on the long notes.
  glock: () =>
    makeInstrument({
      type: "sine",
      gain: 0.16,
      env: { attack: 0.001, decay: 0.5, sustain: 0.0, release: 0.35 },
    }),

  // Harp: plucked triangle for flowing arpeggios.
  harp: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.12,
      env: { attack: 0.002, decay: 0.22, sustain: 0.0, release: 0.16 },
    }),

  // --- Symphonic palette (detuned saws = a believable orchestra) -------------

  // String section: a fat bed of detuned sawtooth voices, octave-stacked and
  // lowpassed — the single biggest "orchestra" upgrade. Slow swell, gentle vibrato.
  sawStrings: () =>
    makeInstrument({
      type: "saw",
      gain: 0.05,
      cutoff: 3000,
      unison: { voices: 4, detune: 15, spread: 0.7 },
      stack: [0, 12],
      env: { attack: 0.14, decay: 0.3, sustain: 0.85, release: 0.55 },
      vibrato: { cents: 5, rate: 4.8, delay: 0.5 },
    }),

  // Brass: bright, powerful saw with a quick bite — carries a melody with weight.
  brass: () =>
    makeInstrument({
      type: "saw",
      gain: 0.11,
      cutoff: 3400,
      unison: { voices: 2, detune: 10, spread: 0.25 },
      env: { attack: 0.02, decay: 0.15, sustain: 0.82, release: 0.22 },
      vibrato: { cents: 6, rate: 5, delay: 0.25 },
    }),

  // Contrabass + cellos: low saw, octave-stacked down, well filtered = deep, warm.
  contrabass: () =>
    makeInstrument({
      type: "saw",
      gain: 0.28,
      cutoff: 900,
      stack: [0, -12],
      env: { attack: 0.015, decay: 0.12, sustain: 0.82, release: 0.25 },
    }),

  // Timpani: a tuned, booming drum (triangle + downward pitch sweep, long decay).
  timpani: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.5,
      cutoff: 1100,
      env: { attack: 0.001, decay: 0.55, sustain: 0.0, release: 0.25 },
      pitchEnv: { amount: 11, time: 0.14 },
    }),

  // Cymbal / suspended-cymbal wash: soft, filtered noise with a long tail.
  cymbal: () =>
    makeInstrument({
      type: "noise",
      noiseMode: 0,
      gain: 0.06,
      cutoff: 9000,
      env: { attack: 0.003, decay: 0.6, sustain: 0.0, release: 0.4 },
    }),

  // Choir "aah": detuned saws, octave-stacked (men + women) with a human vibrato
  // wobble and a vowel-rounding lowpass — the holy, glorious core of O Fortuna.
  choir: () =>
    makeInstrument({
      type: "saw",
      gain: 0.06,
      cutoff: 2300,
      unison: { voices: 4, detune: 16, spread: 0.6 },
      stack: [0, 12],
      env: { attack: 0.08, decay: 0.25, sustain: 0.9, release: 0.6 },
      vibrato: { cents: 8, rate: 5.2, delay: 0.3 },
    }),

  // Pipe organ: octave-stacked triangles, full sustain, no attack transient —
  // the cathedral bed under the choir.
  organ: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.05,
      cutoff: 4500,
      stack: [0, 12],
      env: { attack: 0.03, decay: 0.05, sustain: 1.0, release: 0.4 },
    }),

  // --- Percussion (noise + pitched triangle) ---------------------------------
  // Kick: a triangle with a fast downward pitch sweep = punchy "thump".
  kick: () =>
    makeInstrument({
      type: "triangle",
      gain: 0.6,
      env: { attack: 0.001, decay: 0.09, sustain: 0.0, release: 0.02 },
      pitchEnv: { amount: 28, time: 0.06 },
    }),

  // Snare: bright burst of metallic noise.
  snare: () =>
    makeInstrument({
      type: "noise",
      noiseMode: 0,
      gain: 0.3,
      env: { attack: 0.001, decay: 0.12, sustain: 0.0, release: 0.04 },
    }),

  // Hat: tight, high, short noise tick.
  hat: () =>
    makeInstrument({
      type: "noise",
      noiseMode: 1,
      gain: 0.16,
      env: { attack: 0.001, decay: 0.035, sustain: 0.0, release: 0.01 },
    }),
};
