# mac: a compact computer of 1984

The set `sets/mac.js`, its data `data/mac.bin`, written by `models/mac.mjs`. Whole, with the map of the first chapter on its screen; then in
281 pieces in the air; then the wiring between them; then the wiring alone. No maker's name and no logo: the badge is empty.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the wiring: 83 parts, 146 links, which part is joined to which | read by hand from Apple's Macintosh 128K schematics (bitsavers.org, `EarlyMacSchematics.pdf`), one link a pair of parts | the facts only; the drawings state no licence and are not here |
| where the chips and the parts of both boards lie, and their sizes | measured on photographs (logic board to about 2 %, analogue board to about 15 %) | measurements |
| the case, tube, keyboard, mouse, drive: sizes in millimetres | Wikipedia and museum records, the rest measured on photographs | measurements |
| the drawing on the screen: 13,460 proteins and their links | the first chapter's own threads and beads (`data/net.bin`), as one-bit dots | as in `notes/net.md` |

Credit line: *Wiring after Apple's Macintosh 128K schematics (bitsavers.org), simplified.* The way the pieces hang in the air follows Todd
McLellan, *Things Come Apart* (2013), after which the picture is composed; nothing of his is in it. Photographs (Wikimedia Commons, iFixit,
McLellan) were only looked at.

## What is drawn or simplified

- Every shape is our own, built from the sizes above; no scan, no bought or borrowed model. The coil, the drive's levers and the inside of the
  mouse are after photographs, not after a drawing.
- One link stands for all the wires between two parts, and a few of the memory's and multiplexers' links are not exact to the pin: say "along
  its wiring", never "every wire". The threads are drawn as arcs over the boards, not along the copper.
- The real cables are pieces of their own (power, ribbon, speaker, earth, yoke, anode, mouse, keyboard) and stay dark.
- The software on the screen (menu, window, letters) is ours. The number in its menu bar is the map's own count.
  Its letters are our own drawing in the manner of the time (nine dots high, upright strokes two dots wide), no system's.
- The screen shows one map in three states, always inside a window whose desk, frame and bar are lit all round: at the glass (`mac_crt` 1) in
  tones, which lie under the net's own picture and are as light as it; to .945 the tones part into white dots on dark, one screen dot each, only where threads and
  beads are; from .84 to .72, when the whole glass is in view, the ground lights up everywhere at once and each dot of the map turns from white to
  black at a moment of its own. (Before, a beam wrote the window over from the top: half way it read as a map run off its screen.) A real screen of 1984 had no tones.
- The way out is a possible one, not the workshop's: screws and caps, the back, the front, the cables, the tube, the boards, the chips. What
  goes through what was counted in about a hundred steps of it: 45 pairs still brush each other for a few hundredths of the way (the shield past
  the open back at .30, the power cable past the tube at .43 to .45, a diode past its neighbour at .71 to .75); nothing at rest. Since that count the sheet, the
  back's turn, the wheel, the mouse's lead and the high-voltage cup hang otherwise: looked at at four moments of the way and on film, not counted again.
- The small things (screws, spacers, springs, clips, feet) are drawn larger than life by a half, so that they read.
- 281 pieces of 98 kinds; a real one has more (single keys' springs, every resistor).
- The writing inside the back stands for the moulded signatures there: thirty-six hands, each a flourish and a run of loops and humps thrown together by chance,
  with its own slant, size and haste, raised by .4 mm in the wall's own colour. They spell nothing and name nobody.
- The sheet over the analogue board's back is after a photograph: its cut, its folds, its holes, its triangle. The words on it (the warning in
  seven languages, what is set through each hole in three) are ours.
- The top of the case is smooth, as the real one is: its slots are in the bevel at the back and in the grip. The slots under the chin are printed.

## How it is made

`FUTURE_SRC=<downloads> node packages/future/src/models/mac.mjs [--draft] [--no-atlas] [--quick]` (about 100 s; Playwright's Chromium draws the
print; `--draft` 24 rays a point instead of 96; `--quick` takes the light of the last run, 2 s, for trying where things hang; the last run's print
and light lie in `MAC_WORK`). It wants `<downloads>/mac/mac128k-netlist.json`, and `data/net.bin` as the story has it.
`--edges` lists the open edges of every shape, `--count` its triangles. **Whenever `models/net.mjs` has written a new `net.bin`, run this again**
(`--quick --no-atlas` is enough): the picture on the screen must lie on the net's own.

In the file: one list of points for each of the 98 shapes (16-bit places in a box, 8-bit colour and light), a table of 40 numbers a piece (home,
away, its way out, when, whom it rides on, its print, how the light falls on it, and into which node it goes and when), 13 one-bit drawings of
the map as it turns (512 x 342), the middle one again light on dark and in tones, one picture with all print (2048 x 1500), the shade on the floor (three numbers a place: the wide shade, the
sharp one, and both softened for when the things have risen), and the wiring.

In the set: one mesh for all pieces, whose shader reads each piece's place from a small float picture written once a frame; the glass by itself;
threads, beads, glow and floor from `look.js`. The light on a piece is baked twice in one: at home (dark inside the case) and in the open.

Four things that are easy to break:

- **The inside faces of a closed case are not drawn until it opens** (materials marked `in`, the table `OPEN` with the way each hollow piece opens).
  A wall that stands edge on to the eye behind the skin otherwise glints through as a row of dashes: that was the fault of the first version. The
  trough for the hand is flattened while the case is shut and seen from in front and below its top, for the same reason.
- **A number between corners is held to its range** (first line of the set's `BODY`). At the rim of a thin triangle a pixel only partly covered reads on past
  the corners; a shade a little under nought sent one colour through the roof there. That was the gold and green fringe along the top, the
  bright points along the chin and under the space bar. Rows of thin boxes laid on a face seen edge on (ribs, slots) are left out or printed.
- **`WAYS`** (how cables and small things leave) was found by a search that counts what goes through what, not by hand. A great piece hung elsewhere
  makes it stale: look at the halves of the way again.
- **The great pieces hang as a picture**: `at(u, v, w)` is a place as the story's cameras see it. They keep three depths, each leans its own way, and
  the whole stays right of the story's panel in the views `apart` and `wiring`.

| param | what it does |
| --- | --- |
| `mac_crt` | 1: the computer is so large that its picture lies on the net's own at the view `screen`; 0: it stands on the floor. Nearer than .974 only the front is drawn; the rest and the floor come out of the dark down to .86 |
| `mac_explode` | 0 to 0.07 the picture falls together; 0.05 to 0.3 cable, keys, screws, back; to 0.62 the case, cables, shield; to 0.9 tube, boards, drive; to 1 chips. The shade on the floor softens from 0, is gone by .24, the floor by .36 |
| `mac_wire` | the threads grow from the processor, one link after the other, ten links deep |
| `mac_net` | to about .4 every piece, whole and lit, is drawn along to its own node and shrinks into it, the outermost first; as a part goes, the end of its wire swells into a glowing knot; from .08 to .47 the 83 nodes find room in a ball; to 1 they stand on the web's 60 first places (23 share one) |

Views: `screen` and `network` are shared with the net and the web (never change them alone); `computer`, `apart` and `wiring` look at the middle of all that is
seen (keyboard, mouse and lead too), so that it stands clear of the panel (the left 40 %) and the time bar (the lowest 12 %) at 16 to 9, and in the middle on a phone.
Explore's *Its screen* is `mac_crt` .5: the window black on paper, slowly turning.

Measured (23 December 2026, in software): 6,000 triangles at the glass, 69,000 whole, 147,000 for a second and a half while the floor still goes (.05 to .36 of the
way), 139,900 in the air, 144,000 with the wiring, 4,000 as a network; 3 to 8 draws; 1,589 kB of data; about 20 MB of pictures on the graphics side;
`tools/story/cost.mjs` 4.0 to 6.1 ms of 11.1 (7.7 at 21.7 to 22.4 s, together with the net).

## What is weak

- Not seen in a headset yet: the scan lines and the grain at arm's length, the size, the seams of the case from far off.
- The keys are cut from few faces: at 15 cm the corners of their tops show.
- In a light room the pale threads between the boards are hard to see; over the boards they are clear.
- The signatures lie on a dark wall deep in the case: in the story they are a faint scrawl, clear only from nearer.
- In the tenth of a second in which the screen turns from dark to paper the map is pale for two frames; it never goes.
- The brief brushes in the air told above.
