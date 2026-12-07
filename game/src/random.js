// random.js — one tiny seeded generator, so a screenshot scene staged with a
// seed always paints the same rain, the same flicker, the same frame.

/** mulberry32: a small fast seeded PRNG with a full 32-bit period. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed rain pattern for the windows: 26 drops, same places every run. */
export function rainDrops(random) {
  const drops = [];
  for (let i = 0; i < 26; i += 1) {
    drops.push({ x: random(), y: random(), len: 8 + random() * 18, speed: 0.5 + random() });
  }
  return drops;
}
