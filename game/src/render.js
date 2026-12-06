// Word Alchemy: everything the player sees, drawn on one canvas. The game
// is laid out over the logical field (config.FIELD) and scaled to the
// window, so a screenshot at 1280x800 shows it exactly as designed.
import { COLORS, FIELD, ROUND_SECONDS, layoutButtons, layoutTiles } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** The scale and offset mapping logical coordinates onto the canvas. */
export function screenTransform(canvas) {
  const s = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  const ox = (canvas.width - FIELD.width * s) / 2;
  const oy = (canvas.height - FIELD.height * s) / 2;
  return { s, ox, oy };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  fit();
  window.addEventListener('resize', fit);

  function background() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, COLORS.bg);
    g.addColorStop(1, COLORS.bgDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // A faint alchemy circle behind the play area: the game's one ornament.
    const t = screenTransform(canvas);
    ctx.save();
    ctx.translate(t.ox + FIELD.width * t.s / 2, t.oy + FIELD.height * t.s / 2);
    ctx.scale(t.s, t.s);
    ctx.strokeStyle = 'rgba(126, 224, 163, 0.10)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 40, 330, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 40, 300, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function text(str, x, y, size, color, align = 'center', weight = 'bold') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function sans(str, x, y, size, color, align = 'center', weight = 'bold') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px 'Trebuchet MS', Verdana, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function button(rect, label, fill, ink) {
    ctx.fillStyle = fill;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    sans(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 26, ink);
  }

  function drawTiles(state) {
    const layout = layoutTiles(state.tiles.length);
    // The guess row: the letters held so far, big, with an underline.
    const guess = state.guess.map((i) => state.tiles[i].ch).join('');
    sans(guess || '—', layout.guess.x + layout.guess.w / 2, layout.guess.y + layout.guess.h / 2, 44, guess ? COLORS.ink : COLORS.inkDim);
    ctx.strokeStyle = COLORS.panelLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(layout.guess.x, layout.guess.y + layout.guess.h - 6);
    ctx.lineTo(layout.guess.x + layout.guess.w, layout.guess.y + layout.guess.h - 6);
    ctx.stroke();
    button(layout.clear, 'CLEAR', COLORS.panel, COLORS.inkDim);
    button(layout.forge, 'FORGE ⏎', COLORS.button, COLORS.buttonInk);
    // The source tiles.
    sans('YOUR ELEMENTS — forge words from these letters', FIELD.width / 2, layout.tiles[0].y - 20, 20, COLORS.inkDim);
    for (let i = 0; i < state.tiles.length; i += 1) {
      const tile = state.tiles[i];
      const r = layout.tiles[i];
      ctx.fillStyle = tile.gold ? COLORS.tileGold : tile.held ? COLORS.tileUsed : COLORS.tile;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = tile.gold ? COLORS.gold : COLORS.panelLine;
      ctx.lineWidth = tile.gold ? 3 : 2;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
      sans(tile.ch, r.x + r.w / 2, r.y + r.h / 2 + 1, 34, tile.gold ? COLORS.gold : COLORS.ink);
      if (tile.gold) sans('★', r.x + r.w - 14, r.y + 14, 16, COLORS.gold);
      if (tile.held) {
        ctx.fillStyle = 'rgba(126, 224, 163, 0.25)';
        roundRect(ctx, r.x, r.y, r.w, r.h, 10);
        ctx.fill();
      }
    }
  }

  function drawForged(state) {
    sans('FORGED WORDS', 70, 620, 18, COLORS.inkDim, 'left');
    if (state.forged.length === 0) {
      sans('Nothing forged yet — your words will appear here.', 70, 652, 20, COLORS.inkDim, 'left', 'normal');
      return;
    }
    const shown = state.forged.slice(-14);
    let x = 70;
    let y = 652;
    for (const f of shown) {
      const label = `${f.word} +${f.score}`;
      ctx.font = `bold 20px 'Trebuchet MS', Verdana, sans-serif`;
      const w = ctx.measureText(label).width + 24;
      if (x + w > FIELD.width - 70) {
        x = 70;
        y += 40;
        if (y > 740) break;
      }
      ctx.fillStyle = f.gold ? COLORS.tileGold : COLORS.panel;
      roundRect(ctx, x, y - 16, w, 32, 16);
      ctx.fill();
      sans(label, x + w / 2, y + 1, 20, f.gold ? COLORS.gold : COLORS.ink);
      x += w + 10;
    }
    if (state.forged.length > shown.length) {
      sans(`+${state.forged.length - shown.length} more`, FIELD.width - 70, 652, 18, COLORS.inkDim, 'right', 'normal');
    }
  }

  function drawTopBar(state, best) {
    // Timer bar.
    const frac = state.timeLeft / ROUND_SECONDS;
    ctx.fillStyle = COLORS.panel;
    roundRect(ctx, 40, 26, FIELD.width - 80, 12, 6);
    ctx.fill();
    ctx.fillStyle = frac > 0.25 ? COLORS.accent : COLORS.bad;
    if (frac > 0) {
      roundRect(ctx, 40, 26, (FIELD.width - 80) * frac, 12, 6);
      ctx.fill();
    }
    sans(`⏱ ${fmtTime(state.timeLeft)}`, 70, 66, 30, frac > 0.25 ? COLORS.ink : COLORS.bad, 'left');
    text('WORD ALCHEMY', FIELD.width / 2, 66, 30, COLORS.ink);
    sans(`SCORE ${state.score}  ·  ${state.wordsFound} WORD${state.wordsFound === 1 ? '' : 'S'}  ·  BEST ${best}`, FIELD.width - 70, 66, 24, COLORS.inkDim, 'right');
  }

  function drawFeedback(state) {
    if (!state.feedback) return;
    const color = state.feedbackKind === 'bad' ? COLORS.bad : state.feedbackKind === 'good' ? COLORS.good : COLORS.inkDim;
    sans(state.feedback, FIELD.width / 2, 560, 22, color, 'center', state.feedbackKind ? 'bold' : 'normal');
  }

  function drawTitle(best) {
    text('WORD ALCHEMY', FIELD.width / 2, 130, 84, COLORS.gold);
    sans('Forge words from a single word — before the sand runs out.', FIELD.width / 2, 190, 26, COLORS.inkDim, 'center', 'normal');
    // How-to-play panel: the rules, the controls and the twist, on screen.
    const panel = { x: 240, y: 240, w: FIELD.width - 480, h: 320 };
    ctx.fillStyle = COLORS.panel;
    roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelLine;
    ctx.lineWidth = 2;
    roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
    ctx.stroke();
    sans('HOW TO PLAY', FIELD.width / 2, panel.y + 36, 24, COLORS.accent);
    const lines = [
      ['1', 'One source word is dealt — its letters are your elements.'],
      ['2', 'Type letters or tap tiles to build a word, then press ENTER to forge it.'],
      ['3', 'Every forged word scores its letters; rare letters pay more.'],
      ['★', 'GOLD letters double any word that uses them.'],
      ['✦', 'A word of 8+ letters is a GRAND TRANSMUTATION: +25 points and +10 seconds.'],
      ['⏱', '90 seconds on the clock. Forge as many words as you can. No repeats.'],
    ];
    lines.forEach(([mark, line], i) => {
      const y = panel.y + 82 + i * 40;
      sans(mark, panel.x + 44, y, 24, mark === '★' ? COLORS.gold : COLORS.accent);
      sans(line, panel.x + 74, y, 22, COLORS.ink, 'left', 'normal');
    });
    if (best > 0) sans(`Best score so far: ${best}`, FIELD.width / 2, 584, 22, COLORS.inkDim, 'center', 'normal');
    button(layoutButtons().start, 'START — ENTER', COLORS.button, COLORS.buttonInk);
    sans('Keyboard: type · Backspace undoes · Enter forges · Esc clears', FIELD.width / 2, 700, 20, COLORS.inkDim, 'center', 'normal');
  }

  function drawOver(state, best) {
    const isBest = state.score > 0 && state.score >= best;
    text("TIME'S UP!", FIELD.width / 2, 140, 72, COLORS.gold);
    sans('The crucible cools. Here is what you forged:', FIELD.width / 2, 195, 24, COLORS.inkDim, 'center', 'normal');
    text(String(state.score), FIELD.width / 2, 290, 110, COLORS.ink);
    sans('POINTS', FIELD.width / 2, 348, 22, COLORS.inkDim);
    if (isBest) sans('★ NEW BEST SCORE ★', FIELD.width / 2, 385, 26, COLORS.gold);
    const stats = [
      `Words forged: ${state.wordsFound}`,
      `Longest word: ${state.longestWord ? state.longestWord.toUpperCase() : '—'}`,
      `Best word: ${state.bestWord ? `${state.bestWord.toUpperCase()} (+${state.bestWordScore})` : '—'}`,
    ];
    stats.forEach((line, i) => sans(line, FIELD.width / 2, 430 + i * 34, 24, COLORS.ink, 'center', 'normal'));
    // The forged words, as chips, wrapped to fit the screen.
    if (state.forged.length > 0) {
      const chips = state.forged.slice(0, 12);
      const labels = chips.map((f) => `${f.word} +${f.score}`);
      const rows = [[]];
      let width = 0;
      for (const label of labels) {
        ctx.font = `bold 20px 'Trebuchet MS', Verdana, sans-serif`;
        const w = ctx.measureText(label).width + 24;
        if (width + w > FIELD.width - 160 && rows[rows.length - 1].length > 0) {
          rows.push([]);
          width = 0;
        }
        rows[rows.length - 1].push({ label, w });
        width += w + 10;
      }
      rows.slice(0, 2).forEach((row, ri) => {
        const total = row.reduce((s, c) => s + c.w + 10, -10);
        let x = (FIELD.width - total) / 2;
        const y = 552 + ri * 40;
        for (const c of row) {
          ctx.fillStyle = COLORS.panel;
          roundRect(ctx, x, y - 16, c.w, 32, 16);
          ctx.fill();
          sans(c.label, x + c.w / 2, y + 1, 20, COLORS.ink);
          x += c.w + 10;
        }
      });
      if (state.forged.length > chips.length) {
        sans(`and ${state.forged.length - chips.length} more`, FIELD.width / 2, 626, 18, COLORS.inkDim, 'center', 'normal');
      }
    }
    button(layoutButtons().again, 'PLAY AGAIN — ENTER', COLORS.button, COLORS.buttonInk);
  }

  function draw(state, screen, best) {
    const t = screenTransform(canvas);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    background();
    ctx.setTransform(t.s, 0, 0, t.s, t.ox, t.oy);
    if (screen === SCREEN_TITLE) {
      drawTitle(best);
    } else if (screen === SCREEN_OVER) {
      drawOver(state, best);
    } else {
      drawTopBar(state, best);
      drawTiles(state);
      drawFeedback(state);
      drawForged(state);
      sans('Type letters or tap tiles · ENTER forges · BACKSPACE undoes · ESC clears', FIELD.width / 2, 772, 18, COLORS.inkDim);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, screenTransform };
}
