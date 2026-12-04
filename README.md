[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=badge&utm_campaign=word-game)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Iyannn11/word-game/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=badge&utm_campaign=word-game)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Iyannn11/word-game/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=badge&utm_campaign=word-game)

# Letterfall — Anagram Avalanche

A word game for [make.fun's "Build a Word Game People Want to Play"](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=badge&utm_campaign=word-game) bounty.

Spell words from a rack of falling letters before the rack overflows. 90 seconds, combos up to ×3, a golden letter that doubles any word it is in, and a new letter dropping into the rack every 12 seconds.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome — no install, no network:

```sh
node serve.ts
# open http://localhost:8080
```

- **Click tiles or type letters** to build a word, then press **Enter** to submit.
- Words need **3+ letters** and must be real words. Longer and rarer letters score more.
- Chain words without a miss for a **combo** (up to ×3). The **★ gold letter** doubles the whole word.
- A new letter drops in every 12 seconds. A full rack (10 letters) **overflows** and costs 5 seconds.
- **Backspace** removes the last letter. **How to Play** reopens the rules any time.

## Layout

- `game/index.html` + `game/style.css` — the page and its look
- `game/src/main.js` — boot, keyboard/mouse, the clock
- `game/src/state.js` — the rules: scoring, combos, avalanche, overflow
- `game/src/render.js` — paints the state into the page
- `game/src/letters.js` — the letter bag, tile values, seeded draws
- `game/src/words.js` — the dictionary
- `game/src/shots.js` — deterministic screenshot states (`?shot=start|play|end`)
- `main.ts` — copies `game/` + `screenshots/` to the output directory and writes `dossier.json`
- `screenshots/` — 3 screenshots of the real game running in a browser
