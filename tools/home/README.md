# tools/home: the shell's own headset Stories screen (home.js)

`home.js` (at the app's root) is built here: `node tools/home/build.mjs` (`--check` exits 1 when it is out of date). It is
a shell file, loaded by `index.html` as `<script src="home.js?v=<fingerprint>">` after `shared.js` and stamped by
`tools/release.mjs`; a change to it, or to an engine part it pastes, is a release (bump `VERSION` in `sw.js`).

- `e5.js`, `e6.js`: the `//#use` lines of the shared engine parts it pastes (`tools/engine/e5_xr.js`, `e6_panels.js`): the
  panel kit and the cards' drawing, the same text every story pastes. `tools/engine/all.mjs` rebuilds it after a part.
- `home.src.js`: the home's own code, `HOST.home` (the bare loop, the rays, the hand-over, the listeners; since v270 the
  hosted mode: a story's Stories button shows these cards in its own frame, `hosted(hook)` from the story's `xrBegin`,
  `detach()` from `HOST.teardown`, the cards kept for the session; `docs/stories-screen/plan-slice2.md` 4.0). Since v271
  the closed cards are also drawn and sent to the graphics chip in the background, one step every few frames (`warmTick`, paced
  by `WARM`, measured on the Quest; `HOST.home.warm = false` switches it off, `state().warm` says how far it is), so the
  first opening in a session that began inside a story, or after a story of the other set, has nothing left to draw.
  Since v272 a held trigger, grip or pinch holds it back for at most `WARM.hold` (5 s) of one unbroken hold on that hand
  (`handsBusy`: an unworn Quest's hand read a pinch for good); `HOST.home.warmHold` reads and sets that limit in ms.
  Since v273 a card's third warming step, after its upload, has the story's render draw it once, unseen (opacity 0, put
  back the next frame: `unprime`), so a fresh page's first opening has no texture new to the graphics chip
  (`state().warm.used`, `primes`); and a card whose light alone changed (a ray on it) is sent as its outline's bands
  (`P.hb`, the pasted `panelSend` and `panelPatch`), not whole (`docs/agents/shell.md`, "The opening's second frame").
  Since 18 December 2026 `HOST.home.empty(true)`, while bare, draws nothing of the Stories screen and no stars until the
  next story, a new bare entry or a wearer's trigger: the bench's idle page after `toBare` (`tools/bench/SPEC.md` 48); a
  trigger at the shell's own thing there (the menu, a calibration's mark) is pressed as ever, the cards back after it (48.10).
- `build.mjs`: the stand-ins the pasted parts expect of a story (`XR`, `GL`, `XR_HERE`), then the parts, then
  `home.src.js`, in one function.

What it does and how the shell uses it: `docs/agents/shell.md`, `docs/stories-screen/plan-step2.md` and `plan-slice2.md`.
