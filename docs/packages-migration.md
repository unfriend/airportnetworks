# Moving the stories into packages (the plan)

The owner, 23 November 2026: every story becomes a story package "like the new ppicell"; the studio stays in the shell
for now. This file holds what was decided and what is left. The plan as written at v184 (where things end up, what had to be built
first, the order of the moves, the risks, the cost, the questions) is a record, `docs/history/plans/packages-migration-plan.md`.
Since v187 every story is a package; what is left is in "Status" and "Left for later" below.

Checked in the code on 23 November 2026 (v184, `FORMAT` `networks-55`). Anything marked *to check* was not.

## Decided route (the owner, 23 November 2026, after the review)

These decisions override the plan of v184 (the record) where they differ.

- **Lean** (the review's, `docs/history/plans/packages-migration-review.md`): no `FORMAT` bump and no per-station copy record (**G4
  dropped**: `needs`, `HOST.unknown` and `HOST.live` cover mixed copies). **G3 deferred**: shared sources stay where
  they are (`tools/lbi/sets/body.js` ...); a moved story's build finds them by path; a shared library comes later.
- **The three hand-written stories** (airports, proteins, spatial) were to be **wrapped** as packages later in the migration
  (the file moved, its paths patched), not rewritten (R1 to R3 dropped on 23 November; a later rewrite may take the unified look).
  Done: wrapped in v187, then rewritten onto the shared engine (done 2 December 2026, v264 and v265: all three are built on the shared engine).
- **Order**: one hand-written list, `packages/order.json` (every story, moved or not, in the Stories screen's order;
  the tutorial last, `intro` kept). The scan copies it into the index (`order`), the shell sorts `HOST.list` by it.
- **Sources** are served alongside each package (`packages/<key>/src/`, as ppicell).
- **The design room and the studio stay in the shell.** A package's `story.json` names its station's miniature
  (`icon: "<key>.<set>"`), which stays in `lowpoly.js` for now (**G5 deferred**: a later step moves the miniatures
  into `packages/<key>/src/mini.js` and the design room's build reads them there).
- **Narrations move into the packages** (`packages/<key>/audio/narration.mp3`; headsets download them again).
- **Offline (G6, decided):** the worker's install takes every listed package's `main.js`; an installed app (standalone
  display, or the `appinstalled` event) takes **all** stories in the background (every listed package's files, its
  narration included, and the narrations still in `audio/`: about 85 MB), resumable, never blocking first use; a *Take
  all stories* row on the Stories screen (and the headset menu's Settings tab) does the same with progress in a browser.
  Storage is checked (`navigator.storage.estimate`, `persist`) and a failure is soft.
- **First slice:** G2 (`tools/stories.mjs`), G1-lite and G7-lite, the offline download, the pilot **robots** (not flock:
  flock is collab's `HEADSET_STORY`) and `tools/packages/move.mjs` for the next moves (a one-off script, deleted on 7 December
  2026 once every move was done; git history keeps it). Then the built stories tail first
  in batches, the tutorial last of them, then the three wrapped (v187; since rebuilt on the engine, 2 December 2026), airports last; cleanup (Z) at the end.

### Status (v185 to v264) and how the next stories move

What was done at v185, v186, v187 and v190, release by release, is in `docs/history/plans/packages-migration-plan.md` ("What was done"); the plan as written at v184 (sections 0 to 12, the old "Moving a built story" steps) is there too, a record.

- **`stories/list.js`**: `STORY_LIST` is empty and nothing of this release needs it but `STORY_EXTRA` (the design room
  and the studio): the shell, the scan, the check, `tools/stories.mjs`, `tools/release.mjs` and the tools all read it as
  possibly empty, and the stories come from `packages/index.json`. It stays because shells before v187 read
  `STORY_LIST` for their cards (an empty one leaves them with no cards until they update) and every shell reads
  `STORY_EXTRA` from it. It can go (`STORY_EXTRA` moving into `index.html` or the index, and `index.html`'s
  `stories/list.js?v=` script, `tools/release.mjs`'s list fingerprint, `scan.mjs`'s and `check.mjs`'s taken keys and
  `tools/stories.mjs` following) once no device runs a shell before v187: in practice after `main` has carried v187 or
  later for a while (a release cycle or two) and the owner's headsets have taken it. Until then keep the file.

Done at v263 (the small clean-up): the headset menu's Settings tab has a *Take all stories* button (beside *Frame rate*)
(`docs/agents/shared-rooms.md`, "The menu: Settings tab"); `tools/engine/all.mjs` builds (and `--check`s) every package
with a `src/build.mjs`, those `packages/order.json` names first, then crowds, cellstress, hello, zoom and dive; the old
paths are gone from the comments (the engine's `e7_app.js` now says `packages/<key>/audio/narration.mp3`, ppicell's and
cellstress's cell `packages/spatial/main.js`; `tools/pace.mjs`'s and `tools/voice/narrate.mjs`'s fallback for an unknown
key is the package's narration); `tools/packages/move.mjs` was kept as a record, no longer run, and deleted on 7 December 2026 (git
history keeps it). `tools/stories.mjs` and
`tools/update.mjs` still know the old tree (`stories/<key>.js`, `audio/narration-<key>.mp3`) on purpose: `update.mjs`
compares an old commit, which has it.

Done at v264: spatial rebuilt on the shared engine (R1, `packages/spatial/src/`), with the review's fixes (its sound
effects' places, teal in a headset, `collab.mjs`'s shared-view turn); `tools/engine/all.mjs` builds in `packages/order.json`'s
order, then the rest by name. Also at v264: proteins and airports rebuilt the same way (R2, R3), so no story is
hand-written any more.

What is still left: `stories/list.js`, once `main` has carried v187 or later for a while (above; not yet);
`stories/design.js` (the parked design room) was dropped on 3 December 2026 and its sources, `tools/design/`, on 7 December 2026; the shared library (G3); and `collab.mjs`'s
per-story expressions for the three (they run in the page; their names kept, but the shared-view rounds turn the engine's
azimuth, `orbit.cur[0]`, since v264: `orbit.cur[1]` is the elevation now).

## Left for later (the owner, 23 November 2026: "leave for later for now, add to docs")

### (a) The shared library (G3)

**Today.** Sets that several stories draw live in the package of the story that first made them, and the readers' builds
paste them in by path (`'../../packages/<owner>/src/...'`, rewritten by the one-off move script, since deleted, as each owner moved):

| Shared source | Owner | Read by (pasted in at build time) | Size |
| --- | --- | --- | --- |
| `packages/lbi/src/sets/body.js` (the PET body) | lbi | pet, micro, ovary, topo | 41 KB |
| `packages/lbi/src/sets/tissue.js` (the H&E section) | lbi | micro | 66 KB |
| `packages/lbi/src/sets/web.js` (the internet and the globe) | lbi | soil | 48 KB |
| `packages/micro/src/sets/organs.js` (ORGAN3D) | micro | pet (cuts its gallery), topo | 45 KB |
| `packages/nmd/src/sets/motor.js` (the motor unit) | nmd | endo | 93 KB |
| `packages/nmd/src/sets/data.js` (NMD_DATA, generated) | nmd | endo (read at build time) | 436 KB |
| `packages/topo/src/sets/look.js` (the shared looks) | topo | soil, cdk5 | 54 KB |
| `packages/airports/src/sets/model.js` (since R3), `packages/spatial/src/sets/model.js` (since R1) | airports, spatial | pass (each file taken whole: `ORIGINALS` in `packages/pass/src/build.mjs`); the exposome (six declarations of the globe by name: `src/c-cut.mjs`) | 515 KB, 270 KB |
| `tools/engine/kit.js`, `tools/engine/e*.js` (the kit and the engine parts) | the shell's tools | every built story (and the design room, the studio's kit) | |
| `tools/lowpoly/kit-a.js`, `kit-b.js` (v190: the miniatures' helpers, with the airports' globe and the cell for kit b) | the shell's tools | every package's `minis.js` of that kit, `lowpoly.js` | 25 KB, 16 KB |

Who reads what is in the builds themselves; the relay's `--build` (`buildMap`, `pkgs`) and `tools/engine/all.mjs`
follow them, and AGENTS.md's "Rebuild the dependants" lists them.

**What a library would hold.** One folder of build-time sources, `tools/lib/` (no `build.mjs` in it: the relay would take
it for a story's), with `sets/body.js tissue.js web.js organs.js motor.js look.js`, `data/nmd.js` (NMD_DATA, still
written by `packages/nmd/src/data/gen_data.mjs`), later `sets/globe.js` and `sets/cell.js` (once R3 and R1 have made
the globe and the cell sets of their own), and `deps.mjs` (who uses what: `node tools/lib/deps.mjs` prints it; `all.mjs`
and the relay's `--build` read it). Each reader's build names what it takes (`LIB = ['sets/body', 'sets/organs']`),
read with `fileURLToPath`, pasted in its order (pet keeps its `cutGallery`). Pasted at build time, not loaded at run
time: each `main.js` keeps everything it needs, its `fp` covers it, offline needs nothing more (section 2 weighs this).

**What moves.** `git mv` of the seven files above into `tools/lib/` (their manifests `*.md` with them); each reader's and
owner's `build.mjs` `src()` and harness paths; `tools/engine/all.mjs` and the relay's `buildMap`; the owners'
`SPEC.md`/`README.md` paths, AGENTS.md's dependants line, `docs/props.md`'s and the catalogues' `file` fields
(`packages/<key>/src/props.json`), the design room's cards (rebuild the miniatures). The test is that every build's
`--check` passes **unchanged**: no built file may change (no `VERSION` bump needed for the move itself).

**Risks.** A path missed in one reader fails only that build (`all.mjs --check` catches it); harnesses and `shot.mjs`
tools find sets by relative path and fail quietly (open each harness once); a package from outside that pasted an
owner's set by path breaks (none does today; `SPEC.md` should say the library is the app's, not a package API); the
owners' own `README`s describe their sets as theirs (say where they went); `move.mjs`'s readers logic would have become dead code (moot: the script was deleted on 7 December 2026).
Cost, by the plan's own numbers: about 0.5M on the strongest model plus 0.2M for checks, one session.

### (b) Rewriting airports, proteins and spatial onto the shared engine (R1 to R3): done 2 December 2026, v264 and v265

Nothing of (b) is left: the decision of 23 November stays below as a record, and all three are built on the shared engine.

**Spatial: done (R1, 2 December 2026).** The cell map is a built package (`packages/spatial/src/`, its `README.md`
and `SPEC.md`; `docs/agents/stories.md`). Its model cell is a source file, `src/sets/model.js`, which its build and the
pass story's both paste (pass's `ORIGINALS` now takes that file whole, not cuts of `main.js`: build spatial first, then
pass; pass came out the same, its `main.js` differing only in the two comment lines that name the source). Its
`collab.state()` and shared view kept their shapes (no `FORMAT` change). The headset's panels, menus, landing cards,
framing and hooks are the engine's; what a person can see differ is listed in that story's section of `stories.md`.
**Airports: done (R3, 2 December 2026).** Network theory is a built package too (`packages/airports/src/`, its
`README.md` and `SPEC.md`). Its globe is a source file, `src/sets/model.js`: byte for byte the parts of the old
`main.js` that pass cut out (data, network, maths, geometry, shaders, `buildScene`, highlights, closures, the search);
its build, pass's `ORIGINALS` (whole, from `const NET_B64=`) and the exposome's `c-cut.mjs` (six declarations by name)
paste it. Pass's and the exposome's `main.js` came out the same but for the comment lines naming the source. The human
recording, `CH`, `NARRATION_SYNC` and `NARRATION_ENDS` are copied (every chapter's start and end to the millisecond:
`src/test-globe.mjs`); `collab.state()` and the shared view kept their shapes (no `FORMAT` change). The camera keeps the
old tilt through the story's own `applyCamera`. The headset is the engine's; the differences are listed in its section
of `stories.md`.
**Proteins: done (R2, 2 December 2026).** Network medicine is a built package too (`packages/proteins/src/`, its
`README.md` and `SPEC.md`). Its model is a source file, `src/sets/model.js`: byte for byte the top of the old `main.js`
(data, network, maths, geometry, shaders, `buildScene`, highlights, the marks on the proteins) but for the narration's
table, the chapters, the camera and `resize`; only its own build pastes it. The synthetic recording, `CH`,
`NARRATION_SYNC` and `NARRATION_ENDS` are copied (`src/test-proteins.mjs`); `collab.state()` and the shared view kept
their shapes (no `FORMAT` change). The camera keeps the old tilt through the story's `toView` (a view looking along the
old line of sight). The headset is the engine's; the differences are listed in its section of `stories.md`.
The rest of this section was written before the three rewrites, for all three, and is kept as the plan they followed.

**Before December 2026** (today all three are built, above). From v187 the three were wrapped, not rewritten: each
`packages/<key>/main.js` was its old hand-written file, its own source (no `src/` build; from v190 `src/` held only its
miniatures). They kept their own headset code (about
1,500 lines of WebXR each: their panels, menus, landing cards and framing), their own explore panes and their own
skeleton (airports and proteins share one: "globe interaction", "globe pose"; spatial its own), while every built story
takes the shared engine parts (`tools/engine/`: `e5_xr`, `e6_panels` ... with the shared hooks).

**The unified look** (decided route, 23 November 2026, and question 1 of section 12): a rewrite makes each look and act
like the built stories in a headset: the shared panels, menus, landing cards, framing and explore panes (`render*` and
`draw*` twins), so one fix to the engine reaches all of them. Some hand-made details of their panels may go; the owner
decides per difference (one review round). What each keeps of its own, unchanged: the airports' globe (3,214 airports,
18,858 routes, pillars, arcs, communities, closures, shortest paths; 486 KB of embedded data) and its human recording,
whose clock *is* the story clock (no `NARRATION_SYNC` beyond the identity; `CH` and `NARRATION_ENDS` in recording
seconds, copied exactly; the recording never re-encoded); proteins' 254 curated proteins and 375 interactions in a cell
on the airports skeleton (synthetic narration); spatial's model cell (13 compartments, 249 proteins, 252 links, laid out
at load time; synthetic narration). Their `collab.state()` shapes change (a `v` and a converter in the test, or a
`FORMAT` bump if a room key's shape changes).

**The pass story depends on them.** `packages/pass/src/build.mjs` cuts the globe and the cell out of the two
`main.js` files by line markers (`ORIGINALS`); a rewrite must give it a set to take instead (`tools/lib/sets/globe.js`,
`cell.js`: do G3 first), and `same.mjs --keys pass` must stay at 0 difference. `ppicell` and `cellstress` copied
spatial's code once and are not affected. The miniatures (`airports.globe`, `proteins.cell`, `spatial.cell`) and kit b's
globe and cell helpers are not touched by a rewrite.

**Suggested order** (section 8): G3 first; then R1 spatial (its cell becomes the library's `cell.js`, used by pass),
R2 proteins (the airports skeleton on a cell: a dry run for airports with a synthetic narration), R3 airports last (the
human recording, the largest data). Each a built package from the template (`src/sets/`, `src/engine/e1..e7`, data in
`src/sets/data.js` or `data/*.bin` through `pkgUrl`), proved the old story by pictures (`same.mjs <old tree> . --keys
<key>` at each chapter's start, desktop and phone, every pair above 1 % looked at), by state (old explore states through
a converter, `apply()` then `state()` equal), by the smoke blocks and the shared hook lines, `collab.mjs`'s per-story
round, `xrsame.mjs` and `panelsame.mjs`, and for airports `tools/audio.mjs` and a table test (every chapter's start equal
to the millisecond).

**Rough cost** (section 11): R1 about 1.5M on the strongest model plus 0.5M for checks (2 to 3 sessions), R2 1.2M plus
0.4M (2), R3 2.0M plus 0.6M (3): about 4.7M plus 1.5M in all, with G3 0.7M before them; the full suites before `main`
after each.

### (c) The Stories screen without a story (the owner, 26 November 2026)

**Next (the owner, 5 December 2026: "we should look into cleaning this up after current things are done").** Once the
shared-code work is finished: a shared room still starts the first story, and `packages/landing` with its dead landing
parts (`docs/stories-screen/plan-slice2.md` 7.3) and the `HOST.home.keep` switch are still in the repository.

**Looked into (6 December 2026, v291).** Nothing was changed; the plan is five slices. S1: remove the `HOST.home.keep`
switch (nobody sets it; one try on the Quest at v270 showed no difference to the heap); a person sees nothing, nothing is
deleted. S2: remove `packages/landing/` and the shell lines that only it needed (`useLand`, `HOST.bare.land`, the guard in
`HOST.start`, `sw.js`'s fetch of its `main.js`); a person sees nothing, it deletes 12 files. S3: remove the engine parts
`XR_STORIES` and `xrLandingSetup`, which only the landing and the parked design room name; nothing seen, never before S2.
S4: a test only, a headset that entered on the shell's Stories screen joins a room (a path that exists and is unproved);
nothing seen. S5: a shared room uses the shell's screen on Enter VR/AR instead of starting the first story; this one is
seen, in rooms only. Order: S1, S2, S3, S4, then S5 only on the owner's word. Two things are the owner's: the 12 files of
`packages/landing/` may be deleted only on his word, and whether a room should use the shell's screen (only a group of
worn headsets can confirm it). The checker's corrections, for a builder: S4 cannot use collab's pretend headset as it is
(`X.begin` needs a loaded story and collab has no `navigator.xr.requestSession` for a headset), so it needs a new harness
piece; S5 also touches the shared hook `tools/engine/e5_xr.js` about line 1020 (`fromStart`), the `#btnVR` click handler in
`index.html` about 6405 and the studio's same-tool moment `enter:start:room` in `tools/studio/same.mjs` about 460; S3 never
comes before S2. Names like `xrLandingClose`, `drawStoriesPane`, `XR.landShown`, `HOST.landingVR` and `P.landing` are live
in every story and are not renamed.

**Today.** In a headset the Stories screen is drawn by the running story's own code (its landing screen, `GL.rig`,
panel and XR loop). Since v219 the start page on a page loads no story, but a headset that enters VR or AR from the
start page still loads the first story (airports) so that something can draw the cards.

**Wanted.** The shell draws the headset's Stories screen itself, so it runs with no story loaded: "we need to be able
to run the stories screen independently in the future, might be part of the rewriting airports anyway". It moves
headset code from every story into the shell, so it goes with (b) or after it, as a release of its own; only a headset
can confirm it.

**Step 1 done (v267, 2 December 2026): the landing.** A hidden package of the shell's own, `packages/landing/`, built
from the template with the same shared engine parts as every story (one empty set, one chapter, a clock that never
runs), draws the headset's Stories screen with nothing behind it; `HOST.bare` opens it instead of the first story when
a headset session starts from the start page outside a shared room, falls back to the first story when it is missing,
refused or fails, and unloads it when the session ends there (`docs/agents/shell.md`, "The start screen and the
address"). No story, `shared.js`, `FORMAT` or engine change. Left for later, with (a): **step 2**, the shell's own
headset layer (the design that kept a `HOST.stage()` for the menu, the ships and occlusion, which find their scene only
through `HOST.cur.collab.scene()`), the "menu with no story" audit of `shared.js` (its `curKey` and `HOST.cur` uses),
removing the stories' own copies of the Stories screen and the studio's hand copy (`tools/studio/engine/e9_panels.js`);
a shared room still starts the first story, and each story keeps its own Stories screen for its Stories button. (Since v270 that last part is stale: the Stories button shows the shell's cards, "hosted".)

**Step 2, slice 1 done (v268, 3 December 2026): the shell's own Stories screen.** `home.js` (`HOST.home`, built from `tools/home/`)
draws the headset's Stories screen with no story loaded; `HOST.bare` uses it when `useHome()` and keeps the landing as the
fallback; the menu, the ships, the Update question and the bench find the scene through `HOST.stage()`; a card hands over
in `HOST.run`; a story that fails keeps the session. Shell files only, no package rebuilt, no `FORMAT` change
(`docs/agents/shell.md`, `docs/stories-screen/plan-step2.md`). **Slice 2 is open** (called networks-v269 in the plan; the release number is open): the home
hosted inside a running story, the stories' own copies of the Stories screen and the studio's hand copy removed, every
package rebuilt, a shared room using the home. No list for the owner of files to clear away is needed after slice 1: the
landing stays as the fallback and nothing became dead.

**Note, 6 December 2026 (v292): S1 to S3 of the clean-up built.** The owner said "yes delete packages/landing/": the package, its dead lines in `index.html`, `sw.js` and the tools, the `HOST.home.keep` switch and the engine parts `XR_STORIES` and `xrLandingSetup` are gone; nothing a person sees changed (`docs/history.md`, networks-v292). Open: S4, the test of a room joined from the shell's Stories screen, and S5, whether a shared room should use it (the owner's decision). The text above is as it was.
