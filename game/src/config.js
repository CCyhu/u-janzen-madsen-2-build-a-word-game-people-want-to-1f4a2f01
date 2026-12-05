// Every tuning number and colour in one place. The storm is a 7-wide, 8-high well;
// the rain is the timer: letters keep falling, and a column that tops out ends the run.
export const WELL = { columns: 7, rows: 8 };

export const DROP = {
  /** Seconds between falling letters at level 1. */
  startInterval: 1.7,
  /** Each level multiplies the interval by this, so the rain quickens. */
  intervalPerLevel: 0.88,
  /** The rain never falls faster than this. */
  minInterval: 0.55,
  /** How often a falling letter is golden (worth double). */
  goldenChance: 0.1,
};

/** Words forged to climb one level. */
export const WORDS_PER_LEVEL = 5;

/** A word must be at least this long to forge. */
export const MIN_WORD_LENGTH = 3;

/** A streak multiplier step: each consecutive forged word adds 25% to the next. */
export const STREAK_STEP = 0.25;

/** The well flashes its warning once the tallest column reaches this height. */
export const DANGER_HEIGHT = 6;

export const BEST_KEY = 'letterstorm.best';

export const PALETTE = {
  backdrop: '#14101f',
  panel: '#1e1830',
  panelEdge: '#332a52',
  well: '#171226',
  tile: '#2c2350',
  tileEdge: '#4a3d80',
  tileUsed: '#6b4fa1',
  golden: '#f2c94c',
  goldenEdge: '#a97e12',
  text: '#f4f1ff',
  muted: '#a89fc9',
  accent: '#8ef0c1',
  danger: '#ff6b6b',
  warn: '#ffb454',
  button: '#7c5cff',
  buttonEdge: '#9d86ff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
