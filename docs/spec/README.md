# The spec

What the app must stay while three.js moves under it (plan row TJ, the owner's decisions of 14 December 2026: two
stages, onto r187 keeping ours, then its features one by one; the spec as a test, the move in place, the rest cleaned
up after). It is four things, because a spec in prose alone would keep what the tests already hold and quietly lose
the faults that only a headset showed.

| Part | What it is | Runs | Pass mark |
| --- | --- | --- | --- |
| The contract test | `node tools/spec/contract.mjs`: the names the stories and tools rely on, checked on the page as served | before every three.js step, and before every shell release on `dev` (about 7 s here; when the page or a story does not start, a plain line within about 30 s) | `all kept` |
| The keep list | `docs/spec/keep.md`: 44 behaviours learned the hard way, each with its fix's `file:line` and the test that pins it; 14 not fully pinned | read before touching the code a row names; its tests run before `main` moves | each row's test green; a row's code changed only as its last column allows |
| The bench budgets | `tools/bench/budgets/quest-3.json` (counts a story draws, chapter by chapter: calls, triangles, uploads, programs) and whole-story runs on the headset | after each three.js step that reaches the drawing, on q3x | no *OVER* row (`bench.mjs budget --read <ids> --against tools/bench/budgets/<device>.json`); frame times of `bench.mjs whole <key>` no worse than the step before |
| The worn list | `docs/spec/worn.md`: ten steps only a person wearing a Quest 3 can do (standby, leaving AR through the Meta menu, a room rejoin, hands, a hand in front of the scene, Sharp text, a hand-over, grip, comfort, a note without voice) | at each gate: stage 1's end and each feature of stage 2 | every step's *Pass* column holds |

## The contract test

`tools/spec/contract.mjs` reads the sources with a small static scan (`tools/spec/scan.mjs`) and opens the app in
headless Chromium (the same test-page defaults every test sets), on the start page and then in airports, ppicell, hello
and the studio. It checks names and their types, never what a name does: behaviour is the keep list's and the suites'
part, drawing the bench's. Its checks (`--list` names them, `--only a,b` runs some), with the counts of v363:

- `scan`: the `HOST` members and `HOST.a.b` forms the stories, the shared engine, the Stories screen and the studio use
  (52 and 113), the members and forms the tools and the shell's modules use (80 and 700, in 47 tool files and 13
  modules: `shared.js`, `bench.js`, `notes.js` ...), the names the shell reads of a story's factory (13) and of its
  `collab` (4), the roots `peek` reads in the shell, the bench and the tests, and every `THREE.<name>` the app uses (173),
  against `tools/spec/host.json`. A new use shows up as a new name. Of the 194 roots `peek` reads, 188 are names of the
  app: seen in one of the four stories, or declared in a story's or the shell's file; for the 68 that only stories not
  opened declare (`selectCity`, `NET_ALL`, `CDATA` ...) the check is that those files still declare them. The other 6
  are declared nowhere (guarded reads such as `typeof xrPlaceGlobe === 'function'`, or text in a pattern the parser took
  for a name); the result line names them and nothing pins them.
- `host`: each of those members (84) and forms (564) exists on the page with the type it had; one a module sets (bench.js
  sets `HOST.bench`) is still set by its file; one read behind a guard and never set (`HOST.globe`) stays unset. 145 forms
  hang on a module's member that is not loaded here (`HOST.bench.state` ...): not read.
- `factory`: the factory's return (`inputs, caption, recenter, panels, xrPose, collab, info, openStories, peek, dispose`:
  `info` and `openStories` since the declared hook, the modularity review's row 7, the seam's for ppicell and the
  studio; with `arrange`,
  and the studio's `out`, `sticks`, `lobby`) and its `collab` object for the four, and that each name the shell reads
  is returned by one of them (`ownSticks` is the one the shell reads that none returns).
- `peek`: the story globals `peek` reads (`XR`, `APP`, `GL`, `LOAD`, `X`, `CH`, `xrStart` ..., 322 over the four) are
  there inside each story with their type, and so are the members `peek` reads of them, one and two deep (462 over the
  four: `APP.seek`, `GL.rig.localToWorld`, `XR.session` ...). A member that was a function stays a function; any other
  stays there (its value may be null one moment and an object the next; one whose parent is null right now is not
  read). A rename inside the engine breaks the bench, the notes and the tests.
- `globals`: `HOST`, `THREE`, `STORY_EXTRA` and `__collabLog` on the page.
- `ids`: 96 element ids the stories and tools look up, 80 in the page's markup at start, the rest still made by the
  shell file that makes them (bench.js's `benchBar` ...).
- `storage`: 83 `localStorage` and `sessionStorage` keys the tools set or read, each still named by the shell; and 65
  keys the shell and the stories keep settings under (`xrFree`, `slideshow`, `takesOff`, `passLang` ...), each still read
  or written by name, since a person's settings survive a release only under the same names.
- `switches`: 38 address switches the tools put in an address (`#s=`, `&dev`, `&bench`, `&t=` ...) still read by the
  shell, 24 more that only stories read (`&tab=`, `&scene=`, `&view=` ...) still read by a story, and
  `#hello&t=30` opening the example story at 30 s, paused.
- `format`: `FORMAT` (`networks-80` since v373) in `shared.js`, the stamp in `index.html`, `version.json` and `sw.js`'s `VERSION`
  agree, the page's `HOST.shell` says the same, the shell's number is at least the highest `needs` (360, written by
  `--write`) and no story needs a newer one. It pins `FORMAT` as a string only: it does not read the room's keys or a
  story's `src/shape.json` (`node tools/collab.mjs` and `node relay/test.mjs` hold those), and a deliberate bump needs
  `--write`.
- `storyjson`: the 24 `story.json` fields the shell's `entry()` reads, every package's fields known, every package in
  `packages/index.json` taken by the page and none refused.
- `three`: the three.js the page runs (r187 since the flip, step 10, v370; r128 until then, when it read 157 names and
  57 members); every `THREE.<name>` the app uses that r187 has is still there and of the same kind (161 names; 18 more
  are named but not in r187: the studio's loaders and the controls it adds to `THREE` itself, and the r128 names only
  r128 arms write, `LinearEncoding` and `sRGBEncoding`); and the renderer's members the app uses (58, from
  `renderer.xr.getController` and `R.state.bindTexture` to `info.render`) are there while a story runs, a function still
  a function. This is the stage-1 gate: with `--three` it says which names another three.js lacks. The names only one
  copy's code uses are listed in `contract.mjs` with their file, a pattern their use must still match and why the other
  copy never reaches them: `R187_ONLY` (`THREE.ColorManagement`, `THREE.Source`, `state.pixelStorei`,
  `xr.hasDepthSensing`), accepted as missing with `--three three-r128.min.js`, and `R128_ONLY` (`LuminanceFormat`,
  `sRGBEncoding`, `LinearEncoding`, `state.bindXRFramebuffer`), which a run on r187 skips.

When the page does not start (three.js missing, a broken shell file), the test says so in one line within about 30 s,
with the first errors the page logged, and still runs the static checks. When a story does not open within 30 s it says
so at once and opens no more (what broke one mostly breaks them all).

Options: `--url <served app>` checks another server's page; the static checks (`scan`, `storage`, `format`, the files
behind `ids`) still read this checkout, so a break in a served file only shows in the page checks. `--three <file>`
serves that three.js file in place of `three.min.js` through a route of the test's own browser only (it changes nothing
for anyone else), and answers `three-r187.min.js` (the page's mend for a `three.min.js` that is not r187) with nothing, so
the file asked for stays; the file must be a classic script that sets the global `THREE` (r187 ships none, so stage 1
builds one: `tools/three/vendor.mjs`). Since the flip the way back is `--three three-r128.min.js`. `--write`
rewrites `tools/spec/host.json` and `tools/spec/page.json` from this checkout (never with `--three` or `--url`) and
prints every name that came, went or changed type. The renderer's members are found by trying every `renderer.<a>`,
`R.<a>` and `r.<a>` the sources name on the page's renderer (r187 since the flip), so a member newly used is pinned only
at the next `--write`. The page checks wait for the studio's `LOAD.done` before reading it (without the wait, `--write`
at the flip recorded studio `GL.*` members a later run often missed). The extras' scripts (`extras/<key>/*.js`, v373)
are read as the shell's modules; `--write` also scans the checkout once without each extra's folder and keeps what
that folder alone brings apart (`extrasOwn` in both files), so a copy with an extra's folder deleted leaves those names
out of the `scan` and `storage` checks (said on their lines) instead of reading them as gone.

The first look at r187 (14 December 2026, that IIFE build, headless): every check but `three` held; `three` named four
three.js names r187 has dropped (`DataTexture2DArray` in `occlusion.js`, `LinearEncoding` and `sRGBEncoding` in the
studio, `LuminanceFormat` in the engine) and two renderer members (`outputEncoding`, `state.bindXRFramebuffer`), and the
page logged `Cannot read properties of undefined (reading 'count')` twice. Names only, in software graphics: nothing
about drawing.

Its own parsing has a test, `node tools/spec/test-contract.mjs` (55 checks, no browser, a made-up checkout left in
`SPEC_TMP` or the system's temporary folder, nothing deleted). Run it after any edit to `scan.mjs` or `contract.mjs`;
`node tools/test-own.mjs` runs it with the others.

## The budgets as the frame-time pass mark

The budgets count, they do not time: a story that draws the same but slower passes them. So the pass mark for frame
time is two things on q3x, the bench's Quest 3: no *OVER* row against the budgets, and `bench.mjs whole <key>` for every
story no slower than the run before the step (the GPU-busy rows first, CLAUDE.md, "The headset first"). The baseline
`quest-3.json` was measured on networks-v313 on the owner's Quest 3 (q3u); a comparison on q3x takes its own baseline
first, so stage 1 starts with a budget run of every story on q3x on r128 (`budget all`, then `budget --read <ids>
--write tools/bench/budgets/quest-3-q3x.json`), by the measuring agent, not a builder. The Quest 2's numbers are noted,
never a pass mark.

## Changing the spec

- A name the contract test reports as new or gone is either a fault (put the name back) or a deliberate change: then run
  `node tools/spec/contract.mjs --write`, read what it prints, and commit `tools/spec/host.json` and `page.json` with the
  change that caused it, saying why in the commit.
- A check that is wrong (it names something the app does not need) is changed in `tools/spec/contract.mjs` or
  `scan.mjs`, with a line in `test-contract.mjs` when it is parsing.
- A new fault that no test could have caught becomes a keep row (`keep.md`, "Changing this list"), and, if only a worn
  headset shows it, a worn step or a line in a step's *Pass* column.
- A new budget baseline is written only from a measuring run on the device it names, and committed with the run's job
  ids in the commit.
