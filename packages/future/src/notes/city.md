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
towers' tops, the square and all that stands on it. The square's paving is in `sets/place.js`, for this set and `sets/crowd.js`, and its things
stand where that scene has nobody.

## How it is made

`node packages/future/src/models/city.mjs` (30 to 90 s; Node, and headless Chromium for the pictures) writes `data/city.bin`, or the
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
- **Lamps**: the light of 7,001 is one picture of the whole ground (2048 x 2048, one byte), read by ground, walls, quays and
  trees. All small lights are one draw, sorted by what they are (`lP.w`: lamps, far lamps, red ones, their light on the water,
  pools of coloured light on the ground, boats' lights); the pools stand last and are drawn only in a chapter that has some. Red ones stand on the tallest of any group over 61 m, none nearer than 56 m to a taller one, and blink slowly.
- **Water**: a tile of waves made at load (`tWave`, 256 x 256: slopes, height, and a softer swell), a wind's own, read at two sizes
  that pass through each other and a third close by; its smaller copies hold their mean, so what is finer than a dot is gone and
  nothing crawls. The sky in it goes by the angle (dark under you, light far off), with the last of the sunset drawn out towards
  you and lanes of wind. What stands on it is drawn on top, laid on the plane of the water and cut off at the shore picture
  (`shoreAt`), never by a taps loop in the ground's shader: one strip of light for each lamp near a shore, a bridge's and the far
  shore's among them, from its foot towards you, longer the flatter you look, broken by the same waves (in the lamps' draw); and
  the houses near the shore upside down (`mirror`), their lit rooms and a dark body, in the colour a chapter gives them.
- **Boats** (16): each goes round a long loop of open water of its own (`meta.boats`, found by the model file: clear of the shore, the
  bridges and the other loops). `boatAt` gives place and heading from the time alone; the hull, its lights and the wake (12 pieces
  that follow the curve) all ask it.
- **Quays**: the shore's line, made straight in 623 pieces where people live, stands as a low wall of stone in the bridges' draw; the
  rest is a ragged strip of shingle in the ground's shader. A house alone on a rock has a lamp by it.
- **The country round about** has its own three pictures (`farShore`, `farWood`, `farGlow`) and 9,762 lamps (the dimmest are left
  out as they load). The lamps grow as roads do: main streets out of a town's middle, side streets, lanes, each shorter and dimmer,
  dark further out; roads between the towns, lit in stretches; one along the shore. Kept as steps from lamp to lamp, their height
  taken from the drawn hills. `farGlow` is narrow, a glow along the threads and no disc.
- **Trees**: one face each with a crown cut out of it: round, tall and narrow, or broad. A street keeps to a kind; sizes from 1 to 4,
  gaps, tones; lit from the side the lamps are on.
- **What a chapter names** keeps its dark walls: the colour is in the lit windows, along the roof's edge, in the light at the
  foot, in the street and in a pool on the ground (`hoodCol` makes the ten colours equally strong as lights).
- **The way** is a street of light on the ground, white lamps going out and red ones coming back; it is drawn a little nearer to you
  than it lies, so low houses do not hide it and towers do.
- **Sky**: a cylinder 40 units off adds the dusk over the story's backdrop. In the dive the bay reaches further than that; past it
  the ground leaves the dusk to the cylinder (`uOr`), or a bright stripe stands on the horizon.
- **The square** is two meshes, shade and lamplight baked at the corners: the houses with their awnings and tables (`square`, 30,251 triangles; 6,286 and 12,351 from the air) and what stays when they go, fountain, lamps, limes and benches (`stay`, 18,214). The stones' light
  is two pictures: `squareOn` (lamplight, and the sky and the low sun as the houses leave them) and `stayOn` (the same as what stays leaves
  them). `skyline` holds the houses that stand highest at each bearing from the square, for the town far off. It takes over at 8.5 times
  life in the dive. From 12 times up, copies of the houses,
  streets, lamps and trees sorted by distance from the square take over, so only what the haze leaves is drawn.
- `city_rise` 0 lies exactly on `net` at `net_flat` 1; the town starts a sixth less wide than it ends. A house's bead sinks as the
  house rises (`when` times a half; the same numbers stand in `rose`, `put`, `gone` and the beads' shader).
- In the dive the stones, what stays and the sky are drawn by `sets/crowd.js` as soon as that set is on show (`PLACE.now(S).here`), with its
  people; here only while it is not (explore mode's view *square*). Both take their light from `sets/place.js` and `crowd_dawn`, so nothing
  changes when one takes over. As this set is hidden the town goes into the haze, the far houses first (`sunk`), all of it by `city_a` .25.
- Labels: a short line leads from the roof of one of its own houses to each district's, disease's and stop's name (`HO`, `DO`, `SO`:
  the house, and where the plate hangs from it). The places were searched for: each plate off its own district, off the others and off
  the pins, over all the turn of the story's views. A district's plate has its colour (class `hd0` to `hd9`: `engine/e3_story.js`,
  `labelEl`, and `engine/e5_xr.js`, `labelWords`); TP53's and ABO's names
  step back while districts or diseases have the word (`calm`).
- Views: `square` is the crowd's own; `arrive` is lower (10 degrees) and looks up at the lit fronts, for the moment before.
- In a room (AR) the bay is a round slab 2.76 units across with a crisp edge and a side 3 cm deep; the far country, its lights and
  the sky are left out.

## Numbers

`data/city.bin` 1.46 MB. City view 138,000 triangles in 12 draws; hub 141,000 in 15; districts 140,000 in 15; route and diseases
140,000 in 16; square 53,000 in 13 by itself, 159,000 in 17 with its people. By `tools/story/cost.mjs` 5.3 to 6.4 ms of the 11.1 from 168 to 222 s. Unpacking: 176 steps, the longest
31 ms on a machine three times over-busy. `update` 0.01 to 0.02 ms, nothing allocated.

## Licences

Own work throughout, but for the network (above). No picture, model or texture of others is in the file.

## What is weak

- Measured only by `tools/story/cost.mjs`, never in a headset: its estimate does not know how long the ground's and the houses' shaders are.
- For about 2 s of the join (168 to 170 s) both sets together stand at 200,000 to 250,000 triangles on the page (`net` alone 198,000 there;
  169,000 in a headset); in the dive the town, the square and its people stand at 159,000 to 175,000 from 219 to 222.4 s.
- Houses other than TP53's are boxes: no L-shapes, and close up away from the square their fronts are flat. Trees in the town are one
  flat piece each, and near the square, for a second, one can see it.
- Cars keep to their street: at a crossing they pass through each other.
- The mainland next to the town is dark and nearly bare close up.
- Close to the water the strips of light beside one another sway alike; from the story's views they do not come so near.
- The peroxisomal genes glow in nearly the lamps' own orange (the colour is the story's): they show by their pools, not by their hue.
- Moving about in the square in explore mode, the side the streets come in from has gaps, and the nearest ordinary houses look plain
  beside the square's own.
