# The performance run (a developer tool: `extras/perfrun/`)

The performance run and the hands-on test (`HOST.perfRun`, since v228): every story and some studio scenes played by
themselves, every frame measured; its recorder (`HOST.perfRun.rec`) is what the headset bench measures through. Until
17 December 2026 the shell's module `perfrun.js` at the app's root; since the developer tools as folders (the modularity
and code review, plan row MR, row 10, step 4) a developer tool of the extras' slot (`extra.json`: `dev: true`,
`global: "perfRun"`), its file moved byte for byte. The shell, the bench and `#perfrun` or `#handson` still ask for it as
`HOST.mods.load('perfRun')`, which asks `HOST.extras.tool('perfRun')`. Deleting this folder and running
`node tools/packages/scan.mjs` takes it away: developer mode's cards and the headset menu then offer no performance run,
`#perfrun` does nothing, and the bench cannot measure.

What it does and how: `docs/agents/shell.md`, "The performance run"; the slot's contract: `extras/README.md`. Its tests:
the smoke blocks *perf run* and *focus mode*.
