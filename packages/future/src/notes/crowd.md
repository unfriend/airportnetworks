# The square (set `crowd`)

Data: `data/crowd.bin` (1,618 kB; the team has its own, `team.md`), made by `src/models/crowd.mjs`; from `data/city.bin` what stands on the
square and the town far off (meshes and pictures `stay`, `squareOn`, `stayOn`, `skyline`). Drawn by `src/sets/crowd.js`; the light, the sky and
the stones are `src/sets/place.js`, which `src/sets/city.js` uses too.

## What is real, and from where

| What you see | Source | Terms |
| --- | --- | --- |
| The bodies: base mesh, morphs (sex, age, weight, muscle, build), skeleton and skin weights | MakeHuman, `makehuman-master.tar.gz` from codeload.github.com/makehumancommunity/makehuman (fetched 23 December 2026) | assets CC0 (`LICENSE.ASSETS.md`); its program is AGPL: none of its code is used or copied |
| The clothes and shoes as they lie on a standing body | MakeHuman system assets, `makehuman_system_assets_cc0.zip` from files.makehumancommunity.org (14 April 2024); meshes and bindings only, no pictures | CC0 |
| One in 27 | Nguengang Wakap et al., Eur J Hum Genet 28:165 (2020), doi 10.1038/s41431-019-0508-0: 6,172 rare diseases, 71.9 % of them genetic, 3.5 to 5.9 % of people (263 to 446 million) | cited |

Credit line (a courtesy, CC0 asks for none): "Figures made from MakeHuman community assets (CC0)."

Say "about one in 27", and "some 300 million". The words take the number from `FUTURE_DATA.facts.oneIn`; the picture has it from the
generator (`round(N / 27)` in `crowd()`): change both together. The old panel's "More than 6,000
rare diseases have a known genetic cause" is wrong (6,000 are known, most of them genetic).

## What is drawn, or made simpler

- **Nobody is anybody.** 38 figures from 38 mixtures of morphs, posed by hand. Faces are smoothed to a brow, a nose and a mouth's line: no
  likeness, no scan of a person. Hair, beards, hats, bags, sticks, the wheelchair, the pushchair, the phone and the rest are our own shapes.
- **Cloth**: each garment is laid over the posed body by a small cloth solver, so the folds belong to the pose. They do not change as people move. Tears at the
  armpits are closed and what lies hidden under another garment is taken out (`zipped`, `buried`).
- **Three levels.** Near: 2,150 to 3,500 triangles with the fine figure's slopes, paint and shade in pictures (one atlas, 1536 dots wide, cut into
  some 9,700 charts by `standing`; eye sockets, brows and the shade under the hair are painted: `painted`). The middle distance (650 to 830,
  within 20 m of one of the three story views, `EYES`) and further (some 400) are not that figure made coarser: a skin is drawn about all
  somebody wears, every gap under some six centimetres filled (`filled`), and thinned. What colour a place of it has is asked from outside, what
  one meets first (a leg that presses against a coat is not seen through it), and its triangles are cut exactly along the edge between two
  colours: hems are clean. In the middle distance a head takes its face from the near figure's pictures (`hung`, arrays `s_n`, `s_c`).
  Whoever stands more than 24 m from all three views is a card (`flat`): a card's dots are as fine as the screen's there.
- **Who is shown at which level** goes, among the near and the middling, by how far they stand from the seat (`span`, `FINE` in `sets/crowd.js`:
  the finest within 16 m, the middling within 26 m; never by the live head): each of them is in the mesh a second time, one level plainer, the
  nearest first, so that two draws of a piece of the same buffers are enough. She is always the finest, and so are those who walk.
- **The square** is no real place: slabs of 90 by 60 cm from three beds of stone, mended in places, a gutter of setts a metre and a half wide
  between flush kerbs, rings of setts round the fountain, three pale courses that run from it to the lamps (`paved` in `sets/place.js`), an iron
  cover, damp. Low light from the left, shadows about twice a person's height, soft. All shade is worked out beforehand; nothing casts a shadow
  at run time. The lamps' light on people is reckoned in the vertex shader from all 21 lamps (`lampsAt`), on the stones it is `squareOn`.
- **How many**: 31,336 people. 110 are figures (32 placed by hand, the rest in clumps and lanes to 23 m), 1,930 upright cards with a picture of
  somebody (to about 100 m), and beyond them 1,831 cards of a whole knot of people, two ranks of eight with places left empty. Between them are
  clearings with ragged edges (`gaps`), no lanes. They close up towards the horizon and end at 430 m, in the haze. It is not 300 million, and
  no label may say so.
- **Who lights up**: 1,161 = 31,336 / 27, drawn at random, near and far in the same share. Two liberties: she is always the first, and nobody
  within 12 m of her is chosen, so that her light stays hers; the others are lit at 0.45 of hers. The wave runs outwards by distance: a way to
  show it, no spread of anything.
- **Her light** is a lamp at her chest: it falls off steeply through the cloth, skin and hair take a fifth of it, and the evening's own light stays
  on all of it. It stands at `join.rare`, where the network that follows has the disease gene. Magenta is the story's colour for it, no property.
- **Coming in.** Nothing comes in: from the moment the square can be made out from the air (8.5 times life in the town's dive) this set shows
  it, stones, lamps, trees and people, at the size and place the dive has it (`PLACE.flight`), while the town's set shows the houses. Who
  stands inside the houses comes first in the file (`meta.home`); as figures they are drawn from 20 times life on, before that as cards of two to
  six dots. `crowd_dawn` 0 to 1 changes the light once, slowly, from the blue hour under the lamps to the last low light of the day; the lamps
  stay lit. Once the houses have gone into the haze (`city_a` under a quarter) `opened` lets one see further and further: row behind row, then
  the town far off (`far`): its own houses that stand highest at each bearing, pressed down to six degrees, and low roofs, half haze, a few
  windows lit.
- **Going** (`went`): as long as the network is on show too the whole set is laid over it as one see-through picture. The depth of what is
  there is wiped first (`first`), then each thing is drawn the nearest first, people, what stands, stones, shadows, cards, the town far off, so
  that each dot is laid once, with what is left of it (`uGo`). Nothing of it is ever darker than it was, and nothing is left behind. Until it is
  half gone `FX.front` (sets/look.js) keeps the threads behind it from telling the page's lens how near they are; then its own depth is wiped
  (`last`) and the lens is the network's: the square goes out of focus as it goes.
- **In a room** (AR) a solid thing that fades is laid over the room with what is left of it (`PLACE.see`), never black before a light wall.
- **Over a real room** the square is an island, 26 m across at first and 95 m when it opens, its rim fading into the floor; people stand up as the
  edge reaches them (`isle`). The dusk is left out.

## How they live

All of it comes from the story's second (`uLive`) and each person's number: a jump gives the picture that playing gives, a pause holds it.
Explore mode runs it on its own clock.

- **Who stands** (`livingOf` in `sets/crowd.js`, once a frame on the processor, a row a person of a small picture of numbers; `LIFE` in the vertex shader only
  reads the trunk's and one limb's turn from it; the team uses the same): the weight goes over from foot to foot (1 to 3 cm at the
  hips, nothing at the feet), the trunk turns a little, the chest breathes in a little quicker than out. Nothing swings: `rest` holds, and at some
  moment of its own goes over to the next hold; a head is at rest 45 to 90 % of the time. People near each other are a conversation (`talks`): one
  speaks at a time, the others look there one after the other, look away now and then and nod; who speaks moves forearm and hand. Big turns of
  the head take longer than small ones (at most some 120 degrees a second).
- **What a point hangs on** (`models/life.mjs`, reckoned after the kept figures, from the body's own skin weights): two bytes a point (trunk, head,
  an arm, a leg, and how much), 50 numbers a figure (15 joints, where head and chest look, how the feet are tipped), four a person. `settle` lets a
  share grow only so fast along the mesh, or a collar, a beard or a hand that is welded to a skirt would be drawn out; an arm whose hand is
  welded to the body goes with the trunk (`held`). A hand on a wheel, a stick or in another's hand stays where it is.
- **Who walks**: five, on two closed ways through the near square and the middle distance, a round in 46 s (`WAYS`, `GO` in `models/crowd.mjs`): a couple who
  cross before her at 224 to 226.6 s, a man on the phone who passes behind her at 225 to 229 s, two with rucksacks further off. The ways keep 1 m from
  everybody who stands (four of the near ones had to go). `gaitsOf` reckons their bones once a frame (0.01 ms), `STROLL` puts each point on
  them. A foot that is down stays down: it slides 1 to 5 cm a second (the middle value) at a pace of 1.1 to 1.2 m a second. Their shadow and the shade under
  their feet go with them, drawn from seven points a person (`passing`) by a piece of ground of their own under each (`tread`); sun, lamps and her light fall on them where they are.
- Nobody else is caught in mid-step: `coat`, `behind`, `run`, `bag` and `pram` stand now.
- The grain of cloth stays on the cloth (`grainAt`, `grainBy` in `sets/look.js`).

## Making the data again

    FUTURE_SRC=<downloads> node packages/future/src/models/crowd.mjs

`<downloads>/crowd/makehuman/` holds the two archives unpacked, the first as `makehuman-master/`, the second as `assets/`. About six minutes; the
same file comes out byte for byte. With `FUTURE_CACHE=<folder>` the 38 figures are kept, and a change of the square takes a quarter of a minute;
`--slice 0/3`, `1/3`, `2/3` fill that folder side by side. A figure is one line of `PEOPLE`.

The pictures' sizes are kept with a target in kB (`picture`): ImageMagick here pays no heed to `-quality` for WebP.

## What it costs

Measured on a Quest 3 (q3u, 120 Hz, view fixed, story paused; 24 December 2026), busy milliseconds of a frame, before and after the work on what the
movement costs, one after the other on the same headset:

| s | 219 | 220 | 221 | 222 | 223 | 226 | 228 | 230.5 | 234 | 235 | 235.2 | 235.4 | 235.5 | 235.7 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| before | 10.1 | 14.3 | 14.1 | 14.4 | 11.7 | 11.2 | 11.2 | 11.6 | 11.6 | 13.0 | 14.0 | 15.6 | 16.5 | 16.6 |
| after | 9.9 | 9.3 | 9.5 | 9.7 | 7.4 | 7.6 | 7.6 | 7.0 | 7.1 | 7.9 | 9.1 | 9.3 | 9.1 | 6.8 |

**Not explained:** in some runs of the later builds a still picture that takes 9 to 10 ms takes 13 to 15 ms for two or three seconds, about every ten seconds. It
came in 6 of 9 runs of the builds with two levels in one mesh and in none of the 6 timed before them; the same files ran with it and without it.
It was not seen where a frame is under 8.3 ms.

The headset runs the vertex shader for both eyes and again for its tiles, and `cost.mjs` counts none of that. What helped, the most first: the turns
reckoned once a person; fewer triangles further off (the people 105,000 at every second before, 52,000 to 101,000 now); no `discard` in what is large and no wiping of the depth in the middle of a
picture (a headset cannot leave out what is hidden after either; `uBehind` in `sets/look.js` puts the others further off instead); the lamps' light on
people reckoned once a point; the stones' noise from a small picture (`tLay`). In the change to the network the square is
let go when 7 % of it is left, and the map shows its least threads only then (`sets/net.js`).

11 draws. Built in 0.5 to 2 s in software drawing, a figure at a time.

## What is weak

- Beyond 23 m nobody turns with you: a card always faces you. From straight above the far people are thin.
- The far cards (beyond 24 m) stand still.
- Folds, skirts and coats do not swing; a walker's shoe is stiff and rolls off over its tip; a long hem is laid flat on the ground (one line in `STROLL`).
- The baked shade between a standing person's arm and trunk does not follow the arm. At the sizes of these movements it does not show.
- Whoever stays in explore mode sees the same five come round every 46 s.
- No steam, no pigeons, no child that tugs at a hand.
- In the middle distance people have few fingers; from a headset that walks up to them that shows. Who is the finest goes by the seat, not by the head, so
  whoever walks (or goes with the sticks) to people more than 16 m from the seat finds them plain, which before the levels went by distance was so for fewer.
- 48 pictures serve all the cards; colours, mirror images and sizes hide it, not completely.
- The limes are twigs of seven leaves on a few boughs: close by one sees through them.
