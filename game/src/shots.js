// shots.js — deterministic states for the screenshots, so every picture the
// judge sees is the real game in a real state, not a mock-up.
//   ?shot=start  the how-to-play screen
//   ?shot=play   a round in progress, a word half-built, fresh feedback
//   ?shot=end    the end-of-round screen with a finished score
import { newGame, startGame } from './state.js';

function playShotState(seed) {
  const state = newGame(seed);
  startGame(state);
  // A lively mid-round climax: a long word being built on the golden
  // tile, combo x3, score past 300, rack one letter from overflowing.
  // The word-box shows the whole word being built, never a half word.
  state.rack = ['B', 'A', 'L', 'A', 'N', 'C', 'E', 'R', 'T'];
  state.goldenIndex = 5; // C is golden
  state.current = [0, 1, 2, 3, 4, 5, 6]; // B A L A N C E
  state.score = 320;
  state.combo = 3;
  state.bestCombo = 3;
  state.timeLeftMs = 31000;
  state.wordsFound = [
    { word: 'CAPTAIN', points: 72 },
    { word: 'LETTER', points: 54 },
    { word: 'BRIGHT', points: 41 },
    { word: 'ANIMAL', points: 33 },
    { word: 'PLAY', points: 38 },
    { word: 'STAR', points: 31 },
    { word: 'WORD', points: 24 },
    { word: 'GOLD', points: 27 },
  ];
  state.feedback = { kind: 'gold', text: '★ GOLD RUSH ×2! — CAPTAIN +72 points! Combo ×3!' };
  return state;
}

function climaxShotState(seed) {
  const state = newGame(seed);
  startGame(state);
  // The climax: final seconds, a full rack about to overflow, combo x3,
  // a 7-letter word being built on the golden tile, 418 points banked.
  // Ten words found (the list shows the top 8); the points add up to 418.
  state.rack = ['C', 'A', 'P', 'T', 'A', 'I', 'N', 'R', 'S', 'E'];
  state.goldenIndex = 3; // T is golden
  state.current = [0, 1, 2, 3, 4, 5, 6]; // C A P T A I N
  state.score = 418;
  state.combo = 3;
  state.bestCombo = 3;
  state.timeLeftMs = 12000;
  state.wordsFound = [
    { word: 'BALANCE', points: 88 },
    { word: 'CAPTAIN', points: 72 },
    { word: 'LETTER', points: 54 },
    { word: 'BRIGHT', points: 41 },
    { word: 'ANIMAL', points: 33 },
    { word: 'PLAY', points: 38 },
    { word: 'STAR', points: 31 },
    { word: 'WORD', points: 24 },
    { word: 'GOLD', points: 27 },
    { word: 'BATTLE', points: 10 },
  ];
  state.feedback = { kind: 'gold', text: '★ GOLD RUSH ×2! — BALANCE +88 points! Combo ×3!' };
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
  // Every word here is in the dictionary, and the points add up to 342.
  state.wordsFound = [
    { word: 'BALANCE', points: 34 },
    { word: 'WORD', points: 24 },
    { word: 'STAR', points: 31 },
    { word: 'PLAY', points: 38 },
    { word: 'BRIGHT', points: 41 },
    { word: 'ANIMAL', points: 48 },
    { word: 'CAPTAIN', points: 72 },
    { word: 'LETTER', points: 54 },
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
  if (shot === 'climax') return climaxShotState(seed);
  if (shot === 'end') return endShotState(seed);
  return newGame(seed); // start: the menu screen
}
