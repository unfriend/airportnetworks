**Reading the tables.** *w* is log10 of the view's width in metres: .3 is the whole figure (2 m), -8.4 is 4 nm. It is dive3's own Z (`packages/dive3/src/sets/dive.js:4`) and the film layer's `lw` plus .30. Triangles are what a view draws, in thousands (k). MB are file sizes. "est." is my estimate. "Make" is new work; "bridge" is an honest join of two existing parts.

## One rule for all five

Each organ has one SITE: a point and a turn in the figure's metre frame. Everything below hangs there in true metres. The figure turns or tips on its stand while w goes from .3 to -.3; the hall never moves.

## 1. Nose (`packages/infection`)

SITE: the soft palate, `world.js:29` (.2500, 1.5230, 0), the person's left side to the viewer.

| w | Seen | Set | Unit | k / MB | Hand-over to next |
|---|---|---|---|---|---|
| .3 to -.3 | figure, head cut open | figure, `head.js` | .01 m | 120 / 1.58 | make: fit to each neck |
| -.3 to -2.1 | nose, throat | `head.js` | .01 m | 120 | exists |
| -2.1 to -4.3 | the moving lawn | `carpet.js` | 1 um | 47 to 101 / 1.32 | exists |
| -4.3 to -5.5 | between hairs, slime | `cell.js`, `gel.js` | 1 um, 1 nm | 153 / 2.03 | exists |
| -5.5 to -6.7 | **end A:** virus at the door | `virus.js` | 1 nm | **221** / 1.22 | end |
| -5.2 to -5.7 | **end B:** nucleus, copy room | `core.js` | 1 um | **229**, then 121 / 1.43 | end |

The levels exist, but the story's path goes in and out. The explorer needs a straight path and one held story moment at each stop. The two bold counts are from a pretend headset and are over the 150k budget, so they need thinning.

## 2. Liver (`packages/dive3`)

SITE: front of the right lobe. On the atlas capsules: woman (-.063, .33, -.008), man about (-.063, .37, .09).

| w | Seen | Set | Unit | k / MB | Hand-over |
|---|---|---|---|---|---|
| .3 to -1.2 | figure opened, whole liver | atlas liver, thinned | 1 m | 12 est. / .3 est. | make: press 30 mm round the SITE onto dive3's curve (`PL.body.dome`) |
| -1.2 to -2.3 | skin, lobules glimmering | `liver.js` | dive3 | 7 / part of 1.13 | exists |
| -2.3 to -3.4 | lobules | `lobule.js` | .1 mm | 1.7 a tile / 1.55 | exists |
| -3.4 to -4.5 | cell plates, blood channels | `cells.js` | 1 um | 42 / .88 | exists |
| -4.5 to -5.3 | inside one cell | `cell.js` | 1 um | 69 / 1.48 | exists |
| -5.3 to -6.6 | nucleus | `nucleus.js` | 4 um | 13 / .74 | exists |
| -6.6 to -8.4 | chromatin, helix | `chromatin.js`, `helix.js` | 1 nm | up to 15 a part / 1.17 | end |

We drop dive3's person and its belly standing open "like a tent". Looking straight at a standing figure equals dive3's straight look down, so by my reckoning the figure only has to tip back about 50 degrees.

## 3. Heart (`packages/muscle`)

SITE: front wall of the left ventricle, near (.06, .43, -.01) in the woman and (.06, .45, .09) in the man.

| w | Seen | Set | Unit | k / MB | Hand-over |
|---|---|---|---|---|---|
| .3 to -.9 | beating heart in the chest | `heart.js` in place of the atlas heart | 1 mm | 60 / 2.08 | make: fit per sex |
| -.9 to -3.7 | wall in sheets, net of heart cells | `heart.js`, `heart_cells` | mm, um | 66, 42 / same | exists (one zoom of 1,300 times) |
| -3.7 to -5.2 | **inside one heart cell** | new | 1 um | 100 est. / 1.0 est. | make |
| -5.2 to -6.5 | sarcomere (one repeat of the motor) | `sarco.js`, heart lengths | 1 um | 55 to 140 / .83 | bridge |
| -6.5 to -7.9 | motor protein | `head.js` | 1 nm | 126 / .68 | end |

**Shared with the arm:** the lattice, the thick and thin threads, titin. **Different in the heart** (textbook, not checked): a shorter sarcomere (about 1.8 to 2.2 um), a third of the cell filled with mitochondria, one tubule at each Z line, short branched cells. `head.js` already uses heart proteins, so the heart is its true home and the arm must say so.

## 4. Muscle with its nerve (`packages/muscle`)

SITE: right biceps. The atlas has no arm muscles or arm bones.

| w | Seen | Set | Unit | k / MB | Hand-over |
|---|---|---|---|---|---|
| .3 to -.7 | right arm opened | `arm.js` | 1 mm | 30 est. / 1.78 | make: fit to both figures |
| -.7 to -3.5 | **cut through the biceps, bundles, fibres** | new | 1 mm | 90 est. / .9 est. | make |
| -3.5 to -7.3 | **end A:** nerve ending, bubbles, one channel | `gap.js` | 1 um | 138 / 1.53 | bridge: thicker fibre |
| -3.5 to -7.9 | **end B:** fibre, sarcomere, motor | `sarco.js`, `head.js` | 1 um, 1 nm | 140, 126 / shared | bridge: thicker fibre |
| -1.6 to -4 | side stop: nerve cell in the neck | `cord.js` | own | 133 / 2.00 | make: place at C5 to C6 |

`cord.js` draws fibres six times too wide, and `gap.js` a fibre of 8 um radius (real: about 25). A ruler stands beside these views, so both are corrected. `endo3d`'s junction (289k) is too heavy and lit differently; it stays a reference.

## 5. Brain (`packages/cdk5live`)

SITE: the arm area of the left motor cortex, about MNI (-34, -22, 58), not checked on the mesh. This place moves the right arm, so it links to way 4.

| w | Seen | Set | Unit | k / MB | Hand-over |
|---|---|---|---|---|---|
| .3 to -.7 | skull lid lifts | new, after `bust.js` | 1 m | 25 est. / .3 est. | make |
| -.7 to -2.2 | folded brain, wet, with vessels | `brain.js`, redressed | 88 mm | 45 est. / .9 est. | bridge: fit exists, `packages/pet3d/src/models/body.py:84` |
| -2.2 to -3.8 | **block of cortex, layers, cells** | new | 1 mm | 110 est. / 1.6 est. | make |
| -3.8 to -5 | one neuron, one thorn | new, grown | 1 um | 100 est. / 1.2 est. | make |
| -5 to -6.6 | synapse among packed neighbours | `synapse.js`, reset | 1 um | 121 + 25 est. / 2.84 | make surroundings |
| -6.6 to -7.4 | receptors | `mols.bin` | 1 nm | 8 / .55 | end |

**The measured H01 cell** is allowed by its wording for `cdk5live` only. Our own grown cell is therefore the default.

## The look against the flu

| Verdict | Steps |
|---|---|
| Equal | flu levels; dive3 from lobules down; heart outside, wall and cells; nerve ending; motor protein |
| Relight, add neighbours | whole heart, muscle fibre and sarcomere (small, in dark empty rooms) |
| Redo | brain (matt, plastic), neuron (thin lines on black), synapse (floats alone), dive3's open belly |

## Shared bottoms

- **DNA:** dive3's chromatin and helix sit under every cell with a nucleus. Outside the liver the copying machine and albumin label go, with the line "the same DNA, this gene is not read here".
- **ATP synthase** (`packages/future`, 1.33 MB) sits under liver, heart and muscle, through one new opened mitochondrion (w -6 to -7).
- **The living cell** is needed under none of the five. It serves only shallow organs, labelled a general cell.
- **Red cell and haemoglobin** (`packages/starter-film`, .48 MB, w -5 to -8.2) open as a side door from the liver's channels and the heart's capillaries. An artery wall comes later.

## Order and size

Nose, liver, heart, muscle, brain: from least missing to most. The nose sets the bar and the liver proves the second light. All five need about 33 MB (est.), loaded organ by organ. From figure to helix takes about 15 s at top speed, 30 s at half.

DECISIONS
1. Every organ has one SITE (a point and a turn in the figure's metre frame), and all levels below it hang there in true metres.
2. The figure, never the hall, turns or tips on its stand while w goes from .3 to -.3, so the wearer's surroundings stay still.
3. The nose way is the flu story's levels unchanged from the head section down, on a new straight path with one held story moment at each stop and two ends: the virus at the door and the nucleus.
4. The flu's door (221k triangles) and nuclear gate (229k) are thinned to 150k for the explorer, because my pretend-headset pictures showed both over budget.
5. The liver way is dive3 from the liver's own skin down (w -1.2), hung as one block that keeps its own light; its person, belly wall and tent are dropped.
6. Muscle's measured heart replaces the atlas heart from body size on, fitted to each sex, so there is no hand-over to see in the chest.
7. The inside of a heart cell (w -3.7 to -5.2) is new; the heart's sarcomere is the arm's engine with the heart's own lengths, tubules and mitochondria.
8. The motor protein level counts as the heart's own, since its structures come from heart muscle, and the arm's label says so.
9. The arm gets a new true-size cut through the biceps, and the fibre round the nerve ending and the sarcomere is redrawn at its real thickness of about 50 um.
10. The arm way has two ends, the nerve ending and the engine, with the nerve cell in the neck as a side stop; endo3d's junction is not used in version one.
11. The brain way starts at the arm area of the left motor cortex, because its surface faces up and out and it moves the right arm of way 4.
12. A new block of cortex, cut like the flu's lawn, closes the gap between brain and neuron, and the same generator grows the neuron we stop at.
13. The H01 cell is not shown unless the owner widens its permission, because the present wording covers cdk5live only.
14. The cdk5live brain, neuron and synapse are re-dressed in the flu's light and materials; as they stand they do not reach the flu's look.
15. dive3's chromatin and helix end every way that has a nucleus, without the copying machine and the albumin label outside the liver.
16. ATP synthase is the shared second end under liver, heart and muscle; The living cell is used only for shallow organs and is labelled a general cell.
17. The build order is nose, liver, heart, muscle with nerve, brain, with the red cell and haemoglobin as a small side door after the liver.

NEEDS
Figures: for each sex and each organ a SITE as position in metres plus a turn, in the figure's frame (atlas frame: +x the person's left, y up, z front).
Figures: opening states as params from 0 to 1 for head section, belly, chest, right arm and skull lid, and the atlas liver, heart and brain each able to be hidden alone.
Figures: the woman's midline face and neck profile must follow packages/infection/src/models/you-profile.json, or the head section will not meet the neck; the man's profile is needed as the same kind of point list to warp the head to.
Figures: right shoulder, elbow and wrist positions in metres for both figures, to fit muscle's arm.
Zoom and path: one number w (log10 metres of view width, falling), a list of branches per organ (nose A and B, arm A and B, side doors), and a seat and turn for each branch and width.
Zoom and path: a level that runs its own engine as one block, called as diveApply(Z) with Z = w, and a held story moment per level in place of the infection levels' own time windows.
Zoom and path: the headset's focus must be able to sink from the film layer's place (1.25 m ahead) to dive3's (1.2 m ahead, .7 m under the eyes) between w -.4 and -1.3.
Shell and loading: data and shaders loaded, warmed and freed by organ, with a line on show when a level is not there yet.
Shell and loading: a decision on where shared data lives, since about 33 MB for the organs plus about 25 MB for the globe, plus Vienna, hall and figures passes the 64 MB package limit of check.mjs.
Build: new names for clashing parts, namely the sets cell (dive3, infection), head (infection, muscle) and the light objects.
Networks: for each way the widths at which the switch is on and with which data, and the reason text where it is off; the flu's partner proteins are already in the nucleus at w -5.7.
Ruler: one ruler for all ways in true metres, reading w, with names given per level.

WORK
medium | Nose: straight path, held moments per stop, fit of the head section to the woman's neck <- packages/infection/src/sets/{head,carpet,cell,gel,virus,core}.js, way.js
small | Nose: thin the door and gate views from about 225k to 150k triangles <- packages/infection/src/sets/{virus,cell,core}.js
medium | Nose: warped copy of the head section for the man, with his own SITE <- packages/infection/data/head.bin, src/models/head-fit.json
large | Liver: host dive3 from w -1.2 down as one block with its own light, and sink the seat's focus <- packages/dive3/src/sets/{dive,look,liver,lobule,cells,cell,nucleus,chromatin,helix}.js
medium | Liver: thin the two atlas livers, press the site onto dive3's curve, give them its skin picture <- Human Reference Atlas livers, packages/dive3/data/organs.bin
medium | Heart: fit the measured heart into both chests, light it as part of the body <- packages/muscle/src/sets/heart.js, data/heart.bin
large | Heart: inside of one heart cell with mitochondria, nucleus, tubules and strands <- new
small | Heart: sarcomere with the heart's lengths and surroundings <- packages/muscle/src/sets/sarco.js
medium | Arm: fit arm to both figures at 30k triangles close and 6k far <- packages/muscle/src/sets/arm.js, data/arm.bin
large | Arm: true-size cut through the biceps, from 55 mm down to single fibres <- new, outline from packages/muscle/data/cord.bin
medium | Arm: fibre of real thickness round the nerve ending and the sarcomere, with neighbours and better light <- packages/muscle/src/sets/{gap,sarco}.js
small | Arm: nerve cell in the neck as a side stop <- packages/muscle/src/sets/cord.js
medium | Brain: skull lid and drawn-back skin for both figures <- after packages/muscle/src/sets/bust.js
medium | Brain: thin the folded brain to 45k, new wet surface and vessels, placed by the existing fit <- packages/cdk5live/data/brain.bin, packages/pet3d/src/models/body.py
large | Brain: block of cortex and the generator that grows its cells, with one neuron and one thorn drawn close <- new
large | Brain: synapse in new materials, packed among neighbours, with the receptors in its membrane <- packages/cdk5live/src/sets/synapse.js, data/{synapse,mols}.bin
small | Shared: chromatin and helix under other cells, without the copying machine and gene label <- packages/dive3/src/sets/{chromatin,helix}.js
medium | Shared: an opened mitochondrion leading to ATP synthase <- packages/future/src/sets/atp.js, plus one new level
small | Side door: red cell and haemoglobin from the liver's channels and the heart's capillaries <- packages/starter-film/src/sets/{cell,globin}.js

RISKS
No frame time was measured: triangle counts come from a pretend headset in software graphics, and every comfort claim (tipping figure, sinking focus, turns) is untested on a real headset.
Two light families meet at the liver's skin and wherever another organ's nucleus hands over to dive3's chromatin; a colour step could show there until it is tuned.
The flu's levels are tied to story times; holding a moment and entering it from another side may show parts that were never meant to be seen.
The brain is the weakest way: five of its six steps are new or remade, and the cortex block decides whether it reaches the flu's look.
The motor cortex site is a textbook coordinate, not checked on the mesh; I found no precentral fold by name in the atlas file, only the postcentral one.
The man's head needs a warp of the woman's section; its outlines were drawn by hand, so a large difference in profile could distort the nose or throat.
The heart comes from one published model set and must be fitted to two chests; the vessels of the atlas may not meet it cleanly.
The heart cell's inside rests on textbook figures not checked here; a mouse heart volume (OpenOrganelle jrc_mus-heart-1) is listed publicly with images and nuclei only, and its licence was not checked.
The terms for the averaged brain (FreeSurfer fsaverage and MNI) are still marked to fill in docs/data-and-permissions.md and must be settled before main.
All triangle and MB figures marked est. are estimates, and new sets here have tended to grow; the arm and brain ways could pass their share of the package limit.

QUESTIONS
May the measured human nerve cell from The living neuron (the published H01 cell, tissue removed in an operation, patient not named) also be shown in the body explorer with the same credit? (a) No, only a cell we grow ourselves, which needs no new permission (Recommended); (b) Yes, as the one cell we stop at, credited and labelled as coming from another person's temporal lobe.