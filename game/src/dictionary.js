// The wordbook: the list of words that count, and the one question the forge asks
// of it — is this a word? Words are kept in a Set for a fast answer, and the list
// itself stays in word-length order so the autopilot can hunt for a word to forge.
import { WORDS } from '../data/words.js';

const WORD_SET = new Set(WORDS.map((word) => word.toUpperCase()));

/** True when the word is in the wordbook. */
export function isWord(word) {
  return word.length > 0 && WORD_SET.has(word.toUpperCase());
}

/** How many words the wordbook holds. */
export function wordCount() {
  return WORDS.length;
}

/**
 * Find the longest word the given letters can spell (each letter used at most once),
 * no longer than `maxLength` when given, or null when none can be spelled. The
 * autopilot forges with this; a player hunts by eye, which is the fun of it.
 */
export function longestForgeableWord(letters, maxLength = Infinity) {
  const available = {};
  for (const letter of letters) available[letter] = (available[letter] ?? 0) + 1;
  let best = null;
  for (const word of WORDS) {
    if (word.length > maxLength) continue;
    if (best !== null && word.length <= best.length) continue;
    const needed = {};
    let ok = true;
    for (const letter of word.toUpperCase()) {
      needed[letter] = (needed[letter] ?? 0) + 1;
      if (needed[letter] > (available[letter] ?? 0)) {
        ok = false;
        break;
      }
    }
    if (ok) best = word.toUpperCase();
  }
  return best;
}
