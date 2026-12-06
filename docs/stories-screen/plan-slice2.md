# Slice 2 of "the shell owns the headset layer": networks-v270

The planner's plan (v1: `plan-slice2-v1.md`), revised after three critics. It was read against `shell-home-2` at
networks-v269 (4232f87). v268 is slice 1 (the home's bare mode); v269 is the studio's sticks; this release is **v270**.
The line anchors are for 4232f87. Nothing has been built or run yet. Part 10 lists every finding from the review and
what was done with it.

Two jobs ship in one release:

- **H, hosted mode.** Pressing Stories inside a story shows the shell's Stories screen (`HOST.home` api 2). The engine's
  landing parts and the studio's hand copy go. Every package is rebuilt with `needs: 270`. `packages/landing` becomes
  dead: it is rebuilt but inert and never loaded.
- **K, the sticks.** While a grip carries a story's scene or panel, the thumbsticks steer it, as the studio's items have
  done since v269. This follows the owner's four decisions.

## 1. Where the code changes the old outline (plan-step2.md section 4, lines 558-624)

| Old outline said | What is true now / what this plan does |
| --- | --- |
| Slice 2 is v269 | v269 is the studio's sticks. This release is **v270**, with `needs: 270`. |
| A `makeRenderer` pre-hook (`Bn.pre`) calls the home each frame | No pre-hook. The story calls the home itself as the last line of `xrBegin` (one new part, `xrHome`), after its `xrPoint` loop (e5 609). That keeps the order inside the story's frame: the rays ask `homeRay`, then the home does its bookkeeping, then the frame renders. It also runs while `xrIdle` returns early (e7_app 331-332: `xrBegin` comes first). |
| A factory field `stories` in the story's return | Not needed. The hook object `XR_HOME` carries `open/inStory/rig/back/hover`. There is no change to `e7_app.js` or to any package's own e7. |
| The home owns the select listeners in hosted mode | Half true. The home does **not listen for the trigger's start** in hosted mode: the story's `xrController` selectstart (e5 419) sets `c.wantPress`, and its `xrPress` (e5 471) reaches `HOST.collab.press` and from there `HOST.home.press(i)` (shared.js 8397). The home's own `selectend` listener still queues `release(i)`, the only call that fires a card. So `hosted()` must install `listenControllers` itself, because a session that a story started never ran `enterBare` (S1). |
| The home lights hover from its own ray | In hosted mode the home's bookkeeping runs in `hosted()`. The hook's `hover(i)` returns the story controller's `c.hover.point`, and a card is lit only when that is identical to `H.pt[i]` (S1 lists the five steps). |
| Cards are built and freed per opening | Slice 1 frees them at `leave()` and `toBare` (and `buildCards` calls `freeCards` first). Hosted mode keeps the cards for the session (D12) and builds them at the first `hosted()` call, never on the first press (S1). |
| `useHome` moves to api 2 | `useHome` (index.html 6180) stays at `api >= 1` for bare mode. The stories check `api >= 2` themselves (`xrHomeOK`). |
| `xrLandingSetup` stays a part | It stays as a part but is dead: home.js never pasted it (tools/home/e6.js pastes only `XR_LAND xrLandingCards drawLandHead drawLandCard`), and no story calls it after this slice (the inert landing package excepted, D7). |
| `drawStoriesPane` lists cards | It loses `xrLandList` and becomes a short pane (H-E4). |
| Smoke's landing paths are unchanged | The start page's headset paths d, d2, e and j (smoke 1473ff, peek at 1634) belong to the landing, so they change (T-3). |
| `all.mjs` is enough to rebuild | `tools/engine/all.mjs` does not build the studio. Moving the sticks' helpers into e5 means it must (K-E1, I1). |
| No stick work | New scope (part 3). |
| Line anchors | They have all moved. The tables below and in part 4 hold 4232f87's. |

## 2. Decisions

**[OWNER]** marks a decision the owner would notice in a headset or on a page. It does not mean the owner made it.
The owner's own words are decisions 1 to 4 in 3.1 (3 December 2026). Every other decision is the planner's: D14, D15,
D16, D20 and D21 are planner's proposals waiting for the owner (Q1, Q2, Q5, Q7), and P0 writes the answers into the
briefs.

- **D1 [OWNER]** In a story in a headset, Stories shows the shell's screen. Its cards are the same as bare mode's: same
  drawing, same order, same Experiments row. What the story does behind the screen (play, pause, sound) is unchanged,
  and `XR.stories` keeps its meaning in the story. Back returns to the story.
- **D2** The story calls the home (`xrHome()` at the end of `xrBegin`). There is no renderer pre-hook.
- **D3** In hosted mode the home does not listen for the trigger's start. The story's `xrController`/`xrPress` press:
  its press reaches `H.press` through `homeRay`'s `'shell'` hit and `HOST.collab.press` (shared.js 8397). The home's
  `selectend` only queues `release` (with no `collabPress`, which belongs to bare mode alone).
- **D4** `HOST.home.api` becomes 2. The new members are `hosted(hook)`, `detach(rig?)` and `cards()` (a test seam).
  `parts().land` stays the seam for tests that press a region or read extents. `state().api` is 2, and `state().mode`
  adds `'hosted'`. `state().landN` and `cards` stay (smoke 1467 reads `S.landN`).
- **D5 [OWNER]** No package draws its own cards once it is rebuilt. An old cached package (needs below 270) still draws
  its own until it updates, as it does today. Part 3.9 covers the version mixes.
- **D6 [OWNER]** If home.js is missing or older than api 2, a story in a headset shows **no Stories button** and finds
  no cards at an All stories circle:
  - `fromStart` and `xrFreshStart` open the story at its start and play it (`XR.inStory = true`, `APP.playing = true`);
  - the All stories circle shows the story.

  The way out is the shell's menu, and that means **Exit only**: there is no story picker there. This happens only with
  a broken cache, because index.html pins home.js with `?v=`.
- **D7** `packages/landing` is **dead and inert**:
  - `HOST.bare.enter` already loads no landing when the home is usable (`key = home ? '' : useLand() ? LAND : first()`,
    index.html 6175). S4 removes only the no-home fallback, so `key = home ? '' : first()`.
  - H-E5's script **skips packages/landing**: its `//#use` lines keep the landing parts, which stay in e6.
  - It is rebuilt with everyone (needs 270), so `scan.mjs --check` and its build's `--check` stay green.
  - After H-E2 its cards are built but never shown, because `xrUpdate` no longer shows `XR.land`, so it cannot be used
    and it is never loaded. Its `needs: 270` keeps a v268 or v269 shell from running this inert copy.
  - Nothing loads it on v270: index.html 3866, 5353 and 6400 keep it out.
  - `check.mjs --load` and the smoke are not run on it.
  - It stays in `packages/`, `packages/index.json` and `sw.js`, and part 7.3 lists it. Nothing is deleted.
- **D8** `needs` becomes 270 in every `packages/*/story.json` by script: 26 packages, whatever their value is today (169
  to 267). The template has no story.json, so it gets a README line instead of a `needs`.
- **D9** The engine parts `XR_LAND`, `xrLandingCards`, `drawLandHead`, `drawLandCard`, `xrLandingClose` and
  `XR_STORIES` stay in `tools/engine/e6_panels.js`, because home.js pastes them. No package except the inert landing
  pastes them any more, with one exception: `xrLandingClose`, the Back hook, which `xrBegin` (e5 597) and `XR_HOME.back`
  call. `XR_STORIES` (`HOST.list`) is pasted by every package but read by none outside the landing parts (grep at
  4232f87), so it goes from the `//#use` lines too.
  - `xrLandingSetup` is dead.
  - home.js keeps building: its parts stay in e6.
  - The new short `drawStoriesPane` must not call `xrLandList` or `xrLandTitle`, which live inside the `xrLandingCards`
    part.
- **D10** The studio's hand copy of the landing goes the same way (tools/studio/engine/e9_panels.js 368-462), **except
  `xrLandingClose`** (e9 415), which e8 1135 and the studio's `XR_HOME.back` still call. Smoke 14872 checks its hook line
  in the studio's built file. The studio uses the hosted screen.
- **D11** No room key changes and no shape changes, so there is **no FORMAT bump**. The proof is in 3.8.
- **D12** Hosted cards are kept for the session: about 17 cards at 2.1 MB of canvas each, plus GPU textures, about
  80 MB. A switch `H.keep` (home.src.js, default true) frees them at each close if a headset shows memory trouble.
- **D13 [OWNER]** The sticks follow the owner's four decisions exactly (part 3).
- **D14 [OWNER, proposal: Q1]** Push stick: **up pushes away**, as the studio's items have done since v269. Today the
  stories bring the scene *nearer* on stick up (e5_xr.js 536), and the owner's text ("as the carrying hand's stick does
  today") reads that way. So this reverses a habit and needs the owner's yes.
- **D15 [OWNER, proposal: Q2]** With Free moving off, a stick spin about the scene's own upright persists after release.
  It is shared with the room as a pure yaw in the station's existing `q`, with no FORMAT bump.
- **D16 [OWNER, proposal: Q5]** The studio's panel carry gets the same panel sticks (away/nearer and spin, never a
  size), and its reach direction matches. The studio's own scene carry (target `'globe'`, e8 612-640) gets only the
  push, in the same direction: no size and no turns, because the studio's scene frame is the room's.
- **D17 [OWNER]** The headset hints and the room's grip hint name the sticks, within each hint's own box (3.7): the
  generic `xrHint` in two lines at 22 px in `P.w - 88`, and the pass story's at 21 px in `P.w - 88 - 320` with at most 3
  lines, in both languages.
- **D18** The scene of flock, robots and tutorial (`xrGrabScene~2`, always life size) never moves; only their panel
  carry gets the panel sticks. endo, nmd and pet (`xrGrabScene() { return xrLife(); }`) and dive (`diveSur()`, dive
  e5_xr.js 33) carry their scene whenever they are not life size, so their globe carry gets the full sticks. A story
  that turns life size during a carry (endo, nmd, pet in explore) leaves `XR.size` and `XR.rot` changed under a scene that
  `xrPlaceLife` places itself. We accept this: they show again when it floats, as with two hands today.
- **D19** The pass story's sea carry (`carrySea`) is unchanged. `xrCarryScene` returns before the generic carry, so it
  gets no sticks. The pass story's panel carry gets the panel sticks.
- **D20 [OWNER, proposal: Q7]** With moving with the sticks on (`xrWalking()`), the shell already leaves only a
  gripping controller's stick to the story (index.html 2385: "its grip held: the stick is the story's") and moves you with
  the other one. So while walking, **only the carrying controller's own stick** steers, in its side's role (the left one
  sizes and tilts, the right one pushes and spins), and its trigger swaps that stick's role. The other stick keeps moving
  you. This keeps today's walking-on carry (smoke 16693) and leaves walking unaffected. The studio is a page that moves
  you itself, and its rule (no sticks while walking) is unchanged.
- **D21 [OWNER]** A story scene's "own axes" are its **placed frame**, `XR.rot · Qface`. Explore's (or the timeline's)
  view `az/el` is left out, because that is the content's own turn inside the frame. So the spin axis stays the scene's
  upright while the view pitches (at el 60 the content's pole leans, and spinning about it would tumble the scene; critic
  3 M1). The studio's items have no view, so it is the same rule.

## 3. The sticks design

### 3.1 What the owner decided, as behaviour

The owner's decisions (3 December 2026):

1. While one grip carries the scene, both sticks steer it:
   - the size stick (left by default): up and down sizes it, within what both grips allow today (a quarter to four
     times, `xrResize`); left and right TILT it, about the scene's own axis that faces you;
   - the push stick (right): up and down moves it away and nearer; left and right SPIN it, about its own upright axis.

   It is always about its own axes, through its own middle.
2. The carrying hand's trigger swaps the two sticks' whole roles, and meanwhile it is only a modifier.
3. The tilting turn works only while Free moving is on. With it off, both sticks spin.
4. A carried panel gets away/nearer and the spin, never a size.

While one grip carries a story's **scene** (target `'globe'`):

| Stick (roles without trigger) | Up / down | Left / right |
| --- | --- | --- |
| Size stick (the left controller by `src.handedness`) | size up / down: `XR.size` within 0.25 to 4 (xrResize's limits), twice the size in 1.5 s | **tilt** about the own axis facing you (Free moving on); **spin** (Free moving off) |
| Push stick (the right controller) | **away** / nearer along the carrying ray (D14) | spin about the own upright axis |

- The carrying hand's trigger, held, swaps the two sticks' whole roles. It is then only a modifier: it presses, drags
  and picks nothing (3.5).
- The other hand's stick counts only while that hand carries nothing else (the studio's rule). A hand that itself carries
  something else (the panel) has only its own stick, in its side's role, swapped by its own trigger. While walking (D20),
  only the carrying controller's own stick counts.
- Every turn is about the scene's **own** axes (D21) through its **own middle**, the placement point
  `globeBase + globeOff`. That is where `xrPlace` puts the view's target and where the hand's hold point p0 sits, and no
  turn or size moves it.
- The rates are the studio's: `HOLD = { dz: 0.2, grow: LN2/1.5, turn: PI/2, push: 1.5 }`. The dead zone is 0.2, and past
  it the rate rises with the square of the push (`holdDz`).

While one grip carries the **panel** (target `'panel'`): away/nearer and the spin only, on whichever stick has those
roles. There is never a size, and the tilt role spins too: decision 4 says "the spin", and a panel never tilts.

**Unaffected**, each with the line that guarantees it:

| Case | Guarantee |
| --- | --- |
| The scene of the always-life-size stories (flock, robots, tutorial) | `xrGrabScene~2` never makes a globe carry; only their panel carry gets sticks (D18). |
| An anchored or locked place | `xrGrab` refuses (`HOST.anchor.locked`, e5 509), and `carry` lets go when it locks meanwhile (e5 529). No carry, no sticks. |
| A controller claimed by a spaceship | `holdStick` skips a source in `HOST.ships.claims`. |
| Moving with the sticks | Only the carrying controller's own stick steers, the one the shell already leaves to the story (D20). The other one moves you as before. |
| Explore mode's own stick, while nothing is carried | The explore stick (e5 950-957) runs only when `!XR.ctrls.some(stkCarry)`. Unchanged when nothing is carried. While one controller carries, the other controller's explore spin and zoom are taken by the sticks, as the owner's rule 1 asks. |
| Tracked hands | A hand has no stick. `holdSticks` returns zero for a hand carrier, `trigOnly` and `holdTrig` are false for `c.src.hand`, and `stkCarry` counts only controllers, so a hand carry does not block the other controller's explore stick. |
| Two hands holding (xrResize) | The sticks read nothing while `c.grab.two` is set (e5 532). The re-grip after it (e5 535, `G.two = null`) calls `holdInit` again. |

### 3.2 Parts moved to the engine (shared with the studio, byte-identical)

From tools/studio/engine/e8_xr.js (680-770) into tools/engine/e5_xr.js, one declaration per `//#part`: `HOLD`,
`holdDz`, `holdTrig`, `holdInit`, `OWN_ORDER` (with the scratch vectors `_ow _oh _ou _oq` it declares), `ownNear`,
`ownUp`, `ownFacing`, `ownTurn`, `ownIdx`. All of them read only `XR.ctrls`, `_xY` and three.js.

- `holdInit` (e8 706) sets only `G.sq`, `G.spA`, `G.tlA`, `G.spOn`, `G.tlOn` and `G.sw`, with no studio-only field
  (`G.sth` is set elsewhere). So it moves. The builder confirms this first.
- `ownUp`/`ownFacing` read `_xY`, which lives in the part `_xX`. All 26 packages paste `_xX` today. The studio declares
  its own `_xY`. The builder confirms both.
- **The name clash.** packages/tutorial/src/engine/e3_story.js 155 declares a top-level `const HOLD = { done, on, at }`
  in the same factory scope, so tutorial's main.js would not parse. Tutorial's `HOLD` is renamed to `THOLD` in its own
  files: e2_scene.js 83, e3_story.js 155-167, e6_panels.js 4 and e7_app.js 35. No test peeks it (grep of tools/).
  The shared name `HOLD` stays, so the studio's code does not change.
- **The name check (K-E1, first step).** grep every `packages/*/src/**` and `tools/studio/engine/*` for top-level
  declarations of every moved and new name: `HOLD HS steers stkCarry holdStick holdSticks trigOnly trigFree holdTrig
  holdInit holdDz OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx _ow _oh _ou _oq XR_HOME xrHomeOK xrHome _hsL _hsR`.
  At 4232f87 the only clash is tutorial's `HOLD`. The `HS` hits are local or GLSL (zoom's liver shader), and the other
  `HOLD` hits are local. `node --check` on every built main.js proves it afterwards.
- The studio's build (tools/studio/build.mjs, raw concatenation today, ENGINE list at 26) runs `expand()` from
  tools/engine/parts.mjs over e8_xr.js with area `'e5_xr'`, and e8_xr.js replaces its copies with one `//#use` line.
- **Two sets of names.** The studio keeps its own `steers`, `trigOnly`, `trigFree`, `trigHeld`, `holdStick`, `HS`,
  `holdSticks`, `holdTurn`, `holdApply` and `holdRange` (e8 681-840). They have other targets (items, groups), another
  signature (`holdSticks(c, G, dt, lo, hi)`, `carryOther`) and paint mode. The stories' parts of the same names (3.3)
  are e5 parts the studio never pastes. A comment at both says so.
- **The proof of identity.** The builds' `--check` and a grep of the studio's built file and one story's main.js for each
  moved part's text. A small check in `tools/engine/all.mjs --check` (T-14) asserts that each moved part's text appears
  in every built main.js that pastes it and in `stories/studio.js`.
- Rejected: putting them in `kit.js` (pasted into both too). kit is three.js-agnostic maths, and these need `XR` shapes;
  the parts system already gives one source.

### 3.3 Stories-only parts (new in e5_xr.js)

- `steers(c)`: `!!(c.grab && (c.grab.target === 'globe' || c.grab.target === 'panel'))`.
- `stkCarry(c)`: `steers(c) && !!c.src && !c.src.hand && !!c.src.gamepad`. A controller (not a tracked hand) carrying.
  It is used by the explore-stick guard and dive's guard.
- `trigOnly(c)`: the same test as `stkCarry` (kept under the studio's name for the press lines).
- `trigFree(c)`: as a carry begins (`xrGrab`), it drops what that trigger began, so nothing fires when the trigger
  comes up:

  ```
  function trigFree(c) {
    if (!c.src || c.src.hand || !c.src.gamepad) return;
    const p = c.press; c.press = null; c.wantPress = false;
    if (p && p.kind !== 'panel') { p.moved = true; xrReleaseScene(c, p); }
  }
  ```

  The explore drag ends (`orbit.held = false`), and no click or pick fires because `p.moved` is set. dive's own
  `xrReleaseScene(c, p)` (e5 26) sees `p.moved` and settles the ladder (`diveTarget(X.ze, 1)`). lbi, nmd and pass have
  their own `xrReleaseScene(c, p)`, and flock's `xrReleaseScene~2` does nothing. A panel press (a slider drag included) is
  simply dropped: the stories' `xrRelease` has no `r.end`, unlike the studio's.
- `holdStick(c, side, out)`: the stick of the controller of that `src.handedness`, past the dead zone. It reads zero
  when that source is a ship's claim, is a hand or has no gamepad, or when that controller itself carries something
  other than `c.grab.target`. A controller carrying the same target is the two-hand case, which never reaches here.
- `HS` and `holdSticks(c, dt)`: once a frame, by the carrying controller. It reads both sides into
  `HS = { sx, sy, px, py }` (size and push, x and y), swapped while `holdTrig(c)`. It returns zero for a hand carrier and
  while `c.grab.two` is set. While `xrWalking()` (D20) only `c`'s own stick is read, into its side's role (the left
  controller's into `sx, sy`, the right one's into `px, py`), swapped by its trigger. When the roles swap
  (`G.sw` changes), both axes are chosen afresh (`G.spOn = G.tlOn = false`), as in the studio.
- Axis choice: each stick's left-right picks its axis as it leaves the dead zone (`ownUp`/`ownFacing` into `G.spA` /
  `G.tlA`, leaving out the axis the other stick is turning about: `ownIdx`). It keeps that axis until the stick returns,
  the roles swap, the hand re-grips or the carry ends.
- **Frame-time rules** (docs/agents/stories.md, "Frame time in a headset"): no allocation in a frame. Scratch objects
  are module-scope: `HS`, `_hsL`, `_hsR`, the existing `_gq _gr _gv _gh _fq _fv`, and new `_kq _kv _kh` declared with
  the parts. `XR.ctrls.some(stkCarry)` takes the function reference, never a new arrow. There are no picks or walks in
  `carry`. `holdInit` allocating once per grip is fine.

### 3.4 The carry with the sticks (`carry`, e5 525-552)

`xrGrab` (e5 504) calls `holdInit(c.grab)` and `trigFree(c)` after it sets `c.grab`, and it stores `G.free = XR.free`,
`G.qf` (the free-on facing `Qface(base) = setFromUnitVectors(_xz, -globeBase normalised)`, a new quaternion once per
grip) and, for a panel, `G.ps = XR.pSpin`. `carry(c, dt)` then runs, after the two-hand branch:

0. **Re-takes.** In the `G.two` branch (e5 535), and when `G.free !== XR.free` (Free moving toggled during a carry):
   `holdInit(G)`, `G.q0`, `G.o0`, `G.p0` and `G.r0 = XR.rot` as at e5 535 (the panel: its quaternion), `G.free = XR.free`,
   `G.ps = XR.pSpin`. So a stale `r0` no longer jumps.
1. **Reach.** `holdSticks(c, dt)` first. Then
   `G.reach = clamp(G.reach * Math.exp(-HS.py * HOLD.push * dt), 0.15, Math.min(6, 4 / Math.max(1e-3, |p0 - o0|)))`.
   This replaces line 536 (which was `exp(axes[3]*dt*1.5)`, up = nearer). The upper bound is what `lenMax = 4` (e5 538)
   allows, so a held stick never winds up past it (critic 3 L2).
2. **Size** (globe only). `XR.size = clamp(XR.size * Math.exp(-HS.sy * HOLD.grow * dt), 0.25, 4)`: the axes are negative
   up, so up grows. The reach is not changed by the size. `xrPlace` scales about the placement point, so the middle stays
   under the hand. `xrCap~2` (e5 66-71) never caps below `XR.baseR * XR.size`, the size the hands or the sticks gave, so a
   `keepClear` scene sized up and pulled in can come nearer than 0.35 m to the head. This is accepted, as for two hands
   and the old stick today. AGENTS' rule is about views, and 3.10 says so. dive's own `xrCap` really caps.
3. **Turns, Free moving on, the scene** (decisions 1 and 3, D21), the studio's shape, in the rig frame (the rig only yaws,
   so `_xY` is its vertical):
   - `Hr = xrRigTurn(_gq, _gr)` (the hand's turn since the grip, as today);
   - the placed frame as shown: `Wp = Hr · G.r0 · G.qf · G.sq` (into `_kq`);
   - `spin = HS.px` and `tilt = HS.sx`;
   - when a stick leaves the dead zone:
     - `ownUp(Wp, G.spA, tilt && G.tlOn ? ownIdx(G.tlA) : -1)` chooses the spin axis;
     - `ownFacing(Wp, mid, head, G.tlA, spin && G.spOn ? ownIdx(G.spA) : -1)` chooses the tilt axis, with
       `mid = globeBase + globeOff` (this frame's) and `head = GL.rig.worldToLocal(_kh.copy(XR.head))`;
   - `ownTurn(G.sq, G.spA, spin * HOLD.turn * dt)` and `ownTurn(G.sq, G.tlA, -tilt * HOLD.turn * dt)` (the studio's
     signs: pushed right, the near side goes right; the top goes clockwise as seen from you);
   - `XR.rot = Hr · G.r0 · G.qf · G.sq · G.qf⁻¹`. With `G.sq` the identity this is today's `Hr · G.r0`, so nothing jumps
     at the grip.

   Each own-frame turn is multiplied on the right of `G.sq` (`ownTurn`), so the own axis keeps its direction in the
   room, and the hand's turning, the stick turns, the size and the reach compose with no drift. `W` is **not** read from
   `GL.world.quaternion` and does not include explore's `Qview` (D21).
4. **Turns, Free moving off, the scene** (decision 3). Both sticks' left-right spin: `a = (HS.px + HS.sx) * HOLD.turn * dt`
   about the scene's own upright in its facing frame. `XR.rot` holds a pure yaw and stays one:
   `XR.rot.multiply(_kq.setFromAxisAngle(_xY, a))`. For it to show, and for it to be about the scene's own upright
   (critic 3 M2: a yaw premultiplied about the room vertical would lean the pole 9° sideways), three small changes are
   made, all in parts every package pastes:
   - `xrFace` (e5 225-232): `if (XR.free) q.premultiply(XR.rot); else q.multiply(XR.rot);`. The facing `F(place)` turns
     the scene's +z toward you, and the yaw on its right spins it about `F`'s own y, its upright as shown.
   - `xrSceneRot` (e5 214, the room's `place(o,s,q)` and the anchor's saved `q`): with free off it keeps the yaw part of q
     (`q` with x and z zeroed, renormalised; identity if `|w|` and `|y|` are both 0) instead of setting identity.
   - `xrSettings` (e5 241-245): on→off still resets `XR.rot` to identity, because a free-on tilt must go (and `setLook`
     strips q in the room). off→on keeps what is shown: `XR.rot = F(place) · XR.rot · F(base)⁻¹`, always, not only when
     `globeOff` is non-zero (with `globeOff` zero that is `F · Ry · F⁻¹`).

   The carry with free off writes nothing else to `XR.rot`, as today. `xrRecenter` (e5 85) resets `XR.rot`, so Recenter
   clears the spin. The placement point is set by `globeOff` alone, so the middle never moves.
5. **The panel.** It is never sized.
   - **Free on:** `XR.panelGroup.quaternion = Hr · G.r0 · G.sq`. Its spin axis is `ownUp(Hr · G.r0 · G.sq)`, and both
     sticks' left-right spin (`HS.px + HS.sx`).
   - **Free off:** line 550 becomes `rotation.set(0, atan2(...) + G.ps, 0)`, and the sticks add
     `(HS.px + HS.sx) * HOLD.turn * dt` to `G.ps`. At the release (`xrLetGo`), `XR.pSpin = G.ps`. `XR.pSpin` (a new field
     in the XR object, 0) is reset by `xrRecenter`, by `xrSettings` when Free moving changes, and by a panel pose from the
     room (`xrPanelPose` with free off). So the next grip keeps the spin and does not snap it away (critic 3 M3), and the
     room still gets the panel's whole `yaw` (3.8).
6. Two hands (xrResize) are unchanged. A re-grip after two hands takes step 0.
7. Hints at what the sticks did are not needed: the scene moves under your eyes. There is no buzz a frame.

### 3.5 Press lines (every story, one place each), and what the modifier takes away

- `xrController` (e5 419-420): selectstart `c.wantPress = !trigOnly(c);` and selectend
  `if (c.wantPress && !trigOnly(c)) { ... }`. `xrRelease(c)` stays, and finds no press.
- `xrPoint` (e5 944, and the own `xrPoint` of flock, robots and tutorial): `if (c.wantPress && !trigOnly(c))`.
- The explore stick (e5 954): add `&& !XR.ctrls.some(stkCarry)`.
- dive's `diveSticks` (packages/dive/src/engine/e2_scene.js 105-118) reads the right stick when *that* controller holds
  nothing. dive carries its globe outside Surround (`diveSur()`), so add the same `XR.ctrls.some(stkCarry)` test (skip the
  zoom while any controller carries).
- pass: `xrSticks` (the story's own, `X.scene !== 'fish'`) is unchanged. The sea's `carrySea` gets no sticks (D19).

What a carrying controller's trigger can no longer do (the other hand still can):

| Story | Lost while that hand carries |
| --- | --- |
| every story | press a panel button, drag a slider (the timeline scrub), pick or click a node, start explore's drag (`xrPress`, e5 467) |
| flock | send the falcon (`'sky'` press) with the hand carrying the panel |
| robots | drop crumbs (`'floor'` press) with the hand carrying the panel |
| tutorial | its "Send a signal" task with the hand carrying the panel |
| pass | nothing new for the sea: its target is `'sea'`, not steered, so that trigger is unchanged |

### 3.6 The studio

- Its scene carry and panel carry (tools/studio/engine/e8_xr.js 612-640) have the stories' old reach (line 624, up =
  nearer). Line 624 takes the studio items' direction (up = away) for both.
- Its panel gets the panel sticks (D16): target `'panel'` is added to the studio's own `steers` (`item`, `group`,
  `panel`), with a panel branch as 3.4 step 5. The studio's `holdStick` compares `k.grab.id`. For the id-less panel and
  globe targets it compares the target too (`k.grab.target !== c.grab.target || k.grab.id !== c.grab.id`), so another
  id-less carry by the other hand does not count (critic 3 L5).
- Its scene carry (target `'globe'`) gets the push only (D16). The studio's own `xrFace`, `xrSceneRot` and `xrSettings`
  (e8 171-195) stay unchanged on purpose: no free-off yaw for the studio's scene.
- Its footHint (e9_panels.js 917-919) already names the sticks for items. It adds "panel: push away, spin".

### 3.7 Hint words

These are the places:

- the generic `xrHint` part (e6 362-364): 22 px, line height 30, width `P.w - 88`, no `maxLines`, two lines from
  `P.h - 74`;
- the own hints of airports, flock, proteins, robots, spatial and tutorial (dive and zoom have no grip words: their
  `xrHint` is the band or scale readout; they show only `HOST.room.gripHint`);
- the pass story's 6 `xr.hint*` strings (packages/pass/src/engine/e2_text.js 196-209, English and German), drawn at
  21 px in `P.w - 88 - 320` with at most 3 lines (pass e6_panels 34);
- shared.js `gripHint` (11594-11598).

The proposed English, grip part: *"Grip: carry it. Sticks: size and tilt, push and spin; trigger swaps them."* With Free
moving off: *"... size and spin, push and spin ..."*. The words that go are "or this panel" and "both grips resize". The
German is written by the docs agent and then read by the owner (untested wording).

The fit is measured in a page, never by counting characters (Node has no canvas, and B612 is proportional): T-12b runs
the same `textBlock` line breaking in the headless page with B612 loaded, for every hint string at its own size and
width, English and German.

### 3.8 The room: no new key, no FORMAT bump (proof)

- What a carry sends is unchanged in shape. `shared.js` `placeSync` sends the station's globe `{x,y,z,s,q}` and panel
  `{x,y,z,yaw,q}`, with `ts` and `h: 1` while held (15 a second), and `q` qOut'd to 4 decimals. The size stick changes
  `s`, which is already sent (SIZE [0.25, 4] is the same range). The reach changes `x,y,z`. The free-on turns change `q`,
  which is already sent with Free moving on.
- With free off, the spin is a pure yaw in `q`: qx = qz = 0 survive the rounding. `roomQ` (shared.js 3332, used for the
  place and the panel) takes q only when `freeNow()`. It changes to also take a q that is a pure yaw
  (|qx| and |qz| below 1e-6) when free is off. A panel with free off still uses its `yaw` (`xrPanelPose`), so only the
  scene uses it.
- `setLook` (2901-2907) strips q when free goes off, and it keeps that line (a free-on tilt must go), so a yaw persists
  only from the next move. Collab 9298 ('free moving off takes the turns out of the stations' places and panels') and
  10597 ('the turns leave the room') must stay green.
- No story's `collab.state()` changes. The sticks touch only `XR.size`, `XR.rot`, `XR.pSpin`, `G.*` and the panel's
  pose, which are the shell's station keys, never a story's state.
- A v269 device in the same room ignores a free-off q and shows the scene unspun. If it moves the scene, its
  `xrSceneRot(null)` clears the v270 device's spin. This is expected and harmless, and short-lived (3.9).
- Nothing in `trk`, `look`, `lock`, `menus` or `name` changes. The hosted Stories screen adds nothing to the room:
  `XR.stories` is already per device, and the home's hosted mode publishes nothing.
- So there is no FORMAT bump. The meaning widens (a q allowed with free off), but the shape does not change.

### 3.9 Versions that meet (needs 270 everywhere)

| Mix | What happens |
| --- | --- |
| v270 shell, old cached package (needs below 270) | The package draws its own cards (its own landing parts). It never calls `hosted()`, so the home stays `'off'` and `homeRay` skips it (shared.js 8319). Nothing is drawn twice. |
| new package (needs 270), v268/v269 shell | The package is refused (index.html 3174, `o.needs > me.n`) and never loaded or swapped. In a headset session the live update asks Reload now or Later (4876-4923), and the old file runs on until a reload. |
| v270 index.html, home.js older than api 2 | Only through a broken cache (index.html pins home.js with `?v=`). `xrHomeOK()` is false: no Stories button and no All-stories cards; the story opens and plays (D6). |
| v269 and v270 headsets in one room | Only during the live window: after its next reload v269 refuses every story. Meanwhile 3.8's last-but-one line applies. |

`tools/update.mjs` from v269 and `live.mjs` assert the refusal and the Reload question, not only that the hosted screen
survives a swap (T-9, T-17).

## 4. Builders and tasks

All agents read the worktree `shell-home-2` (or their own worktree of it) and follow CLAUDE.md's "No approval prompts":
no rm, no git clean or reset, no kill, scratch files in the scratchpad, and `timeout` for servers. Commits end "as your
session's attribution says". At most two builders run at once (S and E), then the integrator, then the reviewers and one
fix round, then docs. Builders and the integrator use Opus; docs, reviewers and measuring use Sonnet.

### 4.0 The contract between S and E (fixed before either starts)

```
HOST.home.api === 2
HOST.home.hosted(hook)   // each story frame while a session runs (the last line of xrBegin, after the xrPoint loop);
                         // hook is the story's XR_HOME: open(): bool (XR.on && XR.stories), inStory(): bool,
                         // rig(): Object3D, back(): void (the story's xrLandingClose), hover(i): Vector3|null
                         // (XR.ctrls[i].hover.point, the very object homeRay returned)
HOST.home.detach(rig?)   // takes the cards off rig (or off whatever holds them) and hides them; never frees
HOST.home.cards()        // test seam: [{ key, hash, visible }] of the kept cards (parts().land: the panels themselves)
HOST.home.state().mode   // 'off' | 'bare' | 'hosted'
```

The story side (E) is three parts in e5, each one declaration:

```
const XR_HOME = { open: () => XR.on && !!XR.stories, inStory: () => !!XR.inStory, rig: () => GL.rig,
  back: () => xrLandingClose(), hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.hover.point : null; } };
const xrHomeOK = () => !!(HOST.home && HOST.home.api >= 2 && typeof HOST.home.hosted === 'function');
function xrHome() { if (xrHomeOK()) try { HOST.home.hosted(XR_HOME); } catch (e) {} }
```

### 4.1 P0, the main conversation (before S and E)

| Id | Task |
| --- | --- |
| P0-1 | `sw.js` VERSION `networks-v270`. Only P0 and later the integrator touch `sw.js`, `version.json`, `whatsnew.json` and `index.html`'s release stamp. S touches the rest of `index.html`. |
| P0-2 | Decide Q1 to Q7 with the owner, or take the recommendations, and write the answers into both briefs. |

### 4.2 Builder S, the shell (Opus; files: tools/home/*, home.js, index.html (not the release stamp), shared.js, bench.js, relay/bench.mjs, relay/test.mjs, tools/bench/bench.mjs, tools/bench/SPEC.md)

| Id | Task |
| --- | --- |
| S1 | home.src.js `hosted(hook)`. It acts only with `HOST.cur`, a session and `H.mode !== 'bare'`. **Once per session** (when `H.s !== HOST.session`), all under `quietly()`: `listenControllers(HOST.renderer)` (once per renderer, `H.gFor`); `H.s = HOST.session`; one session `'end'` listener (detach, then free, and mode `'off'`) and the session's `visibilitychange`, through a `listenSession`-like setup that `unlisten` removes; `XR.clear` and the fonts as `enterBare` does; `H.src[i]` seeded from `HOST.inputs`/`srcAt`. It builds the cards at this **first call, whether open or not** (the story's first session frame, as today's `xrSetup` did; never on the first press), and later rebuilds on `HOST.listRev`. **Each call, in this order:** (1) the cards' group hangs under `hook.rig()` (re-parented if it hangs elsewhere); mode `'hosted'`, `XR_HERE = HOST.curKey`, `XR.inStory = hook.inStory()`, `H.back = hook.back`; (2) `H.show = hook.open() && (!xrRoomOnly() \|\| xrCards())`; (3) for each hand i, `H.hov[i] = null` unless `H.asked[i] && hook.hover(i) === H.pt[i]` (the story's `xrPoint` has already called `ray` this frame); (4) the cards: `XR.landN = 0`; per card `P.hover` from a fresh `H.hov`, `P.want = H.show`, `panelTick`, `P.mesh.visible = H.show && (!P.cap \|\| P.nd > 0)`; (5) `H.asked[i] = false` for both hands, then `H.frames++`. `hosted()` renders nothing: the story's frame does. |
| S2 | home.src.js: `detach(rig?)`; `leave()` and `toBare` keep the cards (D12) unless `H.keep === false`; `buildCards` stops calling `freeCards` when the list is unchanged and re-parents the group to `H.rig`; `enterBare` accepts the hosted-to-bare change (`toBare` from a story: `HOST.teardown` has already detached) and reuses the kept cards; `exit()` and `done()` free them at the session's end in either mode; `state().api` is 2, mode `'hosted'`; `ray`, `press` and `release` work in `'bare'` and `'hosted'` (316, 343, 352); in `listenControllers` (105-121) `selectstart` still sets `wantPress` only in bare, and `selectend` does `collabPress` only in bare but queues `release(i)` in both modes. |
| S3 | tools/home/build.mjs: the `xrLandingClose` stand-in calls `H.back()` in hosted mode (and does what it does today in bare). Rebuild home.js. |
| S4 | index.html: `HOST.teardown` (3806-3835) calls `HOST.home.detach()` before `cur.dispose` (3821), next to `collab.detach` and `ships.detach`, when api >= 2. `HOST.bare.enter` (6175-6195) keeps `key = home ? '' : first()` (the no-home fallback no longer loads `packages/landing`). `HOST.putPlace` (3995): the peek becomes `XR.stories = typeof xrHomeOK !== 'function' \|\| xrHomeOK(); XR.inStory = ...`, so a new story with a broken home does not hide behind nothing. Comments at `HOST.run`'s landing line (about 3933) and `HOST.start`'s guard (3866) say landing is dead. The btnVR path with a story behind the start page (6321, `landingVR`) needs nothing more than S1: the story's `fromStart` opens `XR.stories`, and its first `xrHome()` installs the listeners. |
| S5 | shared.js: `roomQ` (3332) also takes a pure-yaw q with free off; the `gripHint` words (11594-11598, 3.7). `setLook` (2901-2907) is unchanged. |
| S6 | The bench, so the headset can be driven to carry and steer: bench.js `rays` step and probe pass `grip` and `axes` through to `drive()` (1142-1146, 1691); relay/bench.mjs's step whitelist (26: `rays: [... 'grip', 'axes']`) and its checks (76-81: `grip` 0 or 1, `axes` four numbers in -1..1); relay/test.mjs one case; tools/bench/bench.mjs (CLI flags); tools/bench/SPEC.md row 217. The test relay restarts with the push to `dev` (CLAUDE.md), so HS-3 runs after it. |
| S7 | `node --check` on every changed file, `node tools/home/build.mjs --check`, `node relay/test.mjs` once (the bench rows), smoke block `home` once (`--only`). Report; no fix chasing. |

### 4.3 Builder E, the engine and every package (Opus; files: tools/engine/*, packages/*/src/**, tools/packages/template/**, tools/studio/engine/*, tools/studio/build.mjs)

| Id | Task |
| --- | --- |
| H-E1 | e5: parts `XR_HOME`, `xrHomeOK`, `xrHome`; `xrHome()` is the last line of `xrBegin` (575-621), after the `xrPoint` loop and the panels' hover. |
| H-E2 | e5: drop the `XR.land` lines. In `xrIdle` (144), the `'c'` branch keeps only its kind, the story's own `panelTick` and the render. In `xrUpdate` (629-665), remove only the `XR.landRev` check (633) and the cards loop (634); the `pm/pv` lines, the `XR.main`/`XR.foot` `want` and `visible` lines and `panelDepth` (635-642) stay, **unconditionally**, with the `if (XR.land) {` wrapper and its `}` gone. `land = !!XR.stories`, `XR.landShown`, `setUrl` and `XR.landN = 0` (664) stay (`panelTick` reads `XR.landN` only for `cap` panels, of which the story has none now). In `xrEnded` (839) and `xrSetup` (869 `xrLandingSetup()`), remove them. `xrEnded` calls `HOST.home.detach(GL.rig)` when `xrHomeOK()`. |
| H-E3 | e5: `fromStart` (748), `xrFreshStart` (799) and the All-stories line (595, `xrCards() && !XR.stories`) set `XR.stories = true` only when `xrHomeOK()`. Otherwise, `fromStart` and `xrFreshStart` open the story at 0 and play it (`XR.inStory = true; APP.playing = APP.mode === 'story'`), and 595 does nothing. |
| H-E4 | e6: the Stories button (377: the plain `hb('stories', ...)`; the room's `allBack` one too) needs `xrHomeOK()`. `drawStoriesPane` (309) becomes a short pane: *Choose a story* / *Point at a card in front of you.* It keeps the Back line `if (!xrCards()) vButton(ctx, P, 'story:close', ...` word for word, and calls neither `xrLandList` nor `xrLandTitle`. `sigMain` (343) is unchanged. |
| H-E5 | A script (in the scratchpad, run once, committed nowhere) edits the `//#use` lines of the 25 live packages and the template; it **skips packages/landing** (D7). e6: the one uniform line `//#use XR_STORIES XR_LAND xrLandingSetup xrLandingCards xrLandingClose drawLandHead drawLandCard drawStoriesPane` becomes `//#use xrLandingClose drawStoriesPane`. e5: the `//#use` lines differ by package, with own code between them, so the script edits none of them and **appends one new `//#use` line at the end of each e5_xr.js**, after `xrSetup`: `XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx` (every use is call-time, so order does not matter; it fails loudly if a package already pastes one). Then the own-file edits: the `drawMain` of dive and pass (Stories button and pane), the e5 of flock, robots and tutorial (`XR.stories` mentions and their own `xrPoint`), and tutorial's `HOLD` → `THOLD` (3.2). |
| H-E6 | Studio: e9_panels.js loses its hand copy (368-462: `XR_STORIES`, `XR_LAND`, `xrLandingSetup`, `xrLandList`, `xrLandTitle`, `xrLandingCards`, `drawLandHead`, `drawLandCard` and the listing in `drawStoriesPane`) for the same short pane. It **keeps `xrLandingClose`** (415) and `XR_HERE = 'studio'` (368). e8_xr.js's `xrIdle` (113-122), `xrBegin` (1134-1135, plus `xrHome()` last), `xrUpdate` (1184-1221, the same keep-the-panels rule as H-E2), `xrEnterScene` (1261-1279), `xrFreshStart` (1312), `xrEnded` (1360) and `xrSetup` (1383) change as in H-E1 to H-E3, with its own `XR_HOME`, `xrHomeOK` and `xrHome` from the e5 parts (`//#use`). |
| K-E1 | First the name check (3.2), then move the shared stick helpers (3.2) from e8_xr.js into e5 as parts. The studio's build.mjs runs `expand(text, 'e5_xr')` over e8_xr.js, and e8 gets one `//#use` line. Confirm `holdInit` and `_xY` (3.2). |
| K-E2 | e5: `steers`, `stkCarry`, `trigOnly`, `trigFree`, `holdStick`, `HS`, `holdSticks` (3.3, frame-time rules included); `xrGrab` (504) calls `holdInit` and `trigFree` and stores `G.free`, `G.qf` and `G.ps`; `carry` (525-552) as 3.4 steps 0-5; `xrLetGo` stores `XR.pSpin`; the shared `XR` part (e5 11-13) gets `pSpin: 0` (and the studio's own XR object, for its panel, K-E4); `xrFace`, `xrSceneRot`, `xrSettings`, `xrRecenter` and `xrPanelPose` as 3.4 steps 4-5. |
| K-E3 | The press lines of 3.5, in e5 and in the own `xrPoint` of flock, robots and tutorial; dive's `diveSticks` guard. |
| K-E4 | The studio's panel sticks, the reach direction and the scene's push (3.6), and its footHint. |
| K-E5 | The hint words (3.7) in e6 `xrHint` and in the own hints of airports, flock, proteins, robots, spatial and tutorial; the pass story's 6 T strings in English and German (marked for the owner's reading). |
| E-B | Build: each package's `node packages/<key>/src/build.mjs` in a loop (landing included), then `node tools/studio/build.mjs`; NOT `all.mjs` while S is running (it rebuilds home.js). `node --check` on every main.js and the studio's three files. `node tools/engine/xrsame.mjs <v269 copy> .` once with the default keys: it differs by design on the Stories pane (the landing's state) and on nothing else, because its carries use zero axes (report the differing rows). `panelsame.mjs` likewise (the pane differs by design). `node tools/packages/check.mjs packages/<key>` for airports, pass, dive, flock and tutorial. Report; no fix chasing. |

### 4.4 Integrator I (Opus, after S and E have reported)

| Id | Task |
| --- | --- |
| I1 | Merge S and E (each committed its own files by path). `tools/engine/all.mjs` adds `tools/studio/build.mjs`, and `--check` gains the identity check of T-14. Run it once. |
| I2 | `needs: 270` in all 26 `packages/*/story.json` by script, once P0's VERSION is in; `node tools/release.mjs` (it stamps `n` = 270), then `node tools/packages/scan.mjs`; `node tools/lowpoly/build.mjs --check`; the template's README gets one line (it has no story.json). |
| I3 | The tests that move (5.1) and the new checks (5.2). `tools/update.mjs` 42: `'drawLandHead'` in FNS becomes `'xrHome'` (it is absent in the old copy and filtered as today). |
| I4 | A first `whatsnew.json` for v270 (D-3 rewrites it), `node tools/release.mjs`, and every `--check` (builds, scan, release, toc). |
| I5 | Push to `dev` once the review and fix round are in. The release rule ("a release under review is pushed once its review and fix round are in") wins over "the headset first" here, because v270 changes the shell (a package overlay cannot carry it) and the test site must not take a v270 that changes again. HS-0 runs on v269 before (it needs Q4: v268 and v269 on `dev` first). Then the headset checks of part 6. |

### 4.5 Reviewers (two Sonnet, low/medium, in parallel, one round)

| Id | Scope |
| --- | --- |
| R-H | Hosted mode: the home.src.js diff (S1's five steps, the listeners under `quietly()`, a session started by a story); index.html teardown, bare and putPlace; the e5/e6 diffs; the studio's e8/e9 landing removal; the order frame → xrBegin → xrPoint → xrHome → render; detach before dispose; the cards kept across stories. |
| R-K | Sticks: the carry maths (3.4) free on and off, the re-takes, the panel's `pSpin`, the press lines in every xrPoint, `trigFree`'s call, `stkCarry` guards (explore, dive), D20 while walking, roomQ and the room proof (3.8), the frame-time rules, the hint widths (T-12b's numbers). |

Then one fix round by the integrator (Opus). A second round runs only for a major finding.

### 4.6 Docs and release D (Sonnet, medium; after the fix round)

| Id | Task |
| --- | --- |
| D-1 | docs/agents/shell.md: hosted mode (home api 2, the contract, kept cards, `H.keep`, version mixes 3.9), the Free moving bullet (940-960) and a new section "The sticks while carrying"; `node tools/docs/toc.mjs`. |
| D-2 | docs/agents/stories.md (the parts every story pastes, `THOLD`); docs/agents/studio.md (the panel sticks, the scene's push, the helpers' new home); docs/agents/testing.md (moved and new checks; xrsame/panelsame differing by design); docs/agents/packages.md (needs 270, landing inert); docs/agents/layout.md (landing dead); docs/agents/shared-rooms.md (125, 1757, 2475: with Free moving off a station's `q` may now be a pure yaw); tools/bench/SPEC.md if S6 left it; plan-step2.md (slice 2 done, section 4 replaced by a pointer to this plan). |
| D-3 | `whatsnew.json` v270 (`new`, `test`, `untested`); README.txt (the sticks on a carried scene and panel next to the studio's lines 193-197, a station's grip at about 349 and 650-654, Stories in a story); docs/event-runbook.md (201, 213, 400: "grip to carry" gains the sticks); docs/history.md (the owner's four decisions with their date). The explore pane text ("push the thumbstick to spin and zoom", airports/proteins/spatial e6_panels 57-60) stays: it is true while nothing is carried. |

## 5. Tests

Before `main` moves: the full smoke (`tools/smoke-all.mjs`), `node relay/test.mjs`, `node tools/collab.mjs` (shared.js
and the hooks change), `node tools/live.mjs` (HOST.swap and live reload with the hosted screen), and `tools/update.mjs`
from v269 (sw.js). A push to `dev` gets only the cheap checks: `node --check`, the builds' `--check` (with all.mjs's
identity check), `scan.mjs --check` and `release.mjs --check`.

Every pretend headset in a new step stands about 1.8 m off its session's origin in x and z, 1.6 m up, turned by a yaw
that is no multiple of 90 degrees, with its controllers moving with it. Each check computes what it expects from that pose
(`window.__xrSeat`, `ownPose`), never from the origin (AGENTS "Testing").

### 5.1 Tests that move (integrator, I3)

| Id | Where | Change |
| --- | --- | --- |
| T-1 | smoke `LAND_CHECK` (221-240; used at 388 per story and at 3717-3718 in `studio`) | Read the home's cards after pressing Stories: their list from `HOST.home.cards()`, their layout's extents from `HOST.home.parts().land`, not `XR.land`. |
| T-2 | smoke `home` (1748; 1968-1970 compares the home's cards with the landing's `XR.land` hashes) | Compare bare-mode cards with hosted-mode cards (the same `hash` list), both from `cards()`. |
| T-3 | smoke `start page headset` (1473; paths d, d2, e, j; 1634 peeks `XR.land[1]`; 1467 reads `S.landN`) | d, d2, e and j: no landing package is loaded (`HOST.curKey` is `''` in bare mode), and the card at index 1 comes from `parts().land`. The paths that covered a missing or refused home now expect "the first story opens and plays, with no Stories button" (D6). |
| T-4 | smoke hook-lines step (14869-14879) | The landing lines move to home.js. The `drawStoriesPane` cards line goes. The studio keeps its `xrLandingClose` line (14872). Add `xrHome` and the press lines with `trigOnly`. |
| T-5 | smoke `away idle` (16334; 16336-16339 the xrIdle text lines; 16415-16428 the cards drawn while idle) | The cards while idle are the home's (`cards()` visible), drawn from `xrBegin`'s `xrHome` while `xrIdle` returns early. |
| T-6 | smoke `perf run` (19661-19670 presses `XR.land` cards) | Press through `parts().land`'s regions (`P.regions.find(...).fn()`) or the home's ray. |
| T-7 | smoke anchored placement (14367), studio guide (14541), panels per story (14891, 14913) | Replace any `XR.land` read by `cards()` or `parts().land`. |
| T-8 | collab `allRound` (4664; 4688-4855, presses at 4724-4739 and 4855), and 9765, 11334 | Replace the `XR.land` reads and presses by `parts().land`. |
| T-9 | live.mjs 121 (peeks `xrLandingCards()`) | Peek `HOST.home.cards()`. Add that a v269-index session asked for needs 270 shows the Reload question (3.9). |
| T-10 | perfrun.js `arch` (537), bench.js `where()` (559) | No change: they read `XR.stories` through `peek`, which keeps its meaning. |
| T-16 | smoke `stick moving` (16693, lines 16711-16715: the left controller carrying, its stick y -1, `reach < 0.9`) | Rewrite under D13, D14 and D20, walking still on. The carrying left controller's stick up sizes it (`XR.size` grows, reach unchanged), and you do not move. Then a right-controller carry: stick up gives `reach > 1.1` (away), and you do not move. The explore-wait half of the step stays. |
| T-17 | `tools/update.mjs` from v269 | Also asserts that the v269 shell refuses a needs-270 package and asks Reload (3.9). |

### 5.2 New checks

| Id | Where | Checks |
| --- | --- | --- |
| T-11 | smoke `home`, new step "hosted" | **(a)** A session started by a story (`landingVR` with airports behind the start page, never `bare.enter`): press Stories, then `state().mode === 'hosted'`, `listeners > 0`, the cards hang on `GL.rig`; a card pressed by the story's `xrPress` (selectstart, a frame, selectend) switches the story **exactly once**; the new story's rig holds the cards; Back closes; `HOST.teardown` leaves no card on a disposed rig; the session's end frees them. **(b)** The same from bare mode (enterBare, a card, then Stories in the story). **(c)** `toBare` from a hosted story reuses the cards (the same objects). **(d)** An old home (api forced to 1): no Stories button, `fromStart` plays the story, and putPlace leaves `XR.stories` false. **(e)** Away or room-only: the cards hidden. |
| T-12 | smoke `stick moving`, a new stories step modelled on the studio's (16955) | **airports**, a grip carrying the scene with pretend axes: size stick up grows `XR.size` (and it stops at 4); push stick up grows the reach (scene farther from the head); push x turns about the own up (the angle between `Wp`'s up column and the rig vertical unchanged; the middle unmoved within 1 mm; the near side moves right for x > 0); the same **at el 60** (the axis is the placed frame's up, not the content's pole); size x with free on tilts about the facing axis; free off: both x spin, `XR.rot` stays a pure yaw, the pole's lean from `F` unchanged, and after release the spin stays; trigger held: the roles swap and no press fires (`trigFree`: a press begun before the grip ends with no click); panel carry: no size change, and with free off its spin survives a re-grip; while carrying, the other controller's explore stick is untouched (`orbit.cur` unchanged); it works again when nothing is carried; a ship's claim reads nothing; with walking on, only the carrying stick steers (D20); Free moving toggled during a carry: no jump (step 0). **dive** (outside Surround): a globe carry, `diveSticks` silent; trigger held then grip: the ladder settles. **endo, nmd, pet** not life size: a globe carry steers. **flock**: the panel carry spins, and the scene is never carried. One run counts allocations a frame (`performance.memory` before and after 120 carry frames, or the heap's growth within a margin) to hold the frame-time rule. |
| T-12b | smoke, a step in the same block | The hint fit: every grip hint string (e6 `xrHint`, the six own hints, the pass story's six T strings in both languages, `gripHint`) broken by the page's own `textBlock` with B612 loaded, at its own size and width: at most 2 lines (pass: 3). |
| T-13 | collab `smoothRound` (`--smooth`, 5012) | Two stations: a stick spin with free on reaches the other device's `XR.rot`; with free off the pure yaw arrives through `q` and `roomQ`, and survives a station arrival (`put('globe', room.globe)`, shared.js 3470); a size by stick reaches `s`; `FORMAT` unchanged. Collab 9298 and 10597 stay green. |
| T-14 | `tools/engine/all.mjs --check` | Each moved part's text (3.2) appears in every built main.js that pastes it and in `stories/studio.js` (byte-identical). `xrsame.mjs` cannot do this: it is a before/after behaviour diff with no stick coverage. |
| T-15 | `tools/packages/check.mjs packages/<key> --load` | airports, pass, dive, flock, tutorial. Not landing (D7). |

The studio's existing stick step (16955) must stay green after K-E1 moves the helpers.

## 6. Headset checks (bench; CLAUDE.md "The headset first")

| Id | When | What |
| --- | --- | --- |
| HS-0 | before the push, on v269 (needs Q4) | `bench.mjs status`; a baseline: the frame time with the story's own Stories cards open in airports and exposome (a `pic` and a frame-time stretch with `XR.stories` on), and the first opening of Stories after a story change. |
| HS-1 | after the push, once the headset is asking again | The same stretch with the hosted cards: frame time and draws (expect the same or fewer: they are the same meshes). The first opening after the session started (the cards are built at the story's first frame, S1). |
| HS-2 | after the push | `bench.mjs whole airports`, `whole exposome`, `whole flock` (exposome is the slowest story; flock is a life-size live simulation whose own xrPoint changed). Read the GPU-busy rows before blaming script. |
| HS-3 | after the push (the relay's S6 is live then) | A carry with the sticks through `rays` with `grip` and `axes`: airports, size up and down, push away and near, spin, tilt; pictures before and after; free-off spin; the GC rows of the job (the frame-time rule). |
| HS-4 | after the push | Memory: the cards kept across three story changes (`HOST.notes.checks` or the perf run's memory row). If it climbs past the baseline by much more than 80 MB, set `H.keep = false`. |
| HS-5 | the owner | What only hands can tell: the sticks' feel and rates, the one-handed trigger swap, the tilt direction, the hint words, Stories in a story and Back, a shared room with two headsets (the spin seen by the other), the pass story's German hint, the free-off spin about the scene's own upright when it is carried low. Reported as untested until tried. |

## 7. Risks, what it does not achieve, what becomes dead, size and order

### 7.1 Risks

| Id | Risk | Mitigation |
| --- | --- | --- |
| R-H1 | The order of hover, press and release. The story's `xrPoint` asks `homeRay` (kind `'shell'`) and presses through `xrPress` (H.press arms the card). The home's `selectend` queues `release` in a microtask. A session started by a story has no home listener unless `hosted()` installs it. | S1 installs `listenControllers` once per renderer, under `quietly()` (so HOST_REC never takes it). The home never presses on its own in hosted mode (D3). The story's selectend presses first if its press is pending, and the release is a microtask after both listeners. T-11a counts exactly one story switch. |
| R-H2 | Cards kept across stories hang on a rig that `dispose` throws away (textures freed with it, or left visible). | `detach()` in `HOST.teardown` before `cur.dispose`, and in `xrEnded`. `detach(rig)` only detaches from that rig. T-11 checks that no card is left on a disposed rig. |
| R-H3 | Memory: about 80 MB kept for the session. | The `H.keep` switch; HS-4 measures. |
| R-H4 | A live swap (`HOST.swap`, live reload) while the screen is open: `putPlace`'s `P.landing` sets `XR.stories` again on the new story. | The new story's first `xrHome()` re-hangs the cards. The putPlace guard (S4) covers a broken home. live.mjs covers it (T-9). |
| R-H5 | `xrHome` runs at the end of `xrBegin`, before `xrIdle`: while away (`xrAway`) or in a room-only view the cards must stay hidden. | `show = open && (!roomOnly \|\| cards)` (S1 step 2). `XR.stories` is closed by `xrBegin` itself (e5 597, room-only and not at a card circle) and by `xrEnded`; `xrAway` is only a query and must not be made to clear it. T-11e and T-5. |
| R-H6 | Old cached packages (needs below 270) on the new shell keep their own landing parts while the home's are also present. | They never call `hosted`, so the home stays `'off'` with them and `homeRay` skips it. Nothing is drawn twice (3.9). |
| R-H7 | The first hosted build allocates the cards' canvases (about 17 × 2.1 MB) in one frame. | It happens at the story's first session frame, as today's `xrSetup` did, never on the press. `panelTick` still limits first draws to two a frame. HS-1 measures the first opening. |
| R-K1 | The free-on composition `XR.rot = Hr · G.r0 · G.qf · G.sq · G.qf⁻¹`. | It is the studio's right-multiplied `G.sq`, on the placed frame without the view (D21). T-12 checks it at el 0 and el 60. The R-K review. |
| R-K2 | The free-off yaw through `xrFace`, `xrSceneRot`, `xrSettings` and `roomQ`: the four places must agree, or a room shows two facings. | T-13 with free off; the R-K review. An older device shows the scene unspun (3.8). |
| R-K3 | A tutorial `HOLD` clash, or another top-level clash. | The name check first (K-E1); tutorial's `HOLD` → `THOLD`; `node --check` on every built main.js (E-B). |
| R-K4 | The studio build now expands e8_xr.js: a clash between e8's own declarations and the pasted parts. | The studio keeps its own names (3.2) and pastes only the moved ones; the studio's stick step (16955). |
| R-K5 | dive's stick zoom (`diveSticks`) and pass's `xrSticks` fight the carry. | dive carries its globe outside Surround (`xrGrabScene` is `diveSur()`), so `diveSticks` skips while any controller carries (`stkCarry`), and so does the panel carry. pass's sea is not steered, and its `xrSticks` keeps its own `X.scene` test. |
| R-K6 | Hint words overflow their box, worst in German. | T-12b measures in the page; the docs agent shortens. |
| R-K7 | Reversing the push direction (D14) surprises the audience who learnt "up brings it nearer". | Q1. |
| R-K8 | With walking on, the other hand's stick both moves you and steers. | D20: only the carrying stick steers while walking. T-16 and T-12. |
| R-1 | 26 packages rebuilt at once: one bad `//#use` edit breaks a story's load. | E-B builds every package and runs `check.mjs` on the representative ones. The smoke's per-story block (241) loads them all. |

### 7.2 What it does not achieve

- No shell-drawn panel or scene for a story: the story still draws its own panel and scene; only the Stories screen
  moves.
- No change to two-hand resizing, to explore mode's stick while nothing is carried, to tracked hands, to the always-life
  size stories' scenes or to the pass story's sea.
- No new room key. The sticks' result is shared; the sticks themselves are not (no "who is steering" shown to others).
- No phone or page change (the sticks are a headset's).
- The shared library (`tools/lib/`) stays for later.

### 7.3 What became dead (listed, nothing deleted; as built, 3 December 2026, for the owner to clear)

The first list was the plan's; this one is what the code now has, read from the sources after the build and fix round.

- `packages/landing/` (the whole package): rebuilt (needs 270) but inert, nothing loads it (`HOST.start('landing')` returns, in a
  session too). Still in `packages/index.json`, `sw.js` (about 100-101 and 139, `takeMains`/Take all), `docs/agents/layout.md`
  and `packages.md`. To remove it: the folder, its `index.json` entry (`node tools/packages/scan.mjs`), the two `sw.js` lines, the
  relay's file list if it names it, the smoke's `start page` and `start page headset (i)` landing checks.
- `tools/engine/e6_panels.js` part `xrLandingSetup` (228-247 area): no story pastes it any more; only the inert landing and the parked
  design room's `e6_panels.js` use it. The parts `XR_LAND`, `xrLandingCards`, `xrLandingClose`, `drawLandHead`, `drawLandCard` and
  `drawStoriesPane` live on through `home.js` (`tools/home/e6.js` pastes them), the inert landing and the design room;
  `xrLandingClose` is still each story's (the hosted `back()`).
- `index.html`, commented or kept but unreachable: `HOST.start`'s landing guard (now only a refusal), `HOST.run`'s landing line, `HOST.bare`'s
  `LAND`, `useLand()` (no longer used by `enter`) and the `P.landing` peek's old second use. `HOST.bare.land` is still returned.
  They go with the package.
- The smoke's landing helpers and comment blocks (`tools/smoke.mjs` about 1424-1440 still describe the landing's old paths (d), (e),
  (j) in the header comment of the *start page headset* block; the checks themselves were rewritten): rewrite the comment, drop what is
  unused.
- The parked design room (`tools/design/engine/e5_xr.js`, `e6_panels.js` 14): still pastes the landing parts and calls
  `drawStoriesPane`; not built, so nothing breaks, but its landing would show nothing if it were ever rebuilt.
- Not dead but worth knowing: `H.keep` and `HOST.home.keep = false` (the switch that frees the hosted cards at each close) exist
  for the headset measurement of the kept cards' memory; if that measures well, the switch can go.
- The `XR.land`, `XR.landRev` and `XR.landGroup` fields the plan listed are no longer in the stories' `XR` object: nothing is left of them
  there (`home.js` has its own).

**Note, 6 December 2026 (v292): everything listed here that concerned the landing was cleared** (the owner: "yes delete packages/landing/"): the package, its `index.json` entry, the `sw.js` halves, the `index.html` lines, the smoke's landing checks (check (i) rewritten), the engine parts `xrLandingSetup` and `XR_STORIES`, the `HOST.home.keep` switch (S1 to S3). Open: S4 and S5 (the test of a room joined from the Stories screen; whether a room should use it). The list above is as it was.

### 7.4 Size

| Who | Files | Hours | Tokens (rough) |
| --- | --- | --- | --- |
| S | home.src.js, build.mjs, home.js, index.html, shared.js, bench.js, relay/bench.mjs, relay/test.mjs, tools/bench/bench.mjs | 2.5-3.5 | 0.7M |
| E | e5, e6, 26 packages' engine files and builds, template, studio e8/e9/build | 4-5 | 1.3M |
| I | all.mjs, story.json × 26, tests (T-1 to T-17), release | 3-4 | 1.0M |
| Reviews and one fix round | | 1-2 | 0.5M |
| D | docs and release text | 1 | 0.2M |
| Headset (bench, Sonnet) | | 1-2 | 0.2M |
| Total | | about 13-17 | about 3.9M |

### 7.5 Order, and what runs while the headset is busy

1. P0: VERSION and the owner's answers (Q1 to Q7). v268 and v269 are pushed and tried first (Q4).
2. HS-0, a baseline on v269. It runs on the headset **while** S and E build, because none of them needs the headset.
3. S and E in parallel (two builders), each in its own worktree of `shell-home-2`, each committing its own files.
4. I: merge, all.mjs, needs 270, tests, release.
5. R-H and R-K reviews, then one fix round.
6. D: docs and whatsnew (the final `whatsnew.json` before the push).
7. Push to `dev`. Wait until `bench.mjs status` shows the headset asking again, then HS-1 to HS-4. The headless suites
   (smoke-all, collab, live, update) run on the cloud machine meanwhile.
8. The owner tries it (HS-5); then `main` after the full suites.

## 8. Open questions for the owner (each with a recommendation)

| Id | Question | Recommendation |
| --- | --- | --- |
| Q1 | The push stick in the stories today brings the scene **nearer** on stick up (your words "as the carrying hand's stick does today" read that way). The studio's items since v269 push it **away** on stick up. Which one, everywhere? | **Up pushes away everywhere** (stories, story panels, the studio's items, panel and scene): one rule, the studio's. |
| Q2 | With Free moving off, should a stick spin **stay** after you let go and be **shared** with the room (sent as a pure yaw in the station's turn, no FORMAT bump; a v269 headset in the same room shows it unspun until it updates)? | **Yes, keep and share it**, with no FORMAT bump. A spin that springs back on release would feel broken, and the mixed-version case is short-lived. |
| Q3 | The shell keeps the Stories cards for the whole headset session (about 80 MB), so opening Stories in any story is instant. Keep them, or rebuild them each time (a short wait, less memory)? | **Keep them**, with a switch to free them if the headset's memory shows trouble (HS-4 measures it). |
| Q4 | v268 (the home's bare mode) and v269 (the studio's sticks) are not pushed yet. Push and try them first, or ship all three together? | **Push v268 and v269 to `dev` and try them first.** Slice 2 builds on both, a fault found later is cheaper to place, and HS-0 needs v269 there. |
| Q5 | Should the studio's carried **panel** get the same panel sticks (push away and nearer, spin; never a size), and its carried scene only the push? | **Yes**: one rule for every carried panel. The studio's scene is the room's frame, so it only moves. |
| Q6 | `packages/landing` is no longer used (rebuilt, inert). Leave it in place (dead, listed) or remove it in a later release? | **Leave it this release and remove it in the next**, once v270 has been tried on the headset. Its removal is one small change (the package, the index and `sw.js`). |
| Q7 | With moving with the sticks on, the shell leaves only the gripping controller's stick to the story. Should only that stick steer the carried scene then (in its own role, the trigger swapping it), with the other stick still moving you? | **Yes**: it keeps walking unaffected, and keeps today's "the carrying hand's stick pushes it" with walking on. |

### 8.1 The answers the build goes by (P0, the main conversation, 3 December 2026)

The owner had already said that the sticks on a grabbed thing behave in every story as in the studio, and gave the four
decisions of 3.1. The seven questions were not put to the owner one by one: the recommendations are taken, each is a
small change to turn round later, and they are reported to the owner with the build.

| Id | Answer |
| --- | --- |
| Q1 | Up pushes away everywhere (the studio's rule; the owner: "the same as this in all stories too"). It reverses the stories' direction of today: said to the owner, and in `whatsnew.json`. |
| Q2 | A spin made with Free moving off stays and is shared; no FORMAT bump. |
| Q3 | The cards are kept for the session; `H.keep` frees them; HS-4 measures the memory. |
| Q4 | Done: networks-v268 and v269 are on `dev` (4232f87) since 3 December, and the headset runs v269. |
| Q5 | Yes: the studio's carried panel gets the panel sticks, its scene only the push. |
| Q6 | `packages/landing` stays, inert and listed as dead; nothing is deleted by an agent. |
| Q7 | Yes: with moving with the sticks on, only the carrying controller's stick steers. |

## 9. Builders' split (summary)

- P0 (main conversation): VERSION and the answers to Q1-Q7.
- S (Opus): the shell, including the bench's grip and axes in bench.js and in the relay's whitelist.
- E (Opus): the engine, the 25 live packages, the template, the studio, and the inert landing rebuilt; runs alongside S.
- I (Opus): merge, all.mjs (with the studio and the identity check), needs 270, tests T-1 to T-17, release.
- R-H and R-K (Sonnet): one round of review; then I fixes.
- D (Sonnet): the docs, whatsnew and README.txt.
- The headset (Sonnet, bench): HS-0 during S and E; HS-1 to HS-4 after the push. HS-5 is the owner's.

## 10. The review's findings

Critic 1 (code anchors and contracts):

- C1-1 (high) tutorial's top-level `HOLD` clashes with the moved part: **taken**, 3.2 (rename to `THOLD`, name check
  first), H-E5, R-K3. Rejected: renaming the shared part instead, because that would change the studio's code for no gain.
- C1-2 (high) hosted mode has no release listener in a session a story started: **taken**, S1, R-H1, T-11a.
- C1-3 (high) the bare loop's hover bookkeeping is unassigned in hosted mode: **taken**, S1's five ordered steps.
- C1-4 (high) "the home never presses in hosted mode" is wrong: **taken**, part 1, D3.
- C1-5a (high) smoke 16693 breaks under D13/D14: **taken**, T-16.
- C1-5b (high) the relay's bench whitelist refuses grip/axes: **taken**, S6, HS-3.
- C1-5c (high) xrsame.mjs has no drift check: **taken**, T-14 replaced (all.mjs --check), E-B.
- C1-6 (medium) landing broken by H-E5; D7 overstated: **taken**, D7 (script skips landing; inert), S4.
- C1-7 (medium) the studio still needs `xrLandingClose`; its xrFace copies: **taken**, D10, H-E6, 3.6.
- C1-8 (medium) the `xrUpdate` edit would drop the panels' logic: **taken**, H-E2.
- C1-9 (medium) no placement rule for the e5 `//#use` lines; the template has no story.json: **taken**, H-E5, D8, I2.
- C1-10 (medium) hint sizes, and the dive/zoom hints: **taken**, 3.7, D17, K-E5.
- C1-11 (medium) two sets of stick names; `_xY`: **taken**, 3.2.
- C1-12 (medium) `putPlace` sets `XR.stories` with a broken home: **taken**, S4, T-11d.
- C1-L (low):
  - update.mjs FNS: **taken**, I3;
  - design room: **taken**, 7.3;
  - needs/VERSION order: **taken**, I2;
  - home build keeps its parts: **taken**, D9;
  - xrFreshStart plays: **taken**, D6, H-E3;
  - smoke 1467 `landN`: **taken**, D4, T-3;
  - the 3.4 maths check: superseded by D21's form;
  - all.mjs and the watch map: no change needed.

Critic 2 (versions, rooms, rules, tests):

- C2-1 (high) the listeners in a story-started session, under `quietly()`: **taken** (same as C1-2), S1, T-11a.
- C2-2 (medium) smoke 16693, collab 9298 and 10597, a station arrival: **taken**, T-16, T-13, 3.8.
- C2-3 (medium) landing cannot be both rebuilt and dead: **taken**, option (b) with the script skipping it, D7, 7.3.
- C2-4 (medium) the xrUpdate braces: **taken** (same as C1-8), H-E2.
- C2-5 (medium) xrsame cannot check identity: **taken** (same as C1-5c), T-14.
- C2-6 (medium) the `cards()` seam is too thin: **taken**, D4, contract, T-1, T-6, T-8 (`parts().land`).
- C2-7 (medium) the first hosted open builds every card in one frame: **taken in part**, S1 and R-H7 (build at the
  story's first frame, never on the press). Rejected: spreading the build over frames, because today's `xrSetup`
  already builds them in one frame and `panelTick` limits the draws; HS-1 measures it.
- C2-8 (medium) no version-mix section: **taken**, 3.9, T-9, T-17.
- C2-9 (medium) the no-home guard at e5 595, and Exit only: **taken**, H-E3, D6, T-3.
- C2-10 (low) R-H5's wording about `xrAway`: **taken**, R-H5.
- C2-11 (low) the push timing against "the headset first": **taken**, I5, 7.5.
- C2-12 (low) the pose rule for T-12: **taken**, 5 (intro).
- C2-13 (low) `toBare`, `exit` and `done` from hosted: **taken**, S2, T-11c.
- C2-14 (low) no automated hint-width check: **taken**, T-12b.

Critic 3 (sticks and the wearer):

- C3-H1 (high) the tutorial `HOLD` clash: **taken** (same as C1-1).
- C3-M1 (medium) the own upright flips once the view is pitched: **taken**, D21, 3.4 step 3, T-12 at el 60.
- C3-M2 (medium) the free-off yaw leans the pole: **taken**, 3.4 step 4 (`q.multiply(XR.rot)`, xrSettings' form). The old
  "accepted" note goes.
- C3-M3 (medium) the panel's free-off spin snaps back; initialisation and a mid-carry toggle: **taken**, 3.4 steps 0 and 5
  (`XR.pSpin`; the scene needs no `G.yaw`, because `XR.rot` holds the yaw).
- C3-M4 (medium) `xrReleaseScene(c, p)` and the press kinds: **taken**, 3.3 `trigFree`, T-12 dive.
- C3-M5 (medium) the stories whose scene is carried: **taken**, D18, R-K5, T-12. The life-size flip mid-carry is
  accepted (D18).
- C3-M6 (medium) `xrCap` does not cap below the hands' size: **taken** as stated and accepted, 3.4 step 2. Rejected: a
  reach clamp, because the same limit stands for two hands today and AGENTS' rule is about views.
- C3-M7 (medium) the frame-time rules: **taken**, 3.3, T-12, HS-3.
- C3-M8 (medium) T-14 misdescribes xrsame: **taken** (same as C1-5c), E-B.
- C3-M9 (medium) what the modifier takes away; a tracked-hand carry blocks the other explore stick: **taken**, the 3.5
  table and `stkCarry`.
- C3-L1 (low) the [OWNER] labels: **taken**, part 2's opening.
- C3-L2 (low) the reach winds up: **taken**, 3.4 step 1.
- C3-L3 (low) the hint wording, measuring, and dive/zoom: **taken**, 3.7, T-12b.
- C3-L4 (low) the docs for people and shared-rooms.md: **taken**, D-2, D-3.
- C3-L5 (low) the studio's scene carry, and `holdStick`'s id test: **taken**, D16, 3.6.
- C3-L6 (low) the room proof, and a v269 move clearing the spin: **taken**, 3.8.

Found during this revision:

- W-1 (medium) while walking, the shell leaves only the gripping controller's stick to the story (index.html 2385). The
  plan's "zero while `xrWalking()`" would have taken every stick from a walking-on carry and broken smoke 16693: **taken**,
  D20, Q7, 3.3, T-16, R-K8.
