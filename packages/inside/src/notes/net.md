# The Network switch: at every size the network that belongs there, on the real place, or why there is none

| File | What |
| --- | --- |
| `sets/netmap.js` | the rules, pure: which network at which place and width, the changing over (.25 of w), the reasons and the nearest network, the cards' words, who meets whom, the finger |
| `sets/net_show.js` | the switch at work: the shares of this frame (`NETSHOW.now`), the coming in (1.4 s), the place's light down to 45 % (`lay`, `light`), further where the place is a wood of its own kind (`KEEP`: the brain's to 10 %, the one cell in it to 42 %) |
| `sets/net_kit.js` | what all of them are drawn with: `silk` (threads), `pearls`, `names` |
| `sets/net_card.js` | the panel's words for a network or one of its nodes (`words`: title, sentences, the kinds of line as drawn samples, one fact, sources; `more`: who it is joined to, as buttons), and what a press means |
| `sets/netdata.js` | the numbers of the small networks; written by `models/net_data.mjs` (`net_body.json`, `net_small.json`, `net_small.mjs`) |
| `sets/net_body.js` | the body: 11 organs, 25 links, in both figures: strings that run from organ to organ (their ways: `models/net_ways.mjs`; where on each organ they end: `models/net_body.py`), and every organ's name on the nearer figure |
| `sets/net_cells.js` | the liver's tissue: 110 real cells on their slice, laid on our lobule like a glass slide |
| `sets/net_map.js`, `net_nose.js` | the proteins of a cell, in the airway cell and in the liver's; `data/net_map.bin`: `models/net_map.mjs` |
| `sets/net_small.js`, `net_heart.js`, `net_nose.js`, `net_syn.js`, `net_arm.js`, `net_end.js` | the machines: a few proteins with their names on the real thing (the synapse's follow the bent line of its gap, the nerve ending's the skin as `mu_gap.js` bends it: `SETS.mu_gap.bend`; the gene's hangs in `wings/liver.js`). Names never meet, at rest nor when the muscle is shortest, and are fitted as one sees them (`eye`: the picture's right and up in the machine's frame) |
| `sets/net_touch.js` | the nerve cell's touch points and the ways from them to its body |
| `sets/net_limb.js` | the hall's: which nerve moves which muscle at the elbow, and which pull against each other, on the arm of the figure that stands there (`models/net_limb.json`) |
| `sets/net_unit.js` | one motor nerve cell's fibres among its neighbours', on the cut across the muscle (`models/net_unit.py` reads where the fibres end in `data/mu_cut.bin` and writes `net_unit.json`) |
| `test-net.mjs` | all of it that can be asked without a picture |

## Measured, and ours

- **Body.** Links and strengths: Geist and others, Med 6, 100881 (2025), CC BY 4.0, Fig. 2A (the network of all 658 scans, `packages/pet`). Ours: the way a line takes, and where on an organ it ends.
- **Liver's cells.** Places and lines: a tile of a healthy liver of the GTEx project, cells found by HistoPLUS, CC BY 4.0 (`packages/topo`). A line: two cells whose circles of 13 thousandths of a millimetre meet, so up to 26 apart.
  The picture of the slice is `topo3d`'s painting from the cells' places, no photograph. No type of cell is named (the classifier has a class "cancer cell", and errs).
- **Proteins.** Links: Menche and others, Science 347, 1257601 (2015), those that are contacts (regulatory-only links are not asked). Addresses: Human Protein Atlas. 99,479 contacts between two proteins with an address, 2,211 of them
  of a protein with itself: 97,268 pairs. 900 are drawn: the best attested, nobody with more than nine. Ours: where in its room a protein stands. Held by the flu: IntAct, by way of `packages/infection`.
- **Machines.** Who belongs to one, and where in it: `models/net_small.json`, a source for each. Heart, gate, gene and synapse: every contact among them in the map is drawn, none is added (the test holds it). Ours: the spot in the room.
- **The arm's threads and the nerve's end.** The map knows only about half of these links, so each stands in `net_small.json` with its own source, read on 27 December 2026: UniProt (CC BY 4.0: what an entry says
  its protein binds, with its papers), Complex Portal (CC0: who is a part of what) or one paper by its PubMed number. Left out where a source did not say it: agrin to MUSK itself (it goes through LRP4), pairs of the receptor's ring that do not touch.
  None of it from the authors of the muscle stories; no patients, no variants, no word on a disease.
- **The elbow.** 4 muscles, 2 nerves: six reviews in StatPearls, by PubMed number in `net_limb.json`. Ours: the ways. Left out: the small muscles at the elbow, and that the brachialis gets a little from the radial nerve too.
- **One nerve cell's fibres.** 209: the mean in the biceps, Gath and Stålberg, 1981 (PubMed 7262230). Scattered as such units are, none beside another. Ours: which fibres, and the branches, lifted out over the cut to be seen.
- **Nerve cell.** Cell, touch points, ways: H01, Shapson-Coe and others, Science 2024, CC BY 4.0 (`packages/cdk5live/data/neuron.bin`). Ours: that the ways are drawn as threads.

## How it is drawn

One is turned on only where it is wide enough to be looked at: `NETS[..].from`, the width of view at which it is some 17 degrees wide from the seat (1.26 m off, .45 m a view unit), its reason until then *still too small to see from
here*, with a button that goes to `best`. Widths over 94 % of its places, nm: heart 1,090, arm 1,290, gate 188, gene 64, ending 310, synapse 235; the slice of liver is 640 thousandths of a millimetre, its patch 214, the nerve cell about 1,000.
A wing's window (`lw`) holds each for as long as the switch speaks of it (the test asks). They are drawn after the place and before the headset's panels (orders 45 to 49; a panel is 50).

Threads are ribbons that face you, lit as fibre is (Kajiya and Kay 1989): a lit and a shaded side, a sheen that runs along as they bend; they cover what is behind, no light is added to light. A long link fades in the middle of its
length, so a crowd stays airy. Strong or well attested links come first and are spun of more hairs. Nodes are small lit balls, one triangle each; a machine's are knobbly from near, as folded proteins are (the knobs are a pattern, not each protein's own shape).
Names are as many degrees high as `NETKIT.degrees` is asked for (1 to 1.5 in a headset, half of it on a page, which is looked at from nearer): none waits for a finger. The body names all its organs, a cell's map its five best joined
proteins in sight, a machine all of its own. There: the best joined first, none on another name or node; the rest wait until one comes nearer (`fit` in `net_small.js`). Nothing comes nearer than .35 m to where you sat (`fxRoom`).
