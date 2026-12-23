# The living ovary: how it is made

Eight scenes, one file each, on one look and one light. Someone who builds one scene touches `sets/<name>.js`, `models/<name>.mjs` and `data/<name>.bin`, and nothing else;
`main.js`, `program.json`, `shape.json`, `minis.js` and `packages/index.json` are written by the builds.

| File | What it is |
| --- | --- |
| `text.json` | every word: panel (`<chapter>.<line>`), voice (`.say`), labels (`lbl.`), explore mode. Numbers are `{0}`: `engine/e3_story.js`, `LINE_V`, fills them from the data |
| `timeline.json` | chapters, lines, labels, sounds, cameras and every param's changes, in story seconds; `narration` is the voice tool's |
| `sets/data.js` | what this story adds to the study's numbers (`packages/ovary/src/sets/data.js` and the first half of its `look.js`, shared as they are): `OVARY3D_DATA`, the kinds' colors, counts by age, the store, places two scenes share |
| `sets/look.js`, `lens.js`, `models.js` | the light and materials (`FX`), the page's lens (`LENS`), the reader of `data/*.bin` (`MODELS`); from The future, remade (packages/future) |
| `engine/` | `e3_story` words and lines, `e4_explore` the three tabs, `e5_xr` sizes and the seat, `e2_scene` and `e7_app` the frame with the light, the lens and the page's card |

## Work on one scene

From the top of the repository; anything that opens a browser needs Playwright.

```
node packages/ovary3d/src/models/organ.mjs                                   # make data/organ.bin, organskin.bin, organplace.bin again (about 45 s; page.mjs opens a browser)
node packages/ovary3d/src/look.mjs organ --p organ_open:1,organ_age:60 --cam face --out <file.png>    # the scene alone, no story; --sweep organ_age:20:70:6, --lens 0.25, --ar
node packages/ovary3d/src/build.mjs && node tools/packages/scan.mjs          # the story, then:
node packages/ovary3d/src/shot.mjs "58,68,300" --out <dir> --sheet 3         # the page at story seconds (--no-ui: the picture alone)
node packages/ovary3d/src/shot.mjs "58,68,300" --out <dir> --sheet 3 --seat  # from the headset's seat; --ar over a gray room; --look 90 turned left
node packages/ovary3d/src/shot.mjs --explore organ --ctl view=whole --tab years --out <dir>
node packages/ovary3d/src/film.mjs 88 97 --out <dir>                         # frame by frame: pops and flicker, worst.jpg
node packages/ovary3d/src/cost.mjs --from 46 --to 80 --every 4               # what an eye has to draw, and about how many ms on a Quest 3 (an estimate)
node packages/ovary3d/src/seat.mjs --from 88 --to 112 --every 2              # nothing nearer than 0.35 m to the seat
node packages/ovary3d/src/test-data.mjs                                      # numbers, words, model files
```

## Rules for a scene

- A set is a function of its params and the time alone; it reads no other set but through `api()` and `OVARY3D_DATA.place`. Units are its own; a view at 3.6 frames radius 1 (32 degrees high).
- Keep the params, their ranges, their meaning, the views' names and the anchors below: the timeline, the labels and explore mode name them. New ones may be added.
- Budget, one scene standing: 140,000 triangles, 16 draws, 1.6 layers of shaded surface, one see-through layer; under 200,000 triangles while two scenes hand over; about 10 shader programs; a model file under 2 MB, the package under 14 MB.
- A solid fades into the backdrop's color, not into air: an old scene in front of a new one is a dark shape. So a scene goes, then the next comes (timeline.json), but for the joins below that share a picture. Beads and small copies that come in with a set shrink by `uA` instead of darkening.
- No list, array or object made in `update` (`tools/packages/check.mjs` says where: egg, room and bench still do).
- Nothing nude, nothing of a donor, no slide's picture: everything is drawn by rules. The wording rules are the study's story's (`packages/ovary/README.md`).

## The scenes

Six numbers of a view: turn, height (degrees), distance, target x, y, z. Two views that are one picture share all six.

**egg** (chapter 1). `egg_near` 0 a rim in the dark .. 1 lit and close; `egg_cloud` 0 loose .. 1 its cells round it; `egg_far` 0 .. 1 shrunk to a point of light. Views `small` (first),
`default`, `near`, `far`. Next: `far` is the ovary's `whole`; at `egg_far` 1 the point lies at `place.egg`, in the closed ovary, and the ovary comes in round it.

**organ** (2, 7, end of 3 and 8). `organ_open` 0 closed .. 1 the front half away; `organ_tube` 0 .. 1 tube, fringe, ligament, stalk; `organ_age` 20 .. 70 years: how much of each kind, by the study's
lines, and the shrinking (to .62 of its length); `organ_store` 0 .. 1 the share of resting follicles left (1 at birth, .23 at puberty, .0007 at 51), told on the same grown ovary; what is shown is this
times the follicles' line at `organ_age`; `organ_kind_vessel`, `_macrophage`, `_albicans`, `_follicle` 0 .. 1 one kind lit, the others dim; `organ_ripe` 0 .. 1 the month's follicle at `place.ripe`;
`organ_net` 0 .. 1 threads seen through the closed skin; `organ_tags` explore mode's counts. Views `whole`, `default`, `face`, `ripe`, `fringe`, `closed`, and `rim` close along the edge, where the store fills the picture. The joins to other scenes stand in `place.view` (`sets/data.js`). Control `view` open, closed, whole.
Next: `ripe` is the room's `ripe`, the hollow as large as the room at `room_in` 0. After the room it is closed, seen at `fringe`.

**room** (3). The hall hangs in the ovary's own units, inside its ripe follicle (`place.ripe`): nothing of it grows. `room_in` 0 the ovary alone .. .64 the hall is laid over its hollow, in the hollow's color .. .86 all there .. 1 lit from behind through its wall; a page's camera goes in by itself, a headset by `xr.in`. The ovary stays on show until `room_in` is about .9; `room_thin` 0 .. 1 the wall's window; `room_tear` 0 .. 1 it opens; `room_out` 0 .. 1 the egg in its
cloud drifts out and the light fills the opening. Views `ripe`, `in` (= `default`), `hill`, `tear`, `seat`. In a headset you sit in it: 1.6 m a unit. Before: the ovary; after: light, then the ovary at `fringe`.

**mark** (3, and the last picture). `mark_gold` 0 red and collapsed .. 1 the corpus luteum; `mark_white` 0 .. 1 the scar, a third of the size; `mark_diary` 0 .. 1 the older scars light up; `mark_last` 0 .. 1 all but
the one scar gone. Views `near`, `scar`, `diary`, `last`. `api().old(i)`, `n`: where the older scars are; the people's lights start there. Next: `diary` is the people's `diary`.

**people** (4). `people_on` 0 .. 1 the lights come on, in no order; `people_ring` 0 at mark's scars .. 1 the ring; `people_pick` 0 .. 1 one slide comes forward to where the bench's clean slide lies. 255 slides
in the study's 20 age groups (`OVARY3D_DATA.groups`), clusters, not columns; none can be picked and none has an age; which piece of tissue lies on which slide is by lot. `people_walk` -1 .. 1 the ring turns past the view `arc` (the page only). Views `diary`, `ring`, `arc`, `whole`, `near`, `pick`,
`seat`. In a headset you sit in the middle, 1 m a unit; six terraces rise from 25 degrees under your eye to about 18 over it, all round. There the ring is turned over (`uBk`), so that its opening is before you: the youngest 28 degrees to
the left, the oldest 28 to the right, and the clean slide comes to you through it. The set asks `XR.on || GL.seat`; `GL.seat` is what `shot.mjs --seat`, `cost.mjs` and `seat.mjs` set, for they never turn `XR.on` on.

**bench** (5). `bench_cut` 0 .. 1 the block comes down past the blade; `bench_float` 0 .. 1 the slice on the water; `bench_on` 0 .. 1 on the glass; `bench_dye1`, `bench_dye2` 0 .. 1 blue, then pink; `bench_up` 0 .. 1
the slice stands up as the page. Views `default` (the people's `pick`), `cut`, `water`, `dye`, `up` (the page's `default`). It shows the page's own picture `young`, so the join is one picture.

**page** (5, 6, 8). 2.2 by 1.4 about the origin, bent a little toward you. `page_solid` 0 .. 1 the whole things behind it come out; `page_rings` 0 .. 1 the marks made by hand; `page_tiles` 0 .. 1 squares apart;
`page_one` 0 .. 1 one square forward; `page_votes` 0 .. 1 the first reader's colors on the squares; `page_paint` 0 .. 1 the second reader's paint; `page_net` 0 .. 1 neighbors joined; `page_young`, `page_old` which page;
`page_kind` -1 all, 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst (it jumps, never eases). Views `default`, `near`, `side`, `one`, `both`. Controls `view`, `age`. At most .85 m a unit.

**grove** (6). `grove_in` 0 .. 1 the square's numbers come in, a spark at each foot; `grove_climb` 0 .. 1 left or right, up to a bud; `grove_vote` 0 .. 1 the lights run down and the most votes color the square.
`grove_beads` 0 .. 1 the square's numbers as a string of beads over your head; `grove_kind` 0 .. 3 which kind wins (`OVARY3D_DATA.KEYS`; jumps: STEP), each with its own piece of tissue in the square (`models/grove-square.webp`, two by two).
Views `default`, `wide`, `vote`, `tree`, `crown`, `pool`, `seat`. In a headset you sit among the trees, 1 m a unit; before the page the mist is thinner and the glow narrower (`seated()`), for the lens sees only a small piece of the night. Before and after: the page's `one`, its square where the forest's stands.

### In a headset

A set may say `xr: { most, unit, seat, in, over }` (`engine/e5_xr.js`): `most` the largest it stands (metres a unit; .7 unless said), `seat` the view whose eye is where you sit, `unit` its size then, `in` how far it has
gone from the page's view to the seat, written by its own `update` (the room by `room_in`, the people by `people_ring`): so the picture before and the first one in a seat scene stand in one place, then it grows
round you; `over` 1 while its seat counts whole though the scene before is still on show with it (the hall, inside the ovary's hollow). Where a seat scene follows another without a shared picture (the forest, the bench after the people) the two never overlap in time.

## The words and the voice

`node tools/voice/narrate.mjs ovary3d` and `node tools/voice/check.mjs ovary3d` (`tools/voice/README.md`). The recording runs 1.1 times the story's time, 6:34 in all; 3.5 s of quiet after `people.b`, 4 s after the
last line. A changed line changes the times after it: move its events with it. Nothing needed another spelling for the voice (`say.json` is empty).

The card's picture, `icon.png`, is the ovary cut open: `look.mjs organ --p organ_open:1,organ_tube:0,organ_age:30 --cam "-10,10,4.1,0,.02,0" --size 512x512 --out <file.png>`, brought to 256 colors (at most
200 KB). Its station's miniature is `src/minis.js`. Both are to be made again when the ovary is.

## State

The first version, 23 December 2026: every scene is a stand-in of the right size and place, but the page's picture, the ring's places and the params are meant to stay. Not seen on a headset; the voice and the sounds not heard.
Known faults of the first version: at 93.7 s the ovary goes dark in front of the hall and is gone in one frame (`film.mjs`).
