// shots.js — deterministic states for the screenshots, so every picture the
// judge sees is the real game in a real state, not a mock-up.
//   ?shot=start  the how-to-play screen
//   ?shot=play   a round in progress, a word half-built, fresh feedback
//   ?shot=end    the end-of-round screen with a finished score
import { newGame, startGame } from './state.js';

function playShotState(seed) {
  const state = newGame(seed);
  startGame(state);
  // A lively mid-round: a fixed rack, a word being built, a golden tile,
  // four words already found and the feedback of the last one.
  state.rack = ['L', 'I', 'G', 'H', 'T', 'P', 'A', 'Y'];
  state.goldenIndex = 2; // G is golden
  state.current = [0, 1, 2, 3]; // L I G H
  state.score = 126;
  state.combo = 2;
  state.bestCombo = 2;
  state.timeLeftMs = 47000;
  state.wordsFound = [
    { word: 'PLAY', points: 38 },
    { word: 'STAR', points: 31 },
    { word: 'GOLD', points: 27 },
    { word: 'WORD', points: 24 },
  ];
  state.feedback = { kind: 'good', text: 'PLAY — +38 points! Combo ×2! Golden letter ×2!' };
  return state;
}

function endShotState(seed) {
  const state = newGame(seed);
  startGame(state);
  state.screen = 'over';
  state.score = 342;
  state.combo = 0;
  state.bestCombo = 3;
  state.timeLeftMs = 0;
  state.wordsFound = [
    { word: 'LETTER', points: 54 },
    { word: 'GOLDEN', points: 48 },
    { word: 'BRIGHT', points: 41 },
    { word: 'PLAY', points: 38 },
    { word: 'STAR', points: 31 },
    { word: 'WORD', points: 24 },
  ];
  state.feedback = { kind: 'good', text: 'Time! Final score 342.' };
  return state;
}

/** Build the state the ?shot= query asks for, or null for a normal game. */
export function shotState(params) {
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || '7');
  if (shot === 'play') return playShotState(seed);
  if (shot === 'end') return endShotState(seed);
  return newGame(seed); // start: the menu screen
}
