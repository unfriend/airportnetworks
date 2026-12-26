# Inside the nucleus (set `core`)

Chapter "The copy room", story seconds 249 to 292: a gate of the nucleus and the eight threads going in, the room where
they are copied, the map of our proteins, and those of them a flu virus takes hold of. Units: 1 um, origin the middle of
the nucleus. Sources: `sets/core.js`, `models/core*.py`, `models/core.mjs`, `data/core.bin` (1.0 MB zipped).

## Where it comes from

| What | Source | Licence | Credit |
| --- | --- | --- | --- |
| The gate (the one we go through and the others) | PDB 7R5J, the human nuclear pore, dilated | CC0 | PDB 7R5J, Mosalaganti et al., Science 376 (2022) |
| The ribosomes on the skin | PDB 4UG0, the human ribosome | CC0 | PDB 4UG0 |
| The map of our proteins, its layout and bundled threads | `packages/future/data/net.bin` (the same map as `ppicell`) | as there | Menche et al., Science 347:1257601 (2015) |
| Which of them a flu protein is known to hold | `models/flu-partners.json`, from IntAct | CC BY 4.0 | IntAct: Del Toro et al., Nucleic Acids Res. 50:D648 (2022) |
| The eight threads | `data/virus.bin` (the virus's own meshes, copied, as that set may free its file) | as there | as there |
| Length of the virus's genes | A/Puerto Rico/8/1934 (H1N1), NCBI NC_002016 to NC_002023 | public domain | NCBI |

Only coarse, smoothed surfaces of the measured structures are shipped, no coordinates.

## Measured, and only a picture

- Measured: the gate's shape, eightfold build and size (about 120 nm across); the ribosomes' shape and size; every
  protein and link of the map and how many partners each has; which proteins are held.
- Drawn by us: the gate's eight arms, its basket and the soft mesh in its channel (known to be there, too loose to be
  measured whole); where the other gates and the ribosomes lie; the soft heaps for chromatin and the nucleolus (their
  form, colours and light); the threads' flight and the time it takes; the copies, their number (520) and their places. The
  virus is copied in the nucleus and near the chromatin: that much is known, how it looks is not.
- The map is no place in the nucleus: its lights are first strewn through the room and then go to their places in the
  layout. The order in which the held light up is by number of partners, not by time. Links drawn: 13,411 of the 141,296,
  about a tenth: 11,466 from all over the map and 1,945 more of the 26 best connected held ones, so these look fuller than a
  fair tenth would. Every protein is drawn.
- The numbers in the panel (`INF_DATA.facts`) are worked out in `models/core.mjs`; `node packages/infection/src/test-data.mjs`
  works them out again and compares. The middle one of the held has 20 partners in the map, the middle one of all 7.
  Well-studied proteins have more known partners of every kind, so part of that difference is how much they were looked at.

## How it is drawn

- A heap is a card turned to your seat, on a net that keeps to its outline, wearing one of twelve pictures (which way it
  faces, how open it lies); its light and shade are worked out where it lies and kept as a few numbers a heap.
- What comes nearer than 1.05 view units to the seat is cut away; the gate's cut faces are shown as a section.
- The room is kept free along the eye's way (TRAIL), and before it where the threads fly on ahead (LEAD), both in
  `models/core-room.py`. When the way's keys of "copy" change (`script.mjs`), these must be worked out again.
- `core_gate` runs over the set's own 11.95 seconds (SECS); its ramp's easing is taken out again (`even`).

## Built again

`P="node tools/forms/python.mjs"` (`tools/forms/README.md`, "Setup"), `W` a scratch folder, `PDB` the folder with the two files of the Protein Data Bank:

    $P packages/infection/src/models/core-parts.py $PDB $W
    $P packages/infection/src/models/core-heaps.py $W
    $P packages/infection/src/models/core-room.py $W      (--only skin or clouds for one of the two)
    node packages/infection/src/models/core.mjs $W packages/infection/data/virus.bin
