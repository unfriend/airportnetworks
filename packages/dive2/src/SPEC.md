# All the way in (`dive`): the builder's brief

Written by the architect (2 December 2026) from three designs (rendering, headset and scale, science). Read it before
touching a file; if it is wrong or lacks something, say so in your report rather than changing a file you do not own.

The owner's words: "one continous smooth zoom from planet to city to human to organs to tissue to cells to nucleus to
dna. its really important to have this as one continuos zoom that has no breaks and shows a scale". The zoom story
(`packages/zoom/`, "One thread") stays unchanged: it travels in hand-overs between stops, which is what this story must
not do. Here there is one shot: one number falls smoothly for four minutes, every level sits inside the one before at its
true place and size, and a scale is always on screen.

Key `dive`, title "All the way in", `story.json` `list: "experiments"`, British spelling. The narration is written later
by the main conversation from the bands below: builders write no spoken text (placeholders only).

## 1. The one number: Z(t)

- **Z = log10 W**, W the width in metres of the view at the focus (2 view units on the page; the view ball's diameter,
  2 x `XR.baseR`, in a headset). The story runs Z from **7.3** (20,000 km: the whole Earth with a margin) to **-8.4**
  (4 nm: one whole turn of the double helix, the 2 nm helix filling half the view), 15.7 decades.
- **Built from the rate, not from Z.** r(t) = -dZ/dt in decades a second. Each band (table, section 2) has a constant
  rate; at each boundary between bands r changes along a symmetric cosine ramp of half-width h = max(2, |dr| x pi / 0.08)
  seconds centred on the boundary, so each band's integral is kept and every anchor (t_i, Z_i) is hit exactly. The first
  band starts with a cosine ramp of r from 0 over 3 s, the last ends with one to 0 over 3 s; those two bands solve their
  constant rate with the ramp included, so their integrals are exact too. Z is C2, r is C1.
- **Pure.** At load `diveClock(bands)` builds a cumulative table; `diveZ(t)` and `diveRate(t)` are closed forms per
  segment. No state, no integration over frames: seeking anywhere gives the same picture.
- **Comfort band**, asserted at load by `diveCheck()` (a console warning, as `zoomCheck`) and by the test:
  0.03 <= r <= 0.15 decades a second on [3 s, T - 3 s]; r > 0 on (0, T); |dr/dt| <= 0.02 decades/s^2 outside the two
  end ramps, <= 0.04 inside them; Z(0) = 7.3, Z(T) = -8.4. (At 0.15 the view grows x1.41 a second, time to contact
  2.9 s; zoom's 1.0 a second is kept nowhere here.)
- **Narration.** The anchor times below are defaults (240 s). When the narration exists, the integrator moves each
  band's t0/t1 onto the narration's sentence marks (`DIVE_BANDS`, one table in `src/sets/dive.js`) and `diveCheck()` must
  still pass; if a band's words are too long for the comfort band, the words change, not the rate. Story time must not
  stop while narration lags: check how `NARRATION_SYNC` holds time and, if it can hold, let it nudge the rate instead
  (report what you found).

## 2. The bands (anchors, what is on screen, which set)

f below is a level's screen fraction (its size / W). Sets in **bold** are in detail; others as context or speck.

| # | Band | Z from to | s (default) | r | On screen | Sets |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | The Earth | 7.3 to 6.0 | 22 | ramp, 0.07 | The night Earth, Europe at dusk, airport lights, Vienna's light dead centre; the Alps' arc | **globe**, region speck |
| 2 | A river in Europe | 6.0 to 4.6 | 16 | 0.09 | The Alps ending at Vienna, the Danube, the Adriatic coast low in the view; then the Vienna basin, Lake Neusiedl, Bratislava's light | globe, **region**, city speck |
| 3 | The city | 4.6 to 3.0 | 20 | 0.08 | A city drawn after Vienna's shape: the Danube and its canal arm, the ring road and the districts round it, lights then blocks; a park ahead; the view tilts from straight down towards 55 degrees | region, **city**, park |
| 4 | A park, one person | 3.0 to 0.3 | 24 | 0.11 | The Prater meadow, trees, paths, the Giant Ferris Wheel at true size; a few dozen people; one lying on a blanket; then that person alone | city, **park**, **picnic**, body |
| 5 | Through the skin | 0.3 to -1.0 | 24 | 0.054 | The person whole; the skin turns to glass at the middle: lungs, heart, stomach, intestine, kidneys, the liver under the right ribs; the right upper abdomen grows | picnic, **body**, liver |
| 6 | The liver | -1.0 to -2.0 | 16 | 0.0625 | The section comes down through the wall: skin, fat, muscle, peritoneum, then the liver's glossy capsule and its surface honeycomb of lobules, the gallbladder's edge | body, **liver**, lobule |
| 7 | Lobules | -2.0 to -3.4 | 20 | 0.07 | Hexagons about 1 mm, the central vein, triads at the corners; plates of cells running like spokes; red cells moving inward | liver, **lobule** |
| 8 | Among the cells | -3.4 to -4.5 | 18 | 0.061 | Plates one cell thick, sinusoids with red blood cells (8 um), a Kupffer cell; our cell fills the view | lobule, **cell** |
| 9 | Inside one cell | -4.5 to -5.3 | 18 | 0.044 | Cut membrane; mitochondria, ER sheets, glycogen; the nucleus ahead, its envelope dotted with pores | cell, **nucleus** |
| 10 | The nucleus | -5.3 to -6.6 | 22 | 0.059 | The envelope cut, pores edge-on beside the focus; the nucleolus; 46 territories as soft clouds; chromosome 4 lit near the edge; its tangle grows grain | cell, **nucleus**, chromatin |
| 11 | Chromatin | -6.6 to -7.7 | 22 | 0.05 | A disordered tangle about 10 nm thick, loops; then beads on a string: nucleosomes 11 nm, linker DNA; a bare stretch ahead | nucleus, **chromatin**, helix |
| 12 | The double helix | -7.7 to -8.4 | 18 | 0.039, ramp | The albumin gene's promoter, bare of nucleosomes, the +1 nucleosome beyond; the double helix: backbones, both grooves, rungs coloured by the real letters (TATA box, then ATG) | chromatin, **helix** |

Total 15.7 decades in 240 s, mean 0.065 a second. The largest step of r (bands 4 to 5, 0.056) needs h >= 2.2 s.

**CH.** Twelve chapters, one per band, starting at its t0, named as the Band column. They are markers for jumping only:
a jump seeks t, nothing waits there, nothing is keyed at them.

## 3. Path, frames and precision

- **One fixed point (Powers of Ten).** The focus is one base pair of the albumin gene (the transcription start, index 40
  of `ALB_EXONS.seq`). Every level is placed so this point is its frame's origin. No lateral glide ever: the only optic
  flow is expansion about the point you look at.
- **The chain.** earth (Vienna) > region > city (the park) > park (the meadow spot) > picnic (the person) > body (a
  point about 3 cm inside the liver, about 6 cm under the skin of the right upper abdomen, below the rib margin) > liver
  (one lobule just under the capsule) > lobule (one cell in a plate) > cell (its nucleus) > nucleus (chromosome 4's
  territory, at its edge near the envelope) > chromatin (a loop at the territory's surface) > helix (the start base pair).
- **Contract for composing.** Each set declares `L` (log10 of its unit ball's width in metres, from FACTS) and `child`:
  `{ at: [x, y, z], q: [x, y, z, w] }` in its own natural units, computed from FACTS and seeded data before any geometry
  (cheap, pure). At load `diveFrames()` composes, in float64, F_k (the focus in frame k) down the chain and hands each
  set `build(K, F)`. A set stores every position as (x - F_k) in float32: the focus is each frame's origin. The group's
  position is 0 and its scale s_k = 10^(L_k - Z), a JS double written each frame. Nothing ever computes s x - s F on
  the GPU. Solid textures take their input as x' / lambda per octave, never absolute coordinates.
- **One orientation.** Every level's +y is "up" in the content frame (Vienna's local vertical); the person lies on
  their back on a blanket, head to the north-west; inside the body each level is turned so it reads from above (lobule
  axis vertical, the nucleus below the focus, the territory against the envelope, the helix axis horizontal).
- **The view's tilt.** E(Z), the angle between the content's up and the line from the focus to the eye: 90 degrees for
  Z >= 6.0 (straight down: the Earth's centre lies behind Vienna, so the globe is centred with no drift), easing
  (smootherstep in Z) to 55 degrees at Z = 4.0, then 55 degrees to the end. At band 3's rate that is under 1.5 degrees a
  second. On the page the camera orbits the focus; in a headset the content turns about the focus and the eye does not
  move. Plus at most 3 degrees a second of slow azimuth on the page only (none in a headset).
- **Precision rule (tested).** For every drawn set and Z: s_k x |x'|max(within 3 units of the focus) x 6e-8 <= 1e-4 view
  units.
- **Depth.** Page camera fov 32 degrees, focus 3.5 units away, near 0.05, far 50, 24-bit depth, no logarithmic depth
  buffer (it costs early-z on the Quest). Coplanar decals share a mesh or use `polygonOffset`, never a fixed offset in a
  frame's units.

## 4. Drawing by screen size, and passing through surfaces

- **Tiers by f, never by time.** f < 10^-3: nothing (the immediate child keeps a speck marker); 10^-3 to 10^-1.5:
  speck, one point in the level's colour, area proportional to f^2, alpha = covered area while under 1 px; 10^-1.7 to
  10^-0.5: shape (low detail); above 10^-0.8: detail; f from 1 to 10^2.5: context (the cut face and the rings inside the
  view or core); culled above 10^2.5 or when no ring is inside the view or core. So at any Z at most three consecutive
  levels draw. Overlapping ranges are cross-blends over 0.3 decades. Culling is `visible = false`, never alpha 0.
- **Refinement, so swaps agree.** Each finer tier passes through the coarser one's points: rivers, vessels, the
  territory's walk and the chromatin chain are refined by seeded midpoint subdivision; instanced cells are placed by the
  same analytic function that paints the cut face. A tier swap therefore changes nothing the eye can catch (test J).
- **Thin things.** A point or line thinner than 1 px draws at 1 px with alpha = its true width in px. Nothing pops at a
  pixel threshold.
- **Focus rings.** Each level's elements are sorted at build into rings by distance from the focus (radii x3 apart),
  each ring with its tiers as draw ranges or instance counts. A ring draws while its inner radius in view units is
  inside the view (page) or the core (headset). Per frame only uniforms, `visible`, `drawRange` and instance counts
  change: no attribute uploads, picks, walks or allocations.
- **The section plane.** A plane at +0.4 view units above the focus in the content frame, fixed in view units, so it
  sweeps down through every level at the zoom's own pace. Above it nothing draws: points and lines are moved outside
  clip space in the vertex shader (no discard, no fill); shells (skin, liver capsule, plasma membrane, nuclear envelope)
  discard in the fragment shader, at most two such materials drawn at once. The plane is in the scene, never tied to
  the head, so both eyes agree. One shader chunk for all: `diveClip(mat, { shell })` in `src/sets/dive.js`, uniforms in
  `DIVE.u` (`uPlane`, `uCoreR`, `uZ`).
- **The cut face.** Where the plane cuts a level, one quad clipped to the level's SDF shows a solid texture of analytic
  histology, octaves weighted by their wavelength on screen (each between 4 px and about 1,000 px): body wall layers by
  depth under the skin (skin about 2 mm, fat, muscle, peritoneum, capsule; illustrative); liver: Voronoi hexagons 1 mm
  with central veins and corner triads; lobule: cords and sinusoids polar about the central vein; cytoplasm:
  mitochondria sections, glycogen; nucleus: denser rim, the nucleolus. Below the cut, depth comes from instanced 3D
  bodies in the focus rings (cells, red cells, mitochondria, pores, nucleosomes).
- **The glass skin.** Once the person is over a third of the view (f > 0.3) the skin's middle turns see-through over 0.5
  decades and keeps a fresnel rim, drawn on the near side only, one blended layer (alpha a(2 - a), the exposome's way).
  The organs (micro's `ORGAN3D`) show inside as shape before the liver fills the view. The outline never goes.
- **The core (headset only).** A vertical cylinder of radius 1.5 view units about the focus, from -1.5 to +0.4: outside
  it nothing draws (points and lines in the vertex shader; meshes by ring ranges, discard only where a ground or cut
  face meets the wall). The world becomes a drill core through the scales, about 0.5 m across, its walls showing the
  same solid texture, the looming confined to about 40 degrees of view. No head bubble (it would discard on every
  material: fill). On the page the core's radius is infinite.
- **Grounds.** The globe (64 x 32) hands over to three spherical caps about Vienna (radius 2,000, 200 and 20 km), each
  finer, on the same sphere within 1 px at the swap, same shader and colours (test J). The city and park are flat
  focus-centred patches with the same octave shader.

## 5. The sets

Every set: `SETS.<name> = function (K) { ... }` returning the kit's set with `L`, `child`, `build(K, F)`,
`update(S, t)`, `cover(Z)` (the fraction of the view its drawn content covers: analytic), `contains(p)` (an SDF test, for
the child's ball), `tiers` (the Z of each tier boundary), `prime` (its geometries and textures in order), `counts(Z)`
(draws, triangles, points, segments it will draw: declared, for test H) and `labels`. `update` reads `S.dz` (Z) and
`DIVE.u` only; t only for small idle motion (glints, red cells drifting along a sinusoid, a function of t alone). No
`keepClear` (the core and `xrCap` do that), no `keepOut`, never move `GL.rig`, no `getWorld*` on a camera, no
`Math.random()` (`K.rng`), no geometry, material or texture made after load.

| Set (`src/sets/`) | L | Detail band (Z) | What it draws | Source |
| --- | --- | --- | --- | --- |
| `globe.js` | 7.11 | 7.3 to 6.3 | Dark ocean, land from the mask, atmosphere rim, airport lights (no ties), dusk over Europe | new; lights from `DUSE_LBI_WEB()` (lbi `web.js`), land from `geodata.js` |
| `region.js` | 6.1 | 6.3 to 4.6 | The three caps, coast, Alps shading, the Danube polyline, Lake Neusiedl, nearby airport lights (Vienna, Bratislava, Budapest, Prague, Munich, Ljubljana, Zagreb) | new; `geodata.js` |
| `city.js` | 4.5 | 4.8 to 3.0 | Drawn after Vienna's shape: river laid on the real Danube's line where they meet, canal arm, ring road, districts as light rings then instanced blocks (at most 1,500 a ring, 2 rings at once) | new; zoom's `city.js` as a reference for look only |
| `park.js` | 3.0 | 3.2 to 1.3 | Meadow, paths, instanced trees (sprite then low-poly), the Giant Ferris Wheel (about 65 m), small figures | new |
| `picnic.js` | 1.0 | 1.5 to 0.2 | Blanket, grass by the octave shader, about 20 instanced figures, the person (generic, no face) | new; the person is `body.js`'s |
| `body.js` | 0.23 | 0.4 to -1.0 | The lying figure, glass skin, organs, the body-wall cut face | `DUSE_LBI_BODY()` (lbi `body.js`, wrapped) and `DUSE_MICRO_ORGANS()` (micro's `ORGAN3D`) |
| `liver.js` | -0.7 | -0.7 to -2.6 | `ORGAN3D` liver and gallbladder, the capsule, the honeycomb cut face, the vessel tree near the focus, refined | micro's `ORGAN3D`; zoom's `liver.js` as reference |
| `lobule.js` | -3.0 | -2.6 to -4.0 | Hex prism, central vein, triads, cords' texture, instanced hepatocytes and red blood cells | new; zoom's `tissue.js` as reference |
| `cell.js` | -4.6 | -4.0 to -5.3 | Plasma membrane (cut ring), instanced mitochondria, ER lines, glycogen points, the nucleus as shape | new |
| `nucleus.js` | -5.1 | -5.0 to -6.6 | Envelope with instanced pores, lamina, nucleolus, 46 territories as points, chromosome 4 lit at the rim | new; `DUSE_ZOOM_NUCLEUS()` gives only zoom's `ZN_MB`, `ZN_RADIAL`, `ZN_NOR`, `ZN_DIM`, `ZN_NAME` |
| `chromatin.js` | -6.6 | -6.3 to -7.7 | Chromosome 4's walk refined to a disordered 5 to 24 nm chain, loops, then nucleosomes as beads | new; zoom's `chromatin.js` as reference |
| `helix.js` | -7.9 | -7.6 to -8.4 | Nucleosomes (147 bp, 1.65 left-handed turns, 11 nm), linker, the bare promoter, the double helix (two backbones, major and minor grooves, rungs coloured by `ALB_EXONS.seq`) | new |

Pasted (`build.mjs` `REUSE`, as zoom's: each file whole in a function of its own, run when first asked, named `DUSE_`):
lbi `web.js`, lbi `body.js`, micro `organs.js` (its gallery cut, as pet and zoom do), and zoom's `nucleus.js` (only for its
top-level constants: never call its `SETS.nucleus`). Nothing from ppicell (1.6 MB the dive does not need). Zoom's other
sets are tied to its hand-over contract (`_in`, `_out`, the thread): look at them, never paste them.

**Helpers** (`src/sets/dive.js`, foundation): `DIVE_BANDS`, `diveClock`, `diveZ`, `diveRate`, `diveCheck`, `diveTilt(Z)`,
`diveFrames`, `diveTier(f, lo, hi)` (the blend weights), `diveClip`, `diveOctave` (the shader chunk for solid textures;
globe.js's `dgOct` is the ground's, and like it computes no octave of weight 0),
`diveRings(points, F)`, `divePx(s)` (point sizes from the scale, as zoom's `zPx`), `DIVE.u`, `DCOL` (colours), the label
atlas `DIVE_ATLAS` (one 1024^2 canvas made in a load step, uploaded once: ruler values, view widths, landmark names, band
names). The shared look chunks (December 2026: `DIVE_LIT`, `DIVE_HAZE`, `DIVE_BALL`, `DPAL`, `DIVE.medKey`,
`diveClip(mat, { plane: false })`, `dnucLit`'s options) are in `src/README.md`, "Shared look chunks". The ground's shared
uniforms take the story time too: `dgrFrame(Z, t)` (city.js; the cloud shadows' drift, held at 0 where `DGR.cloud` is out).

## 6. The scale (always on screen)

- **The ruler: a sliding tick scale.** A fixed window of length 0.8 x the view's width, under the focus at the focus's
  depth (so in stereo its length truly matches what is at the focus). It covers Lambda = 0.8 W metres. Every 10^n (n 7
  to -10) has a tick at x = 10^(n - log10 Lambda) of the window from its left end, minor ticks k x 10^n (k 2 to 9) at k
  times that. As you zoom in every tick slides right, born at the zero end, growing apart exactly as the scene grows.
  Minor ticks fade in as their spacing passes 1.5 % of the window (full by 4 %); a tick past the right end goes outside
  clip space. Only 10^n ticks carry a label, shown while x is in 0.08 to 1.0 (alpha ramps 0.08 to 0.15 in, 0.85 to 1.0
  out): at most two labels, one decade apart, never overlapping. The relabel is a label fading at the right while the
  next is born at the left. Labels: 10,000 km, 1,000 km, 100 km, 10 km, 1 km, 100 m, 10 m, 1 m, 10 cm, 1 cm, 1 mm,
  100 um (written µm), 10 µm, 1 µm, 100 nm, 10 nm, 1 nm, 0.1 nm. Cost: one `LineSegments` (18 x 9 ticks and the base,
  each vertex carrying n and k) and one quad mesh of 18 labels from the atlas; the shader takes one uniform, `uLogL`.
  Two draws, no uploads.
- **The ladder of powers of ten.** A fixed column beside the view (right), 10^7 m at the top to 10^-9 m at the foot,
  ticks labelled 10^7 m ... 10^-9 m. It never scrolls; a bead at Z slides down it (about 0.6 m in four minutes in a
  headset). Landmarks at their true L with name and round size; the one nearest the bead brightens (alpha from |Z - L|
  in the shader); passed ones stay lit, coming ones dim. Calm (the owner's review, December 2026): a name is at full
  strength only within about 1.5 decades of the bead and fades out by 3 (by Z, never by time), so far off the ladder is
  its ticks and the bead; the 10^n m labels and the landmarks' dots dim likewise but stay faint (`SCALE.calm`). On AR's
  opaque plate the fade is by colour, into the plate's. A headset's ruler values are drawn 1.5 x larger again (`rs`). Grey marks off the path: the eye's limit (0.1 mm) and the limit
  of light (about 200 nm), and a hair (0.07 mm). One `Points` draw (ticks, marks, bead by uniform) and one label mesh.
  Landmarks (all from FACTS): the Earth 7.11; the Alps' arc 6.08; Vienna 4.48; the ring road 3.7; the Ferris wheel 1.81;
  a person 0.23; the liver -0.7; a lobule -3.0; a hair -4.15; the eye's limit -4.0; a liver cell -4.6; a red blood cell
  -5.1; the nucleus -5.1 (offset its label); a mitochondrion -6.0; the limit of light -6.7; a nuclear pore -6.9; a
  nucleosome -7.96; the double helix -8.7.
- **Where.** The same objects on page, phone and headset, in the scene (children of `GL.world`, beside the view, facing
  you by yaw as `zoomFacing`), so `xrCap`, `XR.size` and resizing by hand never make the ruler lie. Phone width: the
  ladder shows its ticks, the bead and the two nearest names. The shell's labels setting 'hidden' hides landmark names
  only; ruler and ladder always show. In AR they sit on a small opaque dark plate. On a page each name and value has a
  soft dark shadow in its own quad, by Z where the scene behind is light (`SCALE.plate`, peak alpha 0.3; `DX_PLATE_PAGE`,
  `DX_PLATE_VR` off).
- **HTML twin (`render*`).** A sticky strip at the panel's top (as zoom's `#zscale`): the band's name and round size;
  "the view: about 3 km across" on a 1-2-5 ladder, at most 10 Hz, text only, `aria-live` off; a small CSS ruler bar
  (`transform: scaleX`) at the same values.
- **Canvas twin (`draw*`).** The headset card's foot shows only the band's name and size: it changes about 12 times a
  story, so it sits in the signature's first part. Nothing that changes each frame or second is on any card.
- **The panel.** One short section per band (three key points with FACTS numbers, fitting a 1280 x 800 page without
  scrolling); the page scrolls smoothly to it at its band's t0, a headset card fades (`panelFade`). Hedges as section 9.

## 7. Headset

- Placement is the engine's `xrPlace` (the focus about 1.2 m ahead, 0.3 m right, 0.2 m below the eyes; `XR.baseR`
  0.36 m), `xrCap` kept (0.35 m from where the head was when the scene was placed;
  since v282 a head that walks in changes nothing, AGENTS.md). The core is about 0.54 m across. The tilt E(Z) turns the
  content about the focus; nothing else moves in the room.
- VR: a backdrop gradient that is a smooth function of Z only (space black, dusk over the city, dark warm red in the
  body, deep teal in tissue and cell, violet-grey in the nucleus); a fixed floor ring of radius 1.2 m with four ticks
  (one `LineSegments`, never scaled). Outer rings' brightness x0.5 towards the edge of the field. AR: no backdrop.
- Budget a frame at any Z, each eye (zoom's measured ceiling was 26 draws, 59k triangles, 52k points at 8.34 to 8.39 ms):

| | Draws | Triangles | Points | Line segments |
| --- | --- | --- | --- | --- |
| All | <= 28 | <= 60k | <= 60k | <= 10k |
| Current level | <= 15 | <= 40k | <= 35k | |
| Context level | <= 6 | | | |
| Child (speck or shape) | <= 3 | <= 5k | | |
| Scale | 4 | | | |

  Layers per pixel at the near view <= 2.5, at most one blended layer (the glass skin or a fading tier). Worst for fill:
  band 5 to 6 (the wall) and band 9 to 10 (the envelope). Measure on the headset first (`bench.mjs overlay put dive
  --build`, `whole dive2`, `budget dive2 --read --against tools/bench/budgets/<device>.json`, adb `vrapi` GPU-busy rows);
  headless counts only when no headset listens. Chapters are markers, so give budget steps in mid-band.
- **Load and prewarm.** Everything is built in `LOAD` steps under 100 ms (about 1 s in all); tiers are draw ranges and
  visibility of prebuilt objects; seeking never builds. Every program is compiled at load (`compileLate`, `xrWarm`)
  with each set's real object types in a hidden scene. Every geometry and texture is sent ahead (`primeCheck` and
  zoom's `primeSmall`, all sizes) during band 1; each set is primed at least 2 decades before its f reaches 10^-3.

## 8. Explore, the room

- **Explore** after the story: one state, the target Ze in [-8.4, 7.3], starting where the story ended. The shown Z
  walks to it at most 0.6 decades a second, speed min(0.6, 0.12 + 1.2 |dZ|), easing in and out (zoom's `zoomWalk`
  shape). Tilt and frames are the same functions of Z as the story's: explore is the story's own path. Inputs: wheel
  (0.1 decade a notch), dragging the ladder's bead (and an HTML vertical slider in the explore pane), pinch on a phone
  (target moves by log10 of the pinch ratio), keys + and -, a click on a landmark (a glide there), buttons "Out to the
  Earth", "In to the helix" and one per band. Headset: ray on the ladder and hold the trigger to drag the bead; the
  right stick's up and down at up to 0.5 decades a second, only while `!xrWalking()`; never A or X; the grip as
  everywhere. On the page, at rest, the camera may orbit the focus (az, el within 30 to 80 degrees).
- **The room.** `collab.state()` in explore: `{ z }`, the target to 3 decimals (an outcome of a move by hand); the write
  carries `ts` and `h: 1` while dragging, comparisons leave them out; `apply()` checks z is finite and in range, ignores
  unknown fields, sets only the target (followers glide there at the cap, never jump) and never publishes. Nothing per
  device (stick rate, hover, camera). The story's time is the shell's. Hooks identical to every story (engine). FORMAT:
  do as the zoom package did for a new story's state (`git log -S FORMAT -- shared.js` around its release); say which in
  the report.

## 9. FACTS (`src/sets/facts.js`)

`FACTS[key] = { n, text, say, src, illustrative, unchecked }`, `ZF(key)` as zoom's; never a number of the world typed in a
set. Start from a copy of zoom's `facts.js` entries (copied, since several change; `CHROM_BP` too), then:

**Reuse** (zoom's keys): `size_earth` 1.2742e7 (NASA; IUGG mean radius 6,371.0 km), `size_city`, `n_vienna` (Statistik
Austria, about 2 million), `size_person` 1.7, `n_cells_body` 3.0e13 (Sender, Fuchs and Milo 2016, PLoS Biol
14:e1002533), `share_rbc` (same), `size_liver`, `liver_mass` 1.5 kg, `liver_flow`, `size_lobule` 1e-3, `size_hepatocyte`
2.5e-5, `size_mito`, `n_pores`, `n_chromosomes` 46, `nuc_turns` 1.65, `dna_rise` 3.4e-10, `dna_bp_turn` 10.5 (Wang 1979,
PNAS 76:200), `size_helix` 2e-9 (Watson and Crick 1953; Drew and Dickerson 1981, PDB 1BNA).

**Correct:** `size_nucleus` n and text to agree (8e-6, "about 8 µm"); `n_lobules`: say no count (Guyton and Hall 50,000 to
100,000 against near a million by volume), only the size; `n_organs`: illustrative, never spoken; `n_mito` "1,000 to
2,000" (Alberts' liver-cell table about 1,700); `n_hepatocytes` against Sender 2016 (about 2.4e11);
`n_protein_molecules` "about ten billion" (Milo 2013, BioEssays 35:1050, x a liver cell's volume; illustrative);
`n_bp_diploid` and `dna_length` and `n_nucleosomes` computed at load from `CHROM_BP` (x 0.34 nm; / a 200 bp repeat).

**Add** (all `unchecked` until the checked table): `danube_len` 2.85e6 (ICPDR 2,857 km); `alps_arc` 1.2e6 (Britannica);
`vie_bts` computed from coordinates (about 55 km); `ring_len` 5.3e3 (wien.gv.at); `wheel_h` 65 (the Giant Ferris Wheel,
1897); `park_area` 6e6 (the Prater, to check); `size_city_area` 4.15e8 (Statistik Austria); `skin_area` 1.8;
`skin_mass` 4 (textbooks 3.5 to 5); `epidermis` 1e-4; `dermis` 2e-3; `wall_depth` 0.06 (lean adult, illustrative);
`liver_lpm` 1.5 (Guyton and Hall); `hair` 7e-5; `eye_limit` 1e-4; `rbc` 8e-6 (2 µm thick); `sinusoid` 1e-5;
`mito_share` 0.22 and `nucleus_share` 0.06 (Alberts, liver-cell table); `pore_w` 1.2e-7 and `pore_kinds` 30 (Alberts;
Mosalaganti et al. 2022, Science 376:eabm9506); `light_limit` 2e-7 (Abbe 1873, d = lambda / 2NA); `envelope_gap` 4e-8;
`loops_n` 1e4 and `loop_bp` 1.85e5 (Rao et al. 2014, Cell 159:1665); `tad_bp` 1e5 to 1e6 (Dixon et al. 2012, Nature
485:376); `nuc_bp` 147, `nuc_w` 1.1e-8, `nuc_h` 5.7e-9 (Luger et al. 1997, Nature 389:251, PDB 1AOI); `groove_major`
2.2e-9, `groove_minor` 1.2e-9; `alb_plasma` about half of plasma protein, `alb_daily` 10 to 15 g a day (Levitt and
Levitt 2016, Int J Gen Med 9:229); `thread_ball` (Alberts' image: 40 km of thread in a tennis ball; check the words);
`decades` computed from `size_earth` / `size_helix`.

**`ALB_EXONS`** (as `ATP5F1A_EXONS`; Ensembl REST release 116, GRCh38, fetched 2 December 2026): ALB, ENSG00000163631,
chromosome 4 (q13.3), plus strand; canonical ENST00000295897.9, 73,404,287 to 73,421,482, 15 exons, coding from the ATG
at 73,404,328; exons [73404287,73404406] [73405116,73405173] [73406629,73406761] [73408594,73408805] [73409355,73409487]
[73410312,73410409] [73411996,73412125] [73413420,73413634] [73415035,73415167] [73416256,73416353] [73417531,73417669]
[73418088,73418311] [73419507,73419639] [73420254,73420321] [73421092,73421482]; `seq` (4:73404247..73404406, index 40 is
the transcript's start, "TATATTA" at 10 to 16, the ATG at 81 to 83):
`GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC`.
The facts builder re-fetches it once to confirm. Reference genome only: no variant or patient sequence.

**Map data** (`src/data/gen_geo.mjs` writes `src/sets/geodata.js`, derived numbers only; the source files stay out of the
repository): Natural Earth (public domain): a global land mask about 1024 x 512, a finer land patch about 1,500 km
square round Vienna (about 3 km a pixel), the Danube's polyline (a few hundred points, from the 10m rivers), Lake
Neusiedl's outline. Credit in the panel and `README.md`. If the data cannot be fetched, the region band is stylised and
labelled "drawn".

**Say where it applies** (panel hedges): "drawn after Vienna, not a map: no streets, no addresses, no real people";
"see-through skin is our convention; the layers' thickness is typical"; "the hexagon is a textbook picture: human
lobules have no walls"; "colours are ours; below the limit of light nothing has colour"; "the tangle and the loops are a
sketch"; "the tidy 30 nm coil of old textbooks forms in a test tube; in a living cell chromatin is a looser chain (Ou et
al. 2017, Science 357:eaag0025)"; "about a quarter of liver cells have two nuclei: ours has one"; "chromosome places
are tendencies (Croft et al. 1999; Cremer and Cremer 2001)"; "the letters are the real start of the albumin gene".
Never: a face or real likeness, patient or variant data, histology photographs, a real street plan, X-shaped chromosomes
in a working cell, a 30 nm fibre as life, any 2D chart.

**Facts by band, for the narration** (round): 1 Earth 12,700 km across; over 8 billion people (UN WPP 2024). 2 the
Danube about 2,850 km through ten countries; the Alps' arc about 1,200 km; Vienna and Bratislava about 55 km apart.
3 Vienna about 2 million people, 415 km^2, about 30 km across; the ring road about 5 km. 4 the wheel about 65 m; a person
1.7 m; about 30 trillion cells in a body, most of them red blood cells. 5 the skin, the largest organ, about 1.8 m^2;
the liver the largest inside, about 1.5 kg, about 1.5 litres of blood a minute. 6 the capsule, lobules about 1 mm.
7 blood seeps from six corners to the central vein, bile the other way. 8 a liver cell about 25 µm, a third of a
hair's width; red cells 8 µm; beyond 0.1 mm no eye has seen without a microscope. 9 about 1,700 mitochondria, a fifth
of the cell's volume; about ten billion protein molecules. 10 the nucleus about 8 µm holds about 2 m of DNA (40 km of
thread in a tennis ball); pores about 120 nm, a few thousand; 46 territories; at about 200 nm light gives out.
11 a nucleosome wraps 147 letters in 1.65 turns; about 30 million of them; about 10,000 loops. 12 the helix 2 nm across,
10.5 letters a turn, 0.34 nm a letter; albumin, half the protein in blood plasma, made only here; about 16 powers of ten
from the Earth (computed).

## 10. Tests and harness

`packages/dive2/src/test-dive2.mjs` (node, no browser: the `--harness` bundle and `three.min.js` in a vm with a stub
renderer):

- **A. Clock.** Z sampled every 1 ms: strictly decreasing on (0, T]; r continuous (largest jump < 1e-9); the comfort band
  of section 1; anchors hit to 1e-9.
- **B. Coverage.** Every 0.005 decades: max over sets of `cover(Z)` >= 0.95 (the page's view; separately the core's disc).
- **C. Seen before it fills.** Each child's speck alpha >= 0.5 by f = 10^-2; its shape tier on by f = 10^-0.8.
- **D. Containment.** In float64 down the chain: every child's ball inside its parent's SDF (`contains`) and below the
  section plane until f_child = 1; each L and anchor from FACTS.
- **E. Purity.** 300 Z values in order and shuffled give equal hashes of every set's uniforms, `visible`, draw ranges
  and instance counts; no `needsUpdate` on an attribute and no new THREE object after load (wrap the constructors and
  `K.upload`); no `Math.random`.
- **F. Precision.** Section 3's rule at every Z.
- **G. Prewarm.** Every set primed before f = 10^-3 at the highest rate.
- **H. Budget.** Per band, the sets' `counts(Z)` summed against section 7's table.
- **L. AR** (v329). Every 0.05 decades: around you in AR no backdrop, no level's room, `uDAR` 1 and the scale on its
  plate; around you in VR the backdrop and the rooms where they stand, `uDAR` 0, no plate; a ball in AR `uDAR` 0. Every
  material `diveClip` gave its own `uDBl` has it 1 exactly while it blends. The wheel's two materials are cut by
  `DIVE_OUT_NR` alone, and from your eyes the wheel's bounding ball never stands before the picnic's ball wherever the
  park draws (so the clear room it stands in hides nothing of the next scale).

Pictures: `src/shot.mjs` and `src/harness.html` (zoom's, adapted), Playwright at 320 x 200, scale masked out:

- **I. Pop sweep** (`--sweep z0:z1:0.01`, `--band <name>`): frame n warped by 10^dZ about the focus's screen point
  predicts frame n+1; mean absolute difference <= 0.03, 99th percentile of 16 x 16 tiles <= 0.15, luminance never falls
  over 30 % within 0.05 decades. Catches pops, cuts and blackouts. Run by band.
- **J. Tier swaps.** At each tier boundary and each globe cap swap, forced tier A against tier B: mean difference <= 0.02.
- **K. Your head's room** (`--clear`): around you nothing nearer your eyes than 0.35 m.
- **M. The shaders in every mode** (`--compile [step]`, v329): the harness around you in AR, around you, in a ball in AR,
  in a ball and on a page draws Z from 7.3 to -8.4 (every 0.25 decades) with the scale on; any page or console error
  (three.js's shader errors among them) fails it, as does a wrong `uDBl`. In AR it prints the share of the view the room
  shows through at each band's middle, and around you bands 1 to 4 must show some (no painted sky).

Headset: `bench.mjs whole dive2`, then `budget dive2`. Comfort, stereo size, the tilt and the passes through surfaces stay
untested until tried there; the voice unheard.

## 11. What makes it one shot (reviewers check each)

1. Z is one pure function of story time, strictly falling, C1 rate, inside the comfort band (test A); explore uses the
   same `diveTilt` and frames, only Z differs.
2. The focus is one base pair from the first frame to the last; no lateral move, no pan between anchors (grep: no
   `position.set` of a set's group except 0; tilt about the focus only).
3. No `_in` / `_out`, no hand-over, no cross-fade of one level for another at one size; tiers agree by construction
   (test J).
4. No fade to black or empty: coverage >= 0.95 everywhere (B), luminance never drops 30 % in 0.05 decades (I).
5. Every level is inside its parent at its true size from FACTS (D) and visible as a speck before it fills (C).
6. Nothing waits at a chapter: CH has no keys, `DIVE_BANDS` drives only r; story time never holds while narration lags.
7. The scale is drawn every frame, in the scene, on every device (ruler and ladder), with no texture upload.
8. No build after load, no first-showing upload (E, G; bench shows no frame over 20 ms in `whole dive2`).

## 12. Build order (work packages; no two touch the same file)

- **WP0 Foundation (one builder, first).** `story.json`, `README.md`, `src/build.mjs` (zoom's, `SET_FILES` = `facts dive
  scale geodata globe region city park picnic body liver lobule cell nucleus chromatin helix`; `REUSE` as section 5),
  `src/engine/e1..e7` (from zoom's, the hand-overs taken out: Z from `diveZ`, `diveFrames`, tilt, core, explore walk,
  collab), `src/sets/dive.js` (every helper of section 5, the clip and octave chunks, the atlas), a stub of each set
  (right L, child, a coloured ball, `cover`, `contains`), stubs of `facts.js` (zoom's copied) and `scale.js`,
  `src/harness.html`, `src/shot.mjs`, `src/test-dive2.mjs` with A, D to H. It builds, loads and zooms through balls.
  Then this file's contract is frozen; changes go through the integrator.
- **Then in parallel** (each owns only its files; may add `<name>.md`):
  - WP1 scale: `src/sets/scale.js` (ruler, ladder, both twins' strings).
  - WP2 facts and data: `src/sets/facts.js`, `src/data/gen_geo.mjs`, `src/sets/geodata.js`.
  - WP3 Earth: `globe.js`, `region.js`.
  - WP4 ground: `city.js`, `park.js`, `picnic.js`.
  - WP5 body: `body.js`, `liver.js`.
  - WP6 tissue: `lobule.js`, `cell.js`.
  - WP7 nucleus to DNA: `nucleus.js`, `chromatin.js`, `helix.js`.
  - WP8 pictures: test I and J in `shot.mjs` and the B, C parts of `test-dive2.mjs` (the foundation hands both over).
  Set builders run their set's harness and test once at the end and, when a headset is idle in bench mode, an overlay
  run of their band (`overlay put dive --build`), reporting bench plan steps, not headless tables.
- **WP9 Integration (one builder, last).** CH, panels and both twins, placeholder narration lines per band, explore,
  collab, `main.js`, `node tools/packages/scan.mjs`, `tools/packages/check.mjs packages/dive --load`, the smoke block
  for the story, `whole dive2` and `budget dive2` on the headset, `docs/agents/stories.md` section, an `order` in
  `story.json` only if needed (Experiments set: none). No `VERSION` bump unless a file outside the package changes.

## 12a. Surround (Around you: a headset's default, December 2026)

The owner, in the Quest: "i like it but it should be more 3d, more all around us, not just in this limited circle". So a
headset draws the world round you, not in the core; "In a ball" (sections 4 and 7) stays as it was, one switch away.

- **Geometry.** The focus 1.2 m ahead of the eyes and 0.7 m under them (about 0.9 m over the floor for eyes at 1.6 m:
  within reach, about 30 degrees under the eye line, so the point we fall towards is in view without bowing the head; the
  floor itself is unknown in the 'local' space, as for pet's scanner). A view unit stays `XR.baseR` (0.36 m), so Z keeps
  its meaning (the view at the focus 0.72 m wide) and the ruler stays true. The content stands level (its up the room's
  up, its south towards you) at every Z: no tilt, no turn; the only motion is the growth about the focus, and the eye
  looks down on it from about 30 degrees. `xrPlaceLife` places it (the rig's turn only); no resizing, the grip moves the
  panel only, `xrCap` is not used.
- **The clear room** (`DIVE.sur`, `diveCh`, `diveOut`): a half ellipsoid over the section plane (0.4 view units over the
  focus, 0.56 m under the eyes), 2.4 m about the focus's vertical and 1.8 m high: a dome, not a flat ceiling, so a level
  face rising through it (a cell's top, a layer of mitochondria) opens as a shrinking disc, never whole in one frame (the
  fix round: a flat ceiling swapped the whole upward view at Z -5.55 and made a grid of mitochondria breathe); its crown
  is a cone (radius at most 1.6 x 2.4 m x the share of the height left), so that disc shrinks at a steady rate to its
  last point (the skin, the envelope passing over you), not at a round top's square-root rate. Its wall is about 1.1 m
  behind the eyes at their height, 0.68 m over the head: at least 0.61 m from the eyes everywhere, the floor 0.56 m. It is
  fixed in the room (both eyes agree). Until 14 December 2026 a clear ball of 0.42 m about the head itself (`uDHead`,
  from the headset's pose every frame) also drew nothing within 0.35 m whatever you leaned, crouched or stepped; the owner
  took it out ("everything that makes a part vanish near the eye goes ..., the dive's clear ball included"), so leaning in
  you come as near as you like and nothing hides. What stays is fixed where the scene was placed, never following your
  head: the room, and the nucleus's clouds, which fade by their depth from where the room seats your eyes (`uDSeat`,
  `sur.seat` 0.42 m, `diveSeatZ`); a fade by a point's size (the clouds' 35 to 90 px crossfade, the park's tree shadows)
  is by its size as seen from that seat (`diveSeatPx`; in a ball the seat is the rig's origin), so a point you lean
  into grows to its cap and stays (a cloud 256 px; a shadow 320 px, the largest it drew before, its ellipse scaled down
  whole inside its sprite). Inside
  the room nothing above the plane draws; outside it every level stands whole, out to the far sphere (12 m about the
  focus; 8 m until v329). One exception (v329): the Giant Ferris Wheel is clipped with `diveClip`'s `{ room: false }`
  (the far sphere only), so it stands whole over the floor: it stands 150 m north-east
  of the spot, beyond the focus as you look and going away from you as it grows, and the room's floor (the section
  plane, 0.4 view units over the focus: 63 m at Z 2.5, 29 m at 2.16) left a stub of its foot from Z 2.5 to 1.65 (the
  owner in the Quest, 8 December 2026: "why is the reason rod cut off"). In a ball and on a page the plane cuts it as
  before.
- **Surfaces we pass through** (skin, the liver's capsule, the cell membrane, the nuclear envelope; the box of our cell):
  a shell sweeps outwards through the chamber: inside it is cut (fragment discard, as before), outside it stands whole.
  The eye sees an opening round itself that grows with the zoom, the rest of the surface a dome round, over and behind
  you, until it has passed beyond the far sphere. Nothing pops: the cut is a fixed place in the room. Points are cut by
  the vertex as before (one vertex is the whole element); everything drawn of lines or triangles is cut by the fragment
  (`DIVE_CLIP_BIG`; an instance past the far sphere is dropped whole by its centre), never vertex by vertex: an element
  larger than the chamber's margin, cut by the vertex, drew a sliver to the corner of the view (the glitch hunt of
  e24186a). A mitochondrion stands whole (closed, its inside painted as the cut where the room opens it), never lowered
  vertex by vertex. A room's steep foot takes its level's flat mean (`vDRoomNy`): a face's lattice is painted in the
  plane and ran up a steep wall in streaks.
- **Solid levels are a room** (`diveRoom`): the body's wall, the liver and the lobules are solid, so their cut is not
  only the floor but also the clear room's dome, drawn with the same face material (its solid texture taken at each
  point's own place): standing in them the tissue rises round and closes over you. Where a face leaves its level out
  (the body's cavity, outside the liver) the wall is open and the whole level outside shows. The lobule's room takes
  over from the liver's and the body's inside a ball about the focus that grows with the lobule's face (`uDRoomB`), as on
  the floor: no swap of the whole room (the fix round: the old rule hid the outer rooms in one frame at Z -2.0). A room
  draws first (renderOrder 1 + its level / 100) and writes depth as its face does, so what lies beyond it in the solid
  is rejected by depth.
- **The medium** (`diveMed`, `DIVE.bg`): from Z -1.5 (the eyes pass the skin near -1.6) the backdrop is the medium we
  are in, not a sky: tissue, cytoplasm, nucleoplasm, a ball just inside the far sphere with a soft two-sample grain (twice
  as strong in the nucleus: chromatin we do not draw), still in the room, drawn last of the opaque things and depth
  tested (shaded only where nothing nearer stands). It is the clear colour and what far elements fade
  to, so no upward view inside the body is one flat colour. In VR only: in AR there is no medium (below, "AR").
- **The far sphere** (`DIVE_FAR`, `diveFade`): a surface's far part is pulled in onto a dome at about 0.86 of it (each
  level a little nearer than the one it lies in), so the ground runs to the room's horizon and a membrane or the envelope
  closes round you whole; elements and cut faces fade to the medium over its last fifth (in AR to nothing: the room),
  never cut off at it.
- **The far sphere's size** (v329; the owner, 8 December 2026: "make the cutoff dome larger in general"): 12 m about the
  focus at every Z (`DIVE.sur.far`; 8 m before), the same in every band. It is the cut that keeps the world small
  enough to draw and lets the next scale take over: a level draws until its child's ball has passed it (`diveTMax`, now
  0.18 decades longer, about 2.5 s at the mean rate), rings of elements and the faces reach it (`DIVE.lim`), shells are
  pulled in onto the dome at 0.86 of it, and everything fades over its last fifth (9.6 to 12 m now, 6.4 to 8 m before).
  The world's reach before the cut, at the middle of each band (before, after): the city (Z 3.8) 70 km, 110 km; the park
  at its start (3.0) 11 km, 17 km; the park where the wheel was cut (2.16) 1.6 km, 2.4 km; the park at 63 s (1.55) 390
  m, 590 m; the skin (-0.35) 5.0 m, 7.4 m; the liver (-1.5) 35 cm, 53 cm; the lobules (-2.7) 22 mm, 33 mm; the cells
  (-3.95) 1.2 mm, 1.9 mm; one cell (-4.9) 140 µm, 210 µm; the nucleus (-5.95) 12 µm, 19 µm; the chromatin (-7.1) 0.9 µm,
  1.3 µm; the helix (-8.0) 110 nm, 170 nm. Cost, headless (test H "budget around", the bands' peaks, draws unchanged):
  triangles +1.4k in the river band, +0.5k the city, +0.1k the park, +0.2k the skin and the liver, +4.2k the nucleus;
  points +0.7k in the helix band; the harness at 640 x 400 along the city and park (s 38 to 78, every 4 s): at most +7.4k
  triangles and one draw (s 50), elsewhere under +1k (16 m was tried too: +15.7k at s 58, so 12). The fill hardly
  changes (the horizon 3.3 degrees under the eye line, 5 before). The headset measures it later.
- **AR** (v329; the owner in AR at the park: "why can i not see the ar here instead of this gray background", then "let
  the real world through where it makes sense, also inside the body"). In a passthrough session (`XR.clear` false;
  `diveApply`'s `ar`, uniform `uDAR`) around you the room shows wherever the dive draws nothing, in the story as in
  explore: the clear is transparent (alpha 0), there is no backdrop (`DIVE.bg`: neither the sky's colour over the Earth,
  the region, the city and the park nor the medium's ball inside the body), and what fades at the far sphere fades to
  nothing, not to the sky's or the medium's colour (`DIVE_FOGA`, `diveFogA`, `diveFaceFogA`: colour and alpha together,
  so an opaque material's alpha reaches the passthrough; while a material blends, see-through or additive, its alpha
  alone, by its own `uDBl`, since the blend multiplies the colour by the alpha again: both together drew a darker rim,
  the fix round's finding). The haze inside the nucleus (`DIVE_HAZE`) and the balls' limbs
  (`DIVE_BALL`) still go towards the medium's colour, on the models only: they give depth to the crowd and never paint
  the room. Per band: 1 to 4, the Earth, the region, the city and the park stand in your room, the room over them as
  their sky (the ground and the city still drawn, to the far sphere); 5 the picnic and the body in the room; 5 to 8 the
  solid levels (the body's wall, the liver, the lobules, the cells' plates) keep their cut floor and the 3D bodies round
  you, but not their rooms (`diveRoom`'s tissue dome, `DIVE.arOpen`): over the floor the real room, so in AR you stand
  over a slab of tissue rather than inside it (and the rooms' cost, about 3.4 ms of GPU among the lobules, is not paid
  in AR); 9 to 12 the cell's box, the nuclear envelope and the chromatin round you as in VR, the room through the
  openings and past the fading envelope. No band keeps a coloured surround in AR: the one candidate was the nucleus's
  grain (chromatin we do not draw), but there the envelope closes round you and hides the backdrop anyway. VR and a page
  are unchanged; in a ball AR was already clear. The bench headset runs in AR, so from v329 its dive runs measure the AR
  picture (no rooms, no backdrop: lighter than VR); the switch `dive2.asvr` (`HOST.bench.ab`, README "Switches for the
  bench") draws AR as VR for measuring VR's cost. The scale stands on its small opaque dark plate in AR around you as in
  a ball in AR (from the fix round of v329; until then around you it sat on the opaque backdrop): one draw and four
  triangles more, so its light names and values read against a bright room.
- **What each band shows round you.** 1 the Earth a ball at your hip, the stars round and over you; 2 the region a curved
  ground to the room's horizon, the Alps, the Danube; 3 the city's ground to the horizon, blocks round you; 4 the park's
  meadow and trees all round, the wheel standing whole, the people; 5 the picnic, then the body's wall as a room of skin,
  fat and muscle; 6 the liver round and over you, its honeycomb on every side; 7 the lobules' plates and veins on floor,
  walls and ceiling; 8 the plates of cells round you, our cell's box ahead, then round you; 9 the cytoplasm: mitochondria
  and reticulum round, over and behind you, the nucleus a dome ahead; 10 the envelope a dome with its pores, the
  territories round you; 11 the chromatin's chain and nucleosomes all round; 12 the beads and the helix round you.
- **Detail rule.** Levels draw while their child's ball is inside the far sphere (`diveTMax`: log f up to log(12 m / view
  unit) + L - L_child + 0.3, never under 2.5), so beyond the child the parent still shows. Rings of elements reach the far
  sphere (`DIVE.lim`); cut faces reach it too (`uDFaceK`), their octaves thinned by distance (`diveFarK`: the noise's
  pixels shrink as the eye's distance grows), so far floors and walls cost one or two octaves, not ten.
- **Budgets.** The table of section 7, around you too (test H, "budget around"). Frame time is the risk: the floor and
  the rooms fill the view where the core filled about 40 degrees. A stretch may not go over about 8.4 ms mean; where it
  cannot hold, far detail goes, never the continuity. The fix round's knobs, each measured on the Quest 3 by the bench
  (A/B in one session, `dive2.off`, `dive2.lod`; README "Switches for the bench"): octaves only up to 40 px around you
  (`uDOctHi`); far detail (`diveLodW`, from `DIVE.sur.lod` = 0.12 of the clear room's radius): no grain, no painted
  mitochondria, and a room's dome wholly so (the lobule's rooms cost 10.7 ms among the cells, 1.4 ms after by that
  job's frame time; the lobules' measurement of 3 December 2026 read GPU busy times frame time and found the room still
  about 3.4 ms at s 139: far detail takes out only the grain and the painted mitochondria, the room still paints the
  lattice, the cells, their nuclei, the red cells and the triads); the floor
  away from the focus a flat mean colour (`diveFlatAt`, the floor cost 6 to 7 ms); the lobule's floor without the clear
  ball's discard while your head is well over it (1.65 ms); the faces reach only past the rim where a room stands; the
  liver's face, room and capsule left out once the lobule's ball and the capsule are past the clear room. A room draws
  first and writes depth where its face does. The lobules' round (4 December 2026, the same picture, README "Switches for
  the bench"): the painted mitochondria's loop over 2 by 2 cubes, the warp's noise skipped at weight 0, the octaves' loop
  ended at the first under 4 px: s 139 from 16.7 to 12.2 ms, s 150 from 14.2 to 11.7 ms; 8.33 ms is not in reach there
  with the picture unchanged (about 3.6 ms of the frame is not the dive's). Then the owner's choice (C1, 4 December
  2026): the floor's painted mitochondria (`dlobMito`) fade in as a mitochondrion's length grows from 2.5 to 4.5 px, not
  1 to 3, so they are not painted while specks: s 134 to 139 about 2.0 ms cheaper (s 139 10.2 ms), the picture changed
  only from s 134 to 143, identical from s 144 (README "Switches for the bench", `dive2.mitoin`).
- **Comfort.** The rate is unchanged; the scale and the panel are still; a still ring (one `LineLoop`, a centimetre
  over the floor, depth tested) marks the clear room's rim on the cut's floor, the one thing besides the scale (and the
  medium's grain) that never moves with the zoom. In VR the room is hidden while the dive fills it (an opaque backdrop,
  `diveSky`), in the story and in explore; in AR (v329) it shows wherever the dive draws nothing (above, "AR"; until v328
  the story hid it in AR too).
- **The switch.** "Around you" (default) and "In a ball" (today's look, unchanged), this device's own (`localStorage`
  `dive2.around`), never in `state()` or `collab.state()`: the canvas twin at the foot of the story's panel and in explore's
  pane (`diveSurButtons`), the HTML twin in the read-out strip and in explore's pane, only where the device can open a VR
  session (`DSUR.vr`, `isSessionSupported('immersive-vr')`).
  Explore in a headset uses the same mode. The page and the phone are unchanged.
- **Tests.** `test-dive2.mjs` B "cover around" (the chamber's floor) and H "budget around"; `shot.mjs --sur [--look
  fwd|up|back]` (the harness's `&sur&look=`: your eyes, fov 90), the pop sweep `--band <key> --sur`, and K
  (`--clear [step] [--lean]`): nothing drawn nearer your seated eyes than 0.35 m at any Z; with `--lean` the head moved
  too, reported only (since 14 December 2026 nothing hides as your head comes close).

## 13. Open for the owner (defaults in force until answered)

- The person lies on a blanket (default: no turning of the world, the cut enters straight onto the liver) or stands
  (the content would turn about 65 degrees in the city band).
- The end at 4 nm, one whole turn of the helix (default), or at 2 nm, under one turn.
- The albumin gene, chromosome 4 (default: why this is a liver cell), or zoom's ATP5F1A.
- Real coarse map data from Natural Earth for 1,000 to 30 km (default) or a stylised band.
