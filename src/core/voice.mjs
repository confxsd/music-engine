// Renders a single note (one voice) and sums it into the stereo master buffers.
// A voice is an oscillator + ADSR + per-sample modulation: vibrato, portamento
// glide, a pitch envelope (drum "thump"/zaps), tremolo, equal-power panning,
// an optional one-pole lowpass (to mellow a timbre into a flute/horn), and
// optional unison — several detuned, stereo-spread copies that turn a thin pulse
// into a lush string/pad. Chords are handled by the sequencer as either stacked
// voices or one voice fed `arpFreqs` for fast chip arpeggio.

import { pulseWave, sawWave, triWave, sineWave, NoiseLFSR } from "./oscillators.mjs";

const TWO_PI = Math.PI * 2;
const centsToRatio = (c) => Math.pow(2, c / 1200);

export function renderVoice(L, R, sampleRate, p) {
  const inst = p.instrument;
  const env = inst.env;
  const gateSec = p.gateSec;
  const totalSamples = Math.ceil(env.length(gateSec) * sampleRate);
  const start = p.startSample;
  const vel = p.vel ?? 1;
  const gain = inst.gain ?? 0.25;
  const basePan = p.pan ?? inst.pan ?? 0;

  const vib = inst.vibrato;
  const trem = inst.tremolo;
  const pitchEnv = inst.pitchEnv;
  const glideSec = inst.glide ?? 0;
  const arpFreqs = p.arpFreqs;
  const arpRate = p.arpRate ?? 0;
  const isNoise = inst.type === "noise";

  // Voice stack = octave/interval copies (`stack`, semitone offsets) × unison
  // (N detuned copies spread across the stereo field). Together they turn one
  // thin oscillator into a full, octave-doubled string/brass section. Each copy
  // gets its own phase, frequency ratio, pan, and lowpass state.
  const uni = !isNoise && inst.unison ? inst.unison : null;
  const stack = !isNoise && inst.stack && inst.stack.length ? inst.stack : [0];
  const uniN = uni ? Math.max(1, uni.voices) : 1;
  const nV = stack.length * uniN;
  const ratio = new Float64Array(nV);
  const gL = new Float64Array(nV);
  const gR = new Float64Array(nV);
  const phase = new Float64Array(nV);
  const lpY = new Float64Array(nV);
  let vi = 0;
  for (let si = 0; si < stack.length; si++) {
    const so = Math.pow(2, stack[si] / 12);
    for (let u = 0; u < uniN; u++) {
      const d = uniN > 1 ? (u / (uniN - 1)) * 2 - 1 : 0; // -1..1
      ratio[vi] = so * (uni ? centsToRatio(d * (uni.detune || 0)) : 1);
      let pv = basePan + (uni ? d * (uni.spread || 0) : 0);
      pv = pv < -1 ? -1 : pv > 1 ? 1 : pv;
      const th = ((pv + 1) / 2) * (Math.PI / 2);
      gL[vi] = Math.cos(th);
      gR[vi] = Math.sin(th);
      vi++;
    }
  }
  const uniComp = 1 / Math.sqrt(nV);

  const cutoff = inst.cutoff || 0;
  const lpA = cutoff > 0 ? 1 - Math.exp(-TWO_PI * cutoff / sampleRate) : 1;

  const lfsr = isNoise ? new NoiseLFSR(inst.noiseMode ?? 0, inst.noiseSeed ?? 1) : null;
  let noiseAcc = 0;
  let noiseVal = lfsr ? lfsr.next() : 0;

  const dtBase = 1 / sampleRate;
  for (let i = 0; i < totalSamples; i++) {
    const t = i * dtBase;
    const amp = env.at(t, gateSec);
    if (amp <= 0 && t > gateSec) break;

    // ---- pitch (shared across unison copies) ----
    let freq = p.freq;
    if (arpFreqs && arpFreqs.length) freq = arpFreqs[Math.floor(t * arpRate) % arpFreqs.length];
    else if (glideSec > 0 && p.prevFreq) {
      const g = Math.min(1, t / glideSec);
      freq = p.prevFreq * Math.pow(freq / p.prevFreq, g);
    }
    if (pitchEnv && pitchEnv.amount) {
      const k = Math.max(0, 1 - t / pitchEnv.time);
      freq *= centsToRatio(pitchEnv.amount * 100 * k);
    }
    if (vib && vib.cents) {
      const ramp = vib.delay ? Math.min(1, t / vib.delay) : 1;
      freq *= centsToRatio(vib.cents * ramp * Math.sin(TWO_PI * vib.rate * t));
    }

    let a = amp * vel * gain;
    if (trem && trem.depth) a *= 1 - trem.depth * (0.5 + 0.5 * Math.sin(TWO_PI * trem.rate * t));

    let outL = 0;
    let outR = 0;
    if (isNoise) {
      noiseAcc += freq; // freq is the LFSR clock rate
      while (noiseAcc >= sampleRate) {
        noiseVal = lfsr.next();
        noiseAcc -= sampleRate;
      }
      let s = noiseVal;
      if (cutoff > 0) { lpY[0] += lpA * (s - lpY[0]); s = lpY[0]; }
      outL = s * a * gL[0];
      outR = s * a * gR[0];
    } else {
      a *= uniComp;
      for (let v = 0; v < nV; v++) {
        const fv = freq * ratio[v];
        const dt = fv / sampleRate;
        let ph = phase[v] + dt;
        if (ph >= 1) ph -= Math.floor(ph);
        phase[v] = ph;
        let s;
        switch (inst.type) {
          case "pulse": s = pulseWave(ph, dt, inst.duty ?? 0.5); break;
          case "saw": s = sawWave(ph, dt); break;
          case "sine": s = sineWave(ph); break;
          default: s = triWave(ph, dt, inst.steps ?? 0);
        }
        if (cutoff > 0) { lpY[v] += lpA * (s - lpY[v]); s = lpY[v]; }
        outL += s * a * gL[v];
        outR += s * a * gR[v];
      }
    }

    const idx = start + i;
    if (idx >= 0 && idx < L.length) {
      L[idx] += outL;
      R[idx] += outR;
    }
  }
}
