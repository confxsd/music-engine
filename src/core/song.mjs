// Authoring helpers — the readable layer scores are written in. A Song is plain
// data: tracks of timed events on a beat grid. `seq()` turns a sequential list
// of [note, beats] into absolute-timed events (rests advance the cursor), which
// is how you transcribe a melody bar by bar. `shift()` / `repeat()` move and
// clone phrases so you can lay sections out on a timeline.

/** One note/chord event. note: string | string[] | null(rest). */
export function ev(time, dur, note, opts = {}) {
  return { time, dur, note, ...opts };
}

/**
 * Sequential phrase. `items` is a list of [note, beats] (or [note, beats, opts]).
 * Use null / "_" for a rest. Returns { events, end } so callers can chain.
 * @param {number} startBeat
 * @param {Array} items
 */
export function seq(startBeat, items) {
  const events = [];
  let cursor = startBeat;
  for (const item of items) {
    const [note, dur, opts] = item;
    if (note != null && note !== "_") events.push(ev(cursor, dur, note, opts || {}));
    cursor += dur;
  }
  return { events, end: cursor };
}

/** Shift every event in a list by deltaBeats (returns new events). */
export function shift(events, deltaBeats) {
  return events.map((e) => ({ ...e, time: e.time + deltaBeats }));
}

/** Repeat a phrase `times` times, each copy offset by `lengthBeats`. */
export function repeat(events, lengthBeats, times) {
  const out = [];
  for (let i = 0; i < times; i++) out.push(...shift(events, i * lengthBeats));
  return out;
}

/** A track binds an instrument to its events. */
export function track(name, instrument, events) {
  return { name, instrument, events };
}

// --- Waltz accompaniment generators ------------------------------------------
// A 3/4 "oom-pah-pah": bass root on beat 1 (triangle), chord stabs on beats
// 2 & 3 (pulse). Driven by a per-bar chord table so the harmony is one edit.

/**
 * Bass line: the chord root on beat 1 of each bar.
 * @param {number} startBeat  beat of the first downbeat
 * @param {Array<{root:string}>} bars  per-bar voicings
 * @param {number} beatsPerBar
 */
export function waltzBass(startBeat, bars, beatsPerBar = 3, opts = {}) {
  const events = [];
  bars.forEach((bar, i) => {
    const t = startBeat + i * beatsPerBar;
    events.push(ev(t, opts.dur ?? 1.2, bar.root, { vel: opts.vel ?? 1 }));
  });
  return events;
}

/**
 * Off-beat chord stabs on beats 2 & 3 (the "pah-pah").
 * @param {Array<{chord:string[]}>} bars
 */
export function waltzChords(startBeat, bars, beatsPerBar = 3, opts = {}) {
  const events = [];
  bars.forEach((bar, i) => {
    const base = startBeat + i * beatsPerBar;
    for (let beat = 1; beat < beatsPerBar; beat++) {
      events.push(
        ev(base + beat, opts.dur ?? 0.5, bar.chord, {
          vel: (opts.vel ?? 0.85) * (beat === 1 ? 1 : 0.9),
        })
      );
    }
  });
  return events;
}

/**
 * Drum pattern from a per-beat token grid. Tokens: "k" kick, "s" snare,
 * "h" hat, "." rest. `pattern` is an array of bars, each a string of
 * beatsPerBar tokens (one symbol per beat) — extend with sub-beats by passing
 * tokens like "kh" never; keep it one token per slot for clarity.
 */
export function drumPattern(startBeat, bars, voices, beatsPerBar = 3) {
  // voices: { k:{note,clock,vel}, s:{clock,vel}, h:{clock,vel} } describing how
  // each hit is voiced. Returns a flat list tagged by voice key so the caller
  // can split them onto separate instrument tracks.
  const out = { k: [], s: [], h: [] };
  bars.forEach((bar, b) => {
    for (let beat = 0; beat < bar.length; beat++) {
      const tok = bar[beat];
      if (tok === "." || tok === " ") continue;
      const v = voices[tok];
      if (!v) continue;
      const t = startBeat + b * beatsPerBar + beat;
      out[tok].push(ev(t, v.dur ?? 0.4, v.note ?? "C2", { vel: v.vel ?? 1, clock: v.clock }));
    }
  });
  return out;
}
