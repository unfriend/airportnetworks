# The event's laptop tools: a five-minute check

Before 14 December, on the laptop that runs adb, with the bench headsets **q3x** (Quest 3), **q2s** and **q2c** (Quest 2).
**q3u** is yours: leave it out unless you want it in (it is marked as yours, so the console names it in each question).
Everything here was written and tested against stand-ins only (10 December 2026, plan row EV,
tools/bench/SPEC.md part 42): this is its first try on real headsets. Tell the developer each step's result: *as said*, or
what you saw instead (a screenshot of the console helps). The day itself: [event-runbook.md](event-runbook.md), "The
headsets from the laptop".

Below, `fleet` is short for `node tools/bench/adb/adb.mjs fleet`, run in the repository's folder.

**0. Before (1 minute)**

1. Bring the repository up to date (`git pull` on `dev`).
2. If `fleet watch` runs in a terminal: stop it (Ctrl+C) and start it again (`fleet watch q3x q2s q2c`). A helper started
   before the update would open its bench page over the pages you open below.
3. The three headsets on, on the same Wi-Fi as the laptop, nobody wearing them.

**1. The morning check (1 minute)**

`fleet ready q3x q2s q2c`

*Expect:* a table, one row a headset, *Quest 3* or *Quest 2* in the model column, each cell plain (green) or marked *amber*
or *RED* with a line under the table saying what to do, then *Ready: ...*. Tell the developer any cell that looks wrong (a
battery that is not what the headset says, a Wi-Fi network that is not yours).

**2. The live table (1 minute)**

1. `fleet console` in a second terminal. It prints *Console: http://127.0.0.1:...*.
2. Open that address in a browser on this laptop.

*Expect:* the address bar shows `http://127.0.0.1:<port>/c/` (the long part gone), a row for each named headset (q3u too if
it is named: do not act on it), within 20 seconds each with its battery, *awake*, its page (the bench page,
`stories.lab.lbi-netmed.com/`) and *AR* or *none* (under *none*, *watched since hh:mm*), and a time under *Seen* that moves
on. The bar's buttons stay grey until a row is ticked. A headset that is off shows **NOT REACHED** in red and nothing else.

**3. This app in AR on one headset (1 minute)**

1. In the console: the list beside *Open* on *This app: test site*, **in AR** ticked.
2. On q3x's row: **Open**. The question names q3x and the address: **Open**.

*Expect:* within about 30 seconds q3x's row shows the test site's address and **AR**, and within 10 seconds more *from this
computer* under *Held*; under *What was done*, lines ending *in AR* and the action ending *done*. The first AR on a site asks
a question on the headset: allow it (it is remembered); until then the row stays *none* (then **Enter AR**). **Screenshot**
on q3x's row shows the app in AR under the table (it may show the room: **Clear** removes it). q2s and q2c are untouched.

**4. Another site's AR button (1 minute)**

1. *Type an address*: `https://threejs.org/examples/webxr_ar_cones.html` (three.js's AR example, its button says *START
   AR*), **in AR** ticked.
2. On q2s's row: **Open**, then **Open**.

*Expect:* q2s's row shows `threejs.org/examples/webxr_ar_cones.html` and **AR**; the lines say *pressed "START AR"* and *in
AR*. The first AR on a site asks a question on the headset: allow it (it is remembered). A Quest 2 shows black where the
room is. If it says *no button saying AR*, *covered by ...*, *in VR, not AR* or *FAILED* (a red line under the bar), tell
the developer the words.

**5. Mirror (30 seconds, only with scrcpy installed)**

On q3x's row: **Mirror**, then **Mirror**.

*Expect:* a window titled *q3x* with one eye's view, or the whole screen when the line says *the whole screen* (it may be
tilted or cropped wrong: say how, and the size if the line says *The window's picture is ...*). Close the window. Without
scrcpy the line says how to install it.

**6. Back to the bench (30 seconds)**

Tick q3x and q2s, then the bar's **Bench page**, then **Bench page** (on one row it is under **More**).

*Expect:* both rows show the bench page again and *Held* empties; with `fleet watch` running, its helper presses the bench
page's Enter within a minute. Then Ctrl+C in the console's terminal (*Stopping: ...*).

**Optional: a headset on the cable (1 minute)**

`fleet setup` with q2c plugged in (no `--ssid`: it stays on its Wi-Fi). *Expect:* *On the cable: Quest 2, ..., known as
q2c*, Enter keeps the name, the day's settings said, then a table with q2c's Wi-Fi address. Unplug, Enter to finish.

**What this does not check:** joining a venue's Wi-Fi from adb (`fleet setup --ssid`), wwiznet's own AR button (its address is
not known yet), what the console's reading every 10 s and a mirror window cost a worn headset at 120 Hz (a frame-time job on
q3x with the console running, and one while mirrored, then with the window closed, would say), and a whole day with
visitors.
