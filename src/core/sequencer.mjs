// The renderer: turns a Song (tracks of beat-timed events) into a stereo mix,
// then runs the master bus. Pure offline render — deterministic given the seed.

import { noteToFreq, chordFreqs, isRest } from "./notes.mjs";
import { renderVoice } from "./voice.mjs";
import { makeRandom, jitter } from "./random.mjs";
import { applyReverb, applyPingPongDelay, softClip, normalize, bitcrush, lowpass, highpass } from "./effects.mjs";

const DEFAULT_TAIL_SEC = 2.2; // room for release + reverb/delay decay

export function renderSong(song) {
  const sampleRate = song.sampleRate ?? 44100;
  const bpm = song.bpm ?? 120;
  const beatsPerBar = song.beatsPerBar ?? 4;
  const secPerBeat = 60 / bpm;
  const master = song.master ?? {};
  const hz = master.humanize ?? null; // { time(sec), vel(fraction) }
  const rng = makeRandom(song.seed ?? 1);

  // ---- total length ----
  let maxEndBeat = 0;
  for (const tr of song.tracks) {
    for (const e of tr.events) {
      if (isRest(e.note)) continue;
      const end = e.time + e.dur;
      if (end > maxEndBeat) maxEndBeat = end;
    }
  }
  const totalSec = maxEndBeat * secPerBeat + DEFAULT_TAIL_SEC;
  const totalSamples = Math.ceil(totalSec * sampleRate);
  const L = new Float32Array(totalSamples);
  const R = new Float32Array(totalSamples);

  // ---- render every voice ----
  for (const tr of song.tracks) {
    const inst = tr.instrument;
    const isNoise = inst.type === "noise";
    let prevFreq = null;
    const events = [...tr.events].sort((a, b) => a.time - b.time);

    for (const e of events) {
      if (isRest(e.note)) continue;

      let timeBeat = e.time;
      let vel = e.vel ?? 1;
      if (hz) {
        if (hz.time) timeBeat += jitter(rng, hz.time) / secPerBeat;
        if (hz.vel) vel *= 1 + jitter(rng, hz.vel);
      }
      vel = Math.max(0, vel);

      const startSample = Math.round(timeBeat * secPerBeat * sampleRate);
      const gateSec = e.dur * secPerBeat * (e.gate ?? 1);

      if (isNoise) {
        // pitch field is the LFSR clock rate (Hz)
        const clock = e.clock ?? inst.noiseClock ?? 9000;
        renderVoice(L, R, sampleRate, { instrument: inst, startSample, gateSec, vel, freq: clock, pan: e.pan });
        continue;
      }

      const isChord = Array.isArray(e.note);
      const arp = e.arp ?? inst.arp;
      if (isChord && arp) {
        const arpFreqs = chordFreqs(e.note);
        const subdiv = arp === true ? 4 : arp;
        const arpRate = subdiv * (bpm / 60); // notes per second
        renderVoice(L, R, sampleRate, {
          instrument: inst,
          startSample,
          gateSec,
          vel,
          freq: arpFreqs[0] ?? 0,
          arpFreqs,
          arpRate,
          pan: e.pan,
        });
      } else if (isChord) {
        // real polyphony: one voice per chord tone
        for (const n of e.note) {
          renderVoice(L, R, sampleRate, {
            instrument: inst,
            startSample,
            gateSec,
            vel,
            freq: noteToFreq(n),
            pan: e.pan,
          });
        }
      } else {
        const freq = noteToFreq(e.note);
        renderVoice(L, R, sampleRate, {
          instrument: inst,
          startSample,
          gateSec,
          vel,
          freq,
          prevFreq,
          pan: e.pan,
        });
        prevFreq = freq;
      }
    }
  }

  // ---- master bus ----
  const g = master.gain ?? 1;
  if (g !== 1) for (let n = 0; n < L.length; n++) { L[n] *= g; R[n] *= g; }
  if (master.reverb !== null) applyReverb(L, R, master.reverb ?? {});
  if (master.delay) applyPingPongDelay(L, R, sampleRate, master.delay);
  if (master.highpass) highpass(L, R, sampleRate, master.highpass);
  softClip(L, R, master.softClip ?? 0.6);
  if (master.bitcrush) bitcrush(L, R, master.bitcrush);
  // low-pass LAST so it cleans up the harmonics that soft-clip/crush add back
  if (master.lowpass) lowpass(L, R, sampleRate, master.lowpass);

  // ---- seamless loop ----
  // Render past the loop point (release + reverb tail still ringing), then fold
  // that overhang back onto the start. The end now flows into the beginning, so
  // the file loops with no click and no swallowed reverb.
  let outL = L;
  let outR = R;
  if (song.loopBeats) {
    const loopSamples = Math.round(song.loopBeats * secPerBeat * sampleRate);
    if (loopSamples > 0 && loopSamples < L.length) {
      for (let i = loopSamples; i < L.length; i++) {
        L[i - loopSamples] += L[i];
        R[i - loopSamples] += R[i];
      }
      outL = L.subarray(0, loopSamples);
      outR = R.subarray(0, loopSamples);
    }
  }

  normalize(outL, outR, master.normalize ?? 0.89);

  return { L: outL, R: outR, sampleRate, channels: [outL, outR], durationSec: outL.length / sampleRate };
}
