// The well: seven columns of fallen letters, eight rows high. Letters land on the
// stack, forged letters vanish and the stack above drops down, and a column that
// reaches the top ends the run.
import { WELL } from './config.js';
import { drawLetter } from './letters.js';

let nextTileId = 1;

/** A fresh, empty well. */
export function createWell() {
  const columns = [];
  for (let index = 0; index < WELL.columns; index += 1) columns.push([]);
  return { columns };
}

/** How many letters a column holds. */
export function columnHeight(well, column) {
  return well.columns[column].length;
}

/** The tallest column in the well. */
export function tallestColumn(well) {
  let tallest = 0;
  for (const column of well.columns) tallest = Math.max(tallest, column.length);
  return tallest;
}

/** True when some column has reached the top row. */
export function wellIsFull(well) {
  return tallestColumn(well) >= WELL.rows;
}

/** Every tile in the well, bottom to top, left to right. */
export function allTiles(well) {
  const tiles = [];
  for (let column = 0; column < WELL.columns; column += 1) {
    for (let row = 0; row < well.columns[column].length; row += 1) {
      tiles.push(well.columns[column][row]);
    }
  }
  return tiles;
}

/**
 * Drop one letter into the storm. It lands in the shortest column it can reach
 * (a weighted pick among the columns, favouring the low ones), so the rain spreads
 * instead of burying one column at once.
 */
export function dropLetter(well, random, goldenChance) {
  const heights = well.columns.map((column) => column.length);
  const lowest = Math.min(...heights);
  const candidates = [];
  for (let column = 0; column < WELL.columns; column += 1) {
    if (heights[column] >= WELL.rows) continue;
    // A column one higher than the lowest is half as likely again as the lowest.
    const weight = heights[column] === lowest ? 3 : heights[column] === lowest + 1 ? 2 : 1;
    candidates.push([column, weight]);
  }
  if (candidates.length === 0) return null;
  let total = 0;
  for (const [, weight] of candidates) total += weight;
  let roll = random() * total;
  let column = candidates[0][0];
  for (const [candidate, weight] of candidates) {
    roll -= weight;
    if (roll <= 0) {
      column = candidate;
      break;
    }
  }
  const letter = drawLetter(random, goldenChance);
  const tile = { id: nextTileId, face: letter.face, value: letter.value, golden: letter.golden, column, fresh: true };
  nextTileId += 1;
  well.columns[column].push(tile);
  return tile;
}

/** The tile in `column` at `row` (row 0 is the bottom), or undefined. */
export function tileAt(well, column, row) {
  return well.columns[column][row];
}

/**
 * Remove the given tiles from the well; the tiles above each one drop down to fill
 * the gap. Returns how many tiles were removed.
 */
export function removeTiles(well, tiles) {
  const ids = new Set(tiles.map((tile) => tile.id));
  let removed = 0;
  for (let column = 0; column < WELL.columns; column += 1) {
    const kept = [];
    for (const tile of well.columns[column]) {
      if (ids.has(tile.id)) removed += 1;
      else kept.push(tile);
    }
    well.columns[column] = kept;
  }
  return removed;
}

/**
 * Pick the tiles that spell `word` from the well, one tile per letter, preferring
 * golden tiles (they are worth double) and the topmost tile of each column. Returns
 * the tiles, or null when the well cannot spell the word.
 */
export function tilesForWord(well, word) {
  const used = new Set();
  const picked = [];
  for (const letter of word) {
    let best = null;
    for (const tile of allTiles(well)) {
      if (tile.face !== letter || used.has(tile.id)) continue;
      if (best === null || (tile.golden && !best.golden)) best = tile;
    }
    if (best === null) return null;
    used.add(best.id);
    picked.push(best);
  }
  return picked;
}
