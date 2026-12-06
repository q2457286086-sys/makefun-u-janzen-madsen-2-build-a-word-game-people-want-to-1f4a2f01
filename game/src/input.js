// Word Alchemy: keyboard and mouse. Type letters to hold tiles, Backspace to
// drop one, Enter to forge, Escape to clear. Click a tile to hold it (click
// the last held tile again to release it); click FORGE or CLEAR to act.
// Buttons are handed in by the caller, which knows the current screen.
import { layoutButtons, layoutTiles } from './config.js';
import { screenTransform } from './render.js';

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/**
 * Wire the canvas to a world. `hooks` carries what the caller owns:
 * onForge, onClear, onStart, onAgain and onPause. Returns a detach function.
 */
export function createInput(canvas, world, hooks) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const t = screenTransform(canvas);
    return {
      x: (event.clientX - rect.left - t.ox) / t.s,
      y: (event.clientY - rect.top - t.oy) / t.s,
    };
  }

  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter') {
      event.preventDefault();
      if (hooks.screen() === 'title') hooks.onStart();
      else if (hooks.screen() === 'over') hooks.onAgain();
      else hooks.onForge();
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      world.backspace();
      return;
    }
    if (key === 'Escape') {
      world.clearGuess();
      return;
    }
    if (/^[a-zA-Z]$/.test(key) && hooks.screen() === 'play') {
      world.typeLetter(key);
    }
  }

  function onClick(event) {
    const p = toLogical(event);
    const screen = hooks.screen();
    if (screen === 'title') {
      if (inside(layoutButtons().start, p.x, p.y)) hooks.onStart();
      return;
    }
    if (screen === 'over') {
      if (inside(layoutButtons().again, p.x, p.y)) hooks.onAgain();
      return;
    }
    if (screen !== 'play') return;
    const layout = layoutTiles(world.state.tiles.length);
    if (inside(layout.forge, p.x, p.y)) {
      hooks.onForge();
      return;
    }
    if (inside(layout.clear, p.x, p.y)) {
      hooks.onClear();
      return;
    }
    for (let i = 0; i < layout.tiles.length; i += 1) {
      if (inside(layout.tiles[i], p.x, p.y)) {
        world.clickTile(i);
        return;
      }
    }
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('click', onClick);
  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('click', onClick);
  };
}
