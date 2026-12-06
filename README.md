[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/q2457286086-sys/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/q2457286086-sys/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Alchemy

A word game people want to play: one source word is dealt, and you forge
words from its letters before 90 seconds run out.

- **The twist is the alchemy.** Every letter is an element. Gold letters
  (marked ★) double any word that uses them. A word of 8 or more letters
  is a Grand Transmutation: +25 points and +10 seconds on the clock.
- **Clear rules, readable feedback.** The title screen shows the rules,
  the controls and the twist; every guess is answered plainly — forged
  with its points, or told why not (too short, not in the wordbook,
  already forged).
- **Short and complete.** One 90-second round, start to finish, with a
  title screen, live play and a results screen. No extra modes, no
  half-built features.

## How to play

Type letters (or tap tiles) to build a word from the source word's
letters, then press Enter to forge it. Backspace undoes a letter, Esc
clears the guess. Rare letters pay more; a word needs at least 3 letters;
no word can be forged twice.

## How it works

`game/` is plain static files (HTML + canvas + ES modules, no library, no
network). `main.ts` (Node 22) copies `game/` and `screenshots/` to
`$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with the vendored make.fun
library. Serve it locally with `node serve.ts`, then open
http://localhost:8080. Screenshots are real renders of the game at
`?shot=start|play|end&seed=1`.
