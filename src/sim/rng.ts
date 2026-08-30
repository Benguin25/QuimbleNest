/**
 * Seeded randomness. The whole sim reads randomness only through these
 * helpers, which thread the mulberry32 state value explicitly.
 */

/** One mulberry32 draw. Returns [value in [0,1), next state]. */
export function nextRandom(rngState: number): [number, number] {
  let t = (rngState + 0x6d2b79f5) | 0;
  const newState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, newState];
}

/** Uniform integer in [0, n). Returns [value, next state]. */
export function nextInt(rngState: number, n: number): [number, number] {
  const [r, s] = nextRandom(rngState);
  return [Math.floor(r * n), s];
}

/** Hash an arbitrary string to a 32-bit seed (xmur3 finalizer). */
export function seedFromString(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}
