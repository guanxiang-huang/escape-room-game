// main.js — boots The Clockmaker's Last Hour: fits the 1280×720 room to the
// window, runs the frame loop (room, panels, inventory, HUD), advances the
// small animations, and wires pointer/keyboard input to the puzzle logic.
// One room, three locks, a clue in plain sight, an inventory — all on screen.

import { PALETTE, TOP_BAR_H, VIEW } from './config.js';
import { audioIsMuted, audioSetMuted, audioUnlock, pendulumStop } from './audio.js';
import { drawInventoryBar } from './inventory.js';
import { TOP_BUTTONS, handleKey, pointerDown, pointerMove, pointerUp, roomHotspots } from './input.js';
import { drawPanel } from './panels.js';
import {
  createGame, currentObjective, elapsedSeconds, ratingFor, requestHint, say,
} from './puzzles.js';
import { drawHotspotRing, drawRoom, roundRect } from './room.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let game = createGame();
const shotName = new URLSearchParams(location.search).get('shot');
const isShot = applyShotPreset(game, shotName);
window.clockmakerGame = game;   // handy for automated play-testing

const hooks = {
  onHint() { requestHint(game); },
  onMute() {
    const muted = audioSetMuted(!audioIsMuted());
    say(game, muted ? 'Sound off. The clock ticks in silence.' : 'Sound on.', 2.2);
  },
  onRestart() {
    pendulumStop();
    game = createGame();
    window.clockmakerGame = game;
    say(game, 'Dusk again. The door is locked, the clock is still, and the paintings are watching.', 5);
  },
};

// --- Canvas fitting: the room is authored at 1280×720 and letterboxed -------
let viewScale = 1, viewOX = 0, viewOY = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  viewScale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  viewOX = (canvas.width - VIEW.width * viewScale) / 2;
  viewOY = (canvas.height - VIEW.height * viewScale) / 2;
}
addEventListener('resize', resize);
resize();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - viewOX) / viewScale, y: (py - viewOY) / viewScale };
}

const PLAY_AGAIN = { x: 640 - 110, y: 452, w: 220, h: 50 };
canvas.addEventListener('pointerdown', (event) => {
  audioUnlock();
  const { x, y } = toGameCoords(event);
  if (game.escaped && game.doorOpen > 0.6 &&
      x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w &&
      y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h) {
    hooks.onRestart();
    return;
  }
  pointerDown(game, x, y, hooks);
});
canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  pointerMove(game, x, y);
});
canvas.addEventListener('pointerup', (event) => {
  const { x, y } = toGameCoords(event);
  pointerUp(game, x, y, hooks);
});
addEventListener('keydown', (event) => {
  audioUnlock();
  if (handleKey(game, event, hooks)) event.preventDefault();
});

// --- Frame update: animations, sparkle bursts, stalled-room hint pulse ------
function update() {
  const now = Date.now();
  game.anims = game.anims.filter((anim) => {
    const k = Math.min(1, (now - anim.t0) / anim.dur);
    const eased = 1 - Math.pow(1 - k, 3);
    game[anim.key] = anim.from + (anim.to - anim.from) * eased;
    return k < 1;
  });
  game.bursts = game.bursts.filter((b) => now - b.t0 < 900);
  const objective = currentObjective(game);
  if (statusEl.textContent !== objective) statusEl.textContent = objective;
}

// Dust motes drifting in the sunset light (deterministic, so shots are stable).
const MOTES = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 173) % 1280, y: 90 + ((i * 97) % 480), r: 1 + (i % 3) * 0.7, phase: i * 1.37,
}));
function drawDust(t) {
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  for (const m of MOTES) {
    const x = m.x + Math.sin(t * 0.24 + m.phase) * 16;
    const y = m.y + Math.cos(t * 0.18 + m.phase) * 10;
    ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBursts() {
  const now = Date.now();
  for (const burst of game.bursts) {
    const k = (now - burst.t0) / 900;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const dist = 12 + k * 54;
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = PALETTE.brassPale;
      ctx.beginPath();
      ctx.arc(burst.x + Math.cos(a) * dist, burst.y + Math.sin(a) * dist - k * 22, 3.2 - k * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function formatTime(secs) {
  return String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
}

function drawTopBar(t) {
  const grad = ctx.createLinearGradient(0, 0, 0, TOP_BAR_H);
  grad.addColorStop(0, '#1d4242');
  grad.addColorStop(1, '#122e2f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, TOP_BAR_H);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, TOP_BAR_H - 2, VIEW.width, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.brassPale;
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('🕰 The Clockmaker’s Last Hour', 22, 36);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 16.5px Georgia, serif';
  ctx.fillText(currentObjective(game), 352, 36);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`⏱ ${formatTime(elapsedSeconds(game))} · ${game.clicks} clicks`, 986, 36);
  // The hint button pulses once the room has stalled for 45 seconds.
  const stalled = !game.escaped && Date.now() - game.lastProgressAt > 45000;
  for (const button of TOP_BUTTONS) {
    const r = button.rect;
    const hovered = game.hoverId === 'top:' + button.id;
    const pulsing = button.id === 'hint' && stalled && Math.sin(t * 5) > 0;
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fillStyle = pulsing ? '#8a6420' : hovered ? '#2e5a58' : '#1e4040';
    ctx.fill();
    ctx.lineWidth = pulsing ? 3 : 1.6;
    ctx.strokeStyle = pulsing ? PALETTE.brassPale : PALETTE.brassDark;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    const label = button.id === 'sound' ? (audioIsMuted() ? '🔇 Muted' : '🔊 Sound') : button.label;
    ctx.fillText(label, r.x + r.w / 2, r.y + 24);
  }
}

function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

// The narrator bubble: every click answers here, above the inventory bar.
function drawBubble() {
  if (!game.bubble || Date.now() > game.bubble.until) return;
  ctx.font = 'italic 17.5px Georgia, serif';
  const lines = wrapText(game.bubble.text, 800);
  const w = Math.min(860, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44);
  const h = lines.length * 24 + 26;
  const x = (VIEW.width - w) / 2, y = 624 - h - 14;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(13,34,35,0.94)';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, y + 32 + i * 24));
}

function drawToast() {
  if (!game.toast || Date.now() > game.toast.until) return;
  ctx.font = '700 18px Georgia, serif';
  const w = ctx.measureText(game.toast.text).width + 48;
  const x = (VIEW.width - w) / 2, y = TOP_BAR_H + 16;
  roundRect(ctx, x, y, w, 42, 21);
  ctx.fillStyle = 'rgba(44,90,52,0.95)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.good;
  ctx.stroke();
  ctx.fillStyle = '#eef7e6';
  ctx.textAlign = 'center';
  ctx.fillText(game.toast.text, VIEW.width / 2, y + 28);
}

function drawEscapedCard() {
  if (!game.escaped || game.doorOpen < 0.55) return;
  const x = 300, y = 196, w = 680, h = 322;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, x + 8, y + 10, w, h, 20); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(29,66,66,0.97)');
  grad.addColorStop(1, 'rgba(18,46,47,0.97)');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 20); ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassPale;
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText('🌇 You escaped the last hour', x + w / 2, y + 62);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The clock ticks behind you. The evening, and the street, are yours.', x + w / 2, y + 96);
  ctx.font = '600 20px Georgia, serif';
  const stats = [
    `Time  ${formatTime(elapsedSeconds(game))}`,
    `Clicks  ${game.clicks}`,
    `Hints  ${game.hintsUsed}`,
  ];
  stats.forEach((s, i) => ctx.fillText(s, x + 150 + i * 190, y + 152));
  ctx.fillStyle = PALETTE.brassPale;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('★ ' + ratingFor(game) + ' ★', x + w / 2, y + 204);
  const hovered = game.hoverId === 'playAgain';
  roundRect(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 12);
  ctx.fillStyle = hovered ? '#a87c2e' : '#8a6420';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.brassPale;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('↻ Play again (R)', PLAY_AGAIN.x + PLAY_AGAIN.w / 2, PLAY_AGAIN.y + 32);
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1d1f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(viewScale, 0, 0, viewScale, viewOX, viewOY);
  // A gentle shake when a lock refuses.
  if (Date.now() < game.shakeUntil) {
    ctx.translate(Math.sin(Date.now() * 0.09) * 4, 0);
  }
  drawRoom(ctx, game, t);
  drawDust(t);
  drawBursts();
  if (!game.panel && game.hoverId) {
    const spot = roomHotspots(game).find((s) => s.id === game.hoverId);
    if (spot) drawHotspotRing(ctx, spot.rect, spot.label, game.focusId === spot.id);
  }
  drawPanel(ctx, game, t);
  drawBubble();
  drawToast();
  drawEscapedCard();
  drawTopBar(t);
  drawInventoryBar(ctx, game);
}

function frame(now) {
  update();
  draw(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (!isShot) {
  say(game, 'Dusk in the clockmaker’s workshop. The door is locked three ways — and everything you need is in plain sight.', 6.5);
}
