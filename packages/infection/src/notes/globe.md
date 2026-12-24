# The globe (`sets/globe.js`): the first and the last picture

From Chicago's streets (11.5 s) through *wave* to the start of *arrive* (84 s), and the end of *cut* (366 to 385 s). The unit of its level is the Earth's radius.

## The way it goes

1. **The Earth unrolls** (`globe_flat`, 41.5 to 45.5 s). It is a sheet that keeps two things: how far each place lies from Chicago along the ground, and which way. Only its bend changes (`ROLL` in `sets/planet.js`: a table of 33 rows, read by every shader): the far side opens, the sheet falls outwards and lies flat facing us. Flat, it is the azimuthal equidistant map about Chicago: true scale from there (the ruler holds), a ring every 5,000 km, the edge at Chicago's antipode. The outbreak runs on it to day 54: Tokyo (day 29) and London (31) before Rockford, 100 km away (44).
2. **Kilometres become days** (`globe_fold`, 56 to 61 s). Land and lights go out, and every airport moves along its own ray to its effective distance: the direction never changes. The rings move with them and become the days 30, 45, 60 and 75. Then the outbreak runs again, as a ring. The way back (77.5 to 81 s) undoes both.
3. **Nine flights in ten** (`globe_cut`, 368 to 370.5 s): the routes go out from Chicago outwards, each from its far end, with a cold light at the end that is left. The outbreak runs on, days 12 to 62.
4. **The last link** (`globe_one` at the end, then `MARK.snap`): Chicago to Vienna, standing high, a light on its way along it; it is cut as that light reaches the middle, its ends spring back, and the sun, which has waited behind the Earth, rises in the east.

## What is drawn

- **The Earth**: `sets/planet.js` (the planet of The future, remade), by moonlight. `web.lamp` tints its city lights by the outbreak's day, from a small cube texture `globe days` (128 a side) made at the load.
- **The towns** (`lamps`): 31,998 points over the whole Earth, 7,000 finer ones within 520 km of Vienna that take over there as the view falls (log10 width 6.45 to 6.0). A point is never under about a pixel and never swells near.
- **Chicago's streets** (`streets`): 11,975 points, drawn only at the opening (11.4 to 12.3 s), the first the film sees of the Earth. The measured picture says where there is light and how much; the lines a mile apart, as the land there was surveyed, are drawn, not mapped. The ground, the towns and the streets come up out of the dark together there, over about a sixth of a second (`come`): nothing lies over the globe at that moment, and it used to stand there from one picture to the next.
- **The routes** (`wires`): the tree of shortest ways from Chicago (3,187 links) and the 950 busiest others, not all 18,858. Where many run each is fainter. The vertex shader bends each from its great circle to its branch on the map and runs the stowaway's pulse along it.
- **The airports** (`spots`): one triangle each. All an airport needs is in one float texture, `tPort` (three texels: direction and height; effective distance, angle, the day it is reached in either run; size, wait, chance). No frame sends the card anything but uniforms.
- **The two flat maps**: an airport's bearing from Chicago is its true one on both; on the second its radius is the effective distance over 25 (times `DISC`). The front is drawn at `(day - LAG) / PACE`, the straight line through all the airports' own days (about 14.8 + 2.6 d), and so are the rings' days. The names stand off in quiet places on thin leaders (`NAMES`, `leaders`); a page writes a name to the right of its place, so none lies far to the left.
- **The planes** (460 lights), **the one link** with its airliner, **the stars**, **the sun** as it comes round the edge.

## Where it comes from

| What | Source | Licence |
| --- | --- | --- |
| Airports and routes | OpenFlights.org, 2014 snapshot, as in the airports story | ODbL, with credit |
| Outbreak, effective distance | worked out here (`sets/epi.js`) after Brockmann and Helbing, *Science* 342:1337 (2013) | our own code |
| The towns' points | NASA Earth Observatory, *Black Marble 2016* (Suomi NPP VIIRS; J. Stevens, M. Román): colour, 3 km, and tile C1, 500 m | free to use, credit NASA |
| Chicago's streets | NASA GIBS, layer `VIIRS_Black_Marble` (2016), 38 to 46 north, 92 to 82 west, 2000 x 1600 | free to use, credit NASA |
| The Earth's maps | `packages/future/src/notes/planet.md` | there; `ground.bin` thinned for this story by `models/ground.mjs` |
| The airliner | `packages/airports3d/src/sets/jets.js`, our own | ours |

Credit line: "Airports and routes: OpenFlights (ODbL). Earth and city lights: NASA Earth Observatory (Blue Marble, Black Marble 2016), NASA GIBS, NOAA NCEI (ETOPO 2022), NOAA CoastWatch, JAXA, Natural Earth."

## What is illustrative

- The moonlight is brighter and bluer than an eye would see it, and the clouds are one real day's.
- Routes and planes stand far too high over the ground, and planes and airliner are far too large. The planes fly on real routes, not at real times; which of them fly is chance (seeded).
- No passenger numbers: links between larger airports count for more (`sets/epi.js`). A model, not a forecast.
- On the flat map night has fallen everywhere and the moon lights every place from its own north west, as a map's light does. Far from Chicago the map draws everything far too wide (Australia, Antarctica): it is darker there.
- Before the flight the sun stands still in the picture and the Earth turns under it. Over Vienna it stands 16 degrees under the horizon at azimuth 300, where the story's hall looks; a real winter sun sets there nearer 235. At the end it stands over 22.5 degrees south, right for late December, and the morning passes in three seconds.
- The sun's rays are a camera's, not the eye's; over a real room (AR) sun and stars are left out.
- With nine flights in ten cancelled one route in ten stays drawn: the best connected airports' own, joined to Chicago. The model instead thins every route to a tenth; an airport whose drawn route has gone still lights on its day. Shown at about a week a second, days 12 to 62.
- The last link stands five times as high as the airlines fly on this globe, which is far too high already.

## What is weak

- `cost.mjs` puts the dearest moment (367.6 s, the whole net close by) at 7.0 ms of 11.1, 140,000 triangles. Not measured on a headset, nor tried there: whether the unrolling is comfortable to stand before is untested.
- While it unrolls, the far side stretches: coasts beyond 15,000 km show their triangles if one looks for them.
- The day rings are the straight line's days. Single airports lie up to some ten days off it: that is the 86 %.
- `film.mjs` marks flicker at 366.4 to 367.1 s: city lights sweeping by.

## To rebuild `data/globe.bin` and `data/planet/ground.bin`

`ground.bin`: `node packages/infection/src/models/ground.mjs packages/future/data/planet/ground.bin packages/infection/data/planet/ground.bin`.

Fetch `BlackMarble_2016_3km.jpg` and `BlackMarble_2016_C1.tif` (NASA Earth Observatory, *Earth at Night: Flat Maps*) into a folder outside the repository, then the two commands at the head of `models/globe.mjs`.
Chicago's picture: `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=VIIRS_Black_Marble&STYLES=&FORMAT=image/png&SRS=EPSG:4326&BBOX=-92,38,-82,46&WIDTH=2000&HEIGHT=1600&TIME=2016-01-01`.
