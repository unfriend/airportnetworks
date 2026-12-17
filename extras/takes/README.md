# Takes (a developer tool: `extras/takes/`)

Head, hands and voice recorded in a headset into a story's copy, and played back as figures wherever the copy plays
(`HOST.takes`, since v304). Until 17 December 2026 the shell's module `takes.js` at the app's root; since the developer
tools as folders (the modularity and code review, plan row MR, row 10, step 4) a developer tool of the extras' slot
(`extra.json`: `dev: true`, `global: "takes"`, `link: "shell"`), its file moved byte for byte. The shell still asks for it
as `HOST.mods.load('takes')`, which asks `HOST.extras.tool('takes')`. Deleting this folder and running
`node tools/packages/scan.mjs` takes it away: a copy plays without its takes, and the menu shows no takes' rows.

What it does and how: `docs/agents/shell.md`, "Takes: record and play"; the slot's contract: `extras/README.md`. Its test:
the smoke block *takes*.
