// Deterministic PRNG utilities for Ember Archive (Mulberry32 + FNV-1a seed hash).
// Ensures identical seeds produce identical maps, draws, and enemy rolls.

export function hashSeed(input) {
  const str = String(input ?? '2026');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1337;
}

export function createRng(seed) {
  let state = typeof seed === 'number' ? (seed >>> 0) || 1 : hashSeed(seed);

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min, max) {
    return min + Math.floor(next() * (max - min + 1));
  }

  function pick(list) {
    if (!list.length) return undefined;
    return list[Math.floor(next() * list.length)];
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function fork(salt) {
    return createRng((state ^ hashSeed(salt)) >>> 0);
  }

  function getState() {
    return state;
  }

  return { next, int, pick, shuffle, fork, getState };
}
