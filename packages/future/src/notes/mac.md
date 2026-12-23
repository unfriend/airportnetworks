# mac: a compact computer of 1984

The set `sets/mac.js`, its data `data/mac.bin`, written by `models/mac.mjs`. Whole, with the map of the first chapter on its screen; then in
281 pieces in the air; then the wiring between them; then the wiring alone. No maker's name and no logo: the badge is empty.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the wiring: 83 parts, 146 links, which part is joined to which | read by hand from Apple's Macintosh 128K schematics (bitsavers.org, `EarlyMacSchematics.pdf`), one link a pair of parts | the facts only; the drawings state no licence and are not here |
| where the chips and the parts of both boards lie, and their sizes | measured on photographs (logic board to about 2 %, analogue board to about 15 %) | measurements |
| the case, tube, keyboard, mouse, drive: sizes in millimetres | Wikipedia and museum records, the rest measured on photographs | measurements |
| the drawing on the screen: 13,460 proteins and their links | the layout of the first chapter (`models/layout.mjs`), as one-bit dots | as in `notes/net.md` |

Credit line: *Wiring after Apple's Macintosh 128K schematics (bitsavers.org), simplified.* The way the pieces hang in the air follows Todd
McLellan, *Things Come Apart* (2013), after which the picture is composed; nothing of his is in it. Photographs (Wikimedia Commons, iFixit,
McLellan) were only looked at.

## What is drawn or simplified

- Every shape is our own, built from the sizes above; no scan, no bought or borrowed model. The coil, the drive's levers and the inside of the
  mouse are after photographs, not after a drawing.
- One link stands for all the wires between two parts, and a few of the memory's and multiplexers' links are not exact to the pin: say "along
  its wiring", never "every wire". The threads are drawn as arcs over the boards, not along the copper.
- The real cables are pieces of their own (power, ribbon, speaker, earth, yoke, anode, mouse, keyboard) and stay dark.
- The software on the screen (menu, window, letters) is ours. The number in its menu bar is counted from the map.
- The screen shows two things: near the glass (`mac_crt` 1) light dots on dark, which is what lies on the net's own picture; from .975 to .675 a
  beam writes the window over from the top, black on bluish white paper with a black margin, as the real machine showed it.
- The way out is a possible one, not the workshop's: screws and caps, the back, the front, the cables, the tube, the boards, the chips. What
  goes through what was counted in about a hundred steps of it: 45 pairs still brush each other for a few hundredths of the way (the shield past
  the open back at .30, the power cable past the tube at .43 to .45, a diode past its neighbour at .71 to .75); nothing at rest.
- The small things (screws, spacers, springs, clips, feet) are drawn larger than life by a half, so that they read.
- 281 pieces of 98 kinds; a real one has more (single keys' springs, every resistor).
- The scrawls inside the back stand for the moulded writing there; they are not letters and name nobody.

## How it is made

`FUTURE_SRC=<downloads> node packages/future/src/models/mac.mjs [--draft] [--no-atlas] [--quick]` (about 65 s; Playwright's Chromium draws the
print; `--draft` 24 rays a point instead of 96; `--quick` takes the light of the last run, 2 s, for trying where things hang; the last run's print
and light lie in `MAC_WORK`). It wants `<downloads>/mac/mac128k-netlist.json` and `<downloads>/layout/layout.json` (`models/layout.mjs`).
`--edges` lists the open edges of every shape, `--count` its triangles. When the layout of the map changes, run it again: the picture on the
screen must lie on the net's own.

In the file: one list of points for each of the 98 shapes (16-bit places in a box, 8-bit colour and light), a table of 40 numbers a piece (home,
away, its way out, when, whom it rides on, its print, how the light falls on it, and into which node it goes and when), 15 one-bit drawings of
the map as it turns (512 x 342), one picture with all print (2048 x 1376), the shade on the floor (three numbers a place: the wide shade, the
sharp one, and both softened for when the things have risen), and the wiring.

In the set: one mesh for all pieces, whose shader reads each piece's place from a small float picture written once a frame; the glass by itself;
threads, beads, glow and floor from `look.js`. The light on a piece is baked twice in one: at home (dark inside the case) and in the open.

Three things that are easy to break:

- **The inside faces of a closed case are not drawn until it opens** (materials marked `in`, the table `OPEN` with the way each hollow piece opens).
  A wall that stands edge on to the eye behind the skin otherwise glints through as a row of dashes: that was the fault of the first version. The
  trough for the hand is flattened while the case is shut and seen from in front and below its top, for the same reason.
- **`WAYS`** (how cables and small things leave) was found by a search that counts what goes through what, not by hand. A great piece hung elsewhere
  makes it stale: look at the halves of the way again.
- **The great pieces hang as a picture**: `at(u, v, w)` is a place as the story's cameras see it. They keep three depths, each leans its own way, and
  the whole stays right of the story's panel in the views `apart` and `wiring`.

| param | what it does |
| --- | --- |
| `mac_crt` | 1: the computer is so large that its picture lies on the net's own at the view `screen`; 0: it stands on the floor. Nearer than .974 only the front is drawn; the rest and the floor come out of the dark down to .86 |
| `mac_explode` | 0 to 0.07 the picture falls together; 0.05 to 0.3 cable, keys, screws, back; to 0.62 the case, cables, shield; to 0.9 tube, boards, drive; to 1 chips. The shade on the floor softens from 0, is gone by .24, the floor by .36 |
| `mac_wire` | the threads grow from the processor, one link after the other, ten links deep |
| `mac_net` | to about .46 every piece, whole and lit, is drawn along to its own node and shrinks into it, the outermost first; to 0.6 the 83 nodes find room in a ball; to 1 they stand on the web's 60 first places (23 share one) |

Views: `screen` and `network` are shared with the net and the web (never change them alone); `apart` and `wiring` stand far enough off that the whole
burst is seen beside the story's panel.

Measured (23 December 2026, in software): 6,000 triangles at the glass, 62,000 whole, 139,000 at most (.05 to .36 of the way, the floor still there),
132,000 in the air, 135,000 with the wiring, 4,000 as a network; 3 to 7 draws; 1,393 kB of data; built in 16 ms, an update 0.01 to 0.07 ms on this
machine; `src/cost.mjs` 4.0 to 4.7 ms of 11.1 (7.1 at 22 s, together with the net).

## What is weak

- Not seen in a headset yet: the scan lines and the grain at arm's length, the size, the seams of the case from far off.
- The keys are cut from few faces: at 15 cm the corners of their tops show.
- In a light room the pale threads between the boards are hard to see; over the boards they are clear.
- Now and then one bright point, a pixel large, stands on the edge of the case from far off.
- The brief brushes in the air told above.
