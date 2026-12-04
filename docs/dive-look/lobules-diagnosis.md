(Since built, 4 December 2026: S1, S2 and S3 are the code (S3 as the loop's break; a return before the loop cost 1.7 ms at s 150), measured together at -4.5 ms at s 139 and -2.4 ms at s 150; C1 to C3 are switches for the owner. docs/dive-look/README.md, "The lobules, 4 December 2026". Below: the record as it was before the build.)

DIVE LOBULES: WHY THEY COST WHAT THEY COST, AND HOW TO DRAW THEM MORE CHEAPLY (analyst's report; no file in any working copy changed, no commit, no overlay)

Note on the working copy: /home/user/airportnetworks/.claude/worktrees/bench-v269 was not at 1663231 when I started. It was detached at 0102bf66 (networks-v270). `git diff 1663231 HEAD -- packages/dive/src` touches only engine/e5_xr.js and e6_panels.js (10 lines), so every set I read (lobule.js, liver.js, dive.js) is the same as in the measured 365d2d11. The test place now serves v270 (fp ae5c01fa).

=== 1. WHAT IS DRAWN FROM s 120 TO s 157 ===
From s 133 on, two meshes of the lobule set do nearly all the drawing. Both are opaque, write depth, are DoubleSide, use no blending and have no textures. Every look is computed per pixel.

(a) THE FACE, i.e. the floor (lobule.js 276-325). It is a 64-segment CircleGeometry (64 triangles), radius uRad = 8 view units (2.9 m).
- In the headset it uses mk.fmN, the version without the clear-ball discard. My peek job confirmed headLow false and fmN at s 133, 139, 145 and 150.
- It draws at renderOrder 11+3i, after the room. Where the room's dome lies in front, early depth rejects the floor's pixels.

(b) THE ROOM (dive.js 786-819). It is a clone of the face's material on the dome, 96 x 16 quads, about 3k triangles.
- It draws first, at renderOrder about 1.03.
- Its shader discards in the head ball and in the hand-over cut. That costs nothing extra, because nothing is drawn under it.
- It sets diveLodW = 1, so diveOctave returns 0.5 at once and dlobMito returns 0. It still runs everything else.

THE PER-PIXEL WORK (fragment shader, main at lobule.js 293-317). Everything below is computed in full highp (fp32).
- diveFarK, diveLodAt, diveFlatAt. Beyond 1.35 x uDLod.y (1.36 m from the focus) the pixel is a flat colour with an early return.
- dlWarp (liver.js 28-31): two diveNoise calls, 16 diveHash, every pixel.
- dlHexW: an atan, a cos and a sin.
- From uPxl 150 (s 126.5) the plates come in. dlobTissue (lobule.js 190-221) does an atan, a log2, an exp2, 4 to 8 dlobHash, then either:
  - dlobSinus: 1 octave, a Kupffer test, a red cell; or
  - dlobCell (118-152): 3 diveOctave calls (cytoplasm 6 µm, glycogen 0.8 µm, nucleus 1.5 µm when the nucleus is cut), plus dlobMito.
- dlobMito (86-114) is a fixed 3 x 3 loop. Each step costs 4 dlobHash (each about 3 mods) before a y test, then a body of about 90 operations (a sqrt, a cos, a sin, 6 smoothsteps).
- dlFeat: the veins and triads.
- diveOctave (dive.js 502-520): always 10 loop steps. Each active octave adds one diveNoise (8 hashes).
- Between uPxl 150 and 400 (about s 126.5 to 132.7) both looks run: the liver's honeycomb and the plates' dlobTissue.

THE SET'S UPDATE A FRAME: a few uniform writes and a material swap. No garbage. Script measures 1.1 to 1.3 ms a frame, so script is not the cost.

=== 2. WHAT A PIXEL COSTS, MEASURED IN THE HARNESS ===
Method: I copied the materials in the harness page (with &xr&sur) and instrumented the copies. I counted noise, hash and octave calls and which branches each pixel takes.
- The camera was set like the headset: fov 96, pitch -17.7 degrees, uPx 316.8.
- The peek job confirmed the same numbers on the Quest: uPxl 439, 1113.7, 2634.5, 5199.7 at s 133, 139, 145, 150; viewH 1760; the head at (0, 1.944, 3.333); lod (0.8, 2.8).
- Files: /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-lob/probe.mjs and probe.out.

From s 133 to s 155 every pixel of the view is shaded by the lobule level: the face covers 55 %, the room 45 %. Nothing is drawn twice over (the room comes first and the floor behind it is rejected by depth).

At s 139:
- The face: 3.13 noise, 30 dlobHash and 1.9 octave calls per pixel.
  - 90 % of face pixels run dlWarp's two noise calls at weight 0.
  - 62 % run the 3 x 3 mitochondria loop.
  - Only 1.1 noise per pixel comes from octaves that count; the glycogen and nucleus octaves have weight 0 here.
  - 8 % of face pixels take the flat early return.
- The room: 1.92 noise and 6.8 hashes per pixel. Its only noise is dlWarp's, and 46 % of that is at weight 0 (71 % at s 141, 96 % from s 145).

At s 128, uPxl is 202: the face runs the liver's look and the full plates' look, the plates at weight 0.06, without mitochondria. This explains the face's roughly 7 ms there.

=== 3. THE MEASURED NUMBERS, EXPLAINED BY THE CODE ===
s 139, GPU about 16.3 ms:
- About 3.6 ms is the floor no switch removes. It is not the dive's.
- The face is about 9.3 ms. This is GPU busy x frame time for faces off (7.0 ms) against shipped. Rooms off gives the same figure.
- The room is about 3.4 ms (16.3 minus rooms off at 12.9).
- Per pixel the face costs about 2.2 times the room (9.3 / 0.55 against 3.4 / 0.45).

An instruction count per pixel gives about the same:
- Face: about 2,200 operations. Of these, the 3 x 3 mitochondria loop is about 1,000 to 1,400, dlWarp about 310, octaves about 360, the lattice, cell, feature and fog work about 500.
- Room: about 780 operations, of which about 310 is dlWarp.
- 2,200 against 780 is a ratio of 2.8, close to the measured 2.2.
- At no foveation the frame doubles (32 ms). That implies about 1,550 operations a pixel over 5.9 Mpx in 28.5 ms, about 70 % of the Adreno 740's ALU rate. The model is plausible.

So the cost is fill: pixels x a heavy fragment shader. It is not vertices (4.5k triangles an eye) and not draw calls (15). The foveation job showed the same.

Why each switch moved what it moved:
- dive.lod (savings of 1.1, 1.9 and 3.0 ms): it widens the region where diveLodW = 1. There the mitochondria loop and the octaves stop, and the flat region grows.
- rooms off saved 3.5 ms at s 139 and 2.55 at s 150: the room's full lattice, cell, nucleus, red cells and dlWarp, but no grain.
- At s 128 rooms off saved only 0.29 ms: the probe shows the lobule's room has no pixels there, because it is cut inside faceR, 3.83 units.

Where the code and the measurements disagree, or a switch misleads:
1. dive.mito is cell.js's 3D mitochondria count. The painted mitochondria in lobule.js (dlobMito) have no switch. "dive.mito not shown" therefore says nothing about the loop that is about half the floor's work.
2. SPEC.md and the comments say the room is "far detail throughout" and cost 1.4 ms. dlWarp calls diveNoise directly, so diveLodW never removes its two noise calls in the room. The room is 3.4 ms at s 139.
3. The mitochondria loop starts at s 134 to 135. Their weight there is vis = smoothstep(1, 3, 2 x MA x pxum), about 0.04 at s 136. Turning them off there changes at most 5/255. The full loop is still paid.
4. The software GPU overstates what dive.lod saves, by 1.7 to 3.4 times the headset's figure. So its figures rank options; they are not headset ms. That is why I give ranges below.
5. On the Quest's wide waves (64 to 128 pixels), a per-pixel "continue" saves almost nothing when the pattern is finer than a wave. My first cheaper mitochondria loop pruned neighbours per pixel: exact, and 8 to 18 % faster in software, but on Adreno it would save next to nothing. The plan below uses a fixed smaller loop instead.

=== 4. CHEAPER WAYS, BEST GAIN FOR THE WORK FIRST ===
Software (SwiftShader) times are medians of 7 to 9 rounds at 840 x 880. "px diff" is against the shipped picture at the same second. Headset gains are ranges from three methods: the instruction model, the software share times the headset's lobule ms, and the software calibrated by the measured dive.lod.

SAME PICTURE

S1. Mitochondria loop: 3 x 3 becomes a fixed 2 x 2.
- What changes: lobule.js dlobMito, lines 90-93. Loop over the two cubes on P's side in each axis, kept in the 3 x 3 order:
  vec2 s0 = min(sign(P.xz / DL_MG - b.xz - 0.5), 0.0);
  for ix, iz in 0..1: id = b + vec3(s0.x + float(ix), 0.0, s0.y + float(iz));
- Why it holds the picture: a mitochondrion's middle lies in [0.2, 0.8] of its cube (MG = 2.17 µm). Its reach is at most MA + 0.7071 x aa. So a cube on the far side never contributes once MA + 0.7071 x aa <= 0.7 MG, which holds from pxum 1.36 (about s 140.3).
- Below that, a dropped cube can add only the AA fringe: k <= 0.024 at s 139, so at most 3/255.
- Measured: 0 px diff at s 126, 130, 134, 138, 139, 140, 141, 143, 145, 147, 150, 153, 155, 157 and 160. At s 135, 136 and 137, 2 to 4 pixels of 739k differ by 1/255.
- The 3 x 3 order matters: without it, 5 px at s 160 differed by 1/255, because ties between overlapping mitochondria are decided by order.
- Expected gain: 4 of 9 steps, a uniform saving with no divergence. 1.0 to 3.3 ms at s 139, about 2.5 central; about 2 ms at s 150. Software: 124 to 94 ms (s 139), 120 to 90 (s 150), 111 to 98 (s 141).
- Work: 4 lines.
- Risk: none for seeking, garbage, keepClear or state(). Pixel order as above.

S2. dlWarp at weight 0.
- What changes: liver.js dlWarp, line 30. `if (a <= 0.0) return q;` before the two noise calls.
- Why it holds the picture: with a = 0 the result is q + 0 x (finite) = q, exactly. 0 px diff everywhere tested.
- It is coherent: a = 0 inside 1.2 lattice units (about 1.5 m around the focus at s 139), so it saves on the Quest's waves.
- It is shared with liver.js's own face, so it can only help there too.
- Expected gain: about 280 operations per face pixel (90 %) and 140 to 300 per room pixel (46 to 96 %). 0.5 to 1.8 ms at s 139 and 0.8 to 2.3 ms at s 150, by the instruction model. The software rates noise cheaply and shows 0 to 10 %. This is the least certain of S1 to S3: measure it on its own in the A/B.
- Work: 1 line. Exactly the city's lesson (work of weight 0).

S3. Octave loop exit.
- What changes: dive.js diveOctave, line 513. `float px = lam * pxu; if (px < 4.0) break; float a = ...`.
- Why it holds the picture: lam only halves, and smoothstep(4, 8, px) = 0 for px <= 4, so every later octave has weight 0. 0 px diff.
- Today every call runs 10 steps; around you about 5 are needed.
- The glycogen octave (0.8 µm) and the nucleus octave (1.5 µm) are wholly at weight 0 from about s 133 to s 141, and cost a full loop each today.
- It helps every set that uses diveOctave (body, liver, cell, nucleus, chromatin), so the builder must prove 0 diff in every band.
- Expected gain: about 100 operations per face pixel, 0.3 to 1 ms at s 139 (the software says about 14 %; it overrates loops).
- Work: 1 line.

S1 + S2 + S3 together: 0 px diff (1/255 on at most 4 px at s 135 to 137).
- Software: 124 to 75 ms (s 139), 120 to 75 (s 150), 111 to 73 (s 141). That is about 40 % of the lobule level's work.
- Headset: 1.6 to 5 ms at s 139, most likely about 3.5 (16.3 to about 12.8 ms GPU). Likewise 1.4 to 4.4 ms at s 150 (13.8 to about 10 ms).

S4. Minor, each under about 0.3 ms:
- bg hidden while a room and the face cover the view: measured -0.20 ms. It is not provable while the head ball's discard can open a hole, so it needs a cover() test.
- One shared octave call for the sinus and cell branches in mixed waves (pass lam0 and the offset by branch): exact, about 0.3 ms, more work.
- P = uQi * vP * uK + uFl is linear, so it could move to the vertex stage: under 1 %.

CHANGES THE PICTURE (these go to the owner as pictures first)

C1. Mitochondria fade in later, from 2 x MA x pxum of about 3 instead of 1 to 3, i.e. from about s 141 instead of s 135. Or only within a smaller radius about the focus.
- How the picture changes: at s 139 they are specks 0.5 to 1.6 px at about 33 % contrast. Removing them all changes 25k px, at most 36/255 at s 139; at s 136 at most 5/255. From s 145 on they are 2 to 4 px and plainly seen, so keep them there.
- Gain after S1: the loop's remaining 4 steps, about 2 ms at s 139. The ceiling with the loop off, before S1, is about 4.5 ms.
- The slowest 5 s slice (s 139) lies exactly in the window where they barely show.

C2. A lighter room. The room is 45 % of the view.
- What changes: drop the nucleus, red cells, Kupffer cells and dlFeat's triads in the room (its walls are 2 to 3 m away).
- Picture: the walls and ceiling get plainer.
- Gain: the room is 3.4 ms at s 139 and about 2.4 ms after S2. Perhaps -1 to -1.5 ms.

C3. dive.lod 0.06 (-1.1 ms at s 139, -0.87 ms at s 150, measured on the shipped build). Pictures 5 and 6 exist. After S1 to S3 it saves less, since the mitochondria and octaves it skips are already cheaper.

C4. Shell, not the dive: foveation 1 instead of "story" (-1.0 ms, measured), or a smaller eye buffer. The cost is fill, so it scales with pixels: 0.9 x 0.9 would save about 2.4 of the 12.7 ms.

WHAT THE STRETCH CAN REACH, AND WHETHER 8.33 MS IS IN REACH
- If S1 to S3 all work: s 139 goes to about 12 to 13 ms GPU (16.6 ms frames become roughly 12 to 13 ms, with fewer missed refreshes), and "among the cells" s 150 to about 10 ms.
- 8.33 ms is not within reach with the picture unchanged. The floor that stays is 3.6 ms, so at about 96 % busy the lobule level would have to fit in about 4.4 ms, against about 9 ms after S1 to S3.
- With C1 and C2 as well, s 139 comes to about 9 to 10 ms GPU. Only with C3 or C4 too does it approach 8.33.

HOW A BUILDER PROVES EACH
1. Add bench switches in the earlier round's pattern (dxAb plus dxReg text swaps on the face's materials and its two room clones, DX_OLD = the old text): for example dive.lobmito (3x3|2x2), dive.warp0 and dive.octbreak for S1 to S3, and numeric ones for C1 and C2.
2. Harness pixel difference at every band's seconds, plus look=up and look=back:
   - S2 and S3: 0 px.
   - S1: 0 px except at most 1/255 at s 135 to 137.
   - S3 also over the body, liver, cell, nucleus and chromatin seconds.
   My scripts do this on copies of the materials: /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-lob/variants3.mjs (with SET=b), using the harness bundle /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-lob/bundle.js.
3. One A/B job at s 139 and s 150, still, ABBA, 2 rounds. One step for each of S1, S2 and S3 separately, then all three.
   - Read GPU busy x ms, not frame ms: the frame is quantised at 16.6 ms near vsync, so a saving below about 4 ms may show mostly as fewer missed refreshes a second.
   - Then a whole-story run of the dive (`node tools/bench/bench.mjs whole dive`), as CLAUDE.md asks after a change to a story's look.

=== 5. JOBS I SENT ===
One job: 20261203-105055-5kex, a peek with no A/B, on v270 ae5c01fa. It read headLow false and fmN at s 133, 139, 145 and 150; uPxl 439, 1113.7, 2634.5, 5199.7; uPx 316.8; viewH 1760; R 0.36; head (0, 1.944, 3.333); lod (0.8, 2.8); coreR 6.667; plane 0.4; octHi 40. This settles that the harness probe's numbers are the headset's. I sent no A/B job: the existing switches cannot isolate the painted mitochondria or dlWarp.

=== 6. WHAT I COULD NOT SETTLE FROM THE CODE ===
- Headset ms for S1, S2 and S3 one by one. Only ranges: the software overstates dive.lod's savings by 1.7 to 3.4 times. S2 is the least certain.
- How much the Quest's wave divergence between sinusoid and cell pixels adds; both branches run in waves that mix them.
- The 3.6 ms floor with everything off (10 to 11 draws, 0.4k triangles, 43 % busy): shell layers, clears and MSAA resolve are my guess, not measured.
- Anything in motion, other headset poses (the harness looks only at -17.7 degrees), and whether a wearer notices C1 to C4.

Files (all in /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/dive-lob/):
- notes.md (my lines from 10:40 on)
- probe.mjs, probe.out
- variants.mjs, variants2.mjs, variants3.mjs
- variants139.out, variants-all.out, variants2.out, exact.out, exact3.out
- plans/mkpeek.mjs, plans/peek.json, peek.out
- bundle.js (the harness build, written outside the tree with --out)
