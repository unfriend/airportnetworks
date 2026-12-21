# dive2's sources (All the way in: new look)

The sources of `packages/dive2/`, the Cloud Forest redo's working copy of *All the way in* (`packages/dive/`, which stays
as it is): the Cloud Forest test scene, plan row CF, its plan `docs/history/cloud-forest-dive-plan-2026-12-21.md`. Copied
from dive's `src/` on 21 December 2026 (stage 2a); what changed from dive is listed at the top of `../README.md`. The
look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code copied.

The story's own notes are `packages/dive2/README.md`; the set interface is `SPEC.md`. This file holds the shared look
chunks' interface.

- **dive2's bench switches** (stage 2a; `../README.md`, "Switches for the bench"): `DIVE_NOISE_HASH` is `diveNoise`'s own
  text inside `DIVE_OCTAVE` (the chunk's text unchanged); `dive2.noise` 1 swaps it for `DIVE_NOISE_TEX` (one lookup in
  the tiling texture `DNZ`, uniform `uDNz`, given to each swapped material by `diveDx`); `diveFill(mode, parent)` is
  `dive2.fill`'s probe, one opaque layer over each eye (`DFILL`). Both run only on a bench page (and in the harness with
  `&ab=`); a set never calls them.

## Shared look chunks

All in `sets/dive.js` (pasted before every set) unless named. Nothing uses them by itself: a set opts in, and until it
does no picture changes. A material that pastes a GLSL chunk must go through `diveClip` (that gives it `DIVE.u`, so the
uniforms below, and `vDiveP`, the fragment's place in the content frame, view units, the focus at 0). Paste each chunk
at most once a shader (each declares its own uniform), into the fragment shader, before `main`. The light is the one
direction `(-0.45, 0.6, 0.65)` in view space.

- **`DIVE_LIT`** (S1). `vec3 diveLit(vec3 base, vec3 n, vec3 v, vec3 rimC, float rimK, float self)` and
  `vec3 diveLitG(..., float gloss, float shine)` (diveLit is gloss 0.16, shine 28). n, v unit, view space (v towards the
  eye). Ambient `mix(0.30, 2 uDMed, 0.35)` times a hemisphere (0.7 to 1.3 by n.y), `0.60 df + 0.14 wrap²`, `+ self`
  (times base), `+ rimC rimK fresnel^2.5`, `+ gloss` highlight. Declares `uniform vec3 uDMed` (the medium's colour
  `diveMed(Z)`, written each frame on every device; `uDFog` is only set around you). Cost: about 25 flops a fragment
  more than a lambert line; no draw, no texture.
- **`DIVE_HAZE`** (S3). `float diveHaze(vec3 p)`, p = `vDiveP`: 0 up to 1.05 times the focus's distance from the eye,
  1 from 2.2 times. Declares `uniform vec3 uDHz` (the eye in the content frame: a page's camera, 3.5 view units out; your
  eyes around you). The caller mixes: `col = mix(col, med, k * diveHaze(vDiveP))`. Cost: a length and a smoothstep.
- **`DIVE_BALL`** (S2; paste `DIVE_HAZE` first). `vec3 diveBall(vec2 c, float r2, vec3 base, float px, vec3 med,
  float haze, vec3 p)`: a point sprite as a lit ball. `c = (gl_PointCoord - 0.5) * 2.0`, `r2 = dot(c, c)` (discard
  `r2 > 1` first), px the sprite's size in pixels (pass `gl_PointSize`'s value as a varying), med the medium (e.g.
  `dpalV3(DPAL.nucleoplasm)` or `uDMed`), haze the strength of `diveHaze(p)` (0: none, as the park's crowns), p =
  `vDiveP`. The limb goes towards med by colour over its last 2.5 px, never by alpha (the sprites write depth). Replaces
  a lambert line: about the same cost plus the haze.
- **`DPAL`** (S4): `{ dna, dnaWarm, core, rim, rimWarm, mito, mitoIn, mitoSea, mitoSeaIn, nucleoplasm, cytoplasm,
  tissue: { cyto, membrane, nucleus, blood }, let: { A, T, G, C, N } }`, colours `[r, g, b]` or `'#rrggbb'`.
  `dpalRGB(c)` gives `[r, g, b]`, `dpalV3(c)` a GLSL `vec3(...)` literal. `dna` is DNA's one colour from the grain to the
  helix; `dnaWarm` chromosome 4's territory (`#ffb25e`, nucleus.js's `DNUC.lit`: the first `#ffcf8a` read khaki under
  `DIVE_BALL`'s cool rim); `let` calmer letters of equal lightness; `mitoSea*` the owner's alternative
  (show both); `tissue` the re-keyed inside of the body (dark cells, luminous blood, violet nuclei).
- **`DIVE.medKey`** (the art review's top 1): false; a set that re-keys the body's inside (lobule, liver, cell) sets
  `DIVE.medKey = true` in its factory, and `diveMed` then reads `DIVE_MED_KEY` (a deep wine, -2.6 to -6.45, darker than
  `DPAL.tissue.cyto`) for the backdrop, the clear colour, `uDFog` and `uDMed`. One switch for all three sets; every
  set's factory runs at load, so in the story (and the harness) it is always on.
- **`diveClip(mat, { plane: false })`**: no section plane and, around you, no clear room: only the far sphere there
  (no clear ball about your head since 14 December 2026), the core's radius and floor in a ball. For the leaf (the helix), which nothing lies
  under. Mixes with the other options (`shell`, `pos`, `points`). Run `shot.mjs --clear` after using it.
- **`diveClip(mat, { room: false })`** (v329): around you no clear room, only the far
  sphere; in a ball and on a page the plane and the core as usual. For a tall landmark beyond the focus that should stand
  whole over the floor: the Giant Ferris Wheel (park.js `dgrWheel`, its lines and its mesh), which the room's floor cut
  to a stub from Z 2.5 to 1.65. Mixes with `shell`; `plane: false` wins over it.
- **`DIVE_FOGA`** (v329; pasted by `DIVE_FADE_F` and `DIVE_FACE_F`, so every material through `diveClip` and every cut
  face has it). `vec4 diveFogA(vec3 c, float a, float k)`: a fade by k towards the far sphere, to `uDFog` (the
  backdrop's colour) in VR around you (in a ball and on a page k is 0), to nothing in AR (`uDAR` 1). How depends on the
  material's blending, `uDBl`: drawn opaque (0) colour and alpha times 1 - k, premultiplied, so its alpha reaches the
  passthrough; while it blends (1: transparent, or not `NormalBlending`) the alpha alone (the blend multiplies the
  colour by it again). `diveClip` gives each material its own `uDBl` (`diveBlU`, one per uniforms object, kept in
  `mat.userData.diveBl`); a material that turns see-through while a level fades in does so with **`diveSee(m, see)`**
  (transparent, depthWrite and `uDBl` together; body.js, liver.js, nucleus.js `dnucFade`, helix.js, the stub), never by
  setting `transparent` alone (test L checks it); a cut face that turns see-through takes `diveBlU(mat, mat.uniforms)`
  itself (body.js's face). `vec4 diveFaceFogA(vec3 c, vec3 p, float a)` (`DIVE_FACE_F`) is a cut face's whole fragment
  colour, as `vec4(diveFaceFog(c, p), a)` was. A shader of a set's own that fades with `uDFade` pastes `DIVE_FOGA` after
  declaring `uDFog` (cell.js's box, mitochondria and reticulum); `uDAR` is declared once whatever pastes it (an
  `#ifndef` guard, with `uDBl`) and is in `DIVE.u` (`uDBl` is not: a material without its own reads 0). Use it, never
  `mix(c, uDFog, k)`, for anything that fades at the far sphere: in AR that painted a grey or wine rim over the room.
- **AR around you** (v329, `src/SPEC.md` "Surround", "AR"): `diveApply(..., { ar })` (the engine: `xr && !XR.clear`,
  unless the bench's `dive2.asvr`) sets `DIVE.ar`, `uDAR`, hides `DIVE.bg` and, with `DIVE.arOpen` (true), leaves the
  solid levels' rooms out; `engine/e2_scene.js` keeps the clear transparent. The harness fakes it with `&sur&ar` (the
  clear transparent over a drawn grey grid for the room; `&far=<m>` sets the far sphere for measuring). The scale's dark
  plate shows in AR around you too (`DIVE.xr && DIVE.ar`). Tests: `test-dive2.mjs` L (the switches, `uDBl`, the wheel),
  `shot.mjs --compile` M (every mode's shaders compile; the room's share per band).
- **`mat.userData.diveAdd = true`** before `diveClip` (S5): an additive material drawn with `CustomBlending` (rgb one,
  one; alpha one, one minus source alpha; alpha = how much it glows) still fades as an additive one around you.
- **`dnucLit(K, set, o)`** (nucleus.js): any of `o.self` (0.10), `o.rimK` (0.34), `o.rimC` (`DPAL.rim`), `o.gloss`
  (0.16), `o.shine` (28, fixed at build), `o.haze` (0) given lights it by `diveLitG`, and `o.haze` mixes it towards
  `uDMed` by `diveHaze`. Their uniforms `uLit` (Vector4: self, rimK, gloss, haze) and `uLitC` (Color) may be driven in
  `update`. `o.frag` may change `base` and `n`; `o.clip` adds diveClip options (`{ plane: false }`); `o.axes` passes the
  model's x and y axes in view space (unit, the model view times the instance) as `vAx`, `vAy`, so `o.frag` can carry a
  normal bent in the model's frame into view space with `mat3(vAx, vAy, cross(vAx, vAy))` (the spools, since the
  frame-time round of 3 December 2026: screen derivatives a pixel cost 0.42 ms in the chromatin band). None of these
  given: lit exactly as before. Do not paste `DIVE_LIT` or `DIVE_HAZE` in `o.fhead` of an opted-in call (already there).
- **`dgrFrame(Z, t)`** (city.js): the ground's shared uniforms; `t` the story time for the cloud shadows (`DGR_CLOUD`,
  `dgrCloud(en)` in `DGR_UNI`: two noise taps drifting at 4.3 m/s, darkening the ground up to a quarter), only while
  `DGR.cloud` lets them show (Z 2.7 to 2.3 in, 0.8 to 0.5 out); elsewhere `uT` stays 0, so a call without `t` (the
  picnic's) changes nothing.
- **Telling a cut's inside**: in a frame that turns the winding over (the helix's), `gl_FrontFacing` is false on every
  face you see; tell the inside by the normal facing away from the eye (`dot(vN, vV) < 0.0` in `dnucLit`'s `o.frag`).
- **The labels' shadow** (scale.js): no plate quads; each label's fragment lays a soft dark lozenge under its text,
  strength `uPlA` (by Z, `SCALE.plate`) times the label's alpha squared.
