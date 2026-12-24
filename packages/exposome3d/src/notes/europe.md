# europe: the Earth at dawn

`sets/europe.js`, `models/europe_maps.py`, `models/europe.py`, `models/europe_bowel.py`, `data/europe.bin` (1.57 MB zipped).

## What is data

- **The Earth**: relief, colour, clouds of one morning (8 September 2023) and the towns' lights, all from the sources below. The sun stands where it does early on a September morning: it comes from the **east**, on the right with north up.
  Only at the two joins is the whole Earth turned (`europe_edge`), so that the sunrise stands at the upper left, where the sets before and after have their light.
- **The scores**: a thread for each of the 27 countries that have one; Cyprus, Denmark, Latvia, Slovenia and Switzerland have none in the data. Height over a common base of .05: in step with the authors' score (`risk[3]`). Gold: the illnesses
  close to what is released there are more common than the distant ones, in air or in water, with p < .05: 17 of 24 countries for air and 15 of 23 for water, as the panel says.
- **Italy**: endrin in water, bowel cancer close to it in the web, 1.14 times the rate of western Europe (the panel's numbers). It is an example, picked for its thread: bowel cancer is not unusual among the cancers there, and one case proves nothing.
- **Not known**: whether the burden figures behind the comparison are standardised by age. If they are not, an older country has more of every illness of old age, whatever it releases. The picture shows a height and a colour, and claims no more.
- **The rivers**: nineteen great ones after Natural Earth, their pieces joined and bends under some 25 km smoothed out. They stand for "into water" and nothing else: no release is placed on any of them.

- **Two maps**: Europe at 2.3 km a cell; the whole Earth as the six faces of a cube (clouds and towns 416 cells a face, ground 320), even all round, its finest corner turned to 7 N 66 W, the side that faces us at both joins. A flat map of the
  whole Earth has a far side where everything is drawn out into arcs; this one has none. The white spiral east of the Caribbean is the real hurricane of that day (Lee).
- Two things are done to the clouds outside Europe: the sun's glitter on tropical seas, smooth grey bands in the satellite's strips, is taken off; and the bands in the white cloud tops are made plainer. Nothing is added.

## What is drawing

- The plumes: one from each of the 32 countries. How tall, how old, how wide each is and which way it leans is chance (a fixed row of numbers), so that no two look alike: it says nothing. They say that a country reports, not how much, and nothing of
  where its factories stand. The rivers' width and the light off their mouths are drawn too.
- Beside Italy hang endrin (the substance's own model) and a short cut piece of colon, with its three bands, its pouches, its folds, its lining with pits and one small growth: drawn after anatomy books, nobody's own. Between them silk with two
  drops: **steps in the web, not a route**, as the label says; where they hang means nothing, how many drops there are is not a count. All but Italy grows darker meanwhile. **Nothing here says that a factory made somebody ill.**
- The moonlight on the night side is brighter than the eye would see it from up there, so that nobody takes the dark Earth for a failed screen. The air at the edge is about twice too thick. The whole Earth is in focus (`stop`): a lens's blur would make a toy of it.

## The end

`europe_go` (0 to 1) draws the Earth, its air and its lights together about the place of the sun (`join.sun`); it goes out into the dark behind the glow, and the glow alone is handed on to the table.

## Sources

NASA GIBS (VIIRS true colour, 8 September 2023), Blue Marble and Black Marble, NASA Earth Observatory (free to use with credit); NOAA ETOPO 2022 (public domain); Natural Earth (public domain). The scores: the story's own data.

## Cost

Counted by `cost.mjs`, not measured on a headset: at most 4.8 ms of 11.1 for an eye (391 s, the plumes), 9 draws, 79,000 triangles (Italy); pictures on the card 20.8 million bytes.
