# The living globe: how its parts fit

The story shows the world's airline network on a globe that is alive: real relief, sea, clouds, day and night, and planes
that really fly the network's routes. One set, `SETS.world` (`sets/world.js`), joined from parts, each a plain function in a
file of its own in `sets/`, pasted in the order of `build.mjs`'s `SETS`. The network is the airports story's (`AIRNET`,
pasted by the build, unchanged). The look: a photograph from orbit that you can lean into, with a few things drawn larger
than life (heights about 20 times, planes hundreds to thousands of times) and never a cartoon: muted real colours, one sun, soft haze.

## The frame

Radius 1, centred on the origin, y up, longitude 0 towards +x, 90 E towards -z. A place: `LG.dir(lat, lon, r)`. An
airport's direction: `NET.P[3 * i ...]`. East at p: `normalize(vec3(p.z, 0, -p.x))`, north: `cross(p, east)`. Everything is
drawn in this frame, below `set.group`; the globe may be turned, scaled and held in the hand (its group's matrix), so
nothing may use world directions: the eye comes as `toEye(worldPosition)` in GLSL (`LG`'s vertex head) or `W.eye` in
JavaScript, the sun as `uSun`. Both are in radii, whatever size the globe has: a page's has the size 1, a headset's 0.5 to
0.64, so a length that forgets the size looks right in every picture made here and wrong only in the headset.

Heights over the sphere, in radii: ground 0 to about 0.024 (Everest), clouds 0.007 to 0.016, planes cruise 0.018 to
0.08, the air's outer edge 0.09.

## A part

`const PART = W => ({ group, update(S, t), look?(renderer, camera), closed?(bytes), onPath?(path), ... })` and
`PART.prep = ms => done`: the heavy work of its making, in slices of at most `ms`, true when all is done (it runs in the
load, after `LG.prep` and `ARCS.prep`; W does not exist yet, but `LG.L`, `ARCS`, `AIRNET` do). `update` runs every frame and
sets uniforms only: no arrays made, no walks over the airports, and the same `S` and `t` give the same picture (a story is
scrubbed). `look` runs just before the globe is drawn, once an eye: camera-dependent sizes and which planes are near
(never anything a story tells).

`W`: `K` (the kit), `set`, `U` (the shared uniforms, by reference: `uSun uTime uA uDim uCl tVol tCol tDat tSky tFlow tComm`), `PAGE`
(true: a laptop, desktop or phone page; false: a headset's own browser, the lean version), `mat(name, { vs, fs, uniforms,
defines, side, more })` (a ShaderMaterial with the shared uniforms, `LG.GLSL` in front of `fs` and `toEye` in front of
`vs`; solid at full fade; see-through ones pass `more: { transparent: true, depthWrite: false, ... }`; write the set's fade
`uA` into alpha), `net`, `gh`, `height(p)`, `route`, `lift(u, v)`, `arc(u, v)` (`sets/arcs.js`), `H` (the towers' heights as
last drawn), `eye`, `dist`, `xr`, `lean` (how far the view is from the ground, for what thins out as it comes down: on a
page the eye's own way, in a headset the seat's, `GL.rig`: there nothing thins out, goes or comes because a head moves).

`LG.GLSL` gives a fragment: `sunLight(mu)`, `skyLight(mu)` (mu = dot(place, uSun)), `haze(colour, place, toEye, mu, height)`,
`finish(colour)` (light to screen: every lit thing ends in it), `cloudAt(p)` (a place in the clouds' drifting frame: cloud
cover there is `cloudy(textureCube(tSky, q).b, q)` with `q = cloudAt(p)`: thinned by `cloud` and `dim`, and thinned like weather
over the place a near viewer looks at, by `uClear`; never in a headset; `opened(q)` says how far, 0 to 1, and what the clouds
throw down, their shadow, opens with them), `tVol` (a tiling 3D noise: `.a` soft noise about 0.5, `.rgb - 0.5` its
gradient). Pictures as cubes looked up by direction: `tCol` the land's colour, and the bottom's where the water is shallow, the ice's where it is frozen; `tDat` slope east, slope north, signed way to the
water (`(b * 255 - 128) / 127`, + over water, 1 = 1.6 degrees); `tSky` the square root of the night lights (by day the same map says where a town is), the sea's tone (1 deep, a lake dark too, 0.25 the open surface, below it how much of
`tCol`'s colour shows, 0 all), clouds (0 clear ground, 1 the whitest); `tFlow`
currents east and north, ground height / 0.05; `tComm` the communities' colours over their airports' ground. `dimmed(colour)`
(before `finish`) is what `world_dim` does to the Earth, `steps()` how far it has stepped back (0 to 1). The ground's night
has a faint moon of its own (`uMoon`, over the dark side, worked out from `uSun` in `earth.js`), so relief and coast still show.

The sea (in `earth.js`'s two ground programs) has a dark, nearly flat colour of its own: depth, the banks' and rivers' own colours from
`tCol`, near by a little milk along the shores. No wave is ever drawn into that colour. Wind, slicks and swell (`seaFace` on a page,
three reads of `tVol` in a headset) only say how rough the water is and how it leans, so they show where the sun, or by night the
moon, shines back from it (`shine`) and nowhere else. Broad patches of wind and calm give that light its ragged edge: without them it is a
round white ball, the first thing anyone sees. Ice is a white shoal poleward of about 50 degrees; elsewhere a white shoal is mud
or coral.

Render order: ground 0, shadows and ground decals 1 to 2 (the highlights' shade 2, airfields 2.1, their buildings 2.2),
towers 3, air 5, clouds 6, the airports' beads 6.2, route threads 6.4, planes and highlights 7 to 8, sky behind all (-10).
What lies on the ground is under the clouds; beads and threads come after them and fade by the cloud over them
(`through()`). Solid things write depth and are drawn front to back whatever the order.

A route's `lift` holds two things: its fraction is how far the route stands from its neighbours, its whole part (16 x the
step at its first airport + the step at its second, 0 to 15 each) how steeply it climbs out of a valley, measured once in
`ARCS.prep` against the drawn ground. `ARCS.pos` and the GLSL `arcPos` read both; anything else that wants the height takes
`lift % 1`.

## The set's params (all start `world_`)

| Param | What | Read by |
| --- | --- | --- |
| `sun`, `sunl` | the longitude and latitude the sun stands over | all, by `uSun` |
| `dim` | 0 to 1: the Earth steps back (0.3 a little, 0.75 dark slate, the clouds nearly gone) so the network stands out | earth, life |
| `cloud` | the clouds' share, 0 to 1 | earth |
| `planes` | the share of the everyday flights in the air, 0 to 1 (a page shows up to two fifths fewer from far off, those of the busiest skies kept longest; where planes would lie on one another some step aside, half a second's fade). Planes and trails shrink as a page's eye comes down, to a tenth, never under a few pixels; only a plane near by and in view has a shadow, soft and faint. While the towers stand up to 45 per cent fewer fly; a few pixels of plane are a glint with its wings drawn in on a page, without red and green lamps; from far off a trail is short and faint; what stands past the globe's edge is dimmed, in a headset too, where nothing is taken away | planes |
| `life` | ships, smoke, aurora ..., 0 to 1 (a ship's lamp and the squid fleets' go out before they are only points; a page has 560 ships and shows a fifth of them from far off, all from close by, a headset 60) | life |
| `nodes` | the airports light up, 0 to 1 (in a wave, big ones first or from the west: as `airports` did) | ports |
| `routes`, `route_a` | the route lines weave in, 0 to 1; their brightness | routes |
| `ex`, `ex_a` | London to New York: drawn so far, brightness | routes; planes: one large plane flies it, its nose at the line's tip while it draws (the line comes out of its tail), then to and fro |
| `ex_t` | the `t` (the clock the set is given: the recording's, in the story) at which `ex` reaches 1, so the plane that has landed is the one that turns and flies back; 0: not known, one plane goes as the other comes | planes |
| `ams`, `ams_a` | Amsterdam's routes fan out | routes; planes: one plane leaves along each |
| `anc`, `anc_a` | Anchorage's | the same |
| `path`, `path_a` | the shortest path, flight by flight (2.4: two flown, 0.4 of the third) | routes; planes: the large plane at its tip |
| `focus` | the path's airports stand out, the others step back | ports |
| `wdeg`, `wbtw`, `wcomm` | colour by routes, betweenness, community | ports, routes (community), planes (community: tails and trails) |
| `degh`, `btwh` | the towers' heights by routes, by betweenness (from near a glass rod with a fine ring every 50 routes and a soft end where the near plane would cut it; on a page a tower whose foot goes round the globe's edge sinks, never in a headset; the ten tallest have a light at the tip) | ports |
| `rnd`, `tgt` | the 100 random airports closed, 0 to 1; the most central, 0 to 4 quarters of a hundred (`NET.rndFlag`, `NET.wave`) | ports (a ring of light runs out, lights out, a red cross; those cut off from the largest piece turn violet, `NETGL.COLD`), routes (amber to red, burnt back to a short stump at the airport; what stays has the light of the routes its ends still have, and all of it dims with the share of all routes lost, `uLost`), planes (flights of a closed airport no longer fly) |
| `xrm` | explore's closures shown (`closed(bytes)`) | the same |
| `x` | 1 in explore mode | all |
| `iso` | the community shown alone, -1 none | ports, routes, planes |
| `sel`, `selp` | the airport picked, -1 none; its routes' glow drawn so far (highlight `sel`) | ports, routes |

The highlights: `ex`, `ams`, `anc`, `path` in the story, `sel`, `xpath` in explore mode, made by `set.highlight(key, pairs,
[r, g, b], { radius, spread, seed, hops })` as in the airports story (`packages/airports/src/sets/model.js`, `setHighlight`).

The explore panel and the story read of the set: `pick(ray)` an airport's index or -1; `top(i, onTower, lift, o)`; `at`,
`point`, `shows`; `closed(bytes)`, `onPath(path)`; `W`. `ports.tall(i)`: a tower's height as drawn now, radii (at most 0.35;
in explore mode on a page lower the nearer the viewer is, a quarter of the picture or so; never in a headset).

Closures (within a quarter of the most central the order is by distance, each far from the three before it: `rows()`): `NETGL` (`sets/routes.js`) keeps four texels an airport in `W.shut` (`tState`): its turn in the story's two rows, the
turn that cuts it off, the share of its routes left after each quarter, and explore's from and to. `closed(bytes)` rewrites it
once and the change then runs for 1.1 to 2.4 s of real time, the largest airports first.

## The ground close up (`sets/near.js`, a page's only)

Nearer than 0.62 radii to the place looked at, a page (never a headset, a phone or `W.xr`) fetches the tiles round it from
`data/near/` (169 files, 9.9 MB for the whole Earth, 60 KB each on average; `src/data/bake_near.py`), three at a time, the nearest first, and draws
them into a picture of 1792 x 1792 round that place (a texel 1.6 km in its middle). `earth.js`'s page program reads it through
`nearAt` (colour, fall, shore, lights, light and sky) with the weight `uNear.w`; `real` there is how much of it a place has, and what
is made up (gullies, fields, rock) gives way to it. The fine heights stand on a disc of 400 x 400 (`near.mesh`, the same
program, `uDisc` 1; the coarse mesh is cut out under it, `NEAR_CUT`) and grow from 0.58 to 0.24 radii away (`uNear.y`): a height there is the
coarse mesh's plus what the tile adds, and nothing is added round an airfield or at the disc's rim, so whatever stands on
`W.gh` still does. A tile that fails leaves the ground as it is and is asked for again 10 s later. All of it is let go 25 s after the viewer has gone
further than 0.75 radii, and with the story. Memory while it stands: about 100 MB on the graphics card. The nearest zoom is 0.1 radii: a texel is three and a half
pixels there on a window 800 high.

## Budgets (a Quest 3 at 90 frames a second: 11.1 ms for both eyes; 72 is the floor)

Known costs there: 1.5 ms per 100,000 triangles, 0.006 ms per shader operation over a whole eye layer, about 50 us of script
per drawn object, `discard` in a heavy program is dear, whole buffers sent each frame are dear. For all parts together, when
not `PAGE`: at most 150,000 triangles, 30 draws, 1.5 ms of script a frame. Shares: earth 100,000 triangles and 3 draws;
planes 18,000 and 5; ports 12,100 and 4 with the towers up (19,000 and 3 close to the ground: airfields and buildings, which
give way to the towers; while closings run, their rings 16,000 and 1 more); routes 60,000 line segments when all show, 2 draws, and 9,500 triangles in 2 for Amsterdam's fan;
life 8,000 and 5 (planes and life together never over 26,000; most seen in the story's views 16,200). On a page four times the triangles (the whole set 240,000 to 590,000, 13 to 24 draws), and close to the ground 320,000 and 1 draw more for the near ground.

Measured on a Quest 3 (22 December 2026, nobody wearing it, on the bench's page, passthrough on, occlusion off):

| What | Frame time | Missed refreshes |
| --- | --- | --- |
| the whole story at 90 Hz, 134 s of it measured | 11.13 ms on average, the slowest five seconds 11.2 | 26, one at a time; three frames over 25 ms, the longest 37 |
| eight close views, the head 0.1 to 0.6 radii from the ground, at 90 Hz | 11.10 to 11.12 ms | none; the longest frame 13.0 ms |
| explore mode turned, zoomed and pointed at, about 6,500 frames at 90 Hz | 11.11 ms | one, of 22 ms |
| 33 moments of the story at 120 Hz | 8.32 to 8.41 ms | - |

12 to 26 draws, 115,000 to 153,000 triangles, 1.4 to 2.7 ms of script a frame, the graphics chip about 78% busy. Route lines are
the dearest thing: seen closer than from the seat they may only be as many as from there (`uLean`), or a close view takes 14 ms.

## Trying a part

`node tools/engine/shot.mjs airports3d world --t 3 --size 760x560 --cam az,el,dist,tx,ty,tz --p world_nodes:1,... --out <file>`
from the repository's root draws the set by itself (software graphics: how it looks, never how fast it is). The camera's
six numbers: from which side (az, el in degrees), how far, and the point looked at: for a close, tilted look at a place use
the place's own direction as the point.
