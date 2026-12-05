// Boot and the one loop: the storm rains on a fixed clock, input is read every
// frame, and the renderer paints what is there. The game moves between four
// screens: title, play, paused and game over.
//
// ?seed=N fixes the storm. ?shot=start|play|storm|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, DROP } from './config.js';
import { createRandom } from './random.js';
import { drawLetter } from './letters.js';
import { createWell, dropLetter, removeTiles, tallestColumn, wellIsFull } from './well.js';
import { addLetter, clearForge, createForge, FORGE_NO_LETTER, takeBackLetter, tryForge } from './forge.js';
import { bankWord, breakStreak, createScore, dropInterval } from './scoring.js';
import { createLog, LOG_FORGE, LOG_INFO, LOG_LEVEL, LOG_WARN, logAdd } from './log.js';
import { createInput, EVENT_BACKSPACE, EVENT_CLEAR, EVENT_CONFIRM, EVENT_LETTER, EVENT_PAUSE, EVENT_SUBMIT } from './input.js';
import { createRenderer, missMessage, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { soundDrop, soundForge, soundLevel, soundMiss, soundOver, soundType } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** The whole game in one object, so a staged shot can drive it like the loop does. */
function createGame(seedValue) {
  const random = createRandom(seedValue);
  const game = {
    random,
    well: createWell(),
    forge: createForge(),
    score: createScore(),
    log: createLog(),
    screen: SCREEN_TITLE,
    best: readBest(),
    dropTimer: DROP.startInterval,
    dropInterval: DROP.startInterval,
    nextLetter: null,
    message: null,
  };

  game.reset = function reset() {
    game.well = createWell();
    game.forge = createForge();
    game.score = createScore();
    game.log = createLog();
    game.screen = SCREEN_TITLE;
    game.dropTimer = DROP.startInterval;
    game.dropInterval = DROP.startInterval;
    game.nextLetter = drawLetter(game.random, DROP.goldenChance);
    game.message = null;
  };

  /** One step of the storm: the rain falls, and a full well ends the run. */
  game.step = function step(dt) {
    game.dropTimer -= dt;
    while (game.dropTimer <= 0) {
      game.dropTimer += game.dropInterval;
      const tile = dropLetter(game.well, game.random, DROP.goldenChance);
      if (tile !== null) {
        game.nextLetter = drawLetter(game.random, DROP.goldenChance);
        if (game.screen === SCREEN_PLAY) soundDrop();
      }
      if (wellIsFull(game.well)) {
        game.endRun();
        return;
      }
    }
  };

  /** Forge the word in progress, if it counts. */
  game.forgeWord = function forgeWord() {
    const attempt = tryForge(game.forge);
    if (!attempt.ok) {
      breakStreak(game.score);
      game.message = missMessage(attempt.reason);
      clearForge(game.forge);
      soundMiss();
      return false;
    }
    const { points, levelledUp } = bankWord(game.score, attempt.word, attempt.tiles);
    removeTiles(game.well, attempt.tiles);
    game.dropInterval = dropInterval(game.score);
    game.message = { text: `Forged “${attempt.word}” — +${points} points!`, kind: 'good' };
    logAdd(game.log, `Forged ${attempt.word} · +${points}`, LOG_FORGE);
    if (levelledUp) {
      logAdd(game.log, `Level ${game.score.level} — the rain falls faster!`, LOG_LEVEL);
      soundLevel();
    } else {
      soundForge();
    }
    clearForge(game.forge);
    return true;
  };

  /** The storm wins: the run is over, the best score is kept. */
  game.endRun = function endRun() {
    game.screen = SCREEN_OVER;
    if (game.score.points > game.best) {
      game.best = game.score.points;
      saveBest(game.best);
    }
    logAdd(game.log, `The storm won — ${game.score.points} points.`, LOG_WARN);
    soundOver();
  };

  game.reset();
  return game;
}

const game = createGame(seed);

function runShot(name) {
  const scene = stageShot(name, game);
  game.screen = scene.screen;
  if (game.screen === SCREEN_OVER && game.score.points > game.best) {
    game.best = game.score.points;
  }
  let painted = 0;
  function paint() {
    renderer.draw(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput();
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.reset();
    game.screen = SCREEN_PLAY;
    logAdd(game.log, 'The storm begins — forge words from the falling letters.', LOG_INFO);
    announce('Playing. Letters are falling — type a word to forge it.');
  }

  function handleEvents() {
    for (const event of input.takeEvents()) {
      if (event.type === EVENT_CONFIRM) {
        if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) startGame();
        else if (game.screen === SCREEN_PLAY) game.forgeWord();
        else if (game.screen === SCREEN_PAUSED) game.screen = SCREEN_PLAY;
        continue;
      }
      if (event.type === EVENT_PAUSE) {
        if (game.screen === SCREEN_PLAY) {
          game.screen = SCREEN_PAUSED;
          announce('Paused.');
        } else if (game.screen === SCREEN_PAUSED) {
          game.screen = SCREEN_PLAY;
          announce('Playing.');
        }
        continue;
      }
      if (game.screen !== SCREEN_PLAY) continue;
      if (event.type === EVENT_LETTER) {
        const tile = addLetter(game.forge, game.well, event.face);
        if (tile === null) {
          game.message = missMessage(FORGE_NO_LETTER);
        } else {
          game.message = null;
          soundType();
        }
      } else if (event.type === EVENT_BACKSPACE) {
        takeBackLetter(game.forge);
      } else if (event.type === EVENT_CLEAR) {
        clearForge(game.forge);
        game.message = null;
      } else if (event.type === EVENT_SUBMIT) {
        game.forgeWord();
      }
    }
  }

  // Clicking a tile adds its letter to the forge, like typing it.
  document.getElementById('well').addEventListener('click', (event) => {
    if (game.screen !== SCREEN_PLAY) return;
    const tileEl = event.target.closest('.tile');
    if (tileEl === null) return;
    const face = tileEl.dataset.face;
    if (!face) return;
    const tile = addLetter(game.forge, game.well, face);
    if (tile === null) game.message = missMessage(FORGE_NO_LETTER);
    else {
      game.message = null;
      soundType();
    }
  });

  document.getElementById('start-button').addEventListener('click', () => {
    if (game.screen === SCREEN_TITLE) startGame();
  });
  document.getElementById('again-button').addEventListener('click', () => {
    if (game.screen === SCREEN_OVER) startGame();
  });
  document.getElementById('forge-button').addEventListener('click', () => {
    if (game.screen === SCREEN_PLAY) game.forgeWord();
  });
  document.getElementById('clear-button').addEventListener('click', () => {
    if (game.screen === SCREEN_PLAY) {
      clearForge(game.forge);
      game.message = null;
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleEvents();
    if (game.screen === SCREEN_PLAY) {
      game.step(dt);
      const tallest = tallestColumn(game.well);
      if (tallest >= 6 && game.screen === SCREEN_PLAY && !game.warned) {
        game.warned = true;
        logAdd(game.log, 'The storm is rising — a column is nearly full!', LOG_WARN);
      } else if (tallest < 6) {
        game.warned = false;
      }
    }
    renderer.draw(game);
  }

  // Leaving the tab pauses a running game rather than letting letters fall unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.screen === SCREEN_PLAY) {
      game.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Letterstorm. Press Enter or click Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
