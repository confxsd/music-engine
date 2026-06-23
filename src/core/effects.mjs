// Master-bus effects, applied to the stereo mix after all voices are summed.
// Everything operates in place on Float32 L/R buffers. A tiny Schroeder reverb
// (4 combs + 2 allpass per side, slightly detuned L/R for width) plus a
// ping-pong delay give the chip voices air to breathe; a tanh soft-clip and a
// normalize stage keep the master hot but clean.

const COMB_L = [1116, 1188, 1277, 1356];
const COMB_R = [1139, 1211, 1300, 1379];
const ALLPASS = [556, 441];

function combPass(buf, len, feedback, damp) {
  const line = new Float32Array(len);
  let i = 0;
  let store = 0;
  const out = new Float32Array(buf.length);
  for (let n = 0; n < buf.length; n++) {
    const y = line[i];
    out[n] = y;
    store = y * (1 - damp) + store * damp; // one-pole lowpass in the feedback
    line[i] = buf[n] + store * feedback;
    if (++i === len) i = 0;
  }
  return out;
}

function allpassPass(buf, len, feedback) {
  const line = new Float32Array(len);
  let i = 0;
  for (let n = 0; n < buf.length; n++) {
    const bufout = line[i];
    const y = -buf[n] + bufout;
    line[i] = buf[n] + bufout * feedback;
    buf[n] = y;
    if (++i === len) i = 0;
  }
  return buf;
}

function reverbSide(input, combLens, { roomSize, damp }) {
  const acc = new Float32Array(input.length);
  for (const len of combLens) {
    const c = combPass(input, len, roomSize, damp);
    for (let n = 0; n < acc.length; n++) acc[n] += c[n];
  }
  for (let n = 0; n < acc.length; n++) acc[n] *= 0.25;
  let side = acc;
  for (const len of ALLPASS) side = allpassPass(side, len, 0.5);
  return side;
}

export function applyReverb(L, R, { mix = 0.18, roomSize = 0.82, damp = 0.25 } = {}) {
  if (mix <= 0) return;
  const wetL = reverbSide(L, COMB_L, { roomSize, damp });
  const wetR = reverbSide(R, COMB_R, { roomSize, damp });
  for (let n = 0; n < L.length; n++) {
    L[n] = L[n] * (1 - mix) + wetL[n] * mix;
    R[n] = R[n] * (1 - mix) + wetR[n] * mix;
  }
}

export function applyPingPongDelay(L, R, sampleRate, { time = 0.27, feedback = 0.32, mix = 0.16 } = {}) {
  if (mix <= 0) return;
  const d = Math.max(1, Math.floor(time * sampleRate));
  const bufL = new Float32Array(L.length);
  const bufR = new Float32Array(R.length);
  for (let n = 0; n < L.length; n++) {
    // cross-feed: left echo feeds the right tap and vice versa (ping-pong)
    const inL = (n >= d ? bufR[n - d] : 0) * feedback + L[n];
    const inR = (n >= d ? bufL[n - d] : 0) * feedback + R[n];
    bufL[n] = inL;
    bufR[n] = inR;
    L[n] = L[n] * (1 - mix) + (n >= d ? bufR[n - d] : 0) * mix;
    R[n] = R[n] * (1 - mix) + (n >= d ? bufL[n - d] : 0) * mix;
  }
}

/**
 * Bitcrush + sample-rate reduction — the core of the "8-bit / Atari" grit.
 * `bits` quantizes amplitude (lower = crunchier); `downsample` holds each
 * sample for N output samples (lower sample rate = more aliased, more retro).
 */
export function bitcrush(L, R, { bits = 16, downsample = 1 } = {}) {
  if (bits >= 16 && downsample <= 1) return;
  const step = Math.pow(2, bits) / 2;
  const ds = Math.max(1, Math.floor(downsample));
  let holdL = 0;
  let holdR = 0;
  for (let n = 0; n < L.length; n++) {
    if (n % ds === 0) {
      holdL = Math.round(L[n] * step) / step;
      holdR = Math.round(R[n] * step) / step;
    }
    L[n] = holdL;
    R[n] = holdR;
  }
}

/**
 * Master tone shaping. A 12 dB/oct low-pass (two cascaded one-poles) rolls off
 * the fizz/aliasing that makes chip mixes sound "noisy"; a gentle high-pass
 * removes DC offset from narrow-duty pulses and subsonic rumble. This is what
 * takes the mix from "retro" to "produced".
 */
export function lowpass(L, R, sampleRate, cutoff, poles = 4) {
  if (!cutoff) return;
  const a = 1 - Math.exp(-2 * Math.PI * cutoff / sampleRate);
  const yL = new Float64Array(poles);
  const yR = new Float64Array(poles);
  for (let n = 0; n < L.length; n++) {
    let xl = L[n], xr = R[n];
    for (let k = 0; k < poles; k++) { yL[k] += a * (xl - yL[k]); xl = yL[k]; yR[k] += a * (xr - yR[k]); xr = yR[k]; }
    L[n] = xl; R[n] = xr;
  }
}

export function highpass(L, R, sampleRate, cutoff) {
  if (!cutoff) return;
  const dt = 1 / sampleRate;
  const RC = 1 / (2 * Math.PI * cutoff);
  const a = RC / (RC + dt);
  let ypL = 0, xpL = 0, ypR = 0, xpR = 0;
  for (let n = 0; n < L.length; n++) {
    const yl = a * (ypL + L[n] - xpL); xpL = L[n]; ypL = yl; L[n] = yl;
    const yr = a * (ypR + R[n] - xpR); xpR = R[n]; ypR = yr; R[n] = yr;
  }
}

/** tanh soft-clip — glues the mix and tames stray peaks musically. */
export function softClip(L, R, drive = 1.0) {
  if (drive <= 0) return;
  const k = 1 + drive;
  for (let n = 0; n < L.length; n++) {
    L[n] = Math.tanh(L[n] * k) / Math.tanh(k);
    R[n] = Math.tanh(R[n] * k) / Math.tanh(k);
  }
}

/** Peak-normalize to `target` (leaves headroom below 0 dBFS). */
export function normalize(L, R, target = 0.89) {
  let peak = 0;
  for (let n = 0; n < L.length; n++) {
    const a = Math.abs(L[n]);
    const b = Math.abs(R[n]);
    if (a > peak) peak = a;
    if (b > peak) peak = b;
  }
  if (peak < 1e-6) return;
  const g = target / peak;
  for (let n = 0; n < L.length; n++) {
    L[n] *= g;
    R[n] *= g;
  }
}
