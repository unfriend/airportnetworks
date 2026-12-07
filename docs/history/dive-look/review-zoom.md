# The dive's look review: The unbroken zoom: hand-overs and what surrounds you

A record: one of three reviews of "All the way in" at release networks-v266 (2 December 2026), written by a Fable reviewer before any of the look work was built. Seconds are seconds of the recording unless a reviewer says otherwise. Scores: the endotype synapse = 9. Gain is the reviewer's own scale. What was built from it: [README.md](README.md).

## Summary

Lens: the unbroken zoom. Scores are 0 to 10 for how each band holds as one continuous movement; gain is points of that score.

First, a fault in the material. The headless sweep's seconds are the recording's clock (APP.t, 1.1 x story time; NARRATION_SYNC in packages/dive/src/engine/e3_story.js), not story seconds. So the band names in headless/index.md and on the sheets are wrong by that factor, every sheet-handover-* is centred up to 21 s before its true hand-over, and the sweep stops at rec 230 (story 209): the helix band was never photographed. The headset folder is empty. I therefore shot 90 more page pictures at the true hand-overs and the ending, and 48 around-you pictures in the story's own harness (fov 90, one eye, a private bundle in the scratchpad, nothing written in the repository). They are in /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/zoom/ : z-A.jpg to z-I.jpg (page, in time order, labelled rec / story / Z), z-end.jpg, z-sur-fwd.jpg, z-sur-ub.jpg, page/dive-r<rec>.jpg, sur/*.png. All seconds below are the recording's ("rec").

Verdict by hand-over:
- Earth to river (rec 21-24): clean.
- River's glow to the city (rec 38-42): visible.
- City lights to blocks and day (rec 49-56): visible.
- City to park (rec 56-63): clean.
- Park to the person (rec 63-80): clean, but 8 s of empty lawn.
- Person to glass body (rec 78-92): clean, the story's best.
- Skin cut (rec 93-96): broken. A flat slab wipes the organs in 3 s, then a yellow flash.
- Fat to muscle (rec 98-103): visible.
- Muscle to liver (rec 108.5-114): broken. The yellow ring vanishes and the liver's disc grows 2.5 times in half a second; the capsule is never seen.
- Liver to lobules (rec 114-126): clean.
- Honeycomb to plates (rec 126-130): soft, with a brightness jump of 30 %.
- Plates to cells (rec 132-156): clean.
- Cell opening (rec 156-166): broken. An empty tile, painted mitochondria blinking, the nucleus's dots drawn over the cap.
- Envelope cut (rec 175-178): visible, and what it reveals is lovely.
- Territories to chromatin (rec 186-202): soft but messy (ghost discs).
- Beads to nucleosomes (rec 208-212): soft.
- Tube to 3D helix (rec 232-243): visible, a 9 s double exposure.
- The last frames (rec 249-255.75): broken. The section plane shaves the top off the double helix.

The pattern: every broken hand-over is a surface met by the section plane with nothing announcing it. The good ones (the glass body, the same picture refined from liver to cells) show the next thing before it arrives. The synapse does exactly that with glass and a translucent lit section. Most proposals below apply that one idea in the set's own shader; several are cheaper than what they replace.

## Keep

- The glass body with its organs (rec 80-93, headless/dive-t086.0.jpg): fresnel rim, lit organs, the liver named before we reach it. The nearest thing to the synapse in the story; do not touch the glass or the organs.
- Liver to lobules to cells as one picture refined (rec 114-156, zoom/z-E.jpg, zoom/z-F.jpg): liver.js's face and lobule.js's face agree pixel for pixel, cells and nuclei come in by size. Keep the mechanism (paintedBy, the same analytic function).
- The nucleus's first opening onto 46 coloured territories (rec 176-182, zoom/z-H.jpg top row): keep the colours and the dots' size; only the way the hole opens needs work.
- The clock and the ruler: no stop, no eased state, the ruler's two values sliding. The tilt (90 to 55 degrees over Z 6 to 4) lands while the ground is plain and is not noticed; the page's turn of 8 degrees a decade is right.
- The cone that opens the wall's layers as nested rings about the focus (body.js kT, rec 110.5-112): the right idea, to be made stronger, not removed.
- City to park by the same shader (swapPark, rec 56-63) and the park's trees, wheel and people coming by size: clean.
- Around you: the city's blocks to the horizon (Z 3.0), the Ferris wheel standing over the trees (Z 1.6), the cell's pit with mitochondria and the nucleus (Z -4.9 to -5.3), the helix across the room with a nucleosome each side (Z -8.0): these compositions work (zoom/z-sur-fwd.jpg).
- diveClip's fragment cut around you (the glitch round's fix) and the section plane as such: only the helix level's own cut is shown to be a fault.

## The reviewer's ranking

1. helix.js + diveClip { plane: false }: stop the section plane shaving the double helix in the last seconds and slicing the +1 nucleosome (zoom/page/dive-r255.5.jpg). Low cost; it is the picture the story ends on.
2. cell.js, lobule.js: the cell's opening. Cap drawn after the nucleus (one render order), mitochondria's layers out of phase by column, the glass clearing over 0.15 decades. Removes the blink and the moth-eaten nucleus at rec 159-165.
3. body.js + liver.js: the liver's glossy dome seen through the last of the wall, and the cut disc opening soft (capsule at the rim, honeycomb from the middle). Removes the pop at rec 112 to 112.5 and gives the band called 'The liver' its liver about 6 s sooner.
4. body.js: the skin's cut as a veil over its first 0.25 decades, and fat toned down and structured (luminance 0.54 to 0.77 to 0.46 now).
5. helix.js: tube to 3D helix as an opaque sinking of the tube over 0.12 decades, in place of a 9 s double exposure.
6. nucleus.js: territory balls crumble into grain (opaque stipple) instead of fading into ghost discs; likely cheaper on the headset.
7. dive.js DIVE_SKY: a dusk sky over the park and the body's red only once inside (VR, around you), plus stars and a sky gradient overhead for the first 100 s.
8. body.js: a lip and the next layer's tint at every wall boundary, a steeper cone so nested rings always show.
9. city.js: wider ramps for base, lightsMorph, blocksUp and day; soft edges for small parks and river.
10. scale.js: the dark plate behind the ladder on light bands and under the helix at the end.
11. liver.js / lobule.js: the honeycomb's fill as the mean of the plates' picture (30 % luminance rise at rec 126-130).
12. body.js line 289: hands and forearms are painted as shorts; dim the tartan under the glass body.

## earth (score 7)

rec 0-22 (zoom/z-A.jpg, headless/sheet-dive-01.jpg). The globe grows steadily and the limb leaves the frame at rec 6-10 without a jump. The hand-over to the region's caps (Z 5.95, rec 21-23) is clean: coasts, the Alps' patch and the Danube's line keep their place, the sea simply leaves the frame. Weak for the eye, not for continuity: a dark planet on a dark sea, and the Alps as a pale hard-edged patch from 10,000 km. Around you (Z 7.0, 6.0): a small Earth in black, then its limb as the horizon; above you a flat near-black with nothing in it for the first 100 s (zoom/z-sur-ub.jpg, up Z 4.6 to -1.0).

### Something over your head before the body: stars, then a dusk sky

- File: packages/dive/src/sets/dive.js
- Gain 1, cost low
- Risk: VR only (AR shows the room). The ball is already drawn in the body bands at this cost; measure the Earth and river bands (8.40 and 10.21 ms around you).
- What: Around you, looking up from Z 7.3 to -1.5 is one flat dark colour. The owner asked for 'more all around us'; half the sphere is empty for the first 100 s.
- How: diveBackdrop (line 501) already draws a ball of grain, but only below Z -1.5 (diveMedK). Give it a second look above Z -1.5: a hashed star field for Z > 5 fading out by Z 4.5 (pure in Z, fixed in the room like the grain), then a vertical gradient (horizon glow to zenith) from DIVE_SKY for Z 4.5 to -0.8. One shader, drawn last and depth tested as now, so it is shaded only where nothing else stands.
- Evidence: zoom/z-sur-ub.jpg: up Z 4.6, 3.0, 0.3, -1.0 are plain dark frames.

## river (score 7)

rec 22-37 (zoom/z-A.jpg). Globe to region: clean. Vienna's light grows from a dot (rec 26) to a soft orange blotch field (rec 32-38): one object, steady growth. For about 8 s (rec 22-30) the frame is a plain dark brown with the Alps' patch and a hair of river; the tilt happens here unnoticed, which is good. The glow's blotches are an unrelated noise to the city's lights that follow (see city).

### The glow as the city's own lights seen coarse

- File: packages/dive/src/sets/region.js
- Gain 1, cost medium
- Risk: The city's texture must be built before the region draws (load order).
- What: Vienna's glow (uVie) is its own noise; at Z 4.5 to 4.0 it is cross-faded for the city's light field, so blotches become grains (rec 40 to 41).
- How: Sample the city's light map (DGR.tex, already built for city.js) at a coarse mip or one low octave for the glow's pattern inside the city's outline, keeping the soft round fall-off. Then the hand-over at DGEO.vieFade (globe.js line 27) is a refinement of one pattern, as SPEC section 4 asks ('Refinement, so swaps agree').
- Evidence: zoom/z-A.jpg rec 38, 39, 40 (soft large blotches) against rec 41, 42 (fine grain).

## city (score 5)

rec 37-56 (zoom/z-A.jpg bottom row, zoom/z-B.jpg). Two visible changes of character.
(1) rec 40 to 41 (Z 4.34 to 4.26): the soft glow becomes a fine bright mottle, the river turns from a pale line into a hard-edged blue band, and the parks appear as hard dark discs. The frame brightens by about a quarter by rec 46.
(2) rec 49 to 50 (Z 3.59 to 3.51): in one second the mottle becomes a grid of dark blocks over half the view, and within 4 s more the palette goes from night orange to day beige.
Both are ramps in the middle of their smoothstep, 0.3 to 0.4 decades wide, at 0.09 decades a second. City to park (rec 56-60) is clean. Around you (Z 3.8): the mottled ground with hard dark discs; Z 3.0: blocks all round, good.

### Longer ramps, so the city resolves instead of switching

- File: packages/dive/src/sets/city.js
- Gain 2, cost low
- Risk: Check test J and the pop sweep for the city band after widening (shot.mjs --band city).
- What: base [4.5, 3.9], lightsMorph [4.45, 4.05], blocksUp [3.66, 3.36] and lightsDim each run 3 to 4 s; two of them overlap at their steepest.
- How: Widen in DGR (lines 34-37): base to [4.7, 3.8], lightsMorph to [4.65, 3.95], blocksUp to [3.95, 3.35], day to [4.1, 2.5]. Give the park mask and the river's banks an edge of a few pixels (smoothstep over 1/uPxM) while they are under about 40 px wide, so they grow in from soft marks.
- Evidence: zoom/z-A.jpg rec 40 against 41; zoom/z-B.jpg rec 49 against 50; headless/dive-t042.0.jpg (hard discs, kinked river).

### The lights sit on the blocks before the blocks stand up

- File: packages/dive/src/sets/city.js
- Gain 1, cost medium
- Risk: The city band is 11.5 ms around you: keep it to one extra lattice evaluation and measure with bench ab.
- What: The night mottle and the block grid are two patterns; at rec 49-50 one replaces the other.
- How: In the ground shader, from the size where a block is about 2 px, multiply the mottle by the block lattice's mask (the same analytic lattice the blocks are instanced from), antialiased by 1/uPxM. The mottle then breaks up into lit blocks and dark streets before blocksUp raises them: a refinement.
- Evidence: zoom/z-B.jpg rec 48, 49 (mottle), rec 50, 52 (grid).

## park (score 6)

rec 56-81 (zoom/z-B.jpg, zoom/z-C.jpg). City to park: clean. This is the fastest band (0.12 decades a second) with the least on screen: from rec 62 to 70 the frame is mown stripes with a few specks, then the blanket grows from a red dot. No pop anywhere; people and the blanket come by size. On the page the Ferris wheel is a flat pink disc at rec 57-60. Around you (zoom/sur/fwd-6.png, Z 1.6): a daylit striped lawn, trees and a handsome wheel under a near-black sky, and by Z 0.3 a dark red sky over a sunlit park; behind you a plain green field with nothing on it (z-sur-ub.jpg, back Z 0.3).

### A dusk sky over the park, the body's red only once inside

- File: packages/dive/src/sets/dive.js
- Gain 2, cost low
- Risk: VR only. The scale's AR plate and the fog colour above Z -1.5 read the same table: look at the ladder against the lighter sky.
- What: DIVE_SKY (line 460) is [0.10, 0.08, 0.12] at Z 3.5, [0.08, 0.06, 0.08] at Z 1.0 and is already turning to the body's dark red by Z 0.3, while the narration says 'lying on a blanket in the sun'. In VR the lawn looks floodlit at night.
- How: Change the table: Z 3.5 a dusk blue-rose about [0.30, 0.27, 0.38]; Z 1.0 and Z 0.0 a light evening sky about [0.42, 0.44, 0.55]; hold it to Z -0.6, then the red [0.16, 0.04, 0.04] at Z -1.0 (the eyes pass the skin near -1.65). Pure in Z as now.
- Evidence: zoom/sur/fwd-6.png; zoom/z-sur-fwd.jpg Z 0.3 and -0.4; zoom/z-sur-ub.jpg back Z 0.3.

### Something on the lawn between 100 m and 10 m

- File: packages/dive/src/sets/park.js
- Gain 1, cost medium
- Risk: Keep the people generic (no faces). The park holds 120 Hz now (8.61 ms): a few hundred quads are safe.
- What: 8 s (rec 62-70) of stripes only; the people are 2 to 3 px specks.
- How: Let the people's specks and their long evening shadows (one dark quad each, along DGEO.sunAz) show from 6 px a person instead of fading in late, and add the trees' and the wheel's long shadows on the meadow. Shadows are cheap, pure in Z, and give the lawn a scale the eye can follow down to the blanket.
- Evidence: headless/sheet-dive-03.jpg t 62, 66; zoom/z-C.jpg rec 64-70.

## skin (score 5)

rec 81-102 (zoom/z-C.jpg bottom row, zoom/z-D.jpg). rec 81-93 is the best stretch of the story: the trunk turns to glass, the organs stand lit inside. Two flaws in it: the forearms and hands beside the hips are painted as shorts (blue), and the loud red tartan sits right behind red and pink organs.
Then the hand-over breaks. rec 93: nothing. rec 94: a flat pink slab across 45 % of the scene. rec 95: half the view yellow. rec 96-98: the whole view flat yellow, the organs gone to brown ghosts. Whole-frame luminance goes 0.54 (rec 93) to 0.77 (rec 98) to 0.46 (rec 106): the brightest flash of the story. rec 98-101: a hard-edged red ellipse grows from a dot to the whole view in 3 s. Around you (Z -1.0) the cut trunk as a mound with a yellow disc reads better than on the page.

### The cut arrives as a veil, not a slab

- File: packages/dive/src/sets/body.js
- Gain 2, cost low
- Risk: A blended full-view quad for about 4 s in a band that is 11.4 ms around you: measure with bench ab; if dear, keep the veil on the page and the ball only (uDSur).
- What: mk.face switches on opaque the frame the plane is under the skin's top (line 250, w.cut) and opens at the square-root rate (README lists it as open).
- How: Give the face shader a uniform uA = smoothstep over the first 0.25 decades after the cut opens (zCut is where 0.4 / f equals B.topOver, pure in Z), set transparent and depthWrite false while uA < 1, and write alpha uA * smoothstep(0, 0.12 view units, depth of the plane under the skin). The rim of the cut is then see-through and the middle firms up, so the organs stay in sight for about 4 s more while the skin's glass goes back to skin (line 199).
- Evidence: zoom/z-D.jpg rec 93, 94, 95, 96.

### Fat that does not flash

- File: packages/dive/src/sets/body.js
- Gain 1, cost low
- Risk: One more noise call in the wall's shader: use an octave already computed (n).
- What: cFat is (0.96, 0.84, 0.46) flat over the whole view: +40 % luminance, then -40 % at the muscle.
- How: Line 405: cFat to about (0.80, 0.66, 0.40), and give it its own structure at the view's size: lobules as a cell noise with pale septa (the muscle got fascicles for the same reason, line 400). Keep luminance within about 15 % of the frames either side.
- Evidence: headless/index.md luminance: t 94 0.549, t 98 0.770, t 106 0.459; zoom/z-D.jpg rec 97-100.

### Each layer's edge as a lip with the next layer showing through

- File: packages/dive/src/sets/body.js
- Gain 2, cost low
- Risk: Around you the same shader paints the room's dome (DIVE_ROOM): look at Z -1.0 to -1.6 up and back.
- What: Layer boundaries are hairline smoothsteps (lines 407-411): the muscle opens as a flat hard-edged hole, with no thickness and no warning.
- How: For each boundary at depth uL.i: on the upper layer, darken by up to 25 % within about 0.06 view units of the edge (a shadow under the lip) and tint towards the next layer's colour over the last 0.15 view units of remaining thickness (exp fall-off); add a 1.5 px light rim. Make the cone steeper: kT (line 389) from 1 + 0.6 * (...) to about 1 + 1.6 * (...) with its 0.021 m length scaled by the view (uK), so two or three layers always show as nested rings about the focus instead of one colour filling the view.
- Evidence: zoom/z-D.jpg rec 98, 99, 100 (hard ellipse), rec 103-108.5 (muscle only); zoom/z-E.jpg rec 110.5-112 (the rings, which read well).

### Skin-coloured hands; a quieter blanket under the glass

- File: packages/dive/src/sets/body.js
- Gain 1, cost low
- Risk: None for frame time.
- What: Line 289 paints every vertex between two heights along the body as cloth, so the forearms and hands lying beside the hips are blue (headless/dive-t086.0.jpg). The tartan (picnic.js) is full red behind the organs.
- How: Line 289: add a test on the trunk's half width at that height (Math.abs(p[0]) < 1.05 * ringAt(p[1])[0]) so the arms stay skin. In packages/dive/src/sets/picnic.js give the tartan a uniform that takes it to about 55 % brightness and lower saturation as the body's glass comes in (the same ramp as body.js line 199, pure in Z).
- Evidence: headless/dive-t086.0.jpg; zoom/z-C.jpg rec 77-88.

## liver (score 3)

rec 102-120 (zoom/z-D.jpg bottom row, zoom/z-E.jpg). The band called 'The liver' shows no liver for its first 8 s. rec 103-108.5: the whole view is red muscle with pale stripes while the voice says 'and then the liver itself'. rec 108.5-112: a yellow dot, then a yellow ring with a dark red centre.
rec 112 to 112.5 (0.03 decades): the yellow ring is gone and the liver's disc is 2.5 times wider. It is the sharpest pop in the story. Cause: the dome's cut radius is sqrt(h (2 Rd - h)) (liver.js line 56) and it overtakes the wall's cone.
rec 113-118: a flat honeycomb disc with a hard rim grows to fill the view. The 'smooth, glossy capsule' of the panel's text is never seen from rec 96 on: the wall's opaque cut face lies over it, then the plane cuts it at once. From rec 114 the honeycomb zooms cleanly.

### The liver's glossy dome seen through the last of the wall

- File: packages/dive/src/sets/body.js
- Gain 3, cost medium
- Risk: The liver band is the dearest in a ball (8.97 ms, GPU 97 %) and 9.6 ms around you: A/B on the headset. Say in the panel's small print that the see-through is ours (it already says so for the skin).
- What: The wall's cut face is opaque until the dome's cut punches through; nothing announces the liver.
- How: The face shader already has the dome (uDC, uDR, line 366, used only to discard at line 382). Compute for each fragment how far the dome's surface lies under the plane, g = p.z - (uDC.z + sqrt(uDR^2 - dx^2 - dy^2)), and mix the layer's colour towards a lit capsule colour (dark liver red, Lambert plus a small highlight from the sphere's normal) by exp(-g / (0.18 view units)). No blending, no extra draw: a few operations a fragment. The liver then swells up under the muscle from about rec 105, as the voice names it, and the muscle-only stretch drops from about 6 s to 3.
- Evidence: zoom/z-D.jpg rec 103-108.5; zoom/z-E.jpg rec 108.5-112; SPEC section 4 ('The glass skin' is the same convention).

### The cut disc opens soft: capsule at the rim, honeycomb from the middle

- File: packages/dive/src/sets/liver.js
- Gain 2, cost low
- Risk: Keep liver.js's and lobule.js's faces the same picture inside the blend (test C, paintedBy).
- What: The cut face shows the full honeycomb to its hard rim the moment it exists, and that rim moves at the square-root rate (rec 112 to 112.5).
- How: In the face's fragment shader take the plane's depth under the dome's surface at the fragment (same sphere as above) and blend from the capsule's colour to the honeycomb over the first 0.15 view units of depth, with a thin pale line at depth 0 (the capsule in section). With the wall showing the same capsule colour just outside, the rim stops being an edge: the eye sees a glossy dome whose middle turns into lobules. Also let the wall's deepest layer (cXf, the yellow) follow that depth rather than the cone, so it thins as a ring that the dome never overtakes.
- Evidence: zoom/page/dive-r112.0.jpg against zoom/page/dive-r112.5.jpg; zoom/z-E.jpg rec 112.5, 113.

## lobules (score 7)

rec 120-141 (zoom/z-E.jpg bottom row, zoom/z-F.jpg). The honeycomb grows without a seam from liver.js's face into lobule.js's; veins, triads and then plates come by size. One flaw: from rec 126 to 130.5 the picture goes from dark red on dark red to pale salmon with white sinusoids, whole-frame luminance 0.487 to 0.635 (30 %) in 0.3 decades. It is a slow colour jump, not a pop. The central vein is a flat maroon disc with a hard edge. Around you (Z -2.0 to -2.7): a red cavern, floor and dome equally bright, the dome's muscle stripes meeting in chevrons behind you (z-sur-ub.jpg back Z -2.0).

### The honeycomb's colour is the plates' picture seen from afar

- File: packages/dive/src/sets/liver.js
- Gain 1, cost low
- Risk: Re-run shot.mjs --swaps liver and lobule (test J): the two faces must still agree.
- What: The hexagons' base colour is a dark liver red; the spokes that come in at 150 px a lobule are pale. The coarse tier is not the average of the fine one.
- How: Set the hexagon's fill (and lobule.js's face below the spokes' size, the same constants) to the area-weighted mean of the plates and sinusoids as drawn at rec 132 (about (0.80, 0.55, 0.52)), a little darker towards the central vein as now. Dark capsule outside, lighter cut inside is also truer to a cut liver. The 30 % rise then happens at the cut (softened by the liver band's proposals), not in mid-zoom.
- Evidence: headless/index.md luminance t 126 0.487, t 128.5 0.559, t 130.5 0.635; zoom/z-F.jpg rec 126, 127.5, 129.5.

## cells (score 6)

rec 141-160 (zoom/z-F.jpg, headless/dive-t143.5.jpg, headless/dive-t158.0.jpg). Continuous and clean: cell outlines, nuclei, red cells, then specks of mitochondria by size. But it is a flat pastel drawing held for 19 s, and it ends on the emptiest frames of the story: rec 156-158 is one plain pink tile with a mottle (our cell before it opens). The ladder's names are pale letters on pale tissue here and cannot be read (dive-t158.0.jpg, right edge); this holds from rec 95 to about 166. Around you (zoom/sur/fwd-15.png, Z -4.5): a small grainy 'rug' of detail at the focus on a plain pink floor, with a hazy band where the floor meets the dome.

### A dark plate behind the ladder wherever the scene is light

- File: packages/dive/src/sets/scale.js
- Gain 1, cost low
- Risk: Two small quads. Around you the ladder is hidden by design while the story plays: not affected.
- What: The plate exists but shows only in AR in a ball (line 297). Over the fat, the tissue and the cytoplasm the names and the 10^n values vanish; at the end the names lie on the helix's backbone.
- How: Show the plate on a page and in VR too as a function of Z alone: in from Z 3.6 to 3.2, out from Z -6.5 to -6.8 (the dark nucleus), and in again below Z -8.1 where the helix passes behind the ladder; blended at about 0.6 on a page, opaque with the fade by colour (uOpq) in a headset as now.
- Evidence: headless/dive-t143.5.jpg, headless/dive-t158.0.jpg; zoom/z-D.jpg rec 96-100; zoom/page/dive-r255.5.jpg.

### No plain tile before our cell opens

- File: packages/dive/src/sets/lobule.js
- Gain 1, cost low
- Risk: The rule was there so that passing from one cell to the one under it changes nothing: check the pop sweep for the cells band.
- What: dlobMito paints no mitochondria within a mitochondrion's height of a cell's top (line 76 comment), so while the plane nears our cell's top the tile is empty (rec 156-158).
- How: Fade that exclusion by depth instead of a hard band (multiply cov by smoothstep over one MH), and let the nucleus's violet disc and the glycogen grains keep painting to the top; see the cell band for the layers.
- Evidence: zoom/z-G.jpg rec 156, 158.

## cell (score 4)

rec 160-180 (zoom/z-G.jpg, headless/dive-t164.5.jpg, zoom/z-H.jpg top row). The opening of our cell is a run of on and off events.
- rec 158: plain tile. rec 159: about 60 painted mitochondria. rec 160: nearly none. rec 161.5: many again. rec 162.5: none. They come in sheets as the plane passes each layer of their grid: lobule.js line 86 looks only in the plane's own layer.
- rec 163.5-164.5: the nucleus appears as a ragged patch of white dots with lozenge-shaped holes. Its pores are drawn after the cell's cap, so they are not veiled by it, yet they are depth-hidden by mitochondria the eye cannot see yet.
- rec 164.5 to 165.5: the cap clears and the whole cytoplasm fills with boxes in one second.
rec 168-175: the pile of mitochondria and the lilac dome with pores is rich, a good 3D picture. rec 175 to 177: the envelope's cut opens from nothing to 60 % of the dome in 2 s (square-root rate, hard edge), onto the coloured territories.

### Draw the cap after the nucleus

- File: packages/dive/src/sets/cell.js
- Gain 2, cost low
- Risk: Check Z -5.1 to -5.4, where the plane is inside the nucleus, and the chromatin's first grain (drawn later still).
- What: mk.cap.renderOrder is 11 + 3 i (line 338); the nucleus's envelope and points are 13 + 3 i and 15 + 3 i (nucleus.js line 448). The glass veils the mitochondria but not the nucleus under it.
- How: Give the cap a render order above the nucleus's points (for example 12.5 + 3 (i + 1)). It writes no depth and is pushed back by polygonOffset, so the nucleus's own cut at the plane still shows bare, as the cut mitochondria do; the dome under the plane is veiled like everything else in the cell.
- Evidence: headless/dive-t164.5.jpg; zoom/z-G.jpg rec 163.5, 164.5.

### Mitochondria that do not come in sheets

- File: packages/dive/src/sets/lobule.js
- Gain 1, cost low
- Risk: dlobKeep and n_mito's count must still hold (test-dive.mjs). The hash must stay exact in float32 in both languages.
- What: One mitochondrion to a grid cube, its height jittered inside the cube; the painting tests only the plane's own layer. All columns are in phase, so the cut population pulses.
- How: Shift each column's layers by its own hash: use floor(P.y / MG + dlobHash((id.x, 0, id.z), 5)) for the layer in dlobMito (lines 83-89), and the same offset in dlobMitoC (line 48), which cell.js instances from, so painted and 3D still agree. Any plane height then cuts the same share of columns.
- Evidence: zoom/z-G.jpg rec 158, 159, 160, 161.5, 162, 162.5 (sampled once a second: the true period may be shorter).

### The glass clears at once and further

- File: packages/dive/src/sets/cell.js
- Gain 1, cost low
- Risk: More of the 3D inside shows sooner: the cell band is 10.6 ms around you, unchanged in count.
- What: The cap goes from 1 to 0.38 over 0.3 decades with a smoothstep (lines 42-44): at 0.044 decades a second that is 7 s, flat at first, then everything at once.
- How: Over 0.15 decades, starting with a slope (x^0.6 in place of the smoothstep), to about 0.28. Starts at 1 as now, so nothing changes at the moment of opening. The fog under the plane (uFog) already gives depth.
- Evidence: zoom/z-G.jpg rec 162.5 to 166.

### The envelope thins before it is cut

- File: packages/dive/src/sets/nucleus.js
- Gain 1, cost low
- Risk: The envelope blended for about 3 s more.
- What: The cut through the envelope opens at the square-root rate with a hard edge (rec 175-177).
- How: A uniform from st(): how near the plane is to the dome's top (yp - 1 in view units). As it goes from 0.3 to 0, take the envelope's alpha (dnucFade on mk.em, already able to blend) down to about 0.45 within a cap about the top, so the territories glow through first; draw the envelope's double line at the cut from its first frame.
- Evidence: zoom/z-H.jpg rec 175, 176, 177.

## nucleus (score 6)

rec 180-207 (zoom/z-H.jpg, headless/dive-t190.0.jpg). rec 177-182: the 46 territories in their colours, the best new picture after the glass body, gone in 5 s. rec 186-196: the territory balls grow and fade one by one between 35 and 90 px (nucleus.js line 394). They are blended sprites that still write depth, so the view fills with see-through brown discs over solid ones. rec 196-206: the balls are gone and the nucleus is an empty dark bowl with white crescents (pore rings half sunk in the far envelope) and one clump of tan beads, whose top is a straight edge where the section plane removes whole beads. The clump has a flag-like outline at rec 198-204. Around you (Z -6.0, -6.6): the envelope crosses the view as a tilted sheet with giant orange mitochondria behind: busy but 3D.

### Territories break up into grain instead of turning into ghosts

- File: packages/dive/src/sets/nucleus.js
- Gain 2, cost medium
- Risk: The same Points material carries the pores, which do fade by alpha: keep it transparent but opaque in effect for territories, or split it in two draws. The nucleus is 12.5 ms around you and its 'cloud sprites' are already named as a knob: fewer blended pixels should help; measure.
- What: Each ball fades by alpha as it passes 35 to 90 px: overlapping translucent discs, and holes where a faded sprite still writes depth.
- How: For the territory kinds (aK 0 and 3) keep alpha 1 and dissolve in the fragment shader: discard where a hash of the sprite's coordinate (cells about one chromatin bead wide on screen) is under a threshold that rises with px over the same 35 to 90 px, and shift the colour towards the chromatin beads' tan. Each ball then crumbles into beads of the size the chromatin level draws, which is what a territory is. No sorting, no ghost discs.
- Evidence: headless/dive-t190.0.jpg; zoom/z-H.jpg rec 190, 192, 194, 196.

### A taper at the section plane for crowds of beads

- File: packages/dive/src/sets/chromatin.js
- Gain 1, cost low
- Risk: On the page and in a ball only; around you the room's cut already fades clouds (line 396).
- What: Points are thrown out when their centre is over the plane, so a crowd ends at a ruled line (rec 198-208).
- How: In the bead points' vertex shader scale size and alpha by smoothstep over the top 0.06 view units under uPlane (the plane's height is in vDiveP). The same line in nucleus.js's points for the territories. Costs nothing.
- Evidence: zoom/z-H.jpg rec 198, 200, 202; zoom/z-I.jpg rec 204-208.

### Pore rings on the inside of the envelope shown whole

- File: packages/dive/src/sets/nucleus.js
- Gain 1, cost medium
- Risk: A hole test over NN pores in the envelope's shader is dear: prefer the placement.
- What: Seen from inside, each 3D pore ring is half behind the envelope: rows of white C shapes on the floor.
- How: Leave a hole in the envelope's fragment shader at each near pore (the ring's inner radius, antialiased), or place the tori's centres on the shell so both halves show. Low priority.
- Evidence: headless/dive-t190.0.jpg; zoom/z-H.jpg rec 194-202.

## chromatin (score 6)

rec 207-229 (zoom/z-I.jpg). rec 208-211: the beads near the focus become 3D nucleosomes (drums with lilac faces and orange linker rods) through about 3 s of double image, see-through drums over balls. Soft, acceptable. rec 211-220: the drums fly apart as the view narrows: a good sense of going in. rec 224-229: the frame is nearly empty violet with one striped tube and, at the top edge, the +1 nucleosome sliced open by the section plane (lilac ellipse, grey ribbon ends). Around you (Z -7.1, -7.6): two bead clumps and the thread in a dark grained room; drums left and right at -7.6, a fair composition.

### Shorter, cleaner beads-to-nucleosomes

- File: packages/dive/src/sets/chromatin.js
- Gain 1, cost low
- Risk: Instance scale by a uniform in the vertex shader only (no matrix uploads).
- What: wM blends over DIVE_TIER.blend (0.3 decades, 6 s here) with both tiers see-through (lines 23, 55-58).
- How: Its own ramp over 0.12 decades. Rather than alpha, let the 3D core grow from the bead's radius: scale the instances from 0.6 to 1 with wM while the point shrinks under it (uMW), both opaque with depth write, so there is no see-through stage.
- Evidence: zoom/z-I.jpg rec 209, 210, 211.

## helix (score 4)

rec 229-255.75, the destination, not in the first sweep (zoom/z-end.jpg, art/h-t00237.jpg, zoom/page/dive-r255.5.jpg, zoom/sur/fwd-23.png).
- rec 232-243: the painted tube and the 3D helix are both half see-through for about 9 s (wD blends over 0.3 decades at 0.033 decades a second, helix.js line 21). It is a double exposure at the climax; the README lists it as a 'slow morph'.
- rec 249-255.75: the section plane, 0.4 view units over the focus, comes down through the helix itself, whose radius is 0.5 view units at Z -8.4. The backbone's top is shaved open, the rungs show as dark shards through the holes, and that is the frame the story rests on.
- The ladder's names lie on the backbone. On the page half the helix runs under the panel.
- Around you the ending is better composed (the helix across the room), but a nucleosome cut by the clear room enters as a large orange and lilac wedge at lower right, and to the sides, above and behind there is only still grain.

### Do not cut the helix with the section plane

- File: packages/dive/src/sets/helix.js
- Gain 3, cost low
- Risk: Around you the helix then stands about 4 cm into the room's floor, 1.2 m ahead: run shot.mjs --clear (0.35 m rule) and look at Z -7.6 to -8.4. Explore's deepest Z shows the same.
- What: mk.dm (line 169, dnucLit shell), mk.tm (line 117) and the cores go through diveClip, so everything of the helix level over uPlane is discarded with no cap. From about Z -8.2 that is the top of the double helix itself, and earlier the +1 nucleosome (rec 226-243).
- How: Add an option to diveClip (packages/dive/src/sets/dive.js line 372), for example { plane: false }: a variant of diveOut that drops the test c.y > uPlane on a page and in a ball and, around you, the room's half ellipsoid, keeping the core's radius and floor, the far sphere and the clear ball about the head. Use it for the helix level's three materials. The helix is the leaf: nothing lies under it for the plane to reveal, and the chromatin keeps a clear chimney over the focus.
- Evidence: zoom/page/dive-r255.5.jpg (shaved backbone, shards); zoom/z-end.jpg rec 249, 252, 255; zoom/z-I.jpg rec 226-230 (cut nucleosome).

### Tube to double helix as a growth, not a cross-fade

- File: packages/dive/src/sets/helix.js
- Gain 2, cost medium
- Risk: Painted stripes and 3D rungs must share the frames (they do: Pth.FR). No blending, so it is cheaper than now; the helix band holds 120 Hz (8.38 ms).
- What: uHide fades the painted tube by alpha while dnucFade fades the 3D helix in (lines 36-40): two half-transparent objects for 9 s.
- How: Keep both opaque. Let the painted tube sink: its radius from 0.97 hr (line 78) down to about 0.3 hr with wD in its vertex shader (within DET letters of the focus, as uHideS now limits the fade), so the grooves open and the rungs and backbones, already in place, are uncovered; switch the tube off there at wD = 1. Use a ramp of 0.12 decades (about 3.5 s) in place of DIVE_TIER.blend.
- Evidence: art/h-t00237.jpg; zoom/z-end.jpg rec 237.

### Around you: the neighbours fade near the room instead of a capped wedge

- File: packages/dive/src/sets/helix.js
- Gain 1, cost low
- Risk: Only a worn headset shows whether whole-but-faded reads better than cut-and-capped.
- What: The -1 and +1 nucleosomes are about 2 m across in the room at the end; the clear room slices one into a solid wedge (README: 'for the owner to judge').
- How: For the two cores and their DNA wrap, around you only: alpha (or a stipple discard) by smoothstep(r, 2 r, diveChD(centre)), the fall-off nucleus.js line 396 uses for clouds, instead of the cap (vDCap).
- Evidence: zoom/sur/fwd-23.png (lower right); zoom/z-sur-ub.jpg up Z -8.4.

### End on the helix, not beside it

- File: packages/dive/src/sets/scale.js
- Gain 1, cost low
- Risk: The panel's width is the shell's: not to be changed here.
- What: In the last frames the ladder's names and bead lie on the backbone.
- How: With the plate proposal (cells band): the plate back in below Z -8.1. If the engine allows it without a keyed move, let the page's turn (diveAz) end with the helix's axis running clear of the ladder: a constant added to diveAz would turn the whole story, so try in the harness (az=) first.
- Evidence: zoom/page/dive-r255.5.jpg; zoom/z-end.jpg rec 249-255.

## Untested

- Nothing was seen on the headset: the headset capture returned no pictures, and I sent no bench job. Everything said about 'around you' comes from 48 headless pictures in the story's harness (src/harness.html with &sur, fov 90, one eye, no stereo, software graphics, the ruler and ladder switched off). Comfort, stereo size, how near things come when worn, the ladder's and panel's legibility in the headset, AR against VR and the sky's colour in VR are untested.
- No proposal was built or measured. The frame-time notes are estimates against the README's last whole run (around you 8.40, 10.21, 11.51, 8.61, 11.36, 9.59, 13.63, 13.36, 10.55, 12.54, 11.46, 8.38 ms by chapter; a ball 8.34 to 8.97). Most bands around you are already over 8.33 ms, so each change needs a bench ab or overlay run before it is kept. The ones that add work are the skin's veil and the liver seen through the wall; the helix morph and the territory stipple should remove blending.
- The page pictures are stills after a seek, about one a second at the hand-overs: a pop shorter than a second, the 30 ms frames the README mentions, and anything that depends on playing rather than seeking are not covered. The mitochondria's blink was sampled once a second and its true period may be shorter.
- The first sweep's band labels and hand-over sheets are on the wrong clock (recording seconds read as story seconds); anyone using headless/index.md should divide its seconds by 1.1 before naming a band.
- Not judged: explore mode, phones, the ball mode in a headset (&xr), the German or any other text, sound. Science was not reviewed beyond what a proposal touches: the see-through wall is a drawing convention like the glass skin and needs the same small print.
- Not checked in code: the exact Z at which each wall layer is met (I read the seconds off the pictures), and whether the first sweep's rec 230 picture and mine at 232 to 255.5 ran on the same fingerprint as v266 on dev (both served the working checkout).
