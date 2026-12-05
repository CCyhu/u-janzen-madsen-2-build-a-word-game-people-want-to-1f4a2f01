// The forge: the word the player is building right now. Each letter typed or
// clicked must be a letter sitting in the well; Enter forges it, and the forge
// answers whether the word counts, is too short, or cannot be spelled.
import { MIN_WORD_LENGTH } from './config.js';
import { isWord } from './dictionary.js';
import { tilesForWord } from './well.js';

export const FORGE_TOO_SHORT = 'too-short';
export const FORGE_NOT_A_WORD = 'not-a-word';
export const FORGE_NO_LETTER = 'no-letter';

/** A fresh, empty forge. */
export function createForge() {
  return { letters: '', tiles: [] };
}

/** Clear the forge without forging. */
export function clearForge(forge) {
  forge.letters = '';
  forge.tiles = [];
}

/**
 * Add one letter to the forge, taking the matching tile from the well (the topmost
 * unused one, golden first). Returns the tile, or null when the well holds no free
 * tile with that face.
 */
export function addLetter(forge, well, face) {
  const word = forge.letters + face;
  const tiles = tilesForWord(well, word);
  if (tiles === null) return null;
  forge.letters = word;
  forge.tiles = tiles;
  return tiles[tiles.length - 1];
}

/** Take the last letter back off the forge. */
export function takeBackLetter(forge) {
  if (forge.letters.length === 0) return;
  forge.letters = forge.letters.slice(0, -1);
  forge.tiles = forge.tiles.slice(0, -1);
}

/**
 * Try to forge the word in progress. On success returns the forged word and its
 * tiles; on failure returns why it would not forge (too short, or not a word).
 */
export function tryForge(forge) {
  if (forge.letters.length < MIN_WORD_LENGTH) return { ok: false, reason: FORGE_TOO_SHORT };
  if (!isWord(forge.letters)) return { ok: false, reason: FORGE_NOT_A_WORD };
  return { ok: true, word: forge.letters, tiles: forge.tiles };
}
