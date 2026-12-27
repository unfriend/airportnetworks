**One switch, "Network", sits on the panel and in the headset footer. It stays on while you travel. At each size it lights the network that truly belongs there, on the real place, or gives one line saying why there is none.** Widths are the picture's width in metres, as powers of ten (Z). I counted the numbers today from the data files unless marked.

## Three corrections to what we assumed

1. **The liver's "real cell contacts" are not contacts.** They are neighbours by distance (`packages/topo/src/SPEC.md:150`). Only the healthy patch of 110 cells has stored links. The large window (6,716 cells, 19,897 links) is full of scar and stays out of a healthy body.
2. **The network of all 658 body scans has no brain.** The healthy volunteers' network has the brain, but no heart or lungs.
3. **417 of those 658 scans are of people with cancer.** The panel says so.

## What the switch shows

| Size (Z) | Place | Network, and how much is drawn | Source, and whose word we need |
|---|---|---|---|
| Globe, 7.3 to 6.0 | all | 3,214 airports, 18,858 routes, as in `airports3d` | OpenFlights, ODbL; nobody's |
| Over Austria, 6.0 to 5.0 | all | Vienna's 139 direct routes only | same |
| City to hall, 5.0 to 0.8 | all | **off** | |
| Body, 0.8 to -0.7 | all, woman and man | 11 organs, 25 links; or healthy volunteers, 11 organs, 34 links | Geist, Med 2025, Figures 2A and 3A, CC BY 4.0; licence enough, tell the authors |
| Organ, -0.7 to -2.0 | liver 4 links, heart 9, muscle 4, brain 8 (volunteers) | the chosen organ's own links, running out of the picture to named ends | same |
| | nose | **off** | |
| Tissue, -2.0 to -4.0 | liver | 110 cells, 210 links (centres at most 26 µm apart) | HistoPLUS cells, CC BY 4.0; the topology authors' word before `main` |
| | muscle | one nerve cell and its fibres: 92 drawn, 209 to 750 in life | textbook sources, our model (`muscle/src/notes/cord.md:15,53`) |
| | brain | one real nerve cell: 900 of its 10,893 touch points | H01, CC BY 4.0; the owner must widen a rule |
| | nose, heart | **off** | |
| Cell, -4.0 to -5.5 | liver cell, airway cell, the general living cell | 9,905 proteins at their address, 900 of 98,292 links | Menche 2015 (permission given for `ppicell`; ask if it covers this); the Protein Atlas's terms still to confirm |
| | airway, second button | the 1,184 proteins flu is known to hold, 1,049 with an address | IntAct, CC BY 4.0; nobody's |
| Inside, -5.5 to -7.0 | all five | a small named network on the real machine (next table) | Menche map, as above |
| Molecules, below -7.0 | all | **off** | |

**The small networks are the best part, and new.** We pick the proteins of one machine, set each where it sits in the model, and join those the map joins.

| Place | Machine | Proteins | Links |
|---|---|---|---|
| Nose | gate of the nucleus | 25 | 75 |
| Liver | start of the albumin gene | 17 | 38 |
| Brain | synapse | 44 | 113 |
| Muscle | nerve-muscle junction | 26 | 32 |
| Muscle | sarcomere, the unit that contracts | 34 | 52 |
| Heart | sarcomere | 26 | 29 |

My lists are from general knowledge; a scientist must read them.

## Does the network differ by organ?

We know of no measured whole network for the liver alone, or for any other organ. So:

- The protein map is **one map for every cell**, and the panel says so.
- What honestly differs is where things sit in the cell, and which machine you stand in. Heart and arm muscle use partly different proteins in the same machine.
- **Second step:** dim the proteins the Atlas does not find in liver, heart, muscle, nerve or airway cells. That table is not in our repository (not checked). It would tell us which proteins are there, never which links are.
- **Left out:** the muscle authors' tissue layers. They cover only 1,182 disease genes and are unpublished. Also the CDK5 map (a second, different protein map), the LBI tour's synthetic map and the endotype module.

## Words on screen

| Where | Line |
|---|---|
| Globe | "3,214 airports, 18,858 routes. This is how a flu travels." |
| Body | "Organs whose sugar use rises and falls together, over 658 scans of healthy people and people with cancer. Not wires, not signals." |
| Body, second line | "One network for both figures: the study compared 55 women and 55 men and found no clear difference." |
| Liver tissue | "110 real cells from a healthy liver, another person's. A line joins near neighbours." |
| Nerve cell | "Other cells touch this one at 10,893 places. We show 900. We don't know whose they are." |
| Motor unit | "One nerve cell and its muscle fibres. They pull together." |
| Cell | "9,905 proteins, each at its main address. 900 of their links are drawn. The map is the same for every cell." |
| Machine | "Proteins of this machine, joined where they are known to meet." |

**When it is off:**

- City: "Our data joins airports, not streets or people."
- Nose, as an organ: "The nose was not measured in the scans."
- Airway lining: "We drew these cells. A network of them would be made up."
- Heart tissue: "Heart cells are joined and beat as one. We have no map of the joints."
- Molecules: "Here you see the meeting itself: two shapes that touch."
- Another organ, below its own size: "No network of our own here yet."

**In a gap the switch stays on but greyed.** It shows the reason and one button, "Nearest network: the body", which travels there. A gap never borrows a network from another size.

## How it lies on the anatomy

- **Closed or opened figure:** the switch turns it to glass over 0.8 s and gives your own look back when switched off. A network is never drawn on closed skin.
- **Organs stay solid.** The links are lit cords, 3 to 9 mm thick by strength, arching 8 to 20 cm in front of the body so none cuts through an organ. Blue means the two rise together. Red, dashed, means one rises as the other falls.
- **From the organ inwards nothing turns to glass.** The place's light falls to 45 % and its colours pale, so the wet tissue stays readable behind bright beads. This uses the set's own `gain` and fog in the film layer.
- **Liver tissue:** the slice from `topo3d` (640 µm wide) comes to rest on the cut face like a glass slide, with its own cells under its nodes. Laying foreign cells onto our drawn ones would be false.
- **Cells:** beads take a brighter tone of their organelle's colour and links are warm gold. A link into the nucleus goes through a real gate, as in `ppicell3d/src/sets/net.js`.
- **Coming in, 1.4 s:** the light falls, nodes spread from the chosen place, then links, strongest first. **Going out, 0.5 s.** While you zoom it only cross-fades over 0.25 powers of ten, so growth never replays and at most two networks show.

## Picking

- Point for a name, press to select. Only that node's links stay; the rest drops to 20 %.
- **The panel shows:** name, address, number of links, up to 12 partners as buttons, source, and what is drawn or made by us. Example: GRB2, 871 links.
- An organ button shows its links in words: "Liver and spleen rise together (0.42)". Pressing "Spleen" travels there.
- A page also has a search field. A headset uses the partner buttons.

## Drawing and the shared parts

| Part | Used for |
|---|---|
| `NETG` | links as a graph, neighbours, paths (`tools/nets/SPEC.md:47`) |
| `NETK` | the pick tree only: 3 to 15 µs a ray, at most every 100 ms |
| `NETVS` | the selection's shape for shared rooms |
| `NETD`, `NETV` | **not used.** They have their own light, straight lines and fitted box, so they would not match the flu story's look. |
| `FX.beads`, `FX.links`, `FX.threads` | the drawing itself, in the same light as the anatomy |

**Headset ceiling below the globe:** 4 draws, 25,000 triangles, 900 links, and 300 for a picked protein. The 9,905 beads cost 19,800 triangles. I estimate at most 1 ms on the graphics chip; not measured. The bench gave about 0.15 ms per 1,000 ribbons near the eye. The place gives up as many triangles as the network takes. On the globe the airline network is already inside that story's 78 to 82 % load.

**Data:** one file of about 1 MB (my arithmetic) holds names, links and three sets of addresses. It is fetched when the switch is first on at a cell. The other networks together are under 50 KB.

DECISIONS
N1. There is one Network switch; it stays on while you travel, and at each size it shows the network belonging there or one line saying why there is none.
N2. Networks change by picture width at powers of ten 6.0, 5.0, 0.8, -0.7, -2.0, -4.0, -5.5 and -7.0, cross-fading over 0.25, with never more than two on show.
N3. The globe shows all 18,858 airline routes; from 1,000 to 100 km wide only Vienna's 139 direct routes; from there to the hall it is off.
N4. The body shows the published organ network of all 658 scans (11 organs, 25 links), the same for the woman and the man, and changes to the healthy volunteers' network (34 links) when the brain is chosen.
N5. At organ size only the chosen organ's own links are shown (liver 4, heart 9, muscle 4, brain 8); the nose has none.
N6. The liver's tissue network is the healthy patch of 110 cells and 210 neighbour links, on a real slice laid over our liver; the scarred window of 6,716 cells is not used.
N7. Muscle tissue shows one nerve cell and its fibres; brain shows 900 of the 10,893 touch points on one real nerve cell.
N8. The protein map is laid only into cells that have rooms: the liver cell, the airway cell and the general living cell, each protein once at its main address, 9,905 beads and 900 links.
N9. Inside the cell each of the five places gets a small named network on its real machine: nucleus gate, albumin gene start, synapse, nerve-muscle junction and sarcomere.
N10. The panel says the protein map is the same for every cell; dimming the proteins not found in a cell type is a second step, and no link is ever called organ-specific.
N11. The muscle authors' tissue layers, the CDK5 map, the LBI tour's synthetic map and the endotype module are left out.
N12. At body size the switch turns the figure to glass and gives the earlier look back; from the organ inwards nothing becomes see-through and the light falls to 45 %.
N13. Networks are drawn with the film layer's own makers so they share the anatomy's light; NETG, NETK's pick tree and NETVS's selection are used, NETD and NETV are not.
N14. In a headset a network below the globe may take at most 4 draws and 25,000 triangles, and the place behind it gives up the same number.

NEEDS
From the zoom part: Z (log10 of the picture's width in metres, eased), the place ('globe', 'body', 'liver', 'nose', 'brain', 'muscle', 'heart', 'other'), the figure ('woman' or 'man'), and go(place, Z) for the 'Nearest network' button and for travelling to a picked organ.
From the figure part: for both figures one point in metres, plus a mirrored one for paired organs, for the 13 organ names in PET_DATA.organs, and the skin's front so that cords arch clear of it.
From the figure part: the look as a value (0 closed, 1 opened, 2 glass) that the switch may borrow and hand back, with the 13 organs still solid in glass, a lighter muscle and marrow stand-in included.
From the liver part: sample points in micrometres for each room of the liver cell (cytosol, nucleus, nucleolus, ER, Golgi, mitochondria, lysosomes, peroxisomes, skin, nuclear envelope, small bubbles) and the places and directions of its nuclear gates.
From the liver part: a flat resting place about 0.7 mm wide on the lobule's cut face, at Z about -3.1.
From the nose part: the same room points and gates for the airway cell, and the nuclear gate as a named model at Z about -6.
From the brain, muscle and heart parts: named anchor points on the synapse, the nerve-muscle junction and the sarcomere (Z disc, titin, thick and thin filament, M band), and the cord's motor unit as a level in metres.
From the light and frame part: one value per set, dim 0 to 1, that takes light to 45 % and raises the haze, and a lighter level of each place that frees 25,000 triangles while a network is on.
From the loading part: a late fetch of one data file (netmap.bin, about 1 MB) with the drawing programs made ready before the first show.
From the panel part: one card with title, two lines, a drawn-of-total count, a source line and up to 12 buttons, on the page and in the headset, and a greyed state of the switch with one button.
From the shared-room part: plain fields net (0 or 1), netOf (which body network) and netSel (NETVS's selection) in state(), with a COLLAB_V.

WORK
{"what":"The switch itself: choosing the network by size and place, the cross-fades, the greyed state with its reason, the button to the nearest network","size":"medium","reuse":"new, on the level windows of wayPath (tools/engine/e1_head.js)"}
{"what":"Airline network on the globe and Vienna's 139 routes over the region","size":"small","reuse":"packages/airports3d/src/sets/routes.js, ports.js and arcs.js"}
{"what":"Organ network in both figures: cords in front of the body, dashed for the opposite ones, both networks, the organ-size view","size":"medium","reuse":"packages/pet3d/src/sets/web.js and packages/pet/src/sets/data.js (two networks cut out, about 4 KB)"}
{"what":"Liver tissue: the slice laid on the cut face with 110 cells and 210 links","size":"medium","reuse":"packages/topo3d/src/sets/slice.js with data/slice.bin (0.59 MB); the patch from packages/topo/src/sets/data.js"}
{"what":"Muscle's motor unit and the real nerve cell's touch points as networks, with picking","size":"small","reuse":"packages/muscle/src/sets/cord.js and packages/cdk5live/src/sets/neuron.js"}
{"what":"The protein map as one file, and its addresses in the liver cell and the airway cell (the general cell has them)","size":"large","reuse":"packages/ppicell/src/sets/pdata.js, packages/ppicell3d/src/models/place.py, packages/ppicell3d/data/net.bin"}
{"what":"Drawing the map in a cell: beads, links through real gates, one protein's own links, the flu's 1,184","size":"medium","reuse":"packages/ppicell3d/src/sets/net.js for the paths, packages/infection/src/sets/core.js for the bead look, FX.beads and FX.threads"}
{"what":"Six small named networks: lists, places on the models, a page of sources, a test that each link is in the map","size":"large","reuse":"new; links counted from packages/ppicell/src/sets/pdata.js"}
{"what":"Picking, the card and the room's fields, page and headset","size":"medium","reuse":"NETG, NETK.grid, NETVS.sel (tools/nets/SPEC.md); the default PANES"}
{"what":"Second step: dimming proteins not found in a cell type, from the Protein Atlas's tissue table","size":"medium","reuse":"new data, terms to confirm"}
{"what":"One headset round, network on and off, at body, liver cell and synapse","size":"small","reuse":"tools/bench/bench.mjs ab"}

RISKS
Frame time: the flu story's weakest chapter already takes 8.92 ms of the 8.33 ms there is at 120 Hz, so a network on top fits only if the place gives up triangles; my 1 ms is an estimate and nothing was measured.
The organ network is easily misread as wiring or signals; the wording must hold in the voice and on the labels too.
The organ links are partial correlations: 25 are printed numbers, but the healthy volunteers' 34 were read off a figure and must be labelled so.
The Protein Atlas's addresses come from cells grown in the lab, not from a liver or a nose (from general knowledge, not checked); the panel's source line has to say it.
The six small networks rest on my own protein lists; until a scientist has read them they stay on dev.
Some machine proteins have no link among the others in the map (5 of 26 in the heart, both heart myosins among them); they stand unlit with 'no link in this map', which can look like a fault.
Three rights are open before main: the topology authors on public showing, whether the interactome's permission covers a new use, and the Protein Atlas's terms.
Red and blue cords are hard for some eyes; the dashes and the words must carry the meaning without colour.
Placing 9,905 proteins in two more cells needs finished cell models with known rooms, so this comes late in the order of work.

QUESTIONS
May the body explorer show the real, published nerve cell (H01, CC BY 4.0) and its touch points? Our rule allows it only in The living neuron. (a) Yes, credited, and widen the rule to this explorer (Recommended). (b) No: draw a nerve cell of our own, with no network at that size.
Three groups' data would be used in a new place: the interactome (Jörg Menche), the liver cells (the topology authors) and the organ network (Barbara Geist's paper, open licence). (a) Send each a short message now and keep the explorer on dev until they answer (Recommended). (b) Build first, ask when there is something to show. (c) Leave out what needs a word: the liver tissue network goes, and the protein map goes too if its permission does not cover this.