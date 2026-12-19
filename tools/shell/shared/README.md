# The parts of `shared.js`

`shared.js` (the shared-room client, `HOST.collab` and `HOST.room`, and the headset menu) is these files joined in the
order of their names, byte for byte, by `node tools/paste.mjs`. Edit a part here, never `shared.js` itself, then run
`node tools/paste.mjs` and commit both (`--check` says when they are out of step). Each part is cut at one of the
file's section lines (`// ---- ... --`); `node tools/paste.mjs --list shared.js` shows which lines each holds, and
`--where shared.js:<line>` finds the part of a line a browser names.

Six units of these parts (talk, the trackers, camera mode, phone AR, alignment, the menu) have written surfaces in
`tools/shell/units.json`: a unit reaches another only through what that unit gives and its own takes name, and
`node tools/shell/units.mjs --check` refuses a crossing (`tools/shell/README.md`). The record lives outside this folder,
since `tools/paste.mjs` refuses a stray file here.
