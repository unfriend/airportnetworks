# The Earth (`src/sets/planet.js`, `PLANET`)

The globe of *The living network* (`packages/airports3d` on the branch `airports-3d`: `src/sets/air.js`, `earth.js`, `world.js`),
turned into this story's frame and light. How to use it: the head of `planet.js`.

## What is real, and from where

| What you see | Source | Terms |
| --- | --- | --- |
| Mountains, the ground's mesh | NOAA NCEI, *ETOPO 2022 15 Arc-Second Global Relief Model*, the 60 arc-second surface file, doi:10.25921/fd45-gt74 | public domain |
| The land's and the shallows' colour | NASA Earth Observatory, *Blue Marble: Next Generation*, through NASA GIBS | free to use, credit NASA |
| The cities at night | NASA Earth Observatory, *Black Marble 2016* (VIIRS), through NASA GIBS | free to use, credit NASA |
| The clouds | VIIRS true colour of 22 September 2024 (Suomi NPP, NOAA-20), NASA GIBS | free to use, credit NASA |
| The sea's ice | AMSR2 ice concentration of 22 September 2024 (JAXA, NASA LANCE), through NASA GIBS; its floes and cracks are drawn in | free to use, credit NASA and JAXA |
| The currents (the full quality only) | NOAA CoastWatch, geostrophic currents from satellite altimetry, one day of June 2026 | free to use, credit NOAA |
| Lakes, coasts below the sea's level | Natural Earth, 1:10m | public domain |

Credit line: "Earth: NASA Earth Observatory (Blue Marble, Black Marble 2016), NASA GIBS, NOAA NCEI (ETOPO 2022), NOAA CoastWatch, JAXA, Natural Earth".

Changed on purpose: heights are 6 to 10 times too tall, two fifths of the giver's (`TOP`): by night, from low over Europe, the Alps stood there like crumpled
blue foil. The moonlight is ours: brighter than a real night, so that coasts and relief can be read, and by it all land is one cool slate (`slate`): a wood, a field and
a snowfield lie close together, the snow barely paler, a mountain a breath of shade under the lights; sea ice and ice sheets likewise. Clouds by night are
flat, soft and grey, thinner than by day, and lit from below over large towns. The green line in the night air is a real glow, drawn brighter and thicker than it is.
With `drift` the clouds are one real day's, but not over the places where they stood: never call them that day's weather over Europe.

**Since 23 December 2026, 09:30 UTC, every device takes the maps of 1024** (3.8 MB, about 100 MB of graphics memory): the faces of 2048 below took 400 MB
for a difference one hardly sees at this chapter's sizes, and are no longer in the package. How they were made stays written down here.

## The maps (`data/planet/`)

| Files | Bytes | Lean (3.8 MB) | Full (8.6 MB) |
| --- | ---: | :-: | :-: |
| `col1024`, `dat1024`, `sky1024` | 535,044 + 920,264 + 1,908,148 | x | |
| `col2048`, `dat2048`, `sky2048` | 1,706,930 + 1,876,930 + 4,468,832 | | x |
| `flow256` | 54,619 | | x |
| `ground.bin` | 455,946 | x | x |

Their makers are the giver's: `packages/airports3d/src/data/` (its `README.md` has the steps), on the branch `airports-3d`.

- `col1024`, `dat1024`, `sky1024`, `col2048` and `flow256` are the giver's files, byte for byte.
- `dat2048` and `sky2048` are the giver's pictures encoded again, smaller: Pillow, AVIF, `subsampling='4:4:4', speed=5`, quality 87 for
  `dat2048` and 78 for `sky2048`.
- `ground.bin` is the giver's mesh with fewer triangles (72,000, 36,002 points), then gzip. Round after round the points go whose height
  the plane through their neighbours gives best (plus half the globe's own curve over that distance), never two neighbours in a
  round; the rest are joined anew (the convex hull of their directions). The dearest point that went cost 0.0005 of the radius.
  Unzipped the format is the giver's.

## Left out

The ground close up (`near/`), airports, routes, planes, ships, the communities' colours, the stars, `relief.bin` (heights come from
the drawn mesh), and the clouds' opening for a near viewer: from very near the clouds stay.

## Light from outside

`make(K, set, { web: { uniforms, head } })` lays the caller's own light on the ground in the same draw (GLSL `vec3 webLight(vec3 place, float flatness)`): the
scene's friendships use it. Without it the ground's program is as it was. When the planet comes up or goes (`up` between 0 and 1) the light in its air
is the last to come and the first to go (`late`).

## What it costs

Counted: 84,200 triangles and 3 draws in the lean quality, 114,400 and 3 in the full one. `update` makes nothing; `height` takes about
2 microseconds.

### Measured on a Quest 3 (q3u, 90 Hz, 23 December 2026)

The lean quality with the giver's mesh (102,000 triangles; ours has 84,000), beside an empty eye of 3.5 ms:

| View | As brought over | With the noise in the maps |
| --- | --- | --- |
| The whole globe, 3.2 radii off | 2.6 ms | 2.0 ms |
| 1.9 radii off, night | 5.6 ms | 3.1 ms |
| 1.9 radii off, day | 5.8 ms | 3.9 ms |
| 1.3 radii off, it fills the eye | 5.8 ms | 3.8 ms |
| The ground alone, 1.9 off | 3.6 to 3.9 ms | 2.3 ms |
| The clouds alone, 1.9 off | 1.3 to 1.5 ms | 0.5 ms |

**The small noise volume was the dear part, not the maps**: the mesh takes 0.5 ms and the three cube maps 0.2 ms together, but one read of the 48 x 48 x 48
volume in the clouds took 0.9 ms (anisotropy made no difference). So `bake` writes the noise once, while loading, into the maps' fourth channel, which nothing used:
no more memory, no more reads. By night the sea leaves the volume out altogether; by day it still reads it three times. The full quality is as it was.

Loading on the headset: no piece longer than 21 ms but the volume's (41 ms once; since then worked a row at a time, not measured again).

Graphics memory, worked out: about 100 MB lean, about 400 MB full (cube maps are not compressed there); `SPEC.md` allows a set 20 MB.
