// Sound: tiny synthesized blips from the Web Audio oscillator, no audio files.
// Everything is guarded, so a browser with no audio (or a headless one taking a
// screenshot) plays the game in silence and never errors.
let context = null;

function audioContext() {
  if (context !== null) return context;
  try {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    return null;
  }
  return context;
}

/** Play one blip: a sine tone sliding from `fromHz` to `toHz` over `seconds`. */
function blip(fromHz, toHz, seconds, gainValue = 0.08) {
  const ctx = audioContext();
  if (ctx === null) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(fromHz, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), ctx.currentTime + seconds);
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

/** A letter lands in the well. */
export function soundDrop() {
  blip(520, 380, 0.06, 0.03);
}

/** A letter joins the forge. */
export function soundType() {
  blip(660, 660, 0.05, 0.05);
}

/** A word is forged: a little rising arpeggio. */
export function soundForge() {
  blip(523, 523, 0.07, 0.07);
  setTimeout(() => blip(659, 659, 0.07, 0.07), 60);
  setTimeout(() => blip(784, 784, 0.12, 0.07), 120);
}

/** A forge misses: a low buzz. */
export function soundMiss() {
  blip(180, 120, 0.18, 0.08);
}

/** A level is gained. */
export function soundLevel() {
  blip(440, 880, 0.25, 0.07);
}

/** The run ends. */
export function soundOver() {
  blip(392, 392, 0.15, 0.07);
  setTimeout(() => blip(311, 311, 0.15, 0.07), 140);
  setTimeout(() => blip(233, 180, 0.3, 0.07), 280);
}
