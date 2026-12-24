# The living ovary: how it is made

Eight scenes, one file each, on one look and one light. Someone who builds one scene touches `sets/<name>.js`, `models/<name>.mjs` and `data/<name>.bin`, and nothing else;
`main.js`, `program.json`, `shape.json`, `minis.js` and `packages/index.json` are written by the builds.

| File | What it is |
| --- | --- |
| `text.json` | every word: panel (`<chapter>.<line>`), voice (`.say`), labels (`lbl.`), explore mode. Numbers are `{0}`: `engine/e3_story.js`, `LINE_V`, fills them from the data |
| `timeline.json` | chapters, lines, labels, sounds, cameras and every param's changes, in story seconds; `narration` is the voice tool's |
| `sets/data.js` | what this story adds to the study's numbers (`packages/ovary/src/sets/data.js` and the first half of its `look.js`, shared as they are): `OVARY3D_DATA`, the kinds' colors, counts by age, the store, places two scenes share |
| `sets/look.js`, `lens.js`, `models.js` | the light and materials (`FX`), the page's lens (`LENS`), the reader of `data/*.bin` (`MODELS`); from The future, remade (packages/future) |
| `sets/calm.js`, `away.js` | the opening: the load in small pieces, the programs one by one (`ASK`), all of it met once unseen; work done in Workers (`AWAY`) |
| `lean.mjs`, `merge.mjs`, `shaders.mjs` | the programs' texts, made short, several woven into one, and written to `data/shaders.bin` with what each costs a headset: run `shaders.mjs` after any change to a scene's looks or the timeline |
| `engine/` | `e1_head` the story's function in brackets (below), `e3_story` words and lines, `e4_explore` the three tabs, `e5_xr` sizes and the seat, `e2_scene` and `e7_app` the frame with the light, the lens and the page's card |

## Work on one scene

From the top of the repository; anything that opens a browser needs Playwright. In a headset's picture (`--seat`, `--ar`) the small labels stand as a session shows them.

```
node packages/ovary3d/src/models/organ.mjs                                   # make data/organ.bin, organskin.bin, organplace.bin again (about 45 s; page.mjs opens a browser)
node packages/ovary3d/src/models/place.mjs                                   # pack data/place.bin (OVARY3D_PLACE: the painter's folder, below); grove.mjs the same for data/grove.bin
node packages/ovary3d/src/look.mjs organ --p organ_open:1,organ_age:60 --cam face --out <file.png>    # the scene alone, no story; --sweep organ_age:20:70:6, --lens 0.25, --ar
node packages/ovary3d/src/build.mjs && node tools/packages/scan.mjs          # the story, then:
node packages/ovary3d/src/shot.mjs "58,68,300" --out <dir> --sheet 3         # the page at story seconds (--no-ui: the picture alone)
node packages/ovary3d/src/shot.mjs "58,68,300" --out <dir> --sheet 3 --seat  # from the headset's seat, its panel in place; --ar over a plain drawn room; --look 90 turned left; --six ahead, left, right, behind, up, down
node packages/ovary3d/src/shot.mjs --explore organ --ctl view=whole --tab years --out <dir>
node packages/ovary3d/src/film.mjs 88 97 --out <dir>                         # frame by frame: pops and flicker, worst.jpg; --seat, --ar from a headset's seat
node packages/ovary3d/src/cost.mjs --from 46 --to 80 --every 4               # what an eye has to draw, and about how many ms on a Quest 3 (an estimate)
node packages/ovary3d/src/seat.mjs --from 88 --to 112 --every 2              # nothing nearer than 0.35 m to the seat
node packages/ovary3d/src/test-data.mjs                                      # numbers, words, model files
```

## Rules for a scene

- A set is a function of its params and the time alone; it reads no other set but through `api()` and `OVARY3D_DATA.place`. Units are its own; a view at 3.6 frames radius 1 (32 degrees high).
- Keep the params, their ranges, their meaning, the views' names and the anchors below: the timeline, the labels and explore mode name them. New ones may be added.
- Budget, one scene standing: 140,000 triangles, 16 draws, 1.6 layers of shaded surface, one see-through layer; under 200,000 triangles while two scenes hand over; about 10 shader programs; a model file under 2 MB, the package under 14 MB.
- A solid fades into the place behind it (`vBk`, `fxBack` in `sets/look.js`: nine numbers a color, the place's light by direction, sent by `sets/place.js` each frame), not into air. So a scene goes, then the next comes (timeline.json), but for the joins below that share a picture. Beads and small copies that come in with a set shrink by `uA` instead of darkening.
- No list, array or object made in `update` (`tools/packages/check.mjs` says where).
- Draw orders stay under 49: a headset draws the scene's small labels at 49 (`labelSprite`, `engine/e5_xr.js`) and its panel at 50, with no depth test, and anything see-through at or over them would lie on their words. (The backdrop, solid, and the page's lens are the only ones that may.)
- Where a scene goes before the next comes, a warm light fills the gap (`GLOW` in `sets/look.js`, worked out from what is on show). A set whose own way out is light says `light: 1`, or keeps the scene behind it on show as the hall does: never two flashes.
- Nothing nude, nothing of a donor, no slide's picture: everything is drawn by rules. The wording rules are the study's story's (`packages/ovary/README.md`).

## The scenes

Six numbers of a view: turn, height (degrees), distance, target x, y, z. Two views that are one picture share all six.

**egg** (chapter 1, and the last picture). `egg_near` 0 a rim in the dark .. 1 lit and close; `egg_cloud` 0 loose .. 1 its cells round it; `egg_nest` 0 the egg alone .. 1 round it, in light, the small ovary it was made in .. 2 the child
not yet born, a pale round .. 3 the womb of the child's mother (in a headset that one goes round behind you); `egg_far` 0 .. 1 shrunk to a point of light; on its way the rounds are passed again and the ovary's takes the coming ovary's size and place.
`egg_last` 1 the last picture: `egg_far` 1 is then the ovary's one white scar (organ's anchor `one`, or mark's `scar`), and on the way to 0 the light rises from it, opens into the egg and stays in it: the egg stands lit as at 6 to 12 s, a breath of gold in its middle (`uHeart`), a few gold motes round it, the old ovary small and far with its one light.
Views `small` (first), `default`, `near`, `nest`, `far`, and `end`: the last picture (`END` is the egg's place in it: chosen so that the old ovary stays whole inside the page's picture, panel and all, from 354 s on). Next: `far` is the ovary's `whole`; at `egg_far` 1 the point lies at `place.egg`, in the closed ovary, and the ovary comes in round it.

**organ** (2, 7, end of 3 and 8). `organ_open` 0 closed .. 1 the front half away; `organ_tube` 0 .. 1 tube, fringe, ligament, stalk; `organ_age` 20 .. 70 years: how much of each kind, by the study's
lines, and the shrinking (to .62 of its length); `organ_store` 0 .. 1 the share of resting follicles left (1 at birth, .23 at puberty, .0007 at 51), told on the same grown ovary; what is shown is this
times the follicles' line at `organ_age`; `organ_kind_vessel`, `_macrophage`, `_albicans`, `_follicle` 0 .. 1 one kind lit, the others dim; `organ_ripe` 0 .. 1 the month's follicle at `place.ripe`;
`organ_net` 0 .. 1 threads seen through the closed skin; `organ_tags` explore mode's counts; `organ_deep` 0 | 1 you are inside the ripe one's hollow: only the cut face is drawn. Views `whole`, `default`, `face`, `ripe`, `fringe`, `closed`, `years` (nearer, for the ages), and `rim` close along the edge, where the store fills the picture. The joins to other scenes stand in `place.view` (`sets/data.js`). Control `view` open, closed, whole.
The ripe one's egg stands where the hall's does (`place.hill`; `CROWN` in `models/organ.mjs`; `test-data.mjs` holds the two together) in every other one of the hall's own cells, read from `data/room.bin`: one egg, never two. In the three largest of the others an egg in a cloud of 190 cells (`hills` in the file) says the same, small.
A scar is painted into the tissue, not laid on it: its form is `models/organ-scar.mjs` (soft lobes round an off-center star, a few broad folds, how thick it is and its tone in one channel), and the ovary, the diary (mark) and the lit ones share it and its color. It is level with the cut or a touch sunk, thins out into the fibers, and the older it is the grayer and the more broken its edge. A follicle's wall lies in the plane of the cut: a thin uneven lining, thicker at the egg's hill, a pale line, the theca with its vessels.
Fifty years: one ramp of `organ_years` 0 .. 1 is the age from 20 to 70 (while it is over 0 it goes before `organ_age`), slow through the twenties, about 62 at two fifths of the ramp, then slower and slower (`YEARS` in `sets/organ.js`); `organ_number` 0 .. 1 the age in thin written figures at the ovary's lower right, the word small over them; `organ_doubt` 0 the macrophages the first reader sees .. 1 only as many as the second does. When the last follicle has gone nothing is dimmed any more: the pale, empty ovary is seen whole.
The ending (closed, `organ_tube` 0, age 70): `organ_lamps` 0 .. 1 dusk, and the scars one after another as lights behind the skin; `organ_one` 0 .. 1 they sink back, all but the first; `organ_lift` 0 .. 1 a gold light goes from that one to the anchor `risen`. Anchors `one` (the scar that stays), `risen`, `age`. Views `old` (the small old ovary, near), `dusk`, `after` (far and low, the light over it). In a headset, where no camera goes nearer, the old ovary grows instead (`XRO` in `sets/organ.js`, the scene's `xr`), so it stays about as wide as the young one.
Next: the page's camera goes on from `ripe` into the hollow, where the hall is. After the room it is closed, seen at `fringe`.

**room** (3). The hall hangs in the ovary's own units, inside its ripe follicle (`place.ripe`): nothing of it grows. `room_in` 0 the ovary alone .. .64 the hall is laid over its hollow, in the hollow's color .. .86 all there .. 1 lit from behind through its wall; a page's camera goes in by itself, a headset by `xr.in`.
`room_turn` 0 | 1 the hall turned about its middle so that its opening looks at the tube's mouth (a jump, the camera with it, while nothing but the hall is on show); `room_thin` 0 .. 1 the wall's window; `room_tear` 0 .. 1 it opens; `room_out` 0 .. 1 the egg's way: on its hill, .38 in the opening, 1 in the tube's mouth;
`room_go` 0 .. 1 your own way after it. One ramp, two ways: a headset's seat goes by `seatGo` (one speed, 0.93 m/s, eased at both ends; .5 is the opening) along `SEAT`, a page's camera by `pageGo`, later and faster; `room_take` 0 .. 1 the fringe folds over the egg. The ovary is on show again from the opening on and is what one sees through it: this set draws the fringe itself then, at the ovary's own mouth (`organplace` `fringe`), and hides the ovary's fringe, its closed
skin over the wound and its cells while it does (`outside()`: it knows them by the geometries `organskin` `lid`, `back`, the attribute `aLa` and the material names `fx-beads`: whoever renames one of these changes it there too). Views `in` (= `default`), `hill`, `hill2` (the same picture after the turn), `watch`, `taken`, `wound`, `seat`. In a headset you sit in it, 6.6 m to one of the ovary's units; what flies past fades by its distance from the seat (`fxSeat()`), so
a tool that measures how near things come must set `FX.u.uSeat` to the seat first (`seat.mjs` leaves it at the page's camera). Before: the ovary at `ripe`; after: the emptied follicle, seen from the side the wound is on.

**mark** (3, and the last picture). `mark_gold` 0 red and collapsed .. 1 the corpus luteum; `mark_white` 0 .. 1 the scar, a third of the size; `mark_diary` 0 .. 1 a low light goes over the cut from the new scar to the left and 14 older scars come up in it, newest to oldest; `mark_rise` 0 .. 1 a gold light lifts from each to where the people's lights begin; `mark_last` 0 .. 1 the light
draws in on the one scar where it lies, the rest of the ovary goes into the dark (the story no longer uses it: its ending is the ovary's). Views `near`, `scar`, `read` and `reads` (along the lines of scars), `diary`, `last`, `all` (explore mode's, further back). Its yellow body and scars are the model for those on the ovary and the page. `api().old(i)`, `n`: where the light of each older scar stands once it has risen (`anchors.center` for the new one's); the people's lights start there. Next: `diary` is the people's `diary`. In a headset the ovary stands nearly still while it is read (`stand` in `sets/mark.js`: its place goes against the view's way along the scars; a change of the camera lines of 128 to 137 s changes its knots too).

**place** (every scene). What is round and above you wherever a scene has no walls of its own: `place_go` 0 warm water, 1 inside the body, 2 the laboratory, 3 the reading room, 4 the night wood, 5 reading room, 6 body, 7 reading room, 8 body, 9 water;
between two numbers one turns into the other. `place_pale` 0 .. 1 the body from rose to ivory (the fifty years, the end), `place_dim` 0 .. 1 dusk in it. Two draws of one unlit program: the place on show, solid, drawn after all solid things, and the motes. In a headset one place turns into the next inside that one draw (`next`, `uEven` in `sets/place.js`: its shell eases into an even sphere, both pictures are read, the shells change over halfway), so it is never two layers; on a page, where the camera moves, the one that comes is laid over the other. A place is one picture, all round (`data/place.bin`),
painted from the seat by a small path tracer (`models/place/*.py`) and hung on a coarse shell that keeps the true distances, so near things pass before far ones as a head moves; the picture is dithered as it is shown. The reading room is as bright as the page's own light (`api().light`). A set that brings its own night says how far it has come (`set.wall`; `WALLS` in `sets/place.js`).
In AR only the motes and the light on your floor (`uSpot`) are left. On a page the shell goes along with the camera nearly all the way and is seen through a wider glass; the wood stands where its near trees do.

**people** (4, and again at 272 s). `people_on` 0 .. .1 the first slide's lamp, .1 .. 1 the others catch from it, one from the next, both ways round; `people_ring` 0 that slide stands before you, in front of the ovary .. 1 it has gone to its place and the night with the ring is there; `people_pick` 0 .. 1 the ring goes dark but for that one slide (`FOL`: any one would do,
nothing is said of it), which comes forward to where the bench's clean slide lies (the bench's `api().slide`, or `LIE`); `people_left` 0 .. 1 all goes but its lamp, .. 2 the lamp goes up into the bench's own (`BULB`), so that one light stays on between the two. **Agreed place**: the ovary's light arrives at 137.5 s where the first lamp is lit, `OVARY3D_DATA.place.lamp`, in mark's own frame.
`people_ages` 0 .. 1 a light runs round the floor from the youngest to the oldest and leaves a line and the ages 20 to 70 (the same strokes as the ovary's own age). `people_sort` 0 .. 1 mixed up, then each sails to the place its age gives it; `people_wave` -1 .. 0 the lamps go low, 0 .. 1 a light runs from the youngest round to the oldest, what it has passed is paler, the older the more; `people_give` 0 .. 1 a spark from each goes to where the ovary comes. 255 slides
in the study's 20 age groups (`OVARY3D_DATA.groups`), clusters, not columns; none can be picked and none has an age. The 64 painted pieces of tissue (`models/people-paint.mjs`) go from young to old, fewer follicles, more, smaller and paler scars; which of about the right age lies on which slide is by lot: an illustration, the panel says so. `people_walk` -1 .. 1 the ring turns past the view `arc` (the page only). Views `diary`, `ring`, `arc`, `whole`, `order` (the second time), `near`, `pick`,
`seat`. In a headset you sit in the middle, 1 m a unit; six terraces rise from 25 degrees under your eye to about 18 over it, all round (in AR no terraces: the slides stand on their own small lights, the ages lie on your floor). There the ring is turned (`SEAT`, `uTurn`), so that its opening is where the panel hangs, low on the left. The set asks `XR.on || GL.seat`; `GL.seat` is what `shot.mjs --seat`, `cost.mjs` and `seat.mjs` set, for they never turn `XR.on` on.

**grove** (6). `grove_in` 0 .. 1 the page's one square comes in and hangs among the trees; `grove_beads` 0 .. 1 its long list of numbers comes out of its face, a ribbon of small figures, a row for a tree, and parts to every tree's foot; `grove_path` 0 .. 4 the near trees, one of them at the height of your eyes with a small copy of the square: at 1, 2, 3 the light stands at a fork and both ways are lit, then one is taken, on the word (left, right, left), 4 the end that opens;
`grove_climb` 0 .. 1 all the others answer, near and far; `grove_vote` 0 .. 1 every tree's one vote falls as a colored light onto the heap of its kind on the ground (a bead a tree, `HEAP`, `PILE`), the biggest heap glows (from .66) and the square takes its color (from .86); `grove_kind` 0 .. 3 which kind wins (`OVARY3D_DATA.KEYS`; jumps: STEP), each with its own piece of tissue in the square (`models/grove-square.webp`, two by two: made by `models/grove-paint.mjs` from the page's own).
Eleven near trees of five builds (`NEAR`: those before the seat come first; a page taller than wide draws only them), bark below and glass above, grown, meshed and lit by `models/place/wood.py`; the far ones are the place's picture, and the mist is the same few lines in both (`gSky`, `gAir` in `sets/grove.js`; `sky`, `air` in `wood.py`): change one, change the other. While they come and go the trees are laid over the place behind, their depth first (three draws of the one mesh take turns: solid, depth, half there). In AR their feet go down into a low, lit mist: nothing hard stands on your own floor. How dark the night is: `OVARY3D_DATA.place.night`.
Views `default`, `first` (the page's `one`), `way`, `end`, `wide`, `square` (explore mode's), `vote`, `seat`. In a headset you sit among the trees, 1 m a unit. Before and after: the page's `one`, its square where the wood's stands.

**bench** (5). A laboratory at night, one lamp. `bench_in` 0 .. 1 the ring's one slide, upright and alone in the dark, is laid on two rods over the tray and the lamp comes on; `bench_cut` 0 .. 1 four turns of the wheel (a soft sound each, in `timeline.json`: change the ramp and its four times change), four slices in one ribbon, down the blade onto the water; `bench_float` 0 .. 1 the first comes loose and spreads flat;
`bench_on` 0 .. 1 the glass lifts it out; `bench_dye1`, `bench_dye2` 0 .. 1 blue, then pink: poured, stands, the slide is tipped, it runs off; `bench_up` 0 .. 1 the slide stands up as the page and goes to the page's own place (`STAIN().XR`: one line for both sets). Views `default`, `in`, `cut`, `water`, `dye`, `up`. Bottles: Hematoxylin, Eosin. In your own room it stands without wall, window and shelves. The slide's first place is the ring's one slide's, wherever that stands (`api().stop` of the people).

**page** (5, 6, 8). One tissue, painted by our own programs from a layout (`models/page/`): an illustration drawn from many people, no one's own ovary. In a headset it is 3.2 m wide at 2.2 m (`STAIN().XR`), about 70 degrees; the light through it is a faint breath past its rim (`pgFar`), never a lit edge. `page_solid` 0 .. 1 the page swells into the body it was cut from and every thing on it stands out by its own height,
lit from the side; the kind that is named (`page_kind`) all the way, the others by half. `page_mark` 0 .. 1 the mark's small warm light runs over the scars at one even speed; each it passes brightens and stays a little brighter. `page_net` 0 .. 1 light from one follicle to its neighbors, then theirs; `page_up` 0 .. 1 that network comes off the page and stands before it as threads.
`page_read` 0 .. 1 the one square's points turn into its list of numbers (below). `api().light` { level, color, at, wide, high }: the light it throws round it; never a field `light` on the set itself, `sets/look.js` reads that as a number. The figures in the ribbon are made up (chance numbers): they say nothing of a real square.

**The ribbon of numbers** (page, then grove). One ribbon, told by two sets. The page's: from 224.6 s the one square is read column after column, each of its points turns into a figure of light (first its own color, then rose, lilac or cream), the ribbon runs once round the square and back into it, and by 229.1 s the square is whole again. The wood's: from 231.2 s it comes out of the same square's face and goes to the trees.
The same look in both: 13 rows, single figures about 4 cm high in a headset, two figures, a point, a nought, a rest; the strokes of the figures are the same twelve pictures (`STAIN().figures`, `FIG` in `sets/grove.js`): change one, change the other. Between 229.1 and 231.2 s no figure is to be seen.

### The opening

The goal in a headset: 72 new pictures in every second, from the first one on; under 25 s the very first time (the driver makes the programs), under 9 s after that. What a story does while it loads is felt, so nothing takes a frame longer than about 4 ms (`tools/bench` tells; on a laptop a trace's thread time does, times four).

- **The story's own text.** `"aside": true` in `story.json`: the shell reads it away from the page's thread. `engine/e1_head.js` holds the whole story in brackets, for a browser reads such a function together with the file and any other only when it is first called, on the page's thread (some 40 ms on a Quest 3).
- **Work in Workers** (`sets/away.js`). `AWAY.add` / `take`: the big pictures made of numbers (the light and its bands, the grain, the egg's inside, the wall's cells). `AWAY.clerk`: a function that names nothing outside itself is asked there and answers with a promise: the files are fetched, unpacked and their pictures decoded so (`sets/models.js`), and as soon as one is in (`MODELS.when`) the hall's vessels and the page's solid things are worked out of it. Without a Worker the page does the same, a bit a call.
- **Sets in pieces.** `SETS.egg = calmParts(function* (K) { ... yield; ... })`: the load goes on at a `yield` in the next turn if this one is used up. A new shape of some size stands between two of them.
- **The programs.** The dearest part. `data/shaders.bin` comes first and holds all the texts; they are asked for one at a time from the first second on, with quiet frames between, so that no second loses more than its share (`askMay`). What one costs is what is written in it: about 5.5 ms for every hundred operations of its corners and 4.8 of its pixels, a loop's inside counted once (`lean.mjs`).
  So: a repeated function in a loop whose end is a uniform (`uThree`, `uFour` are always 3 and 4; a driver unrolls a number), one `fxFin` in the last line and not one on each branch, work that is the same for a whole copy done here and sent as an attribute (the fringe's bows, `take.bows`). `node packages/ovary3d/src/shaders.mjs --list` tells the price of each; none over 110 ms.
- **All of it met once.** `loadLabels` draws the small labels, `loadPanels` the two panels, `loadThrough` goes through the story's moments at which something is drawn for the first time, unseen (`at` in the file), so that no scene costs a frame when it comes.

### The places' painter

`models/place/` is Python (numba, numpy, scipy, Pillow, embreex; in an environment of its own, outside the repository): `trace.py` the path tracer, `scenes.py` water, laboratory and reading room, `body.py` the inside of the body (the broad ligament and three veils hung as cloth, the womb's dome, a loop of bowel, the side wall's vessels under their lining), `wood.py` the wood, `shell.py` the coarse shell, `place.py` runs them. No picture or shape in it comes from outside.
`python place.py <folder> body --w 2560 --spp 12 --turns 3` paints one (3 to 8 minutes, the body 25; the same again where it says so), `python wood.py <folder>` grows the near trees, `python place.py <folder> --pack` fits the shells and packs the pictures; then `OVARY3D_PLACE=<folder>` with `models/place.mjs` and `models/grove.mjs`.

### In a headset

A set may say `xr: { at, big, most, unit, seat, in, over }` (`engine/e5_xr.js`; what it leaves out comes from `place.xr`): `at` where its middle stands from your head (metres), `big` how much larger than on the page, `most` the largest it stands (metres a unit), `seat` the view whose eye is where you sit, `unit` its size then, `in` how far it has
gone from the page's view to the seat, written by its own `update` (the room by `room_in`, the people by `people_ring`): so the picture before and the first one in a seat scene stand in one place, then it grows
round you; `over` 1 while its seat counts whole though the scene before is still on show with it (the hall, inside the ovary's hollow). Where a seat scene follows another without a shared picture (the forest, the bench after the people) the two never overlap in time. The ovary and the page, the page and the ring, the ring and the ovary share no picture and do overlap for a moment: each stands at its own place then, in its own view (`XR_APART`, `xrApart`), and the ring's sparks fly to where the ovary will stand (`api().to`).

The panel hangs low on the left, turned to you, clear of the thing on show (`xrPanelLow`, `engine/e5_xr.js`). It holds the chapter's name and the two or three lines of now: a line that belongs with the one before it stands with it, the next thought takes their place (`partsOf`, `engine/e6_panels.js`), on the page's card too. The page's card is as tall as what is said, and its text moves up where the window is low (`cardFit`, `engine/e7_app.js`).

### Explore mode

It opens on the tab that goes with what the story shows (`exploreFrom`, `engine/e4_explore.js`): egg, hall and scar on One month at their own stage, the ovary on Fifty years at its age, page and forest on The page; from the people the ovary comes, from the bench the page.
The store's three moments bring the ovary of their own age. A scene may have its own view here (`viewNow`), and sways as far as `SWAY` lets it.

## The words and the voice

`node tools/voice/narrate.mjs ovary3d` and `node tools/voice/check.mjs ovary3d` (`tools/voice/README.md`). The recording runs 1.1 times the story's time, 6:34 in all; 3.5 s of quiet after `people.b`, 4 s after the
last line. A changed line changes the times after it: move its events with it. Nothing needed another spelling for the voice (`say.json` is empty).

The card's picture, `icon.png`, is the ovary cut open: `look.mjs organ --p organ_open:1,organ_tube:0,organ_age:30,organ_ripe:0.45 --cam "-10,10,3.2,0,.05,0" --size 512x512 --out <file.png>`, brought to 256 colors (at most
200 KB). Its station's miniature is `src/minis.js`. Both are to be made again when the ovary is.

## State

24 December 2026, the second pass's places, ring, wood and staging. By count (`cost.mjs`, an estimate, not a measurement) the moments looked at lie at 6.2 ms of 11.1 or under; the wood coming in or going counts 173,000 triangles, since it is drawn twice then. Pictures of the places 264 kB, the near trees 1.5 MB.
Nothing of the wood nearer than 0.8 m to the seat (`seat.mjs`). Not seen on a headset; the voice and the sounds not heard.
Known faults: a solid thing that comes in hides what is behind it at once (it fades out of the place's own light, not through): so a page and an ovary hand over within a tenth of a second and never lie over each other for longer; at 111 s the way out of the hall is plain light for about half a second; at 164.6 s the slide that comes forward is seen edge-on from the seat, a bright bar for a moment.
