<!-- The Cloud Forest study, 20 December 2026 (read only; wf_bf6730e1-f5b: five readers, a judgement, a sceptic, this report; 1.86M agent tokens). The owner's question: could All the way in (packages/dive) be redone with the new engine at the visual fidelity of https://github.com/RWitzner/cloud-forest-vivarium (MIT, Robin Witzner), dive kept? Their code was read, never run; file:line references into theirs are to commit 659442f. Nothing here is built: the decisions are the owner's (docs/plan.md, row CF). -->

# Redoing "All the way in" at Cloud Forest's visual fidelity: is it feasible?

*Read-only study, 20 December 2026. Nothing was run: neither their code nor ours, and no headset job. Every headset cost below is an estimate unless it is marked as measured. The measured numbers all come from our own dive runs.*

## 1. The short answer

**Yes, as a new story beside dive, with dive kept unchanged. But only part of their look can come along, and the frame-time work has to come first.**

- **What they have that a headset can show:**
  - Real, detailed form on the main subject.
  - Glossy, wet materials with believable reflected highlights.
  - Low-key warm and cool studio light with a film-like tone curve.
  - Soft grounding shadows that are computed once at load ("baked").
  - Fine surface detail held in textures.
- **What a headset cannot show:**
  - The photographic camera: a long lens, a razor-thin plane of focus with soft blur (bokeh), the HDR glow, screen-space shading of crevices, raymarched haze, a vignette and grain (`src/render/optics.ts:51,155-336`, `src/render/camera.ts:24-176`).
  - In stereo the eyes do their own focusing, so a fixed blur is wrong and tiring.
  - Each of those effects also needs an extra full-screen pass per eye. Our shell has no way to do that today (`tools/shell/index/03-host-and-renderer.js:34-48`).
- **Their pictures are film frames, not the live exhibit.** Their README says the previews come from a short film "which uses a dedicated camera and slow motion" (`README.md:168-170`, read). We were asked to match what is partly a film look, and nobody could run their live render to compare.
- **The biggest conflict is one the first draft missed: theirs is a fixed-scale scene and ours is a changing-scale scene.**
  - Cloud Forest picks a fixed size on screen for each animal, shot by shot (`src/render/antview.ts:473-508`).
  - In the dive, everything grows by 10^(L−Z) as one number falls through 15.7 powers of ten (`packages/dive/src/sets/dive.js:19,187`). A subject goes from a speck, to filling the view, to past you within one or two powers of ten.
  - A richly modelled "hero" subject therefore needs a plan for every size it passes through. Otherwise it reads as a faceted shape when close and a blob when far.
- **Frame time is the binding limit.**
  - Dive already misses the Quest 3's 8.33 ms frame (120 Hz). Whole-story means are 9.5 to 10.4 ms, the GPU is 97-99 % busy, and p95 is 12.5-13 ms on r187 (`docs/headset-runs.md` ~5289-5650; `docs/dive-look/README.md` ~320).
  - About 3.6 ms of each frame is not the dive's own drawing (`docs/dive-look/README.md:253`). The dive's own analyst already wrote that 8.33 ms "is not in reach" in the lobules (`docs/dive-look/README.md:329-330`).
  - So at 120 Hz a story has about 4.7 ms for everything it draws. At 90 Hz (11.1 ms) it has about 7.5 ms.
- **Honest expectation.** A story that looks clearly richer than dive in its close-up subjects, reading as studio-lit medical illustration rather than macro photography.
  - Whether it holds even 90 Hz is **unknown until the first two headset experiments run**. The first draft said "with some confidence"; that was withdrawn, because today's dive already has p95 above 11.1 ms.
  - 120 Hz is unlikely in the cell and lobule bands.

## 2. What makes their pictures look as they do, and what a headset keeps

This ranking is a judgement from reading the code and looking at the four gallery pictures. It is not a measurement: nobody switched their effects off one at a time. Since the pictures come from a film, the camera's share is probably even larger than shown here.

| Rank | Source of the look | Where in theirs | In a Quest 3 |
|---|---|---|---|
| 1 | **Camera language** (about a third of the look): a 22° long lens framed per subject; one thin sharp plane; a dark, smeared background; bright blur discs | `camera.ts:24-45`, `antview.ts:473-508`, `optics.ts:51,155-233` | **No.** Stand-ins: real stereo depth and parallax, a dark background fogged to the "medium" colour (our `diveHaze`, `dive.js:621-644`), less detail behind the subject |
| 2 | **Dense, modelled anatomy** on the subject (the frog's single skin is about 40k triangles; the ants have toothed jaws and rooted hairs) | `life/frog.ts:35-151`, `ants/imago/exoskeleton.ts`, `morpho/body.ts` | **Yes, with size-dependent detail.** Our largest gap that can actually transfer. Dive's subjects are mostly points, sprites and painted faces |
| 3 | **Glossy, wet materials with painted-in reflections**: roughness that drops when wet, a "lacquer" coat with two slit-window reflections, eye glints, a procedurally lit reflection environment | `frog/materials.ts:237-291`, `ants/imago/cuticle.ts:214-258`, `render/lighting.ts:272-300` | **Yes.** Per-pixel maths plus a lookup or two, correct for each eye. Cost unmeasured |
| 4 | **Low-key light and the tone curve**: warm key light, cool fill, dark gallery, ACES curve with exposure 1.1, slight warm and teal grade | `main.ts:23-31`, `optics.ts:321-336`, `lighting.ts:302-350` | **Mostly.** The curve and grade fold into our shaders. The HDR glow does not |
| 5 | **Grounding**: shadow and darkening baked into the model, contact blobs under subjects, stamped contact maps | `botany/mesh.ts:70-116`, `ants/brood/sculpt.ts` (`occlude()`), `life/residents.ts:52-76`, `strata/grain.ts:103-136` | **Yes, baked.** The live sun shadow and screen-space AO do not carry |
| 6 | **Micro-detail in textures**: glands, leaf veins, relief maps holding slope and height in one image | `frog/materials.ts:108-235`, `botany/surface.ts:41-130`, `craft.ts:127-165` | **Only at one scale** (see section 3: a fixed texture cannot follow a continuous zoom) |
| 7 | **Atmosphere**: raymarched haze with light shafts, floating motes, condensation | `optics.ts:67-122`, `world/weather.ts:63-97` | **Cut down** to fog in each material and a few points |
| 8 | **Clutter that gives away the scale**: moss, litter, pebbles | `world/moss.ts:166-272`, `world/floor.ts` | **Cut down.** Our tiering already does the equivalent |
| 9 | **Life and motion**: breathing, sway, spray, a colony simulation | `brook.ts:225-279`, `src/life/*` | Motion written as a function of time carries. The simulation does not, because it cannot be sought |

## 3. Technique by technique

How to read the table:
- **Carries**: usable in a headset much as it is.
- **Cut down**: a cheaper form only.
- **Not in a headset**: does not work there.
- **Not needed**: has no use in the dive.

Costs are estimates for one Quest 3 frame unless marked as measured. **Where the first draft gave ALU-based figures (milliseconds worked out from operation counts), the sceptic showed the method is unsound.** Our measured costs followed texture fetches and screen derivatives, not operation counts. So those numbers are given here as "unknown, could be three times either way".

### The camera and the post-processing chain (their "photographic" half)

| Technique | What it gives | Quest 3 | Cost | Where in ours |
|---|---|---|---|---|
| HDR half-float target, 4× MSAA, depth texture, mip pyramid (`optics.ts:343-352`) | Highlights that bloom into bright blur discs | Not in a headset | Estimate 1.5-3 ms a pass, unmeasured. An off-screen target probably loses fixed foveation (inferred); without foveation the lobules' frame doubled (`docs/dive-look/README.md` ~255) | Nowhere until experiment 3 |
| Depth of field (`optics.ts:51,192-233`) and bokeh scatter (`optics.ts:155-191`) | The razor-thin focus | Not in a headset: conflicts with the eye's own focusing; Quest 3 has no eye tracking | 2-4 ms plus the target (estimate) | Replaced by stereo depth, darkness and fog |
| Screen-space AO (`optics.ts:125-143`) | Darkening in crevices | Not in a headset: shimmers in stereo without frame-to-frame smoothing | 1-2 ms (estimate) | Baked AO instead |
| Raymarched haze and light shafts (`optics.ts:67-122`) | Humid air, light shafts | Cut down: fog in the material, at most a few shaft cones in the park band, each one a blended layer with its own budget | Unmeasured | `diveHaze`, `DIVE_FOGA` (`dive.js:435-458,621-644`) |
| ACES tone curve plus exposure (`main.ts:23-31`, `optics.ts:330-331`) | Filmic roll-off of highlights | Cut down: one shader chunk per material. **Do not** set `renderer.toneMapping`: three applies it inside the XR target too (seen in our `three.min.js`), so it would tone the shell's panels as well. Our output is linear with colour management off (`three-compat.js:66,188`), so the chunk must write sRGB itself | Unmeasured (the first draft's 0.05 ms is withdrawn) | Engine: a TONE chunk |
| Two-mip glow, vignette, low-light lift, grade, grain (`optics.ts:321-336`) | Halation, corners, mood | Grade and lift carry inside TONE. The glow needs the pyramid. A vignette breaks peripheral vision in a headset. Grain crawls in stereo | Small | TONE chunk; halo sprites on bright points |
| Adaptive resolution (`render/resolution.ts:1-42`) | Steady frame rate | Not needed: the shell's quality ladder already does this (`tools/shell/index/05b-frame-rate-and-quality.js:61-88`) | — | Shell |
| Camera director, long lens, dolly, focus metering (`director.ts`, `camera.ts:24-176`) | Cuts and moves like a film | Not in a headset: the head owns the view, and forced moves cause motion sickness | — | Replaced by the dive's nesting (`dive.js:271,741-800`) |
| Framing rule: size the subject to fill a visual angle (`antview.ts:473-508`) | A subject that fills the frame | Carries only as an idea, **and only for a moment**: in the dive the subject keeps growing (see section 4) | None | Each level's L and child placement (`DIVE_CHAIN`, `dive.js:37`) |
| Planar water reflection, a second scene render (`render/reflection.ts:361-440`) | A mirror image in the pool | Not in a headset: one mirror camera is wrong for two eyes | 1-3 ms (estimate) | Nowhere |
| 2048 px sun shadow refreshed at about 13 Hz (`lighting.ts:303-318`, `main.ts:91`) | Soft cast shadows | **Not in a headset (revised from "cut down").** A fixed shadow box cannot follow a scene whose size changes 10^15 times, and a 13 Hz refresh stutters close up. The first draft's 0.3-0.8 ms is withdrawn | — | Baked AO and contact blobs only |
| Shader warm-up before showing (`main.ts:144-156`) | No first-use hitch | Carries | Load only | Already ours: `PRIME` (`tools/engine/e2_scene.js:105-146`) |

### Lighting and materials

| Technique | What it gives | Quest 3 | Cost | Where in ours |
|---|---|---|---|---|
| Light rig coloured by time of day (`lighting.ts:302-350`) | Warm key, cool fill | Cut down: no light objects; key and fill colours keyed to Z like `DPAL` | Like `DIVE_LIT` today | Story palette beside `DIVE_MED` (`dive.js:674-688`) |
| Procedural reflection environment, PMREM (pre-blurred reflection map) (`lighting.ts:272-300`) | Softbox-like reflections on glossy skin | Probably carries. **Corrected:** not "one or two lookups", which is likely too low (three blends mip levels; inferred). Setting `scene.environment` would also touch every standard material in the shell | Unmeasured | Experiment 1, variant b. A cheaper variant b0 uses no PMREM |
| Painted-in window and softbox glints from the reflection direction (`frog/materials.ts:257-291`; `cuticle.ts:214-258`) | The most photographic cue for almost no cost | Carries. **But** their glints are fixed in world space; a glint fixed in view space moves with the eye and can look like a sticker in stereo. Use world space. Comfort is untested | Unmeasured, small | Engine: a GLINT chunk beside `DIVE_LIT` (`dive.js:608-620`) |
| Material patches via `onBeforeCompile`: wet skin, lacquer, iris (`frog/materials.ts:236-291`, `ants/imago/cuticle.ts:260-307`) | Varied gloss and wetness | Carries, for one hero material per band | Unmeasured; each program link costs 1-13 ms on a Quest (`docs/headset-runs.md` ~5520), so all must be warmed | Story materials, through `diveClip` (`dive.js:502-555`) |
| Colour that shifts with viewing angle; front and back face from one atlas (`morpho/wings.ts:344-365`) | Iridescent sheen | Cut down: optional sheen on membranes or the DNA backbone | Small | Story |
| Pigment painted by rest-pose position, no UV unwrap needed (`frog/skin.ts:64-66`; `frog/materials.ts:108-255`) | Organic patterning without seams | Cut down: from their 11 lookups (6 in 2D, 5 in 3D) to 2-3; surface bump only near | Unmeasured | Hero materials |
| Glass rim lines anti-aliased by screen-space width (`world/gallery.ts:176-222`) | Bright, thin edge glints | Carries: only the rim pixels pay | Small | Body glass skin, membranes |
| Fine detail that fades by screen size (`morpho/eye.ts:5-40`) | No shimmer | Carries; it is our octave weighting already. Screen derivatives cost on a Quest (the spool's 0.42 ms, measured), so move them to the vertex stage | Small | Already our pattern |
| Shader that shows inner organs through skin by a ray–ellipsoid test, in one opaque pass (`ants/brood/cuticle.ts:36-421`) | Translucent-looking cell with a nucleus showing | **Refuted as a full-view tool.** It reads a 3D texture four times plus long branches; it is fine for brood because brood are tiny on screen | Unmeasured; the 0.2-0.4 ms figure had no source | A small or distant hero only, after a test at 40 % of the view |
| Glassy droplet shader (`frog/rain.ts:72-172`) | Wet beads | Cut down: opaque glossy lipid droplets | Small | Cell level |

### Textures, geometry and baking

| Technique | What it gives | Quest 3 | Cost | Where in ours |
|---|---|---|---|---|
| One shared tiling noise texture (`world/water/field.ts:5-116`) | Coherent detail from one image | **Carries; the most credible saving.** A 3D-tiling noise texture fetched once per octave replaces `diveOctave`'s 8 hashes per octave (`dive.js:557-607`). This is dive's own unbuilt next step (`docs/dive-look/README.md:232`). **Corrected:** the 1.87 ms measured in the city came from dropping octaves that added nothing. Fetching live octaves saves maths per octave, not octaves, so 1.87 ms is an upper bound | Unmeasured | Engine: NOISE, behind a switch |
| Baked relief and histology atlases (slopes plus height in one image) (`craft.ts:127-165`; `botany/surface.ts:18-130`) | Cheap detail | **Refuted for continuous zoom surfaces.** A 1024² image has one texel density, but the lobule floor is seen across about 1.5 powers of ten: blurry near, or several layers (several lookups again) far. Their cameras vary by about one power of ten at a fixed scale. Valid only for a hero seen over a limited size range | Download and memory unbudgeted (perhaps 10-20 MB) | BAKE generators in `src/`, for heroes only |
| AO baked into a vertex attribute from a voxel grid (`botany/mesh.ts:70-116`); between organs (`brood/sculpt.ts` `occlude()`) | Soft contact darkening at no run-time cost | Carries. The cheapest win: our levels are static at each Z | Zero a frame; 100-300 ms at load, so 2-4 load steps | Engine: an AO bake helper beside SLICE |
| Contact blobs under subjects (`residents.ts:52-76`) | Grounding | Carries; built once | Very small | Engine helper |
| Contact maps stamped on the CPU (`strata/grain.ts:103-136`) | Contact shade | Cut down: stamp once at load, not every frame | One lookup | BAKE |
| Carved cut-away block: one distance function both carves the mesh and places what sits on it (`strata/nest.ts:106-264`) | A real 3D section | Carries as the replacement for painted cut faces | 30-60k triangles; fragment cost unmeasured | Body, liver, lobule, cell (replacing `diveFace`, `diveRoom`, `dive.js:464-501,865-933`) |
| Swept tubes with transported frames and bark relief (`craft.ts:35-115`) | Round vessels, branches | Cut down: one normal-map layer, not three | Unmeasured | Liver, lobule and helix levels; perhaps an engine tube builder |
| Procedural plants merged into a few meshes (`botany/mesh.ts`, `botany.ts:57-96`) | A meadow near the person | Cut down: lowest detail, a few dozen plants, built in slices | Unmeasured | Park and picnic |
| Leaf shader: wrap back-light, sway as a function of time (`botany/surface.ts:213-330`) | Leaves that glow when backlit | Cut down: no dew map, no CPU springs | Overdraw is the risk | Park and picnic |
| Instances that shrink to zero size by apparent size, with hysteresis (`moss.ts:166-272`; `underfelt.ts:53-139`) | No popping and no fading layers | Carries; it is exactly our "remove, do not fade" rule. Their constants assume a desktop camera; recompute from the eye buffer | Unmeasured | Grass, cells, particles |
| Two index lists over one vertex set as near and far detail (`moss.ts:273-452`) | Cheap detail switch | Carries | Saves triangles | Engine helper |
| Particles whose positions are a function of time only (`brook.ts:225-418`) | Seekable streams | Carries **only as opaque or small additive sprites**. Their spray is alpha-blended with overdraw, and dive allows one blended layer. The 0.1-0.2 ms figure is withdrawn | Unmeasured | Red cells in sinusoids, ions |
| Morton-ordered index buffer (`world/surfaces.ts`) | Better vertex-cache order | Carries at build time | Zero | Engine build helper |
| Tight bounding box instead of a sphere for culling (`exhibit.ts:39-50`) | Free culling | Carries | Negligible | Engine helper |
| Dark backdrop sphere with noise (`gallery.ts:67-114`) | Low-key surround | Cut down: bake it | Small | Story backdrop |
| Single-triangle fur by the thousand (`morpho/body.ts:276-319`) | Furry look | Not in a headset: sub-pixel triangles shimmer in stereo | — | Nowhere |
| Frog skin rebuilt on the CPU every frame (`frog.ts:35-381`) | Breathing, flexing skin | Not in a headset: 2-4 ms of CPU extrapolated | — | Motion goes into vertex shaders |
| Everything generated on the main thread at start (`exhibit.ts:15-60`) | — | Not in a headset: seconds of blocking stall the compositor | — | Pre-baked images plus `BUILD`/`buildTurn` steps (`e2_scene.js:50-61`) |
| Colony simulation, fixed 60 Hz step, rain, pool, ant bone skinning, figs, bite holes (`src/life/*`, `main.ts:100-120`, `weather.ts`, `pool.ts`) | Life in the case | Not needed: cannot be sought, and has no counterpart in the dive | — | Nowhere |

## 4. The new story, scale by scale (a sketch)

**Build it on dive's spine, not on the zoom starter.** Keep, from dive:
- the falling Z clock (`dive.js:19,137,187`);
- the float64 chain around one fixed point (`dive.js:271`);
- the tiers by screen size (`dive.js:290-320`);
- the scale bar (`scale.js`);
- the headset's "around you" mode;
- dive's chapter timings.

The shared zoom starter shows at most two levels and hands over between them, which dive must not do (`tools/engine/SPEC.md:3549-3811`).

**The central rule, added after the challenge.** Each level gets a **life-span table**: the size its hero has when it enters, when it peaks and when it leaves, in powers of ten of Z, with the detail it has at each stage:
- a sprite or point when tiny;
- low-detail instances;
- the full hero mesh;
- then gone, shrinking to zero or cut away, before it comes nearer than 0.35 m to where the head was placed (the free-head rule).

Dive's own pop tests (I and J) run on these swaps before any band is built. Further constraints:
- **Hero budget: about 25-30k triangles**, inside dive's SPEC cap of 40k for the current level, not the 60k the first draft said. Dive's park and picnic chapter already uses 65.6k triangles, over the 60k whole-frame cap (`tools/bench/budgets/quest-3.json`, v313).
- **Lean-in cost.** A hero near the seat is where leaning in costs three times the pixels (`docs/agents/stories.md` ~1928).

| Band (Z) | Today | New |
|---|---|---|
| Globe, region (7.3 → 4.5) | Cheap already | NOISE in place of hashes, TONE, a world-space GLINT on the oceans and the Danube. No hero |
| City (4.5 → 2.5) | 10.4 ms measured | Ground octaves through NOISE (the best-measured win). Warm dusk key, cool fill. Halo sprites on lights instead of bokeh |
| Park, picnic (2.5 → 0.3) | Already over the triangle cap | Hero: the person as a sculpted surface (body.js surface nets, `body.js:127`) with GLINT on skin and eyes, baked AO, a contact blob. Plants near the blanket at the lowest detail with sway and back-light. Litter that shrinks to nothing. A few motes; no haze. Some existing triangles must go to make room |
| Body, liver (0.3 → −2.5) | Skin 10.1, liver 9.6 ms | Glass skin keeps its one blended layer and gains a rim line. The liver as a hero with 2-3 texture lookups. The cut face becomes a carved block (fat lobules and muscle bundles as geometry) instead of painted noise |
| Lobule (−2.5 → −4) | Slowest: 11.4 ms mean, 12.2-12.4 ms worst 5 s | Hepatocyte plates as instanced rounded bricks with baked AO; sinusoids as tubes; red cells as opaque time-driven particles. The room dome becomes geometry or is dropped for darkness (owner's choice) |
| Cell (−4 → −5.5) | 11-12 ms | Mitochondria as glossy instanced capsules; ER as lines; lipid droplets as opaque glossy beads; glycogen as points; baked occlusion between organelles. The see-through shader only for a nucleus seen at a distance, after a test |
| Nucleus, chromatin (−5.5 → −7.5) | Chromatin about 11 ms | Today's points → instances → 3D sequence; GLINT and baked occlusion on nucleosomes; nucleoplasm through NOISE |
| Helix (−7.5 → −8.4) | Fine | Backbones as tubes with lacquer and GLINT; rungs coloured by the real letters; ions as particles |

**Shared engine parts** (each must be checked against every existing story, the shell's panels included, before it ships):
- **TONE**: tone curve, grade and low-light lift.
- **GLINT**: world-space glints.
- **NOISE**: the tiling noise texture.
- **BAKE**: image generators in `src/`.
- **AO bake**.
- **Clock particles**.
- **Tube builder**.

**Narration:** keep dive's script and timings first, so the two stories can be compared band by band. The main conversation then rewrites lines where the new heroes invite it. The science stays dive's, and the gene stays albumin.

**Comparison with dive:** a harness that seeks both stories to the same times and takes headset screenshots side by side. It is placed in Experiments, which keeps the "no count of stories" rule untouched.

## 5. First experiments on the headset

Each runs alone on q3x as an A/B against the same device's baseline, with one round each.

**Experiment 0 (new, cheap, headless). Before any of this, take a fresh dive baseline on the current release.**
- Why: the dive figures are from 3-4 December and on r187 the dive is 0.6-0.8 ms slower. The last q3x dive row predates v365 (`docs/headset-runs.md` ~5646-5727).
- Also: a headless render of one hero with each look element switched on and off (glints, tone curve, AO, fog). The owner judges which ones matter before any headset time is spent. Headless pictures flatter, so this decides direction only, never cost.

**Experiment 1: the hero material, swept over size.**
- Setup: a test package with one sculpted subject of about 25-30k triangles, shown at four apparent sizes: speck, about 30 % of each eye, about 100 %, and approaching the 0.35 m limit.
- Variants:
  - **a**: today's `DIVE_LIT`;
  - **b0**: plus world-space GLINT panes and TONE, with no PMREM;
  - **b**: plus a procedural PMREM;
  - **c**: plus 2-3 baked-texture lookups.
- Pass:
  - b0 − a ≤ 0.4 ms and c − a ≤ 0.9 ms at 30 %;
  - no visible faceting or blobbing at either end of the sweep;
  - the owner, shown headset screenshots, calls it clearly richer.
- Fail: c − a > 1.5 ms. Then heroes get GLINT and TONE on the `DIVE_LIT` base only.

**Experiment 2: the slowest bands (lobules around s 139, city).**
- **2a, the credible test:** `diveOctave`'s hashes replaced by the tiling noise texture.
  - Pass: **at least 1.0 ms saved at s 139** and at least 0.8 ms in the city, with pictures the owner judges equal or better.
  - The first draft's absolute target of "8.6 ms" is withdrawn. It asked one change for 2.8 ms, about 36 % of the dive's own share, against the analyst's finding that 8.33 ms is out of reach there.
- **2b, the baked cut face:** only with its size range named, comparing pictures at both ends of that range. It probably fails on looks, not cost.
- If 2a saves under 0.5 ms: the new story drops full-view cut faces for a dark medium plus carved geometry, and 90 Hz becomes the honest target.
- A pass on 2a also offers dive itself a fix.

**Experiment 3: what one post pass really costs in our shell.**
- Setup: the scene drawn into one RGBA8 target per eye, then one full-screen pass with the tone curve and a two-mip glow into the XR layer, with the target put back as `settle()` requires. Compare against TONE in the material.
- Record: the frame time, GPU %, and whether fixed foveation survives (screenshots of the periphery; an A/B of foveation 0 against 1).
- Pass: ≤ 0.7 ms with foveation intact. Then a glow and grade pass becomes an option.
- Fail: ≥ 1.5 ms or foveation lost. Write the number into the frame-time rules in `stories.md`. Do not write "closed for good" before this measurement exists.

**Untested until worn:** comfort with bright glints in stereo, and whether a picture without depth of field reads as "less photographic" to the owner.

## 6. Effort and risks

**Corrected effort.** The first draft said 20-32M tokens. AGENTS.md warns that our estimates run two to three times too low, and the dive-look history shows one band (the lobules) took a measuring round, a diagnosis round, a build round and an A/B round. Revised totals: **about 40-70M tokens, roughly 50-70 agent runs, 3-5 weeks**, gated by headset turns.

| Phase | Work | Tokens | Calendar |
|---|---|---|---|
| 0–1: experiments 0–3 | 3 Opus builders for test packages and switches; bench jobs; one review and one fix | 4–6M | 2–4 days |
| 2: shared parts (TONE, GLINT, NOISE, BAKE, AO bake, particles, tubes) | 2–3 builders plus review and fix; SPEC.md and AUTHORING.md; rebuild dependants; contract and smoke; regression on every story and the shell's panels | 6–10M | about 1 week |
| 3: the new package | Copy dive's `src`; 5 band groups, each an Opus builder, a Sonnet review and fix, and a whole-story headset run (the rule after a change to sets) | 25–45M | 2–3 weeks |
| 4: narration and release | Script rewrite (Fable), voice render, timings, docs, release, logbook | 2–4M | 2–3 days |

**First useful stop: after experiments 0–2 (about 4-6M tokens).** The owner can stop there with real numbers, and possibly a fix for dive.

**Risks:**
1. **Frame time.** About 3.6 ms of each frame is not the story's. Rich heroes plus a full-view surface may not both fit even at 90 Hz.
2. **Hero versus continuous zoom.** If the size swaps pop or look wrong, the hero idea shrinks to a few bands.
3. **Load time and memory.** Baked images might add 10-20 MB to the download; dive's upload is already large in the budget file. Programs are about 60 now, and each new one costs 1-13 ms to link on a Quest and must be warmed.
4. **Shared-part regressions.** TONE, NOISE or an environment map in the engine touch every story and the shell's panels.
5. **Two copies of dive's engine** run in parallel (dive keeps its own), so fixes must land twice unless the new parts go to `tools/engine/` first.
6. **Taste.** Without depth of field and HDR glow it will read as illustration, not macro photography. The target pictures are film frames, so "matching" them is partly out of reach by definition.
7. **Evidence.** Cloud Forest has no frame-time measurements, no triangle counts and no headset run (all readers agree). Every "carries" verdict above rests on code reading plus our own dive numbers.

## 7. Licence and credit

- **Their licence.** The repository is MIT, Copyright (c) 2026 Robin Witzner (`LICENSE`, read). MIT allows copying and changing on condition that the notice travels with "all copies or substantial portions". Techniques and ideas themselves are not covered by copyright.
- **Recommended route: our own reimplementation** in plain JS and GLSL, written from a description, not translated line by line from their TypeScript.
  - No file of theirs enters the app. Their TypeScript and Vite build cannot run in our no-build app anyway.
  - A courtesy credit line goes in the new package's `src/README.md` and `story.json` ("lighting and material techniques after Cloud Forest by Robin Witzner, MIT").
- **If a shader is ported closely** (for example the grade constants, the glint block or the see-through function), treat it as a substantial portion:
  - the MIT notice with Robin Witzner's copyright at the top of that source file;
  - the licence text kept in the package (for example `packages/<key>/LICENSE-cloud-forest.txt`);
  - a stand-alone copied file only ever through `tools/vendor/` with its hash and licence file.
- **Cautions:**
  - The gallery pictures are frames from a film; the README does not say the MIT text covers them. Its soundtrack (ElevenLabs-generated) is stated to be separate from the MIT project (`README.md:168-173`). Do not commit or show their images or sound.
  - Do not imitate the exhibit's name, its "N° 12" brass plate or its branding.
  - Agent briefs must forbid running their code, npm or Vite.

## 8. Decisions for the owner

1. **Where should the new story live while it is built?**
   - (a) In Experiments beside dive as a separate package; dive stays on the main screen until you choose *(Recommended)*
   - (b) It replaces dive on the main screen when ready; dive moves to Experiments
   - (c) Both on the main screen

2. **How far should we go first?**
   - (a) Experiments 0–2 only (about 4-6M tokens), then decide on the whole story from the numbers *(Recommended)*
   - (b) Experiments 0–3, including the post-pass test
   - (c) Start the whole story now

3. **Which frame rate is the target?**
   - (a) 90 Hz (11.1 ms) first, 120 Hz only if the experiments leave room *(Recommended; the shell's default target is 90)*
   - (b) 120 Hz (8.33 ms) from the start, accepting a plainer look
   - (c) 72 Hz for the heaviest bands only

4. **How should the detail be spent?**
   - (a) One studio-lit hero per band, with a life-span table and dark, fogged surroundings *(Recommended)*
   - (b) Rich surroundings all around you, as dive's surround mode, with no single hero
   - (c) Heroes on the page view only; today's look in the headset

5. **What should stand in for their depth of field and glow?**
   - (a) Nothing in post: darkness, fog to the medium, real stereo depth and soft halos on bright points *(Recommended)*
   - (b) Measure one post pass (experiment 3) and decide on the number
   - (c) A subtle far blur in the headset whatever it costs

6. **What happens to the narration?**
   - (a) Keep dive's script and timings first so the two compare band by band, then rewrite where the heroes invite it *(Recommended)*
   - (b) A new script from the start

7. **How should their techniques come into our code?**
   - (a) Our own reimplementation with a credit line; the MIT notice only where a shader is ported closely *(Recommended)*
   - (b) Port selected shaders closely, with the MIT notice and licence file in the package

8. **If experiment 2a saves time, should the tiled noise texture also go back into dive?**
   - (a) Yes, behind a switch, after the measured saving *(Recommended)*
   - (b) No, dive stays exactly as it is

9. **What should "matching their fidelity" be judged against?**
   - (a) Our own headset screenshots, side by side with dive at the same moments, judged by you *(Recommended; their pictures are film frames with a dedicated camera)*
   - (b) Their gallery pictures, accepting that the camera half cannot be matched in a headset
