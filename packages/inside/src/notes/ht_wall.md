# The heart, from the open chest to its cells (`sets/ht_wall.js`, `sets/ht_skin.js`, `sets/ht_chest.js`)

Widths lw -1.115 to -5.9. One heart all the way: packages/muscle's (after Rodero et al. 2021, CC BY 4.0; its own notes there), drawn by shaders of our own. Built anew on 29 December 2026; before, the giver's whole set was hung here with its texts
changed one by one, in its own place and pose, and the figure, the giver's heart and a dark midriff were faded through one another: ghosts of ribs and of the arm hung in the picture from lw -1.35 to -1.6, and the chip was full (.98, every frame missed).

What happens, by width (every number stands in `set.update`):

- **-1.115, the figure's heart is ours.** The figure's heart (sets/organs.js) has the same shape. Ours takes its place in the same pose (`HT.pit.frame().stands`: a straight map for each figure, right to a tenth of a millimetre), colour and beat (70 a minute),
  and counts its depth 1.3 view units before itself (`uFront`), so that nothing of the figure stands in it. Its great vessels are cut short where the figure's own go behind what lies before them (`HT.pit.over`); else a whole arch with three branches would spring up.
- **-1.125 to -1.27, its bag opens** (`HT.chest`, the pericardium): a tough greyish skin with fine vessels and fat, laid open round the heart as a surgeon does. It comes out from behind the heart and covers the figure: nothing is faded. It is a shallow bowl,
  its rim nearer to us, so that the liver does not come through it. At -1.345 it covers the whole view, a headset's too, and the figure goes at once behind it (`melt` in ways/heart.js). Drawn, from the heart's own outline; no atlas, no file.
- **-1.52 to -1.94, the heart turns** until the bare muscle on its left front lies before us, grows to its full size (the figures' are a little smaller) and takes up the beat that runs through all levels below.
- **-1.58 to -1.88, the window opens** (notes/ht_pit.md), a slit first. Nearer than -1.95 the skin and the cut get a grain finer than their pictures.
- **-2.25 to -3, the middle floor wears the picture of the net of cells**, its bundles still standing in it as light and dark; the picture lies there in three layers that take turns, so that no eye finds its pattern. The floor goes with the cells' own beat (`uFit`).
- **-3 to -3.18, the net rises out of that picture** (notes/ht_net.md). -3.95: what is left of the heart is not drawn any more. -4 to -4.2: the window in our own cell (`HT.TEAR`); `ht_cell` comes in there.

Colours: muscle brick to wine, fat straw, arteries tile red, veins violet, membranes pale; what lies deeper or further out is darker and cooler. Seen from its side the flesh mirrors no sky (`HT.skin.SIDE`: that was ice, or cling film, on it).

**What it costs** (Quest 3, 90 Hz, the chip's share, 29 December 2026; the state before in brackets): see the end of notes/ht_net.md for the net; -1.28 .96 (.98), -1.35 .84 (.98), -1.45 .77 (.98), -1.65 .74 (.93), -1.90 .77 (.86), -2.20 .81 (.85), -2.40 .78, -2.60 .76. At -1.20, where only the
figure is drawn and nothing of ours, it is .97. The rules that brought it down: no `discard` on anything that fills the view, no loops in a pixel (the bag's vessels are a picture worked out once, as distances, so that they stay sharp), the figure not drawn once it is covered.
