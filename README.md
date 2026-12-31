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
- Eight animals that come to stay, each with a job: a dog who fetches, a cat who brings presents, a snail who waters the crops when nobody is looking, an otter who fishes, a bat with a candle, a very young treasure chest, a hermit crab in a teapot and a goose who fights. One walks with you, the rest live on the farm.
- Farms are kept on your account when the game runs as a Claude artifact, so you can carry on from another computer or a phone. When a farm was played in two places, you choose which version to carry on with and the other is kept.
- A roll of honour with nine boards and 37 names to go past, a mailbox with letters from the townsfolk, sixteen tricks they teach you when they like you, and parcels between friends who are not online at the same time.
- Four festivals, on day 4 of each season, when the whole town turns out in the square. Each has its own game: rolling down a hill after a cheese, weaving a pattern down a maypole in time with the band, knocking down a plank castle with a trebuchet loaded from your own fields, and a snowball war of four against four. There are ribbons, four hats that each do something, a long table to bring a dish to, fireworks after dark, and a pedlar who comes on no other day. The Master of Revels stages any of them for you out of season, for a fee.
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
| `vault` | Farms in the browser and on the account: when to save, which version is newer, what to do when two disagree |
| `roll`, `post` | The roll of honour and titles; the mailbox, friends' tricks and parcels |
| `pets` | The eight animals: their art, jobs, hearts and how each one turns up |
| `fair`, `cheese`, `maypole`, `siege`, `snowwar`, `square` | The festivals: the calendar, the stage and the prizes; the four games; the square on the day, the pedlar and what she sells |
| `audio`, `ambient` | Music, sound effects, and the living soundscape |
| `net`, `friends` | Multiplayer, trading and parties |
| `ui`, `market`, `guide`, `title` | Panels, the boards and stores, tips and arrows, the title screen |

Saves live in the browser under `hh.save.v1`, and on the player's account as well when there is one. New versions must keep reading old saves.

## Checks

These need Node and Playwright. They drive the real page with time sped up. `node tools/all.js` runs the whole set four at a time in about four minutes, and `node tools/all.js coop phone` only the ones whose names start that way. One by one:

- `node tools/play.js farm,fight,town,panels,goods,straw,tourney 1280 720` saves screenshots to `/tmp`.
- `node tools/soak.js weapons,bosses,mobs,mine,farm,save,death,raid,fish,roam,bots,goods,quests,straw,tourney,isle,lord,mass,odds` simulates every system.
- `node tools/coop.js meet,walk,look,pack,camps,social,mine,drop,fall,boss,king,raid,ring,crowd,isle,lords,pals` joins several copies of the game on a pretend network.
- `node tools/vault.js follow,old,twins,lost,bad,many,big,tail,idler,rate,both` plays one farm on several pretend devices with a slow, broken or full account. `tools/account.js` is that account.
- `node tools/post.js roll,perks,letters,nights,old,fame,parcel,rude` checks the roll of honour, letters, tricks and parcels, broken and rude ones too.
- `node tools/pets.js arrive,work,quiet,along,keep,pages` checks how every animal turns up, does its job, follows and fits on a phone.
- `node tools/moments.js play,phone,skip,again,stays,book` plays every scene with the townsfolk with every answer, on a computer and on a phone, skips them, sees them again, and tries what they leave behind.
- `node tools/fair.js cheese,pole,siege,snow,idle,square,stall,pages` plays every festival with a simple player, puts the square up and takes it down again, and tries what the pedlar sells.
- `node tools/firstrun.js` plays the guided first morning from a new game.
- `node tools/story.js sword 60` plays an hour of story and prints the pacing.
- `node tools/phone.js 390 844` checks the phone layout. Add `lists` for the tourney grounds.
- `node tools/islemap.js` draws the whole island at a chosen tide.
- `node tools/listen.js` measures how loud every scene is.
- `node tools/sheet.js people out.png 3` renders the sprite sheets.
