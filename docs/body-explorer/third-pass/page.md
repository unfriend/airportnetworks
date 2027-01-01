# The panel, the page, the phone, and what a visitor may press

Branch `inside-page`, checkout `/home/user/airportnetworks/.claude/worktrees/inside-use` (it stands on fullbodyexplorer of 31 December, 15:10 UTC). This is how the story is USED. Nothing in it is a picture of the body: three others build the
nose, the brain and the arm at this moment. Your files: `packages/inside/src/engine/e4_explore.js`, `e5_xr.js`, `e6_panels.js`, `e7_app.js`, `sets/way.js`, `trip.js`, `tree.js`, `ladder.js`, `hand.js`, `look.js`, `net_card.js`, `netsay.js`, the page's
CSS of this package, `test-hand.mjs`, `test-tree.mjs`, `test-cards.mjs`. Not yours: any model, `ways/nose.js`, `ways/brain.js`, `ways/muscle.js`, the shell (`index.html`, `shared.js`, `tools/engine/`): a fault that lies there is named in your report,
with the line, and worked round inside the package if that is clean.

**Read first**: `docs/body-explorer/second-pass.md`, the section "the panel, the page, the phone and what a visitor may press" (its "Decided" list of six points is binding; its findings are from 30 December and some may be mended: try each before you believe it).

**Seen on 31 December on the published copy** (`$F/look/page0/sheet.jpg`: 1280x800, 960x600, 844x390, 390x844, each in the hall, the hall with the network, on the way to the seam, to the motor, to Vienna; `$F/look/live411/*.png` at 1100x640; the
script: `$F/tools/page0.mjs`, it also lists the buttons nobody can reach):
1. **A phone held sideways (844x390) is unusable**: the sheet is a sliver, every button of the card lies below the edge of the screen. It needs a layout of its own: a narrow card at the side that scrolls, with its main buttons always in sight.
2. **An upright phone**: Glass, the network switch and Zoom lie in a strip that runs off the screen without a sign; "Lines and stops: On" is cut through the middle. The pill "Coming: Her heart" lies on top of Sources and Options.
3. **The scale on the right is cut off** at 1100x640 and 1280x800: "500 um wid", "1.3 um wide" through the edge.
4. **A card taller than its room**: at 960x600 Sources and Options lie under the bottom bar's fade; at 1100x640 the seam's card ends in the fade in the middle of "Closer". Go on and Back must always be in sight and pressable, the rest scrolls.
5. **The network switch moves the visitor** out of the hall to the woman's body, and the card then says "On the way: The heart" though nobody chose the heart. It must light the network where one stands; "See it closer" is a button of its own.
6. **On the way the card already tells the goal's text** over a picture of something else ("Rivets, ropes and doors" over a whole body). While a ride runs: where one is going, Stop, Jump there, the organ row; the text comes with the arrival.
7. In the hall's network one organ is named twice ("Heart", "Heart", 390x844, third picture): the ride's mark and the network's name.
8. **In a headset** the card (low left) and the scale (low right) stand in front of the subject at deep widths: the experts of all three areas named it on 31 December, before and after. Look at `$F/look/join3/a/*.jpg` and `b/`. Find the place, size and turn that
   leaves the subject free at every width and that one still reads and presses without effort (letters at least as large in degrees as now; the panel never nearer than .5 m to the seat, and it never follows the head). During a ride the card may shrink to its title and Stop.
9. Names under a degree high in a headset: raise the floor for the network's names if they stay apart; if not, fewer names.

**Then play with it like a visitor who has never seen it**, for as long as it takes: every button in every state, the wheel in the middle of a ride, a second press, a drag that begins on a ball, Back from every last stop, Hers/His in the depth, Escape, the
keyboard (Tab must show where one is, Enter and Space press), a phone's pinch, turning the phone during a ride, the browser's zoom at 125 and 150 per cent, a long German-sized word in a card, a window of 700x500, slow loading. Whatever feels dead, doubtful or
surprising goes on your list and is mended, worst first. Every press answers within a tenth of a second with something one can see.

**How to check**: a script that walks all stops at the five window sizes (1280x800, 960x600, 700x500, 390x844 touch, 844x390 touch) and lists every button that is not reachable by scrolling its own card, every text cut off, every name off the screen
or on another name; it ends at nought. Make it a test of the package (`src/test-page.mjs`, at most 60 s, `--only <size>`) and name it in your report so that the main conversation lists it. Then pictures at every size, looked at by you. The pretend headset
(`tools/lib/fakexr.mjs`, `seats.mjs`) for presses with the ray; the two real ones (`shoot.mjs`) for how card and scale stand beside the subject: at least 16 places, all five ways, the hall and the city among them.

**Rules that bite here**: every pane exists twice, HTML (`render*`) and canvas (`draw*`): both in step. `collab.state()` keeps its shape (`COLLAB_V` only if it must change). A listener you add goes away with the story. Nothing in the headset follows the live head.
No allocation per frame. The story's sentences are the main conversation's: change buttons and short labels, propose the rest.
**At the end**: `quickall.sh`, your new test, `node packages/inside/src/test-again.mjs --only openings`, and once `node tools/smoke-all.mjs --blocks "inside" -j 1 --logs $F/log/smoke-page`, all green; the notes (`src/notes/open.md`: strike what is mended;
`src/SPEC.md` where it says how the panel works); a commit; the report.
