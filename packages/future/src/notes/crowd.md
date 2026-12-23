# The square (set `crowd`)

Data: `data/crowd.bin` (1,560 kB, shared with the set `team`), made by `src/models/crowd.mjs`. Drawn by `src/sets/crowd.js`.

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

- **Nobody is anybody.** 37 figures from 37 mixtures of morphs, posed by hand. Faces are smoothed to a brow, a nose and a mouth's line: no
  likeness, no scan of a person. Hair, beards, hats, bags, sticks, the wheelchair, the pushchair, the phone and the rest are our own shapes.
- **Cloth**: each garment is laid over the posed body by a small cloth solver, so the folds belong to the pose. It does not move. Tears at the
  armpits are closed and what lies hidden under another garment is taken out (`zipped`, `buried`).
- **Three levels.** Near: 2,150 to 3,500 triangles with the fine figure's slopes, paint and shade in pictures (one atlas, 1536 dots wide, cut into
  9,005 charts by `standing`). The middle distance (620 or more) and further (300 or more) are not that figure made coarser: a skin is drawn
  about all somebody wears, every gap under some six centimetres filled (`filled`), and thinned with its edges kept where colours meet, so
  that nothing of it is ever open or inside out. Who has which goes by how near one of the three story views comes (`EYES`).
- **The square** is no real place: slabs of 90 by 60 cm with a darker course every 7.2 m, a band of setts three metres wide between flush kerbs, a
  cover, a drain, damp. Late light from the left, shadows about twice a person's height. All shade is worked out beforehand; nothing casts a
  shadow at run time.
- **How many**: 46,066 people. 146 are figures (32 placed by hand, the rest in clumps and lanes to 23 m), 3,072 upright cards with a picture of
  somebody (to about 100 m), and beyond them 2,678 cards of a whole knot of people, two ranks of eight with places left empty. They close up
  towards the horizon and end at 430 m, in the haze. It is not 300 million, and no label may say so.
- **Who lights up**: 1,706 = 46,066 / 27, drawn at random, near and far in the same share. Two liberties: she is always the first, and nobody
  within 12 m of her is chosen, so that her light stays hers; the others are lit at 0.45 of hers. The wave runs outwards by distance: a way to
  show it, no spread of anything.
- **Her light** is a lamp at her chest: it falls off steeply through the cloth, skin and hair take a fifth of it, and the evening's own light stays
  on all of it. It stands at `join.rare`, where the network that follows has the disease gene. Magenta is the story's colour for it, no property.
- **Coming in** (`uCome`): whole slabs are laid in a ring that opens from her feet, then she grows up from the ground, then the others, each at
  their own moment, near ones first. Everything is solid from its first stone (`whole`); until her light comes the set is drawn 6 cm nearer in
  depth (`uPull`), so that the city's own ground cannot lie over it.
- **Over a real room** the square is an island, 26 m across at first and 95 m when it opens, its rim fading into the floor; people stand up as the
  edge reaches them (`isle`). The dusk is left out.

## Making the data again

    FUTURE_SRC=<downloads> node packages/future/src/models/crowd.mjs

`<downloads>/crowd/makehuman/` holds the two archives unpacked, the first as `makehuman-master/`, the second as `assets/`. About six minutes; the
same file comes out byte for byte. With `FUTURE_CACHE=<folder>` the 37 figures are kept, and a change of the square takes a quarter of a minute;
`--slice 0/3`, `1/3`, `2/3` fill that folder side by side. A figure is one line of `PEOPLE`.

The pictures' sizes are kept with a target in kB (`picture`): ImageMagick here pays no heed to `-quality` for WebP.

## What it costs

Square 5 draws, 136,000 triangles; with her light 6 draws, 139,812; the same at the widest: right under the limit of 140,000, so anything added
has to be paid for. `cost.mjs` reckons 5.2 to 5.3 ms of a Quest 3's 11.1 ms, 8.6 ms while the paving comes over the city, 8.8 ms in the change
to the network (268,000 triangles there, the network's included). Built in 0.4 to 0.6 s in software drawing, a figure at a time. Not measured on a headset.

## What is weak

- Beyond 23 m nobody turns with you: a card always faces you. From straight above the far people are thin.
- The figures stand still. The light breathes, the wave runs; nobody walks.
- In the middle distance people have no fingers and faces no features; from a headset that walks up to them that shows.
- 48 pictures serve all the cards; colours, mirror images and sizes hide it, not completely.
- The wave of paving crosses the picture in about a fifth of a second: a longer `show` in the timeline would let it be seen.
