# The headset bench's adb helper

For the owner's computer (Windows, macOS or Linux; Node 22, no packages). Bench mode works without it: the page and
the relay are enough, and a person enters AR once by hand. With the helper, the headset also gets Enter AR pressed again
after every page load (a new shell version among them), its own frame statistics (the `VrApi` log lines) attached to each
bench job, device screenshots, and is kept awake. The design is `tools/bench/SPEC.md`, section 9.

```
node tools/bench/adb/adb.mjs [check|wake|open|enter|stats|shot|watch|wireless [off]] [options]
```

| Command | Does |
| --- | --- |
| `check` (the default) | finds the headset, its battery (level, charging or not, temperature), the browser's DevTools, the bench page's phase, and the relay's bench |
| `wake` | keeps the headset awake until Ctrl+C, then puts that back |
| `open` | opens `<site>#dev=on&bench=on&benchxr=ar` in Quest Browser |
| `enter` | presses the page's `#benchEnter` once with a real input event and says what happened |
| `stats` | reads the `VrApi` lines for `--sec` seconds (default 30) and prints one Markdown table |
| `shot` | a device screenshot (the capture service, else `screencap`), saved to `--out` or the temporary folder |
| `watch` (or `--watch`) | all of it until Ctrl+C: awake, open, Enter after every load, the relay's `to: 'adb'` jobs, statistics onto every bench job; reconnects by itself when the headset drops |
| `wireless` | with the headset on the cable: switches its adb to Wi-Fi and remembers the address, so the cable can go (below) |
| `wireless off` | forgets the address, `adb usb` when the headset is reachable, `adb disconnect` |

Options: `--site <url>` (default the test place, `https://stories.lab.lbi-netmed.com/`), `--relay <url>` (default
`NOTES_RELAY`, else the site's origin), `--serial <s>`, `--adb <path>` (adb itself; a `.mjs` file is run with Node, as
the test's stand-in is), `--xr ar|vr`, `--no-awake`, `--once`, `--sec <n>`, `--out <file>`, `--press-gap <s>` (default
15), `--port <n>` (`wireless`: the headset's adb port on Wi-Fi, default 5555). The relay's password comes from `NOTES_TOKEN` only, and is never printed, logged, written or put in an address.

Exit: 0 fine, 1 an error or usage, 2 the relay refused, 3 no headset (none, several, not allowed, no adb), 4 not entered.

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
the rest carries on; none changes a stored setting.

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

`node tools/bench/adb/test.mjs [--tmp <folder>]`: no headset. A stand-in adb (`shim/adb.mjs`, behind an executable `adb`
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
awake setting back; a page at device pixel ratio 2, pinch-zoomed with the button in view (pressed) and out of view (said,
not pressed); the password in no output, adb command or address. Quest Browser's own page zoom (not pinch) is not
tried: desktop Chromium has no stand-in for it. Everything only the Quest can show stays untested.
