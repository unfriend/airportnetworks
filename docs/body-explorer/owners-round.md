# The owner's round through *Inside us*: what was said, how notes come in, and where networks could be added

## What the owner said

**30 December 2026, the first time anybody wore it** (q3u, in AR, the version of commit `cafc94bf4`; its rate fell to 72 by itself, the owner's own *occlusion* on): "ok i saw the things, great work so far, just needs some
polishing and more networks from a quick glance, i can go through it one by one soon and provide feedback with screenshots and developer notes if that helps, also note everything down and put it into the repo and
put what you just showed me on dev under experiments on the first card".

So: (1) polish, place by place, as the owner's notes come; (2) more networks; (3) it is on `dev` since networks-v410, the first card under *Experiments*. No single fault was named yet: do not guess one, wait for the notes.

## How the owner leaves a note (it needs developer mode)

- In a headset: hold **B** or **Y**, speak, let go. The trigger, pulled meanwhile, sets a numbered pin on what the ray points at. Two pictures are taken by themselves, at the start and at the end.
- On a page: the round button at the bottom right, press, speak, press again.
- A screenshot into the chat works too: the panel's title and the width at the right ("220 nm wide") are enough to find the place.

A note keeps the exact place by itself: the story's shared state holds the way (`at`), how deep (`lw`), closed, opened or glass (`look`), the network switch (`net`), what is picked (`sel`) and the woman or the man (`who`).

## How a note is taken up

1. `NODE_USE_ENV_PROXY=1 node tools/notes/notes.mjs list`, then `pull <id> --out <scratch folder>` and `transcribe <id>`.
2. The same place again: `node packages/inside/src/look.mjs --at <way> --lw=<n> --look <open|glass|closed>` on a page, `docs/body-explorer/tools/headset/shoot.mjs --at '[["<way>",<lw>,"<look>",<network>]]'` in the headsets.
3. A line in the table below, in the owner's words, with the place. After the fix: what was done, and the note marked done once it is on `dev`.
4. A note about something `packages/inside/src/notes/open.md` already lists moves that line up.

| Day | Place (way, lw, look, network) | The owner's words | State |
|---|---|---|---|
| 30 December 2026 | whole story, a quick look | "just needs some polishing and more networks" | done with the third pass (1 January) |
| 2 January 2027 | whole story, in a headset, in the morning (the third pass as it is on `dev`) | "i looked at it this morning, looks pretty good"; no note left. Asked what is next, by dialog: *Weak spots first*, then the spoken tour | the weak spots: done the same day, 23 of 25 findings in full, two in part (`fourth-pass.md`); by the owner's word "Mend everything" in two rounds. The tour: first words in `tour.md`, nothing built |

## The third pass, since 31 December 2026, 00:00 UTC (the owner: "go on tokens are back")

Each part's order lies in `third-pass/` beside this page (`$FB` there: the session's scratch folder). Each was built, judged by a fresh expert and mended once (31 December); the experts gave all three finished parts 5.5 of 10
**before** the mending, and nobody has scored them since.

| Part | State | What |
|---|---|---|
| Networks among cells and proteins | joined | `beat`: 657 drawn heart cells and their 953 joints, a beat that runs over them at the measured speed (1,500 times slowed) from the cell one presses; `seam`: 18 proteins between two heart cells (side way `w.heart.seam`); `skin`: 20 proteins that hold a muscle fibre's skin, and one post as it was measured (side way `w.muscle.skin`); `flu`: the virus opens, 9 proteins of its own |
| Networks at large sizes | joined | `city`: Vienna's 5 underground lines and 29 trams, 451 stations, trains as they run on a weekday evening, the way from any station to our hall; `regions`: 63 regions of the brain and 124 bundles, averages of 70 and of 1,065 people, in a head of glass |
| The two people | joined | sculpted bodies, clothes that hang, calm hair, a wall in layers, a diaphragm, the apron of fat; every listed organ comes out at a first visit, lit and named |
| Panel, page, phone | joined 1 January, 00:20 UTC | a phone held sideways has a layout of its own; the switch lights a network where one stands; on the way the card says where to, not yet what; the experts gave 6 (page, phone) and 5.5 (headset) before mending (`inside-page`) |
| Brain | joined 1 January, 00:20 UTC | the cut opens in place, through a real fold, down to the one measured cell; 5 of 10 before mending (`inside-brain`) |
| Nose | joined 1 January, 06:20 UTC | one cut head from the first look to the nostril, an airway with three long folds, a fold cut open, the lining as standing cells with its slime, the nucleus opened; judged 5 of 10, all 14 findings mended |
| Arm | joined 1 January, 06:20 UTC | a closed arm with a window in its skin, the cut with bundles in thin seams, one round bundle in its slipped wrapping, rods in the fibre; judged 5 of 10, 12 of 13 findings mended (speed at -5.0 to -5.2 left, .91) |
| The last look | joined 1 January, 15:00 UTC | four fresh experts over the whole story (the journey 5, the organs 5.5, the use 6, words and truth 6.5 of 10), then one round of mending: faces with eyes, lips and strands of hair; a person who stays whole when opened; a photographed evening sky; the liver cut as a piece; an organ shows its own card first; plain names for about 175 proteins; 35 links of the arm's networks by papers that were read, 7 dropped (`third-pass/last.md`) |

Left out on purpose: the liver's vessels between its blocks as a network, and "who signals to whom" in the nose's lining (no open data read yet).

## The networks as they are, and where more could stand

Already there: the globe's airline routes, Vienna's 139 direct ones, its underground and trams; the organ network in the body (11 organs, 25 links); what is named in the table. The ideas are ours, not the owner's; each needs data that may be
shown, read by a scientist, before it is built. Rules that hold for all: a network lies on the real place it speaks of, says where its links come from, and is never called specific to an organ where the data are not
(`packages/inside/src/SPEC.md`, section 7; `PLAN.md`, section 8). Budget: 250,000 triangles an eye with the network on, 30 draws.

| Way | Today | Stops with none | Ideas |
|---|---|---|---|
| Brain | 63 regions and 124 bundles (-.66 to -1.16, best at -1.0); touch points of one measured nerve cell (from -2.55); 44 proteins at the synapse (from -6.4) | the rim, the crowded place, one synapse | who else touches the same branch in the measured slice |
| Heart | the organ's 9 links; the beat over 657 cells (-2.75 to -4); 18 proteins of the seam (side way, from -5.65); 22 proteins of the pulling piece (from -5.56) | the wall, one cell | the proteins of a cell, as nose and liver have |
| Nose | the proteins of a cell with the 1,184 flu holds on to (-5); 25 of the nucleus's gate (from -6.2); the virus's own 9 (from -6.5) | the airway, the lining, the hairs | cells of the lining and who signals to whom |
| Liver | the organ's 4 links; 110 real cells and their neighbours (from -3.15); the proteins of a cell (-4.7); 15 at the albumin gene (from -6.93) | the blocks | the blood's way between blocks as a network of vessels; what the liver sends to the other organs |
| Arm | nerves and muscles that move the elbow (to -1.05); one nerve cell's fibres (-2.25); 31 proteins at the nerve's ending (from -5.85); 20 of the fibre's skin (side way, from -5.9); 28 proteins of the engine (from -5.49) | one bundle, one fibre | |

What is weak in the new ones, the worst first: the skin's eight names crowd a small tangle at -6.2 to -6.5; the town's east lies behind the scale of sizes, and at 4.38 its net is a small knot; nine names crowd a small head at -.72; the virus's are a few bright dots at -6.88. Chosen things were pressed only on the page. In the older ones: small and dim over the nerve's ending; small figures in the hall with the network on; the synapse's is wider than the picture at the last stop. Nobody has moved through one with a headset on
and said how it was.
