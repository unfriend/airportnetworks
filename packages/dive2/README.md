# All the way in: new look (dive2, a working copy on the Experiments set)

**What this is.** The Cloud Forest redo's working copy of *All the way in* (`packages/dive/`): the Cloud Forest test scene,
plan row CF. The same story under its own key, to be redone scale by scale at the fidelity of the Cloud Forest vivarium,
as the plan says: `docs/history/cloud-forest-dive-plan-2026-12-21.md` (its section 6 holds the stages; this copy is stage
2a). **`dive` stays as it is** beside it: nothing here reads or changes dive's files, and dive's own tests, tables and
bench rows are untouched. *All the way in: new look* is a working title; the owner names the story at its release.

- **Stage 2a (21 December 2026)**: dive's `src/` copied whole, with dive's recording (`audio/narration.mp3`) and its
  timing map (`NARRATION_SYNC`, `src/engine/e3_story.js`) unchanged, so dive2 shows the same Z at the same second as dive
  and every picture and headset run compares the two second for second. In the harness dive2's pictures are dive's, pixel
  for pixel (t 40, 100 and 175: 0 pixels differ). Two switches for the bench came with it, both off by default:
  `dive2.noise` and `dive2.fill` ("Switches for the bench", below).
- **Renamed from dive**: the key (`story.json`; `HOST.register` and `KEY` come from it at the build), the title, the
  bench's switches (every `dive.*` is `dive2.*`), this device's Around you choice (`localStorage` `dive2.around`), the
  page's slideshow-row mark, the paths in the sources and these notes (`packages/dive2/`), the own test
  (`src/test-dive2.mjs`) and the harness's private bundle (`/dive2-private-bundle.js`). The code's own names (`DIVE`,
  `diveZ`, `sets/dive.js`, the scene's group named `dive` ...) stay dive's: they name the zoom, not the package. A shared
  room keeps the two stories apart by their keys (a station's state is its story's, and the relay drops a station's state
  when its story changes); the state's version (`COLLAB_V` 2) and shape (`src/state-shape.json`) are dive's.
- **Added for a new story** (the package check holds a new key to today's rules): the `info` and `openStories` hooks in
  the returned object (`src/engine/e7_app.js`, the engine's own lines: dive is still on `tools/packages/check.mjs`'s
  `INFO_TODO`); `dive2` beside `dive` in `tools/spec/surface.json` (`HOST.collab.now`, the move's time) and in
  `tools/engine/story.mjs`'s `HELPER_COPIES` (dive's copies of `smin` and `smax`, no more).
- **Credit**: the look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code
  copied. The same line is in the last chapter's small print (`src/engine/e3_story.js`, `SMALL.helix`); explore mode has
  no Scene tab to hold it.
- **The tables that name it beside dive**: smoke's `NO_CUES` and `NO_SLIDES_FOR` (`tools/smoke/02-start-page-and-headset.mjs`)
  and the free head step's stories (`tools/smoke/22-stated-free-head-frame-rate-bodies.mjs`); the headsets' routine plans
  skip it (`bench/plans/after.json`, `dev.json`, as the picnic); the room test gives it a round made from its shared state
  (`tools/collab/stories.mjs`, `autoEntry`, by itself: a story on a set of cards with no entry); the voice check
  (`tools/voice/check.mjs`) leaves out the slideshow part for a story without stops (dive and dive2), so it passes on the
  copied recording.

The rest of this file is dive's README as it stood on 21 December 2026, its paths and switch names made dive2's; its
history (the work packages, the rounds, the headset runs) is dive's.

# All the way in (dive's README, copied)

One continuous zoom from the whole Earth to the double helix: Vienna's light on the night Earth, a river in Europe, a city
drawn after Vienna, a park and one person on a blanket, through the skin into the liver, its lobules, one liver cell, its
nucleus, chromatin and the start of the albumin gene. One number falls smoothly for four minutes (Z, log10 of the view's
width in metres, from 7.3 to -8.4); every level sits inside the one before at its true place and size about one fixed
point; a scale is always on screen. Twelve chapters (markers for jumping only), then explore mode: the same path under
your own control. The builders' brief is `src/SPEC.md`; this file is the map every builder works from.

- Made by: the app's authors (from 2 December 2026, for the owner). On the Experiments set (`list: "experiments"`); no `order` in
  its `story.json`, so `tools/engine/all.mjs` builds it after the ordered stories (since v263).
- State (WP9, the integration, 2 December 2026): every level built (WP1 to WP7), the narration spoken (a synthetic voice,
  Kokoro's af_heart: `audio/narration.mp3`, 4:11), the panels, explore mode and the room's state in place. The bands'
  lengths come from the voice (`src/engine/e3_story.js`, `DIVE_SAY` and `DIVE_CUES`; `src/sets/dive.js`, `DIVE_BANDS`),
  so `NARRATION_SYNC` is one straight line; the story never waits (no slideshow stops; the narration only nudges the
  pace). Untested in a headset beyond WP3's first minute; the voice unheard.

## Building, pictures, tests

- `node packages/dive2/src/build.mjs` writes `main.js` (`--check`); then `node tools/packages/scan.mjs`.
- **A private build** (a set builder working beside others): `--out <file>` writes the build there and leaves
  `packages/dive2/main.js` alone, e.g.
  `node packages/dive2/src/build.mjs --harness --out /tmp/.../scratchpad/dive/wp3/bundle.js` (the harness's bundle) or
  `node packages/dive2/src/build.mjs --out /tmp/.../scratchpad/dive/wp3/main.js` (the whole program, as `--full <file>`, for
  `node --check`; `main.js` itself is the story's own code, which the shell puts together when it opens).
- **Pictures**: `node packages/dive2/src/shot.mjs "<query>|<query>" <prefix> [--out <dir>] [--size 640x400] [--bundle <file>]`.
  Without `--bundle` it builds `src/shots/bundle.js` (git-ignored) itself; with `--bundle <file>` it serves that file to the
  harness instead (Playwright routes `/dive2-private-bundle.js` to it) and builds nothing. `"along:8"` gives eight pictures
  evenly along Z. Queries (`src/harness.html`): `z=3.2` or `t=100` (story seconds); `&only=city,park` (draw only these
  levels); `&noscale`; `&xr` (the headset's core, no page turn); `&sur&look=fwd|up|back` (around you: from your eyes,
  fov 90, at the focus, 60 degrees up or behind you); `&az=20&dE=-10` (turn and tilt by hand); `&anim=1`;
  `&nofocus`; (dive2) `&ab=dive2.noise:1,dive2.fill:2` (the bench's switches, through a pretend `HOST.bench.ab`). The harness draws exactly what the engine draws (`diveApply`), with the story's camera (fov 32, the focus
  3.5 units ahead, near 0.05, far 50); `window.__stats` holds the draw counts.
- **Test**: `node packages/dive2/src/test-dive2.mjs [--bundle <file>] [--only A,D,E]` (node, no browser): A the clock, B
  coverage, C seen before it fills, D containment, E purity, F precision, G prewarm, H budget (src/SPEC.md, section 10;
  dive2: also against the plan's caps for each scene), L AR, and (dive2) S, the bench's two switches.
  The integrator's rulings: in B, the space round the whole Earth counts as covered while its disc is inside the view;
  in C, a child its parent paints (`paintedBy: { set, f: [lo, hi] }`, log10 f: the city as the region's glow of Vienna,
  our lobule in the liver's honeycomb, our cell in the lobule's plates) counts as drawn there; in H, the park and the
  picnic are both current in band 4.
- **Picture tests** (`src/shot.mjs`, Playwright at 320 x 200, the scale masked): `--band <key|1..12|all>` or `--sweep
  z0:z1[:step]` (I, the pop sweep: each frame magnified about the focus predicts the next), `--swaps <z0:z1|key|all>` (J,
  the tier swaps), `--clear [step]` (K, around you: nothing drawn nearer your eyes than 0.35 m), with `--xr`, `--sur`
  (around you: run the sweep with `--step 0.0025`, the 2D prediction leaves out the parallax), `--only`, `--pics n`,
  `--bundle <file>`.
- The package's own check: `node tools/packages/check.mjs packages/dive --load`.

## How a frame is made (`src/sets/dive.js`, the engine's `e2_scene.js`)

- `diveZ(t)` (story) or explore's walk gives Z; `diveApply(Z, t, S, o)` turns `DIVE.root` about the focus (`diveTilt(Z)`:
  90 degrees, straight down, for Z >= 6, easing to 55 by Z = 4; on a page a slow `diveAz(Z)` turn about up), writes the
  shared uniforms (`DIVE.u`), and for each level sets its group's scale s = 10^(L - Z), its turn (`DIVE.Q[k]`), whether it
  draws (f = s from 10^-3 to 10^2.5, or the set's own `drawn(Z)`), `S[k + '_a']`, its point-size uniform (`divePx`) and
  calls its `update(S, t)`. Nothing else moves: every group's position stays 0. The scale hangs in `GL.world`, not in the
  root. The page camera stands still; the content turns (in a headset too: the eye never moves).
- Around you (a headset's default, `src/SPEC.md` "Surround"; `diveApply(..., { xr, sur, head })`): the content stands
  level, the core becomes the clear room (a domed half ellipsoid over the plane, `diveCh`, `diveOut`) and a clear ball
  about the head (`uDHead`, the headset's pose), levels draw out to the far sphere (`diveTMax`, `surKeep`, `DIVE.lim`),
  shells beyond it are pulled in onto a dome and elements fade to the medium (`DIVE_FAR`, `diveFade`, `diveMed`,
  `DIVE.bg`), cut faces reach it (`DIVE_FACE_V`, `DIVE_FACE_F`), and the body's wall, the liver and the lobules are rooms
  (`diveRoom`). `xrPlaceLife` (engine `e5_xr.js`) places the world; `DSUR` (`e2_scene.js`) is this device's switch.
- At load (`diveMake`): every set is made (`SETS[k](K)`, cheap: no geometry), `diveSetup` composes the chain's frames in
  float64 (F[k], the focus in level k's units; Q[k], its turn in the content frame, whose +y is Vienna's up), `diveAtlas`
  draws the label atlas, then each level's `build(K, F)` runs as a load step of its own, its shaders compiled (warm).
  Every geometry and texture is sent to the card during band 1 (`prime`, `primeCheck`, `primeSmall`).

## The sets (`src/sets/`): the interface every set builder keeps

Every level file is `SETS.<key> = function (K) { ... }`, returning the kit's set (`K.newSet(key)`: `group`, `uA`, `mats`)
with the fields below. It is called once at load and must be cheap: no geometry before `build`. The placeholder in each
file today is `diveStub(K, '<key>')` (`src/sets/dive.js`): read it as a worked example of the whole interface.

| Field | What it is |
| --- | --- |
| `L` | log10 of the unit ball's width in metres: `ZL(DIVE_LKEY[key])` (FACTS). One unit of the set's frame is 10^L / 2 metres. |
| `Lkey` | the FACTS key of that size (`DIVE_LKEY[key]`; test D checks L against it) |
| `child` | `{ at: [x, y, z], q: [x, y, z, w] }`: where the next level's origin sits in this set's units, and how its frame is turned (identity for every level below the region: +y is up everywhere). The leaf (`helix`) gives the focus itself as `child.at`. Computed from FACTS and seeded data only, before any geometry. |
| `build(K, F)` | makes the geometry. F is the focus in this set's units (float64). Store every position as x - F in float32. Return true to be called again (more to build: each call under 100 ms), false when done. |
| `update(S, t)` | each frame while the set draws: read `S.dz` (Z) and `DIVE.u` only; t only for small idle motion that is a function of t alone. Here the tiers switch (`visible`, `drawRange`, instance counts, uniforms): no uploads, picks, walks or allocations. |
| `drawn(Z)` | optional: whether the set draws at Z (default: f from 10^-3 to 10^2.5) |
| `cover(Z, view)` | the fraction of the view's disc (radius `view` view units: 1 the page's, 1.5 the core's) its drawn content covers, analytic (test B) |
| `contains(p, r)` | true when the ball of radius r at p (this set's units) is inside its body (its SDF, `sdf(p)`): the child's ball must be (test D) |
| `tiers` | the log10 f of each tier boundary, `{ speck: [lo, hi], shape: [lo, hi], detail: [lo, hi], context: [lo, hi] }` |
| `prime` | its geometries and textures, in the order to send them to the card |
| `counts(Z)` | `{ draws, tris, points, segs }` it will draw at Z, declared (test H against section 7's budget) |
| `labels`, `anchors` | the engine's set labels (`[{ text: [bold, rest], at: anchor, alpha(S) }]`) and anchor points (this set's units, focus-relative) |
| `atlas` | optional: strings the set needs in the label atlas (`DIVE_ATLAS.at[text]` = `[u0, v0, u1, v1, aspect]`, `DIVE_ATLAS.tex`) |
| `params` | `{}` (nothing is keyed: Z drives everything) |

Rules for every set: no `keepClear`, no `keepOut`, never move `GL.rig`, never set a group's position, no `getWorld*` on a
camera, no `Math.random()` (`K.rng(seed)`), no geometry, material or texture made after load (test E). Clip every material
with `diveClip(mat)` (points, lines: thrown outside clip space above the section plane and outside the headset's core;
around you only points are, lines and triangles discard by the fragment, `{ points }` overrides the guess) or
`diveClip(mat, { shell: true })` (skin, capsule, membranes, envelope: discard; at most two such drawn at once); for an
`InstancedMesh` pass `{ pos: '(instanceMatrix * vec4(position, 1.0)).xyz' }`. Solid textures use the `DIVE_OCTAVE` GLSL
chunk, `diveOctave(xp, lam0, pxu)` with xp focus-relative and pxu = `divePxu(s)`. Point sizes: the kit's `uPx` is
replaced by the set's own (`divePx`: uPx x s), so a size in the set's units stays true; a point under a pixel draws at one
pixel with alpha its true width. Draw by screen size (`diveTier(f, lo, hi)` gives the blend weights, 0.3 decades a
blend), never by time; sort many elements into focus rings (`diveRings(points, F)`, then `diveRingCount(R, s)` a frame).
Colours: `DCOL`. Numbers: `FACTS` (`ZF(key)`), never typed in a set.

| File | Key | L (FACTS key) | Its frame and child | Draws on screen (f = 10^(L - Z)) | Builder |
| --- | --- | --- | --- | --- | --- |
| `globe.js` | globe | 7.11 (`size_earth`) | Earth-centred, unit = the Earth's radius, +y the north pole, +z longitude 0; child: the region under Vienna (48.21 N, 16.37 E), its `q` turning +y to Vienna's up and -z to north | detail 7.3 to 6.3; drawn while f >= 10^-3 (to about Z 4.6) | WP3 |
| `region.js` | region | 6.1 (`size_region`) | +y up at Vienna (the content frame: `DIVE_REF`), -z north; child: the city | detail 6.3 to 4.6 | WP3 |
| `city.js` | city | 4.5 (`size_city`) | as the region; child: the park | detail 4.8 to 3.0 | WP4 |
| `park.js` | park | 3.0 (`size_park`) | child: the picnic | detail 3.2 to 1.3 | WP4 |
| `picnic.js` | picnic | 1.0 (`size_picnic`) | child: the body (the person on their back, head to the north-west) | detail 1.5 to 0.2 | WP4 |
| `body.js` | body | 0.23 (`size_person`) | child: the liver (a point about 3 cm inside it, about 6 cm under the skin of the right upper abdomen) | detail 0.4 to -1.0 | WP5 |
| `liver.js` | liver | -0.7 (`size_liver`) | child: one lobule just under the capsule | detail -0.7 to -2.6 | WP5 |
| `lobule.js` | lobule | -3.0 (`size_lobule`) | lobule axis vertical; child: one cell in a plate | detail -2.6 to -4.0 | WP6 |
| `cell.js` | cell | -4.6 (`size_hepatocyte`) | child: its nucleus, below the focus | detail -4.0 to -5.3 | WP6 |
| `nucleus.js` | nucleus | -5.1 (`size_nucleus`) | child: chromosome 4's territory at its edge near the envelope | detail -5.0 to -6.6 | WP7 |
| `chromatin.js` | chromatin | -6.6 (`size_chromatin_view`) | child: the helix (a loop at the territory's surface) | detail -6.3 to -7.7 | WP7 |
| `helix.js` | helix | -7.9 (`size_helix_view`) | the helix axis horizontal; `child.at` is the focus: the base pair at `ALB_EXONS.seq` index 40 | detail -7.6 to -8.4 | WP7 |
| `scale.js` | scale | (none) | view units in `GL.world` (not the root): never tilts, faces you by yaw; `scaleReadout(Z)` gives the twins their words; `SCALE` its layout | always (ruler and ladder, `counts` too) | WP1 |
| `facts.js` | | | `FACTS`, `ALB_EXONS`, `CHROM_BP` (now zoom's copy plus the frame sizes) | | WP2 |
| `geodata.js` | | | `GEO` (written by `src/data/gen_geo.mjs`) | | WP2 |

The placeholders put the focus 0.8 of the way up each level's ball (and the region's ball under Vienna, so its top is
0.2 of its radius above the ground): a real set gives its own `child` and `contains` (test D checks the child is inside
and below the section plane until it fills the view). The globe's frame convention above is the placeholder's: WP3 may
choose another, as long as `child.q` turns the region so +y is Vienna's up and -z north.

Pasted files (`build.mjs` `REUSE`, each run once when first asked): `DUSE_LBI_WEB()` (lbi's `web.js`: its `SETS`, for the
airport lights), `DUSE_MICRO_ORGANS()` (micro's `ORGAN3D`), `DUSE_ZOOM_NUCLEUS()`
(zoom's `{ ZN_MB, ZN_RADIAL, ZN_NOR, ZN_DIM, ZN_NAME }` only).

## Switches for the bench (`HOST.bench.ab`, `tools/bench/SPEC.md` section 23)

Read every frame in `engine/e2_scene.js`, so an `ab` job compares them in one session; outside a bench job they are
their defaults (nothing changes).

dive2's own (stage 2a of the plan, 21 December 2026), each read every frame on a bench page (`engine/e2_scene.js`
`updateSets`: `diveDx`, `diveFill`), so one `ab` job compares its values without reopening the story; outside a bench job
its default, and nothing is made:

- `dive2.noise` (default `0`): `1` swaps the value noise's eight hashes (`diveNoise` in `DIVE_OCTAVE`, `src/sets/dive.js`)
  for one lookup in a tiling noise texture, eased the same way: the same kind of noise in another pattern (the Cloud
  Forest study's experiment 2a). The texture (`DNZ`, 256 x 256 RGBA bytes, repeating, linear, no mipmaps) holds a layer
  of the lattice in red and the next layer in green, offset by (37, 17) texels, so the eight corners are one fetch. Every
  material whose shader holds the hash noise takes it, found by its text (`dxTxt`, as `dive2.octbrk`): 27 materials, the
  grounds of the globe, the region and the city, every cut face and room, the backdrop's grain and the rest that paste
  `DIVE_OCTAVE`; in the harness no program drawn at 15 moments from the Earth to the helix (the page and around you) keeps the
  hashes. The texture is made, and each material's text compiled, in the step's settle: give `--settle 3`
  (`bench.mjs ab dive2 dive2.noise 0 1 --t 40 --settle 3 --hs q3x`). Pictures in the harness (640 x 400, the info line left out),
  `0` against `1`: t 40 (the city) mean difference 5.4 % a pixel, 2.3 % over 8 x 8 blocks, mean light 22.2 % against
  22.4 %; t 100 (the liver) 2.0 % and 1.7 %, 34.8 % against 34.0 %; t 175 (the nucleus) 0.4 % and 0.4 %, 31.1 % against
  31.0 %. The city's lights, a speckle the noise thresholds, are where the pattern shows most.
- `dive2.fill` (default `0`): a probe of the plan's cover model (its section 5). `1`, `2` and `3` draw one opaque layer
  over the whole of each eye at 0, 500 and 2,000 operations a pixel: a quad in clip space, drawn last (the end of the
  see-through list, no blending), testing and writing depth like the scene's opaque things, in front of all of them
  (`diveFill` in `src/sets/dive.js`). An operation is one fused multiply-add or one `fract`, in highp; the count is a
  uniform (steps of ten), each step's input the step before's (`fract(x a + b)`, a and b uniforms), the first the pixel's
  place, the last in the colour, so no compiler can fold them away. In SwiftShader (an optimising compiler, LLVM) the
  layer's cost grew with the count as it should: over the bare layer, 2,000 cost 3.8 times what 500 did (4 if exact). The cover model
  says about 1.5 ms (`1`), 2.9 ms (`2`) and 6.9 ms (`3`) on the Quest 3 (1.5 ms for the layer, 0.0027 ms an operation a
  pixel); the plan's exit test is within 30 % (`bench.mjs ab dive2 dive2.fill 0 2 --t 40 --settle 3 --hs q3x`). The layer hides the
  scene (and the room in AR): for measuring only.

dive's own, copied:

- `dive2.off` (default `''`): a comma list of what not to draw around you: `rooms`, `faces` (the rooms' floors), `bg` (the
  medium's ball), or a level's key. To find what fills the GPU (`node tools/bench/bench.mjs ab dive2 dive2.off x faces --t
  150`).
- `dive2.asvr` (default `''`, v329): `1` (or `true`) draws an AR session as VR: the backdrop, the solid levels' rooms,
  fades to the backdrop's colour and an opaque clear. The bench headset runs in AR, and since v329 AR draws no backdrop
  and no rooms (`src/SPEC.md` "Surround", "AR"), so its dive runs measure the lighter AR picture: give `dive2.asvr 1` to
  measure what VR draws (`bench.mjs ab dive2 dive2.asvr '' 1 --t 120`).
- `dive2.lod` (default `DIVE.sur.lod`, 0.12): where the floor's far detail starts, as a share of the clear room's radius
  (full detail inside it, the flat mean 0.3 and 0.4 further out).
- The look round's switches (3 December 2026, `src/sets/dive.js` `dxAb`): each `DX_` constant of the look round, read
  through the bench with its constant as the default, so one `ab` job flips it in one session. Booleans, default `true`
  (`false`: the earlier way): `dive2.ramps` (`DX_LONG_RAMPS`), `dive2.blocklight`, `dive2.cloud` (city.js), `dive2.lights`
  (the city's new pattern of lights and its longer morph, which had no switch), `dive2.relief` (the Alps' relief in the
  ground shader of the globe, the region and the city, which had none), `dive2.shadows` (park.js, picnic.js: the draw
  starts after the shadow dots), `dive2.veil`, `dive2.dome`, `dive2.fat` (body.js: the define taken out of the cut face and
  its room), `dive2.spool` (chromatin.js and the helix's nucleosomes). Numbers: `dive2.mito` (6; 0 the old lozenge, 3 to
  12 sides; the other geometry built once when first asked), `dive2.mw` (0.12, the dissolve's width in decades),
  `dive2.stage` (0.42, the picnic's dimming; costs nothing either way). `dive2.dx` (default `''`): a comma list of those
  names, each at its earlier way, for a band's whole look round off at once (`ab dive2 dive2.dx '' ramps,blocklight,lights`).
  Shader switches swap the material's text (each variant compiles once, in the step's settle: give `--settle 3`); read
  each frame (`engine/e2_scene.js` calls `diveDx` only on a page with the bench). `HOST.cur.peek('DIVE_DX')` names the
  swaps in force.
- The frame-time round (3 December 2026, `docs/dive-look/README.md`): each switch measured in one `ab` job; a cheaper way
  of drawing the same picture was tried as a third value (`'cheap'`) and, where it won, became the code itself: the
  ground's octaves of weight 0 skipped (`dgOct`, globe.js: the city 1.87 ms, the river 0.70 ms a frame), the dome's branch
  only where the dome shows (body.js: about 0.3 ms in the liver, marginal: over two standard errors only in a rerun), the spools' normal carried by the vertex stage's axes
  (chromatin.js, `dnucLit`'s `o.axes`: 0.42 ms in the chromatin band). The switches keep their two values: the look
  (`true`) and the earlier way (`false`); the earlier way draws with the cheaper code too.
- The lobules' round (4 December 2026, `docs/dive-look/README.md`, "The lobules"): three cheaper ways of drawing the same
  picture became the code, each measured first as a switch on the headset; each keeps a switch whose default is the new
  code and whose `false` gives the old way again (`dive2.dx` takes their names too): `dive2.mito22` (`lobule.js`: the painted
  mitochondria's loop over 2 by 2 cubes, not 3 by 3; -2.0 ms at s 139, -1.6 ms at s 150), `dive2.warp0` (`liver.js`
  `dlWarp`: no noise where the warp's weight is 0; -1.1 and -0.75 ms), `dive2.octbrk` (`diveOctave`: the loop ends at the
  first octave under 4 px; -1.5 ms at s 139 on top of the other two, nothing at s 150, -1.25 ms in the nucleus, -1.1 ms in
  the chromatin, -0.5 ms in the cell). Together s 139 went from 16.7 to 12.2 ms and s 150 from 14.2 to 11.7 ms (jobs
  20261204-044719-sitk, 20261204-050044-1id3). In the harness the picture is the same: 0 pixels differ at 27 seconds from
  the river to the chromatin and looking up and back, except 3 pixels by 1/255 at s 136 and 137 (the 2 by 2 loop's
  anti-aliased fringe). Three switches that change the picture were shown to the owner; he took the first on 4 December
  2026 ("take C1"), so its default is the new look: `dive2.mitoin` (2.5: where the painted mitochondria fade in, read as a
  mitochondrion's length in pixels, `2 MA pxum`: from that length to it + 2; until 4 December 1, and `1` gives that look
  again for an A/B, `dive2.dx` `mitoin` too; -2.0 ms at s 134 to 139, nothing from s 141, job 20261204-070405-egyl).
  The other two were not taken and stay switches whose default is the picture as built: `dive2.lightroom` (`false`;
  `true`: the lobule's rooms without the cells' nuclei, the red cells, the Kupffer cells and the triads) and `dive2.lod`
  (above). These are text swaps found by their text in every material that has them (`dxTxt`, `dxScan` in `dive.js`); a
  material's text is made again only when its swaps change, so a bench page's frame does no string work otherwise.
  The search runs on the frame such a switch changes and, while one is on, on the frame after any build step
  (`DX_NEW`, set by `diveBuild`), so a level built after the switch was set takes it too.

## Data and permissions

- Map data: Natural Earth (public domain; <https://www.naturalearthdata.com/>), derived numbers only (`src/sets/geodata.js`,
  written by `src/data/gen_geo.mjs`: a land mask, a patch round Vienna, the Danube, Lake Neusiedl, the Alps' outline,
  seven cities' points). Credited in the river band's small print.
- The airport lights: the airports of the network story (lbi's `web.js`, read as text).
- The narration: a synthetic voice (Kokoro-82M, Apache-2.0, voice af_heart), credited in the last chapter's small print.
- The albumin gene's coordinates and first letters (`ALB_EXONS`): Ensembl REST, release 116, GRCh38 (public); reference
  genome only, no variant or patient data.
- No patient data, no real likeness, no histology photographs, no real street plan (src/SPEC.md, section 9).

## Status (2 December 2026)

Built in one session from `src/SPEC.md`: the foundation, eight set builders side by side, the integration with the
voice, a headset run, three reviews (the one shot, the science, the code), one fix round and a last round for six
reworded spoken lines and the calm ladder (commits 2c23e61 to 34fefb0 on `dev`). The recording runs 4:15, the story
232.5 s.

- The one shot: `test-dive2.mjs` passes (17 checks; the rate 0.0345 to 0.1215 decades a second, never zero between the
  end ramps). The picture sweep (`shot.mjs --band all`) still flags five bands (skin, liver, cell, nucleus, chromatin):
  a ball cut by the section plane opens at the square-root rate at the skin, the liver's capsule, the cell membrane and
  the nuclear envelope (the body wall's hard pop at Z -1.32 is fixed, the others are left), and four tier blends
  (chromatin -6.75, nucleus -5.75, helix -7.85 among them) are slow morphs over about 0.3 decades, a little over the
  0.02 bound.
- On the Quest 3 (AR, 120 Hz, nobody wearing it; the last whole run on an overlay of the final files): mean 8.42 ms,
  0.39 missed frames a second, GPU 80 % busy. Eleven chapters hold the refresh. The liver chapter does not: 8.97 ms
  mean, its first five seconds 10.3 ms, GPU 97 to 98 % busy, the skin-to-liver edge about 9.5 ms. Two shader changes
  tried on the headset (branches that leave the picture alike; fewer noise octaves in the capsule and cut face) moved
  nothing and were dropped: it needs a GPU trace (the adb helper), not shader arithmetic. Single long frames remain
  (about 30 ms at the globe-to-region change, Z 6.0, and in the nucleus near Z -6.2).
- Open: the surface openings and the tier blends above; the liver chapter; the headset's load time (not measured; the
  city's two 1024 x 1024 textures take about 5 s to build on a desktop); the VR floor ring (the session's space has its
  origin at the head, so the floor's height is not known); `tools/voice/check.mjs dive` reports 12 failures, all its
  per-chapter stop checks, which this story has none of by design (the tool needs a no-stops mode); the central vein's
  radius is unverified and the promoter's layout is labelled illustrative; `docs/narration.md` does not list dive yet;
  the full smoke, collab and audio suites are not run (before `main`); nobody has confirmed that the headset runs the
  pushed fingerprint of 34fefb0 (the overlay of the same files was 2008ec8f).
- Untested (only a worn headset shows it): comfort over four minutes, stereo size, the cut opening near the head, the
  calm ladder and the larger ruler values, the AR plate's fade by colour, explore's right stick and the ladder's ray,
  `xrCap` at 2.1, a shared room's `ts` and `h`. Unheard: the narration and the rate's nudge that follows it.
- Around you (2 December 2026, after the owner watched it in the Quest: "more 3d, more all around us, not just in this
  limited circle"; `src/SPEC.md` "Surround"): a headset's default, "In a ball" one switch away (pixel for pixel the old
  look: the harness's eight ball and two page pictures before and after are identical outside the info line). Built
  (a210c3e), reviewed, then one fix round: the clear room is a domed half ellipsoid with a conical crown (2.4 m across,
  1.8 m high; no flat ceiling, so the cell's top, the mitochondria and the skin no longer swap the upward view in one
  frame) plus a clear ball of 0.42 m about the head from the headset's pose; the lobule's room takes over from the
  liver's in a growing ball and stays inside the liver (the whole-room swap at Z -2.0 is gone); surfaces past the far
  sphere are pulled in onto a dome and haze out, elements fade (no ring vanishing at 8 m); from Z -1.5 the backdrop is the
  medium (tissue, cytoplasm, nucleoplasm, a still grain), so no view inside the body is empty; the body's wall and the
  cytoplasm keep drawing while they show over the capsule and the envelope (`surKeep`); our cell's membrane has a grain.
  Checked headless: `test-dive2.mjs` 19 passed; K (`shot.mjs --clear 0.02`, 786 Z, and `--clear 0.0617 --lean`, 255 Z
  with the head moved five ways): nothing within 0.35 m; frame differences every 0.02 decades looking ahead, up and
  behind: no spike ahead or behind, up only the skin closing over you (Z -1.5 to -1.6, a disc shrinking over about a
  second) and the fat's edge sweeping past (-1.9); the pop sweep at 0.0025 passes the skin and the cell bands and flags
  four steps in the nucleus band (worst mean 0.034 at -6.117; 3D growth near the eye, the pictures show no pop). Seen
  and left: the lobules' floor to your side, near your feet, reads as one plain colour (so it did in a210c3e).
- Around you on the Quest 3 (AR, 120 Hz, nobody wearing it, bench overlays of this checkout, `bench.mjs whole dive`):
  as built (a210c3e's design with the dome) mean 12.78 ms, GPU 93 %, the liver to the cell 23 to 26 ms (GPU 99 %);
  after the fix round's knobs (each A/B'd in one session, src/SPEC.md "Surround", Budgets) mean 10.22 ms, 18.7 missed
  frames a second: by chapter 8.39, 9.54, 11.31, 8.45, 10.48, 9.82, 12.84, 13.36, 10.01, 11.64, 10.88, 8.39 ms (the
  ball: 8.34 to 8.97). Only the Earth, the park and the helix hold 120 Hz. Over 8.4 ms still: the river and the city
  (the ground to the horizon), the skin, the liver, the lobules and the cells (12.8, 13.4: the floor near the focus and
  the rooms' lattice; with `dive2.off faces,rooms` the cells' stretch is 8.35 ms), the cell, the nucleus and the
  chromatin. Next knobs: the floor's full-detail disc and the rooms' lattice (a cheaper far look), the ground's own
  octaves in bands 2 and 3, the nucleus's cloud sprites; a GPU trace (`send trace --to adb`) before guessing further.
- The glitch round around you (2 December 2026, after the owner in the Quest: "things cut in the wrong place, things
  edges stretching into infinity"; a headless hunt of six looks every 0.1 decades and a headset hunt of 98 pictures on
  e24186a). Fixed at the cause: (1) the mitochondria, open at the bottom and lowered vertex by vertex into the clear room,
  showed as flaps and shards from below and as slabs stretched up through the cell (Z -5.5 to -6.8): now closed prisms
  that stand whole around you, cut by the fragment, their inside painted as the cut where the room opens them; (2)
  every element of lines or triangles (nucleosome cores and beads, linker cylinders, pore rings, the helix's tube, the
  organs, the hairlines) was thrown out of clip space vertex by vertex, so a triangle across the room's wall drew a
  sliver to the corner of the view (the zigzag ribbons, blades, lilac spikes, the line to a cyan dot; Z -6.3 to -8.4):
  around you only points keep the vertex cut, the rest is cut by the fragment (`DIVE_CLIP_BIG`), an instance past the
  far sphere dropped whole by its centre; the nucleosomes' cores, beads and links are drawn both sides and their inside
  shows as a plain darker cut, so a core cut by the room reads solid (the back drawn only for an instance the room
  reaches, `vDCap`); (3) the rooms' steep foot ran the plane-painted lattice up the wall in streaks (a bristly fringe,
  Z -2.0 to -2.8) and met the floor's flat colour at a hard line (Z -3 to -5.3): the foot now takes the level's flat
  mean (`vDRoomNy`), so wall and floor meet without a seam, the foot a little hazy. "In a ball" and the page are pixel
  for pixel as before (23 page pictures from Z 7 to -8.4). Not faults: the disc on the liver's floor at Z -1.7 to -2.0
  is the liver's own cut section inside the body wall's layers (it stays with the lobules switched off); the cell's box,
  the Alps' pale outline and the red blood cells' bow ties (a biconcave disc in section) are drawn as meant; a
  nucleosome cut edge-on by the room's cone stays a thin cut. Headless: `test-dive2.mjs` 19 passed, K at 0.02 and at
  0.0617 with `--lean` pass. On the Quest 3 (bench overlays, the same session): e24186a 10.41 ms mean, 21.0 missed
  frames a second; with the fixes 10.50 ms, 22.1: by chapter 8.40, 10.21, 11.51, 8.61, 11.36, 9.59, 13.63, 13.36,
  10.55, 12.54, 11.46, 8.38 against 8.38, 9.57, 11.67, 8.52, 11.35, 9.77, 13.65, 13.28, 10.04, 12.23, 11.05, 8.41 (the
  cell, the nucleus and the chromatin about 0.3 to 0.5 ms dearer: the closed, two-sided mitochondria and cores and the
  fragment cut; the run-to-run spread is about 0.5 ms a chapter). The headset's pictures at the hunt's times show the
  slabs, slivers and spikes gone, looking ahead only (the bench cannot turn the head).
- After the glitch round (71fb201; the owner, 2 December 2026: "the zoom is beautiful"), a separate re-check found
  the three faults gone headless (the same Z and looks) and on the Quest (41 left-eye pictures, t = 154 to 250 s; nobody
  compared the job's fingerprint with 71fb201, the pictures match the fixed look). For the owner to judge when worn:
  a mitochondrion hanging over the head and cut by the dome now shows a large bright striped cut (the cristae cap,
  `vDCap` in `sets/cell.js`; t about 198 to 202 s, top right); a solid orange and lilac wedge at the right edge of the
  view at t = 238 to 246 s (it was a see-through spike: probably a near nucleosome core cut by the room and capped; if
  the owner still calls it an edge to infinity, look at the cap in `sets/nucleus.js` first). Seen and left: looking up
  at Z -5.3 to -5.55 the whole view is the cell box's flat pink cap, then an oval hole to -5.7 (so it was in e24186a);
  the room's hazy foot (a dark ellipse smears a little at Z -3.23). The re-check's fresh sweep (every 0.07, six looks)
  was only partly looked at (not: down, the first sheets of left, right and back, the head 0.3 m back). The frame
  difference pass reports FAIL around you in both builds (it predicts by flat magnification): read it only as before
  against after (ahead 429 steps over against 438, up 325 against 317, no new worst step). The hunt's tool
  (`hunt.mjs`: one page load, six looks, head places, a suspect switched off by a private bundle) was written in the
  session's scratchpad and is not in the repository: `shot.mjs` has the looks and `--lean`; write it again or add
  it to `src/` when the next hunt comes. The bench's pictures are the left eye looking ahead, at most 20 a job. Next
  job: the frame time around you (10.5 ms mean), a GPU trace first.
- Untested around you (only a worn headset shows it): comfort over four minutes surrounded, the clear room's size and
  the head's ball as worn and leaning, the still ring, stereo, the room hidden in AR while the story plays and shown in
  explore (the shell's occlusion against it), both twins of the switch, explore's stick and ladder around you, a shared
  room.
- Defaults taken without asking the owner (SPEC section 13): the person lies on a blanket; the zoom ends at 4 nm; the
  gene is albumin on chromosome 4; 1,000 km to 30 km is Natural Earth's data.
- The look round (2 December 2026; the owner: "make sure everything looks as good as it can ... a good example for great
  look is the endotype synapse"). Three reviews (art, the unbroken zoom, the craft) against endo's synapse, six builders
  (shared chunks; Earth to park; body and picnic; liver and lobules; cell and nucleus; chromatin and helix), one
  integration. No word of the story changed (narration, panels, facts, ladder). The shared chunks (`src/README.md`,
  "Shared look chunks"): one lit chunk with a coloured rim, self light and the medium in the shadows (`DIVE_LIT`),
  depth haze (`DIVE_HAZE`), sprite balls (`DIVE_BALL`), one palette (`DPAL`), the re-keyed medium (`DIVE.medKey`),
  `diveClip(mat, { plane: false })`, `dnucLit`'s self, rim, gloss and haze. Band by band:
  - Earth and river: the Alps as relief (ridges lit by the noise's slope, snow on the highest), the limb's glow inwards
    and a sun glint on the sea, a slate night land; the atmosphere glows additively (`userData.diveAdd`); the Danube a
    ribbon of dusk sky that gives way to the city's before the region stops.
  - City: a hierarchy of lights (built areas, roads, lamps as pin-points, the old town brightest), longer ramps from the
    region, blocks with a sunlit side and five roof tones, courts in a garden colour; the region's ground is no longer
    drawn once the city's covers the view (one draw fewer on a page). The blocks still rise from Z 3.66 (an earlier
    start drew one more call around you).
  - Park: soft shadows of the trees and the people in the same points draw; cloud shadows drifting over the lawn (a
    function of place and story time, `dgrFrame(Z, t)`), only from Z 2.7 to 0.5; crowns with a softened limb.
  - Skin: the blanket and the park dim as the body turns to glass; hands in skin colour, a weave on the tartan; organs
    muted so the liver is the lit one; the cut arrives as a veil; the fat ochre with lobules; lips at each layer; the
    liver's glossy dome seen through the last of the wall (lit as liver.js's capsule: ambient 0.31, the broad highlight
    0.10 with exponent 8).
  - Liver and lobules: the tissue re-keyed (dark wine cells, violet nuclei with chromatin and a nucleolus, pale warm
    sinusoids, `DPAL.tissue`), relief on the honeycomb, a portal triad at each corner, a soft opening of the capsule
    (its diagonal seam fixed: the capsule's chords no longer show through the cut), cells as pillows, red cells
    biconcave, mitochondria no longer in sheets.
  - Cell: it opens at once onto a dark inside; mitochondria as blunt capsules (24 triangles) lit with two membranes and
    curved cristae; far ones sink into the fog before their ring stops; the cap drawn after the nucleus.
  - Nucleus: territories as cool clouds, chromosome 4 in its own amber light (`DNUC.lit`, now also `DPAL.dnaWarm`);
    pores as rings of eight. (Built and then taken back in the fix round, each behind its switch: the envelope thinning
    before the cut, `DNUC_THIN`, and the territories crumbling into opaque grain, `DX_CRUMBLE`.)
  - Chromatin: one DNA colour (cream) from the grain to the helix; beads as lit balls; nucleosomes as wrapped spools
    (1.65 turns as a raised cord); beads to nucleosomes as a short opaque hand-over (since the fix round a ragged wipe across each spool and along
    each link, not a hash).
  - Helix: lit and glowing (warm rim, gloss), round backbones, base pairs with a gap and their hydrogen bonds as dots
    (two for A-T, three for G-C), calmer letters (`DPAL.let`); the painted tube's winding fixed (it showed its far wall's
    inside) and the 3D helix grows out of it; not cut by the section plane. The integration found the 3D helix's faces
    all taking the cut's bleached colour (its frame turns the winding over, so `gl_FrontFacing` was false on every face
    seen): the inside is now told by the normal facing away from the eye.
  - The scale: the ladder calmer on a page (`SCALE.calmPage`); behind the names and values a soft dark shadow in each
    label's own quad (peak alpha 0.3, `SCALE.plate`'s ramps: on from Z 3.6 to 3.2, off from -6.5 to -6.8, on again from
    -8.1 to -8.25), in place of the first plate's two large quads, which read as a dark smear over the scene.
- Switches of the look round (each a line; the default first): `park.js` `DX_SHADOWS = true` (the shadow dots: the
  people's, and a tree's only where it falls on open ground; points from the river to the park about 6,500 to 8,800); `city.js` `DX_BLOCKLIGHT = true` (the blocks' footprints keep the
  lights), `DX_CLOUD = true` (the clouds' shadows over the park; false: their noise costs one uniform test),
  `DX_LONG_RAMPS = true` (the region's colours give way over Z 4.7 to 3.8 and the roofs take the ground's colour until
  the blocks are 0.6 up; false: 4.5 to 3.9 and 0.35, the costly ground and roof paths for less of the city band);
  `body.js` `DX_BODY_VEIL = true` (the cut as a blended veil for about 4.6 s), `DX_BODY_DOME = true` (the dome
  through the wall), `DX_BODY_FAT = true` (the fat's lobules; the added part only: the fat's ochre stays);
  `picnic.js` `DPIC.stage = 0.42` (0: the stage not dimmed); `cell.js` `DX_MITO_ROUND = 6` (0: the old 20-triangle lozenge with the new shading; 8 is over test H's
  budget), `DCELL_MEND = 0.75`, `DCELL_FOGD = 8`, `DCELL_FOGC`; `nucleus.js` `DNUC_THIN = [0, 0]` (off since the fix round;
  e.g. `[0.3, 0.08]`: the envelope's top thins in a stipple fixed to the envelope and the territories start that much
  before the cut), `DX_CRUMBLE = false` (off since the fix round: the territories fade out see-through as before; true:
  they crumble into opaque grain); `chromatin.js`
  `DX_SPOOL = true`, `DX_STIPPLE = true` (the beads' hand-over to spools opaque, a ragged wipe; false: the see-through
  cross-fade, which the tier swap J measured red), `DX_MW = 0.12`; `helix.js` `DX_GROW = true`, `DX_GROW_W = 0.12`,
  `DX_SHEATH = false` (true: one draw and about 4,000 triangles more), `DX_HBOND = true`; `dive.js` `DX_SKY = false`
  (the added gradient of the sky around you only: `DIVE_SKY`'s lighter evening colours are the new look either way);
  `scale.js` `DX_PLATE_PAGE = true`, `DX_PLATE_VR = false` (the labels' shadow only, in a headset's ball: the calmer
  page ladder and the labels' draw order stay either way). `DIVE.medKey` is set true by the liver's, the lobule's and the cell's factories, which all run at
  every load: the medium is always the re-keyed wine (`DIVE_MED_KEY`, Z -2.6 to -6.45).
- Skipped: Vienna's glow as the city's own lights seen coarse (a texture read per light disc), soft edges on the park's
  mask and banks, string-patching micro's organ shader (a keep line), a wet sheen on the wall, an extra stipple octave,
  red cells as ellipses, painting our cell's cap with mitochondria, turning `dnucPath`, the backbone's swell a letter,
  the sheath (off), the end beside the helix. Open: the neighbours of the room fading near you in the chromatin and
  helix (needs a centre varying in `dnucLit`'s vertex shader; headset only); the dusk sky (off).
- Tests after the integration: `test-dive2.mjs` 19 passed (H's budgets now count the picnic's shadow dots); draws never
  rose at any band's middle, on a page or around you. The pop sweep (I) green before and now: earth, river, city, park,
  lobules, cells, helix; red before and green now: skin, liver; red before and now: the cell (worst mean 0.038 to 0.046,
  23 steps over against 18: the envelope's thinning stipple; with `DNUC_THIN` off 0.038, 17 steps), the nucleus
  (0.054 to 0.057, 105 steps over against 130), the chromatin (0.054 to 0.075, 50 steps against 35: the territories'
  grain dropping out at Z -6.56 to -6.72; with `DX_CRUMBLE` off 0.052). The tier swaps (J): before over at the nucleus
  (-5.747, 0.028), the chromatin (-6.752, 0.032) and the helix (-7.850, 0.025); now only the nucleus (0.021). K: nothing
  within 0.35 m. Triangles rose in the cell (+5,700, the capsules), the
  nucleus around you (+4,000) and the helix (+1,000, round backbones); points doubled from the river to the skin
  (`DX_SHADOWS`).
- The fix round (3 December 2026), after a look judge (better in ten bands, six regressions) and a rules review (seven
  real findings). Regressions: the territories crumbling into grids of dots (nucleus, recording 190 to 202) taken back
  (`DX_CRUMBLE = false`: the see-through fade as before; staggered, jittered grain did not read right in a still); the
  blocky stipple on the beads at the hand-over to spools (210) now a ragged opaque wipe across each spool and along each
  link (`dnucStipple`'s wipe; a pixel-fine hash read as static); chromosome 4's beads warm again (`DNUC_GRAIN` and the
  beads' near colour 0.35 DNA cream + 0.50 `DPAL.dnaWarm` + 0.15 core; the beads' haze 0.55 to 0.25); the dot-screen
  patch on the nucleus before the cut taken back (`DNUC_THIN = [0, 0]`; at [0.3, 0.08] with holes fixed to the envelope
  it still read as dirt); the sun glint small and sharp (exponent 300, weight 0.18); the city at t50 keeps its lamps
  (the day fade 0.45, the lamps' pattern spread). Rules: the park's shadow dots drawn in the ellipse's own bounding
  square, fading from 200 to 320 px, and a tree's only where it falls on open ground (points from the river to the park
  about 6,500 to 8,800, not 12,950; the people's shadows kept: visible at t66); `DX_CLOUD` and `DX_LONG_RAMPS` added;
  the envelope's stipple fixed to the envelope (both eyes alike; off anyway); `DNUC_THIN = [0, 0]` now a true off; the
  red cell's profile is Evans and Fung's (2 RB sqrt(1 - r2)(0.207 + 0.5006 r2 - 0.0702 r2^2), the dimple half as deep
  as before); the helix's cut test with a margin (`dot(n, v) < -0.31`). From the judge's next list: night land bluer
  and lighter, the four letters with more chroma, the tube's gaps between rungs 0.45 (no zebra), our cell's lid eased
  over 0.12 decades, the far capsules sink from 0.40, the hydrogen bonds dim lilac-cream, the stage dims to 0.42. Tried
  and kept as it was: a wider zonation of the honeycomb (the pop sweep's liver turned red at Z -1.68, 0.033). Not done:
  the dome through the muscle (gain 1).
- Tests after the fix round: `test-dive2.mjs` 19 passed. The pop sweep (I): green as before for the earth (0.0037),
  river (0.0029), city (0.0238), park (0.0208), skin (0.0249), liver (0.0296), lobules (0.0263), cells (0.0271) and helix
  (0.0107); still red, all better than the integration: the cell 0.0376 with 17 steps over (integration 0.0456 / 23,
  base 0.0377 / 18), the nucleus 0.0521 / 74 (0.0569 / 105, base 0.0537 / 130), the chromatin 0.0500 / 52 (0.0747 / 50,
  base 0.0539 / 35). Tier swaps (J): only the nucleus's blend at Z -5.747 over (0.0201; base 0.028). K: nothing within
  0.35 m. Draws as after the integration at every band's middle.
- Only the headset shows (untested, to A/B there with the switches): the frame time of all of it, first the bands
  already over 8.33 ms (the liver band's veil, dome and fat; the cells' relief and grain; the cell's capsules; the
  park's shadow dots and cloud shadows; if wanted back, the nucleus's stipple and grain); the spools' wipe when worn; the Alps' ridge light from the screen slope in both eyes; the cloud shadows' comfort around
  you; the atmosphere's additive glow in AR; the labels' shadow in a headset (off).
- v329 (8 December 2026; the owner in the Quest, AR, at the park: the grey sky and "why is the reason rod cut off", then
  "make the cutoff dome larger in general and let the real world through where it makes sense, also inside the body"):
  the far sphere 12 m (8 m before) at every Z; the Giant Ferris Wheel stands whole over the floor around you
  (`diveClip`'s `room: false`: it had been cut to a stub of its foot by the clear room's floor from Z 2.5 to 1.65); in AR
  the room shows wherever the dive draws nothing: no sky's colour, no medium's ball, no rooms over the cut's floor, fades
  at the far sphere to nothing (`src/SPEC.md` "Surround": "The far sphere's size", "AR"; `src/README.md`). Headless:
  `test-dive2.mjs` 19 passed; K nothing within 0.35 m; the pop sweeps of the city and the park as red as the base's
  (they predict by flat magnification; the park 63 steps over against 59, worst 0.0357 against 0.0350, the city 45
  against 44). Only the headset shows: the frame time of the larger far sphere and of AR without rooms, how the room
  reads behind each band, the fades to nothing on the Quest's compositor (premultiplied, as written). The fix round:
  a blending material fades by its alpha alone in AR (its own `uDBl`, `diveSee`: both together drew a darker rim), the
  scale's dark plate in AR around you too (its names against a bright room), test L in `test-dive2.mjs` (23 passed) and
  `shot.mjs --compile` (M: every mode's shaders compile, no error).
