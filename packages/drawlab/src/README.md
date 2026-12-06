# Draw lab: the sources

A hidden test bench (`#drawlab`, the Stories screen in developer mode, or the headset bench's plan
`bench/plans/drawlab.json`): one scene for each kind of drawing the stories do, each with a ladder of counts and the ways
it can be drawn, and what each rung draws, computed from its own geometry. The brief is `SPEC.md`; the package's own notes
`../README.md`; the app's notes `docs/agents/stories.md`, "Draw lab".

```
node packages/drawlab/src/build.mjs          # writes packages/drawlab/main.js (--check: is it current?)
node tools/packages/scan.mjs                 # then the index
node packages/drawlab/src/test-lab.mjs       # the ladders, the layouts and the bench's plan checked (node only, a few seconds)
node packages/drawlab/src/page.mjs --check   # the picture page is what its generator makes (about 35 s)
node tools/bench/bench.mjs run bench/plans/drawlab.json   # the plan on the headset (about 15 minutes; by hand only)
```

## The files

- `build.mjs`: the template's build, pasting first three of ppicell's files, read by path as Protein crowds reads them
  (never copied or changed): `structs.js` (`PPI_STRUCTS`, each crowd molecule as a few coarse balls), `balls.js` (`BALLS`:
  the impostor material, the points' scale) and `crowd.js` up to its set (`CROWD`: the five kinds, their shares and
  colours); and the five crowd models' titles, credits and radii from `packages/ppicell/models/index.json` (`MOL_INFO`).
- `page.mjs`: the picture page's generator (below); `data/page.ktx2` is its output, committed.
- `sets/lab.js`: `LAB`, what the sets share: the ladders (`LADDER`, `MID`: the middle rung), each scene's controls
  (`WAYS`, `ctls`, `params`, `explore`), the seeded layouts (`spread`: a jittered grid in a seeded order, any prefix spread
  over the ball; `net`: a made-up network's layout; `NET`: its 100,000 nodes), an indexed icosphere, the chip's limits
  and formats (`caps`), the KTX2 reader in a worker (`reader`), the shaders the network parts draw with (as `NETD` on the
  nets branch draws them: `DOT_V`, `DISC_F`, `GLOW_F`, `PIC_V`, `PIC_F`, `LINE_V`, `LINE_F`, `RIB_V`, `RIB_F`), a lit
  material for solids and the bench's ball (`extent`, below). Step 10 of `docs/plan-2026-12-06.md` moves what the numbers
  keep into `tools/engine/`.
- `sets/balls.js`, `mols.js` (three sets: `molfar`, `molmid`, `molnear`), `labels.js`, `meshes.js`, `lines.js`,
  `points.js`, `pics.js`: the nine scenes. Each builds its data in its `prep`, a slice a load step (25 ms), so no step
  runs long; a rung only changes what is drawn of buffers built once at the top rung (an instance count, a draw range,
  which objects are visible), so climbing a ladder sends nothing to the graphics card but what a rung first shows.
- `engine/`: the template's, with one tab (`e4_explore.js`, `e6_panels.js`: HTML and headset twins), an 8-second story
  (`e3_story.js`) and the scene's size in a headset (`e5_xr.js`, `xrSize`).
- `test-lab.mjs`: the tables, layouts and plan, built by the story's own code in node (its header says what it checks).

## The scenes and their ladders

Every scene fills a ball of radius 1 round its middle: in a headset 1.2 m across (0.6 m a unit), its middle about 1.25 m
in front of the bench's fixed view, as the engine places any story's scene; on a page seen from 4.2 units. Every scene
draws its rung in one draw an eye unless the way it is drawn is the point (a sprite or a mesh each). What each rung draws
is on the panel, computed from the scene's geometry and the controls picked (the draws an eye, triangles, vertices,
points, bytes), and the headless contact sheet's renderer counts matched it at every scene's middle rung (three.js's
`renderer.info`, plus the background's one draw of 1,800 stars).

| Scene | Ladder | Ways | What a rung draws |
| --- | --- | --- | --- |
| Balls | 10k, 30k, **100k**, 200k, 400k | spheres of 20 triangles, of 80, impostors | 1 draw; 20 or 80 triangles a ball (100k: 2.0 or 8.0 million), or a point each |
| Molecules, far | 300, 1k, **3k**, 10k, 20k | | 1 draw; 11.9 balls a molecule on average (3k: 35,728 points) |
| Molecules, middle | 30, 100, **300**, 1k, 3k | | 5 draws (a kind each); 220 to 620 triangles a molecule (300: 99,628) |
| Molecules, near | 3, 10, **30**, 100, 300 | | 5 draws; 1,200 to 3,998 triangles a molecule (30: 55,186) |
| Labels | 10, 20, **50**, 100, 200 | a sprite each, one draw | n draws and n textures, or 1 draw from a 2,048 x 2,048 atlas (and a draw of dots) |
| Meshes | 10, 25, **50**, 100, 200 | each its own, merged, instanced | n draws or 1; 1,024 triangles a knot (50: 51,200) |
| Lines | 1k, 3k, **10k**, 30k, 60k | 1-pixel lines, ribbons; added up, opaque | 1 draw (and the nodes' 1); ribbons 2 triangles a link |
| Points | 1k, 10k, **30k**, 100k | glow, discs; the network's sizes, three times | 1 draw; a point each |
| Picture points | 1k, 3k, **10k**, 30k | compressed (KTX2), uncompressed | 1 draw a page: 1, 1, 2, 4 pages |

(**bold**: the middle rung, the contact sheet's and the plan's picture.)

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
  to depth), at the network's sizes (7 to 24 mm across in a headset, the glow 2.4 times that) or three times them.
- **Picture points**: up to 30,000 nodes, each a point drawn as an opaque square written to depth with no `discard`,
  its picture one 32 px cell of a page of 4,096 x 2,048 (8,192 thumbnails), the level of detail clamped so a thumbnail
  never takes a neighbour's texels (at most level 3, where a thumbnail is one 4 x 4 block), the point's size limited by
  the chip's largest point (`ALIASED_POINT_SIZE_RANGE`, read at load). A rung's nodes are sorted by cluster and cut into as
  few pages as hold them (1,000 and 3,000: one page; 10,000: two of 5,000; 30,000: four of 7,500), each page one draw,
  the nearest page drawn first each frame (by its middle), so the depth test spares the shading behind it. This is the
  network design's way (`docs/details-to-agree-2026-12-06.md`, lines 143 to 196).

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

## What the bench can show and what it cannot

The plan (`bench/plans/drawlab.json`, 351 steps, one job) opens the lab, enters explore mode at the fixed view, and for
each scene, way and rung sets the rung (`ctl n`), lets the placement settle (each measure waits for the headset to lie
still at least 1 s) and measures 4 s; after each scene or way it waits 1 to 3 s (while the old scene fades out; the
uncompressed pages are read when first picked). 108 measures: every rung of every ladder from the fixed view (balls
three ways, labels two, meshes three, lines four, points two at the network's sizes and two at the top rungs three times
as large, picture points two), then near views: lines at 10k and 60k (ribbons opaque and added up, lines added up), picture
points at 10k and 30k both ways, the near molecules at 100; inside views: the impostor balls at 100k, the picture points at
30k. 15 pictures: one a scene at its middle rung (balls and lines and labels and meshes and points and pictures in their
first way), and the near and inside ones.

Its time on the Quest 3, estimated from `bench.js`'s steps (an open costs its load and about 3 s; a measure its stretch, the still-check before it, at
least 1 s, and the step's progress post, about 0.3 s: about 5.5 to 6 s for a 4 s stretch; a `ctl` step its post and two
frames, about 0.4 s; a picture about 3 s; a view change about 2 s; a job's start and end about 20 s): 108 measures about
10.5 minutes, 177 `ctl` steps about 1.2, 38 waits (73 s) about 1.4, 15 pictures about 0.75, 10 views about 0.3, the
open, explore and the job's ends about 0.5: **about 15 minutes** (14 to 17 with slow frames at the top rungs, where a
measured 4 s takes as long as its frames do). Untested on the Quest until its first run.

What the bench cannot show here: how a scene looks to a person (the pictures are the left eye where the headset lies,
looking ahead: the near and inside views only move the head straight at the scene's middle); the sound (none); a
second device (the lab shares only its scene and rungs); the cost of a scene's first appearance (each first draw sends
its buffers and textures to the card: the plan waits past it, and the measures are steady state); the label script a
story runs each frame (above); comfort near ribbons and glow round the head.

## Decisions beyond the brief

- **Ways beside the asked ones**, where the stories have them: impostors beside the instanced spheres (the crowd's way),
  80-triangle spheres beside 20, an instanced draw beside the merged one, three times the points' size (size is what
  costs for points).
- **The scene is a control** (`SCENE_CTL`, the first of every scene's controls): the bench's `ctl` step reads the scene's
  controls with `ctlsOf` and sets one with `setCtl`, so a plan switches scenes with `{ "cmd": "ctl", "key": "scene",
  "value": "lines" }` and bench.js stays untouched. The story's own `ctlsOf`, `ctlValue` and `setCtl` (in
  `e4_explore.js`) take the scene control; the shared state keeps it apart (`scene`).
- **The bench's ball** (`LAB.extent`): every scene adds an object drawn by nothing (its material hidden) whose bounding
  sphere is the scene's ball of radius 1, so the near and inside views come to every scene alike, whatever its objects
  keep only in their shaders (an instanced geometry on a plain mesh is one the bench leaves out).
- **Every scene the same size in a headset** (`xrSize`): 0.6 m a unit at the default view, the engine's law nearer.
- **Explore mode does not sway** by default (`X.turn` off): the measures are of a still scene.
- **The molecules' sizes** follow from their scene's top rung (the largest reaching 0.42 of a grid cell), not from a set
  distance: so a scene's top rung fills its ball and the three scenes stand for far, middle and near by size on screen.
