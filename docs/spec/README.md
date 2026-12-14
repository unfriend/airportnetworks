# The spec

What the app must stay while three.js moves under it (plan row TJ, the owner's decisions of 14 December 2026: two
stages, onto r187 keeping ours, then its features one by one; the spec as a test, the move in place, the rest cleaned
up after). It is four things, because a spec in prose alone would keep what the tests already hold and quietly lose
the faults that only a headset showed.

| Part | What it is | Runs | Pass mark |
| --- | --- | --- | --- |
| The contract test | `node tools/spec/contract.mjs`: the names the stories and tools rely on, checked on the page as served | before every three.js step, and before every shell release on `dev` (about 6 s here; under 3 minutes anywhere) | `all kept` |
| The keep list | `docs/spec/keep.md`: 44 behaviours learned the hard way, each with its fix's `file:line` and the test that pins it; 13 not fully pinned | read before touching the code a row names; its tests run before `main` moves | each row's test green; a row's code changed only as its last column allows |
| The bench budgets | `tools/bench/budgets/quest-3.json` (counts a story draws, chapter by chapter: calls, triangles, uploads, programs) and whole-story runs on the headset | after each three.js step that reaches the drawing, on q3x | no *OVER* row (`bench.mjs budget --read <ids> --against tools/bench/budgets/<device>.json`); frame times of `bench.mjs whole <key>` no worse than the step before |
| The worn list | `docs/spec/worn.md`: nine steps only a person wearing a Quest 3 can do (standby, leaving AR through the Meta menu, a room rejoin, hands, a hand in front of the scene, Sharp text, a hand-over, grip, comfort) | at each gate: stage 1's end and each feature of stage 2 | every step's *Pass* column holds |

## The contract test

`tools/spec/contract.mjs` reads the sources with a small static scan (`tools/spec/scan.mjs`) and opens the app in
headless Chromium (the same test-page defaults every test sets), on the start page and then in airports, ppicell, hello
and the studio. Its checks (`--list` names them, `--only a,b` runs some):

- `scan`: the `HOST` members and `HOST.a.b` forms the stories, the shared engine, the Stories screen and the studio use
  (52 and 113 on v363), the members the tools use (79), the names the shell reads of a story's factory (13) and of its
  `collab` (4), and the roots `peek` reads in the shell, the bench and the tests (225), against `tools/spec/host.json`.
  A new use shows up as a new name.
- `host`: each of those members (84) and forms (96) exists on the page with the type it had; one a module sets (bench.js
  sets `HOST.bench`) is still set by its file; one read behind a guard and never set (`HOST.globe`) stays unset.
- `factory`: the factory's return (`inputs, caption, recenter, panels, xrPose, collab, peek, dispose`, with `arrange`,
  and the studio's `out`, `sticks`, `lobby`) and its `collab` object for the four, and that each name the shell reads
  is returned by one of them (`ownSticks` is the one the shell reads that none returns).
- `peek`: the story globals `peek` reads (`XR`, `APP`, `GL`, `LOAD`, `X`, `CH`, `xrStart` ..., 309 over the four) are
  there inside each story with their type: a rename inside the engine breaks the bench, the notes and the tests.
- `globals`: `HOST`, `THREE`, `STORY_EXTRA` and `__collabLog` on the page.
- `ids`: 95 element ids the stories and tools look up, 80 in the page's markup at start, the rest still made by the
  shell file that makes them (bench.js's `benchBar` ...).
- `storage`: 83 `localStorage` and `sessionStorage` keys the tools set or read, each still named by the shell.
- `switches`: 38 address switches the tools put in an address (`#s=`, `&dev`, `&bench`, `&t=` ...) still read by the
  shell, and `#hello` opening the example story.
- `format`: `FORMAT` `networks-78` in `shared.js`, the stamp in `index.html`, `version.json` and `sw.js`'s `VERSION`
  agree, the page's `HOST.shell` says the same, the shell's number is 360 or above and no story needs a newer one.
- `storyjson`: the 24 `story.json` fields the shell's `entry()` reads, every package's fields known, every package in
  `packages/index.json` taken by the page and none refused.
- `three`: the three.js the page runs (r128).

Options: `--url <served app>` checks another server's page (the static checks still read this checkout);
`--three <file>` serves that three.js file in place of `three.min.js` through a route of the test's own browser only
(stage 1's second copy: it changes nothing for anyone else); `--write` rewrites `tools/spec/host.json` and
`tools/spec/page.json` and prints every name that came, went or changed type.

Its own parsing has a test, `node tools/spec/test-contract.mjs` (39 checks, no browser; `node tools/test-own.mjs` runs
it with the others).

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
