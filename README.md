# escape-room-game
[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/guanxiang-huang/escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/guanxiang-huang/escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

## The Clockmaker's Last Hour

A one-room escape game in a single frame. Dusk is falling on a clockmaker's
workshop, the grandfather clock has stopped at seven, and the door is locked
three ways. Everything you need is hiding in plain sight: four little
paintings over the bookshelf, three families of early stars in the sunset
window, a calendar with one day circled in red.

**The chain of locks**

1. **The brass key** — pull the four coloured books in the order the paintings
   show (*sun, sea, star, moon*) and a secret compartment opens. The key
   unlocks the desk drawer, which holds a magnifying glass and a note.
2. **The three dials** — the note sends you to the window. Count the star
   clusters, left to right, and set the safe's dials to match. Inside is the
   clock's missing winding gear, with a brass tag tied to it.
3. **The keypad** — fit the gear and the clock strikes the hour it stopped,
   waking the door keypad. The code is that stopped hour, then the circled
   day.

An inventory bar is always on screen, the current objective sits in the top
bar, every click answers with animation, sound and a line of narration, and
graded hints (H) appear only when you ask — or pulse gently once the room has
stalled. Finish for a time, click count and a clockmaker's rating.

**Controls** — mouse: click objects, drag the safe dials. Keyboard: Tab or
arrows to move between hotspots, Enter to use one, digits for the keypad,
arrows for the dials, H hint, M mute, R restart, Esc closes a panel. All art
is drawn on canvas and all sound is synthesised with WebAudio; the game loads
nothing from the network.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. `node main.ts`
(with `MAKEFUN_OUTPUT_DIR` set) assembles the submission dossier. Screenshots
in `screenshots/` are real renders; `shots.json` lists the `?shot=` presets
that reproduce them (`cover`, `dial`, `keypad`, `escaped`).

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
