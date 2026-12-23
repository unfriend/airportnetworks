# What surrounds you, liver to helix (`src/sets/around.js`, `src/models/around-shoot.mjs`, `src/models/around.mjs`, `data/around.bin`)

**How it is made.** 12 closed walls, one inside the other round the focus, that grow about it as everything does. A wall is 162 or 252
patches; each wears a window of a relief picture: how open a place lies, how it stands to the light, its hue, its height. Where patches
meet, the higher thing covers the lower, so no patch has an edge. A wall comes in by its height, single things first, then it
closes. From one scale to the next the old wall opens round over you with a soft thick lip, and the new one is there behind it.
The pictures: the liver from above and the single bodies of the opened cell, taken from the story's own models by
`around-shoot.mjs` and laid out by `around.mjs` (0.23 MB to fetch, 1.6 MB on the card); from the nucleus on the nucleus's own chromatin,
which is on the card already. From Z -7.3 also 26 chains, bead against bead, in the hero's own pictures (`dnaCards`).

**By scale (Z).** Liver from -4.32, opening from -4.66 and dissolving from -5.00 to -5.38; cytoplasm behind it, opening -5.57 to -6.42; chromatin behind that, and from about
-7.4 finer thread. The lists `SHELLS`, `HOLES` and `CHAINS` in `around.js` say it exactly.

**How it begins.** At Z -4.32 the first wall is nothing but the light the lobules' vault leaves (`uGlow`, `LOB_GLOW` in `sets/lobule.js`, half as strong by then: `DUSK`), corner by corner where that hung; over 0.26 decades the light goes and the cells
come out of it, lit. Change one of the two and look at Z -4.32 and -4.33, looking up.

**The backdrop.** Where a closed wall stands all round, `apply` hides `DIVE.bg`: the wall takes its place and its cost. So `AROUND.apply`
goes last in `diveApply`. On a page and round you alike; the chains are round you only.

**Its depth is not where it is.** The walls write no depth, and are tested as if they lay on a ball 12.6 units about the focus (31 from Z -7.6 on),
so that they lie before ground that has gone over into the air and behind all that is nearer. A tool that reads depth takes them for the sky:
`AROUND.ruler = true` puts them where they are and has them write it (film-page.js does so for its measures). Never in the story.

**Illustrative.** How things lie, which way up, how many, their colours beyond the liver's and the cell's own. Sizes: liver cells 1.0 to 1.5 times
their size, the cell's bodies 0.95 to 3.8 times, on the walls when these have come to 13 units; a chain's beads and steps are the hero's. The chromatin's clumps go
from 3 micrometres in radius to 5 nanometres with the same grain on them: under about 50 nanometres that grain is a hint of more thread, not a
size. Nothing may be measured on any of it, and no label or word may point at it.

**AR.** Nothing is drawn (the test `L AR`): your room is what lies behind.

**How to change it.** Looks, light, air: `LOOK`. A new picture or a changed model:

    node packages/dive3/src/build.mjs --harness --out <bundle>
    node packages/dive3/src/models/around-shoot.mjs <bundle> <folder> --sheet <picture.png>
    node tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder> --cache <folder>

The folder stays outside the repository.

**The openings are slow on purpose.** Faster ones (over 0.42 and 0.50 of a decade) failed `shot.mjs --pass cell` and `nucleus` round you, as the lip crossed the view;
at Z -5.16 the fall alone has 0.0270 of the 0.03 allowed there, with this 0.0294. The pass looks ahead only: after a change run `--sweep` with `--look back` too, where
the old wall once vanished in one step.

**Keep.** A closed wall in every direction at every Z from -4.5 (the test `Q round`), so an opening ends before the wall behind it goes. At most
one see-through wall at once (`H budget`): moving a Z in `SHELLS` or `HOLES` can break that. Nothing within 0.8 m of the seat's eye point (`Q near`). `wall()` yields
every few dozen patches: left whole it held a frame of the loading card for 28 ms (`O opening`).
