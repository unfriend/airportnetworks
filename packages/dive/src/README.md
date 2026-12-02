# The dive's sources

The story's own notes are `packages/dive/README.md`; the set interface is `SPEC.md`. This file holds the shared look
chunks' interface.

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
  helix; `dnaWarm` chromosome 4's territory; `let` calmer letters of equal lightness; `mitoSea*` the owner's alternative
  (show both); `tissue` the re-keyed inside of the body (dark cells, luminous blood, violet nuclei).
- **`DIVE.medKey`** (the art review's top 1): false; a set that re-keys the body's inside (lobule, liver, cell) sets
  `DIVE.medKey = true` in its factory, and `diveMed` then reads `DIVE_MED_KEY` (a deep wine, -2.6 to -6.45, darker than
  `DPAL.tissue.cyto`) for the backdrop, the clear colour, `uDFog` and `uDMed`. One switch for all three sets.
- **`diveClip(mat, { plane: false })`**: no section plane and, around you, no clear room: only the clear ball about your
  head and the far sphere there, the core's radius and floor in a ball. For the leaf (the helix), which nothing lies
  under. Mixes with the other options (`shell`, `pos`, `points`). Run `shot.mjs --clear` after using it.
- **`mat.userData.diveAdd = true`** before `diveClip` (S5): an additive material drawn with `CustomBlending` (rgb one,
  one; alpha one, one minus source alpha; alpha = how much it glows) still fades as an additive one around you.
- **`dnucLit(K, set, o)`** (nucleus.js): any of `o.self` (0.10), `o.rimK` (0.34), `o.rimC` (`DPAL.rim`), `o.gloss`
  (0.16), `o.shine` (28, fixed at build), `o.haze` (0) given lights it by `diveLitG`, and `o.haze` mixes it towards
  `uDMed` by `diveHaze`. Their uniforms `uLit` (Vector4: self, rimK, gloss, haze) and `uLitC` (Color) may be driven in
  `update`. `o.frag` may change `base` and `n`; `o.clip` adds diveClip options (`{ plane: false }`). None of these
  given: lit exactly as before. Do not paste `DIVE_LIT` or `DIVE_HAZE` in `o.fhead` of an opted-in call (already there).
