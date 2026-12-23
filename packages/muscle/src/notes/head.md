# head: one motor at work, then many

The set `sets/head.js`, its data `data/head.bin` (666 kB), written by `models/head.mjs`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the thin thread (actin, tropomyosin), the motor on it in rigor, its grip | PDB 8EFI (pig cardiac actin, human cardiac myosin); Doran et al., J Gen Physiol 2023, doi 10.1085/jgp.202213267 | CC0 |
| the motor with ADP, on the thread and with its lever | PDB 8EFH, 8EFE; the same | CC0 |
| the motor primed, with ADP and phosphate, off the thread | PDB 37PY (human cardiac); Gautam 2026 | CC0 |
| the whole lever with both light chains, after the swing; two loops of the motor (residues 202 to 213, 625 to 643) no one sees in 37PY | PDB 9YKN (native pig cardiac); Risi et al., Sci Adv 2026, doi 10.1126/sciadv.aeg1209 | CC0 |
| the lever's far end before the swing, seen only in a folded-back pair | PDB 8ACT; Grinzato et al., Nat Commun 2023, doi 10.1038/s41467-023-38698-w | CC0 |
| troponin, and where it sits on the thread | PDB 6KN8 (calcium bound); Yamada et al., Nat Commun 2020, doi 10.1038/s41467-019-14008-1 | CC0 |
| the thick thread: tails, titin, myosin-binding protein C, the folded-back heads, the crowns | PDB 8G4L (human cardiac); Dutta et al., Nature 2023, doi 10.1038/s41586-023-06691-4 | CC0 |

Credit line: *Molecules: PDB 6KN8, 8ACT, 8EFE, 8EFH, 8EFI, 8G4L, 9YKN, 37PY; how the head reaches before it grips is posed. Slowed down.*

Measured from the files, not chosen: 2.79 nm and 166.8 degrees from one actin to the next (drawn as 6 turns in 13, 166.2, so that the thread is itself
again after 36.3 nm); 43 nm between equal crowns of the thick thread; where each of the motor's six stiff parts stands in each of its three states; the turn of the hinge from primed to rigor,
74 to 76 degrees whichever rigor model is taken (8EFI, either head of 9YKN), 64 of them by the ADP state. The seen side of every surface comes from
the atoms: the bumps on the near ones are the atoms' own places (`meta.atlas`, painted into a small box of points when the story opens).

## What is drawn, or simplified

- **The way between the states.** Three measured poses (primed, ADP, rigor); between them each stiff part turns and shifts straight across and the joins
  bend softly. The small overshoot at the end of the swing is ours.
- **The reach before it grips** is posed: no one has seen a primed cardiac motor on actin. It is laid there by the part that keeps its shape (residues
  517 to 590), and feels its way over. It lands two actins on, then, the next time, eleven on: once round in two turns.
- **How far one swing goes.** The thread moves 8.4 nm, in the 5 to 10 the panel says; single motors in fibres are put at about 6. The lever's tip goes
  further than that over the thread: 15 nm with 9YKN's straight lever, 9.5 with the bent one of 8ACT. What is left over the thread's way is taken up by the neck.
- **Time.** A turn is about eight seconds; in a warm muscle it is a small part of one. The waiting is really much the longest part and the swing the
  shortest (about a thousandth of a second); here they are nearer each other.
- **What holds the thread while our motor has let go** is the others, unseen until `head_all`. That is when it moves on without our motor.
- **ATP, ADP, phosphate**: measured shapes, drawn 1.3 to 2.5 times too large, few, and brighter than anything. ATP is 37PY's ADP with the phosphate brought on.
  Phosphate leaves early in the swing, ADP at its end, and only then does ATP come. Water, salts and most other proteins are left out: it is far fuller in there.
- **The others.** Two heads to a neck, each molecule on its own clock, set by where the thread it faces happens to stand: 16 to 20 heads in a hundred grip at
  any moment (counted over a whole turn), one molecule in six stays folded back. They use the same poses. Their number by crown is 8G4L's, the way each leans is ours.
- **The thin thread's tropomyosin** is 6KN8's, rolled on by 10.8 degrees to where 8EFI has it under a motor. All the troponins are in the calcium state.
- **The lattice** is a plain hexagon, 39 nm between neighbouring rows, 26 from thick to thin; the threads in front of ours are left out so that we can see in.
  The neck (the first part of the tail) is 8G4L's coil, straightened and bent anew each moment.
- **Drawing away** (`head_all` 1 to 2): the molecules give way to rods with the same pattern, from the middle outwards, each at its own moment; those to a
  surface: a strand of threads among others, mitochondria in the lanes between them, their lace over them. That surface is one cell of the heart, the very
  one `data/heart.bin` has nearest the place its picture grows about (its skin is copied into `data/head.bin` as a net, `cell_p` and `cell_k`), and as
  the heart comes up (`heart_a`) it is drawn where, as large as and with the colours the heart has it, until the two are one. Its strands, lanes, lace and
  mitochondria are drawn, not measured; a stripe is 2.2 micrometres among the threads and stands for the heart's 2.0 at the end.
- **Coming in** (`head_a` 0 to 1): `sarco`'s threads lie on the same hexagon (44 nm there, 45 here), so ours stand where its do; the light reaches as far as there until its own have shrunk away.
- **Colour** is ours. Gold is titin's alone.

## The params

`head_turns`: turns of the motor, without end. `head_all`: 0 one motor, 1 all of them at work, 2 the stripes (the join `stripes`). Views `one`, `near`, `many`, `back`.

## To make it again

`MUSCLE_SRC=<folder> node packages/muscle/src/models/head.mjs [--cache <folder>]` (about three minutes). The folder holds `head/<ID>.cif` for the entries
above, from the Protein Data Bank, unpacked; `data/heart.bin` has to be there. With `--cache` the slow stages are kept, `--fresh head,cord` makes those again. Then
`node packages/muscle/src/look.mjs head --cam one --sweep head_turns:0:1:9`.

## What is weak

- The motors to the sides and further back (126 to 300 triangles; the thirteen nearest have 900 to 3,400) have jagged outlines when you put your face to them; at `head_all` .3 the watched motor changes from 17,400 triangles to 3,400.
- From the side or behind you see that the crowd ends: it is built for the front, about 100 nm to each side.
- Stopped at about 178 s you can still tell rods from molecules, one by one; the rods' heads are round knobs.
- The last cell's stripes and colours are written twice, in `sets/heart.js` and in `sets/head.js` (`body`): change one and the other must follow. After `data/heart.bin` changes, run `src/models/head.mjs` again.
- As the heart comes up our cell stands up to a fifth nearer to the eye than it seems (for about a second, on the line from the seat): with two eyes, or the head far to the side, it can be told from the heart's.
- The atoms' picture is painted on the page's own thread while the story opens, in some 220 small turns.
- The motor's surface may touch tropomyosin or the light chains for a moment on its way between two poses: looked at in pictures, not measured.
