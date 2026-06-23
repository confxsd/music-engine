// Waveform generators. The pulse/saw oscillators use PolyBLEP band-limiting so
// the classic chip tone stays crisp without the harsh aliasing of naive ramps —
// that's the difference between "retro" and "cheap". Triangle is left naive
// (its harmonics roll off steeply, so aliasing is inaudible) with an optional
// step-quantize to mimic the NES triangle's 16-level staircase. Noise is a real
// 15-bit LFSR, the same shift-register the NES used, so drums sound authentic.

// PolyBLEP residual: corrects the discontinuity at a waveform edge. `t` is the
// phase distance to the edge (0..1), `dt` is phase increment per sample.
function polyBlep(t, dt) {
  if (t < dt) {
    t /= dt;
    return t + t - t * t - 1;
  }
  if (t > 1 - dt) {
    t = (t - 1) / dt;
    return t * t + t + t + 1;
  }
  return 0;
}

const wrap1 = (x) => x - Math.floor(x);

/** Band-limited pulse. duty in (0,1): 0.5 = square, 0.25 / 0.125 = thinner. */
export function pulseWave(phase, dt, duty = 0.5) {
  let v = phase < duty ? 1 : -1;
  v += polyBlep(phase, dt); // rising edge at phase 0
  v -= polyBlep(wrap1(phase - duty), dt); // falling edge at phase = duty
  return v;
}

/** Band-limited sawtooth, range [-1, 1]. */
export function sawWave(phase, dt) {
  return 2 * phase - 1 - polyBlep(phase, dt);
}

/** Triangle. `steps` > 0 quantizes to that many levels (NES-ish). */
export function triWave(phase, _dt, steps = 0) {
  let v = 2 * Math.abs(2 * (phase - Math.floor(phase + 0.5))) - 1;
  if (steps > 0) v = Math.round(v * steps) / steps;
  return v;
}

export function sineWave(phase) {
  return Math.sin(phase * Math.PI * 2);
}

// 15-bit Fibonacci LFSR — the NES noise channel. `mode` 1 taps bit 6 for the
// short, metallic "tonal" noise; mode 0 taps bit 1 for full hiss. Call next()
// at the desired clock rate to control timbre.
export class NoiseLFSR {
  constructor(mode = 0, seed = 1) {
    this.reg = seed & 0x7fff || 1;
    this.tap = mode ? 6 : 1;
  }
  next() {
    const fb = (this.reg ^ (this.reg >> this.tap)) & 1;
    this.reg = (this.reg >> 1) | (fb << 14);
    return this.reg & 1 ? 1 : -1;
  }
}
