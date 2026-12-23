# The coldest map (a story package, Experiments)

A gene network is stitched on a paper map: a bead a gene, a thread two genes whose proteins touch. The map is folded three
times. Every fold gives each of the eight panels one digit, and panels side by side differ in one digit only; so the map,
rolled up, closes into a cube, a glass cube whose tubes are as wide as the traffic between two neighborhoods. Three digits are
three qubits: the story goes down a dilution refrigerator, plate by plate, into the chip, and the walk over the map runs
there as a wave. The remake of *Quantum network compression* (`packages/qubits/`, which stays as it is): the same method and the
same sums, everything drawn anew. Thirteen chapters (5:48, a synthetic voice), then explore mode: send off a walker from any
corner, take bricks out of the cube, play the six gates by hand.

- **Made by**: Joel Hancock (the method and the figures it follows); the app's authors (the drawing).
- **Data**: none of its own. The network drawn is an example made by a formula (`QMATH`, 320 genes, no names), and everything
  shown of it is computed from it in the browser: the walks, the bricks, the gates, the looks. The few numbers said to be "in the
  real network" are the authors' (`packages/qubits/src/sets/data.js`, from their run on STRING v12.5).
- **The cut** into eight neighborhoods stands in for the authors' beam search.
- **The glass cube**: a bulb is as bright as the walker is likely to be found there; the color of the wave is its phase; what flows
  along a tube is what the bulbs win and lose (`src/test-walk.mjs` holds this to a thousandth).
- **The pulses** are the six gates of one round in the authors' order. The walk on the chip is worked out, not measured on a machine.
- **What is drawn by hand**: the refrigerator follows the setup described by S. Krinner et al. (EPJ Quantum Technology, 2019), open,
  without its cans, with fewer lines; the chip follows the crosses of R. Barends et al. (2013), three in a line; no maker's
  machine is copied. The paper, the glass and the lights mean nothing beyond what is said above.

Its sources are `src/` (`src/README.md` says what each file is for).
