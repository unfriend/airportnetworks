# The threads of one rod (`sets/ht_rods.js`, `mu_rods.js`, `flesh_rods.js`; in `data/ht_cell.bin`, `mu_cell.bin`)

Widths lw -5.4 to the end. Every thread is one flat piece that faces you and is made round in the pixel. The motors stand up from every front thread as pairs of heads on one bent rod (`flesh_near.js`): on the thick thread we end on they are the measured head, smoothed and thinned, on the others an egg of the same size on a short stout neck, 26 triangles, 64 on those near ours or before it. From lw -7.54 on the nearest measured heads grow finer (cubes of .6 nm in place of 1.12): every corner of the finer mesh starts from where it lies on the coarser one, so nothing leaps.

## Real

| What | Number here | Where from |
| --- | --- | --- |
| Order | thick threads in a hexagon, rows 39 nm apart, a thin one in the middle of every three | packages/muscle, `src/notes/head.md` (its lattice), the same here so that its measured motor fits in |
| Thick thread | 1.6 um long, bare in the middle for 170 nm | PDB 8G4L (human heart), as in head.md; textbook length |
| Motors | a crown every 14.3 nm, six heads, each crown turned by 20 degrees | the same |
| Thin thread | heart 1.0 um from the disc, arm 1.25 | textbook; human arm and leg muscle is put at about 1.27 um (Walker and Schrodt 1974, not looked up again) |
| Two actins | 5.58 nm on a strand, a turn every 36 nm | PDB 8EFI, as in head.md |
| Sliding | no thread changes its length: the discs come nearer | textbook |

## Drawn

- How many motors hold at a time, and when: by chance numbers that go with the beat. Slowed down.
- The waviness of the threads (.9 of their own thickness at most) between lw -5.3 and -6.8, the ragged broken ends, the break itself.
- The middle line's knots (the proteins that tie the thick threads to each other in the middle of a unit): one short stout piece on each thread, 52 nm long, 32 thick (real ones are thin bridges in some five rows over about 75 nm, 22 nm apart: Knappeis and Carlsen 1968, from memory, not looked up again).
- Colours: one for each kind of thing at every width of both ways (`FLESH.INK`): thick threads and the dark band they make wine red, thin threads and the pale band ice blue, disc and middle line violet, the motors amber. None of them has a colour of its own that an eye could see.
- From lw -6.6 on the two threads we end on are the measured ones, in the very places of two of the crowd's; from -6.92 to -7.34 the others lose their light.
- In the opened unit every thread of the outermost layer runs its whole length: thick 1.6 um, thin 1.0 um from its disc (the arm 1.25), at 39 nm from thick to thick; only that layer is there, the dark core stands for the rest. Seen from further off the dark band's thick threads have less light and the pale band's thin ones more, so that the two bands tell apart (drawn).
- The heads' size: about 15 by 7 nm, as the measured one. The one we end on is the measured one (`ht_motor.md`). Between lw -5.74 and -6.03 they grow out of the rope as one comes; on the threads further than 420 nm off, and past three view units along the thread, there are none.

## The opened unit and its furrow (`flesh_unit.js`)

- In half of the unit a furrow is taken out of the lattice, down to its fifth layer; through it, clear of all others, runs the one thick thread the way ends on, with its thin ones. Where the furrow ends, just past the middle, one looks at the cut ends of all the threads there, thin round thick in sixes. The furrow is drawn; the order is the measured one.
- The thick thread there: a matt rope of some eighteen pairs of tails, finely ridged, 14 nm thick with the heads standing off it, tapered at its end; three pairs of heads at every crown, 14.3 nm apart, each crown turned by 40 degrees, so that every third looks alike.
- A thick thread without heads of its own (behind the front rows, or from further off than lw -5.74) is drawn 26 to 31 nm across: with the heads that stand round it.

## Frame time

- The opened unit (`FLESH.unit`) and the heads' meshes (`FLESH.near.prep`, `FLESH.soft`) are made in small pieces while one comes near (`prep`): in one go they were a stop of a fifth of a second in a headset (29 December 2026; the ride from -4.6 to -6.05 went from 17 missed frames to 1).
- From further off than lw -5.95 a thread is two to ten triangles instead of 26 to 38, and there are no heads: a tenth of the triangles (the heart's opened cell at -5.4: 200,000 became 77,000).

They lie in rings about the fall's end and in each ring from the front to the back, and are drawn before everything else, so that what is hidden is not worked out. From lw -6.65 on, only what lies within 60 nm of the front is
drawn: about half of what there was when -6.9 took 12.6 ms on a Quest 3 (26 December 2026).
