// Rendering: the whole game is DOM, so every letter, score and message is crisp
// text a screenshot can read. Tiles are keyed by id and synced from the well each
// draw; the HUD, forge bar, log and overlays are plain text updates.
import { DANGER_HEIGHT, MIN_WORD_LENGTH, WELL } from './config.js';
import { allTiles, tallestColumn } from './well.js';
import { streakMultiplier, wordsToNextLevel } from './scoring.js';
import { FORGE_NOT_A_WORD, FORGE_TOO_SHORT } from './forge.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TILE = 64;
const GAP = 6;

/** Where a tile sits in the well: column `column`, row `row` (row 0 is the bottom). */
function tilePosition(column, row) {
  return { x: column * (TILE + GAP), y: (WELL.rows - 1 - row) * (TILE + GAP) };
}

export function createRenderer() {
  const wellEl = document.getElementById('well');
  const hud = {
    score: document.getElementById('hud-score'),
    best: document.getElementById('hud-best'),
    level: document.getElementById('hud-level'),
    streak: document.getElementById('hud-streak'),
    words: document.getElementById('hud-words'),
    levelFill: document.getElementById('level-fill'),
    levelNote: document.getElementById('level-note'),
  };
  const forgeWordEl = document.getElementById('forge-word');
  const forgeWorthEl = document.getElementById('forge-worth');
  const forgeMessageEl = document.getElementById('forge-message');
  const dropFillEl = document.getElementById('drop-fill');
  const nextLetterEl = document.getElementById('next-letter');
  const wellWrapEl = document.getElementById('well-wrap');
  const dangerEl = document.getElementById('danger-note');
  const logListEl = document.getElementById('log-list');
  const overlays = {
    title: document.getElementById('overlay-title'),
    over: document.getElementById('overlay-over'),
    paused: document.getElementById('overlay-paused'),
  };
  const finalScoreEl = document.getElementById('final-score');
  const finalStatsEl = document.getElementById('final-stats');
  const finalBestEl = document.getElementById('final-best');

  /** Tile elements by tile id, kept across draws so moves animate. */
  const tileElements = new Map();

  function drawWell(game) {
    const usedIds = new Set(game.forge.tiles.map((tile) => tile.id));
    const seen = new Set();
    for (const tile of allTiles(game.well)) {
      seen.add(tile.id);
      let el = tileElements.get(tile.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'tile';
        el.dataset.id = String(tile.id);
        el.dataset.face = tile.face;
        wellEl.appendChild(el);
        tileElements.set(tile.id, el);
      }
      const row = game.well.columns[tile.column].indexOf(tile);
      const pos = tilePosition(tile.column, row);
      const transform = `translate(${pos.x}px, ${pos.y}px)`;
      if (el.style.transform !== transform) el.style.transform = transform;
      const text = tile.face;
      if (el.textContent !== text) el.textContent = text;
      const golden = tile.golden ? ' golden' : '';
      const used = usedIds.has(tile.id) ? ' used' : '';
      const fresh = tile.fresh ? ' fresh' : '';
      const wanted = `tile${golden}${used}${fresh}`;
      if (el.className !== wanted) el.className = wanted;
      tile.fresh = false;
    }
    for (const [id, el] of tileElements) {
      if (!seen.has(id)) {
        el.remove();
        tileElements.delete(id);
      }
    }
    const tallest = tallestColumn(game.well);
    wellWrapEl.classList.toggle('danger', tallest >= DANGER_HEIGHT && game.screen === SCREEN_PLAY);
    dangerEl.textContent = tallest >= DANGER_HEIGHT && game.screen === SCREEN_PLAY
      ? 'THE STORM IS RISING — forge a word before a column tops out!'
      : '';
  }

  function drawHud(game) {
    hud.score.textContent = String(game.score.points);
    hud.best.textContent = String(Math.max(game.best, game.score.points));
    hud.level.textContent = String(game.score.level);
    hud.streak.textContent = game.score.streak > 1
      ? `${game.score.streak} in a row · ×${streakMultiplier(game.score).toFixed(2).replace(/0$/, '')}`
      : '—';
    hud.words.textContent = String(game.score.words);
    const toNext = wordsToNextLevel(game.score);
    hud.levelFill.style.width = `${((5 - toNext) / 5) * 100}%`;
    hud.levelNote.textContent = `${toNext} word${toNext === 1 ? '' : 's'} to level ${game.score.level + 1}`;
  }

  function drawForge(game) {
    forgeWordEl.innerHTML = '';
    if (game.forge.letters.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'forge-hint';
      hint.textContent = 'Type letters — or click tiles — to build a word…';
      forgeWordEl.appendChild(hint);
    } else {
      for (let index = 0; index < game.forge.letters.length; index += 1) {
        const letter = document.createElement('span');
        letter.className = 'forge-letter';
        letter.textContent = game.forge.letters[index];
        const value = document.createElement('sup');
        value.textContent = String(game.forge.tiles[index]?.value ?? 1);
        letter.appendChild(value);
        forgeWordEl.appendChild(letter);
      }
    }
    const letterSum = game.forge.tiles.reduce((sum, tile) => sum + tile.value, 0);
    const estimate = game.forge.letters.length >= MIN_WORD_LENGTH
      ? Math.round(letterSum * game.forge.letters.length * streakMultiplier(game.score))
      : 0;
    forgeWorthEl.textContent = game.forge.letters.length === 0
      ? `Forge a word of ${MIN_WORD_LENGTH}+ letters from the storm`
      : estimate > 0
        ? `Worth ${estimate} points if it is a word`
        : `Too short — ${MIN_WORD_LENGTH} letters minimum`;
    forgeMessageEl.textContent = game.message?.text ?? '';
    forgeMessageEl.className = `forge-message${game.message ? ` ${game.message.kind}` : ''}`;
  }

  function drawStorm(game) {
    const interval = game.dropInterval;
    const progress = interval > 0 ? Math.min(1, Math.max(0, 1 - game.dropTimer / interval)) : 0;
    dropFillEl.style.width = `${progress * 100}%`;
    nextLetterEl.textContent = game.nextLetter ? game.nextLetter.face : '·';
    nextLetterEl.classList.toggle('golden', game.nextLetter?.golden ?? false);
  }

  function drawLog(game) {
    const wanted = game.log.entries.map((entry) => `${entry.kind}:${entry.text}`).join('\n');
    if (logListEl.dataset.rendered === wanted) return;
    logListEl.dataset.rendered = wanted;
    logListEl.innerHTML = '';
    for (const entry of game.log.entries) {
      const item = document.createElement('li');
      item.className = `log-${entry.kind}`;
      item.textContent = entry.text;
      logListEl.appendChild(item);
    }
  }

  function drawOverlays(game) {
    overlays.title.classList.toggle('hidden', game.screen !== SCREEN_TITLE);
    overlays.paused.classList.toggle('hidden', game.screen !== SCREEN_PAUSED);
    overlays.over.classList.toggle('hidden', game.screen !== SCREEN_OVER);
    if (game.screen === SCREEN_OVER) {
      finalScoreEl.textContent = String(game.score.points);
      finalBestEl.textContent = `Best: ${Math.max(game.best, game.score.points)}`;
      finalStatsEl.innerHTML = '';
      const stats = [
        ['Words forged', String(game.score.words)],
        ['Longest word', game.score.longestWord || '—'],
        ['Best word', game.score.bestWord ? `${game.score.bestWord} (+${game.score.bestWordPoints})` : '—'],
        ['Best streak', String(game.score.bestStreak)],
        ['Level reached', String(game.score.level)],
      ];
      for (const [label, value] of stats) {
        const row = document.createElement('div');
        row.className = 'final-stat';
        const labelEl = document.createElement('span');
        labelEl.textContent = label;
        const valueEl = document.createElement('strong');
        valueEl.textContent = value;
        row.appendChild(labelEl);
        row.appendChild(valueEl);
        finalStatsEl.appendChild(row);
      }
    }
  }

  /** Paint the whole game from its state, whatever the screen. */
  function draw(game) {
    drawWell(game);
    drawHud(game);
    drawForge(game);
    drawStorm(game);
    drawLog(game);
    drawOverlays(game);
  }

  return { draw };
}

/** The message to show when a forge misses, by its reason. */
export function missMessage(reason) {
  if (reason === FORGE_TOO_SHORT) return { text: `Too short — a word needs ${MIN_WORD_LENGTH} letters.`, kind: 'bad' };
  if (reason === FORGE_NOT_A_WORD) return { text: 'Not in the wordbook — try another word.', kind: 'bad' };
  return { text: 'That letter is not in the storm.', kind: 'bad' };
}
