# three.js: the two copies, the compat file and the tools

Three.js stage 1 (plan row TJ) moves the app from r128 to r187 keeping today's look and behaviour. Since the flip (step 10,
v370) r187 is the default everywhere, the page and every tool; r128 runs only where a tool is told so (`--three 128`,
`THREE_REV=128`, a harness page's `?three=128`) or a developer-mode device chose it, until step 11 takes it away on the
owner's word. Until the flip it was the other way round (`--three 187`, `THREE_REV=187`, `?three=187`).

## What is where

- `three.min.js` (root): since the flip (step 10, v370) r187's bytes, the same file as `three-r187.min.js`: the
  default of the page and of every tool. Until then r128, the vendored copy the app had always run.
- `three-r128.min.js` (root): r128's bytes (`three.min.js` until the flip), loaded where developer mode asks for r128;
  in the relay's `APP_FILES`, not in `sw.js`'s `SHELL`. Goes at step 11, on the owner's word.
- `three-r187.min.js` (root): r187 as a plain script that sets the global `THREE` with plain, writable properties (a
  getter-only namespace broke exposome's `halfSpheres`), and returns it to Node's `require` (its footer). Written by
  `node tools/three/vendor.mjs core 0.187.0`, never by hand; `--check` says whether the committed file is the one
  recorded below. Since the flip `core` writes `three.min.js` too, and `--check` says whether `three.min.js` is the
  same bytes and `three-r128.min.js` the r128 recorded below. Kept for the shells from before the flip, which load it
  where a device chose r187.
- `three-compat.js` (root): a plain script loaded right after either copy, on a page or in a Node `vm` (or, through
  `require`, a function given `THREE`). It sets `THREE.COMPAT = { rev, LIGHT, repairs, ownDepth, r128Only,
  projectionLayer }` (on r187 also `eyeOrder` and `swapMisses`, and `eyeFrames`, `eyeMisses` and `eyeWhy` once a
  headset frame has asked) and acts by revision. On r128 it teaches r128 r187's names (`addUpdateRange` and
  `clearUpdateRanges`, `colorSpace`, `outputColorSpace`, `copyTextureToTexture` in r187's order, `DataArrayTexture`), so
  our code can be written in r187's names only; r128's own names keep working. On r187 it keeps today's look and the
  session seam: colour management off and linear output, r128's additive alpha, depth sensing and the projection layer
  off, one pass for double-sided see-through materials, no forced opaque alpha and one program whether a material is
  see-through or not (`alphaToCoverage` unset reads 0, so r187's `opaque` is never set: a fade's end linked a program in
  the middle of a story; `toJSON` still writes `false`), r128's culling, see-through and opaque draw orders, rotation and point and spot lights'
  falloff, the program linked where r128 linked it (a placeholder geometry with no position yet compiled both as it is
  and, with a stand-in position, and a normal where a mesh holds it, as the model it will hold: r187 keys a program by
  both; a uv, uv1 or colour a model brings later is not lent, and none of ours does), the camera a story draws with
  keeping its own projection, fov and zoom in a headset (r187's `updateCamera` gives it the first eye's; MOLC's levels
  read it; and r187 no longer puts the first frame's fov back at the session's end, so a lens set in the session
  stays, as r128), no draw for an
  object with an empty range but its buffers bound as r128 bound them (crowds' impostors draw every range on them from
  `onAfterRender`, in one `WEBGL_multi_draw` call: without them bound it drew no balls on r187, and a headset raised
  1282), and an attribute's list of update ranges folded into one stretch past 16 (as few as r128's one range);
  `COMPAT.LIGHT`
  (1 or pi) scales the lights a page sets itself. `MeshStandardMaterial` lit as r128 lit it (step 9's reserve): r187
  takes the specular share off the direct diffuse (`* ( 1.0 - F )`, about 4 % darker for a plain surface) and the
  scattered share off the hemisphere's and ambient light (2 to 8 %), and adds a rough metal's lost highlight back (up to
  12 % brighter); compat puts back r128's lines in `lights_physical_pars_fragment` (r128's environment BRDF, its
  `F_Schlick_RoughnessDependent` and analytic fit, for the diffuse's share) and r128's roughness floor, 0.0525, in
  `lights_physical_fragment`; each replaced line must stand once in r187's text (`test-compat.mjs` says when three.js
  moved it; a page on a copy where one is gone lists it in `COMPAT.swapMisses` and warns once on the console, and
  `test-compat.mjs` fails while that list is not empty). Sheen, clearcoat, transmission and anisotropy keep r187's own
  terms after r128's block. `COMPAT.eyeOrder`, read each headset frame: `'eye'` (the default, r187's own: each eye's
  whole list in turn) or `'object'` (r128's: each object drawn for both eyes, a program, its state and buffers bound
  once for the two, and both eyes' opaque draws before any see-through one; the same pixels; `eyeFrames` counts its
  frames). A frame keeps r187's order unless it has two eyes, no transmission, global clipping or override material,
  every item seen by both eyes or neither, and every lit material on the one set of light values, which holds what
  compat computes for the first eye, and no sun or rect-area light (else the frame counts in `eyeMisses` and, by its
  reason, in `eyeWhy`: `eyes`, `transmission`, `clipping`, `override`, `list`, `layers`, `unlinked` (a lit material's
  first frame), `lights`, `light kind`, `light values`). `eyeFrames` and `eyeMisses` count top-level renders, so a
  page that renders two lit scenes a frame counts two. In `'object'` the XR camera's `cameras[1]` stays the second
  eye's own until the first eye's pass has made its last draw (a hook that compares its camera with it finds its eye:
  drawlab's balls), a hook in the second eye reads that eye's viewport in `getCurrentViewport`, and an object whose
  hooks draw it into a render target of their own is drawn for both eyes. As r128, and unlike `'eye'`: a material's
  uniforms are refreshed at every draw (the camera changes each time; about 1 microsecond a draw on a laptop, which
  the probe's `js` shows), a hook's effect on a material another object shares reaches that object in the other eye's
  order (r128's pixels), a nested render in a hook that puts the layer back leaves only that object on the whole
  layer, each next object set to its eye's viewport again (r187's `'eye'` leaves the rest of the first eye's pass on
  the whole layer), and large points that spill past an eye's viewport overlap in r128's order. The bench's probe
  `eyes` (`bench/probes/eyes.js`, `tools/bench/SPEC.md` 44.10) measures the two orders in one session.
  Its temporary repairs of r128 names our code still uses are each listed in `COMPAT.repairs` with the step that ends
  them.
- `tools/studio/vendor-r187/` (step 5): the studio's 14 add-ons, r187's own (`examples/jsm`), each bundled into the plain
  script shape the studio's build pastes, `'three'` read from the global `THREE` and a sibling add-on from `THREE.<Name>`;
  written with its README (hashes, licences) by `node tools/three/vendor.mjs addons 0.187.0`, never by hand (`--check`
  covers it). `tools/studio/build.mjs` builds the studio per copy: `stories/studio.js` and its parts `studio-convert.js`
  and `studio-edit.js` keep r128's add-ons (run only on r128); on r187 `partLoad` takes `studio-core187.js` (SkeletonUtils,
  GLTFLoader, WorkerPool, KTX2Loader, waited for as the studio starts), `studio-convert187.js` and `studio-edit187.js`.
  r187's KTX2Loader runs with r133's transcoder in `basis/` (our KTX2s are UASTC: its `isHDR` question is never reached).
  Two changes of the studio's own to r187's text, in the FBX loader (`PATCHES` in `vendor.mjs`, listed in the folder's
  README), keep r128's behaviour: a rotation key half a turn or more from the one before is kept (r187 drops it: a take
  came out short), and a Z-up file is not turned by the loader (the studio turns it from the file's own up axis). A new
  three.js version: `vendor.mjs addons` stops until each change finds its text exactly once; then smoke `studio` on
  r187 (the Z-up test figure's size and 2 s take, its bones) shows whether both still hold.
- `tools/three/test-compat.mjs`: the compat file's test (in `tools/test-own.mjs`): loud probes of the r187 internals it
  leans on, the r128 half against `K.upload`, both copies giving equal results (Node `vm` and headless Chromium), a
  source guard; `--repairs` prints the repairs left, `--final` fails while any is left.
- `tools/three/count.mjs`: each story opened at load, mid-story and in explore mode, its draws, triangles, programs, GL
  errors and page errors, on either copy (`--three 128` since the flip), written as JSON lines (`--out`) and compared (`--against`).
- `tools/three/pick.js`: the harness pages' one script tag: it writes the tag of `three.min.js` (r187 since the flip) or,
  with `?three=128` in the page's address (or `data-three="128"` on its tag: the miniatures' harnesses and the studio's
  example makers, r128 until step 11), `three-r128.min.js`, then `three-compat.js`, from the folder its own address says.
- `tools/lib/three.mjs`: the Node side's one place: `threeRev()` (`THREE_REV`, 187 by default since the flip),
  `threeFile(rev, root)` (128 `three-r128.min.js`, 187 `three.min.js`; in a tree from before the flip, one without
  `three-r128.min.js`, 128 `three.min.js` and 187 `three-r187.min.js`), `threeFiles(rev, root)` (with the compat file),
  `defaultRev(root)`, `loadThree(ctx, rev, root)` (into a `vm` context, or `require` with compat applied) and
  `routeThree(ctx, rev, root)` (a Playwright context's `/three.min.js` answered with that tree's copy and compat file,
  for the tools' `--three <rev>`; the tree's own default routes nothing).
- The tools' `--three <rev>`: `tools/smoke.mjs` (passed on by `smoke-all.mjs`), `tools/collab.mjs`,
  `tools/bench/test.mjs`, `tools/three/count.mjs` and `tools/spec/contract.mjs` (a file) answer the page's
  `/three.min.js` with that copy followed by the compat file (until step 2 the app's page loads no compat file of its
  own; the compat file runs once however often it is loaded); `tools/engine/same.mjs`, `xrsame.mjs` and `panelsame.mjs`
  take `--three <rev>` for both copies and `--b-three <rev>` for the second only (`same.mjs --fixed`: a fixed clock and a
  seeded `Math.random` on both sides, so an explore view's own motion is no noise and the strict 0 can be shown);
  `tools/engine/shot.mjs --three 128` opens the harness with `?three=128`. Since the flip `--three 187` is the default: no
  route (before it `--three 128` was). Across two trees the picture tools take each tree's own files, so `same.mjs <tree
  from before the flip> . --three 128` compares r128 with r128 and `--three 187` r187 with r187.
- The app's page (step 2; the flip, step 10): `index.html`'s chooser, before the plain tag of `three.min.js` (r187 since
  the flip), writes `three-r128.min.js` where developer mode asks for r128 (`threeRev` `128`) and hides the plain tag in
  a comment, so every other device keeps a tag the browser's preload scanner fetches early; then `three-compat.js`. A
  miss of r128 or of the compat file loads r187 and stores `threeRev` `187-fallback` (r128 tried once more at the next
  load), then `187-failed` (r187 until chosen again); `187`, nothing and the words from before the flip
  (`128-fallback`, `128-failed`) are the default. `three-r128.min.js` is in the relay's `APP_FILES` but not in
  `sw.js`'s `SHELL`, so offline a device on r128 falls back to r187 unless its network-first cache already holds the
  file; the studio's r187 parts (`stories/studio-*187.js`) are in `SHELL` since the flip. A `three.min.js` that is not
  r187 on the default path (a stale cache's r128, or none came) is mended by writing `three-r187.min.js`, the same bytes
  under a name that never held r128; the tools' `--three 128` routes (`routeThree`, `contract.mjs --three`) answer that
  name with nothing, so their r128 stays. A stored `128` from before the flip (then the default, written back by the row
  or the bench's A arm) chooses r128 now: `bench.mjs three default` clears it. Before the flip it was the other way
  round: `three-r187.min.js` written where developer mode asked, `128-fallback` and `128-failed`.

## Known on r187 with compat (after v368)

Steps 3, 4 and 5 put the shell, the shared engine, the stories and the studio on r187's names: `COMPAT.repairs` is empty
(only the r128-only name `LuminanceFormat` stays, never reached) and `test-compat.mjs --final` passes (91 of 91). GL
errors are 0 in every story on r187 (`count.mjs`, starter-net and drawlab included: LABELD's pages and NETD's atlas are
made with no data sent, `source.dataReady` false), lbi's shader errors are gone, and `test-draw.mjs` passes on r187 too
(a LABELD page is made with its levels before its first copy). The stories' own lights and the studio's (also a model's
own) are times `COMPAT.LIGHT`. What is known on r187 now:

- `MeshStandardMaterial` was about 4 % darker (r187's energy-conserving diffuse); since v368 compat puts r128's lines
  back on r187 (above). Dive costs +0.7 ms a frame against r128 (gate 2, step 7, judges it on the headset); v368's
  `COMPAT.eyeOrder` `'object'` is the bench's probe `eyes` for it (above). The tutorial's guide is drawn.
- Programs (step 9b): r187 keyed a program by whether its material was see-through (`OPAQUE`) and by whether its geometry
  had a position and a normal, so a fade's end or a placeholder's model linked programs in the middle of a story (on a
  Quest 3 endo 8, one frame of 100 ms; starter-protein 4, zoom 4, tutorial 3). Compat now keeps one program for both
  (above): none in the middle of a story where r128 has none (`tools/three/count.mjs` counts at load). Left: at load r187
  still links a few more than r128 (a basic material on a geometry with normals and one without: hello 12 against 11,
  starter-protein 13 against 12, tutorial 18 against 15; a placeholder's program as it is, one each: endo 56 against
  55, micro 44 against 43; zoom and lbi as many as r128).
- A story's camera in a headset (step 9b): r187 gave it the first eye's projection, so MOLC sized its molecules for the
  eye's wider view (starter-protein's crowd drew 192.6k triangles for r128's 401.6k, more molecules as far balls, and
  sent five times the fade bytes); compat keeps the camera's own, as r128.
- drawlab's console `computeBoundingSphere` NaN (r187 computes a geometry's sphere for its sort even with
  `frustumCulled` false); mutation's cones 64 triangles fewer (r187 drops a cone tip's degenerate triangles).
- r187 sends an attribute's update ranges one `bufferSubData` each (after merging the adjacent ones) where r128 sent one
  envelope: the same bytes or fewer, more calls, at most 17 a buffer (r187 keeps the list until it draws the buffer:
  compat folds a longer one into one stretch, so a buffer told of changes while it is not drawn, a hidden way of BALLD's
  among them, no longer gathers a range a frame without end). Frame time is the headset's to judge.
- Both copies send our pictures with no colour-space conversion (r128 at every upload, r187 for every picture tagged
  none, sRGB or linear sRGB). The parts of a picture sent by hand (the panels' bands, the shell's sheets) set the same
  as three.js sent the picture whole (the engine's `panelPatch`, `tools/engine/e6_panels.js`, and `shared.js`'s
  `sheetPatch`): on r187 through `renderer.state`, so a `resetState` or an ImageBitmap's upload before them changes
  nothing.
- NETD's sharp atlas has no answer to a lost and restored context (its levels are copied into a texture made again
  without them): GL errors after a restore, on both copies; nothing new.
- Not decidable by `count.mjs`: starter-protein's and starter-zoom's draws in explore vary on r128 alone (on the real
  clock). On one copy against itself `xrsame.mjs --exact` finds 87 values of starter-protein's aim (`.a.pts.1`) apart
  in the sixth place, and the studio's drive one field of its main panel's signature flipping in about a third of runs.
- Light left apart (step 9's reserve, the one-sphere test; `MeshStandardMaterial` now within 1 level of r128 under
  each light kind, roughness and metalness): `MeshLambertMaterial` is lit per vertex on r128 and per fragment on r187
  (a sphere's mean 0.09 levels apart, up to 5 at its edge); a standard material with an environment map differs by
  r187's PMREM (a mean of 2.3 levels, up to 24; 11.1 and 60 before the standard material's lines were put back).
- On a headset r187 draws each eye's whole list in turn, twice r128's program and state changes a frame (dive at 60 s
  in the pretend headset: 264 GL calls a frame, `useProgram` 34; lbi, airports and the tutorial the same doubling):
  dive measured about 0.7 ms a frame slower on both Quest 3s. `COMPAT.eyeOrder = 'object'` gives r128's counts (dive
  217 calls, `useProgram` 17, as r128's) with the same pixels; whether it gives the time back is the headset's to say
  (`bench/probes/eyes.js`).

## For later steps (the review of steps 1 and 2)

- r187's numbers are r187 with compat, not r187 as it comes: the classic `XRWebGLLayer` (compat takes the projection
  layer r187 would choose; `COMPAT.projectionLayer` keeps it, no switch gives it back yet), its own depth sensing off
  unless the bench's `three.zdepth` says `three` (depth only: the layer kind is fixed at load), r128's draw orders and
  culling. A switch for the projection layer, as `three.zdepth` is for depth, belongs to a later step.
- `COMPAT.LIGHT` is applied by the harness pages and the shared engine (step 3); the stories multiply their own lights
  in step 4. Point and spot lights (only the studio's model loaders make one, a glTF's or an FBX's own) fall off as
  r128's on both copies; the studio multiplies their intensity by `COMPAT.LIGHT` in step 5.
- sRGB: every texture the app draws at run time is tagged linear (the studio sets `LinearEncoding` on a model's
  pictures); only the converter's look check (`convert.mjs`) tags 8-bit pictures sRGB, which r187 decodes in hardware
  before filtering where r128 decoded in the shader after: the same apart from edges. No float or compressed picture is
  tagged sRGB anywhere.
- On r128, compat is always loaded: it swaps `THREE.WebGLRenderer` for a subclass (an instance `copyTextureToTexture`),
  adds the `Texture.colorSpace` accessor and wraps `Texture.copy`. Nothing in the app compares the renderer's constructor
  or looks into `WebGLRenderer.prototype` (searched); `test-compat.mjs`'s identity check guards the rest.
- The bench reads GL errors at a stretch's start and end only (`getError` waits for the GPU; SPEC 44.2).

## Recorded values

`vendor.mjs` reads and writes these rows; edit them only by running it. The two `three-r128.min.js` rows are the one
exception: written once by hand at the flip (step 10), when `three.min.js`'s r128 bytes moved there, since `vendor.mjs`
builds no r128 (it only checks them); they go with r128 at step 11.

| What | Value |
| --- | --- |
| `three@0.187.0 integrity` | `sha512-Qiu7R+Cmh8CstZsY1uJOSWnVlfo7ZtNLV7mF8Jltk3LB3AtDu9cRZlcnRKkAk8Y4z6KKw35z7Y7Urd7jWY8etA==` |
| `three-r187.min.js sha256` | `59cb383bd16b3d562bc7f0adf9a88f8abcc6c87d670a75754c1cdf0c28b6a6f1` |
| `three-r187.min.js from` | `three@0.187.0, esbuild@0.25.12` |
| `ktx-parse@1.1.0 integrity` | `sha512-mKp3y+FaYgR7mXWAbyyzpa/r1zDWeaunH+INJO4fou3hb45XuNSwar+7llrRyvpMWafxSIi99RNFJ05MHedaJQ==` |
| `zstddec@0.2.0 integrity` | `sha512-oyPnDa1X5c13+Y7mA/FDMNJrn4S8UNBe0KCqtDmor40Re7ALrPN6npFwyYVRRh+PqozZQdeg23QtbcamZnG5rA==` |
| `fflate@0.6.9 integrity` | `sha512-hmAdxNHub7fw36hX7BHiuAO0uekp6ufY2sjxBXWxIf0sw5p7tnS9GVrdM4D12SDYQUHVpiC50fPBYPTjOzRU2Q==` |
| `tools/studio/vendor-r187 from` | `three@0.187.0, esbuild@0.25.12` |
| `three-r128.min.js sha256` | `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2` |
| `three-r128.min.js from` | `three.min.js until the flip (three.js stage 1, step 10), r128 as vendored` |
<!-- recorded:end -->
