// render.js — paints Letterfall's state into the page. Every piece of text
// a player reads (rules, feedback, score) is set here, from the state alone.
import { currentWord, longestWord, bestWord } from './state.js';
import { letterPoints } from './letters.js';

const $ = (id) => document.getElementById(id);

function tileClass(state, index) {
  const classes = ['tile'];
  if (index === state.goldenIndex) classes.push('golden');
  if (state.current.includes(index)) classes.push('picked');
  return classes.join(' ');
}

export function renderAll(state) {
  renderHud(state);
  renderRack(state);
  renderWord(state);
  renderFeedback(state);
  renderFound(state);
  renderScreens(state);
}

/** Cheap clock-only repaint, called 10 times a second while playing. */
export function renderClock(state) {
  const seconds = Math.ceil(state.timeLeftMs / 1000);
  $('timer-text').textContent = `0:${String(seconds).padStart(2, '0')}`;
  $('timer-fill').style.width = `${(state.timeLeftMs / 90000) * 100}%`;
  $('timer-fill').classList.toggle('low', seconds <= 15);
}

function renderHud(state) {
  $('score').textContent = String(state.score);
  $('combo').textContent = state.combo > 1 ? `COMBO ×${Math.min(state.combo, 3)}` : '';
  const seconds = Math.ceil(state.timeLeftMs / 1000);
  $('timer-text').textContent = `0:${String(seconds).padStart(2, '0')}`;
  $('timer-fill').style.width = `${(state.timeLeftMs / 90000) * 100}%`;
  $('timer-fill').classList.toggle('low', seconds <= 15);
  $('rack-count').textContent = `${state.rack.length} / 10 letters`;
}

function renderRack(state) {
  const rack = $('rack');
  rack.innerHTML = '';
  state.rack.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.className = tileClass(state, index);
    tile.type = 'button';
    tile.setAttribute('aria-label', `letter ${letter}${index === state.goldenIndex ? ', golden, double points' : ''}`);
    tile.innerHTML = `<span class="tile-letter">${letter}</span><span class="tile-points">${letterPoints(letter)}</span>${index === state.goldenIndex ? '<span class="tile-star">★</span>' : ''}`;
    tile.addEventListener('click', () => state.onTile && state.onTile(index));
    rack.appendChild(tile);
  });
}

function renderWord(state) {
  const word = currentWord(state);
  const box = $('word-box');
  box.textContent = word || '— pick letters —';
  box.classList.toggle('empty', word.length === 0);
  $('submit-btn').disabled = word.length < 3 || state.screen !== 'playing';
  $('clear-btn').disabled = word.length === 0 || state.screen !== 'playing';
}

function renderFeedback(state) {
  const banner = $('feedback');
  if (!state.feedback) {
    banner.textContent = 'Spell a word, then press ENTER.';
    banner.className = 'feedback idle';
    return;
  }
  banner.textContent = state.feedback.text;
  banner.className = `feedback ${state.feedback.kind}`;
}

function renderFound(state) {
  const list = $('found-list');
  list.innerHTML = '';
  if (state.wordsFound.length === 0) {
    const li = document.createElement('li');
    li.className = 'found-empty';
    li.textContent = 'No words yet — your words land here.';
    list.appendChild(li);
  } else {
    for (const entry of state.wordsFound.slice(0, 8)) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="found-word">${entry.word}</span><span class="found-points">+${entry.points}</span>`;
      list.appendChild(li);
    }
  }
  $('found-count').textContent = `${state.wordsFound.length} word${state.wordsFound.length === 1 ? '' : 's'} found`;
}

function renderScreens(state) {
  $('menu-screen').classList.toggle('hidden', state.screen !== 'menu');
  $('end-screen').classList.toggle('hidden', state.screen !== 'over');
  $('play-area').classList.toggle('dimmed', state.screen !== 'playing');
  if (state.screen === 'over') {
    $('final-score').textContent = String(state.score);
    $('final-count').textContent = String(state.wordsFound.length);
    const longest = longestWord(state);
    const best = bestWord(state);
    $('final-longest').textContent = longest ? `${longest.word} (${longest.word.length} letters)` : '—';
    $('final-best').textContent = best ? `${best.word} (+${best.points})` : '—';
    $('final-combo').textContent = state.bestCombo > 1 ? `×${Math.min(state.bestCombo, 3)}` : '×1';
    const verdict =
      state.score >= 300 ? 'Word wizard! The avalanche never stood a chance.' :
      state.score >= 150 ? 'Sharp spelling! One more round and you beat 300.' :
      state.score >= 60 ? 'Nice start — chain combos to climb faster!' :
      'Warm-up done. The letters are waiting for a rematch!';
    $('final-verdict').textContent = verdict;
  }
}
