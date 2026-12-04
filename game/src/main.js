// main.js — boots Letterfall: wires keyboard and mouse, runs the clock,
// and rebuilds a fresh game on Play Again. No network, no storage.
import { backspace, newGame, startGame, submitWord, tick, toggleTile } from './state.js';
import { renderAll, renderClock } from './render.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(location.search);
let state = shotState(params) ?? newGame((Math.random() * 1e9) | 0);
let lastTick = performance.now();

state.onTile = (index) => {
  toggleTile(state, index);
  renderAll(state);
};

function rebuild(seed) {
  state = newGame(seed);
  state.onTile = (index) => {
    toggleTile(state, index);
    renderAll(state);
  };
  lastTick = performance.now();
  renderAll(state);
}

document.getElementById('play-btn').addEventListener('click', () => {
  if (state.screen === 'menu') {
    startGame(state);
    lastTick = performance.now();
    renderAll(state);
  }
});
document.getElementById('again-btn').addEventListener('click', () => {
  rebuild((Math.random() * 1e9) | 0);
  startGame(state);
  renderAll(state);
});
document.getElementById('submit-btn').addEventListener('click', () => {
  submitWord(state);
  renderAll(state);
});
document.getElementById('clear-btn').addEventListener('click', () => {
  state.current = [];
  renderAll(state);
});
document.getElementById('howto-btn').addEventListener('click', () => {
  document.getElementById('menu-screen').classList.remove('hidden');
  document.getElementById('play-area').classList.add('dimmed');
});
document.getElementById('close-howto-btn').addEventListener('click', () => {
  if (state.screen === 'playing') {
    document.getElementById('menu-screen').classList.add('hidden');
    document.getElementById('play-area').classList.remove('dimmed');
  }
});

document.addEventListener('keydown', (event) => {
  if (state.screen !== 'playing') {
    if (event.key === 'Enter' && state.screen === 'menu') {
      startGame(state);
      lastTick = performance.now();
      renderAll(state);
    }
    return;
  }
  if (event.key === 'Enter') {
    submitWord(state);
  } else if (event.key === 'Backspace') {
    backspace(state);
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    const letter = event.key.toUpperCase();
    const index = state.rack.findIndex((tile, i) => tile === letter && !state.current.includes(i));
    if (index >= 0) toggleTile(state, index);
  } else {
    return;
  }
  event.preventDefault();
  renderAll(state);
});

// The clock: 10 ticks a second. Shot states freeze — screenshots must not
// catch the timer mid-change.
if (!params.get('shot')) {
  setInterval(() => {
    const now = performance.now();
    const dt = now - lastTick;
    lastTick = now;
    if (state.screen !== 'playing') return;
    const before = state.feedback && state.feedback.text;
    const ended = tick(state, dt);
    renderClock(state);
    // A full repaint only when the round ends or the avalanche changed
    // the feedback line — the rack must not rebuild under the player's
    // mouse ten times a second.
    if (ended || (state.feedback && state.feedback.text) !== before) renderAll(state);
  }, 100);
}

renderAll(state);
