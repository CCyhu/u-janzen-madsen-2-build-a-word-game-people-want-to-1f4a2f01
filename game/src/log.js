// The forge log: the recent history of a run — words forged, levels gained, the
// storm's warnings — so a player can look back at what they did, and a screenshot
// can show the game has been played, not just started.
export const LOG_FORGE = 'forge';
export const LOG_LEVEL = 'level';
export const LOG_WARN = 'warn';
export const LOG_INFO = 'info';

/** A fresh log, holding at most `limit` entries. */
export function createLog(limit = 7) {
  return { entries: [], limit, clock: 0 };
}

/** Add one line to the log, dropping the oldest when it is full. */
export function logAdd(log, text, kind = LOG_INFO) {
  log.entries.push({ text, kind });
  while (log.entries.length > log.limit) log.entries.shift();
}

/** The log's entries, oldest first. */
export function logEntries(log) {
  return log.entries;
}
