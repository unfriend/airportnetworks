# What surrounds you, liver to helix (`src/sets/around.js`, `src/models/around.mjs`, `around-tissue.mjs`, `around-shoot.mjs`, `data/around.bin`)

**How it is made.** 10 closed walls, one inside the other round the focus, that grow about it as everything does. The first is the liver (below). The others are 162 or 252
patches each; each wears a window of a relief picture: how open a place lies, how it stands to the light, its hue, its height. Where patches
meet, the higher thing covers the lower, so no patch has an edge. A wall comes in by its height, single things first, then it
closes. From one scale to the next the old wall opens round over you with a soft thick lip, and the new one is there behind it. Only the liver never
opens: the way into the cell is the window in our own cell's skin (`CELL_WIN`, S7.md), and one way in is enough.
The picture of the cytoplasm, `around.cell` (448 x 448, no seam, 8.4 um of cell): worked out by `around-cell.mjs` from the same rule that lays the cell's own ER (`cell-weave.mjs`): mitochondria, sheets that hug them,
a net of tubes with sugar in it, grains between (0.17 MB to fetch with the liver's, 1.6 MB on the card). The cell's skin wears it from inside as well (S7.md). `around-shoot.mjs`, which took pictures of the old cell's bodies for it, has nothing to do any more; from the nucleus on the nucleus's own chromatin,
which is on the card already. From Z -7.3 also 26 chains, bead against bead, in the hero's own pictures (`dnaCards`).

**The liver's wall is of a piece with the slabs under it**: flat plates with creases between their cells and dark channels, not round balls (second pass, 23 December 2026). **It is a plan, not a picture** (`around-tissue.mjs`): 270 cells in 49 plates that run, up from the horizon to where the wall opens, 411 of their 804
borders channels of blood, the others shared faces, 104 red cells in the channels. A cell is a corner of the wall's net and wears a portrait, one of 12 (a nucleus, two
or none, a soft dome of light, a sheen): `around.liver`, 320 x 320, 12 cells and 16 red cells. Its outline is in no picture: the shader works it out from how near the cell
is against its two neighbours there, and how steeply each border goes down (`FACE` a fine seam, `CHANNEL` to the blood), so it is as sharp as you look at it, never
repeats and has no hard corner. Lower than some 10 degrees under the horizon, where the ground always lies before it, the cells are coarse. The seed gives the
one wall that was looked at; another seed, another wall: look at it all round before keeping it.

**By scale (Z).** Liver from -4.32, whole to its end: first behind the neighbour cells, whose air takes its red from -4.32 on (`dusk`, `RED`), then what is outside our cell, seen through the
ring its window has become, darker and softer from -4.95 on. From -5.2 to -5.36 its depth goes from 12.6 units to 45, since the skin stands before it by then. The cytoplasm comes in behind the skin
(`CYTO`, -5.50 to -5.66: as a whole, softly, first what stands high), has closed there, and the skin melts away over it (-5.60 to -5.84, `D3.melt` in `sets/cell.js`), its hung bodies over the
picture's: never empty air, two skies or a jump. It opens over you, -5.86 to -6.52; chromatin behind that, and from about
-7.4 finer thread. The lists `SHELLS`, `HOLES` and `CHAINS` in `around.js` say it exactly.
Last, from Z -8.08, behind the helix: `deep`, a few great shapes of the nucleus, blurred on purpose (`uSoft`: a softer step of the same picture) and lit from one
side, so that the helix stands out against them. It took the place of two shells (at -8.08 and -8.4) that read as murk.

**How it begins.** Behind the lobules that hang over you (`lob.roof`, S6.md), which stand till then. From Z -4.32 it is drawn, 18 units off so that it lies behind them all round; from -4.34 to -4.52 they go a
few cells at a time and it is what was behind, and from -4.46 to -4.6 it comes to its own 12.6 units (`uShell.w`). Change one of the two and look at -4.33, -4.45 and -4.6, up and back.
come out of it, lit. Change one of the two and look at Z -4.32 and -4.33, looking up.

**The backdrop.** Where a closed wall stands all round, `apply` hides `DIVE.bg`: the wall takes its place and its cost. So `AROUND.apply`
goes last in `diveApply`. On a page and round you alike; the chains are round you only.

**Its depth is not where it is.** The walls write no depth, and are tested as if they lay on a ball 12.6 units about the focus (31 from Z -7.6 on),
so that they lie before ground that has gone over into the air and behind all that is nearer. A tool that reads depth takes them for the sky:
`AROUND.ruler = true` puts them where they are and has them write it (film-page.js does so for its measures). Never in the story. While a wall opens film.mjs so shows
the new one before the old, which nobody sees: judge an opening by frames of the harness.

**Illustrative.** How things lie, which way up, how many, their colours beyond the liver's and the cell's own; where the liver's plates and channels run is made up. Sizes: liver cells two to five times
their size, most about three, and their red cells with them (as large in the eye as the ground's own near the horizon, larger over you), the cell's bodies 0.95 to 3.8 times, on the walls when these
have come to 13 units; a chain's beads and steps are the hero's. The chromatin's clumps go
from 3 micrometres in radius to 5 nanometres with the same grain on them: under about 50 nanometres that grain is a hint of more thread, not a
size. Nothing may be measured on any of it, and no label or word may point at it.

**AR.** Nothing is drawn (the test `L AR`): your room is what lies behind.

**How to change it.** Looks, light, air: `LOOK`. The liver's wall: `NET`, `tissue` and `portraits` in `around-tissue.mjs`, then the last line below (its source file is asked for
by the cytoplasm alone). `NET` is read by the shader too (`around.tissue.look`): `CHANNEL` over `BUMP / 2 (1 - HOLD)` lets the net show. A new picture of the cytoplasm or a changed model:

    node packages/dive3/src/build.mjs --harness --out <bundle>
    node packages/dive3/src/models/around-shoot.mjs <bundle> <folder> --sheet <picture.png>
    node tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder> --cache <folder>

The folder stays outside the repository.

**The openings are slow on purpose.** Faster ones (over 0.42 and 0.50 of a decade) failed `shot.mjs --pass cell` and `nucleus` round you, as the lip crossed the view;
this one, over 0.66, passes. The pass looks ahead only: after a change run `--sweep` with `--look back` too, where
the old wall once vanished in one step.

**Keep.** A closed wall in every direction at every Z from -4.5 (the test `Q round`), so an opening ends before the wall behind it goes. At most
one see-through wall at once (`H budget`): moving a Z in `SHELLS` or `HOLES` can break that. Nothing within 0.8 m of the seat's eye point (`Q near`). `wall()` yields
every few dozen patches: left whole it held a frame of the loading card for 28 ms (`O opening`).
