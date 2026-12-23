# All the way in 3: the look and the base

22 December 2026. **The one specification** for the builders of `packages/dive3`, with the files in `work/` it names. The scene plans (`02-world.md`, `03-body.md`, `04-cell.md`) cite it and never override it.
Nothing is built or worn. Marks: **[M]** measured (source named), **[S]** sourced, **[C]** computed from the code's own numbers, **[E]** estimated.
"Seat" is where the headset places your eyes; "focus" is the one base pair the fall is centred on; `Z` is log10 of the width of view in metres; a **unit** is one view unit
(0.36 m in the headset, half the picture's height on a page; `u = 10^Z / 2` metres). All seconds are recording seconds, as in `&t=`. px are one eye's, 25 a degree.

## 0. The ten decisions

1. **One June evening, one lamp.** One warm key light from the Earth to the DNA; what changes is the medium round it.
2. **The fall is dive's, number for number**; every picture in it is new. No code of dive's twelve drawn sets is used.
3. **Finer paints coarser.** Every model makes its own far picture, and its parent shows it until the model takes over. So there are no cross-fades.
4. **We build from the inside out**: helix first, then what contains it. A second lane builds from the person up to the Earth.
5. **Real opaque geometry with thickness.** A cut is either a carved landscape that rides the cutting plane, or a solid whose cut surface its own shader draws, with the right depth.
6. **No tissue walls round you.** From the lobules inwards you stand over an open landscape under a coloured haze.
7. **Colour, shade and thickness are baked in node; light and gloss are live.** No hashed noise in any shader.
8. **A model kit in `tools/forms/`**, in model units, hashed per model, with levels that morph into each other.
9. **Eight shader families**, one shared light, one output line, both counted (section 4).
10. **The camera effects are a separate file, on the page only.** The picture must be right without them first.

## 1. The look

A late June evening over Vienna; one low sun that never goes out but follows you in, through skin and blood and cell, until it lights the double helix like a jewel on a dark blue cloth.

**The key** is warm and comes from the left. Its place is a function of Z only. Outdoors it is a June sun at Vienna [C]: late afternoon at the first word, 10 degrees up at 16 s, 4 at 22 s, so evening
falls while we fall. Over the park it stands due west, 32 up (about 16:30 solar time). The hour runs backwards between city and park, as in dive: the words ask for it ("Europe, at dusk", then "a blanket in the sun").
From the liver inwards it is a lamp behind and to the left, 46 up, where wet things glint towards you.

- **Contrast** key to fill about 10 to 1 (the vivarium's is about 20 to 1 [S: read-vivarium-light 1]; that needs their dark box). Fill is cool from above, warm from below in the colour of that scale's ground.
- **Three highlights on what is wet or lacquered**: the key's lobe, one long cool strip (a window that is not there), a thin cool edge.
- **Shadows**: baked occlusion everywhere; baked sun for park, blanket and person (their sun stands still); a baked dusk sun in the land's maps only. Shade is coloured (blue outdoors, wine in tissue, violet in the nucleus).
- **Nothing is ever black.** The darkest medium is `#0b1020`: the Quest 3's screens are LCD and show black as grey, and a black gap reads as a missing scene.

### The mood table (`D3_MOOD`, `sets/look.js`)
Eased between rows by smoothstep on Z, so any Z gives one picture. Colours are sRGB as written, turned linear in code; `x` is strength in linear light. Starting values [E], tuned once on q3x at the base gate, then frozen.

| Z | key | bearing, up | sky fill | bounce | medium | haze a unit | exposure | aperture | focus height | lamps |
|--|--|--|--|--|--|--|--|--|--|--|
| 7.3 | #ffe9d0 x3.4 | 276, 27 | #2a4a86 x.35 | none | #0b1020 | 0 | .85 | 0 | 0 | 1 |
| 7.0 | #ffe9d0 x3.4 | 279, 24 | #2a4a86 x.35 | none | #0b1020 | 0 | .85 | 0 | 0 | 1 |
| 6.7 | #ffd9b0 x3.3 | 286, 17 | #2f4a86 x.35 | none | #0e1428 | 0 | .88 | 0 | 0 | 1 |
| 6.4 | #ffc890 x3.1 | 295, 10 | #354c86 x.35 | #2b2a3a x.08 | #141a34 | .005 | .92 | .03 | 0 | 1 |
| 6.0 | #ffb27a x3.0 | 302, 4 | #3b4f86 x.35 | #2b2a3a x.15 | #1b2140 | .01 | .95 | .05 | 0 | 1 |
| 4.6 | #ff9a6a x1.2 | 305, 3 | #46528c x.42 | #3a2a24 x.20 | #2c2c4c | .02 | 1.10 | .15 | 0 | 1 |
| 3.6 | #ffa76e x1.8 | 290, 10 | #6a76a8 x.50 | #5a4030 x.20 | #6a5f78 | .02 | 1.00 | .25 | 0 | .5 |
| 2.6 to -0.5 | #ffc784 x3.0 | 270, 32 | #7f9ccc x.52 | #6b5f33, then #5c3a2c, x.30 | #b5afae | .02 | .80 | .30 to .55 | 0 | 0 |
| -1.2 | #ffd9b0 x2.8 | 270, 36 | #7a7fa8 x.35 | #7a2c22 x.35 | #3a1616 | .05 | .85 | .60 | .4 | 0 |
| -2.5 | #ffe2c4 x2.8 | 300 view, 46 | #8f7fa0 x.32 | #6a1c20 x.40 | #3b141c | .07 | .85 | .55 | .4 | 0 |
| -4.0 | #ffe6cf x2.7 | 300 view, 46 | #8d8cb0 x.32 | #6a2c2c x.35 | #3a1a28 | .08 | .85 | .65 | .4 | 0 |
| -5.0 | #ffe0b8 x2.7 | 300 view, 46 | #7fa6a8 x.34 | #6a3a20 x.35 | #22302e | .08 | .85 | .75 | .4 | 0 |
| -6.0 | #ffe4c8 x2.8 | 300 view, 46 | #8a8ad0 x.38 | #3a2a58 x.32 | #2a2240 | .07 | .85 | .85 | .3 | 0 |
| -7.3 | #fff0d4 x3.0 | 300 view, 46 | #7fa0ff x.38 | #241c44 x.28 | #1d1d3a | .05 | .85 | 1 | 0 | 0 |
| -8.4 | #fff3dc x3.2 | 300 view, 46 | #86b4ff x.40 | #1d1a3c x.25 | #161b34 | .03 | .85 | 1 | 0 | 0 |

**Not in the table**: the air's amount for the laptop's lens is worked out, `air = min(1, 10 x haze a unit)` (1 is the lens's full amount). `uSky`, `uRim`, `uThruC` and `uStrip` have no values here: B3 chooses them, a row each, with the table's colours as the guide.

"View" bearings are held to the view: the page turns the content 8 degrees a decade (`diveAz`), so from Z -2.5 down the light takes that turn back; between -1.2 and -2.5 it goes over. In the headset there is no turn.
Baked sun is only valid at bearing 270, 32 up: nowhere above Z 2.6 or below Z -1.2. The baked dusk sun lives in maps `E1` to `E4` only, for Z 6.1 to 4.3.

### What makes each scale unmistakable
One form, one pair of colours, one surface, one movement each. Neighbours never share the form.

| scale | form | colours | surface | what moves (a function of time) |
|--|--|--|--|--|
| Earth | one great ball, lit from the left | deep blue, ember lights | matt land, glinting sea, thin blue air | nothing |
| river | a silver line in blue relief | slate blue, rose snow | raked mountains, mirror water | the glint along the water |
| city | thousands of small courts and roofs | blue hour, gold windows | dry tile and stone | lamps' slow shimmer |
| park | round crowns, long shadows, one wheel | gold green, long blue shade | leaf, lit through | wind, the wheel |
| person | the one soft figure | skin, red wool, green | skin, cloth, hair | breath |
| body wall and liver | sheets and lobes | cream fat, wine liver | wet | breath, then still |
| lobules | a landscape of radial walls | wine walls, luminous red channels | wet, carved | blood running inwards, then single red cells |
| cell | a crowded room of loaves and sheets | amber loaves on dim sea green | glossy membranes | a slow tremble |
| nucleus | a studded shell round soft clouds | violet shell, cream and gold clouds | matt cloud, satin shell | none |
| chromatin | beads on one thread | lilac spools, cream thread | lacquer | a slow sway |
| helix | one twisted ladder | cream backbones, four letter colours | lacquer and glass-like bases | none: the still end |

Letter and thread colours keep dive's `DPAL` (`dna`, `core`, `let`) so the ruler's marks and the panel stay true.

### What we take from the vivarium, and how ours is told apart
Taken as method: small generators for each form with a few placed landmarks; colour, fold and shade written by one function; parts that over-run each other; irregularity in every copy; wetness as low roughness plus a drawn
highlight; the macro lens on a laptop. Told apart: theirs is a still box in a dark room, in jungle green and black; ours is a fall through open air and glowing media, from blue dusk to wine to violet, always with the ruler.
Never in dive3: a glass case, a black surround, brass, serif titles, their name, frog, ants, butterflies, pictures, film or sound. Reimplemented recipes carry a credit line; a file ported closely keeps their MIT notice at its
top and the licence text goes to `packages/dive3/LICENSE-cloud-forest.txt`.

## 2. The spine

**Kept exactly**: `DIVE_BANDS`, `diveClock`, `diveZ`, `diveTAt`, `diveTilt`, `diveAz`, `diveFrames`, `DIVE_CHAIN`, each level's `L` from `FACTS`, the focus as a base pair, the page camera (32 degrees, 3.5 units), the
placement in the headset (1.2 m ahead, 0.7 m under the eyes), the ruler and ladder, the recording (byte copy), `NARRATION_SYNC`, `DIVE_SAY`, the panel's text but for section 8's list, `state()` `{v: 2, z}`, the sound cues,
explore's walk along Z.

**By reference** (pasted at build by `use()`, `tools/engine/story.mjs`): `dive/facts`, `dive/geodata`, `lbi/web` (the lights), `zoom/nucleus` constants. dive is frozen for good, so it is a safe giver. The engine by
its parts as dive does. **Copied, then ours**: `dive.js` cut to clock, frames, sizes and apply (out go the `DX_` switches, the hashed noise, `DIVE_LIT`, `DIVE_BALL`, `diveClip`, sky, medium, rooms, core and stub), the six
engine files, `harness.html`, `shot.mjs`, the test. **New**: everything drawn.

**Headset modes: *Around you* only.** *In a ball* is not offered: its switch goes from its three places (`e2_scene.js`, `e4_explore.js`, `e6_panels.js`); it was a device's choice and never in the room's state. B1a's note says so. *What adding it later would take*: a clip to a 1.5 unit cylinder about the focus in
every family (points, crowds, caps, glass, the haze backdrop), as a second set of compiled programs so that *Around you* does not lose early depth rejection; `'ride'` ground and the slab's floor closed at that radius; dive's
`uCoreR` wiring and its switch back; tests B, K and M in that mode; one q3x run. About 1 M tokens [E].

**The cut.** dive clears a room of 2.4 m round you with painted floor, walls and roof (floors 1.7 and 2.4 ms at 1:40 and 1:47 [M: part 129]). dive3 has no walls and no roof:

| levels | what cuts them |
|--|--|
| `globe` to `picnic`, `body`, the window | nothing. Outdoors the lane you fall down is kept empty (`PL.lane`); the body is opened by a carved window |
| `liver` | the plane, by a plain discard; the lobule ground is its cut face |
| `lobule` | rides the plane (`'ride'`) |
| `cell`, `nucleus`, `chromatin` | `uCut`, by `'cap'` (section 4) |
| `helix` | nothing |

Above the plane is only haze (VR) or your room (AR). The plane lies 0.56 m under your eyes (0.70 m less 0.4 x 0.36 m), so nothing cut by it can come nearer than 0.35 m. What it does not cut is held by test K.

**The slab, from `cell` inwards** [all in view units, all functions of Z, set by `D3.apply`]:
- `uCut = min(uPlane, 2.27 µm over the focus)`, at every Z. The cell is cut lower than the plane while it is small on screen; the true plane takes over at Z -4.95 (171 s). Nothing is raised: no lift.
- `uLid`: our cell's own lid (its far picture, cut at that same height). It lies in the plane until Z -4.1 and sinks to `uCut` by -4.4 (153 to 158 s). Our cell's two blood sides are cut with it, so the seat sees 44 % of the
  opened cell at Z -4.15, 84 % at -4.35, all from -4.5 [C]. The neighbours' walls and the bile channel stand to the plane; S6 draws them down to the lower of 2.0 µm over the focus and 0.6 µm under the plane, 0.05 µm outside S7's cut wall: they always meet and never share a face.
- `uTide`: the floor, an opaque, softly uneven disc at `uCut - depth`: depth 0 until Z -4.35, 1.6 µm from -4.65, never more than 1.1 units (from Z -5.54). It uncovers the loaves where they were painted. From `chromatin` on there is none: haze.

The three as one function: `slab(Z)` in `work/places-numbers.mjs`, in the story `PL.slab(Z)`, which `D3.apply` calls and the sets may.

### Files, one owner each

```
tools/forms/                          B2   the model kit (section 3), shared by any story; its three proofs in tools/forms/proofs/
packages/dive3/
  story.json audio/narration.mp3      B1a
  main.js                             built; B1a commits the first one, after that only the integrator (G, J, D) does
  README.md                           D    put together from src/notes/<owner>.md
  LICENSE-cloud-forest.txt            B2
  data/<name>.bin                     the owner of the model file that writes it (until then B1b's stand-ins)
  src/notes/<owner>.md                each owner its own (B1a.md, S4.md ..): sources, licences, what is illustrative, what is missing
  src/build.mjs harness.html shot.mjs test-dive3.mjs SPEC.md engine/e2..e7                  B1a
  src/sets/dive.js                    B1a  clock, frames, sizes, apply
  src/sets/<level>.js                 B1a  stand-in sets for all twelve levels, and blanket.js, inner.js, cells.js, at the paths below; each scene builder replaces its own
  src/stubs/look.js forms.js lens.js places.js                 B1a  stand-ins; build.mjs takes one only while src/sets/<name>.js is absent
  src/sets/places.js                  B1b  PL: every shared number and curve (below); src/stubs/places.js until it is in
  src/sets/places-data.js             B1b  written by src/models/layout.mjs: lobule plan, channels, corners, cell seeds
  src/models/layout.mjs               B1b  with its helpers beside it (nuc.py, place.py)
  src/models/standins.mjs             B1b  writes stand-in data/*.bin, all ten files
  src/sets/forms.js                   B2   FORMS: the loader of data/*.bin
  src/sets/look.js                    B3   D3: mood, light, families, output, grain            src/test-look.html    the page of 40 balls
  src/sets/lens.js                    B4   LENS: the laptop's camera effects                    src/test-lens.html    its own test page
  src/sets/globe.js region.js         S1   src/models/earth.mjs      data/earth.bin
  src/sets/city.js                    S2   src/models/city.mjs       data/city.bin
  src/sets/park.js picnic.js          S3   src/models/park.mjs       data/park.bin      (picnic.js: the meadow only)
  src/sets/body.js blanket.js         S4   src/models/person.mjs     data/person.bin    (blanket, basket, things, the window's lid)
  src/sets/inner.js liver.js          S5   src/models/organs.mjs     data/organs.bin    (inner.js: organs, cage, window in body's frame)
  src/sets/lobule.js                  S6   src/models/tissue.mjs     data/tissue.bin
  src/sets/cells.js                   S6   src/models/cells.mjs      data/cells.bin
  src/sets/cell.js                    S7   src/models/cell.mjs       data/cell.bin
  src/sets/nucleus.js                 S8   src/models/nucleus.mjs    data/nucleus.bin
  src/sets/chromatin.js helix.js      S9   src/models/dna.mjs        data/dna.bin
```
**Scene builders do not commit `main.js` or `packages/index.json`**: they build to try, and the integrator rebuilds both after each merge.
Entries outside the package (index, `HELPER_COPIES`, manifest, `surface.json`, smoke lists, bench skips): B1a, from the list in `read-our-zoom.md`, section 8.

### `places.js`: `PL`, read only for everyone but B1b
Pure functions and constants, no THREE, usable in node by the model files. **Every number behind it is in `work/places-numbers.mjs`, which is part of this document** [M: runs in node]; the scene plans explain them. Whoever must change one asks the integrator.

```js
PL.geo      { ref, axes, region, city, spot, wheel, wheelAxle, ringC, blanket, bodyGy, gy }   // dive's dgeo*, DGR, DGEO, unchanged
PL.exag(d)  PL.ground(e, n)          // m from Vienna; height in m, bilinear in earth.bin's grid (B1b's stand-in: flat with one ridge)
PL.setGround(FORMS.anchor('ground')) // once, by B1a's load step when the files are in and before any set builds; in node a model file gives it read(buf).anchors.ground; before that ground is 0
PL.danube() -> [[e, n, half], ..]    PL.ring  PL.avenue  PL.canal  PL.meadow  PL.solitary     // 02, 2.1 and 3.2
PL.lane(e, n) -> m                   // the greatest height allowed there (Infinity outside the lane)
PL.body     { Fo, C, Rd, lobule0 /* = Fo */, dome, wall, ah(a, h, z) -> P, stations, joints, head, blanketTop, skin(x, y) -> z, rim(layer, bearing) -> mm, arch(bearing) -> mm }   // 03, 1, 3.7 and 3.8
PL.lob      { seeds, plan(i) -> polygon, corners, veins, channels, own, cells }               // from places-data.js; 03, 3.11
PL.cell     { box /* half sizes */, at, nucleus, cut: 2.27e-6, walls, channels: [{ z: -19.07e-6 }, { z: 19.07e-6 }], kinds, loaves /* the three placed ones */ }   // 04, 1 to 3; m
PL.nuc      { DNUC, terr, walk4, heroPore }                                                   // dive's DNUC and dnucTerr; heroPore (04, 4) from the numbers file
PL.slab(Z)  -> { cut, lid, tide }     // units over the focus; section 2
PL.dna      { path(s) -> { p, T, N, B }, bare: [-120, 50], spools: [{ at, q, s0, s1 }], reader }     // s in letters, nm from the focus; 04, 5
```
**The body's frame moves the liver nearer the skin.** The wall from skin to liver is 27 mm (skin 2, fat 12, muscle 10, deep fat and lining 3), not dive's 54. So in P: `C.z` 0.0217, dome top 0.0917, `Fo.z` 0.0857 (dive -0.0030, 0.0670,
0.0610), skin over the focus 0.1187 [C]. `lobule0` is `Fo` (`C + Rd - 6 x size_lobule`), so the lobules and all inside them move with it. `Fo.x`, `Fo.y`, the dome's radius, the base pair, the clock and everything from the liver inwards are unchanged. dive's `wall_depth` (6 cm) is in no word, mark or panel line, so
`places.js` states its own number and no text changes. The outer world lies 25 mm lower against the focus; nothing comes nearer to the seat for it [C: 03, 3.7].

**The two spools** beside the bare stretch [M: PDB 1KX5's ends joined to the arc]: right, middle (+20.2, -4.4, -3.9) nm, its core turned 75 degrees from straight below to behind the thread; left, (-39.2, -17.7, +3.2), 45 degrees to the front.
Past letter +197 the path curves back 108 letters (no bend tighter than 17 nm) to the reader at (-12, -9, -30) nm. B1b takes the crystal's path from `work/nuc.py` and `work/place.py`, and keeps them beside `layout.mjs`.

## 3. The model kit: `tools/forms/`

Plain ES modules for Node, no packages, no browser but for WebP. Everything is in **model units** (the thing about 1 to 2 units); metres appear once, in the file's `unit`.

```js
// math.mjs    rng(seed) noise3(seed) fbm ridged smin(a,b,k) smax(a,b,k) profile(stations, t, col) onb(n) -> [t1, t2] oct(n) quat*
// field.mjs   sphere capsule roundCone ellipsoid roundBox plane custom | union(k,..) inter diff offset displace warp
//             revolve(prof) extrude(poly, h, round) cells(points, { gap, round })
//             atoms(list, { sigma, iso, tag })      // one closed skin a tag, each with its own colour
//             compile(node) -> f(x,y,z)     gradient(f, p, h)     prims(node)
// nets.mjs    surface(node, { box, cell, project: 2 }) -> Mesh        // surface nets, corners pulled onto the field
// loft.mjs    loft({ rows, sides, at(t, a, j) }) -> Mesh              // at returns [x, y, z, occlusion, pigment]
//             sweep(path, { sides, section(u, a), taper }) limb(path, table) lathe(prof, sides) dome(...)
// sheet.mjs   sheet(at(u, v), { nu, nv, thick, rim }) blade({ length, width, fold, curl })
//             heightfield(h(x, z), { r, rings, cell(r) })             // cells that grow with r
// cage.mjs    subdivide(cage, n, { crease }) shrink(cage, node)
// join.mjs    merge(list) weld(m) joinNormals(m, centre, r) collar(a, b, rng) pressed(m, node, gap)
// scatter.mjs golden(n) poisson(area, d, rng) onMesh(m, n, weight, rng) crowd(list, { leave(item) -> [Zin, Zout] }) -> Crowd
// qem.mjs     decimate(m, target, weightOf, { endpoints: true })
// lod.mjs     levels(m, [{ tris, px }, ..]) -> [Mesh]   onto(fine, coarse)   // each fine vertex's place on the next coarser level
// leave.mjs   clusters(m, leaveOf) -> Mesh              // 32 triangles a cluster, stored in leaving order
// bvh.mjs     build(meshes) -> { near(o, d, max), hit(o, d, max) }
// bake.mjs    light(m, { bvh, reach, rays, ground, sun, thick, bounce }) discs(m, parts) density(m, grid)
// maps.mjs    tile(meshes, { size, box, period }) -> { col, nrm }   relief(size, height) -> nrm   image(w, h, fn)   webp(img, q)
// check.mjs   axes(node) balls(node) gaps(meshes, min) closed(m) facets(m, pxPerUnit) ends(sweeps) unique(crowd) black(m, px)
// pack.mjs    write(file, { meshes, crowds, maps, anchors, stats, hash }) read(buf)
// run.mjs     node tools/forms/run.mjs <model file> [--only <name>] [--check] [--jobs 2] [--cache <dir>] [--src <dir>]
```
```js
Mesh  = { pos, nrm, tan, uv, col, rough, ao, sun, thick, kind, move, cut, idx, from, fromN, leave, thickMax }   // typed arrays; from tan on optional
Crowd = { of, n, pos /* xyz, scale */, quat, tint /* rgb, ao */, win /* Z in, Z out */ }                    // the only crowd there is
```
**Leaving order, one rule for crowds and static meshes**: stored by `Zout` rising, so what leaves first is last; a frame draws the prefix with `Zout < Z`, found by one binary search. `Zin` is read by the vertex shader (born, section 5).
A cluster of a static mesh carries `Zout` only, in `leave`.

A model file:
```js
export default {
  file: 'dna', unit: 6.3e-9, uses: ['./shared-helices.mjs'], sun: null,      // metres a model unit; more sources for the hash; D3_SUN outdoors
  models: { nucleosome: {
    mat: { family: 'lacquer', gloss: false, cut: 'cap', inside: SPOOL_IN, grain: 7, uniforms: {}, body: SPOOL },   // what D3.mat takes: names, or GLSL text
    close: { px: 900, seat: 0.55, Z: -7.5 },            // widest on screen (px), nearest to the seat (m): --turn and facets use both. Z: whose mood lights it, where its finest level begins
    levels: [{ tris: 9000, px: 260 }, { tris: 900, px: 60 }, { tris: 200, px: 12 }],
    seen: ['eight lobes in four tones', ..],            // the written list of section 8
    build(F) { .. return { mesh, tile, anchors }; },
  } },
};
```

**Lifted from the picnic's generator**: fields, nets, decimation, BVH, ray bakes, octahedral and 16-bit packing, noise and rng, `grid`, `lathe`, `tube` (paths in `read-our-picnic.md` section 2). **After the vivarium**: `profile`, `loft`, `limb`,
`joinNormals`, `collar`, `discs`, `density`, `relief` (`imago/surface.ts`, `brood/sculpt.ts`, `craft.ts`, `collar.ts`, `frog/skin.ts`, `botany/mesh.ts`). `loft.mjs` and `join.mjs` are likely close ports: keep the notice there.

**Better than the picnic, each held by a test in `test-forms.mjs`**:
1. Skewed axes throw (`axes`); every primitive's surface is marched and must lie in its own bounding ball (`balls`).
2. Lengths in model units; reach, offsets and steps are arguments; no hidden ground plane.
3. The hash covers one model and its named sources, so an edit rebuilds one model. Target: each under 90 s, the whole set under 6 CPU minutes [E]; the picnic's was about 110 s for everything at every edit [M: reader's run].
4. Digits, tubes, lids, rims and plates are lofts or cages with clean rings; nets are for soft masses only.
5. Sheets have thickness and a rolled rim. `gaps` fails two parts that should be separate and are not.
6. Levels nest (`endpoints: true`) and every fine vertex knows its place on the next coarser level, so levels morph, never swap.
7. `facets`: no silhouette chord more than 0.5 px off the true curve at the `close` size and distance. `black`: the outline at 60 px, for telling kinds apart.

**Real shapes where they exist.** Nucleosome PDB 1KX5; double helix from ideal B-form and 1BNA; the reader 5FLM; the bases the gene's own (`ALB_EXONS.seq`, Ensembl). Ground colour NASA Blue Marble, clouds NASA VIIRS, heights Terrain Tiles: all answered
from here [M]. Source files stay out of git; the generator reads them from `--src <dir>` and the owner's note says where to get them.

### One file format (`data/<file>.bin`, gzip, read with the browser's own `DecompressionStream`)
Little-endian. `'D3F1'`, u32 length of a JSON header, the header, then the arrays, each aligned to 4 bytes. **Every offset is in bytes from the first 4-byte boundary after the header.**
```js
{ hash, stats,
  meshes:  { name: [ { box: [min3, size3], thickMax, tris, arrays: { position: [byteOffset, elements, type], .. } }, .. ] },   // finest level first
  crowds:  { name: { of, n, arrays: { iPos, iQuat, iTint, iWin } } },            // of: the mesh it copies; arrays as above
  maps:    { name: { w, h, col: [byteOffset, bytes], alpha: [..] | null, nrm: [..] | null } },   // WebP
  anchors: { name: any JSON } }
```
`type` is one of `u8 u16 s16 u32 f32`; `elements` counts single numbers, not vertices (three a vertex for `position`).
**The ground's heights** are the anchor `ground` of `earth.bin`: `{ n: 129, half: 64000, h: [..] }`, 16,641 whole metres over the sea, row by row from the south-west corner, east fastest, the spot in the middle.

| array | type | holds |
|--|--|--|
| `position` | 3 x u16, normalised; or f32 | place in `box` (`uBox0 + position * uBox1`; the box is never put into a matrix). `f32` holds the place itself, and `FORMS.geo` then gives the box as 0 and 1 |
| `aN` | 2 x s16, normalised | normal, octahedral (`d3Oct`). The writer never leaves the two adding up to exactly 32767 (it moves one by 1), so `n.z` has one sign in node and in the shader |
| `aCol` | 4 x u8 | square root of the linear colour; roughness |
| `aBake` | 4 x u8 | occlusion; sun; thickness over `thickMax`; tangent angle: byte / 256 x 2 pi, `tangent = cos(a) * t1 + sin(a) * t2` with `(t1, t2) = onb(n)` of the **decoded** normal (below) |
| `aKind` | 4 x u8 | part number; wetness; grain tile (0 to 7) and strength (x 32); movement |
| `aUv` | 2 x u16 | optional |
| `aFrom`, `aFromN` | as `position`, `aN` | optional: the place on the next coarser level, in the same box |
| `index` | u16 or u32 | in clusters of 32 triangles |
| `aCut` | 2 x s16 | for `'cap'`: this surface's signed radius (minus on an inner wall) and the solid's other radius, over the box's longest side (the largest of `uBox1`); 0 means a sheet. `sweep`, `loft`, `lathe` and `sheet` write it |
| `leave` | f32 a cluster | optional: `Zout` |
| `iPos`, `iQuat`, `iTint`, `iWin` | 4 x f32, 4 x s16, 4 x u8, 2 x f32 | a crowd's: place and scale, turn, tint and occlusion, Z in and Z out |

**One frame for the tangent** (Duff and others 2017), the same lines in `math.mjs` and in the vertex head (`work/vert.glsl`, with `d3Oct`):
```glsl
vec3 d3Tan(vec3 n, float b) {                         // b: aBake.w as read, byte / 255
  float s = n.z < 0.0 ? -1.0 : 1.0, k = -1.0 / (s + n.z), m = n.x * n.y * k, a = b * 6.2586416;
  return cos(a) * vec3(1.0 + s * n.x * n.x * k, s * m, -s * n.x) + sin(a) * vec3(m, s + n.y * n.y * k, -n.y);
}
```
18 to 40 bytes a vertex. `write` throws if a 16-bit step is over 1e-4 units at the largest size the mesh draws at (split it; `position` may be `f32` for the land). Maps are WebP: colour and alpha as two grey-safe pictures, joined at load in slices of
10 ms; encoded once by the tools' headless browser, kept by hash.

### The data budget
A third over a line is allowed only if another is under. `run.mjs --check` and the build add it up [all E; the maps from one measured map: colour 0.29 MB, a grey channel 0.27].

| MB | earth | city | park | person | organs | tissue | cells | cell | nucleus | dna | all |
|--|--|--|--|--|--|--|--|--|--|--|--|
| target | 4.3 | 2.4 | 1.5 | 1.6 | 1.2 | 2.4 | 0.7 | 1.4 | 1.4 | 1.1 | **18.0** |
| limit | 5.7 | 3.2 | 2.0 | 2.1 | 1.6 | 3.2 | 0.9 | 1.9 | 1.9 | 1.5 | **24.0** |
| of it maps | 3.2 | 1.1 | 0.7 | 0.1 | 0 | 0.6 | 0.2 | 0.4 | 0.1 | 0.1 | 6.5 |

B1b writes stand-in files of exactly the target sizes (real meshes of noise, real WebP pictures: every texture of the table below, grey, at its size; the anchors `ground` and `blanket`), and the gate times fetch, unzip, decode and upload on q3x. **Load limit**: cold at most 6 s (dive: 5.8 s build [M: part 129]), no step over 100 ms. If 18 MB misses,
the limit is set from that reading, and tissue, nucleus and cell files are cut first (fewer cells carved, sweeps sent as paths). All files are fetched together at the first load step; the story starts when all are built, since seeking may go anywhere.
(The package check allows 16 MB a file, 64 MB in all [S].)

### Textures: at most 100 MB with mipmaps; planned 86 [C]
Grain is drawn at load, 0 bytes to fetch: `uNoise`, one 256 x 256 RGBA, and `uGrain`, an array of eight 256 x 256 tiles (slope in RG, height in B, gloss in A): 0 pores, 1 weave, 2 bark and stone, 3 leaf, 4 ripple, 5 wet tissue, 6 membrane,
7 protein. No shader takes derivatives. (Off on three.js r128, a developer's choice only.) Everything else is baked by `tile()` or `image()`; far pictures are 512 unless named here.

| texture | size | MB | texture | size | MB |
|--|--|--|--|--|--|
| `E0` | 2048 x 1024 | 11.2 | `lob.far12`, `lob.far3` | 1024 colour each | 11.2 |
| `E1` to `E4` | 1024 each | 22.4 | `lob.far3n` | 512 normal | 1.4 |
| `C1`, `C2`, `P1` | 1024 each | 16.8 | `cells.far` | 512, colour and normal | 2.8 |
| `P2` | 512 | 1.4 | `cell.lid` | 1024 colour, 512 normal | 7.0 |
| grain and noise | | 3.1 | `nuc.far` | 512, colour and normal | 2.8 |
| `person.far`, `wool` | 512 colour each | 2.8 | `chrom.far` | 512, colour and normal | 2.8 |

The build adds up what the files declare; a new texture needs a line here first.

```js
// sets/forms.js (B2)
FORMS.load(files) -> done()          // call done() each load step until true; one slice of at most 10 ms a call
FORMS.geo(name, level = 0) -> BufferGeometry    // userData.box = [min3, size3], userData.thickMax: D3.mat reads them
FORMS.crowd(name) -> Crowd    FORMS.tex(name) -> Texture    FORMS.anchor(name)    FORMS.stats(name)
                                    // mat below: level => material, since each level has its own box:  l => D3.mat('wet', { geo: FORMS.geo(name, l), .. })
FORMS.figure(name, mat) -> Group     // all levels of one model;            g.at(Z, px) picks the level and sets uMorph, uBorn
FORMS.swarm(name, mat) -> Group      // an InstancedMesh a level of only the things that ever reach it;   g.at(Z) sets the counts
```
A mesh is never culled by three.js (`frustumCulled = false`) and its groups stay at 0, as in dive.

## 4. The materials (`sets/look.js`, B3)

Own `ShaderMaterial`s as in dive and the picnic: no three.js lights, no tone mapping by three.js, no derivatives. All light is worked out in the content's frame, linear, once a pixel, eye by eye.

```js
D3.u                                        // the one shared uniform object (table below); only D3.apply writes it (and LENS.fail, uFin alone)
D3.apply(Z, t, { az, xr, ar, linear, eye })  // light, medium, haze, slab, output from D3_MOOD and PL.slab(Z); pure in Z and t
D3.mood(Z) -> { aperture, focusHeight, air, keyDir }   // for the lens; keyDir as uKey, in the content's frame (D3.u.uRootW turns it to the world)
D3.mat(family, { geo, gloss, cut, inside, grain, morph, crowd, sun, haze, pull, leave, under, move, side, uniforms, body })
        // gloss: true gives dry its highlight   cut: 'none' | 'ride' | 'cap' | 'plane'   inside: 'slab' | 'tube' | 'ball' | 'mixed' | GLSL of the set's own d3In
        // geo: sets this material's uBox0, uBox1, uThickMax from geo.userData; every entry of D3.u is shared by reference, `uniforms` overrides
        // haze: 'vertex' (default) | 'pixel'    pull: true (outdoors, below)   leave: true (goes outside in, past uGone: D3.leave)   under: 1 (its cut yields to a solid it runs into)              move, body: GLSL of the set
D3.px(at, size) -> px                       // a thing's width seen from the seat, now
D3.lin('#ffc784')   D3.ops(material) -> { v, f, reads }   D3.first(z, order) -> renderOrder
```

| uniform | is | uniform | is |
|--|--|--|--|
| `uKey` | unit vector to the light | `uSeat` vec3 | the placed seat |
| `uKeyC`, `uFillA`, `uFillB`, `uSky`, `uRim`, `uThruC` | colours x strength **x exposure**; the fill is `uFillA + uFillB * N.y` | `uHaze` vec4 | haze a unit; from how far off the seat (the focus's distance); radius of the far sphere, 33.3; what pulled things past the far sphere show in AR |
| `uWrap` vec2; `uWrapA`, `uWrapB` vec3 | the soft edge of the light, `1/(1+w)` and `w/(1+w)`; three channels for tissue (w .36, .16, .10) | `uClose` vec2 | units off the focus where the haze closes: from, to; `uEdge` vec4: x - r^2 y is AR's alpha, r units off the focus; z, whether the closing counts for pulled things; w, how far the air lets you see outdoors, 400 units; `uGone`, a leaving thing's radius (`leave`) |
| `uStrip` vec4 | the cool strip: direction, height | `uMed` vec4 | medium x exposure; 1 in AR |
| `uExp`, `uLamps` | exposure (for a set's own glow); the mood's lamps | `uFin` | 1 finished, 0 linear for the lens |
| `uPlane`, `uCut`, `uLid`, `uTide` | heights over the focus, units (section 2) | `uFarD` | window depth of infinity: `f/(f-n)`; `uNearD` is `n` times that (no reversed depth: nothing in the shell can turn it on) |
| `uZ`, `uT` | Z; story time, s (idle motion only) | `uGrain`, `uNoise` | section 3 |
| `uBox0`, `uBox1` vec3, `uThickMax` | a material's own: the mesh's box and thickest place, set by `D3.mat` from `geo` | `uScale`, `uField` | a `'ride'` material's own: view units a model unit; the carved field's radius, units |
| `uBorn`, `uMorph`, `uShare` | a material's own: 0 to 1 born; place between two levels; least haze | `uCI`, `uRootW` | dive's: world to content, content to world |

**Haze, one set of numbers.** (In AR `uClose` is out of the way, 1000 to 2000: nothing closes, the far band lets go.) `uClose` is 26.6 to 33.3 units (the far sphere's last fifth) but for two places: over the opened body it goes to 3.5 to 5.5 at Z -.7 and 3.3 to 4.9 at -1.05 and opens again by -1.5 (what it hid is let go first, by -1.2),
and from Z -3.9 to -4.2 it goes to 8 to 14 and stays. `uShare` is used by the window alone (Z -1.7 to -2.1).
**In AR** everything nearer to the focus than `D3.edge(Z).x` is whole: haze and closing tint towards the medium there as in VR and never thin a thing out. Only past it (`EDGE` in `look.js`: the far
sphere's last fifth; 5.5 to 6 units at Z -.7, 4.9 to 5.4 at -1.2; 14 to 16.5 from -4.2 on) does what is drawn go over into your room.

**The varyings** are `vP` (place, content frame), `vV` (to this eye, not unit), `vL`, `vLV` (the same two in the model's frame), `vN`, `vCol`, `vBake`, `vKind`, `vUv`, `vHz` (haze, alpha), `vFar` (the backdrop's colour in this direction, and how far off the seat). The vertex head decodes the arrays of section 3, places a copy of
a crowd, folds it to a point outside its `iWin`, morphs, calls the set's `move`, and ends in one of these:

```glsl
void d3Haze(vec3 p) {                                 // haze a vertex, measured from the seat, never from your head
  float h = 1.0 - exp2(-uHaze.x * max(distance(p, uSeat) - uHaze.y, 0.0));
  float r = dot(p, p); h = max(1.0 - (1.0 - h) * (1.0 - d3Shut(r)), uShare);   // d3Shut: 0 to 1 between the squares of uClose
  vHz = vec2(h, clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));              // towards the far colour, vFar.rgb; AR alone, past the clear radius, out into your room
}
vec3 d3Pull(vec3 p) {                                 // outdoors: what lies past the far sphere is drawn nearer along the same look, same size
  vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0);
  float h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);   // hazed by its true distance, at most 0.6
  h = 1.0 - (1.0 - h) * (1.0 - smoothstep(0.5 * uEdge.w, uEdge.w, d)) * (1.0 - uEdge.z * d3Shut(dot(p, p)));   // all gone 400 units off
  // (AR: past the far sphere these fade out over Z 1.3 to .95, and with the air's reach)
  return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}
```
Haze a vertex is right where no triangle is longer than a sixth of its distance from the seat; else `haze: 'pixel'` (74 operations more).
**One far colour.** `d3Far(e)` is the backdrop's colour in the direction `e` from the seat. The backdrop draws it and every haze mixes to it (`vFar.rgb`), so a ground that runs to the horizon ends in the backdrop without a line.

The fragment is `head + the set's body + tail`. The set writes only the surface; `L` is its place in the model, also right on a cut face:
```glsl
struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };   // thin: 1 where light comes through
void d3Body(inout Surf s, vec3 L);
```
**The shared text, final** (compiled in WebGL 2 in this session, all eight families [M]; `work/look.glsl` and `work/vert.glsl` beside this file):
```glsl
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }   // film curve and screen gamma in one, no roots (after Hejl and Burgess-Dawson)
vec4 d3FinO(vec3 c) {                                 // the only output line in the story (exposure is already in the colours)
  c = mix(c, uMed.rgb, vHz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));    // 0: the lens finishes it
  return vec4(c * vHz.y, vHz.y);                      // glass: d3Fin(c, a), the same with uMed.rgb * a and vec4(c, a) * vHz.y
}
vec3 d3Light(Surf s, vec3 V) {
  float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
#ifdef D3_THIN
  vec3 k = clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * s.sun;
  float t = max(-0.8 * dot(V, uKey) - 0.28 * nv, 0.0);
  vec3 dif = uKeyC * k + uThruC * (t * t * t * s.thin) + (uFillA + uFillB * s.N.y) * s.ao;
#else
  float k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun;
  vec3 dif = uKeyC * k + (uFillA + uFillB * s.N.y) * s.ao;
#endif
  vec3 H = normalize(V + uKey);
  float nh = dot(s.N, H), r2 = s.rough * s.rough, a2 = r2 * r2, q = nh * nh * (a2 - 1.0) + 1.0;
  float key = min(a2 / (q * q * (2.0 * s.rough + 1.0)), 16.0) * max(nl, 0.0) * s.sun;
  float e = 1.0 - nv; e = e * e; e = e * e;
  float sky = (0.04 + 0.5 * e) * s.ao;
#ifdef D3_STRIP
  vec3 R = s.N * (2.0 * nv) - V;
  float x = abs(dot(R, uStrip.xyz) - uStrip.w);
#ifdef D3_TWO
  float w = clamp(1.0 - x * 4.0, 0.0, 1.0) + clamp(1.0 - x * 18.0, 0.0, 1.0);
#else
  float w = clamp(1.0 - x / (0.10 + 0.4 * s.rough), 0.0, 1.0);
#endif
  sky *= 1.0 + 3.3 * w * clamp(R.y * 2.2 + 0.1, 0.0, 1.0);
#endif
  return s.alb * dif + (uKeyC * (key * 0.25) + uSky * sky) * s.wet + uRim * (e * s.ao) + s.glow;
}
vec3 d3Dry(Surf s) {
  vec3 dif = uKeyC * (clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun) + (uFillA + uFillB * s.N.y) * s.ao;
  return s.alb * dif + s.glow;
}
vec3 d3Leaf(Surf s, vec3 V) {
  float k = clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0), t = max(-0.8 * dot(V, uKey), 0.0) * s.thin;
  return s.alb * ((uKeyC * k + uThruC * t) * s.sun + (uFillA + uFillB * s.N.y) * s.ao) + s.glow;
}                                                     // d3Water, d3Glass: in look.js
```
**Counted by the plan's rule** [M: `work/ops.mjs`, a script that reads the text]: 1 for each arithmetic operation a component, 4 for a root, a normalize or an `exp2`, 8 for `pow`, no cost for a read. (Part 130's probe counted a multiply-and-add as one, so our count errs high.)
The shared light is **93** operations; haze, medium and output **34** (glass 38); two unit vectors 8: **135 shared in all**, down from about 340.

| family | for | light | shared total | limit a pixel, with the set's body | reads |
|--|--|--|--|--|--|
| `dry` | ground, stone, tile, bark, cloth, hair, all ground pictures | `d3Dry` 31 | 69 | 130 (plain ground plans 110) | 2 |
| `dry`, `gloss: true` | the Earth's sea, metal, satin, territories | 93 | 135 | 165 | 2 |
| `leaf` | crowns, grass, clouds; half precision | 47 | 89 | 105 | 1 |
| `wet` | skin, organs, tissue, cell bodies: THIN and STRIP | 149 | 191 | 225 | 2 |
| `lacquer` | histones, DNA, pores: STRIP and TWO | 124 | 166 | 185 | 1 |
| `water` | sea near by, river: two ripple reads, sky mirrored | 89 | 131 | 160 | 2 |
| `glass` | the person's skin once, the Earth's air: premultiplied, writes no depth | 50 | 96 | 105 | 1 |
| `haze` | what lies behind everything in VR; drawn last | 21 | 42 | 45 | 0 |
| `lamp` | lights, stars: finished in the vertex, additive | 0 | 12 | 15 | 0 |

`cut: 'cap'` adds 58 with `slab`, 65 with `ball`, 76 with `tube` or `mixed` (30 of each are the haze worked out at the cut); a set's own `d3In(d, N)` at most 31 operations (80 with the cut). `leave: true` adds 7, 21 with `haze: 'pixel'`. `D3.ops` is that script; test M holds the limits.

### The cut
- **`'ride'`**: a carved landscape. A vertex gives its place in the plane and its depth under it; the shader puts it at `uPlane - depth * s`, so top edges always lie exactly in the plane, whatever Z. No discard, real channels and walls.
  A `'ride'` mesh stores `position = (x, depth, z)` in model units, depth 0 or more, **downwards**; `s` is `uScale`, view units a model unit; `uField` is the radius of the carved field in units: over its last fifth the relief falls to 0. Both are the material's own.
```glsl
float d3Relief(float r) { return 1.0 - smoothstep(0.8 * uField, uField, r); }
vec3 d3Ride(vec2 xz, float depth, float s) { return vec3(xz.x * s, uPlane - depth * s * d3Relief(length(xz) * s), xz.y * s); }   // called d3Ride(p.xz, p.y, uScale)
```
- **`'plane'`**: discard over `uPlane`, no cut face (the liver's dome).
- **`'cap'`**: a closed solid, or solids nested in one another (hollow wall, folds inside), drawn on both sides. Above `uCut` nothing; a back face through which you look at the cut is drawn **as** the cut, with the cut's own depth.

```glsl
if (vP.y > uCut) discard;
float s = (vV.y + vP.y - uCut) / vV.y;  vec3 d = vV * (1.0 - s);      // eye to cut over eye to here; from here to the cut, along the look
bool cut = !gl_FrontFacing && d3In(d, N) > 0.5;                       // is the place on the cut inside the solid? (d3Slab, d3Tube, d3Ball: work/look.glsl)
gl_FragDepth = cut ? uFarD - uNearD * gl_FragCoord.w / s : gl_FragCoord.z;   // (+ n * 1.5e-5 with `under: n`: this body's cut yields where two solids run into each other)
if (cut) d3Hz = the haze and the alpha at the cut, not at the back face: two walls that draw one cut must give it one colour
if (cut) { L = vL + vLV * (1.0 - s); N = vec3(0.0, 1.0, 0.0); }       // a back face that is not cut is the plain dark inside
```
**The inside test is not optional**: with the plane's depth written, a back face beside the cut would paint the cut into the air in front of the body. Three are ready, plus the set's own formula (the loaf's, unbent, is `work/loaf.glsl`):
`slab` (thickness `T` from the bake: `0 < -dot(d, N) < 1.25 T`), `ball` and `tube` (radii from `aCut`, the tube's axis from the tangent angle); `mixed` takes `tube`
where the vertex has a radius and `slab` where it has none.
**Tried here** [M: `work/cap.mjs`, software WebGL, 4 samples, one eye, a 400 x 400 view of a ball through a floor, against rays worked out by hand; wrong pixels of 160,000]: solid ball 159 and hollow ball by signed radius 202 (their outlines); hollow ball without the
inside test 41,711; without the depth written, the draft's way, 11,376. `slab` on a curved wall: 811 wrong when the wall is a 32nd of its radius thick, 3,272 at an 8th. So `slab` is for sheets bent no tighter than 30 times their thickness; shells and rope use `tube` or `ball`.

These draws lose the headset's early depth test: draw them nearest first, after what is whole. The cut's outline is worked out a pixel at a time, so multisampling does not smooth it: both sides of the edge carry the cut-line colour (the cap's outer line and the last 1.5 px of wall under the cut).
Below a cut, live shade `ao *= mix(0.35, 1.0, exp(-depth / d0))` takes the place of a closed body's baked occlusion.
**B3 proves it at the gate** on q3x: a loaf crossing the floor, both eyes, multisampling on, with its cost beside the same loaf uncut. **Fallback**: real cap geometry at fixed cut heights, eight a loaf, each a level of its own, the cut height stepping between them under the floor's rise.

## 5. The set contract

```js
SETS.cell = function (K) {                 // K: { THREE, newSet, rng, rgb, gauss, value, U } as dive's; K.U is D3.u
  const set = K.newSet('cell');
  return Object.assign(set, {
    L: ZL('size_hepatocyte'), Lkey: 'size_hepatocyte', child: { at, q, r },   // from PL, before any geometry; r optional: the child's drawn extent for test D
    files: ['cell', 'nucleus'],            // data files it needs
    build(K, F) {}, update(S, t) {},       // S.dz is Z; t only for idle motion
    far: 'cell.lid',                       // the picture its parent shows for it, by the name tile() gave it
    cover(Z, view) {}, contains(p, r) {}, sdf(p) {}, prime: [], labels: [], mats: [],          // as dive's
    load(Z) { return [{ family: 'wet', share: 0.45, over: 1.4, ops: 225 }]; },                 // what test H adds up
    counts(Z) { return { draws, tris, points, segs, glass }; },
  });
};                                          // gone: rooms, surKeep, tiers and their cross-fades
D3_BLANKET(set, K, F)  D3_INNER(set, K, F)   // S4's blanket.js and S5's inner.js, called once by S4's body.js
D3_CELLS(set, K, F)                          // S6's cells.js, called once by its lobule.js. Each returns { update(S, t), load(Z), counts(Z) }
```

**Size on screen decides everything, and it is a function of Z, measured from the seat** (`D3.px`; the hand at 1.1 m is 1.3 times larger than its size at the focus says). One unit is about 370 px at the focus.

| a thing's width | how it is drawn |
|--|--|
| under 8 px | not at all: it is in its parent's far picture, painted from its own model. One exception: the DNA thread, from 3 px |
| 8 to 12 px | **born**: its coarsest level, flat on the ground and in the ground's colour there, rises and takes its colour over 0.3 decades (`uBorn`). Opaque throughout |
| 12 to 60 | coarsest level, at most 300 triangles |
| 60 to 250 | middle level, at most 3,000 |
| over 250 | the hero, its edges 4 to 12 px long |

A hero named in a scene plan's table of levels may start sooner or carry more there: that table goes before this one, and test C takes both the start and the triangles from the model file's `levels`.

- **Levels morph.** A finer level starts on the coarser one's surface and moves to its own over 0.2 decades. No two levels of one thing show at once; no cross-fade.
- **Where depth is real.** One pixel of disparity is **21 mm of depth at the focus (0.06 units)** and 3.5 mm on the ground under your seat (0.56 m) [C: 25 px a degree, eyes 63 mm apart]. Less depth than that is carried by the normal and the baked shade, not
  by the eyes; more needs geometry. Carved ground reaches at most 5 units from the focus round you, 3 on a page; less when its triangles run out.
- **Leaving.** A parent is let go only when its child's ground reaches the far sphere (33 units) or the haze has closed over it. A child's ground begins as its parent's picture and must be drawn that far.
- **Ownership at a seam**: the child owns it. The parent leaves a hole of the child's outline; both use the same far picture, light and family there. J bakes all far pictures again at the end, finest first.
- **The person's glass skin** is the only moment of seeing through a body. At most two see-through layers anywhere. The cell's membrane is a cut wall, not glass.

**Seeking.** Every frame is a function of Z, story time (idle motion only) and the seat. Only `visible`, draw ranges, instance counts and uniforms change. Nothing is made, uploaded, sorted or picked after load; no `Math.random`; no allocation a frame.
**The head.** Fades, haze and sizes are measured from the placed seat, never from the live head; only glints use each eye. Nothing moves, shrinks, hides or fades because a head comes close; no `keepClear`; `GL.rig` is never moved; no `getWorld*` on a camera.
**In AR** what lies above the plane is your room and the ground fades out at the far sphere; no scene may need a sky to read.

**Tests** (`test-dive3.mjs`, `shot.mjs`; all written by B1a):

| test | now |
|--|--|
| A, B, E, F, G, K, L, M | dive's, without the core; L for the plane cut and AR; M also holds `D3.ops`; K runs over every scene, the window at every Z |
| C | rewritten to the size table: at every 0.05 decades each model of a set's `counts` is absent under 8 px, present from 12, and its level is the one its px asks for, by the model file's `levels` |
| D | a child's drawn extent (`child.r`, else its unit ball) lies inside the parent's `contains` and its top at most 0.4 units over the focus at f = 1. `liver` needs `r`: its unit ball of 0.1 m would reach 3 mm out of the skin |
| H | section 6: the cost line, triangles, draws, points, glass for each eye; and the build's data and texture sums |
| I | the pop sweep, camera effects off: mean 0.03, tiles 0.15 |
| J | rewritten: at each change of level the last frame of the coarse one against the fine one at `uMorph` 0: at most 0.02 |
| N | new: linear output through the lens's own finishing line against the finished one, within 2 % on eight scenes |

## 6. The headset's budget

**Measured since, and in force instead of the line below** (q3x, 22 December 2026, headset runs part 133): `ms = 0.006 x (sum of share x overdraw x operations) + 1.5 x triangles / 100,000 + 1.3 for a near or far cut`; nothing for a layer itself or for glass. Shading is a third cheaper than planned, triangles are five times dearer: detail goes into the surface (grain, colour, baked light), and a chapter with a cut stays under about 80,000 triangles in view until its own run says more.

What we know [M, q3x]: a refresh at 90 Hz is 11.11 ms, of which 3.4 to 3.6 are not the story's (parts 129, 130); an empty full-eye layer costs 0.26 ms; the first 500 operations over a whole eye 5.03 ms, so **0.0095 ms each** (part 130); 154,000 triangles ran at 65 % GPU at
90 Hz (the picnic, part 122); one glass layer about 0.64 ms, two 1.09 (part 131); dive sits at 90 % in the city and in skin to liver (part 129).

`ms = 0.26 x layers + 0.0095 x (sum of share x overdraw x operations) + 0.3 x triangles / 100,000 + 0.6 x glass layers`, for each eye, added up by test H over 0.05 decades. 85 % of a refresh less what is not ours leaves 5.9 ms.

| limit | settled | while two scales show |
|--|--|--|
| the line above | 4.5 ms | 6.0 ms |
| operations over a whole eye | 300 | 420 |
| triangles | 150,000 | 170,000 |
| draws, the ruler's included | 22 | 26 |
| programs in use | 10 | 14 |
| see-through layers | 1 | 2 |
| points | 20,000 | 20,000 |

**Every row of the journey** [E, on the limits of section 4; `work/rows.py`]. * two scales show. The scene plans say what the triangles are; these numbers stand here only.

| s | what | triangles | draws | ops | layers | glass | ms | | s | what | triangles | draws | ops | layers | ms |
|--|--|--|--|--|--|--|--|--|--|--|--|--|--|--|--|
| 16 | the Earth | 52k | 9 | 87 | .8 | .15 | 1.3 | | 121 | honeycomb * | 58k | 8 | 187 | 1.3 | 2.3 |
| 24 | the river | 112k | 11 | 107 | 1.1 | | 1.6 | | 134 | lobules | 60k | 9 | 195 | 1.3 | 2.4 |
| 49 | the city | 142k | 18 | 125 | 1.3 | | 2.0 | | 142 | cells * | 105k | 13 | 226 | 1.5 | 2.9 |
| 56 | city to park * | 150k | 22 | 138 | 1.4 | | 2.1 | | 153 | one cell | 100k | 13 | 233 | 1.5 | 2.9 |
| 62 | the park | 146k | 21 | 128 | 1.4 | | 2.0 | | 163 | inside it * | 134k | 21 | 274 | 2.0 | 3.5 |
| 72 | the meadow | 122k | 22 | 126 | 1.4 | | 1.9 | | 173 | crowded | 146k | 21 | 262 | 2.0 | 3.4 |
| 82 | the person | 128k | 20 | 126 | 1.5 | | 2.0 | | 181 | the dome opens * | 152k | 23 | 304 | 2.0 | 3.9 |
| 90 | glass skin | 123k | 21 | 165 | 1.6 | .6 | 2.7 | | 193 | soft clouds | 120k | 18 | 255 | 1.8 | 3.2 |
| **93** | the window opens * | 140k | 24 | 177 | 1.6 | .4 | 2.8 | | 208 | beads * | 120k | 15 | 186 | 1.6 | 2.5 |
| 96 | the open window | 95k | 15 | 188 | 1.5 | | 2.5 | | 223 | the bare thread | 128k | 11 | 132 | 1.4 | 2.0 |
| 103 | the cliff | 56k | 10 | 206 | 1.4 | | 2.5 | | 230 | thread to helix * | 139k | 12 | 135 | 1.3 | 2.0 |
| 112 | the liver's dome | 44k | 8 | 213 | 1.3 | | 2.5 | | 255 | twelve letters | 70k | 8 | 107 | 1.0 | 1.5 |

The model has missed before (in part 130 none of three probes landed within 30 % of the older one), so everything is planned under 80 % of the limit in ms; 173 s (76 %) and 193 s (71 %) have the least room. **The gate fails if a measured family probe is over its line here by more than 30 %**: then the factors and every row are done again.

**Pass on q3x**: the whole story at 90 Hz, *Around you* in AR and the VR picture, one run each: in every chapter GPU at most 85 %, 95th percentile at most 12.5 ms, at most 0.5 missed frames a second (single long frames with an unknown cause apart [M: parts 121 to 131]). Probes: `dive3.off` (levels and
parts), `dive3.fill`, `dive3.strip`, `dive3.grain`, `dive3.cap`.

**When a scene misses**, in this order, one A/B round each, stop when it passes: draw nearer things first; make the far ground cheaper; shrink the carved field; drop the strip beyond 2 units; one glass layer fewer; fewer crowd copies at the rim; half precision for `dry`.
Never cut the hero's silhouette, its baked shade or the key light. If it still misses, the scene is shown to the owner with its number; it is not quietly thinned.

## 7. The laptop lens (`sets/lens.js`, B4)

The story's own file; no shell or engine change. `frame` in `src/engine/e7_app.js` is dive3's own copy, with one line changed:
```js
if (GL.renderer.xr.isPresenting || !LENS.draw(GL.renderer, GL.scene, GL.camera, DIVE.z, ts, dt)) GL.renderer.render(GL.scene, GL.camera);
LENS.draw(renderer, scene, camera, Z, t, dt)   // true: it drew the frame; false: draw it straight
LENS.step                                      // 3 full, 2, 1, 0 off; LENS.set(n) from explore's switch, this device's only
LENS.fail(why)   LENS.dispose()
```
**Between B1a's frame, D3 and LENS.** The frame calls `D3.apply(Z, t, { .., linear: !xr && LENS.step > 0 })` first, then `LENS.draw`. The lens takes `aperture`, `focusHeight`, `air` and `keyDir` from `D3.mood(Z)`. Wherever the lens is off, `LENS.step` is 0, and a step changes only
after its frame is drawn: so `draw` never returns false over a linear picture, but for `fail`. `LENS.fail` sets the step to 0 and writes `uFin` = 1, the one other writer of it.


| pass | target | what it does | step |
|--|--|--|--|
| scene | full size, half float, 4 samples, depth | the headset's own shaders, linear (`uFin` 0); at most 2.35 million pixels | 1 to 3 |
| air | a third | 12 steps through a soft noise volume, thicker low down, brighter towards the key; amount `D3.mood(Z).air` | 3 |
| join | full, with mipmaps | shade where things touch (6 pairs of depth reads), air laid over; blur width in alpha | 2, 3 |
| near | half | 32 reads: what is nearer than the focus spreads over its edge | 3 |
| finish | the canvas | defocus (16 reads), near laid over, glow (two mip levels, 0.06 of what is over 0.09), **`d3Curve`**, a slight blue lift in the shade, vignette, fine grain at 5 Hz | 1 (no defocus) to 3 |

- **Focus stands still.** The focus is always 3.5 units from the camera, so the lens focuses there, less the mood's focus height over the sine of the tilt (3.01 units when the cut face is the subject [C]). Blur is their formula, `clamp(aperture * .034 * (focus - z) / z, -.016, .032)` of the
  picture's height, which has no scale in it.
- **The aperture opens as we shrink**: 0 for the Earth (a blurred planet looks like a toy), 0.15 over the city, 1 at the DNA. This is what a real lens does, and it tells the scale without words.
- **The ruler and ladder** are drawn after the lens, straight to the canvas; labels and panel are HTML.
- **Off** in a headset (nothing is even allocated), without half-float targets, on three.js r128, on touch screens under 900 px wide.
- **Quality steps by themselves**: under 42 frames a second for 2.1 s goes one step down, over 56 for 6.4 s one up; a step that fell back within 6 s is not tried again for 42 s. Frames skipped by `pageIdle` do not count.
- **Fails safe.** Every pass is compiled and each target checked at the first page frame. Any error, a lost context or a black centre tile calls `fail`: targets freed, step 0, `uFin` 1, the same frame drawn straight, one line in the console. It puts back the render target,
  `autoClear`, viewport and scissor each frame, and frees everything in `dispose`.
- **The switch in explore is on the page only**: in the HTML pane (`render*`), left out of the canvas pane (`draw*`) on purpose, with a comment there. The harness takes `&lens=0..3`; pictures are taken with and without.

## 8. The first delivery: the rough whole journey

**In**: the whole fall, 0:00 to 4:15, with its recording, ruler, panel and explore walk; all twelve levels in the new light and materials; every hero model below at its accepted quality; every hand-over present and passing test I; *Around you* in AR and VR; the
lens at all steps with one tuning for the whole story; one q3x run that passes section 6.
**Rough is allowed in**: roads, houses and fields beyond 3 km; the park's other people; the picnic's small things; the organs beyond liver, ribs, gut and stomach; Golgi and small vesicles; chromosomes other than number 4; hand-overs that pass the numbers but could be prettier; the lens's tuning by scene.
**Waits**: *In a ball*; more idle movement, the seasons and hour of anything, new sounds, new words, phones beyond "it runs".

### The pictures that decide (recording seconds)
Each at three views: the seat in VR (harness `&sur`, 800 x 800), the same in AR, and the laptop page at 1280 x 720 with the lens. Read the seat's picture first. After S1 to S9 the same seconds are taken on q3x through the bench.

| t | Z | must be plain at a glance |
|--|--|--|
| 6, 16 | 7.02, 6.39 | a real half-lit Earth, Europe known at once; at 16 s the night line runs from Kharkiv over the Aegean into Libya, lights on the Volga and in Egypt, Italy in evening light |
| 24, 33 | 5.82, 4.96 | snow and valleys of the Alps in low light; the Danube as water |
| 42, 52 | 4.17, 3.35 | a city at dusk: courts, roofs, river, ring road, lamps in the streets |
| 60, 72 | 2.58, 1.26 | trees with shape and long shadows; the wheel; people |
| 79, 84 | 0.48, 0.09 | one person you believe, on a blanket with thickness, in the sun |
| 90, 96 | -0.27, -0.63 | organs in a glass body; then skin, fat and muscle in section |
| 105, 112 | -1.15, -1.53 | a wet, glossy liver under the wall; the honeycomb beginning |
| 125, 134 | -2.30, -2.91 | lobules as carved ground: walls, vein, corner vessels, blood running in red channels from the corners to the middle |
| 140, 153 | -3.31, -4.09 | walls one cell thick; red cells in single file, dimpled |
| 163, 177 | -4.63, -5.18 | one crowded cell; mitochondria cut open; sheets with ribosomes; the nucleus ahead |
| 183, 192 | -5.45, -5.88 | a double envelope with thickness, eightfold pores; soft separate territories |
| 205, 217 | -6.51, -7.07 | chromosome 4 dissolving into beads; spools with nearly two turns of thread |
| 232, 240, 255 | -7.71, -7.96, -8.40 | the bare stretch between two spools; the grooves; at last twelve letters of a jewel |

### How a model is accepted
`node packages/dive3/src/shot.mjs --turn <model>` draws the model alone in its real material and its scale's mood (`D3.mat(mat.family, { ...mat, geo })` from the model file's `mat`, then `D3.apply(close.Z)`), at the size and distance of its closest moment (`close`): six sides, the top, and the story's own view; beside them the same as plain grey clay, and its triangles. One sheet of at
most 1600 x 1200. A model goes on when:
1. the kit's checks pass (axes, balls, gaps, facets, budget of each level);
2. every line of its `seen` list is answered *yes* on the clay sheet as well as the coloured one, by a reviewer who did not build it;
3. none of these shows anywhere: flat facets on an outline; parts grown together; a sheet without thickness; anything floating; copies that repeat visibly; one even plastic gloss; a black shadow; a seam; a stretched pattern;
4. beside today's dive at the same second it is plainly better. (Beside a vivarium close-up it holds its own in finish: a private comparison, never shown.)

At most two rounds for each model; then the best one goes in, with what is missing written in the owner's note (`src/notes/`).

### The hero models and what must be seen

| model (owner) | triangles, finest | must be seen |
|--|--|--|
| Earth (S1) | 37k | true coasts; cloud swirls with their own shadow; sun on the sea; a thin blue edge; night lights |
| Alps and Danube (S1) | 90k, 80k drawn | separate valleys and ridges, snow above rock above forest; a river with banks that widens and turns as the real one |
| city blocks (S2) | 700 each, 14 nearest | closed courts, pitched roofs with ridges and chimneys, windows lit unevenly, streets as wide as real ones; no two neighbours alike |
| Giant Ferris Wheel (S3) | 13k | two rims of thirty straight sides, cable spokes, 15 red cabins hanging level, leaning supports; true 65 m |
| trees, three kinds (S3) | one of 14k, 26 of 900 | trunk, forks with a collar, leafy clumps with gaps and dark insides, light through the rim; different outlines |
| person (S4) | 45k | two arms, two legs, each hand five separate fingers with nails, feet with five toes, collarbones, knees, weight resting on wool; asleep |
| face and hair (S4) | 12k of these | closed lids with thickness, lips, nostrils, ears with folds, locks of hair at a natural hairline; judged with and without the sunglasses; no real person's likeness |
| blanket and basket (S4) | 14k | a thick wool edge, a hem that turns with the folded corner, fringe on that corner, folds round the body; woven basket |
| organs (S5) | 40k | liver with two lobes and a sharp lower edge, gallbladder, stomach, folded gut, ribs with cartilage; wet, separate, in contact |
| window in the wall (S5) | 25k | thin skin layer, fat in lobes with threads between, striped muscle with sheen, rib cartilage in the far wall, the diaphragm's thin sheet lying on the liver; no gap of air |
| lobule ground (S6) | six levels of about 45k | walls one cell thick that branch outwards, open red channels between, central vein, three vessels at the corners; no even grid |
| liver cells (S6) | 38k for 15 | many-sided bodies, tight neighbours, the bile channel between two, fine fingers on the blood side |
| red cell (S6) | 1.2k | a disc dimpled on both sides, 8 by 2 µm, slightly bent in the narrow channel, never a capsule |
| Kupffer cell (S6) | 4k | a star-shaped cell whose arms hold the channel's wall |
| mitochondrion (S7) | 3.6k, 3 kinds | two membranes; when cut, folds that grow from the inner one and stop short; 0.70 to 0.80 µm wide, 1.1 to 2.5 long |
| rough and smooth ER (S7) | 25k | stacked sheets with real thickness joined at their edges, ribosomes on them; smooth tubes that branch; joined to the envelope |
| envelope and pore (S8) | 6k a pore | two membranes that meet in the pore's rim; eightfold ring on each side, eight threads out, a basket within |
| territories (S8) | 50k all | soft clouds made of a visible rope, dense and loose parts, clear gaps between them, some against the envelope; number 4 warm |
| nucleosome (S9) | 9k | eight lobes in four tones as in the crystal; DNA nearly twice round, left-handed, its ends leaving straight and apart; both grooves; tails |
| chromatin thread (S9) | crowd | spools at varied turns, thread between them always visible and joined to them; loose, no coil |
| the reader, RNA polymerase (S9) | 8k | a deep cleft, thread in and out, RNA trailing; no label |
| double helix (S9) | 40k | right-handed; wide and narrow groove (2.2 and 1.2 nm); backbones as linked units, not hoses; flat bases with one or two rings, stacked; 2 or 3 bonds; the real letters |

### The panel, the small print, the credits: the one list
**Main conversation decides the wording**; these are proposals. B1a puts them into `e3_story.js` (`SMALL`) as they stand here; every line not named stays dive's, word for word. None is spoken: the recording does not change.

| band | line |
|--|--|
| Earth, added | "The clouds are one real day's, 19 June 2021 (NASA). The evening runs faster than a real one." |
| river, replaces the credit | "Away from Vienna, mountains are drawn twice as high. Ground: NASA Blue Marble. Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others). The Danube and Lake Neusiedl: Natural Earth (public domain). The lights are the airports of the network story and the cities near Vienna." |
| park, replaces "generic figures" | "The people are made-up figures, nobody's likeness." |
| chromatin, added | "The pale shape on the thread is an RNA polymerase, drawn from its known structure; its place is our sketch." |

**Records.** Each owner writes into its own `packages/dive3/src/notes/<owner>.md`, as it fetches: source, address, licence, date, the credit line asked for (Terrain Tiles: its full attribution text, checked against their current list), and what is illustrative. D puts the README together from the notes and copies the sources into `docs/data-and-permissions.md`.
Sources: NASA Blue Marble and VIIRS (GIBS), Terrain Tiles, Natural Earth, PDB 1KX5, 1BNA and 5FLM, Ensembl, ANSUR II, the papers in 03 and 04, Cloud Forest (MIT).

## 9. The build order

This machine has four cores, so a workflow runs two builders at a time [S: AGENTS.md, CPUs less two]. Each builder works in its own worktree on its own files, commits by explicit path, never pushes, and runs at most one browser.

**Base**: B1a, B1b, B2, B3 and B4 can all start at the same moment from this document alone, in any order. What one needs of another it takes as the stand-in below; nobody waits.

| | package | delivers | checks | tokens said / likely |
|--|--|--|--|--|
| B1a | the spine: the story opens and falls | `story.json`, `src/build.mjs`, `harness.html` with `&model=` and `&lens=`, `shot.mjs` with `--turn`, `test-dive3.mjs` (tests A to N), `SPEC.md`, `engine/e2` to `e7`, `src/sets/dive.js`, `src/stubs/{look,forms,lens,places}.js`; stand-in sets for all levels (`src/sets/<level>.js`), plain lit balls in the new contract, with the slab and the `D3_*` calls in place; entries elsewhere, the panel list, the audio | `build --check`, `test-dive3.mjs`, `check.mjs packages/dive3 --load`, `shot.mjs --compile`, `--clear`, smoke's block for the new story: all on the stubs | 0.6 / 1.4 M |
| B1b | the places and the stand-in data | `src/sets/places.js`, `src/sets/places-data.js`, `src/models/layout.mjs` and its helpers (lobule plan, rim table, `path(s)`, spool poses), `src/models/standins.mjs` and the 18 MB of `data/*.bin` it writes | in node alone: `layout.mjs --check` (every number of `work/places-numbers.mjs` and every name of `PL` in section 2; `work/t.mjs`'s lines; the plan's seed; `path(s)` tangent to tangent), `standins.mjs --check` (each file read back by the text of section 3, its size within 2 % of its target) | 0.3 / 0.6 M |
| B2 | the model kit | `tools/forms/`, `sets/forms.js`, `LICENSE-cloud-forest.txt`, three proofs in `tools/forms/proofs/`: a five-fingered glove, a cut mitochondrion, a rolled blanket corner | `test-forms.mjs` (the seven points of section 3), a packed file read back within a 16-bit step, prefix and `Zin` against a slow count | 0.8 / 1.9 M |
| B3 | light and materials | `sets/look.js`, the eight families, grain, mood, haze, pull, the three cuts, `D3.mood`, `D3.ops`; `src/test-look.html`, a page of 40 balls (families x moods) and one ground of each cut | limits of section 4, purity, straight against finished-linear within 2 %, the cut against rays as in `work/cap.mjs` with two eyes | 0.8 / 1.9 M |
| B4 | the laptop lens | `sets/lens.js`, `src/test-lens.html` | every step on and off, resize, forced failure at each pass, nothing left behind after `dispose`, no call in a headset session | 0.4 / 1.0 M |
| G | base gate | the five joined, no stub in the build any more; B2's proofs in B3's materials in the story; the q3x runs below; mood, families and cost line corrected, **then frozen** | below | 0.4 / 1.0 M |

| stand-in | who uses it | what it is |
|--|--|--|
| `D3` | B1a: `src/stubs/look.js`; B2 and B4: in their own test pages | `D3.mat` gives a `MeshBasicMaterial`-like shader with `vN` as light, and decodes the box; `D3.apply` sets `uPlane`, the slab, `uFin`, `uSeat`; `D3.mood` gives `{ aperture: .5, focusHeight: 0, air: .5, keyDir: uKey }`; same names, same arguments |
| `FORMS` | B1a: `src/stubs/forms.js`; B3: in its page | `load` true at once; `geo` a sphere of 1,000 triangles with every array of section 3; `crowd` 100 copies by `golden`; `tex` a grey 4 x 4; `anchor('ground')` null: `PL.ground` stays 0 |
| `LENS` | B1a: `src/stubs/lens.js` | `draw` returns false; `step` 0 |
| `PL` | B1a: `src/stubs/places.js`, until B1b's `src/sets/places.js` is in | every name of section 2 with the numbers of `work/places-numbers.mjs` pasted in; `lob` dive's even lattice; `ground` 0; `dna.path` the plain arc |
| `PL` | B2, B3, B4 | not needed: their proofs use their own numbers; B3 pastes `slab(Z)` into its page as `PL.slab` |
| data files | B1b, B3 | the format of section 3 by a 40-line writer of their own (B1b's makes the 18 MB set); B3's is thrown away when B2's `pack.mjs` is in, B1b's files give way one by one to the scene builders' |

**No two of them write one file.** `build.mjs` puts `src/stubs/<name>.js` into the bundle only while `src/sets/<name>.js` is absent, so the five branches merge without a conflict and each part takes over as it arrives. A stub is never edited by anyone but B1a; D takes the four out at the end.

**The gate on q3x** decides, in this order: (1) the cut: right in both eyes, its cost; (2) one probe a family against section 4's limits at 0.0095, within 30 %; (3) the load with 18 MB; (4) 150,000 triangles in 22 draws at 90 Hz; (5) the bare fall passes section 6. Each has its fallback: real cap
geometry; recount and new rows; smaller tissue, nucleus and cell files; 130,000 and 20 with the city, park and cell rows cut; no scenes until it does.

**Scenes**, after the gate. Lane one goes from the inside out, lane two from the person up, so each finds its finer neighbour's far picture ready; until then it uses B1b's grey ones.

| order | lane one | tokens | lane two | tokens |
|--|--|--|--|--|
| 1 | S9 helix, nucleosome, chromatin, reader | 1.2 / 2.7 | S4 the person, blanket, basket, lid | 1.3 / 3.0 |
| 2 | S8 nucleus | 0.8 / 1.9 | S3 park, trees, wheel, meadow | 1.0 / 2.4 |
| 3 | S7 one cell | 1.0 / 2.3 | S2 the city | 0.8 / 1.9 |
| 4 | S6 lobules and cells | 1.2 / 2.8 | S1 the Earth and the river | 0.9 / 2.1 |
| 5 | S5 window, organs, liver (needs S4, and S6's ground picture and levels 1 and 2) | 0.9 / 2.1 | | |

From the base each needs its rows of `PL`, `D3.mat`, `FORMS`, the kit, its mood rows. It gives its sets, its model file and data file within its budget line, its far pictures, `seen` lists, `load(Z)`, its note in `src/notes/` with its sources. It does not commit `main.js` or `packages/index.json`: the integrator rebuilds. Its checks: `run.mjs --check`, `--turn` for each hero, tests A to
H and N, `shot.mjs --band` for its bands and `--clear`, the three views at its seconds, one q3x reading of its bands (one agent measures at a time). Its models are judged **before** it dresses the scene.

**Seams, who gives what**: S9 gives S8 the grain and beads of chromosome 4; S8 gives S7 the envelope's coarse level; S7 gives S6 its cell's lid; S6 gives S5 the lobule ground's picture; S4 gives S3 the person's field, three poses and the blanket's outline (S3 presses the grass), and S5 the body's frame through
`D3_INNER`; S5 gives S4 nothing: both cut along `PL.body.rim`; S3 gives S2 the park, S2 gives S1 the city, each as a far picture.

| | end | tokens said / likely |
|--|--|--|
| J | the journey: all far pictures baked again, finest first; every seam swept; the mood and lens over the whole; load and size | 0.8 / 1.9 M |
| M | q3x: whole runs in AR and VR, the seconds' pictures, A/B rounds for what misses | 0.3 / 0.7 M |
| R | one review of pictures against the lists, one of code (two reviewers) | 0.7 / 1.4 M |
| F | one fix round, every finding | 1.2 / 2.8 M |
| D | registration, the README from `src/notes/`, the stubs out, `docs/data-and-permissions.md`, credits, story lists, release, logbook | 0.4 / 0.7 M |

**Sum**: base 3.3 / 7.8, scenes 9.1 / 21.2, end 3.4 / 7.5: **about 16 million tokens said, 37 likely** [E], the main conversation's own not counted. The owner's first look is after the gate and order 1: the last chapters and the person, real, in the falling story.

## 10. What could go wrong

- **The cost line is a guess until the gate.** Two scales at once in motion has never been measured with this kind of geometry; the cut's cost on q3x is unknown.
- **The headset picture is not the laptop picture.** The judge is the seat; the lens may not rescue a weak model.
- **Hand-overs without cross-fades** rest on far pictures matching their models. If one fails test I after its fix round, that one seam may use a cross-fade of at most 0.15 decades, opaque by dither of whole instances, never by blending.
- **The well over our cell** (153 to 171 s) is new: its bottom lies up to 0.34 units under its neighbours' tops. Seam pictures at 153, 156, 161 and 172 s, page and seat, decide it.
- **The plane cut in VR** replaces a room some may miss. It is shown at the gate; what going back would cost is not known well (0.2 to 3.4 ms).
- **Untested until worn**: comfort of the open landscape, legibility of the ruler over brighter media, shimmer on cut edges, blur of fine detail at rest.

## 11. What each finding became

| | finding | now |
|--|--|--|
| 1 | cut face at the wrong depth | the plane's depth is written, and an inside test added without which that fails; tried in software, proved on q3x at the gate; fallback real caps (4, 9) |
| 2 | shader text dearer than its limits | light 93 operations, haze and output 34, counted by script; new limits; every row at 0.0095 (4, 6) |
| 3 | data over its limit | target 18 MB, limit 24, a line for each file; load timed with stand-ins (3) |
| 4 | texture memory never summed | limit 100 MB, every texture listed, 86 planned (3) |
| 5 | rows over the limits, 92 to 95 s missing | limits 150,000 and 22, two scales 170,000 and 26; the row for 93 s added; nothing is over (6) |
| 6 | three lists of changes unmerged | merged here with exact names; the lists are gone from 02 to 04 |
| 7 | *In a ball* has no clip | left out and said so; what it would take (2) |
| 8 | blanket, basket, lid without an owner | S4, `sets/blanket.js`; the lid along `PL.body.rim` (2) |
| 9 | shared layouts nobody writes | B1b: `places.js`, `layout.mjs`, rim table, `path(s)`, spool poses (2, 9) |
| 10 | the lift tears the cell from its neighbours | no lift; the cell is cut lower and its lid sinks (2; 04, 1) |
| 11 | no blood in the lobules | red channels flow from corners to vein from Z -2.0 until the red cells take over (03, 3.11) |
| 12 | mitochondria too big | 0.70 to 0.80 by 1.1 to 2.5 µm, 17 % of the cell; the number drawn is called ours (04, 3) |
| 13 | wall 54 mm thick | 27 mm; the liver lies nearer the skin in `PL.body` only (2; 03, 3.7) |
| 14 | air under the ribs | cartilage bent headward into the far wall, drawn about 3 cm higher than it is, diaphragm and lining on the liver (03, 3.8) |
| 15 | relief that reads as depth | 21 mm, 0.06 units, at the focus; trunk channels at least that deep (5; 03, 3.11) |
| 16 | tests C and J read what is gone | rewritten, by B1a (5) |
| 17 | the Earth at 16 s | the mood row stays; words and list now say what it shows (8; 02, 5.1) |
| 18 | panel lines without an owner | one list, B1a puts it in; lens switch page only (7, 8) |
| 19 | sources unrecorded | each owner in its note, D in the README and `docs/data-and-permissions.md` (8, 9) |

Every other change the scene plans asked for is in sections 1 to 9. Refused: 04's lift (it moves the cell but not its neighbours); 03's lobule layout written by S6 (S6 starts after the gate: B1b writes it); 04's cut that takes the back face's own depth (finding 1).
