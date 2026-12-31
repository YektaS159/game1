# Hearth & Halberd

A 2D pixel-art browser game: farming in the spirit of Stardew Valley, fighting in the spirit of Curse of Aros. Medieval, single player, original art, names and characters. Being reworked: basics first (home, town, classes, weapons, stats), then expansion.

## How it is built
- Plain classic `<script>` files listed in `index.html`, in load order. No bundler, no modules, no libraries. All files share ONE global scope, so a top-level name may exist only once across `js/`.
- Canvas 2D for the world (16 px tiles, whole-number zoom `View.S`), HTML and `css/style.css` for the interface, WebAudio for sound. All art, music and sound is made in code. No image or audio files.
- Main globals: `G` (game state, `G.map` is the current map, `G.world` the valley), `P` (the player), `UI`, `View`, `Input`, `Snd`, `Bus` (events), `ITEMS`, `MOBS`, `NPCS`, `QUESTS`.
- Style of the code: compact, early returns, short names, a short comment that says why. Match the file you are in. New systems get a file of their own with a header comment; keep hooks in shared files to one short call.

## Rules for the game
- The page must work from a plain file and inside a sandboxed frame: no `alert`, `confirm`, `prompt`, downloads, or network requests (Google Fonts in `index.html` are the only exception). `localStorage` only inside try/catch. Sound only after a click or key.
- Mouse and keyboard, touch, and gamepad all have to work. Widths from 360 px up to 1920 px and more. No text under 13 px. Respect `reduceMotion`.
- Texts: British spelling, plain and short, dry humour welcome, no em-dashes, no emoji.
- Saves: never overwrite, delete or change the old keys `hh.save.v1`, `hh.farm.*`, `hh.sync.v1` of an existing player.

## Checks
- `node --check js/<file>.js` after every edit. `node tools/dup.js` fails if two files declare the same top-level name or a script throws while loading.
- `node tools/all.js` runs every check, four at a time. `node tools/all.js soak phone` runs only those whose name starts with one of the words. While working, run only what your change touches; run everything once at the end.
- Playwright and Chromium are installed: `require('playwright')` works from anywhere. Stop every browser and server you start. Screenshots only you look at: deviceScaleFactor 1.
- The machine has 4 cores: at most 4 heavy commands at once.

## Git
- Branch `claude/project-thread-7sulij` only. Commit as `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit`, with a plain message that says what changed for the player.
