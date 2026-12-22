# Our picnic test scene: what dive3 can take, what was wrong, what things cost on q3x

Read 22 December 2026, read only. Marks: **[M]** measured (headset-runs part, or my own run), **[S]** sourced (our code or docs), **[E]** estimated. Paths are under `/home/user/airportnetworks/packages/picnic/` unless said.

## 0. Four things to act on

1. **The extra arm is confirmed and is one line.** `src/data/person.mjs`, `arms[6]` (left forearm ellipsoid) uses axes `[norm(wrL - elL), Rv, UP]`; the first has cos 0.81 with `Rv`. Its surface reaches 0.317 m from its centre instead of 0.07 m [M: field marched in Node]. Its bounding ball (`rad = max(r)`) is then wrong too, so `prune` may cut it unpredictably. The upper-arm ellipsoid `arms[2]` is skewed as well (cos -0.41, reaches 0.094 m for 0.08). Fix: `ellipsoid` and `roundBox` orthonormalise their axes, or throw.
2. **The blanket corner: the fringe is never folded.** `props.mjs` `makeFringe` lays strands on the unfolded rectangle's short sides and takes only the *height* from `bl.place(x, z).p[1]`; x and z are not folded. The near-right corner is folded away, its fringe stays where the corner was [S]. The turned flap also has no hem roll (the hem term is evaluated at the reflected point, not the source point) and no thickness (one two-sided sheet) [S].
3. **Fingers and toes were built to merge.** See section 4.
4. **Every length in the bakes is in metres** (AO reach 0.25, thickness 3 cm, ray offsets 1.2 mm, gradient step 0.4 mm, curvature step 3 mm, prune margin 5 cm, a ground plane at y = 0 in every AO ray) [S]. A kit for 10^7 m to 10^-8 m must work in model units (the object about 1 to 2 units) with these as parameters.

## 1. The generator pipeline

Entry: `node src/data/gen_scene.mjs` (`--part <name>`, `--cache <dir>`, `--check`). Each part is cached (v8 serialise) under one hash of all `src/data/*.mjs`, `sets/data.js` and `PARAMS`: **any edit rebuilds everything** [S]. A dive3 kit should hash per model.

Run times, my run, 4 cores, Node 22, parts with their own cache in the scratchpad [M]:

| step | what happens | time | result |
|---|---|---|---|
| fields (`person`, `head`, `hair`, `cloth`) | trees of SDF primitives with smooth union, intersection, subtraction, offset, displace | < 1 s | closures |
| `skin` | sparse surface nets at 2 mm (680,754 triangles), drop what is under cloth or in the wool (641,856 left), paint weights, QEM to 40,299, project onto the field, normals from the field, uv/tangent/region/tint | **59 s** (45 s before decimation) | 20,942 vertices |
| `hair` | nets 2 mm (58,200), QEM to 6,400 | 6.7 s | 3,435 v |
| `cloth` | nets 3 mm (297,104), QEM 13,000 + jumper 2,750 | 25 s | 8,452 v |
| `rug` | 160 x 128 grid, QEM (endpoints) to 7,300 + fringe | 1.2 s | 6,541 v |
| `things` | lathes, tubes, grids, boxes | 2.4 s | 5,792 v |
| `bake` | BVH over 82,417 triangles; per vertex AO 64 rays, sun 16 rays in a 2 degree cone, thickness 1 ray, curvature (skin, hair), disc occlusion (skin) | 8.0 s | RGBA8 |
| `maps` | blanket map 512 x 410 (7.1 s), ground map (0.5 s): sun, contact AO, caustic, grass pressure; 3 x 3 blur | 8.4 s | 2 RGBA8 |
| pack | JSON header + typed arrays | not timed | `scene.bin` |

Total about 110 CPU seconds, about 1 minute if the parts run side by side [E from the above]. The glass test's `gen_glass.mjs` is "about a minute" [S].

Files: `data/scene.bin` 3,740,784 bytes, `data/glass.bin` 451,208 bytes [M]. Layout (`pack.mjs`): position int16 x3 in the mesh box, normal and tangent octahedral int16 x2, uv uint16 x2, then bake, misc (region, roughness, motion weight, up flag) and tint as RGBA8: **30 bytes a vertex** plus uint16 indices; a mesh over 65,535 vertices throws [S]. `nets` throws over 4,096 fine cells a side [S].

At load (`sets/look.js`): fetch, parse, positions decoded to float, noise 256 x 256 and four tiles (pore 256, linen, twill, knit 128) made in slices of at most 10 ms. Load 384 ms headless in 58 steps, longest 43 ms [M, part 122]; build on q3x 408 ms warm, 835 ms first open [M, part 122]; 7 textures, about 2.8 MB [S].

## 2. What can be reused

| piece | general? | reuse for | tied to the person or picnic |
|---|---|---|---|
| `sdf.mjs`: `sphere, capsule, roundCone, ellipsoid, roundBox, plane, custom, union, inter, diff, offset, displace, compile, prune, gradient, noise3, rng` | yes | every organic form: organs, cells, organelles, nucleosomes, rocks, clouds | prune margin in metres; the axes bug |
| `nets.mjs` `nets(root, box, h, {levels, lip, skip})` | yes | same | keep `lip` above the field's steepness or it leaves holes |
| `qem.mjs` `decimate(mesh, target, weightOf, {endpoints, minDot})` | yes | LODs for every scale (run once per level of detail) | nothing |
| `bvh.mjs` | yes | bakes for any mesh | optional ground plane at y = 0 |
| `bake.mjs` `vertexBakes`, `blur` | mostly | baked AO, sun, thickness, curvature anywhere | needs `D.SUN`, `D.sunVisTrees`; ground plane always on in AO; `blanketMap`, `groundMap` are picnic |
| `pack.mjs` `packMesh, writeScene, readScene` + `look.js` `parse, geoFrom` | yes | one binary per scale, one reader | magic `PICN` |
| `props.mjs` `grid, join, lathe, tube, box` | yes | buildings, boats, bridges, vessels, fibres, membranes, DNA backbone | `makeBlanket`, `makeFringe`, `makeThings` |
| `props.mjs` `blanketPress` | idea | anything resting on a soft surface | blanket grid |
| `gen_scene.mjs` `cylUV`, `plain`, `merge`, `cached` | yes | uv, assembly, cache | `finish()` (regions, head and hand frames), `breathW`, `PARAMS` |
| `head.mjs`, `person.mjs`, `cloth.mjs` | no | only the fold tricks (`radial`), the paint pattern (tint, rough, keep weight as a function of the point) | all |
| `hair.mjs` | technique | fur, moss, foliage mats: shell + flow field + ridged noise clumps | the hairline |
| `meadow.js` `PARK_BALL/parkCut` (icosphere), `parkTube`, `parkTree`, `parkRow` | largely | river banks, city parks, the park chapter: seeded trees with clump crowns | seat position for ordering and fine clumps |
| `meadow.js` instanced grass, flowers | yes | any scattered thing: houses, molecules, cells | blanket cut-out |
| `glass.js` glass stage, `organs.mjs` | yes (shader), partly (organs) | skin to liver, cell membrane, nucleus envelope | window axes |
| `look.js` `dataTex, tileOf, vn, noiseRow`, the job list `prep`, `plMat`, `hero`, `HOST.bench.ab` switches | yes | dive3's look module | names |

**Not covered at all:** globe, terrain heightfields, water, city blocks, instanced molecules, level-of-detail choice during a zoom, cross-fades between scales.

## 3. Shading chunks (`src/sets/look.js`, `PLOOK.VS`, `PLOOK.FS`)

No three.js lights or tone mapping, no derivatives, no discard, no blending; each shader writes sRGB itself [S]. Costs on q3x were measured only as switch groups, not per chunk.

| chunk | inputs | what it gives | cost on q3x | quality / limits |
|---|---|---|---|---|
| `plOct` (VS) | 2 x int16 | normal, tangent decode | none measurable | good |
| `plBreath`, `plSway` (VS) | weight, time | breathing, wind with gust front | not split | pure function of t, so seeking works |
| `plTone` + `plSrgb` | linear colour, `uExpo`, grade | ACES fit (Narkowicz), grade, sRGB | tone 2.1 % at 120 Hz, 0.17 ms [M 120] | good; no bloom in the headset |
| `plSky`, `plLine`, `plEnv` | reflected ray, roughness | sky, sun disc, tree line, ground in reflections | inside glint | convincing in lenses and glass; tree line is picnic-specific |
| `plSpec`, `plFres` | N, V, L, roughness | GGX-type lobe, Schlick | not split | good |
| `plGlint` | N, V, rough, f0, AO, sun | per-eye reflection and sun | glint 2 %, 0.17 ms [M 120] | the strongest "wet / real" cue |
| `plWrap`, `plTrans`, `plHemi` | N.L, thickness, AO | soft skin, light through ears, fingers, leaves; sky and ground fill | sss on/off: none seen [M 120] | cheap; keep |
| `plN`, `plN2` | 2D coords, 256 noise texture | one or two lookups for variation | detail: none seen [M 120] | prefer over hashed noise |
| `plBump` + tiles | slope tile, tangent | pores, weaves, knit, wicker | pores none seen [M 120] | needs uv; mip level by hand inside branches |
| hero shaders (skin, hair, cloth, blanket, gloss, craft) | 7 packed attributes, region flat | one program per family, branch on region | whole look full vs plain 0.43 ms fixed, 0.52 near [M 122] | stage B; face reads, hair is a shell |
| park, grass, ground, sky (`meadow.js`) | vertex colour, occlusion, thinness | half precision, haze, back light, rim | far park 0.75 ms, grass 0.25 ms at 120 Hz [M 122] | far trees flat in AR before stage B [M 120] |
| glass (`glass.js`) | the same attributes, rim veil 0.10 to 0.45 alpha | premultiplied layers, organs solid | +0.64 ms skin, +1.09 skin and shirt at 90 Hz [M 131] | small sorting faults inside one layer [M 131, agent's eyes] |

AO on/off showed no cost [M 120]: baked terms are free; bake as much as possible.

**dive2's switches** (`packages/dive2/src/sets/dive.js`): `dive2.noise` 1 replaces eight hashes of 3D value noise with one bilinear fetch of two channels from a 256 x 256 RGBA texture with layer offset (37, 17), no mipmaps; reusable as it is. `dive2.fill` draws one full-eye opaque quad of 0, 500 or 2,000 highp operations: a ready cost probe for dive3. `DIVE_OCTAVE` drops octaves under 4 px on screen: keep that rule.

## 4. Why hands, feet and blanket came out wrong, and how to model them

**Hands** (`person.mjs` `hand`) [S, arithmetic from the numbers]:
- Knuckle roots are 16, 16 and 15 mm apart; root diameters are 18.6, 19.2, 17.8 and 15.6 mm. Neighbouring fingers overlap by 2 to 3 mm before any blend.
- `union(0.006, hands)` then smooth-blends everything within 6 mm: fingers web into a mitten along their first bone.
- Cells are 2 mm, so a gap under about 4 mm cannot survive [E].
- Separate knuckle and joint spheres add bulges; a finger is a chain of round cones with circular section.

**Feet** (`foot`):
- Toe 3/4 and 4/5 centres are 14.5 and 13 mm apart with summed radii 15.0 and 14.1 mm; a web ellipsoid is added under all roots; toes get 2.2 mm blend, the cell size. Grooves cannot form.
- 5,300 triangles for two feet (about 2,650 a foot), `keep` 0.3 to 2.1 against 7 to 14 on hands [S]: toes come out faceted lumps.

**Better, in code** [E]:
- Each digit its own **lofted sweep** (`tube` generalised): a spine with joint angles, elliptical cross-section varying along it (wider at joints, flat pad underside, creases as radius notches), nail as its own inset patch with a fold ridge. No decimation, clean edge rings, poses by joint angles. Radii about 1 to 1.5 mm less than now.
- Join only the digit's root to the palm (SDF blend on the palm, or a stitched ring); digits never blend with each other (`union` with k = 0 between them); keep at least 2 to 3 mm air between.
- Hands and feet as **separate meshes** at their own resolution (1 mm or analytic), 6 to 8k triangles a hand seen close, with a second LOD by `decimate`.

**Face** (`head.mjs`): the SDF sculpt works but edge flow is random after QEM and lids and lips need sub-millimetre edges. Better for a hero face: a **parametric quad template** written in code (rings round eyes and mouth, rows down nose and jaw) whose vertices are placed from a table of landmark curves, or marched outward onto the existing SDF (shrink-wrap). Lids, lip line and nostril rims then are exact edges. Keep the paint function; it works on any point.

**Hair**: the shell with 3.6 mm ridged clumps reads as a cap. Better: keep the shell as underlayer and add 800 to 1,500 opaque tapered locks (6 to 10 triangles each) swept along `flow`, denser at hairline and crown: 5 to 12k triangles, no see-through, the same two-lobe shader.

**Blanket**: one `surface(u, v)` for everything (sheet, underside, hem tube, fringe roots and directions), fold included; a rim 4 to 6 mm thick with a rolled hem; folds from a short offline position-based cloth relaxation over the body field if wanted.

**Checks that would have caught all three before the headset**: orthonormal axes asserted; every primitive's zero set inside its bounding ball; a connected-component and minimum-gap test between digits; turntable renders of each model alone, with wireframe, at its closest viewing distance, from six sides.

## 5. A model kit for all scales

1. **Core** (move out of the package): sdf (guarded), nets, qem, bvh, bake, pack, noise, rng, lathe/tube/grid, lofted sweep, icosphere, instance scatter.
2. **Model files**: one per model, `build(ctx) -> {meshes, lods, maps, anchors}`, in local units with a `metresPerUnit`; per-model cache hash; parallel runner over 4 cores.
3. **Bake context**: sun direction, reach, offsets and ground on/off per model; bake with the light of its chapter. Neighbouring scales must agree on sun direction, or the hand-over shows.
4. **Specialised makers not yet written**: globe (tiles/sphere), heightfield + river + water, city block kit with instancing, trees (lift `parkTree`), tissue packing (cells as instanced SDF variants), membranes, chromatin and DNA as analytic instanced geometry.
5. **Two or three LODs per model**, because a steady fall shows each from a few pixels to close up; `picnic.size` 0.1 saved 1.76 ms only through pixels [M 131], not triangles.
6. **One look module** with few program families and per-chapter uniforms (the picnic warms 11 programs); hand-overs tested as two scales drawn at once.
7. **Laptop only**: a post pass (soft focus, glow, haze, grade). Keep `plTone` inline for the headset and give the shaders a linear-output switch for the laptop's render target.
8. **Size**: one hero scene is 3.7 MB; eight to ten such scales would be 20 to 40 MB uncompressed [E]. Fetch per chapter ahead of the fall, and decide early what goes in git.
9. **Credit**: the picnic is our own code after Cloud Forest (MIT, Robin Witzner). Anything now ported closely needs their notice at the file top and the licence text in the package.

## 6. Measured costs on q3x

Frame 11.11 ms at 90 Hz, 8.33 at 120. No GPU timer: ms = GPU % difference x frame [M method, parts 129 to 131].

| item | cost | at | part |
|---|---|---|---|
| Not the story's (ring, stars, labels, panel, shell) | 3.4 ms GPU, script 1.38 ms a frame | 120 Hz, AR and VR | 129 |
| Same, read at 72 Hz | 3.6 ms (26 %) | 72 | 130 |
| Full-eye opaque layer, 0 operations | 0.26 ms | 72 | 130 |
| + 500 operations a pixel, whole eye | 5.03 ms total; shading 0.0095 ms/op | 72 | 130 |
| + 2,000 operations | at least 10.1 ms (about 13.8 by busy time); 0.0049 to 0.0068 ms/op | 72, saturated | 130 |
| Noise texture instead of hashes | saves at least 1.66 ms city (about 2.9 by busy time), 0.20 ms skin; **costs 0.53 ms in the VR picture at t 126** (cause unknown) | 90 | 130 |
| Glass, skin only (+12k tris, +2 draws) | 0.64 ms | 90, near | 131 |
| Glass, skin and shirt (two layers; +21k, +3 draws) | 1.09 ms | 90, near | 131 |
| Scene at 0.35 / 0.1 size (pixels only) | -0.57 / -1.76 ms | 90 | 131 |
| Picnic whole: 154.4k tris, 13 draws an eye | GPU 65 % (about 7.2 ms, story about 3.7 [E]); 83 % at 120; 50 % at 72 | 90 | 122 |
| Look full minus plain | 0.43 ms fixed, 0.52 near | 120 | 122 |
| Glint; tone | 0.17; 0.17 ms | 120 | 120 |
| AO, sss, pores/detail | no difference shown | 120 | 120 |
| Far park: 33k tris (near trees 24.7k, tree line 8.3k), about 40 % of each eye | 0.75 ms (0.86 before the fix round); later 0.76 / 0.66 | 120 | 122, 121, 128 |
| 9.4k fewer park triangles | nothing | 120 | 127 |
| Park light at vertices | -0.12 to -0.16 ms, dimmer rims | 120 | 127 |
| Grass 2,400 tufts, 28.8k tris | 0.25 ms (0.33 with 48k) | 120 | 122, 121 |
| Skin drawn after the cloth | about 0 | 120 | 122 |
| Chapter card paint and upload (engine, 1024 x 1200) | stray 36 to 47 ms frame; JS 3 to 5 ms; splitting it did not help | 90/120 | 121 to 126 |
| Stray long frames, cause unknown | 24 to 56 ms now and then | any | 121, 122, 131 |
| Build: picnic / dive | 0.41 to 0.84 s / 2.6 to 6.0 s cold | - | 122, 129 |

**Today's dive by band at 90 Hz** [M 129; missed/s, peak (mean) GPU %; AR run 1 and 2, VR picture]:

| band | AR 1 | AR 2 | VR | heavy levels (GPU ms, 120 Hz A/B) |
|---|---|---|---|---|
| Earth, river | 0.20; 79 (61) | 0.00; 80 (61) | 0.00; 79 (61) | not split |
| City | 0.65; 98 (89) | 0.75; 98 (90) | 0.40; 98 (90) | city about 6.3 [E from saturated arm] |
| Park, person | 0.15; 83 (83) | 0.05; 83 (83) | 0.10; 83 (83) | not split |
| Skin to liver | 0.20; 95 (87) | 0.28; 96 (87) | 0.36; 93 (87) | body 1.0 / 3.3 / 4.0 at t 93/100/107; room floors 0 / 1.7 / 2.4; liver up to 0.5 |
| Lobules to cells | 1.07; 92 (83) | 0.20; 93 (84) | 0.72; 94 (88) | not split |
| Inside one cell | 0.10; 84 (83) | 0.03; 85 (83) | 0.23; 97 (89) | - |
| Nucleus, chromatin | 0.15; 94 (89) | 0.25; 94 (89) | 0.25; 96 (92) | nucleus 0.47, chromatin about 0.5 |
| Helix, explore | 0.29; 93 (82) | 0.11; 94 (81) | 0.26; 95 (84) | - |

Triangles an eye up to 66k (budget job, by chapter 0.2k to 65.8k), draws 10 to 21 [M 129]. Whole run: 11.17 to 11.21 ms mean, about 82 % GPU (AR), 84 % (VR).

## 7. Budget rules that follow

Numbers below are targets [E] built on the measurements above.

1. **Story share about 6.5 ms**: 90 % of 11.11 = 10.0 ms less 3.4 to 3.6 (part 129's own figure: 6.6). Plan settled scenes at 5 to 5.5 ms so hand-overs fit.
2. **During a hand-over both scales count**: outgoing plus incoming at most 6.5 ms. Prefer hand-overs where one covers the other (opaque) to long blended cross-fades.
3. **Pixels cost more than triangles.** Up to about 160k triangles an eye is proven comfortable for static opaque geometry (picnic, 65 %). 200k or more is untested.
4. **Full-view shaders**: about 0.5 to 0.95 ms for each 100 highp operations over the whole eye [from 0.0049 to 0.0095 ms/op]. A shader that fills the view should stay near 200 to 300 operations; bake the rest into vertices and textures. Cheaper at medium precision (not measured here).
5. **No computed 3D noise in full-view shaders**; texture lookups, but check the VR picture, where part 130 went the other way.
6. **See-through**: at most two layers, one family of glass: 1.1 ms. Skin only (0.64) first.
7. **Scenery covering 40 % of an eye costs about 0.6 ms before any shading** [E from part 127's two points]: cover less, or hide it behind nearer things drawn first.
8. **Draws** 10 to 21 an eye run fine; per-draw cost is not measured. Stay at about 25 or fewer, instance the rest.
9. **Load**: each job at most about 15 ms on a laptop; per-scale builds spread ahead of the fall; a whole-story build mark of 3 s is already exceeded by dive on cold opens.
10. **Do not tune on the stray frames**: the chapter card and unexplained single frames are not the story's.

## 8. Untested and limits

Nothing above was looked at in a headset by me. The owner wore the picnic on 22 December; no part here records that run. Shading chunks have no per-chunk costs; operation counts of the picnic's shaders are not known. The operation cost comes from one probe shader (fma and fract, highp) and is not linear. The picnic is a still scene at arm's to room distance; no figure covers a moving zoom, two scales at once, or a post pass on a laptop. I did not look at the Cloud Forest code (another reader's part).
