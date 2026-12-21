// input.js — mouse and keyboard for the whole room. Hotspots are declared once
// with their labels (the same list drives hover rings, Tab order and clicks);
// panels contribute their own buttons while open. Keyboard: Tab/arrows move
// between hotspots, Enter uses one, digits type on the keypad, arrows turn the
// dials, H hints, M mutes, R restarts, Esc closes a panel.

import { BOOKS, BOOK_ROW, ITEMS, ROOM } from './config.js';
import { slotRect } from './inventory.js';
import { panelButtons } from './panels.js';
import {
  clickCalendar, clickClock, clickCompartment, clickDrawer, clickKeypad,
  clickPaintings, clickSafe, clickWindow, pressKeypad, pullBook, say,
  selectItem, turnDial, tryOpenSafe,
} from './puzzles.js';
import { sfx } from './audio.js';

export const TOP_BUTTONS = [
  { id: 'hint', label: '💡 Hint', rect: { x: 998, y: 10, w: 78, h: 37 } },
  { id: 'sound', label: 'Sound', rect: { x: 1084, y: 10, w: 86, h: 37 } },
  { id: 'restart', label: '↻ Restart', rect: { x: 1178, y: 10, w: 92, h: 37 } },
];

// Every clickable thing in the room, in Tab order. Labels are what the hover
// ring shows, so a screenshot reader can name each lock and clue.
export function roomHotspots(game) {
  const spots = [
    { id: 'paintings', label: 'Four paintings: SUN · SEA · STAR · MOON', rect: ROOM.paintings },
    ...BOOKS.map((b) => ({
      id: 'book:' + b.id,
      label: 'Pull the ' + b.label,
      rect: { x: b.x - 3, y: BOOK_ROW.y - 4, w: BOOK_ROW.w + 6, h: BOOK_ROW.h + 14 },
    })),
    { id: 'compartment', label: game.booksDone ? 'Secret compartment' : 'A moon-carved panel', rect: ROOM.compartment },
    { id: 'clock', label: game.gearFitted ? 'Grandfather clock — ticking' : 'Grandfather clock, stopped at 7:00', rect: ROOM.clock },
    { id: 'window', label: 'Window — sunset and early stars', rect: ROOM.window },
    { id: 'calendar', label: 'Calendar — October, the 18th circled', rect: ROOM.calendar },
    { id: 'drawer', label: game.drawerUnlocked ? 'Desk drawer (open)' : 'Lock 1 · desk drawer, brass keyhole', rect: ROOM.drawer },
    { id: 'safe', label: game.safeUnlocked ? 'Safe (open)' : 'Lock 2 · safe with three dials', rect: ROOM.safe },
    { id: 'keypad', label: game.keypadPowered ? 'Lock 3 · door keypad (lit)' : 'Lock 3 · door keypad (dark)', rect: ROOM.keypad },
    { id: 'door', label: 'The door out', rect: ROOM.door },
    ...ITEMS.map((item, i) => ({
      id: 'slot:' + item.id,
      label: game.inventory.has(item.id) ? item.name : 'Empty inventory slot',
      rect: slotRect(i),
    })),
  ];
  return spots;
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// What the pointer is over right now: panel buttons first, then top buttons,
// then room hotspots (keypad before the door it sits on).
export function hitTest(game, x, y) {
  if (game.panel) {
    for (const b of panelButtons(game)) {
      if (inside(b.rect, x, y)) return 'btn:' + b.id;
    }
    return null;
  }
  for (const b of TOP_BUTTONS) if (inside(b.rect, x, y)) return 'top:' + b.id;
  const spots = roomHotspots(game);
  // Later entries are smaller/foreground (keypad, slots), so search backwards
  // but keep the door behind its keypad.
  for (let i = spots.length - 1; i >= 0; i--) {
    if (inside(spots[i].rect, x, y)) return spots[i].id;
  }
  return null;
}

export function activateHotspot(game, id, hooks) {
  if (!id) return;
  if (id.startsWith('top:')) {
    const which = id.slice(4);
    if (which === 'hint') hooks.onHint();
    else if (which === 'sound') hooks.onMute();
    else if (which === 'restart') hooks.onRestart();
    return;
  }
  if (id.startsWith('btn:')) {
    activatePanelButton(game, id.slice(4), hooks);
    return;
  }
  if (id.startsWith('book:')) pullBook(game, id.slice(5));
  else if (id.startsWith('slot:')) selectItem(game, id.slice(5));
  else if (id === 'paintings') clickPaintings(game);
  else if (id === 'compartment') clickCompartment(game);
  else if (id === 'clock') clickClock(game);
  else if (id === 'window') clickWindow(game);
  else if (id === 'calendar') clickCalendar(game);
  else if (id === 'drawer') clickDrawer(game);
  else if (id === 'safe') clickSafe(game);
  else if (id === 'keypad' || id === 'door') {
    if (game.escaped) say(game, 'Evening air, rooftops, freedom. Press R to play again.');
    else clickKeypad(game);
  }
}

function activatePanelButton(game, id, hooks) {
  if (id === 'close') { game.panel = null; sfx.click(); return; }
  if (id === 'openSafe') { tryOpenSafe(game); return; }
  if (id.startsWith('dialMinus:')) turnDial(game, Number(id.slice(10)), -1);
  else if (id.startsWith('dialPlus:')) turnDial(game, Number(id.slice(9)), +1);
  else if (id.startsWith('dial:')) turnDial(game, Number(id.slice(5)), +1);
  else if (id.startsWith('key:')) pressKeypad(game, id.slice(4));
}

// Dial dragging: press a dial and drag up/down to spin it.
let dragDial = null;

export function pointerDown(game, x, y, hooks) {
  game.clicks += 1;
  const hit = hitTest(game, x, y);
  if (game.panel === 'dial' && hit && hit.startsWith('btn:dial:')) {
    const index = Number(hit.slice(9));
    dragDial = { index, startY: y, startValue: game.dials[index], moved: false };
    game.dialFocus = index;
    return;
  }
  activateHotspot(game, hit, hooks);
}

export function pointerMove(game, x, y) {
  if (dragDial) {
    const steps = Math.round((dragDial.startY - y) / 22);
    const value = ((dragDial.startValue + steps) % 10 + 10) % 10;
    if (value !== game.dials[dragDial.index]) {
      game.dials[dragDial.index] = value;
      dragDial.moved = true;
      sfx.dialTick();
    }
    return;
  }
  const hit = hitTest(game, x, y);
  if (hit !== game.hoverId) {
    game.hoverId = hit;
    if (hit) sfx.hover();
  }
}

export function pointerUp(game, x, y, hooks) {
  if (dragDial) {
    // A plain click on a dial (no drag) turns it by one.
    if (!dragDial.moved) turnDial(game, dragDial.index, +1);
    dragDial = null;
  }
}

function cycleFocus(game, dir) {
  const spots = roomHotspots(game).filter((s) => s.id !== 'door');
  const ids = spots.map((s) => s.id);
  const at = ids.indexOf(game.focusId);
  const next = at === -1 ? (dir > 0 ? 0 : ids.length - 1) : (at + dir + ids.length) % ids.length;
  game.focusId = ids[next];
  game.hoverId = game.focusId;
  sfx.hover();
}

export function handleKey(game, event, hooks) {
  const key = event.key;
  if (key === 'Escape') {
    if (game.panel) { game.panel = null; sfx.click(); }
    return true;
  }
  if (key === 'm' || key === 'M') { hooks.onMute(); return true; }
  if (key === 'r' || key === 'R') { hooks.onRestart(); return true; }
  if (key === 'h' || key === 'H') { hooks.onHint(); return true; }

  if (game.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) { pressKeypad(game, key); return true; }
    if (key === 'Backspace') { pressKeypad(game, '⌫'); return true; }
    if (key === 'Enter') { pressKeypad(game, 'ENTER'); return true; }
    if (key === 'c' || key === 'C') { pressKeypad(game, 'C'); return true; }
    return false;
  }
  if (game.panel === 'dial') {
    if (key === 'ArrowLeft') { game.dialFocus = (game.dialFocus + 2) % 3; sfx.hover(); return true; }
    if (key === 'ArrowRight') { game.dialFocus = (game.dialFocus + 1) % 3; sfx.hover(); return true; }
    if (key === 'ArrowUp') { turnDial(game, game.dialFocus, +1); return true; }
    if (key === 'ArrowDown') { turnDial(game, game.dialFocus, -1); return true; }
    if (key === 'Enter') { tryOpenSafe(game); return true; }
    if (/^[0-9]$/.test(key)) {
      game.dials[game.dialFocus] = Number(key);
      sfx.dialTick();
      game.dialFocus = Math.min(2, game.dialFocus + 1);
      return true;
    }
    return false;
  }
  if (game.panel) {
    if (key === 'Enter' || key === ' ') { game.panel = null; sfx.click(); return true; }
    return false;
  }
  if (key === 'Tab') { cycleFocus(game, event.shiftKey ? -1 : 1); return true; }
  if (key === 'ArrowRight' || key === 'ArrowDown') { cycleFocus(game, 1); return true; }
  if (key === 'ArrowLeft' || key === 'ArrowUp') { cycleFocus(game, -1); return true; }
  if ((key === 'Enter' || key === ' ') && game.focusId) {
    game.clicks += 1;
    activateHotspot(game, game.focusId, hooks);
    return true;
  }
  if (/^[0-9]$/.test(key) && game.keypadPowered && !game.escaped) {
    game.panel = 'keypad';
    pressKeypad(game, key);
    return true;
  }
  return false;
}
