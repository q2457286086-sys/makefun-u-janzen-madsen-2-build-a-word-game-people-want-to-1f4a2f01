// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world: the autopilot forges real words (the
// first formable ones in the wordbook, in file order, so the same seed
// always gives the same frame), so every frame is what a short game really
// looks like.
import { STEP } from './config.js';
import { WORDS, canForm } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 35;

/** The next word the autopilot can forge from the source letters: the
 * longest formable one, ties broken by wordbook order, so the scene shows
 * real play rather than only three-letter words. */
function nextWord(world, used) {
  const letters = world.state.tiles.map((t) => t.ch);
  let best = null;
  for (const word of WORDS) {
    if (word.length < 3 || used.has(word)) continue;
    if (canForm(word, letters) && (best === null || word.length > best.length)) best = word;
  }
  return best;
}

/** Forge one word through the real input path: type its letters, submit. */
function forgeWord(world, word) {
  for (const ch of word) world.typeLetter(ch);
  world.submit();
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  // The world is fresh from construction: the seed deals the source word,
  // so no reset here — the seed maps straight onto the scene.
  if (name !== 'play' && name !== 'end') {
    for (let t = 0; t < START_SECONDS; t += STEP) world.step(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const used = new Set();
  let nextAt = 4;
  if (name === 'end') {
    // Play until the clock runs out, forging a word every few seconds.
    let t = 0;
    while (!world.state.over) {
      world.step(STEP);
      t += STEP;
      if (t >= nextAt) {
        const word = nextWord(world, used);
        if (word) {
          used.add(word);
          forgeWord(world, word);
        }
        nextAt += 3;
      }
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  for (let t = 0; t < PLAY_SECONDS; t += STEP) {
    world.step(STEP);
    if (t >= nextAt) {
      const word = nextWord(world, used);
      if (word) {
        used.add(word);
        forgeWord(world, word);
      }
      nextAt += 4;
    }
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
