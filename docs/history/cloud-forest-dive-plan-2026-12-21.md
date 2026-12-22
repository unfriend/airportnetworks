# All the way in at the Cloud Forest fidelity: the plan (21 December 2026)

This is a read-only plan for a new story that tells *All the way in* (`dive`) again at the fidelity of Robin Witzner's *Cloud Forest* vivarium (the Cloud Forest test scene, plan row CF). It was written before the owner wore the picnic (*On the blanket*, `packages/picnic`), and it keeps that worn check as the gate before the large build. The owner chose *Plan the whole story* by dialog at about 19:00 UTC on 21 December 2026. The first option offered, and the recommended one, was *Wear the picnic first*. A workflow made the plan:
- three Sonnet readers: the dive today; what the picnic proved and cost; the engine, rules and budgets;
- three Opus planners: faithful, budget first, and a slice first;
- a Sonnet judge;
- this Opus merge.

Nothing was changed, built, pushed or measured. The readers' sources are cited in place. "Est." marks an estimate. "Inferred" marks my own reading or arithmetic.

**Abbreviations used below:**
- **HR n**: `docs/headset-runs.md`, part n.
- **HR-8Dec**: `docs/headset-runs-2026-12-08.md`, about lines 896 to 913 (the whole-story run at v335).
- **DL**: `docs/dive-look/README.md`.
- **STUDY**: `docs/history/cloud-forest-study-2026-12-20.md`.
- **DESIGN**: `docs/history/cloud-forest-picnic-design-2026-12-20.md`.
- **DSPEC**: `packages/dive/src/SPEC.md`.
- **PR**: `packages/picnic/README.md`.
- **CF**: `docs/plan.md:53`.

All frame figures are from q3x (the Quest 3), in AR, on three.js r187, unless said otherwise. Times in this plan are in story seconds, which is the bench's clock (`tools/bench/SPEC.md:226`). DL counts seconds of the recording instead, which runs at 1.1 times story time (DL:174, "recording s 30").

## 1. Owner summary

**What it is.**
- A new story in Experiments beside `dive`, which stays as it is (*Experiments, beside it*; *Our own rewrite*). Its working key is `dive2`; you name it at release.
- It is the same fall from the whole Earth into the start of the albumin gene in one liver cell. The twelve chapters, the fixed point and the scale on screen stay the same.
- It keeps dive's 603 words and recording at first: 232.5 s of story, 4:15 of recording.
- It keeps dive's *Around you* headset frame. That frame is not life size: the content sits 1.2 m ahead of and 0.7 m below where your head was (DSPEC 12a).
- From the park inwards, each level is redrawn the picnic's way: modelled forms with baked light, the tone curve and world-space glints.
- The Earth, the river and the city get the tone curve, glints and a noise texture only.
- The credit line reads: "follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code copied" (PR).
- It plays full length from the first build. It starts as a copy of dive, and each redrawn scene replaces dive's own, so every stop leaves a whole story.

**Eight scenes over the twelve chapters:** the Earth and the river · the city · the park and the person · skin to liver · lobules to cells · inside one cell · nucleus to chromatin · the double helix.

**What the evidence says.**
- In the picnic's far-park test on q3x (one test, HR127), the cost seems to lie in covering the eye, not in triangles. Cutting 9.4k triangles saved 0.008 ms (within the spread). Covering about 40 % of each eye costs about 0.62 ms before any shading (that figure is itself inferred from two points).
- The picnic draws 155k triangles of geometry with baked light and holds 90 Hz at 65 % GPU (HR122).
- Dive's heaviest band in AR, in the runs of v335 and v398, is **the liver**: 12.24 ms at 120 Hz, GPU 96 %, 29.8 missed a second (HR120). That is longer than a whole 90 Hz frame (11.11 ms).
- The nucleus (11.66 ms) and chromatin (10.99 ms) follow (v335, HR-8Dec).

**Stages and stops.**
- **0, the gate:** you wear the picnic. This gates stage 3 onwards. Until then, only measuring and cheap tests run.
- **1:** dive is measured afresh at 90 Hz, in AR and in VR, band by band. Nothing is built.
- **2:** the copy of dive, with a noise-texture test and a fill probe; glass and size tests in the picnic. **Stop A:** numbers and pictures; you choose go, go with cuts, or stop.
- **3:** the picnic's look is copied in.
- **4:** the scenes, built in order of risk:
  - the park and the person, then skin to liver (**Stop B: you wear this slice beside dive**);
  - nucleus to chromatin (**Stop C**);
  - lobules, cells and one cell;
  - the Earth, the river and the city;
  - the helix.
- **5:** narration, and release to `dev`.
- **6:** you wear the whole story, then one fix round.

**Cost.**
- Agent tokens for the whole plan: **about 18M said, 36 to 51M likely.**
- To Stop A: 2.5M said, 5 to 7M likely. To Stop B: 8.3M said, 17 to 24M likely.
- Calendar: **about 3.5 to 5 weeks.** It is set by your stops, by about 13 to 15 hours of q3x bench time (est.) and by the usage limits.
- The main conversation's own tokens are not counted, as in CF. Section 6 gives a rough estimate.

**Your decisions now** (section 8):
1. when the build starts;
2. which person the zoom falls towards;
3. which scales get the modelled look;
4. what VR shows at the tissue scales;
5. what happens to a scene that misses 90 Hz.

**Later, from measurements:** whether the noise texture also goes into dive (at Stop A), and whether the look becomes engine parts for other stories (after release).

**Decided in this plan unless you say otherwise:**
- *Around you* only. Dive's *In a ball* is not offered, so no scene is lit and measured twice.
- Dive's words first.
- The look copied into the package now; engine parts later.
- One data file per scene group.

## 2. Scene by scene

**Dive today, read correctly.** The three plans disagreed on several readings. These are the ones that stand, from the judge's checks and mine:
- **The weakest chapter at v398 is the liver.** The run's "weakest chapter 6 (107 s on): 12.24 ms, GPU 96 %" (`docs/headset-runs.md:847`) counts chapters from 1 (`tools/bench/SPEC.md:1303`). Chapter 6 is the liver (story 93 to 109.5 s), not the lobules.
- **No band is under the 120 Hz frame time (8.33 ms) today, on the one whole-story run at v335.** Six bands miss 120 Hz in AR: liver 11.74 ms (299 missed), nucleus 11.66, chromatin 10.99, city 10.25, skin 10.01, river 9.78. The other six run at 8.4 to 9.1 ms, just over 8.33 ms, so none of them is under it either (HR-8Dec). Dive has not been run again band by band since.
- **The bad lobule figures are VR readings.** The 12 to 16 ms figures and "8.33 ms is not in reach" (DL:251-257, 329-330) come from VR on 3 to 4 December, with the tissue rooms drawn. That was before v329 took the rooms out of AR. In AR at v335 the lobules ran at 8.4 to 9.1 ms.
- **The 3.6 ms needs remeasuring.** "About 3.6 ms not the dive's" (DL:252-253) is a VR reading from before r187, which costs 0.6 to 0.8 ms more (STUDY:167). Every "story share" below rests on it until stage 1 measures it again.
- **GPU % does not carry across refresh rates.** Dive's picnic moment read 83.8 % at 120 Hz (about 7.0 ms) and 85.3 % at 90 Hz (about 9.5 ms). The picnic stays near 7 ms at every rate (HR120, HR122). The likely cause is the headset's GPU clock (inferred). Verdicts are therefore read from missed frames and p95.
- **The picnic's 90 Hz figure.** It is 65 % GPU after stage B and its fix round (HR122). The 59 to 61 % figure was stage A.
- **Two figures the judge doubted are in the sources:**
  - cells at 11.35 ms in VR (DL:284-285, the whole run of 3 December after the savings);
  - about 0.15 ms for 140 operations a pixel over 40 % of the eye (HR127, `docs/headset-runs.md:246-250`: 170 operations against 30, 9.7 % against 7.9 % at 120 Hz).
- **The 3.4 ms room cost is one room only:** the lobule room at recording s 139 (DL:255). The other rooms were never measured on their own.

**Columns in the table:**
- **Budget:** triangles per eye / draws / programs drawn / share of each eye covered in AR (VR adds the medium; est.).
- **Effort:** includes each scene's review, fix round and q3x runs.
- **Today:** dive's mean frame time at 120 Hz in AR. It is a frame time, not a cost at 90 Hz.

| # | Scene; replaces (dive chapter, story s) | Scale (Z; width) | Shown | Techniques | Reuse | Budget | Target | Expected q3x cost, basis | Risk (rank) | Effort, said / likely |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Earth and river; `earth`, `river`, 0 to 33.5 | 7.3 to 4.6; 20,000 to 40 km | Dusk globe and airport lights; Europe, the Alps' arc, the Danube, Lake Neusiedl | Tone curve; sun glint on the ocean and the Danube (picnic); a tiling noise texture in place of `diveOctave`'s hashes (new); halo sprites | dive `globe.js`, the region set, `geodata.js`; lbi `web.js` (as dive takes it) | ≤40k / ≤14 / ≤8; globe 15-50 %, ground 50-75 % | 90 Hz | Holds 90 Hz with room (est.). Today 8.4-9.1 ms and 9.78 ms. Tone and glint +0.35 ms (HR120: 0.17 and 0.17). Noise about −0.7 ms in the river (the octave cut, DL:175) | Low (7) | 0.5 / 1.0-1.5M |
| 2 | City; `city`, 33.5 to 51 | 4.6 to 3.0; 40 km to 1 km | Vienna, drawn after its shape, at dusk: blocks, windows, river, canal, ring road, cloud shadows | Warm key light and cool fill (the picnic's light model); tone curve; noise texture; roofs lit at their vertices; halos | dive `city.js` | ≤60k / ≤16 / ≤8; ground 50-75 % plus blocks | 90 Hz | At risk. Today 10.25 ms, limited by the GPU. Holds 90 Hz only if the noise texture saves ≥0.8 ms (inferred; the study asks ≥0.8 ms in the city, STUDY:185; the octave cut saved 1.87 ms here, DL:175). Look +0.4 ms (est.) | Medium-high (3) | 0.7 / 1.4-2.0M |
| 3 | Park and person; `park`, 51 to 73.5 | 3.0 to 0.3; 1 km to 2 m | Park, trees, the Ferris wheel (65 m), generic people; then the blanket, the grass and the person | The picnic's person, blanket, things, swaying grass and near trees, baked occlusion and contact maps, tone curve, glints. Far trees as dive's points, then instanced low-poly with baked light. A life-span table for each hero (new) | The picnic's generator, `look.js`, `meadow.js`, `person.js`, `rug.js`; dive `park.js`, `picnic.js` (the wheel, the people) | ≤160k / ≤20 / ≤12; ground 50-75 %, far park 20-40 %, person ≤30 % | 90 Hz | Holds 90 Hz (est.: 70-85 % GPU). The picnic alone runs at 65 % at 90 Hz, its far park included (0.66-0.76 ms, HR128; HR122). Dive's own moment: 85 % with 47k triangles (HR120) | Medium (4) | 2.2 / 4.4-6.0M |
| 4 | Skin to liver; `skin`, `liver`, 73.5 to 109.5 | 0.3 to −2.0; 2 m to 1 cm | The person passes life size (about s 80, inferred). The skin turns to glass with a rim; the organs show; the wall is cut as a carved block; the liver's glossy capsule, with a honeycomb under it | The picnic's skin as fresnel glass (one blended layer); organs as baked models (the picnic's generator); a carved block with occlusion between organs (the vivarium's idea, rewritten); a glint on the capsule; one noise lookup | The picnic's person and generator; dive `body.js`, `liver.js` (clock, tiers, section plane, glass ramp); micro's organ places as reference | ≤160k / ≤24 / ≤12; glass 40-100 %, organs 20-60 %, cut floor 50-75 % | 90 Hz | Misses 90 Hz today (inferred): the liver's 12.24 ms at GPU 96 % (HR120) is already over 11.11 ms, before any glass. The scene must take ≥2 ms out of the painted cut face (est.). Stage 2b tests the glass first: mark ≤1.5 ms | **Highest (1)** | 3.0 / 6.0-8.5M |
| 5 | Lobules to cells; `lobules`, `cells`, 109.5 to 145.5 | −2.0 to −4.5; 1 cm to 32 µm | The honeycomb (the textbook's hexagon), portal triads, the central vein, plates of cells, red cells in single file, a Kupffer cell; our cell is chosen | Plates as instanced rounded bricks with baked occlusion; sinusoids as tubes (a new tube builder); red cells as opaque particles placed by time alone (the vivarium's brook idea, rewritten) | dive `lobule.js`'s lattice function (it places our cell; test D) | ≤110k / ≤20 / ≤10; floor 50-75 % | 90 Hz | AR: today 8.4-9.1 ms, so there is room at 90 Hz (est.). VR, with rooms: floor 9.3 ms plus room 3.4 ms at recording s 139 (DL:255); cells 11.35 ms (DL:285) | Medium in AR, high in VR (5) | 1.5 / 3.0-4.2M |
| 6 | Inside one cell; `cell`, 145.5 to 163.5 | −4.5 to −5.3; 32 µm to 5 µm | Well over a thousand glossy mitochondria, rough ER, glycogen, lipid droplets; the nucleus ahead, with its pores | Instanced capsules with glints and baked occlusion; ER sheets with a tile bump; droplets as opaque glossy beads (the vivarium's, rewritten) | dive `cell.js`, `DPAL`; the cells' fade-in (`dive.mitoin`) | ≤120k / ≤20 / ≤8; organelles 30-60 % plus the cut 50-75 % | 90 Hz | Holds 90 Hz (est.). Today 8.4-9.1 ms in AR; 11-12 ms in VR from recording s 140 (DL:329-333). Look +0.5 ms (HR122) | Low-medium (6) | 1.0 / 2.0-2.8M |
| 7 | Nucleus to chromatin; `nucleus`, `chromatin`, 163.5 to 208 | −5.3 to −7.7; 5 µm to 20 nm | The envelope cut open, pores edge-on, 46 territories, chromosome 4 lit, the limit of light, a tangle of nucleosomes, the bare stretch being read | Pores as instanced hero rings; territories as small opaque instances, if the soft clouds prove to be the cost; nucleosomes as lacquered spools with baked occlusion; noise in the nucleoplasm; a grade change at the limit of light | dive `nucleus.js`, `chromatin.js`; zoom's constants by `uses` (as dive takes them) | ≤120k / ≤24 / ≤10; ≤40k points, ≤10k segments; envelope 50-75 %, clouds up to 100 % | 90 Hz | At the 90 Hz line (inferred). Today 11.66 ms and 10.99 ms; the slowest slice was 13.3 ms at recording s 207 (DL:333). The suspect is the clouds' overdraw, unmeasured; stage 1 splits it out | High (2) | 2.5 / 5.0-7.0M |
| 8 | Helix; `helix`, 208 to 232.5, then explore | −7.7 to −8.4; 20 nm to 4 nm | Lacquered backbones, grooves, rungs in the real letters (TATA box, then ATG), a few ions; the end | Tubes with glints; instanced rungs; ions as particles placed by time; baked occlusion in the grooves | dive `helix.js`, `ALB_EXONS` (Ensembl 116) | ≤60k / ≤18 / ≤6; tube 20-40 % | 90 Hz | Holds 90 Hz (est.). Today 8.4-9.1 ms; explore 17 draws, 37.6k triangles (`tools/bench/budgets/quest-3.json`, v313) | Low (8) | 0.8 / 1.6-2.2M |

The scenes sum to 12.2M said and 24.4 to 34.2M likely; the stage overheads in section 6 make up the rest.

Caps for the whole story:
- about 80 programs, all warmed at load (est.; dive has 61 to 66);
- at most 28 draws a frame (DSPEC 7);
- at most one see-through layer over any large area.

**1. Earth and river.**
- **Look:** the globe is about 0.46 m across at first (inferred: 20,000 km on the 0.72 m view at the focus, DSPEC 12a). The sun's glint lies on the Atlantic and moves with the content, never with your head. Europe's lights glow. Then the Alps' arc, and the Danube catching the low sun.
- **Hard:** the globe hands over to the region's ground "within 1 px" at Z 5.95 (`globe.js:24`), so both sides must read the same noise texture and tone.
- **Hard:** dive's single frame of about 30 ms at Z 6.0 (dive README, Status) is unexplained. It comes across with the code unless stage 1 finds its cause.
- Natural Earth stays the only source, as derived numbers.

**2. The city.**
- **Look:** a warm city at dusk, with lit roofs, dark feet, warm windows, halos on the lights and the canal's sheen.
- **Hard:** it is limited by the GPU now, and its ground covers half the view or more, so the noise texture decides it. If stage 2a saves less than 0.5 ms, the city keeps dive's look and adds the tone curve only.
- **Hard:** up to 3,000 blocks (two rings of 1,500) may shimmer at the roof edges.
- It stays "drawn after Vienna, not a map".

**3. The park and the person.**
- **Look:** from 1 km up, lawns, and trees as points, then low-poly, then the picnic's back-lit crowns near the blanket. The wheel grows from lines to a mesh. People are points, then instances. Then the blanket, the grass and the person.
- **Hard: the scale.**
  - The person is about 0.19 m long at the swap from park ground to blanket (Z 0.8, about s 69), and 0.6 m long at Z 0.3. They lie on a ground at about table height (inferred).
  - The picnic proved its look only at life size, on the real floor. Stage 2b's size sweep tests it at these sizes first.
- **Hard:** each hero needs a life-span table, and every detail swap must pass dive's pop sweep (test I) and tier swaps (test J).
- **Hard:** the swap from dive's painted ground to the picnic's meshed ground at Z 0.8 must not draw two grounds over the whole view.
- The picnic's data are generated into dive2's own folder, not read from the test package.

**4. Skin to liver.**
- **Look:**
  - the person passes life size about 1.2 m ahead, below your eyes, in warm skin light;
  - the skin turns to clear glass with a bright rim, and the organs glisten;
  - the section comes down through fat lobules and muscle bundles with real thickness;
  - the liver's capsule is glossy, so "smooth and glossy" becomes literally true.
- **Hard: everything at once, in the slowest band.** One see-through layer over up to the whole eye, organs behind it, a cut face over half the view, and the carved block, which has never been measured (STUDY section 4).
- **Rules:**
  - the person's shirt, face and hands are question 2;
  - a fade by Z is allowed, but a fade by how close your head is is not (AGENTS.md, "A free head");
  - the honeycomb must stay the lobules' own lattice, "so the hand-over is not seen" (`lobule.js` header).
- **If it fails, simplify in this order:** drop the dome patch and the fat's sines; light the wall layers at the vertices; glass on the skin only; fewer organs behind it.

**5. Lobules to cells.**
- **Look:** plates of rounded cells with soft contact shadow, a central vein, red cells streaming through tubes in single file, a Kupffer cell, then our cell.
- **Hard:** one painted pattern, worked out per pixel, becomes thousands of instances. It needs a life-span table from lattice to instances to single cells.
- **Hard:** the red cells must be a pure function of time, so seeking stays exact.
- **Hard:** in VR, a room round you costs about 3.4 ms (question 4).

**6. Inside one cell.**
- **Look:** a dense, glossy field of organelles with occlusion baked between neighbours. It is the closest match to the vivarium's lacquered forms.
- **Hard:** about 1,700 instances (Alberts' figure, in FACTS) shimmering in stereo, untested.
- **Hard:** the membrane passes over you.
- **Hard:** the see-through nucleus, which the study refuted as a tool for the whole view, appears only at a distance and only after a test.
- "Colours are ours" stays in the small print.

**7. Nucleus to chromatin.**
- **Look:** an envelope dome with glinting eight-fold pores, and territories that grow grain. Lacquered nucleosome spools sit on a loose tangle, each wrapped not quite twice. At about 200 nm a deliberate grade change says that the colours are ours from here on.
- **Hard:** the band is at the 90 Hz line already.
- **Hard:** 37.5k soft points with overdraw.
- **Hard:** dive's four open tier-blend reds and the envelope's opening come with the code (dive README, Status).
- **Rules:**
  - the clouds keep fading by depth from the seat (`uDSeat`), never by the live head;
  - only a few hundred spools near the focus get the full model;
  - never a 30 nm fibre shown as life.

**8. The helix.**
- **Look:** lacquered backbones with glints, and rungs coloured by the real letters. Ions are small particles that move with time (illustrative).
- **Hard:** little, apart from the hand-over from the painted tube.
- Explore must hold each band's mark at any Z.

## 3. The transitions between scales, and the shared look

**The frame: dive's, not life size.** dive2 keeps dive's *Around you*:
- `life: false`;
- the content placed by `xrPlaceLife`, 1.2 m ahead and 0.7 m below the eyes;
- a clear dome room, and the far sphere at 12 m (DSPEC 12a);
- the grip moving the content as in dive (the smoke block's anchored step: the panel alone only when `life: true`).

A life-size room fits only one moment of the 15.7 decades, so the picnic's life-size placement and panel files (`e5_xr.js`, `e6_panels.js`) are not used. All three plans assumed this. It is stated here because it decides every distance below.

**The spine stays dive's** (DSPEC 1, 3, 4, 11; STUDY section 4):
- Z is a pure function of time;
- the float64 chain about one fixed point, the albumin base pair;
- tiers by size on screen, with blends 0.3 decades wide;
- containment (test D);
- each level a speck before it fills the view;
- no hand-over, and no fade to black;
- the scale drawn every frame;
- nothing built after load.

The zoom starter is not used: it hands over between two levels (`tools/engine/SPEC.md:3549-3811`). Dive's sets are **copied**, not taken by `uses` lines. Nothing takes dive's sets today, and they lean on dive's own engine files (reader 1, section 4), so the `uses` route is untried.

**A life-span table for each hero, written before its scene is built** (STUDY section 4).
- **What it records:** for each model, the Z where it enters as a speck, becomes instances, becomes the full mesh, and leaves (cut by the plane or the room, or carried past the far sphere), with its detail at each stage. Every hero leaves before anything comes within 0.35 m of the seat.
- **How the meshes agree:**
  - coarser versions are cut from the same mesh by the generator's quadric decimation (`packages/picnic/src/data/qem.mjs`), so each finer version passes through the coarser one's shape;
  - the baked shading travels with the mesh into every version;
  - a baked mesh holds detail over about 1.5 decades (est.). Beyond that, a finer patch is drawn near the focus, as with dive's dome patch.
- **How it is tested:** each row of the table becomes rows in dive2's own tests: I (pops), J (tier swaps) and K (nothing within 0.35 m). There is also a **new seek test per hero**. Playing to a story second, seeking forward to it and seeking back to it must give the same uniforms, instance counts, draw ranges and visibility. This widens the picnic's "two updates at one t" check (AGENTS.md: "A set's update depends only on its params and the time").

**Four kinds of transition, each built once and reused** (from the slice-first plan):
1. **Ground over ground** (Earth, region, city, park, blanket): the 1 px swap and the 0.6-decade colour hand-over (`city.js` header), with the noise texture and the tone curve on both sides. Built in 4a.
2. **Through a surface** (skin, liver capsule, cell membrane, nuclear envelope): the shell sweeps outwards with a cut, and one see-through layer with a rim (DSPEC 12a). The cut now shows carved geometry. Built in 4b, reused in 4c and 4d.
3. **Into a field of many** (trees, grass, plates, mitochondria, nucleosomes): points, then instances, then heroes. The count follows size on screen from the seat (`diveSeatPx`), and instances are stored shuffled, like the picnic's grass. Built in 4a.
4. **Past the limit of light:** a grade change as a function of Z, under "colours are ours". Built in 4c.

**The hand-overs most at risk.** The story seconds are inferred from `DIVE_BANDS`, assuming a constant rate within each band.

| Hand-over | Where |
|---|---|
| Globe to region | Z 5.95, about s 20.5 |
| City ground to park ground | Z 2.3, about s 57 |
| Park ground to blanket | Z 0.8, about s 69 |
| The person, from speck to full model and past life size | s 69 to 80 |
| Skin to glass | inside the skin band |
| Skin to liver | s 93; dive's worst slice (recording s 102, DL:333) |
| The liver's honeycomb to the lobules' lattice | from s 109.5 |
| Painted plates to instanced bricks | new, and the hardest |
| The hole in the lobule's face to our cell | s 145.5 |
| Territories to chromatin grain | about s 185 to 188; dive's slice at recording s 207 |
| The painted tube to the 3D helix | s 208 |

The middle second of each hand-over is an A/B second, next to the band's own middle (section 5). Each scene's builder fixes dive's open reds in that scene: four tier blends of about 0.3 decades, and the section plane's opening at the skin, capsule, membrane and envelope.

**Seams where old and new scenes meet.**
- The tone curve's strength is a function of Z. It fades to 0 over 0.3 to 0.6 decades towards any side still drawn by dive's sets (est.), so old look meets old look.
- Dive's shared lit chunk `DIVE_LIT` (defined at `dive.js:608`) is used only by `helix.js:128` and `nucleus.js:108`, so the tone cannot leak into the old bands through it.
- **Light:** the outdoor scenes have the evening sun in the content frame (dive's dusk, the picnic's 21-degree sun). Inside the body there is a studio key and fill light. The two blend by Z over about half a decade around the skin (est.), and never follow your head.

**The shared look: copy now, engine parts later.** All three plans agreed on this. An engine part changes `engine.js`, which is a shell file. That means a new `VERSION`, `release.mjs`, `whatsnew.json`, the contract and `all.mjs` (reader 3, section 3). Twelve scales will also retune the chunks, so they stay in the package while it is built.

| The picnic's part (`packages/picnic/src/`) | Now | Later (optional, your word) | Cost |
|---|---|---|---|
| The `sets/look.js` shading chunks (tone into sRGB, world reflection, per-eye glint, wrap, transmission, sky-and-ground light, noise lookups, tile bump) and `plMat` | Copied into dive2's own look set in stage 3; the light made a function of Z | An `@look` group in `tools/engine/`, with its own floor (`PART_FLOOR`), `NEEDS_DECL` entries and a pinned check in `test-groups.mjs`. It reaches only the stories that name it | Now: inside stage 3. Later: 1.2M said, 2.4-3.5M likely (stage 7) |
| The switch reader (`PLOOK.tick` through `HOST.bench.ab`) | Copied, with the switches renamed `dive2.*` | Goes with the look | Small |
| The load-job slicer (`PLOOK.jobMs`) and the `scene.bin` reader | Copied (the reader ships in `main.js`) | The reader goes with the look. The slicer is not shared: changing `BUILD` or `buildTurn` reaches the muscle, endo, PET, micro, ovary, topo and zoom-starter stories (reader 3) | — |
| The generator (shapes, surface nets, `qem.mjs`, BVH bakes, packing) | Moved to `tools/` in stage 3 for both packages. It is Node only, so no `VERSION`. Check: the picnic's `scene.bin` comes out byte-identical and its `test-data.mjs` passes | — | 0.3M said, 0.6-0.8M likely, inside stage 3 |
| The tiling noise texture | Built in stage 2a as a dive2 switch | Offered to dive, with pictures first (STUDY decision 8) | Inside stage 2a |

The price is two copies of the look chunks (the picnic and dive2) and two copies of dive's engine parts (dive and dive2) until stage 7 (STUDY risk 5). The cost is small while dive and the picnic stay frozen.

## 4. Narration

- **Keep dive's words and recording first.**
  - 603 words in twelve chapters (`DIVE_SAY`, `packages/dive/src/engine/e3_story.js:48-75`), cues in `DIVE_CUES` (:78-81), and the timing map in `NARRATION_SYNC` (:11-24). 232.5 s of story; 255.75 s recorded.
  - Stage 2a copies `audio/narration.mp3` and the map unchanged. dive2 then shows the same Z at the same second as dive, so every picture and every run compares second for second.
- **The words fix the pictures.** Lines point at things at fixed seconds: "That arc of mountains is the Alps", "the old Ferris wheel", "smooth and glossy", "red blood cells squeeze past in single file", "its surface dotted with pores", "beads". Each life-span table must show the thing when its line names it.
- **Read at Stop B, rewritten once in stage 5.**
  - At Stop B the main conversation reads the slice's three chapters (park, skin, liver: 146 words) against the new pictures and notes the rewrites.
  - It writes them all in one pass in stage 5, so the voice is rendered once and Z(t) moves once.
  - Lines I would flag: the person (sunglasses, the sun; question 2), the glass skin and the carved wall, "glossy" now visible, the glossy mitochondria, the lacquered helix.
  - Only the main conversation writes narration (CLAUDE.md). The style is one speaker, "we" and "you", one running image (`tools/voice/README.md`, "The script").
  - Dive's FACTS, small print and hedges stay. The science stays dive's: albumin, the liver.
- **Length:** within about ±5 % of 232.5 s of story. The rate then stays inside dive's comfort band of 0.03 to 0.15 decades a second (DSPEC 1). A longer change moves Z(t) and means repeating the whole-story runs.
- **The voice:**
  1. Run `node tools/voice/narrate.mjs dive2` (Kokoro `af_heart`; set up `~/kokoro` on the cloud machine if it is missing).
  2. Then run `node tools/voice/check.mjs dive2`. On dive this check reports 12 failures, because dive has no per-chapter stops (reader 1, section 6). Stage 2a therefore gives the check a mode for a story without stops, since the copied recording needs it from then on.
  3. Report the recording as unheard.
- **The panel:**
  - Dive's points and every hedge (DSPEC 9).
  - The credit line, in the last chapter's small print.
  - "The modelled organs, layers and cells are illustrative."
  - If question 2 keeps a face: "a made-up person: no real likeness", in place of dive's "never a face" (DSPEC:304).

## 5. Frame time and measurement

**The cover model** (from the budget-first plan; stage 2a calibrates it).
- **Covering cost:** covering 40 % of each eye costs about 0.62 ms with no shading (HR127, a straight line through two points). An opaque layer over the whole eye therefore costs about 1.5 ms (inferred).
- **Shading cost:** 140 operations a pixel over that 40 % cost about 0.15 ms (`docs/headset-runs.md:246-250`). That is about 0.0027 ms per operation over a whole eye (inferred).
- **Cross-check:** a floor of 2,200 operations a pixel would cost about 7.4 ms (5.9 ms of shading plus the 1.5 ms of covering; inferred), against the 9.3 ms measured in VR (DL:251-256). The same order of size.
- **The story's share at 90 Hz:** about 6.4 ms. That is 90 % of 11.11 ms, less the 3.6 ms that is not the story's (a VR figure from before r187; stage 1 measures it again).

So three rules:
1. Fidelity comes from geometry and baked light, not from long shaders.
2. No surface over about 30 % of an eye runs more than about 400 operations a pixel (est.).
3. At most two layers over any large area, and at most one of them see-through.

**Marks.** These are the picnic's pass marks (DESIGN:317 onwards), read on q3x in AR and written down before each run.
- **Fixed view at 90 Hz:** at most 4 missed in 900; p95 at most 12.1 ms; GPU busy at most 90 %.
- **Near view:** at most 10 missed in 900.
- **Whole story at 90 Hz:** every 5 s slice at most 1 % missed, and no frame over 25 ms after the first 2 s. The engine's chapter-card frames are named apart, not excused (0.014 missed a second at real chapter changes, HR126).
- **Each new feature:** at most 5 % GPU at 90 Hz (about 0.55 ms). A declared layer over the whole view has its own mark (table below).
- **Look against plain:** at most 1.0 ms at the fixed view and 1.5 ms near, per scene.
- **At 72 Hz** (only where question 5 lets a scene settle there): every slice at most 1 % missed; p95 at most 15.0 ms (est., by analogy with 90 Hz); GPU at most 90 %.
- **Explore:** each band's mark, at rest, at that band's Z. Explore walks at most 0.6 decades a second, so it crosses every band. The budget job's explore row is read against dive's (17 draws, 37.6k triangles, `tools/bench/budgets/quest-3.json`).

**Load, data and programs** (a gap the judge found; all estimates unless cited).
- **Data files:** one per scene group (`data/<scene>.bin`), each at most 4 MB (the picnic's cap, PR Budgets), at most 12 MB in all. That is the picnic's whole scene file of 3.57 MB (person and park; PR Budgets) for the park scene, 2 to 4 MB for the wall and liver bakes, and small meshes for the instanced rest. All far under the 16 MB file and 64 MB folder caps.
- **Loading:** every file is fetched and parsed at load, in slices of at most 60 ms (the copied slicer). Nothing is built after load (DSPEC 11).
- **Programs:**
  - every program is compiled at load, with each level's materials warmed through `PRIME.warm`;
  - geometry and textures are primed one per frame during chapter 1, as dive does (`tools/engine/e2_scene.js:64-125`; `primeStep` acts only when the last frame took at most 20 ms);
  - about 80 programs at 1 to 13 ms each to link on a Quest makes 0.1 to 1.0 s of link time, inside the build mark.
- **Build at most 3.0 s on q3x.** Dive builds in 2.9 s and loads in 3.4 s (HR120).
  - Stories that took more than about 1.2 s to build once began chapter 2 at 72 Hz (`docs/agents/shell.md:1474-1480`).
  - The fix for that (a seek's first 2.5 s, or up to 6 s while sets build, is not judged; :1528-1530) is untested on a headset. Stage 1's run with the automatic quality on reads it for dive first.
- **Uploads:** at most dive's 139 MB in a run (quest-3.json, v313). Texture memory at most 8 MB per scene group and 24 MB in all. Nothing uploaded on first showing.

**Where each scene is read** (story seconds):

| Scene | Band A/B seconds | Hand-over seconds | Mark for a layer over the whole view | Story's share at 90 Hz (est.) |
|---|---|---|---|---|
| Earth and river | 10, 27 | 20.5 | ground ≤1.5 ms | ≤4.5 ms |
| City | 40, 47 | 34 | ground and blocks ≤2.5 ms | ≤5.5 ms |
| Park and person | 55, 69.5 (dive's moment, HR120), 73 | 57, 69 | far park ≤0.8 ms (as accepted, HR128) | ≤5.5 ms |
| Skin to liver | 80, 90, 100, 107 | 80, 93 | glass ≤1.5 ms (stage 2b) | ≤6.4 ms |
| Lobules to cells | 119, 126 (DL's recording s 139), 136, 142 | 110, 145.5 | floor ≤2.0 ms; VR as question 4 decides | ≤5.5 ms |
| Inside one cell | 150, 160 | 145.5 | cut and glass ≤2.0 ms | ≤5.5 ms |
| Nucleus to chromatin | 175, 195, 205 | 185, 188 | clouds and floor ≤2.5 ms | ≤6.4 ms |
| Helix and explore | 215, 225; explore at Z 7, −1.5 and −8.4 | 208 | — | ≤4.5 ms |

**The bench loop for each build stage** (`docs/agents/bench.md`; CLAUDE.md, "The headsets"):
1. Build; run `node --check`, the package's own tests (A to M with the new caps, plus the per-hero seek test) and `check.mjs --load`.
2. While q3x is idle in bench mode, push the package alone to `dev`. Only its fingerprint changes; no `VERSION`. Wait until `status` shows the new fingerprint and the headset asking again.
3. Run `budget dive2 --hs q3x`, then `--read` for each chapter and for explore, `--against` q3x's budget file. An OVER row is a finding.
4. Run `ab` on each new switch at the scene's band and hand-over seconds, at the fixed and the near view: two rounds at 120 Hz for the cost, then a null A/B `--with hz=90` for the verdict and the noise floor.
5. Run `whole dive2 --with hz=90` in AR; once more at 120 Hz; and once as the VR picture (`dive2.asvr 1`). Run `hz=72` only for a scene that question 5 lets settle there. Each runs in the background, with an until-loop that ends only after two quiet checks.
6. Once in stage 4b and once before release, run a whole story `--with hz=90,auto=true`. That is the users' defaults, with the automatic quality in charge (`tools/bench/SPEC.md` section 6.4, lines 328-335). Count the steps down to 72 Hz and the late frames before each.
7. Take `devshot` pictures of dive and dive2 at the same seconds, side by side, 1024 px, left eye.
8. Write a new headset-runs part, and bring it to you at the next stop.

**Rules for the loop:**
- One measuring agent at a time, and no builder runs a bench command meanwhile.
- One A/B round where an effect over 1 ms is expected.
- Numbers are compared only with q3x's own baseline. The Quest 2 is never a finding.
- **Bench time (est.):** about 2 minutes per A/B job and about 5 minutes per whole run (HR128, extrapolated). That makes about 1.5 hours per build stage, 2 to 3 hours for stage 1, and about 13 to 15 hours in all.

**What each refresh rate is read for:**
- **120 Hz:** feature costs, because the differences are sharpest there (1 % is 0.083 ms), as the picnic did (HR120 to HR128). Also whether the Earth and the helix could hold 120 Hz, as information only: neither does today.
- **90 Hz:** the verdict for every scene, in AR and in VR.
- **72 Hz:** only for a scene that misses 90 Hz after one round of simplification and that question 5 lets settle there, and for VR's rooms if question 4 keeps them.
- GPU % is compared only within one rate.

## 6. Stages

Every stage leaves a story that can ship. That means:
- `build.mjs --check` passes;
- `check.mjs --load` passes (dive takes 54 to 65 s);
- the package's own tests pass;
- its smoke block passes (`node tools/smoke-all.mjs --blocks "dive2" -j 1 --logs <dir>`);
- the push tier passes;
- it plays full length, from the Earth to the helix and into explore;
- the narration is in sync.

| Stage | What is built or done | Exit test | Your decision | Tokens, said / likely | Calendar |
|---|---|---|---|---|---|
| 0. Gate: you wear the picnic | Nothing is built. A worn checklist drawn from HR121, HR122 and HR127: the face at life size and at 0.5 m; glints in stereo; shimmer; banding in the grass; the trees against the room; the sway; the panel's grip | Your verdict, by dialog | Go with this look / change the look first / stop. **Gates stage 3 onwards** | 0.1 / 0.2-0.3M | Your time, alongside 1 and 2 |
| 0b. Only if you choose "change the look first" | A fix round on the picnic's look (the person, the park, the shading chunks) before anything copies it | Your second wear | Go / stop | 1.2 / 2.4-3.5M | 2-4 days |
| 1. Dive measured afresh (STUDY experiment 0) | No build. One Sonnet measuring agent runs: `whole dive` at 90 Hz in AR twice; at 120 and 72 Hz once; at 90 Hz as the VR picture (`dive.asvr 1`); once with `auto=true`. A/B rounds of `dive.off` by level: t 40 (city); t 93 and 100 to 107 (`body`, `liver`, `faces`); t 126 in VR (`rooms`); t 175 (`nucleus`); t 205 (`chromatin`). Everything off once, to read what is not the story's, in AR and VR. A null A/B. A budget for each chapter and explore | A table of every band at 90 Hz in AR and VR, with each heavy band split by level; the 3.6 ms measured again | None; feeds stage 2 | 0.4 / 0.8-1.2M | ½ day; 2-3 h of bench |
| 2a. The copy and the noise test | dive2 as a copy of dive's `src` under the new key, with dive's recording and map; its tests with the new caps; the credit line; a `NO_CUES` entry; entries in the bench plans' skip lists (`after.json`, `dev.json`, as the picnic has); one room round made from the shared state (`autoEntry`); the voice check's mode for a story without stops. Two switches: the noise texture in the grounds and cut faces; a fill probe (an opaque layer over the whole eye at 0, 500 and 2,000 operations a pixel). An Opus builder, one review, one fix round | The copy equals dive within noise on q3x. The noise texture saves ≥0.8 ms at t 40 and ≥0.5 ms at t 100 (this plan's own figure), with the pictures equal, and ≥1.0 ms at t 126 in VR (STUDY:185 asks ≥1.0 ms at recording s 139 and ≥0.8 ms in the city). The probe lands within ±30 % of the cover model. If the noise saves under 0.5 ms, cut faces over the whole view give way to a dark medium plus carved geometry (STUDY:188) | — | 1.2 / 2.4-3.4M | 1½-2 days |
| 2b. Glass and size tests in the picnic | New switches in the picnic, off by default: the skin (and the shirt, for question 2) as glass with a rim, with a baked liver and ribs inside and a carved slab at the section; and a size sweep that scales the scene about a point 1.2 m ahead and 0.7 m below the eyes, to 0.1, 0.35 and 1 times (the person 0.2, 0.6 and 1.7 m; STUDY experiment 1). Near and inside views at 90 Hz, with pictures. An Opus builder, one review, one fix round | The glass adds ≤1.5 ms to the picnic at the near view; GPU ≤90 % at 90 Hz; no frame over 25 ms; no faceting or blobbing at either end of the sweep (STUDY:177-180) | **Stop A:** go / go with cuts / stop. Should the noise texture go into dive too? | 0.8 / 1.6-2.4M | 1½-2 days |
| 3. The look copied in | The picnic's shading chunks, readers and slicer copied; the generator moved to `tools/` | With the look off, the copy matches dive pixel for pixel; the picnic's `scene.bin` comes out byte-identical | — | 0.5 / 1.0-1.5M | 1 day |
| 4a. Park and person | Scene 3; the ground-over-ground and field-of-many transitions; one data file per scene group | The 90 Hz marks; tests I, J and K and the seek test; build ≤3.0 s; the whole story at 90 Hz | — | 2.2 / 4.4-6.0M | 2-3 days |
| 4b. Skin to liver | Scene 4; the through-a-surface transition; one whole run with `auto=true` | The 90 Hz marks at s 80 to 107; VR noted | **Stop B: you wear the slice (park, skin, liver) beside the same minute of dive.** Continue / simplify / stop (dive2 stays a whole story either way) | 3.1 / 6.2-8.8M | 3-4 days, plus your wear |
| 4c. Nucleus to chromatin | Scene 7; the transition past the limit of light | Marks at s 175 to 205 | **Stop C:** continue / stop | 2.5 / 5.0-7.0M | 2-3 days |
| 4d. Lobules, cells, one cell | Scenes 5 and 6; the tube builder | Marks in AR; VR as question 4 decides | — | 2.5 / 5.0-7.0M | 2-3 days |
| 4e. Earth, river, city | Scenes 1 and 2, as question 3 decides | Marks at s 10 to 47 | — | 1.2 / 2.4-3.5M | 1-2 days |
| 4f. Helix and explore | Scene 8; explore's marks | Marks at s 208 to 232.5 and in explore | — | 0.8 / 1.6-2.2M | 1 day |
| 5. Narration and release | Line rewrites by the main conversation (its tokens not counted); the voice rendered; `check.mjs`; the credit; docs (the story table, `README.txt`, `docs/agents/stories.md`, `docs/narration-timings.txt`); smoke block, room round, audio suite; push tier; one whole run with `auto=true`; whole runs at 90 Hz in AR and VR; the skip entries taken out; release; logbook | All suites green; the voice check passes; the whole story within its marks | Release to `dev`, in Experiments | 1.8 / 3.6-5.0M | 2-3 days |
| 6. Worn, one fix round | You wear the whole story; one fix round follows | Your verdict | `main` when you say | 1.0 / 2.0-3.0M | 1-2 days, plus your time |
| **Total, stages 0 to 6 (without 0b and 7)** | | | | **18.1M / 36-51M** | **3.5 to 5 weeks** |
| 7 (optional, after release) | The look as an `@look` engine group (section 3) | Contract, `all.mjs --check`, `pack.mjs --check`, smoke | Should other stories take the look? | 1.2 / 2.4-3.5M | 2-3 days |

**Running totals.** To Stop A: 2.5M said, 5.0 to 7.3M likely. To Stop B: 8.3M said, 16.6 to 23.6M likely. To Stop C: 10.8M said, 21.6 to 30.6M likely.

**How "likely" is set.** "Likely" is 2 to 2.8 times "said". AGENTS.md says estimates have run 2 to 3 times too low. The picnic as a whole ran 2.2 to 3.6 times its first quote. Its builders came in under their paper estimate, and the overrun was unplanned side work: about 3.3M on the engine's chapter card, and about 2M on the far park, tidy-up and smoke reds (reader 2, section 5). The "likely" range allows one such chase per heavy scene.

**Not counted above: the main conversation.**
- It writes the narration, reads every report, and starts every review and fix round itself, because builders cannot start agents.
- That is about ten of its turns per build stage (brief, report, review, fix, push, measure, write-up, logbook): about 120 to 150 turns in all, with about 20 dialogs with you. Each turn re-reads its context.
- A rough estimate is 10 to 25M tokens, mostly cached reads. Nothing has measured it. Read the real figure at Stop A and correct this line.

**The usage limit paces the work.** The main conversation and every agent share the account's limit, and hitting it kills agents in flight. So:
- one builder at a time, with at most one reviewer or measuring agent beside it;
- each build step sized to finish inside one five-hour window. The picnic's stage B builders, review and fix round (2.11M) ran within a day (inferred from CF);
- builders write notes to the scratchpad as they go;
- the stage 5 narration pass, which the main conversation writes itself, gets a window of its own.

**What sets the calendar.** The picnic used about 10.8M in about 21 hours (my sum of CF's cost cell, the study's 1.86M and the design's 0.97M included), with the hours inferred from CF's times (20 December about 22:00 UTC to 21 December about 19:00 UTC). That is about 0.5M an hour. At that pace, 36 to 51M is 70 to 100 hours of agent work (est.). Your stops and the bench, not the builds, set the calendar.

## 7. Risks, and what is untested until worn

**Risks:**
1. **Skin to liver may not fit 90 Hz.** It is over the line today (12.24 ms at 120 Hz, HR120), and the glass, the organs and the carved wall add to it. Stage 2b tests the glass first. The order of simplification is in section 2.
2. **Stale and mixed baselines.** Dive's last band-by-band rows are from v335 (8 December). The room and 3.6 ms readings are from VR on 3 and 4 December, before r187. GPU % differs between rates. Stage 1 measures everything again before anything is sized.
3. **The cover model rests on two points** (HR127) and on the 3.6 ms figure. The fill probe in stage 2a tests it.
4. **Heroes in a continuous zoom.** Pops at detail swaps; shimmer on fine forms; a mesh made for life size seen at 0.1 to about 7 times life size (inferred from the 0.72 m view and the skin band). Covered by stage 2b's size sweep, then tests I, J and K and the seek test.
5. **The person.**
   - A face goes against dive's rule (DSPEC:304).
   - The shirt and the hands lie on the way in.
   - In AR, a doll-sized person lies at table height.
   - Question 2 and stage 2b decide these.
6. **Seams where old and new scenes meet.** The tone curve faded by Z is a guess until it is worn at Stop B.
7. **Load and programs.** About 80 programs, a 3.0 s build, and 7 to 12 MB of data (est.), against dive's 671 KB `main.js`. Long builds once made a story begin chapter 2 at 72 Hz (shell.md:1474-1480), and the fix is untested on a headset.
8. **The automatic quality mid-story.** A step down to 72 Hz comes only after late frames, and the way back needs ten clean windows (shell.md:1470-1472, 1532-1537). Over a four-minute fall it may be felt. The `auto=true` runs read it; only wearing it shows how it feels.
9. **Engine lumps.** The chapter card's single frames of 36 to 47 ms in 90 Hz runs (HR120 to HR126), and unexplained frames of 34 to 46 ms in still stretches (HR127: 33.8, 40.7 and 45.9 ms; HR128 had none over 20 ms). Both count against the whole-story marks, for the engine's reasons, not the story's.
10. **Side work and the usage limit.** Unplanned chases ran about 5.3M on the picnic. The usage limit kills agents in flight.
11. **Two copies** of dive's engine and of the look chunks, until stage 7: every fix lands twice.
12. **Taste.** Without depth of field and glow it reads as illustration, not macro photography (STUDY risk 6). It is judged against dive side by side, not against their film frames.
13. **Science.** The carved layers, the organelle counts, the pores and the nucleosome models stay illustrative. Dive's hedges and FACTS stay. The open items carry over: the central vein's radius and the promoter's layout. No new data source.

**Untested until worn:**
- the picnic's look itself (stage 0);
- glints in stereo, at every scale;
- shimmer on grass, roofs, people, red cells, mitochondria, nucleosomes, rungs and pores;
- the person at 0.2 m, at 0.6 m and at life size, round you;
- the glass skin and the carved wall passing over you;
- rooms or a dark medium in VR;
- the tone seam between old and new scenes;
- a step from 90 to 72 Hz mid-story;
- comfort over 4:15 of falling;
- the AR plate's fade;
- explore's right stick;
- a shared room's `ts` and `h`;
- the panel's grip;
- dive and dive2 worn side by side.

The voice stays unheard until someone listens to it.

**Unmeasured on q3x until measured:** VR at the new look; load and build at the new data size; the GPU side of a chapter change (the Quest has no GPU timer).

## 8. Questions for the owner

**1. When should the large build of the new *All the way in* (the Cloud Forest redo, plan row CF) start?**
- Measure and test now: a fresh baseline of today's story, its copy with the noise-texture test, and glass and size tests in the picnic (about 2.5M tokens said, 5 to 7M likely, 3.5 to 4.5 days). Build the scenes only after you have worn the picnic *(Recommended)*
- Wear the picnic first; nothing runs until then
- Build now, and wear the picnic while it is built

**2. Which person should the new zoom fall towards? Today's story has a faceless person in shorts and goes "straight through" the skin under the right ribs. The picnic's person has a made-up face with sunglasses, a shirt, and hands on the belly.**
- The picnic's person with sunglasses, but with no shirt and the right hand off the ribs, so we go straight through the skin as the words say. The new story's rule becomes "no real likeness" in place of "never a face" *(Recommended)*
- The picnic's person as it is; the shirt turns to glass with the skin (a second see-through layer, its cost measured in the glass test)
- A person without a face, as today's story's rule says

**3. Which scales of the new *All the way in* get the new, modelled look?**
- From the park inwards. The Earth, the river and the city get only the tone curve, glints and the noise texture (about 1.2M tokens said, 2.4 to 3.5M likely, as the stage table) *(Recommended)*
- Every scale, with the Earth and the city modelled too (about 1.5M tokens said, 3 to 5M likely, more)
- From the park inwards. The Earth, the river and the city stay exactly as today's story draws them (about 1M said, 2 to 3M likely, less)

**4. In VR, today's *All the way in* surrounds you with rooms of tissue from the body wall to the cells; in AR it has drawn none since v329. What should the new story show there in VR?**
- A dark medium, as AR shows no rooms. VR and AR then show the same tissue, and 90 Hz is the target in both *(Recommended)*
- Modelled tissue rooms. VR may settle at 72 Hz in those scenes, as your "72 Hz in heavy scenes" allows (about 1.5M tokens said, 3 to 4.5M likely, more)
- Today's painted rooms; the new look only on the floors and the models

**5. If a scene of the new *All the way in* still misses 90 Hz on the Quest 3 after one round of simplification (most likely skin to liver, or nucleus to chromatin), what then?**
- Let that scene settle at 72 Hz, as your "72 Hz in heavy scenes" allows. Its marks are read at 72 Hz, and a run with the automatic quality on shows how often the story steps down *(Recommended)*
- Simplify it again until it holds 90 Hz (about 1 to 1.5M tokens likely per round)
- Keep today's look for that scene

## How this plan was made

- **Three angles:** faithful (every scale at the new look, in story order); budget first (measure first, then build in order of risk); a slice first (two neighbouring scenes worn first, then batches).
- **The judge's scores, out of 40:** faithful 26 (feasibility 6, cost 7, value 8, risk 5); budget first 31 (8, 7, 7, 9); a slice first 27 (6, 6, 8, 7).
- **Base and grafts:** budget first is the base. From a slice first: full length from the start, your worn slice at Stop B, the tone faded by Z at the seams, and the four kinds of transition. From faithful: the question on the person's face and shirt, the list of hand-overs, the run with the automatic quality in charge, and the optional engine stage. The judge's gaps are closed: the size sweep, data and loading, the frame stated, explore's marks, the room and skip entries, the per-hero seek test, the main conversation's tokens, and the "change the look first" branch. The misread liver and VR numbers are corrected.

## The owner's answers (21 December 2026, about 19:45 UTC, by dialog)

1. When the build starts: *Measure and test now* (recommended): stage 1 (dive measured afresh) and stage 2 (the copy with the noise-texture test and the fill probe; the glass and size tests in the picnic) run now, up to **Stop A**; the scenes are built only after the owner has worn the picnic.
2. The person: *Picnic's as it is* (not the recommended option): the picnic's person with sunglasses, shirt and hands as they are; **the shirt turns to glass with the skin**, a second see-through layer whose cost stage 2b's glass test measures (skin alone and skin with the shirt).
3. The scales: *Park inwards* (recommended): from the park inwards modelled; the Earth, the river and the city get only the tone curve, glints and the noise texture.
4. A scene below 90 Hz after one round of simplification: *Settle at 72 Hz* (recommended): its marks are read at 72 Hz, and a run with the automatic quality on shows how often the story steps down.
5. VR at the tissue scales: *A dark medium* (recommended): VR and AR show the same tissue, 90 Hz the target in both.

## Stop A: what the tests found and the owner's answers (22 December 2026, about 04:05 UTC, by dialog)

What stop A found (`docs/headset-runs.md`, parts 129 to 131; q3x, networks-v402):
- `dive` holds 90 Hz today in AR and the VR picture at about 82 % GPU; the city and skin to liver sit at 90 %. 3.4 ms is not the story's (the 3.6 ms above). Its cold open builds in 2.6 to 6.0 s: the 3.0 s build mark is read over several cold opens.
- The copy `dive2` equals `dive` in 11 of 12 chapters (the city flagged on one run).
- The noise texture saves at least 1.66 ms in the city, 0.20 ms at the skin (under this plan's 0.5 ms mark) and costs 0.53 ms in VR at t 126.
- The fill probe: a layer over each whole eye costs 0.26 ms (not 1.5 ms), and shading 0.0095 ms an operation over a whole eye at 500 operations, 0.0049 to 0.0068 at 2,000 (1.8 to 3.5 times section 5's 0.0027).
- The picnic's glass adds 0.64 ms (skin alone) and 1.09 ms (skin and shirt) at the near view, every mark met; the size sweep saves 0.57 ms at 0.35 and 1.76 ms at 0.1.

The owner's answers:
1. Stop A: *Go with cuts* (recommended). The scenes are built after the owner's worn check of the picnic (stage 0 still gates stage 3), with these cuts:
   - **The noise texture only where it saves:** the city's ground. The Earth and the river take it only where an A/B on q3x shows a saving; the cut faces keep today's grain until they are replaced.
   - **The cut faces at the tissue scales become the dark medium plus carved geometry**, in AR and VR alike (this plan's own fallback for a saving under 0.5 ms, and question 5's answer).
   - **Section 5's rules recalculated from the probe** (est., from part 130's figures): covering is cheap and shading dear, so fidelity comes from geometry and baked light even more than section 5 says. Planning figure 0.0095 ms an operation over a whole eye. A surface over about 30 % of an eye then runs at most about 150 operations a pixel (about 0.43 ms; the per-feature mark is 0.55 ms), a surface over a whole eye at most about 50. A full-view layer is costed at 0.26 ms plus its shading.
   - **The glass as chosen** (skin and shirt); the shirt's layer (0.48 ms near) is the first cut if a band runs short.
   - `glass.bin` (0.43 MB) leaves the picnic's downloads, or loads only for measuring, before any release.
2. The noise texture in today's story: *Not into dive* (not the recommended option, which was the city only in both). `dive` stays exactly as it is; the noise texture goes only into `dive2`'s city when its scenes are built.

## The owner's worn check of the picnic and the stops (22 December 2026, about 04:10 to 04:20 UTC)

Stage 0 is done: the owner wore the picnic ("quite impressive but there are some issues"). Four faults, in the owner's
order: the left hand (by dialog: "there is some extra arm sticking out"), the fingers and the toes (by dialog: *Blobby or
too thick*), and the corner of the blanket that is lifted while its seam is not. The owner's word: "go over it again and make
sure it all looks good and then do the whole dive in this quality and also make sure it all looks great and is accurate".
So the picnic gets a fix round for these four and a close sweep for faults of the same kinds; then stage 3 onwards.

The stops, by dialog: *Straight through* (not the recommended *Keep stop B only*): stops B and C are dropped; the story is
built whole, measured on q3x throughout, and the owner wears it at the end (stage 6).

## The fix round stopped (22 December 2026, about 04:23 UTC, the owner's word)

The owner: "stop the fix round, note everything down for now". The fix round (workflow `wf_53d5c243-a46`, one Opus builder
in the worktree `picnic-worn` from `decb96e9`, then a Sonnet review and an Opus fix round) was stopped about eight minutes
after it began, while its builder was still taking the "before" pictures. Nothing was changed or committed: the worktree
`.claude/worktrees/picnic-worn` (branch `picnic-worn`) is clean at `decb96e9`, and the review and fix round never ran.

What it had found by then:
- **The extra arm** (the builder's note, not yet checked by a review): `arms[6]` in the picnic's generator, the left
  forearm's ellipsoid, is built on axes that are not at right angles (`[d, Rv, UP]`), so it grows a spike along the body's
  axis; the spike is cut off at the ball of the joint and leaves a jagged stub. From the person's far side (the
  `armL_far` view) it shows as a cross-shaped piece of arm beside the hand on the belly: the owner's "extra arm sticking out".
- **The fingers and toes:** at 0.3 m they read as sausage-shaped and swollen at the tips, with no knuckles or nails worth
  the name (the `handL_top`, `handR_top`, `footL_toes`, `footR_toes` views): the owner's *Blobby or too thick*.
- **The blanket's corner seam:** not yet looked into.
- 40 "before" pictures from the seat, the bench's near view, standing and kneeling on both sides and 0.3 m from each hand,
  foot, the head, the shirt, the shorts, the props and the blanket's corners and edges, made with three scratch tools
  (`shots.mjs`, `views.mjs`, `probe.mjs`). They are in the session's scratch folder (`worn/build/`), not in the
  repository, and go with the machine.

To take it up again: start the same fix round (the four faults and the close sweep, as the brief in the step line of
`docs/now.md` of 04:15 UTC says) from the worktree `picnic-worn`; then stage 3 onwards straight through, the story worn at the end.
