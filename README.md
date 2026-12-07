# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/faris-ecohomes/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/faris-ecohomes/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure that plays offline in a desktop browser from static
files. No network requests, no libraries — just HTML, CSS and vanilla JavaScript
with canvas-painted scenes.

## The story

Gull Rock, 23:40. The storm has killed the great lamp, and a ship is out there
in the dark. You are **Mira**, the keeper's apprentice. Light the lamp before dawn.

## How to play

- **Click the floor** to walk there. **Click a glowing hotspot** to look, take,
  talk or use it. Hovering a hotspot shows what it answers to.
- **Click an item in your satchel**, then click a hotspot to use the item there.
- **Space** (hold) reveals every hotspot label. **Arrow keys / A / D** nudge Mira.
  **Esc** deselects or advances dialogue. **1–5** select satchel slots.
- The in-game clock advances as you play; the top bar tracks puzzles solved.

## The puzzles (solved from the story, not by brute force)

1. **Warm the keeper** — Bram is too cold to think. Bring him the warm teapot
   from the table and he tells you where the matches and the oil are.
2. **Oil the lamp** — the oil can is in the tool shed; the lamp drinks oil
   before it eats flame.
3. **Clean the lens, then light it** — the keeper's logbook says soot eats
   light. Wipe the lens with the rag, then strike a match.

Bram remembers what you did: his dialogue changes once you warm him with tea.

## Scenes

- **Keeper's Cottage** — Bram, the fireplace, the drawer with the brass key.
- **Cliff Garden** — the tool shed, the old well, the lighthouse door.
- **Lantern Room** — the great lamp, its sooty lens, the keeper's logbook.

## Screenshot mode

Open the game with `?shot=late` to jump straight to the dense near-end state
(lamp oiled, lens clean, satchel full, dialogue open), `?shot=cottage`,
`?shot=garden` for those scenes, or `?shot=end` for the lamp lit and the beam
across the storm.

## Files

- `game/index.html` — the page; loads the scripts in order.
- `game/style.css` — layout and HUD styling.
- `game/js/util.js` — seeded random, gradients, texture helpers.
- `game/js/world.js` — scenes, hotspots, items, clues and dialogue lines.
- `game/js/paint.js` — painterly canvas backgrounds for the three scenes.
- `game/js/characters.js` — Mira and Bram, drawn by silhouette.
- `game/js/dialogue.js` — the dialogue panel.
- `game/js/inventory.js` — the satchel and the puzzle logic.
- `game/js/audio.js` — WebAudio sounds, generated in code.
- `game/js/input.js` — mouse and keyboard input.
- `game/js/main.js` — state, the game loop, walking, HUD, screenshot mode.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code.

## Run it

Serve `game/` with any static server (for example `python3 -m http.server`
inside `game/`) and open `index.html` in desktop Chrome. Or run the entry
program: `MAKEFUN_OUTPUT_DIR=out node main.ts`.
