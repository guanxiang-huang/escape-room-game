// config.js — every fixed fact about the room in one place: canvas size, palette,
// where each piece of furniture stands, the four coloured books, the three locks'
// answers, and the clue text. Drawing and puzzle logic read from here so the room
// the player sees and the room the logic reasons about can never drift apart.

export const VIEW = { width: 1280, height: 720 };
export const TOP_BAR_H = 56;          // title + objective + buttons
export const INVENTORY_Y = 624;       // inventory bar runs 624..720
export const FLOOR_Y = 560;           // back wall meets the floorboards

export const PALETTE = {
  wallTop: '#1d4a47', wallBottom: '#123231', wainscot: '#0e292b',
  floorLight: '#6b4a2f', floorDark: '#4a3120',
  wood: '#5d3f27', woodDark: '#3f2a19', woodLight: '#7d5836',
  brass: '#d9a84e', brassDark: '#9a722c', brassPale: '#f2d492',
  ink: '#f4e8cf', inkDim: '#cbbd9d', panel: '#142f30', panelEdge: '#d9a84e',
  sunsetTop: '#2c3e63', sunsetMid: '#b85c48', sunsetLow: '#f2a65a',
  good: '#8fd18b', bad: '#e88a7a',
};

// Furniture rectangles in canvas coordinates (x, y, w, h). One room, one frame:
// bookshelf left, grandfather clock, arched window, calendar, desk, workbench
// with the safe, and the door with its keypad on the right.
export const ROOM = {
  paintings: { x: 36, y: 64, w: 256, h: 76 },
  shelf:     { x: 36, y: 152, w: 256, h: 408 },
  compartment: { x: 52, y: 392, w: 224, h: 76 },
  clock:     { x: 320, y: 84, w: 148, h: 482 },
  clockFace: { cx: 394, cy: 182, r: 62 },
  window:    { x: 512, y: 84, w: 236, h: 292 },
  calendar:  { x: 766, y: 96, w: 92, h: 146 },
  desk:      { x: 492, y: 452, w: 320, h: 132 },
  drawer:    { x: 556, y: 476, w: 196, h: 80 },
  bench:     { x: 832, y: 452, w: 232, h: 132 },
  safe:      { x: 862, y: 270, w: 172, h: 182 },
  door:      { x: 1084, y: 96, w: 168, h: 488 },
  keypad:    { x: 1102, y: 206, w: 82, h: 134 },
};

// The clue in plain sight, part one: four little paintings hang over the shelf
// in the order the day ends — sun, sea, star, moon — and four books on the shelf
// wear the same colours. Pulling them in painting order opens the compartment.
export const BOOK_ORDER = ['sun', 'sea', 'star', 'moon'];
export const BOOKS = [
  { id: 'sun',  label: 'crimson book', color: '#b8433a', dark: '#7e2a24', x: 62 },
  { id: 'sea',  label: 'teal book',    color: '#2e8b84', dark: '#1d5c57', x: 120 },
  { id: 'star', label: 'gold book',    color: '#d9a84e', dark: '#9a722c', x: 176 },
  { id: 'moon', label: 'violet book',  color: '#7a5fa8', dark: '#52407a', x: 232 },
];
export const BOOK_ROW = { y: 238, h: 104, w: 30 };   // the coloured books' shelf

// The clue in plain sight, part two: three clusters of early stars are already
// out in the sunset window — four, seven, two, left to right. Those counts are
// the three safe dials. The note in the drawer says where to look.
export const STAR_CLUSTERS = [
  { cx: 562, cy: 138, stars: [[0, 0], [-16, 14], [14, 16], [2, 30]] },
  { cx: 632, cy: 122, stars: [[0, 0], [-20, 10], [18, 8], [-10, 26], [12, 28], [-24, 38], [22, 40]] },
  { cx: 706, cy: 140, stars: [[0, 0], [4, 26]] },
];
export const SAFE_CODE = STAR_CLUSTERS.map((c) => c.stars.length);   // [4, 7, 2]

// The clue in plain sight, part three: the grandfather clock stopped at seven
// exactly, and the calendar's 18th is circled in red. The tag tied to the
// winding gear says the door code is the stopped hour, then the circled day.
export const STOPPED_HOUR = 7;
export const CIRCLED_DAY = 18;
export const DOOR_CODE = String(STOPPED_HOUR).padStart(2, '0') + String(CIRCLED_DAY); // "0718"

export const NOTE_TEXT = [
  '“When the moon is up, count what',
  'the window keeps: three families',
  'of stars, left to right. The safe',
  'remembers them in that order.',
  '— and mind the clock. It stopped',
  'for a reason.”',
];

export const GEAR_TAG_TEXT = [
  'A brass tag is tied to the gear:',
  '“Wind me home, then the door',
  'asks two things: the hour the',
  'clock stopped, then the day',
  'someone circled.”',
];

// Objective line per stage of the chain, shown in the top bar.
export const OBJECTIVES = {
  books:  'Objective: the paintings know an order. Pull the four coloured books.',
  key:    'Objective: a brass key. Something in this room has a keyhole.',
  drawer: 'Objective: read the note, then look at the window — magnifier in hand.',
  safe:   'Objective: set the three safe dials. The window counted for you.',
  gear:   'Objective: the winding gear belongs in the grandfather clock.',
  door:   'Objective: the keypad is awake. Hour, then circled day.',
  escaped:'You are out. The evening is yours.',
};

// Three grades of hint per stage; H (or the Hint button) reveals the next one.
export const HINTS = {
  books: [
    'Four paintings, four coloured books. Colours match.',
    'Read the paintings left to right: sun, sea, star, moon.',
    'Pull crimson, teal, gold, violet — in that order.',
  ],
  key: [
    'The key is small and brass. Look for a keyhole at waist height.',
    'The desk drawer has a brass keyhole. Click the drawer.',
    'Click the desk drawer and the key turns itself.',
  ],
  drawer: [
    'The note mentions the window. What is already out in the sky?',
    'Select the magnifying glass, then click the window.',
    'Count the star clusters left to right: that is the safe code.',
  ],
  safe: [
    'Three dials, three star clusters. Left to right.',
    'The clusters hold four, seven and two stars.',
    'Set the dials to 4 – 7 – 2, then press OPEN.',
  ],
  gear: [
    'The gear is a clock part. One clock in here is missing it.',
    'Click the grandfather clock to fit the winding gear.',
    'Click the clock; it will strike the hour it stopped at.',
  ],
  door: [
    'The tag said: stopped hour, then circled day.',
    'The clock stopped at seven. The calendar circles the 18th.',
    'Type 0 7 1 8 on the keypad and press ENTER.',
  ],
  escaped: ['You are already out. Press R to play again.'],
};

export const ITEMS = [
  { id: 'key',    name: 'Brass Key',        blurb: 'Warm from the compartment. Fits one lock here.' },
  { id: 'lens',   name: 'Magnifying Glass', blurb: 'For small print and smaller stars.' },
  { id: 'gear',   name: 'Winding Gear',     blurb: 'A brass tag is tied to it with red thread.' },
];
