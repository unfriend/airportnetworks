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
| 30 December 2026 | whole story, a quick look | "just needs some polishing and more networks" | waiting for the round, place by place |

## Under way since 31 December 2026, 00:00 UTC (the owner: "go on tokens are back")

The third pass, on the branches below; each part's order lies in `third-pass/` beside this page (`$FB` there: the session's scratch folder). Nothing of it is on `dev` before it is judged, mended and joined.

| Part | Branch | What |
|---|---|---|
| Networks among cells and proteins | `inside-nets` | `beat`: the heart's net of cells, a beat that runs through it from the cell one chooses; `seam`: what holds two heart cells together; `skin`: from a muscle fibre's skin to its threads; `flu`: the virus's own proteins |
| Networks at large sizes | `inside-nets2` | `city`: Vienna's underground and trams (open data of the city, CC BY 4.0); `regions`: the brain's regions and the bundles between them (a group's average, open data) |
| The two people | `inside-shell` | clothes, faces, hands, hair; the opening; the other organs; coming and going |
| Next, not begun | `inside-nose`, `inside-brain`, `inside-fibres` | the way into the nose; the brain's block; the arm's upper half; then the loading time (21 s in a headset) |

Left out on purpose: the liver's vessels between its blocks as a network, and "who signals to whom" in the nose's lining (no open data read yet).

## The networks as they are, and where more could stand

Already there: the globe's airline routes and Vienna's 139 direct ones; the organ network in the body (11 organs, 25 links); what is named in the table. The ideas are ours, not the owner's; each needs data that may be
shown, read by a scientist, before it is built. Rules that hold for all: a network lies on the real place it speaks of, says where its links come from, and is never called specific to an organ where the data are not
(`packages/inside/src/SPEC.md`, section 7; `PLAN.md`, section 8). Budget: 250,000 triangles an eye with the network on, 30 draws.

| Way | Today | Stops with none | Ideas |
|---|---|---|---|
| Brain | touch points of one measured nerve cell (from -2.55); 44 proteins at the synapse (from -6.4) | the whole brain, the rim, the crowded place, one synapse | the brain's regions and the bundles between them, on the whole brain (an open connectome: licence to check); who else touches the same branch in the measured slice |
| Heart | the organ's 9 links; 22 proteins of the pulling piece (from -5.56) | the wall, the net of cells, one cell | **the net of cells itself**: which cell hands the beat to which, a wave running through it (it is called a net and has no switch); the proteins of the seam between two cells; the proteins of a cell, as nose and liver have |
| Nose | the proteins of a cell with the 1,184 flu holds on to (-5); 25 of the nucleus's gate (from -6.2) | the airway, the lining, the hairs, the virus | the virus's own few proteins and what each holds on to, shown at the virus; cells of the lining and who signals to whom |
| Liver | the organ's 4 links; 110 real cells and their neighbours (from -3.15); the proteins of a cell (-4.7); 15 at the albumin gene (from -6.93) | the blocks | the blood's way between blocks as a network of vessels; what the liver sends to the other organs |
| Arm | nerves and muscles that move the elbow (to -1.05); one nerve cell's fibres (-2.25); 31 proteins at the nerve's ending (from -5.85); 28 proteins of the engine (from -5.49) | one bundle, one fibre | the proteins of a fibre from skin to rods (the dystrophin group) |

What is weak in those that are there: small and dim over the nerve's ending; small figures in the hall with the network on; the synapse's is wider than the picture at the last stop. Nobody has moved through one with a headset on
and said how it was.
