# The night Earth (set `web`)

Data: `data/web.bin` (311 kB), made by `src/models/web.mjs`. The planet under it, with its clouds, city glow and air, is
`src/sets/planet.js` and has its own notes (`planet.md`).

## What is real, and from where

| What you see | Source | Terms |
| --- | --- | --- |
| The sharp lamps, 26,000 points | the strongest places of NASA Earth Observatory's *Black Marble 2016*, grey, 3 km (images by Joshua Stevens, Suomi NPP VIIRS data from Miguel Román, NASA GSFC) | free to use, credit NASA |
| The cable systems, 36, and their landing towns, 174 | each system's page on Wikipedia, read 23 December 2026, typed in by hand | facts; CC BY-SA text not copied |
| Towns and their sizes | Natural Earth, populated places 1:10m | public domain |
| Coasts and lakes the routes go round | Natural Earth, land 1:10m, lakes 1:50m | public domain |

The systems: MAREA, Dunant, Grace Hopper, EllaLink, SEA-ME-WE 3, 4 and 5, 2Africa (main ring, part), West Africa Cable System, SEACOM,
FASTER, Unity, Southern Cross, Apollo, Havfrue, TGN Atlantic, FARICE-1, DANICE, SAm-1, PC-1, APCN-2, SAT-3/WASC, ARCOS-1, Australia-Japan
Cable, Atlantic Crossing 1, Amitié, EXA Express, Europe India Gateway, I-ME-WE, AAE-1, PEACE, Equiano, EASSy, Africa Coast to Europe,
Asia Pacific Gateway, C-Lion1. There are several hundred in the world: these are a choice, and the picture must not be read as all of them.
TAT-14 and Columbus III were left out: both are retired.

Credit line: "Lights: NASA Earth Observatory, Black Marble 2016. Coasts and towns: Natural Earth. Cable systems and landing towns real; their
routes, the lines over land and the friendships are drawn. Friendships after Paul Butler, Facebook (2010)."

## What is drawn, or made simpler

- **Routes.** Nobody gives a cable's real way away freely (the well-known map's file is sold under a licence; it is not used here). Each
  system is one rope from its first landing to its last: first the cheapest way over a grid of the sea (dearer near a shore), then drawn
  tight, kept off the shore, kept beside its neighbours (13 km apart in a strait, up to 75 km on the open ocean) and given the slow bends of
  some hundred kilometres that all of them share. It passes the towns between at sea, and a branch turns off to each as a slip road does; a
  branch that would cross land goes round it. But for Egypt no point of a sea route lies on land, and no bend is sharper than about 50 degrees from
  one drawn piece to the next. Through Egypt they go by land, as the real ones do. Landing places are good to about 20 km (two within 55 km
  are one); the order of the branches is simplified.
- **Lines over land** (189): between big towns that have no other between them, along the lights. No operator's network is shown.
- **Hubs**: the towns where five or more of these 36 systems land, 11 of them (Djibouti and Marseille 8, Alexandria, Jeddah and Sesimbra 7, ...),
  counted from this choice only. The ring on the ground is as wide as their number.
- **When the light arrives**: from the hubs along the lines, by the way in kilometres; no real history and no real speed. The pulses run in
  towards the hubs only because that reads best: a real cable carries both ways at once.
- **Friendships**: not one is real. 9,126 pairs of 3,363 real towns, drawn by chance by a rule: more between large towns, far fewer with
  distance, more within a country or a shared language. The long ones (about 210) are helped, since by the rule alone almost none would be seen;
  sixteen bright ones and the two that leave are chosen by hand between large cities. How high one stands is partly by chance.
- **The lamps' colour**: gold or white by country, roughly, as station photographs show it. Drawn, not measured.
- **The sixty**: the computer's nodes fly to sixty large cities on the side that is seen; which goes where is only the shortest way.
- Threads and lamps are far wider than the real things: a cable is no thicker than a wrist.

## How it is made again

`export FUTURE_SRC=<the downloads> FUTURE_WORK=<a scratch folder>`, then `node packages/future/src/models/web.mjs` (about a minute; `--only
lamps|cables|ties` does one part again; the same file comes out to the last byte). It needs ImageMagick. In `$FUTURE_SRC/web/`:

- `BlackMarble_2016_3km_gray.jpg`: assets.science.nasa.gov, `content/dam/science/esd/eo/images/imagerecords/144000/144897/`
- `ne_10m_populated_places_simple/`, `ne_10m_land/`, `ne_50m_lakes/`: naciscdn.org/naturalearth, unzipped
- `cables.json`: the first 13 systems, typed in; the other 23 stand in `web.mjs` (`MORE`)

## How it is drawn

- A lamp carries how far it is from the nearest of the sixty: the lights spread from there (`web_net` 0.07 to 0.24). With the friendships up only
  the 4,600 strongest stay.
- The cables are ivory while they are the subject and sink to a dark copper when the friendships come; the lines over land go. A pulse is a
  bright head with a tail behind it (in the lines' own shader) and a soft light at the head (`sparks`, found every frame).
- A pixel only touched by a thread's edge reads its numbers from outside the thread, and a far thread seen end on then left black specks under
  the page's lens: every thread's `body` here begins by keeping them inside (`IN`).
- While the planet comes up (`web_net` 0.012 to 0.085) an unseen shell (`veil`) puts the depth it has written back to far, so that the net's far
  side fades through it instead of being cut off.

## The joins

- In (53 s): sixty beads and the threads between them stand exactly where `mac`'s last picture leaves them; the threads are read from
  `mac`'s own file at run time (`MODELS.meta('mac').wiring`), so a change there is followed. They fly to their cities with their threads
  still on them, each goes out in its city's light with a flare, and the threads fade as the first cables grow.
- Out (77.3 s): the two ties (New York and London, São Paulo and Lisbon) end on `FUTURE_DATA.join.helix`, turning with `dna`'s own turn,
  in its two colours and its middle width. The near strand is wider and lighter than the far one, which is broken where it passes behind;
  `dna`'s first picture has neither yet, so the far strand gains a little light in the cross-fade.

## What it costs

8 to 11 draws (13 or 14 under the page's lens); 129,000 triangles with the cables, 134,000 with the friendships at their fullest, 138,000
under the lens (84,200 are the planet's). `src/cost.mjs` puts the dearest second at 7.3 ms of the 11.1, most of it the planet close up. `update`
takes about 0.01 ms with the cables, 0.1 with the friendships, 0.2 while the two wind up (two to three times as much on a busy machine). Not measured on a headset.

## What is weak

- The routes are plausible, not real.
- Very near the ground the friendships are a mesh of nearly straight lines: the short ones are one or two pieces each.
- The lit limb has stair-steps on the page (the planet's edge, `planet.js`).
- With the camera already low over Europe at 54.6 s the sixty are seen from among them, not as the whole ball.
- The planet and the threads are put together in one step: 27 ms when the machine is quiet, 13 of them the planet's; up to 80 when it is busy.
