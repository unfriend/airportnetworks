# Draw lab: the sources

A test bench on the Experiments set (since 10 December 2026; hidden before), also opened by `#drawlab` or the headset
bench's plan `bench/plans/drawlab.json`: one scene for each kind of drawing the stories do, each with a ladder of counts and the ways
it can be drawn, and what each rung draws, computed from its own geometry. The brief is `SPEC.md`; the package's own notes
`../README.md`; the app's notes `docs/agents/stories.md`, "Draw lab".

```
node packages/drawlab/src/build.mjs          # writes packages/drawlab/main.js (--check: is it current?)
node tools/packages/scan.mjs                 # then the index
node packages/drawlab/src/test-lab.mjs       # the ladders, the layouts and the bench's plan checked (node only, a few seconds)
node packages/drawlab/src/page.mjs --check   # the picture page is what its generator makes (about 35 s)
node packages/drawlab/src/plan.mjs           # writes the bench's four plans from the ladders (--check: are they current?)
node tools/bench/bench.mjs run bench/plans/drawlab.json      # the plan on the headset (three jobs, about 19 minutes; by hand only)
node tools/bench/bench.mjs run bench/plans/drawlab-ab.json   # the shared parts against the lab's own (one job, about 12 minutes; by hand only)
node tools/bench/bench.mjs run bench/plans/molc-ab.json      # MOLC's middle level after its fix, with controls (one job, about 5 minutes; by hand only)
node tools/bench/bench.mjs run bench/plans/hidden.json --hs q3u   # the hidden balls' crowds and cuts (two jobs, about 8 minutes; by hand only)
node tools/engine/test-draw.mjs              # the shared drawing parts drawlab takes (node and a page, about a minute)
```

## The files

- `build.mjs`: the template's build, pasting first three of ppicell's files, read by path as Protein crowds reads them
  (never copied or changed): `structs.js` (`PPI_STRUCTS`, each crowd molecule as a few coarse balls), `balls.js` (`BALLS`:
  the impostor material, the points' scale) and `crowd.js` up to its set (`CROWD`: the five kinds, their shares and
  colours); and the five crowd models' titles, credits and radii from `packages/ppicell/models/index.json` (`MOL_INFO`).
  Then two of Protein crowds' files the same way, for the hidden balls (below): `packages/crowds/src/sets/cull.js` (`CULL`)
  and `crowds.js` up to its set (`CROWDS`: its tile and its build, so the bed is the crowds story's own).
- `page.mjs`: the picture page's generator (below); `data/page.ktx2` is its output, committed.
- `plan.mjs`: the bench's plans' generator (below); `bench/plans/drawlab.json`, `bench/plans/drawlab-ab.json`,
  `bench/plans/molc-ab.json` and `bench/plans/hidden.json` are its output, committed (`--check`). It runs `lab.js` in node after the engine's `MATHS` and `SLICE` (read from
  `tools/engine/e1_head.js` with `parts.mjs`), as the build pastes them.
- `sets/lab.js`: `LAB`, what the sets share: the ladders (`LADDER`, `MID`: the middle rung), each scene's controls
  (`WAYS`, `ctls`, `params`, `explore`), the seeded layouts (`spread`: a jittered grid in a seeded order, any prefix spread
  over the ball; `net`: a made-up network's layout; `NET`: its 100,000 nodes), an indexed icosphere, the chip's limits
  and formats (`caps`), the KTX2 reader in a worker (`reader`), the shaders the network parts draw with (as `NETD` on the
  nets branch draws them: `DOT_V`, `DISC_F`, `GLOW_F`, `PIC_V`, `PIC_F`, `LINE_V`, `LINE_F`, `RIB_V`, `RIB_F`), a lit
  material for solids, the bench's ball (`extent`, below), `lean` (below) and `parts()` (the switch, "Switches for the
  bench"). Its seeded random numbers, shuffle, colours and slices are the engine's `MATHS` and `SLICE` since step 10.
- `sets/balls.js`, `mols.js` (three sets: `molfar`, `molmid`, `molnear`), `labels.js`, `meshes.js`, `lines.js`,
  `points.js`, `pics.js`: the nine scenes. Each builds its data in its `prep`, a slice a load step (25 ms, one budget
  for all a step does: about 26 ms at most headless, the engine's shader slices aside), so no step runs long; a rung
  only changes what is drawn of buffers built once at the top rung (an instance count, a draw range, which objects are
  visible), so climbing a ladder sends nothing to the graphics card but what a rung first shows.
- `sets/hidden.js`: the tenth scene, the hidden balls (below; its choices, `LAB.HB`, in `lab.js`, so the plan and the test
  read them without a page).
- `engine/`: the template's, its `//#use` lines taking the shared drawing parts (`e1_head.js`: `MATHS SLICE`;
  `e2_scene.js`: `molCoarse BALLD MOLC LABELD` after the molecule parts), with one tab (`e4_explore.js`, `e6_panels.js`: HTML and headset twins), an 8-second story
  (`e3_story.js`) and the scene's size in a headset (`e5_xr.js`, `xrSize`).
- `test-lab.mjs`: the tables, layouts and plan, built by the story's own code in node (its header says what it checks).

## The scenes and their ladders

Every scene fills a ball of radius 1 round its middle: in a headset 1.2 m across (0.6 m a unit), its middle about 1.25 m
in front of the bench's fixed view, as the engine places any story's scene; on a page seen from 4.2 units. Every scene
draws its rung in one draw an eye unless the way it is drawn is the point (a sprite or a mesh each). What each rung draws
is on the panel, computed from the scene's geometry and the controls picked (the draws an eye, triangles, vertices,
points, bytes), and the headless contact sheet's renderer counts matched it at every scene's middle rung (three.js's
`renderer.info`, plus the background's one draw of 1,800 stars). Every count control starts with *None* (`0`, the
default stays the first rung): the scene draws only what it draws whatever its count (the lines' nodes) on top of the
lab's own frame, so a ladder's slope and its baseline come apart.

| Scene | Ladder | Ways | What a rung draws |
| --- | --- | --- | --- |
| Balls | 10k, 30k, **100k**, 200k, 400k | spheres of 20 triangles, of 80, impostors | 1 draw; 20 or 80 triangles a ball (100k: 2.0 or 8.0 million), or a point each |
| Molecules, far | 300, 1k, **3k**, 10k, 20k | | 1 draw; 11.9 balls a molecule on average (3k: 35,728 points) |
| Molecules, middle | 30, 100, **300**, 1k, 3k | | 5 draws (a kind each); 220 to 620 triangles a molecule (300: 99,628) |
| Molecules, near | 3, 10, **30**, 100, 300 | | 5 draws; 1,200 to 3,998 triangles a molecule (30: 55,186) |
| Labels | 10, 20, **50**, 100, 200 | a sprite each, one draw | n draws and n textures, or 1 draw from a 2,048 x 2,048 atlas (and a draw of dots) |
| Meshes | 10, 25, **50**, 100, 200 | each its own, merged, instanced | n draws or 1; 1,024 triangles a knot (50: 51,200) |
| Lines | 1k, 3k, **10k**, 30k, 60k | 1-pixel lines, ribbons; added up, opaque | 1 draw (and the nodes' 1); ribbons 2 triangles a link |
| Points | 1k, 10k, **30k**, 100k | glow, discs; the network's sizes, discs as large as the glow, three times | 1 draw; a point each |
| Picture points | 1k, 3k, **10k**, 30k | compressed (KTX2), uncompressed; the network's size, three times; the level from the pixels, one a point | 1 draw a page: 1, 1, 2, 4 pages |

(**bold**: the middle rung, the contact sheet's and the plan's picture. Every ladder also has *None*, above.)

- **Balls**: up to 400,000 balls at random through the ball, a fifth of it filled at the top rung (radius 0.0075 units,
  4.5 mm in a headset, give or take a quarter). Spheres: an indexed icosphere (12 vertices and 20 triangles, or 42 and
  80; three.js r128's own repeats each corner per face) copied by the graphics card, each copy's middle, radius and colour
  an instance (`InstancedBufferGeometry`: 20 bytes a ball), lit in the shader. Impostors: ppicell's `BALLS.mat`, one
  point a ball shaded as a sphere with its true depth (`gl_FragDepth`), as Back into the cell and Protein crowds draw
  their crowds (36 bytes a ball). Both are the same balls.
- **Molecules at three distances**: the crowd's five proteins of Back into the cell (`CROWD`: tubulin, GAPDH, actin,
  calmodulin, ubiquitin at its shares and colours), each turned at random, placed on a jittered grid through the ball in
  a seeded order, to scale against each other; each scene's size from its top rung (the largest molecule reaching 0.42
  of a grid cell), so the far ones are small and the near ones large (in a headset tubulin is about 2.5 cm, 5 cm and 10 cm
  long). Far: each molecule its coarse balls (6 to 24) as impostors, all in one draw. Middle: each the low-detail
  surface of its model (`.mol`, level 2), near: the full surface (level 0), both through the engine's `molInstanced`, one
  `InstancedMesh` a kind, each copy tinted its kind's colour. The models are fetched from ppicell's package as it runs
  (`HOST.pkgUrl('ppicell', 'models/<name>.mol')`, about 320 KB for the five); one that cannot be had leaves its kind out,
  and the panel says which and why.
- **Labels**: up to 200 labels painted as the engine paints a story's (`labelPaint`'s plate, 34 px B612 in bold, 56 px
  high, on a canvas drawn on the CPU), 3 cm high in a headset, drawn on top of everything. A sprite each is
  `labelSprite`'s way (a `CanvasTexture` and a `SpriteMaterial` each, transparent, `renderOrder` 10: a draw, a texture and
  a sort each); one draw is the same labels as quads of one mesh turned to the eye in its vertex shader, reading one
  atlas of 2,048 x 2,048 (8 x 32 cells of 256 x 64). The engine's per-label script each frame (`placeLabelXR`: placing and
  sizing each label) is not run here: these labels stand still, so the numbers are the drawing's alone.
- **Meshes**: up to 200 knots (three.js's `TorusKnotGeometry`, 64 x 8 segments: 1,024 triangles, 585 vertices, indexed),
  each turned at random: each its own mesh and material (its own colour, so its own uniforms: a story's separate parts),
  all merged into one mesh (a colour a vertex, one index; the rung is its draw range), or one `InstancedMesh`.
- **Lines**: up to 60,000 links of a made-up network between its first 30,000 nodes (four in five within a cluster, in
  a random order, so every rung spreads over the whole network), with the nodes as small opaque discs (one draw). Lines
  one pixel wide (`LineSegments`, the GPU's own lines: always one pixel on a Quest) or ribbons (four vertices and six
  indices a link, turned about their own line to face the eye in the vertex shader, 3.6 mm wide in a headset); either
  added up (a soft glow across the ribbon, no depth written: the network design's links) or opaque (written to depth).
  The near and inside views are the case the brief names: a ribbon's pixels grow as the head comes near; a line's do not.
- **Points**: up to 100,000 nodes of the same network, one point each, sized by the node (most small, a few large, as
  degree is): a soft glow added up (2.4 times the node, no depth written) or opaque discs (the corners discarded, written
  to depth), at the network's sizes (7 to 24 mm across in a headset, the glow 2.4 times that), with the discs as large as
  the glow (*same*: both ways on the same pixels, so glow against disc is blending, depth and the discard alone), or
  three times the network's.
- **Picture points**: up to 30,000 nodes, each a point drawn as an opaque square written to depth with no `discard`,
  its picture one 32 px cell of a page of 4,096 x 2,048 (8,192 thumbnails), the level of detail clamped so a thumbnail
  never takes a neighbour's texels (at most level 3, where a thumbnail is one 4 x 4 block), the point's size limited by
  the chip's largest point (`ALIASED_POINT_SIZE_RANGE`, read at load). A rung's nodes are sorted by cluster and cut into as
  few pages as hold them (1,000 and 3,000: one page; 10,000: two of 5,000; 30,000: four of 7,500), each page one draw,
  the nearest page drawn first each frame (by its middle), so the depth test spares the shading behind it. This is the
  network design's way (`docs/details-to-agree-2026-12-06.md`, lines 143 to 196), 12 to 30 mm across in a headset, or
  three times that (*big*: more pixels a point, towards the chip's limit, which otherwise only the near and inside views
  reach). The level of the picture is taken as the network parts take it (`NETD` on the nets branch, the same shader):
  from the steps between neighbouring pixels, biased down past level 3; at a point's corners the 2 x 2 pixels it is
  taken from are all held to the cell's edge, have no steps, and read level 0 of the 4,096 x 2,048 page (one pixel a
  corner). *One level a point* (`LAB_EXACT`) names the level in the shader instead, from the point's size, so the cost of
  that comes apart (`textureLod`; a chip without it draws the network parts' way, and the bench's ready check fails).

## Drawn through the shared parts (step 10)

Since step 10 of `docs/plan-2026-12-06.md` (7 December 2026, `story.json` `needs` 307: the shell whose `engine.js` has
the parts) three scenes draw through the engine's shared drawing parts (`tools/engine/SPEC.md`, "The drawing parts";
`tools/packages/DRAWING.md`, "Shared drawing parts"), and keep their own drawing beside it for the A/B:

| Scene | Through the parts | The lab's own (the switch at 0) |
| --- | --- | --- |
| Balls | one `BALLD` over the same arrays (`D.ball`, `D.col`), all three ways' objects made at the load (each compiled and sent when it first draws); the way and count set on a change | `BALLS.mat` impostors, the lab's instanced icospheres |
| Molecules far, middle, near | one `MOLC` a scene (`MOL_LAB.crowd`), its level forced (`level`: far, middle or near; no sweep), its budgets wide open so a rung draws all it asks; its coarse balls ppicell's (`PPI_STRUCTS`), tinted as the lab's; a kind whose model could not be had left out of the middle and near crowds, as out of the lab's own; placed and tinted in slices (`SLICE`, the set's `idle` and `finish`) | the lab's impostors and `molInstanced` meshes |
| Molecules mixed (the far scene's control *Levels*: *All three by distance, turning*) | a second `MOLC` of the far scene's 20,000 molecules at its own levels by distance, its default budgets (`DRAW`) and 0.3 s fade, the crowd turning slowly (0.12 radians a second of story time) so molecules cross the boundaries and fade | none: the lab's own draws its far balls (the plan measures this by itself) |
| Labels, one draw | one `LABELD` of the 200 labels' own canvases on 2,048 x 2,048 pages, and a second on 1,024 x 1,024 pages (the control *Atlas pages*: the 200 over three pages, a draw each; painted and sent only once the control first asks for it, so it holds no page on the card until then), painted and sent a slice at a time, each page's labels sorted farthest first (again only when the eye moves: the bench's fixed and near views sort once, so an A/B step's arm B draws what arm A draws, the sort out of its frames); `ready()` once all asked for are on the card; each set's `dispose` frees its parts | the lab's 2,048 x 2,048 atlas and its quads |

The sprites, meshes, lines, points and picture points draw as before. The panel's line ends with which draws (*Drawn by
the shared part (BALLD).*, *(MOLC, far)*, *(LABELD)*, or *Drawn by the lab's own code.*). Not moved, because the parts draw them differently by design:
the near molecules' fade (MOLC's 0.3 s dither cross-fade is off here, `fade: 0`: every rung is one level) and the
spheres' light (BALLD shades its icospheres as impostors are shaded; the lab's are lit by its own `LIT` material).

**Switches for the bench.** `drawlab.parts` (`LAB.parts()`, read every frame through `HOST.bench.ab('drawlab.parts', 1)`):
1, the default, draws through the parts; 0 through the lab's own code. Off the bench (no `HOST.bench.ab`) it is 1. The
`ab` step (`tools/bench/SPEC.md`) flips it between stretches; both ways' objects are built at the load and stay on the
card, so a flip only shows one and hides the other (and the step's settle waits past the first frame).

**The A/B plan**, `bench/plans/drawlab-ab.json` (written by `plan.mjs`; one job of 116 steps, 12 A/B steps, 3
measures, 5 pictures; about 12 minutes estimated, untested on the Quest): one `ab` step (a 0, b 1, ABBA, 6 s a stretch,
2 s to settle) at each rung that set a part's default: balls impostors 200k, 20-triangle spheres 30k, 80-triangle 10k,
impostors 100k near and inside; far molecules 20k, middle 3k, near 100 and near 100 near; labels in one draw 200 and 200
near, and 200 on small pages, each after the ready check; then the mixed crowd of 20,000 measured by itself at the fixed
view, near and inside (a picture inside). One round each (the owner's rule: one A/B round where an effect over 1 ms is
expected; a step whose verdict stays open is run again with `--rounds 2`). What the plan does not show: the forced
scenes charge the parts' side no level work (a forced level runs no sweep), but the mixed crowd's numbers mix drawing and
level work; the first frame of a way never shown (its compile and upload) falls in the settle; the pick is not measured
(it is for sets that stand still). By hand only: `node tools/bench/bench.mjs run bench/plans/drawlab-ab.json`.

**What it found, and the MOLC plan** (7 December 2026). Its first run on a Quest 3 (job `20261207-053757-7fas`, v308)
showed no difference in eleven of twelve pairs; at the middle 3k the parts cost 11.03 ms a frame (7 missed a second, p95
12.72 ms) against the lab's own 8.35 ms, with the same 8 calls an eye, 1,004,518 triangles and script time: `MOLC` drew
every middle molecule with its fade's dithered program (a `discard`, never taken at rest), which most likely keeps the
chip from testing depth before it shades (the program is the one difference; which part of it costs is not measured apart). `MOLC` now draws molecules shown whole with `molMaterial`'s own program, the very one the
lab's `molInstanced` copies use, and only fading surfaces through the dither (`tools/packages/DRAWING.md`, "MOLC's middle
level and the discard"). `bench/plans/molc-ab.json` (written by `plan.mjs`; one job of 47 steps, 4 A/B steps, 2 measures,
2 pictures; about 5 minutes estimated, not yet run) judges it: the middle 3k A/B again, the middle 1k, far 20k and near
100 as controls, then the mixed crowd of 20,000 measured at the fixed view and near (7fas: 14.78 and 11.15 ms), a picture
near. The fix is in `engine.js` (the shell's, `tools/engine/e2_scene.js`), not in this package: the headset runs it only
from the release that carries it (`drawlab`'s fingerprint does not change; an overlay of this package does not carry it).
By hand only: `node tools/bench/bench.mjs run bench/plans/molc-ab.json`.

**Like with like** (headless, `node tools/engine/shot.mjs drawlab <set> --no-info`, the parts against the lab's own
before the move, 7 December 2026): sprites, meshes, lines, points, picture points and the middle and near molecules 0
pixels apart; impostors (30k) 27,687 pixels and far molecules 8,976, at most 1 of 255 apart (the colour bytes); labels in
one draw 7.45 % of pixels at 200 (the page's mip levels at the letters' edges; the lab's own atlas differs from the
sprites as much); the spheres of 20 and 80 triangles 28 and 19 % (the light, above). In a page the parts draw what the
lab drew: balls 200k impostors 2 calls and 201,800 points, molecules far 20k 2 calls and 237,610 points, middle 3k 6
calls and 1,004,512 triangles, near 100 6 calls and 193,964 triangles, labels 200 3 calls. After the review's fix round
(the same day), against the parts' pictures before it: balls, far, middle and near molecules 0 pixels apart; the labels
in one draw 6,344 pixels at 200 (519 at 50), only where plates overlap (each page now sorted farthest first, as the
sprites are: a near label's plate on top). The mixed crowd (20,000, from inside) drew 11 calls and 959,816 triangles
headless; the labels on 1,024 pages 4 calls (three pages and the dots).

## The picture page

`data/page.ktx2` (2,041,538 bytes) is made by `src/page.mjs` from a seed: 8,192 made-up thumbnails of 32 px, each a
gradient between two colours at its own angle with grain (so the encoder has as much to do as on photographs), a shape
in a third colour (disc, ring, square, diamond, cross or bar), a dark band along its bottom (which way up it is drawn) and
its number on the page in a 3 x 5 pixel font, so a picture says which cell it is. The app's own Basis Universal encoder
(`basis/basis_encoder.js`, run in node) makes it a KTX2 in ETC1S at quality 128 of 255, effort 1 (the network parts'
settings), perceptual, sRGB, with its 13 levels made by a box filter. The same seed and encoder give the same bytes:
`page.mjs --check` proves it (it draws the page in under a second and encodes it in about 35 s).

On the device the page is fetched once and read in a worker of its own (`basis/basis_transcoder.js`, three.js r133's, as
the studio reads its pictures) into the chip's own compressed format: ETC2 on a Quest (ETC1S's blocks are ETC1, which
ETC2 reads as it is: 4 bits a texel, 5.3 MB with its levels, as the panel counts a megabyte: 1,048,576 bytes), else ETC1, ASTC 4 x 4 (8 bits) or BC1 (a desktop's).
**The further pages are the same bytes**: up to four GPU textures made from the one page's levels, each a draw's own, so
the memory, the uploads and the texture cache's work are those of four different pages, while the pictures repeat from
page to page. Uncompressed is the same page read into RGBA (32 bits a texel, 43 MB a page with its levels, made only when
picked): the comparison the brief asks for. A chip with none of those formats, or a page or transcoder that cannot be had,
draws discs, and the panel says why. Headless Chromium (SwiftShader) took ETC2 and read the page in 57 to 64 ms (ETC2)
and 111 ms (RGBA, every level).

Only the way on show holds pages: picking the other frees them, on the graphics card and in memory, and reads its own
(the uncompressed are 43 MB a page, 171 MB for four; the compressed 21 MB). Pages read are sent to the card one a frame
(`renderer.initTexture`), whether the scene is shown or not (its `idle`), so no measured stretch takes a page's first
upload; the plan's ready check (below) waits for every page.

## What the bench can show and what it cannot

The plan (`bench/plans/drawlab.json`, written by `src/plan.mjs` from the ladders: 449 steps) opens the lab, enters
explore mode at the fixed view, and for each scene, way and rung sets the rung (`ctl n`), lets the placement settle (each
measure waits for the headset to lie still at least 1 s) and measures 4 s; after each scene or way it waits 1 to 3 s
(while the old scene fades out; the pictures of a way are read and sent to the card when first picked). A control the
scene already has at that value in the same part is not sent again. 125 measures, 17 pictures.

**Three jobs** (7 December 2026: the relay takes at most 200 steps a job, and the plan as one job was refused). Each scene
group (balls; the three molecule scenes; labels; meshes; lines; points; picture points; the end) begins with its own
`open drawlab`, `explore` and `view fixed`, so `bench.mjs run` cuts the plan there (only before an open, at most 200 steps
and 20 pictures a job): today job 1 of 190 steps (60 measures, 9 pictures: balls, molecules, labels), job 2 of 138 (43, 4:
meshes, lines, points), job 3 of 121 (22, 4: picture points, the end). An `open` of the lab already on show keeps it as
it is (`was`: `bench.js` `openStory`, tools/bench/SPEC.md 18), controls and all, and another job may have run in between, so after each
open nothing is taken as known: a scene entered then gets its count and every one of its ways set again, to what the plan
last wanted (the scene's defaults until it set one). Every job begins with the page's own report (`runJob`), so only the
first carries the plan's `report` step. `plan.mjs --check` also cuts the written plan as `run` does and checks each job
with the relay's own `parseJob`. `run` queues the three together (it posts none when the relay's queue, at most 50 waiting,
cannot take all three) and nothing keeps another job out from between them (a measuring job of another session, a
release's short run): each part opens the lab and sets every control again, so its numbers hold, but the gap between two
parts is not known. Its result is read as three jobs, each with its own record and table (`run` shows each as it ends;
`--md out.md` writes `out-<id>.md` for each; `show <id>` reads one): the plan's own `report` row is in job 1's, and every
job's record carries the page's report.

- **the lab's own frame**, nothing drawn (`empty start`, and `empty end` before the last two rungs: the same row twice,
  about a quarter of an hour apart, so any drift of the headset shows), and the lines' *None* (its nodes alone);
- **every rung of every ladder from the fixed view**: balls three ways (spheres of 80 triangles only up to 8 million
  triangles there), molecules three distances, labels two ways, meshes three, lines four, points two at the network's
  sizes, the discs as large as the glow and both three times at 30k and 100k, picture points both ways, three times at the
  top two rungs (uncompressed: 30k), one level a point at the top two;
- **near views**: balls (impostors and 20 triangles) at 100k, the near molecules at 100, labels both ways at 200, lines
  at 10k and 60k (ribbons opaque and added up, lines added up), points both ways at 100k, picture points at 10k and 30k
  both ways and one level a point at 30k; **inside**: the impostor balls at 100k, the picture points at 30k;
- **last, the heaviest rungs**: spheres of 80 triangles at 200k and 400k (16 and 32 million triangles), so a frame too
  long for the headset, or a lost session, costs no other measure.

17 pictures: one a scene at its middle rung (balls, labels, meshes, lines, points and pictures in their first way), the
near ones (molecules, labels, lines, points, picture points both ways) and the inside ones.

**The ready check**: before every picture-point measure, and once in each molecule scene, the plan sends `{ "cmd":
"ctl", "key": "ready", "value": "yes" }`. `ready` is a control of every scene (last in `ctlsOf`, never on a pane, never in
the shared state, setting it changes nothing) whose one option, *yes*, is there only while the scene's own `ready()`
says it draws what its controls ask: the picture points while the way on show has every page on the card (and the level
asked for is one the chip can name), the molecules while every model is in. Otherwise the step fails (soft) and the
job's table shows it right before the measure it spoils: a measure of discs never passes for one of pictures.

Its time on the Quest 3, estimated from `bench.js`'s steps (an open costs its load and about 3 s; a measure its
stretch, the still-check before it, at least 1 s, and the step's progress post, about 0.3 s: about 5.8 s for a 4 s
stretch; a `ctl` step its post and two frames, about 0.4 s; a wait its seconds and its post; a picture about 3 s; a view
change about 1 to 2 s; a job's start and end about 20 s): 125 measures about 12.1 minutes, 196 `ctl` steps about 1.3,
72 waits (128 s) about 2.5, 17 pictures about 0.85, 22 views about 0.55, the 8 opens, their explores and the three jobs'
ends about 1.5: **about 19 minutes** (19 to 21 with slow frames at the top rungs, where a measured 4 s takes as long as
its frames do), plus whatever runs between the jobs.
Untested on the Quest until its first run.

What every row holds besides its scene (the baseline, `empty start`): the lab's frame (explore mode's step, the sets'
`update`, the panel's signature, the background's 1,800 stars in one draw) and three.js's own walk over the scene.
That walk brings up to date only what is visible (`LAB.lean`: three.js r128 walks every object, hidden or not, and its
force flag reaches them all, so the 200 sprites and 200 meshes of a way not picked, and every scene not on show, would
cost script in every row); the labels stand still (their matrices made once). Every scene's buffers stay on the card
from their first upload on (about 50 MB, most sent at the load by the engine's `PRIME`, the balls' instances and the
labels' own pictures, about 9 MB, with their first draw; the labels' atlas is 21 MB), so every measure is taken with the
same buffers resident; only the picture pages come and go with the way picked (above).

Three things a set's `update` reads beside its params and the time, as the crowd's impostors do: the eye's place (the
picture pages' order, nearest first) and the drawn height (the points' and impostors' scale), and the picture points'
read state (pictures or discs). They change what is drawn only as the view or the load does; the scene's state is its
controls alone.

What the bench cannot show here: how a scene looks to a person (the pictures are the left eye where the headset lies,
looking ahead: the near and inside views only move the head straight at the scene's middle); the sound (none); a
second device (the lab shares only its scene and rungs); the cost of a scene's first appearance (each first draw sends
what was not sent ahead: the plan waits past it, and the measures are steady state); the label script a story runs each
frame (above); comfort near ribbons and glow round the head. **Near is inside the scene**: the bench's near view puts the
head a third of the way from where it lies to the scene's middle, about 0.42 m from it, inside the ball's 0.6 m radius
(some of the scene behind the head, nothing of it nearer than about 0.18 m in front); inside is its middle. Neither is a
view of a scene's surface from close by. So `lines-near`, 60,000 ribbons added up round the head, is mostly white: the
stress the brief names, not a fault.

## Hidden balls (plan row HB, 9 December 2026)

The cuts `tools/engine/hidden.mjs` counted headless (an id picture of each crowd's balls), drawn live for the owner to judge
in a headset, with what each costs on the device beside it, and a way to send the choice back.

**Opening it.** Its card on the Experiments set (*Draw lab: hidden balls*, since 10 December 2026) or `#drawlab`: after the
8 s title (or at *Explore*) explore mode opens on the scene *Hidden balls*, the lab's first scene since 10 December 2026
(`X.scene` in `engine/e4_explore.js`; every bench plan picks its scene by a `ctl` step after each open, so none relied on
the balls coming first; `#drawlab&explore&scene=<scene>` opens any other); on a page
straight to a look: `#drawlab&explore&scene=hidden&crowd=c100k&cut=c&view=10x&now` (any control by its key or its name).
In a headset the same panel holds every control. The scene needs WebGL 2 (it says so where there is none).

**The crowds** (one at a time; each built only when first shown, then kept), as `tools/engine/hidden.html` builds them,
the same balls, sizes and colours, each in the lab's cube of side 1.2:

- *100,000 (crowds)* and *1 million (crowds)*: Protein crowds' packed bed (`CROWDS.build`, its tile packed first, seed
  11 + n + 7), every ball's colour and crowding (ambient occlusion) its own; drawn as that story draws it before any cut:
  its 64 or 216 cells nearest the eye first, a cell's balls one point each with their true depth where its mean ball is at
  least 4 pixels across seen from the cell's nearest point (hidden.html's `planCrowds`), flat at their front further away;
  no thinning and no near meshes (hidden.html's *before*), a ball past the chip's largest point shrunk to it. Each kind's
  shadow share (`CROWDS.SHADOW`) is set to 1 before the build: it feeds only the crowds story's cell culling, never a ball,
  and its 160 slow slices are skipped.
- *Back into the cell*: ppicell's cube (`CROWD.pack`), each ball jiggled to time 0, its kind's colour, no ambient
  occlusion, every ball with its true depth, at most 256 pixels (hidden.html's `loadPpicell`), sorted into 4 x 4 x 4 cells.

**The cuts** (each switched live; the say line under the scene control tells the one on show in full):

- *Before*: as above.
- *a: outside*: only the balls some parallel view from outside sees (96 directions round the cube, an id picture of
  1,024 x 1,024 each with every ball's true depth, its pixels marking their balls in a texture of 2,048 a row, all on the
  graphics card, one direction a frame); every other ball is left out by the vertex shader. A perspective view near the
  cube sees a few balls no parallel view does: that is what to judge (headless: 17 pixels of 256,000 differ at 1x, 417 at
  10x, the 100,000 bed).
- *b1: flat*: the near balls flat at their front too (no depth of their own, so the card's early depth test works).
- *b2: meshes*: the near balls as spheres of 80 triangles (`LAB.ico(1)`, copied by the card), at most 65,536, the
  nearest; the rest as before.
- *c: GPU*: culling on the graphics card alone, each frame and each eye, nothing read back: before the frame draws, one
  off-screen render draws, for each eye with its own camera, every ball's disc at its middle's depth (the view's distance,
  into a float target of half the eye's size: *Pyramid* picks full or a quarter; each disc shrunk by half a texel's
  diagonal, so only texels it covers whole count, and never in front of what the picture shows), then a pyramid of the
  deepest of four made of it level by level by shader passes; the balls' vertex shader then takes each ball's square on
  screen, the level where it is at most two texels wide and every texel it touches there (at most 3 x 3: the same level
  and texels as `tools/engine/hidden.html`'s `deepest`, so it culls as finely as the c that `tools/engine/hidden.mjs`
  counted; its numbers can still differ a little, the first pass and the targets not being the same), and leaves out the
  ball whose nearest point lies behind the deepest value there. Both eyes are right in WebXR (three.js r128 draws each object for each eye in turn: the eye's
  pyramid, scale and size go in with that eye's draw). It needs float targets (`EXT_color_buffer_float`); without them it
  draws as before and says so. Headless, c's pictures are those of before pixel for pixel (1x and 10x, the 100,000 bed and
  the cell), and inside (10x) it drew 3,857 of the 36,714 balls in view (the cell: 1,843 of 16,984).
- *a+b1* (added the evening of 9 December 2026, after q3x's run of the plan, jobs `20261209-190946-wbha` and `-ext5`: a
  the largest saving on the million, inside 18.6 to 10.0 ms; b1 the largest GPU drop on the 100,000 bed and the cell, the
  cell inside 84 to 63 %; b2 and c out): a and b1 at once, only the outside set drawn and every ball of it flat at its
  front. Which parts a cut takes is `LAB.HB.BITS` (a, b1, b2, c as bits; `show()` in `sets/hidden.js` reads them), so each
  of the five cuts before it takes only its own part, as before, and keeps its number (`hidden_cut` 0 to 4; a+b1 is 5); the
  test proves both. It is offered, judged, measured and planned right after a and b1 (`LAB.HB.SHOWN`: before, a, b1,
  a+b1, b2, c). Headless at 10x its picture is b1's with a's few balls left out (the 100,000 bed: 454 pixels of 256,000
  differ from b1's, as a's 417 from before's; the cell: 89 against a's 98), and it drew 33,342 of the bed's balls in view
  (a 33,779, b1 36,265, before 36,714; the cell: 16,173, a 16,463, b1 16,689, before 16,984). b1's own picture, and so
  a+b1's, differs from before's nearly everywhere at 10x (each near ball a point at its front: drawn a little larger, with
  no depth of its own); that is what the verdicts judge.

**The controls**: *Crowd*; *Cut* (six chips on one line of the headset's panel: *a+b1* is the short one); *Size* (the view's distance, so that in a headset the scene is 1, 3 or 10 times the
lab's size, `xrSize`: *1x: outside*, *3x: at the edge* (in a headset the head about 0.1 m inside the near face, the
scene's middle staying 1.25 m away; on a page just outside it), *10x: inside*;
the camera flies there; the scene is placed as every scene is, `GL.rig` never past `HOST.anchor`, the free head's rules
kept); *Blink* (before and the cut on show by turns, each half a second; a+b1 too); *Pyramid* (cut c only); *Verdict on*
the cut on show (*Not yet*, *Fine*, *Visible*, *Not this*; a+b1 has its own, `v_ab1`); the buttons *Measure every cut
here* and *Send my choice*. On the headset's panel the last measure's title stands beside the buttons where it fits
(where they end is read from the buttons `flow` drew, its padding not copied), so the table of six cuts still fits under
them with the *Pyramid* row on show. While the outside set is still being found, the note names every cut that takes a's
part (*Cuts a and a+b1 wait for the outside set*, from `LAB.HB.BITS`): until then they draw without it, a+b1 as b1.

**The live line** (four times a second on the page; the headset's panel patches only its strip, once a second, never the
whole card, and not while a cut is measured or the bench holds the page): the last second's frames (median and worst ms,
missed frames at the refresh rate: the session's, or on a page the nearest common rate to the fastest frames), the
graphics card's time for the frame where `EXT_disjoint_timer_query_webgl2` is offered (else *no GPU timer*), and how many
balls were drawn: each ball the eye draws (in view, not left out) adds one to a pixel of a 256 x 256 target on the card;
the target is read into a pixel buffer (`readPixels` into a `PIXEL_PACK_BUFFER`), fenced, and read once the fence has
passed (`clientWaitSync` with no wait, then `getBufferSubData`): at most once a second, only 0.6 s after the crowd, cut,
pyramid or eye last changed (2 cm, 3 degrees), never while a cut is measured or a bench job runs. With *Blink* on it counts
the cut picked, in a frame that shows it (*... balls drawn by the cut*), never *before*'s half seconds. For b2 every
sphere counts (the card draws each). While building it says how far it is.

**Measure every cut here**: each cut in turn where you stand (blink off; in `LAB.HB.SHOWN`'s order, a+b1 after a and b1): 1.5 s to settle and until nothing builds, 4 s
whose frames and card times are summed up (median, worst, missed), then a count; a row each in the table under the
buttons (cut, median and worst ms, GPU ms, balls drawn), each row also a log line `drawlab hidden` (crowd, size, cut, the
numbers, the frames, the balls, the eye's place) into the log a note carries (`HOST.collab.log`, and a run log's event
when one records). The cut and blink go back after; pressing it again stops it.

**The choice comes back this way** (the brief's fallback, `notes.js` not changed: a story cannot write a note's own text,
but `HOST.notes.runEvent` writes an event into the run log while one records, which developer mode does by itself): the
verdicts and the chosen cut are this scene's controls, so they are in its part of the shared state
(`collab.state().ctl.hidden`: `v_a`, `v_b1`, `v_ab1`, `v_b2`, `v_c` and `pick`; `COLLAB_V` 3). *Send my choice* sets `pick` to the
cut on show and writes the line `drawlab hidden choice` (the pick, every verdict, the crowd and size, and the last table in
at most 200 characters), as each measured row writes `drawlab hidden`: into the log a note carries (`HOST.collab.log`) and,
while a run log records, as its events `drawlabhiddenchoice` and `drawlabhidden` (`HOST.notes.runEvent`). So the choice
and the table reach the cloud by themselves: `node tools/notes/notes.mjs list` names the run log (*log*, *auto*), `pull
<id>` brings its `log.json` with those events. The panel then says what was sent and *hold B or Y and say your choice*: a
spoken note is a prompt, for what the numbers cannot say, and carries the log's last lines too.

**In a shared room** (a choice, kept): every control of the scene is in its part of the shared state, the verdicts and the
pick among them, as every drawlab scene's controls are. So in a room one person's verdict overwrites another's, and one
person picking the million makes every device in the room build it. The state stays plain JSON of outcomes (no frame
times, nothing per device). `COLLAB_V` went from 1 to 2 (and to 3 with a+b1: `v_ab1` a new key, `ab1` a new value of `cut`
and `pick`) and a copy ignores a state of another `v`, so an older drawlab never takes the new keys wrongly (nor a newer one
an older state). `FORMAT` in `shared.js` is a shell file, which a package change may not touch: the release that carried
the scene bumped it for `COLLAB_V` 2 (networks-76, v358); `COLLAB_V` 3 needs the next shell release to bump it again
(AGENTS.md asks for it whenever a story's state changes shape). The other way, verdicts per device and in the log only, would need them out of
`collabState`, which takes every control of every scene.

**Built a slice at a time**: on show only (nothing while hidden), 6 ms a frame in a headset and 10 on a page (above the
engine's 1 ms: nothing is measured until it is done, and the panel says so): the crowds' own build, the cells' order (again
in slices whenever the eye's place changes it, into a spare index, swapped whole), the sending to the card (a piece of
131,072 balls a frame), the outside set (a direction a frame). One slice of Protein crowds' own build stays longer at a
million (about 20 ms headless: its generator's step, which the lab calls once a frame at least; nothing is measured
meanwhile, so it costs only a few dropped frames while building). Nothing is made a frame (kept arrays and matrices,
indexed loops).

**Walking round costs a little.** The cells' order is looked at four times a second; when the head's place changes it (a
cell nearer than another, or a cell crossing the 4-pixel line between true depth and flat), every piece's whole index is
written again in slices and then sent to the card in one frame: 4 bytes a ball, 400 KB for the 100,000 bed and 4 MB for
the million. So in a worn headset walking round the million raises the live line's worst frame now and then. The measure
and the bench wait until no order is being written (`!C.rb`), so their numbers are never hit.

**Every crowd shown stays built** until the lab closes (`dispose` frees them): switching back from the million to the
100,000 bed keeps the million in memory, about 30 MB in the page (its balls, colours, two indices, b2's copies) and about
as much on the card. A developer scene, so no freeing on the way; the page's reload frees it.

**The bench** (`bench/plans/hidden.json`, written by `src/plan.mjs`, for the second Quest 3; by hand only): each crowd
(the 100,000 bed, the cell, the million last) opened in its own part, the crowd at 1x before, a wait for its build (20,
20 and 45 s: the ready check fails at once while it builds, and marks the measure after it; the 45 s is a guess not yet
tried on a Quest: on the first run read the million's first rows, and if they say *not ready* raise its wait in
`src/plan.mjs`), then each size (1x, 3x, 10x)
and each cut (before, a, b1, a+b1, b2, c): 1.5 s, the ready check, 4 s measured, named `hidden <crowd> <cut> <size>`; the
million's b2 (up to 65,536 spheres of 80 triangles) last of all. 54 measures, 24 pictures (before and c at 1x, every cut
at 10x), 293 steps; the relay's cut makes two jobs (the bed and the cell, 193 steps and 16 pictures; the million, 100 and
8); about 9 minutes (with a+b1; 45 measures and about 8 minutes before it). The
bench's draw counts (`renderer.info`) leave c's passes out (they run in their own render before the frame's counters are
reset); its frame times and GPU rows hold them.

**Untested**: everything on a headset (both eyes' culling, the sizes and comfort, the GPU timer's presence, the frame
times, the count's read-back there). Headless Chrome (Playwright's build 1243) warns at each count after the first that
it discarded its shadow copy of the count's buffer (traced: buffer made, read into it, fenced, the fence passed, read,
fence deleted; then at the next count's fence the warning): its fast path missed the first read, which then went the slow
way, a round trip to the graphics process for 256 KB already finished, and the next fence found the old copy still held.
Reading before deleting the fence changed nothing. Whether the Quest's browser does the same is not known: if a count
there costs a frame, it shows as a worst frame once a second on the live line, never in a measure (no count while
measuring).

## Decisions beyond the brief

- **Ways beside the asked ones**, where the stories have them: impostors beside the instanced spheres (the crowd's way),
  80-triangle spheres beside 20, an instanced draw beside the merged one, three times the points' size (size is what
  costs for points).
- **The scene is a control** (`SCENE_CTL`, the first of every scene's controls): the bench's `ctl` step reads the scene's
  controls with `ctlsOf` and sets one with `setCtl`, so a plan switches scenes with `{ "cmd": "ctl", "key": "scene",
  "value": "lines" }` and bench.js stays untouched. The story's own `ctlsOf`, `ctlValue` and `setCtl` (in
  `e4_explore.js`) take the scene control; the shared state keeps it apart (`scene`). The ready check is one more such
  control (`READY`, above), and a control may name its default (`def`: the count's first rung, not *None*).
- **The bench's ball** (`LAB.extent`): every scene adds an object drawn by nothing (its material hidden) whose bounding
  sphere is the scene's ball of radius 1, so the near and inside views come to every scene alike, whatever its objects
  keep only in their shaders (an instanced geometry on a plain mesh is one the bench leaves out).
- **Every scene the same size in a headset** (`xrSize`): 0.6 m a unit at the default view, the engine's law nearer.
- **Explore mode does not sway** by default (`X.turn` off): the measures are of a still scene.
- **The molecules' sizes** follow from their scene's top rung (the largest reaching 0.42 of a grid cell), not from a set
  distance: so a scene's top rung fills its ball and the three scenes stand for far, middle and near by size on screen.
- **A cell each** (`LAB.spread`): the grid grows until its cells inside the ball hold every point, so at the top rungs
  no two molecules, labels or knots share a cell (the density stays even where the overdraw is measured).
- **The heaviest rungs last** (above), and the plan's generator committed (`src/plan.mjs`, `--check`), so a plan changed
  by hand is caught.

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The spheres' index and colour buffers each names its stretch with `clearUpdateRanges()` and `addUpdateRange()` (r187's
names for r128's `updateRange`); `blank` asks for its upload (`needsUpdate`: r128's `DataTexture` asked by itself,
r187's does not); the id pass's points get a bounding sphere of their own (r187 reads one for its sort, and their
one-number position made it NaN, a console error each frame); a fault in the count, the sending or the outside set (the
panel's *Fault:* line) is also a `console.error` naming drawlab, once while the same fault repeats. It also takes crowds' change. r128 keeps today's
behaviour through `three-compat.js`, which teaches it these names; `story.json`'s `needs` is 365.
