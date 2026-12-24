# The breakfast table (set `table`: chapters morning and dew)

A still life in the manner of Claesz and Heda, shortly before sunrise: one cool window, one warm dark side, a candle just blown out.
One unit is 40 cm. Everything is drawing except what is listed under Data.

## Data

- The three molecules (caffeine, limonene, benzo(a)pyrene) are the story's own conformers from `data/mols.bin` (RDKit), about a hundred
  million times too large. Nothing on the table stands for an amount.

## Worked out, not painted

- **Smoke and steam** (`models/table_smoke.py`): a flow of warm air (Boussinesq, 2 mm cells); rows of points let go at the wick and carried
  along make the sheets, so where they are drawn out they are thin, and bright where seen edge on. The candle's rows are drawn in to under
  2 mm while they are young (`table_pack.py`): a snuffed wick gives one thread, which only the folding air opens. The page plays the flow at
  its own speed, slowed to about half.
- **Light** (`models/table_light.py`, Cycles): six grey light maps, each times its own colour and mixed in the shader: the window before
  sunrise; the candle; a stove off the picture on the right (the warm dark side); the sky at sunrise; the sun, and what it sends back.
  Nothing glossy is baked: what shines looks for the window, the stove and a second, unseen window in every pixel.
- **The glass of water**: every look through it is bent at the glass and the water and followed to the linen, the wood or the wall, and is as
  soft there as it turns from one pixel to the next. Its light spot on the cloth is traced too.
- **The toast** lies where it comes to rest on the plate: its lowest place without a point of it in the plate or in the other slice.
- **The linen** (`models/table_cloth.py`): laid by a cloth simulation over the table's edge; its hanging folds were deepened by hand (`table_shapes.py`).
- **Outside** (`models/table_view.py`): a hillside with its hedges, a field track, mist and far hills, before and at sunrise. It is found by the way you
  look, not by where you stand, so it is as far away as it should be; the sun (`EXPO.join.sun`, 12 degrees left, 2.5 degrees over the hills) is drawn over it
  and stands in the same place from every seat. The light on the table comes from higher and further left than that sun: chosen for the still life.
- **The branch** (`models/table_tree.py`): grown by rule, twig by twig, each leaf on its own stalk, folded and bent, pictured against the low sun.
- **The web**: an orb web of 30 spokes and 22 turns, spun by the same rules as the web of proteins (`sets/orb.js`, `wild`), as large as its pane and
  moored on the wood. Its drops have that web's water too: a look bent twice, the hillside upside down in each.
- **The floor**: old boards, drawn in the shader; on a page the legs run out of the picture before they reach it, in a headset you see them stand. Over a real
  room only the table's soft shadow is drawn there.

## Pictures and shapes from elsewhere

- Poly Haven, CC0: `lemon` (the skin's picture and outline), `wood_table_worn` (the table top's colour and relief). All other surfaces are
  computed (`table_shapes.py`). No brand, no print on the blister strip.
- Poly Haven, CC0: `ehingen_hillside` (the land outside) and `belfast_sunset` (the sky), as tonemapped pictures; put together, relit and misted over
  (`table_view.py`).
- Paintings and photographs were looked at, never copied from.

## Building

`TABLE_WORK=<folder>` for all; `TABLE_PH=<the Poly Haven files>` for the shapes. In this order: `table_cloth.py`, `table_shapes.py`,
`table_view.py`, `table_tree.py`,
`table_smoke.py smoke` and `steam`, `table_light.py bake <dawn|candle|stove|sun> <samples> <size>` and `bake rise <samples> <size> sky|sun`
(two threads: about 20 minutes
together; `TABLE_MORE=1, 2 ..` adds more samples to a bake there is), `table_pack.py` (writes `data/table.bin`). The shapes' chart places are fixed by their order: after a change of
the list of shapes bake all lights again.

## What it costs

`cost.mjs`, an estimate for the headset, not a measurement on one: 4.9 to 5.6 ms of the 11.1 ms a frame has, dearest 7.2 ms (65 %) at 5 s,
while the smoke fills the view. 7 to 10 draws; 89,000 triangles, 116,000 with the three molecules (the still life itself 58,838, the rest
smoke, steam and the web). `data/table.bin` 1.35 MB. Textures about 20 MB: light 9.4, colour 5.6, smoke and steam 4.6, the tree 0.4.

## Rules of its own

- At the two joins (`EXPO.join.three`, `join.sun`) the molecules and the sun stand exactly where the next set has them, in the story's
  usual light (`table_dim` 1); in the room they take the room's light.
- Dust in the sun keeps off the seat (nothing within 0.35 m); `seat.mjs` leaves `uSeat` at the page's camera and so still reports it.
