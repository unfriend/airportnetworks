# The one that got away (`soil3d`): the contract its files keep

What becomes of a sack of fertiliser: field, ground, crumb, microbe, enzyme, and back out, **in one shot without a cut**. The bar is the owner's: "at the level of quality where someone who does this
for a living would be impressed"; "I'll notice small details like if one tree or the water in the background looks fake"; in the headset at least 72 frames a second at all times, 90 the target.

What stands now is the **rough version**: every place at its true size, the whole way, the voice, the panel. The sets are stand-ins to be made good or thrown out (section 9 says what is worst).

## 1. The idea

**One atom.** We follow one atom of nitrogen, the only warm white light in the ground (the crowd of nitrate that the rain takes, 101 to 109 s, is blue and has no white heart: ours stays at the second runner). In the first half it gets away; in the last minute another one does not.

**One world, in metres.** Nothing is a "scene". The origin is the soil's surface at the foot of our plant; x right, y up, z towards you. **One plane, z = 0, is a clean spade cut**: behind it ground, before it air, so
one goes down by sinking, never by turning round. `sets/world.js` holds the places (`WORLD`) and the way (`TRIP`); the way is a pure function of `trip_at`, story seconds, so a jump gives the picture that playing gives.

**The one trick.** The dunes are 2.5 km off. In chapter 5 the view goes through the skin of the wild grass's root in among the living cells of its tip; at `MARK.graft`, with nothing but such cells all round, the place becomes the same place in a
root of our wheat (the tissue is `sets/cell.js` on both sides, so nothing changes on the screen), and the cell that divides before us is the wheat's: 42 ochre chromosomes, two of them, a pair, with one sea-green arm each (T3BL.3Ns<sup>b</sup>S, in both copies). From then on the home field lies at `WORLD.JUMP`. A set gets this from its level; whoever works with metres by hand uses `TRIP.pose(t).h` (the home field's own metres).

**Colours that mean something, and nothing else uses them**: ammonium amber, nitrite and nitrate blue, nitrous oxide lilac, the atom warm white, the borrowed piece sea green. In the night: amber who answers the fertiliser.

## 2. The places

Metres, from `sets/world.js`; a set's own unit in its `world` line.

| Place | Where | Size |
| --- | --- | --- |
| our plant `PLANT`, its ear `EAR` | [0, 0, -.045], [0, .835, -.045] | .92 tall when ripe |
| the grain `GRAIN` | [.034, .003, -.0075] | 3.2 mm |
| the 24 plots `PLOTS`, their middle `MID` | round [1.6, 0, -9.5] | 3 by 4 m, 12 rows .25 apart |
| the trench `PIT` | x -1.75 to 5, z 0 to 4.4, 1.15 deep, a way up the loose earth on the near side; its shape, colours and light are `DIG`'s (`sets/ground.js`), and so is when it is open (`DIG.open`): at day 24 it is dug in two seconds, elsewhere it goes by the width of the view | |
| the hall and its crumb `SITE` (the crumb's top) | [.030, -.042, -.0016] | hall some 11 mm wide, crumb 2 mm across |
| the archaeon `ARCH`, second runner `NEXT`, both legs `BOTH` | round SITE | 0.8 micrometres |
| the enzyme `ENZ` | on the archaeon's top | 10 nanometres |
| the root tip `TIP`, the dividing cell `CELL` | [.0271, -.0508, -.0017], 0.46 mm above its end | root 0.42 mm, cell 20 micrometres |
| the jars `JARS` | [1.625, .372, -.23], on a crate on the path between the two fed plots; there from the rise over the plots until the lights come | |
| the dunes `DUNE`, their root and cell `DROOT`, `DCELL` | [900, 0, -2300] | grass 1 m |

## 3. Time

`script.mjs` holds every word, the pauses, the way's keys, every param's moves, the sounds, the marks. `node tools/story/score.mjs soil3d` writes `timeline.json`, `text.json` (the story's part) and `sets/way.js` from it: **never edit those three by hand**. A line is timed by its real length
(`voice.json`, by the tool's `--speak`); everything else is said as "this line, so many seconds in", in the recording's seconds (`clock`). How a script is written: `tools/story/README.md`, "The script".

**No set ever types a story second.** It goes by its params, or by a name of `MARK`: cast, land, rain, melt, gone, about, clings, taken, dock, spent, drop, shed, passed, nitrate, wash, lost, gas, slip, out, fly, over, low, graft, seep, trial, days, day70, dig, jars,
night, crowd, feed, wheat, two, hang, mix, light, hair, root, stem, ear, sun seeField, seeRelay, seeCrowd (what each is: beside it in `script.mjs`). A new moment gets a new name there; the tool refuses a typed second it finds. `STOPS` are explore mode's places.

The way's own limits, which `node tools/story/score.mjs soil3d --way` checks: at most 1.25 tens a second in width, 2.4 view units a second across, 14 degrees a second of turn; a level horizon outdoors. Known excesses, all small and evenly taken: width 1.29 at 111.4 to 112.2 s, travel 2.81 at 103.3 to 104.2 s, 2.47 at 109 s and 2.40 at 142.5 s. It also checks that the speed hardly changes from one headset frame to the next (`it leaps`): when a voice line moves, two keys can end up side by side, and then the picture judders (107.9 s did, until 25 December 2026); such keys are made one. The evening-out takes 32 samples a side (`wayPath`'s `steps`), once a frame: with 12 it rippled.

## 4. A set

```js
SETS.x = function (K) {
  const { THREE } = K, set = K.newSet('x'), f = FX.of(set), L = TRIP.level(set, SETS.x.world);   // hang things in L.g, in the level's own units
  ...
  return Object.assign(set, { update(S) { if (!L.put(S)) return; ... } });   // only from S and the time: a jump gives what playing gives
};
SETS.x.world = { unit: 1e-3, at: WORLD.SITE, lw: [-.1, -.35, -6.2, -6.6] };
```

- `lw: [a, b, c, d]`: the set comes in as a view unit falls from 10^a to 10^b metres and goes from 10^c to 10^d. `when`, `near`, `away`, `both`: the head of `sets/world.js`. It comes and goes by melting, never by dimming.
- `L.w`, `L.lw` how wide the view is, `L.eye()`, `L.focus()` in the set's own units, `L.win(...)` a part's own share.
- **What nobody sees is hidden** (`e.visible`) from the width or a mark. This is what keeps the triangles down: a set that is "on" costs all of itself.
- Never name something of yours `late`, `late8`, `inTurn` or `bitsOf` (`tools/engine/slices.mjs` cuts the build there).
- **What takes over a few ms is cut.** A set's own statements and loops are, by the build. A helper of the set's is one piece until it is marked `/*cut*/`: `/*cut*/ function f(a) { .. }` or `f = /*cut*/ (a) => { .. }`, called as a
  statement of the set's own or in a loop, not from inside another arrow (`l.map(p => f(p))` runs in one go: write the loop). `FORM.join`, `grid`, `tube`, `stone`, `normals` and `order` (a sort) are cut already. `node
  tools/story/opening.mjs soil3d --steps` counts what is left (25 December 2026: 14 to 35 turns over 15 ms on a processor six times slowed, where it had been 90 to 168).
- **The seat.** Nothing nearer than 0.42 m to the seat, which is .93 of a view unit. In a headset the seat is nearer to the picture than the page's camera, so go by the seat and never by `L.eye`: `near: 1` on `FX.solid` cuts there;
  `FX.FROM` (in `vhead`, never in `head`) gives `fromSeat(foot, height)` for things that rather lie down, shrink or stay away as a whole.
- Sheets seen from both sides (leaves): `keep: true`. A set's part that melts over glass: `renderOrder` over the glass's (`root.js`, `skin`).

## 5. Files, and who owns what

| Owner | Files |
| --- | --- |
| A: field, sky, land, the seasons | `sets/field.js`, `sets/sky.js`, `sets/skyline.js`, `sets/land.js` |
| B: ground, crumbs, root, water, animals | `sets/ground.js`, `sets/crumbs.js`, `sets/root.js` |
| C: microbes, enzyme, cell, dunes | `sets/microbes.js`, `sets/enzyme.js`, `models/enzyme.mjs`, `sets/cell.js`, `sets/dunes.js` |
| D: the trial, the lights, explore mode | `sets/trial.js`, `sets/lights.js`, `sets/samples.js`, `sets/sketch.js` (these two only explore mode shows), `engine/e4_explore.js`, `sets/data.js` |
| shared: one person at a time, and say so | `script.mjs`, `sets/world.js`, `sets/look.js` (the daylight, what differs in the materials, and `crumbs`, the grain's first tile; the other tiles, `TILES` in `FXK.grain`, and the makers themselves are shared by six stories: `fxMakers`, `FXMELT` in `tools/engine/e1_head.js`), `sets/forms.js` (shapes, noise), `sets/trip.js` (what the ruler shows; the way and the ruler themselves are the engine's `wayPath`, `wayRuler`: `tools/engine/SPEC.md`, "The film layer"), `sets/atom.js`, `engine/` |

Built, never edited: `main.js`, `sets/way.js`, `timeline.json`, `text.json`'s story part, `sets/enzyme-data.js`, `program.json`, `shape.json`. The data come from `packages/soil/src/sets/` through the build (`soil/data`, `soil/sdata`).

## 6. What it may cost (Quest 3)

140,000 triangles, 16 draws, 1.6 shaded layers over the eye, one see-through layer at a time; 200,000 triangles for half a second at a hand-over. A set's `update` under 0.4 ms and without garbage; at most 5 programs a set.
**Now**: over 150,000 triangles at 11 to 17 s, 31.8 s (205,000) and 269 to 275 s; there the field takes 30,000 to 50,000, the land 9,000 (its horizon is a picture on two screens, 1,600), and the ground, stones and crumbs the rest (`tris.mjs` names who). In the air (118 to 124 s) the land takes 70,000 to 90,000 in 9 to 12 draws, over the clouds (126 s) 14,000 in 4; the clouds themselves are soft and lie over one another: three to four layers over the eye for half a second as one rises into them and as one comes out (124.6 to 125.2 s, 127.3 to 127.7 s). 131 to 136.5 s take 170,000 to 210,000 (the grass 110,000, the bared roots 40,000), 142 to 143.3 s 165,000 (sand and tissue at once). A pixel of the plots reads five or six pictures, of the woods four, of the ground round the trial and of the sand seven. By `cost.mjs` the dearest of 27 seconds of A's stretches is 6.8 ms; the dearest of C's twenty is 7.2 ms (the enzyme; the dune and the cell stay under 6.5). On a Quest 3, drawn as in full VR: 130 to 152 s 8.3 to 9.9 ms, the field 8.6 to 13.1.

## 7. How to look

One browser at a time; small pictures first. `S` is `packages/soil3d/src`, `T` is `tools/story` (every story's tools: its `README.md`).

```
node T/score.mjs soil3d [--times | --way]            after a change of words, way, marks, moves
node S/build.mjs && node tools/packages/scan.mjs      after any change; --check says whether it is in step
node T/shot.mjs soil3d --at 10,43,86 --bare              moments, and a contact sheet; --headset from the seat
node tools/engine/shot.mjs soil3d <set> --sweep param:0:1:8       one set alone
node T/film.mjs soil3d --from 140 --to 152 --bare        frame by frame: pops and flicker (report.txt, worst.jpg)
node S/tris.mjs "2,43,188"        triangles, by drawing, as a page draws them (as a headset does: cost.mjs --whose)
node T/cost.mjs soil3d --at 2,43,188        about how long an eye takes on a Quest 3
node T/seat.mjs soil3d --every 4        what comes nearest to the face
node S/test-data.mjs; node T/opening.mjs soil3d; node tools/packages/check.mjs packages/soil3d
```

The story's old `seat.mjs` sometimes said 0.00 to 0.03 m for `land/plain` or `ground/cut`: a sheet seen edge-on, where its arithmetic gave out. The shared one looks three times and wants a neighbour to agree: over the whole story, every 2 s, the nearest is 0.39 m (244 s, the land under you).

## 8. The voice

After a change of words: `node tools/story/score.mjs soil3d --speak`, `build.mjs`, `tools/packages/scan.mjs`, then `tools/voice/narrate.mjs soil3d` and `tools/voice/check.mjs soil3d` (both as in `tools/voice/README.md`), then `len` in `story.json`. Moves, marks and pictures may change without it; a line's length may not.

## 9. What is worst now

- **A**: the wheat's leaves are broad and stiff from under half a metre (21 s, 274 s) and throw no shadow on the soil; from above two kinds of drawn row overlap (`over` in `sets/field.js`), among the plants they do not, since a headset pays for it; from the air the single trees are lumps of twenty faces close to (121 to 122.5 s); the ditch beside the trial has a plain grey floor (118 s); the sun's glint on the flooded fields lies to the far right of the way we look, so they mirror sky and cloud. Never seen on a headset. How it is made: six kinds of row piece in `sets/field.js`, each tiller melting from one to the next by its distance; `LAND` in `sets/land.js` lays out the country once (a valley of rice fields, blocks of long plots at angles of their own, lanes, a road, woods, hamlets) and everything goes by it: one mesh of plots whose material draws rows, tractor lines, water and wet patches (`fields`), one round the trial (`own`), one of all that is green from the air (`green`: closed woods and single trees, in the order they come into sight, so that `update` only moves the ends of what is drawn; nothing of it is drawn from the ground), one of roofs (`built`), and a picture of the shade of all of it from one noon sun (`uMapL`); every tree's outline is torn in the material. From the ground (under 8 m) the horizon is painted at the load by `sets/skyline.js`, farm by farm from one list laid out by hand all round (`SKYLINE.near()`: `land.js` stands the same trees and houses there for the air), on a near screen (235 m) and a far one (900 m) that move past each other, with a mask for the sun's side, the lit windows and how far off each stroke is, so that every hour lights it anew; Mount Tsukuba is a mesh of its own shape behind it. **The dry country** (`steppe`) lies round `WORLD.DUNE` and is there from `MARK.over` to `MARK.graft`, the Japanese one at all other times: they change places while the sea of clouds (`sets/sky.js`: `deck`, and `puffs` round the way up and down and as towers beyond) is closed under us, and the land is not drawn at all then (`SKY.over(t)`). Its sand is the one `sets/dunes.js` paints, where they meet (318 m).
- **B**: near the brink (24 to 38 s) and as we leave the ground (117, 159, 268 s) the page draws 150,000 to 210,000 triangles in 28 to 35 draws, over what is asked for; the water in the channel and the pores is drawn by the wall's own material (aWat), so it has no body from the side; the hall's own block (`crumbs.js`) ends in the wall with a dark gap round it, and its upper edge can still look like a shelf (34 s); from closer than the root hair the hall is a haze only (`f.fog`, from 1.7e-4 m a view unit), because its crumbs' small faces show; the root's skin is all one age within a view.
  From further off than a hand (`small`) the hall is two coarser copies of itself, exchanged at .05 m a view unit. How it is made: a grid for its ground (`HALL.make`), and the crumbs that are seen from close by as heaps of small bodies of their own (`crumb`, `HEAPS`, `heap`), each crease darkened (`crease`); a body hidden by another is left out. The water in the corners is a surface of its own between two crumbs (`NECKS`). `stages`: the same points with shorter lists of faces, for where one stands then; a change of `WAY` or `TIMES` changes them by itself, but look for holes after it (`film.mjs 30 58`).
- **The atom and its molecules** (`atom.js`): bond lengths and angles are the measured ones (ammonium 1.03 Å; hydroxylamine N-O 1.45; nitrite 1.24, 115 degrees; nitrate 1.25; nitrous oxide 1.13 and 1.19), but **molecules are drawn very much larger than life**: some eight times at the enzyme, further out far more (`large`), or they could not be seen; the ruler does not hold for them. At the enzyme it becomes hydroxylamine, not nitrite (the enzyme takes only the first step); it turns to nitrite inside the closed cell, unseen. That it moves by itself, and that the enzyme draws a little closer round it (`uWork`), is staging. `EARTH.uOne` is the light it throws on earth and microbes near it.
- **C**: at 82 and 89 s the page draws some 310,000 triangles for a moment (the cell's inside and the crumb round it at once; a headset gets the coarser half); the glue over the second runners is a thin skin that shows no thickness from the side; the dunes' grass stands in clumps of three kinds only, and its other plants are few; the roots in the dune's face lie much alike, and from a metre off they are a net more than plants; the stones round the wild root end 1.6 mm from it, where the face's picture of grains takes over; from its far side the sand by the root tip is open (only the sides the way passes are drawn); the archaeon's own oxidase is not known in shape, so its bacterial kin stands in for it (said on the panel and in `README.md`). How it is made: `DEEP` in `sets/enzyme.js` (balls with their true depth; `SINK`: nothing nearer than a view unit to the seat); the shoots of the wild rye melt from kind to kind as the wheat's do; the wind has opened the dune under the tuft (`sets/dunes.js`: `bite` and `slump` shape the hollow before anything moves, so the view only goes to it; `faceG` is its damp wall, whose shader lays the thin beds, the dry crust and the trickles, with one map of the sun's shade and of the roots' nearness worked out as it is built). The sand has two bodies: a picture of real grains 6.4 mm across, drawn once in the worker (`GRIT`: every grain its mineral, facets, pits and shade), which the face wears from 10 cm down; and about 620 stones packed round the root's tip (`BED`, micrometres, shade and sunlight worked out per corner), of which the biggest carries the first runner's colony. The seep is one number, `uSeep.x`: how many micrometres the film has come from the root; skin, stones, colony and wall all go by it. `TIPS` is the root's tip, its skin of cells drawn in the shader, which draw apart where the eye goes in (`near`). `sets/cell.js`: the tissue is one bevelled box a cell, up to 750 or so chosen each frame by `part(w)` in a bowl round the view, and everything in a cell (far walls, haze, nucleus, its stage) is worked out in the shader behind the box's face; only the one that divides before us has real chromosomes (`rope`), spindle and organelles.
- **D**: the seventy days pass only by the wheat's growth and the feed going into the ground (175 to 179 s; no day is counted); the feed on the ground is a pale dust drawn far stronger than 250 kilograms of nitrogen a hectare would look, and the light on the plots of the new wheat is ours; the trench's near side and its heap are one height field, a little doughy from the seat; the fine wall and the trench's side share tone and shade (`TONE`, `SHADE` in `sets/ground.js`: change them for both, or the fine wall stands out as a square again, 162.6 s), but the side keeps its own, coarser crumbs (its `earth` settings): in the fine wall's `FACE` relief it looked too smooth; the soil profile stands in its place from the start and comes in crumb by crumb (`uCome`, the soft twin in `sets/trial.js`), since sliding it forward through the wall tore hard patches into it (118.6 s); during the trial the plots' boards hold back the leaves in front of them (`uBd` in `sets/field.js`), and a dark heart of a row sinks where the crop has a gap and begins behind the first leaves at a plot's front end; `root.skin` (7,100 triangles) is drawn unseen at the jars; in explore mode the plots a wheat or feed leaves out lose only their light and jar, not their wheat; seen lower than 18 degrees the relay's rows show the flat cards they are made of, so that view is held above them; `seat.mjs`: 0.41 m to the ground under one's feet as the trench opens (181 to 182 s). Never seen on a headset.

## 10. Explore mode

Four views, a tab each (`engine/e4_explore.js`); `X` holds their choices and is the room's state (`COLLAB_V` 2), `PX` where this device is on the way there.

- **down** stands on the story's own way (`X.way`, story seconds); the slider, the wheel, a pinch, the stick and the ladder's names all move along it, evenly in powers of ten (`LIFTS`).
- **field**, **relay**, **crowd** have a place of their own (`VIEW`), which `TRIP.own` carries: the world turns, the camera rests (`REST`), and a drag is read as a turn over the ground, held inside what looks right and keeps the seat clear. Between these three one flies; to and from **down**, and to the cell, the picture goes through dark (in AR it cuts).
- Each borrows a story second (`VIEW.<tab>.at`) for the hour and the season; what it shows otherwise is a list of params in `WANT`, eased in and out. A new thing to show is a param there, never a second way of drawing.
- `sets/samples.js`: the jars over the plots, the fireflies, the names; it reads `SAMPLES`, which `samplesStep` writes each frame. Every number is `SDATA`'s; not every measure was taken on every date, and then no jar stands there. A light has no days of its own in the data: the fireflies show its group's.
- `sets/sketch.js`: the hundred grains. Its table is ours, by eye, and the panel says so; only "less than half reaches the wheat" is known.
