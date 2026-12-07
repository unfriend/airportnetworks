# The headset's Stories screen with no story: design A, the smallest step

A record of 2 December 2026 (`docs/history/sessions/session-2026-12-02.md`, part 2; `docs/packages-migration.md`, "(c)"). The design that was built: the Stories screen as a hidden package made from the engine's template. Line numbers are those of release networks-v266.

DESIGN: the headset's Stories screen as a hidden package of the shell's own (`packages/landing/`), taking the smallest step

Summary
1. Add a package `packages/landing/` with `list: "hidden"`, built by its own `src/build.mjs` from `tools/packages/template` and the same `tools/engine` parts as every story. It has one empty set, one chapter, no data, no narration and no miniatures. Its built `main.js` is about 206 KB (72 KB gzipped); I measured this by building the template in the scratchpad. Airports' `main.js` is 799 KB, and its package is 5.4 MB with the recording.
2. `HOST.bare.enter` (Enter VR or AR from the start page) starts `landing` instead of the first story. The cards, rays, presses, placement, anchor, menu and the Experiments set behave as today because they are the same pasted parts (`xrLandingSetup`, `xrLandingCards`, `drawLandCard`, `xrUpdate`, `xrPress` ...). A card press is `HOST.go(key)`, and the story adopts the session (`xrAdopt`), as any card from airports' screen does today.
3. When that session ends, the shell unloads the landing and goes back to the v219 start page with no story (`HOST.bare.leave`), so the landing is never shown on a page as a "story".
4. Inside a running story, the headset's Stories button keeps the story's own screen as today: no swap, and Resume / Back to the story still work. Shared rooms keep today's path. `FORMAT` does not change.
5. Two slices. S1 is the package only (no release, measurable on the Quest at once with `open landing`). S2 is shell release networks-v267 (`index.html`, `sw.js`, the smoke block, docs). About 0.5M Opus tokens plus 0.15M Sonnet for the review, one bench plan, and five minutes of the owner's hands-on time.

## Architecture

- **Why a package, not a shell module or a file under `stories/`.**
  - A package is built from the parts exactly as the stories are (`tools/engine/parts.mjs` `expand`). `tools/engine/all.mjs` already rebuilds every `packages/*/src/build.mjs` that uses the parts, so the landing can never drift from the stories' headset code.
  - It goes through the existing `HOST.start` → `HOST.run` → factory → `initEnd` → `xrAdopt` path. That is the path every story already takes inside a session, including the loading card.
  - Its fingerprint in `packages/index.json` reaches devices without a `VERSION`.
  - `check.mjs --load` tests it.
  - Hidden packages already exist (`scan.mjs` `FIELDS.list` line 67; `HOST.packages.hidden()` `index.html` 3251; `HOST.meta` finds them, 3838).
  - A `STORY_EXTRA` page (`stories/list.js`) would need a `VERSION` for every change, and it is listed in the station picker (`shared.js` 3054).
  - A `HOST.mods` module would have to own its own frame loop, controllers and teardown: that is the large step, not the small one.
- **Key: `landing`.**
  - Not `stories` (the `#stories` hash; `boot`'s `keys.find(k => hp.has(k))`, `index.html` 6312–6328).
  - Not `lobby` or `all` (shared-room station kinds, `shared.js` 136–145, 2531).
  - Not `studio`.
  - It matches the `xrLanding*` names and `HOST.landingVR`.
- **What the empty story must still provide** (from the template, `tools/packages/template/engine/e1..e7`, mostly `//#use` lines):
  - `e1`: `KEY`, `pkgUrl`, `pkgMeta`, `SETS`.
  - **One set, `blank`** (an empty `THREE.Group`, no params, no controls). Shared parts read `SET_ORDER[0]`, `GL.sets[X.scene]` (`xrMinD`, `enterExplore`), `SCENES` and `X.scene`; one empty set keeps all of them safe without forking any part.
  - `e3`: `CH = [{ key: 'stories', name: 'Stories', a: 0, b: 600 }]`, `NARRATION_SYNC` the identity, and `buildStory()` with one section whose HTML is a short "Choose a story" line (seen only if the cards are ever closed, for example in a room).
  - `e4`: `SCENES = [['blank', ...]]`, `TABS = [['stories','Stories']]`, `X`, `XS`, and a one-line `drawTabPane`. The collab parts are left as pasted: the shared hooks rule requires them identical, and they are never used because no station runs `landing`.
  - `e5`: the template's `//#use` lines, plus the story's own hook `xrPosed()` (a per-story hook, `e5_xr.js` 623, called every frame before the panels): `if (!XR.stories && !xrRoomOnly() && !xrAway()) { XR.stories = true; XR.inStory = false; }`. This puts the cards up whatever path opened the landing (`xrEnterScene`'s `fromStart` needs `HOST.picking || HOST.landingVR`, `e5_xr.js` 745; the bench's in-session `open landing` has neither) and after `xrFreshStart`. Because `XR.inStory` stays false, there is no "Back to the story", and every card says Start. Use `xrStars` (not `~2`), as airports does, so VR shows the same starry backdrop; AR stays see-through through `applyTheme`.
  - `e6`: the template's lines (`XR_STORIES`, `XR_LAND`, `xrLandingSetup`, `xrLandingCards`, `xrLandingClose`, `drawLandHead`, `drawLandCard`, `drawStoriesPane`, `drawMain`, `drawFoot` ...), unchanged.
  - `e7`: its own `APP` with the clock pinned:
    - `get playing() { return false; }, set playing(v) {}`
    - `seek` / `togglePlay` / `enterExplore` do nothing
    - `enterStory(t)` sets `t = 0`
    
    Shared parts write `APP.playing = true` (`xrLandingClose` `e6` 274–282, `xrEnterScene`, `storyrestart`), so the clock never runs. The frame therefore never reaches `T_END`, `HOST.ended` and Repeat never fire, and the slideshow (keyed on `XR_HERE`) is never on. `audioInit` returns early (no `audio/narration.mp3`); `sfxHidden()` is true on the Stories screen. The factory's return value (`inputs`, `caption`, `recenter`, `panels`, `xrPose`, `collab`, `arrange`, `peek`, `dispose`) is the template's.
- **`story.json`:** `{ key: "landing", api: 1, title: "Stories", kick: "Network stories", col, desc, list: "hidden", loading: "Opening the stories", thing: "stories", len: "", needs: 267 }`. Add `needs` only in S2: in S1 the v266 shell must be able to open it on the bench.

## What changes where (file by file)

**S1: package only, no `VERSION`**
- `packages/landing/story.json`, `README.md`.
- `packages/landing/src/build.mjs` (the template's, `SET_FILES = ['blank']`), `src/sets/blank.js`, `src/engine/e1..e7.js` (template copies with the changes above).
- `packages/landing/main.js` (built).
- `packages/index.json` (`node tools/packages/scan.mjs`).
- `packages/order.json` unchanged: hidden packages are not named there. `all.mjs` picks the build up by itself.

**S2: shell, networks-v267**
- `index.html`, `HOST.bare` (6124–6195):
  - `const LAND = 'landing'`.
  - `enter()`: `key = useLand() ? LAND : first()`, where `useLand = () => { const m = HOST.meta(LAND); return !!m && !m.refused && HOST.live.allowed(LAND) && !(HOST.collab && HOST.collab.joined); }`. In a room, keep `first()` as today.
  - `failed(meta, why)`: if `meta.key === LAND`, the session is still alive and `first()` exists, call `HOST.start(first())` (today's path, one fallback, for offline without the landing cached or a failed fetch). Otherwise end the session as now.
  - New `leave()`. When `HOST.curKey === LAND && !HOST.session && !HOST.busy`:
    - call `HOST.teardown()`
    - `HOST.renderer.setAnimationLoop(null)`
    - set `HOST.curKey = ''`, `HOST.inputs = []`, `HOST.xrPose = null`, `HOST.landingVR = false`
    - add `#loading.gone`
    - `HOST.chrome(true)`, `HOST.setUrl(true)`, then `offer()`
    
    Call it deferred (`setTimeout(…, 0)`, never inside the landing's call stack) from `HOST.openPicker` (4782), which the landing's `xrEnded` calls (`e5_xr.js` 842), when `HOST.curKey === LAND && !HOST.session`.
- `index.html`, `HOST.start` (3841): `if (meta.key === 'landing' && !this.session) { this.openPicker(); return; }`. The landing is never a page story; the bench's in-session `open landing` still works.
- `index.html`, `boot` (6312): leave `landing` out of `keys`, so `#landing` lands on the Stories screen.
- `index.html`, `HOST.cards` (5320): developer mode's hidden cards filter out `landing`.
- `index.html`, the packages' `pkgMains` signature (3235): include `landing` beside the listed packages, so a changed landing makes `HOST.offline.again()` take it.
- `sw.js`: `listedPkgs` (22) or `takeMains` (96–100) also takes `landing`'s `main.js` at install, so Enter VR from the start page works offline. No `SHELL` change (package files are their own; `relay/server.mjs` `APP_FILES` unchanged). `VERSION = 'networks-v267'`.
- `packages/landing/story.json`: `"needs": 267`; rescan.
- `tools/smoke.mjs`: the "start page headset" block (1410–1458), see Tests.
- `node tools/release.mjs` (`version.json`, stamps); `whatsnew.json` by hand.
- Docs:
  - `docs/agents/shell.md` "The start screen and the address" (301ff; the `HOST.bare` paragraph).
  - `docs/agents/packages.md` and `tools/packages/SPEC.md` 139–141 (a hidden package of the shell's own, taken at install).
  - `docs/agents/testing.md` (the block).
  - `docs/agents/layout.md`.
  - `AGENTS.md` table: one row for `landing`.
  - `docs/packages-migration.md` (c): what was done and what is left.
  - `docs/history.md`; `README.txt` one line.
  - `node tools/docs/toc.mjs` after editing.
- **Nothing in** `shared.js`, `tools/engine/*`, the stories, `bench.js` or `perfrun.js`. `perfrun.js` 359 and 404 use `HOST.stories()` (no hidden packages); 531 falls back to `HOST.curKey`, which is `''` after `leave`. `bench.js` `where()` (559) reports `story: 'landing', mode: 'stories'` by itself.

## Compatibility and versions

- **S1 is a package-only change:** no `VERSION`. On v266 and older shells it is a hidden package: on no Stories screen, a "hidden package" card only in developer mode, opened only by `#landing` or `HOST.go`. Opened on a page there, it would show an empty one-chapter story; that is harmless and only for developers.
- **S2** sets `needs: 267`, so shells up to v266 refuse it (`entry()` `old`, 3172). The v267 shell refuses to start it outside a session.
- The page and the landing cannot come from different versions in a way that matters: the landing uses only the stories' long-standing contract (`HOST.list`, `HOST.menu`, `HOST.go`, `HOST.anchor`, `xrAdopt`), and the shell checks `needs` / `HOST.live.allowed` before using it (`useLand`).
- **Live updates:** a changed landing is swapped like any story on a Stories screen (a quiet moment) through `HOST.swap` / `xrAdopt`.
- **The first card now always loads.** Pressing airports on the landing loads airports (a loading card in the headset of a few seconds on a Quest, untested). Today airports' own card on airports' screen resumed it at once. Every other card was a load already.
- `HOST.recent` keeps the landing's factory among the last three, so re-entering VR does not fetch it again.
- **The tutorial's intro flag, `HOST.count`, Arrange all and Repeat all** see only `HOST.list`: unchanged. `first()` (skips the intro) remains only as the fallback.

## Shared rooms

- **No `FORMAT` bump.** No room key and no story's `collab.state()` changes shape. The landing is never a station's story: it is not in `HOST.stories()`, and the station picker reads `HOST.stories()` + `STORY_EXTRA` (`shared.js` 3054). A device's own `curKey` is not published as a room key (only logs and the live claim, `shared.js` 3170, 13886, 13990).
- **In a room, `HOST.bare` keeps today's path** (the first story, `landingVR` false: stations, not cards).
- **Joining a room while a headset is on the landing** (the menu's Shared tab): the landing behaves as any story away from its station. `xrRoomOnly()` / `xrAway()` hide it, and the `xrPosed` hook does not force the cards in a room. Walking into a circle → `goTo` → that story adopts the session. An All stories circle's cards are drawn by the landing (`xrCards`); a press there goes through `HOST.start` → `collab.allPick`.
- This is the same code as in every story, but the landing has not been tested in a room. Name it in "untested"; a `collab.mjs` round is needed only if a later slice routes rooms through the landing.
- The headset menu's Story tab: `storyApp()` (`shared.js` 5335) is null for a key outside `HOST.stories()`, so on the landing the menu shows no Story tab and plays nothing, as wanted. `showing()` (4872) is `''` because `HOST.onStories` is set.

## Order of work (slices)

1. **S1 (one Opus builder)**
   - Copy `tools/packages/template` → `packages/landing/src`; write `story.json` and the empty set.
   - Make the `e3`/`e4`/`e5`/`e7` edits above.
   - `node packages/landing/src/build.mjs`, `node tools/packages/scan.mjs`, `node tools/packages/check.mjs packages/landing --load`, `node --check`.
   - Commit and push to `dev` (package only).
   - Bench at once (Headset checks 1).
2. **S2 (same builder or a second)**
   - `index.html` `HOST.bare` (`LAND`, `enter`, `failed` fallback, `leave`), the `HOST.start` guard, `boot`, `HOST.cards`, `pkgMains`.
   - `sw.js` `takeMains` and `VERSION`; `story.json` `needs`; the smoke block.
   - `release.mjs`, `whatsnew.json`, docs.
   - Cheap checks: `scan --check`, `release --check`, `all.mjs --check`, `toc --check`.
   - Sonnet review (one round), fix, push v267 to `dev` once the review is in. Bench (Headset checks 2), then the owner's hands-on (3).
3. **Later, only if wanted** (see the last section).

## Tests

- **`tools/smoke.mjs` "start page headset"** (1410–1458), extended. The `--list` text names the new checks.
  - **(a)** Success: after `#btnVR`, wait for `HOST.curKey === 'landing'`, `HOST.loading.built()`, `peek('XR.on')`, `peek('XR.stories')`. The trigger is heard (as now; the controllers came by a late `inputsourceschange`), and `peek('XR.inStory') === false`.
  - **(b)** A card press: draw once, then call the airports card's region fn (`peek('XR.land[1].regions')`, id `card`) or `HOST.go('airports')`. Expect `curKey === 'airports'`, the same `HOST.session` object, airports `XR.on`, `XR.inStory` true, controllers kept.
  - **(c)** Leaving from the landing: end the session while on the landing. Expect `curKey === ''`, `!HOST.cur`, `HOST.picking`, `#btnVR` visible, `#loading.gone`, the address `#stories`, no page error.
  - **(d)** Only `packages/landing/main.js*` aborted: falls back to the first story on its Stories screen (`XR.stories` true), session alive.
  - **(e)** Every `main.js` aborted: the session ends as today (the existing check).
  - **(f)** `#landing` on a page: Stories screen, no story loaded. Developer mode's cards do not list `landing`.
- `node tools/packages/check.mjs packages/landing --load`.
- **Before `main`:**
  - `tools/smoke.mjs` whole.
  - `node tools/update.mjs` with a worktree of ffdf5b8 (`sw.js` changed): the landing's `main.js` is taken at install.
  - `node tools/live.mjs` (`HOST.start` touched).
  - `node relay/test.mjs` (cheap).
  - `collab.mjs` is not needed: no `shared.js`, hook or state change.

## Headset checks (Quest 3 in bench mode)

1. **S1, on v266.** A plan:
   - `open landing` (in a session) → 4 pictures straight ahead, VR and then AR → `measure` 10 s.
   - Against `open airports` with its Stories screen open → `measure` 10 s.
   - Read the GPU-busy rows (`vrapi`). Expected: equal frame time, since both draw the same header and cards with the world hidden.
   - Then `open hello`: the session survives and the cards close.
2. **S2, on v267.** The bench page on the start page with no story; the adb helper presses `#benchEnter`, which "does what the start page's Enter AR (or VR) does" (`tools/bench/SPEC.md` 93–97), and so goes through `HOST.bare`.
   - Check: `status`/report `story: 'landing', mode: 'stories'`; the time from press to the first card drawn (the `xr session` log line and the bench's job times) against v266's airports.
   - Pictures of the cards; `open airports`, the session kept.
   - End the session: `status` shows no story.
   - Queue behind the automatic plan after the reload; check bench mode's phase first.
3. **The owner by hand** (only a person can confirm these):
   - Enter VR and AR from the start page.
   - The trigger and pinch on a card; the stick-click menu (Settings, Anchor, Recenter, Exit).
   - The Experiments card and back.
   - Taking the headset off for more than 3 s.
   - Placement and comfort the same as before; leaving VR returns to the start page.
   
   Until then, report controllers, placement, comfort and sound as untested.

## Risks

- **`HOST.curKey` going from a key back to `''`** (`leave`) is a new shell transition: today it is only ever set (3890).
  - Teardown already detaches collab, occlusion, ships, flight, live and the recorded listeners.
  - Timers in `notes.js`, `perfrun.js` or `bench.js` that cached the key may misread it; they all guard `HOST.cur` / `HOST.curKey`, but S2's review must sweep `grep curKey` in those modules.
  - The smoke (c) checks console errors.
- **The `xrPosed` forcing** must not fight `xrCards()` (All stories circle), `xrFreshStart`, `xrAway`, or the in-room `xrLandingClose` (`e5_xr.js` 595–596). It is guarded by `!xrRoomOnly() && !xrAway()`.
- **The pinned `APP.playing` getter.** If any shared part relies on `APP.playing` becoming true (`audioSync`, `slideStep`), it simply does nothing, which is intended. `check.mjs --load` may expect a story that plays; adjust the check, not the landing, if so.
- **Hidden-package listings** that would now show the landing: developer mode's cards (fixed), Take all stories with hidden (harmless), any notes or bench lists of `packages.all()` (review).
- **The first-card load** (airports was instant from its own screen) is a visible change in the headset.
- **The fallback path:** a landing that fails mid-session must leave the session on the loading card and start the first story, not end it.
- **Rooms** joined while on the landing are untested.

## Size

- **Package source:** the template copy (about 35 KB, mostly `//#use` lines) plus about 2 KB of its own code.
- **Built `main.js`:** about 206 KB (72 KB gzipped), measured in a scratchpad build of the template.
- **Shell:** `index.html` about 50–70 lines; `sw.js` 2 lines plus `VERSION`; `tools/smoke.mjs` about 50 lines; docs about 40 lines across 8 files.
- **Tokens:** about 0.5M for one Opus builder doing S1 and S2 with its own block once, about 0.15M for one Sonnet review round.
- **Headset:** one bench plan (about 15 minutes, plus waiting behind the automatic plan after the release reload) and about 5 minutes of the owner's time.

## What it does not achieve

- **The shell still does not draw the Stories screen itself.** It loads a package that is a story underneath (factory, `LOAD`, `CH`, `APP`, an empty set), and that package draws the cards with the same pasted engine code. The landing removes the need for a real story only on the start page's way into VR or AR.
- **Inside a story,** the headset's Stories screen is still that story's own code; every built story still carries it.
- **Shared rooms** still start the first story when a headset enters from the start page.
- **About 206 KB, not "a few tens of KB".** Trimming the parts would mean landing-only copies of shared code, against "the same code".
- **Still missing for the owner's wish:** a shell-owned headset layer (the shell's own XR loop, controllers, rays, panels and the Stories screen across story changes, with stories attaching to it instead of `xrAdopt`). That is the real "run the Stories screen independently". It belongs with (b), the rewrite and shared library work.
- **What this step does give that work:** the landing's `//#use` list is exactly the set of parts such a shell layer must take over, and the landing could later become a `HOST.mods` module (`landing.js`) once those parts no longer need a story's `GL`/`APP`.

No files were edited. The trial build is at `/tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/stories-screen/landing/main.js`.