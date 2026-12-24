# The team (set `team`)

Data: `data/team.bin` (1,617 kB), made by `src/models/team.mjs` with the hands of the square's `src/models/crowd.mjs` (sources, terms, the credit
line: `crowd.md`). Drawn by the last part of `src/sets/crowd.js` (`SETS.team`; `CREW` is the square's `FOLK` for this file).

## What is real

- The number: `FUTURE_DATA.facts.team`, 42 figures for "more than 40 researchers". Bodies, faces, eyes and clothes: MakeHuman's, CC0.
- The points they come from are the tissue scene's 42 samples (`join.embed(i)`), and the points they go to are 42 of the map's 400 best connected
  proteins (`FUTURE_DATA.place`): one light a person all the way.

## What is drawn

- **Everything else is illustrative**, and the small print should say so: no figure is a member of the institute, the four groups are not its
  groups, the threads are nobody's real work together, and which light goes to which protein means nothing (the nearest). Sexes, ages and origins
  are mixed on purpose, not counted from a list.
- **42 different people in fifteen conversations** (`TALK`, a line a person: who they look at, body, clothes, hair, what each hand does): pairs,
  trios and fours; explaining with the hands, listening with crossed arms, writing and pointing at a standing table, typing at another, a tablet
  shown, a laptop held, two in lab coats, one in a wheelchair, one with a stick, one on a stool. A third of a turn towards somebody is the feet's,
  the rest the back's and the neck's.
- **Faces and hands** are finer than the square's (`face`, `paint`, `FINE`): the base mesh's own lids and eyes, brows, lips and beard painted,
  fingers apart, 5.2 times the square's dots on a face.
- **Four groups on one dark floor**, each in a pool of light from its own lamp 5.2 m over its middle. What the lamp leaves behind everybody (`pool`),
  what the story's own light leaves (`sun`) and how open the ground is (`open`) are baked pictures. The people take the lamp's colour from above,
  their skin less of it. The floor mirrors a little: a plain second mesh, upside down, under the see-through disc.
- **A small light hangs 13 cm over every head**; nobody wears one. **Threads** run from light to light: 42 within the conversations, 15 from one to
  the next, 7 between the groups; each was tried with rays, and none passes through anybody.
- **They live** as those on the square do (`crowd.md`, "How they live"), by the same shader: in each of the fifteen conversations one speaks, with
  forearm and hand, the others look there and nod. Hands on a table, a keyboard, a wheel or a stick stay there. A head bent far forwards turns little, so
  that it stays under its light (`beyond` in `models/life.mjs`); lights and threads themselves stand still.
- **Coming** (`team_form`, 0 to 1): the tissue's samples keep a colour of their own (`TINT`) and drift (`SAMPLE.off`, the same for both sets, so that one
  takes over from the other without a jump). They set off at about 439.6 s and lose their colour on the way; the first people are lit from 440.9 s.
  They fly to their places (matched so that they fly as short a way as may be together); each lights the
  person under it from the head down, and what is not lit is not drawn; then the pools, then the threads, kind by kind.
- **Going** (`team_a`, and `net_a` for what is behind): the light goes back up from the feet to the head, the lights fly to their proteins, and the
  threads thin out on the way. The team lies over the network as one picture while it goes: the depth of what is behind is wiped (`first`), the
  floor is drawn before the people, and the people are blended with what is there, never with the backdrop's colour (that was the dark dots on
  them). For the page's lens a sheet of depth (`team-focus`) stands behind them: far off at first, so that the network comes in soft behind the
  people, and at the network's own distance before the first of them is thin enough to be seen through.
- Over a real room there is no floor and no mirror, only the shade; people come and go see-through.

## What it costs

7 draws, 131,000 triangles (10 and 134,000 with the page's lens), as many as before they moved; with the network under it 236,000 (the page 316,000 at 453.8 s).
Measured on a Quest 3 (as in `crowd.md`), busy milliseconds of a frame, before and after the work on what the movement costs:

| s | 441 | 442.5 | 446 | 450 | 452.5 | 453 | 453.5 | 454 | 455 |
|---|---|---|---|---|---|---|---|---|---|
| before | 7.5 | 9.5 | 9.6 | 9.6 | 11.7 | 13.7 | 13.2 | 6.9 | 6.9 |
| after | 6.8 | 6.9 | 7.0 | 7.0 | 7.6 | 9.3 | 9.4 | 6.7 | 6.9 |

What is not lit yet, or no longer, is folded onto the edge of the light instead of thrown away dot by dot (`MOVE`): one `discard` in the people's shader cost 2.6 ms at 453 s.

## Making it again

About three minutes a figure the first time (`--slice 0/3`, `1/3`, `2/3` side by side, with `FUTURE_CACHE`), then a minute for the file. It leans on
`crowd.mjs`: a change to the bodies, the cloth or the baking there makes everybody new here too.

`TINT` (42 colours, in `sets/crowd.js`) is written down, not reckoned: the mean of each sample's cells by their shares (squared colour), drawn 1.7
times away from its grey, its brightest part set to 1 and mixed with 17 % of white. It has to be made again if the tissue's cells change colour or share.

## What is weak

- Mouths and eyes do not move, fingers neither: who speaks is told by the hands, the head and the others' looks.
- A head goes up to 9 cm out from under its light as it turns, mostly 2 to 5.
- The join with the network is over the 200,000 triangles of SPEC section 7 for the 1.3 s in which both are there.
- Very near (under a metre at their size) cloth shows its triangles at hems, and the collar of one jersey lets its shirt through.
- On a phone held upright they are small.
