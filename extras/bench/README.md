# The headset bench (a developer tool: `extras/bench/`)

Bench mode (`HOST.bench`, since v232): a headset in developer mode asks the test relay for jobs by itself and runs them,
and after an update posts its own short run. How it works and how to use it: `docs/agents/bench.md` and
`tools/bench/SPEC.md`. Until 17 December 2026 the shell's module `bench.js` at the app's root; since the developer tools as
folders (the modularity and code review, plan row MR, row 10, step 6, the last) a developer tool of the extras' slot
(`extra.json`: `dev: true`, `global: "bench"`, no link), its file moved byte for byte, so its measurements on the headsets
compare with the baselines taken before. The shell still asks for it as `HOST.mods.load('bench')`, which asks
`HOST.extras.tool('bench')`; stories read only `HOST.bench.ab`, `.on` and `.hold`, each guarded.

The page's start keeps bench mode while the extras' index or this file is slow or missing: it keeps the stored bench
mode, the bench room's marker and the headset's id, says what it waits for (a bar at the top of the page, and the headset
menu's Debug tab), and asks again by itself (`docs/agents/shell.md`, "The headset bench's start").

A change inside this folder alone is no release: it changes the extras' signature, so a bench headset reloads at idle and
posts its short run, and `node tools/bench/bench.mjs status` shows the new fingerprint in its `bench` column. The page
learns of it by itself: it reads `extras/index.json` once a minute and reloads at most once for one served index (until
18 December 2026 only the relay's `--watch` told it, which the test site never did: `tools/bench/SPEC.md` 46.3). Deleting this
folder and running `node tools/packages/scan.mjs` takes the bench away: developer mode's Headset bench card then does
nothing, and a headset in bench mode waits for it, saying so.

An idle page in a headset session empties itself 2 min after its last job: the story or studio closed by the shell
(`HOST.home.toBare`), the Stories screen hidden (`HOST.home.empty`), the session kept; the page's why says *emptied after
2 min without a job* (`tools/bench/SPEC.md` 48). `HOST.home.empty` is in `home.js`, a shell file: on an older shell the
cards stay up. Only what a job left open empties: a story a wearer opened while no job ran (the story on show changed
with no job running, read each second) stays until the next job has run and ended; the line says *idle: a story opened
by hand stays until the next job*.

Its tests: `node tools/bench/test.mjs` (by its parts; `--only idle-empty` the empty page), the smoke block *bench*.
