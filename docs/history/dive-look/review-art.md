# The dive's look review: Art direction, band by band

A record: one of three reviews of "All the way in" at release networks-v266 (2 December 2026), written by a Fable reviewer before any of the look work was built. Seconds are seconds of the recording unless a reviewer says otherwise. Scores: the endotype synapse = 9. Gain is the reviewer's own scale. What was built from it: [README.md](README.md).

## Summary

Art-direction review of "All the way in" (dive, v266) against the endo synapse. Page look only: the headset capture returned nothing (its folder is empty), so nothing here was judged in stereo or "around you", and frame-time headroom is taken from packages/dive/README.md's last whole run (around you, by chapter: 8.40, 10.21, 11.51, 8.61, 11.36, 9.59, 13.63, 13.36, 10.55, 12.54, 11.46, 8.38 ms: only the Earth, the park and the helix hold 8.33 ms). So almost every proposal below is arithmetic or colour inside a fragment that already runs, not a new layer; the few that add draws say so and need a headset A/B.

A FAULT IN THE CAPTURE that changes how every picture must be read: APP.seek(t) takes seconds of the recording (T_END = 255.75), not story seconds (NARRATION_SYNC is a straight line, recording = 1.1 x story). The sweep labelled its pictures with DIVE_BANDS' story times, so every band label on the sheets is early, and the sweep stopped at 230 (story 209): the whole helix band, the story's destination, had one picture. True band starts in the file names' seconds: earth 0, river 22, city 36.85, park 56.1, skin 80.85, liver 102.3, lobules 120.45, cells 141.35, cell 160.05, nucleus 179.85, chromatin 206.8, helix 228.8 to 255.75. I took ten more pictures (recording 104 and 231 to 255) into /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/ (sheet: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/sheet-art-helix.jpg). All times below are recording seconds, as in the file names. 41 of 45 picture views used.

WHY THE SYNAPSE LOOKS GREAT (the standard, 9). Form: one silhouette (a dome on a block) and a cut-away that explains itself; three sizes of thing in one frame (bouton and nuclei, mitochondria and folds, 1,677 receptors). Material: only three families: additive glass that glows at its rim, lit solids that each carry a little light of their own plus a coloured rim (lit(): self 0.06 to 0.3, rimK, rimC), and one translucent cut face that writes no depth so what lies behind shows. Cut edges glow. Light: no shadow side goes dead, because everything is lit a little from within against a dark navy ground (mean luminance 0.29 to 0.42). Depth: layers seen through layers, the section fading out behind, near glass fading at the eye. Colour: two poles with a meaning each (cyan nerve, rose muscle), violet organelles as the bridge, amber only as an accent. Density: crowded where the story is (the cleft), calm elsewhere, empty ground around. Motion: little, and all of it the story (vesicles, firing). Restraint: seven dark label pills at most.

WHERE THE DIVE FALLS SHORT, in one paragraph: outside the body it is a painted map (flat ground textures, no shadows, brown murk at dusk); inside the body, from recording 95 to 180 (a third of the story) every frame is a mid-value red, pink or salmon field with the light in the ground and the dark in the features, the opposite of the synapse (mean luminance 0.46 to 0.66, no dark ground, no rim, no glow, nothing seen through anything); the small solids (mitochondria, nucleosomes, pore rings, helix) are hard-edged matte plastic lit by one lamp, and the DNA changes colour three times (amber beads, striped tube, cream helix). Nothing reaches 8. Scores: earth 6, river 5, city 5, park 6, skin 6, liver 4, lobules 7, cells 6, cell 5, nucleus 6, chromatin 5, helix 7. Weakest three: the liver, inside one cell, the city (river and chromatin tie at 5 just behind, with fewer weak seconds). Strongest three: lobules, the helix's last 15 s, the Earth. In each proposal, gain is 1 to 10: how much it lifts its band's look.

## Keep

- The one unbroken zoom and its hand-overs: in the 4 s sweep and the 1 s steps I saw no pop on the page; do not touch the clock, diveClip or the tiers' blends for the look's sake.
- Earth, recording 2 to 6: a dark globe, a thin blue limb with gold at the dusk line, the airports as small warm lights, almost nothing else. The story's most synapse-like restraint.
- River: the composition by one line to one point (the Danube as a pale glowing thread running to Vienna's patch of light, recording 26 to 34), and Vienna's glow turning into the city's own lights (35 to 38) with no seam.
- Park arrival, recording 58: tree crowns as shaded balls, the mown stripes, the red wheel. It reads in half a second. The red blanket as the one red dot on the green (66 to 74) is exactly how 'we pick one' should look: keep it red from afar.
- The glass skin with its cool fresnel rim (body.js mk.sm, recording 82 to 90): the one place where the dive already speaks the synapse's language.
- Lobules, recording 128 to 138: the plates radiating from the central vein with the sinusoids between. The best composition of the middle minutes; the hexagon lattice before it is clean and graphic.
- The nucleus's arrival, recording 170 to 178: a lilac sphere dotted with pores among the mitochondria, then the cut opening onto the territories (violet against orange is the story's best colour chord).
- Chromosome 4's grain on the dark violet nucleoplasm with the glassy 3D pore rings behind (recording 198 to 206): calm, two colours, depth. The violet backdrop with its soft grain from there to the end.
- The 3D double helix's form (helix.js, recording 240 to 250): two backbones, the major and minor grooves in their true ratio, each rung in two halves by its letter. Correct and legible at once; only its material, its cuts and its last frame need work.
- The scale as the scene's only text: no labels in the picture, the ruler and the ladder carry it. Keep that restraint.

## The reviewer's ranking

1. Re-key the inside of the body: dark cells, luminous blood, brighter violet nuclei (lobule.js DLOB_GLSL, with liver.js's far look, cell.js's walls and fog, dive.js DIVE_MED). It lifts 85 seconds at no frame cost and gives the middle third a dark ground for anything to glow on.
2. Mitochondria that look grown, not machined (cell.js mk.mito): rounded shading, rim, own light, real cristae. The single most toy-like element, on screen about 35 s.
3. The helix's material and last frame (dnucLit in nucleus.js gains self, rim and gloss; helix.js: glowing cut ends, round backbones, calmer letters): the story's destination should be its best picture.
4. The liver's opening as a pit with the capsule as a glossy lip (body.js mk.fm, liver.js mk.fm): the weakest band, and the picture finally shows what the voice says.
5. Quiet the tartan as the body turns to glass (picnic.js) and make the liver the lit organ (body.js, liver.js).
6. Territories as soft cool clouds with chromosome 4 the one warm light, and pores that are rings, not eyes (nucleus.js mk.pm).
7. One colour for DNA from grain to helix, and nucleosomes as wrapped spools with the linker leaving at the rim (chromatin.js dnucNucMat, mk.links).
8. Open the cell onto a dark, deep inside at once (cell.js glass and fog ramps): removes six blank seconds.
9. Cool the night land and give the Alps relief (globe.js dgeoGroundMat, region.js S.rm); a hierarchy of light in the city (city.js).
10. Shadows and drifting cloud shadows in the park (park.js, picnic.js, city.js dgrU).
11. The wall's layers as tissue and muscle as flesh (body.js mk.fm).
12. Red cells, triads and central veins with form (lobule.js); base pairs with hydrogen bonds and a tube with relief (helix.js); a calmer ladder (scale.js).

## earth (recording 0 to 22; set globe) (score 6)

Recording 2 to 6 (dive-t002.0, dive-t006.0): a dark disc with a blue limb, lights over Europe: calm and good. From 10 to 22 (dive-t010.0 to dive-t021.0) the frame is Europe as flat olive-khaki land on navy sea with one loud thing in it: the Alps as a pale pink-grey patch with a crisp outline, like a sticker laid on the map, and a hairline polygon east of it. The limb is a hard blue line with no haze inside it. Against the synapse: dark ground and restraint are there, but nothing has relief, and the eye lands on the sticker, not on Vienna.

### The Alps as relief, not a patch; a limb that glows inwards

- File: /home/user/airportnetworks/packages/dive/src/sets/globe.js
- Gain 5, cost low
- Risk: The region's ground is the same shader: the swap at Z 5.95 (test J) must still match pixel for pixel; city.js pastes a copy (dgrRegionSrc) that must change with it.
- What: The Alps mask is drawn as one flat pale tone with a sharp edge (relief = smoothstep(0.2, 0.8, alps); snow up to vec3(0.86, 0.74, 0.76) plus vec3(1.0, 0.5, 0.42) * dusk). The Earth's edge is a line: the ground has no limb haze of its own.
- How: In dgeoGroundMat's fragment: break the mask's edge with the noise it already has (relief *= 0.55 + 0.9 * (n * 0.45 + fine * 0.55)), keep snow only where peak is high and let the rest be rock, and light the ridges from dgeoSun with the screen derivative of that same noise value (dFdx/dFdy; extensions.derivatives on WebGL1) so one side of each ridge is warm and the other blue-dark. Add an inner limb on the ground itself: col += vec3(0.25, 0.5, 1.0) * pow(1.0 - ndv, 4.0) * 0.35 * day, so the disc fades into the atmosphere shell (S.am) instead of ending at a line. No new taps.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t006.0.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t018.0.jpg

## river (recording 22 to 36.85; set region) (score 5)

Recording 26 to 34.5 (dive-t026.0, dive-t030.0, dive-t034.0): a good idea, plainly drawn. The eye follows the pale river to the amber glow, which is right. But two thirds of the frame is one brown-grey murk with nothing in it, the Alps are a mottled pink blob with a round hard edge at the bottom left (it reads as mould, not mountains) and the lake is a dark blue blot. Brown ground under orange light is one temperature: nothing glows. Against the synapse: no cool-against-warm, no relief, no depth.

### Cool the night land so the lights are the only warm thing

- File: /home/user/airportnetworks/packages/dive/src/sets/globe.js
- Gain 6, cost low
- Risk: The city's ground starts as these colours (dgrRegionSrc in city.js): change both or the city's first second shows a step.
- What: landN vec3(0.075, 0.08, 0.085) plus col += vec3(0.55, 0.28, 0.12) * dusk * 0.18 * (0.6 + 0.4 * land) makes the whole land brown at dusk, the same family as the lights (vec3(1.0, 0.72, 0.38)).
- How: In dgeoGroundMat: landN towards blue slate (about vec3(0.05, 0.065, 0.095)), the dusk tint on land from 0.18 to about 0.07 (keep it on the peaks, where the last light belongs). In region.js's river material S.rm raise the glow (vec3(0.30, 0.36, 0.48) * glow * 0.5 to about 0.8, a little cyan) and give the lakes the same faint sheen instead of a dark blot. With the Alps' relief from the Earth proposal this band gains ridges for free. Colour only: this band is at 10.2 ms around you, so nothing may be added.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t030.0.jpg

## city (recording 36.85 to 56.1; set city) (score 5)

Recording 42 to 46 (dive-t042.0, dive-t046.0): the lights are one even orange speckle from edge to edge, a wallpaper; the ring road is a hairline circle you have to look for, the green spaces are black holes with hard edges, the Danube a flat slate band with a dark stripe beside it. Recording 50 to 54 (dive-t050.0): the blocks arrive as dark square courts in red-brown frames on the speckle, a waffle. No hierarchy: nothing says where the centre is. Against the synapse: density without a place where it gathers, and no light side and shadow side.

### A hierarchy of light: roads as strings, a bright centre, a dim edge

- File: /home/user/airportnetworks/packages/dive/src/sets/city.js
- Gain 6, cost low
- Risk: The first frames must still equal the region's glow of Vienna (uLs hand-over): apply the weights only as the city's own lights come in.
- What: The lights function in dgrU (it returns vec3(1.0, 0.72, 0.38) * min(lit, 1.6)) lays the same speckle on everything the classifier calls built.
- How: Weight it with what the two textures already give: the road class (ring road, belt, roads out) about 1.6 times brighter and a little whiter, so they read as strings of light; the speckle between them about 0.6 times; and a fall with distance from the old town (times mix(1.0, 0.45, smoothstep(2 km, 12 km, r))) so the city has a middle and thins out. Let the water take a faint reflection of the banks' light near the centre. Same taps, no new octave: this is the dearest outdoor band (11.5 ms around you).
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t042.0.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t046.0.jpg

### Blocks with a sunlit side, not a waffle

- File: /home/user/airportnetworks/packages/dive/src/sets/city.js
- Gain 4, cost low
- What: In dgrBlocks' material the courts are near black (vec3(0.08, 0.10, 0.07)), the roofs two tones, and the walls' light term lt barely separates the sun side from the shade side.
- How: Courts a lighter garden green with the tree tone (dgrCrown), four or five roof tones from vS.w, the walls' contrast towards DGR_SUN raised (sunlit about 1.25, shaded about 0.55, a cool tint in the shade), and the lit windows (vec3(1.0, 0.75, 0.45) * win) a little stronger while uDay is low. The blocks then read as buildings in evening light from above.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t050.0.jpg

## park (recording 56.1 to 80.85; sets park, picnic) (score 6)

Recording 58 (dive-t058.0) is one of the story's best outdoor frames. Then from 62 to 74.5 (dive-t062.0, dive-t066.0, dive-t070.0) the frame is twelve seconds of green stripes with a dozen dull specks: the emptiest stretch outside the body, and nothing in it casts a shadow, so trees, people, basket and the person on the blanket (dive-t078.0) lie on the lawn like cut-outs. The narration says 'in the sun'; the picture has no sun. Against the synapse: no depth cue at all.

### Shadows: the sun the narration speaks of

- File: /home/user/airportnetworks/packages/dive/src/sets/park.js
- Gain 6, cost medium
- Risk: Two more point draws in a band that only just holds the refresh around you (8.6 ms): A/B on the headset; the painted shadows on the blanket are free.
- What: Trees (points), people (points, then meshes), the wheel, the blanket's things and the body cast nothing.
- How: Trees and far people: one more Points draw each from the same geometry, a dark soft ellipse on the ground offset along DGR_SUN by the crown's or the figure's height (alpha about 0.35, the same area rule under a pixel). The blanket's things and the person: an analytic contact shadow painted in the blanket's own fragment (picnic.js: a soft capsule under torso, legs, basket, bottle) and a dark soft band on the grass under the blanket's sun-far edge. All still functions of position only.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t058.0.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t078.0.jpg

### Life on the lawn: drifting cloud shadows

- File: /home/user/airportnetworks/packages/dive/src/sets/city.js
- Gain 5, cost low
- Risk: A moving ground under a person in a headset: keep it slow and faint; untested for comfort.
- What: The meadow in dgrU is stripes plus grain, still, for twelve seconds.
- How: One low-frequency noise tap moving slowly with the time (a function of t and position only, so seeking stays exact) that darkens the meadow, the trees' ground and the blanket by up to 25 %: large soft shapes sliding over the lawn give the stretch light, scale and motion at once. Limit it to the park's and the picnic's range of Z so the city's ground pays nothing.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t066.0.jpg

## skin (recording 80.85 to 102.3; set body, on picnic's blanket) (score 6)

Recording 82 to 94 (dive-t086.0, dive-t090.0): the glass body with its organs is the right idea and the rim is lovely, but it lies on the loudest surface in the story: a saturated red, cream and green tartan that fills the frame behind pink and red organs. Red on red: the eye lands on the checks. The organs are one plastic pink, faceted where they are large (lungs, stomach), and the liver, where we are going, is the darkest, dullest thing among them. Recording 95 to 102 (dive-t095.0, dive-t098.0, dive-t102.0): the wall's layers are flat fills; dive-t098.0 is a whole frame of custard yellow, the brightest frame of the story (luminance 0.77).

### Quiet the tartan as the body turns to glass

- File: /home/user/airportnetworks/packages/dive/src/sets/picnic.js
- Gain 7, cost low
- What: The blanket's fragment mixes vec3(0.70, 0.13, 0.12), vec3(0.93, 0.86, 0.70) and vec3(0.16, 0.38, 0.22) at full strength all the way in.
- How: Keep it as it is from afar (the red dot we pick). Give the blanket a uniform from the zoom (P.dz, so it is exact on a seek) and, from about Z 0.5 to -0.2 (as body.js's uGlass comes in), take its value down to about 0.4 and its saturation to about 0.6, and soften the cream lines: a deep wine cloth. The pink organs and the blue rim then stand on a dark ground, as the synapse stands on navy. The body's contact shadow from the park proposal belongs here too.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t086.0.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t090.0.jpg

### Make the liver the lit thing among the organs

- File: /home/user/airportnetworks/packages/dive/src/sets/body.js
- Gain 6, cost medium
- Risk: The string patch must fail loudly if micro's shader changes; pet and topo must not see it.
- What: mk.om (micro's organ shader, pasted) shows every organ at the same strength; liver.js's capsule (mk.lm) is dark red-brown with a small highlight.
- How: In body.js only (micro's file stays): patch the pasted fragment string before use to add a rim (pow(1 - ndv, 2.5) * 0.3 in a pale rose) and wrap lighting so the facets soften, and take the other organs down about 25 % in value and saturation through uTint. In liver.js give mk.lm a little light of its own (about 0.12 of its colour) and a broader highlight, so the destination is the one glowing organ: the hierarchy syn_place gives the synapse.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t090.0.jpg

### The wall's layers as tissue, not flat fills

- File: /home/user/airportnetworks/packages/dive/src/sets/body.js
- Gain 6, cost low
- What: In the cut face mk.fm: cFat vec3(0.96, 0.84, 0.46) * (0.82 + 0.3 * n) is a plain yellow field; the layers meet at plain edges.
- How: Fat as lobules: cells of about 5 to 8 mm made from the noise values the shader already has (n, nf: ridges between thresholded blobs as pale septa), value down to an ochre (about vec3(0.82, 0.66, 0.36)); a thin dark line under each upper layer where it meets the next (a contact shadow) and a wavy boundary between epidermis and dermis. Derive everything from the existing taps: this stretch runs into the liver chapter, the GPU's worst (97 % busy).
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t098.0.jpg

## liver (recording 102.3 to 120.45; sets body's wall, liver) (score 4)

The weakest band. Recording 104 to 110.5 (dive-t106.0, dive-t107.5, dive-t110.0): seven seconds of red crossed by parallel pale lines, a running track, while the voice says 'and then the liver itself'. Then a yellow disc grows in the middle, becomes a ring (dive-t111.5: a target, or a fried egg) with the honeycomb inside; at dive-t114.0 the honeycomb is a hard-edged round plate on the stripes, with two faint straight lines across it. The 'smooth, glossy capsule' of the words is never seen: the picture goes from the wall's cut straight to the lobules' cut. Everything is one flat plane: no form, no light, no depth, no place for the eye.

### The opening as a pit, and the capsule as a glossy lip

- File: /home/user/airportnetworks/packages/dive/src/sets/liver.js
- Gain 7, cost low
- Risk: The liver chapter is the GPU's worst: arithmetic on values already computed only, no new noise. The opening's growth (the cone, review of the one shot) must not change, only its shading.
- What: body.js's wall face (mk.fm) paints the cone's layers at full brightness, so the opening is a flat yellow ring (cXf); liver.js's cut face (mk.fm) runs the honeycomb at full strength to its very edge, and the capsule (mk.lm, glossy) shows for well under a second.
- How: In body.js mk.fm: darken each layer with its depth under the skin inside the cone (times mix(1.0, 0.5, depth)) and thin the last fat's band, so the ring reads as the lit wall of a pit with a shadowed bottom. In liver.js mk.fm: within a few pixels of the capsule (the distance to the dome is known there) draw the capsule as a lip, a dark red-brown line with a bright highlight line beside it (the capsule's own vec3(0.9, 0.85, 0.8)), and let the honeycomb fall into shade towards it (times smoothstep over about 8 % of the radius, as DNUC_FACE does at the nuclear envelope: c *= mix(0.62, 1.0, smoothstep(0.0, 0.07, e))). For three seconds the eye then sees a glossy organ being opened, which is what is being said.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t111.5.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t114.0.jpg

### Muscle as flesh, not ruled lines

- File: /home/user/airportnetworks/packages/dive/src/sets/body.js
- Gain 4, cost low
- What: cMu's septa are straight, parallel and evenly spaced at 0.75 strength: the frame's only feature for seven seconds.
- How: Bend the coordinate across the fascicles about three times more with the low-frequency noise already there so septa wander, split and join; septa strength to about 0.4; a slow darkening towards the frame's edge. Where the two faint straight lines on the honeycomb at recording 114 come from should be found in the same pass (they look like the wall's septa or a seam showing through) and removed or made into branching vessels.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t107.5.jpg

## lobules (recording 120.45 to 141.35; set lobule, far look liver) (score 7)

Recording 122 to 127.5 (dive-t126.0): a clean lattice, read at once, but maroon on maroon and flat as a printed diagram; the central veins are flat dark discs and every portal triad is the same three-bladed sign on a pale disc, a fidget spinner. Recording 128.5 to 138 (dive-t134.0, dive-t138.0): the plates fanning out from the central vein are the best composition of the middle minutes. Against the synapse: the pattern is right, but the ground is light and the features dark, so nothing glows and nothing has depth.

### Re-key the tissue: dark cells, luminous blood

- File: /home/user/airportnetworks/packages/dive/src/sets/lobule.js
- Gain 7, cost medium
- Risk: Four files hold the matching constants: the swap pictures (shot.mjs --swaps) must pass again. 'Colours are ours' already stands in the panel.
- What: In DLOB_GLSL the cytoplasm is the light thing (vec3(0.74, 0.42, 0.40)), the membranes dark grout (vec3(0.44, 0.20, 0.22)), the nuclei dull (vec3(0.42, 0.30, 0.58)); from recording 95 to 180 every frame sits at mid value in one pink family.
- How: One change of key through bands 7 to 9: cytoplasm down to a deep rose-wine (about vec3(0.48, 0.21, 0.25)), sinusoids kept pale and warm so they become glowing channels running to the vein, membranes a thin lighter line (about vec3(0.78, 0.50, 0.52) at 60 %) instead of grout, nuclei brighter violet (about vec3(0.60, 0.48, 0.86)) with DNUC_FACE's pale double line, so the violet of the nucleus is announced forty seconds early. Carry the same key into liver.js mk.fm's far look (vec3(0.54, 0.19, 0.15), vec3(0.74, 0.50, 0.46)), cell.js's walls and fog, and DIVE_MED's rows from -2.6 to -4.8 in dive.js, so no hand-over shows. Costs nothing a frame.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t138.0.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t154.0.jpg

### Veins you could fall into; triads of three different vessels

- File: /home/user/airportnetworks/packages/dive/src/sets/lobule.js
- Gain 5, cost low
- What: The central vein is one flat colour (vec3(0.30, 0.04, 0.05)); the triad's vein, artery and bile duct (vec3(0.36, 0.08, 0.14), vec3(0.82, 0.10, 0.10), vec3(0.45, 0.62, 0.30)) are drawn alike and threefold, so they read as an icon.
- How: Central vein: a thin pale lining and an inner gradient (dark towards one side, a soft crescent of light on the other) so it is a lumen. Triad: the portal vein clearly the largest with a thin wall and an irregular outline, the artery small, round, thick-walled and bright, the duct small with a pale ring, at unequal distances and turned by the corner's hash. The same in liver.js mk.fm's far look. It is also truer to the anatomy.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t126.0.jpg

## cells (recording 141.35 to 160.05; set lobule) (score 6)

Recording 142 to 154 (dive-t150.0, dive-t154.0): plates, sinusoids, violet nuclei: clear, but a cartoon in flat fills. The red blood cells are red bars and bow ties with square ends, like road markings; the nuclei are flat discs; the membranes are thick dark grout; the mitochondria orange dashes on pink noise. By dive-t158.0 one cell fills the frame and there is nothing in it. The ladder's nine names from 'a lobule' to 'a nuclear pore' pile up over the picture on a mid-bright ground here. Against the synapse: the parts are there, none has form or light.

### Red cells and nuclei with form

- File: /home/user/airportnetworks/packages/dive/src/sets/lobule.js
- Gain 4, cost low
- Risk: The README calls the bow ties 'drawn as meant': the section stays, only its ends and shading change.
- What: The red cell on edge is a square-ended bar or bow tie in vec3(0.80, 0.12, 0.12); the cut nucleus a flat disc with a darker rim.
- How: Red cells: rounded ends (a dumbbell is what a biconcave disc on edge is), a lighter rim and darker dimple from the rho the shader already has, some turned by their hash to show as ellipses, a slightly brighter red. Nuclei: clumps of darker chromatin under the envelope from the existing octave, the nucleolus kept, the envelope as DNUC_FACE's pale double line. Goes with the re-key above (one builder, one pass over DLOB_GLSL).
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t154.0.jpg

## cell (recording 160.05 to 179.85; set cell, the nucleus ahead) (score 5)

Recording 160 to 166 (dive-t162.5, dive-t163.5): six seconds of blank mottled salmon. Our own cell is the only cell without painted mitochondria, and its real ones are still under an opaque cap, so the hero cell opens on nothing. Then (dive-t170.0, dive-t178.0) the mitochondria crowd in as orange six-sided crates with striped lids, hard-edged and flat-lit: shipping containers. They are the most toy-like thing in the story, they fill fifteen seconds, and they loom again as huge orange slabs over the nucleus until recording 198. The reticulum is a few faint hairlines. Against the synapse's mitochondria (glass outside, cut open, glowing cristae) this is the widest gap.

### Mitochondria that look grown, not machined

- File: /home/user/airportnetworks/packages/dive/src/sets/cell.js
- Gain 8, cost medium
- Risk: Around you these were just made closed and two-sided with a cap (vDCap, the glitch round); the cell chapter is at 10.5 ms. Shader arithmetic only, and the cap path must keep its look; the owner is still to judge the cap at story 198 to 202.
- What: mk.mito: a six-cornered lozenge prism, sides lit by one lamp in vec3(0.86, 0.50, 0.30), the top painted with straight pale bars (st = abs(fract(vL.x * 3.0) - 0.5)).
- How: Keep the upright prism (the exact cut depends on it) and change what the fragment says about it: (1) a rounded body from the local position vL: bend the normal round the outline and over the top's edge, so the lamp and a rim (pow(1 - ndv, 2.5) * 0.35, pale apricot) model a capsule; (2) a little light of its own (about 0.15) and a magenta-violet shade side instead of dark orange, so it sits with the nucleus's violet; (3) on a cut top: a pale outer membrane line, a gap, an inner line, and cristae as curved, uneven lamellae reaching in from the sides, not ruled bars; (4) more fog with depth so the far ones sink into the dark. Round the outline itself to a stadium (10 to 12 corners) in both the geometry here and lobule.js's painted lozenge, which must agree.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t170.0.jpg and /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t178.0.jpg

### Open the cell onto a dark, deep inside at once

- File: /home/user/airportnetworks/packages/dive/src/sets/cell.js
- Gain 7, cost low
- Risk: At the moment of opening the cap must still equal lobule.js's painting (glass 1): only the ramp after it changes. More see-through means more blended fill for a second: check on the headset.
- What: The cut clears only to 0.38 over 0.3 decades (glass = 1 - 0.62 * ...), the walls are light (vec3(0.80, 0.56, 0.56)), the fog is short and mid-toned (6 µm to vec3(0.40, 0.20, 0.22)).
- How: Clear faster and further (to about 0.18 over 0.15 decades), fog longer and deeper (about 9 µm, to a wine dark near vec3(0.20, 0.08, 0.12)), walls darker with a pale glowing line where they meet the plane (the synapse's cut edge). The first second after the plane enters then shows mitochondria hanging at several depths under a tinted glass: an aquarium, not a lid. If a gap remains at 160 to 163, paint this cell's cap with mitochondria like its neighbours' until the glass has cleared.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t162.5.jpg

## nucleus (recording 179.85 to 206.8; set nucleus) (score 6)

Recording 178 to 186 (dive-t178.0, dive-t186.0): striking, but a ball pit: the territories are opaque shaded balls in orange, green, blue, magenta and olive at equal strength, so chromosome 4, the one that matters, is just another orange. Recording 186 to 202 (dive-t186.0, dive-t194.0): the pores drawn as points have a dark middle in a white ring and read as googly eyes and crescents all over the floor; orange mitochondria slabs hang over the top edge. From 198 the frame calms (dive-t202.0) and is good. Against the synapse: no single lit thing, and comic shapes where there should be a soft crowd.

### Territories as soft cool clouds, chromosome 4 the one warm light

- File: /home/user/airportnetworks/packages/dive/src/sets/nucleus.js
- Gain 7, cost low
- Risk: The dissolve into the grain (35 to 90 px) and the pop sweep's four flagged steps near Z -6.1 must not get worse; soft sprites blend where hard ones partly hid each other.
- What: mk.pm's fragment draws each territory point as a hard lit ball (col = vC * (0.42 + 0.68 * lambert), discard past r2 1); the colours come from dnucHue over nearly the whole circle (h 0.18 to 0.93).
- How: For the territory and nucleolus points: a soft edge (alpha times exp(-3.0 * r2)) and flatter light (0.7 + 0.3 * lambert), so neighbours merge into clouds, as the file's own header calls them. Keep the hue for the other 45 within teal, blue and violet (h about 0.5 to 0.8, two lightnesses), and leave DNUC.lit's amber to chromosome 4 alone. One warm thing in a cool crowd: the eye goes where the story goes. Shrink the sprite's quad a little if the soft edge allows, which would give fill back (this chapter is at 12.5 ms and the cloud sprites are the README's named suspect).
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t186.0.jpg

### Pores that are rings of eight, not eyes

- File: /home/user/airportnetworks/packages/dive/src/sets/nucleus.js
- Gain 5, cost low
- What: A point pore is vC * mix(0.28, 1.0, smoothstep(0.42, 0.55, r)): a dark pupil in a bright ring, both copies (outside and inside the shell) equally bright.
- How: Let the middle be see-through instead of dark (alpha times mix(0.2, 1.0, ring)), modulate the ring eightfold (the pore's real symmetry: 0.8 + 0.2 * cos(8 * angle)), and draw the inside copies at about half strength in the lamina's tone. Give the 3D rings (mk.prm, '#d9d0ff') the shared rim light from the helix proposal. Brighten the envelope's cut lines in DNUC_FACE (vec3(0.62, 0.54, 0.86)) to a glowing edge.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t194.0.jpg

## chromatin (recording 206.8 to 228.8; set chromatin) (score 5)

Recording 207 to 210: tan beads on violet, calm and fine. Recording 214 to 222 (dive-t214.0, dive-t218.0): the 3D nucleosomes are orange tins with flat lilac lids and dark hoops, joined by straight pegs that enter the lids like drawing pins: hardware, not biology, in a hard-edged pile. At dive-t226.0 a striped tube comes out of the orange tins: the DNA has changed colour from amber to candy stripes. Against the synapse: polygon silhouettes, flat caps, one lamp, and no sense that one thread runs through it all.

### One colour for DNA from the grain to the helix

- File: /home/user/airportnetworks/packages/dive/src/sets/chromatin.js
- Gain 6, cost low
- Risk: helix.js's two cores use the same material (paint false) and the tube's stubs must meet the gyres in the same tone; chromosome 4's amber remains the cloud's and the grain's colour.
- What: DNA is amber on the beads' sides and linkers (DNUC.lit '#ffb25e'), a painted candy stripe on the helix's tube, cream on the 3D backbones (helix.js bbCol '#f2dca8'); protein is lilac (DNUC.core).
- How: DNA is cream-gold wherever it is a surface, protein is lilac: in dnucNucMat paint the gyres as two cream bands on a lilac core (now the instance's amber with dark stripes), give mk.km (the linkers) and the hairlines the same cream, and let the points keep their tan (it is what cream on lilac averages to at a distance, so the tier blend stays quiet). The viewer then follows one thread from the nucleosome to the bare stretch to the two backbones.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t226.0.jpg

### Nucleosomes as wrapped spools: rounded, with the DNA leaving at the rim

- File: /home/user/airportnetworks/packages/dive/src/sets/chromatin.js
- Gain 7, cost medium
- Risk: The back-face cap for beads cut by the clear room (vDCap, the glitch round) must stay; the chapter is at 11.5 ms around you, so fragment arithmetic only. The -1 and +1 nucleosomes belong to dnucPath and must not move.
- What: mk.bg is a 14-sided cylinder with flat caps; mk.links are straight cylinders between bead centres, so each linker meets a cap or a side head-on.
- How: In dnucNucMat's fragment bend the normal over the rim (a bevel) and across the gyres (two raised ribbons from the profile g it already computes), and shade the caps as the histone core, softly lobed with a shallow dimple, not a flat lid. Move each linker's ends from the bead's centre to a tangent point on its rim (offset by the bead's radius across the axis and the link), as in every textbook figure, so the thread visibly wraps and leaves. Add the shared rim light. Twenty sides instead of fourteen if the silhouette still shows corners.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t218.0.jpg

## helix (recording 228.8 to 255.75; set helix) (score 7)

Recording 230 to 237 (dive-t230.0 and h-t00231, h-t00234 in the art folder): a tube painted in wide patches of red, green, blue and yellow with cream stripes, a candy cane. From 240 (h-t00240, h-t00246) the real double helix: the form is right and reads at once, the best object of the lower half. But it is matte toy plastic: six-sided backbones with visible flat panels, rungs as slabs in four primary colours, the far end as bright as the near. And the story's last picture (h-t00255) is a cropped elbow of it with two openings in the backbone where the section plane cuts it, showing a dark hollow inside: the journey ends on what looks like a broken pipe.

### A lit, glowing helix: self-light, rim and gloss in the shared material; a calmer letter palette

- File: /home/user/airportnetworks/packages/dive/src/sets/nucleus.js
- Gain 8, cost low
- Risk: The helix chapter holds 8.38 ms: the added arithmetic is small but must be measured. If the panel or the ladder names letter colours anywhere, they must follow.
- What: dnucLit lights everything with base * (0.34 + 0.72 * df) plus a weak pale fresnel (0.28) and a faint highlight (pow 24, 0.16): the helix, the linkers, the pore rings and the nucleosomes all get the same matte look. DNUC.LET is four primaries (green, red, yellow, blue).
- How: Give dnucLit the synapse's three knobs as options (self, rimK, rimC, as lit() in packages/endo/src/sets/syn.js) and a tighter, stronger highlight. Helix detail (mk.dm): backbones self about 0.12 with a cool pale rim of 0.4; rungs self about 0.22 so the letters glow like glass against the violet. Retune DNUC.LET to four hues of equal lightness and lower saturation that sit with cream and violet (for instance amber, rose, teal, periwinkle) in the tube's texture and the rungs alike. Then fade the helix with distance from the focus towards the medium's colour so it recedes.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/h-t00246.jpg

### The last frame: cut ends that glow, backbones that are round

- File: /home/user/airportnetworks/packages/dive/src/sets/helix.js
- Gain 7, cost low
- Risk: diveClip itself must stay. Turning the path touches nucleus.js (dnucPath) and chromatin's chain, which keeps clear of it: only if cheap, otherwise leave the path.
- What: Where the plane cuts a backbone the back faces show as a lit hollow (mk.dm is DoubleSide with shell: true), most visibly in the final seconds; the backbone tube has RS = 6 sides.
- How: Paint a cut as a solid glowing section: for back faces in the helix's detail material write a flat pale emissive of the part's colour (the synapse's glowing cut edge), not a shaded inside; a new option in dnucLit beside the instanced cap. RS from 6 to 10. First confirm with the harness (only=helix at Z -8.3 to -8.4) that the openings are the section plane and not the camera's near plane. If the bend of dnucPath can be turned so the last two turns lie across the view at Z -8.4 without moving the focus or the two nucleosomes, do that too: the story should end on two whole turns, not an elbow.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/h-t00255.jpg

### Rungs as base pairs; a tube with relief

- File: /home/user/airportnetworks/packages/dive/src/sets/helix.js
- Gain 6, cost medium
- Risk: The paint and the 3D must still agree where they blend (the same frames, dnucPath().FR): the slow morph near Z -7.85 is already a little over the sweep's bound.
- What: Each rung is two flat bars meeting in the middle; the far tier's helix is flat paint on a round tube (mk.tm).
- How: Leave a small gap between the two halves and bridge it with two small bright dots for A-T and three for G-C (the hydrogen bonds: true, and the kind of small exact detail the synapse is full of; about 120 pairs, a few thousand triangles); swell each backbone slightly once a letter so it reads as a chain of units. In mk.tm bend the normal from the painted backbone profile (bb) so the two strands stand up from the grooves, and mute the letters there to about 0.7 so the eye reads the twist, not confetti.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/sheet-art-helix.jpg

## all bands: the scale (set scale) (score 6)

The ruler reads well everywhere. The ladder's names do not: from recording 142 to 200 nine landmarks lie within a few decades of the bead and stack into a block of outlined text over the picture's right third, on mid-bright pink and orange (dive-t154.0, dive-t170.0, dive-t186.0); on the yellow fat (dive-t098.0) the faded ones are grey on yellow. The synapse shows at most seven labels, each on a dark pill.

### A calmer ladder with a soft dark ground on the page

- File: /home/user/airportnetworks/packages/dive/src/sets/scale.js
- Gain 4, cost low
- Risk: The owner asked for the calm ladder and the larger ruler values in the last round and has not yet judged them worn: change the page first, the headset's layout (SCALE.xr) only with the owner.
- What: SCALE.calm is [1.5, 3]: every name within 1.5 decades of the bead at full strength; the dark plate behind the ladder exists only in AR.
- How: Tighten calm to about [0.9, 2.0] so three or four names show at full strength and the rest are ticks; on a page draw the plate as a soft vertical gradient (alpha about 0.35 at the ladder, zero within a label's width) from Z -1 inwards, where the picture is bright. If the body's fields are re-keyed darker (the lobules proposal) the plate can stay fainter.
- Evidence: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/headless/dive-t154.0.jpg

## Untested

Not seen at all: anything in a headset. The headset capture returned nothing, so stereo, the 'around you' look (the headset's default, with the rooms' walls, floor and dome, which differs from the page I reviewed), comfort and every frame time are untested here; the headroom figures are the README's from 2 December 2026, not this run's. Every proposal's cost on the Quest is an estimate until a bench overlay measures it (whole dive, then the changed chapter's GPU-busy rows).
Not seen: motion. All pictures are paused stills; what moves (red cells drifting, nothing else that I could confirm) is from reading the code.
Not viewed for lack of budget: the six explore pictures, the eleven hand-over sheets and the second synapse sheet. The hand-over sheets are in any case centred on the wrong seconds (story times fed to a recording clock): the true band starts are recording 22, 36.85, 56.1, 80.85, 102.3, 120.45, 141.35, 160.05, 179.85, 206.8 and 228.8, and a fresh 1 s sweep round each would be needed to judge the hand-overs properly.
My own additions: ten pictures at recording 104 and 231 to 255 and one sheet, taken with the sweep's method (one page load, APP.seek, 1.5 s settle), in /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/ (script: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/art/helix.cjs). Nothing in the repository was edited, nothing deleted, no agent started.
Guesses to confirm before building: that the openings in the helix's backbone at recording 249 to 255 are the section plane (not the near plane); what the two straight lines across the honeycomb at recording 114 are; whether micro's organ shader can be patched from body.js as described; that the synapse's look survives as described at its close views (I judged it from one sheet and one large picture plus syn.md).
