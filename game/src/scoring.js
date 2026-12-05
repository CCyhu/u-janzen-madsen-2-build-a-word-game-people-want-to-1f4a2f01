// Scoring: what a forged word is worth. A word's points are its letters' values
// times its length, then the streak multiplier — each word forged in a row without
// a miss adds a quarter to the next word's worth.
import { DROP, MIN_WORD_LENGTH, STREAK_STEP, WORDS_PER_LEVEL } from './config.js';

/** A fresh scoreboard. */
export function createScore() {
  return { points: 0, words: 0, streak: 0, bestStreak: 0, level: 1, longestWord: '', bestWord: '', bestWordPoints: 0 };
}

/** The streak multiplier for the next forged word. */
export function streakMultiplier(score) {
  return 1 + STREAK_STEP * Math.max(0, score.streak);
}

/** Seconds between falling letters at this score's level. */
export function dropInterval(score) {
  return Math.max(DROP.minInterval, DROP.startInterval * Math.pow(DROP.intervalPerLevel, score.level - 1));
}

/** How many more words until the next level. */
export function wordsToNextLevel(score) {
  return WORDS_PER_LEVEL - (score.words % WORDS_PER_LEVEL);
}

/**
 * Bank a forged word: add its points (letter values times word length, times the
 * streak multiplier), grow the streak, and level up every few words. Returns the
 * points banked and whether the forge levelled up.
 */
export function bankWord(score, word, tiles) {
  const letterSum = tiles.reduce((sum, tile) => sum + tile.value, 0);
  const points = Math.round(letterSum * word.length * streakMultiplier(score));
  score.points += points;
  score.words += 1;
  score.streak += 1;
  score.bestStreak = Math.max(score.bestStreak, score.streak);
  if (word.length > score.longestWord.length) score.longestWord = word;
  if (points > score.bestWordPoints) {
    score.bestWordPoints = points;
    score.bestWord = word;
  }
  const levelledUp = score.words % WORDS_PER_LEVEL === 0;
  if (levelledUp) score.level += 1;
  return { points, levelledUp };
}

/** A missed forge breaks the streak. */
export function breakStreak(score) {
  score.streak = 0;
}
