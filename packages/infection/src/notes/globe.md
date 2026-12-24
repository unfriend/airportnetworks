# The globe (`sets/globe.js`): the first and the last picture

Chapters *title* and *wave*, the start of *arrive* (0 to 84 s) and the end of *cut* (356 to 376 s). The unit of its level is the Earth's radius.

## What is drawn

- **The Earth**: `sets/planet.js` (the planet of The future, remade), by moonlight. `web.lamp` tints its city lights by the outbreak's day, from a small cube texture `globe days` (128 a side) made at the load.
- **The towns** (`lamps`): 31,998 points over the whole Earth, 7,000 finer ones within 520 km of Vienna that take over there as the view falls (log10 width 6.45 to 6.0). A point is never under about a pixel and never swells near.
- **The routes** (`wires`): the tree of shortest ways from Chicago (3,187 links) and the 950 busiest others, not all 18,858. Where many run each is fainter. The vertex shader bends each from its great circle to its branch on the map and runs the stowaway's pulse along it.
- **The airports** (`spots`): one triangle each. All an airport needs is in one float texture, `tPort` (three texels: direction and height; effective distance, angle, the day it is reached in either run; size, wait, chance). No frame sends the card anything but uniforms.
- **The map**: radius is the effective distance over 25, the angle `run.ang` (`sets/epi.js`, `rings`), clockwise from the top. The front is drawn at `(day - LAG) / PACE`, the straight line through all the airports' own days (about 14.8 + 2.6 d).
- **The planes** (460 lights), **the one link** with its airliner, **the stars**, **the sun** as it comes round the edge.

## Where it comes from

| What | Source | Licence |
| --- | --- | --- |
| Airports and routes | OpenFlights.org, 2014 snapshot, as in the airports story | ODbL, with credit |
| Outbreak, effective distance | worked out here (`sets/epi.js`) after Brockmann and Helbing, *Science* 342:1337 (2013) | our own code |
| The towns' points | NASA Earth Observatory, *Black Marble 2016* (Suomi NPP VIIRS; J. Stevens, M. Román): colour, 3 km, and tile C1, 500 m | free to use, credit NASA |
| The Earth's maps | `packages/future/src/notes/planet.md` | there |
| The airliner | `packages/airports3d/src/sets/jets.js`, our own | ours |

Credit line: "Airports and routes: OpenFlights (ODbL). Earth and city lights: NASA Earth Observatory (Blue Marble, Black Marble 2016), NASA GIBS, NOAA NCEI (ETOPO 2022), NOAA CoastWatch, JAXA, Natural Earth."

## What is illustrative

- The moonlight is brighter and bluer than an eye would see it, and the clouds are one real day's.
- Routes and planes stand far too high over the ground, and planes and airliner are far too large. The planes fly on real routes, not at real times; which of them fly is chance (seeded).
- No passenger numbers: links between larger airports count for more (`sets/epi.js`). A model, not a forecast.
- Until 75 s the sun stands still in the picture and the Earth turns under it. Over Vienna it stands 16 degrees under the horizon at azimuth 300, where the story's hall looks; a real winter sun sets there nearer 235. At the end it stands over 22.5 degrees south, right for late December, and the night passes in twenty seconds.
- The sun's rays are a camera's, not the eye's; over a real room (AR) sun and stars are left out.
- With nine flights in ten cancelled the drawn routes thin to about 12 %; days 0 to 70 of that run are shown.

## What is weak

- About 160,000 triangles with the airlines on (the budget says 140,000), half of them the planet's: `cost.mjs` puts the dearest moment at 6.4 ms of 11.1. Not measured on a headset, nor tried there.
- From about 1,000 km wide the planet's own ground is soft: the finer points carry the picture until `port` takes over.
- `film.mjs` marks some flicker at 81.5 to 84 and 356.5 to 358.5 s: city lights sweeping by.

## To rebuild `data/globe.bin`

Fetch `BlackMarble_2016_3km.jpg` and `BlackMarble_2016_C1.tif` (NASA Earth Observatory, *Earth at Night: Flat Maps*) into a folder outside the repository, then the two commands at the head of `models/globe.mjs`.
