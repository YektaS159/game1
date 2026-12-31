# Hearth & Halberd

A medieval farming and combat game that runs in the browser. Grow crops on your homestead, cook and brew them for strength, then go and hit things with a halberd.

Open `index.html` in any modern browser. There is nothing to install and no build step.

## What is in it

- A homestead to farm across four seasons, with animals, buildings, cooking, fishing and foraging.
- Farm goods: casks, pickling crocks, hives, smokehouses, looms and cheese presses turn what you grow into drinks, jars, honey, smoked fish, cloth and cheese. Each one is worth more and gives its own fighting bonus.
- Real-time fighting with nine weapon families: sword, battleaxe, halberd, warhammer, twin daggers, flail, bow, crossbow and staff. Each has its own habits (a bow held back flies further and harder, a dagger in the back always bites, a flail goes all the way round) and two special moves.
- A walled town, wild regions from level 1 to 32, a thirty-floor mine and scripted bosses.
- The Straw King, who walks your own fields on harvest night (day 7 of each season) or whenever you put a straw crown on a scarecrow after dark. He drops a tenth weapon family, the war scythe, which also harvests.
- The Isle of Knell, reached by boat. The tide there is real: every five minutes the sea floods the sands and drains away again, leaving wreckage, messages in bottles and buried chests. It has its own people, a garden that the sea waters, crab pots, a drowned abbey, and things that come up with the water.
- Two island bosses. The Landlord is a hermit crab with a chapel on his back who bills you for every hit and guards the eleventh weapon family, the trident, the only one you can swing while swimming. The Drowned Abbot rises when the great bell is rung at high water, with thirty-nine monks who have been waiting for the fortieth.
- Ten skills, 52 quests, daily castle orders and bounties, town raids, and computer-controlled adventurers who can join your party.
- Live multiplayer when the game runs as a Claude artifact: friends walk around in the same valley.
- Slimes that keep whatever they swallow. You can see it in there, and it falls out when the slime does.
- A guided first morning, and a full soundscape made in code.

What you grow feeds how you fight, and what you kill feeds what you grow.

## Controls

| Key | Action |
| --- | --- |
| WASD, mouse | Move, aim |
| Left click | Use what you hold |
| E or right click | Talk, open, harvest |
| Q, R | Special moves |
| Space | Dodge roll |
| F | Eat the best thing in your bag |
| G | Put on the better gear you just picked up |
| 1 to 0, wheel | Switch item |
| I, C, J, K, M | Bag, craft, quests, skills, map |
| Enter | Chat |

Touch screens get an on-screen stick and buttons. Gamepads work too.

## How it is built

Plain scripts in `js/`, loaded in order by `index.html`. They share one scope, so every top-level name must be unique.

| Files | What they do |
| --- | --- |
| `core`, `forge` | Maths, random numbers, input, saving, and the pixel drawing kit |
| `people`, `beasts`, `props` | Every character, monster, building and tree, drawn in code |
| `faces` | Portraits of the townsfolk with their moods, and what shopkeepers say over the counter |
| `data`, `tales`, `goods` | Items, monsters, people and shops; quests; farm goods and castle orders |
| `world`, `game`, `main` | The map, the rules of play, the main loop |
| `combat`, `ai`, `fx`, `render` | Weapons, monsters and bosses, effects, drawing the frame |
| `straw` | The Straw King: his art, his fight, his scythe and the nights he walks |
| `lists`, `champs`, `bout` | The tourney grounds: ring, crowd and tents; the three champions; how a bout runs, its favour, bets and prizes |
| `tide`, `isle`, `shore` | The Isle of Knell: its shape and the sea that covers it; its buildings and ruins; the crossing, swimming, and what the tide leaves behind |
| `knell`, `drowned` | The islanders, their quests, shop, recipes and letters; the creatures of the sands and the wreck |
| `landlord`, `abbot` | The island's two bosses: their art, fights, loot and what happens afterwards |
| `oddments` | Small things: what slimes swallow, and a wooden duck called the Admiral |
| `audio`, `ambient` | Music, sound effects, and the living soundscape |
| `net`, `friends` | Multiplayer, trading and parties |
| `ui`, `market`, `guide`, `title` | Panels, the boards and stores, tips and arrows, the title screen |

Saves live in the browser under `hh.save.v1`. New versions must keep reading old saves.

## Checks

These need Node and Playwright. They drive the real page with time sped up. Run them side by side, because each one opens its own browser.

- `node tools/play.js farm,fight,town,panels,goods,straw,tourney 1280 720` saves screenshots to `/tmp`.
- `node tools/soak.js weapons,bosses,mobs,mine,farm,save,death,raid,fish,roam,bots,goods,quests,straw,tourney,isle,lord,mass,odds` simulates every system.
- `node tools/coop.js meet,walk,look,pack,camps,social,mine,drop,fall,boss,king,raid,ring,crowd,isle,lords` joins several copies of the game on a pretend network.
- `node tools/firstrun.js` plays the guided first morning from a new game.
- `node tools/story.js sword 60` plays an hour of story and prints the pacing.
- `node tools/phone.js 390 844` checks the phone layout. Add `lists` for the tourney grounds.
- `node tools/islemap.js` draws the whole island at a chosen tide.
- `node tools/listen.js` measures how loud every scene is.
- `node tools/sheet.js people out.png 3` renders the sprite sheets.
