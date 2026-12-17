# The smoke test's blocks

`tools/smoke.mjs` is a small runner (its command line: `node tools/smoke.mjs --help`). The test itself is these plain
ES modules, loaded in the order of their names (the owner, 17 December 2026: *Yes, plain files*; from 16 December
until then they were pasted into one file):

- `head.mjs` - what every block file shares: the command line, read once (`runs`, `inGroup`, `BLOCK`, `ONLY`, `base`,
  `SKIP_MISSING`, `SMOKE_URL` ...); the registry; `setup()`, which the runner calls before the first block (the browser,
  the first page on the start page, `STORY_KEYS`, `EXTRA`); `step`, `smokeStep`, `errors` and `progIn`. `page`,
  `browser`, `chromium`, `STORY_KEYS` and the rest that `setup()` makes are live bindings: read them inside a block,
  never at a file's top level, where they are still unset.
- The test kit in `tools/lib/` (`docs/agents/testing.md`, "The test kit"): `browser.mjs` (the launch and the test pages'
  settings, which `setup()` and the recorder's and takes' own browsers use), `seats.mjs` (`XR_SEATS`, the seat rule)
  and `fakexr.mjs` (the shared pretend devices, plain functions run in the page: `XR_SEAT`, `XR_SEATS`, `FPS_FAKE`,
  `OCCL_FAKE`; `tools/perf.mjs` and `tools/bench/test.mjs` import them too: rename none of them without those). A
  pretend device only one block needs stays in that block.
- `NN-words.mjs` - the blocks (two digits, then lower-case words, named for the blocks they hold; one put between 24
  and 25 is `24a-words.mjs`). Each imports what it uses from `head.mjs`, `../lib/fakexr.mjs` or an earlier block file (and
  exports what a later one takes), and registers its blocks in its order:
  - `block('<id>', async () => { ... })` - runs when `runs(id)`: `--block` names it, `--only` matches it, or neither
    is given;
  - `group('<id>', () => step(...))` - runs when `inGroup(id)` (with `--only`, its steps' names choose);
  - `code(async () => { ... })` - always (the stories' blocks: their steps choose themselves by `runs(key)`);
  - `block('<id>', { timeout: 1200 }, fn)` - a block that needs more than `tools/smoke-all.mjs`'s 900 s says so with
    itself (`node tools/smoke.mjs --block-times` lists them).

Nothing runs when a file is imported: `--list`, `--blocks` and `--block-times` load every file and print from the
registry. `--list`'s step names are still read from each block's own function text (a match of `step('...')`), not
declared: write a step's name as a string in `step(...)`. A step that runs with a name `--list` does not hold prints
`note  this step is not in --list` under its line, so it cannot drop out unseen. A block's dynamic imports are
relative to this folder (`import('../lib/serve.mjs')`); a path from `SMOKE_URL` is relative to `tools/smoke.mjs`, as
it was when the blocks were one file. Find a block's file with `grep -lE "(block|group)\('<id>'" tools/smoke/*.mjs`.
A failing check's stack names the block file and its line: edit it there and run the test again; nothing is built.
After a change, `node --check` the file and `node tools/smoke.mjs --list` (an import of a name no file exports fails
there at once; a name used but not imported fails only when its block runs, as a ReferenceError).
