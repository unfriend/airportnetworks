# Network medicine: Proteins (`#proteins`)

254 proteins inside a human cell. Essential hubs, disease modules, drug targets and knockouts.

One of the app's own stories, a story package since it moved here (docs/packages-migration.md). Made by the app's authors;
built on the shared engine since December 2026 (it was hand-written before): `main.js` is built from `src/`
(`node packages/proteins/src/build.mjs`, then `node tools/packages/scan.mjs`; `src/README.md` says what is where). Its data
and the permission to show it: `docs/data-and-permissions.md`.

What it shows and where its numbers come from: network medicine told with the proteins in a cell, a curated, illustrative
subnetwork of 254 well-documented human proteins and their 375 interactions, each protein placed where it mainly works in
the cell (`src/sets/model.js`); every number shown is computed from them as the page runs, but for the few worked out
beforehand with NetworkX (`STATS`). Narrated by a synthetic voice (Kokoro, `audio/narration.mp3`). (Until 7 December 2026
these lines were the comment at the top of its own `src/engine/e1_head.js`, which then read as the shared default head and
went; the shared head's comment points here.)
