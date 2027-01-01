# The world outside: from the living globe to the hall's roof

The trunk above the hall and the two outer wings. One summer evening, about six on 8 August: the sun stands due west, 22 degrees over Vienna, and never moves while one falls.
West of Vienna it is day, over the Black Sea the sun is setting, east of it is night with its lights and its aurora.

| File | What |
| --- | --- |
| `wings/outside.js` | the way as pure functions of Z (log10 of the picture's width, metres): `pose`, `seen`, `keys` (the rail of `sets/tree.js`), the evening's sun, the frames, the house's footprint and its clearing |
| `wings/globe.js` | the wing `globe`: the living Earth of `airports3d` with its ships, planes, whales and weather; its network with the switch; stars |
| `wings/vienna.js` | the wing `vienna`: four levels of `dive3` (its Earth, region, city, park) laid under the trunk's pose |
| `wings/town.js`, `wings/weather.js` | that wing's town (measured houses on one picture) and its clouds from fifty kilometres off |
| `wings/routes.js` | Vienna's direct flights over the region (set `flights`, only with the network) |
| `wings/outer.mjs` | takes the givers' own programs and changes lines of them (`EDITS`, each with its reason): nothing of a giver is copied here, and a giver's line that is gone stops the build |
| `wings/shaders.mjs` | writes `data/outside_sh.bin`, the programs' texts worked out ahead; run it after any change of a material |
| `wings/outside.html`, `shoot.mjs`, `bundle.mjs` | the driver page: both wings under one pose without the story, and pictures of it |
| `test-outside.mjs` | the way, the sun, each level alone with its own files, both orders of making them; the names over Austria, each clear of the others (`--names`); the house over a real room (`--house`) |

## How it hangs together

- The view narrows from Z 7.2 (a headset 7.05) to the hall. The ball turns until Vienna faces you, the middle of what is looked at goes from the Earth's middle to the ground at Vienna, the
  mountains (twenty times too high on the living globe) sink, its light eases to the other Earth's, and between Z 6.30 and 6.03 one gives way to the other: first the ground, under its clouds, then the clouds and the air on its edge, slowly,
  which are the same day's in both and are open over the same two ellipses.
- A headset's globe is a ball of about a metre at the height of your eyes, north up, its near side a metre off. It rolls towards you as it grows, and its surface never comes nearer than .7 m until it lies
  under you as land. From there on the ground stays level and never turns; only the seat over it moves.
- Outdoors all of a headset's view stands further off than its seat says and is larger by as much (`OUTSIDE.stands`, read by `xrPlaceLife`: about 3 times from the park up, 2.2 round the ball, 1 at the roof
  and in the hall): every angle stays, and nothing comes nearer than 2.3 m, so all of it is behind the panel. The globe's things take their place in the row one by one (8.8 to 9.7): a group's order would
  put them after everything, the panel and the pointer too.
- One town from its edge to the park's middle, and it is Vienna as it was measured (`wings/town.js`, `models/vienna/`). One picture (`town.round`: basemap.at's orthophoto, its noon light taken out and this evening's put in, by the city's own surface of half a metre) lies round the park, finest where a headset's seat hangs; on it stand the city's own houses and tree clumps, their roofs at the measured height, coloured by the same picture. So nothing changes between flat and standing: a roof rises out of its own picture. The park's own trees stand in the round from Z 2.62 down. The meadow the hall stands on is not Vienna's: a wood stands there. It is dive3's, and it is painted into the city's picture too (`models/vienna/lawn.mjs`, `lawn.py`), so that it is there from as far off as the town is, and does not open in the wood as one comes down. Dive3's town, drawn after the plan, is no longer taken; until 29 December 2026 its blocks stood in a ring round a round hole of air photo.
- The names on the way are `OUTNAMES` in `sets/hall.js`: Vienna with a ring from the globe to its suburbs, the Danube with its course drawn as one thin line (a place downstream, then one upstream), the Prater with its outline. Each keeps out of the others' way and off the ring; they lie under the panels.
- The fair's roofs have colours of their own (`FAIR` in `wings/town.js`): in the photograph they were the city's. The houses go in six drawings by when they leave, not in twelve by where they stand.
- One mark stays on the hall's place from `lw` 2.75 to the globe: a dot in a ring (`sets/tags.js`, `home`); not while the network is on.
- The weather is two real pictures of NASA's Aqua (`models/vienna/clouds.py`): how a field of heaped clouds looks (Belarus, 3 July 2023, made to repeat every 360 km), and where the sky is clouded (Europe, 9 August 2020), open within 46 km of Vienna. They are painted on the ground by its own shader (`WEATHER_IN`, `WEATHER_LIT` in `wings/outer.mjs`), with their shadows. The two are one body (`weBank`, `weDeep`): a sheet in billows where the cover is thick, its rim torn by reading the cover up to 45 km to one side, and among and round it the photographed heaps, each with its number against the cover; together they have a depth, and the land shows through as through so much mist (`weOn`). Its light leans on the same noise read two kilometres nearer the sun, and so does its shade on the land. Until 1 January 2027 each cloud was cut out by a threshold of its own and lit as if it were snow: hard white pebbles on a map. The decks beyond our weather, those painted into the other Earth's picture and the living globe's own, get their billows and a lit side from the same noise; the globe's opens into fields as it goes, or it left as one white blur. From Z 5.5 to 3.95 each stands up out of its painted self (`wings/weather.js`): five thin slices, one over the other, the lowest as wide as the cloud (a flat base a kilometre up), each above it only where the picture is as thick as that. Nothing is exchanged, and a rim stays as soft as the picture's. Higher than Z 5 they stand three kilometres up: the land is drawn steeper than it is there, and peaks stuck out of them. Whatever is drawn over that ground, the river too, must ask for the clouds itself (`weAll`). Where the slices have squares says `models/vienna/cells.py`, by the same sum: change both.
- One air lies over the land, the river and the town (three texts, one formula: how far, times how much of that way is thick air at the eye's height). The painted town comes in by height, Z 4.42 to 3.95;
  above that the land's own picture (`around.bin`) has it, and the ring of land under it stays whole. From three kilometres up its roofs take the smaller copies of their pictures, its walls are lighter, and
  Saint Stephen's stands half as large again as it is.
- The evening is one table by height (`viennaMood`, wings/vienna.js) and a rim of air on the skyline (`uLimb`: forty kilometres of it, however far off): black, blue, then warm from the horizon up. The sun
  never moves.
- **The river is the photographed one** as far as the picture of the land round Vienna reaches (15 km, from Z 5.55 to 5.2): dive3's ribbon, one width all along, was a line drawn with a pen, and from above on a page it lay so near its ground that the two showed by turns, in brown bars. The pale line along it that goes with its name (`OUTNAMES.river`, `sets/hall.js`) is there only while the water itself is too thin to be seen (`lw` over 5.2), its corners rounded.
- **The finer pictures of the land round Vienna take the tone of the land they lie in** while one is high up (Z 4.95 to 4.25, the last line on `uBy` and `uByW` in `wings/outer.mjs`): .72 of their red, .77 of their green, .92 of their blue, as measured over the same ground. In their own evening colours they lay there as a yellow patch with an edge. Who makes `around.bin` again measures that again.
- **The names over Austria** (`OUTNAMES`, `sets/hall.js`) are kept apart as the eye has them, each box divided by how far off its place is, and one that finds no free place stays away: kept apart in metres, *Danube* lay on *Vienna* from `lw` 5.8 to 5.4. They fade by a rule of their own (`uMelt` 1), since the hall, whose set draws them, stays as faint as it last was once it is out of sight: whoever came straight from the arm saw no name at all. `test-outside.mjs --names` holds both.
- **Of the lines of Vienna** only the city's name is left above `lw` 4.08, and the lines' badges come between 4.08 and 3.94 (`wings/lines.js`): higher up they lay in a heap.
- **The near trees put their own pictures away** (`viennaCards`, `wings/vienna.js`): while a tree of `grove.bin` stands in the round, the giver's flat picture of it is not sent. Where the round one leans the board looked out of it, as if two trees had grown into each other. Its leaves are read a little sharper than far ones, and its greens are those of the pictures. The five old trees on the meadow keep their coarser form till the finer one comes (Z 1.72); they left at 2.02, and at the park's own stop lay five shadows without a tree (`test-outside.mjs`).
- Four kinds of tree are bent in the vertex program by where each stands (crown, lean, height, breadth, green), so no two are alike, at no cost in data or draws. A tree of `grove.bin` stands round the giver's
  own, which is a fifth smaller for it (`viennaCopper`).
- Three groups who walk in dive3's park, and a bicycle, have been moved to the ways to the house (`VIENNA_WALK`); nobody within 18 m of its roof's edge.
- `globe` and `region` show as a pair, `city` and `park` as a pair. Until the second pair stands the region is drawn whole, so there is never a hole where the city will be.
- The levels share one set of uniforms (`EARTH.shared`). The giver made it anew as its globe was built; here that line is changed, since from the hall the park is made first.
- The story turns a set's group back to 0 each frame and sets its alpha: what a wing turns itself hangs in a group of its own inside.
- In front of the page's lens the living globe's finished colours are given back as light (`unCurve`), so that the film layer's curve returns them as they were. A material whose colour is already times
  its alpha is divided first (`OVERLAID`); one whose is not must not be.

- In a real room there is no sky. The land would end in a sawn line against somebody's wall: from `lw` .66 to .86 on a band of the skyline's own air stands over its edge, a hand's breadth high, thinning out upwards into the room
  (`uLimb.w`; the sky's own sphere draws it, only its lowest rows), and from there on far land fades into that air, as in front of a sky, and no longer into the room (`uMed.w` 0, no `uEdge`: before that one saw the wall through the hills). The sky's
  sphere leaves out what lies more than a finger under the land's edge: the ground far out is set back so far for the town's sake (`polygonOffset`) that it lies as deep as the sky does, and a flat band of air stood before it.

## Data, its sources and licences

| File | What | From |
| --- | --- | --- |
| `data/globe.bin` | the living globe's ground, thinned to 44,000 triangles, all of them kept within 9 degrees of Vienna | `airports3d/data/ground.bin` (its README: Terrain Tiles, Natural Earth) |
| `data/clear.bin` | the land from 50 to 1,400 km round Vienna without a cloud | `dive3`'s own program and sources: NASA Blue Marble and Black Marble (public domain), Sentinel-2 cloudless 2016 by EOX (modified Copernicus data, CC BY 4.0), basemap.at (CC BY 4.0), Terrain Tiles |
| `data/weather.bin` | the clouds from 1,400 km down: a field of them that repeats, and where the sky is clouded; the sky over the town, a dome: real evening clouds, and the hills on its skyline | NASA's Aqua, MODIS corrected reflectance, 3 July 2023 and 9 August 2020 (NASA Worldview Snapshots, ESDIS; public domain); the sky's from two photographed skies of Poly Haven's, *Kloppenheim 06* and *Hilly Terrain 01* (pure sky; CC0; `models/vienna/sky.py`); the hills from Terrain Tiles' heights |
| `data/clouds.bin` | in which squares of 4.8 km a cloud stands, within 330 km (2 KB) | read from `weather.bin` (`models/vienna/cells.py`) |
| `data/town.bin` | Vienna within 2.6 km of the park: its picture, its houses, tree clumps and towers as whole decimetres; the park's own ground | the City of Vienna's surface, ground, houses (LOD2) and waters ("Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0); basemap.at's orthophoto ("Datenquelle: basemap.at", CC BY 4.0); the light is ours |
| `data/around.bin` | the land 24 km to every side of the town, finest where a headset's seat hangs at 1 to 10 km, in the same evening; and `evening.wide`, 52 km south-west of the town, where that seat hangs at 20 to 60 km: not a picture of the land but how much each spot is lighter or darker than its surroundings, by which the coarser picture under it is multiplied (`models/vienna/wide.py`) | the same sources as `town.bin` |
| `data/grove.bin` | three trees in the round, some 1,000 triangles each, a shrub, a finer tree for the five near the house, and where they stand: the ones next to a headset's seat, undergrowth where they stand together | our own (`dive3`'s tree model); the places are the city's (Stadt Wien, CC BY 4.0) |
| `data/meadow.bin` | the meadow's picture, 212 m, with its paths, wear and shadows; a finer square south-west of it, painted | our own; the trees' places farther off are the city's (Stadt Wien, data.wien.gv.at, CC BY 4.0) |
| `data/outside_sh.bin` | the programs' texts | `wings/shaders.mjs` |

Read from the givers' folders and not copied: `dive3/data` (places, earth, city, park), `airports3d/data` (airports and routes: OpenFlights, ODbL; clouds of 22 September 2024 and lights: NASA; sea ice and
depths: NOAA; heights: JAXA, Terrain Tiles).

What the panel must say: *Clouds of one real day, 22 September 2024. Heights, ships and planes are drawn far too large.* over the globe; *Vienna as it was measured: houses and heights from the city's open data (data.wien.gv.at), colours from basemap.at; the evening's light is ours, and near the park some of it is moved a little.* over the city; *Clouds seen by NASA's Aqua.* over Austria; *The hall and its meadow are ours: in Vienna a wood stands there.* at the roof.

## For whoever goes on here (29 December 2026)

- `wings/outer.mjs` changes the givers' text by exact words: under `vienna` they are *All the way in 3*'s slimmed text, under `globe` *Airports 3D*'s own; each must be found exactly once, or the build says so.
- `data/outside_sh.bin` holds the programs' texts: with one missing the headset works it out itself while one looks at the globe, 17 to 31 ms at once.
- The test page draws a room but does not say that it is one: with `look.mjs --ar` give `--eval "Object.defineProperty(LOOK.o, 'ar', { configurable: true, get: () => true, set() {} })"`, or the park stands as in a closed headset and goes at `lw` .30 by a switch that no wearer sees, and the house is missing under its own shade. `test-outside.mjs --house` does.
- After any shader change, in this order: `build.mjs`, `node tools/packages/scan.mjs`, `wings/shaders.mjs`, then `programs.mjs --only vienna,globe`.
- `DOWN[1] = 1.50` in `models/grove.mjs` (when the near trees come) hangs on where the two figures stop being drawn (`lw` 1.20 to 1.23): if the figures stay longer, about 325,000 triangles an eye come back.
- The house's shade is painted into `data/meadow.bin`: a changed outline of the hall means changing `HOUSE` in `wings/outside.js` and in `models/meadow.mjs`, and painting again (about 15 minutes).
- `GONE` stays at 4.8 (`REGION_CITY.hand` minus `slow`): the finest land has a hole of 8 km under the town.
- The sky is painted first as soon as one is above the roof (`lw` .5, `DIVE.bg.renderOrder`), the land over it, and the story's own backdrop, which would come after both, is put away as long as our sky stands (`FX.sky`; the hall asks for it too). Dive3 painted it last, and pushes its land so far back that in a headset (near 1 cm) its depth is that of the sky: the sky cut pieces out of the hills.
- Where one ground hands over to another, the new one lies whole under the old before the old begins to go (the park's own from `LAND` 3.16, the town's picture of it from 3.10 to 2.90): both half there showed the coarse land from space through them, as smoke over the meadow. A ground must not melt either: what melts is drawn a little nearer, over the one that should cover it.
- The light over the whole zoom is measured, not only looked at: 24 headset views from `lw` -.35 to 6.3 side by side; from one to the next the land changes by .05 of full light at most (but where the hall's pale floor leaves the view, .6 to .85, and where the Sahara comes into it, 5.9 to 6.3) and its hue goes one way, straw to blue-grey, with the air.
- Weak still, worst first: the lower corners of the view are soft at `lw` 4.6 to 5.7 (coarser land next to the seat); the streets round the fair have no cars and no people; the wood of the park is one green from far, spotted from near; over a real room the seat's first seconds on the globe miss one to four frames while the land under it is made.
