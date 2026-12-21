// room.js — paints the whole workshop in one frame: perspective walls and
// floorboards, the four clue paintings, the bookshelf with its coloured books
// and secret compartment, the stopped grandfather clock, the sunset window with
// its three star clusters, the circled calendar, the desk drawer (lock 1), the
// workbench safe with three dials (lock 2), and the door with its keypad
// (lock 3). Everything a screenshot must show is drawn here, labelled, at once.

import {
  BOOKS, BOOK_ROW, CIRCLED_DAY, FLOOR_Y, PALETTE, ROOM, STAR_CLUSTERS, STOPPED_HOUR, VIEW,
} from './config.js';
import { drawItemGlyph } from './inventory.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStar(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 1.6;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The four painting motifs, shared by the wall frames and the book spines.
export function drawMotif(ctx, id, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (id === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
      ctx.stroke();
    }
  } else if (id === 'sea') {
    for (const dy of [-8, 1, 10]) {
      ctx.beginPath();
      for (let x = -16; x <= 16; x += 2) {
        const y = dy + Math.sin((x / 16) * Math.PI * 2) * 3.4;
        if (x === -16) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (id === 'star') {
    drawStar(ctx, 0, 0, 16, color);
  } else if (id === 'moon') {
    ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(7, 0, 11, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
    drawStar(ctx, 10, -10, 5, color);
  }
  ctx.restore();
}

// A small brass name-plate, e.g. "LOCK 1 · KEY", so each lock reads at a glance.
export function drawLockPlate(ctx, cx, cy, text, state) {
  ctx.font = '700 15px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  roundRect(ctx, cx - w / 2, cy - 14, w, 28, 14);
  ctx.fillStyle = state === 'open' ? '#2c5a34' : state === 'live' ? '#7a5518' : '#223c3c';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = state === 'open' ? PALETTE.good : PALETTE.brass;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 5);
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 56, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, VIEW.width, FLOOR_Y - 56);
  // Side walls in perspective, darker toward the viewer.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(120, 56); ctx.lineTo(60, FLOOR_Y); ctx.lineTo(0, 624); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VIEW.width, 56); ctx.lineTo(1160, 56); ctx.lineTo(1220, FLOOR_Y); ctx.lineTo(VIEW.width, 624); ctx.closePath(); ctx.fill();
  // Wainscot rail and panels.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 486, VIEW.width, FLOOR_Y - 486);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 482, VIEW.width, 5);
  ctx.strokeStyle = 'rgba(217,168,78,0.16)';
  ctx.lineWidth = 2;
  for (let x = 30; x < VIEW.width; x += 128) ctx.strokeRect(x, 498, 104, 48);
  // Floorboards converging, then a worn rug in the middle of the room.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, 624);
  floor.addColorStop(0, PALETTE.floorDark);
  floor.addColorStop(1, PALETTE.floorLight);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 92, FLOOR_Y);
    ctx.lineTo(640 + i * 150, 624);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 592); ctx.lineTo(VIEW.width, 592); ctx.stroke();
  ctx.fillStyle = '#5e2f35';
  ctx.beginPath();
  ctx.moveTo(430, 578); ctx.lineTo(880, 578); ctx.lineTo(940, 620); ctx.lineTo(370, 620);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,212,146,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(452, 585); ctx.lineTo(858, 585); ctx.lineTo(905, 614); ctx.lineTo(405, 614);
  ctx.closePath(); ctx.stroke();
}

function drawPaintings(ctx, game) {
  const labels = { sun: 'SUN', sea: 'SEA', star: 'STAR', moon: 'MOON' };
  const colors = { sun: '#e8734a', sea: '#4fc4b8', star: '#f2d492', moon: '#b79ce0' };
  BOOKS.forEach((book, i) => {
    const x = 40 + i * 64;
    const y = ROOM.paintings.y;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 3, y - 3, 60, 82);
    const sky = ctx.createLinearGradient(0, y, 0, y + 76);
    sky.addColorStop(0, '#274b5e');
    sky.addColorStop(1, '#7a4a3a');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, 54, 76);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 54, 76);
    drawMotif(ctx, book.id, x + 27, y + 30, 0.95, colors[book.id]);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[book.id], x + 27, y + 68);
    // A tick appears over each painting as its book is pulled in order.
    if (game.bookProgress > i || game.booksDone) {
      ctx.fillStyle = PALETTE.good;
      ctx.font = '700 17px Georgia, serif';
      ctx.fillText('✓', x + 27, y - 8);
    }
  });
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 13.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('“the order the day ends”', 44, ROOM.paintings.y + 96);
}

function drawBookshelf(ctx, game, t) {
  const s = ROOM.shelf;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12);
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  const shelfYs = [232, 348, 468, 556];
  // Muted filler books on the top shelf, with a little brass telescope.
  const muted = ['#4a5d6b', '#6b4a4a', '#556b4a', '#6b5d3a', '#4a4a6b', '#71563f'];
  muted.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(52 + i * 26, 168, 20, 64);
    ctx.fillStyle = 'rgba(242,212,146,0.55)';
    ctx.fillRect(52 + i * 26, 180, 20, 3);
  });
  ctx.save();
  ctx.translate(248, 196); ctx.rotate(-0.5);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-26, -5, 52, 10);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(18, -7, 10, 14);
  ctx.restore();

  // The four coloured books, standing among dull neighbours. A pulled book
  // slides toward the viewer (down and larger) and stays out.
  const dull = [92, 150, 206, 266];
  dull.forEach((x, i) => {
    ctx.fillStyle = muted[(i + 2) % muted.length];
    ctx.fillRect(x, BOOK_ROW.y + 8, 16, BOOK_ROW.h - 8);
  });
  BOOKS.forEach((book) => {
    const pulled = game.pulledBooks.has(book.id) ? 1 : 0;
    const anim = game.bookAnim[book.id] || 0;
    const out = Math.max(pulled, anim);
    const x = book.x;
    const y = BOOK_ROW.y + out * 16;
    const h = BOOK_ROW.h + out * 6;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x + 3, y + 4, BOOK_ROW.w, h);
    ctx.fillStyle = book.color;
    ctx.fillRect(x, y, BOOK_ROW.w, h);
    ctx.fillStyle = book.dark;
    ctx.fillRect(x, y, 6, h);
    ctx.fillRect(x + BOOK_ROW.w - 4, y, 4, h);
    ctx.fillStyle = PALETTE.brassPale;
    ctx.fillRect(x + 3, y + 12, BOOK_ROW.w - 6, 3);
    ctx.fillRect(x + 3, y + h - 15, BOOK_ROW.w - 6, 3);
    drawMotif(ctx, book.id, x + BOOK_ROW.w / 2, y + 46, 0.62, '#fff3d6');
    if (game.hoverId === 'book:' + book.id && !game.booksDone) {
      ctx.strokeStyle = PALETTE.brassPale;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x - 3, y - 3, BOOK_ROW.w + 6, h + 6);
    }
  });

  // The secret compartment under the coloured books: a panel that slides aside
  // to reveal the brass key on red velvet.
  const c = ROOM.compartment;
  ctx.fillStyle = '#1d130b';
  ctx.fillRect(c.x, c.y, c.w, c.h);
  if (game.compartmentOpen > 0) {
    ctx.fillStyle = '#8e2f3e';
    ctx.fillRect(c.x + 6, c.y + 8, c.w - 12, c.h - 16);
    if (!game.inventory.has('key')) {
      const glow = 0.75 + Math.sin(t * 3) * 0.25;
      ctx.save();
      ctx.shadowColor = PALETTE.brassPale;
      ctx.shadowBlur = 18 * glow;
      drawItemGlyph(ctx, 'key', c.x + c.w / 2, c.y + c.h / 2, 1.5, PALETTE.brassPale);
      ctx.restore();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '600 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('a brass key — take it', c.x + c.w / 2, c.y + c.h - 8);
    }
  }
  const slide = game.compartmentOpen * (c.w - 34);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(c.x + slide, c.y, c.w - slide, c.h);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(c.x + slide + 8, c.y + 8, Math.max(0, c.w - slide - 16), c.h - 16);
  if (game.compartmentOpen === 0) {
    drawMotif(ctx, 'moon', c.x + c.w / 2, c.y + c.h / 2, 0.8, 'rgba(217,168,78,0.5)');
  }
  // Bottom shelf: jars of clock parts.
  for (let i = 0; i < 4; i++) {
    const x = 66 + i * 56;
    ctx.fillStyle = 'rgba(160,200,205,0.28)';
    roundRect(ctx, x, 492, 38, 56, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(220,235,235,0.5)';
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 3, 486, 32, 9);
    drawItemGlyph(ctx, 'gear', x + 19, 524, 0.55, 'rgba(217,168,78,0.75)');
  }
  shelfYs.forEach((y) => {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(s.x, y, s.w, 9);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(s.x, y, s.w, 2.5);
  });
}

function drawClock(ctx, game, t) {
  const c = ROOM.clock;
  const f = ROOM.clockFace;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(c.x + 8, c.y + 8, c.w, c.h);
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, c.x, c.y, c.w, c.h, 10); ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, c.x + 7, c.y + 7, c.w - 14, c.h - 14, 8); ctx.fill();
  // Arched hood and finials.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath(); ctx.arc(f.cx, c.y + 26, 46, Math.PI, 0); ctx.fill();
  for (const dx of [-58, 0, 58]) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(f.cx + dx, c.y + (dx === 0 ? -8 : 2), 7, 0, Math.PI * 2); ctx.fill();
  }
  // Face: cream dial, roman numerals, hands stopped at seven exactly.
  ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r + 7, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassDark; ctx.fill();
  ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r, 0, Math.PI * 2);
  ctx.fillStyle = '#f3e6c8'; ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; ctx.stroke();
  const roman = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#4a3418';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  roman.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, f.cx + Math.cos(a) * (f.r - 16), f.cy + Math.sin(a) * (f.r - 16) + 5);
  });
  const hourA = ((STOPPED_HOUR % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#33240f';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(f.cx, f.cy);
  ctx.lineTo(f.cx + Math.cos(hourA) * 34, f.cy + Math.sin(hourA) * 34); ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(f.cx, f.cy); ctx.lineTo(f.cx, f.cy - 48); ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath(); ctx.arc(f.cx, f.cy, 6, 0, Math.PI * 2); ctx.fill();
  if (game.gearFitted) {
    ctx.save();
    ctx.shadowColor = PALETTE.brassPale;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = PALETTE.brassPale;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r + 12, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(game.gearFitted ? '7:00 — ticking again' : 'stopped at 7:00',
    f.cx, f.cy + f.r + 30);
  // Pendulum case: still until wound, then a steady swing; the fitted gear
  // shows through the glass beside the weights.
  const caseY = 292, caseH = 226;
  ctx.fillStyle = '#241708';
  roundRect(ctx, c.x + 22, caseY, c.w - 44, caseH, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 2; ctx.stroke();
  const swing = game.gearFitted ? Math.sin(t * Math.PI) * 0.32 : 0.18;
  const pivotY = caseY + 16, rodLen = 148;
  const bobX = f.cx + Math.sin(swing) * rodLen;
  const bobY = pivotY + Math.cos(swing) * rodLen;
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(f.cx, pivotY); ctx.lineTo(bobX, bobY); ctx.stroke();
  ctx.beginPath(); ctx.arc(bobX, bobY, 21, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass; ctx.fill();
  ctx.beginPath(); ctx.arc(bobX - 6, bobY - 6, 7, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassPale; ctx.fill();
  for (const dx of [-38, 38]) {
    ctx.strokeStyle = 'rgba(217,168,78,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(f.cx + dx, caseY + 10); ctx.lineTo(f.cx + dx, caseY + 120); ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    roundRect(ctx, f.cx + dx - 9, caseY + 120, 18, 44, 8); ctx.fill();
  }
  if (game.gearFitted) drawItemGlyph(ctx, 'gear', f.cx, caseY + caseH - 30, 0.8, PALETTE.brassPale);
  else if (game.inventory.has('gear')) {
    ctx.fillStyle = PALETTE.brassPale;
    ctx.font = '600 14px Georgia, serif';
    ctx.fillText('a gear is missing here', f.cx, caseY + caseH - 18);
  }
}

function drawWindow(ctx, game, t) {
  const w = ROOM.window;
  // Sunset through an arched window; the sun is setting, early stars are out.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + 70);
  ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 46, w.x + w.w, w.y + 70);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, w.y - 20, 0, w.y + w.h);
  sky.addColorStop(0, PALETTE.sunsetTop);
  sky.addColorStop(0.45, PALETTE.sunsetMid);
  sky.addColorStop(0.8, PALETTE.sunsetLow);
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y - 30, w.w, w.h + 40);
  // The three star clusters — the safe code, hiding in plain sight.
  STAR_CLUSTERS.forEach((cluster) => {
    cluster.stars.forEach(([dx, dy], i) => {
      const tw = 0.8 + Math.sin(t * 2.4 + i * 1.7 + cluster.cx) * 0.25;
      drawStar(ctx, cluster.cx + dx, cluster.cy + dy, 6.5 * tw, '#fff6da');
    });
  });
  // Crescent moon, rooftops, and the low sun.
  ctx.fillStyle = '#f7ecc9';
  ctx.beginPath(); ctx.arc(w.x + 34, w.y + 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.sunsetTop;
  ctx.beginPath(); ctx.arc(w.x + 43, w.y + 29, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w.x + w.w / 2, w.y + w.h - 26, 44, Math.PI, 0);
  ctx.fillStyle = '#ffd98a'; ctx.fill();
  ctx.fillStyle = '#3a2c3f';
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + w.h - 34); ctx.lineTo(w.x + 52, w.y + w.h - 52);
  ctx.lineTo(w.x + 96, w.y + w.h - 30); ctx.lineTo(w.x + 150, w.y + w.h - 58);
  ctx.lineTo(w.x + 196, w.y + w.h - 34); ctx.lineTo(w.x + w.w, w.y + w.h - 44);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + 70);
  ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 46, w.x + w.w, w.y + 70);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(w.x + w.w / 2, w.y + 8); ctx.lineTo(w.x + w.w / 2, w.y + w.h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w.x, w.y + 150); ctx.lineTo(w.x + w.w, w.y + 150); ctx.stroke();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(w.x - 12, w.y + w.h, w.w + 24, 12);
  // Curtains.
  for (const side of [0, 1]) {
    const x = side === 0 ? w.x - 16 : w.x + w.w - 22;
    ctx.fillStyle = '#5e2f35';
    ctx.beginPath();
    ctx.moveTo(x, w.y - 6);
    ctx.quadraticCurveTo(x + 20, w.y + 130, x + 6, w.y + w.h - 30);
    ctx.lineTo(x + 38, w.y + w.h - 30);
    ctx.quadraticCurveTo(x + 30, w.y + 120, x + 38, w.y - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 2, w.y + w.h - 96, 34, 7);
  }
  // Warm light spilling into the room.
  const spill = ctx.createRadialGradient(w.x + w.w / 2, w.y + 180, 40, w.x + w.w / 2, w.y + 180, 430);
  spill.addColorStop(0, 'rgba(242,166,90,0.20)');
  spill.addColorStop(1, 'rgba(242,166,90,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(w.x - 260, w.y - 40, w.w + 520, 560);
}

function drawCalendar(ctx) {
  const c = ROOM.calendar;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(c.x + 5, c.y + 6, c.w, c.h);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.fillStyle = '#8e3b32';
  ctx.fillRect(c.x, c.y, c.w, 30);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OCTOBER', c.x + c.w / 2, c.y + 21);
  ctx.fillStyle = '#4a3418';
  ctx.font = '600 12.5px Georgia, serif';
  for (let d = 1; d <= 31; d++) {
    const col = (d - 1) % 7, row = Math.floor((d - 1) / 7);
    const x = c.x + 11 + col * 12, y = c.y + 48 + row * 19;
    ctx.fillText(String(d), x, y);
    if (d === CIRCLED_DAY) {
      ctx.strokeStyle = '#c23b2e';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(x, y - 4, 10, 8.5, -0.15, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 13.5px Georgia, serif';
  ctx.fillText('18 circled', c.x + c.w / 2, c.y + c.h + 20);
}

function drawDesk(ctx, game, t) {
  const d = ROOM.desk, dr = ROOM.drawer;
  // Desk body, legs, and the papers and lamp on top.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(d.x, d.y, d.w, 16);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(d.x + 8, d.y + 16, d.w - 16, d.h - 30);
  for (const lx of [d.x + 14, d.x + d.w - 30]) ctx.fillRect(lx, d.y + d.h - 16, 16, 16);
  ctx.fillStyle = '#efe3c2';
  ctx.save();
  ctx.translate(d.x + 236, d.y - 4); ctx.rotate(-0.06);
  ctx.fillRect(-42, -8, 84, 12);
  ctx.strokeStyle = 'rgba(90,70,40,0.6)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-34, -4 + i * 4); ctx.lineTo(30, -4 + i * 4); ctx.stroke(); }
  ctx.restore();
  // Brass lamp with a flickering glow.
  const flick = 0.9 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.04;
  const glow = ctx.createRadialGradient(d.x + 44, d.y - 52, 6, d.x + 44, d.y - 52, 150 * flick);
  glow.addColorStop(0, 'rgba(255,214,140,0.5)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(d.x - 110, d.y - 210, 310, 310);
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(d.x + 44, d.y); ctx.lineTo(d.x + 44, d.y - 44); ctx.stroke();
  ctx.fillStyle = '#2e6b5e';
  ctx.beginPath();
  ctx.moveTo(d.x + 16, d.y - 42); ctx.lineTo(d.x + 72, d.y - 42);
  ctx.lineTo(d.x + 58, d.y - 72); ctx.lineTo(d.x + 30, d.y - 72);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.ellipse(d.x + 44, d.y - 42, 27, 6, 0, 0, Math.PI * 2); ctx.fill();

  // Lock 1: the drawer. It slides out to show the magnifying glass and note.
  const open = game.drawerOpen;
  ctx.fillStyle = '#241708';
  ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
  if (open > 0.4) {
    ctx.fillStyle = '#3a2a16';
    ctx.fillRect(dr.x + 8, dr.y + 10, dr.w - 16, dr.h - 20);
    ctx.fillStyle = '#f3e6c8';
    ctx.save();
    ctx.translate(dr.x + 128, dr.y + 40); ctx.rotate(0.05);
    ctx.fillRect(-36, -24, 72, 48);
    ctx.strokeStyle = 'rgba(90,70,40,0.7)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-28, -14 + i * 9); ctx.lineTo(26, -14 + i * 9); ctx.stroke(); }
    ctx.restore();
    if (!game.inventory.has('lens')) {
      drawItemGlyph(ctx, 'lens', dr.x + 48, dr.y + 40, 1.15, PALETTE.brassPale);
    }
  }
  const slideY = open * 42;
  ctx.fillStyle = PALETTE.woodLight;
  roundRect(ctx, dr.x, dr.y + slideY, dr.w, dr.h - 14, 6); ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeRect(dr.x + 10, dr.y + slideY + 9, dr.w - 20, dr.h - 32);
  // Knob and keyhole plate.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + slideY + 26, 8, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, dr.x + dr.w / 2 - 11, dr.y + slideY + 38, 22, 26, 6);
  ctx.fillStyle = game.drawerUnlocked ? '#2c5a34' : PALETTE.brassDark; ctx.fill();
  ctx.fillStyle = '#1d130b';
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + slideY + 47, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(dr.x + dr.w / 2 - 2.5, dr.y + slideY + 47, 5, 10);
  drawLockPlate(ctx, dr.x + dr.w / 2, d.y - 22,
    game.drawerUnlocked ? 'LOCK 1 · KEY ✓ OPEN' : 'LOCK 1 · BRASS KEY',
    game.drawerUnlocked ? 'open' : game.inventory.has('key') ? 'live' : 'shut');
}

function drawSafeAndBench(ctx, game) {
  const b = ROOM.bench, s = ROOM.safe;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(b.x, b.y, b.w, 16);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(b.x + 8, b.y + 16, b.w - 16, b.h - 30);
  for (const lx of [b.x + 14, b.x + b.w - 30]) ctx.fillRect(lx, b.y + b.h - 16, 16, 16);
  ctx.strokeStyle = PALETTE.woodDark; ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 24, b.y + 30, 76, 62);
  ctx.strokeRect(b.x + 122, b.y + 30, 76, 62);
  // Tools laid out on the bench: screwdrivers and a loupe stand.
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(b.x + 18, b.y - 4); ctx.lineTo(b.x + 52, b.y - 4); ctx.stroke();
  ctx.strokeStyle = '#8e3b32'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(b.x + 52, b.y - 4); ctx.lineTo(b.x + 70, b.y - 4); ctx.stroke();

  // Lock 2: the iron safe with three number dials, sitting on the bench.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(s.x + 7, s.y + 8, s.w, s.h);
  const iron = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
  iron.addColorStop(0, '#33504e');
  iron.addColorStop(1, '#1c3331');
  ctx.fillStyle = iron;
  roundRect(ctx, s.x, s.y, s.w, s.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 3; ctx.stroke();
  if (game.safeOpen > 0) {
    // Door swung ajar: dark interior, gear gone or glinting inside.
    ctx.fillStyle = '#0c1a1a';
    roundRect(ctx, s.x + 16, s.y + 16, s.w - 60, s.h - 32, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(217,168,78,0.35)'; ctx.lineWidth = 2;
    for (const sy of [s.y + 66, s.y + 116]) {
      ctx.beginPath(); ctx.moveTo(s.x + 22, sy); ctx.lineTo(s.x + s.w - 50, sy); ctx.stroke();
    }
    if (!game.inventory.has('gear')) {
      ctx.save();
      ctx.shadowColor = PALETTE.brassPale; ctx.shadowBlur = 16;
      drawItemGlyph(ctx, 'gear', s.x + 62, s.y + 84, 1.4, PALETTE.brassPale);
      ctx.restore();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '600 13.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('a winding gear', s.x + 62, s.y + 132);
    }
    ctx.fillStyle = '#27423f';
    ctx.beginPath();
    ctx.moveTo(s.x + s.w - 44, s.y + 12);
    ctx.lineTo(s.x + s.w + 6, s.y - 8);
    ctx.lineTo(s.x + s.w + 6, s.y + s.h - 20);
    ctx.lineTo(s.x + s.w - 44, s.y + s.h - 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.stroke();
  } else {
    roundRect(ctx, s.x + 14, s.y + 14, s.w - 28, s.h - 28, 9);
    ctx.strokeStyle = 'rgba(217,168,78,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THREE DIALS', s.x + s.w / 2, s.y + 40);
    game.dials.forEach((value, i) => {
      const cx = s.x + 40 + i * 46, cy = s.y + 92;
      ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.fillStyle = '#142f30'; ctx.fill();
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5; ctx.stroke();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(242,212,146,0.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
        ctx.lineTo(cx + Math.cos(a) * 19.5, cy + Math.sin(a) * 19.5);
        ctx.stroke();
      }
      const a = (value / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = PALETTE.brassPale; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 19px Georgia, serif';
      ctx.fillText(String(value), cx, cy + 44);
    });
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = 'italic 13.5px Georgia, serif';
    ctx.fillText('click to turn the dials', s.x + s.w / 2, s.y + s.h - 16);
  }
  drawLockPlate(ctx, s.x + s.w / 2, s.y - 24,
    game.safeUnlocked ? 'LOCK 2 · DIALS ✓ OPEN' : 'LOCK 2 · THREE DIALS',
    game.safeUnlocked ? 'open' : game.stage === 'safe' ? 'live' : 'shut');
}

function drawDoor(ctx, game, t) {
  const d = ROOM.door, k = ROOM.keypad;
  // Evening light behind the door, flooding in as it opens.
  if (game.doorOpen > 0) {
    const light = ctx.createLinearGradient(d.x, d.y, d.x + d.w + 260, d.y + d.h);
    light.addColorStop(0, `rgba(255,205,130,${0.5 * game.doorOpen})`);
    light.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.w, d.y);
    ctx.lineTo(d.x + d.w + 40, 624); ctx.lineTo(d.x - 190, 624);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(d.x - 10, d.y - 10, d.w + 20, d.h + 10);
  const openW = game.doorOpen * (d.w - 26);
  // The doorway itself: sunset street beyond.
  const beyond = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
  beyond.addColorStop(0, '#b85c48');
  beyond.addColorStop(0.6, '#f2a65a');
  beyond.addColorStop(1, '#f7c873');
  ctx.fillStyle = beyond;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.fillStyle = '#3a2c3f';
  ctx.beginPath();
  ctx.moveTo(d.x, d.y + d.h); ctx.lineTo(d.x, d.y + d.h - 90);
  ctx.lineTo(d.x + 60, d.y + d.h - 130); ctx.lineTo(d.x + 116, d.y + d.h - 84);
  ctx.lineTo(d.x + d.w, d.y + d.h - 108); ctx.lineTo(d.x + d.w, d.y + d.h);
  ctx.closePath(); ctx.fill();
  drawStar(ctx, d.x + 36, d.y + 52, 7, '#fff6da');
  drawStar(ctx, d.x + 122, d.y + 36, 6, '#fff6da');
  // The door slab, sliding/swinging away to the right as it opens.
  const slabX = d.x + openW;
  const slabW = d.w - openW;
  if (slabW > 4) {
    const woodGrad = ctx.createLinearGradient(slabX, d.y, slabX + slabW, d.y);
    woodGrad.addColorStop(0, '#6e4a2c');
    woodGrad.addColorStop(1, '#4c3018');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(slabX, d.y, slabW, d.h);
    ctx.strokeStyle = PALETTE.woodDark; ctx.lineWidth = 3;
    ctx.strokeRect(slabX + 14, d.y + 18, Math.max(0, slabW - 28), 150);
    ctx.strokeRect(slabX + 14, d.y + 330, Math.max(0, slabW - 28), 132);
    // Knob.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(d.x + d.w - 24, d.y + 264, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + d.w - 27, d.y + 261, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassPale; ctx.fill();
  }
  // Lock 3: the keypad plate on the door — dark until the clock is wound,
  // then lit, showing the digits typed so far.
  if (game.doorOpen < 0.5) {
    roundRect(ctx, k.x, k.y, k.w, k.h, 10);
    ctx.fillStyle = '#1b2b2c'; ctx.fill();
    ctx.strokeStyle = game.keypadPowered ? PALETTE.brassPale : PALETTE.brassDark;
    ctx.lineWidth = 2.5; ctx.stroke();
    roundRect(ctx, k.x + 9, k.y + 9, k.w - 18, 30, 5);
    ctx.fillStyle = game.keypadPowered ? '#cfe8c9' : '#31423f'; ctx.fill();
    ctx.fillStyle = game.keypadPowered ? '#1d3a24' : '#5d7268';
    ctx.font = '700 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    const shown = game.keypadPowered
      ? (game.keypadEntry.padEnd(4, '·')).split('').join(' ')
      : '· · · ·';
    ctx.fillText(shown, k.x + k.w / 2, k.y + 31);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const bx = k.x + 12 + col * 21, by = k.y + 50 + r * 20;
        roundRect(ctx, bx, by, 17, 15, 3.5);
        ctx.fillStyle = game.keypadPowered ? '#33504e' : '#243b3a'; ctx.fill();
        ctx.strokeStyle = 'rgba(217,168,78,0.5)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = game.keypadPowered ? PALETTE.ink : 'rgba(200,210,200,0.45)';
        ctx.font = '700 10.5px Georgia, serif';
        const label = r < 3 ? String(r * 3 + col + 1) : ['C', '0', '⏎'][col];
        ctx.fillText(label, bx + 8.5, by + 11.5);
      }
    }
    if (game.keypadPowered && Math.sin(t * 4) > 0) {
      ctx.fillStyle = PALETTE.good;
      ctx.beginPath(); ctx.arc(k.x + k.w - 12, k.y + 18, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawLockPlate(ctx, d.x + d.w / 2, d.y - 26,
    game.doorUnlocked ? 'LOCK 3 · KEYPAD ✓ OPEN' : 'LOCK 3 · KEYPAD',
    game.doorUnlocked ? 'open' : game.keypadPowered ? 'live' : 'shut');
}

// Hover / keyboard-focus ring around the current hotspot, with its name.
export function drawHotspotRing(ctx, rect, label, focused) {
  ctx.save();
  ctx.strokeStyle = focused ? PALETTE.brassPale : 'rgba(242,212,146,0.85)';
  ctx.lineWidth = focused ? 3 : 2.2;
  ctx.setLineDash(focused ? [9, 6] : []);
  ctx.shadowColor = PALETTE.brass;
  ctx.shadowBlur = 10;
  roundRect(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  const lx = Math.min(Math.max(rect.x + rect.w / 2 - w / 2, 8), VIEW.width - w - 8);
  const ly = Math.max(62, rect.y - 40);
  roundRect(ctx, lx, ly, w, 28, 14);
  ctx.fillStyle = 'rgba(16,38,39,0.94)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.fillText(label, lx + w / 2, ly + 19);
  ctx.restore();
}

export function drawRoom(ctx, game, t) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, game, t);
  drawPaintings(ctx, game);
  drawBookshelf(ctx, game, t);
  drawClock(ctx, game, t);
  drawCalendar(ctx);
  drawDesk(ctx, game, t);
  drawSafeAndBench(ctx, game);
  drawDoor(ctx, game, t);
  // Vignette to deepen the corners.
  const vig = ctx.createRadialGradient(640, 340, 420, 640, 340, 880);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,14,15,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(56 - 56, 56, VIEW.width, 624 - 56);
}
