// shots.js — screenshot presets. Opening the game with ?shot=cover|dial|keypad|
// escaped puts the real game into a frozen, representative state (same code,
// same room) so the maker's screenshots show the room at four moments: the
// whole workshop with two items found, the safe dials close up, the lit door
// keypad, and the open door with the escape summary. Normal play ignores this.

import { SAFE_CODE } from './config.js';

export function applyShotPreset(game, name) {
  if (!name) return false;
  // Common ground: books pulled in order, key found, drawer open, lens in hand.
  game.booksDone = true;
  game.bookProgress = 4;
  game.pulledBooks = new Set(['sun', 'sea', 'star', 'moon']);
  game.compartmentOpen = 1;
  game.inventory.add('key');
  game.usedItems.add('key');
  game.drawerUnlocked = true;
  game.drawerOpen = 1;
  game.inventory.add('lens');
  game.noteRead = true;
  game.selectedItem = 'lens';
  game.startedAt = Date.now() - 84 * 1000;
  game.clicks = 18;

  if (name === 'cover') {
    game.dials = [SAFE_CODE[0], 0, 0];
    game.bubble = {
      text: 'The note says: count the window’s three star families. The safe is listening.',
      until: Date.now() + 60000,
    };
    return true;
  }
  if (name === 'dial') {
    game.dials = [SAFE_CODE[0], SAFE_CODE[1], 0];
    game.dialFocus = 2;
    game.panel = 'dial';
    game.clicks = 26;
    return true;
  }
  if (name === 'keypad' || name === 'escaped') {
    game.dials = [...SAFE_CODE];
    game.safeUnlocked = true;
    game.safeOpen = 1;
    game.inventory.add('gear');
    game.usedItems.add('gear');
    game.usedItems.add('lens');
    game.gearFitted = true;
    game.keypadPowered = true;
    game.selectedItem = 'gear';
    game.clicks = 34;
    if (name === 'keypad') {
      game.keypadEntry = '07';
      game.panel = 'keypad';
    } else {
      game.keypadEntry = '0718';
      game.doorUnlocked = true;
      game.doorOpen = 1;
      game.escaped = true;
      game.finishedAt = game.startedAt + 187 * 1000;
      game.clicks = 41;
    }
    return true;
  }
  return false;
}
