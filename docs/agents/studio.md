# The studio (`stories/studio.js`, `tools/studio/`)

<!-- toc (tools/docs/toc.mjs) -->
- 102: The studio is built the same way (13.9 KB)
- 197: Scenes, models and converting (45.9 KB)
  - 199: What it is (1.1 KB)
  - 210: Scenes (1.8 KB)
  - 229: Models (3.3 KB)
  - 255: GLB first (2.1 KB)
  - 276: Textures: found, added, converted (7.2 KB)
  - 318: The upload page (6.5 KB)
  - 379: Compressed textures (KTX2) (10.6 KB)
  - 476: Pushing a folder (1.9 KB)
  - 495: Fewer triangles and Change texture (6.7 KB)
  - 545: The viewer (1.8 KB)
  - 563: Pictures in the Add pane (3.0 KB)
- 592: The layout and trigger cubes (34.7 KB)
  - 594: `layout.json` (23.7 KB)
  - 811: Trigger cubes (2.2 KB)
  - 833: Cubes for everyone (2.1 KB)
  - 854: Moved by anyone (1.1 KB)
  - 866: Cubes with a key (0.9 KB)
  - 877: Cubes that switch cubes (4.7 KB)
- 920: Screens, paintings and the room scan (17.7 KB)
  - 922: Screens: video and audio players (6.5 KB)
  - 969: Link cards (4.3 KB)
  - 1009: Paintings: drawing in the air (4.4 KB)
  - 1043: The room scan (2.4 KB)
- 1070: Showing by kind of session, and cubes that change and start things (13.3 KB)
  - 1072: AR or VR only (1.2 KB)
  - 1086: Trigger cubes that change textures (4.0 KB)
  - 1123: Trigger cubes that start things (8.0 KB)
- 1195: Sounds (6.5 KB)
  - 1197: Sounds (1.8 KB)
  - 1216: Sounds that follow a model (4.7 KB)
- 1251: Cut-outs, groups, faces, tint and the colour picker (56.6 KB)
  - 1253: Cut-outs (7.8 KB)
  - 1309: Groups (4.9 KB)
  - 1348: Prefabs (40.0 KB)
  - 1708: Faces (0.9 KB)
  - 1718: Tint and brightness (1.4 KB)
  - 1733: The colour picker (1.6 KB)
- 1740: Sequences, pressing, sends to the output page, streams (18.8 KB)
  - 1742: Sequences (3.9 KB)
  - 1757: A story's timing in the lane view (6.5 KB)
  - 1766: Press and hover (2.2 KB)
  - 1775: Sends to the output page (MIDI and OSC) (2.5 KB)
  - 1782: The dub techno demo (0.9 KB)
  - 1793: Streams, trails and loops on the beat (2.7 KB)
- 1817: Networks (17.2 KB)
  - 1819: Networks (Small World): the contract (17.2 KB)
- 1976: Data networks (43.2 KB)
  - 1978: Data networks (slice N2): the item (12.8 KB)
  - 2094: Data networks (step 17): kinds, hubs, layers, sharp pictures, names, labels (5.1 KB)
  - 2144: Data networks (NA): the look, sizes and brightness (4.7 KB)
  - 2188: Data networks (V1): the viewer moved into shared parts (4.6 KB)
  - 2231: Data networks (V2): outside editing (7.2 KB)
  - 2296: Data networks (V1b): every move the viewer makes told to the walk (6.5 KB)
  - 2355: Data networks (V3): small networks as spheres (2.4 KB)
- 2379: Shapes, locks, goggles and behaviours (19.5 KB)
  - 2381: Shapes, empties, locks, the scene's settings and the lobby (7.1 KB)
  - 2446: VR goggles (3.7 KB)
  - 2479: Behaviours (5.0 KB)
  - 2522: Things on walls (3.7 KB)
- 2555: Motions, recorded paths and a model's timeline (30.6 KB)
  - 2557: Motions (3.7 KB)
  - 2592: Recorded paths (13.7 KB)
  - 2710: The ghost, Pause and placing what moves (5.4 KB)
  - 2759: A model's timeline (4.0 KB)
  - 2797: As it moves: clip by distance (3.8 KB)
- 2829: Editing, performance and saving (76.9 KB)
  - 2831: Nothing see-through while editing (3.1 KB)
  - 2861: Performance (4.6 KB)
  - 2903: Editing without the cost (2.7 KB)
  - 2929: Frame time while editing (v242) (48.8 KB)
  - 3389: Editing (11.3 KB)
  - 3490: The panes (5.3 KB)
  - 3539: Saving (1.1 KB)
- 3552: Example scenes, placement, shared rooms and trackers (23.2 KB)
  - 3554: Example scenes (4.2 KB)
  - 3592: Placement in a headset (5.4 KB)
  - 3642: Shared rooms (0.7 KB)
  - 3652: Trackers (0.5 KB)
  - 3660: The Bliss XP room (example scene) (4.1 KB)
  - 3695: The studio tour (example scene) (2.2 KB)
  - 3718: Game screens (0.9 KB)
  - 3729: The tracker guide (example scene) (2.9 KB)
  - 3756: Untested on a headset (2.2 KB)
- 3778: Live sound (v162) (0.9 KB)
- 3789: Props on trackers and a character worn with them (6.5 KB)
  - 3791: The trackers here (0.5 KB)
  - 3798: Props (0.9 KB)
  - 3809: A character worn with trackers (3.0 KB)
  - 3838: Takes (0.6 KB)
  - 3847: Mirror the visitor (1.5 KB)
- 3864: Nice to have, later: glTF round trips (Blender, Unity) (3.5 KB)
- 3920: From CLAUDE.md (1.9 KB)
<!-- /toc -->

Read on demand; the rules every agent needs are in AGENTS.md. The table above has a heading for each feature (`###`, one per bold bullet): read it, then that feature's line range, and `Grep -n '^- \*\*<name>'` finds a feature by its bold name (the index in `tools/studio/SPEC.md` lists the same names). A rule not found here may be in `docs/history/studio-spec.md` (the old, longer text; where they differ, this file is right).

## The studio is built the same way

`stories/studio.js` (*Your own scenes*) is generated from `tools/studio/` (`node tools/studio/build.mjs`,
`--check` as for the tour): the shared kit (`tools/engine/kit.js`), three.js r128's own add-ons from `tools/studio/vendor/` (pasted with their
licence lines, each wrapped so nothing leaks but `THREE.*`), two sets (`stage`, `looks`) and engine parts adapted from the design room's (the
shared-room, headset-setting, subtitle, panels, recenter, framing and sound-effect lines as in every story: the smoke
test checks them in every `STORY_EXTRA` page). This file is the contract (`tools/studio/SPEC.md` indexes its sections; `docs/history/studio-spec.md` is the old telling, section by section, up to v165); `tools/studio/README.md` the
formats guide and the upload page; `relay/README.md` the relay's side.

**Built without comments, in three files (v226).** The build takes every comment and blank line out of what it writes
(a comment that names a licence, and a `/*!` block, stay; the sources keep theirs; `--raw <dir>` writes the files with
their comments too, and acorn's tokens of both are the same). What only converting or editing needs is in two parts of
its own, next to `stories/studio.js` and in `sw.js`'s `SHELL` (after `output.js`, away from the story files
`tools/release.mjs` writes): `stories/studio-convert.js` (the FBX, OBJ, MTL, PLY, STL and TGA loaders with the NURBS
curve, the `GLTFExporter`, meshoptimizer's simplifier) and `stories/studio-edit.js` (`TransformControls`, the page's
arrows). Each registers `self.STUDIO_PARTS[name] = { v, make(THREE, fflate) }`; `partLoad(name)` in `studio.js` fetches
`stories/studio-<name>.js?v=<hash>` once a page and refuses a part whose `v` is not its own build's (`PART_V`), so a page
never runs parts of two releases. The convert part comes the first time the converter needs it, awaited inside its own
async steps (`load` for those formats and a TGA picture, `toGLB`, `reduce`: the busy words they show already cover it);
`exporterLoad()` and `meshoptLoad()` are promises now (a test that builds a GLB in the page awaits `exporterLoad()`).
The edit part is fetched by a load step before explore mode is set up (`editWait`), never with `&visit`; if it fails
the page has no arrows (as when three.js lacked them) and says why in the console. Not split, as they share the
story's closure: the engine parts (upload, Fewer triangles, the viewer, the examples, the sequence view, trackers and
the puppet), and `ik.js` (the puppet builds its solver, `makeIK`, when the closure runs, before any load step).

**The studio on both copies of three.js (v366, plan row TJ stage 1, step 5).** One studio code; where the copies differ
it reads `THREE.COMPAT` (`R187`, `LIT` at the top of `engine/e2_scene.js` and `engine/convert.js`). Details and the list
of what changes: `tools/studio/README.md`, "On both copies of three.js".
- **Add-ons per copy.** r128's are `tools/studio/vendor/` (unchanged, kept until r128 goes, step 11); r187's 14 are
  `tools/studio/vendor-r187/`, bundled from r187's own add-ons (the npm package) by `node tools/vendor/three.mjs addons 0.187.0`
  (never edited by hand; its README and `tools/vendor/manifest.json` have every hash; `three.mjs --check` checks them). `PATCHES` in `three.mjs` changes
  r187's FBX loader twice to keep r128's behaviour: a Z-up file is left to the studio's own up-axis guess
  (`CONV.fbxGuess`), and a rotation segment of 180 degrees or more keeps its end key. A patch that does not match exactly
  once stops the vendor run.
- **Parts per copy.** `build.mjs` writes r128's `stories/studio.js`, `studio-convert.js`, `studio-edit.js` and r187's
  `studio-core187.js`, `studio-convert187.js`, `studio-edit187.js`; `THREE.REVISION` chooses (`coreWait`,
  `engine/e10_app.js`). Since the flip (v370, r187 the default) the r187 parts are in `sw.js` `SHELL`, so the studio opens
  offline on r187; r128's three parts stay in `SHELL` too until step 11. `tools/docs/arch.mjs` shows them as a group of
  their own.
- **The exporter.** `parseAsync` on r187; r128's `parse` stays. A picture written as JPEG says so
  (`userData.mimeType`); textures stay RGBA on r187.
- **KTX2's capture** (`engine/ktx2.js`, `capture(fn, root, ms)`): on r187 only the canvases made during the window and
  drawn from the export's pictures are taken; the window closes when the export settles or after `ms`. r128's export is
  synchronous and its window too. r133's `basis/` transcoder serves r187's `KTX2Loader` (no `basis187/`).
- **The second UV set** is `uv1`, picked by each texture's `channel` (no `uv2` copy on r187); the board's shader reads
  `vMapUv`.
- **Colour spaces**: `colorSpace` for `encoding` (the `asIs` helper keeps r128's encoding reads exact); a copy of a
  texture gets its own `Source`.
- **Lights** are times `COMPAT.LIGHT`, a model's own too on r187.
- Also on r187: `getHelper()` for the arrows, `applyBoneTransform`, `pixelStorei` through the renderer's state, world
  matrices forced by hand for the nodes the studio places (`uwOwn`), a skinned mesh's grown bounding sphere kept.
- **A picture that grows** (v367): r187 sizes a texture's room on the card once, so a canvas that grows after it was
  sent is let go first (`dispose()`, r187 only): the tags' canvas (`atPlace`), the headset's hover and selection labels
  (`labelRedraw`), a screen's bar (`scrBar`). v366's headset look found every editing tag garbled on r187 without it
  (`docs/headset-runs.md` part 81); details in `tools/studio/README.md`, "A picture that grows".
- Tests: `test-ik`, `test-prefab`, `test-images` and `test-ktx2` run on both copies with `THREE_REV` (`testing.md`);
  `test-top` (the top-level reader, `top.mjs`) needs no three.js.
  r187's `MeshStandardMaterial` was about 4 % darker; since v368 compat lights it as r128 did (`tools/three/README.md`).

**Shared engine parts (v270; every area since 5 December 2026).** Where a piece of the studio's engine is the same text
as a whole part of the stories' shared engine (`tools/engine/e1_head.js` to `e7_app.js`), the studio takes that part
instead of keeping a copy: the start of the head (`D2R` to `css`, `K` with the kit's place), story-clock, label and
timeline helpers (`e3_story.js`), the headset's mode switches, caption, panel pose, sticks, own axes, Stories screen
hooks, `xrResize`, `xrMsg` and visibility (`e8_xr.js`), the panel canvas basics and fades (`e9_panels.js`), the slideshow,
sound-effect lines, `applyTheme`, `LOAD`, `loadStep` and `warm` (`e10_app.js`), and `XS`, `collabView~2`,
`collabSetView~2`. Such a file opens with a line `//#from <area>` (one area a file, as a story's engine file) and names
the parts on `//#use` lines where the pieces stood, expanded by `tools/engine/parts.mjs` as a story's build does (a line
may name a group of `tools/engine/groups.mjs`, resolved first as a story's is: `//#use @netview`, V1). To list
them: `grep -n '^//#from\|^//#use' tools/studio/engine/*.js`. A piece stays the studio's own only where it differs from
the part (a word, a line, or a part that holds more than the studio has there: `AUD`, `_placed`, `viewDir`); the nearly
identical ones came over in step E2b. The build fails, naming the name and the file, when a name a taken part
declares at top level is declared at top level again (by the studio's own text, the kit, the sets, `ik.js` or another
part); it also fails, and its `--check` with it, when the built studio declares any name twice at the top level of its
closure, whoever declares it (18 December 2026, the modularity and code review's row 12, step 0): two `const`s would fail as
the page loads, two functions would let one win by its place. It names the name and both places by file and line (a file
with a `//#from` line by its own line; a declaration inside a pasted part as counted with the parts pasted). The reader
is `tools/studio/top.mjs` (`statements`, `declared`, `topNames`, `topClash`; no parser: it knows strings, template literals
with their `${}`, regular expressions and comments, so the workers' `let M` at column 0 inside `ktx2.js`'s and
`netconv.js`'s template literals is no statement), the same code `test-prefab.mjs` takes the studio's own code out of
`stories/studio.js` with; it adds about 0.2 s to the build (about 1.2 s before, 1.4 s after). Its test:
`node tools/studio/test-top.mjs`. The build also fails on a `//#use` before a `//#from`, an indented `//#use` or `//#from` (it would be dropped without a word), an
unknown area or an unknown part. The parts taken are held to a list kept by hand, `tools/studio/taken.txt` (one line a
part, `<area> <part>`, a variant by its full name such as `xrTip~2`, in the order the build meets them): the build and its
`--check` fail, naming the parts missing and extra, or the first place the order differs, when the parts really taken
differ from it. Edit the list with the `//#use` line; `node tools/studio/build.mjs --taken` prints it as taken, and
nothing rewrites it by itself, so a line moved within a file or between files shows in the list's diff. One limit
remains: nothing proves a moved `//#use` line harmless beyond that diff and the smoke block `studio`, so a const taken
by `//#use` stays above the code that reads it at load. `node tools/engine/all.mjs --check`
proves every part taken is the same text, comments aside, in `stories/studio.js` and in every story that takes it.
After a change to a part the studio takes, rebuild the studio (`all.mjs` does) and bump `VERSION`.
Since networks-v288 (step E2b) the studio takes 137 parts (`node tools/studio/build.mjs --taken` prints them under one comment line; 115 after E0). Since networks-v289 (slice T1) it takes 143: its text code (`vfont`, `wrapLines`, `textBlock`, `fitText`, `fitTitle`, `vButton`, with `cssColor` and `rr` named beside them) is the shared one in `tools/engine/e6_panels.js` (the memo `TXW`, `setFont`, `textW`), its own `xrFontsIn` is gone and `xrEnterScene` clears the memo; 143 is the count of `--taken` lines that do not start with `#`. The headset and panel pieces that differed only by a line are taken too, the studio stating what is its own: `XR` (the studio's fields added after it with `Object.assign`), `xrPlace` (it states `xrPlaceLife(v)`), `xrRecenter` (`xrLifeHome`), `xrRecenterAsk`, `xrRelease`, `xrStart`, `xrAdopt`, `xrEnterScene`, `xrFreshStart` (the new stated names `xrRecenterRoom`, `xrDragEnd`, `xrFloor`, `xrFontsIn`, `xrFreshHome`), `placeLabelXR`, `trigOnly`, `HS`, `drawStoryPane`, `sigMain` (`sigMainX`, `sigMainS`) and `drawMain` (`xrModeBtn`). Left the studio's own, in groups: where the studio is ahead (its label pool, `dropSprite`; its text work moved into the shared parts in v289), taking the shared part would lose that work; where the shared part is newer or holds more (`xrWarm`, `labelSprite`, `labelSign` compile through `compileLate`; `LBL_STYLE`, `labelWords` and `VC` carry colours the studio never uses), taking it would change when shaders compile or what a label could look like, so the owner decides; and where the studio's order or targets differ (`xrIdle`, `xrController`, `steers`, `trigFree`, `xrEnded`, `xrSetup`, `xrFace`), taking it would change behaviour. After touching `e8_xr.js`, `e9_panels.js` or a part the studio takes, run the two studio proofs against the state before and expect exit 0: `node tools/engine/xrsame.mjs <base dir> . --exact --keys studio` and `node tools/engine/panelsame.mjs <base dir> . --keys studio` (`tools/studio/same.mjs`; `docs/agents/testing.md`, "Other tools").
Since networks-v290 (slice T4, a shell-only release) it takes 157 (`--taken`, counting the lines that do not start with `#`). New: `VC`, `LBL_STYLE`, `labelWords`, `labelSprite`, `labelSign`, `dropSprite`, `compileLate`, `drawStoryEl` (with `XR_STEP_LINES = 3` and `XR_STEP_COL = 'var(--amber)'` stated), `placeLabels~2` with `labelRead`, `resize` (with `STRIP_FIT = 0`), and the real floor (`xrFloor`, `xrFloorRead`). The label plate `labelPaint` is one copy for the stories and the studio: when `L.pool` is set and a `labelPool` function exists, it hands the canvas to `labelPool`, the studio's pool (1024 wide, grown in steps of 256, sent in part, no mipmaps); the studio's `labelTex` sets `L.pool = 1` for its own labels, and no story sets it. `labelPool` and `pC` are stated names (`tools/engine/hooks.mjs` `STATED`). Stays the studio's own: `labelTex`, `labelRedraw`, `labelSend`, `labelAspect`, `LBLX`, `labelRep` (the pool's in-place redraws; the shared fit path would drop a label on a redraw), its `xrWarm` (the shared one stays marked as warmed when a compile throws), `evalTrack` and `view` (they need `LIN`, `LOG`, `logMix` and `FIT`, which the studio lacks) and `stickScroll` (tied to `X.scroll*`, which only the studio's explore pane writes; the shared panes do not scroll). The two extras: the real floor moved into the shared engine (`xrFloor(session)` clears `XR.floorSpace` and `XR.floorY` and asks for `'local-floor'`; `xrFloorRead(frame, ref)` reads its height each frame; a taker clears both names in its `xrEnded`); no story takes it, so to switch it on a story would add `//#use xrFloor xrFloorRead`, call them from its session start and frame, and clear the two names at the end. No story does. Stick scrolling did not move. Nothing looks different: the proofs gave 0 differences against v289.
Since networks-v291 (slice T3) it takes 163 (`--taken`, counting the lines that do not start with `#`). New: `panelTick` (which holds `panelHover`, `HOV` and `HOVCV`), `panelFade`, `panelSend`, `panelPatch`, `sigFoot` and `drawFoot`. The studio states `PANEL_SIG_FIRST`, `HOVER_PATCH`, `HOVER_OWN` and `FADE_WHOLE` as 1, `arrFoot()` as nothing, `sigFootX()` and `drawFootX(ctx, P)` with its own hint (`footHint`). Stays its own: `xrWarm` (the shared one turns `XR.warmed` from null to undefined in 30 moments and `same.mjs`'s `compileLate` watch refuses its warm-up Group), `barsTick` and `pickersTick` (only the studio has bars and colour pickers), the clipped fade (it changed pixels in two moments, so `FADE_WHOLE`) and the footer's words. Only the footer's signature string is named noise in `same.mjs`.


## Scenes, models and converting

### What it is

- **What it is**: a room where the owner's own models (FBX and other formats, textured, some animated) are placed and
  their places saved, with trigger cubes that show and hide them by where people go and spatial sound emitters. Not one of the stories: its entry is in `STORY_EXTRA` (alone since the
  design room was parked, v217; kick *Studio*, title *Your own scenes*, colour `#e6d3b8`, icon `studio.stage`, `life: true`). It is
  no story and not counted (its only card is the link card *Studio* under Experiments, Earlier experiments: v200,
  moved v404); that card, `#studio`, the menu's *Studio* (Settings tab), a station or the relay's `/upload` open it. No narration: one short intro (5 s: the scene from a little way off, then the walk up to it) for a new
  wearer or Replay, then explore mode, the scene; its end never starts Repeat. The two files the owner sent as examples
  (an atelier scan, binary FBX, 397,066 triangles, an 8,192 px JPEG inside, in centimetres; a rigged figure, binary
  FBX, one 51 s take, its PNG beside it, Z up) are kept outside the repository, as every scene of the owner's is.

### Scenes

- **Scenes.** A scene is one folder: models, their textures, sounds and `layout.json`, where everything placed stands.
  An item is one thing placed: an object (a model file placed once; one file may be placed many times), a trigger cube
  or a sound. What the studio makes goes into the scene's `models/` (GLB), `sounds/` and `originals/` (the files as they
  were given, so a model can be converted again); files elsewhere in the scene work as well. The scenes come from the
  relay (`--scenes <dir>`; `HOST.collab.relayFind()` finds it: "The studio's scenes on the relay" under "Shared rooms"),
  else from a plain folder next to the app (`scenes`, or `&scenes=<relative folder>`: only a relative path, no `//` or
  `..`) that `node tools/studio/scan.mjs <folder>` describes (`index.json` and `<name>/files.json`, what the relay's
  API answers, by the same rules, `relay/scenes.mjs`; read only, so *Download layout.json* in place of Save). The scene
  opened: the link's `&scene=`, else the last used here (`studioLast.<source>` in `localStorage`), else the only one,
  else the list (*Pick a scene*). The relay's watch keeps it current: a changed file is fetched again and its items
  rebuilt where they stand, a new file shows in the Add list, a scene that comes or goes changes the picker, and a
  layout saved elsewhere updates *Saved* (it never replaces what is placed by itself). With a password the studio
  fetches every file with it (the loaders through their `LoadingManager`'s `setURLModifier`, `?token=`; sounds and
  JSON with `Authorization: Bearer`); the first 401 goes to the shell once (`HOST.collab.relaySaw`), which asks where it
  always does, and the studio then asks nothing more of that relay until the shell holds another password (seen alike
  twice, 2 s apart), when it lists the scenes again and fetches what was refused.

### Models

- **Models.** GLB and glTF (`GLTFLoader`: PBR materials, every clip, KTX2 textures since v151: "Compressed textures (KTX2)" below; no Draco or Meshopt, which its card says),
  FBX (binary or ASCII, version 7 and up), OBJ with its MTL, PLY (vertex colours) and STL. Textures a file names but
  does not hold are found in the scene's pictures by the ladder ("Textures" below; the author's own path ignored); one
  not found leaves the model untextured and its card says *Missing texture x.png: put it in the scene's folder* and
  offers pictures for it. Textures
  over 4,096 px are drawn down before they reach the GPU (`&maxtex=` 512 to 8,192; the card says so: the atelier's 8,192
  px JPEG alone would take about 340 MB of a Quest's memory; every texture reaches the GPU as raw pixels, 4 bytes each and a third more for its mipmaps: 21 MB at 2,048 px, 85 MB at 4,096, 341 MB at 8,192). What a Quest 3 offers (the owner, 16 November 2026, from v150's Debug tab): textures of at most 8,192 px a side in Quest Browser (its Adreno 740 takes 16,384 natively, but the browser's WebGL stops at 8,192, so nothing larger can work there), and ASTC, ETC1 and ETC2 among its compressed formats, so KTX2 textures with Basis UASTC reach it as ASTC 4x4 (8 bits a pixel: 85 MB at 8,192 px, 21 MB at 4,096; built in v151 with r133's KTX2Loader: "Compressed textures (KTX2)" below). The units and up axis are guessed when a file is first
  placed and then stored in the item (`s`, `q`), so a layout never changes when the guess does: an FBX's
  `GlobalSettings` (`UnitScaleFactor`, `UpAxis`, `UpAxisSign`, read from the file's bytes, since the loader ignores
  them), taken when they make the model's largest side 5 cm to 60 m, else 1 unit is 1 m if that does, else it is sized
  to 1 m; glTF is metres and Y up; OBJ, PLY and STL say nothing, so metres, centimetres or millimetres, whichever fits.
  The card's Scale line says what the file said and what was made of it. The atelier comes out 7.4 m wide (scale 0.01),
  the figure 1.66 m tall (stood up from Z up). One file is loaded once and cloned per object (`SkeletonUtils.clone` when
  rigged), each with its own `AnimationMixer`; a file no object uses any more is dropped and its GPU memory freed. Each
  object is *lit* (a sky and ground light, one over your shoulder; glTF's PBR gets a soft room-like environment) or *as
  scanned* (unlit, its own colours: photogrammetry has its light in its texture); a mesh without normals starts as
  scanned, and lit it is shaded flat. An FBX material of opacity 0 with no alpha map (3ds Max's habit) is drawn solid,
  and the card says so. The card: its file, size in metres as placed, triangles, textures and their sizes, clips and
  warnings, with Quest budgets (shown, never refused): over 500,000 triangles in the scene, 300,000 in one model, more
  than 6 textures over 2,048 px. A model loading (or one this device cannot find) is a grey box with a line of text
  where it will stand: parsing a big FBX stalls the page for seconds (more on a headset).
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Wrap the vendored loaders (three.js's own loaders and `fflate`, `vendor/`) so their globals do not leak beyond `THREE.*` (fflate's UMD must not need `module` or `define`).

### GLB first

- **GLB first**. One converter (`tools/studio/engine/convert.js`,
  `makeConverter(THREE, hooks)`) serves the studio, its Upload pane and `tools/studio/convert.mjs`: it bakes the guess
  in (metres, Y up), draws textures down (to the page's texture kind: KTX2 at most 8,192 or 4,096 px, the default since
  v151, or JPEG/PNG at most 4,096 or 2,048, *For Quest*'s old default; opaque ones as JPEG, the rest PNG), makes
  Phong and Lambert materials standard ones, fixes the opacity-0 quirk, welds repeated corners, keeps animations and
  skins, and records what it did in `asset.extras.studio = { from, s, q, at, scan }` (`from` the original's path in the
  scene, `s` and `q` the scale and turn baked in, `scan: true` for a mesh without normals). It turned the atelier's 14
  MB FBX into an 11.4 MB GLB that parses in 0.3 to 0.7 s instead of 1 to 2 s, and the figure's 3.7 MB into 3.0 MB with
  its skin and take exact, 0.03 s instead of 0.55 s. *Convert to GLB* (pages only, editing on; a headset says *Convert
  on a laptop*) on an object's card, and *Convert every model* in the Add pane: with a relay that takes uploads the GLB
  goes to `models/<name>.glb` and every object placed from the original switches to it where it stands (`s' = s / b`,
  `q' = q * r^-1` for the baked scale `b` and turn `r`; one change, one Undo step, for everyone at a station); else it
  is downloaded. The Add list shows `models/`, `sounds/` and everything outside `originals/`, with `originals/` folded
  under *Originals*; a GLB whose record (read from its first bytes with a `Range` request) names another file of the
  scene, or without one has its base name, stands for it, and a placed original's card offers *Switch to the GLB*.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - **One converter, two places.** The conversion code is one module (`tools/studio/engine/convert.js`, or where it fits) used by `convert.mjs` in its headless page and pasted into `stories/studio.js` (with `GLTFExporter`, now in the app, loaded only when converting: see the vendor README).
    - Progress and the result are said; a failure changes nothing.

### Textures: found, added, converted

- **Textures: found, added, converted** (`docs/history/studio-spec.md` has it in full). The browser shows PNG, JPEG, WebP, GIF, BMP and AVIF, TGA goes through `TGALoader`, and **TIFF** (none, LZW,
  PackBits, Deflate; 1 to 16 bits; grey, RGB, palette, CMYK), **PSD/PSB** (the merged picture) and **DDS** (uncompressed,
  DXT1, DXT3, DXT5, BC4, BC5) are read in the page by `tools/studio/engine/images.js` (fflate for the zipped ones);
  EXR, HDR, HEIC, KTX, BC6H/BC7 and JPEG-in-TIFF are refused with a sentence. The converter's `load` reads such a picture
  a model names first and gives its loader a PNG (an FBX's `.psd` names, which r128's loader never asks for, made `.ps~`
  in a copy of its bytes and back in the URL modifier; a `.tga` name read whatever its bytes are). **The ladder**
  (`CONV.texFind`): the path the model gives, its name in any case (nearest folder first), the same name as another kind
  of picture (`x.tga` finds `x.png`), then the same words but colour words (`diffuse`, `albedo`, `basecolor`...), in the
  same slot (`CONV.slotOf`: normal, roughness, metalness, occlusion, glow, opacity, `orm`, by name words or a normal
  map's colour), only when exactly one picture is so; the card says each one found under another name or read from a
  TIFF, PSD or DDS. **By hand** (an object's card, pages with editing on, never `&visit`; a headset says *Add a texture
  on a laptop*): each missing name offers *Use <file>* (up to three of the scene's pictures, `CONV.texRank`) and *Choose
  a picture...* (with a relay into `originals/`, else from memory), and *Add a texture...* lays a picture on a material
  with texture coordinates (a material, a slot: Colour, Normal, Roughness, Metalness, Occlusion, Glow, Opacity). One
  press converts at once through Convert to GLB's path (`texGo`, `convertFile(path, { tex, into })`): the pictures baked
  into `models/<name>.glb` (objects switched where they stand; without a relay downloaded), **never stored in the layout
  or `collab.state()`** (no `FORMAT` change), recorded in the GLB as `asset.extras.studio.tex` (`[{ name, mat, slot,
  from, how }]`), so converting the original again lays the ones chosen by hand on again; an object on a GLB is fixed by
  making that GLB again (from its original when it is in the scene, else from itself, the old one kept under
  `originals/`). In the GLB separate roughness and metalness pictures are packed into one (green and blue) and a bump map
  becomes a normal map. The Upload pane lists each texture a dropped model names (found, how, or *Use* and *Choose a
  file...*), pairs the only picture left over with the only model lacking one (`only`), takes a picture dropped onto a
  model's row, and at convert time gives a model with no colour picture a left-over one of its name (`stem`).
  `convert.mjs`: `--texture <name>=<picture>`, `--texture <material>:<slot>=<picture>`, `--textures <dir>`. The relay
  lists `.tif .tiff .psd .psb .dds .avif` as images. Untested: real Photoshop, Substance and game-engine files beyond the
  generated ones and those ImageMagick and Pillow write (checked by hand), a big TIFF or PSD's memory on a headset.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - A picture is told by its bytes first, so a file named wrongly still reads.
    - Deflate unpacked to at most the bytes a strip or channel needs (a small stream can unpack to gigabytes); a reader's own error (out of range) said as *a TIFF cut short or damaged: save it again, or as PNG*.
    - **TIFF** (baseline, strips or tiles, none, LZW, PackBits or Deflate, the horizontal predictor, 1 to 16 bits, grey, RGB, palette or CMYK, alpha associated or not, either byte order), **PSD and PSB** (the merged picture, raw, RLE or zipped, 1, 8 or 16 bits, RGB, grey, CMYK, palette, bitmap, duotone; the channel after the colours is transparency only when the file says so (a negative layer count) or nothing names it (no layers and no named or numbered alpha channels: a saved selection or mask is left out), and then the colours are un-blended from white as Photoshop keeps them; an empty one says *save it with Maximise compatibility on*) and **DDS** (the largest picture: uncompressed by its masks, DXT1/BC1, DXT3/BC2, DXT5/BC3, BC4 and BC5, a normal map's z rebuilt; the DX10 header for those) are read in the page.
    - A TGA name goes through a handler that reads whatever its bytes are (the FBX loader sends `.tga` names to the TGA handler whatever the file turned out to be). three.js's FBX loader makes an empty texture for any name ending in `.psd` without asking for it, so each such name in the FBX's bytes is made `.ps~` first (the same length: binary, only string records that end there.
    - Slot words are never dropped, so a normal map never stands in for a colour one.
    - `CONV.slotOf(name, mean)`: a colour word anywhere (`diffuse`, `diff`, `albedo`, `basecolor`, `color`, `colour`, `col`, a last `_d`) makes it `map` (`Metal_Door_Albedo.jpg`, `Arm_Diffuse.png`); else only its last word says the slot, sizes, numbers, `gl`, `dx` and `map` after it aside (`stone_rough_2k.png` is roughness, `Rough_Stone.png` a colour picture): `orm`, `normalMap` (`normal`, `nrm`, `norm`, `nor`, `_n`), `roughnessMap` (`rough`, `_r`), `metalnessMap` (`metal`, `metallic`, `_m`), `aoMap` (`ao`, `occlusion`), `emissiveMap` (`emissive`, `emission`, `glow`, `_e`), `alphaMap` (`opacity`, `alpha`, `mask`), else `map`, unless its mean colour is a normal map's bluish purple (and the slot was not chosen by hand meanwhile).
    - `similar` the same words but colour words (`diffuse`, `diff`, `albedo`, `basecolor`, `color`, `colour`, `col`, `d`, `tex`, `texture`; split at separators and at a capital after a small letter), in the same slot, and only when exactly one picture is so (one in two kinds counts once).
    - `CONV.texRank` orders a scene's pictures for a name: the ladder's hit, shared words, the same slot, the same folder, and ones no other model uses.
    - **`CONV.addTextures(root, list, o)`** lays a picture on a material that had none in that slot: it needs texture coordinates (else *it has no texture coordinates (UVs), so a picture cannot be laid on it*); right way up for a model through the glTF loader (`flipY` off), else turned over as three.js does; an occlusion picture gets a second set of coordinates from the first (and the viewer gives one to an occlusion map that has none); an `orm` picture goes in occlusion, roughness and metalness at once; a roughness or metalness picture sets its factor to 1; a glow picture makes a black emissive colour white.
    - A picture chosen from this computer and uploaded stays in `originals/` when the conversion does not run after all (the scene changed, editing went off, the story was locked), and the note says so.
    - Found by the ladder against what was dropped, then `only`: exactly one model lacking exactly one texture and exactly one dropped picture no model uses are put together (*the only picture left over*) when the picture's slot is the name's (a normal map left over never stands in for a missing colour picture; it is still offered as *Use*).
    - A picture a row uses goes to `originals/` as that row's file, not as a row of its own.

### The upload page

- **The upload page**. `<relay>/upload` sends the
  browser to the studio's **Upload** tab (`#studio&upload`; pages only, none in a headset or with `&visit`): pick a
  scene or *New scene*; drop files or whole folders (or *Choose files*, *Choose a folder*); the plan shows one row per
  thing it will make before anything happens (a model with the files it names, wherever they were dropped: textures,
  an OBJ's MTL and its textures, a glTF's `.bin`; each sound; anything left *kept as it is* into `originals/`, never
  dropped; a missing texture said in its row); *Textures* (v151, in place of *For Quest*: *Compressed (KTX2), up to 8k*,
  the default, *Compressed (KTX2), up to 4k*, *JPEG/PNG, up to 4k*, *JPEG/PNG, up to 2k*: "Compressed textures (KTX2)"
  below; a video's height is *Videos for Quest (720p)*, beside *Convert videos*) and *Replace files with the
  same name* (off: a name taken gets a number, `eva_001 2.glb`); *Convert and upload*, with progress per row; then *Open
  the scene* (editing on). Models become `models/<name>.glb` by the converter (loaded back and checked; a row that fails
  says why and makes nothing). Sounds become mono, so they place well: up to 20 s decoded in the page (an
  `OfflineAudioContext`, the one exception to the sound rule: `docs/agents/shell.md`, "Sounds inside the stories (phase 2)") into a 16-bit
  WAV at their own rate (at most 48 kHz), `sounds/<name>.wav` (gapless loops; OGG does not play on iPhones); longer ones
  sent to the relay's `ffmpeg` for `sounds/<name>.mp3` (mono, 96 kbit/s, 44.1 kHz), and without it an MP3, M4A/AAC or
  OGG kept as it is (played from one point) and anything else a mono 22.05 kHz WAV. Every given file also goes into
  `originals/<the dropped folders>`. Without a relay that takes uploads the plan still shows and *Convert* offers each
  GLB and WAV as a download. A × on every row still to make takes it out of the
  plan (`upDrop`: its files leave what was dropped, a model's with the files it needs and its pictures, unless another
  row still uses them; nothing of it is made, uploaded or kept), and *Triangles kept, every model* above the list sets
  every model row's share at once as it moves (`UP.keepAll`, `upKeep()`; a row's own slider can still differ after, a
  line then says so, and a later drop starts at it).
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Anything left (an image no model names, an unknown file) is listed as *kept as it is* into `originals/`, never silently dropped.
    - A kind an upload may put only under `originals/` (an OBJ, an MTL) goes there with what it brings (`originals/crates/crate.obj`, `originals/crates/crate.mtl`): the paths stay relative to each other.
- **A dataset** (slice N3, December 2026; `tools/nets/SPEC.md`, "The conversion (slice N3)"). A dropped folder holding
  `nodes.tsv` (each `nodes.tsv`'s folder, the outermost of several; every file under it, past the 2,000 the rest of a drop
  keeps: a folder walk reads up to 120,000 files, `UP_WALK`, and says how many it did not read; a `nodes.tsv` loose at a
  drop's top takes only its tables and the pictures it names, the other files planned as ever) or a dropped ZIP that holds
  one is one row of kind `dnet` (a ZIP that holds a `nodes.tsv` but no set this can convert is kept as it is, its row saying
  why; other `nodes.tsv` beside the one converted are said on the row),
  *Data network*: *Data network <name>: N nodes, M links, P pictures*, what it makes (the pack, laid out here when it has no
  `x y z`; K picture pages and their thumbnails' size; about B bundles; about X MB; into `data/<name>/`) and what it
  skips in words (links naming an unknown id, node rows repeating an id, rows past the limits, pictures not found, the
  first four named with why; after converting, pictures that could not be read, likewise), the plan from
  `dnConv().inspectDataset` (`engine/netconv.js`). *Convert and upload* converts it in the page's workers (the layout, the
  pictures, the pages) with progress on the row (four times a second at most) and a *Cancel* (the conversion stops within
  200 ms and the upload under way is aborted; the row says what the scene holds now: a new set's files read by nothing,
  since its pack never went, or a set converted again as it was, or its new tables with a pack without pictures) and puts
  each file into the
  scene as it is made: the set into `data/<name>/` (`net.bin`, `pages/page-NN.bin`, `big/big-NN.bin`), its tables into
  `originals/data/<name>/` (the relay takes tables only there), each replacing a file of that name whatever *Replace*
  says (converting the same name again replaces its set; pages or bundles past the new counts stay, unread), the pack
  last, so no data network reads the set before its files are up; the tables go just before the first page or bundle;
  converted again, the pack without pictures goes first too (after the tables, before the first page or bundle), so the
  old pack is never read with new pages or bundles and the set is as it was until then. An upload lost to a gateway (502,
  503, 504), or to the connection once a file of the run has gone, is sent again up to four times, the row saying so; a
  file that still fails says which and why, and stops it; any fault of the conversion aborts the upload under way too.
  Files past the 2,000 a drop is planned to are counted in an amber line, not dropped unsaid.
  Then the Add list's *Data networks* offers `data/<name>` and the row's *Place it* opens the scene if needed, turns
  editing on and puts the network 1.5 m in front (`addDnet`; one already reading that folder is selected instead, and
  reads the new files by itself). Checked before anything is made: the scene's files (2,000 a relay keeps, counting the
  pages or bundles a set there already would leave) and the relay's `--max-upload` (bundles are kept under it; the tables
  and the pack, about, said before converting). Without a relay that takes uploads, *Convert* offers `<name>.zip`
  holding the same files at the same paths (`data/`, `originals/data/`), to unpack into a scene's folder (over 2 GB, the row
  says some browsers will not download it). A headset (which never reads the tables), a phone or tablet, or a browser
  without workers, `OffscreenCanvas` and WebAssembly, says *Convert on a laptop* on the row; elsewhere the row says to keep
  the tab open and in front, and that Chrome and Edge on a laptop are what it is tested in. Two datasets of one
  name in one drop: the second goes to `data/<name> 2/`.

### Compressed textures (KTX2)

- **Compressed textures (KTX2)** (v151; the owner, 16 November 2026: "yes build it, encoding in browser since that can be
  done on a desktop and be fast"; `docs/history/studio-spec.md`, "Compressed textures (KTX2)"; `engine/ktx2.js`). **Why**: a JPEG
  or PNG texture reaches the GPU as raw RGBA (4 bytes a pixel and a third more for its mipmaps: 21 MB at 2,048 px, 85 MB
  at 4,096, 341 MB at 8,192), which is why textures were held to 2,048 px for Quest; the owner uses 4k and 8k textures in
  Unity on Quest (Unity ships ASTC), and v150's Debug tab on a Quest 3 said Adreno 740, `MAX_TEXTURE_SIZE` 8,192, and
  ASTC, ETC1, ETC2. **What**: a GLB the studio writes may carry KTX2 textures (glTF's `KHR_texture_basisu`: Basis
  Universal UASTC LDR 4x4, zstd), up to 8,192 px, which three.js r133's `KTX2Loader` transcodes as the model loads to what
  the GPU keeps compressed: ASTC 4x4 on a Quest (8 bits a pixel: 85 MB at 8,192 px, 21 MB at 4,096), BC7 on a desktop,
  ETC2 or ASTC on a phone, RGBA as a last resort. **How**:
  - **The texture kind** (`TEXK`, `texKind()`, `maxTexNow()`, `ktxNow()`, `texKindWords()`, `texLine()` in
    `engine/e7b_upload.js`): the Upload pane's *Textures* row, in place of v150's *For Quest*: *Compressed (KTX2), up to
    8k* (the default on a page), *Compressed (KTX2), up to 4k*, *JPEG/PNG, up to 4k*, *JPEG/PNG, up to 2k*, this device's
    own (`studioTexKind` in `localStorage`, absent the default), with a line saying what it means. Every GLB-writing path
    uses it: the Upload pane's rows, *Convert to GLB*, *Convert every model*, Fewer triangles' and Change texture's Save,
    the missing-texture buttons, a take (`convertFile`), the room scan (`e6p_scan.js`); their lines say it
    (*textures compressed (KTX2), at most 8,192 px*). **A headset never encodes**: in a session (`XR.on`) or on Quest
    Browser's (Pico's, Wolvic's) own page the kind is *JPEG/PNG, up to 2k* whatever this device chose, and the words say
    *compressed (KTX2) textures are made on a laptop or desktop*; a page that cannot encode (no workers or WebAssembly)
    writes JPEG/PNG up to 4k. A video's height kept the videos' part of *For Quest*: *Videos for Quest (720p)*, beside
    *Convert videos to MP4*. What is only looked at is read at most 4,096 px whatever the kind (`maxTexView()`: the
    viewer's Add card and an Upload row's Preview, Change texture's preview on the placed model), as before KTX2: an 8,192
    px picture is 268 MB as RGBA (341 MB with its mips on a GPU); what is written reads it again at the kind's own size.
  - **Writing** (`toGLB(m, { ktx2: { effort } })`, `KT.capture`, `KT.glb`): the exporter writes the GLB as ever but its
    pictures are taken from its own canvases as it draws them (flipped and sized as glTF wants), never made PNG or JPEG:
    `HTMLCanvasElement.prototype.toBlob` is replaced only for the synchronous length of `GLTFExporter.parse` (each call
    copies the canvas and hands back a short tag, `KTX2-STUDIO-<k>`, which then stands in the GLB in the k-th image's
    place). Each picture is then sized to a multiple of 4 on each side (and at most the kind's 8,192 or 4,096), told colour
    or data by the texture slots that use it, the materials' extensions' too (`slotsOf`: base colour, emission, and a
    diffuse, specular, sheen or diffuse transmission colour sRGB; normals, roughness and metalness, occlusion and every
    other slot linear); a picture used both ways is written twice (`split`: a linear copy on a bufferView of its own, its
    data uses pointed at it, a texture used both ways copied for them; a KTX2 has one transfer function, and its mips are
    made in linear light for colour only), its alpha looked at over the whole picture (any texel under 255: forced on every strip, so the
    strips agree), its mip chain made in the page (a 2 x 2 box filter, in linear light for colour, the share each texel
    covers where a side is odd, down to 1 x 1), and every level encoded in strips by a pool of workers (`pool()`: the
    computer's cores less one, at most 6; each a worker made from a Blob that imports `basis/basis_encoder.js`, the
    encoder's WebAssembly compiled once in the page and handed to each, since this build reads no `wasmBinary` but takes
    an `instantiateWasm`). The glTF is rewritten: each image's bufferView the KTX2's bytes, `mimeType` `image/ktx2`, its
    textures `extensions.KHR_texture_basisu = { source }` with no other source, the extension in `extensionsUsed` and
    `extensionsRequired`, BIN made again with every bufferView 4-byte aligned. The record says so: `asset.extras.studio.ktx2
    = { n, effort, max, zstd: true }`; a note says how many, how long, the GPU's bytes and the file's. The pool is closed
    as each GLB is done (its workers terminated); the studio's dispose stops any still running (`KT.stop()`).
  - **The strips** (the spike, then `tools/studio/test-ktx2.mjs`): the WASM encoder refuses more than 12,582,912 source
    texels in one encode, mipmaps included, so a 4,096 px picture cannot be encoded whole. UASTC is made 4 x 4 block by
    block, each alone (no rate-distortion pass: it is off), so each level is cut into full-width strips (at most 4 million
    texels, at least a quarter of a million where the level is that big, as many as twice the workers; each a multiple
    of 4 rows but the last), each encoded alone (one level, no mips), and their blocks put one after another make the
    level exactly as a whole encode would: byte for byte without zstd at efforts 0, 1 and 2 (checked), and with zstd each
    strip is its own zstd frame and the frames joined are one valid stream (read back pixel for pixel the same). The KTX2
    is written here (`write`: the strip's DFD and key-value data kept, levels laid out smallest first, aligned to 1 byte
    when supercompressed, else 16).
  - **The effort** (`KT.EFFORT`, 1; `--effort` in `convert.mjs`): measured on scan-like test pictures made in the page
    (fractal noise, hard cracks and grain), 3 workers on 4 slow cloud cores: efforts 0 and 1 write the same file in the
    same time (the encoder's UASTC level 0 of 0 to 4): 4,096 px in 2.5 s, 8,192 px in 8 s, 45.2 dB on the busy picture,
    52.4 dB on a smoother one, about 10 bits a texel in the file (zstd saves little on such content without RDO; flat
    colours far less); effort 2 took 4.5 times as long for at most 0.2 dB, effort 4 seven times as long for 0.1 to 0.8 dB.
    So the fastest, 1. RDO stays off (it would make zstd pay but costs quality and three times the time); zstd stays on.
  - **Showing** (`e5_models.js`: `ktxLoader()`, `capCompressed`): one `THREE.KTX2Loader` per studio (three.js r133's,
    vendored, pasted in by `build.mjs` with its `WorkerPool`), made when a model first loads, its transcoder the app's
    `basis/` folder (`basisUrl()`: `basis/` next to the page's address, so the relay's `s/<n>/` copy finds it too), its
    formats what the renderer offers (`detectSupport`), 2 workers in a headset session and 4 on a page; given to every
    GLTFLoader the scene loads with (`CONV.load(o.ktx2)`), and disposed in the studio's dispose (its workers terminated;
    the shell's listener bookkeeping removes their `message` listeners on teardown, harmless as they die with the studio,
    a `HOST.swap` making a new one). A KTX2 texture stays a `CompressedTexture`, drawn as its picture is (the studio's
    linear output, as JPEG and PNG); one larger than the GPU takes (`renderer.capabilities.maxTextureSize`: 8,192 in a
    Quest 3's Quest Browser) or than an explicit `&maxtex=` drops its top mip levels instead of being drawn down through a
    canvas. The card's Textures line says *KTX2, ASTC here* (what it became), its memory counts the levels' real bytes,
    and the budget counts a KTX2 texture as big only over 4,096 px.
  - **Reading for conversion** (`KT.decoder`, `KT.decode`): everything that re-exports a model, reads its pixels or makes
    its picture loads it with no KTX2Loader, and its KTX2 pictures come back as plain pictures: a duck-typed loader that
    `GLTFLoader.setKTX2Loader` takes, which transcodes one level to RGBA in a worker of its own (the transcoder, its
    WebAssembly fetched once; the largest level at most `maxTex`, so a picture for the Add pane reads a 1,024 px level of
    an 8,192 px texture) and hands it over as a texture on a canvas. Convert to GLB from a KTX2 GLB, Fewer triangles,
    Change texture, the texture buttons, the Add pane's pictures, the viewer and takes all work unchanged. A GLB made again
    from a KTX2 GLB keeps its fill record (its pictures count as filled, as any GLB's whose record says so). The
    converter's own check loads the GLB back so (at most 1,024 px), counting the textures' full sizes and a byte a texel.
  - **Pixel readers on the scene's own model**: Fewer triangles' fill preview leaves a compressed texture alone (no pixels
    to read; the GLB was filled as it was made where it needed it); Change texture and the trigger cubes swap texture
    objects and put the own back, so a compressed one comes back as it was; a model's picture drawn from the scene's own
    model renders it as it is.
  - **Served**: `basis/` (`basis/README.md`: the encoder from Basis Universal's commit `073eb6a`, three.js r133's
    transcoder, Apache-2.0, their SHA-256) next to `index.html`; the relay's `APP_DIRS`, GitHub Pages; the service worker
    keeps a copy as for any app file it fetched (not in its `SHELL`: the encoder is 3.4 MB).
  - **Limits**: KTX2 files are bigger than JPEGs (about 10 bits a texel on photographic content: an 8,192 px texture 80 MB
    in the GLB, a 4,096 px one 20 MB), so uploads and the first load take longer; the page's memory while writing an
    8,192 px texture is about a gigabyte (its canvas, the copy, the mip chain, the strips); a KTX2 GLB made again from
    itself (no original in the scene) passes its textures through the codec twice; the GPU keeps the transcoded levels in
    the page's memory too, as three.js r128 does for any texture.
  - **Untested**: everything on a real Quest (its memory with KTX2 textures, transcoding there and how long it takes in a
    headset session, how ASTC looks against the JPEG it replaced), real 8,192 px scans (the owner's atelier), encode times
    on a real desktop (here 4 slow cloud cores), Safari and Firefox (the encoder's workers and WebAssembly there), the
    service worker's copy of `basis/` offline.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - The encoder and the transcoder each define a global `BASIS`: they only ever run in workers of their own.
    - On the GPU: 21 MB at 4,096 px against RGBA's 85 MB, 85 MB at 8,192 against 341 MB.

### Pushing a folder

- **Pushing a folder** (`tools/studio/push.mjs`; `relay/README.md`, "Uploading"). A scene folder already made on a
  computer (GLBs, sounds, pictures, `layout.json`, for instance an importer's) sent to a relay as it is, without the
  upload page's converting: the relay's own listing and upload rules, `layout.json` last, a file skipped only when its
  content is the same (the same size and the same sum: `GET /api/scenes/<name>?sums=1` gives a folder's `sha256`, its first
  16 hex digits, or R2's `md5` where the object's ETag is one, from a fresh listing of the bucket; 7 December 2026, after a
  regenerated `net/net.bin` of the same size was skipped; asked for only for the files of the same size, by `&path=`, a few
  at a time, so a folder relay reads only those), a file of the same size with no sum there *maybe different*, files that differ or maybe do and a
  layout already there kept unless `--replace`, `--dry` (it says which are maybe different). The studio's own uploads
  skip nothing by size: the Upload pane names a taken path anew or replaces it (Replace files with the same name), and
  Copy to the relay's finishing of a copy broken off skips a file by its path only (the example's own files, never
  written over; it trusts paths: a copy broken off before the example was made again keeps the old files it already had,
  so for an example remade since, push the example's folder, `examples/<name>`, with `--replace`). `relay/test.mjs` pushes to a folder relay and to R2's stand-in (the same size and other bytes, the same
  file, a multipart ETag). The password is asked for hidden in the
  terminal (or `COLLAB_TOKEN`) and sent only as `Authorization`. Checked against a local relay with a password (new
  scene, the same again, a changed file kept and replaced, an 80 MB file, the layout's history); the hidden prompt in a
  real terminal and a relay behind HTTPS are untested.

### Fewer triangles and Change texture

- **Fewer triangles and Change texture** (the owner: 20 % by default for everything, adjustable per model with a preview;
  `docs/history/studio-spec.md`, "Fewer triangles" and "Change texture"; `engine/e7d_lite.js`). The converter's `reduce` (every
  mesh to a share of its triangles with meshoptimizer's simplifier: its normals and texture coordinates weighed, so its
  textures stay put; corners shared between parts locked; crumbs pruned; skins kept, shape keys left), in `toGLB`
  (`keep`; the record's `tris: { from, to, keep }`) and `convert.mjs --keep`. On a placed model's card (page and headset,
  editing on, under its place and size): *Fewer triangles...*, 20 % to start (a page's slider; a headset's *− 5 %*,
  *+ 5 %*, *10 %*, *20 %*, *50 %*), shown at once in place on this device only (the object's own model given the
  lighter geometries), *Save* making the GLB as Convert to GLB does (from the original a GLB stands for when the scene
  has it, so the share is of the original; every object of that file switched where it stands, one Undo step, for
  everyone at a station), *Cancel* putting it back; *Change texture...* (a material, a slot and one of the scene's
  pictures, or on a page one from this computer, shown at once on this device; *Save* bakes it in through Add a
  texture's path, recorded in `asset.extras.studio.tex`). Both save from a headset too (with a relay that takes uploads;
  the rule that a headset converts nothing lifted for these two). A lighter GLB made again from its original keeps its
  share. The Upload pane: each model's *Triangles kept* (20 % by default), about how many (`CONV.triCount`, from its
  bytes) and *Preview*, which opens the viewer over the whole window ("The viewer" below), as does *Look closer* on the card while Fewer triangles is open. Nothing in the layout or
  `collab.state()` (no `FORMAT` change).
  - The fill: no black seams (`docs/history/studio-spec.md`, "Fewer triangles"). Why: a scan's texture is an atlas of many small pieces with black,
    unused texels between them; reducing keeps the seams joined in 3D but straightens each piece's outline in the
    picture, so at 10 % the triangles sample the black between pieces (black wedges along the seams; even all its
    triangles show thin dark seams once mipmapped). Measured on the atelier with its margins blacked out: filling every
    texel no triangle uses with the colour of the nearest piece took both away; locking the seams' corners stopped the
    wedges but kept the dark seams (not done). So the converter fills (`CONV.fillModel`, `engine/convert.js`; the pixel
    work `IM.cover` and `IM.fillGaps` in `engine/images.js`, plain typed arrays): for each picture a GLB is made with, the
    texels the triangles of the model as it is before it is made lighter use are marked, and every other texel is
    filled from them, a band of exact edge colours (2 to 8 rings by size) and then a smooth push-pull fill; the used
    texels never change; alpha kept where a material reads it, else filled too (a see-through picture whose gaps are
    mostly clear is left as it is and said: a canvas keeps no colour where alpha is 0). A picture drawn down before the
    fill (the converter's `maxTex`, its reading with a `max`, the studio's own cap: each tells it, `CONV.drew`) has its
    pieces' rims taken back and filled too (`fillGaps`'s `rim`: one ring, two when drawn down by more than half; only
    where a texel deeper in the piece is beside it), since drawing down averages them with the black beyond the edge and
    the band would copy that dark rim outwards (the atelier's 8,192 px picture is filled at 4,096). Only where it makes sense: texture
    coordinates within 0 to 1 (a picture that tiles is left alone), under 95 % of the picture used, every mesh showing it
    with texture coordinates; every slot with its own values (a normal map never black). Integer arrays only (about 90
    MB besides the picture at 4,096 px), the page given back every 25 ms; the atelier's 4,096 px picture in 1.4 s in
    `convert.mjs`'s headless page (a headset's time untested). Every path that writes a GLB fills (Convert to GLB,
    Convert every model, the Upload pane, Fewer triangles' and Change texture's Save, the missing-texture buttons:
    `toGLB`, `fill: false` not); the record gains `fill` (how many pictures), the GLB's card says so in one line, and a
    GLB whose record says so is never filled again (`load` marks its pictures). Fewer triangles' preview shows the
    pictures filled too (copies, worked out once while it is open, laid on the object's own materials, put back and
    freed by Cancel, Save's end or another object; `STUDIO.state().lite.ft.fill`). `convert.mjs --no-fill`. How the
    filled seams look on a Quest and the time the fill takes there are untested.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `simplifyWithAttributes` weighs its normals (0.5) and texture coordinates (1), so a texture stays where it was (its seams are kept); corners a part shares with another part (another material's group of the same mesh, or another mesh touching it, found by where they are, a grid a hundred-thousandth of the model's size) are locked, so parts do not crack apart; pieces smaller than a hundredth of its size are pruned first (`simplifyPrune`; never at the looser limits, which took a figure's separate arms); the limit on how far a corner may move starts at 1 % of its size and is loosened (10 %, all of it) until the count is within a tenth of the target; a part with no texture coordinates may then collapse across its hard edges (`Permissive`); a part under 16 triangles is left as it is.
    - `CONV.triCount(ext, buf)` reads a model's triangles from its bytes (glTF's accessors, OBJ's faces, STL's count, PLY's header, FBX's `PolygonVertexIndex`, zipped or not), for the Upload pane's words before anything is loaded.
    - **The fill: no black seams** (v120; the owner, 6 November 2026: "The reduction works really well but leaves black artifacts in the textured models ... maybe just needs changes to the texture like adding fade out color around all tiles since now these parts are black most of the time?").
    - The fill's limits: a picture shared by a tiling model and an atlas is left alone; a picture whose pieces were baked without any margin still shows the colour of the piece next to it at a seam once lighter (the nearest colour, not black); a see-through picture whose gaps are clear keeps its dark fringe where a filtered texel reaches them.
    - `STUDIO.state().lite` (`{ ft, ct }`), `STUDIO.tris(id)` (what an object's model draws now) and `thumbOf(root, w, h, wired)` (a small picture of a model, its edges drawn faintly over it) for tests.

### The viewer

- **The viewer** (`docs/history/studio-spec.md`, "The viewer";
  `engine/e7f_viewer.js`). Pages only, never in a headset. A model over the whole window, opened by an Upload row's
  *Preview*, by *Look closer* on a placed model's Fewer triangles card and by *Look* on each model card of the Add pane (a
  small button over the picture's corner: a press on the card still places it). An overlay (`#stuViewer`, z-index 14) over
  the studio's own canvas, raised to 13 while it is open: **never a second renderer**; the studio's frame goes on (items,
  sounds, the shared room) but draws the viewer's scene in place of its own (`vwDraw`, from `frame`). The model lit as the
  studio lights its scene or as scanned, framed on its box over a floor grid, its size and triangles said; drag to spin, the
  wheel or a pinch to zoom, a right drag, a Shift drag or two fingers to pan, a double click (or *Frame it*) to frame it
  again; it turns by itself until touched. For a model being made lighter (an Upload row's, Look closer's): *All triangles*,
  *Lighter* or *Side by side* (the window's halves, one camera; top and bottom on a tall window), the share on a slider (the lighter one made again as it is
  let go, `CONV.reduce` on the model as read), both counts, the lighter one's pictures filled as Save fills them;
  *Wireframe* (dark edges a hair nearer than its faces) and *Textures* on or off, *Lit* / *As scanned*. Close or Esc: all
  it made freed, the canvas back under the page, the share chosen back on the row or the card; while open the keyboard is
  its own (the studio's keys never reach the scene). Nothing in the layout or the room, no Undo step. `STUDIO.viewer()`
  for tests. Untested: a big scan in it on a slow laptop, pinch and two-finger pan on a real touch screen.

### Pictures in the Add pane

- **Pictures in the Add pane** (no 3D previews for now, the owner's choice; `docs/history/studio-spec.md`, "Pictures in the Add pane"; `engine/e7e_pics.js`). A picture is a 256 x 256 JPEG of a model (lit
  as the studio lights a scene, seen from a little above and in front, framed on its box, drawn at twice the size and
  made smaller, over a dark background), kept in the scene as `previews/<the model's path>.jpg` (`previews/models/eva.glb.jpg`;
  the relay's rule above: only such a `.jpg` there, at most 200 KB, kind `preview`). The converter's `toGLB(m, { picture })`
  hands the GLB as loaded back to the hook before freeing it, so every path that writes a GLB makes one (Convert to GLB,
  Convert every model, Fewer triangles' and Change texture's Save, the texture buttons: `convertFile`; the Upload pane's
  rows, which show it too); with a relay that takes uploads it goes beside the GLB (`upSend`: straight into R2 when it
  can, else through the relay) and shows at once, else it is kept for this page on the card of the model it was made
  from; never a reason a conversion fails. The GLB's record also says its size (`size`, metres) and triangles (`n`).
  *Make pictures (n)* (the Add pane, a page with editing on; not in a headset, not `&visit`) makes the missing ones one
  model after another (a model the scene has loaded drawn from that; any other fetched and loaded as the converter
  loads it, its textures at most 1,024 px, freed after), uploaded with such a relay, else for this page only, its button
  saying how far it is, *Stop* after the model it is making, a line saying what was made. The cards (a `{ grid }` block,
  page and headset): the Add pane's models and the Originals fold's models (its other files a list; sounds a list),
  each its picture (an original a GLB stands for shows the GLB's) or a plain tile with its kind (*GLB*, *FBX*...), its
  name (`models/` left out), its size in metres and triangles where known (loaded here, a GLB's record, a picture made
  here), else its bytes, and what it was made from or into; a page's CSS grid has 3 to 5 a row by the pane's width, the
  headset's canvas 3 a row, paged by the pane's *Up* and *More*. Pictures are said apart from the scene's files as a
  listing is read (`setFiles`; by path too, for an older relay's `image`), so nothing else sees them (the Add lists, the
  texture ladder and pickers, From another scene's lists), and fetched as files are (`call`: the password as a header,
  or R2's signed link), three at a time, each once a version, a page all of the cards', a headset only those it draws.
  In a headset session a picture is drawn inside the session's frame callback (`PV.jobs`, from `frame()`). A picture
  belongs to the opening of the scene it was made in (`STU.gen`): another scene opened meanwhile, the same one opened
  again or the studio gone, and it is kept nowhere (`pvKeep`, `pvSend`). From another scene copies a model's picture with
  it. Nothing in the layout or `collab.state()` (no `FORMAT` change).
  `HOST.cur.peek('STUDIO.state().pics')` for tests.

## The layout and trigger cubes

### `layout.json`

- **`layout.json`** (also what *Download layout.json* gives and Upload takes): `{ studio: 1, scene, saved, objects,
  cubes, sounds, cuts, groups, shapes, empties, settings }` and the other kinds' lists when they hold an item. Each kind's
  list, its limit, its place in the save and every field `norm` keeps of it are the table below, written from
  `tools/studio/engine/records.js` (so it cannot fall behind the code); what a field holds and its values are told in its
  feature's section below (objects: "Models", "Faces", "Tint and brightness"; cubes: "Trigger cubes" and the sections
  after it; and so on). Every optional field is kept only when set, and a layout without it reads as before.
  - The scene's `settings` `{ others: 'shown' | 'hidden', real: 'device' | 'always' | 'never', grid?: 'hidden' }` ("The scene's settings"
    below; a layout without them a new scene's; bad ones counted).
  - Units: metres in the scene's frame (the floor at y = 0; at a station in a shared room the room's frame, the origin
    and axes the room's: spot A and x towards spot B on a room calibrated on its floor spots; outside a room where you
    stood, -z the way you faced); `p` to the mm, `q` to 4 decimals, `s` 4 significant figures, `yaw` radians (cubes stay
    level), `vol` 0 to 2, `r` (full volume within, 0.1 to 20 m).
  - `id` six characters `[a-z0-9]`, unique in the scene; `name` at most 60 characters (the file's name, numbered when
    placed again: *eva_001 2*). At most 300 objects, 100 cubes, 60 sounds, 100 cut-outs (16 on one object), 50 groups,
    200 shapes, 100 empties; a `file` is a path in the scene's listing (200 characters, no `..`); a cube's lists only name
    this scene's items. A bad item is dropped and said once (*2 items in layout.json could not be read*); anything else
    ignored. Since 7 December 2026 `readLayout` also keeps the first five it dropped, `{ list, i, id, why }` (`STU.badWhy`,
    the state's `badWhy`), and the Scene pane's amber line, on a page and in the headset, names the first one or two
    (*1 item in layout.json could not be read: datanets 1, id 'memes01': its id is not 6 lowercase letters or digits.*);
    a record `norm` refuses names the one field whose leaving out reads it (of its first 40), else *a field it could not
    read*. One reason an item: the first check it fails, in the order not a record, no id, a bad id, an id used twice, past
    the scene's limit, a field; an item with two faults is named by the first, one with two bad fields, or a field `norm`
    checks against another, gets *a field it could not read*. A layout another device saves sets the line too.
<!-- records: written by node tools/studio/test-records.mjs --doc from tools/studio/engine/records.js; do not edit by hand -->

| Kind | In `layout.json` | At most | A save writes it | Fields, in order (`{sub}` a record inside, `[sub]` a list of them: the second table) |
| --- | --- | --- | --- | --- |
| `o` object (objects) | `objects` | 300 | always, 1st | `name` (each copy's own), `file` (names a file), `p`, `q`, `s`, `light`, `clip`, `anim`, `start`, `idle`, `strideK`, `faces`, `tint`, `bright`, `cutsLocked`, `behaviour` {behaviour}, `motion` {motion}, `path` {path}, `trk` {trk} (not in a prefab), `puppet` {puppet} (not in a prefab), `press` {press}, `stream` [stream], `trail` {trail}, `grab`, `shows`, `locked` (not in a prefab) |
| `c` trigger cube (trigger cubes) | `cubes` | 100 | always, 2nd | `name` (each copy's own), `p`, `yaw`, `size`, `mode`, `show` (names items), `hide` (names items), `key` (names an item), `tex` [tex], `plays` [plays], `send` [send], `all`, `stream` [stream], `locked` (not in a prefab) |
| `s` sound (sounds) | `sounds` | 60 | always, 3rd | `name` (each copy's own), `file` (names a file), `p`, `vol`, `r`, `loop`, `start`, `on` (names an item), `bone`, `o`, `sync` (names an item), `skip`, `len`, `path` {path}, `stream` [stream], `trail` {trail}, `shows`, `locked` (not in a prefab) |
| `x` cut-out (cut-outs) | `cuts` | 100 | always, 4th | `name` (each copy's own), `on` (names an item), `p`, `q`, `size`, `locked` (not in a prefab) |
| `g` group (groups) | `groups` | 50 | always, 5th | `name` (each copy's own), `items` (names items), `pf` {pf} (not in a prefab), `locked` (not in a prefab) |
| `p` shape (shapes) | `shapes` | 200 | always, 6th | `name` (each copy's own), `shape`, `p`, `q`, `size`, `colour`, `look`, `behaviour` {behaviour}, `motion` {motion}, `path` {path}, `trk` {trk} (not in a prefab), `press` {press}, `stream` [stream], `trail` {trail}, `game`, `grab`, `shows`, `locked` (not in a prefab) |
| `e` empty (empties) | `empties` | 100 | always, 7th | `name` (each copy's own), `p`, `q`, `behaviour` {behaviour}, `motion` {motion}, `path` {path}, `trk` {trk} (not in a prefab), `stream` [stream], `trail` {trail}, `shows`, `locked` (not in a prefab) |
| `v` screen (screens) | `screens` | 20 | when it holds one, 11th | `name` (each copy's own), `p`, `q`, `w`, `look`, `list` (names files), `loop`, `vol`, `r`, `shuffle`, `sync`, `ctl`, `play` {play} (never in a file, Undo keeps the current one while the item stays, not in a prefab), `shows`, `locked` (not in a prefab) |
| `d` painting (paintings) | `paintings` | 50 | when it holds one, 10th | `name` (each copy's own), `p`, `q`, `s`, `src` (names a file), `n`, `pts`, `strokes` [stroke], `shows`, `locked` (not in a prefab) |
| `q` sequence (sequences) | `sequences` | 50 | when it holds one, 9th | `name` (each copy's own), `len`, `loop`, `start`, `sync`, `col`, `ev` [ev], `send` [send], `beats`, `locked` (not in a prefab) |
| `n` network (networks) | `networks` | 2 | when it holds one, 8th | `name` (each copy's own), `near`, `hold`, `fill`, `beat`, `weave`, `shortcut`, `nodes` (names items), `start` (names an item), `board` (names an item), `arch` (names an item), `bench` (names an item), `on` [netOn], `locked` (not in a prefab) |
| `k` link card (link cards) | `links` | 20 | when it holds one, 12th | `name` (each copy's own), `p`, `q`, `w`, `title`, `text`, `to`, `col`, `pic` (names a file), `shows`, `locked` (not in a prefab) |
| `w` data network (data networks) | `datanets` | 4 | when it holds one, 13th | `name` (each copy's own), `p`, `q`, `w`, `src` (names a folder), `look`, `links`, `size`, `color`, `label`, `lay`, `sync`, `kinds`, `layers`, `hide`, `marks`, `nodeK`, `nodeB`, `picK`, `linkW`, `linkB`, `nameK`, `grab`, `view`, `card` {card} (Undo keeps the current one, not in a prefab), `shows`, `locked` (not in a prefab) |

| Record inside | Fields |
| --- | --- |
| behaviour | `kind`, `who`, `range`, `dist`, `speed`, `area`, `side`, `face`, `target` (names an item), `at`, `gap` |
| motion | `kind`, `speed`, `amount`, `axis`, `start`, `beat` |
| path | `k`, `src` (names a file), `len`, `n`, `play`, `start`, `speed`, `sync`, `beats` |
| trk | `id`, `o`, `q` |
| puppet | `on`, `rig`, `by`, `map`, `cal`, `s`, `floor`, `mirror` |
| press | `do` [pressEntry], `hover` [pressEntry], `send` [send], `who` |
| pressEntry | `on` (names an item), `what`, `fade`, `clip`, `how` |
| stream | `v`, `min`, `max`, `curve`, `smooth`, `hz`, `cc`, `wide`, `note`, `at`, `vel`, `val`, `ch`, `osc` |
| trail | `len`, `w`, `col` |
| send | `on`, `t`, `osc`, `note`, `cc`, `val`, `ch`, `hold` |
| tex | `on` (names an item), `mat`, `slot`, `file` (names a file) |
| plays | `on` (names an item), `what`, `clip`, `how`, `when` |
| pf | `scene`, `path`, `name`, `saved`, `kept`, `at`, `yaw`, `s`, `pids`, `ids` (names items), `off` |
| play | `i`, `on`, `t`, `at` |
| stroke | `b`, `c`, `w`, `k`, `sd` |
| ev | `t`, `on` (names an item), `what`, `clip`, `how`, `fade`, `ev`, `mat`, `slot`, `file` (names a file) |
| netOn | `ev`, `on` (names an item), `what`, `clip`, `how` |
| card | `p`, `q`, `ts`, `h` (never in a file) |

| Can | Kinds, in the order the code reads them | What it is |
| --- | --- | --- |
| `placed` | `o` `c` `s` `p` `e` `v` `d` `k` `w` | placed in the scene's frame, a cut-out's p being in its object's (prefab.js PLACED) |
| `turned` | `o` `p` `e` `v` `d` `k` `w` | turned there too (prefab.js TURNED; a cube has its yaw) |
| `member` | `o` `s` `c` `p` `e` `v` `d` `k` `w` | what a group may hold (GROUP_KINDS, CIRC_KINDS, prefab.js MEMBERS) |
| `copied` | `o` `c` `s` `x` `g` `p` `e` `v` `d` `k` `w` | what a group's copy adds to the scene: its members, their cut-outs and the group (groupDupWhy; a prefab's own sequences after them) |
| `shows` | `o` `s` `p` `e` `v` `d` `k` `w` | may show only in AR or only in VR (SHOWS_KINDS, v137) |
| `grab` | `o` `p` | carried by a headset's grip without editing (GRAB_KINDS) |
| `key` | `o` `p` `e` | a cube's key (KEY_KINDS, v140) |
| `follow` | `o` `p` `e` | what a sound may follow (FOLLOW_KINDS) |
| `motion` | `o` `p` `e` | has a motion (MOTION_ITEMS; what a cube's or a sequence's motion start acts on) |
| `path` | `o` `p` `e` `s` | has a recorded path (PATH_ITEMS; what a path start acts on) |
| `ghost` | `o` `p` `e` `s` | stands as a ghost while editing (GH_KINDS, a string: v246) |
| `voice` | `o` `p` `e` | a voice recorded with its movement (VOICE_KINDS) |
| `clip` | `o` | what a clip, a sound and a sequence start acts on (PLAY_KINDS) |
| `sound` | `s` | what a clip, a sound and a sequence start acts on (PLAY_KINDS) |
| `seq` | `q` | what a clip, a sound and a sequence start acts on (PLAY_KINDS) |
| `tex` | `o` | what a sequence's texture change acts on (SEQ_TEX, e6s_seq.js) |
| `seqSend` | `c` `o` `p` | what a sequence's send acts on: a cube's own send entries, then what is pressed (SEQ_SEND, e6s_seq.js) |
| `netCube` | `c` | a network's arch and bench, each a trigger cube (NET_CUBE, e6zn_net.js) |
| `play` | `o` `s` `p` `e` `q` | started by a cube (PLAY_ITEMS) |
| `seqShow` | `o` `s` `p` `e` `v` `d` `x` `c` `k` `w` | shown and hidden by a sequence (SEQ_SHOW) |
| `press` | `o` `p` | pressed and pointed at (PRESS_KINDS) |
| `sw` | `o` `p` `e` `s` `c` | switched from outside by the output page (SW_KINDS: the room's sw.<id>) |
| `out` | `o` `p` `e` `s` `c` `q` | sends to the output page (OUT_KINDS) |
| `stream` | `o` `p` `e` `s` `c` | streams to the output page (STREAM_KINDS) |
| `trail` | `o` `p` `e` `s` | leaves a trail of light (TRAIL_KINDS) |
| `netNode` | `o` `p` `e` | a network's stand-ins and its board (NET_NODE_KINDS, NET_BOARD_KINDS) |
| `netBoard` | `o` `p` `v` | a network's stand-ins and its board (NET_NODE_KINDS, NET_BOARD_KINDS) |
| `solid` | `o` `p` `v` `d` `k` `w` | drawn in a prefab's picture (PF_SOLID) |

<!-- /records -->

- **The records described once** (`tools/studio/engine/records.js`, `makeRECS({ nets })`, pasted before `e4_files.js`
  as `const RECS`; the modularity and code review, plan row MR, row 12, steps 1a and 1b, 19 December 2026). The kinds of
  item are data there, in `layout.json`'s order: each one's letter, its list in `layout.json`, its name and plural, how
  many a scene keeps, its place in the order a save writes the lists and whether the list is written when empty (objects
  to empties always, then networks, sequences, paintings, screens, links and datanets when they hold an item), and every
  field `norm` keeps of it. `FIELDS` gives the traits of the fields that are not plain (one that names an item, a file or
  a folder; never in a file; kept by Undo; not in a prefab, or each copy's own), `SUBS` the records inside a record (a
  behaviour, a path, a press's entries ...) the same way, and `CAN` what each kind can do, as lists of letters in the
  order the code reads them: the table above is all three. Derived from it, under their old names and with the same
  values in the same order and form (order is behaviour: `readLayout` keeps the first of an id met twice, `roomState`'s
  keys, the saved bytes, a picker's list): `LIMITS`, `LAYOUT_LISTS`, `LAYOUT_NAME`, `layoutOut`'s lists, `ITEM_KEY` and
  `collabApply`'s key pattern and count, what `readLayout` and `layoutOut` leave out (`RECS.scrub(kind, rec, 'file')`)
  and what an Undo step keeps (`RECS.undoBack`) since step 1a; and since step 1b `KIND_NAME` and `KIND_PLURAL`, every list
  of kinds (`GROUP_KINDS`, `SHOWS_KINDS`, `GRAB_KINDS`, `KEY_KINDS`, `FOLLOW_KINDS`, `MOTION_ITEMS`, `PATH_ITEMS`,
  `GH_KINDS` still a string, `VOICE_KINDS`, `PLAY_KINDS`, `PLAY_ITEMS`, `SEQ_SHOW`, `PRESS_KINDS`, `SW_KINDS`,
  `OUT_KINDS`, `STREAM_KINDS`, `TRAIL_KINDS`, `NET_NODE_KINDS`, `NET_BOARD_KINDS`, `PF_SOLID`, and the short lists in `seqKinds`, `prKinds` and `netKinds`: `RECS.kindsWith(c)`),
  the groups' need table (`RECS.zeroOf('copied')`), what a prefab's capture leaves out (`RECS.scrub(kind, rec,
  'prefab')`) and `prefab.js`'s tables (`makePREF(RECS)`: `KINDS`, `PLACED`, `TURNED`, `REFS`, `FILES`, `FOLDERS`,
  `LISTS`, `MEMBERS`, `content`; `REFS`, `FILES` and `FOLDERS` now keyed in layout order, each read only by a kind's
  letter). `norm` stays code. Each table is a constant made once as the studio loads; the only uses inside a function
  are a load, a save, a room step, Undo, a group's copy and a prefab's capture: nothing is made per frame. Still written
  by hand: the panes' orders (`e7_explore.js`: the Scene pane's full notes, the Items pane's count line and its sections,
  each held as it is by the test) and the chains that test a kind's letter (for screens, link cards and data networks the
  registry of kinds below since step 3a; for the other ten kinds step 3b).
  Kept as it was, and reported: `keyOf` (is the scene saved?) leaves a screen's `play` out but not a held data network
  card's `h`, which a save drops; and Undo's two kept fields differ when the item is gone (a screen restored keeps the
  snapshot's `play`, a data network restored has no card). The proof: `node tools/studio/test-records.mjs [<commit>]`
  (no browser, about 6 s; `testing.md`): every derived table against the literal it replaced; `readLayout`, `layoutOut`,
  `keyOf`, `roomState`, `collabApply` and `undoList` of the build before `records.js` (or `<commit>`) against the build
  now, over every committed layout and the all-kinds scene (`tools/studio/test/all-kinds.mjs`, shared with
  `test-prefab.mjs`), byte for byte; a prefab's capture and file, `prefab.js`'s functions and the groups' need check of
  the build before step 1b against the build now, byte for byte; and every field `norm` keeps against the description,
  two ways: every field of every record it keeps from the fixtures and the committed layouts, and every field its code
  sets, read without running it (its branches, the functions it hands kinds to, `lockOf`, `showsOf`, `grabOf`,
  `gaitKeep` and the helper norms of the records inside: `normBehaviour`, `normMotion`, `normPath`, `normTrk`,
  `normPuppet`, `normPressRec`, `normPressList`, `normStreamOne`, `normTrail`, `normSend`, `normTex`, `normPlays`,
  `normPf`, `normScreen`'s `play`, `normStroke`, `normSeqEv`, `normNetOn`). It does not follow the shared viewer's
  `NETVS.norm` and `NETVS.pose` (`tools/engine/`), so a data network's look and lists (`links` to `nameK`) and its card
  (`p`, `q`, `ts`, `h`) are described by hand, and the test lists them each run. `--doc` writes the table above,
  `--doc --check` says when it is stale (one of the cheap checks).
- **The registry of kinds** (`tools/studio/engine/kinds.js`: `KIND`, `kindOn`; the modularity and code review, plan
  row MR, row 12, steps 3a and 3b, 19 December 2026). One entry a kind of item, in `layout.json`'s order, made from
  `RECS.KINDS` with every hook `null`, so every entry has one shape (a frame's loop over the items reads `it.K.fade` the
  same way whatever the kind). Each kind's own file fills its entry with `kindOn(letter, hooks)` at its top level, once,
  as the studio loads: never in a function, so no hook and no entry is made per frame, per pointer move or per grip step.
  `kindOn` refuses a letter `records.js` lacks, a name that is not a hook, a value of the wrong type and a hook given
  twice. `kinds.js` is pasted after `records.js` (it reads `RECS.KINDS`) and before `e4_files.js` and every kind's file
  (`build.mjs`'s `ENGINE`): a kind's file calls `kindOn` at its end, after the constants its hooks name (`LK_WMAX`,
  `DN_WMAX`); its function declarations are hoisted in the one closure, and a hook that is a method reads what it needs
  when it runs. Each item carries its kind's entry as `it.K`, set in one place, `makeItem` (`e6_items.js`; every item, a
  copy's, a prefab's, a group's member's and a room's, is made there through `putItem`), and never written. A question
  the shared code once asked with a chain of tests of the item's letter is one read of `it.K`: a hook that is there
  answers for its kind; one that is `null` answers as the old chain's else branch did. The hooks, each named after what
  its chains asked:

  | Hook | What it answers | Where it is asked | Kinds that fill it |
  | --- | --- | --- | --- |
  | `make(it, id)` | its look and holder | `makeItem` | all thirteen |
  | `drop(it)` | its own clean-up as it goes, before its look's | `removeItem` | `o` `s` `v` `d` `n` `k` `w` |
  | `rec(it, was, glide)` | its record taken, after its place | `applyRec` | every kind with a place (all but `g` `q` `n`) |
  | `box(it, out)` | its box in the items' frame, into `out`, returned | `itemTopInto`, `groupBox` | `p` `v` `d` `k` `w` |
  | `wmax` | a number: it is sized by its width alone (`rec.w`, from 0.2 m), at most this | `poseOf`, `groupMove`, `carryWrite`, `holdRange`, `tcRead` | `v` `k` `w` |
  | `hit` | `true`: it is pointed at by its look's unseen box, `look.hit` | `pickables`, `visitPick` | `s` `e` `v` `d` `k` `w` |
  | `sub(it, me)` | its line in a list (`me`: its motion's, path's and lock's words and whether it is hidden for you, put where its line has them) | `itemSub` | all thirteen |
  | `tile(it, card, state, C)` | its card's tile and words, and its state's words (`C`: the Items pane's picks, `C.pk` and `C.ticks`) | `itemCard` | all but `g` (a heading of its own, never a card) |
  | `blocks(it, B, dis, mv, ed)` | its card's blocks; `true`: the card is whole (none of the blocks every placed kind has under its own) | `itemBlocks` | all thirteen (`g` `q` `n` whole) |
  | `noplace` | `true`: no place of its own (a group's members have theirs; a sequence; a network): not posed, faded or ticked | `applyRec`, `itemsStep`, `triggerStep`, `editStep`, `shownFor` | `g` `q` `n` |
  | `fade` | how it fades in the items' loop: `'snap'` (at once), `'hide'` (while editing, hidden for you shows its unseen box at once), `'edit'` (seen only while editing), `'cut'` (a cut-out's), `null` (with whether it is shown) | `itemsStep` | `d` `w` snap; `o` `p` `v` `k` hide; `c` `e` edit; `x` cut |
  | `both` | how a second hand sizes it: `1` its one scale, `3` every side alike | `carryItem` (`e8_xr.js`) | `o` 1; `x` `p` `v` `d` `k` `w` 3 |

  Each kind's own file, where its `kindOn` call is: screens (`v`, `e6q_screens.js`), link cards (`k`, `e6zp_link.js`),
  data networks (`w`, `e6zp_dnet.js`), cut-outs (`x`, `e6b_cuts.js`), groups (`g`, `e6c_groups.js`), shapes (`p`,
  `e6d_shapes.js`), paintings (`d`, `e6r_paint.js`), sequences (`q`, `e6s_seq.js`), networks (`n`, `e6zn_net.js`). The
  studio's first four kinds have no file of their own: their code is `e6_items.js`'s (an object's model, grey box, light
  and tint; a cube's step and lists; a sound's playing; an empty's look), so objects (`o`), trigger cubes (`c`), sounds
  (`s`) and empties (`e`) call `kindOn` at the end of `e6_items.js`. The item card's per-kind blocks and an object's tile
  are named functions beside the card in `e7_explore.js` (`objectBlocks`, `objectTile`, `cutBlocks`, `cubeBlocks`,
  `shapeBlocks`, `emptyBlocks`, `soundBlocks`; a group's `groupBlocks` was there already), which each kind's `kindOn`
  names. Three of the hooks are values for the frame's loop and the grip (`noplace`, `fade`, `both`): a read of a field
  where a chain of up to seven string tests was, nothing made. Where a chain on a frame path began with the common kind
  answered at once (an object: `poseOf`, `pickables`, `itemTopInto`, the step after the fades in `itemsStep`,
  `carryWrite`, `holdRange`, `tcRead`), that first test stays as it was: a field read and a call are not cheaper than one
  string compare.

  The tests of a kind's letter (`=== 'o'` and the like) stood at 807 before step 3a, 754 before step 3b and 645 after
  it (the target step 3b set before it moved a chain: about 645), by file in `test-kinds.mjs`'s shrink-only list.
  Those left are a kind's own behaviour, a question one kind asks in one place: (1) the kinds' own files testing their
  own letter and their neighbours' (a sequence's events naming what they act on, `e6s_seq.js` 27; a prefab's capture
  and placing, `e6zq_prefab.js` 54 and `prefab.js` 14; a recorded path's, a motion's, a ghost's, a send's, a
  texture's, a start's kinds; the board on a screen, `e6zo_board.js`); (2) `norm`'s hand-over to the helper norms and
  `readLayout`'s checks of records against each other (`e4_files.js` 14): they read plain records, not items, and run
  in Node in `test-records.mjs` without the kinds' files, so they stay with the description; (3) chains on a frame or
  grip path whose first test is an object's (above) and one-place chains: `poseOf`, `carryWrite` and `tcRead` (a
  record to its pose and back, each asked once, the grip's and the arrows' own clamps), `holdRange`, `duplicateItem`
  (each kind's copy, asked once), `frameScene`'s box (a link card's point, a data network's box: once), the step after
  the fades in `itemsStep`, the arrows' modes (`tcAttach`, `itemBlocks`' last row); (4) a question of one kind in one
  place: an object's model loaded (`e10_app.js`, `e2_scene.js`), a sound's file (`e5_models.js`), the cubes' switch
  lists in `triggerStep`, a cut-out's copy refused, a network's card, the test hooks of `e10_app.js` (`STUDIO.cut`,
  `STUDIO.cube`, `ready`); (5) the two oddities kept as they were (told in the records bullet above; neither reaches a hook). The
  shared conditions step 3a left for step 3b went: `itemsStep`'s fade (the hook `fade`: it runs each frame),
  `turnAbout` and a group's copy (`records.js`'s `CAN.turned` less an object, `TURNED_KINDS`), `groupBox`'s solid list
  (`CAN.solid`, `PF_SOLID`), `e8_xr.js`'s far grip (the hook `both`). `visitPick` takes `look.hit` for every kind with
  `hit`, but its gate (anyone may move it: `CAN.grab` or a data network; pressed: `CAN.press`; goggles, a shape; a
  link card) lets no screen, sound, empty or painting through; `test-kinds.mjs` (f) checks that, so one added to those
  lists meets it first. The proof: `node tools/studio/test-kinds.mjs` (`testing.md`).
- **A new kind of item: the checklist** (the one list for every kind, in place of the recipes each kind's section told
  when it came: step 1b folded those into it, the records' part into the generated table above, and step 3b took away
  the branches a new kind once added to the shared chains). (1) `records.js`: its entry in `KINDS`, its letter at the
  end (list, name, plural, limit, a new place in the save's order, every field its `norm` keeps); the traits of its
  fields in `FIELDS` (and `SUBS` for a record inside); its letter in each `CAN` list it belongs to, at the place the code
  should meet it. (2) `kindOn(letter, { ... })` at the end of its own file in `engine/` (and the file in `build.mjs`'s
  `ENGINE`): `make`, `sub` and `blocks` always; `rec` and `tile` unless it has no place (then `noplace: true`) or no card;
  `drop` for clean-up of its own; `box`, `wmax`, `hit`, `fade` and `both` as it is drawn, sized, pointed at, faded and
  held; and its letter in `test-kinds.mjs`'s `OWN` and `EXPECT`. Nothing else in the shared code names its letter: a
  question no hook answers is a new hook (asked of several kinds in several places) or its own file's code. (3) Its
  `norm`: a branch in `e6_items.js` or a function `norm` hands it to (`test-records.mjs` names a field set and not
  described, or described and never set). (4) A smoke block of its own, then `node tools/studio/test-records.mjs --doc`,
  `test-records.mjs`, `test-prefab.mjs` and `test-kinds.mjs`. A new kind changes the room's keys and the studio's
  records: `FORMAT` moves (`shared-rooms.md`).

### Trigger cubes

- **Trigger cubes** are each person's own (unless one works for everyone here: below): a cube is active for you while your head is inside it (a headset's head; on
  a page the camera in Walk view, never the orbit camera), `while` only then, `stay` from then on until the scene is
  opened again or *Reset what I have seen*. For an item (another cube too, switched off and on: "Cubes that switch cubes" below), of the cubes active for you, those listing it in `show` (S) and
  in `hide` (H): shown if S has any and H none, hidden if H has any and S none, both: the one entered last decides (a
  `stay` cube walked into again counts as entered again); neither: hidden if any cube lists it in `show` (it waits for
  its cube), else shown (away from its station in a room, nothing; a shape or an empty is shown and hidden as an object is). Shown and hidden fade
  over 0.4 s; `start: 'shown'` starts an object's animation, or a sound, from its beginning each time it is shown (a
  sound stops, fading, when hidden). Never shared, never in `state()`: ten headsets each see what their own place
  reveals. While editing every cube is drawn as its edges and its name only (no walls; its own colour while you are
  in it, lighter pointed at or selected, else darker; an unseen box both ways round where its fill was, so it is still
  pointed at from inside and outside), a selected cube's lines go green to what it shows and red to what it hides, and a
  model or a coloured shape a cube hides from you is not drawn at all but shown by its unseen box's edges and its tag
  (*Atelier · 397k ▲ · hidden*: "Nothing see-through while editing" under "Editing"), still pointed at, selected and carried; not editing, cubes and sound markers are not drawn at all.

- What a cube reveals is never sent (a rule, kept from AGENTS.md): never in `state()` or sent. The one exception: only
  for a cube opted in to send (its record has `send` entries), the fact that a person walked into it or out of it goes to
  the room as the ephemeral effect `send` from that person's device; what the cube shows, hides, changes or starts for
  them stays their own. Pointing at an item whose press has `hover`/`unhover` sends is sent likewise; nothing else of
  pointing is.

### Cubes for everyone

- **Cubes for everyone** (`docs/history/studio-spec.md`, "Cubes for
  everyone"; `triggerStep` in `engine/e6_items.js`). A cube's record may carry `all: true` (*Works for: Each person /
  Everyone here* on its card, page and headset, one Undo step; absent, false or null each person's own as before, anything
  else a bad record). An everyone cube is active for every device at the station while any person's head is inside it:
  the heads the behaviours react to (`behHeads`: the people in a headset at its circle from `HOST.collab.heads()`, this
  device's own; pages never count; outside a room this device's own head, or a page's camera in Walk view); a `stay` one
  from the first time any head was inside (each device's memory, cleared by *Reset what I have seen* and the lobby).
  Everything it does follows it: what it shows and hides, its texture changes and what it starts, for everyone, in step:
  its entering and leaving are taken in the room's time from the head samples' own time stamps (`h.ts`, a head with no
  time or not a number taken at the room's time now: entered at the earliest sample of the heads inside, left at the
  latest sample of those inside before; outside a room this device's clock), so every device puts a run's start (and its
  0.3 s leave) at the same room moment (`c.inT`, `c.outT` on the clock of what cubes start, `trgFire`). "Entered last"
  (show and hide, texture changes) is decided alike everywhere: by the entry time (the room's; each person's own cubes
  take this device's moment, kept after the last so two entered one after the other keep their order), then by the
  cube's id (`enteredLater`). Nothing new is sent: each device works it out from the heads it has (their samples come 15
  times a second, so devices agree within about one sample). The card's line, the Items card (*for everyone here*) and
  Start something's paragraph say so. `STUDIO.cube(id)` for tests. FORMAT `networks-43`. Untested on headsets: everyone
  cubes across real headsets at a circle (how in step their runs look, a head entering at a cube's face).

### Moved by anyone

- **Moved by anyone** (`grabOf`, `visitMove` in `engine/e6_items.js`, `visitPick`, `visitDown` in `engine/e7_explore.js`). An
  object's or a shape's record may carry `grab: true` (*Who can move it: Only while editing / Anyone* on its card, page and
  headset, one Undo step; absent, false or null only while editing, anything else a bad record). Without editing (a
  visitor's kiosk too), while the item is shown here, not locked in place, following no tracker and worn by nobody, and the
  circle's story not locked: in a headset the ray finds it (and only such items) and the grip carries it with one hand, the
  sticks turning and pushing it but never sizing it (no second hand, no group, no corner, no selection, no Undo step); on a
  page a press on it drags it along the floor at the height where it was taken (the cursor *move* over it), Orbit and Walk
  view alike. Its record is written as it moves (ten times a second, and as it is let go), so everyone at the circle sees
  it moved, and *Unsaved changes* counts it. FORMAT `networks-44`. Untested on a headset: carrying one without editing.

### Cubes with a key

- **Cubes with a key** (`triggerStep`, `keyBlocks`). A cube's record may carry `key` (an object's, a shape's or an empty's id; *Reacts to: People
  / An item (a key)...* on its card, the item pointed at or picked from the card's list, `STU.keyPick`, one Undo step):
  the cube is then active while that item's middle, where it is drawn (`itemTopInto(.., true)`), is inside it, for everyone
  here (the item's place is the room's), entered at the room's time now; people walking in do nothing. Everything a cube
  does follows it (show, hide, textures, what it starts; *Stays once entered* too). A key not in the scene: never active
  (the card says so). Combined with *Moved by anyone*: a key a visitor carries into a lock. FORMAT `networks-44`. Away
  from its station it keeps its state (v149: it was left while away and entered again on the way back, so its shows won
  over every cube entered before).

### Cubes that switch cubes

- **Cubes that switch cubes** (v154; the owner, 16 November 2026: "can triggercubes now be disabled by other trigger
  cubes? can they also be disabled as part of a group?"; `docs/history/studio-spec.md`, "Cubes that switch cubes";
  `cubeSwitch`, `swWhy` in `engine/e6_items.js`). A cube's `show` and `hide` lists may name other cubes (never itself:
  `norm` drops its own id, and a pick leaves it out), and so may a sequence's show and hide events (`SEQ_SHOW` has `c`:
  *Switch it on* / *Switch it off*) and a press's or hover's show and hide entries (no fade for a cube). Hidden, a cube
  is **switched off**: it reacts to no one (a head, heads or its key inside count for nothing), so it is not entered and
  what it shows, hides, changes and starts does not happen; shown, switched on. The rule is the items': the same
  sources, "entered last decides", and a cube some cube, sequence or press lists in `show` waits switched off until one
  shows it. Each person's own, unless what switches it is for everyone (a cube with `all: true`, a shared sequence or
  press), as everything else they do. A cube's inside is now its head, heads or key inside (`c.raw`) **and** switched on
  (`c.on`): switched off while it is active for you is as if you left it (the owner's choice, "As if you left"): what it
  showed hides again at once, its texture changes go, its loops and holds come off and its `leave` entries fire 0.3 s
  later, as on leaving (`PLAY_EDGE`); a `stay` cube already entered keeps what it made (it stays active, as after
  leaving it) but is not entered again. Switched on while you are inside: as if you walked in (its enter entries fire, a
  stay cube counts as entered again). An everyone cube or one with a key switched takes its switch's moment in the
  room's time (the winner's entry, a sequence's event, a press's stamp; switched on as its switcher's heads left, their
  sample; else the room's time now), so devices agree as for its heads. **Loops and chains**: settled each frame before
  the cubes are worked out, from the frame before, in passes over the cubes in the order of their ids (each deciding
  from the others as they stand) until a pass changes nothing, so a chain settles in the frame it starts; two cubes that
  switch each other off settle (the one with the lower id off when both are walked into at once; walked into one after
  the other, the first one keeps the second off whatever their ids, as it switches the second off as it is entered); a
  ring that has no answer (three cubes each switching the next off) is held: the cubes still changing after as many
  passes as there are cubes that switch or are switched keep what they had, frame after frame (`SW.held`), so nothing
  flickers; every device with the same heads and the same frame before works out the same (a device that comes late to a
  held ring or a pair, or gets the heads entering a pair of everyone cubes in one frame, may settle the other way: known
  limit). Away from its station each cube keeps its switch. *Reset what I have seen* and the lobby work every switch out
  afresh. Editing: picking for a cube, a press on another cube (in the scene, its Items card, a group's name, a group's
  member: the group's cubes with its other members, the picking cube left out) puts it on the list or takes it off (one
  Undo step; until v153 a cube pressed while picking was selected, ending the pick), a tick over it (*✕ switched off by
  Ant*); the selected cube's green and red lines run to the cubes it switches; a cube switched off for you is drawn much
  darker (`LOOKS` cube `off`, opaque), its tag *Bee · switched off*, its card's heading *· switched off* and an amber
  line *Switched off by Ant* (by *the sequence Flip*, *a press on Knob*, *pointing at Knob*; *Switched off: it waits for
  Ant to switch it on*) with what that means, the Items card *switched off*; a row of its lists says *· switched on* or
  *· switched off* by a cube it names; both twins from the same blocks. Duplicate puts a cube's copy on every list its
  original is on (cubes, sequences, presses: `cubeCopy`, `seqCopy`, `pressCopy`), so a copy that waits still waits; a
  group's copy maps its cubes; Delete takes it off every list. Records keep their shape (ids), so `layout.json`, the
  relay's scene checks and `scan.mjs` take them as before; FORMAT `networks-49` (an older device would let a
  switched-off cube act). `STUDIO.cube(id)` (`on`, `raw`, `by`, `why`) and `STUDIO.switches()` (`{ on, passes, held }`)
  for tests; `node tools/smoke.mjs --only 'studio cube switches'`. Untested on a headset: walking into switching cubes
  with a real head, how a darker cube reads there, everyone cubes switching each other across real headsets.

## Screens, paintings and the room scan

### Screens: video and audio players

- **Screens: video and audio players** (the owner's decisions: in studio scenes for now, shared by default and per person optional, the relay's conversion an option off by default, no
  YouTube; the contract is `docs/history/studio-spec.md`, "Screens"; `engine/e6q_screens.js`). One of the kinds of item (its entry in `records.js`; how to add one: the checklist above), a screen
  (`v.<id>` in `state()`, `screens` in `layout.json`, at most 20 a scene): a flat panel (`look: 'screen'`, `w` its width,
  its height from the video's aspect) or a small speaker (`'audio'`) that plays a playlist (`list`, 1 to 50 of the scene's
  video and sound files; `loop` all, one or off; `shuffle` a seed, `shuffleOrder(n, seed)` the same on every device) from
  where it stands. One `<video>` element per screen per device, its picture a `VideoTexture`, its sound only through
  `HOST.audio.fx()` (an HRTF panner, `vol`, reach `r`, following the Sound button as emitters do; muted until there is a
  context). Shared by default: `play` `{ i, on, t, at }` on the room's clock, every device setting its element to that
  moment about twice a second (0.25 s off, 0.35 s in a headset) and working out the end of an entry alike; `sync: 'own'`
  each person's own. The bar under it (previous, play, next, time, seek, the entry and *n of m*, volume, *Everyone* or
  *Just you*) shows when pointed at, or while editing with it selected, to those allowed: `ctl: 'any'` lets anyone use it
  without editing, a visitor too, unless the circle's story is locked. The bar's and the card's pictures are mipmapped
  (v203, `scrTex`: unmipmapped, the bar's 1,500 px over 0.9 m sparkled as the head moved; a video's picture is not, as
  ever). A press writes `play` with no Undo step, and
  `layout.json` keeps no `play` (a scene opens paused at its first entry). Hidden by a cube or not shown here: paused and
  silent, back at the play state's moment when shown. At most 2 playing videos in a headset, 4 on a page (the nearest).
  The relay lists `.mp4 .m4v .mov .mkv` as kind `video` (`.webm` stays audio; a screen takes either); the Upload pane puts
  videos into `videos/` as given, or with *Convert videos to MP4 (H.264)* on (off by default, kept on the device) through
  the relay's job (`POST /api/scenes/<name>/video`, `GET .../jobs/<job>`, its `ffmpeg` with libx264 and aac, 720p for
  Quest else 1080p, `--ffmpeg-video-limit`, the original under `originals/`; "Converting a video" in `relay/README.md`).
  Moved with the scene by *Move the scene to this circle* as an object is (since row SM, 8 December 2026: "Placement in
  a headset"). `STUDIO.screen(id)` and `STUDIO.screenClock` for tests. Untested on devices: a Quest's video decoder and the cost of a
  1080p `VideoTexture`, the bar with a real ray, a screen's sound through HRTF, iPhone's video element through the context,
  a long video converted on Coolify.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `look`: `'screen'` (the default: the panel) or `'audio'` (no panel: a small speaker, as a sound's look, and the bar over it).
    - `sync`: absent (shared: everyone at the circle sees and hears the same moment) or `'own'` (each person plays it on their own: presses act on this device only).
    - A screen's height is `w` over the playing video's aspect (its `videoWidth / videoHeight`; 16:9 until known, and for a sound).
    - `shuffle`: absent, or a whole number 1 to 2^31 (a seed): the order is a permutation of the list seeded by it (a fixed function in the engine, `shuffleOrder(n, seed)`, the same on every device); turning shuffle on picks a new seed.
    - With `sync: 'own'` the record's `play` is ignored and each device keeps its own (in memory, never written).
    - `play` goes into `state()` and the room, never into Undo: a press of the bar writes the record's `play` alone with no Undo step (as v140's moves by anyone are written).
    - A screen's picture: a `THREE.VideoTexture` on the panel (`MeshBasicMaterial`, its colour space as the studio's pictures are given), the panel's back a dark plane; while nothing is drawn yet (loading, a sound, paused before any frame) a canvas card with the entry's name and the screen's name in place of the video.
    - Pause (v122's *Motions: paused*) does not pause screens.
    - Before there is a context (no tap yet) the element plays muted (the picture moves, no sound); once there is one, the element is made again on that context (an element feeds one context only), as streamed sounds are, at the same moment.
    - A screen not shown (hidden, over the limit, not in explore mode) does not advance; it catches up (at most eight entries a frame) once it is shown again.
    - Shown while editing with the screen selected, and while a ray or the page's pointer is on the screen or the bar (and for 3 s after), only to someone who may use it (`ctl: 'any'`, or editing); else never.
    - Volume from the bar changes the record's `vol` (shared, no Undo step) in steps of 0.25, held 0 to 2; with `sync: 'own'` this device's own volume only.
    - Pressed: in a headset by the trigger on its regions (the studio's own ray and press: an item hit on a screen's bar is a bar press, not a selection, unless editing with the screen not selected); on a page by a click on its regions (the scene's raycast, its uv into the strip).
    - Undo never takes a press back: `undoList` keeps the screen's current `play` when it puts an older record back (an edit's step holds the `play` of its moment, which a press has outdated since).
    - The bar is as wide as the panel but held between 0.6 and 2.4 m (an audio player's 0.9 m), and always 0.12 m tall; its picture is laid out in units of a 100 tall bar (`barLayout` in `e6q_screens.js`), which `STUDIO.screen(id).bar` reports.
    - The end of an entry waits for the length the element read (`SCR.dur`, by path); a stream with no finite duration never advances by itself.
    - A video file's card in the Add grid places a screen of it.
    - **Add pane:** a *Screens* row with *Screen* and *Audio player* (1.5 m in front, the panel's middle at 1.6 m high, facing you; the list starts with the scene's first video, else its first sound, else the item is not made and the pane says *Put a video or sound into the scene first*).
    - Headless Chromium (Playwright's) has no H.264 or AAC: the tests use WebM (VP8 or VP9 with Opus or Vorbis) clips made at test time (in the page from a canvas and an oscillator through `MediaRecorder`, or with `ffmpeg` where the test runs it).

### Link cards

- **Link cards** (v297; the owner, 6 December 2026: "just one card with a test for now, can go to stories.lbi-netmed.com
  for now, should be placeable like a story card now but different look since its a link"; `engine/e6zp_link.js`). One of the
  kinds of item (its entry in `records.js`; how to add one: the checklist above), a link card (`k.<id>` in `state()`, `links` in `layout.json`, at most 20 a scene): `{ name, p, q, w, title,
  text, to, col, pic, locked, shows }`. `w` its width (0.2 to 4 m, 0.64 by default; its height 0.625 of it), `title` at
  most 80 characters, `text` at most 200, `to` the address it opens (kept only when the shell's rule takes it, else `''`:
  a layout or a room record with a refused address shows a card that opens nothing), `col` its colour band (#rrggbb),
  `pic` one of the scene's own pictures (PNG, JPEG, WebP or GIF, at most 8 MB; never the linked site's). Placed, moved,
  turned, sized, locked, grouped, duplicated, shown or hidden by a trigger cube or a sequence like a shape or a screen, and
  moved with the scene by *Move the scene to this circle* (since row SM, 8 December 2026); a trigger cube never opens one. FORMAT `networks-65`.
- **Its look:** a story card (kicker, title, text, a bottom line, a colour band) marked as a link: a link glyph and *LINK*
  as the kicker, the site's name with an arrow out of a box on the bottom line, and a folded top right corner. One
  canvas, 768 x 480, mipmapped (`scrTex`), drawn again only when its record, its picture, a colour preview or its asking
  changes; its back shows the same face, read the right way round (the same plane turned half round, its picture never
  flipped: a flipped one mirrors the back; `STUDIO.link(id).faces` checks both). Opaque, as everything while editing. Its
  outline's colour is worked out only while the outline shows, with nothing made each frame.
- **Pressing it** (`linkable`: with editing off, shown here, in explore mode; a visitor with `&visit` too): on a page one
  click opens it (`HOST.link`, inside the click); in a headset the first press asks on the card's bottom line, *This
  leaves the headset view: press again*, for 8 s, and a second press within them opens it as the trigger comes up
  (`linkRelease` in the `selectend` handler: the browser's activation is the `select` event's), the shell then ending the
  session and keeping the place (`docs/agents/shell.md`, "Links out of the app"). A refusal is said on the card for 5 s
  (*Links open nothing on the bench*, *This address is refused*, *The browser did not open it*). A press leaves nothing
  in the room: no record, stamp or effect, and no log line names the address (`LK.log` keeps the card's id and what
  happened, for `STUDIO.link(id)`). With editing on a press selects it.
- **Editing** (the Items pane's card, page and headset): on a page three inputs (title, text, address), the address
  checked as typed against the shell's rule (*Not taken: <why>* in amber, *Taken: it opens <site>* in green), written
  together with *Use these* (one Undo step; refused while the address is refused), *Put back* the typed words; Enter in
  an input is *Use these*. What is typed (`LK.draft`) is let go when the card's words or address change by anything else
  (Undo, the room, a copy put back), so *Use these* never writes an old draft back; a colour, a picture or a move keeps it. A headset cannot type: its card shows the words and the address with a line to type them on a
  laptop, and sets the picture, the colour (six swatches and the colour picker), the width and the turn. With editing off
  (and always with `&visit`) the card shows the words only, nothing to change.
- **Add pane:** *Link card* places a ready card 1.4 m up in front, facing you, titled *Network stories* and opening
  `https://stories.lbi-netmed.com/` (a headset cannot type an address; the owner's first try).
- The test scenes (`tools/studio/test/make.mjs`) have `links/`: one card, *Test link: Network stories*, to the stories'
  site, with a picture (`card.png`). `STUDIO.link(id)` for tests; the smoke block `studio links` (also the 8 s asking
  waited for, a trigger held past its end opening nothing, the limit of 20, a draft let go by Undo). Untested on a headset:
  the two presses with a real ray, the Quest Browser opening the page from the press and the session's end, Enter AR or
  VR to continue there, the card's look and its frame time.

### Paintings: drawing in the air

- **Paintings: drawing in the air** (the contract is `docs/history/studio-spec.md`, "Paintings"; `engine/e6r_paint.js`). One of the kinds of item (its entry in `records.js`; how to add one: the checklist above),
  a painting (`d.<id>` in `state()`, `paintings` in `layout.json`, at most 50 a scene): `{ name, p, q, s, strokes |
  src, n, pts, locked, shows }`, each stroke `{ b: 'ribbon' | 'tube' | 'glow' | 'spray', c, w, k: [[x, y, z, f(, nx, ny,
  nz)]], sd }` in the painting's frame (spray dots made from its seed, the same on every device). Paint mode is this
  device's own and only while editing: the Add pane's *Paint* and a Paint tab (the brushes and an Eraser, ten colours,
  widths 2 to 80 mm). In a headset the right trigger paints from a tip 6 cm ahead of the controller, its pressure the
  width (`f`); on a page a drag in Orbit view paints on the surfaces under the pointer (the floor, models). Points kept
  every 1.5 mm off a straight line; each stroke one change and one Undo step, shared when let go (the stroke being
  drawn is this device's own, a preview grown in place, kept until the painting's new meshes are built); the Eraser
  one step a sweep (the swept segment tested). Drawn as at most four merged opaque meshes a painting (one a brush),
  built again in slices only when its strokes change. Strokes stay in the record while the scene's records hold at most
  4,000 points and the shared state stays under 224 KB; past that a painting is kept as a file of the scene,
  `paintings/<name>-<n>.json` (a new file each change, never written over; at most 3.5 MB, refused in words past it;
  without a relay that takes uploads refused in words). Readers keep every record they get (the limit is checked only as
  strokes are added). Moved, turned, sized, locked, grouped, duplicated, shown and hidden by cubes, *Shows in*, and moved
  by *Move the scene to this circle* like any item. `STUDIO.paint()`, `STUDIO.painting(id)`, `PAINT.fake(points)` for
  tests. FORMAT `networks-46`. Known limits: the Eraser and a file save against strokes changed meanwhile by another
  device can lose them; a brush's width is held at 2 to 200 mm in the painting's frame (a painting sized far up or down
  paints thinner or thicker than the preview); spray dots' size in a headset session. Untested on a headset: all of it
  (the trigger's pressure, the tip, how strokes look, the frame rate with big paintings).
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `n` the number of strokes and `pts` of points with `src` (for the cards and the limits).
    - `f` the width factor from the trigger's pressure, 0.1 to 1, 2 decimals) and for a ribbon `[x, y, z, f, nx, ny, nz]` (its face's normal, 2 decimals: the controller's up, so the ribbon lies as the hand held it), 2 to 2,000 points.
    - `sd` a spray's seed (1 to 2^31): its dots are a fixed function of the points, the width and the seed (`sprayDots(stroke)`, the same on every device; about 40 dots per centimetre of path at full pressure, within a disc of the width, at most 6,000 a stroke).
    - **On a page:** a press and drag on the scene paints where the pointer's ray meets the scene's surfaces (models, shapes, the floor), 3 mm out along the surface's normal, else at the distance where the drag began.
    - A stroke of fewer than 2 points after simplifying is dropped.
    - **Eraser:** the brush that removes: while the trigger (or the drag) is held, every stroke of the selected painting (else any painting) that passes within its width of the tip is removed; one Undo step for one press.
    - A painting left with no strokes stays (empty) until deleted.
    - Each painting is merged into at most 4 meshes, one per look, built again only when its strokes change (between frames, a slice at a time for a big one, `PAINT.build`), never per frame: ribbons (flat quads along the path, both faces, the colour per vertex, lit), tubes (8 sides, lit, round caps), glow (tubes, unlit, the colour brightened, a thin darker core, nothing additive or see-through), spray (all dots of the painting in one `Points` draw, round by `alphaTest`, opaque, size in metres with distance).
    - `STUDIO.paint()` (`{ on, brush, colour, width, painting, drawing: { n }, last }`) and `STUDIO.painting(id)` (`{ rec, strokes, meshes: [{ look, tris, draws }], dots, built }`).
    - `PAINT.fake(points)` (a stroke drawn from given tip samples, as the trigger would).

### The room scan

- **The room scan** (`engine/e6p_scan.js`, `tools/studio/README.md` "The
  room scan, and scanning rooms and objects"). A web page on a Quest gets only Space Setup's scan: WebXR's
  `mesh-detection` and `plane-detection`, which every AR session asks for. That is shape only, coarse, with no colour: the
  browser gives no camera image with a known pose, and WebXR `camera-access` is refused (checked November 2026, and again on 9 December 2026 on Quest Browser 158: refused at once as a required feature; the webcam route, `getUserMedia`, gives two cameras once the wearer allows it, without a pose: `docs/headset-runs-2026-12-08.md` part 58).
  - **Where:** the Add pane, page and headset, in AR with editing on; elsewhere a faint line says where.
  - **Scan the room:** `initiateRoomCapture`, once a session.
  - **Save the room as a model:**
    - The save is asked for (`scanAsk`) and baked in the next frame (`scanXR`, from `xrBegin` beside `wallsXR`): each
      mesh's vertices, or each plane's polygon fanned, posed by `frame.getPose` and taken into the scene's frame through
      `GL.world`'s inverse.
    - It is merged by label (`scanKey`: wall, floor, ceiling, table, couch, door, window, room for the global mesh...),
      one mesh and one plain colour each, double-sided.
    - It uses the room mesh, else the planes (or *Walls and floor only*), and is refused past 1,500,000 triangles.
    - `CONV.toGLB` makes the GLB with *Triangles kept* (All, 50 %, 20 %) and its picture.
    - With a relay that takes uploads it goes to `models/room-scan-<date>.glb`, gets its `previews/` picture, and is
      placed by `addScan` at p 0, no turn, size 1, `shows: 'vr'`, selected, one Undo step. Without one it is downloaded.
  - **Where it lines up:** at a station the scene's frame is the room's, so the scan stands on the real room for every
    headset there; outside a room only for that session.
  - **Shared:** nothing new (an ordinary file and object; no `FORMAT` change).
  - **For tests:** `STUDIO.scan()` (`{ ar, seen, src, keep, busy, note, last, bake, words }`).
  - **Untested on a headset:** Space Setup started from the page, a real Quest's mesh (density, labels, its poses), the
    picture made in a session, the line-up at a calibrated circle.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - The room scan uses `detectedMeshes`, else `detectedPlanes`, or only the planes when asked.

## Showing by kind of session, and cubes that change and start things

### AR or VR only

- **AR or VR only** (for a room built as a studio scene: its elements "detached and mapped onto the room";
  `docs/history/studio-spec.md`, "AR or VR only"). An object's, a sound's, a shape's or an empty's record may carry `shows: 'ar'` or
  `'vr'` (absent or null both; anything else a bad record): in an AR session (passthrough, `!XR.clear`) one for VR is not
  shown (not drawn, silent, not pointed at), in a VR session one for AR, and a page shows what VR shows (`sessKind`,
  `shownHere`; `STUDIO.sess(k)` pretends one for tests). While editing one not shown for that reason is drawn as a hidden
  item is (its unseen box's edges, or a shape's own, and its tag *Box · 12 ▲ · AR only*), still pointed at and selected;
  its card's heading says *only in AR: not shown here*. Its card: *Shows in: AR and VR / Only AR / Only VR* (page and
  headset, one Undo step each). So one scene can carry stand-ins for a VR visitor (walls, a floor) that an AR visitor's own
  room replaces. FORMAT `networks-43`.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - On top of what the cubes say: an item for the other kind of session is never shown, whatever a cube says.

### Trigger cubes that change textures

- **Trigger cubes that change textures** (no crossfade, the owner's choice; `docs/history/studio-spec.md`, "Trigger cubes
  that change textures"; `engine/e6i_tex.js`). A cube's record may hold `tex`, up to 16 entries `{ on, mat, slot, file }`:
  an object's id (models only), one of its materials (its index as Change texture lists the object's materials, `ctMats`:
  those with texture coordinates), a slot (`map`, `normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`, `emissiveMap`,
  `alphaMap`) and a picture of the scene (`normTex`: an entry that is not one is dropped, as is a second for the same
  object, material and slot; `tex` not a list makes the cube bad; read from a layout, the dropped ones are counted,
  `STU.badTex`, and those for objects the layout lacks dropped as its lists drop ids). While a cube is active for you its
  entries apply: for each object, material and slot, of the active cubes' entries the one from the cube entered last wins
  (`c.since`, show and hide's rule); with none, the object's own picture is back. A switch, no fade; each person's own, as
  every cube is (only the cube's record goes to the room). As scanned shows only a colour picture; the other slots apply
  lit (a slot its material has not, Phong's roughness, does nothing). On the object's own materials (its clones,
  `libClone`): another object of the same file never changes with it; what each had is kept and put back (`texOn`,
  `texOff`, as `ctShow` does; `applyLight` puts the own pictures back first, so a material as scanned made meanwhile takes
  its own), only when what an object wants changes (`texStep`, each frame after the models are built: its entries, the
  pictures ready, lit or as scanned, its model built again; nothing at all while no cube has an entry and none is on).
  The pictures are read as the scene opens or an entry arrives (`CONV.picture`: TIFF, PSD and DDS too; at most 2,048 px,
  or `&maxtex=` when lower; kept by the scene's opening and the file's time), sent to the GPU then
  (`renderer.initTexture`) in each flip the objects need (glTF's not flipped), so the switch is in the same frame, and
  freed when nothing names them. Reset what I have seen and the lobby hook give the own pictures back (they forget what
  was entered). Change texture's and Fewer triangles' previews on the same object win while open (`texHold`: its own
  pictures back as either opens), then the cubes' state applies again. The cube's card (page and headset; not for a
  visitor, nor with editing off; a cube locked in place takes them as it takes its lists): *Changes textures*, a row per
  entry (*Box · Colour → paint.png*; a press flashes the object in amber, ✕ takes it off, one Undo step) and *Change a
  texture...* (`STU.txp`: the object, pointed at (the trigger or a click, `pressItem`) or from the card's list, then its
  material when it has more than one, the slot, Colour first, and a picture as Change texture lists them, a headset eight
  at a time: the entry added, one Undo step; *Another object...*, *Cancel*, Escape, another selection and editing off end
  it); a selected cube's lines run amber to the objects it changes; the Items card *Cube · shows 2, hides 1, textures 1*.
  Deleting an object takes its entries out of every cube in the same step; duplicating it adds, in every cube, an entry
  for the copy beside each of its own (`texCopy`); a cube's copy keeps its entries; a group's copy maps them (a cube of
  the group onto the copies, one outside it gains entries for them). A GLB switch keeps them (the object keeps its id):
  the conversion says how its materials came out (`toGLB`'s `mats`, the original's `texMatsOf`) and each entry's material
  is found again there (`texRemap`, `texSwitched`, in the switch's change; glTF may list a mesh with several materials in
  another order); *Switch to the GLB* on a card keeps the index. `STUDIO.tex(id)` for tests. FORMAT `networks-36`. Untested
  on a headset: how the switch looks on a Quest, the memory with many 2,048 px pictures there.

### Trigger cubes that start things

- **Trigger cubes that start things** (`docs/history/studio-spec.md`, "Trigger cubes that
  start things"; `engine/e6n_plays.js`). A cube's record may hold `plays`, up to 16 entries (`PLAY_MAX`) `{ on, what, clip,
  how, when }`: the item (`on`: an object's id for a clip; a sound's for the sound; an object's, a shape's, an empty's or a
  sound's for its recorded path; an object's, a shape's or an empty's for its motion: `PLAY_KINDS`), what is started
  (`what`: `'clip'` with `clip` one of the object's animations by name, `'sound'`, `'path'` or `'motion'`), how (`once`:
  from its start to its end, even after you leave; `loop`: again and again while the cube is active for you, a while cube
  until you have left, a stay cube from then on, then it comes off; `hold`, clips and paths only: once to its end, held
  there while the cube is active, then it comes off; `stop`: ends the run on that item now, whatever started it) and when
  (absent: as you walk in; `'leave'`, once and stop only: as you leave). `normPlays`: an entry that is not one is dropped
  (an id that is not one, an unknown what, how or when, hold on a sound or a motion, leave with loop or hold, a clip entry
  with no clip; a clip named on a stop dropped), one entry per item, what and moment (`on|what|when`), 16 at most; how
  always written, when only for leave; not a list (and not null) makes the cube bad. Each person's own, as everything a
  cube does (unless it works for everyone here): nothing is sent and nothing stored but the cube's record (no effect, no room key). An entry fires as its cube
  is entered (each time, a stay cube walked into again too; the head inside as the scene opens, the cube appears or the
  entry is added fires at once) or left; both edges debounced 0.3 s (`PLAY_EDGE`: out for 0.3 s counts as having left, in
  again within that is no new entry; show and hide are not debounced, so no scene changes), the moment of leaving that
  edge plus 0.3 s. On one item and what, the last start decides: it replaces the run under way, and when a run ends nothing
  older comes back. How each comes off (`trgFire`, `trgStart`, `trgOff`, `trgDone` on `it.tr`, the runs per what):
  - a clip (`trgClipStep`, from `animStep`): a layer of its own (`it.tl`, at most 2: a clip's clone's action, two kept per
    clip name, `it.tAct`) blended in over 0.3 s (`PLAY_BLEND`) over the object's own animation, which gets the rest of the
    weight (three.js r128's weighted mix; at full weight the cube's clip is the whole pose, properties it does not move at
    their rest), or over its rest pose with Animation Off; a new run on it crossfades from the old one's frame (frozen
    there, fading out meanwhile); a once fades out from its end, a loop or a hold from when it came off; the last layer
    stopped puts its rest pose back (three.js's own). A clip it lacks ends the run (`'missing'`, logged once a scene's
    opening, the card's amber line). A timeline's hold (e6m_anim.js) shows its own clip alone; Pause holds the frame;
    worn with trackers (pupStep) it plays none. Its model built again (a file changed, a GLB switch), the run goes on by
    its clock on the new model;
  - a sound (`trgSound` from `emitStep`, `trgSoundAt` in `emitOffset`, `sLoop`): one a cube names waits silent until a run
    starts it, from its start at its level at once (decoded or streamed), looping only for a loop; a run that came off
    fades out over 0.4 s (`PLAY_FADE`), a once is over at its end; its own Loop and Starts no longer apply; hidden mid-run
    it is silent, and shown again on its run's clock. A sound that plays with a recorded path (`sync`) is no target (the
    entry is ignored; the card says to start the path, which starts its voice);
  - a recorded path (`trgPathAt` in `POSE.path`): one a cube names waits at its start, or where its last run left it
    (`it.pw`); once: from its start to its end (there and back for Back and forth: its Plays says what one pass is), then
    it waits there; loop: again and again, coming off it finishes the pass under way and waits at its end; hold: to its end
    and held, coming off back along its path at its speed to its start; stopped mid-once: where it is. A voice recorded
    with it (`syncAt`, `trgPathTime`) starts with each run (its pass `'r<n>:<k>'`), silent while the path waits or a hold
    goes back. Its timeline's hold wins; carried or paused it rests at its placed pose;
  - a motion (`trgMotion` in `drawnPose`): one a cube names rests until a run; once: one period (60 / |speed| s); a loop
    that came off (or was stopped) finishes the period under way; a wobble's and an orbit's amount eased in and out over
    min(0.5 s, a quarter period) (they stand away from their place at the period's start).
  An object's own animation goes on until a cube plays a clip on it (Animation Off keeps it still until then). Show and
  hide still decide what is seen and heard: a run on a hidden item goes on by its clock, unseen or silent. Textures are
  independent. The cube's card (page and headset, `playCubeBlocks`; not with editing off, nor for a visitor; a cube locked
  in place still takes them): *Starts*, a row per entry (*Dancer · Wave · once*, *Voice · the sound · loops while you are
  inside*, *Radio · stops · on leaving*, with *· playing for you* while its run is the one on its item; a press flashes the
  item in blue; *Try* fires it here now as if entered, no Undo step, a tried loop or hold coming off after 10 s,
  `PLAY_TRY`, or pressed again, its label then *Stop*; ✕, one Undo step) with an amber line under one that cannot play now
  (`playWhy`), and *Start something...* (`STU.plp`: an item pointed at, the trigger or a click, `pressItem`, or from the
  card's list with what it offers, *animations: Spin, Bob · recorded path*; then *Another item...*, what (its animations, a
  headset's eight at a time, *Its recorded path*, *Its motion: Spin*, *The sound*), How (Once, Loop, Hold, Stop), When
  (Walking in, Walking out: once and stop only), *It will* in a sentence (`playSentence`: *As you walk in, Dancer plays
  Wave once from its start, then its own animation again.*) and *Add*, or *Replace* in its place for the same item, what
  and moment; one pick at a time with Pick what it shows and Change a texture...; Escape, another selection and editing off
  end it), and a faint paragraph. A selected cube's lines run blue to what it starts; the Items card *Cube · shows 2, hides
  1, starts 2*, and a target's faint line *started by a cube*; a target's card says which cube starts it and what waits
  (`playNote`: under its Animation rows, a sound's Plays, its Recorded path and Motion rows). Deleting an item takes its
  entries out of every cube in the same step; duplicating it adds, in every cube, an entry for the copy beside each of its
  own (`playCopy`, `withCopies` as texture changes do); a cube's copy keeps its entries; a group's copy maps them. A GLB
  switch keeps them (the object keeps its id; its clips' names come through the converter). Reset what I have seen and the
  lobby stop every run at once (`trgReset`: layers stopped, sounds stopped, paths back to their start); a cube you stand
  in fires again the next frame; opening the scene again forgets everything. Nothing is done per frame in a scene whose
  cubes start nothing (`trgList` is made again only when the items change). Logged: `studio play` (one line a start: its
  cube, item, what, clip, how, when) and `studio play missing`. `STUDIO.plays(id)` (`{ log, on, item: { tgM, tr, layers,
  pw, tg, trgLog } }`) and `trgClock` (the tests set their own) for tests. FORMAT `networks-42`. Untested on a headset: how
  a blended clip looks on a character there, the 0.3 s debounce with a real head, a voice started on entering through
  HRTF, a path's Hold going back, and how often a stay cube's restart feels right in a real room.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Ten visitors each get the wave as they walk up, and nobody's walking in restarts it under another; two side by side may see it at different moments.

## Sounds

### Sounds

- **Sounds** (emitters): a sound file placed at a point, played through the shell's context (`HOST.audio.fx()`, never
  one of its own), each through an HRTF `PannerNode` (inverse distance, full volume within `r`, `rolloff` 1,
  `maxDistance` 50 m) and its own gain. The listener is the head in a headset (the shell's `HOST.sfx.listen`) and the
  camera on a page (put back at the origin in `dispose`). Silent while `fx()` gives no context (before a tap, hidden,
  the `<audio>` engine chosen) or the Sound button is off (`HOST.audio.muted`); not the Sound effects or Narration
  switches, since an emitter is the scene's own sound, not an effect (the Scene pane and a sound's card say so). An
  `always` loop starts at the same moment for everyone at a station (the room's time, `HOST.collab.now()`, modulo its
  length; outside a room from when the scene opened). Sounds up to 20 s (`STREAM_S`) are decoded once per file, at most
  60 MB decoded a scene (more: not loaded, said); longer ones (the owner's 4 min 16 s `first_room.mp3` would be about 98
  MB decoded) are streamed: an `<audio>` element per emitter (`crossOrigin` anonymous, the password as `?token=`)
  through `createMediaElementSource` into its panner and gain, its moment set by `currentTime`, paused (not torn down)
  while there is no context or the device is muted, a new element on a new context (an element feeds one context
  only). A stereo file is played from its point; the card says *mono files place best*. While editing: a small speaker
  in the sound's colour and a faint ring on the floor at `r`. A voice recorded with a movement (its record's `sync`)
  plays with that item's recorded path instead of its own loop: from each start of the path, on the path's clock
  ("Recorded paths" below, "A voice with the movement").

### Sounds that follow a model

- **Sounds that follow a model** (`docs/history/studio-spec.md`, "Sounds that follow a model"): a sound's optional `on` (an
  object's id, or a shape's or an empty's, followed
  where it is, no bone), `bone` (a bone of its model, or for a model
  with no bones a part its clips move, by name as three.js gives it; none: the whole model, the object's holder) and `o`
  (an offset in metres in the target's frame, turned but not scaled, to the mm). Every frame, once every object's
  animation has stepped, its holder goes to the target's place plus the target's turn times `o` (`soundStep`; the
  speaker, labels, pointer and panner follow), not while a grip or the page's arrows carry it. A bone not found here: the
  whole model; the object not in the scene: its own `p` (kept so, dangling, from the room and from `layout.json` alike,
  until the object is back). Names are matched as given, then leniently (lower case, letters and digits only: an FBX's
  *mixamorig:Head* is *mixamorigHead* once a GLB). Its card: *Follows* (*Follow an object...*,
  a pick mode as *Pick what it shows*, the trigger or a click on an object, or the card's list of objects; *Move onto
  it*; *Stop following*) and the bone choices: a short list where the model has such a bone (*Whole model*, *Head*,
  *Neck*, *Chest*, *Hips*, the hands and the feet, by the end of the tidied name: Mixamo, Biped, Unreal, Rigify's
  numbered `DEF-spine`, VRM), then *More bones...* (all on a page, eight at a time in a headset). Attaching, another
  bone, a move by hand and *Stop following* keep it where it is (a move while its bone's model is still loading here
  writes `p` only: `measureNode`); sizing the object (its size steps, both grips, the arrows) scales the offsets of what
  follows it in the same change, and between the grips' writes by the size shown over the record's (`followK`);
  switching the object to its GLB turns the offsets of what follows its whole model (or names a bone it lacks) by the
  baked turn (`o' = r o`), bones keeping theirs; deleting it leaves its sounds where they are, following nothing (one
  Undo step brings both back). Heard only while it and its object are both shown for you (its fade times its object's;
  `start: 'shown'` from its beginning each time both are shown). While editing a thin line in its colour runs to what
  it follows, and its labels say so (*Voice → Dancer · Head*). Shared as its record (FORMAT networks-30). Untested
  on a headset: how a voice at a moving head sounds, the pick by trigger and the bone pages on a real panel.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Rigify numbers its spine (`DEF-spine` the hips, `.003` the chest, `.004` and `.005` the neck, `.006` the head), so those endings carry its `def` prefix: another rig's `spine006` is not a head.
    - Switched to its GLB (`switchToGLB`, `s' = s / b`, `q' = q r^-1`): the sounds that follow its whole model (also those naming a bone its model lacks, which follow the whole model too) have their offsets turned by `r` (`o' = r o`) in the same change; on a bone they keep theirs (the GLB's bones stand where the original's did, to 1 mm, and a name the loader tidied is still found).
    - A sound duplicated follows the same (its offset nudged as the copy is, `o` + 0.5 m in x); an object duplicated takes none of its sounds.
    - While carried by a grip or dragged by the page's arrows, the sound is where the hand or the arrows put it (no following until let go).
    - **Bones** (`bonesOf`, `nodeOf`): a model's bones by name as its loader gives them (the file's, the same in each clone; each object's own clone has its own bones, `SkeletonUtils.clone`, and the sound uses its object's); a model with no bones offers the parts its clips move (the nodes their tracks name; the test box's Bob).
    - The short list, each shown only where the model has such a bone, by the end of its tidied name (Mixamo, 3ds Max's Biped, Unreal, Rigify's `DEF-`, VRM and Unity's humanoid names; the bone nearest the root, then the shortest name): *Whole model*, *Head* (`head`, `defspine006`), *Neck* (`neck`, `neck01`, `neck1`, `defspine004`, `defspine005`), *Chest* (`upperchest`, `chest`, `spine2`, `spine03`, `spine003`, in that order of preference), *Hips* (`hips`, `pelvis`, `defspine`), *Left hand* (`lefthand`, `handleft`, `lhand`, `handl`), *Right hand*, *Left foot*, *Right foot* (the same, mirrored).
    - *Cancel*), then, following, *Follow another object...*, *Move onto it* (no offset.
    - While it names a bone and its object's model is not on this device yet (still loading), only `p` is written (`measureNode`): an offset measured against the holder would be read against the bone everywhere else, so here it goes back to where its offset puts it.

## Cut-outs, groups, faces, tint and the colour picker

### Cut-outs

- **Cut-outs** (`docs/history/studio-spec.md`, "Cut-outs"; `engine/e6b_cuts.js`). A
  cut-out (*Cut-out box* on the Add pane, *Cut out a part* on an object's card) is a box over part of one object's model
  that hides whatever of that model lies inside it, for everyone, the model's file never changed (the owner's atelier is
  one mesh with one material: nothing in it can be hidden by name). Its record `{ name, on, p, q, size }`: the object it
  cuts and only that one (`on`, required), its middle, a full turn and its size in that object's frame, turned but not
  scaled (metres; `p` and `size` to the mm, each side 1 cm to 50 m, `q` 4 decimals), so it stays on the same part of the
  model when the object is moved or turned; sized here, the object scales its cut-outs' records in the same change
  (`scaleFollowers`, `followK` between both grips' writes; a value past what a record takes held at the limit, never
  refused, and said on the object's card), and switched to its GLB they turn by the baked turn (`p' = r p`, `q' = r q`;
  scaled by `k = s' b / s` too where the new scale's 4 significant figures are not exact). Deleting the object deletes
  its cut-outs in the same step (Undo brings all back); duplicating it copies them onto the copy, each copy in every cube
  list its original is in; a cut-out whose object is not here (a layout, the room) is kept and cuts nothing. How:
  every material of an object with a cut-out (lit and as scanned) gets a small addition (`cutPatch`, `onBeforeCompile`;
  `customProgramCacheKey` the original's plus `|studio-cut-1`): each fragment's world place, from three.js's own
  `transformed` after skinning and morphs, is tested against the object's boxes (`uniform vec4 cutM[48]`, three rows of
  each box's inverse matrix, and `uniform int cutN`, at most 16: a model's first cut-out compiles its patched programs
  once, a box added after that nothing; more than 16 from a room or a layout: the 16 lowest ids cut, the same on every
  device), and one inside any is
  discarded; the boxes handed over as its first mesh is drawn each frame (`cutUpload`, `onBeforeRender`); each object's
  materials are its own clones, so two copies of one file never share a cut; a model with none keeps its materials. No
  extra pass, no change to the geometry; the hole's edges are open. Limits: 100 a scene, 16 an object, beyond them refused
  in words. A trigger cube shows or hides a cut-out as any item: hidden for you, the model is whole; it switches as its
  fade crosses one half, and one new here takes its state at once (the owner's door: a cube in front of the wall shows
  the cut-out, so the wall opens as you walk up). Made where the click or trigger that selected the model met its surface
  as drawn (`pressItem` keeps that ray, `cutRay`; one raycast as the button is pressed, `modelHits`, a skinned mesh's
  triangles where its bones put them), 0.8 x 2 x 0.4 m (each side at most a fifth of the model), upright, facing you;
  else at the model's middle. Its card: what it cuts and *Move onto another object...* (a pick mode, keeping its place),
  size steps per side (5 cm) and every side, *Turn 90°*, *Preview: As seen / Cut / Whole* (this device only, while
  editing; *Cut* cuts whatever the cubes say, so a door a cube opens can be sized with its hole in sight), *Duplicate*
  (beside it, in its cubes' lists), *Delete*, every change one Undo step. While editing its box is drawn in one warm
  red-orange, dashed edges, solid corner ticks over everything, *✂ Door*, its corner balls when selected, and nothing
  see-through (no fill: a layer the size of the box on screen costs frame rate; pointed at or selected its edges light
  up instead, lighter, their dashes denser and its ticks a third of each edge long, `LOOKS.CUT_LOOK`; its lines, ticks
  and corners opaque, one cutting nothing drawn darker, `LOOKS.CUT_OFF`, rather than fainter); the pointer
  finds the nearest object, sound or cut-out, passing over an object's unseen box when the ray goes on into one of its
  own cut-outs (and over cut-outs while picking an object for a sound or a cut-out); the page's arrows move,
  turn and size it per side; in a headset the grip carries it (turning with the hand while free moving is on), both grips
  size it, a corner stretches it. Not editing, only the hole. The Items pane shows each object's cut-outs as tags on its card. *Lock cut-outs* on the object's card: the object's record gains `cutsLocked: true` (kept only when set; anything but
  a boolean makes it bad; a copy keeps them locked, *Duplicate* of the object or of its group and a placed prefab alike: the owner, 7 December 2026, "it is what a duplicate should do"; shared and saved, `FORMAT` networks-36); its cut-outs cut as before, but their boxes
  are never drawn or pointed at (`cutsHid`), they do not move, size, turn or go (`lockNames`), no cut-out is added to it
  or moved onto it (`canCut`, `cutOnto`), the object is not deleted until they are unlocked, its card says so in place of
  their list and the Items pane shows one tag (*🔒 ✂ 2 cut-outs locked*, a press selecting the object); *🔒 Cut-outs
  locked* again unlocks them and their boxes show again. One Undo step each.
  `layout.json`'s `cuts`, `state()`'s `x.<id>` (FORMAT networks-31). Untested on a headset: how the holes look on a
  Quest, the shader's cost with a big scan and 16 boxes, the grips on real controllers, the one raycast against a big scan.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Checked as the other kinds are (`norm`): `on` not an id, `p` not three numbers within 1,000, `q` not four numbers (or of no length), `size` not three numbers: the record is bad.
    - Scaled past what a record takes, a value is held at the limit (a side at 1 cm or 50 m, a middle within 1 km), never refused, and the object's card says which cut-outs were held (`cutNote`: sizing back does not undo that, Undo does).
    - `s'` is kept to 4 significant figures, so where `s / b` is not exact (`b` not a power of ten) the model is drawn `k = s' b / s` times its old size and its cut-outs' middles and sizes (and its sounds' offsets) are scaled by `k` in the same change.
    - Once an object has a cut-out its model's materials, lit and as scanned, each get a small addition (`cutPatch`, `onBeforeCompile`; every kind three.js has: Standard and Physical, Basic, Lambert, Phong, Toon, and the lines and points a model may hold): the vertex shader passes each vertex's place in the world, from three.js's own `transformed` after skinning and morphs (and the instance matrix), through `modelMatrix`; the fragment shader drops a fragment that lies within half a unit of the middle of any of the object's boxes on every axis, each box given as the first three rows of the inverse of its world matrix (`uniform vec4 cutM[48]`, three a box) and their count (`uniform int cutN`: a uniform, not a define).
    - A layout or a room with more than 16 on one object (two people adding at once): of those cutting now the 16 with the lowest ids cut, the same on every device whatever order its items came in; the rest are drawn as cutting nothing (*· cuts nothing (16 at most)*, and their card says why).
    - The new box is 0.8 x 2 x 0.4 m, each side at most a fifth of the model's largest side as placed (`cutAt`), upright, its middle where the click or the trigger that selected the object met the model's own surface (that ray, `cutRay`, kept in the scene's frame by `pressItem`, not the pointer's path since; the model's triangles looked for once, as the button is pressed, as it is drawn now: a skinned mesh's where its bones put them, its rest pose's bounds set aside for that test, `modelHits`), its depth towards where that ray came from; with no such ray (or none that meets the model), at the model's middle facing you.
    - *Turn 90°* (about its own upright: its width and depth trade places).

### Groups

- **Groups** (`docs/history/studio-spec.md`, "Groups"; `engine/e6c_groups.js`). A group (`{ name, items }`, kind `g`) is a named set of objects,
  sounds, trigger cubes, shapes and empties (a cut-out belongs to its object, so never a member); an item is in one group at most (an id
  two groups name stays in the one with the lower id, `groupOf`, the same on every device), no groups in groups, 50 a
  scene. *Make a group...* on an item's card makes a group of it and starts a pick mode (a click, the trigger or a pinch on
  an item puts it in or takes it out, Ctrl- and Shift-click as a click, cards under Items too; one in another group moves
  into this one; *Done*); *Add or remove items...* on the group's card the same. A click on a member selects its group (its
  card, a dashed box round its members while editing (opaque), `LOOKS.group`), a second one on the same member that member
  alone (*In group ...*, *Select the group*; selected alone it moves alone); hover labels say *Group 2 · Dancer*; the
  Items pane shows groups first, a heading each with its members' cards under it. A selected group moves, turns and sizes as one about its
  pivot (the mean of its members' middles, on the floor, `groupPivot`: a turn or a size carries every middle with its
  member, so the pivot stays put): turns about the vertical only (an object's turn and a cube's yaw gain it), sizes alike on every axis (places,
  an object's `s` with its cut-outs and its sounds' offsets through `scaleFollowers`, a cube's size, a sound's reach; a
  value past its limit held there, a place within 1 km of the scene's origin too, and said on the card); a sound in
  the group that follows an object in it simply follows, one that follows an object outside it moves as carried by hand
  (`soundAt`). On a page the arrows on the pivot (Y ring only), *Turn 90°*, size steps, *On the floor* (the lowest point
  of its objects: cubes and sounds stand on nothing); in a headset the grip on any member (unless selected alone) carries
  the group (a yaw from the hand only while free moving is on), both grips size it about its pivot; the other hand
  carrying the group, a grip on a member joins it; the other hand carrying a member alone, a grip on another member
  carries that one alone. An item removed while a hand holds it (a group gone from the room too) ends that hand's change
  in the next frame (`XR.lost`, `xrLost`). Every move one change (one Undo step, every member written in one state). *Duplicate*
  (every member copied as a new group beside it: a following sound's copy follows its object's copy, a cube of the group
  lists the copies, its `key`, when that is in the group, is the key's copy (a copied lock opens with its own copied key;
  a key outside the group stays its key: the owner, 7 December 2026), each copy joins the lists of the cubes outside the
  group its original is in, cut-outs with their objects, still locked when they were), *Ungroup*, *Delete* (every member). A group left with fewer than 2 members goes in the same change (not one
  picking now); one made and left with its one item when picking ends is taken back as never made. Undo while picking
  picks on; an Undo that leaves a group with one member leaves it picking again (as before that step), any other group
  it touched and leaves with fewer than 2 goes (`groupUndone`). A group with fewer than 2 of the items placed is never written to `layout.json`,
  the draft or *Unsaved changes* (`placedItems`). A cube's *Pick what it shows* / *hides* on a grouped item toggles all
  of its group's members, its cubes too (the picking cube left out; v154: "Cubes that switch cubes"). `layout.json`'s `groups`, `state()`'s `g.<id>`
  (FORMAT networks-32). Untested on a headset: the grips carrying and sizing a group on real controllers, the pick
  mode by trigger, how the box reads.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `name` at most 60 characters, *Group* by default, numbered as any item's (*Group 2*).
    - While a drag lasts its members are carried (the room's records wait); a group gone meanwhile (from the room) lets them go, and its change ends as the pointer comes up.
    - On a page: the arrows (`TransformControls`) on the pivot: move (any way), turn (the vertical ring only), size (the largest change of any axis taken as the size); the card's *Turn 90°*, size steps (×0.5, ×0.9, ×1.1, ×2) and *On the floor* (the lowest point of the group's objects onto the floor: a cube is a volume to walk into and a sound a point, so neither counts, unless the group has no object).
    - Two people putting one item into two groups at once leave the group with the higher id with that member passed over; if that leaves it fewer than 2, it stays (its card says so and offers *Ungroup*): applying a state never changes what it is given (`apply(state())` gives the same state back), and the result is the same on every device.

### Prefabs

- **Prefabs** (7 December 2026; the owner: a group, or one item, saved and placed again, here or in another scene; slices
  P1 and P2 in `engine/e6zq_prefab.js`, on the reference table of slice P0 in `engine/prefab.js`). A prefab is a file of
  the scene where it was saved, `prefabs/<name>.json` (on the relay: a folder's or R2's; the relay's kind `prefab`, at most
  1 MB, `relay/docs/operations.md`, "Prefabs kept as files"): a small `layout.json` (`studio: 1`, the same lists and records) with `prefab: 1`, `name`,
  `saved`, `by` (in a room), `from` (the scene), `front` (the quarter turn, 0 to 3, that faced the one saving it: +z, +x,
  -z, -x), `box` (its size, `[w, h, d]` in the scene's axes) and `files` (`[{ path, bytes, folder? }]`: what its records
  name), written one item a line as the relay writes a layout (`pfFile`). Its records keep their ids (unique in the
  file); their places are in the prefab's frame: its pivot (the mean of its members' middles as `groupPivot` takes
  them, measured where they are placed, not where their motions draw them) on the floor at the origin, the scene's
  axes, heights kept. Never in the room: the shelf, saving, removing, a prefab's name or file; placing writes the placed
  items' ordinary records, as *Duplicate* does, and since P5 the group's link to its prefab (`pf`, `FORMAT` networks-74).
  A placed prefab is a group that keeps following its prefab until unlinked (linked copies, P5; a prefab's picture, P3,
  and prefabs between relays, P4: below).
  - *Save as prefab...* (a group's card, and the card of any item a group may hold: an object, a sound, a cube, a shape,
    an empty, a screen, a painting, a link card, a data network), offered only while editing on a relay that takes
    uploads and answers `prefabs: true` on `/api/scenes` (an older relay: not offered), never with `&visit`, on a
    read-only source or under the bench's dry run (`pfCanSave`). On a page a field opens with the group's (or item's)
    name and *Save it*; a name taken asks first (*A prefab named Door is there: press Save it again to replace it.*, the
    button red *Save it again: replace*), the second press replaces it. In a headset the shell's keypad asks for the name
    (*Save as prefab*); without a keypad it is saved under its own name; a name taken there is numbered (*Door 2*),
    nothing replaced unasked. Not an edit of the scene: no Undo step (as *Save* and *Make pictures*). A locked group
    saves; its copies are never locked in place.
  - What it holds (`pfCapture`): the group's members here (or the one item), each object's cut-outs, and every sequence
    whose events all act on these (or on another sequence so taken); networks never (each is a game of its scene). Each a
    clean copy: no `locked`, `trk`, `puppet`, or a screen's `play`; an object's `cutsLocked` kept (its cut-outs stay
    locked on every copy). Then each reference to an item outside, by the table's rule (`PREF.refsOut`): a list's entry
    left out, a field dropped (a cube's `key`; a sound's `on`, `bone` and `o`, its `p` where it sounds now; a sound's `sync`
    with `skip` and `len`; a `behaviour`), a record left out (a sequence that also acts on an item outside); each said
    in amber under the card's *Saved as the prefab Door (7 items)* line, for example *Left out: the sequence Flip, which
    also acts on Figure outside the group; Gate no longer shows Figure, outside the group; Echo no longer follows Wall and
    sounds where it is now* (for one item: *outside the prefab*). Every record then goes through `norm`; one it no longer
    takes is left out and said. A prefab over 1 MB is refused in words before it is sent.
  - The shelf (the Add pane, after Models; page and headset from the same blocks, `pfAddBlocks`): *Prefabs (n)*, this
    scene's, a card each (the picture of its largest object's model, by its file's size, when this scene has that
    picture, else a tile *PREFAB*; its name; *7 items · 1.2 × 2 × 1.6 m*), each file read once and again when its time
    changes (`pfRead`: a queue, three files read at once, `PF_READS`, each given up after 30 s; a placing's read goes to
    the queue's front; the shelf drawn again when the last read is in, else at most every 300 ms, so many scenes' prefabs
    are not a burst of requests and panel redraws in a headset); then, on a relay that knows prefabs, every other scene's
    under *Prefabs in atelier (n)* (GET `/api/prefabs`, read again when the watch tells another scene's prefab changed or
    went, and on R2 when its signed links are half their life old, as this scene's files are; a read of the list that fails
    keeps the list it had and is tried again 5 s on, `PF_RETRY`, the shelf drawn again then; a change the watch tells while
    a read is on its way leaves the list stale once that read is in, so it is read again; 8 December 2026), each card
    with *from atelier · brings about 12 MB* (its files this scene lacks by path). Another scene's read that fails (a lapsed signed
    link, say) sends for the list again, at most once a minute, and a card then reads again at once with its new link
    (else 10 s on); a press on another scene's prefab whose read failed reads the list again first and tries once more. A card is greyed, with the reason on the pane, when the
    scene has no room for it (*No room for Door: a scene holds 50 sequences at most.*). A read-only source (a folder, an
    example) lists and places its prefabs (records only) without *Save* or *Manage*. Visitors see none of it (the Add pane
    says *Nothing to add here.*).
  - Placing (a press on a card, `pfPlace`): the file read back with `readLayout` (every record checked as a layout's; one
    that could not be read is said; a network in a hand-made file left out), then checked against the scene's limits (per
    kind, the sequences' 2,000 events, the paintings' points and the recorded paths' keys, `paintCopyWhy`, `pathCopyWhy`:
    refused in amber words, nothing placed), before another scene's files are brought in, so that a placing refused
    copies nothing (the card's greying counts only the kinds; once its records' paths are rewritten they are checked again,
    since a longer path weighs on the room's size, and a refusal then says the files copied stay), fresh ids (`newId`) for every record with every reference taken through
    `PREF.remap` (a cube's `key` too: each copy's lock opens with its own key's copy), turned by quarter turns about its
    pivot so that the side that faced the one saving it faces you (`PREF.turnFor(front, ...)`, `PREF.fromFrame`: places,
    turns, a cube's yaw, a sound's own path keys, every motion's axis) and moved to stand 1.5 m plus half its depth in front
    of you on the floor (`frontAt`: your head in a headset, the camera in Walk view; the view's middle in Orbit view). A
    sound's own recorded path kept as a file is turned into a new file first (`pathFileTurned`, a relay that takes uploads;
    without one, refused in words). Every item named as new ones are (*Box 2*), written in one `change()` (one Undo step,
    the room's records for everyone at the circle), with its group (the prefab's own, named after the prefab, *Door 2*;
    a prefab of one item places it alone), selected (in a headset *Hold it* on the group's card carries it at once).
    Nothing joins the lists of items outside (unlike *Duplicate*): a placed prefab is on its own. Its models are cloned at
    most two a frame (`pfTurn`, in `itemsStep`, counted by the frame's number, `ROOT.f`), so a large placement builds
    across frames; until then each shows as its grey box, and the group's box (its frame when selected, *Hold it*) counts
    such a model as its place and 0.4 m above it (`groupBox`) for those few frames: *Hold it* pressed at once on a large
    placement may take its middle from them.
    *Placed Door (7 items) in front of you, selected.*
  - Another scene's prefab (slice P2, `pfBring`): its files are brought in first, with progress on the pane (*Copying 1
    of 3 files from atelier (box.glb)...*) and through the relay's `POST .../copy`: each file its records name with what
    it brings (`copySet`: a glTF's `.bin`, an FBX's or an OBJ's MTL and pictures), a data network's folder with every file
    under it. Each such set is compared with this scene by content (`GET /api/scenes/<name>?sums=1&path=...`: a folder's
    SHA-256, R2's single-part MD5): this scene lacks a file or has the same one: copied to the same path, or used as it
    is; this scene has another file by one of its names: the whole set goes under `from-<scene>/` (an original under
    `originals/from-<scene>/`; `from-<scene> 2/` when that is taken too, up to 5) and the records' file fields are rewritten
    (`PREF.refile`), so a model still finds what it names beside it and this scene's own file is never swapped. A
    recording or a painting, which keep to their folders, and a set too deep for a folder of its own are numbered in their
    folders (`freeName`); a data network's folder that cannot go under `from-<scene>/` is refused. A model's picture for
    the Add pane comes with it when the other scene has one. A copy that fails says so in red; the files that came stay
    (as *From another scene* does). The words after: *1 file copied from atelier; one under from-atelier/, this scene
    having others by its name*.
  - *Manage prefabs...* (under the shelf, who may write to the scene): *Remove Door* per prefab with the day it was saved;
    the first press asks (*Press again to remove Door*, 4 s), the second sends `POST /api/scenes/<name>/remove { path }`:
    the relay moves the file into the scene's hidden `.trash/<time>/prefabs/<name>.json` (never deleted, never listed or
    served; R2: copied there, then deleted from its place; only prefabs and their pictures, never through a link), then its
    picture likewise (P3; a picture that stays is never a reason it was not removed). What was placed from it stays. On a
    page it also holds *Download Door* per prefab and *Upload a prefab...* (P4, below).
  - Decided by the builder, 7 December 2026 (the owner's to change): a file path of a prefab taken in this scene by other
    content keeps both (the prefab's under `from-<scene>/`); a sequence also acting on items outside stays behind, said;
    a prefab is placed facing you by quarter turns; anyone who may edit may remove one (into `.trash/`, no cap: a scene's
    `.trash/` grows by up to 1 MB a removal until emptied by hand, a known follow-up in `relay/docs/operations.md`); data
    networks and screens come along with the size line on the card; a headset without a keypad saves under the item's
    own name, numbered when taken; a studio against an older relay hides *Save as prefab...*; under the bench's dry run
    a placement writes only records and saving is not offered. Kept as it was: a group's *Turn 90°* (`groupMove`) turns
    neither motions nor a sound's own path keys, while placing a prefab turned does, so the same group turned in place
    and placed turned may move differently (a note for later).
  - Untested on a Quest: placing in front facing you, the keypad's naming, the shelf's grid at arm's length, *Hold it*
    on a fresh placement (before its models are built), the frame time of a large placement (the clones two a frame).
    Untested anywhere: another scene's prefab read through a signed link that really lapsed on R2 (the smoke block stands
    a failing address in for it).
- **A prefab's picture, slice P3** (8 December 2026; the owner, plan row P3; `pfShot` in `engine/e6zq_prefab.js`). Taken
  as it is saved, on a page or in a headset, and again each time it is saved again: its members alone, as they are drawn
  now (cut, posed, in their looks), from a fixed three-quarter view (`PF_EYE`, a model picture's, turned to the prefab's
  `front`: the side that faced the one saving it, which a placing turns to you, faces the picture), framed on their box
  (`groupBox`'s solid members, the only ones drawn: the objects, shapes, screens, paintings, link cards and data networks
  among them; at least 30 cm a side), drawn at 512 px and made 256 px over a model picture's dark background
  (`pvBack`). Sounds, cubes and empties have nothing of their own to draw (their editing looks are the studio's batches
  and decorations, `sets/looks.js`), so a prefab of only those has no picture. An object is drawn whole even where a
  cube hides it from you while editing (its model shown for that one render, its unseen box's edges not), and a model
  still loading is waited for first (`pfLoading`, 5 s at most). How: once, by the page's renderer, into a render target
  of its own: the scene itself rendered by a camera that sees only layer 29 (`PF_LAYER`), which the members' nodes join
  for that one render, lit by three lights of its own on that layer only (a sky light and two suns, as many and of the
  kinds the scene's are, in the scene's colours and strengths, so no material's program changes), without the looks'
  fill (the scene's `onBeforeRender` and `onAfterRender`, `sets/looks.js`: it would gather the batches for this camera and
  hide from the render every holder with nothing drawn of its own, such as an object a cube hides from you); nothing is
  moved, cloned or added to the items (the studio's own matrix walk stays as it is). In a headset session it is drawn at the start
  of the next frame inside the session's own frame callback (`pvSoon`, as a model's picture is: `PV.jobs` in `frame()`),
  the renderer's headset off for that one render and its target put back: never every frame, no whole-card upload.
  Its materials are the scene's own, drawn as the scene draws them, which is what a model's picture (`pvShot`) makes of a
  model it reads itself: every picture of a model the studio loads is made linear as it is read (`libLoad`,
  `engine/e5_models.js`: the renderer's output is linear), each copy's glTF material is given the soft room to reflect
  (`libClone`), and the scene has no environment of its own; so `pfShot` swaps nothing, and a prefab's picture and its
  model's picture show the same model alike (the review of P3 asked; the smoke block checks every colour picture of its
  members linear and every glTF material with the soft room, the textured figure too).
  - Kept beside the prefab as `previews/prefabs/<name>.json.jpg` (a JPEG under 190 KB: the relay's rule for pictures,
    `previews/<path>.jpg`, at most 200 KB, kind `preview`), replacing one there (`pvKeep`); a relay that takes no uploads:
    for this page only. Why a file beside it and not inside the prefab's JSON: the relay already takes, lists, serves (R2:
    by its signed link) and removes such a picture with the prefab (`.trash/`), the shelf fetches it as any model's
    picture (a few at a time, kept by its time), and the prefab's file stays small (1 MB at most, read whole by every
    shelf). Nothing of it drawn: no picture, said with the reason (`pfNoPic`): *No picture of it was taken (no object,
    shape, screen, painting, link card or data network of it is drawn here): its card shows its largest model's, or
    PREFAB.*, or in the brackets *its model did not load here*, *nothing of it could be drawn here*, or in a headset whose
    view is hidden *no frame came from the headset within 5 s* (`pvSoon` gives up then); one there from before is moved
    into `.trash/`. Not an edit: no Undo step, nothing in the room.
  - The card (`pfCardPic`): this scene's shows its own picture, else (a prefab saved before P3, or none taken) its
    largest model's picture as before, else the plain *PREFAB* tile; another scene's shows its own, which `GET
    /api/prefabs` gives as `pic: { bytes, at, url? }` (fetched as that scene's files are, kept under `pf:<scene>:`,
    `pvRemote`), else the *PREFAB* tile.
- **Prefabs between relays, slice P4** (8 December 2026; the owner, plan row P4; `pfDownload`, `pfUnpack`, `pfImport` in
  `engine/e6zq_prefab.js`; the plain parts `PREF.bundleOf`, `bundleRead`, `lodge`, `refileLayout`, `text` in
  `engine/prefab.js`). Under *Manage prefabs...*, on a page only; a headset says *Download a prefab with its files, or
  upload one another relay made: on a laptop page, here under Manage prefabs...*.
  - *Download Door* (anyone reading the scene from a relay, a read-only one too): one file, `Door.zip`, holding
    `bundle.json` (its index: `{ studio: 1, bundle: 1, prefab, pic, from, made, sets: [{ main, folder?, list }], pics: {
    <a model>: its picture } }`), the prefab's file, every file its records name at its path in the scene with what each
    brings (as P2 brings them: `copySet`; a data network's folder whole), those models' pictures and its own picture. A
    plain ZIP of stored entries written by the studio's own code (`netconv.js`'s `zipParts` and `crc32`, as the Upload
    pane's ZIP of a data network; ZIP64 where needed): any unzip tool shows the scene's files as they are, stored since
    models and pictures are packed already. Each file is fetched into a Blob as it comes, its CRC-32 taken on the way
    (`pfGather`, a Blob every 16 MB), never held whole as bytes, and the ZIP is a Blob of those Blobs: the page holds the
    bundle once (the browser may keep a large Blob on disk), not twice as when each file was read whole and then copied
    (the review of P4); over 2 GB the words add that some browsers do not download a file that large. Why a ZIP and not a JSON
    bundle: tens of MB of models in JSON would be base64 (a third larger) and parsed whole; a ZIP is read a part at a time
    (`zipSource`: a stored entry is the File's own slice) and opens by hand. The words: *Downloaded Door.zip (12 KB): Door
    with 2 files it uses and its picture.*; a file the scene lacks is said and left out.
  - *Upload a prefab...* (who may write to the scene; a file picker for a `.zip`, into this scene), or such a ZIP dropped
    on the Upload pane (a row of its own, *Prefab*, into the scene picked there): read back and checked (`bundleRead`: a
    bundle's `bundle.json`, its prefab under `prefabs/` and in the ZIP, every path relative; a set whose files are not all
    there is left out, its paths kept and said as lacking), each file within the relay's `--max-upload` before anything is
    written, then its files brought in by P2's rule (`PREF.lodge`, the code P2's `pfBring` now uses too): a file this
    scene lacks is uploaded to its path; one it has the same of (the same size, then the same bytes read back from the
    relay: no hash, WebCrypto being absent on a LAN address) is used as it is; one by that name holding something else
    stays, and the bundle's set goes under `from-<scene>/` (the scene it was downloaded from; a recording or a painting
    numbered in its folder; a data network's folder that cannot move refused). A file by one of those names that came
    after the scene was read (the relay answers 409, never writing over one) is used only when it holds the bundle's
    bytes; else the prefab is not written, so nothing names the wrong bytes, and the words say to upload it again (the
    bundle's file then goes under `from-<scene>/`); P2's copy from another scene checks such a file by its content's sum
    likewise. Then the models' pictures beside them, then the prefab, after its files, so no shelf shows one whose files
    are not there yet: every path in it through the same table (`PREF.refileLayout`), written as the relay writes a layout
    (`PREF.text`), under its own name, numbered when this scene has another prefab by it (`PREF.nameTries`: *Door 2*, and
    *Door 2* taken gives *Door 3*, never *Door 2 2*, as a save in a headset numbers; never replacing one); the same prefab
    there already, byte for byte, is not written again (*Door is in atelier already*). Its own picture comes last, after
    the prefab, so a prefab that could not be written leaves no picture behind (until it is in, a moment, the card shows
    its largest model's). It is then on the shelf. A ZIP dropped on the Upload pane has its directory read once (`pfZipOf`)
    and handed on, to the prefab's row or, for a ZIP that is not a bundle, to the data network's (`dnRow`). The words: *Door is on
    the shelf of atelier; 1 file uploaded; 1 file atelier has already used as it is; one under from-test/, atelier having
    others by its name.* Never with `&visit` (the Add pane is editing only), never in a headset, nothing in the room or
    Undo.
  - What is shared: nothing. `FORMAT` stays networks-73: a prefab's picture and a bundle are files of a scene, never in
    `state()`, a layout or Undo. The relay changed in one place: `GET /api/prefabs` gives each prefab's picture (`pic`)
    for other scenes' cards (`relay/test.mjs`, `relay/docs/operations.md`). No new limit: each upload is one file within
    `--max-upload`, a picture within 200 KB, a prefab within 1 MB.
  - Decided by the builder, 8 December 2026 (the owner's to change): the picture a file beside the prefab; a ZIP with
    `bundle.json`; *Download* on a read-only relay too, never from a folder source; a bundle's prefab never replaces
    another by its name (numbered); an identical one is not written again; a set whose files are missing from the ZIP is
    left out (its records keep their paths) rather than refusing the whole bundle; a picture made only on this page (a
    relay that takes no uploads) is not in a download.
  - Untested on a Quest: the picture taken in a real headset session (the smoke block's pretend headset takes one) and how
    it looks there, and the frame it holds up (a 512 px render and a synchronous `readRenderTargetPixels`). Untested
    anywhere: a bundle of tens of MB (the smoke block's is a few KB; one over 4 GB or of more than 65,535 files is written
    with ZIP64 by `zipParts` and read back by `zipIndex`, untried at that size), a page's download of a data network's
    folder (the folder set itself is in `test-prefab.mjs`'s round trip), a download and an upload on R2's signed links, and
    a 409 race (the check of the bytes there is untried).
- **Linked copies, slice P5** (8 December 2026; the owner, plan row P5; the linked copies' part of
  `engine/e6zq_prefab.js`, `pfFollow` ... `pfSceneBlocks`; the plain parts `PREF.posed`, `unposed`, `poseMoved`, `follow`,
  `handEdits`, `linkCopy`, `content`, `idFor`, `older`, `behind`, `keptOut` in `engine/prefab.js`; `normPf` in
  `engine/e6_items.js`). A placed copy keeps
  a link to its prefab in its group's record, `pf` (`FORMAT` networks-74, `docs/agents/shared-rooms.md`; kept in
  `layout.json`, the draft and Undo): `{ scene, path, name, saved, kept?, at, yaw, s, pids, ids, off? }`. `scene` and `path`
  name the prefab (`prefabs/<name>.json` of that scene), `name` its name, `saved` the version this copy holds (the file's
  `saved` stamp, else its listing's time), `kept` a version Undo kept out, `at`, `yaw`, `s` where the prefab's frame
  stands (its origin in the scene, its turn about the vertical, its size), `pids` and `ids` the prefab's ids and this
  scene's, pair by pair (the group's own id in neither: members, cut-outs and sequences its prefab placed), `off: true` once
  unlinked (the rest kept). `norm` refuses a link with a path that is no prefab's, a bad scene, stamp or pose, or lists of
  unequal length (the group then is bad, as any bad record); it wraps a yaw past half a turn, rounds `at` to the mm and
  drops a pair with a bad or repeated id. A prefab's own file never holds one (`pfCapture` drops it).
  - Its pose moves with it: moved, turned or sized as a group (`groupMove`, the arrows, a grip) or with its circle
    (`circleMove`), its `at`, `yaw` and `s` follow (`PREF.poseMoved`, the same mapping as the group's move:
    `x' = P + t + turn(k (x - P))`), so that it still follows. *Duplicate* of a linked copy gives a linked copy of the
    same prefab (`PREF.linkCopy`: its ids the duplicate's, its pose moved with it); the copy's own sequences are copied
    with it (acting on the duplicate's items) instead of gaining events for them, which would unlink the original. With
    its circle a copy with a member that moves there moves its pose; since row SM (8 December 2026) *Move the scene to
    this circle* moves every member kind (objects, shapes, empties, cubes, sounds, paintings, screens, link cards and data
    networks), so every copy with a member here moves its pose, a copy made only of screens, link cards and data networks
    too (until SM such a copy kept its pose as they kept their places), and stays linked (its pose changed in the same step:
    `PREF.handEdits`). Known drift: the pose moves by the move as asked, while a member held at a limit (a size at its
    kind's limit, a place 1 km out) or rounded to the mm stays where its record takes it, so the pose and the members can
    part by millimetres (or by the held amount); the next follow puts the members where the pose says (each size held at
    the same limits by `PREF.posed`), and Undo takes it back.
  - Following: on an editor's device (editing on, a scene listed, never `&visit` or the bench's dry run), when the scene
    opens or its layout is put in, when the scene's files change (a prefab's time in the listing), when another scene's
    prefab changes (the relay's file event), and right after this scene's own save of a prefab (no polling; the shelf's
    own reads take the same stamps), each linked copy whose prefab's version (`pfStamp`) is neither its `saved` nor its
    `kept` takes it (`pfFollow`, one check at a time; those asked meanwhile share one more), any version that differs,
    older or not: a stamp is the saving device's clock, which may be behind, so a newer save may carry an earlier stamp
    (`PREF.older` changes only the words: *3 copies of Door follow its version saved 10:42, older than the one they held
    (an older Door put in its place): Undo to keep the newer.*, after an Upload of an older Download): the prefab's records read as a
    layout's, another scene's files brought in first by P2's rule (`pfBring`), then `PREF.follow` puts them where the copy
    stands (`posed`: sized by `s` as a group's size sizes, turned by `yaw` (a quarter as placing turns, exactly; any other
    as a group's turn, a sound's own recorded path with it, a recorded path kept as a file turned into a new file first),
    moved to `at`), each record the copy holds keeping its id (and its name, lock, tracker, who wears it, a screen its
    play), a new one a word of its own that is the same on every device (`idFor`: from the group's id and the prefab's),
    what the version no longer holds deleted, the group's members and link (`saved` the new version, `kept` and `off`
    cleared) written: every copy in one change, one Undo step, said on the Scene tab, the copies' cards and the note:
    *3 copies of Door follow its new version: Undo to keep the old.* Undo puts the old back and marks the new version
    `kept` in each link (`PREF.keptOut` on the step), so the next check leaves it. Each copy's link is compared again just
    before the change with the one its records were worked out from (a recorded path kept as a file is turned with an
    await between): a copy unlinked by a hand edit, moved, or followed by the room meanwhile is left out of the step and
    checked again a moment later, so a hand edit is never written over. A copy is held, said on its card, when anything of it is locked in
    place (its group, a member, a cut-out or sequence its prefab placed: *Box is locked in place: this copy keeps its
    version of Door until unlocked.*; checked again once that changes), when the scene has no room for what it adds, when
    the new version holds fewer than two items, or a painting's or recorded path's limits refuse it. The follow is a change like
    any other, carried to the room: an editor whose copies arrive current writes nothing, and two checking at once write
    the same records (the new ids are the same on every device). While this scene saves a prefab its copies wait for that save's own check (`PFB.fSaving`), so
    one step takes them all (the path the relay answers: a name it numbered is the one waited for).
  - A prefab saved again from what it was saved from keeps its frame (`pfKeepFrame`): the offset most of the items the
    file and the group both hold agree on (to 2 mm, so one moved since is outvoted), on the floor, and the file's front;
    else adding or removing a member would move the middle, and every copy with it.
  - A group's card says what it is: *Copy of prefab Door (follows it).* with *Unlink* and a faint line on what following
    does; *Copy of prefab Door, unlinked: it no longer follows it.*; *Copy of prefab Door: Door is gone (removed from this
    scene), so it follows nothing now and stays as it is.* (another scene's: *... of atelier: Door is gone (atelier no
    longer has it) ...*; no *Unlink* then). A member's card: *Part of Door 2, a copy of prefab Door that follows it:
    changing it here unlinks the copy.* *Unlink* sets `off`, one Undo step (*Unlinked: Door 2 no longer follows Door (Undo
    links it again).*).
  - A change by hand unlinks (`pfHand` in `endChange`, `PREF.handEdits`): a member moved, turned, sized or changed alone,
    a member added or taken away, a cut-out made on one of its objects, a record its prefab placed deleted; not the copy
    moved, turned or sized whole (its link's pose changed in the same step), nor a rename, a lock, a tracker, who wears it
    or a screen's play (`PREF.content`: what is not the prefab's). It is unlinked in the same step (Undo takes the change
    back and links it again) and said once, on its card and the member's: *Door's copy no longer follows the prefab:
    changed here. (Undo takes the change back and links it again.)*
  - *Save as prefab...* on a linked copy (of this scene's prefab) offers its prefab's name, the button *Save Door again*,
    and says which it saves: under that name (amber) *Under its prefab's name: saves Door again (replacing it) in Door's own
    frame, because this group is a copy of it; every copy of Door follows the new version, this one too.*; under another
    *Under another name: saves a new prefab, Door B; this copy still follows Door (keep the name Door to save Door's new
    version instead).* Under its prefab's name (`pfInFrame`) the copy is taken back into the prefab's frame (`unposed`),
    its records by the prefab's ids (one it added keeps its own, or a word of its own), the group by the file's group id,
    the file's front and its box in that frame: every copy, this one too (linked again, `off` cleared), takes it where it
    stands. An unlinked copy may be saved so too: that is how a change made on one copy becomes everyone's. A copy that does
    not hold its prefab's version (`PREF.behind`: held back while locked or with no room, Undo kept the version out, or the
    prefab saved again since the copy was unlinked) is asked first, since the save would put it in place of a version it
    never took: *Not saved yet: Door has a version this copy does not hold (saved 10:42, kept out of it by Undo), and saving
    now puts this copy as it stands in its place. Press Save Door again: replace within a minute to do so, or type another
    name for a new prefab.*, the button then *Save Door again: replace* (red); in a headset the same name again on the keypad
    within a minute (`PFB.behind`, `PF_BEHIND`). The card's words say so beforehand when the prefab's file is read (*This
    copy does not hold Door's version of 10:42 (Undo kept it out): a save is asked again first.*). `how: 'replace'` (the
    tests' API) does not ask. A copy of
    another scene's prefab saves a new prefab of this scene and keeps following the other. In a headset the card says the
    same, faint, for the keypad's name.
  - Locked rules as P1 and P2: a placed copy is never locked in place (its cut-outs as they were); following never writes
    a locked record. Nothing see-through: the cards' words only.
  - Where it is proved: `tools/studio/test-prefab.mjs` (Node, no browser) holds the plain parts (`norm`'s link, `posed`,
    `unposed`, `poseMoved`, `follow`, `handEdits`, `linkCopy`, `older`, `behind`, `keptOut`) and the cards' words as built
    (`pfLinkBlocks` follows, held while locked, unlinked, gone; `pfPartBlocks`; `pfSaveWords`; `pfBehindWords`); the
    engine's behaviour in the studio itself only the smoke block `studio prefabs` (a browser, about 45 s): the rebuild in
    place as one Undo step, Undo keeping the old, *Unlink*, a hand edit unlinking through `endChange`, *Duplicate*, the
    asked save of a copy not holding its prefab's version, the save as its prefab with the others following, the layout
    saved and read again, the prefab removed. The collab round `--studio` holds the room's records of a group, not a
    linked copy.
  - Untested on a Quest: a follow in a headset session (models cloned two a frame as placing's are), Save as prefab... of a
    copy from the keypad (its asked save too), and two editors in one room following at once (the smoke block has one page).
    Untested anywhere, with no check: another scene's prefab followed on R2's signed links, and a recorded path kept as a
    file turned by a follow (`pathFileTurned`, as placing and the circle's move turn one).
- **The reference table, slice P0** (`engine/prefab.js`, `PREF = makePREF(RECS)` since 19 December 2026, its tables from the records' description, built into `stories/studio.js` only, after
  the groups; placing and saving use it). A module as `images.js` is: plain records `[{ id, kind, rec }]` in, plain
  records out, no three.js, so `tools/studio/test-prefab.mjs` runs it in Node.
  - `REFS`, every field that holds an item's id, by kind (each one found where `norm` checks it with `okId`): a group
    `items[]`; a cube `show[]`, `hide[]`, `key`, `tex[].on`, `plays[].on`; a cut-out `on`; a sound `on`, `sync`; an object
    and a shape `behaviour.target`, `press.do[].on`, `press.hover[].on`; an empty `behaviour.target` (an empty has no press:
    `PRESS_KINDS` is objects and shapes); a sequence `ev[].on`; a network `nodes[]`, `start`, `board`, `arch`, `bench`,
    `on[].on`; screens, paintings, link cards and data networks none. Not ids, though they look like words: names, clips
    (`clip`, `idle`, `press.*.clip`, `plays[].clip`, `ev[].clip`, `on[].clip`), a tracker's `trk.id`, a puppet's `by` and map, a
    sound's `bone`, a link card's `title` and `text`, a data network's `size`, `color`, `label`, `lay`, `kinds[]`, `layers[]`,
    `hide[]` (the test's `NOT_IDS`).
  - `FILES`, every field that names a file in the scene's folder: an object's `file`, a sound's `file` (`@live` is none),
    `path.src` (a recording, `recordings/...json`) on objects, sounds, shapes and empties, a cube's `tex[].file`, a
    sequence's `ev[].file` (`''` is none), a screen's `list[]`, a painting's `src` (`paintings/...json`), a link card's `pic`;
    `FOLDERS`: a data network's `src` (a folder). `files(records)` lists them once each, sorted (`{ path, folder }`);
    `refile(records, map)` renames them. A recording's or a painting's new name stays in `recordings/` or `paintings/`:
    `norm` refuses one anywhere else.
  - `remap(records, idMap, opts)` gives every record and every reference its new id (a `Map`, an object or a function;
    an id the map lacks is kept), on a copy; a cube's `key` with the rest (a placed prefab's and a group's *Duplicate*:
    the owner, 7 December 2026). `opts.key === false` keeps a cube's `key` as it was (nothing asks for that now).
  - `refsOut(records, ids, opts)` lists every reference from the records to an item outside them, once each: `{ id, kind,
    name, field, to, toName, left, drop, say }`. `left` says what saving leaves out for it: `entry` (that list entry: a
    group's member, a cube's show or hide, a picture change or a start, a press), `field` (the field with what goes with it,
    `drop`: a cube's `key`; a sound's `on` with `bone` and `o`, so it sounds where it is now; a sound's `sync` with `skip`
    and `len`; a `behaviour`) or `record` (a cut-out on an object outside, a sequence or a network that names one). `say` is
    plain words, for example *Gate's key (Ball) is outside the group*, *Chime no longer follows Dancer and sounds where it is
    now*, *pressing Door no longer acts on Ball, outside the group* (`opts.names` and `opts.where` name things). The list
    is for the words: a record that names the same outside item twice in one list (two `press.do[]` entries, say) gives
    one line, so P1 finds what to leave out by walking `REFS` with `each` and `OUT`'s rules, not from this list.
  - The frame, on plain arrays: `pivotOf` (the mean of the placed items' places, on the floor, to the mm, as
    `groupPivot`), `toFrame(records, pivot)` (places relative to it), `fromFrame(records, at, k)` (turned by `k` quarter
    turns about the vertical, then moved to `at`); `quarterOf(dx, dz)` and `turnFor(front, dx, dz)` the quarter turn a
    direction asks for; `turnP`, `turnQ`, `turnYaw`, `turnKeys`, `turnMotion` each piece. A quarter turn takes +x to -z, as
    three.js's. Turned: places, turns (`q`), a cube's `yaw`; a sound's own path keys (in the scene's axes: as `pathTurned`
    does); every motion's axis (in the scene's axes: x and z trade places, a speed's sign keeps its direction). A pulse's
    speed is left as it is (a pulse has no way round); its axis, unused while it pulses, is turned like any other, since
    the motion card keeps the axis when the kind changes (`ITEM_ACT.motion`), so a copy later made a spin spins as the
    original would, turned. Not turned: an object's, shape's or empty's own path, a cut-out's box and a sound's offset `o` (in their
    own frame). A wobble or an orbit keeps no phase (a record holds none), so a turned one starts its swing elsewhere.
- **Duplicate** (7 December 2026, with the prefabs): a copied object keeps its cut-outs locked as they were
  (`duplicateItem` no longer drops `cutsLocked`; a group's `duplicateGroup` already kept it), which is what a duplicate
  should do (the owner: "not a bug, i like it that way"); a group's copy remaps a member cube's `key` that is in the
  group to the key's copy (a key outside stays). The copies themselves are never locked in place.
- **Tests**: `node tools/studio/test-prefab.mjs` (no browser, about a second): refuses a `stories/studio.js` its sources
  would not build, takes `norm`, `pathTurned`, `motionDelta` and `LAYOUT_LISTS` out of it and runs them with three.js
  r128; a fixture with every id slot filled (after `remap` no old id is left and each reference names the same item's new
  id, a cube's key too); every field `norm` reads given an id-shaped word and file-shaped paths, so a field `norm` keeps
  that is in neither `REFS`, `FILES`, `FOLDERS` nor `NOT_IDS` fails it, even one the fixture lacks; `refsOut`; the quarter
  turns against three.js, `pathTurned` and `motionDelta`, and back; `files` and `refile`. The smoke block `studio
  prefabs` (its own relay over a temporary copy of the test scene and a second scene, `atelier`): saving a locked group
  (the file read back, the left-out words, replacing), one item, placing twice (fresh ids, references inside each copy,
  one Undo step each, numbered names, the room's state), the clones' turns, the shelf's reads three at a time, a full
  scene, Remove, another scene's prefab (refused in a full scene before a file is copied; its files brought in, one under
  `from-atelier/`; a lapsed link read again; the list's failed read kept and tried again, a change told during a read),
  `&visit`, a read-only source, a pretend headset off the origin (in front,
  facing it); P5's linked copies (a prefab of its own, Gadget: its link on each copy and in the room, moved, turned and
  sized whole and still where its pose puts it, Duplicate linked, saved again and followed by every copy in one Undo step
  with the words (its post where it stood, a member changed, one gone, one new), Undo keeping the old, Unlink, a hand
  change unlinking and Undo linking it again, Save as prefab... from a copy under another name and under its prefab's in
  its own frame (the other copies following), the layout saved and read again, the prefab removed). `test-prefab.mjs`
  also: the link's record (`norm`, a save and a reload), `posed` against `fromFrame` and three.js, `unposed`, sizes,
  `poseMoved` against a group's move, `follow`, `handEdits`, `linkCopy`, `idFor`. `relay/test.mjs`: the kind, its limits, remove of a prefab and its picture (folder and R2), `GET
  /api/prefabs`. The test
  scene's `prefabs/door.json` (`tools/studio/test/make.mjs`: *Door*, the box *Panel*, a cube *Doorstep* showing it,
  *Chime* following it).

### Faces

- **Faces** (`docs/history/studio-spec.md`, "Faces"). An object's optional `faces`: absent or `null` (*As in the file*, each material's own side as loaded), `'both'` (*Both
  sides*: `DoubleSide`) or `'inside'` (*Inside out*: `BackSide`, three.js turning the normals so the light follows), on the
  object's own materials (its clones, lit and as scanned, `applyFaces`; the side as loaded kept as `side0`), so two copies
  of one file may differ; set again whenever its model is built (a file changed on the relay, a GLB switch, which keeps the
  record's `faces`), and with its cut-outs' addition. A row on the object's card (page and headset): *Faces: As in the file
  / Both sides / Inside out*, one Undo step, shared and saved (FORMAT networks-32). The file is never changed. Untested on
  a headset: a scan inside out seen from within, the cost of double sides on a big scan.

### Tint and brightness

- **Tint and brightness** (`docs/history/studio-spec.md`, "Tint and brightness"). An object's optional `tint` (`'#rrggbb'`, lower case) and
  `bright` (a factor, 0.25 to 4, to 2 decimals; 1 is none), each kept only when set (anything else makes the record bad, a
  brightness out of range held at its limit; FORMAT networks-37). On the object's own materials, lit and as scanned: each
  material's colour as loaded (`userData.col0`, kept as `libClone` and `scanMat` make it) times the tint, times the
  brightness (`applyTint`, `tintMat`; past 1 a texture brightens too), so two copies of one file may differ; put on again
  whenever its model is built (a file changed on the relay, a GLB switch, which keeps the record), and untouched by Change
  texture's and Fewer triangles' previews and the cubes' texture changes (they swap pictures, never a colour). Rows on the
  object's card (page and headset, editing on, never refused by a lock in place): *Tint: None* and the shapes' ten
  swatches, on a page *Any colour* (a colour field, taken once chosen), and *Brightness: n %* with *Darker* (×0.8),
  *Brighter* (×1.25), held at 25 % and 400 %, and *Reset*; one Undo step each, shared and saved. A group selected has the
  same rows for every object of it in one step (Darker and Brighter on each one's own). The file is never changed; the
  Add and Items panes' pictures stay the file's. Untested on a headset: how tints look on a Quest.

### The colour picker

- **The colour picker** (`engine/e7h_colour.js`). One picker for an object's tint, a shape's colour and the paint colour. Page: *Any colour…* opens a popover (a hue ring and a saturation and brightness square, the hex, the ten swatches, up to eight recent colours kept on this device as `studioColours`, shared by the three), dragged with the pointer or stepped with the arrow keys; what it shows is previewed on the item on this device only and written when let go (one Undo step a drag, a typed hex, a swatch or a run of keys; Esc takes the preview back). Headset: *Any colour…* on the card opens the same picker as a block of the card, dragged with the trigger (its own strip sent to the texture while it moves, never the whole card), one Undo step when let go (a lost controller commits what was shown). Records unchanged (`'#rrggbb'`); paint's colour is a tool setting (no Undo step). `STUDIO.colour()` for tests; `node tools/smoke.mjs --only 'studio colour'`. Untested on a headset: dragging the ring and square with a real ray, how the picker reads at arm's length.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - The colour picker keeps the colour as hue, saturation and brightness (a grey keeps its hue while dragged), the colour it opened with, and whether a drag is under way.
    - For tests: `STUDIO.colour()` (`{ open, hsv, hex, from, drag, pend, live, previews, commits, patches, recents }`); the smoke test's *studio colour* steps (`--only 'studio colour'`); the older `studio tint` step sets the colour through the picker's hex field.

## Sequences, pressing, sends to the output page, streams

### Sequences

- **Sequences** (`docs/history/studio-spec.md`, "Sequences"; `engine/e6s_seq.js`, `engine/e7h_seqview.js`). One of the kinds of item (its entry in `records.js`; how to add one: the checklist above), `q` (`q.<id>` in `state()`, `sequences` in `layout.json`, at most 50 a scene, 200 events a sequence, 2,000 in all): no place and nothing drawn, `{ name, len, loop, start, sync, col, ev, locked }`; an event `{ t, on, what, ... }` on an item: a clip, sound, path or motion (once, loop, hold, stop, as a cube's `plays`), `show` or `hide` (a fade or `cut`; a cube switched on or off, v154), a picture change (`tex`) or another sequence (`seq`). It is built on `e6n_plays.js`: events start the cubes' runs (source `'seq'`), and show, hide and `tex` are one more source in the cubes' "entered last decides" rule. The play state is not a record: `qr.<id>` = `{ n, on, at, t, ts, by }` in the room's state (a screen's precedent: no Undo step, never in `layout.json`, the draft or *Unsaved changes*), so every device works out the same result from it and the room's clock, a late joiner too (a late joiner to a looping sequence fires only the current cycle's events: known limit); `sync: 'own'` keeps it on this device, never sent. *Play for everyone* / *Play here*, *Stop* and *Rewind* work with editing off, a visitor too (greyed while the circle's story is locked); a stop of a sequence not playing does nothing (v149: it wrote a new `ts`, which put a stopped loop in a later cycle); a cube's `plays` entry can start one, `start: 'open'` starts it by itself. Editing: the card (page and headset twins, a bar on the headset), a preview on this device only, and on a page the lane view `#stuSeq` (events as blocks on a lane per item, dragged, marquee-selected, copied with Alt; one Undo step each). `STUDIO.seq(id)`, `seqs()`, `seqView()`; `node tools/smoke.mjs --only 'studio sequences'`. FORMAT `networks-47`. Untested on a headset: the card's list editor and bar with real controllers, how in step a shared sequence looks across real headsets.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `ev`: events `{ t, on, what, clip?, how?, fade?, mat?, slot?, file? }` sorted by `t` (ties in the order given), at most 200: `t` 0 to 600 s to 0.01, `on` an item id.
    - Commands (`seqCmd`: start from the beginning, stop where it is, rewind); at most one write a sequence from one device in 150 ms.
    - A `sync: 'own'` sequence keeps its state in `STU.qOwn` (never written).
    - An effective state (`seqEff`) is the record's, or one derived from a playing sequence's `seq` event (never written: every device works it out alike; the later `ts` wins; at most four hops), or this device's preview.
    - An item a `show` event names waits hidden until shown (`LISTS.shown`).
    - A winning source with `cut` shows or hides at once (`it.snap`).
    - Reset what I have seen and the lobby forget own states and have every sequence fire afresh from its state.
    - The lane view (page, editing, a sequence selected; never in a headset): `#stuSeq` docked at the bottom beside the side panel (160 to 480 px): a ruler (a drag scrubs the preview), a lane per item, events as blocks, diamonds and squares, the playhead; drag an event (snapped to 0.1 s, Shift free, Alt copies; one Undo step), marquee, Ctrl or Shift selection, Delete, double click (the card; on an empty lane spot Add an event there), Space, Home, arrows, the wheel zooms, Ctrl + wheel scrolls, Shift + wheel (or the wheel over the lanes' names) scrolls the lanes past the view's height (7 December 2026).
    - Items pane: a *Sequences* section (a tile with a play triangle, length and events, playing).
    - `STUDIO.seq(id)` (record, effective play state with its source, `u`, `ended`, `cycle`, `shows`, `tex`, `runs`, `fired`, `key`), `STUDIO.seqs()`, `seqPlay`, `seqStop`, `seqRewind`, `STUDIO.seqView()` and `seqViewDrag(i, dt)`.

### A story's timing in the lane view

- **A story's timing** (step 16, 7 December 2026; `engine/e7i_timing.js`, `engine/e7h_seqview.js`; `tools/engine/SPEC.md`, "The timeline as data"). A story whose timeline is data (`packages/<key>/src/timeline.json`, pasted into its `main.js` as `TIMELINE`; hello and airports so far) is retimed here on its copy on the relay. *Copies of stories* (Scene tab) gives each copy *Timing* beside *Open*: only where this page may write to the relay (`canWrite()`; never with `&visit`); a headset shows it greyed, *Timing (on a page)* (the pane is described once, so both twins have the row). It reads the story's `TIMELINE` out of its `main.js` (fetched fresh, past every cache: `?fresh=`, `no-store`, so the copy's `from` is what the site serves now) and the copy's arrangement (`HOST.arrange.read`) and opens the lane view on a sequence of its own (`TLS.q`, id `@tl`, never an item: nothing in the scene, the layout, Undo or the room changes): the copy's saved timing when it was made on this timeline of the story (`from` equal to `TIMELINE.fp`), else the story's own (a note says why, and *Save* is offered at once, so the old timing can be taken out without an edit first). A story whose timeline is code says so and opens nothing; *Timing* pressed where it cannot open (no such copy, in a headset, a page that may not write to the relay, camera mode on) says why in the pane.
  - The lane view in timing mode: a lane each set (*set ring*), param, the camera, the labels, the panel lines and the sound effects, the story's chapters marked on the ruler with their names; blocks for events with a length, diamonds for the rest, each with its words (a line's name, a cue's, a view, a label's text, *ramp 0 → 1*), coloured by kind. The same drags (snapped to 0.1 s, Shift free, Alt copies), marquee, Ctrl or Shift selection, arrows (Shift: a second), Delete and wheel as a sequence's; events up to 36,000 s and 5,000 in all. A row of fields under the buttons shows the selected event and sets its time (*at*) and length (*for*: emptied, a panel line stays until its chapter's end); the event edited stays selected where the time sort puts it, never an equal one beside it. Its own Undo and Redo (the buttons, Ctrl+Z, Ctrl+Y; 200 steps, this page's only). No preview (*Play here*, *Play for everyone* are hidden): the ruler moves only the cursor; *Play the copy* opens the story with the copy as last saved (asked first when there are unsaved changes). *Close*, or *Timing* again, closes it (asked first likewise).
  - The voice lane (the airports pilot, 7 December 2026; `tools/engine/SPEC.md`, "The narration as data"): for a story whose timeline holds its narration's timing (`TIMELINE.narration`: airports, and since F6 every story made from a template) with a voice laid out (its `ends` written: airports' recording, a synthetic voice's; a story on its own clock or a reading pace has none and shows no lane, nothing being spoken), a lane *Voice (read only)*, *the panel's words*, pinned above the event lanes (the view one lane taller for it, so the event lanes keep their room) shows each spoken line as a block with its words, from its panel line's time in the story's own events (never the copy's: the recording does not move) to the next spoken line of its chapter, the chapter's last to where its words end in the recording (`narration.ends`, taken to story time through `narration.sync` as the story's `storyT` takes it; at least 0.5 s; a chapter with no end: its end). The words are the line's `data-say`, else its own text read out of the story's `main.js` (markup, buttons and `${...}` left out, read past braces in its strings, templates nested in it and a tag of the line's own name inside it: `tlSkip`, `tlEnd`); a line whose `data-line` a helper writes (`data-line="${line}"`: the templates' `step(...)`, `legendHTML`) is found by its name among a call's or an array's quoted arguments, its words the other quoted arguments, a colour and a line's name left out, an occurrence inside braces (its event in the pasted `TIMELINE`) passed over (`tlArgs`, F6); `data-say=""`, a line with no letter and `.credits` lines are silent and not shown (`tlSay`, `tlVoice` in `e7i_timing.js`); each block's words are cut to its width as measured. They are what `narrate.mjs` would read, never a transcript: a human recording (airports') says them its own way. Nothing in it can be picked, dragged or deleted, and *Save*, Undo and the bake never see it: drag a panel line and the block it belongs to stays where the voice speaks, so the two can be lined up by eye. A story without the narration as data shows no voice lane, and the lanes start at the top as before. Lanes past the view's height (airports' 22, with or without the voice lane) scroll: Shift and the wheel anywhere, or the wheel over the lanes' names, a lane a notch, with a bar at the names' edge; the voice lane and the ruler stay, a lane out of sight is no hit, and a sequence's view scrolls the same way. `STUDIO.timing().voice` (the blocks, `{ t, t1, line, words }`) and `seqViewState().voice` (their count), `.scroll`, `.scrollMax` and `.lane0` (where the event lanes start); `node tools/engine/test-bake.mjs` opens an airports copy's Timing and checks them.
  - *Save* reads the copy's arrangement afresh and writes it back through the shell (`HOST.arrange.save`) with only its `timeline` changed, `{ v: 1, from: TIMELINE.fp, ev }`; a timing equal to the story's own takes the field out. The rest of the arrangement (places, captions, chapter lengths) and its other editor's changes are kept. Every device that plays the copy builds it (`tlApply` in the story's `arrApply`); `node tools/engine/bake.mjs <key>` writes it back into the story's `src/timeline.json`.
  - Why not the copy as a scene, or `<key>-timeline`: the studio still refuses to open a story's copy as a scene (`e4_files.js`: two editors would write one layout), and the copy is already the one place for a story's edits; the timing is one more field of its arrangement, written the way the story's own editor writes it. Only the story's kinds come in: show, hide, ramp, key, jump, cam, label, line, cue; no item, behaviour, trigger cube or sound item (they cannot go back into a story).
  - `STUDIO.timing()` (`{ open, name, key, busy, note, ev, dirty, pos, hist, fp, u, voice }`), `timingOpen(name)`, `timingSave()`, `timingSet(ev)` (one Undo step, checked as the story checks), `timingEdit(i, t, dur)`, `timingUndo(-1 | 1)`, `timingClose()`; the drags through `seqViewDrag(i, dt)` as a sequence's. `node tools/engine/test-bake.mjs` drives it end to end. Untested on a device: none of it is offered in a headset.

### Press and hover

- **Press and hover** (`docs/history/studio-spec.md`, "Pressed and pointed at"; `engine/e6t_press.js`). An object's or a shape's record may carry `press` `{ do, hover, who }`: entries (at most 16 a list) that do what a cube can start (clip, sound, path, motion), show or hide an item (switch a cube on or off, v154), or start or stop a sequence; in `do` a loop toggles (odd presses start it). A press is a stamp, not a record: `pr.<id>` = `{ n, at, by }` in the room's state (no Undo step, never in `layout.json`), written by the presser (one press an item per 250 ms), and every device fires the entries from the stamp and the room's time (a late joiner too); `who: 'own'` keeps it on this device. Hover is each person's own and sends nothing: its entries fire as the pointing begins and its loops and holds come off 0.3 s after it ends. Pressable only with editing off (editing on, a click or the trigger selects; the card's *Try press* and *Try pointing* act here only), a visitor presses, and so does anyone while the story is locked. Headset: the trigger on a pressable item presses (the grip still carries one that is `grab: true`); page: a click (within 4 px). The card (*When pressed*, *While pointed at*, *Add a reaction...*, *Pressed by*), page and headset twins. Two people pressing one item within a few hundred ms may lose one press (last writer wins). `STUDIO.press(id)`, `pressFire(id)`, `hover(id)`; `node tools/smoke.mjs --only 'studio press'`. FORMAT `networks-47`. Untested on a headset: pressing with a real trigger, hover with a real ray, how in step a shared press looks across headsets.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Entries naming an item a layout lacks, or one the entry cannot be done to, are dropped on reading it (`readLayout`).
    - `n` is the last known n plus one, `at` the room's time in ms (`behNow()`).
    - Locked items keep their reactions editable (it is not a move).
    - **Page**: a click (a press and release within 4 px) presses; for an item that can also be moved (`grab: true`) a press moves it only after 6 px and presses on release if it never moved (within 500 ms); the cursor is `pointer` over a pressable item (a pick at most ten times a second).

### Sends to the output page (MIDI and OSC)

- **Sends to the output page (MIDI and OSC)** (v157; `docs/history/studio-spec.md`, "Sends to the output page (MIDI and OSC)"; `tools/output/SPEC.md` the contract; `engine/e6u_send.js`). A cube, a press record and a sequence may carry `send` entries `{ on, t, osc, note, cc, val, ch, hold }` (at most 8; one check, `normSend`; a layout's bad ones counted and said on the Scene pane): the scene's own mapping of its events to MIDI and OSC, which the output page (`output.js`) sends. The owner's exception to the cubes' rule: **only for a cube opted in to send (its record has send entries), the fact that a person walked into it or out of it is sent as an ephemeral effect from that person's device; what the cube shows, hides, changes or starts for them stays their own and is never sent.** Pointing at an item whose press has `hover`/`unhover` entries is sent likewise; nothing else of pointing; nothing of either in `state()`. The effect `send` (`{ id, ev, at, t?, try? }`, at most 10 a second a device, one per item and event per 100 ms) only from a person's device (never a camera or the output page); every device ignores it unless something listens on `HOST.cur.out`. The state gains `sw.<id>` (an outside switch, one more source in the cubes' rule, written only by the output page) and `bt` (the room's beat), which a motion with `beat` (0.25 to 16 beats a period) follows. `HOST.cur.out` (`STUDIO.out`): `ready`, `scene`, `list`, `pose`, `listen` (events: presses, sequences' start, stop and `at`, cubes' `on`/`off`, everyone and key cubes' `enter`/`leave` worked out from the heads, the effect), `act` (press, start/stop/toggle/rewind, show/hide/flip/clear, beat), `beat`, `sends`. The cards (page and headset twins): a cube's *Sends to the output page: Off / On*, *Sends* on an object's, a shape's and a sequence's card, *Add a send...*, *Try*, ✕ (one Undo step each), a motion's *On the beat*. `STUDIO.sends()`, `sendSet(id, list)`, `beatSet(id, beat)`; `node tools/smoke.mjs --only 'studio sends'`. FORMAT `networks-51`. Untested on a headset: walking into a cube that sends, pointing with a real ray, the card with real controllers, how in time the room's beat looks.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `collabApply` checks both and treats a bad one as absent.
    - Actions as Wire 2's table (`press` refused within 250 ms, for a press each person's own, an item without a press; sequences refused when own or the circle's story is locked.

### The dub techno demo

- **The dub techno demo** (v159; `tools/studio/dub/` makes `examples/dub-techno` with `node tools/studio/dub/make.mjs`,
  `--check`; never edit it by hand): a mixing desk of shapes and cubes only (two faders, a turntable, an orb, three pads,
  a dub wand, a dance-floor cube and a drop cube for everyone, a beat-locked wobble sphere, trails and hand trails),
  mapped on MIDI channel 1 (CC 20 to 26, notes 36, 38, 48, 51) to the Cardinal patch `tools/output/cardinal/dub-techno.vcv`
  (made by `node tools/output/cardinal/make.mjs`, `--check`, `--check --src <a Cardinal clone>`: ids checked against
  Cardinal's sources). Cardinal plays on its own 120 bpm clock (its Host MIDI gives no clock pulses); the output page's
  Start puts it back to bar 1 at the room's downbeat. Loaded and heard as levels in Cardinal's web build (headless); never
  listened to, nor tried with real MIDI.

### Streams, trails and loops on the beat

- **Streams, trails and loops on the beat** (v158, FORMAT networks-52; `tools/output/SPEC.md` "v158" the contract,
  `docs/history/studio-spec.md` "Streams on a card", "Trails", "Loops on the beat"). *Streams* on the card of an object, shape,
  empty, sound or cube (`stream`, 1 to 8 entries, 64 a scene, `normStream`, `engine/e6v_stream.js`): a value (x y z, yaw
  pitch roll, speed, vx vy vz, acc, spin; size, shown, clip, path, motion phase; near: the nearest head; a cube's count of
  heads inside) mapped from a range (*Range from its movement*: 5 s watched) to a CC (14-bit with `wide`), a threshold
  note or OSC, which the output page sends; *Try* sweeps it. *Trail* on an object, shape, empty or sound (`trail { len, w,
  col }`) and the scene's *Hand trails* (`settings.hands`): one batched additive ribbon (`engine/e6x_trails.js`, the
  blending the spaceship extra's glows use), drawn by every device at the circle from what it draws, nothing sent; `STUDIO.trails()`. Loops on the beat
  (`engine/e6w_loops.js`): a recorded path's `sync: 'beat'` and `beats` lock it to the room's beat `bt` (stretching with
  the tempo; *On the beat* on its card, *Record on the beat* 1/2/4/8 bars with a count-in to the next downbeat, stopping
  itself at the end one); a sequence's `beats` likewise, with *Record events* (1/2/4/8 bars, grid, overdub): shared
  presses (event `press`), sends of cubes and pointing (event `send`, only its send entries), outside switches (show,
  hide) and other sequences, quantised; `STUDIO.loops()`, `loopClock`. A press fired by a sequence runs its show, hide and
  run entries, not its `seq` entries. Untested on a headset: Record on the beat with the grip across the downbeat, trails'
  look and cost over passthrough, hand trails over Wi-Fi.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - A stream entry's `min`, `max` (absent: the value's own range, `STREAM_RANGE`; the two ends must differ).
    - `col` `'#rrggbb'` (lower-cased, written only when set; absent: a shape's own colour, else the kind's: an object cyan `#46d9ff`, an empty amber `#ffb43b`, a sound green `#3ee08f`).
    - A sample is taken when at least 1/60 s has passed since the last (2 ms allowed for a clock's rounding) and it moved 2 cm, or a quarter of a second went by; between samples the ribbon runs on to where it is now.
    - A trail's buffers are made once (16,384 vertices, a `Uint16` index) and only the part used is sent each frame.
    - **Untested here**: how trails look and cost on a Quest (a headset's additive blend over passthrough, many long trails), people's hand trails from real headsets over Wi-Fi, this device's own controllers' trails (only in a session).

## Networks

### Networks (Small World): the contract

- **Networks** (v259; the owner, 2 December 2026, for the example scene *Small World*: "max creativity and make it a fun
  game too"; `engine/e6zn_net.js`). One of the kinds of item (its entry in `records.js`; how to add one: the checklist above), `n` (`n.<id>` in `state()`, `networks` in `layout.json`, at most
  2 a scene, `LIMITS.n`): no place, no holder of its own (as a sequence), its nodes drawn where they stand. The people at
  the circle become a network: each who walks through its arch is a node (a ring at their feet), one on its bench is not
  (the honest opt-out); stand-ins (objects, shapes or empties: the scene's lantern-keepers) fill in so one person alone can
  play. Two nodes that linger close get a thread; islands take colours; the node with the most threads wears a crown; a
  game (the stone pressed) weaves, sends a spark along the threads, lets each node add one shortcut, sends the spark again
  and shows the web as a constellation.
- **The record** (`normNet`; fields in this order, the numbers always written, held at their limits and rounded, the rest
  only when set): `{ name, near, hold, fill, beat, weave, shortcut, nodes, start?, board?, arch?, bench?, on?, locked? }`.
  - `near` (m, 1.1; 0.3 to 3): two nodes' middles closer than this along the floor linger; apart by `near + 0.15` they
    forget. `hold` (s, 1.5; 0.3 to 10): lingering that long makes a thread. `fill` (8; 0 to 12): stand-ins shown so that
    people + stand-ins = max(people, fill). `beat` (s, 1.2; 0.4 to 4): the spark's hop. `weave` (s, 45; 10 to 300) and
    `shortcut` (s, 25; 5 to 120): those phases' lengths.
  - `nodes`: the stand-ins' ids in the order they are used (objects, shapes or empties; at most 12, each once, never the
    network's own id). The first `fill - people` of them are nodes; the others are hidden (one more source of the cubes'
    rule, always the last word: `netShowHide` in `triggerStep`). A stand-in may have a recorded path (walking keepers, on
    the room's clock, alike everywhere) or a behaviour (`avoid`: the shy one, a game of tag; `follow`).
  - `start`: the stone, an object or a shape whose press (`press.do` with at least one entry, shared, not `who: 'own'`)
    starts a game; `board`: an object, a shape or a screen that shows the board's words (the board builder draws them);
    `arch` and `bench`: trigger cubes (a person's head inside the arch joins, inside the bench leaves; no arch: everyone at
    the circle is in). An id that is not one makes the record bad; `readLayout` drops one naming an item the layout lacks or
    of the wrong kind (`netLayoutTidy`), and Delete takes the item out of every network (`netDeleted`, one Undo step).
  - `on`: up to 16 entries `{ ev, on, what, clip?, how }`, what an event starts through the cubes' runs (source `'net'`):
    `ev` one of `link` (a thread formed), `merge` (two islands joined), `one` (one island: every node one colour), `count`
    (a game's count begins), `spark` (each spark sets off), `hop` (each hop of a spark), `far` (the shortcuts begin), `end`
    (the constellation); `what` `clip`, `sound`, `path` or `motion`; `how` `once` or `stop` (no loops: nothing comes off).
    One entry per event, item and what. An item an entry names waits as a cube's target does (`trgList`).
- **The room's outcome** (`normNr`), one per network, `nr.<id>` in the studio's `state()` beside `qr.` and `pr.`:
  `{ g, at, pn?, nodes, links, best? }`: the game's number and start (room ms; 0 none), the stone's press number it has
  taken, the nodes (at most 12: `'@'` and a member id for a person, an item id for a stand-in; never a name), the threads
  `[a, b, t, s]` (two node ids, `a < b`, each pair once, 66 at most; the room moment it formed; `s` 1 a shortcut, else 0)
  and the room's best (the fewest hops of a spark that reached every node, 2 nodes at least; kept until the scene closes).
  A link naming a node not in the list is dropped; a bad outcome ignored; `apply(state())` gives the same state.
  - **Written by one device, the referee**: the lowest member id among the headsets at the station (pretend heads never
    count; outside a room this device; no headset there: nobody, nothing new is written), at most every 250 ms. It keeps
    the linger timers and who walked through the arch (a referee taking over knows the people the outcome names); a person
    not heard for 10 s leaves. A new press of the stone outside a game (idle, or the end) starts game `g + 1` at the press's
    moment with the threads cleared; a press during a game is taken (`pn`) and ignored. **Forget** (the card, anyone, any
    device; `netForget`) writes the outcome with no threads and no game. Cleared by the next game, Forget, opening another
    scene and the room. Never in `layout.json`, Undo, the draft or a log line.
- **A game** is a function of `at` and the threads, so every device (a late joiner too) shows the same (`netDerive`,
  `netPhase`): `count` 3 s; `weave` (`weave` s, or until 5 s after the thread that made one world; threads form); `spark`
  (it starts on the least-linked node that has a thread, ties the lowest id, and crosses every thread one hop a `beat`,
  using the threads formed before it; it lasts `(hops + 1) x beat` s, 15 s at most, and 5 s more, so its result stays on
  the board about 5 s); `shortcut` (`shortcut` s; only shortcuts form: each node one, to a node 3 hops away or more in the
  woven web or on another island; skipped with the second spark when no pair is that far: `skip`, then `x1 = s2 = e`);
  `spark2` (from the same node, with the shortcuts); `end` (20 s: the
  web rises over the stone to 2.3 m in 2 s as a constellation (`netLayout`, v261, made once as the end begins; its shape, the
  places about its middle, is a pure function of the outcome, the same on every device; its middle is the stone's place
  here, else the middle of the nodes this device has a place for): the hub in the middle with its crown, the others on rings by their hops from it (all threads, the
  shortcuts too), 0.7 m apart and the outermost at most 1.4 m out (about 2.8 m across), each ring's nodes spread evenly by
  angle in the order of a depth-first walk of the hub's tree (neighbours in index order) and turned to sit by their
  parents, so threads cross little; other islands from the ring outside on, each walked from its lowest node; the rings
  shrink to 0.3 of their size (about 9 cm), less in a deep or crowded web (v262: the layout's `k`, worked out once with
  the places, so no two nodes' outermost bands come within a fifth of their reach of each other: a path of 12, its rings
  0.14 m apart, about halves them; nothing a frame), the threads thin to 1.6 cm, the first spark's route gold; it settles back in
  the last 2 s); then `idle` again, the
  threads kept. Outside a game threads form freely (the quiet mode). Lingering counts only from a phase's start, the
  threads last cleared or the last game's end. Nodes may join or leave until the first spark; from then to the end the
  list stands.
- **Each device's own** (never sent): the drawing; the chimes (a bell note per node, its place in the list on a pentatonic
  set from middle C, a step higher a hop; a two-note chime as a thread forms, a chord at one world, ticks in the count),
  through `HOST.audio.fx()` and an HRTF panner, silenced only by the Sound button; the events' runs; who is far from you
  (red rings while shortcutting, a third larger and 3 mm up: 3 hops or more from your node, or on another island, neither
  of you with a shortcut yet, `netFarOf`); the board's shortcut words (the weave's colours left are the room's, v262); at one world a gold ring from every node (0.9 s). `NET.log` never holds a thread's key (its
  member ids): a thread's event logs `k: -1`.
  Events fire once, as their moment passes, never older than 1.5 s (a late joiner hears nothing past); a thread's events
  as it appears in the outcome (within 3 s of its moment).
- **Drawing** (`netDraw`; made once for two networks (`LIMITS.n`) of 12 nodes and 66 threads, opaque, `raycast` off):
  the rings (each node's ring in its island's colour, eased over a tenth of a second whatever the frame rate, a band per
  thread, a flare as the spark arrives; dark until a spark reaches it; red for far): one instanced draw of 360 at most;
  the threads at 1.3 m (2.4 cm thick; a shortcut whiter): one; the sparks crossing them: one; the crowns (a hop of 0.6 s
  when the lead changes): one. An arch or bench switched off by another cube lets nobody in or out. Measured headless: 3 draws added at the end of a game
  (sparks none then). Nothing at all in a scene without a network.
- **The board's words** (`netBoard(id)` gives `{ lines, rev, text }`, line 0 the heading; `rev` moves on only when the
  words change; the board's picture is drawn again then and as the time left's bar steps: at most two drawings a second,
  "The board's picture" below). The owner's words:
  idle *SMALL WORLD / Stand close to someone and a thread joins you. / Press the stone to play.*; count *3*, *2*, *1*;
  weave *WEAVE* (*ONE WORLD* while one island) */ Get the whole room into one colour. / {n} colours left. / 0:32* (v261: the
  third line live while more than one island; v262: n is the room's own island count, the outcome's (`D.ncomp`), so every
  device says the same, one with places for fewer nodes too); spark *SPARK / It travels only along threads.*, after its last hop *It reached {n} of {N} in {h}
  hops.* and *{d} never heard of it.*; shortcut *SHORTCUT / One new thread each, to someone glowing red. They are far from
  you in the web. / 0:12*, and this device's own (v261; the board is drawn per device, so devices may differ, and none of
  it goes to the room): *SHORTCUT / Nobody is far from you. / Help two others meet. / 0:12* when nothing is red for this
  node while others are still far apart; *SHORTCUT / Watch the shortcuts. / 0:12* for a viewer who is not a node (on the
  bench, or joined after the nodes were fixed; v262); *SHORTCUT / Your shortcut is made. / 0:12*
  once its shortcut is made; end *{h1} hops, then
  {h2}. / A few shortcuts make a small world.* (the second spark reached as many in fewer hops), *The web was already
  small.* (both reached everyone, the first in 3 hops at most), else the second spark's *It reached {n} of {N} in {h}
  hops.* (and *{d} never heard of it.*) */ Room best: {b} hops*. The
  signs' words are `NET_SIGNS` (`arch`: *Walk through to become a node. / Who is in, and who you stand close to, is
  shared with this room until the next game or Forget. / The bench is for watching.*; `bench`: *Watch from here*; `start`:
  *Press to play / Please walk.*; v261).
- **For a generator** (`tools/studio/smallworld/`): write `layout.json`'s `networks: [{ id, name, nodes: [the keepers],
  start: <stone>, board: <board>, arch: <cube>, bench: <cube>, on: [...] }]`; the arch a `while` cube tall enough for a
  head (2.4 m), the bench a cube where a seated head is; the stone a shape or object with `press: { do: [one entry, e.g.
  its own motion once] }`; the keepers objects with recorded paths (`play: 'loop'`, `start: 'always'`), one with `behaviour
  { kind: 'avoid' }`, one with `{ kind: 'follow' }`; the welcome a personal cube at the entrance whose `plays` starts the
  voice. The scene opts in to sharing by holding a network: say so on the arch's sign (who is in, and who stands close to
  whom, until the next game or Forget).
- **The card** (`netBlocks`, page and headset twins: the same blocks, drawn by both; `engine/e6zo_board.js`): its heading,
  nodes, threads, islands and the game's phase; *Start a game* (anyone, as the stone may be pressed: `netStart` fires the
  stone's press, `pressFire`, which the referee takes; greyed with no stone that has a press for everyone, during a game
  or while the circle's story is locked) and *Forget* (likewise). Editing only (never with `&visit`: `editOn`), each an
  Undo step through `setRec`: steppers for `near` (±0.1, ±0.5 m), `hold` (±0.1, ±0.5 s) and `fill` (±1), held at the
  record's limits; its parts (*Stone*, *Board*, *Arch*, *Bench*: a list of the items of the kinds each takes and *None*;
  *Stand-ins*: objects, shapes and empties pressed in or out, used in the order added, 12 at most), with a note when the
  stone has no press for everyone, there is no stone or arch, or the board cannot show the words; Lock; *Duplicate* (its
  numbers only, a new name: the copy picks its own stand-ins and parts, so two networks never show and hide the same
  stand-ins) and Delete. *Add > Network* makes one with the defaults (`addNetwork`, `canAdd('n')`, two a scene). The
  picking (`NETC`) is this device's own. The Items pane lists *Networks*; the page's arrows never attach to one.
- **The board's picture** (`netBoardStep`, after `netStep`, `e6zo_board.js`): each network's `board` shows its words on a
  canvas of its own (the long side 1024 px, the other by the shape's front (x by y size), a screen's 16:9, an object 2:1),
  drawn again only when `netBoard`'s `rev` moves on (the words are asked for only when the outcome changes, every 250 ms or
  as the bar steps: nothing made a frame otherwise) and, while weaving or shortcutting, as the time left (a thin bar along
  the foot, in half seconds that step with the timer's whole seconds) changes: at most two drawings a second, none while
  idle. The heading in B612 at 118 px a 1,024 (about 23 cm on a 2 m board), the lines at 56 px wrapped and smaller until
  they fit, the count's number filling it, a band and the heading in the phase's colour (*ONE WORLD* gold), the timer at
  the top right. On a shape its body takes an unlit material with the picture (read the right way round from behind; not
  a shape that hides things, which keeps its own); on a screen its panel (`it.netBoard`: its playlist paused, its bar
  hidden); on an object its materials named *Board* or *NetBoard* (as the goggles' *GameScreen*; v261: *NetBoard*, Small
  World's own, had been missed, so its board kept its idle picture). Let go (the target's own material or
  map back) when the record names another, the item or the network goes, or the scene closes. Each device draws its own;
  nothing is sent. The canvas helpers (`cvsMake`, `cvsSize`, `cvsModelMats`, `cvsPut`, `cvsFit`, `cvsWrap`) are shared
  with the goggles' GameScreen. Tests: `STUDIO.netBoardPics()` (each board's target, kind, size, rev and bar drawn, lines,
  drawings, materials). Measured headless: 8 drawings in 4 s of weaving, none in 2 s idle.
- **For tests**: `STUDIO.net(id)` (`rec`, `out`, `phase`, `now`, `times` `{ at, s1, x1, s2, e, done }`, `nodes` `[{ id,
  kind, comp, deg, here, at, far }]`, `links`, `comps`, `hub`, `referee`, `me`, `keepers`, `hidden`, `board`, `spark1`
  and `spark2` `{ start, h, n, N, d }`, `best`, `bestNew`, `drawn` `{ rings, threads, sparks, crown }`, `chimes`, `heard`,
  `log`), `STUDIO.nets()`, `netForget(id)`, `netBoard(id)`, `netFake({ me, ref })` (a pretend own node and referee; null
  as worked out) and `netClock` (the tests set their own, as `trgClock`); pretend people are `BEH.fake`. A smoke block
  can assert the record's checks, the layout round trip, nodes and hidden stand-ins as pretend heads walk through the arch
  and sit on the bench, threads after `hold`, a game's phases and board words on a held clock, the room's outcome and
  `apply(state())`; a collab round: one referee among two pretend headsets and the hand-over as it leaves, the same
  phases and threads on both, Forget from the other device, a late joiner seeing the game where it is.
- **The arch and the bench every frame** (v259, the integration): the referee looks at the heads in the arch and the bench
  on every frame (`netGate`, nothing made), not only on the frames it may write, so a head that passes through the arch
  in under 250 ms still joins. The rings stand at `NET_RING_Y` 3.6 cm, clear of a scene's floor ring (Small World's at
  2.4 cm; `checks.mjs` asks 1 cm between faces).
- **The example scene, Small World** (`examples/small-world/`, `tools/studio/smallworld/make.mjs`, its `README.md`; Scene
  pane, Examples, `#studio&scenes=examples&scene=small-world`): a dusk floor (VR only), the arch and its sign, the bench
  and its sign, the stone and its plaque, the board (an object whose screen material is `NetBoard`), eight lantern-keepers
  (442 triangles and 2 draws each, clips Idle, Walk, Cheer): three walkers whose 30 s loops make one chain within 24.5 s of
  any weave's start (`walkCheck` replays the referee's rule), the follower, the shy one (`avoid`) and three standers; the
  network `net001` wired to five synthesised sounds and the keepers' Cheer; the spoken welcome (Kokoro, 32.5 s) played
  once by a personal cube at the entrance (a second cube switches the first off; v261: its words name the keepers and
  end *And please walk. Nobody needs to run.*), the stone's plaque *Press to play / Please walk.* 17 objects, 5,428 triangles and 28
  draws as placed, the network 3 more. Tests: the smoke block `studio network` and the collab round `--smallworld`
  (`docs/agents/testing.md`).
- FORMAT: the room's keys change shape (`n.<id>`, `nr.<id>`): `shared.js`'s FORMAT is bumped with this release.
  Untested on a headset: all of it with real people (lingering at real distances, the arch and bench with real heads,
  the referee's hand-over over Wi-Fi, how the threads, rings and constellation read over passthrough, the crown's hop,
  frame time with 12 nodes); the chimes are unheard.

## Data networks

### Data networks (slice N2): the item

- **What it is** (slice N2, December 2026; the owner, 6 December 2026: the studio's Data network first, stories later;
  `docs/plan-2026-12-06.md` row 7, `docs/details-to-agree-2026-12-06.md` "2, 3 and 4"; `engine/e6zp_dnet.js`). A new kind
  of item, `w` (`w.<id>` in `state()`, `datanets` in `layout.json`, at most 4 a scene, `NETK.LIMITS.nets`): a network of
  up to 100,000 nodes from a folder of the scene's own files, drawn by the shared parts `NETK` (with `NETG`, its graph maths, before
  it since 7 December 2026) and `NETD` (taken through `tools/studio/taken.txt`; `tools/nets/SPEC.md`, "In the studio"). It stands in the scene and is placed, moved, turned,
  sized and locked as a screen is: its width `w` (0.2 to 20 m, 2 m when added) is the layout's longest side.
- **The record** `{ name, p, q, w, src, look, links, size, color, label, lay, sync, locked, shows }`: `src` the data folder
  (required); `look` `pictures`, `discs` or `glow`; `links` drawn, the strongest (kept only when set, else `DRAW.links`, at
  most `DRAW.linksMax`); `size`, `color`, `label` a column of the nodes (`degree` for size by links; `id` for names; kept
  only when set, else the pack's own); `lay` a layout's name (kept only when set: else the first); `sync: 'own'` (kept only
  when set). `normDnet` checks every field; a column name is at most 64 characters without control characters.
- **Made ready while loading** (v319): the pick grids, the sharp pictures' atlas and the programs are prepared a slice a call while the item loads (`prep`, `NETK.gridSteps`, `dnCardWarm` (since V1 NETV's `cardWarm`), `stages.prep`), so the first walk near and the first selection do not stall; see `tools/nets/SPEC.md`, "What a switch costs, and what is made ahead".
- **The data folder.** A folder holding `net.bin` (a pack made on a laptop: `tools/nets/pack.mjs` or `gen.mjs`) with its
  picture pages (`pages/page-00.bin ...`, KTX2) and its 512-pixel pictures in bundles (`big/big-00.bin ...`); or only
  wwiznet's tables (`nodes.tsv`, `edges.tsv`, `config.json` when there), which the studio packs itself for up to 20,000
  nodes with x, y, z columns and 32 MB of tables, drawn as discs (no picture pages; a card's picture the image column's own
  file in the folder). More nodes, no coordinates or larger tables: *Convert on a laptop*. The relay takes `.bin` files
  anywhere and tables only under `originals/` (`relay/scenes.mjs`), so uploaded tables live there; a pack's folder holds
  only `.bin` files and goes up as it is (`tools/studio/push.mjs`, "Pushing a folder"). `data_description.txt` in the
  folder, when there, is shown on the item's pane (else the one in `originals/<the folder>/`). A dataset converted in the
  Upload pane (slice N3, "The upload page", *A dataset*) goes into `data/<name>/` with its tables in
  `originals/data/<name>/`; `originals/data/` is never offered as a network of its own (`dnFolders`), also while its pack
  is not up yet.
- **Loading**, one stage a frame across every data network of the scene, so no frame does two long things (`dnLoad`):
  `wait` (the scene's listing), `fetch` (every file `cache: 'no-cache'` through `call`: the relay's password in a header,
  never in an address), `tables`, `verify` (the pack's fingerprint hashed about 3 ms a frame, `NETK.verifier`: a pack of
  100,000 nodes is about 25 MB, 15 to 35 ms to hash at once on the cloud machine), `read` (`NETK.load`, its arrays
  checked), `make` (`NETD.make`), then `ready`; or `none` (no network in its folder), `convert` (said why) or `failed`.
  `tables`, `read` and `make` are each one frame's work, unmeasured on a Quest: each long stage's time is kept
  (`STUDIO.dnet(id).stages`: `tables`, `read`, `make` in ms; `verify` the hashing's sum, `verifyMost` a frame's most,
  `verifyFrames`) and the bench's probe says them; one past a frame there is to be split or put in a worker. The pages
  load nearest the eye first; a chip whose largest texture is smaller than the pages draws discs (said on the card). The
  look, size or colour changed: made again from the same pack; another layout glides (1.5 s, nothing picked meanwhile);
  links drawn anew; another column for its names draws the card again.
- **Memory.** Each data network has its own `NETD`, so two of one pack hold its pages twice. The item's pane adds up the
  picture pages every data network of the scene holds on the chip (as a Quest holds them: ETC2, 4 bits a texel, a third
  more for the mipmaps; `STUDIO.dnet(id).pagesMB`) and warns past about 200 MB (`DN_PAGES_MB`, a figure not measured on a
  Quest): fifteen 4,096 x 2,048 pages of 30,000 thumbnails at 64 px are about 84 MB, thirteen of 100,000 at 32 px about
  73 MB.
- **Using it** (editing off, by anyone, a visitor too, while it shows): pointing at a node shows its name over it (the
  page's pointer and each hand's ray pick every 100 ms at most, a hand's last pick kept between; none while the nodes
  glide); a press selects that node alone (its neighbours and links lit) and opens its card beside the network (to its
  right, 0.35 to 0.7 m wide): the node's 512-pixel picture, its name, its values and its address; the same node pressed
  alone again clears; Shift-click on a page adds or removes nodes, 12 at most (the last 12 kept); the card's cross clears.
  The card is two canvases of at most 512 pixels, drawn again only when what they show changes. A hand's trigger picks
  again along the ray as it is then (`dnetPressHand`), so a press just after the ray left a node presses what it is on
  now, never the tip's pick of up to 100 ms before. What the page's mouse points at is let go when it leaves the canvas,
  at a touch, while editing and once the view moves under a still mouse (its next move picks again).
- **The card's picture**: one byte-range request (`Range`) for the node's bytes in its bundle (`P.bigOf(i)`); a server that
  answers with the whole file (200) is read as a stream only up to the picture's end and only within its first 32 MB, else
  no picture; a part (206) whose `Content-Range` names another range (a proxy's), or of another length, is refused. The
  relay and `tools/lib/serve.mjs` answer ranges (R2's CORS rule exposes `Content-Range`; where a server keeps it unseen
  only the length is checked). A picture is kept by the pack's version (`net.bin`'s time and size): a bundle replaced
  beside the same pack is read again only once the pack changes (a new pack names its bundles' places anew). One that
  could not be read is fetched again at the next selection, anyone's.
- **The card's link** through `HOST.link` only (`shell.md`, "Links out of the app"): on a page in the click; in a headset a
  first press asks on the card (*This leaves the headset view: press again*, 8 s) and opens nothing, a second opens it as
  the trigger comes up (the shell ends the session). An address `linkRule` refuses says *Its address is not one a card
  opens*; on the bench *Links open nothing on the bench*. `DN.log` (tests) keeps the item, the node and what came of it,
  never an address.
- **The selection** is the circle's: `wr.<id>` `{ fp, n, at }` (the pack's fingerprint, 16 hex digits; at most 12 node
  indices, each once; the room's clock), in `state()` for every such item of the scene that is not each person's own,
  and kept empty after a clear so the clear reaches everyone (`normWr` checks it). A device whose pack has another fingerprint ignores it, draws nothing
  selected and says *the network changed* on its card and pane (a clear, an empty list, shows no card there either). With
  *Selection for: Each person* (`sync: 'own'`) the selection is this device's alone (`DN.own`), never in the room: a
  `wr.<id>` the room still has for it (a late echo) is not taken, and `roomState` never sends one. Changed on this
  device, by its act or by Undo (`dnetRec`): going to each person's own keeps what the circle had as this device's; going
  back to everyone makes what this device shows the circle's at that moment (as a screen's play comes back, never a stale
  one the room had before). Changed by another device (from the room): each device's own is let go and the room's
  selection comes with the record; turned to each person's own there, nothing is kept. The selection is never in
  `layout.json`, Undo, the draft or a log line, and changes no record. It stays in the room until someone clears it or
  the scene changes (its `at` expires nothing): a late joiner sees the card of a selection made an hour before. As with
  the networks' outcomes (`nr.`), an apply from the room that comes between a press and its publishing may take that
  selection back (it is pressed again).
- **Editing.** The Add pane lists the scene's data folders (*a pack* or *tables*, with their size; with none it says how a
  dataset gets in: the Upload pane on a laptop, or `convert.mjs`/`pack.mjs`); one adds a network
  where the view looks, 1.4 m up, 2 m across, facing you, named after its folder, selected, as one Undo step. The item's
  pane: Data folder (when there are several), Look, Layout, Links drawn (fewer, more), Size by, Colour by, Names from,
  Width (±0.2 m, ×0.5, ×2), Turn 90°, Selection for (everyone here, each person); then the rows every item has (shows in,
  group, hold, duplicate, delete). A locked one refuses moving, sizing, turning and deleting (its look still changes);
  Duplicate puts the copy beside it (its width and 0.3 m), not locked; in a group it turns about the group's pivot and is
  duplicated with it, the fifth refused. With editing on a press selects the item, not a node. *Clear the selection* on
  the pane (`DN_ACT.dnClear`) may be pressed by anyone.
- **Tests and hooks.** `STUDIO.dnet(id)` (its record, the data's state and why, the pack's fingerprint and counts, NETD's
  `stats()` and `over()`, the selection, the card and its picture, the tip, the last presses), `STUDIO.dnetNode(id, i)`
  (where node i is drawn, on the page and in the world), `STUDIO.dnetRoom()` (the `wr.` keys this device holds). The test
  scene `tools/studio/test/scenes/datanet/` (`tools/studio/test/make.mjs`, `gen.mjs`'s `makeSet`: a 2,000-node pack
  `net/` with pages and a bundle, and tables `originals/small/` of 300 nodes with three pictures; `make.mjs --check` makes
  it again in a temporary folder and compares it byte for byte; its bundle's PNGs are deflated by Node's zlib, so a Node
  whose zlib writes other bytes makes another bundle and pack: then the scene is made again and committed); the smoke block
  `studio datanet` (the Upload pane's conversion: `studio dnetconv`), the collab round `--datanet`, the bench's `bench/plans/datanet.json` and `bench/probes/datanet.js`
  (`docs/agents/testing.md`; `tools/bench/SPEC.md` 10).
- **On the headset** (the bench, `bench/plans/datanet.json`): the plan opens the scene `datanet` from the relay the headset
  page runs on (`open` with `src: 'relay'`), so the test scene goes there first, once, from a laptop or the cloud:
  `node tools/studio/push.mjs tools/studio/test/scenes/datanet <the test place's address>` (the password asked for in the
  terminal or taken from `COLLAB_TOKEN`, never in a file or an address; the tables beside the pack stay behind, the
  relay's rules). The 30,000- and 100,000-node sets the same way: `node tools/nets/gen.mjs --out <scratch>/dnet30k/net
  --n 30000` (64-pixel thumbnails on 4,096 x 2,048 pages, 15 of them: the encoder takes no 4,096 x 4,096 page,
  `tools/nets/SPEC.md`, "The bundles") or `--n 100000` (32 pixels on 4,096 x 2,048, 13 pages), outside the
  repository, beside `net/` a copy of the test scene's `layout.json` (its one `datanets` entry's `src` is `net`, its
  `scene` the new name), pushed with `--as dnet30k`; then the plan run with its scene's name
  changed (`sed 's/"scene": "datanet"/"scene": "dnet30k"/' bench/plans/datanet.json > <scratch>/dnet30k.json`, `bench.mjs
  run <scratch>/dnet30k.json`). The probe says how long the headset took to draw it with every page, each long stage's time
  in its frame (`stages`) and the pages' memory (`pagesMB`), and measures the loading's first 20 s. The owner's meme set
  (about 25,000 pictures): converted on a laptop in the Upload pane into the test place's scene `memes` (Place it saves
  nothing: place it and *Save*, so the plan's scene holds the network), then `bench.mjs run memes` (`bench/plans/memes.json`,
  written, not run).
- FORMAT: the room's keys change shape (`w.<id>`, `wr.<id>`): networks-66 (`docs/agents/shared-rooms.md`); step 17's record fields: networks-67.
  Untested on a headset: all of it (frame time with 2,000 to 100,000 picture points and their links, the pages' uploads,
  the tables, `NETK.load`'s read and `NETD.make` in one frame each on the Quest, the hashing's 3 ms a frame, the pages'
  memory, the hand's pick and tip, the trigger, the link's two presses
  and the session's end, how the card reads, a selection between two headsets); a byte-range request to a bundle signed
  by R2 (its CORS) is untested anywhere.

### Data networks (step 17): kinds, hubs, layers, sharp pictures, names, labels

- **What it adds** (step 17, 7 December 2026; `docs/plan-2026-12-06.md` row 17; `tools/nets/SPEC.md`, "Step 17" and "The
  studio's hints"): what is drawn follows the record and the pack's hints (config.json's `preset`, copied into the pack's
  header `show`). A pack whose links carry kinds is version 2 (`k`, one byte a link); an older pack loads as one kind.
- **The record** gains, each optional and kept only when it differs from what the hints start with: `kinds` (the link
  kinds drawn, by name; an empty list none), `hide` (the hub kinds hidden), `layers` (the layers on; an empty list none),
  `marks: false` (the map's labels hidden); each a list of at most 32 names (`DN_LIST`, since V1 `NETVS.LIST`). Each change is one Undo step,
  editing on only (never with `&visit`); a locked item still switches them, as it still changes its look.
  FORMAT networks-67 (`docs/agents/shared-rooms.md`).
- **The pane** (page and headset alike, `dnetBlocks`): *Layout* by the hints' names (the meme set's first reads *looks
  alike*), with a note while the hubs being off draw the layout made without them; *Links of each kind* (a switch a kind
  with its colour, the kind of an empty cell, `-`, reading *no kind*; *As the data says* back to the hints; a note when
  the layout has kinds of its own); *Hubs* (a switch a
  hub kind, *All on*, *All off*); *Layers*; *Labels on the map: Shown / Hidden*. *Shown* in the item's facts when nodes
  are hidden.
- **Per device**, shown with editing off too and to a visitor (a row *Near you, on this device*): *Sharp pictures* (only
  where the pack has bundles and the look is pictures) and *Names*, each on unless switched off here (`localStorage`
  `studioDnetPics`, `studioDnetNames`); never in the record, the room or Undo. The pane says at most how many sharp
  pictures and whether some could not be read, never a live count: the pane's signature is read each frame, and a
  picture's coming would redraw it (in a headset the whole card); the counts are `STUDIO.dnet(id).stats.sharp`.
- **What each does.** The kinds: the links drawn (`links` or `DRAW.links`) are shared among the kinds on, strongest first
  in each; with none named, the chosen layout's own kinds (the looks map shows only the looks links, the tag map only the
  tag links; a selection's ribbons
  also the kinds that start on), else all but those the hints start off. A hidden hub is neither drawn nor picked and its
  links go; once every hub kind a layout's hint names is hidden the layout made without them is drawn (the meme set's
  `net` glides to `net_memes`). A layer the hints start off (the meme set's `extra`) moves nothing when switched on. Each
  layout change glides 1.5 s. The selected node's links are ribbons facing the eye in their kind's colour, and (V5, 9
  December 2026; the owner: "When selected only") its neighbours' own links too, thinner and dimmer ribbons beneath them
  (at most `DRAW.sel2`, 2,000 since networks-v356, strongest first, of the kinds the selection keeps, none to a hidden node; chosen at the
  selection, a hub's over a few frames; nothing while only pointing; nothing in the room but the selection: NETD,
  `tools/nets/SPEC.md`, "The neighbours' links"). Sharp
  pictures: the nearest nodes' (where the eye looks) 512-pixel pictures (one byte-range request each, the card's way)
  at `DRAW.sharpPx` with their own smaller levels (made off the page's thread), one picture a frame sent with its levels
  (the atlas's levels never made again), at most `DRAW.sharp` held, dropped as you move away; one that could not be read
  gives its place to the next and is asked again after 10 s. Names: up to `DRAW.names`
  of the nearest nodes where the eye looks, 1.2 cm high up to 0.35 m, about 2 degrees past it. The map's labels (a stage of
  their own, *labelling its map*, one part a frame: the years, the lanes, both once a pack, then the legend, once a make):
  the time layout's year ticks and lane names at their nodes' medians and the colours' legend, one `LABELD` batch with the
  names. Before it, the stage *hints* decodes each text column the hints name, one a frame, then reads the hints.
- **Its frame each frame.** The pane's signature reads NETD's `brief()` (a few counts, nothing walked or made); the record
  is shown again (`dnApply`, since V1 NETV's `apply`) only when a field it reads changed, so moving or sizing the item works out none of it.
- **Tests and hooks.** `STUDIO.dnet(id)` adds `kinds`, `show`, `hints`, `marks` and `dev`; `STUDIO.dnetBench(op, k, id)`
  is the bench probe's (`bench/probes/datanet.js` `set` and `near`; `bench/plans/memes.json`). The test scene's small
  tables have kinds, hubs (`group_c`), a layer column and hints (`tools/studio/test/make.mjs`); the smoke block `studio
  datanet`'s step *step 17* drives them on a page (`docs/agents/testing.md`).
- Untested on a headset: everything it draws (frame time with sharp pictures, names and ribbons on 34,967 picture points;
  whether 32 sharp pictures at 256 px are enough; the eye's projection (read from the eye, `DN_XR_P11` 0.835 until then); the glides; how the labels read
  in 3D).

### Data networks (NA): the look, sizes and brightness

- **What it adds** (NA, 8 December 2026; `docs/plan-2026-12-08.md` row NA; the owner: "Network viewer in studio mode
  needs way more options like node size/image size link size etc", "how thick they are and how bright they are, same for
  nodes", "it should be fully interactable in edit"; using it with editing off is NB): six factors of how the network is
  drawn, set in place by NETD's `look(l)` (`tools/nets/SPEC.md`, "The look"): nothing is made again, no data is read again.
- **The record** gains, each optional and kept only when it differs from 1 (`normDnet`, `DN_LK`, since V1 `NETVS.norm`, `NETVS.LK`: each held in its range
  and rounded to two places): `nodeK` node size (0.25 to 4), `nodeB` node brightness (0.25 to 3), `picK` picture size on
  top of the node size (0.5 to 4), `linkW` link thickness in pixels (1 to 6), `linkB` link brightness (0.25 to 4; x8 missed frames on the Quest 3 by itself, v336), `nameK`
  the names' and the map's labels' size (0.5 to 3). FORMAT networks-73 (`docs/agents/shared-rooms.md`): an older device
  drops them and draws the network as made.
- **The pane** (page and headset alike, `dnetBlocks`, after *Look*; editing on only, never with `&visit`, as every row of
  the record): *Node size*, *Node brightness*, *Picture size* (only for the pictures look of a pack with pictures, and
  not where the chip cannot take its picture pages, `D.big`), after *Links drawn* *Link thickness* (`1 px` ... `6 px`) and *Link
  brightness*, after *Names from* *Name size*. Each row is three buttons: one step down, one step up its ladder
  (`DN_LK[k].steps`, `dnLkTo`, since V1 `NETVS.LK[k].steps`, `NETVS.lkTo`; it gives both the press's step and the button's state, so a button is off exactly when its
  press would change nothing, a value the bench set off the ladder included) and *×1* (the field gone). Each press is one Undo step (the act
  `i:dnLk`, `'<field>:1'`, `':-1'` or `':0'`); a locked item still changes them, as its look; with editing off they are
  refused. A faint note says the chip's largest point (`maxPt`, past which a near node stops growing) when a node or
  picture is larger than ×1, and past one pixel that each link is a band facing you, more for the graphics to fill.
- **What each does** (NETD, in place): node size scales every node's diameter (the pick radius, the sharp pictures'
  near query and the names' anchor follow it; the tip floats over the node as drawn, `net.size(i)`; near the eye the pick's
  ball is no larger than the chip's largest point drawn there, so pointing beside a capped picture picks nothing); picture size scales
  only nodes drawn as pictures (the pick of a pictured node too); brightness multiplies the nodes' colour (discs,
  pictures, glow; the selection's own marks keep theirs) or the links' strength (the 1-pixel lines and the bands; the
  selection's ribbons keep theirs);
  link thickness past 1 px draws every drawn link as one instanced band of that width in pixels (made the first time, its
  program compiled ahead on the loading card by NETD's `prep`, its ends written only when the links are chosen again, at a
  layout or a glide's end; dropped back at 1 px), and the
  selection's ribbons are never thinner than the links; name size scales the whole label batch (the names near the eye
  and the map's labels). The record taken (`dnetRec`: an act, Undo, the room) applies the look at once; `dnApply` (NETV's `apply`) again
  only when a look field changed.
- **Tests and hooks.** `STUDIO.dnet(id).look` (NETD's `look()`: the factors as drawn, `thick` the bands drawn, `maxPt`);
  `STUDIO.dnetBench(op, k, id)` takes `nodeK`, `nodeB`, `picK`, `linkW`, `linkB`, `nameK` (k the value times 100: 200 is
  ×2, or 2 px; 0 or 100 back to 1) and `look` (every factor back to 1), and `reset` clears them too. The smoke block
  `studio datanet`'s step *the look (NA)*; collab's `--datanet` round (one look set on A reaches B and C, drawn in place);
  `tools/nets/test.mjs` (the pick at ×0.25, ×1 and ×4; the hover at ×4 and the marks' size; the pick near the eye capped
  as drawn; the look changes no geometry; thick links on, following the links, a filter and a glide, and off; their
  program made by `prep`). The bench: `bench/plans/memes.json`'s last part (from its second `open`), with the probe's `set`
  steps `nodeK200` ... and flips `thick` and `node` (each puts its field back as the record had it before the flip).
- Untested on a headset: the frame time of thick links (20,000 bands, fill when near), of nodes and pictures at ×4 near
  the eye (each point capped at the chip's largest, `maxPt`), how 6 px and ×8 links read, whether the ladders' tops are
  sensible, the names at ×3.

### Data networks (V1): the viewer moved into shared parts

- **What moved** (V1, 8 December 2026; `docs/plan-2026-12-08.md`, "One network viewer for stories and the studio";
  `tools/engine/SPEC.md`, "The network viewer"): the viewer above NETD left `engine/e6zp_dnet.js` (1,148 lines, now 495)
  for two shared parts the studio takes by their groups (`//#use @netview-data` in `engine/e1_head.js`: `NETG NETK NETVS`;
  `//#use @netview` in `engine/e2_scene.js`: `DRAW LABELD NETD NETV`; `tools/studio/taken.txt` lists the parts), the same
  groups a network story takes (since v347, V3: the starter `new.mjs --net`, `tools/packages/template-net/`; no existing story takes them). The record `w.<id>`, the room's `wr.<id>` and FORMAT stay as they were.
- **Where each went.** To `NETVS` (`tools/engine/e1_head.js`): the view's fields of `normDnet` (`NETVS.norm`, the record's
  field order kept: `sync` stands after `lay` through its `mid`), `normWr` (`NETVS.sel`), `DN_LK` and its helpers
  (`NETVS.LK`, `lkTo`, `lookOf`, `sameLook`), `dnHints`, `dnShow`, `dnView`, `dnName`, `dnValues`, `dnNum`, `dnKindName`,
  `dnMk`, `dnLay`, and the rows and edits of the pane as data (`NETVS.controls`, `NETVS.press`). To `NETV`
  (`tools/engine/e2_scene.js`): the pack's loading stages (`verify` ... `prep`), `dnApply`, the map's labels (`dnYears`,
  `dnLanes`, `dnLegendOf`, `dnLegend`), `dnMake`, `dnPicFor`, `dnBigBlob`, the card (`dnCardDraw`, `dnCardWarm`,
  `dnCardPlace`), the card and the tip of `dnetsStep`, `dnNodeAt`, `dnetHit` ... `dnOpen`, `dnSay`.
- **What the studio kept**: the record (`normDnet`, `dnetSub`, `dnOwn`, `wrOf`, `wrSet`), its look as an item (`dnetLook`:
  the hit box, the outline, the tag), `dnetRec`, `dnetBox`, the files and the relay (`dnSrcOf`, `dnFolders`, `dnGet`), its
  own loading stages before the viewer's (`wait`, `fetch`, `tables`, `none`, `convert`: `dnLoad`), the viewer's hooks
  (`dnViewer`: the record its view, `wr.<id>` or `DN.own` its selection, the scene's files through the relay its source,
  the holder and `GL.items` its frame, `dnUsable`, a studio tag the tip, `sfxAct` and `buzz` its effects, `DN.log` its
  notes), the eye's projection (`dnEyeP11`), editing's gates, adding (`addDnet`, `dnAddBlocks`), Undo (`ITEM_ACT`, each
  press through `NETVS.press` and `setRec`), the pane's own rows (the folder, *Selection for*, the width, Turn), the
  Upload pane's conversion, `dnPagesMB`, `dnPaneSig`, `STUDIO.dnet`, `STUDIO.dnetBench`, `STUDIO.dnetNode`.
- **The pane from the list.** `dnetBlocks` makes each row from `NETVS.controls` (`dnBlock`): a seg or toggle a row of
  buttons (a kind's colour its swatch), a step a row of three with its value in the label (*Node size: ×1*), the links a
  row (*Links drawn: at most 20,000, the strongest*), a note a faint line; the block ids are `dn:` and the control's opt
  id, the acts as before (`i:dnLook`, `i:dnLk`, `i:dnLay`, `i:dnKind`, `i:dnKinds`, `i:dnHub`, `i:dnHubs`, `i:dnLayer`,
  `i:dnMarks`, `i:dnLinks`, `i:dnSize`, `i:dnColor`, `i:dnLabel`; `dnNearPics`, `dnNearNames`). The device's rows (the
  sharp pictures and names near you) are never gated by editing, as before.
- **Fields that moved on the item** (tests read them): `it.dnPic` is `it.dn.pic`; the card, its words and the tip are the
  viewer's (`it.dn.card`, `it.dn.text`, `it.dn.tip`, no longer `it.look.card` ...); what a card says for a while and a
  link asked for are the viewer's (`it.dn.said`, `it.dn.armed`, no longer the maps `DN.said`, `DN.armed`); a hand's link
  asked for keeps its viewer's id and the node (`c.dnGo`, `c.dnGoI`) in place of the string `id:i` (a viewer let go before
  the trigger comes up is not held, and opens nothing). A hit is plain fields
  `{ id, i, part, dist, point }` as before (`NETV.of(id)` its viewer). `STUDIO.dnet(id)` keeps every field it had and adds
  `said`; `bench/probes/datanet.js` reads no name that moved.
- **What looks different**: nothing intended. One change of behaviour: asking on a second network's card link lets the
  first card's asking go and draws that card again at once (before, its words still said *press again* until something
  drew it again, though its press no longer opened).
- **Tests**: `tools/nets/test.mjs` (NETVS in Node: the clamps, hints, show, the controls and every press; NETV in Chromium
  through stub hooks: stages, pick, press, the card drawn once and never for a move, cross, link, release, tip, a hand's
  pick held 100 ms); the smoke blocks `studio datanet` and `studio dnetconv` and collab's `--datanet` round unchanged
  apart from the moved fields. Untested on a headset: the memes and `datanet` plans' frame times against NA's.

### Data networks (V2): outside editing

- **Why** (V2, 8 December 2026; `docs/plan-2026-12-08.md`, V2; the owner: a data network is mostly used with editing off):
  with editing off anyone, a visitor (`&visit`) too, may move it and change its view unless the record keeps either to
  editing, and its node card stands in one shared place anyone moves. `FORMAT` networks-75. *Anyone* is the default, so
  every data network saved before v339 (no `grab` or `view` in its record) is movable and its view changeable by anyone
  from v339 on: set *Only while editing* on its card where that is not wanted (the release's notes say so).
- **The record** gains `grab: 'edit'` and `view: 'edit'` (only editing moves it, only editing changes its view; absent or
  null: anyone, the default, and never stored as null; anything else makes the record bad, as a bad width does) and `card`,
  its node card's place (`NETVS.pose`: `{ p, q, ts, h }`, `p` in the items' frame (`GL.items`, grouped or not: a group
  parents no holder, its members' places are the items' frame's too) to the millimetre and within 1 km, `q` normalised to
  4 decimals, `ts` the room's clock, `h: 1` only while held; absent: beside the network; a bad one makes the record bad).
  Nothing reads `h`: a hold whose device went away before letting go leaves `h: 1` in the room until the next move or
  *Back*, and a layout drops it as it is saved or read (`layoutOut`, `readLayout`). A copy takes no card place (Duplicate,
  a group's Duplicate, a prefab saved or placed: its card beside the copy); the card's place is not a prefab's content
  (`PREF.content`), and a linked copy keeps its own through a new version (`pfRebuild`). The pane while editing has *Who can
  move it* and *Who can change its view* (*Only while editing* / *Anyone*; `i:dnGrab`, `i:dnView`, one Undo step each),
  and, while the card stands away, *Its card: where it was left* with *Back beside the network* (`dnBack`).
- **Moving it** (`visitMove`: a data network is anyone's unless `grab: 'edit'`, never while the story or the item is
  locked). A headset's grip on a node, or anywhere in its box (`visitPick(ray, true)`: its unseen box for a hand), carries
  it as an item anyone may move (turned with the hand about the vertical only, even with *Moving freely* on, as a cube:
  `carryItem`'s `tilts` leaves out a network carried with editing off, so the sticks only spin it; never sized; written
  ten times a second and as it is let go, no Undo step); its own box never stands in front of its nodes and card for the
  ray (`xrPoint`). On a page (`dnetDown`, `DNDRAG`): a press on a node waits; let go under 2 px it is a click (the node
  selected, Shift as a Shift-click), from 8 px the network moves along the floor on the level where it was taken (the
  pointer's offset kept), written as a headset's; between, nothing. So a drag that starts on a node moves the network,
  and in a dense network the nodes cover most of its box: to turn the view, start the drag on its empty space or beside
  it (a drag there orbits as before). A second finger down while a node is pressed and the network not yet moving lets
  that press go (no click) and both fingers are the canvas's, a pinch (`dnetYield`, `bindCanvas`); once the network
  moves, a second finger does nothing until it is let go.
- **Its view with editing off** (`dnViewAny`, `dnViewAct`): while anyone may change it, the card's pane shows *Its view, for
  everyone here* and the view's rows from `NETVS.controls` (look, sizes and brightness, layout, links, size, colour and
  names by a column, kinds, hubs, layers, the map's labels); `itemAct` lets exactly those acts through with editing off
  (`DN_VIEW_ACTS`), each a change of the record for everyone and one Undo step, as an editor's. Never its data folder,
  *Selection for*, its width, Turn, Upload or the conversion (the `&visit` rule). With `view: 'edit'` the rows are not
  there and the acts are refused; a line says so.
- **The shared card** (NETV's `card: { shared: true, move, can }`): the card's top band (a strip in the network's colour,
  the cross at its right end) is taken by a grip (a headset's grip anywhere on the card carries it, upright, its offset
  from the hand kept) or a page's drag (in the plane facing the view through where it was taken); it is left where it is
  let go, kept through new selections, and written as the record's `card` (`dnCardMove`, `setRec`, no Undo step: `h: 1`
  ten times a second while held, then without `h`). *Back* beside the cross (shown only while it stands away) puts it
  beside the network again, for everyone (`dnBack`). Neither a move nor Back draws its canvases again (`cardDraws`). An Undo
  of anything else never takes the card's place back (`undoList` keeps its current `card`), but for an Undo of *Move the
  scene to this circle*, which moved the card with its network and takes it back with it (as it was, or, moved by hand
  since, back through the circle: `circleBack`; row SM, "Placement in a headset"); a locked story refuses moves. An Undo that puts a deleted data network back gives it no card (kept as it is: the records bullet, "Kept as it was").
- **The card of your own** (NETV's, `NETV.own()`): the node this device pressed last, its name, values and picture (one
  request with the shared card's of the same node), in the headset's menu as the page *Card* (`HOST.menuPage`, also a
  row of a room's limited menu: `docs/agents/shared-rooms.md`, "The menu: pages a story adds") with *Show it here* (its
  node selected, for everyone as a press would) and *Forget it*, and on a page as a small panel at the lower left
  (`.netv-own`: a 64-pixel picture, its name and values, *Show it here*, a cross that forgets it; hidden in a headset
  session). Per device only: never in the record, the room, `state()` or Undo, and dropped on a scene change.
- **Tests**: `STUDIO.dnet(id)` adds `gates` (`grab`, `view`, `edit`), `cardPose`, `cardHeld`, `cardAt`, `mine` (the card
  of your own), `ownEl`, `drag`; smoke's `studio datanet` block (a visitor's gates and view rows, a 1 px click, a 4 px
  press, a 60 px drag, a pinch begun on a node (two touches: zoomed, nothing moved or selected), the card's band drag
  and Back, Undo keeping the card, *Only while editing* refusing both, the card of your own and its panel; the gates'
  and card's bad values making the record bad, a layout read dropping `h`; the network's card pressed under Items with
  editing off and a view row's buttons clicked, *Back beside the network* clicked on its pane; Duplicate and a group's
  Duplicate giving the copies no card place; in the pretend headset the card gripped and carried, a node's grip carrying
  the network, the page *Card* on the full and limited menus, the limited menu within the panel's height with its Close
  row); collab's `--datanet` (a page with editing off carries the network, changes its view and carries the card to a
  shared place, each reaching the others; Back from another page; *Only while editing* refusing the view; the card of
  your own staying on its device); `tools/nets/test.mjs` (NETV's shared card, its gates, the card of your own and its
  menu page). Untested on a headset: the grip on the card and the network, the menu's page *Card*, the frame times with
  the card moved.

### Data networks (V1b): every move the viewer makes told to the walk

- **The lost touch** (V1b, 8 December 2026; `docs/plan-2026-12-08.md`): the meme plan's hubs-off glide on v337 (job
  20261208-210336-htmx, step 36) said *a move no mover touched, found by the sweep: Group (w Memes)*. The mover was NETD's
  glide end: in the frame a glide ends, `update` places the nodes where they glided to (`place(to, to, 0)`, under the
  group) and ends the glide, so `gliding()` is already false when the viewer asks after `update`, and its touch, *while
  it glides*, skipped that last move (v336's `dnetsStep` had the same line: the miss is as old as the glides). A labels'
  page made in `update` (`LABELD`'s `prep`: a new mesh under the group, as after *Node size* or *Names*) was a second one.
  Headless (the test scene `datanet` in the pretend headset, `STUDIO.bench.stale().roots`): a miss at each of three
  layouts' glide ends on v336 and on v339 and one after node size x4 (the tree under the holder before and after: a new
  `labels:page0`); with the fix none through every layout, the node, picture and link sizes and brightness, hubs, layers,
  kinds, a selection and names. The bench says it only now and then: the sweep says a name once (`ROOT.warned`), and a
  job's warnings are those met inside a measured stretch (in htmx the glide ended about 40 ms into measure 36's).
- **The fix**: NETD counts what it moves or adds under its group (`moved()`: the fit's place each frame of a glide and in
  its last, the thick links made or dropped, a labels' page made; not `prep`'s stand-in thick band, made and let go in one
  call and never walked), and `NETV`'s `step` touches the holder whenever that count changed since its last frame
  (`v.mvN`) in place of while `gliding()`. Nothing drawn changes. What else NETD changes under its group after it is made
  (the selection's ribbons, the lit neighbours, the marks, the sharp pictures, the labels' order and places) changes
  visibility, draw ranges and attributes only, never a node's place, parent or a new node, which is all the sweep finds
  (`wkMoved`, `walkNode` in `tools/studio/engine/e2_scene.js`); the card and the tip are roots of their own, told by `chk`
  and `touch` where they move. `tools/nets/test.mjs` proves it on the code before: on v339 the glide's last frame is
  `[false, 0]` (gliding over, the holder not touched) and three labels' pages made in update are told none.
- **The top look's frame time** (the same row, finding 1; open: explained, not yet measured): the meme plan's *memes look
  at the top* (step 136, 10.74 ms on v336, 13.57 and 13.54 ms on v337, 13.59 ms on v339 as step 144) is not NETV's
  drawing as far as a page can show: the top look on the test scene in a pretend headset draws the same 8 calls
  (programs, counts, state, uniforms, textures) on v336 and now, the pictures byte for byte. Headless shows no fill cost,
  so this alone does not rule a fill difference out. What the jobs show instead is the scene's place: part 26 (v336,
  20261208-201155-m70l) has the headset at -0.45 m, the scene's root 4.04 m under the head and the network's ball 3.26 m
  from it (the near view's line); every job since the v337 reload (20261208-210336-htmx, 20261208-212235-yt5b,
  20261208-222645-h5gr) 0 m, 3.59 (3.58) m and 2.94 (2.93) m, all on the same page (zxtw6v8v). Why: the bench's fixed view
  answers three.js from an offset space for the head, the hands and the joints only (`index.html`, `dress`: `getPose`
  takes the offset space only for `moves(space)`), while the studio's floor is read in the session's own space
  (`xrFloorRead`, `tools/engine/e5_xr.js`, called from `tools/studio/engine/e8_xr.js` `xrBegin`), so how high the scene
  stands under the head depends on where the session's own origin was when it began (0.45 m here, exactly the lay's
  change). The network 3.26 / 2.94 = 1.11 times nearer is about 1.23 times the nodes' and pictures' area (the thick links,
  a fixed width in pixels, 1.11 times longer); the frame went 1.26 times longer at GPU 98 %, and the job's GPU-busy rows
  (adb `vrapi`, the same GPU level 2) rose with it in the rows held at 120 Hz: the look as made (step 98) 62 to 64 %, node x4
  (102 to 104) 68-70 to 73-74 %, pictures x4 (108 to 110) 68-70 to 73-75 %. The confirming plan is `bench/plans/memes-top.json` (`node tools/bench/bench.mjs
  run memes-top --hs q3x`, a relay with `--bench-scripts`): the top look measured as placed, then with the fixed view's
  head moved (`HOST.xr.benchShift`) until the scene's root is 3.59 m and then 4.04 m under it (each script step's `under`
  says how far it was before). If the 4.04 m row reads about 10.7 ms and the 3.59 m row about 13.5 ms, the height is the
  cause and what is left is the fixed view's floor, not NETV; if both read about 13.5 ms, V1 adds GPU work and the search
  goes on. Not changed here: a fixed view that also fixes the studio's floor moves every studio baseline (the owner's or the
  main conversation's call); until the plan had run, step 136 (144 since v339) was not called fixed (it has run and the floor is fixed: the next bullet, v346).
- **The bench's fixed floor** (plan row V1c, 9 December 2026): the plan ran on q3u (job `20261209-002027-rkml`, v344): the
  top look as placed, the scene's root 4.24 m under the head there, 8.85 ms; moved to 3.59 m, 13.24 ms; to 4.04 m,
  10.51 ms (adb's rows: GPU busy 97 to 98 % in all three, 113, 80 and 92 frames a second). The height is the cause,
  not NETV. So while the bench's fixed
  view holds (`HOST.xr.benchViewOn()`), the shared part `xrFloorRead` (`tools/engine/e5_xr.js`) gives `XR.floorY` = 0:
  the fixed view's own floor, 1.6 m under the head it places, whichever headset and however it lies, and whatever the
  rig's height (*no floor known* stands the scene `XR_EYE` under the rig: the same 1.6 m only while the rig is at the
  head); the real floor is still read beside it (`XR.floorReal`) and comes back on the next frame once the view is let
  go (the job's end, `view: 'asis'`). `xrPlaceLife` places the scene every frame, so nothing is
  cached; outside bench mode nothing changes. A job's View line reads *the scene 1.6 m away, bearing 0, elevation -90
  degrees* for a studio scene. Every studio baseline on the bench moves once with it (the memes, datanet and memes-top
  plans, `bliss-xp` in the dev, after and ghost plans, studio-edit): taken again on q3x after the release; the scene now
  stands at 1.6 m, nearer than any height measured before, so the top look may cost more than 13.24 ms
  (`tools/bench/SPEC.md` 15; the test `node tools/bench/test.mjs --only floor`).

### Data networks (V3): small networks as spheres

- **What changed** (V3, 9 December 2026; the owner: small networks as "Real spheres"; `tools/engine/SPEC.md`, "Network
  stories (V3)"; `tools/nets/SPEC.md`, "The balls"). The studio makes its viewers with no `balls`, so NETV draws a pack of
  at most `DRAW.netBalls` (2,000) nodes in the discs look as real spheres (one instanced draw, lit, opaque; 320 triangles a
  sphere up to 500 nodes, 80 past them), and of at most `DRAW.netBallsMax` (10,000) where the pack's hints say `nodeBalls`
  (`config.json`'s preset, as the other hints: `tools/nets/SPEC.md`, "The studio's hints"). Both test sets are small: the
  test scene `datanet`'s 2,000-node pack (in the pictures look as saved: pictures, as before; *Spheres* when switched)
  and its 300-node tables (`originals/small`, discs before, spheres now). The pictures and glow looks are as before; a
  larger pack's discs are as before.
- **Hit, hover and select** are the points' (the same pick grid and ball a node), so pointing, the tip, a press, the card,
  the ribbons and the hover mark behave as with discs; a sphere is never capped at the chip's largest point, so the note
  *Near you a node stops growing at N pixels* is not shown while spheres are drawn.
- **The pane**: the look's middle button says *Spheres* for such a network (`NETVS.controls`' `c.balls`, the studio's
  `dnetBlocks` passing the viewer's `balls`), and *A small network: its N nodes drawn as spheres.* while they are drawn.
  `STUDIO.dnet(id).stats` says `mode: 'balls'` and `balls: { n, tris, detail }`.
- **Nothing in the record or the room changed** (no FORMAT change): the look is still `discs`; spheres are how a device
  draws a small network's discs.
- **Tests**: smoke `studio datanet` (the looks' step: `discs` is `balls` on the 2,000-node pack; the tables' step: 300
  nodes as spheres, 320 triangles each); `tools/nets/test.mjs` (the spheres against the discs, NETV's choice by count and
  hint). On the headset: `bench/plans/netballs.json` (the test scene's pack in the discs look as a scene of its own,
  `netballs`: pushed first with `tools/studio/push.mjs`; fixed, near, a pick and a selection, a glide, spheres x4, budget;
  run since: job `20261209-035743-wn0f` on q3x, v348, 8.33 to 8.37 ms in every row, as pictures and points, with fewer calls: `docs/headset-runs-2026-12-08.md` part 41; compare with `bench/plans/datanet.json`'s pictures of the same 2,000 nodes).

## Shapes, locks, goggles and behaviours

### Shapes, empties, locks, the scene's settings and the lobby

- **Shapes, empties, locks, the scene's settings and the lobby** (`docs/history/studio-spec.md`, "Shapes and empties", "Locked in place", "The scene's
  settings", "The lobby"; `engine/e6d_shapes.js`, `LOOKS.shape`, `LOOKS.empty`).
  - A shape (`p.<id>`, `shapes`): `{ name, shape: 'cube' | 'sphere' | 'cylinder' | 'plane', p, q, size, colour, look }`,
    added from the Add pane's *Shapes* row (a 50 cm box or ball, a 50 cm by 1 m cylinder, a 1 m plane, upright, facing
    +z; 1.5 m in front of you on the floor, selected; 200 a scene). `look: 'colour'`: lit in its colour (ten swatches on
    its card, `#rrggbb` lower case), fading as an object does; `'hide'`: drawn into the depth alone (`colorWrite: false`,
    `renderOrder` -1, after the stage's floor and sky, before the items), so the scene's own things behind it are not
    drawn there: in AR the real room shows through it, in VR the stage; a closed shape hides from its outside only, a plane
    both ways; while editing its edges show where it is, opaque (no fill drawn; a ball's three great circles, a
    cylinder's rims and four lines along it, a plane's outline; an unseen fill keeps it pointable from inside and outside;
    a cube hiding it from you: nothing hidden), and every shape has its tag (*Box · 12 ▲ · hides things*, its primitive's
    triangles). It moves, turns (fully) and sizes per axis: the page's arrows (scale in its own frame),
    the grips (turning with the hand while free moving is on), both grips (every side alike), a cube's corners; its card:
    *Shape*, *Look: Colour / Hides things*, *Colour*, size 10 cm a press per side and ×0.5 to ×2, *Turn 90°*, *On the
    floor* (its exact lowest point: a ball's and a cylinder's as turned). A trigger cube shows or hides it, a group holds
    it, a sound follows it (its place and turn; its offsets not scaled with its size).
  - An empty (`e.<id>`, `empties`): `{ name, p, q }`, a point with a turn, drawn only while editing (a small axis cross,
    x red, y green, z blue, over everything, a ball in its colour, its name; an unseen ball for the pointer); added from
    the Add pane (1.2 m up; 100 a scene). A sound follows it as it follows an object (*Follow an object...* lists objects,
    shapes and empties; the pointer on one picks it), heard only while the empty is shown for you (a cube may hide it).
    Its card: where it is, the sounds that follow it, *Turn 90°*. Moved and turned (not sized), in groups and cube lists.
  - *Lock in place* (`locked: true` on any item's or group's record, kept only when set; *Lock in place* / *🔒 Unlock* at
    the top of every card, right under its heading, page and headset, one Undo step, shared and saved): a locked item does not
    move, turn, size or go, whichever way is tried (its card's buttons greyed and refused, the Delete key, the page's
    arrows not attached, the grips, both grips, a corner and *Hold it* refused with a short buzz and a knock); a group's
    lock holds its members (selected alone too), and a group with a locked member does not move or go and says which; an
    object with a locked cut-out is not deleted (the cut-out moves with it as ever); *Ungroup* is refused only by the
    group's own lock. The card's top says what holds it (*Refused:* in red for 4 s after a try); labels and the Items pane's
    cards mark it 🔒. A copy (Duplicate, a group's, a placed prefab) is never locked in place (an object's cut-outs stay
    locked on its copy as they were, `cutsLocked`: the owner, 7 December 2026). The room's records and Undo are never refused. Editing a
    locked item's other fields (light, colour, look, clip, its cube lists) is allowed.
  - The scene's settings (`settings`, in `layout.json` and in `state()`, so for everyone at that studio's circle; rows on
    the Scene pane while editing, page and headset, one Undo step each, counted by *Unsaved changes*; a new scene's:
    shown, as each headset has it): *Other circles: Shown / Hidden*, *Real world hides the scene: As each headset has
    it / Always / Never* and *Floor grid: Shown / Hidden* (v156; the owner, 16 November 2026: "add an option to hide the
    blue studio floor grid for a studio scene": `grid: 'hidden'`, written only when hidden; the stage's blue 1 m grid and
    origin mark not drawn, its floor and sky kept; FORMAT networks-50). A camera (camera mode, the desktop preview camera)
    shows no editing look (v156; the owner: "looks like edit mode is on in the desktop cam view in a studio scene"):
    `editOn()` is false while `HOST.collab.cameraMode()`, whatever this device's Edit. The studio tells the shell each time what it wants changes (`settingsStep`, every frame,
    guarded: `HOST.collab.hideOthers(true)` while this device is at this studio's station with the other circles hidden,
    `false` otherwise; `HOST.occlusion.scene(null | 'depth' | 'off')` while the scene shows here, `null` otherwise; *Always* is the live
    depth alone since v195, as the shell's default, the room scan left out because it hid badly (the owner, 24 November
    2026); `'both'` until then, and the shell still takes `'both'` when asked by name), and both
    back (`false`, `null`) as it goes (`dispose`); away from the station, on the Stories screen or for another scene (a
    new scene's settings) they are off. The shell draws or hides the circles and does the occlusion (the shell's lane:
    real-world occlusion is on by default for every headset in AR).
  - The lobby: the studio's returned object has `lobby()`, which the shell calls as this headset walks into the room's
    *Back to the lobby* circle: this device forgets what it has seen (as *Reset what I have seen*, and more: every item
    starts again from its beginning the next time it is shown: a `shown` animation or sound, a sound that plays once);
    nothing is written to the room. Away from its station (the lobby, before any circle) nothing of the scene is shown for
    that device (`triggerStep`), so it all starts afresh on its return.
  - What the shell reads: the returned object declares `info` (`v: 1`) and `openStories` by hand in `e10_app.js`, as the
    engine's `storyReturn` part does (`shell.md`, "What the shell reads of a story"); its room facts are `STORY_EXTRA`'s
    `room` (`shell.md`, "Pages that are not stories: the contract").
  - Busy: the returned object also has `busy()` (`studioBusy`, `e7b_upload.js`: an upload or a conversion here, a
    recording, a lighter model's or a new texture's save under way), which the room asks before it reloads the page for a
    room update and waits on (30 s at most; `docs/agents/shared-rooms.md`, the room reload). No story has it. Since the
    small faults (plan row MR, row 6); before, the room read the studio's variable names through `peek`.
  - FORMAT networks-34. Untested on a headset: how a shape that hides things looks against the real room in AR (its edges,
    the depth's precision against the room's occlusion), the empty's cross in a headset, the lock's buzz, the circles
    hidden at a studio's circle and the occlusion setting with the shell's real-world occlusion, the lobby hook as a
    headset walks into the lobby.

### VR goggles

- **VR goggles** (v197, FORMAT `networks-56`; `engine/e6z_goggles.js`, the shell's game in `flight.js`: "VR goggles" in
  `docs/agents/shell.md`). A shape of kind `goggles` (`{ name, shape: 'goggles', p, q, size, colour, look, ... }`, the
  shapes' record, limits and card; 18 by 9 by 10 cm; our own low-poly pair made in code, `looks.js` `gogglesGeo`, its
  parts in their own vertex colours times the shape's colour), added from the Add pane's *VR goggles* row 1 m up in front
  of you; its card says how to wear them instead of the *Shape* row (goggles stay goggles; the four primitives are
  `SHAPE_PRIMS`). Placed, moved, sized, locked, grouped and pressed while editing as any shape (an older device took the
  record as bad: hence the FORMAT). In a headset with editing off (`wearable`: shown to you, the scene's own; a locked
  pair too, since nothing moves), the ray finds them as it finds what anyone may move, and the grip carries them in this
  hand alone (`c.grab.wear`: never written, nobody else sees them move; their own lock does not refuse it, a shared room's grip lock at a locked story still does); within the
  shell's `WEAR.on` (0.2 m) of the head they go on (`HOST.flight.wear({ owner: 'studio', id })`) and are back where they
  stand at once (`gogBack`); let go anywhere else, back there too. Refused by the shell (camera mode, a phone, no right controller: `whyNot`, asked first, v198) they stay in the hand, said once a carry. While the game is drawn here (`gogHide`): the scene
  (`GL.world`) and the studio's panels hidden for you, not unloaded; nothing of the studio pointable (`xrPoint`); its
  sticks move nothing (`stickMove`); the shell told to hide the other circles and to apply no real-world occlusion
  (`settingsStep`: `hideOthers(true)`, `occlusion.scene('off')`; back as they were once it is not drawn). Taken off here
  when the goggles go from the scene, editing is turned on, or the studio goes (`dispose`); the rest is the shell's. A
  scene with goggles loads `flight.js` (`gogStep`, once); a grip on them fetches the cell's data (`gogTaken`). Wearing is
  each person's own: never in `state()` or `layout.json`. `STUDIO.goggles()`; `node tools/smoke.mjs --only goggles`.
  Untested on a headset: the grab to the face, the gesture off, the game itself (see the shell's section).
- **Goggles naming an extra** (v373, FORMAT `networks-80`; the owner, 17 December 2026: the goggles start "any game they
  name"). The record's optional `game`: an extra's key (`extras/<key>/`, the shell's slot `HOST.extras`: "Extras" in
  `docs/agents/shell.md`), kept only on goggles and only when set (absent, or `'flight'`: the shell's flight as before; a
  bad key, or `game` on another shape, makes the record bad: an older device takes such goggles as bad, hence the FORMAT).
  The card's *They start* row offers *The flight* and every extra listed on this device by its title (`gogBlocks`,
  `HOST.extras.list()`; the act `i:game`, one Undo step), and the line above says what they start; goggles naming an
  extra not on this device show it as *<key> (not here)* with a line saying they start nothing here. In a headset, brought
  to the face (the same 0.2 m), they start it (`HOST.extras.start(key, 'goggles')`, fetched first if it is not here) and
  are back where they stand at once; refused (not on this device, a newer version needed, presenter mode, another holding
  the controllers) the shell's notice says why once a carry and they stay in the hand. A scene whose goggles all name an
  extra does not load `flight.js`. What the extra then does is its own (the spaceships launch). Tests: the goggles block's
  *a pair naming an extra* step. Untested on a headset: the start at the face.

### Behaviours

- **Behaviours** (the owner's rule: a behaviour reacts to one headset at a time, the nearest or the first to come
  close, shared alike on every headset; `docs/history/studio-spec.md`, "Behaviours"; `engine/e6g_behave.js`). An object, a shape or an empty may have a
  `behaviour` in its record, with only its kind's fields: `look` `{ who, range }` (its front, `+z` as placed, turns to the
  person about the vertical through its middle), `follow` `{ who, range, dist, speed, side }` (comes to about `dist` in front of
  them, at its own height, turned to them; `side` `'behind'`, `'left'` or `'right'` puts it there instead, facing the way they look, so it
  walks with them; in front is no `side` at all; FORMAT networks-39), `avoid` `{ who, range, dist, speed, area }` (keeps `dist` away along the floor,
  within `area` of its place, home once home is `dist + 0.2 m` clear of them) or `item` `{ target, speed, face }` (follows
  another object, shape or empty at the offset they are placed at, where that one is before its motion, `it.pre`, which
  `drawnPose` keeps, a little behind, turning with it as the two are placed), or `wall` (on the room's walls: "Things
  on walls" below). Which way Follow and Follow an item face: `face` `'them'` (its front, `+z` as placed, turned
  about the vertical through its middle to the person, or to the followed item's middle as drawn before its motion; right
  over it, within 5 cm along the floor, it keeps its turn; an item keeps its place where the offset puts it) or `'along'`
  (Follow: the way the person looks; an item: the turn it is placed at with that item, turning with it); absent, the defaults
  older layouts had (Follow in front `'them'`, behind or at a side `'along'`; an item `'along'`), so older layouts and rooms
  look the same; once pressed on the card it is kept, also when the side changes, and written as given; a value other
  than these makes the record bad; look and avoid drop it; FORMAT networks-40. `who` `'nearest'` (another nearer by 0.3 m takes over) or `'first'` (kept until
  `range + 0.5 m` away), `range` 3 m, `dist` 1 m (follow) or 1.5 m (avoid), `speed` 0.6 m/s, `area` 2 m by default, to the
  cm and held at their limits; a bad one makes the record bad. One person at a time among those in a headset at its
  circle (pages never count; outside a room this device's own head, a page's camera in Walk view too), chosen alike on
  every device from the shell's `HOST.collab.heads()` (the heads of the people in a headset at this device's live
  station, its own among them, from presence in room coordinates with the relay's time of each; room
  coordinates are the scene's at a station, no turn needed: "Placement in a headset" below): that person's headset drives it, moving it every frame from its own head
  (exact) and sending its move along the floor and its turn (the quiet effect `beh`, about ten times a second, every item
  it drives in one; once more with an end when it stops), every other device drawing it 120 ms behind those samples
  (the relay's clock), between them; ended or silent for 1 s, nobody in range, it goes home by itself, alike everywhere;
  two drivers at once settled by their claims (`'first'` the earlier arrival, `'nearest'` the newer driver, ties by id).
  `item` needs no driver. It is the pose pipeline's base stage (`POSE.base`, set only while the scene has a behaviour, so
  a scene without one is drawn exactly as before; while one has, every object, shape and empty goes through the
  pipeline), so a path and a motion draw over it and **the record never changes**; as a motion, it goes on while selected
  and rests while held here or paused. Its card (page and headset, before Motion): *Behaviour: None / Look at / Follow / Keep away
  / Follow an item...* (pointing at one, or the card's list), *Reacts to: Nearest / First to come close*, *Notices people
  within*, Follow's *Where: In front / Behind / Left / Right* and *Faces: Them / Where they look* (a line under
  it in words that match), *Stays in front of them at* (*behind them*, *at their left*, *at their right*) or *Keeps away
  by*, *Stays near its place, within*, *Moves at most*, and an item's *Faces: The item / As placed*; one Undo step
  each (a new kind drops `face`; another item to follow keeps it); a group's copy follows its own. `STUDIO.behave(id)`, `BEH.fake` and `BEH.log` for tests. FORMAT networks-35. Known limit: in VR the stick walk moves the scene for one headset alone, so near a boundary the others may choose
  differently for a moment. Untested on a headset: all of it at a real station (being followed, looked at or avoided life
  size, the choice and hand-over between real headsets over Wi-Fi, how smooth 120 ms behind looks, the cost), and how
  Faces feels there (a model walking beside you that turns to look at you, an item turning to look at the one it follows).
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - An item that faces `'them'` turns to its target even while that one stands where it is placed (its record never changes).

### Things on walls

- **Things on walls** (`docs/history/studio-spec.md`, "Things on walls"; `engine/e6o_walls.js`). A behaviour of
  the kind `wall`: `{ kind: 'wall', at: 'direction' }` (on the first wall a ray from the walls' middle meets along its placed
  direction from the scene's origin, its placed middle's x and z; at the origin -z), `{ kind: 'wall', at: 'nearest' }` (the
  walls' point nearest its placed middle) or `{ kind: 'wall', at: 'person', who, range, speed }` (the walls' point nearest
  the person it reacts to, chosen as Follow and Look at choose, alike on every device from the heads, moving along there at
  most `speed` m/s; with nobody back to its `direction` place), each with `gap` (0 to 0.5 m, 3 cm by default, written only
  when not the default). There its back is against the wall (its middle the gap plus its own depth behind its middle off
  the wall, from its box: an object's model's, a shape's, an empty's point), its height its placed middle's held within the
  wall's bottom and top where it fits, its front (`+z` as placed) facing out of the wall into the room, its placed tilt
  kept; it eases there (about 0.4 s, `WALL_EASE`) when the walls change, never jumping. The walls are each headset's own:
  in an AR session whose frame has `detectedPlanes` (`plane-detection` enabled), every vertical plane (`orientation`
  `'vertical'` or labelled a wall; never a door) taken into the scene's frame (`GL.world`'s inverse) as a segment along the
  floor (its polygon's extent), its bottom and top and its normal turned towards the walls' middle (the middle of their box
  along the floor; when that is on a wall's line, as with one wall early in a room scan, a point in the room: the head
  as those walls were read, else the scene's origin, kept while they stay the same, which a ray in an item's direction
  then starts from too), read when the planes change and at most twice a second (once a second besides), as the robots
  read theirs (`wallsXR` from `xrBegin`; gone at the session's end). No walls (VR, a page, no room scan yet): it stays
  where it is placed, its card says so. Nothing is sent and nothing stored but the record: the same record maps onto
  each headset's own room. A base stage of the pose pipeline as the other behaviours are (`behaveBase`, with a height
  `ty` beside `tx`, `tz` and `d`), so a path and a motion draw over it, the record never changes, and it rests at its
  placed pose while held here or paused (its ghost there while editing). Its card: *Behaviour: ... / On a wall*, *Which
  wall: In its direction / Nearest / Follows the person*, *Gap from the wall* (*Less*, *More*), for a person *Reacts
  to*, *Notices people within* and *Moves at most*, and a line on the walls this headset has; one Undo step each.
  `STUDIO.walls(list)` gives pretend walls (`[{ a: [x, z], b: [x, z], y0, y1 }]` in the scene's frame; null the
  headset's own again) for tests. FORMAT `networks-43`. Untested on a headset: real plane detection on a Quest (which
  planes it lists as vertical, how steady their extents are, a multi-room scan), how things on walls look there, a
  person followed along the walls.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - When that middle lies on a wall's line (one wall, or one wall in pieces, early in a room scan; within 10 cm of every wall's line, or 5 cm of one's), a point in the room stands for it: the head as those walls were read (`headPoint`, in the scene's frame), else the scene's origin, kept while the walls stay the same (`WALLS.ref`, so it never walks with the head); with both on a wall's line its normal stays as the plane's pose gave it.
    - A thing on a wall eases there (`WALL_EASE`, 0.15 s: there in about 0.4 s) when the walls change, never jumping each frame.

## Motions, recorded paths and a model's timeline

### Motions

- **Motions** (curves later, the owner's plan; the recorder is "Recorded paths" below; `docs/history/studio-spec.md`,
  "Motions"; `engine/e6e_motion.js`). An object, a shape or an empty may have a `motion` in its record: `spin` (turns about
  the axis through its middle), `wobble` (tilts `amount` degrees, the tilt going round the axis), `bob` (along the axis by
  `amount` metres), `pulse` (grows and shrinks about its middle by `amount`, a share; no axis), `orbit` (round a circle of
  `amount` metres across the axis, its facing kept) or `sway` (swings `amount` degrees each way about the axis); `speed`
  turns or swings a minute (0.1 to 600, negative the other way), `axis` the scene's `'y'` (default), `'x'` or `'z'`,
  `start` `'always'` (on the scene's clock: at a station the room's, `HOST.collab.now()`, so everyone there sees the same
  phase; outside a room since the scene opened) or `'shown'` (from when it was last shown here, per device, as animations
  and sounds started when shown); the kind's own speed and amount when left out, out of range held, a bad one making the
  record bad. One pose pipeline draws it (`drawnPose(it, now, clockS, out)`: the placed pose, or what a behaviour gives
  instead, `POSE.base`; then its recorded path, `POSE.path`, below; then the motion, `motionDelta`, about its middle in
  the scene's frame), written each frame into the holder's matrix (`poseStep`, `matrixAutoUpdate` off while it moves), so
  the model, its unseen box, its labels and a sound following it or one of its bones come along (a pulse grows an
  object's followers' offsets, `motionK`), its cut-outs take the same change (`poseCut`); the holder's place, turn and
  scale stay the placed pose, so **the record never changes**, and a group's members move only by their own. It goes
  on while selected (editing or not: a motion picked on its card shows at once), and rests at its placed pose
  only while this device holds it (`motionRests`, from `restScan`'s list made once a frame: a grip or the sticks, its
  group carried, the page's arrows dragged on it or its group, its path being recorded, a sound or a cut-out on it
  carried, a group holding a sound on it carried), while a cut-out on it or a sound following it is selected here
  (editing: their arrows, box and corners stand on it where it is placed, so a drag of them never jumps; they have no
  ghost of their own) or Pause is on here ("The ghost, Pause and placing what moves" below);
  what is measured against it (attaching a sound, a bone, *Move onto it*, *Stop following*, a group's pivot, box, moves
  and *On the floor*, sizes, a cut-out's frame) is measured at its placed pose (`poseRest` in an action, `atPlaced`
  inside a frame). Its card (page and headset, editing on, not refused by a lock): *Motion: None / Spin / Wobble / Bob /
  Pulse / Orbit / Sway*, *Speed* (*Slower*, *Faster*, *The other way* for a spin and an orbit), *How far* (*Less*,
  *More*), *Axis*, *Starts: Always / When shown*, and a line saying it goes on while selected (a ghost where it is placed)
  and rests while carried; one Undo step each, shared and saved; then *Motions: playing / paused* and *Start again*. `STUDIO.pose(id)` for tests. FORMAT networks-35. Untested on a headset: how the motions look and feel life size, their phase across real headsets at a station,
  the cost of many moving items on a Quest.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - `amount`: 0 to the kind's largest (wobble 60°, sway 90°, bob 10 m, orbit 50 m, pulse 0.9; degrees to 0.1, metres to the mm, a share to 2 decimals; a spin's is 0).
    - `atPlaced`, the holders put at their placed poses for the measure, inside a frame).
    - A motion's sub-line in lists says so (*spins*, *wobbles*...).

### Recorded paths

- **Recorded paths** (`docs/history/studio-spec.md`, "Recorded paths"; `engine/e6f_path.js`). An object, a shape, an empty
  or a sound may have a recorded `path` in its record (a group has none: its members each keep their own and move with
  it, and its card says so; cubes and cut-outs have none, a cut-out going with its object's): `k`, its keys `[t, dx, dy,
  dz, qx, qy, qz, qw]`, `t` seconds from 0 (to the ms, the first 0, strictly increasing, the last at most 120), the pose
  then relative to its placed pose (the place in its placed frame turned but not scaled, to the mm; a turn after its
  placed turn, 4 decimals; a sound only moves), 2 to 600 keys an item and 6,000 a scene (so the station's state, one value
  at the relay, stays well under its 256 KB: a recording that would take the state past 224 KB is refused too); `play`
  `'loop'`, `'once'` (held at its last key) or `'bounce'` (back and forth); `start` `'always'` (the scene's clock: at a
  station the room's, the same moment for everyone there) or `'shown'` (from when it was last shown here); `speed` 0.25 to
  4. A bad one makes the record bad; a layout or a state from the room past the scene's 6,000 keys has the item past them
  dropped (counted) or ignored; a copy (Duplicate, a group's) that would pass them, or the state's 224 KB, is refused in
  words. Drawn by the pose pipeline as `POSE.path` (between keys the place in a straight line and the turn by slerp, then
  a motion on top), so moving or turning the item moves or turns its whole path, its record's place stays where it is
  placed, and what follows it (a sound, its cut-outs) comes along; a sound that follows something moves with that, its own
  path waiting until it follows nothing. Switched to its GLB, an object's keys are turned by the baked turn (`d' = r d`,
  `q' = r q r^-1`, `pathTurned`), so it moves as before. As a motion, it plays on while selected and rests at its placed
  pose while held here or paused (*Start again* restarts it); selected while
  editing it has a timeline under its rows ("A model's timeline" below: its own clock held, for everyone at a circle,
  shown through Pause). **Recording** (this device's own; nothing is written to
  the record or the room while it runs): in a headset *Record its movement* on its card arms it (`XR.rec`, as *Hold it* is
  armed: the two disarm each other, as do another selection, editing off and the session's end); the next grip of either
  hand, on it or anywhere, carries it as usual and records its holder's pose 30 times a second until it is let go (the
  sticks turn it and push it, and that is recorded; neither the left stick nor a second hand sizes it: a path has no size);
  on a page *Record* on its card starts it and *Stop* (or *Cancel*) ends it, the arrows (Move, Turn) and its card's
  buttons moving it meanwhile with their real timing (its size steps and the Size arrows off), the page's whole recording
  one change; selecting something else keeps it as Stop does, editing off cancels it. Then the samples are simplified
  (`pathSimplify`: a key kept wherever leaving it out would move its middle more than 5 mm or turn it more than 1 degree;
  4 mm and 0.9 degrees there, the rest left for rounding), and the path is written into its record with its place as it
  was when the recording began, one change, one Undo step (a *Record again* keeps the old path's play, start and speed);
  a path that plays in a loop is joined first (the loop join, below); it plays at once. Refused in words (`REC_NOTE` on its card): too short, not moved, more than 600 keys once simplified, the
  scene's 6,000, the shared state's 224 KB; a locked item (*Lock in place*) and a sound that follows something cannot be
  recorded; at 120 s (600 s with a relay that takes uploads: "Ten minutes, as a file" below) the recording stops by itself
  and is kept. Its rows (page and headset): *Recorded path: n s, k keys*
  with *Record* / *Record again* (page) or *Record its movement* (headset), *Plays: Loop / Once / Back and forth*, *Starts:
  Always / When shown*, *Speed* (*Slower*, *Faster* through ×0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4) and *Delete recording*,
  one Undo step each; what the loop join did, with *Keep it as recorded*; *Motions: playing / paused* and *Start again*.
  `RECLAST` keeps the last recording's samples and
  `recClock` its clock (the tests set their own). FORMAT networks-35. Untested on a headset: recording with real
  grips and sticks (the pose sampled from a real carry at the headset's frame rate), how a recorded path plays back life
  size, its phase across real headsets at a station, a recording's simplification and its stall on a Quest (a 120 s one
  at 30 samples a second), the cost of many items on paths.
  - **Ten minutes, as a file** (`docs/history/studio-spec.md`, "Ten minutes, as a file"; `engine/e6j_voice.js`).
    With a relay that takes uploads a recording may run up to 600 s (`recCap`, then it stops by itself and is kept;
    without one 120 s). One that fits the record's limits (at most 120 s and 600 keys once simplified) stays in the
    record; a longer one, or one of more than 600 keys (up to 40,000), is kept as a file of the scene,
    `recordings/<the item's name>-<n>.json` (`{ studio: 1, recording: 1, item, len, n, k }`, the keys as a record keeps
    them; the first `n` free, never written over, so Undo can give an older record back with its file; at most 4 MB, the
    relay's rule), uploaded as the converter's GLBs are (`upSend`: through the relay or straight into R2), and the
    record's path is then `{ src, len, n, play, start, speed }`, written once the file is in (one change, one Undo step;
    the item stands where it is placed meanwhile: the change a page's recording ends, the item put back where it began,
    is empty and dropped). A recording of more than 2 minutes of samples is simplified a slice of about 8 ms at a time
    between timer tasks (`recSoon`, `simplifySoon`, `simpStart`/`simpRun`: the same keys as `pathSimplify` at once; the
    card says *Simplifying the recording*), so a headset never stalls on it (measured in headless Chromium: 18,000 jittery
    samples, 43 ms of work at once in 6 slices, the longest 8 ms; the ten-minute test's 18,000 smooth ones in 17 slices,
    the longest 19 ms; untested on a Quest); its upload's share on the card. The device that made it keeps its keys (`PF`, `own`); every other
    device reads the file (`pathK`, `pfLoad`, through `call()`: the password as a header, R2's signed link) once it is
    listed, and again when it changes; until then the item rests where it is placed. The scene's 6,000 keys and the
    shared state's 224 KB count only keys in records (`pathN`). Without a relay that takes uploads a recording that needs
    a file is refused in words (*A recording longer than 2 minutes needs a relay that takes uploads*; more than 600 keys:
    *... a longer one is kept as a file of the scene, which needs a relay that takes uploads*). A GLB switch writes its keys
    turned into a new file first (`pathFileTurned`, `pathFilesTurned`, then `switchToGLB`'s `pmap`); an object whose file
    cannot be turned (no relay that takes uploads, its keys not read within 5 s, the upload refused) is not switched: it
    stays on its original, where it plays as before, and its card (`it.swNote`, page and headset) and the conversion's note
    (`heldWords`) say why, *Switch to the GLB* trying again. *Move the scene to this circle* turns a sound's own path kept
    as a file into a new file the same way first (`sceneToCircleFiles`), or is refused in words, nothing moved. Loop, once, back and forth, speed,
    Start again, the loop join and *Keep it as recorded* work for both kinds. Its card: *Recorded path: 4:12, 3,812 keys,
    kept as a file* and the file's name. FORMAT networks-37 (`src` on a path, `sync` on a sound).
  - **A voice with the movement** (`docs/history/studio-spec.md`, "A voice with the movement"; `engine/e6j_voice.js`).
    *With my voice: on / off* among the recorder's rows (an object's, a shape's and an empty's card, page and headset; this
    device's own, `studioRecVoice`, kept) asks for the microphone as it is turned on (`getUserMedia`, 15 s at most; the
    headset's card says to allow it on the 2D page first: the browser may not show its question inside a session); greyed
    without a relay that takes uploads or `MediaRecorder`. While a recording runs with it on the microphone is recorded
    (`MediaRecorder`, a chunk a second) with a short level meter on the card (an analyser on the shell's context,
    connected to nothing else). Kept with the recording (dropped with one cancelled or refused): made a mono sound as the
    Upload pane makes sounds (up to 20 s a 16-bit WAV at 48 kHz by `monoWav`; longer, the relay's `ffmpeg`'s mono MP3;
    without it as it came), uploaded to `sounds/<the item's name>-voice-<n>`, and placed as a sound item *<item> voice*
    following the recorded item (its *Head* bone when it has one, else its top), `loop: false`, its record's `sync` (the
    item's id), `skip` (the stillness the loop join cut from the path's start less how late the microphone began; negative:
    it starts that much later, its card says so) and `len` (where it ends in the path's own time: its file's end, `dur -
    skip`, at most the path's end, so a voice whose microphone began late is not cut short at its end); the path and the
    sound one change, one Undo step (the files stay). *Record again* with it on writes a new file (the first `n` free, never
    the old one written over) and points that sound at it (one sound per recorded item: `voiceOf`), so Undo gives the old
    file back and no device keeps playing an old copy of a file changed under it. It plays from each start of the path
    (`syncAt`: each loop; once; on the way there with back and forth), on the path's clock, so everyone at a circle hears it
    at the same moment (a decoded voice started 20 ms ahead at where it will be, `start(when, offset, duration)`; a streamed
    one, longer than 20 s, set to its moment as its element can take it, 50 ms ahead to begin with, then kept there:
    `syncStream` compares its element with the path's clock about twice a second and sets it again when it is more than 80
    ms off, ahead by how late its last setting came in, `S.lag`); either at its level at once at each start (not faded in);
    at a path speed other than ×1 at its own pace from each start (its card says so). The recording deleted (or its item gone), it plays as a sound of its own, its card saying *no longer synced*.
    A group's copy of a voice plays with its item's copy. `STUDIO.voice(id)` (a streamed one's element, drift and settings
    too), `STUDIO.pf(src)` and `SIMP.last` for tests. Untested: the microphone in a Quest session, how a voice sounds
    following a model there, a voice over 20 s through a real relay's `ffmpeg`, a streamed voice kept on the path's clock
    in Quest Browser (its element's seeking) and across real headsets, Safari's `MediaRecorder`.
  - **Stays on the floor** (`docs/history/studio-spec.md`, "Stays
    on the floor"; `engine/e6f_path.js`: `FLOOR`, `recDown`, `recFloor`, `floorRows`). *Stays on the floor: on / off*
    among the recorder's rows (an object's, a shape's, an empty's and a sound's card, page and headset; this device's own,
    `studioRecFloor` in `localStorage`, off by default; a line under it says what it does). A recording begun with it on
    sets an object or a shape down first, its lowest point on the floor (`y = 0` in the scene's frame, as *On the floor*
    measures it: `objBox`, `shapeBox`), and that is where it begins (its ghost there) and the place written with its path;
    then every frame, before it is sampled and drawn (`recFloor`, first in `recSample`, so after a headset's carry and its
    sticks; on a page also as the arrows move it, before `tcRead`), its height stays and its turn keeps only its turn about
    the vertical since it began (a swing-twist split about the scene's `y` axis: `q = twist q0`), so it slides along the
    floor and turns about the vertical, the side that was lowest kept on the floor. An empty keeps its height and turns
    only about the vertical; a sound keeps its height; an object whose model is not in yet keeps its height. On a page the
    arrows lose their up arrow and tilting rings while it records so, and *Stand up* is refused and greyed. Its keys hold to
    it (to a record's rounding), nothing new in the record (no `FORMAT` change); the loop join, simplifying, the voice, ten
    minutes as a file and *Record again* work as before. Cancelled or refused, it goes back where it was before it was set
    down (nothing to undo); kept, one change, one Undo step, as ever (one kept later by `recKeep` writes the set-down place
    with its path). Untested on a headset: how carrying something that stays on the floor feels (the hand lifting it while
    it slides below), recording so with real grips and sticks, how a grounded path plays back life size on a real floor.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - *With my voice* (see *A voice with the movement*): a refusal or no answer is said on the card (*The microphone was refused: allow it for this page...*; in a headset *No answer about the microphone: in a headset the browser may not show its question...*); the headset's card always says to turn it on on the 2D page first, before entering VR (untested on a Quest).
    - From Record to Stop is one change (the arrows' drags and the card's presses inside it).
    - **Kept** (`recKeep`, `voiceKeep`): only with a recording that is kept; cancelled or refused, what came is let go.
    - **The page's arrows** while it records on the floor (`tcAttach`): Move without its up arrow (and the planes that hold it), Turn with the vertical ring only and in the scene's frame.

### The ghost, Pause and placing what moves

- **The ghost, Pause and placing what moves** (`docs/history/studio-spec.md`, "The ghost, Pause
  and placing what moves"; `engine/e6h_ghost.js`). An item with a motion, a recorded path or a behaviour goes on while it
  is selected. While a selected item (or a selected group's member) is drawn more than 1 cm or 1 degree from its placed
  pose (`ghostFar`, from `it.mX`; and for 0.6 s after, so a spin through its place does not blink it), and every item
  that moves while editing, selected or not (the owner's rule: ghosts always visible for animated things in edit mode;
  at most `GHOST.build`, 4, new ones a frame; none once it rests, none with editing off), and a model its own clip
  moves while editing, the whole time its clip plays, selected or not (`clipMoves`; its parts taken in their rest pose
  and put back as they were, never through the mixer: with its clip standing still three.js's mixer writes nothing
  back and would leave the model in its rest pose; its holder never leaves its placed pose, so the page's arrows stand on the item there), its ghost stands there (`GH`, `ghostStep` at the end of `itemsStep`): an object's model copied with its geometry shared and one
  opaque light grey material (Lambert, depth written, pushed a hair back by `polygonOffset` so the
  item wins where the two meet, a mesh without normals flat-shaded; a skinned mesh as a plain one, its rest pose), a
  shape's shape, an empty's cross and dot, a sound's speaker, all opaque; a model of more than 100,000 triangles
  (`GHOST.tris`), a model its own clip moves (its ghost would stand where it is drawn; the owner: an outline box, no
  transparent walls) and a model a cube hides from you only its unseen box's edges, opaque
  lines (`ghostLine`; no clip ghost at all for a hidden one: its own edges stand there);
  built once per selection and freed when it changes (its materials disposed, never the shared geometry). The ghost is
  pointed at as the item (its unseen box among `pickables`, `userData.ghost`): the trigger selects the item, the grip on
  the ghost (or on the item where it is drawn) carries it from its placed pose, and let go it moves on from there. On a
  page the arrows stand on the ghost: `TransformControls` hold a stand-in, `TCP`, at the placed pose while the item is
  drawn moving (`tcTarget`, `tcProxy`, `tcStep`; never switched during a drag), each change going into the holder's
  place, turn and scale and then `tcRead`, as a drag of the item would; the item rests there while dragged (it is
  carried). A cut-out made where a click met a moving model goes on that part of it (`cutRay` keeps the ray in the model's
  own frame as drawn then, or as placed for a ghost; `cutAt` casts it onto the model at its placed pose). **Pause**
  (`MPAUSE`, `pauseSet`; this device's own, never in `state()`, never saved, off as soon as editing is off, never for a
  visitor): *Motions: playing / paused* on the Scene pane while editing and on the card of anything that moves (a motion,
  a path, a behaviour, a model's animation that plays), P on a page; every item at its placed pose (a behaviour this
  device drives given up, its last sample saying so), the models' animations holding their frame (`animStep` sets no
  time), sounds playing on; played again, everything goes on by its clock. *Start again* (this device's, no change
  recorded) on the card of an item whose path or motion starts *When shown* or whose path plays *Once*: its *shown* clock
  from now (`it.shownAt`), a path that plays once played once more (`it.again`). **The recording's ghost and the loop join**: while a path is recorded
  its ghost stands at the start pose (`REC.p0`, `REC.q0`, `REC.s0`) the whole time; once the item has been more than 15
  cm (its middle) or 30 degrees away (`REC.away`), coming back within 5 cm and 10 degrees lights it (greenish white) with
  a soft tick at the ghost (`hover`, forced) and a gentle pulse on the carrying controller (`buzz(c, 0.1, 25)`)
  (`recGhost`); let go or *Stop* while it is lit puts the end exactly on the start. A path that plays *Loop* (a new one's;
  *Record again* keeps the old play) is joined (`pathJoin`): its still start (until it has moved more than 1 cm or 1
  degree) and still end (after it last moved that far) cut, then, with its end within 15 cm and 20 degrees of its start,
  its last 0.5 s (a quarter of it under 2 s) bent onto its start (its place along a cubic Hermite to the start's place and
  the speed of its first 0.1 s, its turn by a smoothstep-weighted correction), its last key its first's pose; then
  simplified. Its card (`REC_NOTE.join`, while `RECLAST` holds the recording): *Loop closed: its end met its start (6 cm,
  4° apart; 0.4 s of stillness cut)* with *Keep it as recorded* (the raw samples simplified, one Undo step), or *Its end is
  40 cm from its start, so it jumps back each loop: record again and end at the ghost to close it.* Nothing new in the
  record or `state()`: no `FORMAT` change. `STUDIO.ghost(id)` for tests. Untested on a headset: how the ghost reads life
  size and over a real room, carrying an item by its ghost with real controllers, finding the ghost by hand while
  recording, the tick and the pulse on a real controller, how a joined loop looks there, Pause from the headset's panel.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Resting (Pause, a recording) the arrows are on the item itself again.

### A model's timeline

- **A model's timeline** (the owner's rules: play and pause for everyone in the circle, pause and scrubbing temporary;
  `engine/e6m_anim.js`, `docs/history/studio-spec.md` "A model's timeline"). Two timelines, each with
  a hold of its own (its channel: `clip` or `path`): an object whose clip plays (Loop or Once), selected while editing,
  under its Animation rows; and an object, a shape, an empty or a sound with a recorded path (in its record or kept
  as a file), selected while editing and not being recorded, under its Recorded path rows. What a path's holds is its own
  clock (the item's time `POSE.path` reads, before its speed, Loop, Once or Back and forth: `pathT`, `pathTime`), so its
  range is one cycle of what is seen (its length at its speed, twice that for Back and forth; `pathCycle`). Each shows
  (page and headset) *Pause* / *Play*, *Start*, *−1 s*, *+1 s* (round a Loop, held at the ends of Once), *The scene's
  clock*; on a page *Timeline: t s of d s* and a slider in tenths (`stuRangeAnim`, `stuRangePath`; acts `an:*` and `ap:*`),
  in a headset *Timeline (d s): playing / held, paused...* and under it a bar (a block `{ bar: { id, ch } }`,
  `drawBar` in `engine/e9_panels.js`: a track the card's width, the part played filled, cyan, amber while held paused, the
  playhead ringed while held with its time over it, ticks at whole seconds up to 30 s (tenths up to 3 s), its ends' times
  under it), pointed at and pressed or dragged with the trigger (its region's `drag`, as the foot panel's track): held
  there, paused, for everyone at the circle (`animScrub`), and let go it stays held there. While the card is not drawn
  again the bar moves on its own strip at most ten times a second (`barsTick`: drawn on a small canvas of its own, put on
  the card's and sent to the texture alone, `panelPatch`, texSubImage2D and its mipmaps, about 400 KB, not the card's 4.9
  MB; no WebGL2: the whole card), so the card's signature (`animSig(true)`) holds only who holds what. A press holds it
  here (`ANIM.mine`, the clip's; `ANIM.mineP`, the path's: its time at a moment of the clock, playing or not) and, at a
  station, everyone at the circle draws the same moment: a quiet effect of the studio's, `anim` (`{ at, a: [id, t, p] }`,
  `c: 'p'` for a path's, four times a second and at once on each press, `{ at, a: [id], end: 1 }` at the end; a slider
  or a bar moving is told four times a second), the relay's clock as at; a word that says what the hold kept says
  already (the same holder, the same moment within 30 ms) only keeps it fresh; nothing stored or saved, no record change,
  no Undo step, no `FORMAT` change. It lets go, back to the scene's clock (or from when shown) for everyone, when the item
  is no longer selected here, editing goes off, its clip stops or changes (a path deleted, recorded again, its play, start
  or speed changed, a recording starting), or *The scene's clock* is pressed; a device that hears nothing for 1.2 s lets
  go by itself; two holding one at once, the latest word wins on the others. A hold shows through Pause: a held
  path is drawn at its held moment over its placed pose, no motion or behaviour (`pathHeld` in `drawnPose`; carried, it
  rests as ever). A voice recorded with the path (`syncAt`) follows its hold: silent while held paused, from the held
  moment while held playing (each hold a pass of its own: a decoded voice starts again there, a streamed one is set
  there), on the path's clock again once let go. The page's card follows each timeline every frame without drawing the
  pane again (`animCardStep`), and a slider being moved holds the pane still until let go. On a headset's card the rows
  push Place and Size a little down (scroll to them). `animState()` (`{ mine, mineP, heard }`), `animSet(it, t, p,
  quiet, ch)`, `animBar(ch)` and `XR.main.patched` for tests. Untested on a headset: how the bar reads and drags on a
  Quest (its strip sent alone, its mipmaps), how in step a held frame looks for several people at a circle, a held voice
  in Quest Browser.

### As it moves: clip by distance

- **As it moves: clip by distance** (v164, FORMAT networks-53; the owner, 18 November 2026: "would also need feet solver
  for npcs that move around?", and clip by distance first, foot locking maybe later; `docs/history/studio-spec.md` "As it
  moves"; `engine/e6y_walks.js`). An object's Animation row gains *As it moves* (`anim: 'move'`): its clip is its walk,
  and the clip's time follows the distance it covers along the floor, one cycle a stride. On its recorded path the
  distance is the path's own at the path's moment (`it.pS` from `POSE.path`), so every device agrees and the path's
  timeline scrubs the walk (the stride fitted to a looping path, no jump as it comes round); moved any other way (a
  behaviour, a wall, a motion, a tracker, carried) it is measured from what is drawn, frame to frame. Backwards plays it
  backwards; below 0.05 m/s it settles to standing over 0.3 s: its `idle` clip (*Standing: <clip> ▸* / *Still*), else its
  walk held where its feet are together, never the bind pose. The stride is measured once a clip from the clip (a walk in
  place: how fast the foot on the ground moves back under the hips; root motion: the hips' travel, taken out of what
  plays), times its scale and `strideK` (*Stride: 1.29 m*, *Shorter*, *Longer*, *As measured*; 50 % to 200 %, absent
  at 100 %). Its clip has no timeline (the path keeps its own); a cube's clip wins while it plays. The record's new
  fields: `anim: 'move'`, `idle` (a clip's name) and `strideK`, each kept only when set, in `layout.json` and the shared
  state alike. `STUDIO.walk(id)` for tests; the walks test scene (`tools/studio/test/scenes/walks`: a neon walker with
  Walk, Idle and Walk forward, one on a path, one following it). Foot locking can come on top later (the same samples
  know where each foot is down). Untested on a headset: how it looks walking and turning beside you, the crossfades at
  a real frame rate, following a person or a tracker in a room, and how far its feet slide.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Unknown values of `anim` make the record bad, as before.
    - **Its time follows its distance**: one cycle of the clip a stride, its phase = distance / stride, instead of the clock.
    - Two optional fields, kept only when set, whatever its `anim` (so Loop and back keeps them): `idle`, the name of another clip of its model to stand with (at most 120 characters.
    - On a path that loops, the stride is fitted so the path is a whole number of strides (no jump as it comes round).
    - a clip that walks in place: the backward travel, under its hips, of the foot on the ground (the lower one; both within 1 % of its height of each other, the one moving back faster), summed over a cycle.
    - a clip whose hips travel (root motion, more than 4 % of its height a cycle): that travel, which is taken out of what plays (a copy of the clip whose hips' place loses the travel so far, keeping its bob and sway), so it does not move twice.
    - no hips or feet found (by name: Mixamo's, Unreal's, 3ds Max's), or a clip that hardly moves its feet: 0.8 of its height, said on its card.
    - A clip that walks backwards by itself plays the other way.
    - A copy, a GLB switch (its scale changes, so the stride in metres stays), Undo, locks and groups treat its fields as the other Animation fields.
    - **Later, on top**: foot locking (each foot pinned while the clip has it on the ground) can use the same samples (`gaitInfo` knows each foot's place and when it is down) and the two-bone solver.
    - **For tests**: `STUDIO.walk(id)` (`{ how, measured, stride, used, dir, stand, root, h, d, v, k, on, time, dur, idle, idleTime, w, wIdle, flat }`, null when it has no walk here); the walks test scene (`tools/studio/test/scenes/walks`).

## Editing, performance and saving

### Nothing see-through while editing

- **Nothing see-through while editing** (the owner's rule, for frame rate: a
  see-through layer is drawn again over what is behind it, and a room scan drawn faint or a cube round you filled a
  headset's view several layers deep). Every look the studio draws while editing is opaque lines, small opaque meshes
  and opaque tags (`tools/studio/sets/looks.js`; what lit up by opacity lights up by colour): a trigger cube its edges
  and name, a shape that hides things its edges, a cut-out its dashed edges and ticks, a ghost light grey, a sound's
  speaker, ring and line, an empty's cross, a group's dashed box, the selected and pointed-at outlines, a loading model's
  grey box; the tags (`LOOKS.tag`, the pick ticks too) an opaque band drawn with the opaque things after the items
  (`renderOrder` 12, no depth test), so still over everything they draw. Only the 1.6 s flash of an item from a cube's
  card pulses see-through (lines).
  - What a cube hides from you (`it.hid`, `itemsStep`): a model or a coloured shape is not drawn at all (its model's
    `visible` off; a shape's mesh), snapping, no fade, and shown by its unseen box's edges (`LOOKS.hidBox`, opaque, a
    muted grey-blue; a shape its own edges) and its tag with *· hidden*; still pointed at, selected and carried through
    its unseen box (`pickables`, `insidePick`; its animation holds meanwhile). While this device holds it (`heldHere`:
    a grip, both grips, *Hold it*, the sticks while carried, the page's arrows on it or its group, a group carried, its
    path recorded) it is drawn whole, every material its own (opacity, depth written: fully opaque, the owner's wish), its edges hidden; let go, its edges again. Not editing: as before (fading in
    and out over 0.4 s). A model still loading that a cube hides shows its grey box (opaque) with *· hidden*.
  - Triangles in space: while editing every placed model has a tag over its top (`modelTag`, made the first time it shows, placed by
    `itemTopInto` each frame; its words built and its canvas drawn again only when they change), *Atelier · 397k ▲*
    (`kTris`), *· hidden* while a cube hides it, its lock mark (`tagName`); not while it is pointed at or selected, where
    the engine's labels say it (*object · 397k ▲ · selected*). The count (`trisNow`): while Fewer triangles previews it,
    the preview's (`FT.pv.to`); built, its model's (`trisOf`, counted once per model, so a GLB switch counts again); not
    built yet, its file's or its GLB record's `n` as far as the page has read it (nothing fetched for it). A shape's tag
    says its primitive's triangles (`LOOKS.shapeTris`). No layout, `state()` or `FORMAT` change.
  - Untested on a headset: the frame-rate gain on a Quest (the shell's frame-rate read-out, a double press of B or Y,
    says the story's triangles, draw calls and code time: compare a scan hidden by a cube, or a cube round you, with
    v130, which drew them see-through), how the edges, the light grey ghosts and the tags read life size, and the cost of a tag per model (one draw
    call each) in a scene of many models.

### Performance

- **Performance** (a big studio scene is unloaded after 2 minutes away, the owner's choice):
  - Matrix walks: a node nothing moves keeps its matrix as it is (`matrixAutoUpdate` off; a model with no clip and no bones all
    its nodes, one with clips every node no track names; a rigged one keeps all, its bones are solved), a slot group never moved,
    and `worldToLocal` of the head takes only its own parents' matrices. Skinned meshes are culled by the rest sphere grown by
    half (`skinCull`) unless a clip moves them far (a bone's position track, root motion) or they can be worn.
  - Early uploads: a built model goes to the GPU a little a frame (`warmQueue`, `warmUpStep`: one picture with its mipmaps, or
    meshes up to about 150k triangles, into a 1 x 1 target), cube-hidden or out of view, only in a headset; what editing draws
    the first time is compiled early (`warmEdit`, `warmEditStep`). The stage's late look (`stage.late`) follows whether cubes
    hide. Maps reused each frame (`S`, `H` in the triggers).
  - When this headset is away from the station (the lobby, before any circle, behind the Stories screen) `XR.onIdle` stops the
    emitters and screens at once (`AWAY.stop`, 600 ms: elements paused; the idle frame would cut their own fade short), after
    20 s drops streams' elements and the screens' elements and textures (`AWAY.drop`, they come back by themselves), and after
    **2 minutes** frees the models' GPU copies and memory and the decoded sounds (`AWAY.free`, `awayFree`): the records, layout,
    small looks and file list stay, so nothing is written to the room, no Undo step is made and *Unsaved changes* never moves.
    Back at the station every model loads again as on opening the scene (a grey box and its line meanwhile) and sounds decode as
    wanted (`XR.onWake`, `awayStep`). Never while work on this device runs (`awayBusy`: a recording, an upload, a conversion, a
    preview, a stroke, a scan): it waits. `STUDIO.away({ stop, drop, free, force })` for tests (`force` stands in for `xrAway`).
  - Untested on a headset: the return pause after a free (a big scan loading again), the early uploads on a Quest, skin culling,
    and the drop and wake of a streamed sound and a screen's video there.
  - Frame costs cut (v223, audit row E; nothing seen changes, no layout, `state()`, room key or `FORMAT` change):
    `roomState()` gives the same object again while every value in it is the same one (`RSM`: the scene, settings, each item
    and its record, the `qr`, `pr`, `sw` and `bt` values compared by identity; records are only ever replaced, never changed in
    place), and the shell's `statePoll` turns a state into text only when it is a new object, or once a second all the same
    (`SPOLL`, `publish`'s pairs take that text as a third element). The pane's signature is built once a frame (`PSIG`:
    `paneStep`'s, taken by `sigMain` in the same frame, cleared at the end of `frame()`), and its per-item flags
    (`itemFlags`: shown, in a cube, heard, model, cutting...) are in it only on the Item and Items tabs (`PANE_ITEMS`), so
    walking into a cube or a sound's range redraws the headset panel (4.9 MB sent) only there. The scene's matrices: no walk
    after render on a page (render has just made them), and `xrUpdate` takes only the rig's and the scene's own frames
    (`GL.world.updateWorldMatrix(true, false)`); `wallsXR` too. Ghost faces are culled to the view as any mesh (they were
    `frustumCulled = false`), `ghostStep` reuses one map. `trkStep`'s "any item follows a tracker", `screensStep`'s list of
    screens and `texStep`'s check are worked out again only when the items change (`STU.rev`), not each frame. In the
    shell, `trkPose` fills the trackers' drawing pose into the arrays it is given (`keep`). Measured headless (a 39-item
    scene, pretend headset, 120 frames): the signature 2 to 1 a frame, `updateMatrix` calls 1,951 to 1,512 viewing and 2,189
    to 1,734 editing, a cube walked into on the Scene tab 1 full redraw and 4.9 MB to none (the Items tab still 1 and 4.9 MB),
    `roomState` plus its text 0.022 ms to 0.003 ms for a 4.8 KB scene (text grows with the scene, to 2 MB: that saving for large scenes is reasoned, not measured, as is
    the ghost culling, every ghost being in view in the test scene). Left as they
    were: `LOOKS.fill`'s walk (0.02 to 0.14 ms a frame measured, a registry would change the lines' order), sequences (a
    kind check per item when there are none), the room scan (counts once a second), `placeSync`'s and `drawPreviews`'
    small allocations in `shared.js`. Untested on a headset: all of it there, ghosts culled at the edge of view.

### Editing without the cost

- **Editing without the cost** (`docs/history/studio-spec.md`, "Editing without the cost"). Edit mode must not do these every
  frame: the labels of what is pointed at and selected are made again only when their words change (`labelSet`, `L.key`;
  else a new canvas, texture, sprite material and shader program link every frame something is pointed at); the scene's
  matrices are not made again for each pick (`rayPick` takes them as they are: a headset's after `xrBegin`, again only
  after the other hand moved something, `XR.pickStale`; a page's through `pagePick`, once; since v235 `xrBegin` walks the
  whole rig only when the rig or the scene stands elsewhere than at the last render, `xrStill`, or `XR.pickStale`, and the
  editing looks in `GL.edit` and the grey boxes are not walked while hidden, `walkShown`; since v236 `GL.items` walks
  itself with `walkItems`: a hidden node is placed but nothing under it is walked, and is marked so the first walk that
  finds it shown places all under it; what reads the place of something under a hidden node calls `updateWorldMatrix`
  itself; the page's arrows, `GL.tc`, are not walked while detached); the whole panel (4.9 MB) is not
  drawn and sent for every item or button the ray crosses (the item pointed at in the scene is out of `sigMain`; a change
  of the button pointed at alone draws again and sends only its rectangles, before and after, `panelHover`, each on a
  small canvas of its own as a timeline's bar is, texSubImage2D; the menu's Story tab draws that texture too); the page's
  panes are not built while a headset presents (`renderPanes`, then once the session ends); tags and lines are not one
  draw each (each keeps its own objects, as the engine and tests know them, but on a layer no
  camera sees, and `GL.scene.onBeforeRender` gathers those shown into a few draws: every tag in one, its pictures on one
  canvas, `LOOKS.BT.atlas`, and the lines in one a kind, dashes as dashes, `LOOKS.batch`). Measured with a pretend headset
  on a 400,000-triangle scan with 40 items (v136): script a frame editing 7.6 to 14.7 ms down to 4.2 to 6.9 (viewing 2.9 to 3.4,
  SwiftShader), draws 210 down to 132 (viewing 104). No layout, `state()` or `FORMAT` change. Untested on a headset: the
  frame rate on a Quest, how the tags read from one canvas, a hover patch's cost there.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - While grabbed the mouse's moves never stop a walk to a spot clicked at the crosshair (a drag still does).
    - A browser without the lock (`GRAB.no`) clicks as before; a request refused (Chrome refuses one within about a second of Esc) clicks as before for 1.5 s, then a click grabs again (`GRAB.wait`).

### Frame time while editing (v242)

- **Frame time while editing** (the owner's standing request, 29 November 2026: "check if they have good frametimes all
  the time, if not try to fix"). Measured on the owner's Quest 3 at v241 (AR, 120 Hz, bliss-xp: 65 objects, 17 sounds, 11
  trigger cubes, 8 groups; `bench/plans/studio-edit.json`, the pretend hand through the studio's own input; calls,
  triangles and lines a frame for both eyes; GPU from VrApi):

  | stretch | view | ms mean | p95 | missed/1200 | calls | tris k | lines | js ms | fps | GPU % |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | viewing | fixed | 8.49 | 10.3 | 25 | 74 | 33 | 4 | 3.37 | 118 | 50 |
  | edit idle (nothing selected, no ray) | fixed | 10.91 | 12.4 | 45 | 172 | 54 | 1,628 | 5.78 | 92 | 55 |
  | edit point (ray sweeping items) | fixed | 10.86 | 12.2 | 26 | 179 | 56 | 1,630 | 5.76 | 91 | 54 |
  | edit select (one item) | fixed | 11.26 | 12.8 | 68 | 180 | 54 | 1,853 | 6.14 | 88 | 54 |
  | edit cycle (an item a second) | fixed | 11.34 | 12.7 | 162 | 180 | 56 | 1,724 | 6.21 | 88 | 54 |
  | edit cubes | fixed | 11.23 | 12.7 | 64 | 184 | 55 | 1,637 | 6.07 | 89 | 54 |
  | edit move (grip carries an object) | fixed | 13.05 | 23.9 | 300 | 177 | 55 | 1,633 | 7.95 | 79 | 53 |
  | edit size (stick) | fixed | 12.68 | 22.8 | 127 | 176 | 54 | 1,634 | 7.52 | 83 | 53 |
  | edit panel (Item pane, ray across it) | fixed | 11.19 | 12.7 | 29 | 180 | 54 | 1,860 | 5.98 | 89 | 54 |
  | edit idle | near | 8.87 | 14.0 | 76 | 16 | 1 | 1,628 | 4.22 | 111 | 40 |
  | edit move | near | 9.60 | 17.8 | 122 | 19 | 1 | 1,632 | 5.52 | 105 | 39 |
  | viewing again | fixed | 8.58 | 11.1 | 40 | 73 | 32 | 4 | 3.47 | 117 | 51 |

  The GPU was half idle: script. Editing added about 100 calls (three.js's script per object, per eye), 2.4 ms of script
  even idle, and about 3 ms a frame whatever is drawn (near: 16 calls, 4.2 ms); carrying added 2 ms and doubled p95.
- **The profile** (`STUDIO.bench.prof`, `PRF` in `e2_scene.js`; developer mode and the bench, off by default: a test of
  `PRF.on` a section). `prof(true[, ms])` starts it (windows of 2,000 ms), `prof()` gives the last whole window,
  `prof(false)` stops it and gives the same: `ms` (ms a frame per section, largest first), `per` (counts a frame) and
  `all`. Sections: the frame's steps in `frame()` (clock and sound effects, story or explore step, the stage, the forced
  scene walk (forced until v242), behaviours, trails, the page's and headset's labels, panes, the panels' signature, paint and upload), the
  items' (`items: ...`: trigger cubes, poses, clips, the looks and fades loop, cut-outs, sounds, groups, screens, the edit
  looks, ghosts, emitters), a headset's (`xr: ...`: head and rig, rays (pick and press), the grip's carry, holds, labels and
  tip, panels), `render: looks batched (fill)` (LOOKS' gathering and sends, timed inside the render) and `render
  (three.js: ...)` (the rest of `renderer.render`: its walk, culling and draw calls, both eyes), and `other`. Counts:
  draw calls, triangles and line segments (`renderer.info`), nodes walked and matrices composed in the scene's frame
  (`walkNode`, every walk; since v243 also world matrices made and still nodes skipped), whole rig walks, looks gathered (nodes, tags, line objects, instanced meshes and their
  sends), picks and objects tested, record writes, undo steps and snapshots, store and draft writes, label redraws,
  panel whole uploads and patches (and their pixels), page panes rebuilt. Allocations are not counted. The bench's
  `js` is the shell's timing of the story's whole frame callback (`HOST.perf`), render included. A script step that runs
  it alongside `edit idle` and `edit move` is in `tools/bench/SPEC.md` 19.
- **What v242 changed** (each was per-frame waste in the code; untested on the Quest until the bench runs again):
  the speakers' balls, cones and rings and the empties' dots are drawn instanced (`LOOKS` kind `'mesh'`, `BT.inst`: each
  geometry, side, depth and order one draw, only changed instances sent; one ring geometry for all sounds; the programs
  compiled early with the rest, `warmEdit`): bliss-xp's 17 sounds were 51 draws an eye. The looks' gathering walks with
  `gather`, passing over a model's own nodes and the stage (`userData.btSkip`), and keeps its lists (no garbage a frame:
  no `filter`, `map`, `sort` of pairs or new `Map` each frame). A sound's line to what it follows is sent only when it
  moved (it was sent every frame). An object's unseen box, its edges and its grey box's hit are `matrixAutoUpdate` off
  (made where they change, `buildModel`), and the corner balls are not walked while hidden (`walkShown`): viewing bliss-xp
  composed 482 matrices a frame in `GL.items`, now 278; editing 970, now 646. A carry walks only the scene's own frame
  (`updateWorldMatrix`), not the whole scene forced, and no longer marks it stale (`XR.pickStale`) for a whole rig walk in
  the next `xrBegin` (a press still does): three walks a carried frame became one plus the render's. While a hand
  carries something in a headset the panes keep the items' revision from when it took hold (`paneRev`): the record written
  ten times a second (`carryWrite`) redrew the whole Item card (a whole-card upload) each time; they catch up at the
  release.
- **Left, for the profile to weigh on the Quest**: the forced walk of the scene in `frame()` and the render's own walk
  (both compose every `matrixAutoUpdate` node: holders, tags, looks); a still holder could be `matrixAutoUpdate` off and
  the frame's walk unforced, but a few places set `.matrix` without `matrixWorldNeedsUpdate` (the ghost, the mirror's
  pucks), so that is a change of its own. A carry's record write still bumps `STU.rev`, so about ten caches keyed on it
  (`LISTS`, `SW`, `GRP`, `BEH`, `TRG`, `TXS`, `TRK`, `SEQ`, `PRESS`, `SCRL`) rebuild ten times a second while carrying.
- **The Quest's profile at v242** (`STUDIO.bench.prof`, bliss-xp, fixed view; ms a frame): viewing 8.57 ms, js 3.61
  (render 1.58, the forced scene walk 0.38, the looks and fades loop 0.20, behaviours 0.19, rays 0.18, trigger cubes 0.18,
  poses 0.18, clips 0.13, sounds 0.10; 73 calls, 278 matrices composed, 1,052 nodes walked, page panes "rebuilt" 1 a
  frame); edit idle 10.31 ms, js 5.39 (render 2.15, walk 0.61, looks batched 0.49, the loop 0.43, rays 0.28; 91 calls, 647
  matrices composed, 1,803 nodes walked, 76 line objects, 137 tags, 3 instanced sends a frame, 202 objects tested a
  frame); select and move the same shape (736 to 808 composed, 356 to 387 tested). Near view still js 4.2: about 2.5 ms
  whatever is in view. The GPU at 50 %: all script. The aim: editing at about 3.2 ms of script, viewing 2.5.
- **What v243 changed** (round two; untested on the Quest until the bench runs again):
  - The walks (`walkNode`, `wkMoved` in `e2_scene.js`): a node's matrix is composed only when its position, turn, size or
    parent changed since it was last composed, or its matrix was composed from other numbers meanwhile (`updateWorldMatrix`; the ten
    numbers and the matrix kept on it, `__wk`), its world matrix made only when it or a
    parent's changed. three.js composed every node and made every world matrix at each of three walks a headset frame,
    since `updateMatrix` marks a node whether or not anything changed. The scene (`walkScene`) and the rig (`walkRig`)
    walk so too, but force what they hold besides the scene's frame (the controllers, lights, outlines, panels, the shell's
    things) as three.js does; `GL.world` walks itself (`walkTop`; `xrIdle` puts it back, no longer deletes it). The frame's
    walk is no longer forced (`scene walk (frame)`). The rule: a node whose matrix is set by hand (`matrixAutoUpdate`
    off) sets `matrixWorldNeedsUpdate` (or calls `updateMatrix`); a new one, or one moved to another parent, is placed the
    first time it is walked; one hidden while its parent moved is placed with all under it when shown (`__wHid`).
    Counts: `items: matrices composed`, `items: world matrices made`, `items: still nodes skipped` (now over the scene's
    frame, not `GL.items` alone).
  - The pipeline (`poseStep`): a scene with a behaviour draws every object, shape, empty and sound through it, and each
    holder was marked every frame, so every model's every node's world matrix was made again every frame; now marked only
    when its drawn pose changed, and `it.mX` worked out only when that or its placed pose did. A ghost is placed again only
    when it moved.
  - Tags and outlines: `itemTopInto` takes an object's place in the scene's frame from the local matrices up to it
    (`inScene`), not by `updateWorldMatrix` from the root and the scene's inverse, for every model's tag every frame. A
    selected cube's lines (`GL.links`) are sent only when they changed (they were sent whole every frame).
  - The looks (`LOOKS.fill`): the tags' three buffers are sent only when a tag moved, changed or the order did (`looks: tag
    sends`), every frame before; an instanced kind sends only the stretch of instances that changed, matrices and colours
    apart (`looks: instances sent`); a line's and a mesh's kind and a line's points are checked by numbers kept on it, no
    longer words made for every line and mesh every frame. The speakers' balls are 12 x 8, their cones 12 sides, the
    rings 64 segments (352, 40 and 192 triangles before): seventeen sounds 9,900 triangles an eye, now 5,400; the corner
    balls and the unseen balls the pointer finds are the same ball.
  - Picking (`rayPick`, `PK`): the last answer for each of two rays is given again while the ray stands where it was (within
    0.2 mm and 0.0001), what can be found is the same list and none of it moved (a weighted sum over their world matrices,
    `pkSum`); `pick: answers given again`. A pick still tests every object when anything moved.
  - The page's panes are not even asked for while a headset presents (`paneStep` counts the skip); `page panes rebuilt`
    counts only real builds.
- **Left after v243**: the trigger cubes' frame (their sources, switches and room moments are worked out every frame; only
  the inside tests are cheap), the looks and fades loop's per-item work for items that do nothing, the looks' gathering
  walk (771 nodes editing) and the tags' sort, unseen hit meshes still in the render's walk (a layer of their own would need
  every raycaster, the tests' too, to see it), and merging a static model's meshes (tint, cube textures, cut-outs and fades
  are per material and per mesh). An anchored rig that the headset moves by a little every frame still makes every world
  matrix under it again (only the composes are saved then).
- **v243 on the Quest** (bliss-xp, AR 120 Hz, fixed view) changed nothing measurable: edit idle 10.39 ms, js 5.68 (v242
  10.31, 5.47); viewing 8.62, 3.81. Composing had fallen from 647 to 31 matrices a frame, yet 1,090 world matrices were made
  a frame idle (2,108 carrying), and three instanced kinds sent 105 instances every idle frame.
- **Why every world matrix was made again** (found in v244, fixed): three.js's `updateWorldMatrix` composes each node it
  passes and marks it (`updateMatrix` sets `matrixWorldNeedsUpdate`) without clearing the mark, although it makes the
  world matrix there and then. xrBegin (`GL.rig.updateWorldMatrix`) and xrUpdate (`GL.world.updateWorldMatrix`) so marked
  the scene, the rig and the scene's frame every headset frame, and the editing's selected outline (`editStep`) a
  selected object's chain; the next walk took the mark for a move and made every world matrix under it again. Now
  (`wkMark`, `e2_scene.js`) a mark on a node that composes itself whose numbers, parent and matrix are as they were is
  dropped (its world matrix is current: a change above it is found where it happened and forces all under it); a mark on
  a node set by hand is kept. Counted: `items: stale marks dropped`; the profile's `why` names, a frame, the nodes that
  began a remaking and why (`moved:` or `marked:`).
- **The 105 instances a frame**: `looks: instances sent` counts the stretch from the first instance that changed to the
  last, not the instances that changed, so two speakers moving (the first and the last of their kind: bliss-xp's first
  and second-last sounds follow `tbbar1`, which has a wall behaviour, and every other object on it follows it) send all
  35 of each kind (if the instances keep the layout's order). A likely source, not settled from the code: whether
  `tbbar1` (and so its followers) moves by a hair every frame on the Quest is for the profile's `why` there (`moved: o Taskbar ...` each frame says so) and the switch `loops:
  { behaviours: false }`.
- **The frame's switches** (v244, `window.__studioDev`, read at each frame's start by `devRead`, `e2_scene.js`; only while
  developer mode or the bench is on; view only, never in `state()`, saved or sent; `STUDIO.bench.dev()` says what stands
  and which fields were ignored). Each takes one suspect out of the frame, for the headset's own js figure to price:
  `looks: false` (the batched editing looks neither gathered nor drawn), `tags: false`, `lines: false`, `instanced:
  false`; `loops: { poses, behaviours, cubes, sounds, clips, ghosts, fades, cuts, groups, screens, edit, emitters,
  trails: false }` (that step skipped; `fades: false` skips the whole looks and fades loop but the poses); `pick: false`
  (no ray tests of items or screens' bars); `walk: 'frame'` (frame()'s scene walk skipped) or `'none'` (xrBegin's rig
  walk too; the render's own stays); `freeze: true` (the items' root walked once, then never); `models: k` (only every
  k-th model shown); `flat: true` (each model drawn as copies of its meshes, sharing geometry and material, in one flat
  holder under the scene's frame at their places when it came on; a model with a skinned mesh stays itself); `panel:
  false` (the headset panels neither signed, painted nor sent); `labels: false` (the scene's labels and the tip);
  `marks: true` (v243's walks: the stale marks above honoured); `split: false` (the profile's render not split);
  `nothing: true` (the frame only renders). A switch off leaves what it holds as it stands; the next frame without it
  takes up from there.
- **The profile's render, split** (v244, `renderSplit`, `e10_app.js`; profile on only): the scene's matrix walk made first
  and timed alone (`render: three.js matrix walk`), then `renderer.render` with the scene's `autoUpdate` off for that call
  (`render (three.js: project, sort, draw)`; the same work, as render walks the scene first and nothing moves between; the
  camera and the eyes are made inside as ever). Once a window, `scene` in the result: the nodes by kind, shown or hidden;
  the render list (opaque, transparent: after culling); programs, textures, geometries; the shown materials by type.
- **What v245 changed** (round four, after v244's switch sweep on the Quest: no one culprit, many passes over every item
  and node; each pass now costs in proportion to what changes or has the feature; untested on the Quest until the bench
  runs again):
  - **The 105 instances and the tag send a frame** (found): `LOOKS.fill` compared what it kept in the GPU's 32-bit buffers
    (the instances' matrices and colours, the tags' places, sizes and pictures' corners) with the 64-bit numbers they came
    from, which a 32-bit number never equals: every instance and every tag was "changed" and sent every frame, still or
    not, and every line's kept matrix (a `Float32Array`) likewise made every line be worked out again. Now compared as the
    buffers hold them (`Math.fround`; the lines' kept matrices 64-bit): bliss-xp's editing idle sends no instance. The
    "moved: Sprite" 12 a frame in the profile's `why` are the tags of models with a motion (the clouds, the cursors): they
    follow their models (`looks: tags moved`). The tags are already one batched draw (`LOOKS.BT`); their Sprites are
    leaves on a layer no camera sees, entered by project only to be passed over.
  - **A move the walks lost** (found, v244's): `inScene` (every model's tag, every frame while editing) composes a moved
    node through `wkMoved`, and v244's `wkMark` then took the mark it left for a stale one and dropped it: an item moved by
    the room (its glide) was drawn where it stood before, its tag and outline where it went. `wkMoved` now leaves `__mv`,
    which the next walk takes as a move.
  - **Lists** (`FEAT`, `feat()`, `featOf`, `e6_items.js`): the sounds (their places and speakers, the emitters), the
    cut-outs (nothing at all with none), the groups, the ghosts' candidates walk only their items, made again when a record
    changes (`STU.rev`) or an item comes or goes; the cubes' ticks are not walked while none is asked for. The pose
    pipeline (`poseLive`, `e6e_motion.js`): while the scene has a behaviour or a tracker, only an item with a behaviour or a
    tracker of its own (or a motion or a path) is drawn through it; every object, shape and empty was, worked out and
    compared every frame, to give one without either its placed pose. The trigger cubes' frame and the looks and fades
    loop still visit every item (their outcomes depend on the head and the room's time each frame).
  - **Still models** (`walkNode`, `it.holder.__sn`, `e2_scene.js` and `itemsStep`): a model's holder whose inside has not
    changed for three frames is not entered by any walk (xrBegin's, the frame's, the render's); its world matrices stand.
    What moves it or anything above it forces all of it as before; its inside changes only with its model built or
    dropped, its animation stepping (`it.animMv`), the puppet or the mirror, a show or hide of the model, its unseen box's
    edges or its holder: each sets `__sn` 0. Bliss-xp editing: nodes walked 2,175 a frame (three walks) down to about 1,360,
    viewing to about 545 (headless counts).
  - **Unseen boxes out of the render** (`LOOKS.unseen`): the meshes the pointer finds and nobody sees (a cube's and a
    shape's unseen fill, a sound's, an empty's, a cut-out's, a screen's and a painting's unseen box or ball, a grey box's,
    a ghost's) are `visible: false`, as the objects' unseen boxes always were: three.js's project tested each against the
    eyes' frustum and updated its geometry every frame only to draw nothing (74 in bliss-xp editing). A raycaster tests
    what it is handed whether shown or not (`pickables`), and a walk places a hidden node's own matrix.
  - **Picks** (`rayPick`, `pkTest`, `e7_explore.js`): the same ray over the same list with some of it moved tests again
    only the objects whose world matrix changed; each one's matrix and hits are kept with the answer.
  - **The switches** (`window.__studioDev`, as v244's): `lists: false`, `still: false`, `proxies: false`, `pickmemo: false`
    each put that mechanism back as it was. Counts: `items: still models not entered`, `poses: items drawn by the
    pipeline`, `sounds: items visited`, `lists: made again`, `looks: tags moved`, `looks: line sends`, `looks: line points
    sent`; `pick: objects tested` counts only the objects tested again.
  - **The stale check** (`STUDIO.bench.stale()`, `staleCheck`): every node shown (and every unseen box under shown
    parents) whose kept world matrix differs from one made afresh from the root down: `{ checked, stale, nodes }`. Zero
    in a headless run after select, a carry over frames, Undo, a record applied from the room (its glide), a model built
    again, the rig moved, viewing and editing, and under each switch; the bench's test calls it after its job.
- **Left after v245**: the looks' gathering still walks the shown editing looks each frame (about 700 nodes editing
  bliss-xp: only a walk, nothing sent when nothing changed); the trigger cubes' frame; the looks and fades loop's per-item
  work; the editing looks in `GL.edit` (tags, cubes' names and corners: some 400 nodes) are walked each walk while shown.
- **v245 on the Quest** (edit idle, bliss-xp; the browser allows about 3 ms of script a frame at 120 Hz): script 4.4 to
  4.8 ms, frame 9.1 to 9.45 ms (v244 4.8 to 5.1, 9.4 to 9.8); viewing 3.1 ms, 8.4 to 8.5 ms, 8 to 15 missed of 720;
  `nothing: true` 2.97 ms editing, viewing 8.33 ms and none missed. Its edit idle profile (4.82 ms): render 1.49, the
  frame's scene walk 0.49, looks batched 0.47, the looks and fades loop 0.465, three.js's matrix walk 0.46, poses 0.21,
  behaviours 0.19, sounds 0.18, cubes 0.16, ghosts 0.13, clips 0.12, rays 0.09; 1,356 nodes walked a frame (32 moving),
  696 looks nodes gathered, a tag send and two line sends every frame.
- **What v246 changed** (round five; each behind its own switch, off as v245; untested on the Quest until the bench runs):
  - **Roots** (`walkRoots`, `ROOT`, `wkTouch`, `wkChk`, `e2_scene.js`; switch `roots: false`): the items' holder and the
    editing looks' (`GL.edit`) are walked only where something moved. A walk enters only the roots (their children: an
    item's holder, its grey box, a look) a mover touched: a carry (`carryItem`, `stretchCube`, `stretchCut`), the page's
    arrows and drag, a record placed (`applyRec`: Undo, a record from the room), its glide, the pose pipeline (`poseStep`,
    `poseRest`, `poseCut`, `atPlaced`: motions, paths, behaviours, trackers), a model whose inside changes (`__sn` below 3:
    a clip, skinned animation, the puppet, the mirror, a model built or shown), groups (`groupMove`, `groupHold`,
    `groupRelease`), a recording's floor, the puppet's lining up, a ghost placed, a sound on what it follows, a tag or a
    look placed where its numbers changed (`wkChk`, the tags' `set()`), a look whose state changed (`lookSt`); a node
    added to either holder; one composed outside a walk (`inScene`). Each item's holder is checked once a frame in the
    looks and fades loop (`wkChk`: ten numbers, no walk under it). A root touched while hidden waits (`ROOT.hid`) until
    shown. A few roots in turn are walked as ever each frame (the sweep, 4 a holder): one found moved is a mover's lost
    touch, placed then and counted (`ROOT.miss`, with its name and frame): it must stay 0, and `STUDIO.bench.stale()`
    says it. A move of the rig, the scene's frame or a holder still forces everything under it. Headless counts editing
    bliss-xp: nodes walked 1,359 to about 185 a frame (three walks), viewing 545 to 165; roots walked about 26 a frame.
    Each world matrix made carries a stamp (`__wn`, `WK.n`) that the looks read.
  - **The editing looks kept** (`HK` in `sets/looks.js`, `lookKey` in `e6_items.js`; switches `keep: false`, `hide: false`):
    the looks in the two holders are gathered again only in a frame where what decides what is shown changed: the
    records' revision, the selection, the pointer and its corner, editing, a model's shown parts (`FEAT.vis`), a look's own
    state (`lookSt`: each `look()` now sets nothing while its state, a number, stands), the holders' roots shown or hidden
    and their number (a checksum); every 60th frame they are gathered anyway and a difference counted (`looks: kept lists
    found changed`, must stay 0). A tag, line or instance whose world matrix was not made since the last fill (its stamp),
    whose colour and points stand, is not compared again; with none changed the lines and the instances are left as they
    are (`looks: lines kept`, `looks: instances kept`), the tags too while the eye moved under 2 mm (`looks: tags kept`;
    their turn to the eye is the vertex shader's, as since v136: a head move sends nothing but a new order). Gathered
    editing bliss-xp: 696 nodes a frame to about 36.
  - **Out of the render's walk** (`HK.hide`, `unhide`): each root with nothing drawn on its own (only looks drawn
    together and unseen boxes: a speaker, a cube's box, a tag) is hidden from three.js for its render call, from the
    end of `fill` (the scene's `onBeforeRender`, after the matrix walk) to the scene's `onAfterRender` (and `renderSplit`'s
    `finally`); `GL.edit` whole when none of it draws on its own. Its project walk visited each of those nodes, its
    layer test, to draw nothing. 128 roots editing bliss-xp, 35 viewing; the headless render's share fell by about a
    third (not a number for the headset).
  - **The tag and line sends found**: the "tag send every frame" was `tch = n !== g.instanceCount` with `n` still 0, so
    every tag was sent whenever there were any; now all only when their number changed, else the stretch that changed
    (the ten tags of bliss-xp's moving models, clouds and cursors, follow them: `looks: tags sent`). The "line sends"
    were the sounds' links (`link.userData.set`) compared 64-bit with their 32-bit buffer, so every link shown was sent
    every frame (eight); compared as the buffer holds them now: none sent while still.
  - **Per-item steps** (`heldSame`, `e6_items.js`; switch `steps: false`): a model's tag placed again (`itemTopInto`)
    only when its holder or model changed or it was hidden; a cube's name and corners likewise; a sound on what it
    follows worked out again only when that, its record or its glide changed (`steps: sounds kept`), its line's end
    kept; the emitters' places from the items' frame (no `getWorldPosition`, a walk from the scene's root, each frame)
    and told to the audio graph only as they move; a behaviour following an item at rest where it follows while its
    pose, its target's placed and drawn poses and its behaviour stand (`behaviours: items at rest`); a ghost's distance
    (`ghostFar`) only when its drawn pose changed (`it.mXv`), no array made per item; the trigger cubes test the head only
    when it moved 3 mm since a cube's last test or the cube changed (`cubes: heads tested`; `resetSeen`, so the lobby and
    Reset what I have seen, forgets the kept head, v248, or a cube you stood in never fired again), and what is shown (and heard)
    is worked out again only when what shows and hides changed (`trgSame`: the cubes', sequences' and presses' maps and
    each source's moment, which decides between two, the records, away, the session's kind; `cubes: shown worked out`). The fades themselves (`approach`) still run for
    each item: numbers only.
  - **The render** (round four's list): the plain part was the walk above; materials, `sortObjects`, light uniforms and
    frustum culling of the models' own meshes are as they were (the batched looks were already one draw a kind,
    `frustumCulled` false); merging the models' meshes is left.
  - **The stale check** (`STUDIO.bench.stale()`) adds `roots` (`{ on, pending, hidden, missed, which }`) and `kept.looks`
    (`{ lists, tags, lines, instances, hidden, wrong }`: the holders gathered afresh against the kept lists, every tag's,
    line's and instance's place in its buffer against its node, roots left hidden after a render) and, v248, `kept.cubes`
    (the cubes whose kept inside differs from testing their kept head). Zero and true in a
    headless run after select, a written move, Undo, six frames carried, a glide from the room, a motion, the head moved,
    a cube walked into and out of, and with all four switches off; the bench's test runs it under each switch.
  - **Small fixes**: `devRead` asks the gate every frame while switches stand, so they stop at once as developer mode or
    the bench ends; the pick memo (`PK`) is cleared when the records change (an item deleted among them).
  - While a hand carries something in a headset the panes keep the items' revision from when it took hold (`paneRev`,
    v242): every item's change is held back from the panes then, not only the carried one's; they catch up at the release.
- **The window.__studioDev A/B for the headset (v246)**: `{ roots: false }`, `{ keep: false, hide: false }`, `{ hide:
  false }`, `{ steps: false }`, and all four together (v245 as it was), each against none.
- **Left after v246**: the ten moving tags send the stretch between them (133 of 138 tags' numbers, a few KB) when any
  moves; the looks and fades loop still visits every item (a fade, the holder check, the kind's own step); the render's
  draws per object (models' meshes, two eyes each) and merging static models.
- **v246 on the Quest** (bliss-xp, AR 120 Hz, fixed view; about 3 ms of script a frame is what the browser allows): edit
  idle 8.56 to 8.83 ms, js 3.8 to 4.1 (v245 9.1 to 9.45, 4.4 to 4.8); select 9.24 / 4.46; carry 8.96 / 4.32; point 8.85 /
  4.16; viewing 8.4 to 8.5 / about 3.2, 12 to 14 missed of 720; `nothing: true` editing js 2.46, frame 8.34, viewing 8.33
  with none missed; `looks: false` js 3.44. Its edit idle profile (4.13 ms): render (project, sort, draw) 1.64, the looks
  and fades loop 0.405, looks batched (fill) 0.403, three.js's matrix walk 0.27, poses 0.23 (67 items), behaviours 0.21
  (43 at rest), clips 0.135, cubes 0.134, rays 0.10, ghosts 0.09, sounds 0.08, scene walk 0.06; tags sent 134.5 a frame in
  one send (11.5 moved), one line send of 120 points a frame, 12 model tags placed, 28 roots and 183 nodes walked, 90 draw
  calls both eyes, 136 roots hidden from the render, 121 world matrices made. Viewing (3.29): render 1.36, the loop 0.29,
  matrix walk 0.26, poses 0.23, behaviours 0.195, rays 0.14, clips 0.136, cubes 0.127.
- **What v247 changed** (round six, from the review of v245 and v246 and that profile; each behind its own switch,
  `window.__studioDev`, off as v246; untested on the Quest until the bench runs):
  - **Review fixes**: a cut-out's holder, written each frame by `cutPlace`, is checked (`wkChk`) so its hole, picks and
    pointer follow a carried, glided or sized object at once; whatever touches an item's holder touches its look's own
    root in `GL.edit` too (`wkTouch`, `holder.__deco`), and the shapes', cut-outs', paintings', screens' and cubes' steps
    check their name and corners (`decoChk`, `e2_scene.js`); a selected group's box and place are checked; a screen's
    panel when its picture's shape changes and its bar; a painting's holder when its strokes are built; `xrIdle`'s render
    shows the hidden roots again in a `finally`; an item following another at rest also compares both models and their
    unseen boxes' middles (facing them, `motionMiddle`). The sweep walks at least 4 roots and a thirtieth of them a frame
    (a whole sweep in about 30 frames), and a miss says its name once on the console in developer mode or the bench
    (`STUDIO.bench.stale().roots.which`). A node hidden while its parent moved has its own world matrix made as before but
    no longer made again when shown (`__wHc`: only what is under it is placed then); the sweep counted that as a miss.
  - **Quiet items** (`quietNow`, `quietSet`, `QG`, `e6_items.js`; switch `quiet: false`): the looks and fades loop passes
    over an item that is settled (its fades at their ends; no glide, snap, carry or recording; not drawn by the pipeline, or
    drawn by it only for a behaviour at home, `quietBeh`; a model built and still, no clip on it, no cube's clip) while
    nothing it reads changed: the frame's key (editing, selection, pointer, corner, records, the switches, the pipeline's
    stages, Fewer triangles' preview, the session's kind, Pause, the previews, what rests) and its own (shown, here, a
    cube's inside and on, its model's build, a cube's clip on it, its holder's place, its behaviour's state). Counted:
    `quiet: items passed over` (85 of about 140 in headless bliss-xp; the rest have clips playing or move).
  - **Tags in stretches** (`tagRuns`, `tbSend`, `sets/looks.js`; switch `tagruns: false`): with the same tags in the same
    order and the eye within 2 mm, only the tags placed again since the last fill are worked out, each in its slot while its
    distance still lies between its neighbours' (else all of them, sorted, as before), and their slots are sent as up to 12
    stretches by the studio itself (`bufferSubData` on the buffers three.js made, found as it made them, `tbArm`; WebGL 2;
    else three.js's one stretch). Headless edit idle: tags sent 134 a frame down to about 14 in about 3 stretches; counts
    `looks: tags worked out alone`, `looks: tag stretches`, `looks: tag stretches by three.js`.
  - **Fill** (switch `fillfast: false`): with no tag's words drawn since the last fill (`BT.dn`) the tags are not each looked
    at before the partial pass (`looks: tags not looked at`); kept lines and instances are not written again.
  - **Clips** (switch `behfast: false`): an animation's key words are made only when its record changed (they were made
    for every model with animations every frame). Working out what rests once a frame (`restScan` runs in both
    `behaveStep` and `itemsStep`) was tried and taken back: the smoke's motions block found items not resting when
    carried or when a sound on them was selected, so something between the two changes it.
  - **The scene's own children** (`walkScene`, `__own`; switch `scenewalk: false`): the studio's lights and their targets,
    the outlines, the looks' batches and the rays' dots are walked as the items are, only where they moved; what the shell
    hangs on the scene is forced as three.js does.
  - **The line send** in edit idle (120 points a frame on the Quest, none headless): most likely the unseen boxes' edges of
    the models a cube or AR hides (`hidBox`), which move with their motions (the clouds, the VR-only sky cloud in AR): they
    move, so they are sent; not changed.
  - **Tests**: `node tools/bench/test.mjs --only studio` asks `STUDIO.bench.stale()` each frame while an object with a
    cut-out is carried, a selected shape, painting and screen are sized and a member of a selected group moves, with
    v247's switches on and all off (0 stale, no miss), and checks each v247 switch.
- **The window.__studioDev A/B for the headset (v247)**: `{ quiet: false }`, `{ tagruns: false, fillfast: false }`,
  `{ behfast: false }` (the clips' key), `{ scenewalk: false }`, and all five together (v246 as it was), each against none.
- **Left after v247**: `restScan` twice a frame (above); the trigger cubes' frame (22 cubes and 24 sequences: `cubeSwitch`, the sequences' and presses' show
  and hide, `seqFire`, `pressStep`, `sendStep` each frame); the behaviours' frame besides the items at rest (the walls'
  `wallOne` each frame, `behFace`'s walk up the scene, `flat2`'s arrays); the 40 models with clips (their mixers each
  frame); the render's 59 objects of 56 materials (each model's materials its own: cut-outs and tints are per material;
  sharing them, `sortObjects`, merging static models are left); the looks' key (`hkKey`) still reads every root's shown
  each frame (some 400 roots, numbers only).
- **v253 on the Quest: spikes when what is pointed at or selected changes** (1 December 2026; bliss-xp, AR 120 Hz,
  `bench/plans/studio-edit.json`). The means were fine, the GPU half idle, but frames were missed in spikes: edit point 60
  missed in 10 s (worst frame 26 ms), select 25, cycle 105 in 20 s (worst 42 ms), cubes 45, move 24, idle 3, viewing 0.
  An investigator's GL trace found three whole-thing rebuilds in the studio's own script:
  1. **The headset panel on a selection**: `select` sets the Item tab, the main card's signature changed, and `panelTick`
     painted the whole 1024 x 1200 card (4.8 to 24 ms, about half of it `measureText`: 18,513 calls in 24 paints) and
     sent it whole with its mipmaps. With the panel switched off (`panel: false`) the worst frame after a selection fell
     from 17-30 ms to 10.4-14.9 ms.
  2. **The pointer's and the selection's labels made anew**: `labelSet` dropped the sprite at every change of words
     (`dropSprite`: material, texture, canvas), and when that sprite was its program's last user three.js deleted the
     program and linked it again in the next render (2 to 5.5 ms in `getProgramInfoLog` and `getShaderInfoLog`). `xrWarm`
     had compiled that program in a scene without lights, and three.js keys a program by the scene's lights even for an
     unlit material, so the warmed one was never used.
  3. **A hover's patch** (`panelHover`) painted the whole card clipped (up to 14.7 ms): the same measuring as a full paint.
- **What v254 changed** (untested on the Quest until the bench measures it):
  - Labels kept (`labelRedraw`, `labelAspect`, `e8_xr.js`; `labelSet`, `e3_story.js`): new words are drawn on the label's
    own canvas, sized to them as a new label's is (the same picture, the same size to the eye), and sent to its own
    texture; the sprite, the sign and their materials stay, so no program is let go or linked. Emptied, the label is only
    hidden. `xrWarm` compiles with the scene's lights beside its objects, and `warmEdit` adds the labels' sprite and sign
    materials to what it compiles a frame at a time in a session. Headless, per hover or selection change (bliss-xp, 162
    items): one program linked and one deleted before, none now.
  - Words measured once (`textW`, `TXW`, `e9_panels.js`; since v289 the shared part `vfont` in `tools/engine/e6_panels.js`): widths remembered by the canvas's font and the words, forgotten
    when a font loads (`document.fonts` `loadingdone`) and past 20,000; `fitText` cuts by halving (the same cut as the old
    loop from the end, which it runs should a longer start fit after a shorter one did not). Headless, `measureText` a
    selection change: about 1,090 (1,600 on the first 40 items) before, about 34 now. The 162 Item cards painted are
    byte for byte the same canvases before and after, and the labels' too.
  - The pane alone (`panelTick`, `sigHead`, `XR.main.head`, `paneY` 110, `P.paneEnd`): while the main card's header is as
    it was painted (explore mode: its buttons, the scene's name, the card's colour, a header button pointed at), a change
    below it (a selection, a tab, the pane's content) paints only the pane, clipped, and sends its rows down to where its
    content ends, now or before (`panelSend`: `texSubImage2D`, then the mipmaps); a whole upload stays for the first draw,
    the header, story mode and the Stories screen. Such a paint waits one frame (`P.dfr`), so a press's frame and the
    paint's are two. On bliss-xp the Item pane fills the card (it scrolls), so a selection still sends 1024 x 1090 of the
    1024 x 1200: the gain there is the paint, not the pixels.
  - A hover's patch draws only the pane's blocks within reach of its rows (`P.win` in `drawExplorePane`), the rest stepped
    over by their measured heights.
  - The batched lines' colours are sent only where a colour or a line's place changed (`LOOKS.fill`, `sets/looks.js`):
    the batch is in the world's frame, so while the rig moves (an anchored rig moves a hair every headset frame) every
    line's points were sent with their colours. Headless with the rig nudged 0.1 mm a frame: about 45 KB a frame, half of
    it colours; still, under 1 KB. Left: the points themselves (writing the batch in the scene's frame is a change of its
    own), and the three instanced kinds' matrices likewise.
  - The second session frame callback is shared.js's room loop (`loop`, `tick`), as expected; left.
  - Profile counts (`STUDIO.bench.prof`): `labels: made`, `labels: redrawn in place`, `labels: dropped`, `gl: programs
    linked`, `text: widths measured`, `text: widths remembered`, `panel: whole paints`, `panel: pane paints`, `panel: paint
    ms`, `panel: pane patches`, `panel: pane patch px`, `panel: pane paints put off a frame`, `looks: line colours sent`
    (beside `panel: whole uploads`, `panel: patches` and their pixels). `gl: programs linked` counts from the last
    program seen; a fresh start of the profile (`prof(true)`) forgets it (v255), so programs linked while it was off are
    not counted in its first frame.
- **v254 on the Quest, and what was left** (1 December 2026; bliss-xp, AR 120 Hz, the fixed view; missed frames in 10 s,
  v253 then v254): edit point 60 then 32, select 25 then 24, cycle (20 s) 105 then 89 (worst frame still 42 ms), cubes 45
  then 35, move 24 then 23, idle 3 then 4, viewing 0. An investigator measured v255 on the headset: the panel's upload and
  its mipmaps were not the cost (its `texSubImage2D` 0.0 to 0.2 ms, `generateMipmap` about 0; no mipmaps, or a pane painted
  and never sent, gained nothing), the script at each change was. An object's Item pane still took 5 to 31 ms to paint
  (groups 4.5 to 7, sounds and cubes 5 to 14), about 60 % of it in v254's own `textW`: its key read `ctx.font`, and
  Chromium writes the font string out again at every read (about 10 microseconds for `vfont`'s long string), about 1,500
  times a pane even with every width remembered; most calls were `wrapLines` measuring each word's prefix, twice, as
  `drawExplorePane` runs every block dry (the heights) and then draws it. The worst frame, 40 to 50 ms, was the first paint
  of an object's pane after the scene opened (the width memo starts empty: 686 `measureText` calls). A hover change cost
  about 0.2 to 0.25 missed frames, 0.2 of it the label: drawn again on a canvas resized to its words and sent whole at the
  new size with its mipmaps (0.6 to 1.2 ms of script). With the panel and labels off, cycle still missed 33 in 20 s (about
  1.6 a selection: the press's own frame, `pressItem` 0.9 to 1.7 ms and the looks gathered again for `STU.sel`).
- **What v256 changed** (untested on the Quest until the bench measures it):
  - Fonts known, not read (`setFont`, `fontOf`, `textW`, `e9_panels.js`; since v289 the shared part `vfont`): every `ctx.font` of the panels, the colour
    picker's block and the labels goes through `setFont`, which keeps the string on the context (`__vf`, with the canvas's
    size then); `textW` keys its memo on that (a map a font, no concatenation). A font set any other way (the context's own
    setter, which `setFont` tags), `ctx.restore()` and a resize forget it, and `textW` reads `ctx.font` once as before: never
    a wrong width. `vfont` hands back the same string for the same size and weight.
  - Wraps remembered (`wrapLines`, `TXW.w`; since v289 the shared part `wrapLines`): by font, width and words, so the dry pass and the drawing share them and a
    second visit wraps nothing; frozen, past 3,000 forgotten, cleared with the widths (also at the headset's font check).
    A line's width is its words' widths and a space's added up; only within `WRAP.m` (3 px) of the limit is the line
    measured whole. Headless (bliss-xp, 162 items, a selection change): `ctx.font` read about 1,090 times before, none
    now; widths asked about 1,090 before, about 260 now (first visits; about 280 on a second, with 0.1 `measureText`); 34
    `measureText` before, 12 now; about 46 wraps remembered and 3 worked out a selection. Painting in software the largest
    paint frame of a selection went from a median of 18 ms to 11 (19 to 10 on a second visit).
  - The pane painted in two parts (taken out in v258: the headset missed more frames with it, below): after the frame it
    waited, a pane whose content showed 500 px or more was drawn down to the block boundary nearest its middle and sent,
    the rest on the next frame. Split where a block ends: a shape crossing the second part's clip is rasterised a hair
    otherwise near the edge (17 cube panes differed by a few pixels when split at the plain middle).
  - Labels of one size (`LBLX`, `labelPaint`, `labelRedraw`, `labelSend`, `labelAspect`, `e8_xr.js`): the hover's and the
    selection's label keep a 1024 x 56 canvas and texture (wider, in steps of 256 px, once for longer words, and so they
    stay), clear only what was used, send only the columns used now or before (`texSubImage2D`), show them through the
    texture's repeat (the sprite and the sign read it) and take their proportions from that width, so the words are as
    large as before. No mipmaps (`LBLX.mip` false; true makes them after each send): headless at 18 to 22 px tall, about a
    label's size in a Quest at any distance, the words are sharper than mipmapped and their edges change 2 to 3 % as they
    move a fraction of a pixel, against 1 % mipmapped; at 1:1 the new sprite draws the same pixels as v255's (within 1).
    Headless, 162 hover changes: 156 `texImage2D` (6.6 MP) and 324 canvas resizes before; 3 `texImage2D` (the hover label
    made, or made wider) and 6 resizes now, one `texSubImage2D` of about 45,000 px a change, no mipmaps.
  - Byte for byte: the 162 Item panes, both labels' words, the panel's regions, lit rectangles, bars and pickers after a
    selection are the same as v255's (`h2.mjs` harness, kept outside the repository).
- **What v257 changed** (the review of v256):
  - The kept font is forgotten also by `ctx.reset()` and by a canvas's width or height set, even to the same value (both
    reset the context's font; `fontTag` wraps `reset` and sets the canvas's own `width` and `height` accessors). A font
    string the browser refuses is never kept (`fontOK`: tried once on a canvas of its own), so `textW` then reads `ctx.font`.
  - Two fixes to the pane's two parts (the second part run first when pending; only regions above the split live between
    the parts), gone with the two parts in v258.
  - The labels show their words' width less half a texel (`labelRep`): the quad's right edge at column `w` blended the
    plate's last column with the cleared one past it (linear, no mipmaps) and faded its edge.
  - Left: the press's own frame (`quietFrame` and `lookKey`, `e6_items.js`, key on `STU.sel` and `STU.hover`, so a change
    visits every item and gathers every look again): gathering only the two items that changed is not plainly safe, as a
    look also depends on groups, cut-outs, hot corners and the members of a selected group.
  - Profile counts: `pane: paints`, `wrap: remembered`, `wrap: worked out`, `wrap: lines measured`, `text: fonts read`,
    `labels: sent in part`, `labels: sent px`, `labels: canvas made wider`; `panel: pane paints`, `P.paned` and
    `panel: pane patches` count a pane painted and sent.
  - The lesson: reading `ctx.font` is slow in Chromium (it is written out at every read); a memo keyed on a canvas's font
    must key on the font the code set, not on what the canvas reports.
- **What four rounds on the Quest showed** (1 December 2026; v253 to v258, bliss-xp, AR 120 Hz, the fixed view). Missed
  frames in 10 s (cycle in 20 s), v253 / v254 / v256 (two jobs):

  | Step | v253 | v254 | v256 |
  | --- | --- | --- | --- |
  | edit idle | 3 | 4 | 7 and 21 |
  | edit point | 60 | 32 | 28 and 23 |
  | edit select | 25 | 24 | 31 and 37 |
  | edit cycle (worst frame) | 105 (42.1 ms) | 89 (41.6 ms) | 101 and 84 (34.1 and 25.4 ms) |
  | edit cubes | 45 | 35 | 45 and 39 |
  | edit move | 24 | 23 | 35 and 34 |
  | viewing | 0 | 0 | 0 |

  - What worked: no shader program compiled on a hover or selection change (`xrWarm` with the scene's lights; the labels
    kept); the first-visit paint of an object's pane from about 32 ms to about 12 (widths and wraps remembered, the key
    never read from `ctx.font`: a read costs about 10 microseconds, 1,500 times a pane); the worst frame in cycle from 42 ms
    to about 20 to 25.
  - What did not: the count of missed frames while selecting. Editing at rest already uses the frame: traced, the main
    thread is busy 7.2 ms a frame (p95 8.6) editing idle against 6.3 viewing, script 4.4 against 3.8 ms, the wait for the
    GPU's fence about 1.8 ms. With about 1 ms of slack, a pane paint of about 6 ms or a label upload of about 0.5 ms each
    still costs frames (`texSubImage2D` from a canvas or from pixels costs the same on the main thread, 0.51 to 0.57 ms a
    call; sending part of the texture, or no mipmaps, did not make it cheaper): a hover change about 0.3 missed frames
    through the label, a selection about 1.6 through the panel and 0.45 through the label.
  - The pane in two parts made it worse (interleaved A B B A, edit cycle of 20 s, job `20261201-214019-tt0a`): two parts
    105 and 101 missed, one part (`SPLIT.h` 1e9) 72 and 58; the worst frame unchanged (19 to 24 ms). Two parts of about
    3 ms each made two frames cross the edge where one part made one. Taken out in v258: the pane is painted and sent in
    one part a frame after the press again (`P.dfr`), byte for byte the same panes (162 of 162).
  - The base cuts measured alone, interleaved (job `20261201-213414-3ukd`, edit idle): the tags of moving objects frozen,
    script 0.17 ms less, misses not shown; tags placed every fourth frame 0.08 ms; the editing lines hidden 0.15 ms;
    picking off 0.1 to 0.17 ms; a bounding-sphere reject before the pick gains nothing (three.js's `Mesh.raycast` already
    rejects by sphere); all three off together about 9 fewer missed in 10 s and 0.3 ms, but that is editing with no looks
    and no picking. Even viewing has a p95 of 8.9 to 9.3 ms with 0 missed.
  - The rules it leaves: (a) measure a change on the headset interleaved A B B A in one job: the idle count drifted from 4
    to 6 to 14 to 21 within a day, and a comparison across jobs proved nothing; (b) an estimate from switching something
    off is an upper bound, not a forecast: three such estimates did not hold; (c) cutting one long piece of work into two
    medium ones costs two frames when the base leaves no slack: never split work across frames unless each part fits the
    slack; (d) a memo's key must be something the code already holds: reading it back from the browser (`ctx.font`) can
    cost more than the work it saves; (e) what would change the count now is taking the pane's paint and the label's
    upload off the main thread (an `OffscreenCanvas` in a worker, `ImageBitmap` transfer) or cutting editing's base frame
    by about 1 ms, and neither is a small change: left for later, on the owner's word.

### Editing

  v258 on the Quest afterwards (the plan twice, the fixed view; missed in 10 s, cycle in 20 s): select 13 and 5, cycle 74 and 53
  (worst frame 40.9 and 29.7 ms), point 37 and 18, cubes 24 and 28, move 34 and 22, idle 28 and 28, viewing 0 to 5. The
  headset's base had drifted further that evening (script when only viewing 3.1 to 3.5 ms against 2.7 to 2.9 in the
  afternoon, on the same code), so idle's 28 is the base, not v258: only interleaved stretches compare.
- **Editing**: off by default; *Edit* on the Scene pane turns it on for this device (`studioEdit`; `&edit` too), never
  in `state()`; refused (greyed, *This scene is locked*) while the station's story is locked (`HOST.anchor.locked`
  there: *Lock this story*); not offered at all with `&visit` (a visitor's kiosk: no Edit, no Upload, also with
  `&upload` in its link). *Undo* takes back this device's last 30 changes. In a headset the ray lights and names an
  item and the trigger (or a pinch) selects it (nothing: clears); the grip carries an object or a sound as the design
  room's miniatures (its offset from the hand kept, turning with the hand while free moving is on, else only about the
  vertical) and a cube (level, only its yaw turns); both grips size an object (a twentieth to twenty times) and move it
  with their middle; a selected cube's 8 corner balls stretch it (the opposite corner stays); let go, it stays and its
  record is written. The sticks while something is carried by one hand (the owner, 6 November 2026, and 3 December
  2026: "the stick should always turn an item around its own axis", the trigger flipping the sticks "so that one handed
  can still access all options"; `holdSticks`, `holdTurn`, `holdApply` in `engine/e8_xr.js`) have two roles. The *size
  stick* (the left one) up sizes it up and down sizes it down (twice the size in 1.5 s held fully, about its middle, a
  group about its pivot; a twentieth to twenty times and each record's own limits, as both grips and the size steps: an
  object's cut-outs and following sounds scaled with it, `scaleFollowers`; a shape's, a cube's and a cut-out's sides; a
  sound's reach; an empty has no size; never while its path is recorded, nor when it is moved without editing); its
  left and right *tilt* it. The *push stick* (the right one) up pushes it away along the carrying line and down pulls it
  in (its reach, 0.15 to 8 times); its left and right *spin* it. While the carrying hand's trigger is held the two
  sticks swap their whole roles, so one hand alone sizes, tilts, pushes and spins. The other hand's stick counts only
  while that hand carries nothing else; a hand that carries something else has only its own stick, in its side's role,
  swapped by its own trigger (both hands on one thing: either trigger). *Spin*: about the thing's own upright axis
  through its own middle (of its three own axes as it is shown, the one nearest the room's vertical, pointing up:
  `ownUp`), 90 degrees a second, pushed right its near side goes right (for a level thing, the old turn about the
  vertical). *Tilt*: about its own axis that faces you (of the two others, the one nearest the line from its middle to
  your head, pointing at you: `ownFacing`), as fast, pushed right its top goes right as you see it (clockwise seen from
  you). Never the room's vertical for a tilted thing, never the line to the head itself: an own axis, chosen as that
  stick's left and right leaves the dead zone and kept until it comes back into it (or the roles swap, a hand re-grips,
  the carry ends), ties going to y, then z, then x (`ownNear`), and never the axis the other stick is turning it about
  at that moment (the `skip` of `ownUp` and `ownFacing`, so two sticks never turn one axis); a turn about an own axis keeps that axis's direction in
  the room and the middle where the hand holds it. The turn so far is `G.sq`, a quaternion in the thing's own frame
  multiplied on the right of the hand's (`ownTurn`), so it composes with the hand's own turning, the size and the reach
  without drift; taking hold, re-gripping (`xrRegrip`: what it shows becomes `r0`, `G.sq` back to none) and the trigger's
  edges never make it jump. What cannot tilt has *spin* on both sticks' left and right: free moving off (a thing tilted
  already keeps its tilt and spins about its own upright axis), a trigger cube (always level), a group (level: `G.sth`
  adds to its `T.th`), a thing whose path is being recorded with *Stays on the floor* (`recFloor` keeps it to a turn
  about the vertical, so a tilt would show nothing); a sound only moves. `ownNear`, `ownUp`, `ownFacing` and `ownTurn` read nothing of the studio's
  own state, so since v270 they live once in `tools/engine/e5_xr.js` (the parts `HOLD`, `holdDz`, `holdTrig`, `holdInit`, `OWN_ORDER`,
  `ownNear`, `ownUp`, `ownFacing`, `ownTurn`, `ownIdx`), pasted into the studio's `e8_xr.js` by `//#use` (the build runs `expand()`; `tools/engine/all.mjs --check`
  proves the text the same in `stories/studio.js` and every story) and used by the stories' carry as well (`docs/agents/shell.md`, "The sticks while
  carrying"). The studio keeps its own `steers`, `trigOnly`, `trigFree`, `holdStick`, `HS` and `holdSticks`, which have other targets (items, groups), another signature and
  paint mode.
  The carrying hand's trigger is only that modifier (`trigOnly`: a controller's; a tracked hand's pinch carries and
  selects as it always did, and a source with no gamepad, which cannot swap them, keeps its trigger as before): while the hand carries an item or a group its trigger selects nothing, clears no
  selection, presses nothing (item, panel, bar, floor, the shell's panel), paints nothing (`trigHeld` in `paintXR`, also
  held on after the carry until it is up) and makes no sound or buzz; a press or a button held as the carry begins is
  dropped (`trigFree`: nothing fires when it comes up; a colour drag ends as it would), and a trigger pressed during
  the carry leaves nothing waiting (`selectstart`), so letting go of the grip first fires nothing either. The other hand's trigger works
  as ever. A dead zone of 0.2, the rate the push's square past it; part of the carry (its records written with the
  carry's, `carryWrite`: an object's, a shape's, a screen's, a painting's and an empty's full `q`, a cut-out's own turn (`cutRecOf`), a cube's `yaw`, so a
  peer sees what the carrier sees; no new key, nothing new in `state()`, no `FORMAT` change; one Undo step); a path
  being recorded takes the turns and the push, never the size, and its samples hold the holder's whole turn
  (`recSample`; *Stays on the floor* cuts it to its yaw as ever); a locked item is refused as the grip is, so the sticks
  never reach it; nothing scrolls the panel meanwhile. No garbage a frame (module-level `HS`, `HR`, loops, not
  closures). A line on the headset's card under *Carry it* says it (`holdSay`: tilt or spin by what the thing can do,
  and the trigger's swap), and so does the foot of the panel. In VR, while nothing is carried, the left stick
  walks you through the scene and the right stick turns you 30 degrees a flick (the scene moves, `XR.walk`, never the
  rig; per device, reset by Recenter, at a station too, never written to the room). A carried *panel* (v270) gets the panel's
  sticks as in the stories: push away and nearer, and the spin (both sticks' left and right), never a size or a tilt; with
  Free moving off its spin is kept for the next carry (`G.ps`, `XR.pSpin`, with `XR.pYaw` as in the stories), and it is re-taken
  when Free moving is switched during the carry. Up pushes away for the panel too (it used to pull nearer). The studio's scene
  is never carried (the grip on it does nothing: its frame is the room's), so the scene's push and spin of the stories have no
  counterpart here, and its own `xrFace`, `xrSceneRot` and `xrSettings` stay as they were. The headset's own copy of the Stories
  screen is gone from the studio (v270): its Stories button shows the shell's, `xrHome` from the shared parts, as in a story. Its
  foot hint adds "panel: push away, spin". These are the studio's own sticks: the
  left stick clicked twice (the shell's moving with the sticks, the same setting as in every story, VR only) switches them to
  moving you, also while something is carried, which comes along in the hand, and back (`stickMove`, by the
  shell's numbers, the scene moving as with its own walk, in a shared room too; the notice, the menu row's note and the
  card's line under *Carry it* say which: "The studio's two stick modes" under "Four headset settings"); in AR you walk
  for real, and objects stand on the real
  floor (the session's `local-floor`, its height in the renderer's space from `frame.getPose`; at a station the room's;
  in the headset bench's fixed view, since V1c, that view's own floor, 1.6 m under the head: `xrFloorRead`, below).
  From the inside (models can be touched and moved from the inside): when
  the ray finds nothing at all and the controller is inside an object's unseen box (a room scan you stand in), that
  object is pointed at, the smallest such box if several (`rayPick(ray, { inside: true })`, `insidePick`; anything the ray
  finds wins; it beats the floor), so the trigger selects it and the grip carries it, as cubes have always worked; on a
  page the same for the camera in Walk view, a click on the floor still walking. *Hold it* (a selected item's headset card,
  under *Carry it*): the next grip of either hand, wherever it points (not at the shell's menu or a station), carries it
  from where it stands as a grip on it would (a group as a whole), one Undo step; once, then disarmed (again, another
  selection, editing off or the session's end disarm it; `XR.hold`, `holdHover`). A stick pushed up or down while its ray
  is on the studio's panel (or its copy on the menu's Story tab) scrolls a pane taller than the panel (a dead zone of
  0.2, faster the further pushed, from a third of the speed to all of it in 0.8 s held, stopped at either end as Up and
  More are: `stickScroll`, `X.scrollMax`), never while something is carried (the sticks steer it); there the left stick does not walk nor
  the right stick turn. No other story's headset panel scrolls with Up/More buttons (the design room's
  prop card cuts a long list of params short and says the page's card lists them all).
  On a page a click selects, `TransformControls` move, turn and size the selection (W, E, R, or its card's buttons;
  cubes take per-axis size from R; sounds only move), the views are *Orbit* (round the scene) and *Walk* (first person
  at 1.6 m: W A S D or the arrows, drag to look, a click on the floor walks there: where cubes trigger on a page), and
  Delete, Duplicate (D) and Undo (Ctrl+Z) work from the keyboard. Walk view's mouse (as in most games): a
  drag looks the way the mouse goes (right looks right, up looks up), and a click with a mouse grabs it (the browser's
  pointer lock, `GRAB` in `engine/e7_explore.js`): the mouse turns you, W A S D walk, a crosshair in the middle where a
  click selects or walks (`clickAt` at the page's middle), a line under the view saying how; Esc lets go (the browser's
  own; the studio's Esc deselects nothing then), as do leaving Walk view, explore mode or the page. A browser without
  the lock just clicks, and so does one whose request was refused (as within a second of Esc) for 1.5 s. Orbit view has
  no lock. New items go 1.5 m in front of you on the floor (a
  model's lowest point on it), selected.

### The panes

- **The panes** (page HTML and headset canvas twins, the same content): **Scene** (the scene and the scenes to pick
  from, a station's for everyone at it; *Edit*; *Save*, which says *Saved 22:41* (*by Anna* for another device's save)
  or why not; *Unsaved changes* while what is placed differs from what was last saved or loaded; *Load saved*, two
  presses; *Undo*; *Reset what I have seen*; on a page *Download layout.json*; the relay's state, or how to run one;
  *New scene*: on a page a field and *Make it*, in a headset *New scene...* asking the shell's keypad,
  `HOST.collab.keypad({ title, hint, value, max })`, no button without it; made by `POST /api/scenes` and opened as one
  picked by hand, editing on; *Duplicate scene* beside it (v167: the same field or keypad, filled with *<scene> copy*,
  `NS.from`; `POST /api/scenes { name, from }` copies every file and the saved layout, locks kept, no `.history/`; files
  not copied counted); *Copies of stories* (v170; `COPIES` in `e4_files.js`): the relay's scenes whose `layout.json` holds
  a story's arrangement (`HOST.arrange.list()`, read when the listing has a name like `<key>-copy[-n]`), each *Copy of
  <title>* with *Open*, which plays that story with the copy (`HOST.arrange.open`: at a studio circle you leave it for the
  story); a copy is never among the scenes to pick (a name like one waits for the list; one whose layout holds no story,
  `atelier-copy`, is then a scene like any other), never opened as a scene; one read at a time, again only when the
  names like a copy's (their times, whether they have a layout) changed or a layout of one was saved; and
  the studio's Save keeps a layout's `story` as it was read (`STU.story`, `keepStory`; "A story's copy" in
  `docs/agents/shell.md`); while editing, the scene's settings: *Other circles* and *Real world hides the
  scene*; *Examples*, the scenes that ship with the app: "Example scenes" below), **Add** (editing: the scene's models with their size and a warning mark, a grid of cards with
  their pictures and *Make pictures* on a page, its sounds,
  *Originals* folded, *Trigger cube*, *Convert every model*; *Shapes* (Cube, Sphere, Cylinder, Plane) and *Empty*; *From another scene...*: the relay's other scenes, then
  one's models (cards with the pictures that scene keeps, as the Add pane's; a plain tile where it has none, v165:
  `pvFrom`, `cardPic`) and sounds, `models/` and `sounds/` first, its originals folded; a press copies the file in at the same
  path, a new name when taken, `POST .../copy`, with the files a non-GLB model names that its scene has, found as the
  Upload pane's plan finds them, one whose path is taken here kept as this scene's, an OBJ and its MTL under
  `originals/`; then placed as Add places it, one Undo step; each scene keeps its own copy. New scene and From another
  scene only with a relay that takes uploads, never read only, `&visit`, editing off (the copy) or a locked scene),
  **Item** (the selection's card and its controls: lit or as scanned, the clip and
  *Loop* / *Once* / *Off*, *Always* / *When shown*, *Turn 90°*, *Stand up*, *On the floor*, size steps,
  *Duplicate*, *Delete*; a cube's size steps, *While inside* / *Stays once entered*, *Pick what it shows* and *Pick
  what it hides*, pointing at items to add or remove them until *Done*, and what it shows and hides as buttons (one
  flashes the item's box in the scene for 1.6 s while editing, green if the cube shows it and red if it hides it;
  *Its card* opens the item's card; ✕ takes it off the list, one Undo step); a sound's volume, reach, loop and start),
  **Items** (every item a card in the Add pane's grid look, page and headset alike, `itemCard`; an
  object its model file's picture exactly as the Add pane shows it for that file, else the plain tile with its kind; a
  shape, a sound, a trigger cube, an empty and a cut-out cutting nothing a tile drawn for it in its colour, `tileFor` in
  `engine/e7e_pics.js`, one canvas a kind and colour, the page showing it as a data URL; its name, a short line, *1.7 m ·
  24k triangles*, *Sphere*, *Sound · follows Dancer · Head*, *Cube · shows 2, hides 1*, *Empty*, and a faint one; 🔒 and
  *moves* marks, and the faint line says what moves it, *spins*, *recorded path*, *follows people* (a headset has no tooltip); groups first, a heading each, `.stu-gh`, a press selecting the group, with their members'
  cards under it; an object's cut-outs tags on its card, a press selecting one; the selected card's border in the accent
  colour, one on a cube's list being picked green or red, a cut-out's tag too; a press selects it or, picking, picks it;
  with a cube selected *Shows* and *Hides* under every card but the cube's own and under each cut-out's tag (in the
  headset the tag keeps the card's whole width, its toggles on a row of their own), one Undo step each, page and
  headset, regions `tick:show:<id>` and `tick:hide:<id>`; the
  headset's canvas three a row, a row as tall as its tallest card, `drawItemCards` in `engine/e9_panels.js`, paged by Up,
  More and the stick; the card faces and headings keep the rows' ids, `sel:<id>`; which GLB stands for a file worked out
  once a render, only when an object's card asks; no layout or `state()` change) and
  **Upload** (pages only). `&tab=scene|add|item|items|upload`, `&view=walk`.

### Saving

- **Saving**: *Save* writes what is placed now to the relay's `layout.json` (for everyone at a station); a read-only
  source offers *Download layout.json*. Outside a room what is placed is also kept on this device
  (`studioDraft.<source>.<scene>` in `localStorage`, a second after each change), and opening the scene with a draft
  newer than the saved layout and different from it offers *Your unsaved changes from <time>: Restore / Discard*.
- **The headset bench's dry run** (v241, `tools/bench/SPEC.md` 19): while a bench job runs (`HOST.bench.dry()`) the
  studio writes nothing: `call()` refuses every method but GET and HEAD, `upPost` refuses, and `store.set` stores nothing
  (the draft, `studioEdit`, the last scene), each said on the console as *bench: not saved (...)*. `STUDIO.bench` gives the
  bench where items, panel buttons and the main panel stand in three.js's space and what a ray would pick
  (`items`, `button`, `panel`, `pick`, `rec`, `state`), so its pretend hand edits through the studio's own input: the
  ray, the trigger on the Edit and Undo buttons and on items, the grip carrying one, the stick sizing it.

## Example scenes, placement, shared rooms and trackers

### Example scenes

- **Example scenes** (`docs/history/studio-spec.md`, "Example scenes"; `engine/e7g_examples.js`). A folder `examples/` at
  the app's root holds scene folders and their listings exactly as `tools/studio/scan.mjs` writes them
  (`examples/index.json` and `examples/<name>/files.json`; `&examples=<a relative folder>` picks another, `'examples'` by
  default: the tests point it at `tools/studio/test/examples/`, whose `tiny` scene `tools/studio/test/make.mjs` writes). The
  first is `bliss-xp`, the XP room (`tools/studio/xp/make.mjs`); then `dub-techno` (`tools/studio/dub/make.mjs`) and
  `studio-tour`, a stand for each feature (v199, `tools/studio/tour/make.mjs`). The Scene pane lists them, page and headset (*Examples
  (they come with the app)*): *Open* (the scene from that folder, read only, as `&scenes=examples&scene=<name>` opens it;
  editing works on this device, *Download layout.json* keeps it; *Back to your scenes* returns to where scenes came from
  before) and, with a relay that takes uploads (page and headset), *Copy to the relay* (a free scene name, the
  example's, else numbered *bliss-xp 2*; `POST /api/scenes`; every listed file fetched from the example and uploaded to the
  same path through the studio's own upload path, `upSend`, straight into R2 where it can, its pictures too; then its
  `layout.json` saved through the layout endpoint; the progress on the pane, a file the relay refuses said and the rest
  copied; then the copy opened from the relay, with editing on away from a circle). At a shared room's circle the scene is the room's and the folder this device's, so the example's button opens it from the
  relay for everyone at the circle (`exAt`): the relay's copy, else copied there first under its name and then opened
  (`openScene(name, 'pick')`, which the shell publishes as the station's state; editing left as it was); Copy pressed there
  opens its copy for everyone at that circle, if this device is still at it when the copy is done and every file came
  through. The relay's copy is a whole one only (a copy under way or broken off
  opened for everyone would empty the circle's scene): a scene of the example's name with its layout (written last) and at least the
  example's files (`exOnRelay`). One that is not whole waits while its listing changes, a copy under way here or on
  another device (*Being copied...*, greyed; `exPart` `'busy'`, its listing seen changing within the last minute,
  `EX.quiet`, by `exSaw` every frame), else (a copy broken off) a press finishes it there: only the files the relay has not
  got, its layout only when it has none (`exCopy(name, into)`, also when `POST /api/scenes` answers 409 because another
  device made it a moment ago); a layout event of the relay's watch has the scenes listed again, so other devices see it
  land. Off a circle, a name taken meanwhile (409) takes the next free one. Greyed only while it is the circle's scene,
  while the circle's story is locked, while it is being copied, or (no whole copy on the relay) while the room has no relay
  that takes uploads, an amber line saying which (`exWhy()`). A device with an example open as it
  comes to a circle goes back to the relay with no scene open, the scene then the room's (`exLeave`: from `collabApply`
  before the room's state applies, from `collabState`, which the shell polls on its own timer, and every frame; once, so a
  slow answer from the relay is never thrown away): what goes out to a circle is never the example's folder's. The relay
  serves `examples/` as an app folder (`APP_DIRS`, deeper than the others: a scene's files are, `APP_DEEP`); `sw.js` treats
  its files as app files, network first (never in `SHELL`). `STUDIO.examples()` for tests (`at`, `why`, `relay`: the
  examples with a whole copy on the relay; `parts`, those whose scene there is not, `'busy'` or `'broken'`). Nothing of it in the layout or the room (no `FORMAT` change).
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - Not opened, the note says so: *Copied bliss-xp to the relay as bliss-xp, but 1 file could not be copied: ...
    - `EX.quiet` (ms) shortens the minute after which a scene not whole whose listing is still is broken off.

### Placement in a headset

- **Placement in a headset**: life size, as the design room's table. Outside a room the scene's origin is the rig's
  floor point: where you stood as the session or the studio began, facing your way (anchored with `HOST.anchor` when
  Anchor is on, so an exhibit comes back at the same place in the real room). At a station in a shared room (the owner's
  rule: everything aligned to the room's marks, the circle only the entry, so moving the circle never moves the scene)
  the scene's frame is the room's: room coordinates as
  `shared.js` keeps them (the floor at y = 0, the origin and axes the room's; on a room calibrated on its floor spots,
  spot A on the floor and x towards spot B). The rig stays the station's spot (its panels float there), and `xrPlace`
  hangs the scene from it at the room's origin (`xrRoomBase`: the inverse of the rig times the shell's room matrix,
  `HOST.room.matrix()`, each frame, so the scene holds still while the circle glides), so every item stands at the same
  place in the real room whichever circle shows it and wherever that circle stands, and moving or turning the circle
  (the grip, the map, Move here; Arrange all leaves studio circles alone anyway) moves nothing of it; walking into the
  circle (or *Go in*) still enters the studio there. The VR stick walk still moves the scene for one headset. Pages draw
  the scene in its own frame. A layout made before v125 stood round its circle: **Move the scene to this
  circle** (the Scene pane while editing at a studio station in a room, page and headset alike, with a note that the
  scene now stands on the room's spots and its circle is only the way in; `sceneToCircle`, `circleBlocks` in
  `engine/e6d_shapes.js`) takes every item's placed pose through this circle's spot (`x' = spot + turn(yaw) x`, the
  station's record's `x`, `z` and `yaw`): every kind with a place (`CIRC_KINDS`, the same kinds as `GROUP_KINDS`): the
  objects', shapes', empties' and paintings' places and turns, and since row SM (the owner, 8 December 2026, late
  evening, asked whether they should move too: *Move them too*) the screens', link cards' and data networks' too, a data
  network's card where it was left with it (its record's `card`, V2: in the items' frame as its place is, so its place and
  turn go through the spot, its `ts` kept and `h` let go); the cubes' places and yaws, the sounds' places (one following
  something keeps its offset `o`; its own `p` is where it stands when what it follows is not there), a sound's own
  recorded path (its keys are in the scene's axes, so turned with it: `pathTurned`) and a linked copy's pose (`pf`'s `at`
  and `yaw`, P5: "Prefabs"); nothing in an item's own frame (cut-outs, offsets, the other items' paths, motions,
  behaviours, a data network's nodes, pictures and labels; a motion about the scene's x or z axis keeps that axis, so turns
  by other than quarter turns change its direction in the room). One change (one Undo step), every record written, shared
  and saved; refused while the scene is locked (*Lock this story*: editing is off then, so it is not offered), while an
  item is locked in place (*Refused: Box is locked in place...*, naming each, as a group's move does; a screen, a link
  card or a data network too, by itself or through its locked group: new with SM, as the move left them where they stood
  before and so never asked) or while a change is open on this device (a hand or a drag carrying something, *Record*
  running to *Stop*: *Refused (nothing moved): something here is still carried or recorded...*, since `change()` would
  join that step, which knows only its own items, so Undo could not take the move back). `CIRC_KINDS` is `GROUP_KINDS`
  itself (one list: a new kind a group holds moves too, and must have a `p` and, but for a cube or a sound, a `q`). On the
  other devices every moved item glides to its new place in a quarter second (`applyRec`'s glide from the room), a data
  network's card with it (NETV's `card.shared`, `DN_GLIDE`); a card someone holds when the move is pressed stays in their
  hand (a place a device holds wins until let go) and their next write puts it where the hand is, which Undo then takes
  as a card moved by hand since. Undo keeps a data network's card where it stands (V2), except Undo of this move: each
  data network's entry in the step keeps the circle and the card the move wrote (`circ`), and `undoList` puts the card
  back as it was when nobody moved it since, else (moved by hand since, or first left somewhere after the move) back
  through the circle with its network (`circleBack`), so it stays where it was left beside it. What does not move: what has no place (a group but for a linked copy's pose, a sequence, a Small World
  network: its nodes and board are items and move), what is each device's own (hand trails, a data network's selection,
  the card of your own), and the stage's floor and sky, drawn round the scene's origin. Known: a room scan is an object
  (`addScan`, "The room scan") and moves as one, so after the move it no longer lines up with the real room; a thing on a
  wall *in its direction* takes that direction from the scene's origin, so its wall can change. The grip on nothing moves
  only the panel. In VR a dark floor with a faint 1 m grid and a
  soft sky (`stage`, round the scene's origin: at a station the room's); in passthrough none of it. Untested on a
  headset: how a scene on the room's frame feels at a circle across the room, and that a real room's frame lines it up.

### Shared rooms

- **Shared rooms**: "The studio in a room" under "Shared rooms"; `state()` in "What each story shares". Items from the
  room glide there in 0.25 s unless carried here (the carry wins until let go); one effect, `beh`, a behaviour's driver's
  samples ("Behaviours" above); `view()` null; `place` and
  `panel` as the design room's (only the panel moves). Its station's icon is its own miniature, `studio.stage`
  (the design room's build skipped it: not a prop).
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - A scene emptied at a station by hand and left unsaved comes back as saved for a device that arrives later (its state then holds no item): Save the empty scene to keep it so.

### Trackers

- **Trackers**: props that follow one of the PC's Vive trackers and a Mixamo character worn with trackers, its
  lining up and its takes: "Props on trackers and a character worn with them" below, and "Vive trackers" in `docs/agents/shared-rooms.md`
  and its area notes for the bridge, the relay and the shell.
- For tests and the console: `HOST.cur.peek('STUDIO.state()')` (where things stand: the source, scenes, the scene, its
  items, editing, the selection, unsaved changes, Saved).

### The Bliss XP room (example scene)

- **The Bliss XP room (example scene)** (`tools/studio/xp/README.md`, `COMPONENTS.md`). `examples/bliss-xp/`: the music video "Bliss (Windows XP)" by anabology taken apart and built again
  as a room, every part our own (no frames, people, logos, the real system's sounds or lyrics; Clippy in the assistant's
  part, our own paperclip): 58 models (the boot and welcome screens with our emblem, the windows as Luna slabs with their
  buttons in relief, the taskbar's pieces and the Start menu, the icons, the Recycle Bin, balloons that pop in, the giant
  arrow cursor, the hand, the hourglass, the door that opens onto the hill, the solitaire win bouncing out of the wall,
  Media Player's 3D bars, the drag trail, the clear CRT, the flip phone, the duck, grass that sways, clouds, titles in
  3D, Clippy with his clips Chill, Blink, Wave and Dance on his deckchair; for VR our painted hill and sky and the
  starfield, for AR a painted wallpaper) as 65 objects, 14 synthesised sounds as 17 emitters at their objects, 11
  trigger cubes as a walk through the video (the entry, the grass and the error corner for everyone at the circle), 8
  groups; 67,346 triangles as placed in VR (50,254 in AR), at most 118 draws, 5.3 MB. In VR it stands as placed in a
  room of 5 x 5 m round the scene's origin; in AR it maps onto each headset's own walls by the `wall` behaviour, in
  clusters: on each wall anchors (`direction`) placed so that in the smallest room (3 x 3 m) they meet their wall where
  they belong, and their neighbours riding on them (the behaviour `item`), so a cluster stays one piece and the room fits
  rooms from about 3 x 3 m to 5 x 5 m (the desktop rides on the taskbar's bar on the front wall); Clippy's chat window
  slides along the walls with you (`wall`, `person`). It also uses `shows: 'ar' | 'vr'` and cubes' `all: true`. The floor
  things and the cubes stand round the scene's origin: start in the middle of the room, facing the wall for the desktop,
  and Recenter there (the boot screen says so; in a shared room put spot A there). What a cube starts is never on
  something an overlapping cube hides, and a sound it starts once is on an object that is always shown, placed where it
  belongs (`o`): an emitter is heard only as much as its object is shown (`layout.mjs`'s `checkLayout`). Made by `node
  tools/studio/xp/make.mjs` (deterministic; a failed build writes nothing; `--check` says whether the folder is current:
  the layout, the sounds and every model's glTF, geometry and clips byte for byte, the pictures Chromium paints by what
  they show, since its text drawing and encoders change between its versions; the 3D letters come from the font files'
  own outlines, not Chromium's drawing: `tools/studio/xp/README.md`), never by hand.
  It is interactive: icons open their windows, the start button opens the Start menu, the media player plays our own
  music, balloons burst, Clippy waves and dances, cards and pages can be picked up and crumpled in the bin, all by the studio's
  presses, hovers and sequences ("Things to press" and "What anyone can pick up" in `tools/studio/xp/README.md`; every
  interaction listed per component in `COMPONENTS.md`). The room stays our own drawings and sounds, and is still never edited by hand.
  - Also from the v165 contract (`docs/history/studio-spec.md`, moved from `tools/studio/SPEC.md`):
    - The windows', screens' and balloons' faces are unlit (`KHR_materials_unlit`, so they read as screens in any light), their bevels and raised buttons shaded by colours in their corners; the things (Clippy, the bin, the duck, the door, the icons) are lit.
    - Models whose clip should wait for a cube are placed with it and `anim: 'off'` (the door's Open, the chat's Nudge); balloons pop in with `anim: 'once'` and `start: 'shown'`.
    - The Bliss XP room's models are GLBs written by three.js r128's own `GLTFExporter` (opaque pictures as JPEG, at most 1,024 px), their clips node tracks only (no skins, no shape keys), each with its picture under `previews/`.
    - The Bliss XP room's sounds are mono 16-bit WAVs at 22,050 Hz, each placed as an emitter following its object (`on`).

### The studio tour (example scene)

- **The studio tour (example scene)** (v199; `tools/studio/tour/README.md`). `examples/studio-tour/`, made by
  `node tools/studio/tour/make.mjs` (`--check`; never edit it by hand; headless Chromium as the XP room's generator, whose
  `kit.js` it loads): a hall down -z from where you start with a stand for each thing the studio does, each with the thing
  working and a sign (its name as the studio's UI shows it, a sentence on what it does, what to do here), two boards at
  the entrance (*Studio tour*, and *Also in the studio*: uploads, Fewer triangles, the room scan, trackers, live sound, the
  output page's streams and loops, editing itself), and 26 stands in a teaching order (the basics, what reacts, what
  moves); a cube's stand has a locked pad on the floor where its cube stands. At the end a shuttle (one object, `shtl01`,
  and the group *Shuttle*) whose cabin is a personal trigger cube: inside it the hall goes and a world round the shuttle
  comes (a dome drawn from inside, 4.8 m round, no stand within it), with the VR goggles on a shelf and the game screen
  (v203, below). All our own and seeded; about 1.8 MB, 11,200 triangles and 74 draws of models as placed plus 68 shapes.
  `node tools/smoke.mjs --only 'studio tour'`. Untested on a headset: the walk itself (its length, about 35 m, with the
  sticks), the signs' reading distance, the shuttle's cube and world as you sit inside, the goggles taken from its shelf,
  the sounds' levels (unheard).
  - v203 (the owner's headset notes of 25 November 2026): every table sized to what stands on it (a table's size is
    [along the hall, height, across], its own x along the hall); the Sequences stand's block gone (a post under each
    light); the easel's front legs splayed outwards; the keyboard along the hall. The floor is tiles side by side
    (`layout.mjs` `FLOOR`, its tops 12 mm up; pads 24 mm), the shuttle's floor inside its hull. The build fails
    (`tools/studio/tour/checks.mjs`, also the tracker guide's) when anything overhangs its table (2 cm in at least) or
    two faces facing up (the floor's tiles, the stage's floor at 0, pads, tops of boxes and cylinders) overlap less than
    1 cm apart in height: such pairs flickered in a headset.

### Game screens

- **Game screens** (v203). A model's material named `GameScreen` (the studio tour's `models/game-screen.glb` on the
  shuttle's front wall; any model of the owner's may have one) shows the VR goggles' flight (`e6z_goggles.js`,
  `gogScreens`): this device's own while it wears them, else the newest flight heard at this station, else *Nobody is
  flying now* and the last flight. The wearer's device sends the game's status (`HOST.flight.status()`: counts, the
  protein scanned last and the next with their places, how far; never a pose) as the ephemeral effect `gog`, on a change
  at most twice a second and every 3 s while on, `{ on: 0 }` as they come off; one silent for 8 s is gone. Never in
  `state()` or the layout; older versions ignore the effect (no FORMAT bump). One mipmapped 1,024 x 512 picture on this
  device for every such material, drawn again only when its words change. `STUDIO.goggles().screen` for tests.

### The tracker guide (example scene)

- **The tracker guide (example scene)** (v200; `tools/studio/tracker-guide/README.md`). `examples/tracker-guide/`, made by
  `node tools/studio/tracker-guide/make.mjs` (`--check`; never edit it by hand; headless Chromium loading the XP room's
  `kit.js`, the tour's `parts.js` for its signs, `ik.js` and `bodies.js`): a walkway with the welcome, six stands of ways
  to wear trackers (11 trackers; lining up in a T-pose; 6 trackers; feet and headset; headset and controllers; headset and
  tracked hands) and a robot to try (two until v201). The robot is `bodies.js`'s mannequin (`HOST.bodies.mannequin()`, added for this:
  nothing in the app calls it) exported as a skinned model with Mixamo's bone names; every move is `ik.js`'s, baked: a
  performer's joints turned by a few simple moves, each tracker, headset, controller or tracked wrist fixed to one of its
  bones, lined up as the studio lines up (v201: `fit` with no headset, else sized by the headset's height; `match`, the
  build failing if any device is tied to another part than the one it is worn on), `calibrate` and `solve` (`'any'`: the
  same pose as the older setups gave) at 60 Hz, `sample` at 20, `clipOf`. One `robot.glb` holds every clip; each stand places it beside its own pucks model (the targets as bones of
  their own, tagged with their part) with the same clip name, in step on the scene's clock. Stand 2 adds `character.glb`
  (orange, its armature 0.8, standing in its T-pose beside the robot during the countdown, then slid in and sized by `fit`:
  the robot wears no headset) and a countdown; then a line from each puck to the part it is tied to, each lit in `match`'s
  order, gone as the character starts to follow (`ln_<id>` bones in the pucks model). The robot to try carries `puppet`
  `{ rig: 'any' }` (worn by nobody; one is enough since v201, any mix being one way to wear it): *Line up with the
  performer* on its card, with editing on (not with `&visit`, which the *Tracker guide* card's link uses). Beside it (v204) the
  mirror (`mir008`, `puppet.mirror` 1.6: you stand on the pad 1.6 m in front of it) needs nothing but a headset, visiting
  too; its sign 8 and spoken line 8. The spoken lines
  (`script.json`) are sounds only once `voice.mjs` has rendered them (Kokoro, `af_heart`): a pad and a personal cube per
  stand plays its line, a press on its sign (`who: 'own'`) again. About 2.8 MB without the voice; 31,000 triangles and 41
  draws of models as placed. The head's puck on the front of the head (the owner); the knee's on the thigh, 80 % of the way
  to the knee (an assumption, `KNEE` in `parts.js`). Studio code unchanged. `node tools/smoke.mjs --only 'studio guide'`.
  Untested on a headset: the walk, the signs and the pucks' small tags at reading distance, fourteen skinned figures'
  frame cost on a Quest, wearing the robot with real trackers; the voice (not rendered, unheard).

### Untested on a headset

- **Untested on a headset**: the grips, the corner stretch, the VR stick walk, objects on the real floor in AR, the
  emitters through HRTF and streamed sounds on a Quest (`createMediaElementSource` there), the frame rate with the
  397,066-triangle scan, the memory peak while its 8,192 px JPEG is decoded before it is drawn down, how the flat-shaded
  lit scan looks, *Studio here* and standing in the studio's circle, the visitor kiosk in a headset, *Convert on a
  laptop* and the folded *Originals* on the headset panel, the Relay password row reached from a studio 401, a group
  carried and sized by real grips, a model inside out seen from within on a Quest, *Fewer triangles* and *Change texture*
  in a headset (how a lighter scan looks life size, the pause while a big scan is made lighter there, a GLB written
  there: its textures encoded and uploaded from a Quest, its memory), the Upload pane's pictures on a real GPU, the Add
  pane's grid and the Items pane's cards on the headset panel (how the cards, pictures and tiles read, paging by Up and More,
  *Shows* and *Hides* pressed by a real ray) and a picture drawn in a
  headset session (inside its frame callback: a GLB a headset's Save writes), shapes
  that hide things in AR against the real room and with the shell's real-world occlusion, an empty's cross, a lock
  refused by real grips (the buzz), the other circles hidden at a studio's circle and the lobby hook as a headset walks
  into the lobby, and how the `studio.stage` icon reads across a room. The pretend headset in `tools/collab.mjs` works the triggers out in the
  page with the renderer told it presents for that moment, so the real per-frame headset path is untested on a device.
  Unheard: the converted mono sounds and `first_room.mp3`. Untested anywhere but headless Chromium: a real folder
  dragged from a desktop file manager (only a synthetic drop and *Choose files*), Safari, iPhone and Firefox
  (`OfflineAudioContext` rates, `webkitdirectory`), uploads from GitHub Pages to a relay elsewhere, a streamed sound on
  a renewed context or reaching its end without a loop, and a plain `.gltf` with an external `.bin` (no test file).

## Live sound (v162)

A sound whose `file` is `'@live'` (`LIVE_FILE`, *Live sound (from the output page)* first in Add's sound list; on its
card *Live sound: on / off*) plays the room's live sound (the output page's stream, `docs/agents/shared-rooms.md` "Live
sound") from where it stands: the shown live item nearest the listener (a handover only when another is 0.5 m nearer)
claims the shell's node (`HOST.collab.liveClaim('studio')`) into its own gain (`vol`, its fades) and an HRTF panner as
`emitStart`'s (`liveEmit`, `e6_items.js`); none shown, the scene not on show, away, another context or `dispose`: let go,
and the stream plays everywhere at the shell's level. Never fetched or decoded (`it.F` null; `norm` drops `sync`, `skip`,
`len` for it). Turning it off asks for a file (the one it had, kept in memory only, or one picked from the scene's sounds).
`STUDIO.live()` for tests; smoke `--only 'studio live'`. `docs/history/studio-spec.md` "Live sound".

## Props on trackers and a character worn with them

### The trackers here

- **The trackers here** (`engine/e6k_trk.js`, `trkStep`, first in `behaveStep` each frame): the shell's
  `HOST.collab.trackers()` (`{ id, name, p, q, ok, k }` in room coordinates; guarded: an older shell gives none), only at a
  studio station, where the scene's frame is the room's (a tracker's room pose is the scene's, nothing turned).
  Each one's last pose is kept per station (`TRK.last`): a tracker not seen holds it; another station starts with none.

### Props

- **Props** (phase 1): an object's, a shape's or an empty's record may carry `trk` `{ id, o, q }` (its tracker's serial;
  the item's pose in the tracker's frame, to the mm, turned but not scaled, 4 decimals). Drawn by the pose pipeline's base
  stage (`POSE.base` = `poseBase`: a tracker first, else a behaviour's, `behaveBase`; set only while the scene has
  either), so a path and a motion draw over it and the record never changes; never seen here: where it is placed; it
  rests at its placed pose while held here or paused. The card's *Follows a tracker* (page and headset, editing on):
  *None*, the tracker (a list by the room's names, else serials), *Snap onto it*; choosing keeps it where it stands, None
  leaves it where the tracker had it; one Undo step each, refused while locked in place. A sound may follow it. A copy
  follows no tracker; a GLB switch turns the offset by the baked turn (`switchedRec`).

### A character worn with trackers

- **A character worn with trackers** (phase 3; `engine/e6l_puppet.js` with `ik.js`, at the repository's root): an object rigged with
  Mixamo's bone names (`IK.rigOf`; others told why on the card) may carry `puppet` `{ on, rig: 'any' | 'full' | 'feet', by,
  map, cal, s, floor }`. Since v201 (the owner, 25 November 2026: each device attached to the bone it is nearest to, any mix
  of devices, the figure stepped into) *Wear it with trackers* makes `rig: 'any'`: any mix of the PC's trackers (11 parts:
  head, chest, hips, hands, elbows, knees, feet), a headset and its controllers or tracked hands; the *Headset* row says
  where one comes from: the PC's Index (`by` `'index'`, its kinds `'h'`, `'l'`, `'r'` in the stream), this headset (`by`
  the performer's member id: this device's own head and controllers when it is the performer, else
  `HOST.collab.body(by)`, guarded) or *None*. Records of `'full'` and `'feet'` (v126 to v200) are solved as before; lining
  one up again makes it `'any'`. *Line up with the performer* (this device's own until taken): the character stands at
  rest in its T-pose (its clip off) for the performer to copy. With a headset it is sized at once so its eyes are as high
  as the headset, where it stands, and the performer steps into it; with none it comes to them after the 5 s countdown
  (`IK.fit`: the highest device tried as its eyes, chest and hips, the size and the move along the floor that settle best,
  sized at the end by the hips' tracker, else the head's). Then `IK.match` ties every device to the part it is nearest to
  (all together, the least total distance; a device over 0.22 of the character's eye height from every part left out;
  of two nearest one part within 0.1 of it the nearer tied, the other left out, said why) and the matches are shown
  (`PUP.line.phase` `'check'`): an opaque line from each device to its part, a small cross at each (amber when left out)
  and a tag naming its part (`GL.pupLines`, `GL.pupTags` in `GL.edit`), and on the card the 11 parts with their device and
  distance, or *worked out* (a press: another device for it, or *Nothing*; one tied elsewhere swaps). *Take these*
  (`pupTake`: `IK.calibrate` `'any'` at the size shown, then its place, size and `puppet` in one change, one Undo step),
  *Line up again*, *Cancel* (the character back as its record has it). The head or the hips must be tied, else said in
  words; *Line up again, these parts*; refused while locked in place.
  On and lined up: its own clip off and its bones solved every frame (`IK.solve`, in `itemsStep` in place of `animStep`:
  `pupStep`), alike on every device from the same trackers and record (nothing per bone sent); not solvable now: at rest,
  the card says why; Pause holds it; its holder stays where it is placed (a ghost there while editing); a sound may follow
  its head bone. *Its parts* (another tracker for a part, swapping; then lined up again), *Headset*, *On* / *Off*, *Stop
  wearing*. A copy is worn by nobody; a GLB switch keeps it.

### Takes

- **Takes**: *Record a take* (on and lined up): a 3 s countdown, the solved bones sampled 30 times a second on the room's
  clock (`pupClock`) until *Stop* or 120 s, made a clip *Take n* (`IK.clipOf`, bound by the bones' names of the model the
  converter reads: `takeInto`) and the object's GLB made again with its clips and the new one through the converter
  (`convertFile` with `take`: with a relay that takes uploads into `models/`, the old one kept under `originals/` when it
  was there already, else every object of the file switched to the new one, a new picture; else downloaded). It plays as
  any clip.

### Mirror the visitor

- **Mirror the visitor** (v204, `engine/e6l_puppet.js`, MIRROR): `puppet` `{ on: false, rig: 'any', mirror: <m> }` makes a
  rigged object each headset's own mirror: in a headset (visiting too, no Edit, no lining up) it copies the wearer
  reflected in a plane half way between it and the spot `mirror` m in front of it (your left hand drives its right),
  from the headset, the grips or tracked wrists and, at a station, the room's trackers near the body (tied by
  `IK.match` `posed`), solved by `'any'` and sized to the wearer's eye height, with an opaque puck and a tag at each device
  that drives it. Nothing of it is sent, saved or in `state()`; its record and holder never change; on a page it plays its
  clip. The card: *Mirror the visitor* (beside *Wear it with trackers*), *You stand* 1.2 to 2.5 m in front, *Stop
  mirroring*. The contract: `tools/trackers/SPEC.md`, "The mirror".
- For tests: `STUDIO.trk(id)`, `STUDIO.puppet(id)`, `STUDIO.mirror(id)` and `STUDIO.mirrorFake({ head, l, r, hand })` (a
  pretend headset in the scene's frame); `pupClock` (a function the tests replace).
- Untested on devices: everything with real trackers, SteamVR and the Index, a Quest's head and hands through
  `HOST.collab.body` (the turns of its hands), how a character looks worn, how a performer's trackers stay on, the lining
  up's placement in practice (a few cm where the trackers' own offsets do not average out, which turns with the
  performer), takes made through a real relay.

## Nice to have, later: glTF round trips (Blender, Unity)

Discussed with the owner on 16 November 2026 and parked as nice to have ("note all of this down as nice to have for
later"). Nothing of it is built.

**Why glTF.** No finished open standard covers a studio scene: models placed in a room, trigger cubes, sounds,
sequences, press and hover. The glTF family comes closest and is heading that way:

- Placement: glTF 2.0 nodes (ISO).
- Motions and timelines: animations and `KHR_animation_pointer` (ratified).
- Shows and hides: `KHR_node_visibility`.
- Press and hover: `KHR_node_selectability` and `KHR_node_hoverability` (both review drafts, Nov 2026).
- Sounds: `KHR_audio_emitter` (a draft, from OMI's `OMI_audio_emitter`).
- Cubes, sequences and behaviours: `KHR_interactivity` (behaviour graphs; submitted for ratification July 2026;
  Babylon.js and Needle support it, three.js r128 does not).
- Trigger volumes: OMI's `OMI_physics_shape` and `OMI_physics_body`.

MPEG-I Scene Description (ISO/IEC 23090-14, glTF plus `MPEG_*`) has triggers, media and anchors, but almost no
tooling. OpenUSD is too heavy for three.js r128. X3D is close in ideas (ProximitySensor, TouchSensor, Sound,
TimeSensor) but old.

**Decided.**

- `layout.json` stays the studio's own format and is not renamed. Its `p`, `q` and `s` already are a glTF node's
  translation, rotation (same quaternion order) and scale, in metres with Y up, and models are GLB already.
- Renaming fields would touch every engine part, the test scene, the XP generator, the relay and the shared format,
  and would need a reader for old files, for no gain the owner would see. So no existing layout file is rewritten.
- The mapping lives in the export and import code.
- When a part of the format is touched anyway, new fields follow glTF's shapes where they fit (an emitter like
  `KHR_audio_emitter`, visibility like `KHR_node_visibility`), so the mapping stays mechanical.
- The runtime is not moved onto `KHR_interactivity`: it is a general graph language, far wider than cubes, sequences
  and press.

**The pieces, rough cost in tokens.**

1. **Export a scene as one GLB** (about 0.4–0.6M). *Download as GLB*: every object, shape and empty becomes a node with
   its model inside, using three.js r128's `GLTFExporter`, already in `stories/studio.js`.
   - Each node carries its studio record (id and fields) in glTF `extras`, which Blender keeps as custom properties.
   - Sounds and cubes become empty nodes with their records; sounds are also written as `KHR_audio_emitter`.
2. **Import a GLB back** (about 0.6–1M). Nodes are matched to items by the id in `extras`:
   - moved, turned or scaled items update;
   - deleted ones go;
   - nodes new in Blender become objects, their meshes saved as GLB files in `models/`;
   - a summary is shown before saving.

   Start with transforms, additions and deletions. Meshes edited in Blender (an object saved as a new model file) come
   second.
3. **Unity through UnityGLTF** (about 0.2–0.4M on top of 2). Export the Unity scene with UnityGLTF and import it with
   piece 2, plus reading its `KHR_audio_emitter` sounds and its animations.
   - Unity's trigger colliders and scripts have no standard form in its export, so cubes and sequences are set up in
     the studio afterwards.
   - The owner ported a Unity scene by hand before v149: `tools/studio/push.mjs` uploads a scene folder an importer
     made.

All three come to about 1.2–2M tokens, built the usual way: Opus builds, Sonnet reviews, at most one fix round.

## From CLAUDE.md

These notes were in `CLAUDE.md` (Notes for Claude Code); they are kept here word for word, beside the area they belong to.

- `stories/studio.js` (the studio, v111, the one page in `STORY_EXTRA`: the owner's own models, trigger cubes and
  sounds, see "The studio" above and `docs/history/studio-spec.md`) likewise from `tools/studio/`
  (`node tools/studio/build.mjs`; its engine adapted from the design room's, with every story's shared-room,
  headset-setting, subtitle, panels, recenter, framing and sound-effect lines; three.js r128's own loaders and exporter
  and meshoptimizer's simplifier (1.3.0, MIT) pasted in from `tools/studio/vendor/`, never edited; its icon `studio.stage` in `tools/lowpoly/`). Its scenes come
  from the relay (`--scenes <folder>`; `relay/scenes.mjs` holds the listing rules, shared with
  `tools/studio/scan.mjs`), which also saves layouts and takes uploads (`/upload`, `ffmpeg` for long sounds): after
  touching those, run `node relay/test.mjs` and `node tools/collab.mjs --studio`. Its test scene is generated
  (`node tools/studio/test/make.mjs`, then `node tools/studio/scan.mjs tools/studio/test/scenes --check`).
  `examples/bliss-xp` (the Bliss XP room, the studio's first example scene) is generated by
  `node tools/studio/xp/make.mjs` (`--check` says whether it is current): never edit it by hand, and keep it our own (no
  frames, people, logos, the real system's sounds or lyrics: `tools/studio/xp/README.md`, "The rules"). **The
  owner's own model, texture, sound and layout files never go into the repository** (not even as test files: they stay
  in the relay's scenes folder outside it, or in the git-ignored `tools/studio/test/local/`). How a scene, its grips,
  the stick walk, the AR floor and the emitters (through HRTF, streamed ones too) look, feel and sound on a headset is
  untested until tried there: report it so.
