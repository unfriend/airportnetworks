# Our zoom: what dive3 keeps and what it replaces (reader: our-zoom)

Paths are under /home/user/airportnetworks/packages/dive/ unless said. "Measured" = read from the running code or a headset run; "sourced" = from a file; "estimated" = my judgement. Old plan not opened.

Read this first:
1. The code, not SPEC.md section 2, holds the timing. `DIVE_BANDS` (src/sets/dive.js:16) is story time 0 to 232.5 s. SPEC's table (240 s, anchors 22/38/58 ...) is stale.
2. Two clocks. Recording = about 1.1 x story time (`NARRATION_SYNC`, src/engine/e3_story.js). The URL `&t=`, the UI "3:49 / 4:15" and bench "story s" are the recording clock (measured: `&t=154` shows Among the cells, story 128.5-145.5). `diveZ(t)` takes story time.
3. The budget table (60k triangles, 28 draws) was made for 120 Hz. Great hero models at 90 Hz need a new one (below).

## 1. The fall (copy unchanged)

Files to copy as they are: the clock, frames and clip half of `src/sets/dive.js`; `src/engine/e2_scene.js` to `e7_app.js`; `src/sets/scale.js`, `facts.js`, `geodata.js`, `src/data/gen_geo.mjs`.

- **Z = log10 W**, W = width in metres of the view at the focus (2 view units). Z(0) = 7.3, Z(T) = -8.4; 15.7 decades.
- **Built from the rate** `r = -dZ/dt` (`diveClock`): a constant rate per band, cosine ramps at boundaries (half-width `max(2, |dr| pi/0.08)` s), 3 s ramps at both ends; a tridiagonal solve so every anchor is hit. `diveZ`, `diveRate`, `diveTAt` are closed forms: pure, seekable. Comfort: 0.03 <= r <= 0.15 decades/s, |dr/dt| <= 0.02 (0.04 at ends). `diveCheck` asserts.
- **Story time never waits** for the voice; `audioFollow` (e7_app.js) only nudges pace by at most 25 %.
- **View tilt** `diveTilt(Z)`: 90 deg for Z >= 6, smootherstep to 55 deg at Z 4, then 55. **Page turn** `diveAz = 8*(7.3-Z)` deg, none in headset.
- **Page camera**: fov 32 deg, 3.5 view units from the focus, near 0.05, far 50, no log depth.
- **Headset** (`xrPlaceLife`): focus 1.2 m ahead, 0.7 m below the eyes; view unit = `XR.baseR` 0.36 m; content level (no tilt or turn), eye looks down about 30 deg; `GL.rig` never moved; grip moves the panel only; `xrCap` caps scale so nothing within 2.1 units of the focus is under 0.35 m from the placed eyes.

**Chain of frames.** `DIVE_CHAIN = globe, region, city, park, picnic, body, liver, lobule, cell, nucleus, chromatin, helix`. Each set declares `L` = log10 of its unit ball's width in metres (from `FACTS[DIVE_LKEY[k]]`) and `child = {at, q}`. `diveFrames` composes in float64 the focus `F_k` in every frame, leaf to root. Each set stores positions as `x - F_k` in float32; its group sits at 0 with scale `10^(L - Z)`, turned by `Q_k` (content frame = region's: +y up, +x east, -z north). `DIVE.root` turns about the focus. **Precision rule** (test F): `s x |x'| x 6e-8 <= 1e-4` view units within 3 view units of the focus. The GPU never computes `s x - s F`; noise takes `x'/lambda`.

**Focus**: one base pair, the transcription start of ALB (chr4), index 40 of `ALB_EXONS.seq`, fixed from first frame to last. No pan, ever.

### Bands (measured from `DIVE_BANDS`; narration starts from `NARRATION_SYNC`)

| # | key | name | story s | rec. s | Z from to | view width W at start | mean rate dec/s | set in detail |
|--|--|--|--|--|--|--|--|--|
| 1 | earth | The Earth | 0-20 | 0-22 | 7.3 to 6.0 | 20,000 km | 0.065 | globe |
| 2 | river | A river in Europe | 20-33.5 | 22-36.85 | 6.0 to 4.6 | 1,000 km | 0.104 | region |
| 3 | city | The city | 33.5-51 | 36.85-56.1 | 4.6 to 3.0 | 40 km | 0.091 | city |
| 4 | park | A park, one person | 51-73.5 | 56.1-80.85 | 3.0 to 0.3 | 1 km | 0.120 (fastest) | park (picnic) |
| 5 | skin | Through the skin | 73.5-93 | 80.85-102.3 | 0.3 to -1.0 | 2 m | 0.067 | body |
| 6 | liver | The liver | 93-109.5 | 102.3-120.45 | -1.0 to -2.0 | 10 cm | 0.061 | liver |
| 7 | lobules | Lobules | 109.5-128.5 | 120.45-141.35 | -2.0 to -3.4 | 1 cm | 0.074 | lobule |
| 8 | cells | Among the cells | 128.5-145.5 | 141.35-160.05 | -3.4 to -4.5 | 400 um | 0.065 | lobule |
| 9 | cell | Inside one cell | 145.5-163.5 | 160.05-179.85 | -4.5 to -5.3 | 30 um | 0.044 | cell |
| 10 | nucleus | The nucleus | 163.5-188 | 179.85-206.8 | -5.3 to -6.6 | 5 um | 0.053 | nucleus |
| 11 | chromatin | Chromatin | 188-208 | 206.8-228.8 | -6.6 to -7.6 | 250 nm | 0.050 | chromatin |
| 12 | helix | The double helix | 208-232.5 | 228.8-255.75 | -7.6 to -8.4 | 25 nm | 0.033 (slowest) | helix |

W is 10^Z (computed). A level of size 10^L has screen fraction f = 10^(L - Z).

## 2. The set contract (what a new model must satisfy)

`SETS.<key> = function (K)` returns `K.newSet(key)` with:

| member | rule |
|--|--|
| `L`, `Lkey` | from FACTS only (test D) |
| `child {at,q}` | natural units, computed before any geometry, cheap and pure |
| `build(K, F)` | geometry about `F`; a load step under 100 ms; return true for more |
| `update(S, t)` | reads `S.dz`, `DIVE.u`; `t` only for idle motion that is a function of t alone. Only `visible`, `drawRange`, instance counts, uniforms. No uploads, picks, walks, allocations |
| `cover(Z, view=1)` | analytic share of the view (test B: max over drawn levels >= 0.95; around you the chamber floor) |
| `contains(p, r)` / `sdf(p)` | child's ball inside and below the plane until f_child = 1 (test D) |
| `tiers` | `{speck, shape, detail, context}` in log10 f |
| `prime[]` | geometries and textures to upload ahead, 2 decades before f = 1e-3 (test G) |
| `counts(Z)` | declared `{draws,tris,points,segs}` (test H) |
| `labels`, `mats`, optional `rooms`, `drawn(Z)`, `surKeep(Z)` | |

- **Tiers by screen size f, never time**: below 1e-3 nothing; speck to 1e-1.5; shape 1e-1.7 to 1e-0.5; detail above 1e-0.8; context to 1e2.5; blends 0.3 decades. Culled = `visible=false`. About three levels at once.
- **Refinement**: the finer tier passes through the coarser one's points; instances are placed by the same function that paints the cut face.
- **Focus rings** (`diveRings`, `diveRingCount`, limit `DIVE.lim`): sorted nearest-first, drawn as a prefix.
- **Uniforms** (`DIVE.u`): `uPlane` 0.4, `uCoreR/B` (core 1.5 / -1.5), `uCI`, `uRootW`, `uZ`, `uDSur`, `uDCeil`, `uDFar`, `uDEye`, `uDFaceK`, `uDSeat`, `uDSeatR`, `uDFog`, `uDFade`, `uDOctHi`, `uDLod`, `uDMed`, `uDHz`, `uDAR`, each material's `uDBl`.
- **Every material goes through `diveClip(mat, {shell, pos, points, plane:false, room:false})`**. Cut faces use `DIVE_FACE_V/F`. Fades use `diveFogA` (never `mix(c,uDFog,k)`: paints a rim over the room in AR). Turn see-through with `diveSee`.
- **Section plane** 0.4 view units over the focus: above it nothing draws; it sweeps every level. Skin, capsule, membrane, envelope are shells (fragment discard; at most two).
- **Headset modes**: "Around you" (default): clear dome 2.4 m radius, 1.8 m high over the plane, far sphere 12 m, shells pulled onto a dome at 0.86 of it, medium backdrop from Z -1.5 in VR, transparent in AR, solid levels build a `diveRoom` dome (not in AR). "In a ball": vertical core of radius 1.5 units.
- **Seat rule**: nothing moves, hides, shrinks or fades because a head comes near; depth and size fades are measured from the seat (`diveSeatZ`, `diveSeatPx`, `uDSeat`, seat 0.42 m).
- **May never happen**: a pop, a fade to black or empty, a lateral glide, a group moved off 0, `Math.random`, anything created or uploaded after load, `getWorld*` on a camera, moving `GL.rig`, `keepClear`, a picture that is not the same on seeking.
- Story extras: solid textures weight each octave by size on screen (`diveOctave`); lines under 1 px draw at 1 px with alpha = true width.

## 3. Sets today

"Good/flat" from my headless software-GL shots (scratchpad/plan3/d*.png, c1.png to c3.png, page view 1280x720; estimated judgement, nothing worn).

| set (lines) | draws, how made | good | flat or wrong | others depend on |
|--|--|--|--|--|
| globe (33.6 KB) | polar-grid sphere about Vienna, one ground shader (Natural Earth mask texture, noise), atmosphere rim, airport discs from lbi `web.js` (`DUSE_LBI_WEB`) | real coastlines, dusk, honest scale | navy sea and dim khaki land in flat polygons, lights faint, no clouds, no relief | frame `dgeo*`, `DGEO.gy/cityGy`; region under Vienna; shaders shared with region, city |
| region (10 KB) | finer polar grid (64 per ring), Danube as ribbon (>= 1.5 px), Neusiedl and Balaton from the patch, Alps relief in shader | the Danube's real course | near black, the river a white wire, Alps grey speckle | `geodata.js` GEO; content frame `DIVE_REF`; city origin |
| city (47.6 KB) | plane about the focus, textures 48 km at 47 m and 3 km at 3 m from one classifier `dgrCls`; instanced perimeter blocks by rings rising Z 3.66-3.35; cloud shadows | night-light clusters, ring road, blocks in depth | mottled orange noise from above, river a flat tube, blocks boxy | `DGR` (spot 48.21550,16.39464; wheel; ringC), `dgrFrame`, `dgrGroundMat` used by park and picnic |
| park (31.6 KB) | point-sprite trees to 1 km, avenue, Ferris wheel (lines then mesh, 65 m, `{room:false}`), 44 box people, shadow dots | wheel reads; canopy density | lawn a perfect disc with stripes and hard edge; trees are dots; figures blocky | `DGR.treeR`, `dgrPeople`, `dgrFigure`, `DPARK` |
| picnic (15 KB) | 14,000 grass blades, tartan blanket, basket, bottle, book, 20 people; stage dims 0.42 | a warm clear hero frame | flat green ground, blades as dark dashes, props are boxes | child = body under the blanket's middle (`DGR.bodyGy` 0.5, head bearing 315) |
| body (37.4 KB) | own distance-field figure (surface nets, 2 LODs), glass skin with fresnel rim, micro `ORGAN3D` organs at `DBODY_ORG` places, cut face with skin/fat/muscle layers (veil, dome glimpse, fat lobules) | organs under glass is the best current picture | mannequin, hands and head crude; fat face reads as yellow gravel; liver seen through the hole is a flat striped red ellipse | `DBODY`: C (dome centre), Rd 0.07 x (height/1.7), Dl = 6 lobules, `lobule0`, `toBody`; liver's place |
| liver (26 KB) | `ORGAN3D` liver + gallbladder, near vertices laid on the dome, polar patch, honeycomb face `DLIVER_HEX`, triads, capsule gloss | lattice continuity into lobule | from Z -1.6 to -2.5 a wallpaper of identical hexagons; capsule gloss hardly reads | the lobule lattice (`size_lobule` apart, a cell centred at `lobule0`, flat sides +-x) |
| lobule (28 KB) | one analytic function paints the cut face (cords, sinusoids, nuclei, mitochondria, triads), instanced cells and red cells drifting (function of t), rooms | radial plates and central veins read at once | painted, no thickness: plates are flat bands, red cells red capsules, nuclei lilac dots; costliest band (fill) | `DLOB` (RC = 0.34 lobule, YC = 0.32, cell box, hashes `dlobHash`): cell.js uses the same function |
| cell (30.6 KB) | glass cut over a hole in the lobule face, prism walls, instanced capsule mitochondria (about 1,700, `DX_MITO_ROUND` 6), ER as lines, glycogen points, nucleus speck | crowded, strong depth | mitochondria read as brown bricks all one colour; ER faint lines; no membrane feel; glycogen noise | nucleus at `DLOB.NY` 0.42 over the cell's middle; `DPAL` |
| nucleus (37.4 KB) | envelope shell, pores (points; nearest 150 as rings), 46 territories as point-clouds (zoom `nucleus` constants), chr4 lit, nucleoli, cut face | envelope with pore rings is good | territories are identical orange and teal marbles; the pores as flat cups; no membrane thickness | `DNUC.Fn [0.72,0.62,0]`, `fy` 0.62, `dnucTerr`, `dnucPath`, `dnucU`, `DNUC_FACE` |
| chromatin (25.8 KB) | chain refined from chr4's walk: up to 8,000 bead points, 280 3D nucleosomes, 5,500 hairlines, stipple hand-over | real spool idea, gyres | discs look like pucks or coins; loose chain reads as a heap; no linker visibility; flat light | the -1/+1 nucleosomes and bare stretch from `dnucPath`; clear chimney over focus |
| helix (18.6 KB) | painted tube growing into 2 backbones and letter-coloured rungs within `DNUC.detail` letters, H-bond dots, 2 nucleosome cores | real sequence, grooves | at the last shot (rec. 229 s) still reads as a striped rod, not a helix in space; grooves and rungs weak; last frame not heroic | ends the fall; `child.at` = the focus; `ALB_EXONS.seq` |
| scale (25 KB) | ruler and powers-of-ten ladder, in `GL.world`, two draws plus marks, AR plate | keep unchanged | labels small and faint on a page | landmarks from FACTS |

## 4. Every hand-over (Z)

Exact values are read from the constants in the code; those marked "about" are estimated from the set headers and SPEC.

| Z | what takes over | how it is hidden |
|--|--|--|
| 5.95 (globe stops 5.9) | globe ground and lights to region | same shader, data, colours; within 1 px |
| 4.78-4.48 | Vienna's glow to the city's lights (`DGEO.vieFade`) | cross-fade |
| 4.7-3.8 | region colours to city colours (`DGR.base`); lights 4.65-3.95 to inhabited, dim 4.05-3.4 | ramps |
| 3.66-3.35 | blocks rise | roofs start in ground colour |
| 4.1-2.5 | dusk to last sun (`DGR.day`) | ramp |
| 2.3 | city ground to park ground | same shader |
| 0.8 | park ground to picnic ground | same shader |
| people | points to meshes at 4 px; wheel lines to mesh at about 1 m/px | |
| about 0.3 to -1 | person whole; skin glass once f > 0.3; organs; cut wall (veil first 0.25 decades); liver through dome | blended layer |
| about -1.4 to -2 | liver dome cut, honeycomb face (liver to lobule: same lattice and colours) | lattice identity |
| lobule rooms | liver room to lobule room: ball about the focus growing with the lobule face (`uDRoomB`) | no swap |
| plane into our cell (about -3.6 to -4) | lobule paint to `cell` through a hole; glass clears over 0.3 decades | same function |
| near -5 to -5.5 | cell to nucleus envelope | shell sweep |
| -6 to -7.3 | territory points dissolve (35-90 px) as chromatin grain grows inside chr4 | by size from the seat |
| -7.3 (`faceZ`) | nucleus cut face to chromatin's, identical | |
| chromatin stipple; helix `DX_GROW` | beads to 3D nucleosomes; painted tube sinks to 0.3 radius, uncovering 3D | opaque |

Sky/medium (`diveSky`, `diveMed`, `DIVE.medKey` set true by lobule/liver/cell) is a function of Z only.

## 5. Positions a new model must keep (or change as one set)

The path is fixed by numbers that several files share. Keep these exactly and new art can be anything inside them:
- Earth: Vienna = `GEO.ref`; `dgeoAxes`, `dgeoRegion`, `dgeoCity`.
- Spot `DGR.spot`, wheel and ring centres; the Danube from `geodata`.
- Blanket top `DGR.bodyGy` body units over the body origin; person on back, head north-west (315), height `size_person` 1.7 m; arms along sides.
- Liver: dome radius `Rd`, origin `DBODY.C`, lobule 6 lobules under the capsule, under right ribs, about `wall_depth` 6 cm under skin (focus).
- Lattice: flat-sided hexagons of `size_lobule` 1 mm, one centred at the focus lobule, flat sides +-x.
- Our cell: `DLOB.RC` out along +x, `YC` up; box half-sizes `BX, BY, BZ`; nucleus `NY` above its middle.
- Nucleus: focus at `Fn` (near edge, +x, away from the camera); chr4 walk passes through it; `fy` 0.62.
- `dnucPath`: -1 and +1 nucleosomes, bare -120 to +50 letters, bend 60 nm, TATA 10-16, ATG 81-83 of `ALB_EXONS.seq`.
- Each set's `L` sizes (FACTS keys): region 1.26e6, city 3e4, park 1e3, picnic 10, chromatin 2.5e-7, helix 1.26e-8 m.
- Test D: the child's ball inside the parent's SDF and under the plane until it fills the view. A new SDF must still contain it.

## 6. Tests (`src/test-dive.mjs`, node, no browser; `src/shot.mjs` pictures)

| test | checks | change for new models |
|--|--|--|
| A clock | falling, C1, comfort, anchors, Z(0), Z(T) | none |
| B cover | cover >= 0.95 (page, core, around) | only honest new `cover()` |
| C seen | speck >= 0.5 by f 1e-2, shape by 1e-0.8, drawables all the way | needs `tiers` and drawables per set |
| D containment | L from FACTS, child inside `contains`, under plane, focus exact | new SDFs |
| E purity | same uniforms/visible/drawRange in any order; nothing made or uploaded after load; no random | instanced new models must obey; imported or baked assets built at load |
| F precision | float error, groups at 0 | keep `x - F` storage |
| G prewarm | every `prime` item sent in time | list new textures |
| H budget | per band <= 28 draws, 60k tris, 60k points, 10k segs; current 15/40k/35k; context 6 draws; child 3/5k; scale 4 | **rewrite for dive3** (90 Hz). Measured: q3x picnic drew 128k-158k triangles at 90 Hz with 59-67 % GPU (runs parts 120, 121); dive today 82 % GPU mean at 90 Hz (part 129). Triangles are not the limit; fill is |
| L AR | backdrop off, uDAR, rooms off, uDBl, wheel | keep or adapt to dive3's rooms |
| I pop (`shot.mjs --sweep`, `--band`) | warped frame n predicts n+1: mean <= 0.03, p99 tile <= 0.15, no 30 % luminance fall in 0.05 dec | the hardest test for new art; lens effects on page add blur and may need it run with the post pass off |
| J swaps | tier A vs B <= 0.02 | new tiers must agree |
| K `--clear` | nothing < 0.35 m from the seated eyes | run on every new model |
| M `--compile` | shaders compile in AR, around, ball, page | keep |

Harness `src/harness.html` + `build.mjs --harness`. A new post pass on the page sits outside `diveApply`, so the harness and tests I/J will not see it unless added there (estimated).

Headset facts (measured, q3x, networks-v402, part 129, 21 Dec): at 90 Hz AR whole story 11.11-11.44 ms mean; missed frames mostly under 0.5 a second (one run had 2.2 in chapter 6); GPU city (ch. 3) and ch. 6 90 %, nucleus 88 %, chromatin 87 %, ch. 1 51 %, helix 77 %; 120 Hz does not hold (GPU to 98 %); build 5.8 s cold (2.6-6.0 across runs); 3.4 ms of frame is not the story's. So dive is near its ceiling today: a richer dive3 must buy fill back (city, liver-to-cells, nucleus). Part 130: a noise texture saves >= 1.66 ms in the city, 0.20 ms in skin, costs 0.53 ms in VR.

## 7. Facts and hedges that must stay true

Numbers come from `facts.js` (copy unchanged); never type one in a set. Hedges are in `e3_story.js` `SMALL` and `DIVE_SAY` (keep verbatim, same recording):
- Lights = the airports of the network story standing for cities. Map from Natural Earth (public domain).
- City "drawn after Vienna, not a map": no streets, addresses or real people. People generic, no faces.
- See-through skin is our convention; organ places and wall layers are typical (epidermis 0.1 mm, dermis 2 mm), not one person's.
- Healthy liver surface is smooth; the honeycomb is our drawing; hexagon is the textbook picture, human lobules have no walls.
- Colours are ours (below the limit of light, about 200 nm, nothing has colour: "from here a model"). A quarter of liver cells have two nuclei; ours one with two copies.
- Chromosome places are tendencies (Croft 1999; Cremer and Cremer 2001). Chromatin is a sketch, a loose tangle, not the 30 nm coil (Ou 2017); nucleosome 147 letters, 1.65 left-handed turns, about 11 nm.
- Helix: B-DNA 2 nm, 10.5 letters a turn, 0.34 nm a letter, major 2.2 / minor 1.2 nm grooves, **right-handed**; letters are GRCh38 reference ALB start, no patient or variant data.
- Red cells move to the central vein (6 um/s drawn, real about 30x faster; illustrative); bile flows the other way.
- British English; the narration is a synthetic voice (say so).
- App rules: no 2D graphs; headset settings not in `state()`; `state()` is `{v:2, z}` (`COLLAB_V`); sound only the shell's `sfxAct` whoosh/step.

## 8. Checklist for packages/dive3 (copy of dive2's way, commit a1917313)

Files (copy, then rename paths and keys; keep code names `DIVE`, `dive*`):
- `src/`: `build.mjs`, `engine/`, `sets/{dive,scale,facts,geodata}.js` (keep), new art for the other 12 sets, `data/gen_geo.mjs`, `harness.html`, `shot.mjs`, `test-dive3.mjs`, `README.md`, `SPEC.md` (write new), `program.json` and `state-shape.json` (written by build and `tools/spec/contract.mjs --write-states`); `audio/narration.mp3` (byte copy; `NARRATION_SYNC` unchanged); `README.md`; `story.json` (`key` dive3, `title` "All the way in 3", `list` "experiments", `needs` current, `engine` 1, `authors`, no `order`); `main.js` built; optional `LICENSE` text for ported MIT code (kit notice at the top of the file).
- Rename per-device names: bench switches `dive.*` to `dive3.*`, `localStorage` `dive.around` to `dive3.around`, ids `#dscale`, `#dzSlider` stay (one story loaded at a time).
- `build.mjs` `REUSE` (lbi/web, micro/organs, zoom/nucleus constants): keep lbi web and zoom constants; drop micro/organs if organs are remade (then `node tools/engine/uses.mjs` changes).

Entries elsewhere (all found in dive2's commit):
- `node tools/packages/scan.mjs` (writes `packages/index.json`).
- `tools/engine/story.mjs` `HELPER_COPIES` (dive3 `{smin:2,smax:1}` only if body.js's copies are kept; a new name fails the build otherwise).
- `tools/lib/manifest.mjs`: `packages/dive3/src/test-dive3.mjs` timeout 590.
- `tools/spec/surface.json` `HOST.collab.now` `only` list (+dive3) and the same row in `tools/packages/SPEC.md`.
- `tools/smoke/02-...mjs` `NO_SLIDES_FOR`, `NO_CUES`; `tools/smoke/22-...mjs` free-head list; `24-stick-moving.mjs` tests dive only (optional).
- `tools/voice/check.mjs` comment (story without stops passes on `slidesOn` false already).
- `docs/agents/shared-rooms.md` (one row changed for dive2; check FORMAT need: none for same `{v,z}` state).
- `bench/plans/after.json` and `dev.json` skip lists (they skip dive); `tools/bench/budgets/quest-3.json` has a dive entry.
- At release: `docs/agents/stories.md` section, AGENTS.md story table, `README.txt`, `docs/narration-timings.txt`, `architecture.html` (`tools/docs/arch.mjs`). No `VERSION` bump if only the package changes (check `tools/release.mjs --check`; surface.json is tools).
- Checks: `build.mjs --check`, `test-dive3.mjs`, `shot.mjs --compile/--clear/--sweep`, `tools/packages/check.mjs packages/dive3 --load`, `tools/prepush.mjs`; bench `whole dive3 --hs q3x`.

New for dive3 beyond dive2's copy: the laptop-only post pass (soft focus, glow, haze, grade) belongs in the engine's page path only (`!GL.renderer.xr.isPresenting`), and must not change the headset draw, the scale's legibility, or test E (targets made at load or on resize, not per frame).

## 9. Where new models help most (estimated)

1. Helix and nucleosomes (the ending, now a striped rod and pucks).
2. Lobule/cell plates with real thickness, red cells, mitochondria with cristae, ER sheets (the longest, flattest stretch, rec. 102-180 s).
3. Nucleus territories (marbles) and envelope.
4. Person, hands, liver capsule and fat face.
5. Earth and region (flat navy polygons), park trees and lawn.
