# What surrounds you, cell to helix (`src/sets/around.js`, `src/models/around.mjs`, `around-shoot.mjs`, `data/around.bin`)

**How it is made.** Closed walls, one inside the other round the focus, that grow about it as everything does, 162 or 252
patches each; each wears a window of a relief picture: how open a place lies, how it stands to the light, its hue, its height. Where patches
meet, the higher thing covers the lower, so no patch has an edge. A wall comes in by its height, single things first, then it
closes. From one scale to the next the old wall opens round over you with a soft thick lip, and the new one is there behind it. The way into the cell is the window in our own cell's skin (`CELL_WIN`, S7.md), and one way in is enough.
The picture of the cytoplasm, `around.cell` (448 x 448, no seam, 8.4 um of cell): worked out by `around-cell.mjs` from the same rule that lays the cell's own ER (`cell-weave.mjs`): mitochondria, sheets that hug them,
a net of tubes with sugar in it, grains between (0.14 MB to fetch, 1.1 MB on the card). The cell's skin wears it from inside as well (S7.md). `around-shoot.mjs`, which took pictures of the old cell's bodies for it, has nothing to do any more; from the nucleus on the nucleus's own chromatin,
which is on the card already. From Z -7.3 also 26 chains, bead against bead, in the hero's own pictures (`dnaCards`).

**In the liver there is no wall** (there was one until 24 December 2026, a tiled dome of flat cells, and it looked like one): the liver's own cells stand round you (`uDell`, S6.md), and behind them is its air. `air(Z)` gives that air to the backdrop: the
colours it has by the hour outdoors (`D3.out`: the blue hour, the day in the opening; the medium's own, `D3.u`, from Z -1.8 on) go over into the liver's dark red (`RED`, as much as `dusk(Z)` says, from Z -2.1 round you), darker again as you go into our cell; what stands before it goes over into the same (`sets/lobule.js`, `cells.js`).

**By scale (Z).** The cytoplasm comes in behind the skin
(`CYTO`, -5.50 to -5.66: as a whole, softly, first what stands high), has closed there, and the skin melts away over it (-5.60 to -5.84, `D3.melt` in `sets/cell.js`), its hung bodies over the
picture's: never empty air, two skies or a jump. It opens over you, -5.86 to -6.52; chromatin behind that, and from about
-7.4 finer thread. The lists `SHELLS`, `HOLES` and `CHAINS` in `around.js` say it exactly.
Last, from Z -8.08, behind the helix: `deep`, a few great shapes of the nucleus, blurred on purpose (`uSoft`: a softer step of the same picture) and lit from one
side, so that the helix stands out against them. It took the place of two shells (at -8.08 and -8.4) that read as murk.

**The backdrop.** Where a closed wall stands all round, `apply` hides `DIVE.bg`: the wall takes its place and its cost. So `AROUND.apply`
goes last in `diveApply`. On a page and round you alike; the chains are round you only.

**Its depth is not where it is.** The walls write no depth, and are tested as if they lay on a ball 12.6 units about the focus (31 from Z -7.6 on),
so that they lie before ground that has gone over into the air and behind all that is nearer. A tool that reads depth takes them for the sky:
`AROUND.ruler = true` puts them where they are and has them write it (film-page.js does so for its measures). Never in the story. While a wall opens film.mjs so shows
the new one before the old, which nobody sees: judge an opening by frames of the harness.

**Illustrative.** How things lie, which way up, how many, their colours beyond the cell's own. Sizes: the cell's bodies 0.95 to 3.8 times, on the walls when these
have come to 13 units; a chain's beads and steps are the hero's. The chromatin's clumps go
from 3 micrometres in radius to 5 nanometres with the same grain on them: under about 50 nanometres that grain is a hint of more thread, not a
size. Nothing may be measured on any of it, and no label or word may point at it.

**AR.** Nothing is drawn (the test `L AR`): your room is what lies behind.

**How to change it.** Looks, light, air: `LOOK`. A new picture of the cytoplasm or a changed model:

    node packages/dive3/src/build.mjs --harness --out <bundle>
    node packages/dive3/src/models/around-shoot.mjs <bundle> <folder> --sheet <picture.png>
    node tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder> --cache <folder>

The folder stays outside the repository.

**The openings are slow on purpose.** Faster ones (over 0.42 and 0.50 of a decade) failed `shot.mjs --pass cell` and `nucleus` round you, as the lip crossed the view;
this one, over 0.66, passes. The pass looks ahead only: after a change run `--sweep` with `--look back` too, where
the old wall once vanished in one step.

**Keep.** A closed wall in every direction at every Z from -5.66, where the cytoplasm has closed (the test `Q round`; before that the backdrop is there), so an opening ends before the wall behind it goes. At most
one see-through wall at once (`H budget`): moving a Z in `SHELLS` or `HOLES` can break that. Nothing within 0.8 m of the seat's eye point (`Q near`). `wall()` yields
every few dozen patches: left whole it held a frame of the loading card for 28 ms (`O opening`).
