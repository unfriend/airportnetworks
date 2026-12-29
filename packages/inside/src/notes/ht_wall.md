# The heart, from the open chest to its cells (`sets/ht_wall.js`, `sets/ht_skin.js`, `sets/ht_chest.js`)

Widths lw -.965 to -5.9. One heart all the way: packages/muscle's (after Rodero et al. 2021, CC BY 4.0; its own notes there), drawn by shaders of our own. Built anew on 29 December 2026; before, the giver's whole set was hung here with its texts
changed one by one, in its own place and pose, and the figure, the giver's heart and a dark midriff were faded through one another: ghosts of ribs and of the arm hung in the picture from lw -1.35 to -1.6, and the chip was full (.98, every frame missed).

What happens, by width (every number stands in `set.update`):

- **-.965, the figure's heart is ours.** The figure's heart (sets/organs.js) has the same shape. Ours takes its place in the same pose (`HT.pit.frame().stands`: a straight map for each figure, right to a tenth of a millimetre), colour and beat (70 a minute),
  and counts its depth 1.3 view units before itself (`uFront`), so that nothing of the figure stands in it. Its great vessels are cut short where the figure's own go behind what lies before them (`HT.pit.over`); else a whole arch with three branches would spring up.
- **-.98 to -1.15, its bag opens** (`HT.chest`, the pericardium): a tough greyish skin with fine vessels and fat, laid open round the heart as a surgeon does. It comes out from behind the heart and covers the figure: nothing is faded. It is a shallow bowl,
  its rim nearer to us, so that the liver does not come through it. At -1.345 it covers the whole view, a headset's too, and the figure goes at once behind it (`melt` in ways/heart.js). Drawn, from the heart's own outline; no atlas, no file.
- **-1.52 to -1.94, the heart turns** until the bare muscle on its left front lies before us, grows to its full size (the figures' are a little smaller) and takes up the beat that runs through all levels below.
- **-1.58 to -1.88, the window opens** (notes/ht_pit.md), a slit first. Nearer than -1.95 the skin and the cut get a grain finer than their pictures.
- **-2.25 to -3, the middle floor wears the picture of the net of cells**, its bundles still standing in it as light and dark; the picture lies there in three layers that take turns, so that no eye finds its pattern. The floor goes with the cells' own beat (`uFit`).
- **-2.6 to -3.08, the bundles hand over to the cells**: the net's dark clefts come in (`uDim`) while the bundles' own tone is still there (`uNigh.w`), so that the floor is never flat red. Bundles differ from each other between brick and wine, light and dark (`HT.skin.TONE`, one text for the floor and for the cells).
- **-3.09 to -3.22, the net rises out of that picture** (notes/ht_net.md). -3.95: what is left of the heart is not drawn any more. -4 to -4.2: the window in our own cell (`HT.TEAR`); `ht_cell` comes in there.

Colours: muscle brick to wine, fat straw, arteries tile red, veins violet, membranes pale; what lies deeper or further out is darker and cooler. Seen from its side the flesh mirrors no sky (`HT.skin.SIDE`: that was ice, or cling film, on it).

**What it costs** (Quest 3, 90 Hz, the chip's share, 29 December 2026; the state before in brackets; it wavers by .02 to .03): -1.00 .96 (.85 without ours), -1.05 .89, -1.10 .91, -1.15 .90 (there the opened figure is drawn, .97 by itself at -1.10), -1.20 .85 (.97), -1.30 .80, -1.35 .77 (.98), -1.60 .77 (.93), -1.90 .80 (.86), -2.20 .82 (.85), -2.40 .82,
-2.50 .82, -2.80 .76, -2.95 .74, -3.06 .69; the net: the end of notes/ht_net.md. The rules that brought it down: no `discard` on anything that fills the view; no loops in a pixel (the bag's vessels are a picture worked out once, as distances, so that they stay sharp); what lies in front is drawn first (the bag before the figure, the cells before the floor under them);
the figure not drawn once it is covered. That is why the bag opens as early as it does: the sooner it hides the figure, the less is worked out for nothing.
