# The parts of `shared.js`

`shared.js` (the shared-room client, `HOST.collab` and `HOST.room`, and the headset menu) is these files joined in the
order of their names, byte for byte, by `node tools/paste.mjs`. Edit a part here, never `shared.js` itself, then run
`node tools/paste.mjs` and commit both (`--check` says when they are out of step). Each part is cut at one of the
file's section lines (`// ---- ... --`); `node tools/paste.mjs --list shared.js` shows which lines each holds, and
`--where shared.js:<line>` finds the part of a line a browser names.
