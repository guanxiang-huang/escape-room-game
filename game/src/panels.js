// panels.js — the close-up views that open over the room: the safe's three
// dials, the door keypad, the drawer's note, the magnifying-glass views of the
// window stars and the calendar, and the tag tied to the winding gear. Each
// panel declares its buttons once (panelButtons) and both the drawing here and
// the input handling use that same list, so what you see is what you can click.

import { CIRCLED_DAY, GEAR_TAG_TEXT, NOTE_TEXT, PALETTE, STAR_CLUSTERS } from './config.js';
import { drawItemGlyph } from './inventory.js';
import { drawStar, roundRect } from './room.js';

export const PANEL_RECT = {
  dial:     { x: 318, y: 112, w: 644, h: 486 },
  keypad:   { x: 438, y: 100, w: 404, h: 508 },
  note:     { x: 392, y: 128, w: 496, h: 452 },
  window:   { x: 330, y: 108, w: 620, h: 492 },
  calendar: { x: 430, y: 104, w: 420, h: 500 },
  gear:     { x: 392, y: 128, w: 496, h: 452 },
};

const DIAL_CENTERS = [478, 640, 802].map((cx) => ({ cx, cy: 336, r: 66 }));
const KEY_ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['C', '0', '⌫']];

export function panelButtons(game) {
  if (!game.panel) return [];
  const p = PANEL_RECT[game.panel];
  const buttons = [{ id: 'close', rect: { x: p.x + p.w - 52, y: p.y + 14, w: 38, h: 38 }, label: '✕' }];
  if (game.panel === 'dial') {
    DIAL_CENTERS.forEach((d, i) => {
      buttons.push({ id: 'dial:' + i, rect: { x: d.cx - d.r, y: d.cy - d.r, w: d.r * 2, h: d.r * 2 } });
      buttons.push({ id: 'dialMinus:' + i, rect: { x: d.cx - 62, y: d.cy + d.r + 16, w: 52, h: 44 }, label: '−' });
      buttons.push({ id: 'dialPlus:' + i, rect: { x: d.cx + 10, y: d.cy + d.r + 16, w: 52, h: 44 }, label: '+' });
    });
    buttons.push({ id: 'openSafe', rect: { x: 640 - 110, y: p.y + p.h - 68, w: 220, h: 50 }, label: 'OPEN THE SAFE' });
  }
  if (game.panel === 'keypad') {
    KEY_ROWS.forEach((row, r) => {
      row.forEach((key, col) => {
        buttons.push({
          id: 'key:' + key,
          rect: { x: p.x + 62 + col * 100, y: p.y + 196 + r * 62, w: 84, h: 52 },
          label: key === '⌫' ? 'DEL' : key,
        });
      });
    });
    buttons.push({ id: 'key:ENTER', rect: { x: p.x + 62, y: p.y + 448, w: 284, h: 48 }, label: 'ENTER' });
  }
  if (game.panel === 'note' || game.panel === 'gear' || game.panel === 'window' || game.panel === 'calendar') {
    buttons.push({ id: 'close', rect: { x: 640 - 90, y: p.y + p.h - 64, w: 180, h: 46 }, label: 'Back to the room' });
  }
  return buttons;
}

function drawButton(ctx, game, button, opts = {}) {
  const r = button.rect;
  const hovered = game.hoverId === 'btn:' + button.id;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = opts.primary ? (hovered ? '#a87c2e' : '#8a6420') : hovered ? '#2e5a58' : '#1e4040';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 ${opts.fontSize || 20}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(button.label, r.x + r.w / 2, r.y + r.h / 2 + (opts.fontSize || 20) * 0.36);
}

function panelFrame(ctx, game, title, subtitle) {
  const p = PANEL_RECT[game.panel];
  ctx.fillStyle = 'rgba(5,18,19,0.62)';
  ctx.fillRect(0, 56, 1280, 624 - 56);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, p.x + 8, p.y + 10, p.w, p.h, 18); ctx.fill();
  const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  grad.addColorStop(0, '#1d4242');
  grad.addColorStop(1, '#122e2f');
  ctx.fillStyle = grad;
  roundRect(ctx, p.x, p.y, p.w, p.h, 18); ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  let titleSize = 27;
  ctx.font = `700 ${titleSize}px Georgia, serif`;
  while (ctx.measureText(title).width > p.w - 128 && titleSize > 17) {
    titleSize -= 1;
    ctx.font = `700 ${titleSize}px Georgia, serif`;
  }
  ctx.textAlign = 'center';
  ctx.fillText(title, p.x + p.w / 2, p.y + 46);
  if (subtitle) {
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = 'italic 16.5px Georgia, serif';
    ctx.fillText(subtitle, p.x + p.w / 2, p.y + 74);
  }
  const close = panelButtons(game).find((b) => b.id === 'close' && b.label === '✕');
  if (close) drawButton(ctx, game, close, { fontSize: 17 });
  return p;
}

function drawDialPanel(ctx, game, t) {
  const p = panelFrame(ctx, game, 'LOCK 2 · THE SAFE’S THREE DIALS',
    'the window counted for you — three families of stars, left to right');
  // The clue, drawn small above each dial: the star family that sets it.
  STAR_CLUSTERS.forEach((cluster, i) => {
    const cx = DIAL_CENTERS[i].cx;
    cluster.stars.forEach(([dx, dy]) => drawStar(ctx, cx + dx * 0.9, p.y + 118 + dy * 0.8, 6, '#fff6da'));
  });
  DIAL_CENTERS.forEach((d, i) => {
    const value = game.dials[i];
    const focused = game.dialFocus === i;
    ctx.beginPath(); ctx.arc(d.cx, d.cy, d.r + 8, 0, Math.PI * 2);
    ctx.fillStyle = '#0e2627'; ctx.fill();
    ctx.lineWidth = focused ? 4 : 2;
    ctx.strokeStyle = focused ? PALETTE.brassPale : PALETTE.brassDark;
    ctx.stroke();
    // Numbers around the rim; the chosen one rides to the top marker.
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center';
    for (let k = 0; k < 10; k++) {
      const a = ((k - value) / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = k === value ? PALETTE.brassPale : 'rgba(220,210,180,0.55)';
      ctx.fillText(String(k), d.cx + Math.cos(a) * (d.r - 14), d.cy + Math.sin(a) * (d.r - 14) + 6);
    }
    ctx.fillStyle = PALETTE.brassPale;
    ctx.beginPath();
    ctx.moveTo(d.cx - 9, d.cy - d.r - 16);
    ctx.lineTo(d.cx + 9, d.cy - d.r - 16);
    ctx.lineTo(d.cx, d.cy - d.r - 4);
    ctx.closePath(); ctx.fill();
    // Knurled hub with the current digit.
    ctx.beginPath(); ctx.arc(d.cx, d.cy, 34, 0, Math.PI * 2);
    const hub = ctx.createRadialGradient(d.cx - 10, d.cy - 12, 6, d.cx, d.cy, 36);
    hub.addColorStop(0, '#e8c47c');
    hub.addColorStop(1, '#8a6420');
    ctx.fillStyle = hub; ctx.fill();
    ctx.strokeStyle = '#5e4514'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#33240f';
    ctx.font = '700 40px Georgia, serif';
    ctx.fillText(String(value), d.cx, d.cy + 14);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '600 14px Georgia, serif';
    ctx.fillText(['FIRST', 'SECOND', 'THIRD'][i] + ' DIAL', d.cx, d.cy + d.r + 78);
  });
  const buttons = panelButtons(game);
  buttons.filter((b) => b.label === '−' || b.label === '+')
    .forEach((b) => drawButton(ctx, game, b, { fontSize: 24 }));
  const open = buttons.find((b) => b.id === 'openSafe');
  drawButton(ctx, game, open, { primary: true, fontSize: 19 });
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('click a dial or drag it · ← → choose · ↑ ↓ turn', p.x + p.w / 2, p.y + p.h - 78);
}

function drawKeypadPanel(ctx, game, t) {
  const p = panelFrame(ctx, game, 'LOCK 3 · DOOR KEYPAD',
    'the stopped hour, then the circled day');
  // Display with the digits typed so far.
  roundRect(ctx, p.x + 62, p.y + 96, 284, 62, 10);
  ctx.fillStyle = '#cfe8c9'; ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#1d3a24';
  ctx.font = '700 42px "Courier New", monospace';
  ctx.textAlign = 'center';
  const shown = game.keypadEntry.padEnd(4, '·').split('').join(' ');
  ctx.fillText(shown, p.x + p.w / 2, p.y + 141);
  // Clue reminder: clock face at seven, calendar's circled day.
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 15.5px Georgia, serif';
  ctx.fillText('clock stopped 7:00 · October 18 circled', p.x + p.w / 2, p.y + 188);
  const buttons = panelButtons(game);
  buttons.filter((b) => b.id.startsWith('key:') && b.label !== 'ENTER')
    .forEach((b) => drawButton(ctx, game, b, { fontSize: 23 }));
  const enter = buttons.find((b) => b.id === 'key:ENTER');
  drawButton(ctx, game, enter, { primary: true, fontSize: 20 });
}

function drawPaperPanel(ctx, game, title, lines, glyphId) {
  const p = panelFrame(ctx, game, title, null);
  ctx.fillStyle = '#f3e6c8';
  roundRect(ctx, p.x + 56, p.y + 76, p.w - 112, p.h - 168, 6); ctx.fill();
  ctx.strokeStyle = '#b39b63'; ctx.lineWidth = 2; ctx.stroke();
  if (glyphId) drawItemGlyph(ctx, glyphId, p.x + p.w / 2, p.y + 132, 1.5, '#8a6420');
  ctx.fillStyle = '#43331a';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.textAlign = 'center';
  lines.forEach((line, i) => {
    ctx.fillText(line, p.x + p.w / 2, p.y + (glyphId ? 196 : 150) + i * 34);
  });
  const back = panelButtons(game).find((b) => b.label === 'Back to the room');
  if (back) drawButton(ctx, game, back, { fontSize: 17 });
}

function drawWindowZoom(ctx, game, t) {
  const p = panelFrame(ctx, game, 'THROUGH THE MAGNIFYING GLASS',
    'three families of stars over the rooftops — count each family');
  // A round lens view of the sunset sky.
  const cx = 640, cy = p.y + 272, r = 168;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, PALETTE.sunsetTop);
  sky.addColorStop(0.55, PALETTE.sunsetMid);
  sky.addColorStop(1, PALETTE.sunsetLow);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const spots = [{ x: cx - 104, y: cy - 66 }, { x: cx, y: cy - 92 }, { x: cx + 104, y: cy - 60 }];
  STAR_CLUSTERS.forEach((cluster, i) => {
    cluster.stars.forEach(([dx, dy], j) => {
      const tw = 0.85 + Math.sin(t * 2.6 + j * 1.9 + i) * 0.2;
      drawStar(ctx, spots[i].x + dx * 1.7, spots[i].y + dy * 1.7, 11 * tw, '#fff6da');
    });
    ctx.strokeStyle = 'rgba(255,246,218,0.4)';
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(spots[i].x, spots[i].y + 30, 52, 62, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  });
  ctx.fillStyle = '#3a2c3f';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r); ctx.lineTo(cx - r, cy + 96);
  ctx.lineTo(cx - 70, cy + 66); ctx.lineTo(cx, cy + 104);
  ctx.lineTo(cx + 80, cy + 60); ctx.lineTo(cx + r, cy + 92);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + r * 0.72, cy + r * 0.72); ctx.lineTo(cx + r * 0.72 + 62, cy + r * 0.72 + 62); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('left family · middle family · right family', cx, p.y + p.h - 78);
  const back = panelButtons(game).find((b) => b.label === 'Back to the room');
  if (back) drawButton(ctx, game, back, { fontSize: 17 });
}

function drawCalendarZoom(ctx, game) {
  const p = panelFrame(ctx, game, 'THROUGH THE MAGNIFYING GLASS', 'someone circled a day, hard');
  const x = p.x + 70, y = p.y + 92, w = p.w - 140, h = 300;
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8e3b32';
  ctx.fillRect(x, y, w, 52);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OCTOBER', x + w / 2, y + 37);
  ctx.fillStyle = '#4a3418';
  ctx.font = '600 21px Georgia, serif';
  for (let d = 1; d <= 31; d++) {
    const col = (d - 1) % 7, row = Math.floor((d - 1) / 7);
    const dx = x + 28 + col * 38, dy = y + 92 + row * 42;
    ctx.fillText(String(d), dx, dy);
    if (d === CIRCLED_DAY) {
      ctx.strokeStyle = '#c23b2e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(dx, dy - 8, 19, 16, -0.15, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText('the 18th — circled in red ink', p.x + p.w / 2, p.y + p.h - 78);
  const back = panelButtons(game).find((b) => b.label === 'Back to the room');
  if (back) drawButton(ctx, game, back, { fontSize: 17 });
}

export function drawPanel(ctx, game, t) {
  if (!game.panel) return;
  if (game.panel === 'dial') drawDialPanel(ctx, game, t);
  else if (game.panel === 'keypad') drawKeypadPanel(ctx, game, t);
  else if (game.panel === 'note') drawPaperPanel(ctx, game, 'THE NOTE IN THE DRAWER', NOTE_TEXT, 'lens');
  else if (game.panel === 'gear') drawPaperPanel(ctx, game, 'THE GEAR’S BRASS TAG', GEAR_TAG_TEXT, 'gear');
  else if (game.panel === 'window') drawWindowZoom(ctx, game, t);
  else if (game.panel === 'calendar') drawCalendarZoom(ctx, game);
}
