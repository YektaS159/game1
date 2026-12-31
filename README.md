# Hearth & Halberd

A medieval farming and combat game that runs in the browser. Grow crops on your homestead, cook them for strength, then go and hit things with a halberd.

Open `index.html` in any modern browser. There is nothing to install and no build step.

## What is in it

- A homestead to farm across four seasons, with animals, buildings, cooking, fishing and foraging.
- Real-time fighting with nine weapon families: sword, battleaxe, halberd, warhammer, twin daggers, flail, bow, crossbow and staff. Each has two special moves.
- A walled town, wild regions from level 1 to 32, a thirty-floor mine and nine scripted bosses.
- Ten skills, quests, a daily notice board, town raids, and computer-controlled adventurers who can join your party.

What you grow feeds how you fight, and what you kill feeds what you grow.

## Controls

| Key | Action |
| --- | --- |
| WASD, mouse | Move, aim |
| Left click | Use what you hold |
| E or right click | Talk, open, harvest |
| Q, R | Special moves |
| Space | Dodge roll |
| 1 to 0, wheel | Switch item |
| I, C, J, K, M | Bag, craft, quests, skills, map |

Touch screens get an on-screen stick and buttons. Gamepads work too.

## How it is built

Plain scripts in `js/`, loaded in order by `index.html`. All art is drawn in code by `forge.js`, `people.js`, `beasts.js` and `props.js`, and all music and sound is synthesised in `audio.js`.

## Checks

These need Node and Playwright.

- `node tools/play.js farm,fight,town,panels` drives the real page and saves screenshots to `/tmp`.
- `node tools/soak.js weapons,bosses,mobs,mine,farm,save,death,raid,fish,roam,bots` simulates every system at high speed.
- `node tools/phone.js 390 844` checks the phone layout.
- `node tools/sheet.js people out.png 3` renders the sprite sheets.
