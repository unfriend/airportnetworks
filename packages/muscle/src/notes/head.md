# head: one motor at work, then all of them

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
  517 to 590), and feels its way over. It lands two actins on, and again two on, and the third time nine: once round (13 actins, 36.3 nm) in three turns. When it lets go
  it drops 4.6 nm away from the thread, more than it need, so that you see it has.
- **How far one swing goes.** The thread moves 8.4 nm, in the 5 to 10 the panel says; single motors in fibres are put at about 6. The lever's tip goes
  further than that over the thread: 15 nm with 9YKN's straight lever, 9.5 with the bent one of 8ACT. What is left over the thread's way is taken up by the neck.
- **Time.** In the story the first turn follows the four phrases (it grips, it swings, it lets go, it reaches), a pose held after each, about four seconds; in a warm muscle it is a small part of one. The waiting is really much the longest part and
  the swing the shortest (about a thousandth of a second); here they are nearer each other.
- **What holds the thread while our motor has let go** is the others, unseen until `head_all`. That is when it moves on without our motor.
- **ATP, ADP, phosphate**: measured shapes, drawn 1.3 to 2 times too large. One ATP a turn comes from the right, waits beside the motor in a small light of its own while it swings, and docks before the motor lets go, with the label *Fuel (ATP)*; it is 37PY's ADP with the phosphate
  brought on. Phosphate leaves early in the swing and ADP at its end, as they should, but they shrink away in the pocket instead of drifting off: nobody says a word about them. Water, salts
  and most other proteins are left out: it is far fuller in there.
- **The marks.** Two short ticks over one bead of the thin thread (it is a little lighter than the others): where it stood before the swing, and where it stands now. In the first turn they are faint and alone; for
  the measure (`head_mark` over .5) an arrow joins them, with the way in words, worked out from `SWING`: 8 millionths of a millimetre.
- **The light on it.** While we watch one motor (`head_all` 0) it and its lever stand in a warm light twice as strong as anything else, its thin thread in two blues (one for each of its two strands of beads), each protein
  shaded as a ball; the rest is dark, not faded. The cords on that thread (tropomyosin, troponin) are left out for that long and rise out of it as the others come: the thread really always carries them. A small warm light where the motor holds the thread says that it holds.
- **The others.** Two heads to a neck, each molecule on its own clock, set by where the thread it faces happens to stand: 16 to 20 heads in a hundred grip at
  any moment (counted over a whole turn), one molecule in six stays folded back. They use the same poses. Their number by crown is 8G4L's, the way each leans is ours.
- **The thin thread's tropomyosin** is 6KN8's, rolled on by 10.8 degrees to where 8EFI has it under a motor. All the troponins are in the calcium state.
- **The lattice** is a plain hexagon, 39 nm between neighbouring rows, 26 from thick to thin; the threads in front of ours are left out so that we can see in.
  The neck (the first part of the tail) is 8G4L's coil, straightened and bent anew each moment.
- **Drawing back** (`head_far`): the molecules give way to rods with the same pattern, from the middle outwards, each at its own moment; the rods to round strands (myofibrils, 1 micrometre
  thick, stripes 2.2 micrometres apart), those to one fibre, 50 micrometres thick, 1.05 mm of it drawn. The motors become points of light at once, on the crowns of the thick threads where motors
  stand, in the bands that hold them and nowhere else.
- **What a point of light stands for.** In the fibre: 570 thick threads a square micrometre (our lattice), 80 hundredths of it threads, 600 heads a thick thread, a sarcomere of 2.2 micrometres: 2.4e8
  motors a micrometre of its length. The piece drawn has about 2.6e11, already as many as the Milky Way has stars (1 to 4e11); a fibre of the upper arm, ten centimetres long and more, a hundred times that. The
  lights are 80,000 on the half you see (and as many are meant behind), so one stands for about 1.6 million motors: the set works the number out (`LIGHT`), the label rounds it to 2.
- **Clouds, dark lanes, bright stars, twinkling** are drawn, after wide photographs of the Milky Way from dark places (a band of unresolved light, dust lanes across it, few bright stars among very many
  faint ones). In a working fibre the motors are spread evenly. That the strands bend a little and go round it in one layer is drawn too; what is inside the fibre is not.
- **Coming in** (`head_a` 0 to 1): `sarco`'s threads lie on the same hexagon (44 nm there, 45 here), so ours stand where its do; the light reaches as far as there until its own have shrunk away.
- **Colour** is ours. Gold is titin's alone.

## The params

`head_turns`: turns of the motor, without end. `head_mark` 0 to 1: the two marks over the thin thread; from about .5 with the measured step.
`head_near` 0 to 1: twice as large, before its pocket, the motor held still and the thread going by (explore mode, *Its fuel*). `head_all`: 0 one motor, 1 all of them at work. `head_far` 0 to 1: back to the fibre
of lights (its ramp is eased; the set undoes that and gives the pace of its own, even but for the start and the end). `head_round` 1: the fibre's far side too, for explore mode, where it can be turned.
A turn: 0 to .25 it holds, to .42 it swings, to .54 the fuel docks, to .66 it lets go, to .985 it reaches. Views `meet` (the join `thread`), `one` (explore mode), `hero`, `swing`, `step`, `near`, `many`, `stars`, `back`. To the heart it goes through the dark: nothing of the heart is drawn here any more, and the join `stripes` is not used.

## To make it again

`MUSCLE_SRC=<folder> node packages/muscle/src/models/head.mjs [--cache <folder>]` (about three minutes). The folder holds `head/<ID>.cif` for the entries
above, from the Protein Data Bank, unpacked; no other data file is needed. With `--cache` the slow stages are kept, `--fresh head,cord` makes those again. Then
`node tools/engine/shot.mjs muscle head --cam hero --sweep head_turns:0:1:9` and `--cam stars --p head_all:1 --sweep head_far:0:1:16`. The places of the lights and the atoms' picture are worked out
while the story opens, beside the page's own thread (`MODELS.away`).

## What is weak

- The motors to the sides and further back (126 to 300 triangles) have jagged outlines when you put your face to them; at `head_all` .3 the watched motor changes from 17,400 triangles to 3,400.
- From the side or behind you see that the crowd (`many`) ends: it is built for the front, about 100 nm to each side.
- Stopped at about 173.5 s you can still tell rods from molecules, one by one; the rods' heads are round knobs, and the first lights stand near a head, not on it.
- The tools that count (`cost.mjs`, `seat.mjs`) do not know points: the lights are 85,000 to 180,000 corners and small additive discs on top of what they say (the most at 176.6 s). Not measured on a headset.
- The fibre's strands meet the ground in a sharp dark edge, and near the seat its stripes and strands read as a weave.
- The motor's surface may touch tropomyosin or the light chains for a moment on its way between two poses: looked at in pictures, not measured.
