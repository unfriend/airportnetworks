# One thread (a story package, on the Experiments set)

One continuous zoom, and one lit thread followed all the way: the whole Earth's friendship network, people in one city
(Vienna), one person, the liver, a liver lobule and its plates of cells, one liver cell with its protein-protein
interaction network, a mitochondrion and ATP synthase; back out across the cell to the nucleus, its chromosome
territories, chromatin and one gene, ATP5F1A (the alpha chain of ATP synthase); the way its message and protein go back
into the machine; then all the way out to the Earth. Each stop shows its own network with the thread's node lit; the
thread's hops mean "contains" or "codes for". 13 chapters (7:06 on the provisional clock, until the voice is made), then
explore mode: the same ladder under your own control (up, down, or straight to any stop; each stop turnable, with its
own controls). The builders' contract is `src/SPEC.md`; each set's notes are `src/sets/<set>.md`.

- Made by: the app's authors (1 and 2 December 2026, for the owner). On the Experiments set (`list: "experiments"`) until
  the owner has tried it; no `order` in its `story.json`.
- Build: `node packages/zoom/src/build.mjs` (writes `main.js`; `--check`), then `node tools/packages/scan.mjs`.
  `tools/engine/all.mjs` builds it after the ordered stories (since v263; it has no `order`), so a change to any reused
  file below is built in by it. Pictures of one set or one place on the route: `node packages/zoom/src/shot.mjs "<query>" <prefix>`
  (`src/SPEC.md`, "Pictures").

## The sets (`src/sets/`)

| Set | Stop | Reused from | Drawn or data |
| --- | --- | --- | --- |
| `facts.js` | every number (`FACTS`, each with its source), ATP5F1A's exon table, the chromosome lengths | | sources named per entry; `memory: true` where not fetched |
| `zoom.js`, `thread.js` | the zoom (ladder, route, hand-overs, the explore walk, read-out, link materials), the lit thread and the ladder of sizes | | |
| `earth.js` | the Earth's friendships; the thread's first tie into Vienna | lbi's `web.js` (the friendship globe), wrapped | ties drawn |
| `city.js` | Vienna: homes, schools, work, three kinds of ties | | all drawn |
| `person.js` | one person: a figure, a scan, organs, vessels; the liver lit | lbi's `body.js` (its scan), micro's `organs.js` | vessels and placements drawn; the scan is lbi's illustrative picture |
| `liver.js`, `tissue.js` | the liver's honeycomb of lobules and vessels; one lobule's plates, sinusoids, triads and neighbour network | micro's liver model | all drawn (textbook histology) |
| `cell.js` | one liver cell and its protein network; ATP5F1A and its partners lit | ppicell's `data`, `pdata`, `sides`, `psides`, `pnet`, `pathways`, `cell` (a data source; the cell is drawn again, coarser) | contacts and places: data; the cell, its organelles and the mitochondria's web drawn |
| `mito.js` | a mitochondrion cut open: skins, cristae, ATP synthase rows, its DNA rings | | drawn; MT-ATP6 and MT-ATP8 placed from the reference sequence's positions |
| `atp.js` | ATP synthase turning; the alpha chain lit; subunit a in the DNA's colour | lbi's `atp.js`, wrapped (spheres thinned) | the model and its curated subunit contacts are lbi's (measured links); simplified to 13 parts |
| `nucleus.js`, `chromatin.js` | 46 chromosome territories, chromosome 18 near the edge, pores; loops, beads on a string, the double helix | | drawn (a textbook sketch); territory sizes from GRCh38 lengths |
| `gene.js`, `trip.js` | ATP5F1A to scale, its first letters, the splice; the message out through a pore, the ribosome, import through TOM and TIM, into the machine | | the gene's layout and letters are data (Ensembl); the way back drawn, not to scale |

Links: measured ones (protein contacts from ppicell's data; the machine's subunit contacts curated in lbi's `atp.js`) are
solid in the story's warm colour; drawn ones (friendships, city ties, vessels, cell neighbours, territories, chromatin
loops) cooler, fainter and dashed, and the panel says *drawn, not data*. The scale read-out (the stop's size and count,
from `FACTS`) stays at the top of the page's panel, at the foot of the headset's panel and beside the thread's ladder.

## The narration

The spoken words are the main conversation's, verbatim, except these number corrections from `FACTS` (2 December 2026):
chapter 1 "Eight billion" to "More than eight billion"; chapter 4 "a quarter of your blood" to "a quarter of the blood
your heart pumps", "around a million small units called lobules" to "about a million small units called lobules,
depending on how you count"; chapter 11 "about twenty thousand letters" to "about eighteen thousand letters",
"Thirteen short pieces" to "Twelve short pieces"; chapter 13 "among eight billion" to "among more than eight billion".
Not yet recorded: `tools/voice/narrate.mjs zoom` makes it, then `NARRATION_SYNC` in `src/engine/e3_story.js`.

## Data and permissions

- The interactome of J. Menche et al., Uncovering disease-disease relationships through the incomplete interactome,
  Science 347, 1257601 (2015), used with Jörg Menche's permission (as Back into the cell uses it); the Human Protein
  Atlas's subcellular locations (proteinatlas.org; CC BY-SA as far as we know, to confirm); NCBI Gene (public domain);
  UniProt (CC BY 4.0) and the Complex Portal (terms to confirm before the story moves to `main`), as carried by Back into
  the cell's data.
- ATP5F1A's exons and first letters: Ensembl REST, release 116, GRCh38 (transcript ENST00000398752.11), public.
- No patient or variant data.

## Cost (headless, one pass on 2 December 2026; the headset's numbers follow)

At rest: Earth 10 draws, 13,700 triangles, 27,000 points; city 9, 600, 5,200 (35,300 line segments); person 6, 9,700,
54,200; liver 5, 5,900, 1,800; lobule 8, 350, 4,900; cell 13, 24,500, 21,000; mitochondrion 6, 17,200, 3,500; machine 8,
42,000, 9,400 (contacts view 59,000 triangles); nucleus 7, 53,000, 26,600 (fewer cloud points and one skin at rest since the headset's first run); chromatin 8, 16,000, 13,600; gene 6, 20,900,
1,800; the way back over the cell 18, 29,100, 21,700. Hand-overs: at most 21 draws; the cell into the nucleus about
32,000 triangles mid-way, up to 75,000 for the last fifth of a second (the nucleus's pores come in as the cell goes).
`main.js` is about 2.3 MB, 1.6 MB of it ppicell's data.
