// puzzles.js — the escape itself: game state and the chained lock logic.
// Chain: paintings give the book order → secret compartment yields the brass
// key → key opens the desk drawer (lock 1) for the magnifying glass and note →
// the note sends you to count the window's star clusters → those counts set
// the safe's three dials (lock 2) for the winding gear → the gear wakes the
// clock and the keypad → stopped hour + circled day opens the door (lock 3).
// Every wrong try answers gently and nothing can be lost or broken.

import { BOOK_ORDER, DOOR_CODE, HINTS, ITEMS, OBJECTIVES, SAFE_CODE } from './config.js';
import { pendulumStart, sfx } from './audio.js';

export function createGame() {
  return {
    startedAt: Date.now(),
    finishedAt: null,
    clicks: 0,
    hintsUsed: 0,
    hintLevel: {},              // stage -> how many hints revealed
    lastProgressAt: Date.now(),
    inventory: new Set(),
    usedItems: new Set(),
    selectedItem: null,
    // Puzzle progress
    bookProgress: 0,            // how many books pulled in correct order
    pulledBooks: new Set(),
    booksDone: false,
    compartmentOpen: 0,         // 0..1 animation
    drawerUnlocked: false,
    drawerOpen: 0,
    noteRead: false,
    dials: [0, 0, 0],
    dialFocus: 0,
    safeUnlocked: false,
    safeOpen: 0,
    gearFitted: false,
    keypadPowered: false,
    keypadEntry: '',
    doorUnlocked: false,
    doorOpen: 0,
    escaped: false,
    // Presentation state
    panel: null,                // 'dial' | 'keypad' | 'note' | 'window' | 'calendar' | 'gear'
    hoverId: null,
    focusId: null,
    bubble: null,               // { text, until }
    toast: null,                // { text, until }
    bursts: [],                 // sparkle bursts { x, y, t0 }
    shakeUntil: 0,
    bookAnim: {},
    anims: [],                  // { key, from, to, t0, dur }
  };
}

export function stageOf(game) {
  if (game.escaped) return 'escaped';
  if (game.gearFitted) return 'door';
  if (game.inventory.has('gear')) return 'gear';
  if (game.noteRead) return 'safe';
  if (game.drawerUnlocked) return 'drawer';
  if (game.inventory.has('key') || game.booksDone) return 'key';
  return 'books';
}

export function currentObjective(game) {
  if (game.booksDone && !game.inventory.has('key')) {
    return 'Objective: take the brass key from the secret compartment.';
  }
  if (game.safeUnlocked && !game.inventory.has('gear')) {
    return 'Objective: take the winding gear from the safe.';
  }
  return OBJECTIVES[stageOf(game)];
}

export function say(game, text, seconds = 4.2) {
  game.bubble = { text, until: Date.now() + seconds * 1000 };
}

export function toast(game, text) {
  game.toast = { text, until: Date.now() + 2600 };
}

function burst(game, x, y) {
  game.bursts.push({ x, y, t0: Date.now() });
}

function animate(game, key, to, dur = 650) {
  game.anims = game.anims.filter((a) => a.key !== key);
  game.anims.push({ key, from: game[key], to, t0: Date.now(), dur });
}

function progress(game) {
  game.lastProgressAt = Date.now();
}

function giveItem(game, id, x, y) {
  if (game.inventory.has(id)) return;
  game.inventory.add(id);
  game.selectedItem = id;
  const item = ITEMS.find((i) => i.id === id);
  toast(game, '＋ ' + item.name + ' added to your inventory');
  burst(game, x, y);
  sfx.pickup();
  progress(game);
}

// --- Step 1: the four coloured books, in painting order ---------------------
export function pullBook(game, id) {
  if (game.booksDone) { say(game, 'The books have done their work. The compartment stands open.'); return; }
  if (game.pulledBooks.has(id)) { say(game, 'That book is already pulled. The shelf is listening for the next one.'); return; }
  const expected = BOOK_ORDER[game.bookProgress];
  if (id === expected) {
    game.pulledBooks.add(id);
    game.bookProgress += 1;
    sfx.bookPull();
    progress(game);
    if (game.bookProgress === BOOK_ORDER.length) {
      game.booksDone = true;
      animate(game, 'compartmentOpen', 1, 900);
      sfx.compartment();
      burst(game, 164, 430);
      say(game, 'Sun, sea, star, moon — somewhere in the shelf, a latch sighs open.', 5);
    } else {
      say(game, `A soft click inside the shelf. ${game.bookProgress} of 4 — keep following the paintings.`);
    }
  } else {
    // Wrong book: the pulled ones slide home and the sequence starts over.
    game.pulledBooks.clear();
    game.bookProgress = 0;
    game.shakeUntil = Date.now() + 380;
    sfx.bookWrong();
    say(game, 'The shelf shudders and every book slides home. The paintings hold the order — sun first.', 5);
  }
}

export function clickCompartment(game) {
  if (!game.booksDone) {
    say(game, 'A panel in the bookshelf, carved with a moon. It will not budge — yet.');
    return;
  }
  if (!game.inventory.has('key')) {
    giveItem(game, 'key', 164, 430);
    say(game, 'A brass key on red velvet. One lock in this room is waiting for it.');
  } else {
    say(game, 'Red velvet, empty now. The key is yours.');
  }
}

export function clickPaintings(game) {
  sfx.paper();
  say(game, 'Four little paintings: SUN, SEA, STAR, MOON — “the order the day ends”. Four books wear those colours.', 5.5);
}

// --- Lock 1: the desk drawer and the brass key ------------------------------
export function clickDrawer(game) {
  if (!game.drawerUnlocked) {
    if (!game.inventory.has('key')) {
      game.shakeUntil = Date.now() + 300;
      sfx.safeWrong();
      say(game, 'Locked. A brass keyhole, polished bright by use. The key is somewhere in this room.');
      return;
    }
    game.drawerUnlocked = true;
    game.usedItems.add('key');
    animate(game, 'drawerOpen', 1, 800);
    sfx.keyTurn();
    setTimeout(() => sfx.drawerSlide(), 260);
    progress(game);
    setTimeout(() => {
      giveItem(game, 'lens', 604, 516);
      game.panel = 'note';
      game.noteRead = true;
      sfx.paper();
    }, 650);
    say(game, 'The key turns like it remembers you. Inside: a magnifying glass, and a note.', 5);
    return;
  }
  if (!game.inventory.has('lens')) {
    giveItem(game, 'lens', 604, 516);
    return;
  }
  game.panel = 'note';
  game.noteRead = true;
  sfx.paper();
}

// --- The window and calendar, read through the magnifying glass -------------
export function clickWindow(game) {
  if (game.inventory.has('lens')) {
    game.panel = 'window';
    game.usedItems.add('lens');
    sfx.paper();
  } else {
    say(game, 'Sunset, rooftops, and early stars in three families. Too small to count from here — you need a lens.', 5);
  }
}

export function clickCalendar(game) {
  if (game.inventory.has('lens')) {
    game.panel = 'calendar';
    game.usedItems.add('lens');
    sfx.paper();
  } else {
    say(game, 'October. One day is circled in red ink, hard enough to tear the page: the 18th.', 5);
  }
}

// --- Lock 2: the safe's three dials, set by the star counts -----------------
export function clickSafe(game) {
  if (game.safeUnlocked) {
    if (!game.inventory.has('gear')) giveItem(game, 'gear', 948, 360);
    else say(game, 'The safe stands open and empty. Its secret is in your pocket.');
    return;
  }
  game.panel = 'dial';
  sfx.click();
}

export function turnDial(game, index, delta) {
  game.dials[index] = (game.dials[index] + delta + 10) % 10;
  game.dialFocus = index;
  sfx.dialTick();
}

export function tryOpenSafe(game) {
  if (game.dials.every((v, i) => v === SAFE_CODE[i])) {
    game.safeUnlocked = true;
    animate(game, 'safeOpen', 1, 900);
    sfx.safeClunk();
    progress(game);
    setTimeout(() => {
      game.panel = 'gear';
      giveItem(game, 'gear', 948, 360);
    }, 700);
    say(game, 'Four, seven, two. The safe door swings wide on oiled hinges.', 5);
  } else {
    game.shakeUntil = Date.now() + 380;
    sfx.safeWrong();
    say(game, 'The handle refuses. The dials want the window’s counts — three star families, left to right.', 5);
  }
}

// --- The winding gear wakes the clock and the keypad -------------------------
export function clickClock(game) {
  if (game.gearFitted) {
    say(game, 'Tick, tock. It struck seven — the hour it stopped — and the keypad woke with it.', 5);
    return;
  }
  if (!game.inventory.has('gear')) {
    say(game, 'A grandfather clock, stopped at 7:00 exactly. Through the glass, one gear is plainly missing.', 5);
    return;
  }
  game.gearFitted = true;
  game.keypadPowered = true;
  game.usedItems.add('gear');
  sfx.gearFit();
  setTimeout(() => { sfx.clockStrike(); pendulumStart(); }, 420);
  burst(game, 394, 182);
  progress(game);
  say(game, 'The gear seats with a click. The pendulum swings, the clock strikes seven — and the door keypad lights up.', 6);
}

// --- Lock 3: the door keypad --------------------------------------------------
export function clickKeypad(game) {
  if (game.escaped) return;
  if (!game.keypadPowered) {
    game.shakeUntil = Date.now() + 300;
    sfx.safeWrong();
    say(game, 'The keypad is dark. No power reaches it while the clock stands still.', 5);
    return;
  }
  game.panel = 'keypad';
  sfx.click();
}

export function pressKeypad(game, key) {
  if (key === 'C') {
    game.keypadEntry = '';
    sfx.keyBeep();
    return;
  }
  if (key === '⌫') {
    game.keypadEntry = game.keypadEntry.slice(0, -1);
    sfx.keyBeep();
    return;
  }
  if (key === 'ENTER') {
    if (game.keypadEntry === DOOR_CODE) {
      game.doorUnlocked = true;
      game.escaped = true;
      game.finishedAt = Date.now();
      game.panel = null;
      animate(game, 'doorOpen', 1, 1600);
      sfx.doorOpen();
      burst(game, 1168, 340);
      progress(game);
    } else {
      game.shakeUntil = Date.now() + 420;
      game.keypadEntry = '';
      sfx.keyWrong();
      say(game, 'A flat buzz. Hour first, then the circled day — four digits, with the leading zero.', 5);
    }
    return;
  }
  if (/^[0-9]$/.test(key) && game.keypadEntry.length < 4) {
    game.keypadEntry += key;
    sfx.keyBeep();
    if (game.keypadEntry.length === 4) {
      // A full code submits itself after a beat, like a real door lock.
      setTimeout(() => { if (game.panel === 'keypad' && game.keypadEntry.length === 4) pressKeypad(game, 'ENTER'); }, 420);
    }
  }
}

// --- Inventory selection and graded hints -------------------------------------
export function selectItem(game, id) {
  if (!game.inventory.has(id)) {
    say(game, 'An empty slot, shaped like something you have not found yet.');
    return;
  }
  game.selectedItem = game.selectedItem === id ? null : id;
  sfx.click();
  const item = ITEMS.find((i) => i.id === id);
  say(game, `${item.name} — ${item.blurb}`, 3.6);
}

export function requestHint(game) {
  const stage = stageOf(game);
  const list = HINTS[stage];
  const revealed = game.hintLevel[stage] || 0;
  const level = Math.min(revealed, list.length - 1);
  // Re-reading the last hint once every level is revealed is free: only a
  // newly revealed hint counts against the finishing rating.
  if (revealed < list.length) {
    game.hintLevel[stage] = revealed + 1;
    game.hintsUsed += 1;
  }
  game.lastProgressAt = Date.now();
  sfx.hint();
  say(game, `Hint ${level + 1}/${list.length}: ${list[level]}`, 6.5);
}

export function elapsedSeconds(game) {
  const end = game.finishedAt || Date.now();
  return Math.max(0, Math.floor((end - game.startedAt) / 1000));
}

export function ratingFor(game) {
  const secs = elapsedSeconds(game);
  if (secs <= 240 && game.hintsUsed === 0) return 'Master Clockmaker';
  if (secs <= 420 && game.hintsUsed <= 2) return 'Journeyman of the Last Hour';
  if (secs <= 720) return 'Apprentice, Escaped in Time';
  return 'Out Before Midnight';
}
