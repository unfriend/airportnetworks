# The independence plan: the review

A second reader's review of `docs/independence-plan.md`, 4 December 2026 (read-only; nothing run, nothing changed).
Its verdict on the first slice is at the end.

REVIEW OF THE INDEPENDENCE PLAN (read-only; nothing run, nothing changed). Plan facts I checked and found right: storyApi at index.html l.3162, entry's refusal l.3174, useHome l.6192, f2973252 directly before 899b7206 in packages/hello/main.js history, relayTokens at shared.js l.323, no CSP in index.html. Hello's walk-through is folded into the findings.

## 1. LINKING IS A TEXT SPLICE INTO ONE CLOSURE, AND THE PLAN'S LOAD PATHS DO NOT SURVIVE IT (slices 2 and 3, risk table).
- The parts are not a library. e5 and e6 read names the story owns (XR, APP, CH, ST, GL, X). Stories override parts in place at the `//#use` position, and every one of the 26 redefines e4 parts (MAP 2). So "engine/1/ served as files" can only mean a template main.js with `//#use` lines, spliced when loaded.
- sw.js `pkgKeep` (l.66-72) keeps a main.js only if its text hashes to the index's `files['main.js']`. A linked text will never match.
- The address `?v=<pkgfp>` is treated as immutable: a cached hit is answered without the network (sw.js l.~300). An engine fix at the same package fp would never re-link on a device that already holds the file.
- HOST.load's fresh path (index.html l.81-105 of that block, used by swap, HOST.live and relay --watch) fetches raw main.js, fingerprints it and runs it inline. It would run the unlinked template. loadSrc sets HOST.fp from the index. check.mjs --load, the bench overlay (package files only) and tools/update.mjs also serve raw files.
- Smallest change: the address must carry the engine fp (`?v=<pkg>.<engine>`, from the index and HOST.packages). Slice 2's proof must list all four load paths (script tag, fresh/inline, no service worker, offline) plus the overlay and --watch. Slice 3 stays blocked until those pass.

## 2. "API STAYS 1" IS ALREADY FALSE IN SUBSTANCE, SO THE SURFACE CHECK CANNOT TELL ITS TWO HALVES APART.
- Old hello (f2973252) has its own Stories screen (xrLandingSetup l.2298, 3 uses of HOST.landingVR, no xrHome). Current stories call HOST.home.hosted and HOST.home.api is already 2 (index.html l.4001, 6192). Both say "api": 1; only `needs` tells them apart. v270 changed what a story is for without raising api, which is the plan's own rule for raising it.
- A surface.mjs list built from "engine parts and museum copies" is the union of both. It cannot say which members the shell may drop.
- Fix: tag every api1.json member with since/until by `needs`. Decide whether v270 is api 1 or 2. Retire HOST.landingVR (the shell still sets it at l.6214 and 6244 on the home path, for nothing).

## 3. THE "ENTER VR INTO THE OLD STORY" STEP IS MISDESCRIBED, AND THE REAL PATH DIFFERS FOR AN OLD STORY.
- With a home of api 1 or more, Enter VR opens the bare home and no story (index.html l.6241). A card press goes HOST.run, then `home.leave` (l.3900), then the old factory.
- landingVR is false there, so old xrAdopt gets `fromStart = false` (old main.js l.2192-2197). The old story starts playing at once with `XR.inStory = true`, where before it showed its own Stories first.
- In a joined room `useHome` is false and `HOST.start(first())` runs with landingVR true. That is a second, different path.
- Fix: the museum block asserts both entries and the play state each one gives. "Plays and opens explore" does not prove the hand-over.

## 4. THE FIRST SLICE NEEDS LESS SHELL CHANGE THAN IT SAYS.
- The museum, surface.mjs, the new check.mjs warnings and the smoke block touch no app file outside packages. Only `storyApis`, the two refusal texts and the "fixed home" for the api1.json members touch index.html. Those need a VERSION bump, release.mjs and whatsnew.
- The refusal texts and storyApis answer no question the museum asks.
- Fix: ship slice 1 as museum and tests only, with no shell release. Do the index.html part with the first change that needs a release anyway.

## 5. TWO TEST CLAIMS DO NOT HOLD (`smoke.mjs --list`, `collab.mjs --list`, code).
- smoke.mjs can take any served root. collab.mjs cannot. Its root is fixed (l.459), it spawns `relay/server.mjs --static .` with that cwd (l.555), and HEADSET_STORY is a const at l.457. "One collab round pointed at museum flock" needs a root or story switch in collab.mjs, which the plan does not list. The `--list` output shows no round for an old or unknown story.
- `overlay put` already has `--root <dir>` (tools/bench/cmd/overlay.mjs l.99-100), so a new `--from` is not needed. It does demand a git checkout it can read and checks git-ignore (l.34-41). A scratch git worktree does it.

## 6. THE QUEST ROUND DOES NOT MEASURE THE HAND-OVER.
- `whole` plays one story and presses no card. The thing that can break is session and controller hand-over from the bare home into an old story, which `whole` never crosses.
- Old against current hello also differs by v268 to v273 engine changes, so a frame-time difference proves nothing about independence.
- The "picture of the Stories screen opened from inside the old story" shows the old story's own cards. The shell does not own those, because an old story never calls hosted() and the home mode stays 'off'.
- The warming (home.src.js `warmTick`) runs only in hosted frames, so an old story does not pay for it.
- Fix: replace this round with one bench plan: bare home, card, old story, Stories, back. Read `checks` and the controllers, not the frame time.

## 7. SHARED ROOMS: THE GATE THE PLAN REMOVES IS THE ONLY ONE, AND `v` IS NOT UNIVERSAL.
- Slice 6 turns a story-state change into a per-story `v` that an older copy "ignores" (tools/packages/SPEC.md l.178). That is silent disagreement by design. FORMAT (shared.js l.30), refused with 4006 in index.html l.5278, is today's loud stop.
- A station record is `{story, x, z, yaw}` with no package fp (shared.js l.2451). Until slice 6 nothing compares builds. Package fps already travel alone through live updates, so "same build on every device" is not true today.
- Not every story carries `v`. flock's state is controls only (main.js l.1602-1604) with no COLLAB_V, and robots has none either. "check.mjs --load tests it carries v" fails on current stories.
- A concrete silent mismatch between old and new stories exists now. v270 changed shared.js `roomQ` (l.3333-3337) so a place `q` that is not a pure yaw is dropped when free moving is off. A pre-270 carry sent tilted q and the opposite stick. The receiver now drops the tilt without telling anyone, and no round tests it.
- Fix: the fp compare on join comes before any state-format loosening (move it ahead of the FORMAT change). Add a museum-flock round that carries a scene with free moving off and checks both ends agree.

## 8. AGENTS.md RULES THE PLAN BREAKS OR CHANGES WITHOUT SAYING SO.
- "Never let the page and its story files come from different versions" is the goal's opposite. It needs rewording to "a floor, not an equality".
- "Keep the shared hooks identical in every story" and "apply a headset change to every story". same.mjs, xrsame.mjs and panelsame.mjs read built text, so a pasted story fails them by definition. Slice 3 changes what they prove.
- "Bump FORMAT when any story's state() changes shape" (slice 6).
- "A new file goes into sw.js SHELL and relay APP_FILES or APP_DIRS". The plan names only sw.js for engine/1/.
- Frozen tools/engine/gen1 sits beside live tools/engine, which home.js and the studio keep pasting from (all.mjs proves them equal). Slice 3's "one layer fix released alone" must edit engine 1 while slice 4 freezes it. The plan never says which copy a fix goes to, or when engine 1 closes.
- Fix: list these rules in the plan with their new wording. Say engine 1 stays open until engine 2 exists.

## 9. "COPY A FOLDER AND IT RUNS" IS FALSE AS WRITTEN.
- The index is the only registration (index.html `entry()` l.3170-3185 needs fp and files for main.js and minis; sw.js `listedPkgs`). packages/order.json decides the Stories order. The relay's --watch runs scan only with --build (relay/server.mjs l.1940).
- Fix: end-state line 1 says "copy it in, then run intake (which scans)".

## 10. SLICE 5'S PROOF "A MUSEUM COPY UNDER A FRESH KEY" CANNOT BE DONE.
- The key is baked into HOST.register, `KEY`, pkgUrl, narration and miniature names `<key>.<set>` (check.mjs l.58, scan.mjs l.100). The plan's own intake refuses a key clash.
- Fix: prove intake with the museum scratch root, or with a key not in the repository.

## 11. WHAT THE PLAN LEAVES OUT.
- perfrun.js plays every `HOST.stories()` story (l.359, 404). bench.js reads all packages (l.468, 572). A foreign story with a bad frame sits in the automatic plan. Needs a "not in the run" flag.
- smoke's per-story steps and collab's STORIES table (l.244) are hard-coded, so a pasted story is in no suite except intake.
- Narration and voice (`tools/voice/narrate.mjs <key>`, `docs/narration.md`), the minis build (`tools/lowpoly/build.mjs`) and a hand-written main.js with no engine parts (SPEC allows it) are untouched by the plan.
- Museum copies should omit `src/`. template/build.mjs finds the repository's engine by walking up, so a stray build would rebuild "never rebuilt" files.
- `needs` is a hand-set floor with no ceiling. Old hello says 169 (git show f2973252:packages/hello/story.json). The `built` stamp is the right fix but belongs in slice 1, not later.

## 12. PASS-270 IS NOT AN OLD BUILD.
- d9b8ba48 is the v270 release. It differs from today only by v271 to v273. It tests language, two pasted models and the hosted hook, not "built against an older state".
- Fix: keep it, but label it as the current-generation sample. The old-generation sample is hello-pre270 and flock-pre270.

## VERDICT ON SLICE 1
- Go ahead, but cut it down. Ship the museum, surface.mjs (tagged by `needs`), the warnings and the smoke block, both entry paths included, as tests only with no shell release. Add the collab.mjs root switch and one carry round (items 3, 5, 7).
- Replace the Quest `whole` comparison with one hand-over bench plan (item 6). Defer storyApis and the refusal texts.
- Do not start slice 2 until the four load paths in item 1 have a written proof, and settle item 8's engine-1-open question.