# The dive's look review: Craft in the code, against the synapse's syn.js

A record: one of three reviews of "All the way in" at release networks-v266 (2 December 2026), written by a Fable reviewer before any of the look work was built. Seconds are seconds of the recording unless a reviewer says otherwise. Scores: the endotype synapse = 9. Gain is the reviewer's own scale. What was built from it: [README.md](README.md).

## Summary

Lens: craft in the code. Read-only; nothing run, nothing edited. Material used: packages/endo/src/sets/syn.js + syn.md, every dive set's materials (packages/dive/src/sets/*.js), 25 picture views (all nine dive sheets, the endo sheet and big picture, 13 single frames, the art helix sheet). The headset capture folder is empty, so frame-time headroom is taken from packages/dive/README.md (2 December 2026, around you, by chapter: 8.40, 10.21, 11.51, 8.61, 11.36, 9.59, 13.63, 13.36, 10.55, 12.54, 11.46, 8.38 ms; in a ball 8.34 to 8.97). Only earth, park and helix hold 8.33 ms, so every proposal for river to chromatin is arithmetic inside a fragment shader that already runs, or build-time geometry: no new draw, no new see-through layer. One new draw is proposed, in the helix band only. Scores are out of 10 with the synapse at 9; gain is the expected rise of that band's score (1 to 3).

WHY THE SYNAPSE LOOKS AS IT DOES (syn.js). (1) Two material families only. glassMat (lines 73-104): one ShaderMaterial for every membrane, DoubleSide, depthWrite false, CustomBlending One/One with alpha = min(0.85, 1.4 * brightest channel) so passthrough AR gets no black box; colour = vertexColour * (0.45 + 0.85 r) * (a0 + 0.42 r) with r = pow(1 - |n.v|, 2.2), a0 only 0.012 to 0.03, r capped at 0.55 on wide sheets so stacked glass never burns white; procedural patterns multiply it (a fibrous mesh from four nested sines, fwidth-faded striations); glass within 0.3 units of the eye fades. lit(key, o) (lines 111-131): MeshStandardMaterial (vertexColors, roughness 0.35 to 0.85) whose emissive gets diffuse * uSelf (0.06 to 0.3: nothing is ever black), a COLOURED rim uRimC * uRimK * pow(1 - |n.v|, 2.5) (cool blue on warm parts, warm on cool: strength 0.2 to 0.5), plus glow hooks. (2) A dark navy stage; rose muscle, blue glass, violet organelles, cyan matrix, small warm accents; per-instance brightness jitter 0.88 to 1.04. (3) Everything rounded (icosahedra, wobbled ellipsoids, parallel-transport tubes), merged into three meshes plus six InstancedMeshes with hand-set bounding spheres: 14 draws. (4) Strict layers by renderOrder: solids 1-2, semi-opaque skin 3 (0.62), the cut face 4 (alpha 0.55 at most, no depth, thinning to a quarter as the camera nears, so you look INTO the section), glass 5, lines 6 (alpha 0.05 to 0.55), points 7 (capped at 10 px), markers 9-10. (5) Motion in shaders from uTime; only 166 matrices a frame. (6) It avoids: unlit flat colour, saturated primaries side by side, hard black, opaque planes in front of content, uncapped additive.

THE DIVE AGAINST THAT. Every material is a hand-written ShaderMaterial with one fixed light (-0.45, 0.6, 0.65): lambert + a weak WHITE fresnel (0.18 to 0.30) + a little specular; no self term, no coloured rim. The cut faces that fill the view from 93 s to 163 s (30 % of the story) are unlit flat paint on one quad. Point sprites (territories, beads, crowns) are hard discs with lambert only and no depth cue; the dissolving ones are see-through while writing depth. The cell's inside is seen through a pink film that never drops under 38 % alpha. The finale (helix) is flat-lit primaries. What it already does better than the synapse: screen-weighted noise octaves (no shimmer), area-true specks, draw ranges by rings, the cell's depth fog, the globe's dusk.

## Keep

- diveClip, the clear room, the dome and the far fade (dive.js 372-413, 660-693): not the fault of anything seen here; every proposal keeps a material's diveClip call and its vertex tail unchanged.
- DIVE_OCTAVE (dive.js 418-453): octaves weighted by their wavelength on screen. Nothing shimmers at any Z; the synapse has nothing as good. Do not replace with plain fbm.
- The specks (alpha = covered area under a pixel) and the lights' 1.5 px floor (globe.js 311-316): no pops, keep.
- globe.js ground: the dusk terminator, the alpenglow on the Alps, the coast softened by texel size (lines 241-251). The Earth band is the calmest picture of the story.
- body.js skin glass (lines 314-322: cool fresnel, alpha a(2 - a)) and the organs' shader (micro organs.js 435-436: hemisphere + fresnel + specular). With the organs this is the band nearest the synapse.
- liver.js capsule (line 198): the only material with a real gloss (specular 0.55, exponent 40).
- cell.js dcellFog (line 109): depth fade under the plane, the one true depth cue inside the body. Keep and reuse the idea (shared haze).
- The one light direction (-0.45, 0.6, 0.65) in every inner set: the shared lit chunk keeps it.
- The letters from the real albumin sequence (helix.js 68-74), the hexagon's shared lattice between liver.js and lobule.js (no hand-over seen), the red cells drifting as a function of t alone.
- The clock: every proposal is a pure function of position, Z and t; nothing eased, no state.

## The reviewer's ranking

1. cell.js st(): let the cut's pink film thin from alpha 0.38 to 0.14 over the next half decade (and keep its rim): five lines, pure in Z, and the whole cell band gains a dark stage and contrast. Highest gain for the least work.
2. S1 DIVE_LIT in dive.js (coloured rim, self term, the medium in the shadows) wired into dnucLit, the helix tube, the envelope, the mitochondria and the capsule: one chunk lifts cell, nucleus, chromatin and helix together.
3. The helix finale (helix.js): separate rungs and corded backbones on the painted tube, the backbone's beat and calmer letters on the 3D helix, self light, and the one new draw, a soft sheath of light (only if the helix band still holds 8.33 ms).
4. S7 relief on the painted lattice plus one portal triad a corner (liver.js and lobule.js together), and the cells as pillows with grooved sinusoids (lobule.js dlobCell, dlobSinus): 50 s of the story stop being a flat diagram. Bench A/B first: these are the dearest bands.
5. S2 + S3 sprite balls with depth haze and a limb softened by colour (nucleus.js, chromatin.js), with the territories melting into the grain by colour instead of see-through alpha that writes depth.
6. The nucleosome (chromatin.js dnucNucMat and line 154): axis from the chain so linkers leave at the rim, bevelled spool, lobed core, the DNA as a raised cream wrap; and S4 one thread colour from chromatin to helix.
7. Mitochondria as 64-triangle capsules with lamellar cristae on the cut (cell.js): medium cost, measure on the headset.
8. The body wall's cut (body.js): lobulated fat at lower luminance (the 0.77 yellow screen at 98 s), rounded muscle bundles; and the stage dimmed behind the glass skin (picnic.js uStage).
9. Pore sprites as eightfold rings without the black pupil (nucleus.js line 409).
10. City lights as streets and pin-points, courtyards no longer black (city.js); the river as a ribbon of dusk sky (region.js); limb haze and sea glint on the globe (globe.js).
11. S5 the atmosphere's blend for AR (only if the headset shows a dark fringe) and S6 the ladder's scrim on the page (scale.js).

## shared helpers (several bands at once) (score 5)

The same three shortfalls recur in set after set: a weak white rim with no self light, hard flat sprites with no depth cue, and painted faces with no relief. Each is one chunk in dive.js used by several sets.

### S1 DIVE_LIT: one lit chunk with a coloured rim, a self term and the medium in the shadows

- File: packages/dive/src/sets/dive.js (new const beside DIVE_OCTAVE); callers nucleus.js dnucLit line 90-91 and envelope line 346, helix.js tube line 113-114, cell.js mitochondria line 224-225, liver.js capsule line 198, body.js skin line 317
- Gain 2, cost low
- Risk: No draw, no texture read, about five more multiply-adds a pixel: within the run-to-run spread (0.5 ms). The page's before/after pixel harness will differ everywhere by design. Check the envelope does not glow at grazing angles around you (cap rimK there at 0.25 if it does).
- What: The synapse's lit(): nothing black, a complementary rim. Today dnucLit gives base * (0.34 + 0.72 df) + mix(base, white, 0.5) * fr * 0.28 + 0.16 sp: grey-brown undersides, a rim too weak to separate one nucleosome from the next (dive-t218.0.jpg).
- How: Add to dive.js: const DIVE_LIT = `vec3 diveLit(vec3 base, vec3 n, vec3 v, vec3 rimC, float rimK, float self) { vec3 l = normalize(vec3(-0.45, 0.6, 0.65)); float nl = dot(n, l), df = max(nl, 0.0), wrap = 0.5 + 0.5 * nl, hemi = 0.5 + 0.5 * n.y; float fr = pow(1.0 - max(dot(n, v), 0.0), 2.5), sp = pow(max(dot(reflect(-l, n), v), 0.0), 28.0); vec3 amb = mix(vec3(0.30), 2.0 * uDFog, 0.35) * (0.7 + 0.6 * hemi); return base * (amb + 0.60 * df + 0.14 * wrap * wrap + self) + rimC * (rimK * fr) + vec3(0.16 * sp); }`. uDFog is already declared in every fragment diveClip touches (DIVE_FADE_F is prepended); cell.js's mitochondria declare it themselves (line 215). In dnucLit take o.rimC (default '0.62, 0.80, 1.0'), o.rimK (0.34), o.self (0.10) and replace line 91's colour by diveLit(base, n, v, vec3(rimC), rimK, self); keep the cap line 92. Suggested per caller: nucleosome cores and beads rimK 0.38; links 0.30; pores rimC 0.80, 0.78, 1.0; 3D helix self 0.16, rimC 1.0, 0.86, 0.62 (warm on the cool violet stage); mitochondria rimC 1.0, 0.85, 0.6, rimK 0.30; envelope front face rimK 0.36 (replaces its own fr * 0.3); capsule: keep its specular 0.55, add the rim only. If uDFog proves unset on the page, pass the set's medium colour as a constant instead (nucleoplasm 0.20, 0.16, 0.30; cytoplasm 0.40, 0.20, 0.22).
- Evidence: dive-t218.0.jpg, dive-t194.0.jpg, dive-t230.0.jpg against endo-big-t046.0.jpg (every vesicle and mitochondrion edged in blue light).

### S2 + S3 DIVE_BALL and DIVE_HAZE: sprites as lit balls with aerial perspective and a limb softened by colour

- File: packages/dive/src/sets/dive.js (two new chunks); callers nucleus.js mk.pm fragment line 404-411, chromatin.js mk.pm fragment line 115-122, park.js crowns line 104
- Gain 2, cost low
- Risk: No overdraw change. Tune 1.05 / 2.2 so the focus itself is never hazed; around you the far fade already exists beyond it. Park crowns: use the limb softening only (no haze), med = the wood's under colour.
- What: At 182 to 206 s the view is hundreds of identical balls of one brightness whatever their depth: a ball pit, a wallpaper (dive-t186.0.jpg, sheet-dive-08 t 198 to 206). The synapse's crowd of vesicles reads in depth because of rim light on a dark stage; here the cheapest true depth cue is haze toward the medium's colour.
- How: dive.js: const DIVE_HAZE_F = `uniform vec3 uDEye; float diveHaze() { return smoothstep(1.05, 2.2, length(vDiveP - uDEye) / max(length(uDEye), 1e-3)); }` (vDiveP is the varying diveClip already adds; uDEye is in DIVE.u, 0, 0, 3.5 on a page). const DIVE_BALL = `vec3 diveBall(vec2 c, float r2, vec3 base, float px, vec3 med) { float z = sqrt(1.0 - r2), r = sqrt(r2); vec3 n = vec3(c.x, -c.y, z), l = normalize(vec3(-0.45, 0.6, 0.65)); float df = max(dot(n, l), 0.0), fr = pow(1.0 - z, 2.5), sp = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0); vec3 col = base * (0.30 + 0.74 * df) * (0.78 + 0.22 * smoothstep(-0.8, 0.4, n.y)) + vec3(0.62, 0.80, 1.0) * 0.26 * fr + vec3(0.12 * sp); col = mix(col, med, 0.55 * diveHaze()); return mix(col, med, 0.6 * smoothstep(1.0 - 2.5 / max(px, 3.0), 1.0, r)); }`. The last line softens the edge by COLOUR, not alpha: these sprites write depth, so an alpha edge would leave fringes. Callers add `varying float vPx;` (vPx = px in the vertex shader) and replace their lambert line by diveBall(c, r2, vC, vPx, med) with med = uDFog (or the constant above). Also apply `col = mix(col, med, 0.5 * diveHaze())` at the end of dnucLit's fragment (3D nucleosomes, links, pores) so meshes and sprites haze alike.
- Evidence: dive-t186.0.jpg (near and far balls equally bright), dive-t194.0.jpg, sheet-dive-08.jpg t 198 to 206.

### S4 one palette for the thread and the stage (DPAL)

- File: packages/dive/src/sets/dive.js (beside DCOL, line 46), read by nucleus.js DNUC (34-36), chromatin.js, helix.js, lobule.js DLOB_GLSL, cell.js
- Gain 1, cost low
- Risk: The ladder's dots use DCOL, untouched. The green mitochondria are a taste call: do not ship without the owner seeing both.
- What: DNA changes colour at each scale: orange beads and links (DNUC.lit #ffb25e), orange wrap on the nucleosome, then a cream backbone (#f2dca8) with four primaries. The eye does not follow one thread 'all the way in'. And 93 to 180 s is one hue family (red, pink, orange) with orange mitochondria on pink cytoplasm.
- How: Add const DPAL = { dna: '#f2dca8', dnaWarm: '#ffcf8a', core: '#b7a8dc', rim: [0.62, 0.80, 1.0], mito: [0.86, 0.50, 0.30], mitoIn: [1.0, 0.80, 0.58] }. Use DPAL.dna for: the linker hairlines (chromatin.js line 133), the links' material (line 165), the nucleosome's painted wrap (dnucNucMat line 211: side colour = dna * (0.55 + 0.45 g) instead of vC), and helix.js bbCol. Keep DNUC.lit (orange) only as the chromosome 4 TERRITORY colour, blending bead sprites from lit to dna as they grow: in chromatin.js line 96 store both and mix in the fragment by smoothstep(6.0, 20.0, vPx). Mitochondria: lobule.js line 112 and cell.js lines 225/231 read the same two constants (today typed twice). An owner's choice, shown as two pictures before deciding: keep amber, or a sea green (0.30, 0.62, 0.52) with mint cristae (0.78, 0.93, 0.80), which is the complement of the pink cytoplasm as the synapse's violet is of its rose. The panel already says 'Colours are ours'.
- Evidence: dive-t218.0.jpg (grey-striped helix leaving orange drums), dive-t170.0.jpg (orange on pink).

### S5 additive materials: alpha only as much as they glow (the synapse's AR lesson)

- File: packages/dive/src/sets/globe.js S.am line 416-425 (and dgeoLightMat 360-365, region.js S.rm 73-81 for consistency)
- Gain 1, cost low
- Risk: Look on the headset in AR first: if no dark fringe shows today, leave it. Lights and river lie over opaque ground, so only the shell matters.
- What: syn.md 'Over the room': plain AdditiveBlending writes alpha 1 under every faint pixel, so in passthrough AR faint glass shows as a black box. The dive's atmosphere shell is AdditiveBlending with gl_FragColor alpha 1.0: in AR, in a ball, the ring outside the Earth's disc may show a dark fringe where the glow is dim.
- How: For S.am: blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor; end the fragment with vec3 c = ...; gl_FragColor = vec4(c, min(0.85, 1.4 * max(c.r, max(c.g, c.b)))). diveClip's additive fade tests mat.blending === THREE.AdditiveBlending (dive.js 387): add `|| mat.userData.diveAdd` there and set userData.diveAdd = true, so the fade stays 'rgb *= 1 - diveFade()'.
- Evidence: Code only (globe.js 423-424); no AR picture exists in the material.

### S6 the ladder over busy pictures: a soft scrim on the page

- File: packages/dive/src/sets/scale.js (the AR plate, lines 227-242, 297)
- Gain 1, cost low
- Risk: A blended layer: page only until measured. Around you the ladder is elsewhere; leave it.
- What: From 142 s on the ladder's labels and the fading landmark names sit on bright busy tissue and balls and are hard to read (dive-t186.0.jpg, right edge; dive-t154.0.jpg). The synapse's labels sit on dark chips over a dark stage.
- How: Reuse the plate's quad for the ladder (aR which = 1) outside AR too, but see-through: a second material with gl_FragColor = vec4(PLATE, 0.34 * uA * smoothstep(0.0, 0.35, u)) where u runs 0 at the quad's left edge to 1 at its right (pass the corner x as a varying), transparent, depthTest false, renderOrder 100. Show it when !DIVE.xr first (the page); in VR only after a bench A/B (it is one blended quad over about a tenth of the view). The ladder's meaning, values and positions do not change.
- Evidence: dive-t186.0.jpg, dive-t154.0.jpg, dive-t170.0.jpg.

## earth (0-20 s, globe.js) (score 7)

A dusk Earth with a terminator, warm city points and the Alps picked out. The air is a hard, even, saturated blue hoop outside the disc (dive-t006.0.jpg); inside the disc there is no limb haze and the sea is one flat navy.

### Limb haze inside the disc and a low-sun glint on the sea

- File: packages/dive/src/sets/globe.js DGEO_GROUND_F (lines 241-252), dgeoGroundMat uniforms, update()
- Gain 1, cost low
- Risk: city.js pastes this fragment as dgrRegionCol() (city.js 330-333): the new uniform must exist there too or be given a default; keep 'gl_FragColor = vec4(col, 1.0);' verbatim, the paste matches that string.
- What: The atmosphere exists only as the outer shell; a real limb brightens inside the disc too. The hoop reads as a neon ring stuck on.
- How: Add uniform vec3 uEyeG (the eye's direction from the Earth's centre in the globe frame, written in update() from DIVE's eye and the set's frame: a function of Z alone). Before gl_FragColor: float mu = max(dot(d, uEyeG), 0.0), limb = pow(1.0 - mu, 3.0); col += vec3(0.20, 0.42, 0.95) * 0.30 * limb * day + vec3(1.0, 0.5, 0.2) * 0.12 * limb * dusk; float gl = pow(max(dot(d, normalize(uSun + uEyeG)), 0.0), 60.0) * (1.0 - land) * day; col += vec3(1.0, 0.78, 0.55) * 0.30 * gl. In S.am soften the hoop's inner edge: g = smoothstep(0.0, 0.27, c) * (1.0 - 0.45 * smoothstep(0.27, 0.6, c)) and drop its 0.9 to 0.7 so shell and limb add up to today's peak. Fade both terms with uW's ramp (Z - DGEO.atmMin) so nothing is left at the region hand-over.
- Evidence: dive-t006.0.jpg, sheet-dive-01.jpg t 2 to 14.

## river (20-33.5 s, region.js) (score 5)

Murky brown dusk land; the band's subject, the Danube, is a thin dim grey line (dive-t026.0.jpg on sheet-dive-01, t 30). Vienna's glow is good.

### The river as a ribbon of dusk sky

- File: packages/dive/src/sets/region.js S.rm fragment (lines 77-79)
- Gain 1, cost low
- Risk: Additive over ground: capped by the existing glow; check it does not clip to white over Vienna's light.
- What: The line is vec3(0.30, 0.36, 0.48) * glow * 0.5: grey on brown. Water at dusk mirrors the sky and is the brightest natural thing on the ground.
- How: gl_FragColor = vec4(mix(vec3(0.42, 0.50, 0.74), vec3(0.98, 0.66, 0.46), 0.30) * glow * 0.85 * (0.75 + 0.25 * (1.0 - x)) + vec3(0.20, 0.26, 0.40) * core, 1.0); keep uHalf, uA, uCore, uCoreA and their update as they are (the width and the hand-over to the city's painted Danube are unchanged). In city.js dgrFine line 310 lift the dusk water to match: mix(vec3(0.05, 0.07, 0.13), ...) and add + vec3(0.10, 0.07, 0.05) * (1.0 - uDay) so the city's Danube is the same ribbon.
- Evidence: sheet-dive-01.jpg t 26 to 31.5, sheet-dive-02.jpg t 32.5 to 38.

## city (33.5-51 s, city.js) (score 5)

At 42 s the ground is a yellow camouflage of noise blotches a few hundred metres wide (dive-t042.0.jpg); at 50 s the blocks' courtyards read as black square holes (dive-t050.0.jpg). No glow, no street web.

### Lights as a web of streets and pin-points, not blotches

- File: packages/dive/src/sets/city.js dgrFine line 313, dgrLit lines 317-327
- Gain 1, cost low
- Risk: The city is over budget (11.5 ms around you, the ground to the horizon): this adds one hash and removes nothing; A/B it with HOST.bench.ab. Check the hand-over from the region's glow (uLs) still morphs without a step.
- What: The light is one thresholded noise (smoothstep(0.5, 0.74, dgOct)) times the built class: a leopard skin. Cities from above are lines (streets) and points (lamps, windows).
- How: Line 313: here = B * 0.55 + A * (1.0 - path) * 2.6 (streets carry the light, blocks dimmer). In dgrLit after s is known: s = s * s; then add lamps once a 9 m cell spans 2 px: vec2 lc = floor(en / 9.0); float lamp = step(0.86, diveHash(vec3(lc, 1.0))) * smoothstep(1.5, 4.0, 9.0 * pxm) * (1.0 - smoothstep(40.0, 120.0, 9.0 * pxm)); and use (0.35 + 0.65 * s + 0.8 * lamp) in place of (0.5 + 0.9 * s). The min(lit, 1.6) cap stays.
- Evidence: dive-t042.0.jpg, dive-t050.0.jpg.

### Courtyards and roofs: no black holes

- File: packages/dive/src/sets/city.js block fragment lines 577-580
- Gain 1, cost low
- Risk: None for frame time (same instanced draw).
- What: court mixes the roof to vec3(0.08, 0.10, 0.07): from above every block is a black square.
- How: roof = mix(roof * lt, vec3(0.16, 0.15, 0.11) * lt + vec3(1.0, 0.75, 0.45) * 0.10 * uLit * (1.0 - 0.6 * uDay), court); and a parapet: float eg = smoothstep(0.43, 0.5, max(abs(vL.x), abs(vL.z))); roof *= 1.0 + 0.22 * eg * (1.0 - court).
- Evidence: dive-t050.0.jpg, sheet-dive-03.jpg t 53, 54.

## park (51-73.5 s, park.js, picnic.js) (score 6)

Tree crowns as lit sprite balls and a mown meadow: pleasant. The crowns are hard discs; the tartan is the most saturated thing in the story (dive-t058.0.jpg, sheet-dive-03 t 70 to 75.5).

### Crowns with a softened limb; a calmer tartan

- File: packages/dive/src/sets/park.js line 104; packages/dive/src/sets/picnic.js lines 134-136
- Gain 1, cost low
- Risk: The park holds 120 Hz (8.61); nothing added to fill.
- What: Hard sprite edges alias in a headset; the red (0.70, 0.13, 0.12) outshouts the person lying on it.
- How: park.js: after the crown's colour, col = mix(col, dgrCrown() * 0.55, 0.6 * smoothstep(1.0 - 2.5 / max(vPx, 3.0), 1.0, sqrt(r2))) with vPx passed from the vertex shader (S2's edge, no haze). picnic.js: red to vec3(0.58, 0.16, 0.15), cream to vec3(0.86, 0.80, 0.68), and a weave: c *= 0.94 + 0.06 * sin(vUV.x * 900.0) * sin(vUV.y * 900.0) * smoothstep(3.0, 8.0, vL) (fades in only when a thread spans pixels; vL is already the blade-length pixel measure).
- Evidence: dive-t058.0.jpg, sheet-dive-03.jpg, sheet-dive-04.jpg t 78.

## skin (73.5-93 s, body.js) (score 7)

The glass skin with its cool rim over glossy organs is the nearest thing to the synapse in the story (dive-t090.0.jpg). But the stage behind it is a bright red checker that fights the organs, where the synapse has dark navy.

### Dim the stage as the skin turns to glass

- File: packages/dive/src/sets/picnic.js (material uniforms line 105, fragment line 138, update); the ramp read from body.js's glass window
- Gain 2, cost low
- Risk: Pure in Z, so seeking is exact. Cheaper, not dearer (same fill). Check the hand-over at 73.5 s: uStage must be exactly 1 until the glass starts.
- What: The synapse reads because the stage is dark and only the subject is lit. Here the tartan at full brightness fills two thirds of the frame behind the organs.
- How: Add uniform uStage (1 at rest) to the picnic material; in picnic.js update(P) set it from Z alone with the same Z window body.js uses for uGlass (read body.js st(): a smoothstep on P.dz, no easing): uStage = 1 - 0.55 * glassRamp(Z). Fragment: vec3 o = c * dgrLight(normalize(vN)); float g = dot(o, vec3(0.3, 0.6, 0.1)); gl_FragColor = vec4(mix(vec3(g), o, 0.55 + 0.45 * uStage) * uStage, 1.0). Apply the same uStage to the blade branch (line 126) so the grass round the blanket dims with it.
- Evidence: dive-t090.0.jpg and sheet-dive-04.jpg t 86 to 95 against endo-big-t046.0.jpg.

## liver (93-109.5 s, body.js cut face, liver.js) (score 3)

The flattest stretch: at 98 s the whole view is one soft yellow (mean luminance 0.77, the brightest frame of the story, dive-t098.0.jpg on sheet-dive-04); from 102 to 111 s a flat red with white hairlines (dive-t102.0.jpg, sheet-dive-05 t 107.5 to 111.5). Unlit paint, no structure the size of the view in the fat.

### The wall's layers as tissue: lobulated fat, rounded muscle bundles, a wet sheen

- File: packages/dive/src/sets/body.js cut-face fragment, lines 399-412
- Gain 2, cost low
- Risk: This is the band at GPU 97 to 98 % (README: fewer octaves moved nothing, so it is not arithmetic-bound, but measure). Six sines a fat pixel, no texture, no branch on a varying: A/B with the bench before keeping. diveRoom clones this fragment for the room: diveLodW = 1 there, so fv is 0 and the room keeps its flat lattice (no cost around you on the dome).
- What: cFat is vec3(0.96, 0.84, 0.46) * noise: a yellow screen. The muscle's fascicles have a shade each but no roundness; the septa are white lines. The synapse's cut face is 'paler under the membrane, mottled, striated, lit'.
- How: Fat (the synapse's four-sine mesh, no hashes): vec2 fq = vec2(d.x * 0.8 + d.z * 0.6, d.y * 0.6 - d.x * 0.3) / 0.0026; float fc = pow(abs(sin(fq.x * 3.1416 + 1.7 * sin(fq.y * 1.7)) * sin(fq.y * 3.1416 + 1.3 * sin(fq.x * 1.3))), 0.6), fv = smoothstep(2.0, 6.0, 0.0026 * uPxm) * (1.0 - diveLodW); vec3 cFat = vec3(0.88, 0.74, 0.47) * (0.82 + 0.3 * n) * mix(1.0, 0.74 + 0.30 * fc, fv); cFat = mix(cFat, vec3(0.93, 0.84, 0.70), 0.5 * fv * (1.0 - smoothstep(0.0, 0.12, fc))); (pale septa where fc is near 0; luminance down from about 0.85 to about 0.65). Use the same for cXf. Muscle: fds (distance to the septum, already computed, line 403) rounds each bundle: cMu *= 0.80 + 0.22 * smoothstep(0.0, 0.0011, fds); and gives a lit edge: cMu *= 1.0 + 0.10 * (fract(fw) - 0.5) * 2.0 * (1.0 - smoothstep(0.0003, 0.0012, fds)) (light on one flank, shade on the other: a row of cylinders, not stripes). Layer boundaries: a thin shadow under each, c *= 1.0 - 0.18 * (smoothstep(uL.y - e, uL.y + e, dv) - smoothstep(uL.y + e, uL.y + 0.0006, dv)) for the fat's top and likewise at uL.z.
- Evidence: dive-t098.0.jpg (luminance 0.770 in headless/index.md), dive-t102.0.jpg, sheet-dive-05.jpg first row.

## lobules (109.5-128.5 s, liver.js face, lobule.js face) (score 4)

A flat red honeycomb diagram: dark discs for the central veins and, at every corner, a three-bladed propeller on a pale disc (dive-t126.0.jpg). Nothing has depth; the veins are stickers, not holes.

### One portal triad a corner, not three in a pinwheel

- File: packages/dive/src/sets/liver.js lines 251-260 and packages/dive/src/sets/lobule.js lines 288-297 (the same lines twice)
- Gain 1, cost low
- Risk: Science: one vein, one artery, one duct a tract is the textbook picture; say so in the set's README. Both files must change together or the hand-over between the two faces shows.
- What: Each of the three lobules that meet at a corner paints its own vein, artery and duct there, turned by its own angle h.w, so every corner shows three dark veins as a propeller. A portal tract has one portal vein, an artery and a bile duct: the picture is a little wrong and looks like a symbol.
- How: Make the triad's layout a function of the corner, not of the lobule: vec2 cc = cid + vec2(cos(h.w), sin(h.w)) * 0.5773503 (the corner in lattice coordinates, the same point from all three lobules; in liver.js cid = dlHexC(w)); vec2 ck = floor(cc * 3.4641 + 0.5); float ta = 6.2831853 * fract(sin(dot(ck, vec2(12.9898, 78.233))) * 43758.5453); vec2 t1 = vec2(cos(ta), sin(ta)), t2 = vec2(-t1.y, t1.x); then pv at cn + t1 * 0.030 (radius 0.034), ha at cn - t1 * 0.034 + t2 * 0.022 (0.014), bd ring about cn - t1 * 0.030 - t2 * 0.026 (0.012), all with the existing colours and aa. Round the hash key generously (the factor 3.4641 puts corners on integers) so float error never splits a corner.
- Evidence: dive-t126.0.jpg, sheet-dive-05.jpg t 122 to 127.5, sheet-dive-06.jpg t 128.5 to 134.

### S7 relief on the painted lattice: veins as holes, tracts raised, a wet sheen

- File: packages/dive/src/sets/liver.js lines 242-262, packages/dive/src/sets/lobule.js lines 284-298
- Gain 2, cost low
- Risk: Lobules and cells are the dearest bands around you (13.6, 13.4 ms). This is about a dozen multiply-adds on a shader that already does dozens of hashes; rel is 0 on the far floor and in the rooms (diveLodW 1, fw 1). Still: bench A/B, and `bench.mjs whole dive` after.
- What: Every feature is a flat mix() to a colour. A fixed light in the tissue's own plane turns the same distance fields into bevels at no real cost.
- How: In both mains: vec2 L2 = vec2(-0.6, 0.8); vec2 rd = lc / max(length(lc), 1e-5); float rel = see * (1.0 - diveLodW) * (1.0 - fw). Central vein (a hole): replace the flat vec3(0.30, 0.04, 0.05) by vec3(0.30, 0.04, 0.05) * (0.70 + 0.75 * max(0.0, dot(rd, -L2)) * smoothstep(0.015, 0.065, h.y)) (the far wall catches light, the near wall is in shadow), and give its lip a bevel: c *= 1.0 + rel * 0.25 * dot(rd, L2) * (smoothstep(0.060, 0.074, h.y) - smoothstep(0.074, 0.115, h.y)). Portal tract disc (raised): vec2 cd = cn / max(length(cn), 1e-5); c *= 1.0 + rel * 0.20 * dot(cd, -L2) * (smoothstep(0.060, 0.085, length(cn)) - smoothstep(0.085, 0.12, length(cn))); its vein pv gets the same hole shading as the central vein. Zonation with more range: line 242 / 279 to mix(1.0, 0.78 + 0.26 * smoothstep(0.1, 0.8, rr), see) and a warmer periportal tint c = mix(c, c * vec3(1.06, 1.0, 0.94), see * smoothstep(0.5, 1.0, rr)). Sheen: c += vec3(0.10, 0.07, 0.06) * rel * smoothstep(0.62, 0.9, tx) (tx is the octave already computed; in lobule.js compute it once outside the fine < 1.0 branch only where fine < 1.0).
- Evidence: dive-t126.0.jpg against the synapse's fold cut face in endo-big-t046.0.jpg.

## cells (128.5-145.5 s, lobule.js DLOB_GLSL / DLOB_TISSUE) (score 4)

A flat vector drawing: pink blocks with maroon outlines, pale channels, vivid red bars for red cells, flat purple discs for nuclei (dive-t154.0.jpg). At 150 to 158 s the 'glycogen' noise is magnified into blurry pink camouflage.

### Cells as pillows, sinusoids as channels, red cells with a body

- File: packages/dive/src/sets/lobule.js dlobCell (lines 106-129), dlobSinus (134-157), their calls (175-176)
- Gain 2, cost low
- Risk: cell.js's cap calls dlobCell too (line 151): its look changes with it, as it must (the hand-over). The red cells' drift stays a function of t. Bench A/B as for S7: one extra octave call (the stipple) is the only non-trivial cost; drop it first if the A/B shows anything.
- What: The same distance values that draw the outlines can shade: e (to the cell's wall), ws * 0.5 - sl (to the sinusoid's wall), rho (across a red cell).
- How: dlobCell, before the membrane line 127: c *= 0.86 + 0.16 * smoothstep(0.0, 3.0, e) (a soft dark margin: each cell domed); the membrane mix to vec3(0.44, 0.20, 0.22) gets a pale inner line: c = mix(c, vec3(0.90, 0.66, 0.64), 0.35 * clamp(0.6 * pxum, 0.0, 1.0) * (smoothstep(0.3, 0.3 + aa, e) - smoothstep(0.7, 0.7 + aa, e))). Nucleus: after line 120 add a bevel at the envelope: nu *= 1.0 + 0.22 * dot(dn.xz / max(d, 1e-4), vec2(-0.6, 0.8)) * smoothstep(rs * 0.55, rs, d); and a brighter nucleolus rim (line 123 colour times 1.25 at its edge). Glycogen line 110: mix weight 0.3 * (1.0 - smoothstep(10.0, 30.0, 0.8 * pxum)) and add a fine stipple that survives magnification: + 0.10 * smoothstep(0.66, 0.72, diveOctave(P + 31.0, 0.25, pxum)). dlobSinus: add a parameter float sg (+1.0 at the xl call, -1.0 at the xr call) and, with wd = ws * 0.5 - sl: c *= 0.90 + 0.10 * smoothstep(0.0, 2.5, wd) (the bed lies lower: darker toward the walls); c *= 1.0 + 0.16 * sg * (1.0 - smoothstep(0.3, 1.6, wd)) * clamp(0.6 * pxum, 0.0, 1.0) (one wall lit, the other shaded: a groove). Red cells line 155: colour vec3(0.74, 0.15, 0.13) * (0.72 + 0.42 * rho) and a highlight + vec3(0.25, 0.12, 0.10) * (1.0 - smoothstep(0.0, 0.25 * th, abs(sl - 0.2 * th))) * k (a glint along one face of the disc on edge). All terms times (1.0 - diveLodW).
- Evidence: dive-t154.0.jpg, sheet-dive-06.jpg second and third rows, sheet-dive-07.jpg t 147.5 to 158.

## cell (145.5-163.5 s, cell.js) (score 4)

Mitochondria are orange hexagonal bricks with white stripes, flat-lit and faceted (dive-t170.0.jpg); most are seen washed out behind a pink film; from 158 to 164 s the view is almost an empty flat pink (sheet-dive-07 t 158 to 163.5). The synapse's mitochondria are smooth capsules cut open on a dark field.

### Thin the cut's pink film: look INTO the cell

- File: packages/dive/src/sets/cell.js st() lines 42-44 (glass), cap fragment line 152
- Gain 3, cost low
- Risk: Pure in Z. Cheaper if anything (same fill, lower alpha). Check the hand-over at the opening (x from 0) is untouched and that test-dive.mjs's cover() expectations do not read glass. Around you the cap is the floor under you: look once from above.
- What: The cut through our cell (mk.cap) clears only to alpha 0.38 (glass = 1 - 0.62 x) and stays there. Everything inside (mitochondria, ER, glycogen, the dark fogged depths, the nucleus arriving) is seen through a 38 % pink painted film: no contrast, the washed bricks of dive-t170.0.jpg, the empty pink of 158 to 164 s. The synapse's cut face is 0.55 at most and thins to a quarter as the camera nears.
- How: In st(): after x, add a second ramp over the next 0.5 decades: const x2 = Math.min(1, Math.max(0, (zOpen - 0.3 - Z) / 0.5)); const glass = 1 - 0.62 * x * x * (3 - 2 * x) - 0.24 * x2 * x2 * (3 - 2 * x2); (floor 0.14). In the cap's fragment keep the membrane rim readable while the film thins: float rim = 1.0 - smoothstep(0.3, 1.2, min(DL_BX - abs(cr.x), DL_BZ - abs(cr.z))); gl_FragColor = vec4(c.rgb, c.a * mix(uGlass, max(uGlass, 0.6), rim)); (the cut's outline stays, its inside clears). With the film thin, the box's fogged walls (0.40, 0.20, 0.22) become the stage: dark maroon, as the synapse's navy.
- Evidence: dive-t170.0.jpg (bright bricks are the ones cut bare by the plane, pale ones lie under the film), sheet-dive-07.jpg t 158 to 166; code cell.js line 43 and 152.

### Mitochondria as rounded capsules with real cristae on the cut

- File: packages/dive/src/sets/cell.js lines 167-238 (geometry, material)
- Gain 2, cost medium
- Risk: Triangles: 64 against 20 an instance, drawn only for the rings in view (diveRingCount); the cell band is 10.55 ms around you and the glitch round already made these two-sided and fragment-cut (+0.3 to 0.5 ms). Measure with `bench.mjs overlay put dive --build` and `whole dive`; fall back to 6 round (48 triangles). The around-you cap (vDCap, back faces painted as the cut) must keep working: the owner still has the 'large bright striped cut' overhead to judge (README, 198 to 202 s).
- What: A six-sided lozenge prism (20 triangles) with face normals and a flat top; 'cristae' are five straight bars. Reads as toy bricks. The synapse: smooth capsules, an inner membrane, lamellar cristae from alternate sides, rim light.
- How: Geometry: a capsule along x, half length A (D.MA), radius C (D.MC = D.MH): rings at x = -A (pole), -A + 0.3 C (radius 0.71 C), -(A - C) (C), +(A - C) (C), A - 0.3 C (0.71 C), +A (pole), 8 round: 64 triangles, smooth normals (the direction from the axis; at the caps from the cap's centre). Keep the instance matrices, mk.RM rings and counts (mk.mtri = 64). Vertex shader: keep the narrowing and dcellFlat exactly; add varying float vCut = (c.y before dcellFlat) >= uPlane ? 1.0 : 0.0. Fragment: bool cut = vCut > 0.5 || !gl_FrontFacing (replaces the test n.y > 0.5); side: c = diveLit(DPAL.mito, n, normalize(-viewPos), vec3(1.0, 0.85, 0.6), 0.30, 0.10) (pass the view vector as a varying; today there is none); cut: de = C - length(vL.yz) scaled by the plane's narrowing, or simply C - abs(vL.z) and A - abs(vL.x) rounded as now; outer membrane = 1 - smoothstep(0.03, 0.03 + aa, de); a matrix gap; inner membrane = band at de 0.09 to 0.12; cristae from alternate sides: float k = floor(vL.x * 3.0), sd = mod(k, 2.0) * 2.0 - 1.0, st = abs(fract(vL.x * 3.0) - 0.5); float bar = (1.0 - smoothstep(0.10, 0.18, st)) * step(-0.55 * C, sd * vL.z) * smoothstep(0.10, 0.16, de); colour mix(matrix = mito * 0.78, mitoIn, max(bar, membranes)) * smoothstep(4.0, 9.0, 0.33 * uPxum) as now. lobule.js's painted neighbours (dlobMito 93-98) keep their lozenge outline: they are a few pixels wide when seen.
- Evidence: dive-t170.0.jpg, dive-t186.0.jpg (bricks behind the nucleus) against the mitochondria in endo-big-t046.0.jpg.

## nucleus (163.5-188 s, nucleus.js) (score 5)

A lilac ball studded with pores that read as googly eyes (white ring, black pupil: dive-t186.0.jpg), filled with plastic balls of even brightness; as territories dissolve they become dirty see-through bubbles (dive-t194.0.jpg).

### Pore sprites: an eightfold ring, a dim channel, no pupil

- File: packages/dive/src/sets/nucleus.js mk.pm, vertex line 401 and fragment line 409
- Gain 1, cost low
- Risk: atan on small sprites only. The torus: 256 triangles times DNUC.nearPores; fine.
- What: col = vC * mix(0.28, 1.0, smoothstep(0.42, 0.55, r)): a near-black centre in a white ring. A pore is a ring of eight subunits round a channel that is not black.
- How: Vertex: add varying float vPx; vPx = px. Fragment branch: float r = sqrt(r2), th = atan(c.y, c.x); float ring = smoothstep(0.40, 0.52, r) * (1.0 - smoothstep(0.86, 1.0, r)); float lobes = 0.82 + 0.18 * cos(8.0 * th) * smoothstep(6.0, 14.0, vPx); float plug = (1.0 - smoothstep(0.10, 0.20, r)) * smoothstep(8.0, 16.0, vPx); col = mix(vC * 0.50, vC, ring * lobes) + vC * 0.22 * plug; col = mix(col, vec3(0.50, 0.42, 0.78), smoothstep(0.86, 1.0, r)); (the rim melts into the envelope's colour, so the disc's hard edge goes). For the inside copies (dark face) use the back-face envelope colour vec3(0.30, 0.24, 0.42): mark them with aK or a sign at build (the two radii 1.0015 and 0.996 at line 372). The near 3D pores: TorusGeometry(0.33 * 2 * pw, 0.17 * 2 * pw, 8, 16) with the radius modulated 1 + 0.10 * cos(8 * angle) at build (line 418), lit by diveLit.
- Evidence: dive-t186.0.jpg, dive-t194.0.jpg (grey hex nuts), dive-t170.0.jpg.

### Territory balls: depth haze, and melt into the grain by colour, not by alpha

- File: packages/dive/src/sets/nucleus.js mk.pm vertex line 394, fragment line 410-411
- Gain 2, cost low
- Risk: Fewer blended pixels than today (most of the fade is opaque colour), so not dearer; the nucleus band is 12.54 ms around you: A/B it. The pop sweep flagged four steps near Z -6.117 before: rerun shot.mjs's pop sweep, the melt must not add a step.
- What: The clouds fade by alpha from 35 to 90 px while the material is transparent AND writes depth (line 413, depthWrite left on): half-clear balls hide what is behind them in draw order, the bubbles of dive-t194.0.jpg. README names these sprites as a frame-time knob too.
- How: Vertex: keep the factor but pass it: float dis = smoothstep(35.0, 90.0, px); (for aK 0, 3, 4) varying float vDis = dis; a *= uTerr * (1.0 - smoothstep(0.75, 1.0, dis)) (alpha only for the last quarter). Fragment (ball branch): col = diveBall(c, r2, vC, vPx, med) (S2/S3), then col = mix(col, med * (0.92 + 0.16 * diveHash(vec3(gl_FragCoord.xy * 0.25, 1.0))), smoothstep(0.0, 0.8, vDis)); the ball first loses its shading and colour into the nucleoplasm, and only then its last quarter of alpha. med = uDFog or vec3(0.20, 0.16, 0.30) (dnucFace's base, line 51).
- Evidence: dive-t194.0.jpg, dive-t186.0.jpg, sheet-dive-08.jpg t 187 to 194.

## chromatin (188-208 s, chromatin.js) (score 5)

A mass of identical peach balls (sheet-dive-08 t 198 to 206), then nucleosomes as orange hockey pucks with flat lilac lids and pegs sticking out at random angles (dive-t218.0.jpg). The thread is orange here and cream in the helix.

### A nucleosome worth looking at: bevelled spool, lobed core, the DNA as a raised cream wrap

- File: packages/dive/src/sets/chromatin.js dnucNucMat lines 203-213 (through nucleus.js dnucLit's o.frag), bead orientation line 154
- Gain 2, cost low
- Risk: At most DNUC.NM = 280 instances: no frame-time question. The cap for an instance cut by the room (vDCap, the lilac wedge the owner may still judge at 238 to 246 s) keeps its plain darker colour: leave line 92. Orientation changes which way cut pucks face around you: rerun the K check (shot.mjs --clear).
- What: Cylinder with a sharp rim, a flat cap in one colour (uCore * 0.9), the wrap as dark stripes on orange. Each puck is turned at random (line 154), so the linker cylinders leave through the lids as pegs. DNA enters and leaves a nucleosome at its rim, in the plane of the disc.
- How: (a) Orientation, build time only: axis = normalize(cross(p[j] - p[j-1], p[j+1] - p[j])) with a 0.25 random tilt added, in place of K.unit(R); the two links then lie in the disc's plane and meet the side wall where the DNA is. (b) In dnucLit let o.frag also change n (declare `vec3 n` before the o.frag slot). dnucNucMat paint: float rad = length(vL.xz) / r, yy = vL.y / (0.5 * h); bool cap = abs(yy) > 0.97; side: k as now; float g = smoothstep(0.0, 0.14, k) * (1.0 - smoothstep(0.86, 1.0, k)); base = mix(uCore * 0.55, DPAL.dna, g); n = normalize(n + normalMatrix-free tilt: mix in the y direction by (0.5 - k) * 1.2 * g * (1.0 - g) * 4.0) so each turn of DNA is a rounded cord with a dark groove between turns (in view space pass the cylinder's axis as a varying vAx = normalize(normalMatrix * mat3(instanceMatrix) * vec3(0, 1, 0)) and use n = normalize(n + vAx * (0.5 - k) * 1.2 * g)); cap: eight histones as four lobes a face: float th = atan(vL.z, vL.x); base = uCore * (0.80 + 0.14 * cos(4.0 * th) * smoothstep(0.15, 0.6, rad) + 0.10 * (1.0 - rad)); bevel the rim: n = normalize(mix(n, radial direction in view space, smoothstep(0.72, 1.0, rad) * 0.7)). (c) Light by diveLit (S1), rimK 0.38. For helix.js's two cores (paint false) use the same cap code.
- Evidence: dive-t218.0.jpg, sheet-dive-09.jpg t 214 to 226.

### Beads: one thread colour, a lit ball, depth

- File: packages/dive/src/sets/chromatin.js mk.pm lines 93-98, 115-122; hairlines line 133, 140-141
- Gain 1, cost low
- Risk: Chromatin is 11.46 ms around you; no added fill.
- What: 8,000 sprites of one peach with lambert and a dark band; the linker hairlines are flat orange.
- How: Fragment: gl_FragColor = vec4(diveBall(c, r2, vC, vPx, med) * (1.0 - 0.16 * band), vA) with vPx from the vertex shader; colour per S4 (territory orange far, DNA cream as a bead passes 6 to 20 px). Hairlines: colour DPAL.dna, and vA *= 1.0 - 0.5 * diveHaze-like term computed in the vertex shader from mv.z (lines have vDiveP only in the fragment: use mix toward med there).
- Evidence: sheet-dive-08.jpg t 198 to 206, sheet-dive-09.jpg t 207 to 210.

## helix (208-232.5 s and the end, helix.js) (score 5)

The last picture of the story is a barber pole: a tube of saturated red, green, blue and yellow chevrons (dive-t230.0.jpg), then a cream plastic ladder with primary-colour bars, flat-lit, no glow (art/sheet-art-helix.jpg t 240 to 255). The synapse's hero glows; this one is a toy.

### The painted tube: separate rungs, raised backbones, shaded grooves

- File: packages/dive/src/sets/helix.js mk.tm fragment lines 104-114
- Gain 2, cost low
- Risk: The helix band holds 120 Hz (8.38 ms). uPxBp must come from Z alone.
- What: Letters are solid blocks touching each other; the backbone is a flat cream stripe; lighting is base * (0.36 + 0.7 df) + base * fr * 0.25.
- How: After base (line 109): float rung = 1.0 - smoothstep(0.30, 0.42, abs(fract(vBp + 0.5) - 0.5)); base = mix(vec3(0.10, 0.08, 0.16), base, rung * (1.0 - smoothstep(4.0, 1.5, uPxBp))) with uPxBp (pixels a letter, from update: divePxu * rise) so far away the gaps average out to base * 0.7 instead of aliasing; darken the grooves' floor: base *= 0.70 + 0.30 * smoothstep(0.36, 0.9, min(dA, dB)) is wrong way round for a floor, so use base *= 1.0 - 0.28 * smoothstep(0.52, 1.2, min(dA, dB)); backbone as a cord: float e = bb * (1.0 - bb) * 4.0, sgn = dA < dB ? sign(mod(vAng - ph + 3.14159265, 6.2831853) - 3.14159265) : sign(mod(vAng - ph - uDel + 3.14159265, 6.2831853) - 3.14159265); base = mix(base, uBB * (1.0 + 0.22 * e * sgn), bb); final colour by diveLit(base, n, v, vec3(1.0, 0.86, 0.62), 0.32, 0.14). This is the same look as the 3D helix, so the hand-over at |s| = DET shows less.
- Evidence: dive-t230.0.jpg, sheet-dive-09.jpg t 222 to 230, art/sheet-art-helix.jpg t 231 to 237.

### The 3D helix: a rhythm on the backbone, calmer letters that glow a little, a soft sheath of light

- File: packages/dive/src/sets/helix.js lines 139-170 (geometry colours), 169 (material), nucleus.js DNUC.LET line 36
- Gain 2, cost medium
- Risk: The sheath is a blended layer over perhaps a fifth of the view, in the one inner band with headroom: measure with `bench.mjs whole dive` and read the GPU-busy rows; drop it (not the rest) if the helix leaves 8.33 ms. Around you a sheath near the head must fade: it goes through diveClip's fragment cut and far fade; check with shot.mjs --clear that K still passes (it adds 0.9 hr to the tube's radius). counts() must add its draw and triangles.
- What: Backbones are one flat cream; rungs are four full-strength primaries; nothing is self-lit; no halo. The synapse's markers are 'a point with a soft halo' and every solid has a self term.
- How: (a) Backbone rhythm, baked: in the strand loop (line 145-149) push bbCol times (0.86 + 0.14 * cos(2 * Math.PI * fr0[i].s)) for ring i (the sugar-phosphate beat, one a letter), zero run-time cost. (b) Letters: DNUC.LET to A [0.42, 0.78, 0.50], T [0.90, 0.44, 0.40], G [0.96, 0.80, 0.42], C [0.44, 0.64, 0.95] (same hues, a tenth less chroma, equal lightness) and a pale seam where the two halves meet: darken the last 12 % of each half toward m by 0.75 at build (the hydrogen bonds' gap). (c) mk.dm = dnucLit(..., { vcol: true, shell: true, side: DoubleSide, self: 0.16, rimC: [1.0, 0.86, 0.62], rimK: 0.36 }). (d) One new draw, this band only: a sheath on mk.tg: ShaderMaterial, vertex position + normal * uGrow (uGrow = 0.9 * hr / U), FrontSide, depthWrite false, the S5 custom additive blend, fragment: float k = max(dot(normalize(vN), normalize(vV)), 0.0); vec3 c = vec3(1.0, 0.86, 0.62) * 0.11 * k * k * uW; gl_FragColor = vec4(c, min(0.85, 1.4 * max(c.r, max(c.g, c.b)))); diveClip(m) with userData.diveAdd; renderOrder 10.6 + 3 * i11; visible while the tube or the 3D helix is; uW from the same tier weights (w.wB, w.wD) as the tube. Brightest along the middle, nothing at the silhouette: a glow the helix sits in, no edge.
- Evidence: art/sheet-art-helix.jpg t 240 to 255 against endo-big-t046.0.jpg.

## Untested

Nothing was run, built or measured; no file in the repository was touched. The GLSL in the proposals is written from reading the sources and has not been compiled: treat each snippet as a specification, and check names against the file (in particular that uDFog and uDEye are set on a page as well as around you, that vDiveP is available in the fragment of each material named, and the exact Z window of body.js's glass for picnic.js's uStage). The headset capture returned nothing (the headset folder is empty), so there are no headset tables: all frame-time statements rest on packages/dive/README.md's bench numbers of 2 December 2026, and every cost given is an estimate. Each fragment change in river to chromatin needs a bench A/B (HOST.bench.ab or an overlay, then `node tools/bench/bench.mjs whole dive`, reading the GPU-busy rows) before it is kept; the liver, lobules and cells bands are already at 9.6 to 13.6 ms around you. All pictures viewed are the desktop page (the ball's look, a white panel over a third of the frame): the around-you look in a headset (rooms, dome, floor, the clear room's cuts) was not seen at all, nor AR, nor stereo. I did not view the eleven hand-over sheets, the six explore pictures, or the story between 232.5 s and the end except on the art sheet. Whether the atmosphere shell leaves a dark fringe in passthrough AR (S5) is inferred from the blend state alone. The palette option for the mitochondria (amber or sea green) and how far to dim the tartan are the owner's to judge from pictures. The pop sweep, the K check (nothing within 0.35 m) and test-dive.mjs must be rerun after the nucleosome orientation, the capsule mitochondria, the sheath and the territories' melt.
