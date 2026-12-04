// state.js — Letterfall's rules, kept free of the DOM so the logic can be
// tested and replayed on its own. One game lasts 90 seconds.
import { drawLetter, drawRack, letterPoints, mulberry32, scoreWord } from './letters.js';
import { isWord } from './words.js';

export const GAME_SECONDS = 90;
export const RACK_START = 7;
export const RACK_MAX = 10;
export const AVALANCHE_EVERY_MS = 12000;
export const OVERFLOW_PENALTY_MS = 5000;

/** A fresh game. `seed` drives every random draw after it. */
export function newGame(seed) {
  const rand = mulberry32(seed);
  const state = {
    seed,
    rand,
    screen: 'menu', // menu | playing | over
    rack: drawRack(rand, RACK_START),
    goldenIndex: 0,
    current: [], // rack indexes picked, in order
    score: 0,
    combo: 0,
    bestCombo: 0,
    wordsFound: [], // { word, points } newest first
    feedback: null, // { kind: 'good' | 'bad' | 'info', text }
    timeLeftMs: GAME_SECONDS * 1000,
    avalancheInMs: AVALANCHE_EVERY_MS,
    dropped: 0,
    overflows: 0,
    startedAt: null,
    endedAt: null,
  };
  state.goldenIndex = pickGolden(state);
  return state;
}

function pickGolden(state) {
  return Math.floor(state.rand() * state.rack.length);
}

export function currentWord(state) {
  return state.current.map((i) => state.rack[i]).join('');
}

/** Pick a rack tile into the word, or unpick it if it is already in. */
export function toggleTile(state, index) {
  if (state.screen !== 'playing') return;
  const at = state.current.indexOf(index);
  if (at >= 0) state.current.splice(at, 1);
  else state.current.push(index);
}

/** Remove the last letter of the word being built. */
export function backspace(state) {
  if (state.screen !== 'playing') return;
  state.current.pop();
}

/** Submit the word being built. Returns the points scored, or 0. */
export function submitWord(state) {
  if (state.screen !== 'playing') return 0;
  const word = currentWord(state);
  if (word.length < 3) {
    state.feedback = { kind: 'bad', text: 'Too short — words need 3+ letters!' };
    return 0;
  }
  if (!isWord(word)) {
    state.feedback = { kind: 'bad', text: `"${word}" is not in the dictionary — combo lost!` };
    state.combo = 0;
    state.current = [];
    return 0;
  }
  const goldenUsed = state.current.includes(state.goldenIndex);
  const combo = state.combo + 1;
  const points = scoreWord(word, combo, goldenUsed);
  state.combo = combo;
  state.bestCombo = Math.max(state.bestCombo, combo);
  state.score += points;
  state.wordsFound.unshift({ word, points });
  const comboNote = combo > 1 ? ` Combo ×${Math.min(combo, 3)}!` : '';
  if (goldenUsed) {
    // GOLD RUSH: the golden tile doubles the whole word — say so, big.
    state.feedback = { kind: 'gold', text: `★ GOLD RUSH ×2! — ${word} +${points} points!${comboNote}` };
  } else {
    state.feedback = { kind: 'good', text: `${word} — +${points} points!${comboNote}` };
  }
  // Consume the used tiles, highest index first, then rain replacements in.
  const used = [...state.current].sort((a, b) => b - a);
  for (const i of used) state.rack.splice(i, 1);
  while (state.rack.length < RACK_START) state.rack.push(drawLetter(state.rand));
  state.goldenIndex = pickGolden(state);
  state.current = [];
  return points;
}

/**
 * Advance the clock by `dtMs`. Drops an avalanche letter every
 * AVALANCHE_EVERY_MS; a full rack overflows and costs 5 seconds.
 * Returns true when the game just ended.
 */
export function tick(state, dtMs) {
  if (state.screen !== 'playing') return false;
  state.timeLeftMs -= dtMs;
  state.avalancheInMs -= dtMs;
  if (state.avalancheInMs <= 0) {
    state.avalancheInMs += AVALANCHE_EVERY_MS;
    state.dropped++;
    if (state.rack.length >= RACK_MAX) {
      state.overflows++;
      state.timeLeftMs -= OVERFLOW_PENALTY_MS;
      state.feedback = { kind: 'bad', text: 'OVERFLOW! Rack was full — 5 seconds lost!' };
    } else {
      state.rack.push(drawLetter(state.rand));
      state.feedback = { kind: 'info', text: 'An extra letter drops in — use it or lose time!' };
    }
  }
  if (state.timeLeftMs <= 0) {
    state.timeLeftMs = 0;
    endGame(state);
    return true;
  }
  return false;
}

export function endGame(state) {
  state.screen = 'over';
  state.endedAt = Date.now();
  state.current = [];
}

export function startGame(state) {
  state.screen = 'playing';
  state.startedAt = Date.now();
  state.feedback = { kind: 'info', text: 'Spell a word from the rack, then press ENTER!' };
}

export function longestWord(state) {
  let best = null;
  for (const entry of state.wordsFound) {
    if (!best || entry.word.length > best.word.length) best = entry;
  }
  return best;
}

export function bestWord(state) {
  let best = null;
  for (const entry of state.wordsFound) {
    if (!best || entry.points > best.points) best = entry;
  }
  return best;
}

export { letterPoints };
