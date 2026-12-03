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
2. Three Fable reviewers, each with one lens: art direction band by band (`review-art.md`), the unbroken zoom and its
   hand-overs (`review-zoom.md`), and the craft in the code against `packages/endo/src/sets/syn.js` (`review-craft.md`).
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
| `review-art.md`, `review-zoom.md`, `review-craft.md` | the three reviews in full: every band's verdict and every proposal with its how, gain, cost and evidence |
| `builders.md` | what each builder did, its switches, seam values and tests; the integrator's report with its tables |
| `look-judge.md` | before against after, band by band: better, worse, still short; the six regressions; the next list |
| `rules-review.md` | the rules review, each finding with the second reader's verdict and fix |
