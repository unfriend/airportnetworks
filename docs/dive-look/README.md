# The dive's look round (2 and 3 December 2026)

What was reviewed, built, taken back and left when "All the way in" (`packages/dive/`) was given a new look. The
story's own notes are `packages/dive/README.md` (its entry of 2 December 2026) and `packages/dive/src/README.md`
("Shared look chunks"). This folder keeps the reviews and reports that led there, so nothing has to be found again.

The owner, 2 December 2026: "Deeply review the continuous zoom scene with fable and make sure everything looks as good
as it can, then implement using opus workers, a good example for great look is the endotype synapse." Asked which of
the two zooms: "All the way in (dive)". Later the same day: "do the headset sweeps later, make sure current work can be
done asap", so everything below was judged on a page and in the harness. What the headset then measured is
`docs/headset-runs-2026-12-03.md`.

## How it went

1. A headless sweep of the whole story and of the synapse of "Disease endotypes" (the standard).
2. Three Fable reviewers, each with one lens: art direction band by band (`docs/history/dive-look/review-art.md`), the unbroken zoom and its
   hand-overs (`review-zoom.md` there), and the craft in the code against `packages/endo/src/sets/syn.js` (`review-craft.md` there).
3. Six Opus builders at once, each on its own sets in its own branch: H the shared look and the scale, A the Earth to
   the park, B the skin and body wall, C the liver, lobules and cells, D the cell and nucleus, E chromatin and the
   helix (`builders.md`, with the integrator's report).
4. An integrator merged them, matched the seams, built, ran the picture tests against the story as it was, and made
   before and after sheets for every band.
5. A Fable judge compared before and after (`look-judge.md`), and a rules review read the source changes
   (`rules-review.md`).
6. One fix round removed the judge's six regressions and acted on the rules review.

On `dev` as `c034e90` (the look round built) and `95cf792` (the fix round built), on top of release networks-v267. A
package-only change: no new `VERSION`.

## The verdict

The first review, with the synapse at 9: "nothing reaches 8". Outside the body the story was a painted map (flat
ground, no shadows, brown murk at dusk). Inside the body, for a third of the story, every frame was a mid-value red or
salmon field with the light in the ground and the dark in the features, the opposite of the synapse. The small solids
were matte plastic under one lamp, and the DNA changed colour three times on the way down.

The judge's scores, before the look round and after the merge (before the fix round; not judged again after it):

| Band | Before | After | Band | Before | After |
| --- | ---: | ---: | --- | ---: | ---: |
| Earth | 6 | 6 | Lobules | 7 | 8 |
| River | 5 | 6 | Among the cells | 6 | 8 |
| City | 5 | 6 | Inside one cell | 5 | 6 |
| Park | 6 | 7 | Nucleus | 6 | 6 |
| Through the skin | 6 | 7 | Chromatin | 5 | 6 |
| Liver | 4 | 6 | Double helix | 7 | 8 |

Better in ten bands, flat in two, and still nothing at the synapse's level. The judge's "still short of the synapse"
line for every band is in `look-judge.md`: that list is where a next round starts.

## What is in, band by band

- **The Earth:** a blue sea with a small sun glint, a limb that glows inwards, night land cooled to a bluish slate, the
  Alps as relief (rock ridges lit on one side from the noise's slope on screen, snow only on the highest).
- **The river:** the Danube as a ribbon of dusk sky; it fades before the region stops drawing.
- **The city:** lights as a ring road, streets and pin-point lamps, brightest at the old town; blocks with a sunlit and
  a shaded side, five roof tones, garden courts; the lamps hold through the turn to day.
- **The park:** trees and people cast shadows along the sun (dots in the same draw); cloud shadows drift over the lawn
  as a function of the story's time only; crowns with a softened limb.
- **Through the skin:** the blanket and its things dim as the body turns to glass; the cut arrives as a veil; fat is a
  lobulated ochre (the frame's brightest moment fell from 0.70 to 0.50); each layer has a lip; muscle is rounded
  bundles; the liver's dome shows through the last of the wall.
- **The liver:** the opening is a pit with a glossy capsule rim, opening softly into the honeycomb.
- **Lobules and cells:** the tissue re-keyed (dark wine cells, thin light membranes, pale glowing sinusoids, violet
  nuclei); central veins as holes; one portal triad a corner, of three different vessels; red cells with the biconcave
  section; mitochondria no longer in sheets; a deep wine medium behind it all (`DIVE.medKey`).
- **Inside one cell:** it opens onto a dark inside at once; mitochondria are blunt rounded capsules (24 triangles, were
  20) with cristae on the cut.
- **The nucleus:** pores as rings of eight; territories as cool clouds with chromosome 4 the one warm light.
- **Chromatin:** nucleosomes as wrapped spools; the thread one cream colour from the linkers to the helix; beads build
  into spools opaquely.
- **The double helix:** round lit backbones, rungs as base pairs (two dots for A-T, three for G-C), the painted tube
  growing into the helix, and no section plane through it: the last frame shows the whole helix.
- **The scale:** a calmer ladder on a page, each label on its own soft shadow where the scene is light (peak 0.3).
- **The sky:** dusk over the park, the body's red only once inside.

Two faults found on the way and fixed: the helix's painted tube was wound inside out (the old cross-fade hid it), and
the liver's diagonal white seam was the capsule mesh showing through the cut face.

## Taken back

- The territories crumbling into opaque grain (`DX_CRUMBLE`, off): in a still it read as grids of dots, then as
  sparks. They fade out see-through as before.
- The envelope thinning before the cut (`DNUC_THIN`, off): it read as a dot screen, then as dirt.
- The blocks standing up earlier (it added a draw call around the viewer).
- Not built: the 64-triangle mitochondria (they broke the story's own triangle budget), a wider zonation for the
  honeycomb's depth (it turned the liver's pop sweep red), Vienna's glow as the city's own lights seen coarse (a
  texture read a pixel), the neighbours' fade near the room at the helix (needs a centre varying in `dnucLit`'s vertex
  shader), the dome through the muscle "as liver, not a stain".

## The switches

Each is one constant at the top of its file; flipping it restores the earlier look. They exist so that each addition
can be tested on and off on the headset.

| File | Constant | Default | What it adds |
| --- | --- | --- | --- |
| `park.js` | `DX_SHADOWS` | true | the shadow dots (points from the river to the park: 6,500 before, about 8,750 now) |
| `city.js` | `DX_BLOCKLIGHT` | true | lights kept on the blocks' footprints before they stand up |
| `city.js` | `DX_CLOUD` | true | the drifting cloud shadows |
| `city.js` | `DX_LONG_RAMPS` | true | the longer ramps of the city's resolve |
| `body.js` | `DX_BODY_VEIL` | true | the cut as a veil: one blended full-view layer for about 4.6 s |
| `body.js` | `DX_BODY_DOME` | true | the liver's dome through the last of the wall |
| `body.js` | `DX_BODY_FAT` | true | the fat's lobules |
| `picnic.js` | `DPIC.stage` | 0.42 | how far the stage dims under the glass body (0: not at all) |
| `cell.js` | `DX_MITO_ROUND` | 6 | rounded mitochondria (0: the old 20-triangle lozenge, with the new shading) |
| `cell.js` | `DCELL_MEND`, `DCELL_FOGD`, `DCELL_FOGC` | 0.75, 8 | the capsules' blunt ends; the fog's distance and colour |
| `nucleus.js` | `DNUC_THIN` | [0, 0], off | the envelope's thinning |
| `nucleus.js` | `DX_CRUMBLE` | false, off | the territories' crumbling |
| `chromatin.js` | `DX_SPOOL` | true | the spools' shading |
| `chromatin.js` | `DX_STIPPLE`, `DX_MW` | true, 0.12 | beads into spools opaquely (false: the see-through cross-fade, red in test J) |
| `helix.js` | `DX_GROW`, `DX_GROW_W` | true, 0.12 | the tube growing into the helix |
| `helix.js` | `DX_HBOND` | true | the hydrogen-bond dots |
| `helix.js` | `DX_SHEATH` | false, off | a soft sheath of light (one more draw call, 4,032 triangles) |
| `dive.js` | `DX_SKY` | false, off | a sky gradient overhead (a shaded layer over half the view) |
| `scale.js` | `DX_PLATE_PAGE`, `DX_PLATE_VR` | true, false | the labels' shadow on a page; in a headset's VR |

`DIVE.medKey` is set by the liver, lobule and cell factories: the re-keyed medium is always on.

## The tests' state

- `node packages/dive/src/test-dive.mjs`: 19 of 19. `check.mjs packages/dive --load`: ok.
- The pop sweep (test I), worst mean a band, limit about 0.03. Green: earth 0.0037, river 0.0029, city 0.0238, park
  0.0208, skin 0.0249 (red before the round), liver 0.0296 (red before), lobules 0.0263, cells 0.0271, helix 0.0107.
- Red before the round and still red, each a little better: cell 0.0376 with 17 steps over (was 0.0377, 18; D reads it
  as the parallax of the 3D mitochondria, which the test's 2D prediction cannot follow), nucleus 0.0521 with 74 steps
  (was 0.0537, 130), chromatin 0.0500 with 52 steps (was 0.0539, 35: the dense beads' shimmer near Z -6.6).
- The tier swaps (test J): chromatin and helix were red and are green; one blend at the nucleus, Z -5.747, is 0.0201
  against 0.02 (was 0.028).
- The head's room (test K): nothing nearer than 0.35 m.
- Draw calls did not rise at any band's middle, on a page or around the viewer. Triangles: the cell band about 5,700
  more, the nucleus around the viewer about 4,000 more, the helix about 1,000 more.
- Red before the round and not touched: the pop sweep around the viewer from Z 0.4 to -1.3 (11 steps).

## Unmeasured when this was written

Frame time. The story was already over 8.33 ms in most bands when it surrounds the viewer, and the round added shader
arithmetic in the tissue bands, a third more points in the park, triangles in the cell band and one blended layer at
the skin. `docs/headset-runs-2026-12-03.md` has the first numbers. Only a person wearing the headset can judge: the
cloud shadows' comfort, the Alps' ridge light in both eyes, the spools' build-up, the sky's colours in VR, and whether
the atmosphere shows a dark fringe in passthrough.

## The frame-time round, 3 December 2026

The look round cost about 0.7 ms a frame over the whole story on the Quest 3, all of it the GPU's
(`docs/headset-runs-2026-12-03.md`). The owner asked for one switch at a time on the headset, the city first; the promise:
where a costly item can be drawn more cheaply without losing its look, do it; anything that would change how it looks
goes to the owner as pictures first. Every switch was read through the bench (`HOST.bench.ab`), so one `ab` job flips
it in one session. The measured table with every job: `docs/headset-runs-2026-12-03.md`, part 4.

**What each look item costs** (ms a frame, the look against the earlier way, one job, ± its standard error; a cost is
called only when over two standard errors):

| Item | Where | Cost | Called |
| --- | --- | ---: | --- |
| the city's longer ramps (`dive.ramps`) | city | 0.44 ± 0.17 | yes |
| the river's four items together (relief, shadows, lights, ramps) | river's last 10 s | 0.79 ± 0.05 | yes |
| the Alps' relief (`dive.relief`) | river into city | 0.14 ± 0.04 | yes, under 0.2 |
| the spools' shading (`dive.spool`) | chromatin | 0.47 ± 0.14 (0.29 ± 0.19 in a first run) | yes |
| the dome and the fat together | liver | 0.50 ± 0.19 (0.25 ± 0.21) | yes |
| the dome (`dive.dome`) | liver | 0.29 ± 0.15, 0.44 ± 0.25 (pooled 0.33 ± 0.13) | 2.5 SE only pooled; its cheaper way kept |
| the fat (`dive.fat`) | skin | 0.32 ± 0.48, 0.24 ± 0.42 | no: the band drifts 1.9 ms there |
| the veil (`dive.veil`) | skin | 0.23 ± 0.10, 0.15 ± 0.09 (pooled 0.19 ± 0.07) | about 0.2, not settled (the band drifts at t 90) |
| the city's lights, the block lights, the clouds, the shadow dots | city, park, river, skin | 0.12 at most | no |
| the rounded mitochondria (`dive.mito`) | cell, nucleus | -0.18 ± 0.01, -0.16 ± 0.11 | the look is the cheaper |

**What was made cheaper, and how** (the same picture; each first a third value `'cheap'` of its switch, measured
against the look as it ships in one job, then made the code itself; harness pictures around you compared pixel by pixel):

- **The ground's octaves of weight 0 are no longer computed** (`dgOct`, `packages/dive/src/sets/globe.js`: the globe's,
  the region's, the city's, the park's and the picnic's grounds, the blocks, the lights, the grass). Around you the
  octaves are capped at 40 px on screen, so three of the region's seven octaves, two of the city's six and one of the
  lights' five weighed 0 and were computed anyway. The weight comes from uniforms, so the same octaves are out for every
  pixel: no divergent branch, the picture the same to the bit (0 pixels differ at recording s 30, 40, 47, 65 and the Earth
  at 5.5, as the builder reported; the pair kept is s 40, `ramps-t36.36-*`). **The city 1.87 ± 0.19 ms a frame faster, the river 0.70 ± 0.02** (job `20261203-060327-nx1h`): more than
  the ramps cost, as every ground pays it.
- **The dome's branch runs only where the dome shows** (`packages/dive/src/sets/body.js`, the cut face): the weight's
  test `g < 0.2 uK` done first as a squared test without the `sqrt`. Around you the branch ran on 148,000 of 256,000
  pixels at recording s 110.5 and 241,000 at 115.4; now on 3,800 and 23,700. The same picture (0 pixels differ). **0.28
  ± 0.23 and 0.30 ± 0.14 ms in the liver** (jobs `nx1h`, `20261203-061735-331k`): a marginal gain, over two standard
  errors only in the rerun (pooled 0.29 ± 0.12), kept because the picture is the same.
- **The spools' bent normal is carried into view space by the vertex stage** (`packages/dive/src/sets/chromatin.js`,
  `dnucLit`'s `o.axes` in `nucleus.js`): the model view times the instance, two unit columns as varyings, instead of four
  screen derivatives, three crosses and their lengths a pixel. 49 of 256,000 pixels differ at recording s 220 (largest
  14 of 255, at silhouettes where the old way fell back to the flat normal), 96 at 247.5 by 1 of 255. **0.42 ± 0.14 ms
  in the chromatin band**: the spools' whole cost.
- Tried and taken out: the fat's four sines only where fat can show (fv over 0, the depth within 16 lip widths of a fat
  layer). It cut the sines from 246,000 pixels to 360 at recording s 110.5, with 2 pixels 1 of 255 apart, and gained
  0.02 ± 0.23 ms: nothing to keep.

Pictures, each pair the look as it ships and the cheaper way (in the scratch folder of the session, not kept in the
repository): the harness around you (`ramps-t36.36-*`, `dome-z-1.72-*`, `fat-z-1.2-*`, `spool-t200-*`), the headset's left
eye in job `20261203-062436-g2ne` (the city at 40 and 47, the liver at 115.4, the chromatin at 220). The headset's pairs
are a plausibility check only: nothing tells them apart by eye, but the passthrough and the lamps' flicker make them
differ as much as the ramps on and off at s 50 (`8yeo`), where the harness finds a real difference; the same picture
rests on the harness pairs.

**The ceilings before and after** (the look round of each band against its earlier way, one job each): the city 0.79 ±
0.30 then 0.48 ± 0.13; the skin 0.09 ± 0.07 then 0.15 ± 0.01; the liver 0.50 ± 0.19 then 0.21 ± 0.19; the river 0.79 ±
0.05 then 0.28 ± 0.01; the spools 0.47 ± 0.14 then 0.01 ± 0.08 (job `20261203-062735-wpd1`). The look as it ships
measured 10.4 ms in the city, 10.1 in the skin, 9.6 in the liver, 9.0 in the river and 11.0 in the chromatin, against
13.5, 12.0, 11.0, 10.6 and 12.5 in the jobs before; those are different jobs hours apart (a band moves up to 1 ms run to
run), so only the B - A of one job is a measurement. The skin's ceiling did not change beyond the noise.

**The whole story, the deploy's dive (`84403cd5`) against the final code (`365d2d11`)**, four `whole dive` runs (jobs
`9whq`, `zs8d` before; `qhhe`, `y3kd` after; table and bands: `docs/headset-runs-2026-12-03.md`, part 4): 10.46 ms a
frame before, 10.14 after, 3.5 fewer missed frames a second. By band (slices wholly inside a band): the city 2.1 ms
faster, the skin 0.8, the chromatin 0.7 (its size uncertain; the spools by the `ab`, 0.42), the liver 0.6 (noisy), the
river 0.2; the lobules (16 to 17 ms), the cells, the nucleus and the rest unchanged. The skin's and the liver's gains
are larger than any `ab` there; where they come from is not measured.

**Left for the owner** (no cheaper way found that holds the look; not switched off):

- **The city's longer ramps** (`DX_LONG_RAMPS`): the region's colours give way to the city's over Z 4.7 to 3.8 (0.9
  decades, against 4.5 to 3.9), and the roofs keep the ground's colour until the blocks are 0.6 up (against 0.35), so the
  ground runs both its colour paths and the blocks the ground's for longer. **0.38 ± 0.12 ms a frame in the city** after
  the octaves' saving (0.44 ± 0.17 before). Pictures: the harness around you at recording s 37 and 50, on and off
  (`ramps-off-t33.64-{shipped,off}`, `ramps-off-t45.45-*`: at 50 the roofs differ by up to 59 of 255 on 32,900 pixels), and the headset at
  50 (job `20261203-064642-8yeo`). The owner decides whether the smoother hand-over is worth 0.4 ms.

**What is left** (said as the method allows: a share of a band's rise of 3 December that no switch explains is called
only when the ceiling plus two standard errors stays under the lowest of that band's rises, measured across days; those
rises compare other commits on release v267 and are not paired with the whole runs above):

- City: at least 0.23 ms of its rise (1.62 to 2.64) no switch explains (the ceiling 0.79 ± 0.30). Skin: at least 0.44 ms
  (0.67 to 2.05 against 0.09 ± 0.07). Cell: its rise (0.34 to 0.94) has no switch that costs: the rounded mitochondria
  save 0.18 ms. The liver, the river, the nucleus and the chromatin: within the noise of the 3 December comparison.
- Candidates for the unexplained share, all without a switch: the blocks' roof tones and wall shading, the water's ring
  light and the ground's lake sheen, night land and dusk warmth (city); the re-keyed medium and the picnic's grounds
  (skin); the cell's dark inside and fog (cell).

**Three next steps for the dive's frame time** (not built):

1. **The lobules** (13 to 15 ms with the new look or the old, GPU 97 to 98 %, the slowest band): one `ab` job of
   `dive.off` (rooms, faces, bg, then the lobule level) at recording s 125 to 140 says what fills the GPU there; the
   earlier bench found the lobule's room at 10.7 ms and its floor at 6 ms among the cells with every octave computed.
   (Done: measured on 3 December, made cheaper on 4 December, "The lobules, 4 December 2026" below.)
2. **The noise itself**: every ground, wall, room and floor calls `diveNoise`, 3D value noise of eight hashes an octave.
   Skipping a third of the ground's octaves gave 1.87 ms in the city, so the taps are what the GPU pays for; a tiled
   noise texture (one fetch an octave) behind a switch, A/B'd per band, with pictures to the owner (it changes pixels).
3. **The unexplained shares of the city and the skin**: give the unswitched changes above switches (or split by
   `dive.off` and by material) and measure them in one job each, the city first: at 10.4 ms it is still over the 8.33 ms a frame.

Untested: whether the cheaper ways look the same to a person wearing the headset (the pictures are one eye, looking
where the headset lies; up, sideways and behind only headless).

## The lobules, 4 December 2026

The slowest stretch of the dive: the lobules and the first of the cells (recording s 120 to 160). Measured and diagnosed
on 3 December (`lobules-measured.md`, `lobules-diagnosis.md`), built on 4 December.

**What the floor costs and why.** At s 139 a frame took 16.7 ms on the Quest 3 (8.33 ms is the budget), the GPU 99 %
busy, about 16.3 ms of GPU work: about 3.6 ms that is not the dive's (everything the dive draws switched off leaves the
GPU 43 % busy at 8.34 ms: the cards, the panels and the ruler, most likely; not split further), the lobule's floor about
9.3 ms and its room (the dome of tissue round and over you) about 3.4 ms. It is all fill: 4.5k triangles and 15 draws
an eye, script 1.15 ms, and with the shell's foveation off the frame doubles. A floor pixel ran about 2,200 operations:
the painted mitochondria's 3 by 3 loop about half, two noise calls of the honeycomb's warp at weight 0 on 90 % of it, and
octave loops of ten steps where the octaves that show were two or three.

**Savings that keep the picture** (built first as bench switches, the shipped way the default; measured on the headset
with one `ab` round, ABBA, 6 s stretches, still; then made the code, each keeping a switch to the old way):

| Saving | Code | Pixels (harness) | Headset, B - A ms | Adopted |
| --- | --- | --- | --- | --- |
| S1 the mitochondria's loop over 2 by 2 cubes, in the 3 by 3 loop's order | `lobule.js` `DLOB_M22`, in `dlobMito` (switch `dive.mito22`) | 0 at 27 seconds; 3 px by 1/255 at s 136 and 137 | s 139 -2.02, s 150 -1.56 (`20261204-044719-sitk`) | yes |
| S2 no warp noise at weight 0 | `liver.js` `dlWarp` (`dive.warp0`) | 0 everywhere | s 139 -1.12, s 150 -0.75 (`sitk`) | yes |
| S3 the octaves' loop ends at the first under 4 px | `dive.js` `diveOctave` (`dive.octbrk`) | 0 everywhere | alone: s 139 -1.74, s 150 +0.33, s 170 -0.48, s 185 -1.25, s 200 -1.12; on top of S1 and S2: s 139 -1.52, s 150 -0.08 (`sitk`, `20261204-050044-1id3`) | yes |
| S3 another way: return before the loop when its first octave is under 4 px | not kept | 0 | s 139 -0.75, s 150 **+1.68** (`20261204-045529-3qdp`) | no |

The pixel proof (`bench/lob-build/proof.mjs`, the harness with the headset's view: fov 96, pitched down 17.7 degrees,
640 x 670): the adopted build against the shipped one at recording s 30, 45, 70, 88, 95, 105, 115, 122, 126, 130, 134 to
141 each, 143, 145, 150, 155, 160, 170, 185, 200 and 215, and looking up and back at s 139 and 150: 0 pixels differ,
except 3 pixels by 1/255 at s 136 and at s 137 (2 pixels at 1200 x 1256): the 2 by 2 loop drops a far cube's
anti-aliased fringe while the mitochondria are under 1.4 px a µm. Each saving alone and the three together gave the same.

**The new frame time** (job `20261204-050629-jql5`, the adopted overlay `5540ee34`, 10 s stretches, the old way by
`dive.dx` `mito22,warp0,octbrk` as B): s 139 **12.21 ms** (GPU 98.5 %, about 12.0 ms of GPU; 27.7 refreshes missed a
second) against 16.74 ms (GPU 99.0 %, 59.9 missed); s 150 **11.75 ms** (GPU 98.5 %, 11.6 ms; 18.6 missed) against
14.19 ms (98.8 %, 70.0 missed). Near 16.6 ms the frame time is quantised by vsync, so mean ms and its standard error
carry the verdicts; refreshes missed a second are read beside them only (for one saving alone they can rise while the
mean falls: S1 at s 139, 59.9 to 67.7 missed with -2.02 ms).

**The whole story** (four runs on the Quest, before, after, after, before: the deploy `ae5c01fa` against the overlay
`5540ee34`; `docs/headset-runs-2026-12-03.md`, part 6): the lobules 16.82 to 12.44 ms (-4.38), among the cells 13.77 to
11.35 (-2.42), each pair within 0.06 ms of the other; the cell -1.31, the nucleus -0.92 and the chromatin -1.40 (the
octaves' break; the band means agree in sign in both pairs, but their 5 s slices scatter by about 1 ms between runs of
the same code, so S3's still A/B jobs carry that claim); the earth, river, city, park, skin, liver and helix show no
change (the liver's slices scatter by about 0.3 to 1 ms). The whole story's mean 10.22 to 9.68 ms, refreshes missed a
second about 18.2 to 10.1, the lobules' slowest 5 s slice s 139 at 16.4 ms before, s 133 at 12.5 and 12.6 ms after
(the whole story's slowest after: s 133 in one run, s 207 into the chromatin at 13.34 ms in the other, a slice that
scatters between runs).

**Left to the owner, and his choice.** On 4 December 2026 he took C1 ("take C1"); C2 and C3 were not taken and stay
bench switches whose default is the picture as built. C1 is the code since (`lobule.js` `dlobMito`: the fade from 2.5 to
4.5 px; `dive.mitoin` 1 gives the earlier look for an A/B). Proved in the harness (`bench/lob-build/proof.mjs`, the
deployed `5540ee34` against the new build): 0 pixels differ from the pictures the owner saw at s 136, 139, 141, 145 and
150; against the deployed build the picture changes only from s 134 to 143 (s 134 88 pixels by at most 1/255, s 135
4,875 by 2, s 136 10,902 by 5, s 137 13,523 by 12, s 138 13,740 by 22, s 139 14,624 by 37, s 140 12,541 by 51, s 141
12,780 by 47, s 142 10,547 by 29, s 143 6,718 by 9) and is identical at s 95, 102 to 133, 144, 145, 150, 160, 185, 215
and looking up and back at s 139; `dive.mitoin` 1 on the new build gives the deployed picture exactly (0 pixels at all
of them). On the Quest 3 (job `20261204-070405-egyl`, one round, B the new default against A `dive.mitoin` 1): s 134
-2.01 ms (12.76 to 10.75, missed a second 43.5 to 4.8), s 136 -2.04 (12.52 to 10.47), s 139 -1.98 (12.14 to 10.16, 26.3
to 2.7 missed), s 141 +0.03 and s 145 -0.03 (both arms about 12.1 ms: the mitochondria are painted either way from
there). The whole story on the overlay (`20261204-070846-vzrb`): mean 9.53 ms, 7.55 refreshes missed a second (9.64 and
9.71, 9.6 and 10.7 this morning); the lobules' band 12.44 to 11.36 ms, its slice from s 133 12.5 to 10.5, among the cells
no change (11.35, 11.31) (the A/B carries the verdict; the band's two slices of one run only agree with it, as bands
where C1 changes nothing moved by up to 0.84 ms between runs); `docs/headset-runs-2026-12-03.md`, "The lobules: C1 taken". The table as shown to him (cost
on top of the savings above (job `20261204-050631-gxyn`, one round), pixels against the adopted picture (640 x 670, of
428,800):

| Option | Switch | s 139 | s 150 | Pixels differing (largest difference /255) at s 136, 139, 141, 145, 150 |
| --- | --- | --- | --- | --- |
| C1 the painted mitochondria fade in later: from 2.5 px (twice their length) to 4.5, not 1 to 3 | `dive.mitoin` 2.5 | -2.06 (to 10.16 ms) | 0.00 | 10,902 (5), 14,624 (37), 12,780 (47), 0, 0 |
| C2 a lighter room: no cells' nuclei, red cells, Kupffer cells or triads in the lobule's room | `dive.lightroom` true | -1.57 (to 10.63) | -0.93 (to 10.82) | 16,153 (160), 16,166 (187), 15,853 (189), 13,890 (191), 15,561 (189) |
| C3 far detail from 0.06 of the clear room's radius, not 0.12 | `dive.lod` 0.06 | -0.56 (to 11.62) | -0.63 (to 11.11) | 121,646 (79), 148,048 (93), 160,094 (105), 173,471 (109), 180,399 (108) |

- C1: at s 139 the mitochondria are specks under a pixel wide at a third of their contrast; they fade in from about
  s 140 and are as shipped from s 145. 2.5 rather than 3: the same saving at s 139 and less change after it (s 142:
  10,547 pixels, largest 29, against 11,677 and 48). Only within a smaller radius about the focus was not built: it
  would change the seconds where they are plainly seen (2 to 4 px from s 145) and draw an edge that moves with you.
- C2: the walls and the ceiling lose their portal triads, their nuclei and the red cells; the floor keeps them.
- C3: the floor's fine detail goes flat nearer you; measured before the savings it saved 1.10 ms at s 139.
- The pictures (shipped beside changed, the same view): `<option>-s<second>-shipped.png` and `-changed.png` for C1, C2
  and C3 at s 136, 139, 141, 145 and 150, and a sheet an option with its cost written above it
  (`C1-sheet-cost.jpg` and so on), handed to the owner with the report. The copy in the cloud session's scratchpad
  (`shots/dive-lob/owner/`) is temporary and not in the repository; `bench/lob-build/proof.mjs` makes them again
  (`SAVE=all`).

**What the stretch can and cannot reach.** With the savings alone s 139 was about 12 ms and s 150 about 11.6 ms of
GPU: 8.33 ms is not in reach there, as the analyst said, since about 3.6 ms of the frame is not the dive's and the
lobule level would have to fit in about 4.4 ms. With C1 s 134 to 139 is about 10.2 to 10.8 ms; from s 140 to 145 and
among the cells the frame stays about 11 to 12 ms (the mitochondria painted as before), and in the C1 run the slowest
5 s slices of the whole story are about 12.2 to 12.4 ms (the lobules at s 126 and s 139, the city at s 40, the skin
into the liver at s 102); only the lobules' s 133 slice fell through C1, while s 102 and s 207 (13.18 and 13.34 ms in
one run this morning) are slices C1 does not touch and scatter between runs. C2 was not taken; only the shell's foveation or a smaller eye buffer (not the dive's) or a plainer
floor go further.

Untested: a moving head (the A/B numbers are still seconds; the whole runs play the story with the headset lying still), how the savings and the options look to a person wearing
the headset (the harness is software graphics; the headset took no pictures this round), comfort.

## Traps met

- `APP.seek(t)` takes seconds of the RECORDING (the end is 255.75), not story seconds: recording = story x 1.1. The
  first sweep labelled its pictures with the bands' story times, so every label was early and the helix band had one
  picture. The true band starts in recording seconds: earth 0, river 22, city 36.85, park 56.1, skin 80.85, liver
  102.3, lobules 120.45, cells 141.35, cell 160.05, nucleus 179.85, chromatin 206.8, helix 228.8. The harness's `t` is
  recording seconds divided by 1.1.
- A page sweep that works: load `#dive&t=2` once, jump with `HOST.cur.peek('APP.seek(t)')`, wait three frames and
  1.2 s, about 3.5 s a picture in software graphics.
- A label plate designed against light tissue became a smear once the tissue was dark: look at shared furniture again
  after the palette changes.
- Opaque dissolves (stipple, grain) pass the tier-swap test and can still look like broken pixels in a still: judge
  them by eye.
- Six builders shared one headless machine with four CPUs: each kept to about twenty small pictures and a private
  harness bundle (`build.mjs --harness --out`, `shot.mjs --bundle`), which worked.

## The files here

| File | What |
| --- | --- |
| `docs/history/dive-look/review-art.md`, `review-zoom.md`, `review-craft.md` (moved to the history on 7 December 2026) | the three reviews in full: every band's verdict and every proposal with its how, gain, cost and evidence |
| `builders.md` | what each builder did, its switches, seam values and tests; the integrator's report with its tables |
| `look-judge.md` | before against after, band by band: better, worse, still short; the six regressions; the next list |
| `rules-review.md` | the rules review, each finding with the second reader's verdict and fix |

The lobules: measured and diagnosed on 3 December 2026 (`lobules-measured.md`, `lobules-diagnosis.md`, the working files in `bench/`), built on 4 December: three savings that keep the picture are the code (s 139 from 16.7 to 12.2 ms), and of three options that change it the owner took C1 (s 139 10.2 ms); "The lobules, 4 December 2026" above, the build's scripts in `bench/lob-build/`.
