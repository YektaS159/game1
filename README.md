# Hearth & Halberd

A 2D medieval pixel-art game of farming and fighting, for one player. It runs in the browser.

It is being reworked, basics first (home, town, classes, weapons, stats), before anything else is added.

## Running it

Open `index.html` in a modern browser. There is nothing to install and no build step.

## Checks

You need Node and Playwright.

- `node tools/all.js` runs every check, four at a time.
- `node tools/all.js soak phone` runs only those whose names start that way.
- `node tools/dup.js` fails if two scripts declare the same name.

## Where things are

| Path | What is there |
| --- | --- |
| `index.html` | The page, and the scripts in load order |
| `js/` | The game: plain scripts sharing one scope. All art and sound is made in code |
| `css/style.css` | The interface |
| `tools/` | Checks, screenshot scripts and contact sheets |
| `CLAUDE.md` | How it is built, and the rules to follow when changing it |

Four heroes are kept in the browser, and on the player's account where there is one. New versions must keep reading these saves (`v: 2`). What the first version saved is never touched, and cannot be opened.
