# One ordinary morning: the design

The rules of the engine (sets, FX, MODELS, budgets) are in `packages/future/src/SPEC.md`, sections 3 and 4: they hold here too. The light and the materials are the shared ones (`tools/engine/SPEC.md`, "The film layer"); `sets/look.js` states the wood round the first scene and what stands behind. This file says only what is this story's own.

## 1. The thread

One running image: threads that were always there, seen because dew settles on them. Matter (food, molecules, proteins, cells, the Earth) is solid and lit from the upper left by one cool window; whatever is
a relation (a link, a step, a pull) is a thin thread of light, gold (`#f2c271`). It should look like a very good nature film, photographed: true materials, one light, soft shadows, darkness where nothing
is told. Never a diagram: no arrows, no charts, no floating cards, nothing that glows for no reason, nothing plastic.

## 2. Chapters and scenes

| Chapter | Set | What is seen |
| --- | --- | --- |
| morning | table | a breakfast still life before sunrise: the candle just blown out, coffee, toast, lemon, a pill; three molecules rise |
| hall | hall | ten thousand real molecules: as dust, then on the chemist's shelves |
| entry | entry | benzo(a)pyrene through a cell's skin, into the AH receptor, onto DNA with ARNT; a gene is read |
| genome | genome | 24 chromosomes, the genes one molecule touches as lights where they lie; one gene pulled by 1,701 threads |
| pair | pair | diethylstilbestrol and zearalenone in the same pocket of the oestrogen receptor; 92 shared genes twist into one thread |
| fall | hall | the threads pull the cabinet apart into the authors' network; three groups |
| clot | hall, clot | four of one group; fibrin, red cells; heparin, antithrombin and thrombin |
| web | web | 18,815 proteins on one orb web; touched at the rim, touched in the middle; where substances hit; harm |
| airway | web, airway | asthma's drops and ozone's; a small airway from inside, swelling and tightening |
| europe | europe | the Earth at dawn; 32 countries; Italy and endrin |
| dew | table | the sun is up; the web in the window, dewy |

The words: `words.mjs`. The events: `story/<chapter>.json`: each `at` is a spoken line's name with seconds after it, so nothing slips when a word changes. A scene's builder edits the chapters of its set.

## 3. Data and helpers

`EXPO` (`sets/data.js`): `facts` (every number the panel says), `ids` (substances we follow), `fams`, `groups`, `clot`, `countries`, `shared`, `colours`, `subs()`, `genes()`, `web()`, `more`, and `join`: the places
where two chapters meet. Nothing scientific is computed in the app; a number is looked up. `MOL` (`sets/mol.js`): `MOL.hero(K, set, name)` a followed molecule as a sculpted model (bap, caffeine, limonene,
pill, des, zea, ozone, endrin, heparin5, ee, dye, clobazam), `MOL.of(i)` any substance's atoms. `ORB` (`sets/orb.js`): the shape of an orb web, for the window and for the proteins.

Colours: what we follow keeps one colour all through (`EXPO.colours`): benzo(a)pyrene orange, ozone sky blue, asthma coral, endrin yellow-green, diethylstilbestrol rose, zearalenone violet, heparin sea
green, blood `#c23a34`, DNA `#e9c48f`. A followed molecule's carbons carry its colour, oxygen is red, nitrogen blue, hydrogen white.

## 4. The sets

Every set keeps its params' names and what 0 and 1 mean (the timeline and explore mode use them), its anchors' names and its views' names. New params, anchors and views may be added.

- **table**: `table_wick` 1 the candle burns, 0 out; `table_smoke` 0 to 1 the smoke's life after it (thin and laminar, then curling, then gone); `table_caffeine`, `table_limonene`, `table_bap` 0 in its food, 1 in its place
  (`join.three`); `table_dim` the room goes dark round the three; `table_sun` 0 before sunrise, 1 the sun has just risen; `table_dew` the web in the window is seen, thread by thread, drop by drop;
  `table_pluck` a touch on that web. Views: title, smoke, cup, window, toast, lemon, pill, rise, three, web0, web, drop, sun.
- **hall**: `hall_in`, `hall_shelf`, `hall_close`, `hall_bap`, `hall_pair`, `hall_links`, `hall_net`, `hall_comm`, `hall_g0..2`, `hall_clot`, `hall_four`.
- **entry**: `entry_slip` through the membrane; `entry_dock` into the receptor's pocket; `entry_go` to the nucleus and through its gate, the minders (HSP90, XAP2) still on it; `entry_free` inside, they let go and ARNT joins; `entry_grip` onto the DNA; `entry_on` the gene is read. Views:
  bap (`join.bap.view`), skin, receptor, pocket, free, dna, gene, join (`join.gene.view`).
- **genome**: `genome_all` the chromosomes stand; `genome_bap` 16,470 genes light; `genome_few` one ordinary substance with three; `genome_casp` 1,701 threads to one gene; `genome_two` the pair's two molecules in
  their places (`join.pair`). Views: join, all, casp, pair.
- **pair**: `pair_er` the receptor; `pair_des`, `pair_zea` 0 in its place, 1 in the pocket, 2 back in its place; `pair_genes` both substances' threads to their genes; `pair_same` the 92 shared; `pair_tie` they twist into one
  thread between the two (at the end exactly `join.pair` with a gold thread, half width .004). Views: join, receptor, pocket, genes.
- **clot**: `clot_net` fibrin grows; `clot_cells` red cells caught; `clot_brake` heparin brings antithrombin onto thrombin; `clot_touch` the other three touch the gene for antithrombin; `clot_new` an unknown newcomer lands; `clot_out` all
  goes but one drop (`join.drop`). The four molecules stand at `join.four` when it begins. Views: join, mesh, brake, new, out.
- **web**: `web_in`, `web_rim`, `web_mid`, `web_p0..3`, `web_harm`, `web_asthma`, `web_ozone`, `web_steps`, `web_mine`, `web_ill`.
- **airway**: `airway_in` round the ozone molecule (`join.ozone`) the airway opens; `airway_ozone` more ozone drifts in; `airway_tight` the wall swells and the muscle tightens; `airway_pairs` many pale threads leave it in all directions (pairs counted);
  `airway_out`. Views: join, inside, ring, out.
- **europe**: `europe_sun` night to dawn; `europe_smoke` reporting factories, a thread of light over each country; `europe_italy` Italy lit; `europe_endrin` the molecule over its water; `europe_near` the step to bowel cancer; `europe_all` every
  country's score as a thread's height. Views: high, europe, italy, low, sun (`join.sun.view`).

## 5. Where chapters meet

`EXPO.join`: at a cut both sets show the same thing in the same place, size, colour and light, seen from the same view, so the eye is carried over. The backdrop's colours cross by themselves. Within 1.2 s
of a cut a set shows its join state exactly.

## 6. Budgets (Quest 3, 90 pictures a second)

An eye: 140,000 triangles, 16 draws, 1.6 shaded layers over the picture, one see-through layer, 20 MB of textures a set, no more than 200,000 triangles while two sets show. `update` under 0.4 ms with no
new objects. Files: 1.6 MB zipped a set. Everything within 1.1 of the middle; nothing within 0.35 of the seat. `node packages/exposome3d/src/cost.mjs` counts.

## 7. Wording

"touches", "disturbs", "close in the map", "more common where": never "causes". Nothing in the app advises anybody. Countries by rates only. What is ours (the web's shape, how the chromosomes are wound, the shelves)
is said to be ours, in the credits.
