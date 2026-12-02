# Stories (the landing, a hidden package of the shell's own)

The headset's Stories screen with no story loaded (networks-v267). When a headset session starts from the start page
outside a shared room, the shell (`HOST.bare` in `index.html`) opens this package instead of the first story: the same
arch of cards, header and menu as any story's Stories screen, with nothing behind them, every card saying Start. A card
pressed here loads that story (`HOST.go`), which takes the session over (`xrAdopt`) where the landing stood. When the
session ends on the landing, the shell unloads it and goes back to the start page with no story (`HOST.bare.leave`).

- Made by: the app's authors. No data, no narration, no miniatures; nothing to ask permission for.
- Never a story of its own: `list` is `"hidden"`, and the shell keeps it off every list (developer mode's cards, the
  address, a station's story). On a page (`#landing`) the shell shows the start page instead. It needs shell 267
  (`needs`): an older shell refuses it, and a shell that cannot load it falls back to the first story.
- The service worker takes its `main.js` at install, so entering a headset from the start page works offline.

## Building it

`src/` is a copy of `tools/packages/template` with the same shared engine parts as every story (`//#use`), and:

- one empty set (`src/sets/blank.js`): the shared parts read the first set, so the landing keeps one;
- one chapter of 600 s (`src/engine/e3_story.js`) and a clock that never runs (`APP` in `e7_app.js`: `playing` is
  pinned false, no seeking, no explore mode), so it never reaches its end;
- its own `xrPosed` hook (`e5_xr.js`): outside a shared room the cards stay up whatever opened them.

```
node packages/landing/src/build.mjs          # writes packages/landing/main.js (--check: is it current?)
node tools/packages/scan.mjs                 # the index
node tools/packages/check.mjs packages/landing
```

`node tools/engine/all.mjs` rebuilds it with every story when a shared part changes. `check.mjs --load` cannot open it
on a shell of 267 or later (the shell refuses it as a page story): the static check and the smoke block *start page
headset* test it instead.
