// Deterministic mulberry32 PRNG so each burst seed renders reproducibly.

export interface Rng {
  next(): number
  pick(min: number, max: number): number
}

export function seeded(seed: number): Rng {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    pick: (min, max) => min + next() * (max - min),
  }
}
