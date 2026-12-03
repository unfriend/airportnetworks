> Built as networks-v268 (slice 1, 3 December 2026; commits 448542c, 180b10f, 9a93f6a on shell-home). Where the code made the build leave this plan: stars size 2.2 and the no-hit ray 2.5 m (as a story draws them), recenter() also sets needRecenter when anchored, a hover counts if under 250 ms or set in this or the previous frame, a card's hover is dropped unless the ray answer's `point` is the hand's own vector, toBare() also shows the picker, `HOST.curKey` is null at boot, failed() strips a trailing '.', Y's `menuOpen` guard is `on && HOST.session && !HOST.cur && !(OV.root && OV.root.parent)`, and `homeRay` asks the home only when its mode is not 'off'.
> Also not in this plan: `tools/bench/cmd/overlay.mjs` `APP_TOP` names home.js, smoke's `HOST` is a page const (`typeof HOST`, not `self.HOST`), and R8's textures check was recorded but not asserted.
> The plan is kept as the record; slice 2 (section 4, release number now open) is still to be built, on the code as it now is.

# The shell owns the headset's Stories screen: build plan for step 2 (re-based on networks-v267, revised after review)

Planner's plan, 3 December 2026, second version (two critics' findings checked against the code and worked in).
Worktree .claude/worktrees/home, branch shell-home, commit 5d7eeee (networks-v267). Every line number is today's file.
"Read" means read in the code for this plan; "unverified" means not run, or not read far enough to be sure. No repository
file was changed. Sources: docs/stories-screen/design-b.md (whole), docs/stories-screen/plan.md (1, 2, 6),
docs/packages-migration.md 176-196, docs/agents/shell.md 144-184 and 279-368, the three maps (checked where used).

Words: E5 = tools/engine/e5_xr.js, E6 = tools/engine/e6_panels.js. "Bare" = the home with no story loaded. "Hosted" = the
home's cards in a running story's rig (slice 2). "The home" = HOST.home, in home.js.

## 0. Where the code changes design B (read first)

1. **The bare loop goes through HOST.loading.wrap with an exemption; it does not call sharpStep(f, true).** Sharp text's step
   (index.html 2720-2728) reads HOST.cur.panels() only with a story and always reads HOST.collab.sharpMenu() unless its
   second argument is true, so sharpStep(f) is right with no story and `true` would blur the menu. The wrap (3510-3536)
   also gives layerStep, HOST.perf.wrap, HOST.inputsGuard.wrap and notes'/perfrun's frame hooks (the bench's `measure`
   reads perfrun's recorder through them). The home must not get the chime, `L.ran = true` (HOST.loading.built() would turn
   true with no story; bench.js 831 and perfrun.js 271 wait on it) or the fade path (peeks HOST.cur). So a loop marked
   `fn.shell = true` gets the frame wrappers and returns before line 3520.
2. **The hand-over lives in HOST.run.** HOST.start is reached by the card's HOST.go and also by perfrun.js 416-433, bench.js
   816-839 (`open`), shared.js 5305 (Studio row) and a room's goTo (shared.js 2530, 3597). So HOST.run (index.html 3880)
   calls HOST.home.leave() before this.teardown() whenever the home is bare.
3. **Controllers: presses and sources come through three.js's controller groups.** bench.js 1336-1370 dispatches
   `connected` (with its own made-up source, SRCOF), `selectstart` and `selectend` on `r.xr.getController(hand)`; with the
   Quest idle on a desk `session.inputSources` is empty. Stories take the source from the group's `connected` event (E5
   414-415) and test `c.src && g.visible` (E5 913). The home does the same: it never reads `session.inputSources[i]` in
   its loop. The groups must exist before setSession (v220): HOST.bare.enter already makes them (index.html 6176).
4. **The anchor.** HOST.anchor.create (2922-2930) needs `HOST.cur.xrPose()`; with no story it re-arms `want = 'create'`
   every frame. It gets a fallback to HOST.home.xrPose(). HOST.anchor.saved() (2977-2982) returns plain arrays
   (`off`, `pp`, `q`, `pq`), while xrAdopt does `XR.globeOff.copy(p.off)` (E5 815: Vector3.copy of an array gives NaN)
   and create() calls `P.off.toArray()` and `P.pp.toArray()` (2928: throws on an array). So the home's xrPose converts:
   off and pp become Vector3s, rot and pq Quaternions (2.1).
5. **The live-update question is the shell's second headset panel and needs HOST.cur.** HOST.live's xrTick (5066-5090)
   shows the Update question only with `HOST.cur`, hangs it in `HOST.cur.collab.scene()` and takes the head from
   `HOST.cur.peek('GL.camera')`. On the bare home it would never show (it did on the v267 landing, a story).
   reloadIfUpdated refuses during a session (6406). It moves to HOST.stage() and the home's camera (X5).
6. **A reload on the home must be written, read and booted on purpose.** reload() (4991-4999) builds
   `HOST.place() || { key: HOST.curKey, ... }`; HOST.place() (3962-3964) is null with no story, so key is ''. restoring()
   (5203) drops a place with no key; boot (6349-6350) special-cases only `back.key === 'landing'`. Today's v267 landing
   worked because it was a story. X6b adds `home: 1`.

Smaller points:
- flight.js 660 is a third storyScene(); it stays story-only (the goggles exist only in the studio). occlusion.js stays
  story-only (D7).
- relay/server.mjs needs home.js in APP_FILES (1690) and SHELL_FILES (1817).
- Four places copy the shell by an explicit list and need home.js: tools/live.mjs 43, tools/collab.mjs 8776 and
  tools/smoke.mjs 19514 (the 'developer mode' release step, which runs release.mjs in a temporary copy).
- The relay's --watch --build picks up tools/home/build.mjs as a tools/ build (relay/server.mjs 1871-1884), as the
  studio's: on dev an engine change rebuilds home.js. tools/engine/all.mjs (21-23) builds only packages and the
  miniatures: it gains tools/home/build.mjs (X1b).
- HOST.picking during the hand-over is safe: every packages/*/main.js starts its load with `LOAD.t = setTimeout(init, 40)`
  (exactly one each; hello main.js 3409; studio tools/studio/engine/e10_app.js 613), and HOST.start calls closePicker
  (3876) in the same task right after run(). So xrAdopt's fromStart (E5 745) reads picking false.

## 1. DECISIONS ([OWNER] = the owner would notice)

- **D1, home.js is a shell file**, built from tools/home/, pasting the card drawing and panel kit from E6 and two
  one-liners from E5 by //#use; loaded by index.html as a plain script after shared.js, stamped `home.js?v=<fp>` by
  tools/release.mjs. Why: one source for the cards; not a HOST.mods module, because slice-2 stories rely on it being there.
- **D1b, home.js carries an `api` number** (1 in slice 1, 2 in slice 2). index.html uses the home only when
  `HOST.home.api >= <needed>` and the members it calls are functions. Why: home.js, like shared.js, is a plain tag the
  service worker can answer from an older cache after 4 s (sw.js 225-233, 313-315); a member-checked number costs a line,
  a fingerprint refusal would cost a new loading path.
- **D2, curKey stays '' in bare.** No 'home' key; HOST.cur null. Why: the start page already reads "no story" from
  `!curKey` (closePicker 4802, boot 6358, the live reload 6406).
- **D3, the hand-over is in HOST.run** (0.2): every way into a story passes through it.
- **D4, cards act on release, as today.** [OWNER: nothing changes] Today E5's xrRelease runs the card on `selectend` if
  the ray is still on it. The press arms through the one route (shared.js press, target kind 'home'); HOST.home.release(i)
  acts from the home's selectend listener only if the ray is still on that card. About 15 lines, no second pointing route.
- **D5, slice 1 is bare only.** A running story's Stories button shows its own pasted cards. Why: no package rebuilt.
- **D6, the landing stays in slice 1 as the fallback**: HOST.bare uses the home when `useHome()` (home.js present, `ok`,
  api >= 1, not in a joined room); otherwise the landing, then the first story, exactly as v267. After slice 2 the
  landing is dead (2.7).
- **D7, occlusion stays story-only.** On the home storyScene() is null, so step() hides and resets (749-750) and never
  renews or pauses depth sensing, as behind today's loading card. [OWNER] In AR, real objects do not hide the menu or the
  cards on the home (the cards draw over everything anyway: depthTest off, E6 109).
- **D8, ships follow HOST.stage().** ships.js's storyScene() becomes HOST.stage(). [OWNER] A ship can be flown on the home.
- **D9, a room stays as in v267.** In a joined room HOST.bare starts the first story. Joined while on the bare home: the
  cards hide (xrRoomOnly), pump's goTo (shared.js 3597) loads the station's story and HOST.run hands over; at an All
  stories circle (HOST.room.cards()) the bare home shows its cards.
- **D10, a card that fails keeps the session.** [OWNER, better than v267] The reason shows on the header for 12 s.
- **D11, the look matches the landing.** [OWNER: same look] VR clears to #040912 (E7 213-214) with the home's own star
  field matching E2 25-32 (1800 points, radius 150 m, size 1.3, its own seed); AR clears transparent (E5 735's test);
  camera near 0.05, far 300.
- **D12, memory.** Slice 1 frees the cards at the hand-over (texture, geometry, material, canvas width 0); the next bare
  entry rebuilds them. Slice 2 keeps them for the session and frees them when it ends.
- **D13, HOST.home.toBare(why) is for tests and the bench**; no user button in slice 1. Refused in a joined room, while
  busy, or with no session.
- **D14, a reload on the bare home** (a --watch shell change, a room's reload, an asked reload) gives the start page with
  "Enter VR to continue", which re-enters the bare home. The kept place is `{ key: '', home: 1, picking: true, xr, at, why }`
  (X6b). [OWNER: same as v267]
- **D15, the live-update question shows on the home.** [OWNER: same as v267] (X5b)
- **D16, no FORMAT change.** Nothing of the home is in any state(), room key or room-read log key.

## 2. ARCHITECTURE

### 2.1 HOST.home: the exact interface (home.js; slice 1 unless marked)

- `ok`: true once the file has run. `api`: 1 (slice 2: 2; every slice-1 member kept).
- `mode` (getter): 'off' | 'bare' (slice 2 adds 'hosted'). `scene` (getter): its THREE.Scene, or null before first entry.
- `enterBare(session, why?)` -> boolean. Refused unless `session === HOST.session && !HOST.cur && !HOST.curKey &&
  mode !== 'bare'`. Makes once, under HOST.quiet: scene, camera, rig, stars, two ray lines with dots; adds the g listener
  pair once per renderer (2.6). Seeds `src[i] = HOST.inputs[i] || (session.inputSources || [])[i] || null`. Builds the
  cards (pasted xrLandingCards) and its own header (2.4). Sets XR.clear, the clear colour, the font load (as E5 752-757),
  `HOST.landingVR = false`. Takes the rig from HOST.xrPose (rp, rq) when set (toBare keeps the place), else
  `needRecenter = true`. Adds the session listeners, sets mode 'bare', `HOST.renderer.setAnimationLoop(loop)` with
  `loop.shell = true`, `HOST.setUrl(true)` ('#stories'), and `say(why)` when given.
- `leave()`: the hand-over (2.5); nothing unless bare. HOST.run calls it.
- `exit()`: the session ended on the home (HOST.bare.leave calls it): mode 'off', session listeners removed,
  `HOST.collab.detach()`, `HOST.ships && HOST.ships.detach()`, cards freed, src[] cleared. No pose written.
- `toBare(why)` -> boolean (D13): `if (HOST.cur) HOST.teardown(); HOST.curKey = ''; return enterBare(HOST.session, why);`.
  Teardown leaves the story's HOST.xrPose and HOST.inputs (3809), so the home opens where the rig was, with its sources.
- `say(text)`: one line on the header in place of the hint, 12 s or until the next press; part of the header's signature.
- `ray(i, o, d)` -> `{ dist, point, key }` | null. Only shared.js's ray calls it. Answers only while the cards show;
  raycasts the visible card and header meshes (matrixWorld updated in the loop before the rays); records
  `hov[i] = { P, r, at, point }` with r = `P.at(u * P.w, (1 - v) * P.h)` as in xrPoint; `key = 'h:' + index + ':' + (r ? r.id : '')`.
- `press(i)` -> boolean: if hov[i] is under 250 ms old and its region has a fn, arms `armed[i] = { P, id }`, clears say.
- `release(i)` -> boolean, run in a microtask after the selectend listeners (2.6, R4): if armed[i] matches hov[i] (same P
  and region id, under 250 ms), buzz (E5's buzz, 0.3 for 18 ms; through src[i].gamepad), `HOST.sfx.play('click', { at })`,
  `r.fn()` (the pasted card fn: `here && !xrCards() ? xrLandingClose() : HOST.go(s.key)`). Clears armed[i].
- `recenter()` -> true. With HOST.anchor.on: HOST.anchor.again(); else needRecenter = true (nothing moves while held).
  shared.js's recenterRow calls it in bare mode.
- `xrPose()`: the engine's shape, or null before the rig is placed. Every vector is a THREE object:
  - rp: Vector3, rq: Quaternion (copies of the rig's); s: 1; held: ''.
  - unanchored: off = new Vector3(0, 0, 0); pp = new Vector3(-0.56, 0.04, -0.86); pr = atan2(0.56, 0.86);
    rot = identity Quaternion; pq = Quaternion of yaw pr.
  - with `A = HOST.anchor.saved()`: off = new Vector3().fromArray(A.off); s = +A.s || 1;
    pp = new Vector3().fromArray(A.pp); pr = +A.pr || 0; rot = A.q ? new Quaternion().fromArray(A.q) : identity;
    pq = A.pq ? new Quaternion().fromArray(A.pq) : Quaternion of yaw pr.
  - Used by HOST.anchor.create's fallback (create calls toArray on off and pp, quat() on rot and pq: 2850, 2928) and by
    leave() (xrAdopt copies off into a Vector3, E5 815; xrPanelPose and xrQ take either form, E5 206-221).
- `shown()`: cards visible this frame. `hovered(i)`: hov[i] under 250 ms old (bench.js's hover count).
- `state()` (tests): `{ mode, api, shown, cards: XR.land.length, drawn: XR.land.filter(P => P.nd > 0).length, landN,
  rig: [x, y, z, yaw], src: [!!src[0], !!src[1]], armed: [..], msg, listeners: n, gpair: n, frames }`.
- `parts()` (tests, and xrTick): `{ scene, cam, rig, land: XR.land }`.
- Slice 2 adds `pre(t, fr)`, `detach()` and mode 'hosted' (4.1).

`HOST.stage()`, index.html beside HOST.stories (3837); never throws:
```
HOST.stage = function () {
  const c = this.cur && this.cur.collab;
  if (c && typeof c.scene === 'function') { try { const s = c.scene(); if (s) return s; } catch (e) { /* not built */ } }
  return !this.cur && this.home && this.home.mode === 'bare' ? this.home.scene : null;
};
```
A story still building (cur set, scene null) gets null. Bare mode ends in HOST.run before the teardown.

### 2.2 The bare loop (`loop(t, f)`, given to setAnimationLoop)

Around it, each frame: makeRenderer's wrapper (index.html 923-929) runs Bn.pre (the bench's pretend rays into g.matrix,
g.visible, and its `connected`/select events), the wrapped loop, then Bn.post and settle(). HOST.loading.wrap supplies
layerStep, sharpStep(f), occlusion's wrap (hides itself), perf, inputsGuard, and notes/perfRun frames. The session's
hooked rAF (2468-2492) already ran dress, aqFrame, stick walking, HOST.ships.frame, HOST.flight.frame. shared.js's tick
runs in its own session rAF (shared.js 11526-11537); HOST.live's xrTick in its own (xrLoop, 5092).

1. Return unless `f && H.mode === 'bare' && HOST.session === H.s` (three.js also loops on window frames, with no f).
2. `ref = HOST.renderer.xr.getReferenceSpace(); vp = f.getViewerPose(ref)`; vp null: render and return. (HOST.loading.place's
   read, 3465-3487; the eye cameras are never touched.)
3. Placement in xrBegin's order (E5 579-587): if needRecenter and `!HOST.anchor.held()`, rig at the head's position with
   the head's yaw (xrRecenter's last lines, E5 89-91), clear needRecenter. Then `A = HOST.anchor.frame(f, ref)`; if not
   null the rig takes A.p and A.yaw (this also runs create() through 0.4's fallback).
4. Visibility: `roomOnly = HOST.room && HOST.room.away && HOST.room.inRoom()`, `cards = HOST.room && HOST.room.cards &&
   HOST.room.cards()`, `show = !roomOnly || cards`, `XR_HERE = ''`, `XR.inStory = false`.
5. `rig.updateMatrixWorld(true)`.
6. Rays, i = 0 and 1: `g = r.xr.getController(i)`. If `src[i] && g.visible && src[i].targetRayMode !== 'screen'`:
   `o.setFromMatrixPosition(g.matrix); d.set(0, 0, -1).transformDirection(g.matrix)` (as xrPoint); `sh =
   HOST.collab.ray(i, o, d, Infinity)` (the HOST.live-wrapped ray, 5180-5181, so the Update question is pointable too);
   draw the home's line from o to sh.point (or o + 1.5 d) and the dot at sh.point. Otherwise hide them and drop hov[i].
   Nothing is hung on g (teardown calls g.clear(), 3822). If wantPress[i]: clear it, `HOST.collab.press(i)`.
7. Cards: if `XR.landRev !== HOST.listRev`, xrLandingCards(). `XR.landN = 0`. For each P: `P.hover` = r.id if hov fresh for
   P else null; `P.want = show`; `panelTick(P, now)`; `P.mesh.visible = show && (!P.cap || P.nd > 0)`.
   `stars.visible = XR.clear`. The say line expires.
8. `HOST.renderer.render(H.scene, H.cam)`.

Never: sharpStep (the wrap does it), the menu's tick (shared.js does it), an eye camera or g's children, moving the rig
while `HOST.anchor.held()` except from HOST.anchor.frame, allocating per frame. The eye lock (937-946) wraps
xr.getCamera for the renderer's life and render() calls getCamera(H.cam), so it holds with no code of the home's.

### 2.3 Bench and test seams in bare mode

- Bn.pre and Bn.post wrap every loop, so pretend rays and pictures reach the home unchanged; its `connected` event
  (bench.js 1351) sets src[hand] through the home's g listener, so the home points with nobody wearing the Quest. The
  step's end (raysEnd) gives the real source back the same way.
- bench.js's hover count (1399-1403) peeks `HOST.cur.peek(DOT[hand])`: add `if (!HOST.cur && HOST.home) { if
  (HOST.home.hovered(RY.hand)) RY.hovers++; } else <today's line>`.
- The probe API's `rays` (bench.js 1689) passes on only hand, sec, preset and measure. X10b lets it pass `path`, `press`
  and `world` through to `rays`/`drive` (drive already keeps `world`, 1153, and pre skips the head frame for it, 1357), so
  a script step can aim at a card in three.js's space.
- where() (555-559) already says mode 'stories' in bare mode (HOST.picking stays true: closePicker returns with no curKey).

### 2.4 The cards in home.js: pasted parts and stand-ins

home.js is one IIFE that tools/home/build.mjs assembles: tools/home/e5.js (`//#use xrRoomOnly xrCards`, expanded with
'e5_xr'); tools/home/e6.js (`//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton makePanel
panelTick panelPaint` and `//#use XR_LAND xrLandingCards drawLandHead drawLandCard`, with 'e6_panels');
tools/home/home.src.js (the home's own code).

Stand-ins before the pasted text:
- `const XR = { landN: 0, fontOK: 0, clear: true, inStory: false, stories: true, main: null, foot: null, panels: [],
  land: [], landGroup: null, landRev: -1, panelMeshes: [] }`
- `const GL = { get renderer() { return HOST.renderer; }, get rig() { return H.rig; } }`; `let XR_HERE = ''`
- `function xrLandingClose() {}` (slice 2 hosted: cur.stories.back()); `function panelFade() { return null; }`,
  `function panelSend() {}` (named by panelTick, never reached: cards set no P.fb or P.tick).
panelTick reads HOST.collab.mirroring (E6 143); shared.js has it.

The header is the home's own setup in place of xrLandingSetup, so its draw can add the say line:
```
makePanel(1400, 236, 1.02,
  (ctx, P) => { drawLandHead(ctx, P); if (H.msg) <paint a band over the hint, y 128-196, VC.amber> },
  () => 'h' + XR.inStory + xrCards() + HOST.anchor.status() + HOST.list.length + xrLandTitle() + H.msg)
```
at (0, XR_LAND.head, -1.22) in XR.landGroup, which hangs in H.rig. xrLandTitle is a const inside the xrLandingCards part
(E6 254-256), so in scope.

### 2.5 The hand-over: a card pressed in bare mode (or any HOST.start from bare)

1. selectstart on g[i] sets wantPress[i]; the next frame's loop calls HOST.collab.press(i); shared.js sees target 'home'
   and calls HOST.home.press(i): armed.
2. selectend: release(i) runs the card fn, HOST.go(key) (3987, deferred) -> HOST.start(key).
3. HOST.start (3841): allPick, meta, refusals (newer() -> bare.failed -> HOST.home.say, D10), busy, loading.begin,
   `await HOST.load`. The cards stay up and pressable while the file loads; a second press is dropped (busy).
4. HOST.run (3880), new first line: `if (this.home && this.home.mode === 'bare' && this.home.leave) this.home.leave();`.
   leave(): `HOST.xrPose = xrPose()` (2.1; null only if the rig was never placed); `HOST.inputs = [src[0] || null,
   src[1] || null]` (as teardown's `cur.inputs()`, 3809: what the groups last announced, the bench's source included);
   `HOST.landingVR = false` (else xrEnterScene, E5 745, opens on the story's own cards); removes the session and
   reference-space listeners (the g pair stays, mode-guarded); `HOST.collab.detach()`, `HOST.ships && HOST.ships.detach()`;
   hides the rays, frees the cards (D12), clears hov/armed/wantPress, mode 'off'.
5. teardown (3801) with cur null: skips 3806-3817; HOST_REC has nothing; hands the loop to `loading.start(true)`
   (replaces the home's); `g.clear()` on both controllers. Then `xrPose = at` for a room station (3884), curKey = key,
   the factory runs (it only schedules `setTimeout(init, 40)`).
6. HOST.start calls closePicker (3876) in the same task: curKey is set, the picker hides, HOST.picking turns false.
7. 40 ms later the story's LOAD runs; initEnd calls xrAdopt (E5 803-820): fromStart false (picking and landingVR false),
   so it opens in the story; it takes HOST.inputs and HOST.xrPose (off a finite Vector3); the loading card fades (3528-3535).

What the wearer sees (unverified until worn): the cards stay while the file loads, then vanish, the loading card after
0.4 s, then the story at the same place: today's landing-to-story sequence.

### 2.6 Listeners

All under HOST.quiet; with curKey '' HOST_REC records nothing, so each is removed by hand.
- **The controller groups g0, g1** (added once per renderer at the first enterBare, never re-added, mode-guarded):
  `connected` -> `src[i] = e.data`; `disconnected` -> `src[i] = null`, armed[i] = hov[i] = null, wantPress[i] = false;
  `selectstart` -> wantPress[i] if bare; `selectend` -> flush a pending wantPress with HOST.collab.press(i), then
  `queueMicrotask(() => release(i))`. connected/disconnected are kept in every mode (src[] must be right when bare starts
  again); the select pair returns at once unless bare (slice 2: hosted too).
- **The session** (added at each enterBare, removed in leave() and exit()): `visibilitychange` (hidden records hiddenAt;
  visible after more than 3000 ms sets needRecenter unless HOST.anchor.held(): XR_AWAY_MS, E5 778-786); `end` ->
  `setTimeout(() => HOST.bare.leave(), 0)`. XRSession listeners are exempt from HOST_REC anyway (977).
- **The reference space** (same lifetime): `reset` -> needRecenter.
- `state().listeners` counts the per-session ones: 0 after leave() and exit(). `state().gpair` counts g pairs: 1.

### 2.7 The way back, HOST.bare, curKey, a reload, and the landing

- **The session ends on the bare home.** The `end` listeners (bare.enter's, 6184, and the home's) defer HOST.bare.leave,
  whose guard becomes:
  ```
  const home = HOST.home && HOST.home.mode === 'bare' && !HOST.curKey;
  if (!(HOST.curKey === LAND || home) || HOST.session || HOST.busy) return;
  if (home) HOST.home.exit();
  ```
  then today's body (teardown harmless with cur null, setAnimationLoop(null) and clear, the page's words, openPicker, offer).
- **A story fails or is refused while bare** (the home never left: leave() runs only in HOST.run). bare.failed (6203)
  gets a first branch: `if (HOST.home && HOST.home.mode === 'bare' && HOST.session === s) { HOST.home.say((why || 'Could
  not load the ' + meta.title + ' story') + '.'); return; }`. Its landing and end-the-session branches stay.
- **The session ends while a card's story loads, and the load fails** (smoke path h): HOST.start's line 3871 becomes
  `if (this.bare.ends()) setTimeout(() => this.bare.leave(), 0);` with `ends = () => !HOST.session && (HOST.curKey ===
  LAND || (!HOST.curKey && HOST.home && HOST.home.mode === 'bare'))`; openPicker 4791 uses it too. HOST.run 3907 stays
  landing-only (a story that loads after its session ended runs on the page, as from the landing today).
- **A reload while bare** (D14): reload() writes `{ key: '', home: 1, picking: true }` + xr, at, why; restoring() accepts
  `P.home` without a key; boot treats `back.home` like the landing's place: start page, `HOST.live.restored({ xr })`, and
  xrgo's click (5216-5218) presses btnVR, which goes to HOST.bare.enter and so to the home again (X6b).
- **A factory that throws** inside HOST.run (no try; curKey set, cur null): a gap from before; section 8.
- **curKey** stays '' throughout bare; HOST.run sets it; toBare puts it back to '' after its teardown.
- **The landing after slice 2.** Rebuilt like every package, it has no cards of its own; its xrPosed keeps XR.stories up
  and the hosted home draws over it, so it would still work, but HOST.bare uses it only when useHome() is false, which a
  slice-2 shell (home.js stamped and in SHELL, api checked) reaches only when home.js failed to run. Recommendation:
  slice 2 drops the landing from bare.enter (the home, else first()); a broken home.js then opens the first story on its
  Stories screen, as v266 did. Dead after slice 2, for the owner to clear away (nothing deleted in this work):
  packages/landing/; sw.js 100-101 and 139; index.html 3235, 3852-3853, the landing half of 3871, 3907, the landing half of
  4791, 5329, LAND at 6144, useLand at 6150, failed()'s landing branch at 6206, the landing case of 6349-6352 (the `home`
  case stays); the smoke paths (d) and (e); the landing bullet in shell.md.

## 3. SLICE 1 (networks-v268): shell only, no package rebuilt

Every brief: no rm and no other command that throws work away; temporary files only in the scratchpad; end the commit as
your session's attribution says; commit only your own files, by explicit path.

### 3.0 P0, before the builders start (the main conversation, one commit)

- sw.js: `VERSION = 'networks-v268'`. whatsnew.json is left for the integrator (release.mjs without --check only warns
  about it).
- Why: X's edits to ships.js and bench.js change their fingerprints, and HOST.mods refuses a module whose fingerprint is
  not MODS_FP's (index.html 3305-3320); release.mjs restamps MODS_FP but refuses to run without a VERSION bump once the
  shell id changes (tools/release.mjs 89-92). With P0 done, X may run `node tools/release.mjs` whenever it needs the
  stamps. Its outputs (index.html stamps, version.json, whatsnew/index.json, sw.js story entries, the state lines in
  HANDOVER.md and docs/setup-and-release.md, 159-163) are X's for the build; Y never runs it without --check; the
  integrator runs it last.
- Acceptance: `node tools/release.mjs --check` fails only on whatsnew.json (and, after edits, on stamps until rerun).

### 3.0b The contract between X and Y

X provides (index.html, home.js):
- `HOST.stage()` (2.1). Until X lands it may be missing: Y calls `HOST.stage && HOST.stage()`.
- `HOST.home`, possibly undefined (home.js missing or failed). Y uses only: `mode` ('off' | 'bare'); `ray(i, o, d)` ->
  null | `{ dist: number, point: THREE.Vector3, key: string }`; `press(i)` -> boolean; `recenter()` -> true. Y checks
  `typeof HOST.home.ray === 'function'` (and so on) before each call.
- X calls `HOST.collab.detach()` (shared.js 3174, exported 14481) in leave() and exit(), and `HOST.collab.ray(i, o, d,
  Infinity)` and `HOST.collab.press(i)` from the loop.

Y provides (shared.js):
- ray(i, o, d, near) asks HOST.home.ray after the ships, record and CAM steps (8303-8321) and before the OV early return
  (8322), never while tipMode(). The nearer of the home hit and the first OV hit wins, except: the ask, eye, wel and perf
  cards still win first, and a home hit farther than `near` loses to the story's panel. A home hit sets
  `C.hov.set(i, { target: { kind: 'home' }, at: h.at, p: point })`, plays `sfx('hover', point)` when the key changes
  (`h.hk = key`), and returns `{ kind: 'shell', point, dist }`.
- press(i): `if (h.target.kind === 'home') { if (HOST.home) HOST.home.press(i); return; }`.
- attachCheck hangs OV in HOST.stage() with no story, C.ready kept false. menuOpen refuses with no OV.root; poke guards
  OV.panelG; recenterRow uses HOST.home in bare mode.

While one is unfinished: X's loop works with today's shared.js (the menu does not hang; cards cannot be pointed through
HOST.collab.ray, so X tests by calling HOST.home.ray/press directly). Y's code does nothing until HOST.home and HOST.stage
exist. Neither commits the other's files.

### 3.1 Builder X (Opus)

Owns tools/home/, home.js, index.html, ships.js, bench.js, tools/bench/SPEC.md (rows 217 and 613 only),
tools/engine/all.mjs, tools/release.mjs (and its outputs during the build, P0), sw.js (SHELL only; VERSION is P0's),
relay/server.mjs. perfrun.js, notes.js, occlusion.js, flight.js: X confirms no edit (X11).

**X1. tools/home/ (new) and home.js (built).**
- build.mjs (~40 lines): `import { expand } from '../engine/parts.mjs'`; writes /home.js: header comment,
  `(function () { 'use strict';`, the stand-ins (2.4), `expand(read('e5.js'), 'e5_xr')`, `expand(read('e6.js'),
  'e6_panels')`, home.src.js, `})();`. `--check` exits 1 when home.js differs. Its folder by `fileURLToPath(import.meta.url)`.
  (Named build.mjs on purpose: the relay's --build runs every tools/<dir>/build.mjs.)
- e5.js and e6.js hold 2.4's //#use lines; home.src.js holds 2.1, 2.2, 2.5, 2.6 (~400-450 lines); README.md ten lines.
- Acceptance: `node tools/home/build.mjs && node tools/home/build.mjs --check` exits 0; `node --check home.js`;
  `node -e "global.HOST={};global.THREE={};require('./home.js')"` does not throw and HOST.home.ok and api === 1;
  a grep of home.js finds no `getWorldDirection`, `getWorldPosition`, `getWorldQuaternion` or `updateWorldMatrix` on a
  camera, no `inputSources[` in the loop, and xrPose() builds off and pp with `new THREE.Vector3()`.

**X1b. tools/engine/all.mjs (21-23).** After the package builds and before the miniatures, push
`path.join(tools, 'home', 'build.mjs')`; update the header comment. Acceptance: `node tools/engine/all.mjs --check` names
one more build; a changed E6 part without a rebuild fails it.

**X2. index.html, the script tag.** After 5314 add `<script src="home.js?v=0"></script>`. Acceptance: after X7 and a
release.mjs run, the tag carries home.js's fingerprint.

**X3. index.html, HOST.loading.wrap (3510-3524).** Top: `const shell = !!(fn && fn.shell);`. After the notes/perfRun
wrapper (3519), before the chime (3520): `if (shell) return fn;`. Acceptance (read off the code): a shell loop gets
layerStep, sharpStep(f), occlusion, perf, inputsGuard, notes/perfRun; L.ran stays false; nothing peeks HOST.cur.

**X4. index.html, HOST.anchor.create (2924).** `try { P = (HOST.cur && HOST.cur.xrPose()) || (!HOST.cur && HOST.home &&
HOST.home.mode === 'bare' ? HOST.home.xrPose() : null); } catch (e) {}`. Acceptance: the 'home' block's anchored checks.

**X5. index.html, HOST.stage, HOST.run, HOST.start's catch, openPicker.** HOST.stage after 3837 (2.1). HOST.run's first
statement (2.5 step 4). 3871 and 4791 use `bare.ends()`; HOST.bare exports `ends`. Acceptance: grep shows
`this.home.leave()` before `this.teardown()` and `bare.ends()` at both sites.

**X5b. index.html, HOST.live's xrTick (5066-5075).** With no story, the Update question hangs on the home:
```
const home = !HOST.cur && HOST.home && HOST.home.mode === 'bare' ? HOST.home : null;
const on = !!(L.ask && !L.ask.hidden && (HOST.session || XQ.test) && (HOST.cur || home) && !(<camera mode>));
...
try { sc = HOST.stage ? HOST.stage() : HOST.cur.collab.scene(); } catch (e) { /* not built yet */ }
const who = HOST.cur || home;
if (XQ.camFor !== who) { XQ.camFor = who; try { XQ.cam = HOST.cur ? HOST.cur.peek('GL.camera') : home.parts().cam; } catch (e) { XQ.cam = null; } }
```
The home's camera gets its matrixWorld from three.js's render exactly as a story's GL.camera does (the same path:
render(scene, cam) -> xr.updateCamera; unverified line in three.min.js, the same reliance as today's). Acceptance: the
'home' block's Update-question check.

**X6. index.html, HOST.bare (6143-6234).**
- `const useHome = () => !!(HOST.home && HOST.home.ok && HOST.home.api >= 1 && ['enterBare', 'leave', 'exit', 'xrPose',
  'say'].every(k => typeof HOST.home[k] === 'function') && !(HOST.collab && HOST.collab.joined));`
- enter(): `const home = useHome(), key = home ? '' : useLand() ? LAND : first();`; `if (!home && !key) return;`; in the
  try after take() (6189): `if (home) { HOST.landingVR = false; if (!HOST.home.enterBare(s)) throw new Error('the Stories
  screen did not open'); } else r.setAnimationLoop(HOST.loading.start(true));`; after the try: `B.busy = false; if
  (!home) HOST.start(key);`. The catch ends the session as today. (#top's click, 6274, sets landingVR during the tap;
  the home path sets it false after the request, leave() again.)
- failed() and leave() as in 2.7; the returned object gains `ends` and `useHome`.
- Rewrite the comment at 6130-6142.
- HOST.run's leave line, xrTick and teardown call home members only after a typeof check (D1b).
- Acceptance: the smoke block 'start page headset'.

**X6b. index.html, a reload on the bare home (D14).**
- reload() (4992): `const bare = !HOST.cur && !HOST.curKey && HOST.home && HOST.home.mode === 'bare';
  const P = HOST.place() || (bare ? { key: '', home: 1, picking: true } : { key: HOST.curKey, picking: HOST.picking });`
- restoring() (5203): `if (!P || !(P.key || P.home) || Date.now() - (+P.at || 0) > 120000 || (P.key && !known(P.key)))
  return null;` and in the xr line `if (P.landing || P.home) P.picking = true;`.
- boot (6349): `const land = back && (back.key === 'landing' || back.home) ? back : null;` (the landing case kept for the
  fallback).
- restored()'s interval (5220-5223) reads `!P.landing`; a home place carries no `playing`, so nothing changes there.
- Acceptance: the 'home' block's reload check.

**X7. tools/release.mjs (74-83, 124-125, 166-176).**
- `const HOMETAG = /<script src="home\.js(\?v=[0-9a-f]*)?"><\/script>/;` and fail when index.html lacks it.
- shellText (80): `.replace(HOMETAG, '<script src="home.js"></script>')`; add `read('home.js')` to the joined list (81):
  home.js is part of the shell's id, so a change to it (or to an engine part it pastes) needs a VERSION bump.
- stamped (124): `.replace(HOMETAG, '<script src="home.js?v=' + fingerprint(read('home.js')) + '"></script>')`.
- --check (169): also run `tools/home/build.mjs --check` when `fs.existsSync(path.join(root, 'tools/home/build.mjs'))`
  (tested in root, not the repository: smoke's temporary copy has no tools/home/; as scan.mjs at 168), counted in ok.
- Acceptance: after P0 `node tools/release.mjs` runs and stamps; `--check` then fails only on whatsnew.json; a changed
  home.src.js without a rebuild fails --check.

**X8. sw.js (8) and relay/server.mjs (1690, 1817).** sw.js: `'./home.js'` in SHELL after './shared.js'. relay: 'home.js'
in APP_FILES and SHELL_FILES. Acceptance: `node relay/test.mjs` (its 2869-2879 check HEADs every SHELL file).

**X9. ships.js (303-306).** `function storyScene() { if (HOST.stage) return HOST.stage(); <today's body> }`. Run
release.mjs (P0) to restamp MODS_FP. Acceptance: `node --check ships.js`; MODS_FP's ships entry equals
`fingerprint(ships.js)`; the 'spaceship' block runs at the integrator's.

**X10. bench.js (1399-1403).** The hover branch of 2.3. Acceptance: `node --check bench.js`, MODS_FP restamped.

**X10b. bench.js 1689, the probe's rays.** Pass through, when given: `path` (array, as the `rays` step's, 1120-1131),
`press` (array of `{ at, down }`) and `world` (boolean): `Object.assign(<today's object>, Array.isArray(o.path) ? { path:
o.path } : {}, Array.isArray(o.press) ? { press: o.press } : {}, o.world ? { world: true } : {})`, and in `rays()` (1142-1146)
hand `world: !!s.world` to drive. With `world` the path is in three.js's reference space (pre skips the head frame, 1357).
Update SPEC.md 217 (the `rays` step: `world`) and 613 (the probe's list). Acceptance: `node --check bench.js`; read off
the code that a probe call with `{ path, press, world: true }` reaches drive with all three.

**X11. No edit; X checks and reports the reasons:** perfrun.js (openStory goes through HOST.start and HOST.run's leave();
the 'arch' step, 537, opens the first story when curKey is '', 531-533); notes.js (every story read in G(): 210, 307,
521, 531, 573; grabXR's getCamera(null) throws inside its own try and falls back to the left half, 210); occlusion.js (D7);
flight.js (studio only).

**X's run:** `node --check` on changed files; `node tools/home/build.mjs --check`; `node tools/engine/all.mjs --check`;
`node tools/release.mjs` then `--check` (only whatsnew.json may fail); `node relay/test.mjs`; a headless script of its
own in the scratchpad until the integrator's blocks exist, then 'start page headset' once.

### 3.2 Builder Y (Opus): shared.js alone

**Y1. attachCheck (3159-3172).** Replace the return at 3162:
```
if (!C.hook) { const st = !cur && HOST.stage ? HOST.stage() : null;
  if (st && (!OV.root || OV.root.parent !== st)) { hang(st); if (C.stage !== st) { C.stage = st; log('attach stage', {}); } }
  return; }
if (C.ready) return;
```
C.ready stays false, so synced() (3197) and storyApp() (5333) stay false and C.hook.APP is never read with no story.
detach() (3174) clears C.stage. Acceptance: with the home bare, OV.root.parent === HOST.home.scene; no story and no home,
nothing hangs.

**Y2. ray (8302-8346).** After the CAM line (8321):
```
const tip = tipMode(), hh = !tip && HOST.home && typeof HOST.home.ray === 'function' ? HOST.home.ray(i, o, d) : null;
const homeHit = () => { C.hov.set(i, { target: { kind: 'home' }, at: h.at, p: hh.point }); if (hh.key !== h.hk) sfx('hover', hh.point); h.hk = hh.key; return { kind: 'shell', point: hh.point, dist: hh.dist }; };
```
Line 8322 becomes `if (!OV.root || !OV.root.visible || !OV.root.parent) { if (hh && !(near != null && hh.dist > near))
return homeHit(); return null; }`; reuse `tip` at 8324; in the hits loop before the storypanel and normal returns:
`if (hh && hh.dist < x.distance && t.kind !== 'ask' && t.kind !== 'eye' && t.kind !== 'wel' && t.kind !== 'perf' &&
!(near != null && hh.dist > near)) return homeHit();`; after the loop before `h.hk = ''` (8341): `if (hh && !(near !=
null && hh.dist > near)) return homeHit();`. Acceptance: a ray at a card returns 'shell' and hovOf(i).target.kind ===
'home'; the menu in front of a card wins; while calibrating the home is never asked.

**Y3. press (8354-8371).** After `if (!h) return;`: `if (h.target.kind === 'home') { if (HOST.home && typeof
HOST.home.press === 'function') HOST.home.press(i); return; }`.

**Y4. poke (8556-8558).** `if (!OV.panelG || !POKE.ok || !PNL.open || !OV.panelG.visible) {...}`.

**Y5. menuOpen (4803).** After the CAM line: `if (on && !OV.root) return;`. Confirm toggleMenu (8528, 8553) goes through it.

**Y6. recenterRow (4922-4927).** `const cur = HOST.cur || (HOST.home && HOST.home.mode === 'bare' ? HOST.home : null)`.
Acceptance: in bare mode the Recenter row has a fn (menuFind).

**Y7. The no-story audit.** Re-read each site and report any that differ from map 1:
- 134 meta `|| {}`. Behind synced(), C.ready or C.hook: 1036, 2429-2438, 2500-2502, 3213-3291, 3448-3462, 3529-3550, 3595.
- Guarded by `HOST.cur &&`: 1696, 2561, 2650, 3013, 5514, 8266, 8434, 12250.
- Correct with '': 2490, 2531, 2550, 2591, 3597 (they start the station's story, which hands over in HOST.run).
- Safe text or greyed rows: 4713, 4872, 4883, 4911-4914, 5308, 5333-5338, 5357-5362, 5455-5462, 5602-5604.
- 7547 and 7553 (a note's hit report): `const sc = (HOST.cur && HOST.cur.collab && HOST.cur.collab.scene()) ||
  (HOST.stage && HOST.stage())`. 8865 gives 0. 11438-11455 correct. 11555 gripHint read only in a room.
  13886, 13990, 14591: `|| ''`. panelSig (4905-4915) unchanged; the Story tab's "No story on show..." (5458) fits.
- Found: the only throw is poke (Y4); the only silently wrong state is the menu opening with no overlay (Y5).
(The shell's own Update question is index.html's, X5b, not Y's.)

**Y's run:** `node --check shared.js`, `node relay/test.mjs`, `node tools/collab.mjs --menus`. Never release.mjs without
--check. No smoke runs (the integrator's).

### 3.3 The integrator (Sonnet for docs and checks; Opus if a fix is code)

Starts after X and Y report and reads both diffs. Owns tools/smoke.mjs, the copy lists in tools/live.mjs (43) and
tools/collab.mjs (8776), the docs, AGENTS.md, README.txt, docs/history.md, whatsnew.json and the final release run.

**I1. Rewrite smoke's 'start page headset' block (1424-1577).** Keep the setup (1426-1452) and isStart. A new page helper
`aim(k)`: the world centre of `HOST.home.parts().land[k].mesh`; writes `__fp.session.inputSources[0].targetRaySpace.matrix`
as a head-frame pose (the inverse of the head from __xrSeat times a pose at (0.2, -0.35, -0.3) looking at that centre;
FPS_FAKE's getPose returns `head(s.matrix)`, smoke 14776); steps three frames. Unverified that r128 copies that pose into
g.matrix unchanged; if not, the fallback calls HOST.home.ray and HOST.collab.press directly and says so in the check's name.
Paths:
- (a) #btnVR. Within 90 s: mode 'bare', `!curKey`, `!cur`, a session; `state().cards === HOST.menu.cards().length + 1`,
  all drawn within 40 frames; landN never above 2; `HOST.stage() === HOST.home.scene` and OV root hung there;
  `loading.built()` false; xrEyes.size >= 3; `state().src` true for the announced sources (announced 30 ms late, v220);
  a selectstart reaches the home.
- (b) aim(1), selectstart, a frame, selectend: the first card's story starts in the same session; its GL.rig.position
  equals the home's rig within 1e-6; `HOST.cur.peek('XR.globeOff.x')` finite; sources kept; XR.inStory true, XR.stories
  false, landingVR false; `state().listeners` 0.
- (b2) aim(1), selectstart, aim(2), selectend: nothing starts; the home stays bare.
- (c) session.end() on the bare home: isStart, mode 'off'.
- (h) today's (h), with the home.
- (g2) a card whose main.js is aborted: the session stays, mode 'bare', state().msg names the story.
- (d) home.js aborted: today's (a) and (b) on the landing (the fallback).
- (d2) home.js answered with `self.HOST.home = { ok: true, api: 0 }` (an old or foreign file): the landing, as (d).
- (e) home.js and the landing's main.js aborted: the first story on its Stories screen.
- (f) home.js and every main.js aborted: "headset view ended".
- (i) #landing on a page: the start page.
Acceptance: `node tools/smoke-all.mjs --blocks 'start page headset'` green.

**I2. A new smoke block 'home'**, `if (runs('home')) {` at column 0 (blockIds lists it), after 'start page headset'.
All from the bare home:
- every menu tab: HOST.collab.panelOpen(true), then each HOST.collab.menuTab with frames between; no 'frame failed' line,
  no page error (read the log as 'take all' does; unverified how);
- Recenter row has a fn; poke before the overlay exists does not throw and opens nothing; the welcome shows once;
- anchored: stub `HOST.anchor.frame` -> `{ p: [1, 1.6, -1], yaw: 0.5 }`: the rig follows within 1e-6, Recenter does not
  move it; HOST.anchor.on: create() got a pose (N.placed) and stored finite arrays;
- a saved place: stub `HOST.anchor.saved` -> `{ off: [0.1, 0, 0], s: 1, pp: [-0.5, 0, -0.8], pr: 0.6, q: null, pq: null }`,
  press a card: the story's `XR.globeOff` equals (0.1, 0, 0) and is finite;
- the eye lock holds after 30 frames (as 17924's check);
- the cards equal the landing's: after toBare, `HOST.start('landing')`, compare a hash of getImageData of the home's card k
  and header with `HOST.cur.peek('XR.land[k].cv')` (proves the stand-ins);
- toBare from airports: curKey '', cur null, mode 'bare', the rig at the story's rp, src kept;
- listeners after the hand-over 0, gpair 1 after two bare entries, a selectstart on g0 changes nothing;
- pretend source: dispatch `connected` with a made-up source on g1 while inputSources is empty (bench's way): the ray
  draws and `HOST.home.ray` answers; `disconnected` hides it;
- the Update question: `HOST.live` asked to show its question (as the existing live checks do; unverified which hook):
  its mesh's parent is HOST.home.scene and it is visible;
- a reload: call the live reload with a stubbed `location.reload`, read sessionStorage livePlace: `home: 1`, xr set; then a
  real reload: the start page with #xrgo showing "Enter VR to continue"; clicking it reaches mode 'bare' again;
- a ship on the home (optional); console errors none but the narration 404.

**I3. Copy lists.** Add 'home.js' to tools/live.mjs 43, tools/collab.mjs 8776 and tools/smoke.mjs 19514 (the
'developer mode' release step: without it release.mjs's `read('home.js')` throws ENOENT in the copy and the step fails).

**I4. Docs** (`node tools/docs/toc.mjs` after each detail file):
- docs/agents/shell.md: "The start screen and the address" (HOST.home, the landing as fallback, api, a reload's `home: 1`);
  "Loading, and taking over a headset session" (the hand-over in HOST.run, `fn.shell`, why picking is false by then);
  "The headset's eyes are the shell's" (one line); "The shell's modules on demand" (ships use HOST.stage());
  "The headset bench" (hover count, the probe's path/press/world); "Real-world occlusion" (none on the home); live
  updates (the Update question on the home).
- docs/agents/shared-rooms.md, the headset menu: overlay in HOST.stage() with C.ready false, the 'home' target, menuOpen.
- docs/agents/layout.md: home.js and tools/home/. docs/agents/testing.md: both blocks, the copy lists.
- AGENTS.md: one Layout line; built-files row `home.js | tools/home/ (pastes tools/engine/ parts) | node tools/home/build.mjs
  (--check; release.mjs --check and tools/engine/all.mjs run it)`; in "Rebuild the dependants": `tools/engine/e5_xr.js`
  and `e6_panels.js` parts named in tools/home/e5.js and e6.js -> home.js, a shell file: bump VERSION; "The app in brief"
  first bullet (the shell's Stories screen, the landing only if home.js is missing); the landing's key-table row (fallback).
- README.txt: the start page's headset line. docs/history.md: v268. docs/packages-migration.md (c): step 2, slice 1 done.
- Ask the owner whether this plan goes into the repository beside design-b.md.

**I5. Release.** whatsnew.json for networks-v268 (new: the start page's headset view opens the Stories screen with
nothing loaded behind it, and a story that cannot open keeps you in the headset and says why; test: the trigger and pinch
on a card, the menu, Exit and Recenter on the Stories screen, an update offered there; untested: the hand-over's feel,
anchors, hand tracking). `node tools/release.mjs`, then `--check` green.

## 4. SLICE 2 (networks-v269): hosted mode, the stories' copies out, every package rebuilt

### 4.1 home.js hosted mode (Opus, X's files); api 2

- `pre(t, fr)`, called from makeRenderer's wrapper (index.html 927) beside Bn.pre: `const Hm = this.home; if (Hm &&
  Hm.api >= 2 && typeof Hm.pre === 'function') try { Hm.pre(t, fr); } catch (e) {}`. Nothing when bare or no cur.
  `const S = HOST.cur.stories`; absent (an old story) -> return. `open = S.open() && (!roomOnly || cards)`. Open: hang
  XR.landGroup under S.rig() (once), mode 'hosted', `XR_HERE = HOST.curKey`, `XR.inStory = S.inStory()`, rebuild on
  listRev, landN = 0, hover, panelTick, visibility. Not open: `XR.landGroup.visible = false`. The story's render draws them.
- xrLandingClose -> `S.back()`. ray answers only while shown (the story's xrBegin updates the rig's matrixWorld, E5 607,
  before xrPoint asks). The g select pair acts in hosted mode too.
- `detach()`: XR.landGroup off its parent, mode 'off'. HOST.teardown calls it before `cur.dispose()` (3816) when api >= 2.
- Cards freed when the session ends ('end' listener added at the first hosted show), not at leave(): they move into the
  first story's rig.
- bare.enter: the home, else first(); the landing dropped (2.7). useHome requires api >= 2 in a v269 index.html; a v269
  index with an older home.js (api 1) uses it bare only and never calls pre/detach; its stories then lack cards (R9).

### 4.2 The engine (one Opus builder, then the rebuild)

- E6: keep XR_LAND, xrLandingSetup, xrLandingCards, drawLandHead, drawLandCard, xrLandingClose as parts (the home pastes
  them); stories stop pasting XR_STORIES, XR_LAND, xrLandingSetup, xrLandingCards, drawLandHead, drawLandCard.
  drawStoriesPane becomes a short pane ('Choose a story', 'Point at a card in front of you.', the Back line kept word for
  word: `if (!xrCards()) vButton(ctx, P, 'story:close', ...`). drawMain's Stories button and sigMain stay.
- E5: xrSetup (852-869) drops `xrLandingSetup();`, sets `XR.land = [];`; xrUpdate drops the XR.land loop (633-634), keeps
  land, main/foot panels, GL.world, setUrl; xrIdle (144) 'c' branch keeps audioSync and render; xrEnded (839) drops the
  XR.land loop. xrBegin 595-596, xrEnterScene 745-748, xrFreshStart unchanged.
- The factory field, one source: a part `xrStoriesHook` in E5: `const xrStoriesHook = { open: () => XR.on &&
  !!XR.stories, rig: () => GL.rig, inStory: () => !!XR.inStory, back: xrLandingClose };`. A scratchpad node script inserts
  `stories: xrStoriesHook,` before `  collab: {` in every packages/*/src/engine/e7_app.js and the template; acceptance:
  exactly 1 match in each of the 26.
- A scratchpad node script removes exactly those part names from every `//#use` line in packages/*/src/engine/e6_panels.js
  and the template (an emptied line removed). Acceptance after rebuild: no packages/*/main.js contains xrLandingSetup.
- Every edit of a part home.js pastes is now a shell change: rebuild home.js (all.mjs does) and bump VERSION.

### 4.3 The studio by hand (tools/studio/engine/)

- e9_panels.js: remove XR_STORIES 369, XR_LAND 375, xrLandingSetup 376-386, xrLandList/xrLandTitle 393-395,
  xrLandingCards 396-412, drawLandHead 423-430, drawLandCard 431-445; keep xrLandingClose 415 and XR_HERE 368;
  drawStoriesPane (446-462) the short pane.
- e8_xr.js: the E5 edits at xrUpdate 1053-1067 and 1090, xrIdle 112 and 121, xrEnded 1229 and 1232, xrSetup 1252.
- The studio's factory gets `stories`. `node tools/studio/build.mjs`, commit all three files; release.mjs gives the studio
  needs = the new shell (98-101).

### 4.4 Rebuild and raise needs

- `node tools/engine/all.mjs` (every package with a parts build, the landing included; home.js; the miniatures).
- A scratchpad script: `/("needs":\s*)\d+/` -> `'$1269'` in each packages/*/story.json, keeping layout; then
  `node tools/packages/scan.mjs`. Acceptance: all 26 read `"needs": 269`; `all.mjs --check` and `scan.mjs --check` pass.
- xrsame and panelsame before and after: "before" from `git worktree add <scratchpad>/old <v268 commit>`. Expected:
  xrsame equal; panelsame equal except the 'stories' moment (57), changed on purpose (report as intended). Neither covers
  the cards: slice 1's pixel check (home against landing) stays the guard.

### 4.5 Tests that move (integrator)

- The hook-lines step (smoke 14453-14470): drawLandCard's fn line, drawStoriesPane's `if (here && !xrCards()) XR.stories
  = false; else HOST.go(k);` and drawLandHead's back line move to a check on home.js's text; add `stories: xrStoriesHook`
  to each story's list.
- LAND_CHECK (221-240; used 388, 3302): read `HOST.home.parts().land` and `state()`.
- 'away idle' (15918, 15923, 15999-16012), 'panels per story' (14496-14500), 'perf run' (19066, 19075), 'anchored
  placement' (14125): XR.land -> `HOST.home.parts().land`.
- collab allRound (4690-4859) and reads at 9751-9873, 10428-10431, 11334: the same; XR.land[0]'s 'back' becomes the home's
  header regions; reads of XR.stories stay.
- 'home' gains hosted checks: the Stories button gives shown() true and GL.world hidden; a card hover gives the dot; Back
  to the story; the Experiments card rebuilds the set; HOST.swap keeps the cards (putPlace's P.landing, 3979); a second
  open after a story change uploads no textures; an api-1 home.js under the v269 index leaves stories without cards but
  nothing throws.

## 5. TESTS

### 5.1 Slice 1

Before the push to dev:
- `node --check` on home.js, shared.js, ships.js, bench.js, index.html's script (as the cheap checks do).
- `node tools/home/build.mjs --check`, `node tools/engine/all.mjs --check`, `node tools/release.mjs --check`,
  `node tools/packages/scan.mjs --check`; `node relay/test.mjs`.
- One run of `node tools/smoke-all.mjs --blocks 'start page headset',home` (chased if red: the slice's own test, and the
  bench needs the push).

Before main:
- The whole smoke, or at least `--blocks 'start page',headset,'start page headset',home,'switch while loading','take
  all','packages order','eye lock','sharp text','away idle',spaceship,occlusion,bench,'perf run','controllers after
  standby','developer mode'` (never the bare switch).
- `node relay/test.mjs`; `node tools/collab.mjs` in full (~50 min, shared.js changed; earlier by flag: `--menus`, `--all`,
  `--code`, `--ships`); `node tools/live.mjs` (HOST.live changed: X5b, X6b);
  `git worktree add <scratchpad>/old 5d7eeee && node tools/update.mjs <scratchpad>/old .` (v267 -> v268).
- audio.mjs not needed (no sound code; effects through HOST.sfx.play).

### 5.2 Slice 2

Before dev: the cheap checks, `node tools/engine/all.mjs --check`, `node tools/studio/build.mjs --check`,
`node tools/home/build.mjs --check`, `node tools/packages/check.mjs packages/<key> --load` for hello, airports, dive and
landing (the landing's start guard is known from v267: say so, do not chase); xrsame and panelsame (4.4);
`--blocks home,'start page headset','away idle'`.
Before main: the whole smoke and the whole collab (allRound changed); live.mjs (a swap with the hosted home); update.mjs
against the v268 commit (an old v268 story cached with its own cards still draws them; v269 stories refused by a v268
shell); relay/test.mjs.

## 6. HEADSET CHECKS (the Quest in bench mode, nobody wearing it)

Each round: shell files cannot go through the overlay (SPEC 22.1), so each slice reaches the headset by a push to dev.
After the push wait until `node tools/bench/bench.mjs status` shows the headset asking again (a job sent during the
deploy is lost); phase 'off' -> `bench.mjs send open --to adb --hs <id>`; after a reload onto a new release the automatic
plan runs first (~25 min): queue behind it. Scripts need the relay's --bench-scripts; check step and probe names against
SPEC 7 and 13 before sending.

### 6.1 Slice 1 (v268)

1. **Bare from a story.** `{cmd:'script', code:"return HOST.home.toBare('bench')"}`, `{cmd:'wait', sec:2}`, `{cmd:'pic'}`,
   `{cmd:'report'}`. Proves the home draws at the story's place; where() gives story '' and mode 'stories'. Left eye only.
2. **Frame time.** `{cmd:'measure', sec:10, name:'home bare'}`, then the same after `HOST.collab.panelOpen(true)`, then
   adb vrapi's GPU-busy rows. Expected far below 8.33 ms; g.prog and g.tex recorded as baselines.
3. **Pointing.** `{cmd:'rays', preset:'sweep', sec:10, measure:true}`. Expected hovers > 0 (through X10's branch); works
   with no controller awake because the bench's `connected` source reaches the home (2.3).
4. **A press on a card** (one script step, through X10b): code computes `c = HOST.home.parts().land[2].mesh.
   getWorldPosition(new THREE.Vector3())` (a mesh, not a camera: allowed) and the head's world position `h` by
   `new THREE.Vector3().setFromMatrixPosition(HOST.home.parts().cam.matrixWorld)` (the home's camera as last drawn, as
   xrTick reads a story's; not xr.getCamera(), which needs a camera argument: notes.js 210), then `await api.rays({ hand: 1,
   sec: 2, world: true, path: [{ at: 0, p: [h.x + 0.25, h.y - 0.3, h.z - 0.2], look: [c.x, c.y, c.z] }], press: [{ at: 1,
   down: true }, { at: 1.3, down: false }] })`, then `await api.until(() => HOST.curKey && HOST.loading.built(), 60000)`
   and returns `{ key: HOST.curKey, session: !!HOST.session, inStory: HOST.cur.peek('XR.inStory'), rig: ... }`; then
   pic. (The offset is in world axes, not the head's: fine for a head on a desk facing the cards it was recentred to.)
   Proves release semantics and the hand-over on the device: curKey set, the same session, the story opening in the
   story at the home's place. Fallback if X10b is not in: two jobs, the first a script returning the card centre in the
   rig's frame (the rig was recentred to the head's position and yaw, which is the `rays` step's frame while the head
   has not moved), the second a JSON `{cmd:'rays', hand:1, sec:2, path:[{at:0, p:[0.25,-0.3,-0.2], look:<that centre>}],
   press:[{at:1,down:true},{at:1.3,down:false}]}`.
5. **A failure.** Script `HOST.home.toBare(); HOST.bare.failed({ title: 'Test' }, 'bench test')`, then pic: the reason on
   the header.
6. **Cost of the hand-over.** After 4: `{cmd:'measure', sec:10, name:'after home'}`; compare with the automatic plan's
   numbers for that story; the worst frame shows the first-second hitch (R7).
7. **Enter through the bench** (unverified: depends on the bench's address naming no story; read `status` after `open`):
   #benchEnter clicks #btnVR (bench.js 1710) -> HOST.bare.enter -> the home; pic.

Untested until the owner wears it: the trigger and pinch on a card and the feel of release; the hand-over as seen; the
stick click opening the menu on the home; Recenter and Anchor on the home and across a reload; a new wearer; Exit; hand
tracking; AR passthrough on the home; a ship flown there; the controllers after standby there; the Update question
pressed there; the click and hover sounds (unheard).

### 6.2 Slice 2 (v269)

1. **Hosted cards.** Open airports, script `HOST.cur.peek('XR.stories = true; XR.inStory = true; 1')`, pic,
   `{cmd:'measure', sec:10, name:'hosted cards'}`, adb vrapi. Expected at most two first card draws a frame, no frame
   over budget.
2. **After a story change.** `open lbi`, the same, measure: g.tex unchanged against 1 (the cards outlive stories).
3. **Pointing at hosted cards.** rays sweep with measure: hovers from the story's own dot.
4. **Whole stories.** No sets or timeline changed: one `whole airports` as a spot check.
5. Untested until worn: an All stories circle's cards in a real room; Back to the story; the Experiments card.

## 7. RISKS AND GUARDS

- **R1, the menu dies silently** (a throw in tick, caught at 11534, skips the rest every frame). Guards: Y4, Y5. Checks:
  'home' opens every tab and fails on 'frame failed' or a page error; bench step 1's report carries the log tail
  (unverified; else a script returns it).
- **R2, the v220 controller-mapping trap.** Guards: bare.enter still makes both controllers before setSession (6176); the
  home listens on those groups and keeps src[] from their connected events, seeded from HOST.inputs. Checks: smoke (a)
  with the sources announced 30 ms late; the 'home' pretend-source check; bench steps 3 and 4.
- **R2b, no controller awake** (headset on a desk, bench). Guard: src[] from `connected`, never `inputSources[i]` in the
  loop. Check: the 'home' pretend-source check; bench step 3's hovers.
- **R3, listeners that outlive the home.** Guards: session listeners removed in leave() and exit(); the g pair once per
  renderer, mode-guarded. Checks: `state().listeners` 0, `gpair` 1 after two entries.
- **R4, the order of release** (slice 2: a quick click, the home's selectend added first runs before a story's selectend
  fires its pending press). Guard: release in a queueMicrotask. Check: 'home' hosted, selectstart and selectend in one task.
- **R5, the eye cameras.** Guard: the home renders only its own camera; the lock holds; xrTick reads only H.cam's
  matrixWorld. Checks: 'eye lock' and 'home'; the integrator greps home.js (check.mjs covers only packages).
- **R6, depth sensing paused.** Guard: occlusion.js unchanged; hide() never pauses (749-750). Check: 'occlusion'.
- **R7, shader recompiles at the hand-over.** E5's compileLate comment (148-152): r128 keys programs by the scene's light
  counts, so the overlay's and ships' materials compiled in the home's lightless scene relink once in the story's scene,
  as on any story change today; only the first bare-to-story change is new (slice 2: once per distinct light setup).
  Checks: the loading card covers it; bench step 6's worst frame and g.prog. If costly: renderer.compile during the load
  (not planned).
- **R8, memory of the cards** (17 cards of 640x820 RGBA, ~2.1 MB each plus the GPU copy). Guard: D12. Checks: g.tex;
  `renderer.info.memory.textures` before and after smoke (b).
- **R9, version mixing.** home.js, like shared.js, is a plain tag that sw.js's `fresh` may answer from an older cache after
  4 s (sw.js 225-233, 313-315). Guards: home.js stamped and in the shell's id (a change forces a VERSION bump, and a
  mismatched pair is a page HOST.live sees as out of date); `api` with member checks (D1b) before every call;
  needs 269 refuses slice-2 stories on a v268 shell (index.html 3173-3174, 3860); an old story has no `stories` field and
  keeps its own cards; the home only when useHome(). Checks: smoke (d2); update.mjs per slice.
- **R10, bench.js, perfrun.js, notes.js with no story.** Guards: every read in G() or after HOST.start; X10's hover branch;
  X10b's probe options. Checks: 'bench', 'perf run'.
- **R11, a reload on the home.** The live reload waits during a session (6406) but a --watch shell change reloads at once
  (shellNew, 5135) unless held. Guard: X6b writes and reads `home: 1`. Check: the 'home' reload check.
- **R12, a room joined from the bare home.** pump loads the station's story; HOST.run hands over. Not proved in slice 1
  (collab's `--code` starts in a story); a bare variant belongs to S3.
- **R13, the shell exemption leaking.** Only home.js sets `.shell = true`. Check: the integrator greps for it.
- **R14, HOST.picking at adoption.** Settled by the code: every package defers init (`setTimeout(init, 40)`, one per
  main.js; studio e10_app.js 613) and closePicker (3876) runs in the same task as run(). Guard: if a future engine started
  LOAD inside the factory, xrEnterScene would open on the story's own cards. Check: a cheap grep in the integrator's run
  that every packages/*/main.js and stories/studio.js still has the deferred init; smoke (b) reads XR.inStory.
- **R15, the Update question on the home.** Guard: X5b. Check: the 'home' Update-question check.
- **R16, an engine part edit is now a release.** home.js pastes E5/E6 parts and is in the shell's id. Guards: all.mjs
  rebuilds home.js (X1b); release.mjs --check runs its --check (X7); AGENTS.md says so (I4). Check: `all.mjs --check`.

## 8. WHAT IT DOES NOT ACHIEVE

- The page's Stories screen does not change.
- Each story still pastes its own XR loop, panels and pointing; only the card arch and its drawing become the shell's.
- Inside a story the Stories screen keeps that story loaded behind it: no memory saved there; slice 2 saves only the
  re-upload of the cards per story.
- An edit of an engine part home.js pastes (rr, wrapLines, textBlock, fitTitle, vButton, makePanel, panelTick, panelPaint,
  VC, xrRoomOnly, xrCards, the XR_LAND parts) is now a shell release (VERSION bump), not only a package rebuild.
- home.js is not refused on a fingerprint mismatch as the on-demand modules are; only its api number is checked (as
  shared.js is not checked at all).
- A headset in a shared room still starts the first story. S3 would take: HOST.bare uses the home in a room too, cards
  hidden while xrRoomOnly holds; the overlay already hangs in HOST.stage() after Y1, and alignment and presence work with
  no story; pump's goTo and zoneStep start the station's story as the headset walks into its circle and HOST.run hands
  over; a new collab round (join from the start page, align, walk into a circle); about a day, plus one headset round in a
  real room with the owner.
- No 3D miniatures on the cards (possible later, now in one place).
- The factory-throws gap in HOST.run is untouched.
- Comfort, controllers, placement, anchors, the hand-over's feel and hand tracking stay untested until the owner wears
  the Quest; sounds unheard.

## 9. SIZE AND ORDER

Slice 1: home.src.js ~420 lines, build.mjs 40; index.html ~80; shared.js ~35; release.mjs ~12; all.mjs 2; ships.js,
bench.js (~8), sw.js and the relay 1 to 3 each; smoke ~340. P0 (one line), two Opus builders (~0.4-0.6M tokens each),
the integrator, one Sonnet review round, then one headset round.
Slice 2: engine ~60 lines, studio ~80 by hand, two scripts, home.js ~80 more; 26 packages rebuilt; tests ~150 lines in
smoke and 60 in collab; one Opus builder, then an integrator.
Order: P0; X and Y together; the integrator; review and fix round; push to dev, bench round; the owner wears the Quest;
slice 2 only after the owner has worn v268.

## 10. THE REVIEW'S FINDINGS

1. Home reads `inputSources[i]`, so bench rays fail on a desk: **taken**. src[] from the groups' connected/disconnected,
   seeded from HOST.inputs (0.3, 2.1, 2.2 step 6, 2.5 step 4, 2.6, R2b, the 'home' check). Confirmed at bench.js 1349-1351
   and E5 414-415, 913.
2. D14's reload place had no task: **taken** (X6b, 2.7, R11, the 'home' reload check). Confirmed at index.html 4992,
   5203, 6349. (Finding 4 is the same finding: merged.)
3. xrPose's anchored off/pp as arrays give NaN: **taken** (0.4, 2.1 builds Vector3s and Quaternions, X1 acceptance, the
   'home' saved-place check). Confirmed at 2977-2982, 2928, E5 815.
4. Duplicate of 2: **taken with 2**.
5. The live-update question needs HOST.cur: **taken** (0.5, D15, X5b, R15, 'home' check). Confirmed at 5066-5075.
6. HOST.picking true during the factory: **rejected**. Every packages/*/main.js defers its load with `LOAD.t =
   setTimeout(init, 40)` (one each, hello 3409; studio e10_app.js 613), and closePicker (3876) runs in the same task right
   after run(), so xrAdopt always sees picking false. Kept as R14 with a grep guard.
7. The probe's rays drop path, press and world: **taken** (X10b; 6.1 step 4 rewritten, with the two-job fallback; the
   'world and look combine' sentence dropped). Confirmed at bench.js 1689, 1145, 1153.
8. Smoke 19514's copy list lacks home.js: **taken** (I3; X7 tests existence in root). Confirmed.
9. Builders cannot restamp without a VERSION bump: **taken** (P0 bumps VERSION before the builders; X runs release.mjs;
   Y never runs it without --check). Confirmed at index.html 3317-3320, release.mjs 89-92. whatsnew.json stays the
   integrator's (non-check runs only warn).
10. all.mjs and AGENTS.md do not know home.js: **taken** (X1b, I4, R16, section 8). Confirmed at all.mjs 21-23.
11. home.js not checked against index.html: **taken in part**: an `api` number with member checks (D1b, X6, 4.1, R9,
    smoke d2). Rejected: that it is "the one" unchecked shell file (shared.js is the same plain tag through the same
    fresh() path, index.html 5314, sw.js 313-315). Left open for the main conversation and the owner: whether shell
    script tags (home.js and shared.js alike) should get a fingerprint refusal like HOST.mods; not planned here, because
    it needs a new loading path for a file the page needs at boot.
