**Measure.** Z = log10 of the view's width in metres, as in dive3. For levels in infection's measure (metres a view unit, `lw`): Z = lw + .30 on a page, + .20 in a headset (computed).

## 1. The way in one picture

You start in the hall. Zooming out, the roof slides open and you rise over a real meadow in Vienna's Prater, then the city, the Danube and the globe. The hall stands on that meadow, not at the airport.

- dive3's whole outer chain hangs on one spot, 48.2155 N 16.3946 E (`dive3/src/sets/places.js`), and its fine ground ends 5.5 km from there.
- The airport lies 16.5 km away. Going there means new ground, buildings and runways, and baking the Earth's round picture again.
- On the meadow the real Ferris wheel (65 m tall) stands 149 m away and turns its face to the spot.

**One fact makes this cheap.** dive3's Earth was baked from airports3d's own maps, the same day's clouds included (`dive3/src/notes/S1.md`). The two globes can change places without a jump in colour.

## 2. The hand-overs

| Z | What happens | Light |
| --- | --- | --- |
| 7.2 page, 6.95 headset | Outermost stop: airports3d's globe, held at its centre, turned by hand | The sun where it really stands now (`AIRPORTS3D_DATA.sun`) |
| 7.0 to 6.6 | The ball turns until Vienna lies on top. Relief sinks from about 20 times too tall to 2. The cloud drift eases to dive3's 3 degrees and clouds open over Vienna | The sun swings to 24 N 90 W: dive3's evening at Z 6.25 (computed) |
| 6.35 to 6.30 | Small life, planes and airline network go | |
| **6.30 to 6.15** | **airports3d's Earth gives way to dive3's globe and region, whole ball to whole ball** | the same low sun |
| 5.7 to 3.0 | Region, clouds in the round, city: dive3 unchanged | sun climbs from 8 to 20 degrees, west |
| 4.05 | The park comes | 22 degrees at Z 2.6 |
| 3.4 to 3.2 | Our hall's white roof appears at 9 to 14 pixels | its long shadow points east |
| 1.9 | Through the roof light you see the two figures, small | indoor light behind glass |
| 1.5 to 1.1 | An 8 x 8 m roof light slides open | |
| **.80** | **The eye passes through it**, 7.2 m up, 10.6 m behind the figures, looking 30 degrees down | |
| .68 | The real park is switched off; pictures of it stand in the windows | indoor light alone |
| .45 | The roof is shut above you | |
| .32 page, .15 headset | **Stop: the two figures** | |
| -.2 to -.7 | The hall steps back to 45 % brightness, so wet organs carry the picture | |
| -.85 to -1.05 | The hall goes, as infection's does (`hall.js:262`) | |

The dive3 sun, due west and 22 degrees up, is a real one: 8 August, about six in the evening summer time. The sun's climb on the way down is the film's, as in dive3 today.

**Heading.** The hall looks to bearing 47. dive3's page view already turns to that by itself (8 degrees a decade, `diveAz`), and holds it from Z 1.4. In a headset the ground never turns below Z 6.6. The wheel then stands 12 degrees left of the middle and the sun comes from behind on the left, which is infection's rule for key light.

**Speed.** Earth to figures is 6.9 decades: 46, 23 or 11.5 s at the three speeds, plus 1 to 3 s of easing. Between Z 1.1 and .6 the walk runs at .6 of its speed, because edges pass close there.

**Passing the roof.** With the 30 degree seat the opening's edges stay about .39 m from the head, against the rule of .35 m (computed).

## 3. The globe: what comes along

| | airports3d now, headset | Explorer, headset | Page |
| --- | --- | --- | --- |
| Ground | 90,000 triangles | 46,000 (thinned with infection's `ground.mjs`, fine only round Vienna) | 90,000 |
| Clouds, air | 17,000 | 8,200 | as today |
| Ships, smoke, aurora, lightning, spacecraft, turbines, balloons, icebergs, whales, squid lamps | 8,000, 5 draws | **all kept** | all kept |
| Planes | 600 flights | 250 | 1,300 |
| Stars, Milky Way, moon | none | none | kept |
| Airports, routes, towers | always | **only with the network switch**; the busiest routes, at most 20,000 line pieces, and all routes of a picked airport | all |
| Near ground (9.9 MB, about 100 MB on the card) | never | dropped | dropped |
| **Sum, network off** | 115,000 to 153,000, 12 to 26 draws | **about 70,000, 13 draws** | about 250,000 (guess) |

- The near ground would begin at Z 6.4, where dive3's finer Vienna is about to take over. So other places cannot be entered. The line there: *This way leads to Vienna. The living network goes closer elsewhere.*
- The small life shows from about Z 6.95 down on a page (`life.js:638`). At the headset's outermost stop it is all there.
- GPU estimate: 78 to 82 % at 90 Hz falls to about 55 %, since routes are the dearest part. Not measured.
- During the swap both Earths draw about 90,000 triangles for half a second. At 120 Hz a few pictures may be missed there.

**Loading.** Nothing outdoors is fetched at the start. The first outward move fetches city, park and places (5.6 MB) and the Earth (5.2 MB). The globe's maps come from Z 4.2 (4.8 MB headset, 11.8 MB page). The walk stops softly at three gates: Z .72 under the opening roof, 1.6 and 6.2, with *Fetching the city, 3 of 6 MB*. The globe's maps (about 100 MB on the card, computed) go 25 s after you fall below Z 5.5. The city, park and region (about 72 MB) go once you have been inside an organ for a minute.

## 4. The hall

30 x 30 m, 7.2 m to a flat roof. New, and calm.

- **Floor:** one pale resin sheet, no joints, a soft mirror.
- **Front (bearing 47):** one glass wall, seven slim white posts. Behind it the meadow, trees and the wheel, whose own mesh turns once in 255 s.
- **Left:** frosted glass. dive3's great tree stands 24 m left of the spot, so its leaf shadow moves slowly on the glass.
- **Right and back:** matt white panels with thin shadow gaps, and a double sliding door.
- **Ceiling:** a stretched, evenly lit white skin round the roof light. White stops at about 90 % of the screen's white, so skin tones have room above them.
- **What is left of an arrivals hall:** the board, one row of joined white seats, one suitcase, the sliding door. The board says *Arrivals* and lists the organs with their real sizes (*Liver, 20 cm*). No crowd, tree, baggage belt or flights.
- **Never shown:** beds, instruments, screens with patients.

**The figures** stand 1.3 m apart (their hands reach .5 m to each side) on two round white plinths, .9 m wide, facing you. They are still. A drag turns the plinth, not the hall, so light and wheel stay.

**Glass mode needs the dark.** Glowing vessels vanish against white walls. So the hall has two baked lights, by the mechanism infection uses for evening and morning (`hall_day`): the bright clinic, and a *reading room* where ceiling and windows dim to deep blue grey and only a floor line glows. Choosing glass changes one into the other in 2.5 s.

**In VR** you stand inside: at the figures' stop the hall is about 15 x 15 x 3.7 m round you, and the woman and man are 85 and 93 cm tall, 1.2 m ahead. The plinths rise so that the hall's floor is your floor and their heads are at your eye height (about 67 cm of plinth for someone standing). A stop *As tall as you* (Z -.14) shows them life size, plinths nearly flat.

**In AR** your room stays. On the way in, the hall is a white doll's house about 70 cm wide on a cut disc of meadow; its roof opens, the walls draw outwards and are gone by Z .7. What stays: two plinths on your own floor, the figures, their contact shadows and a small board. No floor, wall, ceiling or window.

| Hall, headset | Triangles | Draws | MB |
| --- | ---: | ---: | ---: |
| House, seats, board, door, case (coarse: 4,500) | 11,500 | 1 | .45 |
| Floor, windows, roof light, plinths, shadows | 2,500 | 5 | .10 |
| Window picture, 3072 x 512 | | | .35 |
| Wheel (dive3's middle level) | 3,200 | 1 | .05 |
| **Sum** | **17,200** | **7** | **.95** (about 15 on the card) |

That leaves about 120,000 triangles for the two figures. The data sizes are estimates; infection's hall is 28,328 triangles and .45 MB.

**Taken:** `infection/src/models/hall-place.py` (its building blocks, signs and light worked out by rays), the floor and window shaders and two-light mixing of `hall.js`, the contact shadows, the suitcase from `hallcrowd.bin`. **New:** plan and all shapes, the frosted wall, ceiling, moving roof, plinths, window picture (taken from dive3's own park at the spot) and the outside of the house. **Left out of dive3:** person, blanket, picnic grass, and every tree and visitor within 20 m of the house.

## 5. What we say

- Hall: *The meadow is a real place in Vienna's Prater. The hall is ours: no such building stands there.*
- City: *Drawn after Vienna: outlines from the city's open data, simplified and moved a little near the park. Houses, roofs and windows are ours.*
- Globe: *Clouds of one real day, 22 September 2024. Heights, ships and planes are drawn far too large.* With the network on: *Airports and non-stop routes of 2014 (OpenFlights).*
- Network switch at city, park and hall: off, *We have no network of this city that we would stand behind.*

DECISIONS
1. The hall stands on dive3's own spot, the Prater meadow, not at the airport 16.5 km away, because only there is dive3's map fine enough down to the ground.
2. dive3's globe, region, city and park run unchanged below Z 6.15; airports3d's globe sits on top of them and swaps with dive3's Earth between Z 6.30 and 6.15.
3. At the outermost stop the globe shows the real day and night of this moment; between Z 7.0 and 6.6 the sun swings to dive3's evening over Vienna.
4. In a headset the globe is light: 46,000 ground triangles, 250 planes, all the small life, and airports and routes only with the network switch.
5. airports3d's near ground (9.9 MB) is left out; only Vienna can be entered, and a line says so.
6. The view enters through an 8 x 8 m roof light that slides open between Z 1.5 and 1.1, is passed at Z .80 and is shut at Z .45.
7. The hall looks to bearing 47, so the Ferris wheel stands behind the glass and the low sun comes from behind on the left; in a headset the ground does not turn below Z 6.6.
8. Inside, the windows show a picture baked from dive3's own park, with the wheel as a real turning mesh; the park itself is not drawn below Z .68.
9. The hall is 30 x 30 x 7.2 m with a pale seamless floor, one glass wall, one frosted wall, white panels and a lit ceiling; the board, one row of seats, one suitcase and a sliding door keep it an arrivals hall, and there is no crowd.
10. The arrivals board lists the organs with their real sizes.
11. The hall has two baked lights, the bright clinic and a dark reading room; glass mode uses the dark one.
12. The figures stand still, 1.3 m apart, on two round plinths; a drag turns the plinth and not the hall.
13. In VR and AR the plinths rise so that they stand on the wearer's own floor, with the figurines' heads at eye height; a further stop shows them life size.
14. In AR the hall is a doll's house that opens and leaves only plinths, figures, contact shadows and a small board in the room.
15. Nothing outdoors is fetched until the first outward move; the walk waits at three gates (Z .72, 1.6, 6.2) and says what it is fetching.
16. The globe's maps are let go 25 s after falling below Z 5.5, the city, park and region after a minute inside an organ.

NEEDS
Machinery: one pose for every level, { Z, f (focus in metres, origin on the hall's floor midway between the plinths, x right, y up, z towards the viewer), q }, usable both as TRIP.level (lw = Z - .30 page, - .20 headset) and as dive3's Z.
Machinery: dive3's root group must accept an offset in metres below Z 1.5, because the focus moves from the spot to a figure (.65 m aside, about 1 m up); dive3 has only ever had a fixed focus.
Machinery: a place frame of LAT 48.21550, LON 16.39464, HEADING 47 in place of infection's WORLD (48.1206, 16.5650, 300).
Machinery: a speed factor by Z range (.6 between Z 1.1 and .6) and gates where the walk stops softly until named sets are ready: city and park at Z .72, earth at 1.6, globe at 6.2.
Machinery: sets that can be fetched, built in slices of at most 4 ms and disposed of while the explorer runs; no story does this today for a whole set.
Machinery: D3 materials (dive3) and FX materials (infection) in one picture under one page lens, both writing the same final colours; they are together from Z 1.9 to .68.
Machinery: the headset seat eases from .70 m to .45 m above the focus between Z .8 and .15, and gives the real floor's height for the plinths.
Figures: feet at the plinth top's centre, metres, facing +z, hands within .55 m of the axis; footprints for the contact shadows; a coarse version of at most 15,000 triangles each for Z 1.9 to .5.
Figures: a number glass 0 to 1 (drives the hall from clinic to reading room) and a turn angle in degrees for each plinth.
Organs: each organ's level covers the picture by itself before the hall goes at Z -.85 to -1.05.
Networks: one switch value read by the globe as world_nodes and world_routes (0 or 1), and the reason line for city, park and hall.
Start page and panels: the board's rows (organ name, real size, how far down it goes) as one list used by both the page and the hall; stops named globe, Vienna, the hall, as tall as you.
Shared rooms: state holds the place, target Z, network, glass and the two plinth angles as outcomes; the sun, the gates and the roof follow from Z and the clock and are never sent.
Release and rights: dive3's and airports3d's credit lines (NASA, NOAA, JAXA, Natural Earth, OpenFlights ODbL, EOX Sentinel-2 cloudless, basemap.at, Stadt Wien, Terrain Tiles) on the explorer's credits page.

WORK
{"what":"Hall model: plan, shapes, signs and board, two lights worked out by rays, coarse level, floor pictures (a new clinic-place.py made with the old one's building blocks)","size":"large","reuse":"packages/infection/src/models/hall-place.py"}
{"what":"Hall set: floor mirror, windows, frosted wall with moving leaf shadow, lit ceiling, sliding roof light, rising plinths, contact shadows, two-light mixing, stepping back by Z","size":"medium","reuse":"packages/infection/src/sets/hall.js"}
{"what":"Window picture all round, taken in a browser from dive3's own park at the spot without people near by","size":"small","reuse":"packages/dive3/src/sets/park.js, packages/dive3/src/film.mjs"}
{"what":"Outside of the hall for the view from above, with its shadow and the clearing in the park (trees, visitors and grass left out within 20 m)","size":"small","reuse":"packages/dive3/src/sets/park.js"}
{"what":"dive3's globe, region, city and park under the explorer's pose: moving focus, heading 47 in the headset, no picnic, person or blanket","size":"large","reuse":"packages/dive3/src/sets/dive.js, look.js, globe.js, region.js, city.js, park.js, places.js"}
{"what":"The living globe as a level: scale from Z, ball turning to Vienna, sinking relief, fixed cloud drift, clouds opened by Z in a headset too, sun of the moment","size":"medium","reuse":"packages/airports3d/src/sets/*.js"}
{"what":"Light headset version: ground thinned to 46,000 triangles round Vienna, coarser clouds and air, 250 planes, busiest routes only","size":"small","reuse":"packages/infection/src/models/ground.mjs, packages/airports3d/src/sets/planes.js, routes.js, earth.js"}
{"what":"Swap of the two Earths: match tone, clouds and sun, look at it frame by frame on page, in VR and in AR","size":"medium","reuse":"packages/dive3/src/film.mjs"}
{"what":"AR version: doll's house, walls going outwards, plinths on the real floor","size":"small","reuse":"packages/dive3/src/sets/look.js"}
{"what":"Fetching, building and letting go of the outdoor sets while running, with the three gates and their lines","size":"large","reuse":"packages/airports3d/src/sets/near.js as the pattern"}
{"what":"Words, small print and credits for globe, region, city, park and hall","size":"small","reuse":"packages/dive3/README.md, packages/dive3/src/notes/S1.md, S2.md, S3.md"}
{"what":"Headset measurement of globe, Earth swap, roof passage and hall at 90 and 120 Hz, then one round of cuts","size":"small","reuse":"new"}

RISKS
dive3 was measured at 90 Hz only: its city takes up to 84 % of the GPU and the picnic 76 to 80 %. At 120 Hz the city and the roof passage will probably miss pictures. First cuts: people near by (22,000 triangles in all), then the finest trees.
Two light systems meet from Z 1.9 to .68. If skin or white walls jump in tone at the roof, the join looks fake; it needs its own look rounds.
dive3's changes of detail were worked out for a headset looking north. Looking to bearing 47 may show coarse or missing blocks under the seat; the city group that leaves early for the seat's sake (city.south) may need new times, and baking the city again needs about 350 MB of source downloads.
dive3's shaders assume a focus that never moves; the shift to a figure may shake or shift the pulled far ground. Not tried.
Building the outdoor sets while running on a Quest 3 has not been measured. dive3's whole first opening takes 23.7 s for twelve levels; the wait at the first gate may be 8 to 12 s the first time (my estimate).
Memory on the headset's graphics card: about 100 MB of globe maps and 72 MB of outdoor pictures are up together near Z 6.2 (both computed), beside the figures and the hall.
The two Earths share their maps, but dive3 regraded the land within 440 km and thinned clouds over the Alps and Italy, so the swap may still ghost there.
A bright white hall can look like an empty rendering. The leaf shadow, the wheel, soft shadows and the floor's mirror have to carry it.
Only a worn headset can judge the roof passage, the ball rolling until Vienna is on top, and plinths standing on the real floor. All of that is untested.
Whether the app gives a story the real floor's height reliably, seated and in shared rooms, was not checked.

QUESTIONS
Where should the arrivals hall stand? (a) On the meadow in the Prater where All the way in 3 lands: the map is sharp all the way down and the Ferris wheel stands behind the glass; the hall is our invention and says so (Recommended). (b) At Vienna's airport, 16.5 km away: a truer place for an arrivals hall, but the ground there is blurred today and needs new land, buildings and runways first.