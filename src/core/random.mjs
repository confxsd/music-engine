// Deterministic PRNG so every render of the same score is bit-for-bit identical
// (humanization, noise seeds). mulberry32 — small, fast, good enough for audio.

export function makeRandom(seed = 0x9e3779b9) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Symmetric jitter in [-amount, amount]. */
export function jitter(rng, amount) {
  return (rng() * 2 - 1) * amount;
}
