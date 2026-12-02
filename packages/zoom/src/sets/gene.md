# `gene` and `trip`: one gene and the way back (sets/gene.js, sets/trip.js)

Chapters 11 and 12. Both are drawn, not data, except the gene's layout, which is to scale from `ATP5F1A_EXONS` in
`facts.js` (Ensembl REST, release 116, GRCh38: transcript ENST00000398752.11, fetched 1 December 2026).

## gene (L = log10 of `size_gene`, 0.5 µm: radius 1 = 0.25 µm)

- The transcript's 18,049 letters at 0.34 nm each (24.5 units), plus 180 letters before the start and 160 after (then
  fading lines). The strand is laid in a loose coil about the x axis. The coil is drawn: in a nucleus this DNA is wound on
  nucleosomes and looped. It starts on a straight stretch along +x through the start (anchor `start`), as the chromatin's
  helix runs at its `helix` anchor.
- Thickness: coding exon 0.028, exon outside the recipe (5' and 3' UTR) 0.017, intron 0.008, flank 0.007 (drawn widths).
  Close in, every part is its true 1 nm radius (`uThick`).
- Colours: coding exons are the thread's colour, UTRs dull gold, introns grey blue. Exon 1 glows (the node). A glow runs
  along the transcript from the start, once every 6 s, to show the reading direction. A green bent arrow marks the
  promoter.
- Close in, letters -40 to +100 are a double helix (right-handed, 10.5 a turn, minor groove 155°). Each rung's halves are
  coloured by the gene's own sequence there (Ensembl `18:46098197..46098336:-1`, stored as `ATP5F1A_EXONS.seq`) and its
  partner: A green, T red, C blue, G yellow. The ATG is at +65. The helix fades from x = -1.45 to -1.1 (x = `S.zoom - L`,
  -2.1 at the helix waypoint). The strand thickens from -1.35 to -0.55.
- Splice (`gene_splice`, or by itself as the zoom leaves for the trip: `gene_out` 0 to 0.45 when the trip stop is drawn):
  - 0 to 0.2: a copy of the transcribed part lifts off towards the axis (pink: RNA).
  - 0.2 to 0.5: its introns shrink into their joints.
  - 0.45 to 0.95: its exons slide into the message, a smaller coil along the axis (5,761 letters at 0.34 nm, x from
    -0.62 to 0.62, radius 0.24; anchor `message`).
  - The gene stays and dims.

| param | default | meaning |
| --- | --- | --- |
| `gene_a`, `gene_in`, `gene_out` | 1, 1, 0 | the zoom's |
| `gene_splice` | 0 | the copy and the splice. The story may leave it at 0: the hand-over to the trip splices it. Or ramp it 0 to 1 over about 3 s at "The gene is copied into a message" (chapter 12, about 1.5 s) before `zoomGo(.., 'trip')`. |

Anchors: `start` (the transcript's first letter), `exon1` (the node), `message`; for labels `promoter`, `lastExon`,
`intron` (the longest), `letters`, `atg`, `msgEnd`. Views: `default`, `start`. Controls: View (Whole gene, The start),
Copy (Gene, Message).

## trip (the cell's frame: radius 1 = 12.5 µm; the cell drawn behind at 0.35)

Places are read from the other sets at first use, and are fixed once all four are built:

- `gene`: the nucleus set's `chr18`.
- `pore`, `ribosome`, `tom`: the cell set's.
- `machine`: the cell's `mito` plus the mito set's `atp` (mito units), so the zoom into the machine and back out through
  the mitochondrion meet.
- The alpha place: the atp set's `alpha`.

`trip_t` 0 to 1 is the journey, in the story's keys:

| trip_t | what happens |
| --- | --- |
| 0 to 0.05 | the message coiled at the gene |
| 0.05 to 0.3 | it unspools, 5' first, through the pore to the ribosome |
| 0.3 to 0.37 | the ribosome's two parts close on it; it scans to the ATG |
| 0.37 to 0.63 | translation: the message slides through, the chain grows (553 residues from FACTS; the first 43, the tag, cyan) |
| 0.62 to 0.74 | the ribosome lets go, the message fades |
| 0.64 to 0.8 | the chain is carried to TOM, tag first |
| 0.8 to 0.9 | pulled through TOM and TIM |
| 0.86 to 0.94 | the tag is cut off, drifts and fades |
| 0.9 to 1 | the rest folds into the alpha place of a drawn ATP synthase (head, stalk, c-ring) |

Suggested keys for the story (`C.return.a` +): 0 at 1.5, 0.3 at 8, 0.37 at 9.5, 0.63 at 16, 0.8 at 19, 0.98 at 22.5, 1 at
24. The zoom into the machine then starts at about 22 (it is 20 now: move it, or the import is cut short).

Not to scale: the ribosome, the chain, the gates and the machine are drawn 20 times life size (`EM`). The message's
drawn length (0.17) is near its true contour (about 0.2). Going on into the machine (the atp stop drawn, zoom below
the trip's L), the whole drawing shrinks about the machine to true size, so it meets the atp set.

Draws 4: dots (704), lines (700 segments), 18 instanced spheres, 3 instanced rings. Controls: Stage (Play, the pore, the
ribosome, the gates, the machine), View (The way, The cell).
