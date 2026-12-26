# The living muscle (`muscle`): the contract its files keep

*Muscle and heart* (`packages/nmd`, rare muscle diseases) told again: the same science and the same data, every picture new. `nmd` is never changed;
its numbers are taken from it (`'nmd/data'` in `src/build.mjs`), so there is one truth for them. The bar is the owner's (23 December 2026): "at the
level of quality where someone who does this for a living would be impressed"; "I'll notice small details like if one tree or the water in the
background looks fake".

## 1. The idea

**One second.** A hand lifts an apple. The story goes into that second, from the spine to a single motor of the muscle; then to the heart, which runs on
the same engine; then it asks what happens when a part breaks, and how one finds out *which* part. The last picture is the first: the hand lifts the apple
again, and holds it out to you.

**Everything here pulls on something: threads.** Muscle is threads (fibre, myofibril, filament). The network is drawn as threads too: one thread for
every gene, running through 71 layers that stand in a row like the stripes of a muscle fibre. A disease's module is a rope pulled out of it, its endotypes are the rope's
strands, and muscle and heart are two ropes that share threads. The picture rhymes; the story says that it is only our way of drawing it.

**One golden thread.** Titin (gene TTN), the largest protein we have, is gold everywhere and nothing else ever is: the spring in the sarcomere, the spring in the heart, the
gene's thread in the fibre of layers, and the thread that lies in both ropes at the end.

**Colours that mean something** (nothing else uses them):

| what | colour |
| --- | --- |
| titin, TTN | gold `#f2b84b` |
| the nerve's signal | pale blue white `#cfe9ff` |
| the messenger (acetylcholine) | mint `#8ef0c0` |
| calcium | violet `#b9a2ff` |
| the muscle rope (congenital myopathies) | the data's `#46d9ff` |
| the heart rope (cardiomyopathies) | the data's `#ff5ad9` |
| the other disease groups | the data's own (`NMD_DATA.groups[k].col`) |
| the walker | warm white `#fff3dc` |

**Living things look alive.** Muscle is dark red-brown and wet, with a fine grain along its fibres and pale tendon and sheath; never pink plastic. Fat is lumpy, waxy yellow. Nerve is ivory. Molecules are
matt, soft-lit, a little uneven, always slightly trembling. What makes a picture look cheap here, and is refused: everything equally shiny; perfectly even
spacing; copies turned alike; smooth cylinders standing in for fibres; hard facets on a round outline; flat neon on navy; additive lines burnt out to white; popping, z-fighting, crawling edges; labels that hide what they name; a
thing that floats and should rest on something; a fade.

**No set fades like a slide.** As in *The future, remade*: solids are never see-through; they come and go by what they are, or the light on them goes. Where two chapters
meet, the last picture of one becomes the first of the next (section 5).

**True where it can be.** Section 6. What is drawn is said to be drawn, in the small print.

## 2. Files

As in *The future, remade* (`packages/future/src/SPEC.md`, section 2, on its branch), from which the kit came (`README.md`).
The models' kit is shared (`tools/forms/README.md`), the picture tools are every story's (`tools/story/`). FX, MODELS, LENS and the paced opening are shared parts (`tools/engine/SPEC.md`, "The film layer"). `sets/data.js` holds `MUSCLE_DATA`: what the story quotes, counted from `NMD_DATA`, and
the few facts from papers, each with its source beside it. `sets/<set>.js` one set each; `models/<set>.mjs` makes `data/<set>.bin` offline; `notes/<set>.md` says sources, licences, what is illustrative, what is weak.
Raw downloads never go into the repository.

## 3. The sets and their params

The set contract is the engine's (`tools/packages/AUTHORING.md`). `update(S, t)` a pure function of the params and the time; nothing allocated in it; a set fits a ball of radius 1.1. Params are 0 to 1 unless said, and every value between must look right.

| set | chapters | params (besides `<set>_a`) |
| --- | --- | --- |
| `arm` | title, start of signal, breaks, next | `arm_grip` (hand closes on the apple), `arm_lift` (0 on the block, 1 lifted), `arm_nerve` (the light goes down and the nerve shows, from the neck to the biceps), `arm_run` (turns: the signal along it, unbounded), `arm_weak` (the lift fails: it trembles and sinks), `arm_sites` (0 to 5: nerve cell, nerve, gap, muscle, heart light up in turn, each with its genes as points of light), `arm_genes` (the points leave for the first layer's disc), `arm_ropes` (the two ropes of `twin` settle into the biceps and the heart), `arm_give` (the hand holds the apple out to you), `arm_heart` (the small heart is there: not in the title) |
| `cord` | signal | `cord_fire` (one motor neuron lights), `cord_run` (0 to 1: the signal along the cable, the camera goes with it), `cord_unit` (its fibres light in the cut muscle) |
| `gap` | gap | `gap_open` (the cut that shows the inside), `gap_let` (0 to 1: bubbles open, the messenger crosses, 1 it is gone), `gap_land` (channels open), `gap_wave` (the new signal leaves along the fibre) |
| `sarco` | engine | `sarco_in` (0 one fibre, 1 its myofibrils, 2 one sarcomere's threads), `sarco_ca` (calcium set free, then taken back), `sarco_pull` (0 long, 1 short), `sarco_gold` (titin comes forward) |
| `head` | engine | `head_turns` (cycles of the one we watch, unbounded; .0 to .25 grips and waits, .25 to .45 swings, .45 to .65 lets go, .65 to 1 reaches back), `head_all` (0 one motor, 1 the others at work, near and far, 2 drawn back to the stripes) |
| `heart` | heart | `heart_cells` (1 among its cells, 0 the whole heart), `heart_rate` (beats a minute; the beat itself runs on the time), `heart_cut` (opened along its long axis), `heart_ghost` (its outline at rest stays while it beats), `heart_gold` (titin in its cells), `heart_home` (shrinks to its place beside the arm) |
| `stack` | layers, walk, test | `stack_one` (the first layer, its links grow), `stack_two` (a second beside it), `stack_all` (all 71 in a row, their threads drawn through), `stack_turn` (0 seen from the end, 1 from the side), `stack_gold` (TTN), `stack_seeds` (the 40 known genes), `stack_walk` (one walker: its steps, unbounded), `stack_worn` (what thousands of them wear), `stack_mod` (the module lit, end to end), `stack_out` (0 to 1: the share of layers gone), `stack_field` (many such fibres), `stack_rope` (the module is pulled out as a rope) |
| `twin` | strands, both | `twin_open` (the rope untwists into its 14 strands), `twin_pick` (0 none, 1 to 3 a strand comes forward, 4 none again), `twin_heart` (the heart's rope comes), `twin_shared` (the 29), `twin_links` (0 none, 1 those of the known genes, 2 with the walk's), `twin_match` (the two strands that share the most), `twin_gold` (TTN in both), `twin_part` (the ropes part, to the biceps and the heart) |
| `places` | breaks, beside `arm` | `places_in` (0 to 5: the loupes swing out), `places_word` (its fibre, then its wrapping), `places_fail` (one stops, then another), `places_many` (the genes come out round them), `places_two` (two arms, one loupe), `places_same` (a thread from each arm to it), `places_cure` (the medicine), `places_own` (the ring round one reason), `places_lost` (all mixed): `notes/places.md` |

Each set exports `mood` and, where it needs one, `keepClear`.

## 4. The look

The kit is `FX` (*The future, remade*, SPEC section 4; the shared parts `fxLight` and `fxMakers`, which this story takes as they are): one studio, a warm key softbox from the upper left behind you, a long cool strip from the right rear, a low fill; no three.js lights, no shadow maps, shade baked into the models. Its own
moods, so that chapters differ at a glance: `arm` warm umber; `cord` deep plum; `gap` dark sea green; `sarco` wine; `head` blue ink; `heart` surgical green-black (the red stands against it);
`stack` and `twin` warm charcoal. Backdrops are deep and soft, never black, never navy.

New in the kit for this story: a **muscle** material (grain 8): fine dark lines along the fibre from the model's own along-fibre coordinate, bundles a few millimetres wide in pale sheath, a wet coat broken by the bundles, never a mirror.

## 5. The chapters: what is seen, and how each hands over

1. **title** (`arm`). A right arm on a dark ground, in the manner of a museum's anatomical figure: hand and forearm in matt pale porcelain skin, the skin cut away cleanly over the upper arm and the shoulder, so that the real muscles, tendons and bones show. A red and yellow apple rests on a block of dark
   wood. The hand closes on it and lifts, in one second; the biceps shortens and swells, the triceps behind it lengthens. It sets it down and does it again. *Out*: the light goes down, a thread of light shows from the neck to the biceps; we go up to where it begins.
2. **signal** (`cord`). *In*: where the thread begins lies a slice of spinal cord: white matter round a grey butterfly, big star-shaped cells in its front horns, roots leaving at the sides. One cell lights; the light runs out by the front root into a cable, wrapped, with gaps; it
   leaps from gap to gap, we go along. The cable frays; each end finds a fibre in a cut piece of muscle, and those fibres light, scattered among the others. *Out*: to the end of one branch.
3. **gap** (`gap`). *In*: that end, sitting in a hollow of its fibre. It is cut open: bubbles in rows at the membrane, the gap, the muscle's deep folds with channels on their crests. Bubbles open, the mint cloud crosses, channels twist open, pale light runs off along the fibre both ways. *Out*: along the
   fibre, whose skin opens.
4. **engine** (`sarco`, then `head`). *In*: the fibre, same place, same width. Its cut end shows hundreds of myofibrils with stripes in step, wrapped in a lace of membrane, mitochondria between. One comes forward; one stripe of it opens into its threads: thick ones in a six-sided lattice, thin ones between, the end plates, golden springs. Violet
   beads come; the ends draw closer, no thread gets shorter. Then one motor on its thin thread, real molecules: grips, swings, lets go, reaches. We draw back: many, all out of step. *Out*: the threads run together into stripes again.
5. **heart** (`heart`). *In*: the stripes are in a short, branching cell, among others, joined end to end by stepped discs. We draw back out of the wall: a living heart, wet, with its fat and its vessels, beating. It is cut open along its length: walls thicken, the base comes down, the tip stays, it twists. A
   thin outline of the heart at rest stays round it. *Out*: it shrinks to its place beside the arm.
6. **breaks** (`arm`). *In*: the arm again, the small heart where a chest would be. The hand closes on the apple; the arm trembles, lifts it a little, and sinks. The light goes down; five places light up in turn (nerve cell, nerve, gap, muscle, heart), each with its known genes as points of light in their groups' colours. *Out*: the 670 points lift off and
   fly together to a disc.
7. **layers** (`stack`). *In*: the disc is a layer: every gene in its place. Links grow: proteins that bind each other in muscle. A second disc comes up beside it, the heart: same places, other lines. Then all 71, one behind the other, and each gene's thread runs through; it turns and lies there as a striped fibre. The gold thread lights. A layer without links in
   this copy is a bare ring.
8. **walk** (`stack`). Forty genes light up. One warm lamp walks: along a line, across to another layer, home; home; home. Then thousands. The most visited threads thicken and glow. 240 of them: the module, a bundle inside the fibre.
9. **test** (`stack`). Layers drop out, a few, half, nearly all; the bundle stays lit from end to end until few are left. Round it a field of such fibres to the horizon, each with other layers missing. *Out*: the one in front is whole again, and its bundle is drawn out of it sideways, a rope.
10. **strands** (`twin`). *In*: that rope. It untwists into fourteen strands, laid apart like a cable's cores; three come forward and are named.
11. **both** (`twin`). It closes again; the heart's rope comes from the right, seven strands in it. The 29 shared threads light in both and lie side by side in the middle. Links between the two: 60, then 484. The two strands that build the sarcomere come close: seven genes in both. Then only the gold thread, in both. *Out*: the ropes part, one to the left, one to the
    right.
12. **next** (`arm`). *In*: one rope sinks into the biceps, the other into the small heart; the light comes up on both, and the heart beats. The hand takes the apple, lifts it easily, and holds it out to you.

## 6. Data, models, terms

| what | source | terms |
| --- | --- | --- |
| genes, layers, links, groups, endotypes, where genes stand | `NMD_DATA` (`packages/nmd/src/sets/data.js`) | the authors', as `nmd` |
| arm: skin, muscles, bones; the heart's vessels | BodyParts3D 4.0, (c) The Database Center for Life Science | CC BY 4.0 |
| spinal cord's outline | Human Reference Atlas, spinal cord, male, v1.1 (Browne, Schlehlein; HuBMAP) | CC BY 4.0 |
| the heart's shape, its fibre directions | Rodero et al., healthy four-chamber heart meshes, Zenodo 4590294, one case | CC BY 4.0 |
| valves, papillary muscles | Human Reference Atlas, heart, male, v1.3 (Browne; HuBMAP) | CC BY 4.0 |
| the look of a fibre's inside | Janelia jrc_mus-skel-muscle-1, eFIB-SEM of mouse muscle, doi 10.25378/janelia.32038068 | CC BY 4.0 |
| thin and thick filament, the motor, the receptor | PDB (6KN7, 6KN8, 8EFH, 8EFI, 31GZ, 8G4L, 10VS, 10VW ...) | CC0 |

Facts and their sources: `sets/data.js`. Told as they are: the heart's beat is a formula, not a recording; the motor's reach before it grips is posed (no one has seen a muscle myosin primed on actin); the picture's time is slowed and says so; the arm's nerve, the gap and the
inside of the fibre are drawn after micrographs. In the data: 33 of the 71 layers have no links in this copy (bare rings, said in the panel); the layer scores, the visits and the endotypes' names are this map's stand-ins (`docs/data-and-permissions.md`): no single score is quoted. The test with layers taken away
is the authors' result, the picture only illustrates it.

Never: patient data, variants, zebrafish, GTEx donors, a maker's logo, a real computer hall; a heart beating like a balloon, a bobbing tip, filaments that shrink, heads rowing in step, heart cells drawn like arm fibres, a mouse's pretzel junction, nuclei in the middle of an arm fibre, the claim that the walk proves a
cause.

## 7. Budgets

A Quest 3 at 90 Hz (11.1 ms), never under 72, each eye, a chapter standing: 140,000 triangles, 16 draws, 1.6 shaded layers, one see-through layer over the subject, 20 MB of textures a set. A join of two sets: 200,000 triangles. `update` under 0.4 ms, nothing allocated. A set's data at most
1.6 MB zipped (`heart` and `arm` 2.2), the package 22 MB. Prices measured on the headset: *The future, remade*, SPEC section 7. No program linked, no data sent after the opening.

The nearest thing to the seat's head stays 0.35 m away (`keepClear`).

## 8. Looking

The story tools (`tools/story/README.md`): `node tools/story/all.mjs muscle`, one set alone `node tools/engine/shot.mjs muscle <set>`. Every set is judged from its default view, from close by, from behind, halfway through every param, against its references, and in back-to-back frames.
