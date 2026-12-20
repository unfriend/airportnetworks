# Hubs

A made-up network of 320 nodes, grown so that new nodes link more often to nodes with many links: a few hubs gather far
more links than the rest. The story shows it as a cloud, picks out its hub, lets the links pull like springs so the hubs
come to the middle, and says what that means for how fast something spreads. Explore mode turns the links off and on.

- **Made by**: an example made from the network template (`tools/packages/template-net/`) during the review of
  20 December 2026, to show what a story from the template looks like. Kept for good as one of the template's worked
  examples (the owner, 20 December 2026).
- **Data**: none. The network is made up from a seed by netGen (`src/sets/data.js`, `gen`); every number the story shows
  is counted from that made network (`madeFacts`) and checked by `src/test-data.mjs`.
- **Permission**: none needed (made-up data).

Its sources are `src/` (`src/README.md` says what each file is for).
