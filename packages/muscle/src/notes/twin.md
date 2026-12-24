# The ropes (`src/sets/twin.js`)

The chapters "A rope of fourteen strands" and "The arm and the heart", the way into "What it's good for", and explore mode's scene *Ropes*: a disease group's genes as a rope of silk, a thread a gene, a strand an endotype. Two ropes at most, any two of the thirteen groups (`twin_ga`, `twin_gb`; the story's are congenital myopathies, 240 genes, and hereditary cardiomyopathies, 116).

## What is measured, what is drawn

| Thing | From where |
| --- | --- |
| One thread a gene; which genes are in a group; the strands, their names and how many threads each has | the authors' (`NMD_DATA`, read through `src/sets/data.js`). A strand's thickness is its number of genes |
| The 29 pairs of beads (`twin_shared`) | the genes in both groups, counted from the authors' lists: a bead on each of the two ropes, the two lighting together, pair after pair. The order is **drawn**. Four are named at both beads. No thread runs between them: threads between the ropes are links and nothing else |
| The links | the authors' links between proteins, in whatever tissue, as `MUSCLE_DATA.cross` counts them. `twin_links` 1: the 60 between genes known before, each known in the one group alone. 2: the 484 between genes of the two whole modules, each in the one alone. The 60 are **not** all among the 484: 25 are; the other 35 end at a gene that the walk has since put into both modules, and these go out as the rest come in, so that each number is what is seen |
| The two strands that meet, and the seven threads that join them | the pair of strands with most genes in common, found by counting (endotype 13 and endotype 7, both named for sarcomere organisation) |
| The gold thread | TTN, in both ropes. That it runs down the middle of both, bare from the one to the other, and burns from end to end is **drawn**; it is shown only where both groups have the gene |
| All thirteen (`twin_row`) | first the 107 strands side by side, each group's in its colour (so that the hundred and seven are seen before they are thirteen), then each group's twisted to its rope, top to bottom in the order of the list, its name beside it. A rope is as thick as the root of its number of genes. The four plies a strand are **drawn** |
| What a strand does as it comes forward (stripes, a pull, sparks of calcium), the light that goes from strand to strand (`twin_maybe`), the heart rope's beat | **drawn**: pictures of the words. The stripes are not a sarcomere's to scale, the beat is 62 a minute with the heart scene's own curves, and which strand is lit says nothing about it |
| The three strands that come forward | the story's choice (`MUSCLE_DATA.PICKS`); in another group the three with most known genes. Three genes a strand are named, at the ends of their own threads: known genes that fit the strand's name, from a short list (`MUSCLE_DATA.NAMED`). `src/test-data.mjs` checks each against the strand and against the gene's own terms; TTN, RYR2 and CACNA1C are the textbook's, their terms in this copy do not say it |
| Colours | the authors' colour a group; in "A rope of fourteen strands" the three strands told of have hues of ours (`MUSCLE_DATA.colours.picks`, green, coral, violet; the panel's list has them too) and the other eleven are grey-blue. The shade from thread to thread means nothing |
| Where a strand lies in the rope, how the rope is laid, where along it a bead sits, the order of the fan | **drawn**. Nothing is to be read from a place along a rope. In the veil a gene stands near the middle of its partners, only to make the lines cross less |

Any other two groups: at most 520 links are drawn, those between known genes first, then an even pick. Nine of the 78 pairs have more (up to 1,768, motor and sensory nerve with ataxias).

No patient, variant or donor data. Nothing was downloaded into the files: no models, no pictures, no `data/twin.bin`; all is worked out from `data.js` as the scene is built. References looked at only: Gabriel Dawe's Plexus, Tomás Saraceno, Chiharu Shiota, Jesús Rafael Soto; laid rope and silk from general knowledge.

## How it is made

There is no generator to run. Nothing is worked out twice on the graphics chip: `update` puts where each strand runs (49 places along it: its middle, its two ways across, the way out, how it turns) into a small table, `qA`, and the genes of both ropes thread by thread into another, `qB`; a vertex reads its place there. `at` does the same sum in JavaScript for the labels and the ray.

- `strands` lays a rope's strands (rope, fan, the one that comes forward, the open lantern round the gold, the pair that meets, the standing sheaf); `through` is titin's way from rope to rope, `golden` through both; `sharedOn` is the place of a pair's bead; `small` writes the few beads, the calcium and the gold's glow.
- A thread is a flat strip turned to the eye: 48 pieces with a ridge near, 24 where the rope is small in the picture, 14 and only the threads one can see from outside once `twin_part` passes 0.4 (`level`). The round shape, the filaments and the silk's sheen (light along the thread, not across it) are the fragment shader's. A thread thinner than two thirds of a pixel is drawn at that and covers less (`alphaToCoverage`; in AR it is drawn full).
- `plain` cuts out of the kit's vertex program what these need not. It says so ("the surface program has changed") if the kit's text changes under it.
- Params beside the older ones, all 0 at rest: `twin_slack` (1: the threads lie loosely side by side, as `stack` leaves them), `twin_maybe` (0 to 1: the light goes through the strands), `twin_row` (to 1: the 107 strands come side by side; to 2: they twist to thirteen ropes; to 3: all but the two go), `twin_count` (they light up one after another, the heart's last), `twin_line` (1: the two ropes end to end; 2: the same, shorter, for explore mode). `twin_gold` 0 to 0.35 opens the ropes, the rest burns the thread through.
- Muscle's and the heart's ropes stand in the row as two of the thirteen until `twin_heart` brings them forward.
- The names in the row are labels of a lower kind (`cls: 'slim'`, `.lbl.slim` in `src/engine/e3_story.js`), or thirteen do not fit one under the other on a phone.
- Coming in from `stack` the rope is `join.rope`'s own lay (twist 2.2, inner 4) and is laid tight to `LAY` (3.9, -6.5) at "draw it as a rope"; going out, at `twin_part` 1, it is `MUSCLE_DATA.ropeOn` to the number, which is where `arm` takes over. It comes and goes by how thick its threads are, never by fading.
- `SETS.twin.fit`: the page's camera travels all the time from one view to the next, so the frame just before a view's moment is already that view: a view has to hold what is on show before it as well.

## Weak

- Not seen on a headset: the vertex shader is about a quarter of what it was (by a count of its operations), but each frame now sends two small tables (about 350 KB), and `cost.mjs` counts neither.
- The ropes behind are coarse: from 0.4 m their strands are smooth plies, not threads.
- From 0.4 m a thread of a strand that has come forward is a smooth rod with only a few filaments on it.
- The 29 beads all sit on the side of the rope that faces the seat, not on their genes' own threads: a bead on the far side would not be seen.
- A change of group takes 5 to 110 ms on this machine, at one press.
- In AR what goes back into the dark goes dark, so against a light room it stands out more than on the page.
