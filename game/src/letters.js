// letters.js — the letter bag, tile values and the seeded random numbers
// Letterfall draws from. A seeded draw keeps screenshots reproducible.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// Weighted bag: common letters appear more often, so the rack usually
// holds something spellable. Vowels are kept generous on purpose.
const BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawLetter(rand) {
  return BAG[Math.floor(rand() * BAG.length)];
}

export function drawRack(rand, count) {
  const rack = [];
  for (let i = 0; i < count; i++) rack.push(drawLetter(rand));
  return rack;
}

export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 1;
}

/** Score a word: letter points, +5 per letter past the third, combo multiplier. */
export function scoreWord(word, combo, goldenUsed) {
  let base = 0;
  for (const letter of word) base += letterPoints(letter);
  base += Math.max(0, word.length - 3) * 5;
  let total = base * Math.min(combo, 3);
  if (goldenUsed) total *= 2;
  return total;
}
