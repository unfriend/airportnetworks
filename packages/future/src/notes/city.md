# The city (`sets/city.js`, `models/city.mjs`, `data/city.bin`)

The interactome as a town at blue hour, about ten minutes after sunset: 3.4 km across, on a bay with hills round it.

## What is real, and where it comes from

- **The network** is the story's own (`sets/data.js`, `data/net.bin`: 13,460 proteins, 141,296 links, in this map):
  Menche et al., *Science* 347, 1257601 (2015), as the story *Back into the cell* holds it (`packages/ppicell`). Credit line: the
  chapter's own, *Menche et al., Science (2015)*. No download was used for this set.
- **Every building is one protein** (a tower's foot, a setback or a church's nave belongs to the same one). It stands where the
  network's flat layout (`D.place.flat`, 1.2 times as wide) puts it, moved just enough to line a street: half of them by under
  12 m, 95 in 100 by under 39 m, the most by 137 m, all of 3.4 km. TP53 was not moved. The exception: the 15 houses round the one
  square we land on were brought up to it, by 152 m at the most.
- **Height goes by the number of partners**, 6 m and half a metre a partner (`TOWN.height`; the same line stands in both files):
  230 m for TP53's 448, 441 m for GRB2's 870, the tallest, which carries its number. Nothing is raised by hand.
- **Streets are the links.** Each of the 141,296 links was sent along the way that costs least between the blocks; streets that many
  links share are cheaper to use, so they bundle. A street's width, lamps and traffic go by how many links run along it (the
  busiest piece: 12,472). 2,876 pieces in five widths, 22 bridges. 34 links find no way over land and bridges and are left out.
- **Quarters** are the network's communities; the ten named ones are `D.mods`.
- **TP53's light** (`city_hub`): the 448 partners' houses, and the streets that lead to them (763 pieces).
- **The route** (`city_route`): a shortest path in the network, TP53 - CDK4 - RPRM - TMEM79 - ABO, walked through the
  streets, 1.9 km; its three stops are named as the light reaches them.
- **Diseases** (`city_dis`): genes linked to multiple sclerosis (45 in the map) and rheumatoid arthritis (47) by the large
  genetic studies, and the genes of the peroxisomal disorders (27). Each was held against a published source: `notes/diseases.md`
  has the sources, what was struck out, and how far apart the three lie. That the first two overlap and the third lies apart
  comes out of the lists and the plan; it was not arranged.

## What is drawn, not measured

Water, river, hills, the far country and its towns, boats, trees, lamps, what kind of building stands in which quarter (13 well
connected proteins of the old town stand as churches, at their own height), colours, windows and which are lit, cars, red lamps, the
towers' tops, the square and all that stands on it. The square's paving is `sets/crowd.js`'s, course for course, and its things
stand where that scene has nobody.

## How it is made

`node packages/future/src/models/city.mjs` (30 to 90 s; Node, and what `lib.mjs` needs for pictures) writes `data/city.bin`, or the
same into the folder `FUTURE_DATA` names. It reads `sets/data.js`, `data/net.bin` and `data/crowd.bin`: **run it again after either
changes** (from the crowd it takes where the woman stands and where the people are). `--plan f.json` stops after the plan;
`--maps dir` writes the ground's pictures. ImageMagick on the build machine writes every webp at one quality whatever `webp(...)`
asks: to make a picture smaller, blur it or make it smaller.

- **The plan**: a grid that bends with each quarter, blocks closed round a court (633 of 1,373) or in rows, towers on their own
  lots, 52 of them on a wider foot, a round place about TP53.
- **Houses** are drawn from the side you stand on (3 or 4 faces a copy), their windows, floors and roofs worked out in the shader and
  averaged where a window is smaller than a dot. Tall ones end in setbacks, a steep roof or plant behind a rim (more copies). They
  stand in the order in which they begin to rise (`cut`), so a town half built draws half.
- **TP53's tower** is a mesh of its own: a foot, three setbacks, a lantern. Awake (`city_hub`) its edges and lantern light up, its
  partners' windows turn gold, and what stands between .07 and .19 units from it dims.
- **Lamps**: the light of 7,001 is one picture of the whole ground (2048 x 2048, one byte), read by ground, walls, water and
  trees. Red ones stand on the tallest of any group over 61 m, none nearer than 56 m to a taller one, and blink slowly.
- **Water** mirrors the sky, the lamps drawn out towards you and, from the picture `mass`, the lit fronts behind the shore; what
  breaks them up lies in long low waves along the quay.
- **The country round about** has its own three pictures (`farShore`, `farWood`, `farGlow`) and 7,270 lights, boats among them.
- **Sky**: a cylinder 40 units off adds the dusk over the story's backdrop. In the dive the bay reaches further than that; past it
  the ground leaves the dusk to the cylinder (`uOr`), or a bright stripe stands on the horizon.
- **The square** is one mesh (51,000 triangles; 10,600 and 22,000 from the air), its shade and lamplight baked at the corners; the
  stones' light is a picture (`squareOn`). It takes over at 8.5 times life in the dive. From 12 times up, copies of the houses,
  streets, lamps and trees sorted by distance from the square take over, so only what the haze leaves is drawn.
- `city_rise` 0 lies exactly on `net` at `net_flat` 1; the town starts a sixth less wide than it ends. A house's bead sinks as the
  house rises (`when` times a half; the same numbers stand in `rose`, `put`, `gone` and the beads' shader).
- `city_dive` 1 ends where `crowd` begins: the square is lit by its lamps until `crowd_a` rises, then turns to that scene's light
  within .22 of it; the stones go once the crowd's lie over them, the houses go into the haze, the things piece by piece.
- Labels: a thin line leads from each district's, disease's and stop's name down to what it names (`LE`); TP53's and ABO's names
  step back while districts or diseases have the word (`calm`).
- Views: `square` is the crowd's own; `arrive` is lower (10 degrees) and looks up at the lit fronts, for the moment before.
- In a room (AR) the bay is a round slab 2.76 units across with a crisp edge and a side 3 cm deep; the far country, its lights and
  the sky are left out.

## Numbers

`data/city.bin` 1.57 MB. City view 131,000 triangles in 10 draws; hub 134,000 in 13; districts 133,000 in 13; route and diseases
136,000 in 16; square 52,000 in 10. Unpacking: 100 steps, about 110 ms together, the longest 6 ms in software Chromium.

## Licences

Own work throughout, but for the network (above). No picture, model or texture of others is in the file.

## What is weak

- Measured only by `src/cost.mjs`, never in a headset: its estimate does not know how long the ground's and the houses' shaders are.
- For about .2 s of the join (170 to 170.2 s) both sets together stand at 200,000 to 220,000 triangles; for about .3 s of the dive
  (219.2 s) the town and the first step of the square stand at 142,000.
- Houses other than TP53's are boxes: no L-shapes, and close up away from the square their fronts are flat. Trees in the town are one
  flat piece each.
- Cars keep to their street: at a crossing they pass through each other.
- The mainland next to the town is dark and nearly bare close up.
- Moving about in the square in explore mode, the side the streets come in from has gaps, and the nearest ordinary houses look plain
  beside the square's own.
