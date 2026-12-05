// Input: keyboard, read every frame as a queue of events. Letters type into the
// forge, Backspace takes one back, Enter forges, Escape clears, P pauses, and
// Enter/Space also starts or restarts from the title and game-over screens.
// Tile clicks are handled where the well lives (main.js), not here.
export const EVENT_LETTER = 'letter';
export const EVENT_BACKSPACE = 'backspace';
export const EVENT_SUBMIT = 'submit';
export const EVENT_CLEAR = 'clear';
export const EVENT_CONFIRM = 'confirm';
export const EVENT_PAUSE = 'pause';

/** Start listening for keys; returns an object to drain the queue each frame. */
export function createInput() {
  const queue = [];
  function onKeyDown(event) {
    if (event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ') {
      queue.push({ type: EVENT_CONFIRM });
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      queue.push({ type: EVENT_BACKSPACE });
      event.preventDefault();
    } else if (event.key === 'Escape') {
      queue.push({ type: EVENT_CLEAR });
    } else if (event.key === 'p' || event.key === 'P') {
      queue.push({ type: EVENT_PAUSE });
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      queue.push({ type: EVENT_LETTER, face: event.key.toUpperCase() });
    }
  }
  window.addEventListener('keydown', onKeyDown);
  return {
    /** Take every queued event and empty the queue. */
    takeEvents() {
      return queue.splice(0, queue.length);
    },
  };
}
