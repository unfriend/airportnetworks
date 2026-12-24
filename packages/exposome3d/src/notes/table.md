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
- **Light** (`models/table_light.py`, Cycles): five grey light maps, each times its own colour and mixed in the shader: the window before
  sunrise; the candle; a stove off the picture on the right (the warm dark side); the sky at sunrise; the sun, with what it sends back.
  Nothing glossy is baked: what shines looks for the window, the stove and a second, unseen window in every pixel.
- **The glass of water**: every ray is bent at the glass and the water and followed to the cloth, the wood or the wall; its light spot is traced too.
- **The linen** (`models/table_cloth.py`): laid by a cloth simulation over the table's edge; two large folds and a shallow one were added by
  hand to its hanging part (`table_shapes.py`).
- **The tree outside** (`models/table_tree.py`): grown limb by limb, drawn as one out-of-focus outline (and one more so, for the views close to the web).
- **The web**: an orb web of 30 spokes and 22 turns of the catching spiral; the drops sit on its spiral, larger ones further apart, and hang on
  it by its weight. Each drop is a small lens: it shows the window's picture upside down.

## Pictures and shapes from elsewhere

- Poly Haven, CC0: `lemon` (the skin's picture and outline), `wood_table_worn` (the table top's colour and relief). All other surfaces are
  computed (`table_shapes.py`). No brand, no print on the blister strip.
- Paintings and photographs were looked at, never copied from.

## Building

`TABLE_WORK=<folder>` for all; `TABLE_PH=<the Poly Haven files>` for the shapes. In this order: `table_cloth.py`, `table_shapes.py`,
`table_tree.py`, `table_smoke.py smoke` and `steam`, `table_light.py bake <dawn|candle|stove|sun> <samples> <size>` and `bake rise <samples> <size> sky|sun`
(two threads: about 20 minutes together), `table_pack.py` (writes `data/table.bin`). The shapes' chart places are fixed by their order: after a change of
the list of shapes bake all lights again.

## What it costs

`cost.mjs`, an estimate for the headset, not a measurement on one: 4.9 to 5.6 ms of the 11.1 ms a frame has, dearest 7.2 ms (65 %) at 5 s,
while the smoke fills the view. 7 to 10 draws; 89,000 triangles, 116,000 with the three molecules (the still life itself 58,838, the rest
smoke, steam and the web). `data/table.bin` 1.35 MB. Textures about 20 MB: light 9.4, colour 5.6, smoke and steam 4.6, the tree 0.4.

## Rules of its own

- At the two joins (`EXPO.join.three`, `join.sun`) the molecules and the glow stand exactly where the next set has them, in the story's
  usual light (`table_dim` 1); in the room they take the room's light.
- Dust in the sun keeps off the seat (nothing within 0.35 m); `seat.mjs` leaves `uSeat` at the page's camera and so still reports it.
