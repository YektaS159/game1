# Where the rework stands

Paused on 1 January 2027, 03:16 UTC. The live page still shows the old game; nothing of the rework is on it yet.

## Done, in the game on this branch
- Furniture, festivals, events and multiplayer are out.
- Home land with house and farm, the blue portal, the walk to the south gate, drawbridge, river and town.
- First menu with melee, ranged and magic, four save slots, each starting at level 1.
- Weapon button apart from the task bar, draw delay, shield for melee, mana for mages, stats page, bag, weapons locked to the class.
- New look: palette and soft outlines, ground, water, cliffs, trees, bushes, rocks, all 19 farm plants, tilled soil.

## Begun
- **People** (`js/people.js`): heads are larger, the sprite is now 40 by 48 with its foot at 20, 44. Not yet checked against the new size: portrait in the corner, figure on the stats page and the title, riding, rolling, names and health bars above heads.
- **Objects** (`tools/art/next/objects.js`): new drawings of every object, fence, fire and machine. It parses, but has never been drawn or looked at, and the game does not load it. To bring it in: move it to `js/objects.js`, load it after `flora.js`, take `PROP`, `campfire`, `torchSpr` and `fence` out of `props.js` and `MACH_ART`, `sprinkler2` and `goldturnip` out of `goods.js`, and let `propSprite` and `deco` pick a variant by place.

## Not begun
1. Monsters: new kinds (mushroom, seedling, snake, beetle, hornet) and better old ones. Grids to start from: `tools/art/second/mobs.js`.
2. Houses, keep, chapel and mill in the new style. `PROP.tiles` in the objects draft is the new roof.
3. Icons: tall plants are cut off in `ICON_ART.crop` and the seed bags.
4. Frames and bars of the interface, minimap colours, title scene, portraits.
5. Balance of the fights.
6. Checks: `node tools/all.js` has not been run in full since the four parts were put together. Then the live page (deleted script files have to go from it, and the `room` capability).

## Looking at the art
- `node tools/sheet.js props|people|beasts|trees|houses out.png 4` draws a sheet of one kind.
- `node tools/look/draw.js out.png 4 "cv => { ... }"` runs a drawing of your own with all art loaded; `"$(cat tools/look/field.txt)"` is every crop on soil, `"$(cat tools/look/icons.txt)"` every item icon.
- `node tools/look/farm.js` and `node tools/look/tour.js` take pictures in the real game (they write to `/tmp/look` and `/tmp/w`, which must exist).
