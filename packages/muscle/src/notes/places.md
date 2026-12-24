# The five places (`src/sets/places.js`)

"It could be the nerve cell. It could be its long fibre, or the wrapping around it. It could be the gap. Or it could be the muscle itself, in the arm, or in the heart." Five round
windows grow out of their places in the arm on a cone of light, each with a small sculpted scene in it. The arm and the camera stay: the window that is spoken of stands large and near beside the arm, and goes to its
place in two rows as the next one comes; at the end all five hang together. The set stands in the arm set's frame, beside that set, and never without
it: the windows' places are worked out by `PLACES.at(S)` from the params alone, and `sets/arm.js` asks the same function, since its genes are the lamps on the rims.

`data/places.bin` (784 kB) is made by `src/models/places.mjs` out of `data/cord.bin`, `data/gap.bin` and `data/arm.bin`, so make those first: the five scenes as one mesh (51,000
triangles; what looks away from a window's opening is left out), the picture of the gap, the knobs and bubbles, and the second arm's triangles.

## Parameters

| Param | What |
| --- | --- |
| `places_in` 0 to 5 | the windows grow out of their places one after the other |
| `places_front` 0 to 6 | which one is spoken of and stands large before the others: 1 to 5; 0 and 6 none. It runs with `places_in` |
| `places_word` 0 to 1 | in the second window the fibre lights up, then its wrapping |
| `places_fail` 0 to 2 | the engine's window comes forward again, one of its genes goes out and the engine stops; then the same with the fibre (1 to 2) |
| `places_many` 0 to 1 | the windows draw in and the genes come out of them and stand round each in even rings (`PLACES.rows`), one light a gene, all of a size, as many as `MUSCLE_DATA.sites` has |
| `places_two` 0 to 1 | four windows fold away into the arm and their genes with them, the arm draws in to the left, a second one comes forward on the right, the gap's window hangs between them; two of its genes go out and it stops |
| `places_same` 0 to 1 | from each biceps a thread of light runs up to the dark lamp on its side |
| `places_cure` 0 to 1 | a drop of light falls into the window (to 0.36), its machine runs again, the light goes back down the threads, both arms lift a little |
| `places_own` 0 to 1 | the genes that share the reason draw together round the window, each with a line into it, and one ring closes about them |
| `places_lost` 0 to 1 | the window folds away and all the genes hang mixed as in a night sky: spread through the depth in front of us, the near ones soft, the far ones fine, faint tints of no meaning, a slow drift; now and then one flares up as if it were the one. The backdrop and the arms go darker with it |

Views: `wide` (from 238 to 263 s, one slow turn of 5 degrees) and `two`. Anchors: `place0` to `place4`,
`endotype`. A name stands twice in the labels: a phone shows only that of the window spoken of. Explore mode has no scene of its own for it: the arm's view "Five places" shows it (`places_a` and `places_in` out of the arm set's `explore`).

## What is in each window

- The nerve cell: the cell of the cord's scene with fewer triangles, its own axon added, with the first length of its wrapping. A light runs in from the branches, the body glows, the signal
  leaves.
- The fibre: that of the scene `cord` (50 to 64 s) from nearer by, among ten others of its bundle, a hair vessel and loose threads. Its wrapping is cut back in three slanted steps with the wound
  layers in the cuts; then the narrow gap (`NODE`) and the next length. The signal runs in along the bare fibre, is glimpsed under the wrapping, flares at the gap and goes on.
- The gap: the big scene's own cut, seen straight on, as a picture on a low relief; its bubbles are real beads, three of which open in turn.
- One engine: disc to disc, thick and thin threads, the golden springs. It pulls and lets go. The gold is titin's alone, as everywhere in the story.
- The heart's cells: as the scene `heart` shows them, short, forked, with thin steplike joints and a nucleus or two, two capillaries and more cells behind, beating 62 times a minute. Each triangle belongs to
  one strand whole, or the stripes tear where a branch leaves it. The beat's light passes from cell to cell.

## What is illustrative

- The windows show nothing at one scale: a cell of 0.05 mm and an engine of 0.002 mm are drawn equally large.
- Which lamp goes out is chosen by its place on the rim, not by its gene, and no name is shown. A stopped machine is a picture of "it fails", not of what any one gene does.
- The two genes that go out in the gap are not the same gene, but of the same reason: the ring gathers the genes of the endotype with most genes known at the gap in the data
  (`PLACES.reason()`: of "Congenital Myasthenic Syndromes", "Protein N-linked glycosylation", 9 genes). The ring has no name but "Endotype".
- The gene stays dark after the medicine, until the ring gathers all nine: the machine runs again, the gene is not mended. The arms lift a third of the way: it "might" help.
- The two arms are the same model, one mirrored, slimmer, with another skin and apple. They are nobody's.
- Where a gene hangs in the dark, its tint and which ones flare up there mean nothing.
- A ring's order is the data's order of groups; how wide the rings reach shows how many genes a place has (the same area a gene).

## What costs

The genes are the arm set's one mesh of beads: `ordered` in `sets/places.js`, which runs after the arm, puts them where they stand while the windows are open, and lets go of them as `places_lost` begins.
The lamps on the rims are small beads in seats turned into the metal, no two alike (`gem` in `sets/arm.js`), each with a soft halo. All soft lights of both sets are one mesh of the arm set
(`PLACES.glow`; its first ten are this set's), so they cost one draw. With the windows out 19 or 20 draws and 192,000 to 194,000 triangles, with two arms 22 and 172,000 (the page draws the threads' depth once more, a headset does not). The second arm shares the first
one's points, poses and materials and has a third of its triangles (`arm2`: numbers of `data/arm.bin`'s points; make `places.bin` again when the arm changes).

No patient, variant or donor data; nothing was downloaded.
