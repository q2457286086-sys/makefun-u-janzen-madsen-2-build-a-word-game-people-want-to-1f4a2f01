// Word Alchemy: the game's rules and state, with no drawing and no browser
// in it. A round deals one source word; the player forges words from its
// letters before the clock runs out. Gold letters double a word's points;
// a word of 8 or more letters earns a bonus and extra time.
import {
  GOLD_COUNT,
  LONG_TIME_BONUS,
  MIN_WORD_LEN,
  ROUND_SECONDS,
} from './config.js';
import { SOURCE_WORDS, canForm, isWord, scoreWord } from './words.js';

export const EVENT_FORGED = 1;
export const EVENT_INVALID = 2;
export const EVENT_OVER = 4;
export const EVENT_LONG = 8;

/**
 * A letter tile of the source word: its letter, whether it is gold, and
 * whether the current guess is holding it.
 */
function dealTiles(random, source) {
  const letters = source.split('');
  const goldAt = new Set();
  while (goldAt.size < Math.min(GOLD_COUNT, letters.length)) {
    goldAt.add(random.int(letters.length));
  }
  return letters.map((ch, i) => ({ ch, gold: goldAt.has(i), held: false }));
}

export function createWorld(random) {
  const state = {
    source: '',
    tiles: [],
    goldLetters: new Set(),
    guess: [],
    forged: [],
    score: 0,
    timeLeft: ROUND_SECONDS,
    elapsed: 0,
    over: false,
    feedback: '',
    feedbackKind: '',
    wordsFound: 0,
    longestWord: '',
    bestWord: '',
    bestWordScore: 0,
  };

  function reset() {
    state.source = random.pick(SOURCE_WORDS);
    state.tiles = dealTiles(random, state.source);
    state.goldLetters = new Set(state.tiles.filter((t) => t.gold).map((t) => t.ch));
    state.guess = [];
    state.forged = [];
    state.score = 0;
    state.timeLeft = ROUND_SECONDS;
    state.elapsed = 0;
    state.over = false;
    state.feedback = 'Forge a word from these letters — type or tap the tiles.';
    state.feedbackKind = '';
    state.wordsFound = 0;
    state.longestWord = '';
    state.bestWord = '';
    state.bestWordScore = 0;
  }

  function guessWord() {
    return state.guess.map((i) => state.tiles[i].ch).join('');
  }

  /** Type one letter: hold the first free tile carrying it. */
  function typeLetter(ch) {
    if (state.over) return;
    const upper = ch.toUpperCase();
    for (let i = 0; i < state.tiles.length; i += 1) {
      if (!state.tiles[i].held && state.tiles[i].ch === upper) {
        state.tiles[i].held = true;
        state.guess.push(i);
        state.feedback = '';
        return;
      }
    }
  }

  /** Drop the last letter of the guess. */
  function backspace() {
    if (state.over) return;
    const i = state.guess.pop();
    if (i !== undefined) {
      state.tiles[i].held = false;
      state.feedback = '';
    }
  }

  /** Clear the whole guess. */
  function clearGuess() {
    if (state.over) return;
    for (const i of state.guess) state.tiles[i].held = false;
    state.guess = [];
    state.feedback = '';
  }

  /**
   * Submit the guess. Returns event flags. A forged word is scored, banked
   * and can never be forged twice; a bad guess is told why, plainly.
   */
  function submit() {
    if (state.over) return 0;
    const word = guessWord();
    const lower = word.toLowerCase();
    if (word.length < MIN_WORD_LEN) {
      state.feedback = `"${word || '…'}" is too short — words need at least ${MIN_WORD_LEN} letters.`;
      state.feedbackKind = 'bad';
      return EVENT_INVALID;
    }
    if (!isWord(lower)) {
      state.feedback = `"${word}" is not in the wordbook — try another word.`;
      state.feedbackKind = 'bad';
      return EVENT_INVALID;
    }
    if (state.forged.some((f) => f.word === lower)) {
      state.feedback = `"${word}" is already forged — find a new one.`;
      state.feedbackKind = 'bad';
      return EVENT_INVALID;
    }
    const scored = scoreWord(lower, state.goldLetters);
    state.forged.push({ word: lower, score: scored.total, gold: scored.gold, long: scored.long });
    state.score += scored.total;
    state.wordsFound += 1;
    if (lower.length > state.longestWord.length) state.longestWord = lower;
    if (scored.total > state.bestWordScore) {
      state.bestWord = lower;
      state.bestWordScore = scored.total;
    }
    clearGuess();
    let events = EVENT_FORGED;
    if (scored.long) {
      state.timeLeft = Math.min(ROUND_SECONDS, state.timeLeft + LONG_TIME_BONUS);
      state.feedback = `GRAND TRANSMUTATION! "${word}" is ${lower.length} letters: +${scored.total} points and +${LONG_TIME_BONUS}s.`;
      state.feedbackKind = 'good';
      events |= EVENT_LONG;
    } else if (scored.gold) {
      state.feedback = `"${word}" used a GOLD letter — doubled to +${scored.total}.`;
      state.feedbackKind = 'good';
    } else {
      state.feedback = `"${word}" forged: +${scored.total}.`;
      state.feedbackKind = 'good';
    }
    return events;
  }

  /** Tap a tile: hold it, or release it when it is the last one held. */
  function clickTile(i) {
    if (state.over) return;
    const tile = state.tiles[i];
    if (!tile) return;
    if (tile.held) {
      if (state.guess[state.guess.length - 1] === i) backspace();
      return;
    }
    tile.held = true;
    state.guess.push(i);
    state.feedback = '';
  }

  /** Advance the clock by dt seconds; the round ends at zero. */
  function step(dt) {
    if (state.over) return 0;
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      state.feedback = '';
      return EVENT_OVER;
    }
    return 0;
  }

  /** The letters still free to hold, as a string, for the status line. */
  function freeLetters() {
    return state.tiles.filter((t) => !t.held).map((t) => t.ch).join(' ');
  }

  reset();

  return {
    state,
    reset,
    guessWord,
    typeLetter,
    backspace,
    clearGuess,
    submit,
    clickTile,
    step,
    freeLetters,
    canForm,
  };
}
