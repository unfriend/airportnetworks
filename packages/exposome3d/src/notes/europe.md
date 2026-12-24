# europe: the Earth at dawn

`sets/europe.js`, `models/europe_maps.py`, `models/europe.py`, `data/europe.bin` (1.3 MB zipped).

## What is data

- **The Earth**: relief, colour, clouds of one morning (8 September 2023) and the towns' lights, all from the sources below. The sun stands where it does early on a September morning: it comes from the **east**, on the right with north up.
  Only at the two joins is the whole Earth turned (`europe_edge`), so that the sunrise stands at the upper left, where the sets before and after have their light.
- **The scores**: a thread for each of the 27 countries that have one; Cyprus, Denmark, Latvia, Slovenia and Switzerland have none in the data. Height over a common base of .05: in step with the authors' score (`risk[3]`). Gold: the illnesses
  close to what is released there are more common than the distant ones, in air or in water, with p < .05: 17 of 24 countries for air and 15 of 23 for water, as the panel says.
- **Italy**: endrin in water, bowel cancer close to it in the web, 1.14 times the rate of western Europe (the panel's numbers).

- **Two maps**: Europe at 2.3 km a cell; the whole Earth as the six faces of a cube (clouds and towns 416 cells a face, ground 320), even all round, its finest corner turned to 7 N 66 W, the side that faces us at both joins. A flat map of the
  whole Earth has a far side where everything is drawn out into arcs; this one has none. The white spiral east of the Caribbean is the real hurricane of that day (Lee).
- Two things are done to the clouds outside Europe: the sun's glitter on tropical seas, smooth grey bands in the satellite's strips, is taken off; and the bands in the white cloud tops are made plainer. Nothing is added.

## What is drawing

- The plumes: one from each of the 32 countries, all alike. They say that a country reports, not how much, and nothing of where its factories stand.
- The endrin over the open sea south-west of Italy, its thread into the water, the steps to the ball: placed for the eye. The ball has the pattern of the bowel's lining. **Nothing here says that a factory made somebody ill**; the steps are
  steps in the web.
- The moonlight on the night side is brighter than the eye would see it from up there, so that nobody takes the dark Earth for a failed screen. The air at the edge is about twice too thick.

## The end

`europe_go` (0 to 1) draws the Earth, its air and its lights together about the place of the sun (`join.sun`); it goes out into the dark behind the glow, and the glow alone is handed on to the table.

## Sources

NASA GIBS (VIIRS true colour, 8 September 2023), Blue Marble and Black Marble, NASA Earth Observatory (free to use with credit); NOAA ETOPO 2022 (public domain); Natural Earth (public domain). The scores: the story's own data.

## Cost

Counted by `cost.mjs`, not measured on a headset: at most 4.8 ms of 11.1 for an eye (366 s, the plumes), 8 draws, 53,000 triangles; pictures on the card 20.8 million bytes; explore mode's view of Italy 10 draws.
