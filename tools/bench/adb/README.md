# The headset bench's adb helper

For the owner's computer (Windows, macOS or Linux; Node 22, no packages). Bench mode works without it: the page and
the relay are enough, and a person enters AR once by hand. With the helper, the headset also gets Enter AR pressed again
after every page load (a new shell version among them), its own frame statistics (the `VrApi` log lines) attached to each
bench job, device screenshots, and is kept awake. The design is `tools/bench/SPEC.md`, section 9.

```
node tools/bench/adb/adb.mjs [check|wake|open|enter|stats|shot|watch|wireless [off]] [options]
```

Several headsets at once, each by a name: `node tools/bench/adb/adb.mjs fleet ...` (below, "Several headsets over Wi-Fi").
At an event (open an address in AR on every headset, add new headsets on the cable, the morning check, a live table on the
laptop, mirroring one): below, "At an event".

| Command | Does |
| --- | --- |
| `check` (the default) | finds the headset, its battery (level, charging or not, temperature), its heat, Wi-Fi, storage, the app in front and the proximity override (below, "Fleet care"), the browser's DevTools, the bench page's phase, and the relay's bench |
| `wake` | keeps the headset awake until Ctrl+C (the proximity override, read back every minute), then puts that back |
| `open` | opens `<site>#dev=on&bench=on&benchxr=ar` in Quest Browser |
| `enter` | presses the page's `#benchEnter` once with a real input event and says what happened |
| `stats` | reads the `VrApi` lines for `--sec` seconds (default 30) and prints one Markdown table |
| `shot` | a device screenshot (the capture service, else `screencap`), saved to `--out` or the temporary folder |
| `watch` (or `--watch`) | all of it until Ctrl+C: awake, open, Enter after every load, the relay's `to: 'adb'` jobs (system traces among them, below), statistics onto every bench job, the fleet care numbers once a minute; reconnects by itself when the headset drops, and finds it by its serial number when Wi-Fi gave it a new address |
| `wireless` | with the headset on the cable: switches its adb to Wi-Fi and remembers the address, so the cable can go (below) |
| `wireless off` | forgets the address, `adb usb` when the headset is reachable, `adb disconnect` |

Options: `--site <url>` (default the test place, `https://stories.lab.lbi-netmed.com/`), `--relay <url>` (default
`NOTES_RELAY`, else the site's origin), `--serial <s>`, `--adb <path>` (adb itself; a `.mjs` file is run with Node, as
the test's stand-in is), `--xr ar|vr`, `--no-awake`, `--once`, `--sec <n>`, `--out <file>`, `--press-gap <s>` (default
15), `--port <n>` (`wireless`: the headset's adb port on Wi-Fi, default 5555), `--phone` and `--browser <package>` (a
phone, below), `--keep-traces <dir>` (traces and system traces, below). The relay's password comes from `NOTES_TOKEN`, else (`watch` and `check`) the passwords file's `relay-password` when its `relay` line is absent or names this relay (SPEC 42.16; `--password-file <file>`, `--no-password-file`), and is never printed, logged, written or put in an address.

Exit: 0 fine, 1 an error or usage, 2 the relay refused, 3 no headset or phone (none, several, not allowed, no adb), 4 not
entered.

What it evaluates in the page: exactly `HOST.bench && HOST.bench.state()` and the `#benchEnter` rectangle with the
window's size and pinch zoom (SPEC 9.1), nothing else. A JavaScript dialog on the page is reported and never answered.
A button out of view is never pressed (it says so); on a pinch-zoomed page it tries the layout's place and the visual
viewport's in turn. The headset's clock is taken from the page's `Date.now()` (else from the `VrApi` lines), so a
headset whose clock differs from the computer's still gets its statistics.

Its own jobs: until it has read the page's id it asks the relay as `adb` and takes the jobs for no headset in
particular, so an `open` reaches a headset with no page of the site. Since v238 it also takes the id from the relay when
exactly one headset was heard from in the last minute (asked at most every 30 s: in the first real run its DevTools reads
had not given the id, and `bench.mjs status` showed no helper beside the headset); the relay itself shows a helper asking
as `adb` beside the only headset listed, marked *(as adb)*. `vrapi` with `job=<id>` puts the statistics onto that job
(else onto its own record); the summary, with its window `from` and `to`, is the step's result either way. Without
`from` and `to` (v238) it takes the last `sec` seconds, 30 by default, on the headset's clock: `node
tools/bench/bench.mjs send vrapi --to adb`, or `send vrapi sec=60 job=<id> --to adb`.

Keeping awake: one table, `AWAKE` in `adb.mjs`, with where each command comes from. A refused command is said once and
the rest carries on; none changes a stored setting. Since fleet care (L5) the proximity override is read back (below,
"Fleet care").

What `watch` does with the page: it presses `#benchEnter` when the page's phase is `enter`, and it reopens the bench
address (`#dev=on&bench=on`) only at its own start when no page is open, on the `open` command, or after two minutes
with no page and five minutes since it last opened it. So a headset whose page is gone comes back by itself after about
two minutes, not at once. `prox_close` is read back every minute and sent again when it no longer holds, at once after a
headset restart; on a build that does not report it, it is sent every five minutes unread (below, "Fleet care").

## Wireless (so the headset can charge)

A USB port that gives too little power runs the battery down during long bench runs. Over Wi-Fi the headset sits on its
own charger instead. On the computer, in the checkout:

1. With the headset on the cable as before: `node tools/bench/adb/adb.mjs wireless`. It reads the headset's Wi-Fi
   address, switches its adb to Wi-Fi (`adb tcpip 5555`), connects (`adb connect <address>:5555`) and remembers the
   address in `~/.config/airportnetworks-bench/adb.json` (Windows: `%APPDATA%\airportnetworks-bench\adb.json`; outside
   the repository, never the relay's password). If it says *has not allowed this computer*, put the headset on, allow
   the debugging question (tick *Always allow*), and run it again.
2. Unplug the cable and put the headset on its charger.
3. `node tools/bench/adb/adb.mjs watch` (and every other command) finds the headset over Wi-Fi by itself: with no
   headset on the cable it first connects to the remembered address. With both, it takes the Wi-Fi one (one headset seen
   twice is one headset, matched by its serial number); `--serial` still wins.

`watch` says once when the headset drops and once when it is back; meanwhile it tries `adb connect` every 10 s, backing
off to 60 s, the helper's jobs wait, and after it is back the DevTools forward, the log and the awake setting are set up
again. `node tools/bench/adb/adb.mjs wireless off` goes back to the cable and forgets the address.

Limits: the headset and the computer must be on the same Wi-Fi (a guest network often keeps devices apart). Wireless adb
is off after every headset restart: the helper then says *plug the cable in once and run: node tools/bench/adb/adb.mjs
wireless*. A headset that sleeps may let its Wi-Fi sleep too (the helper keeps it awake while it runs). Charging warms
the headset, and a warm headset slows itself down: the statistics show the temperature, and `check`, the watch log and
the statistics' notes show the battery and whether it charges (a warning below 20 % and not charging).

## Several headsets over Wi-Fi (L3, SPEC 36)

For the owner's two Quest 3 and two Quest 2 (8 December 2026: "prepare for multiple headsets via wireless adb right away"):
every headset goes by a short name you give it once (`q3a`, `q3b`, `q2a`, `q2b`: a letter, then up to 15 letters, digits or
`-`), and `fleet` serves them all at once over Wi-Fi. The single headset's way above is unchanged; the names sit beside its
one address in the same file (`adb.json`, under `fleet`; never the relay's password, never a pairing code). Written
against a stand-in adb only; since the evening of 8 December 2026 the owner's four headsets run by name on it (`q3x` Quest 3, `q2s` and `q2c` Quest 2, `q3u` Quest 3, the owner's) and `status`, `--hs <name>` and `send open --to adb --hs <name>` work on them; which of `fleet`'s one-off commands were tried by hand on them is not written down.

```
node tools/bench/adb/adb.mjs fleet <add|pair|mark|forget|list|preflight|shot|lu|realign|reopen|watch|open|prox|setup|password|ready|console|mirror> [options]
```

**Once per headset** (each on the same Wi-Fi as this computer; developer mode on for it):

- The cable way, any Quest: plug it in, then `node tools/bench/adb/adb.mjs fleet add q3a`. It switches the headset's adb
  to Wi-Fi (`adb tcpip 5555`), connects (`adb connect <its address>:5555`) and remembers it as `q3a`. With several on the
  cable it asks which: `fleet add q3b --serial <serial>` (`adb devices -l` lists them). Then the cable can go. After a
  headset restart its wireless adb is off: plug it in once and run the same `fleet add` again (`fleet list` says so).
- Pairing, without a cable (a headset whose developer settings offer *Wireless debugging*: on, then *Pair device with
  pairing code*): `node tools/bench/adb/adb.mjs fleet pair q2b <host:port> <code>` with the address and the six-digit code
  that dialog shows. It pairs (`adb pair`), finds the address to connect to by adb's mDNS (or `--connect <host:port>` from
  the *IP address & Port* line of the Wireless debugging screen), connects and remembers it. Its port changes whenever
  Wireless debugging restarts: every fleet command finds it again by mDNS and remembers the new one. After a headset
  restart, turn Wireless debugging on again (pair again only if it asks). The code is good for that one pairing only: it
  is never printed or kept, but `adb pair` takes it on its command line, so the computer's process list shows it for the
  second or two the pairing takes.
- A headset adb reaches over Wi-Fi already: `fleet add <name> --connect <host:port>`.
- `fleet forget <name>` drops a name (the headset is left as it is). A name already taken, a headset that has a name
  already, `all`, or eight letters and digits (that reads as a bench page's id) are refused.

**Serving all four:** in one terminal (SPEC 42.16): the relay's password from `NOTES_TOKEN`, else the passwords file's
`relay-password` (below), else asked once, hidden, checked on the relay (three tries) and, once the relay takes it, kept in
the passwords file (made, yours alone, when there is none; `--no-save-password`: not kept), so the next start asks nothing.
The helpers get it only in their environment, never as an argument:

```
node tools/bench/adb/adb.mjs fleet watch          (every named headset; or: fleet watch q3a q2a)
```

It starts one `adb.mjs watch --serial <its address> --name <its name>` per headset (one process each: adb.mjs keeps one
device's page, log, clock and awake setting, so a process each reuses all of it, and one headset's hung adb call never
stalls the others). Every line is marked with the headset's name (`q3a | ...`). A helper that ends is started again
(after 10 s, backing off to 60 s); one that has lost its headset for two minutes is moved to wherever the headset answers
now (mDNS). A headset that cannot be reached gets one clear line, and is tried again every minute; the others go on.
Ctrl+C stops them all, each putting its headset's sleep back. Each bench page must be open on its headset (`fleet
reopen`, or Quest Browser by hand) with the relay's password entered once.

What the cloud sees: `node tools/bench/bench.mjs status` has a *name* column, the helper's name beside its page, and
`--hs` takes the name (`send report --hs q2a`, `send devshot --to adb --hs q3a`): it is read as that page's id (the
name's newest entry: the relay keeps one entry a name, so a helper whose page's id changed is beside the new page). Until a
helper has read its page's id it asks as `adb`, takes no other headset's jobs, and `--hs <name>` is refused (exit 3): its
bench page is not open, still loading, or the helper has just started. The helper opens the bench page by itself (when it
starts, and again after two minutes without one), except while it holds its reopen after *Bench mode off* from the
overview (below: then it asks as the page's id saved with the hold, and only a hold saved without one, with none to be had
from the relay's list, leaves it asking as `adb`, the tool's refusal saying so); to open it at once, on this computer:
`node tools/bench/adb/adb.mjs open --serial <its address>` (the address `fleet list` shows under *reached*), or Quest
Browser by hand. A helper asking as `adb` that the relay has not heard from for over 30 s is said to have perhaps stopped
or lost the relay (`fleet list`, `fleet watch`).

| `fleet` command | Does |
| --- | --- |
| `list` (the default) `[--json]` | each named headset: serial, model (*Quest 3*, *Quest 2*), how reached, battery, awake or asleep, heat, Wi-Fi, free storage, the app in front (below, "Fleet care"), the bench page's id and release, its session, room and line-up; one line for each not reached (exit 3), and one for each thing to look at (hot, a weak network, little storage, another app in front); a Quest adb sees without a name is listed too |
| `preflight [<name ...>\|all] [--fix] [--ssid <name>] [--json]` | a bench day's settings on each, one table and a clear line per problem (exit 5 while one is left); `--fix` sets what it may (below, "Fleet care"); the Wi-Fi checked against `--ssid`, else the passwords file's `wifi` (below, "The passwords file") |
| `shot [<name ...>\|all] [--out <dir>]` | a capture of every headset at the same moment (Meta's capture service, else `screencap`), saved as `<name>-<hhmmss>.png` in one folder (default the temporary folder's `airportnetworks-fleet/<time>`) with `index.html`, a contact sheet: each picture with its name, model, time and line-up. The pictures may show the room: delete the folder when done |
| `lu [<name ...>\|all] [--json]` | each page's line-up, read over DevTools: room, connection (*LOST: reconnecting* when its room socket is gone: the reading is the headset's own, so it works then too), session, lined up or not and how, its check (*2 cm at spot A*, *by eye*), how far from another's calibration, what the headset says, who |
| `realign <name ...\|all>` | `HOST.room.realignNow()` on each page, **at once and without asking the wearer** (the laptop's *Re-align* asks first): for headsets nobody wears, or by your choice; its line-up 3 s later. The wearer still sees it: a *Re-aligning* notice, the orange crosses while it looks for its own spots, and in AR, once it has re-aligned, a question to check the line-up by eye |
| `reopen <name> <room link>` | Quest Browser force-stopped, the link opened, *Enter AR* pressed over DevTools with a real input event, each step said; the wearer loses AR and the shared space for 10 to 30 s. A browser question (allow AR for this site) still needs a person once. Since EV it holds the headset from this computer (below, "At an event") |
| `mark <name> owner\|none` | marks that headset as the owner's (`owner: true` on its record in adb.json) or takes the mark off; its helper sends it with its care, so the headset overview (`headsets.html`, SPEC 41) says *The owner's headset* and warns before every action; restart `fleet watch` to take it |
| `add`, `pair`, `forget`, `watch` | above |

Options: `--site <url>` (the pages looked at; default the test place; at an event `--site https://stories.lbi-netmed.com/`),
`--bench-site <url>` (the bench page's site, for `open --bench`, the console's Bench page and `watch`'s helpers; default the
test place: `--site` never moves the bench page to the event site, where bench mode is refused), `--adb <path>`, `--fix` and `--ssid <name>` (`preflight`); for `watch`, passed to each helper: `--relay`, `--xr`, `--no-awake`, `--press-gap`, `--keep-traces`.
What fleet evaluates in a page: fixed expressions in `fleet.mjs` (`EXPR_LU` reads, `EXPR_REALIGN` acts, `FIND_AR` finds an
AR button, `EXPR_DOC` and `EXPR_VIS` read the document and whether it is shown, `EXPR_XRHOOK` and `EXPR_XRSEEN` set and read
the AR hook: SPEC 42.1), nothing else. Exit: 0 fine, 1 an error or usage, 3 a headset not reached (the others still
served), 4 not opened, loaded or entered (`open`, `reopen`), 5 a preflight problem left (after `--fix`: one it cannot set),
or a headset not ready (`ready`, `setup`).

## At an event: open, setup, password, ready, console, mirror (EV, SPEC 42)

**The event kit** (SPEC 42.15, `kit/`; `docs/event-runbook.md`, *The launcher*; untested on macOS, Windows and real headsets
when written): one pasted line on macOS or Linux (`sh -c "$(curl -fsSL .../tools/bench/adb/kit/event-kit.sh)"`), in
PowerShell (`irm .../event-kit.ps1 | iex`) or cmd (`event-kit.cmd`) puts Node 22 (checked against nodejs.org's SHA-256),
Google's platform-tools (checked against Google's list) and these tools (the files `kit/manifest.txt` names) into one folder
of the user's, makes `~/fleet-passwords.txt` with its labels alone when there is none and opens it, writes an *Event console*
shortcut, offers `fleet setup` while no headset is named, then starts `fleet console --open-browser`. Run again, it updates
everything. `kit.mjs` does the work in Node on every system; `event-kit.sh` and `event-kit.ps1` only fetch Node and it.
scrcpy is not fetched: put it in `<kit>/scrcpy/` or install it as below. Round `kit` of `test.mjs` tests it.
The line and every file come from the `main` branch (the owner, 17 December 2026), pinned to the one commit GitHub names for it:
`main` moves only when the owner says, so a change to the kit reaches event laptops only once `main` moves (on 17 December 2026
`main` did not hold the kit yet). To try a change before then, `EVENT_KIT_BASE` set to `dev`'s raw files with `dev`'s launcher, on
macOS or Linux
`EVENT_KIT_BASE=https://raw.githubusercontent.com/unfriend/airportnetworks/dev/ sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.sh)"`;
the PowerShell and cmd lines: SPEC 42.15, *Trying a change to the kit*. The shortcut never keeps `dev`'s base.

The old way, a fresh Mac: `tools/bench/adb/mac-setup.sh` installs what these tools need (Homebrew, git, Node 22, adb, scrcpy), clones
this repository on `dev`, makes `~/fleet-passwords.txt` with its labels and opens it in nano (it never writes a password),
adds a `fleet` shortcut and, on a yes each, runs `fleet setup`, `fleet mark`, `fleet ready` and `fleet console`
(`docs/event-runbook.md`, *A fresh Mac in one go*; untested on a real Mac when written).

For the event on 14 December 2026 (the owner: "open a url in ar from adb on all of the devices, since we will show this app
but might show wwiznet too", one thing on the laptop that adds new headsets to the fleet, and "the live table ... so that i
can switch single headsets"). The step-by-step for the day is `docs/event-runbook.md`, "The headsets from the laptop"; a
five-minute check before the day is `docs/event-fleet-check.md`. Written and tested against stand-ins only (a stand-in adb,
stand-in pages, a stand-in scrcpy): nothing here was tried on a real headset when written.

**After updating these tools, restart `fleet watch`** (Ctrl+C, then start it again): a helper started before knows no hold
set from this computer, and would open its bench page over a page you opened. `fleet open` says so when it sees one (and
why); a helper of these tools leaves its own word as it starts (`helpers/<pid>.json` beside `adb.json`, removed as it
stops), so one started by hand is not taken for an old one.

| `fleet` command | Does |
| --- | --- |
| `console [--port <n>] [--preset <name>=<url> ...] [--every <s>] [--light] [--scrcpy <path>] [--relay <url>] [--password-file <file>\|--no-password-file] [--open-browser]` | **the live table**: a page on this computer only (`--open-browser`: opened in this computer's default browser; its **Start a room**, **End of day** and passwords line: SPEC 42.15). It prints `Console: http://127.0.0.1:<port>/c/<token>/`: open that in a browser on this computer within 30 s of its first use (whoever opens it can act on every headset; after that it is spent, and Enter in the console's terminal prints a new one; the page moves to `/c/` and keeps a cookie for 12 hours, so a browser restart keeps it). A row a headset: battery, awake, its page and title, AR or not (*AR* green only when seen and shown; amber with *hidden* or *but asleep*; *none, watched since hh:mm* for a page loaded before the console looked, where a session started before then would not show), room, heat, held, last seen; a headset not reached shows **NOT REACHED** in red where its page was, why in plain words, and none of its last readings (greyed, *last hh:mm:ss*). Buttons per row: **Open** (a preset or a typed address, *in AR*, an optional *Press* text; for this app's addresses a **Room** of three letters and the tick *settings back to the defaults as they join*: every headset opened joins that shared room, and the *Shared room* column says plainly whether each is in it and lined up, or **NOT in XYZ** in red and why), **Enter AR** (on the page it shows), **Screenshot** (shown under the table and scrolled to, kept in memory only), and under **More** (a menu over the rows below): **Mirror**, **Reload**, **Reopen** (Quest Browser closed and the page opened again, in AR only when the row shows AR now; the bench page as the bench page: the question says which for each headset), **Bench page**, **Relay password** (the relay's password for this app's site chosen in *Open*, typed in the question's password field, never kept by the page or the console: SPEC 42.11; with the passwords file holding one, read once as the console starts, the question has a button *Use the password from fleet-passwords.txt* that sends no password: the console gives its own copy, SPEC 42.13; a row whose room waits for the password says *More, Relay password gives it from here*; `--relay <url>` names the relay when the site is not the event site); each button says what it does when pointed at. The bar's buttons act on the ticked rows and are off while none is ticked. Every action asks first; a refusal or a failure shows in red under the bars until the next action or *Dismiss* (the heading, both bars and the red line stay at the top while the table scrolls), and *What was done* says *done* or **FAILED on <name>** per action. Presets are kept in `console.json` beside `adb.json`. One console per computer; Ctrl+C stops it |
| `open <url> <name ...>\|all [--ar] [--press '<text>'] [--room <XYZ> [--defaults]] [--fresh] [--yes] [--stagger <s>] [--json]` | the address on each named headset, in the tab it shows (`--fresh`: Quest Browser closed first), the page waited for; `--ar`: its AR button pressed with a real input event (this app's Enter AR; any other page's button saying exactly Enter AR, Start AR, View in AR, AR, mixed reality or passthrough, at most with *mode*, *session*, *experience*, *view* or *now* after it: never *Try AR filters*, *Start AR tutorial* or a link; `--press 'Mixed reality view'` names another) and the session seen. A button with something over its centre (a cookie banner, a box) is not pressed: the line names what covers it. Several headsets ask first (`--yes` in a script) and go one after another (2 s apart). A bench page running a job is left alone (`--force`). **`--room XYZ`** (this app's addresses only): every headset into shared room XYZ (`#s=XYZ` first in the address, its other words such as `relay=...` kept; `--defaults` adds `&fresh`: each one's settings back to the defaults as it joins; not `--fresh`), each checked in it before AR, a room column in the table. The room must exist first (started on one device): a code the relay does not have, its password asked (its box may cover Enter AR) or another room is said and nothing is pressed (exit 4). **Bench page** (`--bench`) takes a headset out of the room |
| `open --bench <name ...>\|all` | the bench page again; the hold from this computer ends, so the bench helper takes the headset back |
| `prox on\|off [<name ...>\|all]` | the proximity override held (the headset never sleeps unworn) or given back (the end of the day) |
| `setup [--ssid <venue>] [--site <url>] [--name <name>] [--no-fix] [--password-file <file>\|--no-password-file] [--relay-password\|--no-relay-password] [--relay <url>]` | **new headsets, one after another on the cable**: it suggests the next free name (`q3c`, `q2d` ...; Enter takes it), joins the venue's Wi-Fi from adb where the Quest allows it (the password asked once, never shown or kept, no question keeping a history; where the typing would show, in Git Bash's own window or an editor's terminal, give it in the passwords file or in `FLEET_WIFI_PASSWORD`; asked again at once for a headset it did not join in 30 s; else it opens the headset's Wi-Fi settings for you to join by hand), sets the day's settings (preflight `--fix`), with `--relay-password` gives each page the relay's password while it is on the cable (asked once for the whole setup, as `fleet password`), switches adb to Wi-Fi and remembers the name, with `--site` opens the site; unplug, plug in the next; Enter alone ends with a table. **With the passwords file** (below) it takes the Wi-Fi's name, password and security and the relay's password from it, says first what it will do with each headset, gives the relay's password on the cable without `--relay-password`, each page held on the site in 2D for it (`--no-relay-password`: none of that), and asks nothing but each name (and, only where this computer does not reach the relay, whether to go on); a stale relay-password in it stops setup before the first headset, saying to run again with `--no-relay-password`. A headset that restarted (its adb off Wi-Fi) is mended the same way: plug it in, Enter keeps its name |
| `password [<name ...>\|all] [--site <url>] [--relay <url>] [--check] [--forget] [--replace] [--yes]` | **the relay's password to each headset's page**, once, so a shared room on the event site goes through the relay with nobody typing it in a headset (SPEC 42.11). The headsets reached first, then typed hidden here once (or set hidden in `FLEET_RELAY_PASSWORD` first, or written in the passwords file with the relay's address, below: never an argument; at least 4 characters, none above U+00FF); checked once from this computer (a wrong one touches no headset; a relay on plain http refused unless local); then one headset after another: the site opened in 2D in the tab it shows (held from this computer; a headset in AR or in a room is taken out of it), the password typed into its Shared dialog and Enter pressed, the page's own check waited for. A kept password is checked on the relay by the page first: taken, left; refused (changed since), let go by the page and the new one given; not reached, left and said. The first refusal (wrong, or the relay holding the network back) stops the rest; Ctrl+C empties the page's field first. The event site and its relay (`main.lab.lbi-netmed.com`) by default; `--site` another copy, `--relay` another relay. Over Wi-Fi adb is not encrypted: asked first (`--yes`), and a headset on the cable too goes over the cable (no question). `--check` says kept or not and whether the relay takes the kept one (never the word; exit 4 when refused), `--forget` presses the page's own *Forget the password*, `--replace` gives a kept one again (only after this computer's check passed). Each page stays on the site in 2D: `fleet open --bench <name>` (or the console's *Bench page*) puts a bench headset back |
| `ready [<name ...>\|all] [--ssid <venue>] [--fix] [--json]` | **the morning check**: one row a headset, each cell green, amber or red in words (reached, battery, settings, Quest Browser, Wi-Fi, free, heat, awake, the page's release against the site's), a line each with what to do, then *Ready: ...*. Exit 0 only when all is green. The Wi-Fi against `--ssid`, else the passwords file's `wifi` (its name alone) |
| `mirror <name> [--eye left\|right\|both] [--angle <deg>] [--scrcpy <path>]` | one headset's eye in a window on this computer (scrcpy 4.0 or newer: `brew install scrcpy`, `winget install --exact Genymobile.scrcpy`, or the release from github.com/Genymobile/scrcpy). Never controls the headset, no sound; it costs the headset some frame time and shows what the wearer sees: keep it to the team. One window a headset: a second Mirror while its window is open is said, not started; scrcpy's own words go to `mirror/<name>.log` beside `adb.json`, readable by you alone. The crop and angle are guesses until tried on q3x and q2s (SPEC 42.6) |

**The passwords file** (SPEC 42.13, its review 42.14): the venue Wi-Fi and the relay's password written once on this
computer, so `setup`, `password` and the console ask for neither. A plain text file you write by hand and keep **outside any
repository**, by default `fleet-passwords.txt` in your home folder (on a Mac `touch ~/fleet-passwords.txt`, `chmod 600
~/fleet-passwords.txt`, then `nano ~/fleet-passwords.txt`; or TextEdit with Format, Make Plain Text and its substitutions and
automatic spelling off: docs/event-runbook.md, *The password, on every device*):

```
# fleet-passwords.txt: the event's passwords (keep it outside the repository)
wifi: Venue Hall
wifi-password: the venue's Wi-Fi password
wifi-security: wpa2
relay-password: the relay's password
relay: https://main.lab.lbi-netmed.com
```

One `label: value` a line (any label may be left out; `wifi-security` is `wpa2`, `wpa3` or `open`; `relay` written whole with
`https://`); `#` lines and blank lines skipped; the spaces around a value trimmed (a password starting or ending with a space:
type it instead). Read from `--password-file <file>`, else `FLEET_PASSWORD_FILE` (a path, for `~/.zshrc`), else
`~/fleet-passwords.txt` when anything is there (a broken link is said); `--no-password-file` reads none. `--ssid`,
`--security`, `--relay`, `FLEET_WIFI_PASSWORD` and `FLEET_RELAY_PASSWORD` win over it, each said by label (*Not taken from
...: --ssid wins over its wifi.*); its `relay` wins over the relay of `--site`, said when the two differ (its
`relay-password` belongs to it). Each command says once which file and labels it took (*From /Users/x/fleet-passwords.txt:
the Wi-Fi's name, password and security, the relay's password and address (main.lab.lbi-netmed.com).*), never a password.
`setup` takes all of it (the relay's password given on the cable, each page held on the site in 2D for it;
`--no-relay-password`: none of that; a stale one stops setup before the first headset with that hint), `password` and the
console the relay's password and address, `watch` and `preflight` (without `NOTES_TOKEN`) the relay's password when its
`relay` line is absent or names their relay, `ready` and `preflight` the Wi-Fi's name. The tools only read it, never copy it,
with one exception (the owner, 18 December 2026): `fleet watch` writes its `relay-password` line, typed hidden by you and taken
by the relay, every other line kept byte for byte (SPEC 42.16). Refused inside a git working tree (a home folder that is a git tree itself: a folder outside it
suggested), or with a fault (said by its line number and label, never the line's text: *line 3: not one of the labels ...*;
nothing done by `setup`, giving and the console; `ready`, `preflight`, `password --check` and `--forget` say it and go on
without the file). Warned of: other users may read it (the `chmod 600 <file>` line), it is another user's, or its folder lets
others put another file in its place. A file with no label, no comment first and no line starting with a "word:" is read as
before: its first line is the Wi-Fi password (one whose labels are all misspelt is refused, never taken as a password); a file
that is not UTF-8 (UTF-16, a NUL) is refused.

**The hold from this computer.** `fleet open`, the console and `fleet setup --site` write a hold in `adb.json` (`held`,
`by: 'laptop'`, the address's origin and path): a running helper (`fleet watch`) then opens no bench page over it and presses
no Enter, until `fleet open --bench <name>`, the overview's *Bench mode on* or the cloud's `send open --to adb`. An open that
fails before anything was opened (Quest Browser did not take the address) puts the hold back as it was; one that fails later
keeps it, and `fleet open` names every headset held after it (*Held from this computer: q3a (...)*). `fleet list` says which
headsets are held and since when (a day's name for another day's, *over 12 hours ago* for an old one: a hold has no age limit,
so the morning's `fleet open --bench all` ends yesterday's). While held, `bench.mjs status` and the overview say *switched off
from the overview*: do not press *Bench mode on* in the overview while wwiznet or the app is on show. Every writer of `adb.json`
takes its lock (`adb.json.lock`, carrying its owner's pid and a random word): the file read again under it, so a hold written
while four helpers rewrite their addresses is never lost; a lock left by a process that died is taken over after 4 s; one
that stays held 6 s is never gone around: nothing is written and the line says so (*stayed locked by another of these tools*).

**What the console reads**, every 10 s by default (`--every`), lightly, since visitors wear the headsets: the tabs' addresses
and titles, the AR hook's record on the tab shown, this app's line-up only on its own pages, the battery; every minute
awake, heat, Wi-Fi and storage (`--light`: none of those). *Pause reading* in the page stops it. A `fleet` command in a
terminal beside the console is not locked out: do one thing at a time on a headset.

**setup, again**: a password that did not join a headset in 30 s is asked again once at the next one (Enter keeps it); a
renamed headset's old name goes in the same write as the new one is saved (a failed add leaves the old name whole); the same
headset seen twice in one run (by its serial number) is set up once. **mirror, again**: a screen that does not read as two
eyes side by side is shown whole (said); when scrcpy's first frame is another shape than the part asked for, the line says
the crop may not fit; the line always ends with the way out, `fleet mirror <name> --eye both`, and where scrcpy's own words are.

## Fleet care (L5, SPEC 39)

Keeping headsets nobody wears ready for the bench (plan row L5, 9 December 2026). The ideas come from
github.com/phfr/qfleetctrlr; it is GPL, so nothing of it is copied: every command and reader here is written fresh from
Android's and Meta's own commands. Written and tested against the stand-in adb (its outputs are those of Android 12 to 14
and an Android 10 Quest 2 build, as documented); every command answers with a clear line, never a crash, where a build
lacks a feature. First used on the bench's four headsets on 9 December 2026, which changed the HOT rule (below).

- **Awake, read back.** `watch` (and `wake`) send Meta's proximity override (`am broadcast -a
  com.oculus.vrpowermanager.prox_close`), then read it back every minute from `dumpsys vrpowermanager` (*Virtual proximity
  state: CLOSE*). When it reads anything else it is sent again and read again (said once if the build will not take it).
  A restart drops it: the helper reads the kernel's boot id (`/proc/sys/kernel/random/boot_id`) each minute and when the
  headset comes back, and puts it on again after a restart. A build that does not report the state (a Quest 2 on an older
  build) gets one line saying so and the override every five minutes unread. On exit (Ctrl+C, or the terminal closed:
  SIGHUP) `automation_disable` hands the sensor back and the state is read once more (*its proximity state reads
  DISABLED*). `kill -9` or a power cut leaves it held until the headset restarts; undo it by hand with `adb -s <address>
  shell am broadcast -a com.oculus.vrpowermanager.automation_disable`.
- **A new address.** `watch` reads the headset's serial number (`getprop ro.serialno`) when it starts. When Wi-Fi gives
  the headset a new address, the helper finds the same serial number among adb's devices or in adb's mDNS (`adb mdns
  services`: `adb-<serial>` at its new address), connects, checks the number and remembers the address (`adb.json`; a named
  headset's under `fleet`): *The headset <serial> answers at <address> now (was <old>; remembered in ...)*. An address that
  answers with another headset's serial number is never taken for it (on the cable too). `fleet watch` follows the new
  address too. `adb.json` is shared by every helper under `fleet watch`: each change is read in again just before it is
  merged and written to a file of its own, then renamed over the old one, so no helper reads half a file; a file there that
  does not read is never written over (*... could not be read (not JSON): left as it is, nothing written*).
- **The app in front** (`dumpsys activity activities`, Android 10's and 12's forms, read at most every five minutes: it is
  the heaviest of the looks): the first resumed or visible app that is not the system's own (the shell, its panels, the lock
  screen, the guardian). `check` says *In front: Quest Browser*, or
  which app, or *only the system shell*; `watch` warns *Fleet care: NOT in front: ...* when the headset left Quest Browser,
  and *Quest Browser is in front, but no bench page of the site is open* when the page is gone.
- **Heat** (`dumpsys thermalservice`: the thermal status 0 to 6 and the hottest CPU, GPU, skin and battery readings of
  its *Current temperatures from HAL* section; where a system lists none, those of its *Cached temperatures*, which can be
  hours old, and the line then says *cached*. A Quest 3 names its own estimate of its surface, `surf-virt-usr`: that is
  shown first as *surface* and is what a person reads as the headset's heat; then the hottest other skin-type sensor is
  said as *board* with its name (on a Quest 3, `soc-usr` beside the chip), the battery is the cell's own reading and the
  power chip's zone is said apart. q3u on 18 December 2026: *Heat: surface 39.6 C, CPU 68.9 C, GPU 66.5 C, board 60.2 C
  (soc-usr), battery 41 C, power chip 57.8 C, thermal status 0 (none)*; SPEC 39.3),
  **Wi-Fi** (`cmd wifi status`, else `dumpsys wifi` on an older build: the network's name, its signal in dBm, the link
  speed and band) and **storage** (`df /sdcard`, else `/data`). Flagged: the thermal status 2 or more (*HOT*: the system
  itself holding the headset back); the temperatures are shown but never flagged by themselves (9 December 2026: all four
  headsets, mostly idle at thermal status 0, read 53 to 64 C on the skin or battery and 58 to 87 C on the CPU or GPU; on a
  Quest 3 those skin and battery readings were board sensors, not the surface or the cell, SPEC 39.3); a signal below -70 dBm
  (*Wi-Fi weak*); Wi-Fi off or not connected; under 2 GB free (*storage LOW*).
- **Quiet while a job runs.** While a job of the helper's runs, or the page runs one, the minute's looks (fleet care, the
  proximity read-back) leave the headset alone, so no `dumpsys` hitches a measured frame or shows in a system trace; the
  next minute after the job looks again.

Where they show: `check` prints a line each (*Heat: surface 31.2 C, CPU 36.4 C, battery 33.1 C, thermal status 1 (light).*, *Wi-Fi:
"BenchNet", -52 dBm (good), 1201 Mbit/s, 5 GHz.*, *Storage: 41.3 GB free of 104.9 GB.*, *In front: Quest Browser.*,
*Proximity: held as worn (Virtual proximity state: CLOSE).*) and a *Fleet care:* warning for each flag; `watch` logs the
same on start, after a reconnect, and a warning when a flag comes or goes (looked at once a minute); `fleet list` has the
columns *heat* (the surface estimate where named, then the hottest reading and its kind: *31.5 C surface, 52.5 C CPU*), *Wi-Fi*, *free* and *in front* and a line per flag; the cloud's
`bench.mjs status` ends with *Fleet care (each helper's last look, L5): q3x: 33 C, CPU/GPU 41 C (thermal 0), Wi-Fi -52 dBm,
41.3 GB free, the bench page in front, proximity held*. To the relay go only numbers and fixed words with each ask for a
job (`heat`: the surface estimate where the headset names one, else the skin or the battery; `status` shows the
number alone, without saying which; `soc`: the CPU or the GPU, `therm`, `rssi`, `free`, `front`: page, browser, shell or
other, `prox`: close, open or none); never the network's name or an app's.
Since networks-v361 (the headset overview, HO, SPEC 39.4 and 41) also `bat` (the battery, read each minute) and `chg`
(charging or full), `vol` and `mute` (the media volume as preflight reads it, every five minutes, never while a job runs and
never by a `--once` helper), `look` (how old the last look is, in seconds), `blook` and `vlook` (the battery's and the
volume's own ages; a battery reading over five minutes old is not sent; the battery is read even while a job runs, a cheap
`dumpsys battery` a measuring job's statistics carry), `own=1` (only for a headset `fleet mark`ed as
the owner's), `dev` (*quest-2*, *quest-3*, *quest-3s*, *quest-pro* or *other*, from adb's model name) and `held=1` (only
while `watch` holds its reopen since bench mode was switched off from the overview, below).

**The headset overview** (SPEC 41): `https://stories.lab.lbi-netmed.com/headsets.html` on a laptop or tablet shows these
readings per headset, and asks the helper for a screenshot (`devshot`), an `open` or a read-only `preflight`. While a job
runs on the headset (another job of the helper's, the page ran one in the last 15 s, or the relay lists one running for
it), the helper refuses a screenshot or an open (an open also when the relay cannot say, a screenshot not): *a job runs on this headset (job <id>): no screenshot now, try again when
it has ended* (*bench mode is not opened again now* for an open), so neither cuts into a measurement. The job is named
wherever the helper knows it: the page's job by the id the page gives, another of its own jobs by its id, else the relay's
list. A job it knows runs but cannot name is refused all the same, without the id (a screenshot too). When bench mode was
switched off from the overview (the page says phase *off*, *switched off from the overview*), `watch` stops opening the bench
page again after two minutes without one: *Bench mode was switched off from the overview: this helper opens the bench page
again only when asked (open).* The next `open` job (the overview's *Bench mode on* or the cloud's `send open --to adb`), or
bench mode put on again by hand, ends the hold. While it holds, each ask for a job says `held=1`, so the overview still
reads *off (switched off from the overview)* once the silent page has left the relay's list after ten minutes. The hold is
kept in `adb.json` too (`held`, by the helper's `--name`, else the headset's serial number, with the page's id beside the
time it began), so a helper started afresh (also by `fleet watch`) keeps it: *... is kept from before this helper started*,
nothing opened at its start or after two minutes, `held=1` from its first ask, until an `open` job or bench mode on by hand
ends it (and takes it out of the file). With the bench page closed it asks the relay as the page's id saved with the hold
(*No bench page found: asking for jobs as its page's id <id>, saved with the hold ...*), so the overview's *Bench mode on*
and the cloud's `send open --to adb --hs <name>` still reach it (10 December 2026: on q3u a helper restarted with the tab
closed asked as adb, and nothing but an open by hand could switch the headset on again). A page found later gives its own
id, as always: one with another id (its storage wiped, say) is asked as from then on, and the saved hold follows it. A hold
saved by an older helper, without the page's id: a named helper (as `fleet watch` runs it) takes the id it asked as before
it started again from the relay's list, which keeps a name's entry for ten minutes (*... the relay last heard this helper
(<name>) as the page <id> ...*), one without a name the one headset the relay hears from, and saves it with the hold; only
when neither gives an id does it ask as adb and say how to open the page by hand: `node tools/bench/adb/adb.mjs open
--serial <its address>` (the overview's card and the cloud's tool say the same). A page found off for another reason
while it holds (switched off by hand, or reloaded, which forgets the overview's word) leaves the hold as it is, said once:
*The bench page is off, but not by the overview ...: the hold goes on until an open job or bench mode on.* A `--once`
helper holds and keeps the hold too, but never sends `held=1`. The cloud's `status` and the overview say *held* only of a
helper heard within the last 30 s.

**Preflight**, before a bench day: `node tools/bench/adb/adb.mjs fleet preflight [<name ...>|all] [--fix] [--ssid <name>]`.
One table, a column each: Do Not Disturb, which must be **off** (`settings get global zen_mode`, 0; the owner, 9 December
2026: it has silenced the headsets before), the media volume at about 30 % and not muted (`cmd media_session volume
--stream 3 --get`, Android 10: `media volume`, and `dumpsys audio`'s STREAM_MUSIC block for its mute; fine at 20 to 45 % of
the range), the screen timeout (`screen_off_timeout`, an hour or more), battery saver (`low_power`), Quest Browser's camera permissions (`dumpsys package com.oculus.browser`:
`android.permission.CAMERA`, `horizonos.permission.HEADSET_CAMERA`, for passthrough), the proximity override, the Wi-Fi
network (against `--ssid`, else the same on every headset), Quest Browser's version (the same on every headset) and the
guardian (`getprop debug.oculus.guardian_pause`: read only, never written). A clear line for each problem, with what fixes
it; a note for what a build cannot report (*could not be read on this headset ...; not counted*). With `--fix` it sets
Do Not Disturb **off**, never on (`cmd notification set_dnd off`, else `settings put global zen_mode 0`), the timeout 4
hours (`settings put system screen_off_timeout 14400000`), battery saver off (`cmd power set-mode 0`, else `settings put
global low_power 0`), the camera granted (`pm grant`), the override held (undo: `adb -s <address> shell am broadcast -a
com.oculus.vrpowermanager.automation_disable`, or a restart). **The volume is only read** (9 December 2026: all four
headsets read 0 of 15, and a Quest kept its volume against adb's `--set`, `--adj raise` and an injected volume key): its
line says to set it with the volume buttons to about a third (5 of 15). Each try is read back, and the next is tried only
when the headset refused it or the setting still reads wrong; the table says what the headset holds now (*(fixed)*, or
*(fix refused)* with what to do by hand). The Wi-Fi, the browser and the guardian are never changed. Exit 5 while a
problem is left (the volume among them until it is set by hand). Run it once after pulling: `node
tools/bench/adb/adb.mjs fleet preflight`, then with `--fix` if it lists problems it can set.

**Preflight's table at the relay** (SPEC 40.2): after printing, `fleet preflight` (with or without `--fix`) sends its table
to the relay (`--relay`, else `NOTES_RELAY`, else the site's origin; the password from `NOTES_TOKEN`, else the passwords file's `relay-password`): *Preflight's table
went to the relay (no Wi-Fi network's name): node tools/bench/bench.mjs preflight shows it.* Each row has the cells above
as short fixed words, the Wi-Fi as its signal only (on, connected, dBm, the same network as the others or not: never the
network's name), the problems, the fixes made and refused, and what could not be read; never a password. The relay keeps
only a cell's word in the form it knows for that cell (*off*, *4/15 (26 %)*, *240 min*, *CAMERA, HEADSET_CAMERA*, a version
number and the like) and stores any other as *?*, so no free text reaches it through a cell. The relay keeps the
newest row of each headset 14 days. An older relay, a wrong password or no relay: *Preflight's table was not sent: ...; it
stays on this computer.*, and the exit code is preflight's own. From the cloud, `node tools/bench/bench.mjs preflight`
shows the last row of each headset with when and how it was read (exit 5 while a problem is left, 3 none kept).

**Preflight from the cloud** (SPEC 40.3): `node tools/bench/bench.mjs send preflight [fix=true] --to adb --hs <name|all>`
asks each named headset's helper (under `watch` or `fleet watch`; `all`: every Quest's helper listening beside a bench
page) to run the same check on its own headset, read only, or with `fix=true` the same fixes as `--fix` (the volume only
read). A headset alone compares no Wi-Fi network and no browser version. Its row goes to the relay and back to the cloud,
which prints the table as `bench.mjs preflight` does. Its row is named, in this order, by the helper's `--name`, the name
the cloud's tool put in the step (each headset's own, as `status` lists it), the fleet entry whose serial is this headset's,
and last the page's id. It is refused for a headset whose page runs a job (*a measuring job runs on this headset (job <id>):
preflight waits until it has ended (send it again then)*), by the cloud's tool and again by the helper, since a fix in the middle of a
measurement would change what it measures: the helper asks the relay which jobs run, takes a headset whose page asked or
worked in the last 15 s as busy, and treats a relay that cannot say as busy too (*the relay could not say whether a
measuring job runs on this headset ...: preflight waits*). With `fix=true` it asks again before each setting it changes and
stops there if a job has started meanwhile (*... stopped before dnd's fix*), saying what it had fixed before.

## A phone (SPEC 26)

A second helper beside the Quest's drives an Android phone's Chrome in bench mode: page jobs on a real phone, with the
phone's own statistics (no VrApi: `dumpsys battery`'s level and temperature and `dumpsys thermalservice`'s *Thermal
Status*, 0 to 6, every 5 s, on the phone's clock) attached to each ended job of its page as `phone`.

1. On the phone: developer options and USB debugging on, plugged in, this computer allowed. Install Chrome Beta and open it
   once: a separate browser keeps the relay's password and bench mode out of the everyday Chrome.
2. `node tools/bench/adb/adb.mjs check --phone --browser com.chrome.beta`: *Phone: <serial> (<model>)*, its battery,
   thermal status and whether it is awake.
3. In a second terminal beside the Quest's: `node tools/bench/adb/adb.mjs --watch --phone --browser com.chrome.beta`.

`--phone` takes the one ready device that is not a Quest (or `--serial`); a Quest beside it is ignored, and without
`--phone` the helper takes the Quest as before (a lone phone is still refused). `--browser` defaults to
`com.android.chrome` with `--phone` and `com.oculus.browser` without; the helper uses only that browser's DevTools
socket (Chrome and Chrome Beta share a socket name, so it asks the browser which package it is), never your everyday
Chrome's. The page opens at `<site>#dev=on&bench=on` (with
`benchxr=` only when `--xr` asks: AR on a phone is an experiment). The helper asks the relay for `kind=phone` jobs with
its own page's id (never the relay's guess), so `bench.mjs send ... --to adb --phone` reaches it and a Quest's job does
not. Its pictures are the bench page's only (DevTools' `Page.captureScreenshot`), never `screencap` or a capture
service, which would show notifications and other apps; `record` is refused (*not on a phone*). Awake: `dumpsys power`
every 30 s; asleep, the wake-up key and `wm dismiss-keyguard` (a lock with a PIN stays up: the helper cannot pass it);
no setting is changed. Keep it charging. `wireless --phone` remembers the phone's address under `phone` in the same file.

## Traces (SPEC 27)

`send trace --to adb [sec=10] [job=<id> step=<i>]` (or `--trace` on the cloud's `send` and `run`): the helper traces the
whole browser through its DevTools connection (`Tracing.start`, categories `devtools.timeline`, `v8`,
`disabled-by-default-devtools.timeline.frame`, `gpu`, `viz`, and since 1 December 2026, so what runs inside the Quest
Browser's `OnFrame` gets names, `xr`, `toplevel`, `mojom`, `disabled-by-default-mojom`, `ipc`, `input`, `base` and `blink`;
no `blink.user_timing`) for `sec` seconds (1 to 30), from
the moment the named page job's progress reaches `step` (connected to the page first, then polled every 500 ms; *the
job had not reached step n in 60 s* or *the job ended before step n* otherwise; the cloud's `--trace` puts a 25 s wait
before the traced step, so the helper takes the job in time). The events are reduced on this computer as they stream:
per thread its busy time, its script (counted once however nested) and its eight largest names by self time (a nested
event's time is not its parent's, so they add up to the busy time), the frames (animation frames on a page, the XR
frame provider's in an immersive session, `frame.kind` says which) with the main thread's busy share, its script share
and its script and busy time a frame (p95 by frame interval), GC, the GPU process's main thread and viz. Beside each
time the CPU (thread) time of the same events where the browser gives it (`tdur`, or `tts` at a begin and its end): a
name whose CPU time is far below its time was mostly waiting. A main thread's row also says what ran inside its largest
name by its whole time that is neither script nor a task's or message's wrapper (`in`: the 8 largest names inside it by
self time; show prints *Inside OnFrame (...)*). The main threads (and any thread blocked over 5 % of the stretch) also
say where they were blocked (`blocked`, since 1 December 2026: the owner, *look into the blocking calls*): each wait (a
blocking marker such as `ScopedBlockingCallWithBaseSyncPrimitives`, or any name at least 0.2 ms long with under 20 % of it
on the CPU) by its chain, the waiting name after its three nearest callers (*GLES2::ReadPixels >
CommandBufferProxyImpl::WaitForGetOffset > GpuChannel::WaitForGetOffsetInRange > ScopedBlockingCallWithBaseSyncPrimitives*),
with its ms, count, mean, longest, CPU and when in the page's frame (the offset from `OnFrame` or the frame event, and
whether before, during or after the page's script); show prints a *Blocked* table. A chain only joins names the table
could already send. Only Chromium's own event, process and thread names from a fixed list in `adb.mjs` are kept (any other is `other`);
arguments, addresses and strings never. Besides, so the list can be completed from a real trace (the owner, 1 December
2026), each thread's row names its 12 largest names outside the list by self time, only those safe to send: the shape
of a Chromium identifier (letters, digits, `: . _ -`, single spaces, 3 to 64 characters; no slash, scheme, 2-to-4-letter
ending such as `.com`, dotted number or run of 5 digits) and an event in a category the helper asks for, any other it carries one of Chromium's own
internal ones (a page's own marks and console labels are in `blink.user_timing` and `blink.console`, never accepted;
`blink` is recorded but never sends a name outside the list, SPEC 27.2);
the rest are only counted. Only that table (at most 64 KB) goes to the relay. The raw trace stays only with
`--keep-traces <dir>` (`<dir>/<job id>.trace.json`). A trace covers every tab: close other tabs first. A traced stretch
pays tracing's own cost: compare it with other traced stretches only.

## System traces (SPEC 38)

`send systrace --to adb --hs <name> [sec=10] [job=<id> step=<i>]` (or `--systrace` on the cloud's `send` and `run`: a
page job's measured step, as `--trace`, but with the 25 s wait put before the steps that lead into it, `open`, `seek`,
`wait` and the like, so the story reaches the measured stretch at the time it would untraced), the Quest's helper only (a
phone's refuses it). For plan row M5, which asks what else runs on the headset while a frame is slow. First run on a
Quest 3 on 9 December 2026 (18 traces; what it answered and changed: SPEC 38.7). A build may lack categories or the GPU's
files, and the step then says so in its notes or fails with a clear line (*this headset has no atrace that lists its
categories (not found, exit 127)*). atrace's and the shell's own words on a failure are printed on this computer's console
only, never sent: the record says a fixed word from the exit code.

`step=` counts from 0, as the page job's steps do in the record; the helper says each step both ways (*waiting for job <id>
to reach step 6 (step=5; at most 170 s, its time in the queue included)*), and `send systrace --to adb job=<id> step=<i>`
names the step before anything is captured (*step=5 is job <id>'s step 6 of 6: measure 10 s*). The helper waits for the
step as long as its own job's limit leaves after the capture (at most 900 s, at least 60 s where the limit allows it; about
3 minutes for a 10 s capture in the default 300 s), the page job's time in the queue included. `run --systrace` puts its
wait in after cutting the plan into jobs, so a plan of more than 20 pictures keeps the wait in the job with the measure.

Nothing is installed on the headset: only what Android gives. Armed first (so the capture starts within the half second
the helper polls the page job's progress): `atrace --list_categories` (the categories asked are `sched`, `freq`,
`thermal`, `memreclaim`, those the headset lists; `sched` is needed; no `gfx` since the first run), which of the GPU's
kgsl files exist (`/sys/class/kgsl/kgsl-3d0`: `gpubusy`, `gpu_busy_percentage`, `gpuclk`), the CPU clusters
(`cpufreq/policy*`), the heat and `ps -A -T` (which thread is whose). Then `atrace -t <sec> -b <buffer>` (1.2 MB a second,
4 to 16 MB a CPU: 12 MB for 10 s on a Quest 3; a buffer refused at once is asked again at 5 MB, said) with a small shell loop beside it that says its own pid, then reads the kgsl
files about every 100 ms against `/proc/uptime` (atrace's own clock: on the first run every 10 ms window had a sample) and
ends by itself 3 s after the capture; its own load (about 10 short `sleep` processes a second) shows as *adb shell* and is
said in the notes. An atrace that does not end by itself (cut by the timeout or an error, or the helper stopped meanwhile)
is followed by `atrace --async_stop` on the headset, its output thrown away there, so tracing and its buffer do not stay
on. After it, `ps -A -T` again (a thread that ended during the capture is still named from the listing before, where the
trace agrees with it, or by the task that made it) and the heat again. Its text is reduced on this computer as it streams, and only the reduction goes to
the relay.

atrace keeps no ring: a CPU whose buffer fills records nothing more (on the first run each CPU's 5 MB filled, the busiest
about 5 s into 10, and every figure after it was a ghost: threads shown running or runnable for seconds, frames over
20 ms by the dozen). The reduction keeps to the stretch in which every busy CPU recorded and says where it stopped (*CPU
3's trace buffer filled 5 s into the 10 s trace ...: every figure stops there*), with each CPU's events and the kinds of
event that fill the buffer; a busy CPU quiet at the end no longer than it had been quiet before is idle, not full, and
nothing is cut for it (said). It gives:

- per process and per thread: busy time, longest run, runs, time runnable but waiting for a CPU, the longest such wait,
  time blocked in D sleep;
- per 10 ms window (coarser when the record would pass 120 KB): the CPUs' busy share, each cluster's clock, the GPU's busy
  share (kgsl's own events, else `gpu_busy_percentage`, else the growth of `gpubusy`'s two counters) and clock;
- frames: the page renderer's `CrRendererMain` waking after 1.5 ms or more asleep (a guess from scheduling, said so); each
  frame over 20 ms with what ran in it: its own run and wait, the six threads that ran most on any CPU, `CrGpuMain`, the
  clocks, the GPU, direct reclaim. A gap over 20 ms counts as a long frame only when the renderer was running, runnable or
  in D sleep for most of it; one it slept through (an idle page, or one waiting on the GPU or the compositor) is counted
  apart (`frame.asleep`, the five longest in `gaps`);
- where threads slept in D (the kernel's function, no offsets), the hottest thermal zones by kind, the events the kernel
  lost.

Names come from fixed lists only (default deny): the browser and its renderer and GPU processes, `surfaceflinger`,
`system_server`, Meta's shell and compositor, the kernel, Android's and the Quest's own daemons and system packages on a
list, the hardware services by kind (`hal graphics.composer`), adb's shell (`adb shell`: the helper's own commands); any
other process of a system user is `system`, any other at all `app` (an app's user, a number from 10000, a name that looks
like the system's but is not on the list). Threads likewise: Chromium's, Android's and the kernel's names on a list
(digits as `#`), any other `other`. Userspace marks (`tracing_mark_write`) are never read except atrace's own clock marker, which gives the
headset's wall clock (`t0`, `t1`: the stretch the figures cover). The raw text stays only with `--keep-traces <dir>`
(`<dir>/<job id>.systrace.txt`, with the sampler's lines) and beside it the names behind the labels
(`<job id>.systrace-names.txt`: each label's processes as `ps` names them, the threads labelled `other` or `kernel`, the
thermal zones by name), so the fixed lists can grow by hand; both name every process and thread: never commit or share
them.

**The raw trace at the relay** (SPEC 40.1; the owner, 9 December 2026: "All, --fix too", and "q3u too"): after every system
trace, on every headset, the helper also sends the same raw text and names file to the relay, gzip-compressed, beside the
job's step, behind the password: *The raw system trace went to the relay (N MB compressed, its names beside it; kept 7
days; it names every process and thread and holds any text a program wrote into the trace): node tools/bench/bench.mjs
systrace-raw <id> --step <i> --out <folder>.* The helper packs the text as it streams, in batches of 64 KB, then says
*systrace: packing the raw trace*, *systrace: sending the names behind the labels* and *systrace: sending the raw trace*
as it goes (the names first, so a large trace that fails still leaves them at the relay). The relay takes at most 48 MB
compressed a trace (a 30 s trace at atrace's largest buffer is about 30 MB) and 4 MB of names, unpacks each once on
arrival and refuses one that is not whole gzip or unpacks to more than 1 GB of text (64 MB for names), keeps 512 MB of
them in all (64 MB on a relay without a notes folder, which holds them in memory; the oldest go first) and deletes each
after 7 days (a read after that is refused at once). These carry every process and thread name, by the owner's choice,
and any text a program wrote into the trace as a marker (`tracing_mark_write`: a URL, a file name, a page's own words; the
helper's reduction never reads them, the raw text keeps them); the Wi-Fi network's name, where a line holds it whole, is
sent as `<wifi>` (the kept file on this computer stays as it was). Whether the marker text may go to the relay is the
owner's to confirm (SPEC 40.4). The step's tables and `show` still name only what the fixed lists name. `node
tools/bench/bench.mjs systrace-raw <job id> [--step <i>] --out <folder>` fetches and unpacks them (`<id>-<i>.systrace.txt`,
`<id>-<i>.systrace-names.txt`) into a folder of your own, never the repository; it takes only a job id in the bench's own
form and stops, keeping nothing, at the relay's own text limits. A trace over the limit, a wrong password or an older
relay is said (an older relay once a run: *takes no raw system traces yet ...*), the step still done; `--keep-traces
<dir>` keeps the files on this computer as before, whether or not the relay took them. `bench.mjs show` prints the tables (processes, threads, the frames over 20 ms, a summary of the windows and the
windows around the three longest frames, each CPU's events, the kinds of event, the GPU's files read) and a line saying
whether the raw trace is at the relay, until when, or why not.
atrace's own cost (a few per cent of a CPU) is in the numbers: compare traced stretches with traced ones.

## Screen recording, an experiment (SPEC 29)

`send record --to adb [sec=8] [how=auto|screenrecord|metacam]`, the Quest's helper only. `metacam` asks Meta's capture
service (`START_CAPTURE`, `STOP_CAPTURE`: guesses) and takes the newest new file of `/sdcard/Oculus/VideoShots`;
`screenrecord` runs `screenrecord --time-limit <sec> /sdcard/Download/airportnetworks-bench.mp4`; `auto` tries
`screenrecord`, then `metacam`, and keeps the first file over 10 KB. The file is pulled with `adb pull` straight to disk;
after a pull that gave the video, `screenrecord`'s one file on the headset is deleted (a `metacam` file is left: that folder
also holds your own videos). The video stays on this computer, `<the temporary folder>/airportnetworks-bench/<job id>.mp4` (the helper prints
the path; it may show the room: delete it when done). With `ffmpeg` and `ffprobe` on the `PATH` the step also reports its
size and length, posts the middle frame as the job's next devshot and its mean brightness (`luma`); without them those
are null and said. The step's `out` lists every try (`tried`), so the owner's first run says which works.

## The ten-minute first try

On the computer, in the checkout, with the Quest on a USB data cable and developer mode on for it (Meta Horizon app:
Devices, Headset settings, Developer mode). First give the shell the relay's password, once, for every step below
(`check` asks the relay too: without it, it ends with *The relay wants its password* and exit 2):

- macOS, Linux: `export NOTES_TOKEN='<the relay's password>'`
- Windows PowerShell: `$env:NOTES_TOKEN='<the relay's password>'`

(`NOTES_RELAY` only if the relay is not the test site's own origin.)

1. `adb devices -l` lists one line ending `model:Quest_3 ...` with `device`. If it says `unauthorized`, put the headset
   on and allow USB debugging (tick *Always allow*). No line: another cable or port, developer mode on.
2. `node tools/bench/adb/adb.mjs check`: *Headset: <serial> (Quest_3)*, the battery, and *No bench page yet: ...*
   (Quest Browser closed, or not on the test site). Exit 3 with a plain sentence otherwise; do what it says.
3. `node tools/bench/adb/adb.mjs open`: *Opened https://stories.lab.lbi-netmed.com/#dev=on&bench=on&benchxr=ar in
   Quest Browser.* The headset's browser shows the test site with the bench bar.
4. `node tools/bench/adb/adb.mjs check` again: *Bench <id> is enter (no session), networks-v232.* If it says *held: the
   relay wants its password*, put the headset on, enter the relay's password in the menu once, take it off.
   *Quest Browser offers no DevTools socket*: the browser is not running; step 3 again.
5. `node tools/bench/adb/adb.mjs enter`: *Pressed Enter AR: the page is in AR (a trusted press).* If it says the browser
   may be asking a question, put the headset on, allow AR for the site once, and run `enter` again. If it says *the
   press did not reach the page* or the page could not start the session, write down the message: that is the
   SPEC's first open risk (section 12), and a person enters AR by hand meanwhile.
6. `node tools/bench/adb/adb.mjs stats --sec 20` while in AR: a table of fps, stale frames, levels, loads and temperature.
   *No VrApi lines*: the browser logs none on this system version (SPEC 12); everything else still works.
7. `node tools/bench/adb/adb.mjs shot`: a picture's path; open it (may be black for an immersive page).
8. `node tools/bench/adb/adb.mjs --watch` (the password from the start): *Keeping the headset awake*, the bench's
   phase, and *Pressed Enter AR ...* whenever the page loads. Leave it running; the cloud's `node tools/bench/bench.mjs
   status` lists the helper as seen.
9. From the cloud: `node tools/bench/bench.mjs send report`, then `run picking`: the watch prints *Frame statistics
   attached to job ...* a few seconds after each job ends. `node tools/bench/bench.mjs send devshot --to adb` asks the
   helper for a device screenshot.
10. Ctrl+C: *The headset may sleep again as it is set to.*

## Its test

`node tools/bench/adb/test.mjs [--tmp <folder>] [--only <round,round>]`: no headset (about ten minutes whole; `--only` runs
some of its rounds, `parse`, `find`, `open`, `watch`, `relayid`, `zoom`, `wireless`, `phone`, `traces`, `record`, `systrace`,
`care`, `fleet`, `fleetopen`, `hold`, `ready`, `setup`, `mirror`, `console`, `console2`, `rooms`, `cfglock`, `arfind`, `tty`, `password`, `relaypw`, `pwfile`, `kit`, so each run fits a
ten-minute command; always as `--only kit` or `--only console,rooms`: a round named without `--only`, or a name no round has, is
refused with the list of rounds, never taken as every round; the whole file no longer does: run it in two or three `--only` parts; its temporary folder is `--tmp`, else one in `TMPDIR`). A stand-in adb (`shim/adb.mjs`, behind an executable `adb`
the test writes into its temporary folder; on Windows it is given as `--adb shim/adb.mjs`), a headless Chromium with a
remote-debugging port in place of Quest Browser's DevTools, a stand-in relay and a stand-in bench page. It checks no
device, two devices, unauthorised, not a Quest, no adb; the battery read and a low one warned of; wireless on no Wi-Fi,
unauthorised over Wi-Fi, switched and remembered (no password in the file), one headset seen on the cable and over Wi-Fi,
`--serial` winning, the remembered address connected to with no cable, a headset restart (connection refused), watch
losing the headset and finding it again (jobs waiting, the forward set up again, a battery change logged), `wireless
off`; the address in single quotes; a trusted press and the session
(stand-in); no WebXR; a permission question that never resolves; a dialog box; the password question; watch: Enter
again after a reload, an adb job taken before any page is known (asked as `adb`, as the real relay requires), the helper's
own job (devshot, vrapi, vrapi onto another job, vrapi with `sec` and with no window), the page's id from the relay when
no page can be read, statistics of three line shapes with unreadable lines attached to a
page job and none to `adb: false`, all with the headset's clock five minutes ahead of the computer's; Ctrl+C putting the
awake setting back; an mDNS instance matched to a serial by its whole name; a page at device pixel ratio 2, pinch-zoomed with the button in view (pressed) and out of view (said,
not pressed); the password in no output, adb command or address. Quest Browser's own page zoom (not pinch) is not
tried: desktop Chromium has no stand-in for it. The shorter loop's rounds: a phone (`SHIM_DEVICES=phone` and `both`:
`--phone` finding it beside a Quest, the Quest without it, a lone phone still refused, `open` starting Chrome and
Chrome Beta, `kind=phone` asked with the page's own id, a Quest's job left alone, a devshot through DevTools and never
`screencap`, `record` refused, the wake-up and keyguard when asleep, the rows attached as `phone`); traces (the stand-in
page's frames with a mark of its own each: a table with `CrRendererMain` and animation frames, within 64 KB, the mark in
nothing sent; started on a fake job's progress; *ended before step n*; *had not reached step n in 60 s*, a real minute;
the raw trace only with `--keep-traces`; a stream of unlisted names, safe and not, reduced to the 12 largest sendable ones
a thread and the rest counted, none of the unsafe ones in the table; blocked waits by their chains of callers and when
in the frame, worked out by hand); the recording (`SHIM_RECORD=ok`, `none`, `empty`: `auto` falling back to
`screenrecord`, the file saved and its size read back, the device file deleted after a good pull and not after an empty
one, the still with `ffmpeg` and said without); several headsets (`SHIM_DEVICES=fleet`: two Quest 3 and two Quest 2, each with
its own stand-in DevTools listing only its page as Quest Browser's): `fleet add` on the cable (one, several and `--serial`,
a Quest 2 named as one, a name taken twice refused), `pair` (a wrong code refused and never printed, the TLS address by
mDNS), the names in the config beside the single headset's address, `list` (each row; one off the network and one
restarted, each a clear line and exit 3; a paired one whose port changed found again by mDNS and remembered; `--json`),
`shot` (four captures overlapping in time, a Quest 2's by `screencap`, the contact sheet), `lu` (a lost room connection),
`realign` (one, all, none refused), `reopen` (force-stop before the link, in single quotes, a trusted press, no other
headset touched; bad links refused), `forget`, `add --connect`, `watch` of two (each line marked, each asking the relay
with its name and own page's id, one dropping and coming back, Ctrl+C putting each headset's sleep back), and the single
headset's `wireless`, `check` and `wireless off` keeping the names. The system trace (SPEC 38, `systrace`): a made-up
atrace text (`shim/systrace.mjs`: two clusters, a renderer waking every 11.1 ms, one 50 ms frame while an app's thread
holds its CPU with a direct reclaim, a D sleep, lost events, an app's mark with a secret and a path) reduced to its
tables, nothing of the app or the mark in them; the names' rules (default deny: a numeric user, adb's shell, root's own
binary, packages that look like the system's); fixed lines in real kernels' formats (no tgid column, 4 to 6-letter flags, a
`<...>` comm, `R+`, `D|W` and `I`, `sched_waking` with `target_cpu`, `print` and `tracing_mark_write`, `kgsl_gpubusy`,
`gpu_frequency`, thermal without flags, lost events, a cut-off end, an empty trace), the blocked reason said after the wake
and never carried to a later D sleep, a wake stamped before the switch-out, a gap the renderer slept through counted apart;
the first real run's failure as fixed data (every CPU's buffer full, `makeFilled` in the shim: the figures cut where the
first busy CPU stopped, no ghost and no unknown thread, the names only in the names file); the sampler's script; no `ps`
and no clusters; then a job through the stand-in adb, armed first and started on a page job's step, atrace's arguments,
the sampler and `ps` before and after, the headset's clock from atrace's marker, the raw text and the names file only with
`--keep-traces`; a page job cancelled while the system trace waits; an atrace ending in an error (stopped afterwards with `--async_stop`); a job id of another shape left
alone; the minute's looks held while a job runs (`BENCH_ADB_LOOK_MS` shortens them for the test) and SIGHUP; a build
without atrace and a phone refused; the raw text and the names sent to the stand-in relay equal to the files
`--keep-traces` keeps, the compressor over its limit, and an older relay said once with the step still done (SPEC 40.1).
Fleet care (L5, `care`): the readers on Android 12's and 10's outputs (heat, Wi-Fi, storage, the app in front, the
override, a package), the numbers sent with no name, `check`'s lines and flags (hot by the thermal status alone, weak Wi-Fi, little storage, another
app in front, no override), a long `watch` over Wi-Fi (the override read back, the care numbers with each ask, a restart
by its new boot id with the override put on again, a new address found by its serial number in mDNS and remembered, its
jobs going on there, Ctrl+C read back), a Quest 2 without the override and a build that will not take it; the preflight
step from the cloud (SPEC 40.3: read only with nothing written and its row at the relay without the network's name, with
`fix=true` the fixes and no volume `--set`, refused while a page job runs, and its table). In `fleet`: the
list's care columns and flag lines, `preflight` (each column, Do Not Disturb on and the volume low, loud or muted among
fourteen problems and their lines, the volume readers on Android 12's and 10's outputs), `--fix` (each fix and its
read-back, Do Not Disturb only ever off, the volume only read, never the Wi-Fi, the browser or the guardian, five left), an
Android 10 build's fallbacks (`zen_mode 0`, `low_power 0`) with `--ssid`, a build whose volume cannot be read (a note),
`--json`, the table at the stand-in relay (no network's name, the fixes by key) and an older relay said, and a cut-off
`adb.json` left as it is. The headset overview (HO, SPEC 41): `open` refuses a screenshot and an open while the relay lists
a job running on the headset (nothing taken, the page not reloaded; the page's job just ended: refused without its id), the reopen after a closed bench page as before and
held after *switched off from the overview* until an `open` job, the hold kept in `adb.json` and a helper started again with
it (nothing opened, `held=1` from its first ask), a `--once` helper sending no `held=1`, the hold saved with the page's id
and a named helper started again with the page closed asking as that id (an `open` job for it ends the hold, the stand-in
relay as strict as the real one), a page of another id asked as with the hold following it (and a helper started again
after that asking as the new id), that page found off with no reason keeping the hold, the older number-only hold asking as
adb, or as the id the relay's list gives (by the helper's name, or the one headset it hears from) and saving it; `care` the new readings in `careQuery` and with each ask
(`bat`, `chg`, `vol`, `mute`, `look`, `dev`, `own=1` for a marked headset), `devWord`, no volume read while a job runs
(`systrace`); `fleet` `mark`. The event's tools (EV, SPEC 42), with a second stand-in site on another origin (a wwiznet-like
page whose AR button, WebXR answer and timing a query sets) and a stand-in scrcpy (`shim/scrcpy.mjs`): `fleetopen` (an
address on all, in place and in AR by a trusted press; the button rules: links, *Learn about AR*, stop and VR words, *Try AR
filters* and *Start AR tutorial* never pressed, *Enter AR mode* pressed, a cookie banner's link over the button not pressed,
a late button, `--press`; the session seen, refused, never answered, in VR, refused and the second press asking nothing
(`xr=denyonly`), DevTools' connection dropped after the press and the page found again (`&slowxr`); `--fresh`, a `#` change reloaded, an asleep
headset woken first, a busy bench page skipped, `--bench`, `--json`, `--stagger`, a helper from before the update said; the
hold put back after an open that opened nothing, kept and said after one that failed later); `hold` (a
laptop hold taken by a running helper, no reopen and no Enter, released when removed, an `open` job ending it, a helper
started with one); `setup` (scripted answers: two on the cable named, the venue's network joined with the password asked
once and found in no output, command line, `adb.json` or state; an Android 10 headset and one that refuses: by hand; a bad
name asked again; an unauthorised one waited for; a known one renamed, and a rename whose add fails keeping the old name; a
wrong password asked again at the next headset; the input ending at a question; a password given where none is used,
said); `ready` (each cell's colour in words,
`--fix --json` all green, an older page red, a headset down); `mirror` (each eye's crop and angle, a Quest 2's, both eyes, a
screen that reads as one eye shown whole, a first frame of another shape said, scrcpy missing, old or ending at once, a
kept pid that is now another program's);
`tty` (setup's questions on a real pseudo-terminal: no history, nothing echoed when typed ahead, Ctrl+C at the hidden
question; the Wi-Fi password from a file or the environment is in `setup`), `password` (the relay's password in no output,
adb command or address), `relaypw` (`fleet password`, `setup --relay-password` and the console's Relay password against a
stand-in of v331's Shared dialog and a stand-in relay that answers right, wrong and limit: a wrong word stopped at this computer
with no adb command; the password never read from a pipe; the Wi-Fi question; kept and accepted through the offered relay and
through a relay that asks; `--check`, `--forget`, `--replace`; refused on a headset (the rest stopped, their pages untouched),
limit, the relay not reached from the headsets or from this computer; `--relay` reopening a copy with `#relay=`; the cable
taken over Wi-Fi; the hidden question on a pseudo-terminal; setup on the cable, refused, wrong, the variable unused, its held
line; the relay's password changed (`--check` REFUSED, a plain run giving the new one); a kept word not checked; `--replace`
refused without this computer's check; two on the cable with no question; plain http, short and euro-sign passwords refused;
Ctrl+C and a dropped DevTools link while a page holds it; the console's field (`new-password`, made and taken out), its stop
rule and its refusals; then **the secrecy proof**: two passwords (one with quotes, a backslash, a dollar, a space, a per cent
sign and an accented letter) and the wrong one, each in eight forms, in no output, adb command line, adb's environment or
arguments (the stand-in hashes them at every call, `SHIM_SECRET_SHA`), address a page was given or a relay saw, message of the
pages, file under the run's folders or new in the temporary folder, the console's state or *What was done*), `pwfile` (the
passwords file, SPEC 42.13: parsing with labels, a BOM, CRLF, comments and the file of before; seven faults each said by line
and label with the line's text nowhere and adb never asked; the order `--password-file`, `FLEET_PASSWORD_FILE`, the home
folder's, `--no-password-file`; a git working tree refused, through a link too; the `chmod 600` line; preflight and ready taking
its `wifi`; setup asking nothing but the names, joining its network and giving the relay's password on the cable;
`--no-relay-password`; `fleet password` with it; the console's button sending no password; since its review (SPEC 42.14):
files never taken for the old one by mistake (misspelt labels, empty, a comment first, UTF-16), ready and `--check` going on
past a fault, a home folder that is a git tree, a broken default link, a folder others may change, a file of another user's,
an open network, a stale relay-password, the file of before in setup, password and the console, the file's relay over
`--site`'s; the secrecy proof with four words in the files, each in eight forms plus its first six characters, its random end
and both cases, looked for inside adb's variables, arguments and `shell -T`'s input too and in the console page's text and
posts, and every passwords file's bytes, modification and change times and its folder's listing unchanged after every run), `watchpw` (`fleet watch`'s
relay password, SPEC 42.16: `NOTES_TOKEN` first, the file's taken, asked at a terminal and the file made 600, a wrong one asked
again, three wrong, the file's refused and its line replaced byte for byte, no terminal, a git tree, another relay's file, the
relay not reached, and the password only in the helper's environment), `arfind` (the AR button's rules page by page: links,
language switches, faded boxes, shadow roots, frames, `--press`, take-away words such as *Remove AR*, the bench words
`bench=1` and a bare `bench`), `console` (the token traded for a cookie, 404, 421, 403, 415, 400, the headers, the state, a headset that drops off keeping
none of its readings and an action on it FAILED, presets in `console.json`, a second console refused, Ctrl+C removing the
lock, the token in one line only, a helper that left its own word as it started not said), `console2` (the page in a browser: Open from a row asked first and done in AR on that
headset alone, two actions at once refused with 409, a screenshot shown, the bar's buttons off with nothing ticked, Enter AR
from the bar on a page opened by hand, Mirror's arguments, a page loaded before the console *watched since*, Reopen asked per
headset and done in 2D, NOT REACHED and a FAILED action in red, the last action's line following it to FAILED), `rooms` (`--room` refused for another site, a code not of
letters, `--defaults` alone and the bench page; four headsets into one room with `--defaults`, the other `#` words kept,
`fresh` taken out of each address once joined; a page that is not this app's said at once; the relay's no such room, its password and a page held in bench mode each said before AR with nothing pressed; the console's API
refusing a room where it does not belong; its Open of a bench address the bench page, with Press refused; the page's Room box for this app's addresses alone, a bad code said before
asking, the question naming the room, both rows *lined up* in green, **NOT in NOR** with *no such room*, Reopen's question
naming the room) and `cfglock` (nine processes writing `adb.json` at once
losing nothing, a dead writer's lock taken over by two at once, a lock kept fresh: nothing written, said; the console's lock
where no hard link can be made).
Everything only the Quest or a phone can show stays untested.
