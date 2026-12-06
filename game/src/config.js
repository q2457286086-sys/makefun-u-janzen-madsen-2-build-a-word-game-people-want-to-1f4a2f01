// Word Alchemy: the numbers and look of the game, in one place. Nothing here
// knows about the browser: layout is pure geometry over a fixed logical
// field, so the input and the renderer agree on where every tile sits.
export const FIELD = { width: 1280, height: 800 };

export const STEP = 1 / 60;
export const ROUND_SECONDS = 90;
export const GOLD_COUNT = 2;
export const LONG_WORD_MIN = 8;
export const LONG_BONUS = 25;
export const LONG_TIME_BONUS = 10;
export const MIN_WORD_LEN = 3;
export const BEST_KEY = 'word-alchemy-best';

export const COLORS = {
  bg: '#1a1426',
  bgDeep: '#120d1d',
  panel: '#241b38',
  panelLine: '#4a3a6b',
  ink: '#f4efe4',
  inkDim: '#b9aec9',
  gold: '#f5b942',
  goldDeep: '#a86f00',
  tile: '#332a4d',
  tileUsed: '#4a3a6b',
  tileGold: '#6b4d0f',
  accent: '#7ee0a3',
  accentDeep: '#2e7d54',
  bad: '#ff7a7a',
  good: '#7ee0a3',
  button: '#7ee0a3',
  buttonInk: '#122b1c',
};

/** Scrabble-like letter values: rare letters pay more. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

export function letterValue(ch) {
  return LETTER_VALUES[ch] ?? 1;
}

/** Length bonus on top of the letter values. */
export function lengthBonus(len) {
  if (len >= 7) return 8;
  if (len >= 5) return 3;
  return 0;
}

/**
 * Geometry of the play screen, over the logical field. The source tiles sit
 * in one centred row; the guess row sits above them; FORGE and CLEAR are
 * buttons at the right of the guess row. Every rect is {x, y, w, h}.
 */
export function layoutTiles(sourceLen) {
  const tile = 64;
  const gap = 10;
  const rowW = sourceLen * tile + (sourceLen - 1) * gap;
  const x0 = (FIELD.width - rowW) / 2;
  const y = 470;
  const tiles = [];
  for (let i = 0; i < sourceLen; i += 1) {
    tiles.push({ x: x0 + i * (tile + gap), y, w: tile, h: tile });
  }
  const guess = { x: 240, y: 360, w: FIELD.width - 480, h: 76 };
  const forge = { x: FIELD.width - 230, y: 360, w: 190, h: 76 };
  const clear = { x: 40, y: 360, w: 190, h: 76 };
  return { tile, tiles, guess, forge, clear };
}

/** Geometry of the title screen's START button and the end screen's AGAIN button. */
export function layoutButtons() {
  return {
    start: { x: FIELD.width / 2 - 160, y: 600, w: 320, h: 76 },
    again: { x: FIELD.width / 2 - 160, y: 660, w: 320, h: 76 },
  };
}
