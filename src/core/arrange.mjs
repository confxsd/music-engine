// Binds a COMPOSITION (a piece's notes, organized by role) to a STYLE (the
// instruments + FX). This is the bridge that lets any piece be rendered in any
// style. A composition exposes:
//
//   { name, beatsPerBar, loopBars, getRoles({ transpose }) -> {
//        lead, bell, bass, pah, arp, pad,   // each an array of events
//        drumBars                            // array of per-bar token strings
//   } }
//
// Roles the composition omits, or the style omits, simply don't render — so a
// drum-less style on a drum-ful piece just drops the drums, etc.

import { track, drumPattern } from "./song.mjs";
import { noteToMidi } from "./notes.mjs";

const shiftNote = (n, semis) => (typeof n === "number" ? n + semis : noteToMidi(n) + semis);

export function arrange(comp, style, { bpm, sampleRate = 44100 } = {}) {
  const BAR = comp.beatsPerBar;
  const roles = comp.getRoles({ transpose: style.transpose ?? 12 });
  const R = style.roles;
  const tracks = [];
  const push = (name, inst, evts) => evts && evts.length && tracks.push(track(name, inst, evts));

  if (R.lead) push("lead", R.lead.instrument, roles.lead);

  if (R.bell && roles.bell) {
    const oct = R.bell.octave ?? 12;
    push("bell", R.bell.instrument, roles.bell.map((e) => ({ ...e, note: shiftNote(e.note, oct) })));
  }

  if (R.bass) push("bass", R.bass.instrument, roles.bass);
  if (R.pah) push("pah", R.pah.instrument, roles.pah);

  if (R.arp && roles.arp) {
    const sub = R.arp.subdiv ?? 2;
    push("arp", R.arp.instrument, roles.arp.map((e) => ({ ...e, arp: sub })));
  }

  if (R.pad) push("pad", R.pad.instrument, roles.pad);

  if (R.drums && roles.drumBars) {
    const dv = {
      k: { note: "A1", dur: 0.26, vel: 0.85 },
      h: { dur: 0.09, clock: 12000, vel: R.drums.hatVel ?? 0.4 },
      s: { dur: 0.14, clock: 6500, vel: R.drums.snareVel ?? 0.6 },
    };
    const dr = drumPattern(0, roles.drumBars, dv, BAR);
    if (R.drums.kick) push("kick", R.drums.kick, dr.k);
    if (R.drums.hat) push("hat", R.drums.hat, dr.h);
    if (R.drums.snare) push("snare", R.drums.snare, dr.s);
  }

  return {
    name: `${comp.name}-${style.name}`,
    bpm: bpm ?? comp.bpm ?? style.bpm, // the piece owns its tempo; style is a fallback

    beatsPerBar: BAR,
    sampleRate,
    seed: 7,
    loopBeats: comp.loopBars * BAR,
    master: style.master,
    tracks,
  };
}
