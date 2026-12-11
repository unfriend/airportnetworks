# The event's laptop tools: a five-minute check

Before 14 December, on the laptop that runs adb, with the bench headsets **q3x** (Quest 3), **q2s** and **q2c** (Quest 2).
**q3u** is yours: leave it out unless you want it in. Check it is marked as yours on this laptop (`fleet list`: *owner* beside
it; if not, `fleet mark q3u owner`): then `all` and the console's **All** leave it out, and each question names it.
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
2. Open that address in a browser on this laptop at once (it opens the console for 30 s after its first use; Enter in the
   terminal prints a new one).

*Expect:* the address bar shows `http://127.0.0.1:<port>/c/` (the long part gone), a row for each named headset (q3u too if
it is named: do not act on it), within 20 seconds each with its battery, *awake*, its page (the bench page,
`stories.lab.lbi-netmed.com/`) and *AR* or *none* (under *none*, *watched since hh:mm*), and a time under *Seen* that moves
on. The bar's buttons stay grey until a row is ticked. A headset that is off shows **NOT REACHED** in red and nothing else.

**3. This app in AR on one headset (1 minute)**

1. In the console: the list beside *Open* on *This app: test site*, **in AR** ticked.
2. On q3x's row: **Open**. The question names q3x and the address: **Open**.

*Expect:* within about 30 seconds q3x's row shows the test site's address and **AR**, and within 10 seconds more *this
laptop* under *Held*; the line beside the heading ends *Open on q3x: done.*; under *What was done*, a line *bench mode was kept on this headset for this site (from the bench):
off at this load and forgotten* (q3x is a bench headset: the page comes up with bench mode off; this was the check that
failed on 10 December, *covered by div#benchBar*), *pressed Enter AR*, a line ending *in AR*, *The proximity override is
held on q3x ...*, and the action ending *done*. The first AR on a site asks a question on the headset: the action then ends
**FAILED** with a red line *nothing answered in 8 s: Quest Browser is most likely asking a question*: allow it on the
headset (it is remembered), then **Enter AR** on q3x's row. If q3x runs a bench job, the line says *runs a bench job: not
opened*: wait a few minutes and open again. **Screenshot** on q3x's row shows the app in AR under the table (it may show the
room: **Clear** removes it). q2s and q2c are untouched. If it fails with *no Enter AR to press: ...*, tell the developer the
words after the colon: they now say why (still hidden, in More, the bench bar).

**4. Another site's AR button (1 minute)**

1. *Type an address*: `https://threejs.org/examples/webxr_ar_cones.html` (three.js's AR example, its button says *START
   AR*), **in AR** ticked.
2. On q2s's row: **Open**, then **Open**.

*Expect:* q2s's row shows `threejs.org/examples/webxr_ar_cones.html` and **AR** with *as the page says* under it (another
site's AR is the page's own word: the screenshot shows it); the lines say *pressed "START AR"* and *in AR (as the page's own
record says ...)*. The first AR on a site asks a question on the headset (the action ends FAILED, *nothing answered in 8
s*): allow it (it is remembered), then **Enter AR**. A Quest 2 shows black where the room is. Whether Quest Browser on a
Quest 2 offers AR at all here is not known: if the page's button says *AR NOT SUPPORTED*, the line says *no button saying
AR*, and that is the headset, not the tool (try q3x instead). *refused (SecurityError ...): pressed once more, as a
person's gesture* means the first press did not count as a person's: say whether the second one started AR. If it says
*no button saying AR*, *covered by ...*, *in VR, not AR* or *FAILED* (a red line under the bar), tell the developer the
words.

**4b. A third site on the Quest 3: its START AR (1 minute)**

1. *Type an address*: `https://iker.lab.lbi-netmed.com/`, **in AR** ticked.
2. On q3x's row: **Open**, then **Open**.

*Expect:* q3x's row shows `iker.lab.lbi-netmed.com/` and **AR** with *as the page says* under it; the lines say *pressed
"START AR"* and *in AR (as the page's own record says ...)*. This page may show an **Ideas to explore** panel over its
**START AR** button. Then nothing is pressed: the line says *The button "START AR" is covered by ...* and names what lies
over it (the action ends FAILED in red). Do this: **Screenshot** on q3x's row to see it, put the headset on and close
the panel (or move it off the button), then **Enter AR** on q3x's row. If the panel comes back at every load, or the line
names something else, tell the developer the words after *covered by*. If the line says *no button saying AR*, the
button's words are not START AR: type them in **Press** and **Enter AR** again, and tell the developer.

**5. Mirror (30 seconds, only with scrcpy installed)**

On q3x's row: **More**, **Mirror**, then **Mirror**.

*Expect:* a window titled *q3x* with one eye's view, or the whole screen when the line says *the whole screen* (it may be
tilted or cropped wrong: say how, and the size if the line says *The window's picture is ...*). Close the window. Without
scrcpy the line says how to install it.

**6. Back to the bench (30 seconds)**

Tick q3x and q2s, then the bar's **Bench page**, then **Bench page** (on one row it is under **More**).

*Expect:* both rows show the bench page again (the bench's own, `stories.lab.lbi-netmed.com`, even with `--site` set to the
event site) and *Held* empties; with `fleet watch` running, its helper presses the bench page's Enter within a minute. Without
`fleet watch` for them, `fleet prox off q3x q2s` (they sleep when put down again; a running helper holds it on purpose).
Keep the console open for step 7.

**7. Two headsets into one room on the event site (2 minutes)**

1. Start a room on the event site first: on this laptop open `https://stories.lbi-netmed.com/` in a browser, **Shared**,
   **Start a room**, and note its three letters (say `KTV`). A room must exist before headsets are sent into it. The laptop
   reaches rooms as the headsets do: the main site's relay password entered on both, or on neither (then peer to peer).
2. In the console: the list beside *Open* on *This app: event site*. A **Room** box and a tick *settings back to the
   defaults as they join* appear beside it (they do not for another site). Type `KTV` (any case), tick *settings back to
   the defaults*, **in AR** ticked.
3. Tick q3x and q2s, then the bar's **Open**. The question says *Open on q3x, q2s (2 headsets), into room KTV?* and *each
   one's settings back to the defaults once, as it joins; a reload later does not do it again*: **Open**.

*Expect:* within about 30 seconds both rows' *Shared room* shows **KTV**, with *lined up* in green, or *lining up* (amber:
put the headset on and look at the floor), or *not in AR yet* under it; under *What was done* each says *pressed Enter AR*
and *in AR, room KTV (...)*. In each headset: the app in AR, in room KTV (the menu's **Circles** tab names it), the
settings back to the defaults (labels, cards and the rest as on a new headset); on the laptop's page both appear in the
room. Each row's page is `stories.lbi-netmed.com/`; its whole address (the cell's tooltip) ends `#s=KTV` (no `fresh` in
it: a **Reload** of the row afterwards keeps the headset's settings as they are now). Tell the
developer if a row shows **NOT in KTV** in red: the words under it say why (*no such room*: the room was not started, or a
typo: the red line says *a room must exist first*; *in ABC*: another room). A relay with a password that a headset has
not had yet: its password box may cover Enter AR, and the line says *waits for the relay's password*: enter it on that
headset once, then **Open** again.

**Leave the room:** tick q3x and q2s, the bar's **Bench page**, then **Bench page**. *Expect:* both rows show the bench
page again with *Shared room* empty (bench mode holds the address's room back), and on the laptop's page both leave the
room. Leave the room on the laptop too (Shared, Leave). Then Ctrl+C in the console's terminal (*Stopping: ...*).

**8. Optional: the relay's password from the laptop, on q3x (2 minutes)**

Only if the main site's relay password is not on q3x yet, or to try it (tools/bench/SPEC.md 42.11). Best on the cable or on
your own Wi-Fi (adb over Wi-Fi is not encrypted: the command says so and asks first; on the cable it asks nothing).

1. `fleet password q3x`. It asks for the password (not shown). *Expect:* *The relay at main.lab.lbi-netmed.com takes this
   password (checked once from this computer)*; over Wi-Fi the line *adb over Wi-Fi is not encrypted ...*, the line *Each page
   goes to stories.lbi-netmed.com/ in 2D ... a headset in AR or in a room is taken out of it ...* and a question (`y`); then *q3x: opened stories.lbi-netmed.com/ ...*, *the password typed into the page's Shared dialog (the relay it
   offers, main.lab.lbi-netmed.com)*, *kept and accepted: the page checked it on main.lab.lbi-netmed.com and uses that relay
   now*, and a table with **kept and accepted** (or **kept already, the relay takes it (left)** if it had it: the page
   checked it on the relay first). In q3x: the event site in 2D.
   Tell the developer if it says **WRONG on this headset**, *NOT kept: the relay not reached* (the headset's network does not
   reach the relay), or *the page's password field ... was not there to type into* (Quest Browser did not take the typing
   from DevTools).
2. `fleet password q3x --check`. *Expect:* *password kept* **yes, the relay takes it**, *uses main.lab.lbi-netmed.com*
   **yes**. Tell the developer if it says **yes, REFUSED by the relay** (the password changed since) or **yes, not checked**
   (the headset did not reach the relay).
3. A room on the event site goes through the relay: in the console the list beside *Open* on *This app: event site*, **Room**
   `KTV` (a room started on the laptop's page, as in step 7, with the same password entered there), **in AR**, q3x's row
   **Open**. *Expect:* *Shared room* **KTV**, its tooltip *connected*, never *waits for the relay's password*; the menu's
   **Circles** tab in q3x names the room. Then the row's **More**, **Bench page** (back to the bench).

To take it off again: `fleet password q3x --forget` (the page's own *Forget the password*).

**9. Optional: the passwords file, on q3x (2 minutes)**

The relay's password written once on the Mac, so nothing is typed (tools/bench/SPEC.md 42.13; event-runbook.md, *The
password, on every device*).

1. In Terminal: `touch ~/fleet-passwords.txt`, `chmod 600 ~/fleet-passwords.txt`, then `nano ~/fleet-passwords.txt`, write
   the line `relay-password: <the main site's relay password>` (and `wifi: <your Wi-Fi's name>`, the one the headsets are
   on), Ctrl+O, Enter, Ctrl+X.
2. `fleet password q3x --forget`, then `fleet password q3x`. *Expect:* *From /Users/<you>/fleet-passwords.txt: the relay's
   password.*, no password question (over Wi-Fi only the *Give the relay's password to q3x ...? [y/N]* question: `y`), then
   **kept and accepted** as in step 8. No line shows the password.
3. `fleet password q3x --check`. *Expect:* **yes, the relay takes it**.

Tell the developer if it says *is not taken: line N ...* (the line number and label of a slip in the file; its text is never
shown), *lies inside a git working tree* (the file is in a repository's folder: keep it in your home folder; if the words say
your home folder is inside that tree too, a dotfiles repository, follow the folder they name), or prints `chmod 600 ...` after
you ran it. With the `wifi` line, `fleet ready q3x` checks against it without `--ssid` (*From ...:
the Wi-Fi's name.*).

**Optional: a headset on the cable (1 minute)**

`fleet setup` with q2c plugged in (no `--ssid`: it stays on its Wi-Fi; after step 9 add `--no-password-file`, or setup takes
the file's Wi-Fi and gives q2c the relay's password too). *Expect:* *On the cable: Quest 2, ..., known as q2c*, Enter keeps
the name, the day's settings said, then a table with q2c's Wi-Fi address. Unplug, Enter to finish.

**What this does not check:** the console's **Relay password** (the same steps as `fleet password`, from its page), a room on the laptop relay (its address is the laptop's own: start the console with
`--site <that address>`), joining a venue's Wi-Fi from adb (`fleet setup --ssid`, or the passwords file's `wifi` lines),
the console's button *Use the password from fleet-passwords.txt*, wwiznet's own AR button (its address is
not known yet), what the console's reading every 10 s and a mirror window cost a worn headset at 120 Hz (a frame-time job on
q3x with the console running, and one while mirrored, then with the window closed, would say), and a whole day with
visitors.
