<!-- The picnic test scene's design, 20 December 2026 (plan row CF; read only, wf_08865da3-914: two gatherers, a look-led and a budget-led designer, a merge; 0.97M agent tokens). The owner chose one scene of ours built to Cloud Forest fidelity, the person on the blanket, in Experiments beside dive, 72 Hz allowed in heavy scenes, our own rewrite of their techniques with a credit line. Nothing is built from it until the owner says. The two designs and the gathered facts are in the session's scratchpad only. -->

# Owner summary

**What it is.** This is a small test story called **On the blanket** (key `picnic`). It goes on the Experiments screen beside "All the way in", and dive is not touched. The scene is one person asleep on a tartan picnic blanket in a park in the evening sun, shown **life size**. The blanket lies about 1.5 m in front of you on your floor. You can walk round it and kneel beside the person. It is a held moment of about 50 seconds: the person breathes, the grass sways in slow gusts and the blanket's fringe stirs. A few panel lines and a credit line follow, then explore mode. It has no narration and no sound.

**What is new compared with dive's picnic today.** Dive's person is a smooth mannequin about 20 to 60 cm long, with no face, no hands, matte skin and no shadows.

The new person is modelled properly:
- a face (closed eyelids, nose with nostrils, lips, ears);
- hands with fingers and nails, and feet with toes;
- short sculpted hair;
- a linen shirt and shorts with folds;
- the head resting on a rolled jumper.

The skin is lit the way real skin is:
- a warm glow where light and shade meet;
- ears and fingertips glowing red when the low sun is behind them;
- a slight sheen on the forehead, nose and lips;
- fine pores close up.

The shadows and contact darkening are worked out before shipping and baked in, so they cost nothing to draw: under the jaw, between the fingers, the hand on the belly, the blanket pressed into the grass, the shadow of the raised knee. Glossy things on the blanket (sunglasses, a glass bottle, apples, an enamel mug) show sharp reflections of the sky and the tree line, and those reflections move correctly between your two eyes. About 2,400 tufts of real grass surround the blanket. Blades lit from behind glow, and the grass is pressed flat at the blanket's edge. One shared tone curve gives the whole scene film-like highlights. Against the gallery pictures, this keeps the half of Cloud Forest's look a headset can show. It leaves out their depth of field, glow, haze and moving camera.

**The face, honestly.**
- From standing (about 2 m away) it should read as a real person asleep.
- Kneeling at half a metre it will read as a well-made sculpture, or a good game character of about 2010 to 2015. The features and the light will be right, but it will lack the small asymmetries and skin detail of a real individual.
- Going further would need an outside head model or a face scan. Every such model, scan or texture comes with a licence you would have to check. I recommend we build our own first and decide on an outside head only after you have seen it in the headset.

**Frame rate (an estimate, not measured).**
- About 3.6 ms of each frame goes to things that are not the story (measured in dive). That leaves the scene about 7.5 ms at 90 Hz and about 10.3 ms at 72 Hz.
- My estimate for the scene is about 2 to 3 ms standing and 3 to 4 ms kneeling. That could be two to three times off either way.
- So **90 Hz looks reachable**, and 72 Hz is the fallback for the kneeling case.
- The first job on the headset is to measure today's dive at the same moment, then the new scene at 90 Hz and at 72 Hz, with switches that turn each costly part on and off.

**Cost in tokens.**
- About 5 to 6 M on paper: two building stages, one review, one fix round and two measuring passes.
- Our estimates have run two to three times too low, so **plan for 10 to 16 M**.

**Three decisions (recommended first):**
1. The person's eyes:
   - **(a) Asleep with eyes closed, the sunglasses lying on the blanket, and an Explore switch that opens the eyes so you can judge them yourself (Recommended).**
   - (b) Sunglasses on the face: the eye region, the hardest part, is hidden. It is the safest look but teaches us least about faces.
   - (c) Eyes open from the start, looking up at the leaves: the highest risk of looking doll-like.
2. What an AR session shows (the bench measures in AR by default):
   - **(a) The whole park except the sky in AR too, so the bench's AR measurement covers nearly everything a VR wearer sees (Recommended).**
   - (b) In AR only a patch of meadow with the blanket and the person on your real floor. That is lighter, but the bench would then measure less than VR shows.
3. Order of work:
   - **(a) Build the scene with a rough person at full triangle count, measure on the headset, then add the fine face, hands and clothes (Recommended).**
   - (b) Build everything, then measure.

---

# Build spec

All paths are under `/home/user/airportnetworks` unless they say otherwise. "(inferred)" marks an estimate, not a measurement. The two designs are cited as **A** (look-led) and **B** (budget-led). Cloud Forest (Robin Witzner, MIT) is a source of *techniques only*. The builder never reads or runs that repository and works from this text: our own code and our own constants, with a credit line.

## 0. Facts I checked while merging (corrections to the designs)

- **A new package cannot go out by overlay.** `tools/bench/SPEC.md:1519-1521` (22.1): "never ... a new package". B's step `overlay put picnic` for the first version is wrong. The first version is pushed to `dev` after `node tools/prepush.mjs`; later rounds may use `overlay put picnic --build`.
- **The bench enters AR by default.** `tools/bench/SPEC.md:75` and `:487` (`benchxr=ar`). AR is detected by `XR.mode === 'immersive-ar'` (`tools/engine/e5_xr.js:1017, 1045`).
  - A's "drop the sky in AR through `xrRoomOnly`" is wrong. `xrRoomOnly` is about shared rooms (`e5_xr.js:164`).
- **Dive's baseline moment.** The skin's glass ramp is `DBODY.glass = [-0.52, -0.02, 0.73, 1.03]`, with lf = log10 of the person's screen fraction ≈ 0.23 − Z (`packages/dive/src/sets/body.js:118-120, 210`).
  - So the glass starts at Z ≈ 0.75 and is half done at Z 0.5 (story t 71.7).
  - B's baseline at t 71.7 is therefore half glass with organs showing. The fair baseline ("the picnic and an opaque person") is **story t 69.5** (Z ≈ 0.77). t 71.7 is kept as a second point.
  - Dive never shows its person life size with opaque skin. The look comparison is about how rich the same story moment is, not about the same framing.
- **The bench's near view.** It moves the head to a third of its distance to the "scene ball" (`SPEC.md:925-935`). The ball leaves out objects whose bounding ball is wider than 40 m, and instanced geometry on a plain mesh. That shapes the scene's object layout (section 2).
- **`needs`.** The shell is n 398 (`version.json`, `sw.js:8`).
- **Routine plans.** They pick up every new story not listed in `skip` (`bench/plans/after.json:7`, `dev.json:7`). Add `picnic` there, as cellstress and drawlab are.
- **`HOST.bench.ab(name, dflt)`** is a story member (`tools/spec/surface.json:41`; used at `tools/engine/e5_xr.js:330`). `HOST.pkgUrl` is a story member (`surface.json:104`).
- **`--with hz=90|72`** applies to `whole`, `ab` and `budget` (`tools/bench/bench.mjs:448, 634, 1125`; `pageJob` at 629-639).
- **Colour management is off.** Our ShaderMaterials' output reaches the screen without encoding (study line 68), so the tone chunk must write sRGB itself. Never set `renderer.toneMapping`: it would also tone the shell's panels.
- **On Cloud Forest's techniques (from the gatherer).** The "lacquer" and the painted window glints are on their ant's cuticle, not on the frog. The frog has painted glints only in its eye. This changes nothing below, but descriptions should say so.

## 1. The package

**Identity (`packages/picnic/story.json`)**
- `key` `picnic` (free: not in `packages/`).
- `api` 1, `version` "1.0.0".
- `title` "On the blanket", `kick` "One person, life size".
- `desc`: "An evening in the park: one person asleep on a picnic blanket, life size at your feet. A test of how real a scene can look in a headset."
- `aria`: "Life-size 3D scene: a person asleep on a picnic blanket in a park, a test of visual fidelity".
- `thing` "blanket", `loading` "Spreading the blanket".
- `col` "#d9b38c" (dive's picnic colour, `packages/dive/src/sets/dive.js:46`, per B).
- `authors` "The app's authors".
- `life: true`, `list: "experiments"`, no `order` (as dive).
- `minis: "minis.js"`, `icon: "picnic.blanket"`, `needs: 398` (or lower if the builder finds the package uses nothing newer), `engine: 1`.
- `len`: "Story 0:48 · then explore".

**Starter.** `node tools/packages/new.mjs picnic --title "On the blanket" --set meadow` (B), the plain template. Replace its `orb` set.
- Not `--body`: that is a PET point cloud.
- Not `--zoom`: two levels with a hand-over.
- Only the kit and the engine's standard parts. No change to `tools/engine/`, no shell release, dive untouched.

**Headset placement (B, using the tutorial's floor).** Write `packages/picnic/src/engine/e5_xr.js` after `packages/tutorial/src/engine/e5_xr.js:1-17`.
- The same `//#use` lines.
- `xrPlaceLife(v)` sets `XR.R = 1; XR.hitR = 1; XR.target.set(0,0,0)`, the world at identity scale, and the floor at the reported floor plane's height where the session gives one, else 1.6 m below the head (`XRF`, as the tutorial does). It returns true.
- Drop the tutorial's node press: `xrPressOwn` returns true. `xrSceneHit` returns the floor hit or null.
- Why not flock's fixed 1.6 m (A): a seated wearer would see the ground 0.4 m low.
- The rig is never moved. The grip moves only the panel (`AUTHORING.md:516-519`).

**Frame (metres).**
- The origin is the floor point under the seat; +y is up; −z is ahead of where the wearer faced when the scene was placed.
- The blanket's centre is 1.5 m ahead and 0.2 m to the left; it is 2.0 × 1.6 m, its long side across the view (B).
- The person lies at about 30° across the view, head to the front-left, face about 1.1 m ahead horizontally and about 1.9 m from a standing eye. The head is turned 15° towards the seat (B).
- The **scene centre** is the person's chest, about (−0.25, 0, −1.5). Grass density and the grass edge are measured from it, never from the camera.

**Free head.**
- The nearest geometry to the seat is grass under the feet: at least 1.45 m below a standing eye, and at least 0.85 m with a seated floor.
- Nothing else comes within 1.5 m. Near trunks are at least 6 m out, with crowns above 3.5 m.
- Nothing reads the live head to move, shrink, hide or fade anything. Only mipmapping and a per-vertex "near" factor on texture detail follow distance: that is detail, not hiding. Keep that factor off by default if a review doubts it.
- `src/test-picnic.mjs` asserts every placed vertex is at least 0.35 m from the seat with the floor at −1.6 and at −1.0.

**Timeline (`src/timeline.json`, about 48 s, panel lines only, no narration file).** Every motion is a pure function of t and params, so seeking works.
- `here`, 0 to 16 s:
  - The sets show over 1.5 s.
  - "A park in the evening. One person, asleep on a blanket, in the last of the sun."
  - Then dive's line: "This is the scale you live at."
- `close`, 16 to 32 s:
  - "Step closer, or kneel beside them. Nothing moves away."
  - Labels, 6 s each: the sunglasses ("the sky in the lenses"), an ear ("sunlight through the ear"), the blanket's edge ("grass pressed flat"), the bottle (B).
- `made`, 32 to 48 s:
  - "One low sun; every shadow was worked out before you arrived."
  - Then: "The look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code."
  - Then explore.

**Motion (all functions of t).**
- Breathing: period 4.6 s, in for 40 % and out for 60 %, along the normal by a baked weight (chest 4 mm, belly 6 mm). The same weight moves the shirt and the hand resting on the belly.
- Grass sway: two sines of t with a phase from position (their leaf-bend idea, our own maths), plus a gust front (phase = distance along the wind − 0.8 m/s × t), weighted by the square of height along the blade.
- The blanket's fringe moves with the same gust.
- Eyes (if the Explore switch is on): the lid hinge from `pic_eyes`, plus blinks from a seeded hash of floor(t / 3.7).
- The sun is fixed.
- Not in this build: no motes (A), no dapple (A), no butterfly (B). They are on the "later" list.

**Explore (panes in both forms, `render*` and `draw*`, through `PANES`/`XDEF`).**
- Tab "Scene": what is in it, the credit line, and **Eyes: closed / open** (`pic_eyes`).
  - `collab.state()` = `{ eyes }`, `COLLAB_V` 1: an outcome everyone in a room sees.
- Tab "Look", this device only and never in `state()`:
  - Look: full / plain (plain is lit like dive);
  - Grass: full / half / none;
  - Skin detail: on / off;
  - Far park: on / off.
- Page camera views: `stand` (eye 1.6 m at the seat), `kneel` (0.55 m from the face), `grass` (0.25 m up, across the blanket's edge) (B).
- No sound. The shared hooks stay as the template has them.

**Bench switches.** Each is read every frame as `HOST.bench && HOST.bench.ab ? HOST.bench.ab('picnic.<k>', X.<k>) : X.<k>` and written into uniforms. The defaults are the shipped explore values. List them in the package README (SPEC 23.2).
- `picnic.glint` 1/0
- `picnic.tone` 1/0
- `picnic.ao` 1/0 (baked AO and sun visibility against flat)
- `picnic.detail` 1/0 (the skin's pore lookup)
- `picnic.sss` 1/0 (wrap and transmission)
- `picnic.grass` 0 to 2 (`instanceCount` as a fraction; instances are stored shuffled so thinning is even)
- `picnic.far` 1/0 (trees, far ground, sky)
- `picnic.look` full/plain (sets glint, tone, ao, sss and detail off together)

**Why uniforms (A) and not B's second "plain" programs:** no doubled programs, no compile hitches, and a uniform branch measures nearly the true cost. A's `picnic.lean` (scaling the content about the face) is dropped. The bench's own `--view near` and `--view inside` stand in for kneeling without falsifying the stereo.

## 2. The scene, element by element

**The offline generator** (both designs; B's resolution plan kept within A's bounds so it runs well under the 590 s command limit). Files in `packages/picnic/src/data/`:
- `sdf.mjs` (primitives, polynomial smooth-min)
- `person.mjs`, `cloth.mjs`, `hair.mjs`, `props.mjs`
- `nets.mjs`: sparse surface nets; a 2 cm pass first, then only cells within 2 cm of the surface refined
- `qem.mjs`: quadric edge-collapse decimation with region weights (face 8, ears and hands 4, body 1)
- `bvh.mjs` and `bake.mjs`
- `pack.mjs`
- `gen_scene.mjs`: the driver; `--part <name>` caches intermediate results in a git-ignored folder (scratchpad or `tools/studio/test/local/`-style), `--check`

Rules for the generator:
- The proportions may follow our own dive `DBODY.sdfP` (`packages/dive/src/sets/body.js:33-98`).
- Normals come from the gradient of the fine field at each kept vertex, never from the decimated faces (B's key point: about 45k triangles shade like a million).
- Mesh cells: 2 mm in the face, hand and foot boxes, 5 mm elsewhere (A). That is about 250 to 300k triangles before decimation (inferred).
- Target run time: under 4 minutes for the whole generator.
- Output: `packages/picnic/data/scene.bin`, committed, loaded with `HOST.pkgUrl('picnic','data/scene.bin')` (precedent: drawlab's `data/page.ktx2`, `packages/drawlab/src/README.md:29, 187`). It is a JSON header followed by aligned typed arrays.
- The header records a hash of the generator's sources and parameters. `--check` compares that hash, not bytes (B), because floating-point bits may differ between Node versions.

**Vertex layout (32 B, hero meshes).**
- position: int16 ×3, quantised to the box; decoded to Float32 **at load**, so three's bounds, culling and the bench's near ball are right
- normal: octahedral int16 ×2
- tangent: octahedral int16 ×2 (from the generated UV direction; needed because the pore and linen tiles are normal maps)
- uv: uint16 ×2 (per-region cylindrical; seams on the back against the blanket)
- bake RGBA8: AO, sun visibility, thickness (0 to 3 cm), curvature
- misc RGBA8: region id, roughness, breathing weight, lid-hinge weight
- tint RGBA8: albedo rgb plus wetness

Indices are uint16 per mesh.

**Bakes (offline, BVH over person, clothes, jumper, blanket, props and the ground plane).**
- AO: 64 cosine-weighted rays, reach 0.25 m.
- Sun visibility: 16 rays in a 2° cone (soft penumbra).
- Thickness: a ray along −N to the exit.
- Curvature: from the field's Laplacian.
- Disc occlusion between body parts, their "brood" idea: each limb section a disc, take the largest obstruction, multiply AO. Our own constants, tuned by eye.
- **Blanket shade map:** 512 × 410 over the blanket (about 4 mm a texel); channels sun visibility and contact AO. This replaces dive's analytic capsules (`packages/dive/src/sets/picnic.js:116-123`) with a real cast shadow.
- **Ground shade map:** 512 × 512 over 8 × 8 m about the scene centre (1.6 cm a texel). It holds AO and contact under the blanket's edge, the person's, basket's and bottle's cast shadows on the grass, the soft shadows of the near trees (which form the pool of sun), and a pressure channel. The pressure channel is their contact-stamp idea: smooth stamps (1 − r²)² stamped into the map, multiplied in.

**The light (uniforms, no three.js lights), B's golden hour, swung to the side.**
- Sun: about 21° elevation, about 50° left of ahead; `uSunDir ≈ normalize(−0.70, 0.36, −0.62)`. Colour (1.0, 0.78, 0.52), intensity 3.0 (linear).
  - The person is side- and back-lit: a warm terminator across the face, rim on the profile, ears and fingers lit from behind, grass glowing.
- Hemisphere: sky (0.30, 0.42, 0.65) × 0.8; ground bounce (0.30, 0.26, 0.14) × 0.5.
- Key about 4 to 6 times the ambient: warm light, cool shade (their rig as a recipe, not their constants).
- **AO multiplies only the ambient and reflection terms, never the direct sun. The baked sun visibility multiplies the direct terms.** This is their separation, and it is why contact looks soft, not dirty.
- The "dark surround" outdoors: one pool of sun about 3.5 m across on the blanket. Beyond it the ground is in the trees' baked shade, 2 to 3 stops darker. The tree line is dark against the evening sky. Exposure is set for the pool.

**Element table.** Triangles are per eye; costs are inferred (B's model calibrated from dive: about 0.58 ms per 100 operations a pixel over a whole view, plus about 0.3 ms per full-view opaque layer).

| # | Element | Geometry | Material (techniques, our own text) | Draws / programs | Cost driver (inferred) |
|---|---|---|---|---|---|
| a | **Body and skin** | About 70 primitives (ribcage, pelvis, deltoids, clavicles, neck ridges, limbs as round cones, kneecaps, calves, ankles, heel, arch). Back, buttocks, calves and heels flattened by a smooth blend with the blanket's half-space (A: weight). Pose: on the back, head on a rolled knit jumper, right knee raised with the foot flat, left hand on the belly, right arm along the side with fingertips on the wool (B). 1.70 m. **About 30k triangles** (face about 10k, hands 2 × 3k, feet 2 × 1.5k, rest about 8k). Skin wholly under cloth is removed by the generator | Tint × (0.93 + 0.14 × NOISE at 4 cm). Pore normal tile (256², mipmapped) through the baked UV and tangent, times a detail weight: 1 lookup (replaces their screen-derivative bump; a derivative cost us 0.42 ms, `docs/agents/stories.md:1667-1673`). Diffuse wrapped per channel (r 0.35, g 0.15, b 0.10) widened by curvature (A+B). Transmission: light from behind × baked thickness, red-orange (their leaf back-light, applied to skin). GGX-type sun lobe (F0 0.028, roughness from the vertex: T-zone 0.32, lips 0.28, lid line 0.25, cheeks 0.42, body 0.45, palms 0.5, nails 0.22), a second "oil" lobe at half roughness, weight 0.15, on the T-zone. `plEnv` × Fresnel × AO, `plGlint` where roughness < 0.35, then `plTone`. Wet regions are slightly darker and redder (their wetness-in-colour idea). 2 fetches | 1 / 1 (`skin`) | About 350 operations; about 3 to 4 % of pixels standing, 30 to 40 % kneeling: about 0.1 ms standing, about 0.8 ms kneeling |
| b | **Face** | In (a): skull, brow, sockets by smooth subtraction, closed lids with a crease and a lid-hinge weight (opened in the vertex stage about each eye's horizontal axis by `pic_eyes`; A), nose (bridge, tip, alae, carved nostrils), philtrum, Cupid's-bow upper lip and full lower lip, chin, jaw, cheekbones, ears (helix, lobe, carved concha at 2 mm). Lashes: a dark opaque ribbon 2 to 3 mm wide (no single hairs: they shimmer). Brows painted in the tint | As (a), with flush on the cheeks, nose and ears, redder lips, cooler under the eyes | in (a) | **Honest level:** a real person asleep at 2 m; a fine sculpture or 2010-to-2015 game character at 0.5 m. Beyond that needs an outside head or scan (each with a licence the owner checks; MakeHuman exports are *said* to be CC0, unchecked; never MetaHuman, whose licence ties it to Unreal). Procedural first |
| c | **Eyes** (built always, under the lids unless `eyes` is on) | Spheres 24 × 16 a side, about 1k triangles | Iris from object coordinates: polar angle and radius into NOISE for radial fibres, elliptical pupil, limbal ring, brown-green; sclera off-white with pink corners and AO; a wet tear-line strip; cornea roughness 0.05; **two world-space glints** (the reflected ray in world space against the sky band above the tree line and the sun disc, smoothstep edges at least 0.014 wide). Each eye sees its own reflection: true stereo parallax | in the `gloss` draw (region branch) | Trivial |
| d | **Hair** | B's short crop: a sculpted shell 6 to 12 mm off the skull, displaced into clumps along a flow field from the crown, ragged hairline; baked strand tangent and along/across coordinates; **about 5k triangles** | Two shifted highlights along the strand (Kajiya-Kay style: narrow white, wide tinted), shifted by 1 NOISE lookup stretched 40:1; roots darker by AO; a coloured grazing rim × AO (their backlight idea); tone | 1 / 1 (`hair`) | 1 fetch, small area. Long locks fanned on the jumper (A) are on the later list: more generator risk |
| e | **Clothes and jumper** | Shells of the body field inflated by 5 to 15 mm inside region masks, cut by planes; hems with real thickness; folds from a slack field (taut over the chest, sagging at the sides onto the blanket, radial at the armpits, bunched at the waistband); a button placket with six buttons and a collar band. Pale-blue linen shirt, sand chino shorts, mustard knit jumper as pillow. **About 9k + 3k triangles** | Linen, twill or knit tile per region (128², height and threads): 1 fetch, used for bump and colour; wrap 0.25; grazing sheen; AO and sun visibility; buttons as a glossy region with glint; tone | 1 / 1 (`cloth`) | 1 fetch |
| f | **Blanket** | 96 × 76 grid lying on a 1 to 2 cm grass layer (edges lifted a little), pressed 1 to 2 cm under the body, radial folds near the contact, one corner turned over, rolled hem with thickness, a short fringe of 2 to 3 mm strands on the short sides; decimated to **about 8k + 2k triangles** | Tartan **computed in the shader** (B; our own sett in dive's family of red, cream and green, `packages/dive/src/sets/picnic.js:140-153`), with fine lines anti-aliased by a per-vertex apparent-size width (no `dFdx`). Twill tile (128²) for bump and threads: 1 fetch. Blanket shade map: 1 fetch. Wool sheen at grazing angles; tone | 1 / 1 (`blanket`) | 2 fetches; about 10 % of pixels standing |
| g | **Grass** | **2,400 tufts** within 3.5 m of the scene centre, none under the blanket. Each tuft 4 curved blades × 5 triangles (about **48k triangles**), 6 to 14 cm tall. Placed at load from a seed. Per instance: position, yaw, scale, colour variation, and AO / sun / pressure read from the ground map **on the CPU** (no vertex texture fetch). Tufts within 3 cm of the blanket's edge are pressed flat and darker. At 3 to 3.5 m from the static centre tufts shrink to zero towards a ragged edge (scale, never alpha). `InstancedBufferGeometry` on a `Mesh`, `frustumCulled` false (so the bench's near ball ignores it: SPEC 925-935) | Vertex stage: bend with height², two-sine sway plus gust, normals pushed upward (their underfelt trick: a soft mat, not knife edges). Fragment: root-to-tip colour (dark olive, mid green, yellow-green, a few straw blades), hemisphere plus wrapped sun × baked terms, a back-light term that makes blades glow towards the sun, tone. No fetch | 1 / 1 (`grass`) | Overdraw about 1.3 layers over the ground and MSAA edges: about 0.5 ms standing plus about 0.2 ms vertex. The largest unknown |
| h | **Plants** | 80 daisies, 20 clover clumps, about 50 triangles each (about 4k), instanced, near the blanket | As grass; clover with back-light | 1 / 1 (`plants`) | Small |
| i | **Ground** | Polar disc of radius 60 m, rings denser near the centre (about 6k triangles); its bounding ball is wider than 40 m, so it is out of the bench's near ball. Drawn after the grass and hero (render order set by hand, front to back) | NOISE twice, the second lookup rotated and warped by the first (their field-texture idea); the ground shade map inside 4 m; soil and thatch under the blades near the centre, painted lawn with faint mowing stripes further out; the per-vertex shade beyond the map (the dark surround); tone | 1 / 1 (`ground`) | 3 fetches; the largest area (about 30 to 45 % of pixels): about 0.5 ms. First target for cuts |
| j | **Picnic things** | `gloss`: green glass bottle (lathe 32 × 24, drawn opaque), two apples, an enamel mug, sunglasses on the blanket (plus the eyes). `craft`: wicker basket (rounded box with a tube handle), a paperback open face down with striped page edges. About **6k triangles**. Contact shadows are in the blanket map | `gloss`: one program with a region branch per triangle; `plEnv` + `plGlint` + Fresnel; bottle with a darker inside tint and a baked green caustic smear on the blanket; lenses roughness 0.05 (the best glint show). `craft`: wicker weave and its bump computed analytically (gradient from the formula, no derivatives) | 2 / 2 | Small on screen |
| k | **Park** | Three trunks with crowns at 6 to 10 m (A's near trees, which explain the shade pool) and a tree-line ring at 30 to 60 m whose top is a polyline of crowns, **in one merged mesh** (bounding ball wider than 40 m: out of the near ball). About 5k triangles | Dark cool green, a warm rim on the sun side, a little haze towards the sky colour (per vertex); tone. No fetch | 1 / 1 (`park`) | Small |
| l | **Sky** | Dome, about 500 triangles, drawn last; **not drawn in AR** (`XR.mode === 'immersive-ar'`) | Analytic: zenith (0.20, 0.32, 0.55), a warm horizon (0.95, 0.70, 0.45) on the sun's side and cooler opposite, sun disc and glow. **The same function as `plEnv`**, so reflections match the sky | 1 / 1 (`sky`) | No fetch |

**Totals:** about **125k triangles** (person with hair, cloth and eyes about 48k; blanket 10k; things 6k; grass 48k; plants 4k; ground 6k; park and sky 5.5k), **11 draws and 11 programs**, no points, **no blended layer**.

**AR (decision 2, recommended a).** Everything is drawn except the sky. The ground disc covers the room's floor and the trees stand where they would, so the bench's AR session measures nearly the VR frame. The sky is about a third of the pixels and has no fetch (inferred: under 0.3 ms). If the owner picks (b), AR draws only a 2.6 m meadow patch with a noise-shaped outline (no blending), the blanket, the person and the things.

## 3. Shared chunks to write

They live in `packages/picnic/src/sets/look.js`: a helpers file, not a set, first in SETS. Not in `tools/engine/`. If the test passes, they map one to one onto the study's TONE, GLINT, NOISE and BAKE engine parts.

**Uniforms (`PLOOK.U`, shared by reference).**
- `uSunDir`, `uSunCol`, `uSkyCol`, `uGndCol`
- `uExpo`, `uGradeMul`, `uGradeAdd`
- `uTime` (story t, set in `update(S, t)`), `uBreath`, `uEyes`
- `uSw` vec4 (glint, tone, ao, sss) and `uSw2` vec4 (detail, grass, far, spare)
- `uNoise`, `uShadeG` + `uShadeGBox` (vec4: x0, z0, 1/w, 1/d), `uShadeB` + `uShadeBBox`

**GLSL functions (our own text).**
- `vec3 plTone(vec3 lin)`: × `uExpo`, then a filmic shoulder (a published ACES fit cited in a comment, or our own rational curve), then the grade (a multiply-add near (0.99, 0.993, 0.971) and (+0.009, +0.013, +0.018), tunable: a warm top and a lifted cool black), then **sRGB encode**. With `uSw.y` = 0: clamp plus encode. It is at the end of every material, the sky included.
- `vec3 plEnv(vec3 R, float rough)`: the sky function. Its bands are the sun disc, the bright sky band between the tree line and about 30° (crowns as a sum of three sines of R's azimuth: the outdoor counterpart of their slit windows) and the dark tree line. Edge widths are 0.014 + 0.3 × rough, so rough surfaces get blurred bands and smooth ones crisp; the floor stops sparkle.
- `vec3 plGlint(vec3 N, vec3 V, float rough, float f0, float ao, float sunVis)`:
  - R = reflect(−V, N) in world space, with V from `cameraPosition` (per eye);
  - `plEnv(R, rough)` × Schlick Fresnel × (1 + 0.6 (1 − N·V)³) × AO;
  - plus a GGX-type sun lobe × sunVis;
  - × `uSw.x`.
- `float plSpec(N, V, L, rough)`: a normalised GGX or Blinn, with roughness floors (skin 0.25, glass 0.05).
- `vec3 plWrap(float NdotL, vec3 w)`: per-channel wrap.
- `vec3 plTrans(N, L, V, thick, tint)`.
- `vec3 plHemi(N, ao)`: AO on the ambient only.
- `vec4 plN(vec2 p)`, `vec4 plN2(vec2 p)`: one lookup, then a second rotated by about 37° and warped by the first's `.rg`.
- Vertex helpers: `plOct(vec2)` (octahedral decode), `plBreath(p, n, w, t)`, `plSway(p, h, phase, t)`, `plLid(p, w, axis, open)`.

**JS helpers.**
- `plNoiseTex()`: 256² RGBA8, repeat, mipmapped; tiling value noise with smoothstep interpolation. R low (period 4); G mid (periods 8, 16, 32, domain-warped by R); B fine (64); A independent (10). Seeded by `MATHS`; one load step, at most 60 ms.
- `plTile(kind)`: pore (256²), linen, twill, knit (128²), made at load from the noise as slope (RG) plus height (B), with a soft-clamped central difference (their relief-map idea).
- `plShade(bin, name)`: DataTextures from scene.bin (RG8, or RGBA8 if RG gives trouble on r128).
- `plLoad()`: fetch, parse the header, Float32 positions, BufferGeometries.
- `plMat(name, {vs, fs, defines})`: a ShaderMaterial with the chunks pasted in and `PLOOK.U` merged; registers itself for warming with a real object type (`compileLate`, `xrWarm`).
- `plSwitch(k, dflt)`: the `HOST.bench.ab` read.

**Credit:** in `packages/picnic/src/README.md`, the Scene pane and the last panel line. MIT asks for its notice only when code is copied; we copy none, so the credit is a courtesy.

## 4. Budgets

| Item | Planned | Cap stated in the package README | Reference |
|---|---|---|---|
| Triangles a frame | about 125k | 150k at 90 Hz | Dive's 40k/60k caps are dive's own (`packages/dive/src/SPEC.md:208-230`). quest-3.json: dive park band 15 calls / 30.2k, skin band 18 / 65.6k; the highest chapter is endo ch3 at 344k an eye (`tools/packages/DRAWING.md:123`). Fill, not triangles, has been the cost |
| Draws | 11 (plus the shell's) | 14 | dive 17 in explore |
| Programs | 11, all warmed at load | 12 | `--against` flags more than 2 new programs once a row exists |
| Blended layers | 0 | 1 | stories.md, faint layers |
| Texture memory (with mips) | noise 0.35 MB, four tiles about 0.4 MB, ground shade 0.7 MB, blanket shade 0.55 MB: **about 2 MB** | 8 MB | DRAWING.md |
| scene.bin download | about 2.5 to 3 MB (geometry about 1.6 MB, shade maps about 1 MB) | 4 MB | drawlab's 2 MB precedent |
| First-visit upload | about 5 MB | | dive run.upKB 139,400 |
| Build | about 15 steps, each ≤ 60 ms: fetch (async); parse person; parse rug and things; noise; tiles; shade textures; grass placement (about 10 ms); ground and park; then one program warm per step; every texture drawn once unseen (`primeCheck`) | **whole build ≤ 1.0 s on q3x** | `docs/agents/shell.md:1380-1385`: stories that built in over about 1.2 s began at 72 Hz on the default settings; 1.03 s or less did not |
| Frame, story's own part | standing about 2.0 ms (1.5 to 4); bench `near` about 3.0 ms (2 to 6) | 90 Hz: 7.5 ms; 72 Hz: 10.3 ms | 11.1 / 13.9 ms minus about 3.6 ms not the story's (`docs/dive-look/README.md:249-257`; unknown for a package without dive's ruler) |

## 5. Measurement plan on q3x

Rules for every job:
- `--hs q3x`.
- First `node tools/bench/bench.mjs status`: test exit code 3 before parsing. The job needs q3x idle in bench mode and no other agent measuring.
- The bench enters AR (decision 2).
- A vsynced mean sits at the period, so pass or fail is read from missed frames, p95, over-25 ms frames and VrApi GPU busy at the chosen rate. A feature's cost is read at the fair 120 Hz where frames exceed 8.33 ms, else as the GPU-busy difference × the period (1 % at 90 Hz ≈ 0.11 ms).
- Before the first job of each kind, use `--dry` to confirm whether `--t` is story or recording seconds (dive's recording is 1.1 × story time, `docs/dive-look/README.md:345`).

**0. Baseline: dive at the same moment.**
- `node tools/bench/bench.mjs whole dive --hs q3x --pics 12`: the study's Experiment 0. Read the 5 s slices over story t 65 to 81.
- `ab dive dive.none 0 0 --t 69.5 --sec 10 --rounds 2 --hs q3x`: a null A/B on a switch dive never reads, so four still stretches with the picnic drawn and the skin opaque (Z ≈ 0.77). Their spread is the noise floor.
  - Repeat with `--view near`, with `--with hz=90`, and with `--with hz=72`.
  - Repeat at `--t 71.7` (glass half on: the heaviest point of the moment).
- Pictures: `send devshot n=1 --to adb --hs q3x` at t 69.5 fixed and near, then `devshot <id> --out <scratch dir>`.

**1. Serve the package.**
- The first version is pushed to `dev` by the main conversation after `node tools/prepush.mjs`, in the same commit that adds `picnic` to `skip` in `bench/plans/after.json` and `dev.json`.
- Wait until status shows q3x asking again with the new index.
- Later rounds: `overlay put picnic --build`, then `overlay status`.

**2. Budget.** `budget picnic --hs q3x`, then `budget --read <id>` per chapter: calls, triangles, uploads, programs. Its row goes into `tools/bench/budgets/quest-3.json` only on the owner's say.

**3. Whole runs.** `whole picnic --hs q3x --pics 3`:
- at the fair 120 Hz, then with `--with hz=90` and `--with hz=72`;
- each also with `--view near` (the head a third of the way to the person, blanket and things: about kneeling height, since the ground, park and grass are kept out of the ball) and once with `--view inside` (the head at the blanket: the worst fill).

**4. A/B rounds.** `ab picnic <switch> <a> <b> --t 8 --sec 10 --rounds 2 --hs q3x`, at fixed and at `--view near`, at the fair rate, then the ones that matter at `--with hz=90`:
- `picnic.look full plain` (the whole look's cost)
- `picnic.glint 1 0`
- `picnic.tone 1 0`
- `picnic.ao 1 0`
- `picnic.sss 1 0`
- `picnic.detail 1 0` (near)
- `picnic.grass 1 0.5`, then `1 0`
- `picnic.far 1 0`

**5. Pictures side by side.**
- Devshots of picnic at t 8 (fixed and near), picnic in explore with eyes open (near), dive t 69.5 (fixed and near), and picnic with `look plain`.
- Shown as one contact sheet at 640 px, at most about 20 images.
- Headless pictures only decide direction.

**Pass marks.**

| Test | Pass |
|---|---|
| 90 Hz, fixed view, two runs | ≤ 4 missed in 900 frames (10 s); p95 ≤ 12.1 ms (our healthy 9.1/8.33 ratio scaled to 90 Hz); GPU busy ≤ 90 % |
| 90 Hz, near view | ≤ 10 missed in 900; otherwise 72 Hz holds ≤ 4 missed in 720 |
| Inside view | holds 72 Hz (≤ 4 missed in 720); noted, not a gate |
| Whole run at 90 Hz | every slice ≤ 1 % missed; no frame over 25 ms after the first 2 s |
| Build on q3x | ≤ 1.0 s (`open`'s build time) |
| Full look minus plain | ≤ 1.0 ms fixed, ≤ 1.5 ms near |
| Each feature | ≤ 5 % GPU at 90 Hz (about 0.55 ms); full grass ≤ 1.2 ms |
| Look | the owner, from the sheet and then worn, calls it clearly richer than dive's moment, and "a person, not a mannequin" at standing distance. Kneeling, the owner's judgement of the face decides whether an outside head is worth a licence check |
| Worn checks | no shimmering grass, lashes or fringe; no sparkling specular; glints comfortable in stereo. Untested until worn |

## 6. Build plan

**Who does it:** one Opus builder in two stages with a headset checkpoint between (B's order, decision 3), then one Sonnet review and one Opus fix round. If the builder's context runs out, the main conversation starts a second Opus builder for stage B from the first builder's notes. There is still one review and one fix round.

**Stage A: cost first, the person roughly sculpted at full triangle count.**
1. `new.mjs picnic --title "On the blanket" --set meadow`; `story.json` as in section 1; `e5_xr.js` after the tutorial's. Then build, scan, and `check.mjs packages/picnic --load` green.
2. `look.js`: every chunk, the noise and tiles, `plMat`, the switches.
3. The generator end to end: field library, sparse nets, QEM, field normals, BVH bakes (AO, sun, thickness, curvature, disc occlusion, both shade maps), pack, `--check`. Use a coarse sculpt of every region at the **full** triangle budget, so the cost is real.
4. Sets `meadow` (ground, grass, plants, park, sky), `rug` (blanket, things) and `person` (skin, eyes, hair, cloth, gloss). LOAD steps, warming, render order. All materials with their final structure.
5. Timeline, panel lines, the Scene and Look panes in both forms, `COLLAB_V` 1, README (switches, budgets, credit, how to run the generator), minis.js and icon.
6. `src/test-picnic.mjs`:
   - the header hash;
   - two `update`s at one t give the same uniforms;
   - every vertex ≥ 0.35 m from the seat with the floor at −1.6 and −1.0;
   - triangles, draws and programs within the caps;
   - bakes in range (no NaN; AO and visibility between 0 and 1);
   - the shaders compile headless.
7. Headless checks:
   - `node --check` on main.js;
   - `node packages/picnic/src/build.mjs --check`;
   - `node tools/packages/scan.mjs`;
   - `check.mjs --load`;
   - `gen_scene.mjs --check`;
   - the own test;
   - one smoke block at most, as `node tools/smoke-all.mjs --blocks "<the packages block>" -j 1 --logs <scratch dir>`;
   - about 12 headless 640 × 400 shots (stand, kneel, grass view; full and plain) in a scratch folder.

Then **the main conversation** pushes, measures section 5 (steps 0 to 4) and shows the owner the sheet. Stage B starts if 90 Hz or 72 Hz passes. Otherwise cut first (section 7).

**Stage B: fidelity.**
8. The face, ears, hands and fingers with nails, feet with toes at 2 mm; clothes folds, placket and buttons; hair flow; painted tint and roughness; breathing weights; lid hinge and the open-eye material.
9. Tuning against the picture sheet (one round with the owner); then the test and shots again (about 20 shots: each view, eyes open, each switch off).

**Brief rules (CLAUDE.md).**
- A worktree on its own branch; commits by explicit path, ending as the session's attribution says; no push.
- No `rm`, `git stash`, `kill`, `pkill` or bare `sleep` (waits are `node -e "setTimeout(()=>{},N)"`).
- Every long command under `timeout` of at most 590 s; the generator's `--part` caching keeps each run inside that.
- No bench command.
- Never read or run the Cloud Forest repository: work from this spec only.
- No recursive grep of the repository: name folders. Big files by Grep and line ranges.
- Notes appended by shell redirect to a scratchpad file; no report files written with the Write tool.
- Never end a turn with a command still running in the background.
- Plan codes always come with words.

**Only the headset can judge:** the frame times and GPU; grass, lash and fringe shimmer under MSAA (inferred 4×, `tools/shell/index/25-start-page.js:46`) and foveation (0.5 fixed, `tools/engine/e5_xr.js:873`); glint comfort in stereo; life-size scale and the floor height; how kneeling feels; the face's realism; whether AR or VR reads better. Report all of these as untested until worn.

**Tokens.**

| Part | Base estimate |
|---|---|
| Stage A builder (Opus) | 1.5 to 2 M |
| Stage B builder (Opus) | 1.5 to 2 M |
| Review (Sonnet) | 0.3 M |
| Fix round (Opus) | 0.6 M |
| Two measuring passes (Sonnet) | 0.6 M |
| One look-tuning round | 0.5 to 1 M |
| **Total** | **about 5 to 6.5 M**; our estimates have run two to three times too low, so **plan for 10 to 16 M** |

## 7. Risks and what we cut first

**Risks.**
1. **The face** reads doll-like or uncanny up close. Mitigations: eyes closed by default (decision 1); field normals and region-weighted decimation against faceting; an outside licensed head only on the owner's word.
2. **Grass fill and MSAA edges**: the largest unknown in cost. Its switch measures it.
3. **Per-vertex shadows too coarse** (a finger's shadow on the belly). Mitigation: decimation weighted by the visibility gradient, or project the person into a small body shade map.
4. **Build over 1.0 s** starts the default headset at 72 Hz. Mitigation: move the texture builders into scene.bin.
5. **Generator run time and memory** (QEM and BVH are new to us). Mitigations: `--part` caching, 2 mm and 5 mm cells, a 4-minute target.
6. **Specular sparkle and shimmer** in stereo. Mitigations: roughness floors, band widths that never reach zero, no alpha cards, no blade under about 2 px.
7. **The bench measures AR.** If decision 2 is (b), VR is not measured; one VR check is needed then (`benchxr=vr`, SPEC 9.2, a bench-setup step the owner must allow).
8. **A fixed sun** means explore cannot move the light. Accepted for a test.
9. **The tone curve must write sRGB**, or the scene looks washed out against the panels.
10. **The 3.6 ms overhead** is dive's; ours is unmeasured.
11. **Real outdoor light** is harder to make convincing than their dark studio. The pool of evening sun is the bet.

**Cut order if the frame does not fit** (least harm first; never cut the tone curve, the baked AO, sun visibility and shade maps, or the glints on skin, lenses and glass):
1. Grass to half (1,200 tufts) and its radius to 2.5 m.
2. Ground NOISE from 2 lookups to 1; a plainer, darker surround beyond 3 m.
3. Plants.
4. The park's near trunks (keep the tree line).
5. The second ("oil") skin lobe and the hair's second highlight.
6. The skin pore lookup (the detail switch off).
7. Glints on cloth and blanket.
8. The blanket's twill lookup.
9. Then accept 72 Hz, which the owner allows, or let the shell's ladder take a 0.9 view scale.

**Later, not in this build:** motes, moving dappled light, the butterfly, a ladybird, long hair, fallen leaves, the Ferris wheel's silhouette, an afternoon-to-evening sun (a second baked sun), an outside head.

**Key paths:**
- `/home/user/airportnetworks/docs/history/cloud-forest-study-2026-12-20.md`
- `/home/user/airportnetworks/packages/tutorial/src/engine/e5_xr.js:1-17`
- `/home/user/airportnetworks/packages/dive/src/sets/body.js:118-120, 203-213`
- `/home/user/airportnetworks/packages/dive/src/sets/picnic.js:116-153`
- `/home/user/airportnetworks/tools/bench/SPEC.md:75, 925-950, 1517-1521`
- `/home/user/airportnetworks/tools/bench/bench.mjs:629-639, 1033`
- `/home/user/airportnetworks/bench/plans/after.json:7`, `/home/user/airportnetworks/bench/plans/dev.json:7`
- `/home/user/airportnetworks/tools/spec/surface.json:41, 104`
- `/home/user/airportnetworks/docs/agents/shell.md:1380-1385`
- Merge notes: `/tmp/claude-0/s/566505100989/scratchpad/picnic/merger.txt`
