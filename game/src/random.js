// A small seeded random number generator (mulberry32): the same seed gives the same
// storm, which is what makes the screenshot scenes repeatable.
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one entry of `bag` (an array of [value, weight] pairs) with the given random. */
export function weightedPick(random, bag) {
  let total = 0;
  for (const [, weight] of bag) total += weight;
  let roll = random() * total;
  for (const [value, weight] of bag) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return bag[bag.length - 1][0];
}
