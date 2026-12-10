# Starter: a network

What a story made from the network starter looks like: a small-world network of 300 nodes made from a seed
on the shared network viewer (`NETV`, the studio's Data network's viewer, through `netSet`), shown round a ring with its
hub (the node with the most links) labelled and selected, then eased into its spring layout; explore mode has the Network
tab (layouts, links, the look, a node card).

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-net --net --title "..." --build` on 10 December 2026,
  from the network starter (`tools/packages/template-net/`, plan row V3 (network stories), networks-v347). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched. It is on
  the Experiments set (`"list": "experiments"`) so that what the starter gives can be seen in a headset before anyone
  makes a story of their own from it.
- **Narration**: none recorded. The starter's own words play on the story's own clock (`src/timeline.json`'s
  `narration`, `[[0, 0], [40, 40]]`): the panel shows them, with no voice. A page that asks for
  `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is `node tools/voice/narrate.mjs starter-net` (then
  `node tools/voice/check.mjs starter-net`), unheard until someone listens.
- **Not a finding**: an example of the parts, not a story about science; every number it shows is the example's own (made up,
  or computed from the example's parts), as the Data line below says.
- **Data**: none of anyone's. The network is made up: `netGen`'s recipe in `src/sets/data.js` (a small world, 300
  nodes, each linked to its 4 nearest, 10 in 100 links moved, seed 7), the same on every device; every number the panel
  says is computed from the recipe or the made network (`madeFacts`).
- **Permission**: none needed (made-up example data; the viewer and the engine are the app's own).

Its sources are `src/` (`src/README.md` says what each file is for; the starter's own `tools/packages/template-net/README.md` says
what it shows in full). Check it with `node tools/packages/check.mjs packages/starter-net --load` and its own test
`node packages/starter-net/src/test-data.mjs`.
