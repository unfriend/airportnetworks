# The bench calibrates its own room: the build brief (6 December 2026, for networks-v295)

Written by a design round of 6 December 2026 (two code readers, three designs from different angles, an independent check of each against the code, one synthesis), read-only, on `dev` at 6f27f0c (networks-v294). It is the plan for `docs/handover-2026-12-06.md`, "What to do next", step 2. Line numbers are as of that commit and shift; Grep the names. Nothing below is built until the history says so.

BUILD BRIEF: `room calibrate`, a bench room lined up by the owner's two-spot calibration (networks-v295)

I checked this against dev at 6f27f0c. R2 (networks-v294) is committed there, so build on top of it; the next free release is networks-v295. Line numbers are as of that commit. Read-only work: I edited nothing.

## 1. Decision and why

**The mechanism: the "robust" design, with the "smallest" design's direct entry as a gated fallback.**

`room calibrate` (by 'hand', the default) works like this:
- It calls `HOST.room.calibrate('')` (shared.js:10805, exposed at :11732-11733).
- The bench's pretend hand (`drive`, bench.js:1183; `pre`, :1369) touches two floor spots, pointing straight down, and pulls the trigger on each.
- The press goes through the pointer code a hand uses:
  - on the Stories screen: home.src.js:290 for the ray, :183-187 and :301 for the press;
  - in a story: e5_xr.js:1242 for the ray, :486-487 and :539 for the press.
- Tip mode makes the press a `mark` hover (shared.js:8522, :11083). From there:
  - `press` (:8535) calls `mark` (:10993), which applies the 600 ms guard and `steady`, :10977;
  - `markAt` (:11003) then calls `setFrame(...,'marks')` (:11050);
  - `update` sets aligned (:10764-10768);
  - `presenceOut` (:9032, from :8841-8846) then carries a head, which `peer at` waits for (bench.js:1968).

`room calibrate by:'spots'` is the fallback:
- A new shell function, reachable only in this job's bench room, gives `markAt` the same two spots without the hand.
- In the plan it runs softly right after each hand step. It does nothing when the room is already lined up.
- If the hand path fails on the Quest, the circle steps still run, and the hand step's red result says why.

**What it tests:** the ray ring, `steady()`, the conversion to local-floor, `markAt`'s checks, `fitFrame`, the own-marks branch holding the frame (align (1), :10543-10557), `claimFloor` writing `rm`, presence with a head, then every circle step.

**What it does not test:**
- a person's hand: tremor, trigger bounce;
- the real tip height (FLOOR_TIP);
- whether local-floor is the real floor;
- the menu's Calibrate button, the guide's pages, Check;
- anchors made and found again;
- two headsets.

**Not chosen:**
- **Pressing the guide by ray** (the "faithful" design): no bench job has ever pressed the shell's menu on the Quest. It needs a new `menuPoint` aimed at a floating panel whose layout differs between limited and full menus. It is the likeliest first failure, and it would sit in front of everything else. It can come later as `by:'menu'`.
- **The "smallest" design alone:** it proves nothing of the hand path.
- **Faking the shared space** (test.mjs:735 `XR_SHARED`): it claims a device feature the Quest did not show, and it is not the owner's path.
- **A relay seed:** `rf.<id>` is adopted only for a matching device shared-space id (shared.js:10585-10613), and `rm` alone only turns `lineCase` to 'room'.

**Points the designs and checks disagreed on, checked in the code:**
- The case leaves 'first' as soon as the marks line the room up, not at a green check (lineCase :11464; allFirst's gate :8940).
- Room steps get a 20 s limit (bench.js:707), so calibrate needs its own entry.
- The relay's general field loop (relay/bench.mjs:72) checks `PAGE_CMDS.room` (:35) before `ROOM_DO`. A new field needs both. All three designs missed this.
- `log()` already adds `bench:1` (shared.js:168-171), so no hand-added field is needed.
- `roomState.places` counts only `PLC.list` (bench.js:1797), so an in-memory place needs its own field.
- `markAt` can refuse spot B and leave `R.calib` set (:11011-11022), and `align` then does nothing (:10538). Every path must cancel.
- `join()` always leaves first (:595), so `placeTake` never drops a bench `R.saved` under a held frame. That matters because `marksNow` (:10153) would throw on a null `R.saved`. The one exception is the tests' `places({reload})` (:11765).
- `aimQ` (bench.js:1212) is degenerate when pointing straight down, so use a fixed quaternion.
- The step body keeps running after a `race` time-out (bench.js:595-604), so it must use the step-token view (pattern at bench.js:1716).

## 2. The step

**Form:** `{cmd:'room', do:'calibrate', by?:'hand'|'spots' (default 'hand'), sec?:1-30 (default 10)}`. `sec` is the readiness wait.

**Order, in `calibrateStep(s, J)`, called from roomStep (bench.js:1818):**
1. **Token view:** `V` as at bench.js:1716. Every `until`, `frames`, `drive` and `headNow` gets `V`, so a timed-out body stops.
2. **Room:** require `J.room && allows(J.room) && HOST.collab.code === J.room && HOST.collab.welcomed`. Otherwise fail with "not welcomed in this job's bench room (joined X|none)". Require `HOST.session && HOST.renderer`, otherwise fail with "needs a headset session".
3. **Before:** record:
   - `was` `{rstate, src, aligned}`;
   - `space` `{features (up to 8 of [...HOST.session.enabledFeatures], or null), asked (features include 'shared'), id: !!R.sharedId, pose: !!R.sharedPose, ok: R.sharedOK, no: R.sharedNo, align: R.sharedAlign}`, read via `HOST.room.internals()`. This answers why there is no shared space.
   - `before`, the list of device handles (`handlesNow()`; null if the list cannot be read).
4. **Guide:** `if (J.guideWas === undefined) J.guideWas = HOST.collab.autoGuide();` then `HOST.collab.autoGuide(false)` (shared.js:14767; memory only, as the tests do, see :11444). Then `menuShut()`. This keeps the guide's opening by itself and the question by eye (`eyeShown` needs `GD.auto`, :7140) off the circles.
5. **Readiness:** wait up to `sec` for `lfOK && !HOST.busy && (aligned || state==='calibrate')`.
   - If aligned: return `{already: src, was, space, ...}`, ok.
   - If `lfOK` is still false: fail with "no floor pose: local-floor unreadable after N s".
   - In any other state: go on, with `was` recorded.
6. **Spots:**
   - Take the head from `headNow(V)` (:1211; position and yaw only, as `headOf` :1365). Map it into local-floor with `internals().lfi`.
   - The level forward is `f`; the right is `r = (-f.z, 0, f.x)`.
   - A = head + 1.5 f − 0.75 r; B = head + 1.5 f + 0.75 r. Both at y = 0.02 (shared.js FLOOR_TIP, :9432; write a comment saying so).
   - So the spots are 1.5 m apart, at one height, in front of the left eye, and the same physical spots in every job.
7. **by 'hand':**
   - If `internals().calib` is set, call `HOST.room.cancel()` first. Then `HOST.room.calibrate('')`. Require state 'mark-a', otherwise fail with "Calibrate did not start (state X)". Set `J.calib = true`.
   - `drive({hand:1, world:true, sec:3.6, fn, press:[{at:1.0,down:true},{at:1.15,down:false},{at:3.0,down:true},{at:3.15,down:false}]}, V, null, '')`.
   - What `fn(t,pos,q)` does:
     - local-floor point: 0.25 m above A down to A over 0-0.4 s, held at A until 1.4 s, slid to B by 2.2 s, then held at B;
     - `pos` = that point mapped through the **live** `internals().lf` each frame, so both marks are at FLOOR_TIP in the floor of the moment;
     - `q` = [-0.7071, 0, 0, 0.7071] (−Z turned to −Y);
     - for each press, it keeps the last values seen before it: `{kind, age}` of `HOST.collab.internals().hov.get(1)`, `lfOK`, `calib && calib.step`.
   - Then wait up to 3 s for `aligned && src==='marks'`. If it does not come, fail by state:
     - "spot A not taken (hover none|mark, age N ms, floor yes|no, step a; F frames, P presses)";
     - "spot B not taken: mark refused <why> (dh N)", using the shell's `mark refused` and `mark ignored` log lines;
     - "marks taken but not lined up in 3 s (rstate, src)".
8. **by 'spots':** `r = HOST.collab.bench.marks(A, B)`.
   - If `r.why`, fail with "the bench's spots refused: <why>".
   - If `r.already`, return already.
   - Otherwise wait up to 3 s for aligned.
9. **Accuracy:** from `internals().saved`, record `err` = [mm A, mm B], plus `dh` and `apart`.
10. **Head:** if the peer is open, wait up to 5 s for `PR.pres.head` with at least 7 numbers and under 2 s old. Record `head {seen, al, ms}`. If no head comes, fail with "lined up, but no head reached the room's second member in 5 s (al X)".
11. **Anchor window:** wait 2 s.
    - `new` = handles now minus `before`; `room` = `new` ∩ `HOST.room.handles()`.
    - If `room` is not empty: `HOST.anchor.drop(u)` each, then fail with "an anchor was made on the device (n), deleted again".
    - Any other new handle is recorded only, as `other`.
12. `menuShut()`.
13. `finally`: if `internals().calib` is set, call `HOST.room.cancel()`.

**Out** (`do` added as usual):
`{by, already?, was, space, spots:{a,b,apart}, presses:[...] (hand only), drive:{frames,pressed} (hand only), src, aligned, alignMs, err, dh, head, anchors:{listed, new, room, other}, guide:{was, now}, log, ms, state: roomState(V)}`.
`log` holds at most 12 lines since the step's start (calibrate, mark, mark refused, mark ignored, calibrate cancelled, floor spots, floor claimed, aligned, anchors made, no anchor, origin moved), each through `red()`.

**Time:** about 8 s on the Quest; 0 s when already lined up.

## 3. Edits, file by file

**shared.js** (shell file):

a. **`markAt`:** before :11040 add `const bn = benchIs(C.code);`.
   - :11040 becomes `if (!CAM.on && !bn) {…unshift; placesFit(P)}`. This closes a v293 hole: `placesFit` (:10203) can thin or drop the owner's places and delete their handles once the cap of 8 is passed.
   - :11042 becomes `if (!bn) storeSaved();`.
   - :11052 becomes `R.wantAnchors = bn ? null : true;`.

b. **`update`**, :10747: add `&& !benchIs(C.code)`. This is a second wall: no `HOST.anchor.keep` call in a bench room.

c. **`placeTake`**, :10174: `CAM.on || !C.code || benchIs(C.code) ? null : …`. This closes a v293 hole: a bench room adopts the owner's older calibration with no room; `placeUsed` (:10186-10191) renames it to the bench code; `storePlaces` then drops it from storage; and `benchForget` deletes its anchors.

d. **`storeSaved`**, :9403: add `&& !benchIs(S.code)`.

e. **`areaWrite`**, :11312: `if (!CAM.on && !benchIs(C.code))`. A worn headset adding an area in a bench room then writes no place.

f. **`benchHeld`**, :685-697: `if (R.saved && R.saved.code === code) out.push('saved');`.

g. **New `benchMarks(a, b)`**, next to `markAt`, about 20 lines:
   - Refuse unless all of these hold: `C.code && benchIs(C.code) && BN.code === C.code && HOST.bench && HOST.bench.allows && HOST.bench.allows(C.code)`; not `CAM.on`; `R.session`; `here()`.
   - If `R.frame && R.aligned`, return `{already: R.src}`.
   - If `!R.lfOK`, return `{why: 'no floor pose yet'}`.
   - Require a and b to be 3 finite numbers each, |x| < 20.
   - Then: if `R.calib`, call `cancel()`; `calibrate('')`; `markAt(a, {by:'bench'})`; if still `R.calib`, `markAt(b, {by:'bench'})`.
   - If `R.calib` is still set: remember the state, `cancel()`, return `{why: 'spots refused (state)'}`.
   - Otherwise return `{src: R.src}`.
   - Expose it as `marks: (a, b) => benchMarks(a, b)` in `HOST.collab.bench` (:14575).

No `FORMAT` bump, since `rm` keeps its shape. `state()`, the shared story hooks, the engine parts and home.js are all untouched, so no story is rebuilt.

**bench.js** (shell module, in MODS_FP):
- `case 'calibrate'` in roomStep, plus `calibrateStep` after `menuShut` (:1817). About 120 lines.
- `limitOf` (:707): `do==='calibrate' ? num(s.sec,10,1,30)*1000+45000`.
- `handlesNow()` helper. In roomStep and peerStep, add at the top: `if (J.pa0 === undefined) J.pa0 = handlesNow();`.
- `roomState` (:1793):
  - `saved`: '' (none), 'bench' (`R.saved.code === code`) or 'other';
  - `anchors`: the handles now not in `J.pa0`; null when either list cannot be read;
  - the log filter (:1799) gains `calibrate|mark|floor|origin`.
- Per-step `finally` (:662): `if (J.calib) { J.calib = false; G(() => { if (HOST.room.internals().calib) HOST.room.cancel(); }); }`.
- Job `finally` (:670-681):
  - `if (J.guideWas !== undefined) G(() => HOST.collab.autoGuide(J.guideWas));`
  - after `roomDrop`, push `'anchors'` onto `held` when handles not in `J.pa0` (and not `HOST.anchor.state().uuid`) remain.

**relay/bench.mjs** (not a shell file):
- :35 `room` gains `'by'`.
- :39 `ROOM_DO.calibrate = ['by','sec']`.
- In `case 'room'`, add the checks "`by`: hand or spots" and "`sec`: 1 to 30" for calibrate.
- :41 `ROOM_FIELDS` gains `'saved','anchors'`.

**tools/bench/bench.mjs** `roomLine` (:119-125):
- head line: by, already, `was` rstate, lined up in N ms, spots off a/b mm, head yes/no, new anchors;
- state line: saved, anchors.

**Releases:**
- `sw.js` VERSION becomes `networks-v295`.
- Run `node tools/release.mjs`: it restamps index.html, version.json and MODS_FP for bench.js.
- Rewrite `whatsnew.json` by hand.
- The builder commits by explicit paths. It runs no bench command and does no push.

**Docs owed:**
- SPEC 32.10 plus the one-line edits in section 5;
- docs/agents/shared-rooms.md (a bench room's calibration is memory only), then `node tools/docs/toc.mjs`;
- docs/history.md;
- CLAUDE.md's "no circle yet" lines and handover open point 2, after the Quest run.

## 4. bench/plans/rooms.json

Edit by label: the numbers below are 6f27f0c's per-job numbers, and they shift.

**Job 1:**
- Step 8, the check after the first join: add `"saved":""` (hard). It proves `placeTake` took nothing.
- After step 13, the `wait welcomed` after "join again from the Stories screen":
  - N1 `{room calibrate, soft}`, label "the owner's two spots, touched by the pretend hand (SPEC 32.10)";
  - N2 `{room calibrate, by:'spots', soft}`, label "the bench's spots, if the hand did not line it up".
- Step 14 (wait aligned): `sec` 30 becomes 10; label "lined up from the spots".
- After step 14:
  - N3 `{room check, soft, want:{rstate:'marks', src:'marks', aligned:true, saved:'bench', places:0, anchors:0, kept:false, listed:false, marker:false}}`;
  - N4 `{pic, w:640, soft}`, "the orange crosses on the floor" (occl is off in `with`).
- Before step 22 (peer at all a1): N5 `{room calibrate, by:'spots', soft}`, "still lined up". If a desk reset dropped the frame (`originMoved`, :9718-9738), this lines it up again, and its `was` shows the loss.
- Step 26 (hard) is unchanged.

**Job 2** (R2's steps 2 and 11 are already in the file):
- After step 5 (peer again): N6 calibrate (hand, soft) and N7 calibrate by spots (soft). The reload kept no frame and no anchors.
- Step 6 (wait aligned): `sec` 10.
- After step 6: N8, the same check as N3.
- Step 7 `{away:true, mine:''}` still holds: there is no circle, and the marker keeps the arc off (index.html:6463).
- After step 24 (the second room's wait welcomed): N9 calibrate (hand, soft) and N10 by spots (soft). These run inside airports, through e5_xr.
- Step 25: `sec` 10.
- Step 26's label: "the first headset's All arc, by itself, once lined up". It no longer waits for the guide (`GD.auto` is off, and the case is 'check').

Job 1 grows to 33 steps and 4 pictures; job 2 to 37 steps and 3 pictures. Every new step is soft for the first Quest run; harden them after one passing run (the owner's call). Rewrite SPEC 32.7's numbered list, including its line "If the Quest does not align...".

## 5. tools/bench/SPEC.md: the new subsection

**32.10 Calibration on the bench (v295).** A lone Quest in a fresh relay room never lines up by itself. It has no shared space, so it waits in the room phase *calibrate*, and its presence carries no head. `room calibrate` does the owner's two-spot calibration for it.

With `by: 'hand'` (the default) the step starts `HOST.room.calibrate('')`. The pretend hand (section 7) then touches two spots on the floor and pulls the trigger on each. It goes through the same pointer code a hand uses, the Stories screen's or the story's. The shell takes each press as a mark (`ray`, `mark`, `steady`), and `markAt` lines the room up from the two spots (`src: 'marks'`).

With `by: 'spots'` the page's `HOST.collab.bench.marks(a, b)` hands `markAt` the same two spots without the hand. It answers only in the job's own bench room while bench mode allows it (`HOST.bench.allows`). Both do nothing when the room is lined up already (`already`: its source).

The spots lie 1.5 m ahead of where the headset lies and 0.75 m to each side of its heading (pitch and roll left out, as in `headOf`). Both are 2 cm over its local floor (`FLOOR_TIP`). The hand points straight down and follows the floor's pose every frame. It holds each spot 0.6 s before the press, and the two presses are 2 s apart.

A bench calibration lives in memory only:
- `markAt` puts no place in the list and runs no `placesFit`, so the owner's places and anchors are never thinned.
- `storeSaved` keeps no bench place.
- No anchor is asked for (`wantAnchors` stays off, and `update` asks for none in a bench room).
- `placeTake` gives a bench room no place, not even an older calibration with no room.
- Adding an area writes no place.
- The place (`R.saved`) goes when the room is left; `benchHeld` names it `saved` while it stays.
- The room key `rm` is written on the relay, as for any calibration, and goes with the room.

The step turns the guide's opening by itself off for the rest of the job (`HOST.collab.autoGuide(false)`, as the tests do). The job's end puts it back. A calibration a step leaves unfinished (a time-out, a stop) is cancelled as the step ends, so the trigger never keeps taking marks.

The record: `was` (the phase before), `space` (the session's features, and whether a shared space was asked for, given, posed and usable), `spots`, `presses` (what the ray pointed at before each press, the floor, the step), `src`, `alignMs`, `err` (mm between each spot and the mark taken), `head` (the second member heard a head), `anchors` (the device's saved anchors added: none allowed), `guide` and `state`. A failure names its stage: the room, the floor, the start, spot A, spot B with the shell's reason, the frame, the head, an anchor.

It cannot show a person's hand, the real tip height, whether local-floor is the floor, the guide's pages and Check, anchors kept and found again, or two headsets on the same spots. A bench copy left for a code the relay later gives to an ordinary room would make that room's calibration memory-only too; the boot's sweep forgets such copies.

**Other edits:**
- 32.3: one sentence pointing to 32.10.
- 32.4: a `room calibrate` row.
- 32.4.2: `saved` ('', 'bench', 'other') and `anchors` (number, or null).
- 32.6: the `by` and `sec` refusals.
- 32.8: the tests below.
- 32.9: "whether a lone Quest aligns by itself" becomes "recorded in `was` and `space`".
- Section 7: "the pretend hand also takes the shell's calibration marks".

## 6. Tests

`tools/bench/test.mjs --only rooms`:
- **The rooms context:** drop `shared: true` from P0 (:769) and remove `XR_SHARED` (:735-745). The pretend Quest then stays in 'calibrate', as the real one did. Update the comments at :727-733 and :816-818.
- **New `XR_ANCHORS` init script** (a `page()` option, after FAKE):
  - `frame.createAnchor` and `XRRigidTransform`;
  - anchors with `requestPersistentHandle`;
  - `session.persistentAnchors` (seeded from a test key);
  - `deletePersistentAnchor`;
  - `restorePersistentAnchor` that rejects;
  - counters in `window.__anchors`.
- **Seed in P0 before it closes:** `roomFrames` with three owner places (codes QQA, QQB, QQC; two anchors each; one with `yb`) and one place with no code and two anchors. That is 8 handles, the cap. List those handles in the fake.
- **Assertions:**
  - The shipped plan: every hard step ok, including step 8's `saved:''`.
  - Every hand `calibrate` ok, by hand: `was.rstate` 'calibrate', src 'marks', `err` ≤ 10 mm (headless only), head seen, `anchors.new` 0. Every `by:'spots'` step has `already:'marks'`.
  - The N3 and N8 checks ok.
  - Every soft circle step ok (peer at, wait story and cards, the checks after them), including job 2's arc (steps 26-27). Any other soft failure is listed, as today.
  - The R2 assertion (:819, `[1, 10].map(k => st(j2, k))`) finds its steps by label; the inserted steps shift step 11.
  - `__anchors.created === 0`, and no seeded handle deleted.
  - The seeded `roomFrames` equal after both jobs, compared parsed (places' code, pair, anchors, a, b), not as bytes: `storePlaces` re-sorts.
  - The place with no code is still stored, and `R.saved` was null right after each join.
  - Control: `HOST.anchor.keep(window.__fp.frame(), …)` called once by the test raises the count to 1, then `drop` deletes it. This proves the counter is live.
  - A short plan: make, join, `calibrate by:'spots'`, check, leave, clean. Ok, src 'marks', `held` [].
  - `HOST.collab.bench.marks(...)` refused with a `why` outside a job and in the ordinary room joined mid-job.

`relay/test.mjs --bench`:
- the shipped plan accepted;
- refused: `by:'menu'`, `sec: 99`, the field `guide`, `saved:{}` in a check.

Before `main` moves (shared.js changed), run once:
- `node tools/collab.mjs --calib` and `--places`: an ordinary room still saves its place and its two anchors;
- smoke as always.

**The builder's checks:**
- `node --check shared.js bench.js relay/bench.mjs tools/bench/bench.mjs`
- `node tools/release.mjs --check`
- `node relay/test.mjs --bench`
- `node tools/bench/test.mjs --only rooms` (once)
- `node tools/collab.mjs --calib` (once)

How "never a place or anchor, nothing kept" is proved:
- On the Quest: `saved:'bench'` with `places:0` and `anchors:0` while lined up; `anchors.new` 0 in every calibrate step; `room clean` (`benchHeld`: `saved`, `places`); `roomEnd.held` empty, with no 'anchors'.
- Headless: the creation counter, the parsed `roomFrames`, the handles left alone.

## 7. What the Quest run should show

**Job 1:**
- Step 8 ok with `saved ''`.
- N1:
  - `was.rstate` 'calibrate';
  - `space`: does `features` include 'shared', and was it refused (`no`)? This answers the shared-space question;
  - `presses[0]` `{kind 'mark', age < 50 ms, floor yes, step 'a'}`, `presses[1]` step 'b';
  - about 430 frames, 2 presses;
  - src 'marks', `alignMs` under 100, `err` a few mm, `dh` 0, head seen within a fraction of a second with `al` 'marks', `anchors.new` 0;
  - log: calibrate, mark ×2, floor spots, floor claimed, aligned.
- N2: `already 'marks'`. Step 14: 0 ms. N3 ok. N4: the orange crosses ahead on the floor.
- Step 15 writes the hello circle at the head; 16-17 hand over to hello in the same session (R2's check); 19-21 walking out; N5 already; 22-24 the All stories cards; 26 ok; keep; reload.

**Job 2:**
- R2's steps 1-4; peer again; N6 lines up again; N7 already; step 6 in 0 ms; N8 ok; step 7 ok.
- 9-12 the All stories circle with the home's own cards (R2's step 11); 13-16 the airports circle.
- Leave, clean, open airports, the second room; N9 inside airports; 26 the first headset's arc by itself; 27 allHere; 28-30 the arc becomes hello; leave; clean.
- `roomEnd.held` [].

**If it fails, look first at N1's `presses` and `log`:**
- Hover 'none' means the pretend ray did not reach `ray()` (pointer code, overlay hidden).
- A 'mark' hover with no `mark` log line means the press was lost (wantPress, `trigOnly`).
- `mark refused` gives the shell's reason.
- Then N2: if the spots line the room up, `markAt` and the frame work on the device, and only the hand path is at fault.
- Then the first `peer at` error. Then `space`.

## 8. Risks, open questions, size

**Risks:**
- The hand's press on the Quest is untried. The spots fallback covers the circle steps.
- A desk reset with no anchors drops the frame (:9732-9736). N5 and `was` show and repair it.
- If `persistentAnchors` cannot be read, `anchors` is null: N3 and N8 go red softly, and the job goes on.
- A Quest that does have a shared space gives `already 'shared'`, which counts as a pass.
- The "Getting around" card may show in pictures once lined up (`welCan`, :7366-7379).
- The guide's flow and Check are no longer exercised on the bench; the guide's opening is off by choice.

**Open questions for the owner:**
1. Keep the `by:'spots'` fallback? It is a shell function only bench mode can reach.
2. Harden the calibrate and circle steps after one passing Quest run?

**Size:** about 330 lines:

| File | Lines |
| --- | --- |
| bench.js | about 130 |
| shared.js | about 30 |
| relay/bench.mjs | about 6 |
| tools/bench/bench.mjs | about 6 |
| rooms.json | +10 steps, 5 edits |
| SPEC.md | about 45 new, 15 edited |
| test.mjs | about 90 |
| relay/test.mjs | about 6 |

Plus the release files. One Opus builder, then one Sonnet review and one fix round. Push only once the headset is idle, then run `node tools/bench/bench.mjs run rooms` (the main conversation does this).