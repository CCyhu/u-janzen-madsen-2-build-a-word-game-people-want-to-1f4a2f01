// The screenshot scenes behind ?shot=start|play|storm|end. Each one plays the real
// rules forward from a fresh storm for a fixed stretch of simulated time, steered
// by an autopilot that forges the longest word it can find, so every frame is what
// a short game really looks like — and the same seed always gives the same frame.
import { longestForgeableWord } from './dictionary.js';
import { addLetter, clearForge, tryForge } from './forge.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Simulated seconds between one autopilot forge and the next, per policy. */
const DEFAULT_BEAT = 0.5;
/** The fixed step the staged storm advances by. */
const STEP = 1 / 60;

/** Forge the longest word the well can spell, when the autopilot's rules allow it. */
function pilotForge(game, policy) {
  const letters = game.well.columns.flat().map((tile) => tile.face);
  const word = longestForgeableWord(letters, policy.maxLength ?? Infinity);
  if (word === null || word.length < policy.minLength) return;
  for (const face of word) {
    if (addLetter(game.forge, game.well, face) === null) {
      clearForge(game.forge);
      return;
    }
  }
  const attempt = tryForge(game.forge);
  if (attempt.ok) game.forgeWord();
  else clearForge(game.forge);
}

/**
 * Play the storm forward for `seconds` of simulated time, forging by the pilot's
 * policy on each beat. A beat only forges when the tallest column has reached
 * `policy.minHeight`, so a lazy pilot lets the pile grow.
 */
function simulate(game, seconds, policy) {
  const beat = policy.beat ?? DEFAULT_BEAT;
  let sinceBeat = 0;
  for (let t = 0; t < seconds; t += STEP) {
    game.step(STEP);
    sinceBeat += STEP;
    if (sinceBeat >= beat) {
      sinceBeat = 0;
      const tallest = Math.max(...game.well.columns.map((column) => column.length));
      if (tallest >= policy.minHeight) pilotForge(game, policy);
    }
    if (game.screen === SCREEN_OVER) break;
  }
}

/**
 * Leave a word half-built in the forge, so the shot shows a word being made:
 * the first three letters of a forgeable word of four or more (a real prefix a
 * player would be typing), or the first two letters when only a short word is left.
 */
function stageWordInForge(game) {
  const letters = game.well.columns.flat().map((tile) => tile.face);
  const word = longestForgeableWord(letters);
  if (word === null) return;
  const shown = word.length >= 4 ? word.slice(0, 3) : word.slice(0, 2);
  for (const face of shown) {
    if (addLetter(game.forge, game.well, face) === null) break;
  }
}

/**
 * Set `game` to the named scene (start, play, storm or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  game.reset();
  if (name === 'play') {
    // A steady pilot that forges short words and lets the pile breathe: the well
    // stays visibly full while the score and log show a game being played.
    simulate(game, 40, { beat: 1.6, minHeight: 3, minLength: 3, maxLength: 5 });
    stageWordInForge(game);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'storm') {
    // A lazy pilot that only forges short words, and only once the pile is tall:
    // the storm is winning, the level is up, the streak is alive.
    simulate(game, 55, { beat: 0.8, minHeight: 5, minLength: 3, maxLength: 4 });
    stageWordInForge(game);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // A real run first — words forged, points banked — then the pilot stops and
    // the rain fills the well, so the end screen shows a run that was played.
    simulate(game, 40, { beat: 0.6, minHeight: 3, minLength: 3 });
    simulate(game, 600, { beat: 0.6, minHeight: 99, minLength: 3 });
    return { screen: SCREEN_OVER };
  }
  simulate(game, 5, { minHeight: 99, minLength: 3 });
  return { screen: SCREEN_TITLE };
}
