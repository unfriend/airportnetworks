# Network theory: Airports (`#airports`)

3,214 airports and 18,858 routes. Hubs, communities, shortest paths and what happens when airports close.

One of the app's own stories, a story package since it moved here (docs/packages-migration.md). Made by the app's authors;
built on the shared engine since December 2026: `src/` is its source (`node packages/airports/src/build.mjs`, then
`node tools/packages/scan.mjs`; `src/README.md`), its globe `src/sets/model.js`, which the pass story and the exposome paste
too. Its data and the permission to show it: `docs/data-and-permissions.md`.

What it shows and where its numbers come from: the world's airline network as OpenFlights had it in 2014 (3,214
airports, 18,858 non-stop routes) on Natural Earth's globe (`src/sets/model.js`); its statistics computed with NetworkX
on the full graph, every other number as the page runs. Narrated by a human voice (`audio/narration.mp3`, whose clock is
the story's). (Until step 18 these lines were the comment at the top of its own `src/engine/e1_head.js`; the shared
head's comment points here.)
