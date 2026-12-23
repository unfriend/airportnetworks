# The team (set `team`)

Data: `data/team.bin` (1,558 kB), made by `src/models/team.mjs` with the hands of the square's `src/models/crowd.mjs` (sources, terms, the credit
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
- **Coming** (`team_form`, 0 to 1): the samples fly to their places (matched so that they fly as short a way as may be together); each lights the
  person under it from the head down, and what is not lit is not drawn; then the pools, then the threads, kind by kind.
- **Going** (`team_a`, and `net_a` for what is behind): the light goes back up from the feet to the head, the lights fly to their proteins, and the
  threads thin out on the way. The team lies over the network as one picture while it goes: the depth of what is behind is wiped (`first`), the
  floor is drawn before the people, and the people are blended with what is there, never with the backdrop's colour (that was the dark dots on
  them). For the page's lens a sheet of depth (`team-focus`) stands behind them: far off at first, so that the network comes in soft behind the
  people, and at the network's own distance before the first of them is thin enough to be seen through.
- Over a real room there is no floor and no mirror, only the shade; people come and go see-through.

## What it costs

7 draws, 131,000 triangles (10 and 134,000 with the page's lens), reckoned 4.9 ms of a Quest 3's 11.1 ms standing, at most 7.2 ms with the network
under it (236,000 triangles, the network's included; the page 316,000 at 453.8 s). Not measured on a headset.

## Making it again

About three minutes a figure the first time (`--slice 0/3`, `1/3`, `2/3` side by side, with `FUTURE_CACHE`), then a minute for the file. It leans on
`crowd.mjs`: a change to the bodies, the cloth or the baking there makes everybody new here too.

## What is weak

- Nobody moves: they are caught in mid-sentence.
- The join with the network is over the 200,000 triangles of SPEC section 7 for the 1.3 s in which both are there.
- Very near (under a metre at their size) cloth shows its triangles at hems, and the collar of one jersey lets its shirt through.
- On a phone held upright they are small.
