// Letters: what they are worth, and which ones the storm drops. Values follow the
// familiar word-game shape (common letters cheap, rare letters dear), and the drop bag
// is weighted by English frequency so the well usually holds something forgeable.
import { weightedPick } from './random.js';

/** Points a letter is worth when forged. */
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, T: 1, L: 1, S: 1, U: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

/** How often each letter falls, roughly its English frequency. */
const DROP_BAG = [
  ['E', 12], ['A', 9], ['I', 9], ['O', 8], ['N', 7], ['R', 6], ['T', 6],
  ['L', 4], ['S', 4], ['U', 4], ['D', 4], ['G', 3], ['B', 2], ['C', 2],
  ['M', 2], ['P', 2], ['F', 2], ['H', 2], ['V', 2], ['W', 2], ['Y', 2],
  ['K', 1], ['J', 1], ['X', 1], ['Q', 1], ['Z', 1],
];

/** One falling letter: its face, its value, and whether it is golden (double value). */
export function drawLetter(random, goldenChance) {
  const face = weightedPick(random, DROP_BAG);
  const golden = random() < goldenChance;
  return { face, value: LETTER_VALUES[face] * (golden ? 2 : 1), golden };
}
