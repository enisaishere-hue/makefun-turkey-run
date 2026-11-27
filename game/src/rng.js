// A tiny seeded random source so screenshot scenes and level stretches
// can be replayed exactly from one number. Mulberry32: small, fast and
// good enough for scattering corn, fences and kitchen hazards.

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one entry from a list with the seeded source above.
export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

// A number in [low, high) from the seeded source.
export function rangeFrom(random, low, high) {
  return low + random() * (high - low);
}
