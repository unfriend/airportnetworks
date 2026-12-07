# The headset's Stories screen with no story: the judged plan

A record of 2 December 2026 (`docs/history/sessions/session-2026-12-02.md`, part 2; `docs/packages-migration.md`, "(c)"). An Opus judge checked two independent designs against the code and wrote this plan; release networks-v267 was built from it (design A, a hidden package of the shell's own, `packages/landing/`). Its section 2 holds the file-and-line facts it rests on. Line numbers are those of release networks-v266.

JUDGEMENT: the headset Stories screen with no story loaded (networks-v267)

1. VERDICT
- Build Design A now, as one release (v267): a hidden package of the shell's own, packages/landing/. It is built from the same tools/engine parts as all 25 stories, and Enter VR or AR from the start page opens it instead of airports.
- Why A:
  - It reuses the cards, rays, presses, placement, anchor, menu and Experiments code word for word. A fix to tools/engine reaches it through node tools/engine/all.mjs, like every story.
  - It changes no story, no shared.js and no FORMAT.
  - Frame time is the same as today's cards.
  - `needs` and the package fingerprint keep the shell and the landing from mixing versions.
  - About a third of B's cost, with one headset round.
- Leave Design B for later, with the shared-library and airports rewrite ((b) in docs/packages-migration.md). That covers the shell's own XR loop, the shared.js "menu with no story" audit (29 curKey and 16 HOST.cur uses), removing the stories' copies, the studio's hand copy and the rebuild of 25 packages. Its slice 2 carries most of the risk and does nothing visible for the owner.
- Take three things from B into A's plan:
  - Hidden-key filters wherever hidden packages are listed.
  - The failed-landing fallback that keeps the session alive.
  - Write down B's HOST.stage() idea as the later path.
- Fix four gaps in A (in section 3): the reload-restore of `landing`, ending the session while the landing still loads, check.mjs --load against the start guard, and placing the leave hook in openPicker.

2. CLAIMS CHECKED (file:line, who was right)
- The start page's Enter VR or AR starts the first story.
  - index.html 6130-6194 (HOST.bare): it makes the renderer, makes the controllers before setSession (v220), sets HOST.landingVR (false in a room), runs the loading loop, then calls HOST.start(first()).
  - failed() ends the session (6179-6187).
  - Both A and B are right. The line numbers sit about 5 lower than they said.
- Who owns the XR frame loop.
  - Today it is the story: xrSetup (e5_xr.js 853), and xrBegin/xrUpdate run inside the story's loop.
  - The shell has its own loop only for the loading scene: HOST.loading at index.html 3390, and teardown at 3820 gives it the loop.
  - shared.js runs a second, separate session.requestAnimationFrame for its menu tick (shared.js 11527-11537).
  - The bench and settle seam is inside makeRenderer's setAnimationLoop wrapper (index.html 921-926).
  - B is right on all three.
- What xrLandingSetup needs from a story (e6_panels.js 235-325): GL.rig, XR.land, XR.panels, XR.panelMeshes, makePanel/panelTick (the story's XR.landN and GL.renderer), XR_HERE, XR.inStory, xrCards(), HOST.menu, HOST.anchor, and HOST.go.
  - An empty package that pastes e5/e6 has all of this. A is right.
  - B is right that a shell copy would need stand-ins for XR and GL.
- The opening of the cards.
  - e5_xr.js 745-748: fromStart = (HOST.picking || HOST.landingVR) && !XR.inRoom, which then sets XR.stories true and XR.inStory false.
  - xrEnterScene first sets XR.stories false (730).
  - xrFreshStart sets it true outside a room (791-803).
  - xrPosed is a per-story hook called every frame from xrBegin (598, default at 622-624).
  - The bench's openStory calls showStory() (bench.js 815), which forces XR.stories false. So A's xrPosed hook is needed for the bench's `open landing`.
  - A is right.
- How HOST.start behaves in a session (index.html 3841-3878).
  - Resume when curKey === key && cur (3853): today airports' own card on airports' screen does not reload.
  - newer() and the load-failure path call HOST.bare.failed when !cur && session (3855, 3869).
  - HOST.run calls teardown, which takes inputs and xrPose from the old story (3807-3810) and clears the controller groups with g.clear() (3822). The factory's initEnd then calls xrAdopt when HOST.session is set (template e7_app.js 110, hello e7 133).
  - Both were right. B was right to say the shell must hang nothing on the controller groups.
- Hidden packages.
  - scan.mjs 67 accepts list "hidden".
  - index.html: the entry keeps list hidden (3177); HOST.packages.hidden() (3251); HOST.meta finds them through packages.get (3838); boot puts hidden keys among the address keys (6312); developer mode shows hidden cards (5320).
  - A's claim that "hidden packages already exist" holds for the mechanism only. packages/index.json has none today: 15 stories, 10 experiments.
  - The pkgMains signature leaves hidden ones out (3235).
  - sw.js: listedPkgs(j, hidden) already takes a hidden flag (sw.js 22). takeMains calls it without the flag (100), so install would not take the landing. A is right that sw.js needs a change.
- How a station's story key is published.
  - A device's curKey is never a room key. It appears only in log('attach') (shared.js 3170) and the live-sound claim key (13886, 13990).
  - The station picker is addable() = HOST.stories() + STORY_EXTRA (shared.js 3053-3057). HOST.stories() is list plus experiments, not hidden (index.html 3836).
  - storyApp() is null for a key outside HOST.stories() (shared.js 5333-5336), so the landing gets no Story tab.
  - A is right.
- What release.mjs does with a page that is not a story.
  - version.json "stories" holds only STORY_EXTRA (today only the studio). "packages" holds only the keys in packages/order.json (release.mjs 59-111).
  - So a hidden landing is not in version.json. HOST.live.allowed('landing') returns true because it has no entry (index.html 5255-5259).
  - The gate is the index entry's needs, which sets m.refused when needs > HOST.shell.n (index.html 3173, 3184).
  - A never said this. Its "HOST.live.allowed" test in useLand is therefore a no-op, and the guard that matters is !meta.refused. It holds.
- Packages using the engine parts.
  - 25 of 25 packages (airports, proteins and spatial too) have src/build.mjs with //#use. The AGENTS.md table calling three of them "hand-written" is out of date.
  - The studio does not use //#use: tools/studio/engine/e9_panels.js 376-431 is a hand copy of xrLandingSetup, xrLandingCards and drawLandCard.
  - B is right on both counts. The brief's "26" is wrong.
- ships.js 303-306 and occlusion.js 235 find their scene only through HOST.cur.collab.scene(). B is right, and this is why a storyless shell layer drags in ships, occlusion and the menu.
- The bench.
  - #benchEnter clicks #btnVR/#btnAR on the page (bench.js 1704-1718), so it goes through HOST.bare. A is right.
  - where() reports mode 'stories' from XR.on && XR.stories (bench.js 555-559). A is right.
- check.mjs --load "plays a moment, opens explore mode" (check.mjs 1-8). A pinned landing (enterExplore does nothing) and a v267 start guard both work against it. A only half-noted this: see the plan.

3. THE PLAN

Architecture: as A.
- packages/landing/: list "hidden", needs 267, built from tools/packages/template.
- One empty set `blank`, one chapter, APP.playing pinned false, and an xrPosed hook that keeps the cards up outside a room.
- The shell uses it only for a headset session entered from the start page outside a room.
- Inside a story, the Stories button keeps the story's own screen, so Resume and "Back to the story" work as today.
- Later: B's shell-owned layer replaces the landing when the shared library comes.

File by file:
- packages/landing/
  - story.json: { key "landing", api 1, title "Stories", kick "Network stories", col, desc, list "hidden", loading "Opening the stories", thing "stories", needs 267 }.
  - README.md.
  - src/build.mjs: the template's, with SET_FILES ['blank'].
  - src/sets/blank.js.
  - src/engine/e1..e7.js: template copies with A's edits:
    - e3: CH with one chapter 0-600 s and buildStory "Choose a story".
    - e4: SCENES and TABS.
    - e5: xrPosed: `if (!XR.stories && !xrRoomOnly() && !xrAway()) { XR.stories = true; XR.inStory = false; }`, and xrStars, not ~2.
    - e7: APP with `playing` pinned false, seek/togglePlay/enterExplore as no-ops, enterStory(t) forced to 0.
  - main.js (built), then packages/index.json (scan).
- index.html, HOST.bare:
  - const LAND = 'landing'.
  - useLand(): meta exists, is not refused, and HOST.collab is not joined.
  - enter() starts LAND, else first().
  - failed(meta): when meta.key === LAND and the session is alive and first() exists, call HOST.start(first()) and keep the session (the loading card stays). Otherwise end it as today.
  - New leave(): when curKey === LAND, !HOST.session and !HOST.busy:
    - teardown(), renderer.setAnimationLoop(null).
    - curKey '', inputs [], xrPose null, landingVR false.
    - #loading gone, the #picker .card.here marks cleared, HOST.chrome(true), HOST.setUrl(true).
    - offer().
    - Export it.
- index.html, HOST.openPicker: put the leave call FIRST, before its `if (!pk.hidden) return`: `if (HOST.curKey === 'landing' && !HOST.session) setTimeout(() => HOST.bare.leave(), 0);`.
- The session ending while the landing still loads (a gap in A): the bare session's 'end' listener sets a flag. Then in HOST.start, after this.run(...), `if (meta.key === LAND && !this.session) setTimeout(() => this.bare.leave(), 0)`.
- index.html, HOST.start: `if (meta.key === 'landing' && !this.session) { this.openPicker(); return; }`. The landing is never a page story. The bench's in-session `open landing` still works.
- index.html, boot:
  - Leave 'landing' out of `keys` (6312), so #landing shows the start page.
  - A gap in A: a restore with back.key === 'landing' (HOST.live.restoring after a reload) counts as no back: the start page.
- index.html, HOST.cards (5320): filter `landing` out of developer mode's hidden cards.
- index.html, pkgMains signature (3235): include m.key === 'landing'.
- sw.js:
  - takeMains (100): listedPkgs(j, true).filter(m => m.list !== 'hidden' || m.key === 'landing').
  - VERSION = 'networks-v267'.
  - SHELL unchanged. relay/server.mjs APP_FILES unchanged: package files are their own.
- tools/smoke.mjs: the 'start page headset' block (1410-1458), as listed in section 4.
- Docs:
  - shell.md "The start screen and the address", packages.md, tools/packages/SPEC.md (a hidden package of the shell's own, taken at install), testing.md, layout.md.
  - AGENTS.md: a table row for landing, and the three "hand-written" rows corrected to built.
  - packages-migration.md (c): step 1 done, the shell-owned layer left with (b).
  - history.md, README.txt (one line).
  - Then node tools/docs/toc.mjs.

Compatibility and versions:
- A v266 or older shell with the new index: landing needs 267, so the entry is refused (m.refused). The old shell never offers it anyway (it starts first()), and it is hidden.
- A v267 shell whose cached index or package has no landing (offline, never fetched): useLand() is false, so first(), today's path.
- A v267 shell where the landing fails to load: failed() falls back to first() inside the session.
- A changed landing: its fingerprint in packages/index.json, swapped at a quiet moment through HOST.swap/xrAdopt like any story, and taken at install through takeMains.
- Stories are unchanged in both directions.

Shared rooms:
- No FORMAT change.
- In a room, HOST.bare keeps first() with landingVR false (the stations).
- A room joined while on the landing (from the menu's Shared tab):
  - xrRoomOnly/xrAway hide it. The xrPosed hook is guarded and does not force the cards.
  - Walking into a circle goes through goTo, and that story adopts.
  - The All stories circle's cards are drawn by the landing (xrCards). A press there goes through HOST.start and allPick.
- The landing is never a station story: it is not in HOST.stories().
- Untested in a room. Say so.

What the person sees:
- From the start page:
  - Enter VR/AR, the loading card ("Opening the stories"): the landing is about 0.2 MB against airports' 0.8 MB and builds no set, so it should be shorter than today (untested on the Quest).
  - Then the same arch of cards and header, with no "Back to the story", every card saying Start, stars in VR, see-through in AR.
- When a card is pressed:
  - HOST.go, then the loading card, then the story adopts the session at the landing's place (xrPose from teardown) and plays.
  - The first card (airports) now loads where it used to resume instantly. The wait moved; the total is the same or less.
- Inside a story, the Stories button opens that story's own screen, as today.
- On the way back:
  - Exit from the landing: xrEnded, openPicker, leave, the v219 start page with no story, and Enter VR offered again.
  - Exit from a story: as today (the story stays behind the picker).

4. BUILDER'S BRIEF (one Opus builder, in order; no rm, temporary files in the scratchpad; end the commit as your session's attribution says)
- T1. The package.
  - Copy tools/packages/template into packages/landing/src and write story.json without needs for now, plus blank.js and the e3/e4/e5/e7 edits above.
  - Run node packages/landing/src/build.mjs and node tools/packages/scan.mjs.
  - Accept:
    - node --check packages/landing/main.js.
    - node tools/packages/check.mjs packages/landing (static) has no FAIL.
    - Under v266, --load (one run) may fail at its explore step: note it, do not change the landing for it.
- T2. Checkpoint commit and push to dev (package only), so the headset can measure at once (section 5, run 1).
- T3. HOST.bare.
  - In index.html: LAND, useLand, enter, failed fallback, leave and export.
  - Accept: a headless pretend-Quest run gives curKey 'landing', XR.stories true, XR.inStory false.
- T4. HOST.start's page guard and the "ended while loading" leave; openPicker's leave hook first; boot's keys and restore; HOST.cards filter; pkgMains.
  - Accept:
    - #landing on a page gives the start page with no story and no page error.
    - Developer mode's cards have no landing.
- T5. sw.js takeMains plus VERSION networks-v267; story.json "needs": 267; rescan.
- T6. The smoke 'start page headset' block. Keep the existing controller check, now on the landing, and add:
  - (a) Success: curKey 'landing', XR.on, XR.stories, !XR.inStory, the trigger heard, the controllers' src set.
  - (b) A card press through peek('XR.land[1].regions') (id 'card').
    - Expect airports with the same HOST.session object, XR.on, XR.inStory true, the controllers kept.
    - xrPose rp of the landing equals airports' rig within 1e-6.
  - (c) The session ended on the landing.
    - Expect curKey '', !HOST.cur, HOST.picking, #btnVR shown, #loading.gone, address #stories, no errors.
    - Screenshot at 640x400 against a fresh start page.
  - (d) Only packages/landing/main.js* aborted: the first story on its Stories screen, session alive.
  - (e) Every main.js aborted: the session ends as today (the existing check).
  - (f) The session ended while the landing is still loading (delay its route): the start page, no story.
  - (g) #landing on a page: the start page.
  - Update the block's --list text.
- T7. Docs as listed; node tools/docs/toc.mjs; whatsnew.json for networks-v267 (new / test / untested); node tools/release.mjs.
- Cheap checks:
  - node --check on index.html's script extract, sw.js and tools/smoke.mjs.
  - node tools/engine/all.mjs --check, which now also checks landing. No engine change, so no rebuild of others and no studio build.
  - node tools/packages/scan.mjs --check, node tools/release.mjs --check, node tools/docs/toc.mjs --check, node relay/test.mjs.
- Smoke blocks, one run each (by id; smoke.mjs takes --block <id>, smoke-all.mjs takes --blocks <id,id>, never the bare switch):
  - start page headset, headset, eye lock, away idle, controllers after standby, bench, take all, packages order, developer mode.
- Before main:
  - The whole smoke test.
  - node tools/live.mjs (HOST.start touched).
  - git worktree add /tmp/old ffdf5b8 && node tools/update.mjs /tmp/old . (sw.js changed; the landing's main.js taken at install).
  - collab.mjs is not needed (no shared.js, hook or state change).
- Then one Sonnet review round and one fix round. Push v267 to dev only after that (CLAUDE.md).

5. HEADSET CHECKS (Quest 3, bench)
- Run 1, after T2, on v266. A plan:
  - `open landing` (in a session).
  - 4 pictures straight ahead (VR, then AR).
  - `measure` 10 s.
  - `open airports` with its Stories screen opened by a script (XR.stories = true, XR.inStory = false), then measure 10 s.
  - adb vrapi GPU-busy rows for both.
  - Proof:
    - The landing's frame time at or below airports' Stories screen.
    - No frame over 8.33 ms after the first-draw second.
    - The cards drawn at most two a frame (landN).
  - Then `open hello`: the session is kept and the cards close.
- Run 2, after the v267 push. Wait until status shows the headset asking again; check bench mode's phase; queue behind the automatic plan.
  - The bench page on the start page; the adb helper presses #benchEnter (this goes through HOST.bare).
  - Proof:
    - The report shows story 'landing', mode 'stories'.
    - The time from press to first card under v266's airports path (job times and the 'xr session' log line).
    - Pictures of the arch.
    - `open airports` keeps the session.
    - Ending the session gives status with no story.
  - Pictures are the left eye straight ahead only. The arch's ends and anything up or behind are checked headless only; say so.
- Untested until the owner wears it:
  - The trigger and pinch on a card.
  - The stick-click menu (Settings, Anchor, Recenter, Exit) on the landing.
  - Experiments and back.
  - Headset off for more than 3 s (a new wearer).
  - Placement and comfort the same as before.
  - Exit back to the start page.
  - A room joined from the landing.
  - The sound of the hover ticks: unheard.

6. RISKS AND GUARDS
- curKey going from 'landing' back to '' is a new transition. Guards:
  - teardown already detaches collab, occlusion, ships, flight, live and the recorded listeners.
  - The reviewer sweeps curKey and cur in notes.js, perfrun.js and bench.js.
  - Smoke (c) and (f) check console errors and the screenshot.
- A reload restoring 'landing' onto a page. Guard: boot treats it as the start page, and HOST.start refuses it with no session.
- The session ending while the landing loads. Guard: the leave after run, and smoke (f).
- The pinned APP fights a shared part that sets playing. Guard: the getter ignores writes. The frame never reaches T_END, so neither HOST.ended nor Repeat fires. The template's tests are the check.
- The xrPosed forcing fights xrCards, xrFreshStart or the in-room xrLandingClose (e5 595-596). Guards: !xrRoomOnly() && !xrAway(); the room path keeps first().
- Version mixing. Guards: needs 267 (index refusal); useLand checks meta.refused; a missing or failed landing falls back to first().
- Offline with no landing cached. Guards: takeMains takes it at install; the fallback to first().
- Hidden-package listings showing the landing. Guards: the developer-mode filter; boot keys; reviewer sweeps bench.js 468/572, perfrun and notes lists of packages.all().
- The first card is no longer instant. This is visible, and it goes in whatsnew "test".
- check.mjs --load cannot open the landing under v267. Guard: use the static check plus the smoke block, and say so in the package README.
- Drift from the stories' headset code. Guard: the same //#use parts; all.mjs builds and --checks it with every story.
- What it does not achieve (say it to the owner):
  - The shell still does not own the headset layer.
  - Each story keeps its own Stories screen.
  - A room still starts the first story.
  - The true "independent Stories screen" (B's architecture, with B's HOST.stage() for the menu, ships and occlusion) stays as (c) step 2, with the shared library and airports rewrite.
