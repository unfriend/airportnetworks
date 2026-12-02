# Network medicine: Proteins (`#proteins`)

254 proteins inside a human cell. Essential hubs, disease modules, drug targets and knockouts.

One of the app's own stories, a story package since it moved here (docs/packages-migration.md). Made by the app's authors;
built on the shared engine since December 2026 (it was hand-written before): `main.js` is built from `src/`
(`node packages/proteins/src/build.mjs`, then `node tools/packages/scan.mjs`; `src/README.md` says what is where). Its data
and the permission to show it: `docs/data-and-permissions.md`.
