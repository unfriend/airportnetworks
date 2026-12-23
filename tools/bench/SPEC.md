# The headset bench (`HOST.bench`, `bench.js`, v232; `extras/bench/bench.js` since section 46)

The owner, 28 November 2026: a way for the cloud session to test things on the real Quest 3 by itself. "We just put the
Quest into some mode, and then it accepts commands from you or from some JSON file from the relay so you can test
whatever you just need", built "with and without adb"; "my headset is set to 4 hours anyway and the sensor is covered".
So the owner opens the test site, enters AR once by hand and sets the headset down; it stays awake for hours unworn.

This file is the design: the decisions, the JSON, the endpoints, the split between the two builders. Builder ONE builds
the app's module, the relay's part, the cloud's tool, probes, plans and docs; builder TWO builds `tools/bench/adb/`
only. Everything builder TWO needs from builder ONE is fixed here (sections 4, 5, 8, 9); a change to those sections
after both have started is agreed in the main conversation first. Sections 21 to 30 (30 November 2026) add eight
features (overlay, A/B, replay, budgets, a phone, traces, the test list, screen recording) with four builders of their
own: section 21 has their names, split and rules. Section 32 (December 2026) takes the headset into a shared room of the
bench's own (R1: builder A the relay and the cloud, builder B the page).

## 1. Decisions, with reasons

1. **Only committed code runs on the headset** (but for script jobs, below). A job is JSON: a list of steps from a fixed
   list of commands (section 5). A `probe` step names a script file in the repository (`bench/probes/<name>.js`), loaded
   from the page's own origin; no other step carries script text, and a probe never turns a job's arguments into code (no `eval`, `Function`,
   `HOST.cur.peek` of an argument). Why: the relay's password is shared by every device of the owner's; with it alone
   nobody should be able to run code of their own on a headset in the owner's home. **The one exception** (the owner,
   28 November 2026: "can also be uncommitted code if that makes things faster"): a `script` step carries its own code,
   and runs only on a relay started with a second switch, `--bench-scripts` (section 14). **The second exception**
   (30 November 2026): an overlay serves uncommitted files of a story package, only on a relay started with
   `--bench-overlay`, only to a page holding that overlay's secret token (section 22).
2. **The test relay only.** The relay's bench is off unless started with `--bench`, needs the relay's password (section
   4.1), and a page takes jobs only while bench mode is on at that device in developer mode. Never on the main site:
   the main site's relay never gets `--bench`, and the page refuses bench mode on the host `stories.lbi-netmed.com`
   (`BENCH_DENY`), whatever the relay says. Why: the main site is the public one, and a room there must never meet a
   headset that someone else drives.
3. **adb is an extra.** Bench mode works with nothing but the page and the relay: the owner enters AR once by hand.
   The adb helper (section 9) adds pressing Enter AR again after a reload, the headset's own frame statistics, and
   device screenshots. Why: the owner's computer is not always on, and the cloud must not depend on it.
4. **The page asks by HTTP long poll, not the room connection.** `GET /api/bench/next` held up to 20 s. Why: bench
   mode refuses shared rooms, so there is no socket to ride on; plain HTTP is what the notebook's run logs already use
   (`relayFind`, the password as a Bearer header), it survives the relay restarting on every push to `dev` (v251: given
   a deadline on every request and a watchdog, docs/agents/shell.md "The loop never goes deaf"), and the
   cloud's tool and the adb helper use the same endpoints with `fetch` and no packages. Each ask is also the page's
   heartbeat (last seen).
5. **No room key, no `FORMAT` change, nothing in `state()`.** Bench mode is this device's own, like developer mode
   and the performance run. A job that would change what a room sends is impossible because bench mode is refused in
   a room (section 3).
6. **Reuse, do not copy.** Segments are measured by `extras/perfrun/perfrun.js`'s own recorder (section 6), pictures read back as
   the developer notebook reads them (`notes.js` `grabXR`), pretend rays go through the controllers three.js already
   owns (section 7). The bench adds no second measuring or picture path.
7. **Pictures are read back, not rendered again.** The eye picture is the left eye's viewport of the XR layer's
   framebuffer, read right after the story's frame (the notebook's way, v148), not a second render into a target:
   no extra render pass, no camera of the shell's or three.js's touched, and so the rule "the headset's eyes are the
   shell's" holds untouched. It is never the passthrough camera: the page cannot read it, and in AR the picture's
   background is black where the room would be.

## 2. Files

| File | Owner | What |
| --- | --- | --- |
| `extras/bench/bench.js` | ONE | the module, a developer tool of the extras' slot since the developer tools as folders (the modularity and code review, plan row MR, row 10, step 6; section 46): `extra.json` `dev`, `global: "bench"`, `needs` 377, listed in `extras/index.json` with its fingerprint, loaded on demand by `HOST.mods.load('bench')`, which asks `HOST.extras.tool('bench')`. Until then `bench.js` at the app's root, stamped in `MODS_FP`, in `sw.js` `SHELL`, the relay's `APP_FILES`, the shell's fingerprint and `--watch`'s shell files; its file moved byte for byte |
| `index.html`, `shared.js`, `extras/perfrun/perfrun.js`, `extras/notebook/notes.js`, `sw.js` | ONE | hooks only (sections 3, 6, 7) |
| `bench/probes/<name>.js`, `bench/plans/<name>.json` | ONE | served by the site (section 10) |
| `relay/server.mjs`, `relay/api/bench.mjs` (the endpoints since the relay by family, plan row MR, row 14), `relay/bench.mjs`, `relay/test.mjs`, `relay/README.md` | ONE | section 4 |
| `tools/bench/bench.mjs`, `tools/bench/test.mjs` | ONE | section 8; the page and relay test |
| `tools/bench/adb/` (`adb.mjs`, `fleet.mjs` since L3, `test.mjs`, `shim/`, `README.md`) | TWO | section 9; several headsets by name, section 36 |
| `tools/bench/SPEC.md` | this design | ONE adds what it learns while building, below section 12 |
| docs (`docs/agents/shell.md` a section *The headset bench*, `testing.md`, `layout.md`, `AGENTS.md` at most two lines, `README.txt`), `whatsnew.json`, `version.json`, `whatsnew/` | ONE | release `networks-v232` |

Names: the module `HOST.bench`; `localStorage` keys `benchOn`, `benchId`, `benchXr`, `benchPlan`, `benchBorrow`,
`benchSig`, `benchJob` (v240: `benchWant`, `benchAuto`, section 18; step 1c: `benchLong`, section 34); the relay's store
folder `.bench/` beside `.logs/`.

## 3. Bench mode in the app

**Switching on.** Only with developer mode on (`HOST.dev.on()`): the menu's Debug tab row *Bench mode: on/off* (under
*Performance run*), a card on the Experiments set in developer mode (*Headset bench*, beside the performance run's
two), or the address `#bench=on` (with `#dev=on` before it in one link: `#dev=on&bench=on`). Options in the address:
`benchxr=ar|vr` (what `#benchEnter` asks for; default `ar`), `benchplan=<name>|none` (the plan run after an update,
default `dev`). On, it is kept (`benchOn` = `{ until }`, twelve hours from switching on) so a reload keeps it.
**Switching off:** the same row and card, the page's bar button `#benchOff`, `#bench=off`, developer mode going off,
and the twelve hours passing. Off ends a running job (`failed`, `why: 'bench mode was switched off'`), puts borrowed
settings back and stops asking the relay.

**The headset's id.** `benchId`: eight characters `[a-z0-9]`, made once per device, shown on the bar and the line, sent
as `hs` with every ask. Not a secret and not personal; it tells two headsets apart.

**States** (`HOST.bench.state().phase`) and what the person sees. On a page: a bar fixed at the top, `#benchBar`, one
line and the button *Switch off* (`#benchOff`); while a session is wanted, a card `#benchCard` with the big button
`#benchEnter`. In a headset: one line drawn by `shared.js` as the performance run's read-out is (`OV.benchHud`, same
size and place, 26 degrees under the gaze), its text changed only between steps; and a Debug-tab row.

| `phase` | When | Line |
| --- | --- | --- |
| `off` | bench mode off | nothing |
| `held` | on but cannot listen: `why` one of `in a shared room`, `main site`, `developer mode is off`, `no relay`, `the relay has no bench`, `the relay wants its password` | *Bench mode is on but waiting: `<why>`. Switch off: menu, Debug.* |
| `idle` | listening | *Bench mode is on (`<hs>`): the cloud may run tests here. Switch off: menu, Debug, Bench mode.* |
| `busy` | a job runs | *Bench: `<label>`, step 2 of 5 (`<cmd>`). Switch off: menu, Debug.* |
| `enter` | jobs wait that need a session and there is none | page: card *Bench mode is waiting for the headset view* with `#benchEnter` (*Enter AR* or *Enter VR*) |
| `lost` | the relay did not answer three asks in a row | *Bench: the relay does not answer; trying again.* (asks every 30 s) |

Pressing `#benchEnter` does what the start page's Enter AR (or VR) does, inside the press (`HOST.bare` or the
story's own button, as the performance run's card does). Each press is counted in `state().press = { n, trusted, at,
err }` (`trusted` the event's `isTrusted`, `err` the session request's rejection message): the adb helper reads it.

**Refusals.** Bench mode never runs in a shared room. Since v239 (section 17) it leaves one: as it comes on (from the
address or the Debug tab) and whenever the page is found in a room, with the room's own leave (not on purpose: the room
kept on the device is not marked left), and while it is on the page joins no room by itself. `held` with `in a shared
room` is left only as the fallback for the moment before leaving; joining a room while a job runs fails the job (`why:
'a shared room was joined'`) and the room is left as the job ends; the room is never told anything. The performance run and the bench never run
at once: a job refuses while `HOST.perfRun.on()` (`error: 'the performance run is on'`), and the bench does not ask
for jobs while it runs; the other way, `extras/perfrun/perfrun.js`'s `start()` (and a run waiting on its card for a session) refuses
while `HOST.bench.hold()`, with the shell's notice *The performance run waits while a bench job runs*.

**Holds while a job runs** (`HOST.bench.hold()`, true only while `busy`), beside the performance run's in
`index.html`: no slideshow stop, no Repeat (`HOST.ended`), no live swap or reload (`HOST.live` `quiet()`,
`HOST.reloadIfUpdated`, the relay's `--watch`), sound quiet through `HOST.audio`'s `muted()` unless the job says
`sound: true` (never stored). `HOST.perf`'s `meas()` is true while busy. Between jobs nothing is held.

**Across stories and reloads.** The module is the shell's (`HOST.quietly`), so a story change or swap keeps it and its
timers; jobs open stories themselves. The job running is kept in `benchJob` (`{ id, step, at }`); after a reload (a
crash, a new shell) the bench posts that job's result as `failed`, `why: 'the page reloaded during step <n>'`, puts
borrowed settings back (section 6.3), and listens again.

**Updates.** Package updates and new story files are taken by `HOST.live` as ever, between jobs. A new shell version:
while idle, the bench takes `HOST.live`'s question itself (`HOST.live.reload('bench')`, the place kept); the page
reloads, the session ends, bench mode is still on, and the page shows `#benchEnter`. Without adb the bench then says
`phase: 'enter'` in its report and waits for a person; jobs whose `need` is `page` or `any` run meanwhile. With the
adb helper the button is pressed for it (section 9).

**The plan after an update.** `HOST.live.sig()` (new, `index.html`): `{ shell: HOST.shell.id, pk: <fingerprint over
the package index's fingerprints as last read> }`. When it differs from `benchSig` and the bench has been idle for
20 s with nothing queued for it, the bench fetches `bench/plans/<benchPlan>.json` and posts it as a job
(`from: 'auto'`, `why: 'update: <shell n or the packages changed>'`), then writes `benchSig`. The relay hands it back
like any job. A plan with `page` steps (section 5.3) is posted as two jobs: its `page` part (`need: 'page'`) at once,
its main part as written. `benchplan=none` turns this off. (v240, section 18: after a change to packages only, a short
plan of the changed stories; at most one automatic plan a headset; none while a cloud job waits; cut at four stories.)
(Step 1c, section 34: after a new shell the short run, `bench/plans/after.json`, instead; `<benchPlan>.json` whole only
after 15 quiet minutes, one part at a time, at most once a shell.) What the relay answered to the last automatic plan
(`{ at, status, err }`: a 507 or 429 among them) is the report's `auto`, so the cloud's `status` and `show` see it.

## 4. The relay (`--bench`)

**4.1 On and off.** `node relay/server.mjs ... --bench`. Refused at start (a plain message, exit 1) without a password
(`COLLAB_TOKEN` or `--token`) unless the relay listens only on a loopback address (the tests), and without one behind
`--proxy` even on loopback (a reverse proxy in front makes it public). With no password, a request carrying an `Origin`
that is not the relay's own (or an `--origin`) is refused 403, so no web page of another origin can use the bench
through the API's `Access-Control-Allow-Origin: *`. Kept beside the notes
(the notebook must be on: `--bench` with `--no-notes` is refused): `<notes>/.bench/` in a folder, `.notes/.bench/` in
R2, with the stores of `relay/notes.mjs`'s style (`benchFolderStore`, `benchR2Store` in `relay/bench.mjs`, parsing and
limits there, routes in `relay/api/bench.mjs` as `benchApi`). `/api/ping` adds `bench: true` and `benchScripts: true|false`. Without `--bench` every
`/api/bench` path answers 404 `{ error: 'this relay has no bench' }`. Everything is behind the password (the API's
`authOk`, as every endpoint but `/api/health`); CORS as the rest of the API.

**4.2 Endpoints.** JSON in and out unless said; `no-store`. `hs` is `^[a-z0-9]{8}$`; a job id is the notes' id pattern
(`NOTE_ID`, `20261128-142233-ab3x`).

| Method, path | Who | Body or query | Answer |
| --- | --- | --- | --- |
| `GET /api/bench` | cloud, helper | | `{ now, headsets: [{ hs, seen, ago, phase, why, xr, job, adb: { seen, ago } \| null, report }], queued, running, scripts }` (a headset is listed for 10 minutes after it was last seen; `scripts`: `--bench-scripts` is on) |
| `POST /api/bench/hello` | page | `{ hs, report }` (report at most 32 KB) | `{ ok, now }`; sent at start, on every phase change, after each job and every 60 s |
| `GET /api/bench/next?hs=&xr=vr\|ar\|&wait=20&boot=` | page | `xr` empty: no session; `boot` (step 1c, 34.3) when the page was loaded, ms on the headset's clock | 200 `{ job }` (state now `running`, `hs` set, `boot` kept) or 204 after `wait` seconds (at most 25) with nothing; a job is handed only when its `need` is met and its `hs` (if any) matches; a job of this headset's it no longer runs is failed as lost first (34.3) |
| `GET /api/bench/next?role=adb&hs=&wait=20` | adb helper | `hs` the page's id, or `adb` (or none) before the helper has read it | 200 `{ job }` of `to: 'adb'` (as `adb`: only jobs with no `hs`), or 204; also marks the helper seen |
| `POST /api/bench/jobs` | cloud, page (auto plan) | a job (section 5), at most 64 KB (a script step's code counted) | 201 `{ id }`; 400 `{ error }` naming the first bad field (also a script step in a job `from: 'auto'`); 403 a script step without `--bench-scripts`; 507 when 1000 jobs are kept and none has ended; 429 when 50 are queued |
| `GET /api/bench/jobs?state=&limit=50` | cloud | | `{ jobs: [summary] }`, newest first (a script step's code only as `scripts: [{ i, bytes, sha }]`) |
| `GET /api/bench/jobs/<id>` | cloud, helper | | the whole record (section 5.4), a script step's code with it |
| `POST /api/bench/jobs/<id>/progress` | page, helper | `{ hs, step, of, note }` | `{ ok, cancel }`: `cancel: true` when the job was cancelled; also the job's heartbeat |
| `POST /api/bench/jobs/<id>/result` | page, helper | `{ hs, ok, why, t0, t1, steps, report }` at most 1 MB | `{ ok }`; 409 when the job is not `running` for that `hs` |
| `POST /api/bench/jobs/<id>/pic?n=1` | page | `image/jpeg`, at most 1 MB, n 1 to 20 | `{ ok, n }` |
| `GET /api/bench/jobs/<id>/pic/<n>` | cloud | | the JPEG (`nosniff`) |
| `POST /api/bench/jobs/<id>/adb` | adb helper | `{ vrapi, notes }` at most 512 KB (section 9.5) | `{ ok }`; kept as the job's `adb` field, replacing an earlier one |
| `POST /api/bench/jobs/<id>/devshot?n=1` | adb helper | `image/png` or `image/jpeg`, at most 4 MB, n 1 to 5 | `{ ok, n }` |
| `GET /api/bench/jobs/<id>/devshot/<n>` | cloud | | the image |
| `POST /api/bench/jobs/<id>/back` | page | `{ hs }` | `{ ok }`: a job just taken and not begun, queued again while the page reloads onto the served shell (v240, section 18); 409 otherwise |
| `POST /api/bench/jobs/<id>/cancel` | cloud | | `{ ok, state }`; a queued job becomes `cancelled` at once, a running one when the page next asks (`progress` or `next`) |
| `POST /api/bench/jobs/<id>/delete` | cloud | | `{ ok }`, its pictures with it |
| `POST /api/bench/rooms` | page | `{ hs, version, avoid }` | 201 `{ code, version, bench, expire, life }`: a bench room for this page (section 32.1, R1); 403 through a main-site host, 429 past 4 alive |
| `POST /api/bench/jobs/<id>/systrace/<i>/raw` (or `/names`) | adb helper | `application/gzip`, at most 48 MB (names 4 MB), while the adb job runs and `<i>` is its `systrace` step | `{ ok, bytes, days: 7 }`; 404, 409, 413, 415, 400 (section 40.1) |
| `GET /api/bench/jobs/<id>/systrace/<i>/raw` (or `/names`) | cloud | | the gzip as sent, kept 7 days (section 40.1) |
| `GET /api/bench/preflight` | cloud | | `{ now, rows }`: the newest preflight row of each headset, 14 days (section 40.2) |
| `POST /api/bench/preflight` | owner's computer, adb helper | `{ rows }`, at most 64 KB, 1 to 32 rows (section 40.2) | `{ ok, rows, kept }`; 400 naming the first bad field |

**Keeping and limits.** An ended job (`done`, `failed`, `cancelled`, `expired`) is deleted with its pictures 14 days
after it ended (the 5 s sweep). A new job that would make 1001 deletes the oldest ended job first; a picture or device
screenshot that would take the jobs past 1 GB (pictures, device screenshots, results' and helper lines' JSON) deletes
the oldest ended jobs first, and is refused 507 only when the queued and running ones alone fill it. Since v312 the relay takes
bench job posts one at a time from the prune to the add (`BENCH_Q`, `benchOne` in `relay/api/bench.mjs`), so two posts at the same
moment both get a place instead of one being refused 507 on a full store. In memory: at most
32 headsets and 32 helper ids (the one heard from longest ago makes room; any not heard from in ten minutes is dropped
by the sweep), and at most 16 long polls held at once (another `next` is answered after one look, as `wait=0`).

**4.3 Job states** (`state`): `queued` → `running` → `done` | `failed` | `cancelled` | `expired`. `expired`: queued
longer than its `ttl` (default 900 s, at most 24 h), or running longer than its `limit` plus 60 s with no progress
(`why: 'no word from the headset'`). A relay restart keeps every job (they are in the store); a `running` job's result
is still taken after a restart. (Step 1c, 34.3: one whose result was lost meanwhile is `failed` with `lost: true` as its
page asks again.) The queue is the stored jobs in `queued`, oldest first; since v240 the cloud's before any `from: 'auto'` (section 18). A headset (`hs` and its
last report) and the helper's last ask live in memory only.

**4.4 What a log line may say.** `bench job <id> queued <n> steps`, `bench job <id> taken by <hs>`, `bench job <id>
<state> <ms>`, `bench job <id> deleted (old)`, `bench job <id> handed back by <hs>` (v240), `bench <hs> listening` (once on the first ask after ten minutes away). Never a step's fields (a script's code among them), a result, a
report, a picture's size beyond bytes, a URL with its query, or the password; the `scrub` of URLs as now.

## 5. Jobs and results

**5.1 A job** (what is posted; the relay adds the rest of 5.4):

```json
{ "v": 1, "label": "cdk5 explore picking", "to": "page", "need": "xr", "hs": "",
  "with": { "auto": false, "occl": "off" }, "sound": false, "limit": 600, "ttl": 900, "adb": true,
  "steps": [ { "cmd": "open", "story": "cdk5" }, { "cmd": "explore", "tab": 0 },
             { "cmd": "rays", "preset": "sweep", "sec": 20, "measure": true }, { "cmd": "pic" } ] }
```

`label` at most 80 characters; `to` `page` (default) or `adb`; `need` `xr` (a session, VR or AR), `ar`, `vr`, `page`
(no session needed; also runs in one) or `any` (default for `report`-only jobs; else `xr`); `hs` empty for any
headset; `with` settings borrowed for the whole job (6.3); `limit` seconds the whole job may take (default 300, at most
3600); `adb` false asks the helper not to attach its lines; `from` `cloud` (default) or `auto`; `why` at most 120
characters; `view` `fixed` (default), `near`, `inside` (section 16, v238) or `asis` (section 15, v233); `expect` (v240, section 18)
`{ <story>: <package fingerprint prefix> }`. At most 200 steps. Unknown fields: 400. A job takes at most 20
pictures (the page fails a 21st `pic` step: *no picture: at most 20 a job*).

**5.2 The commands** (a step: `{ cmd, ...fields }`; every step may have `label`). A step's out is at most 64 KB.

| `cmd` | Fields | Does | `out` |
| --- | --- | --- | --- |
| `report` | | reads the facts | the report (5.5) |
| `renew` | | bench mode's end twelve hours from now (no reload; kept as a switch-on keeps it; HO, 41.4) | `{ until, was }` |
| `benchoff` | | bench mode off once the job's result is posted, why *switched off from the overview*; a job's last step only (HO, 41.4) | `{ off: true }` |
| `open` | `story` (a key), or `scene` and `src` (`examples` default, or `relay`) | opens it as the performance run does (`HOST.start`, the studio at `#studio&scenes=<examples>&scene=<name>`), waits until loaded (90 s story, 75 s scene) | `{ key, load, build, was }` (perfrun's load figures) |
| `seek` | `chapter` (index from 0) or `t` (story seconds); `play` (default false) | `APP.seek`, settle 1 s | `{ mode, chapter, t, playing }` |
| `play`, `pause` | | `APP` as the shell's own buttons | `{ t, playing }` |
| `explore` | `tab` (index or the tab's `data-tab` id, optional) | `APP.enterExplore`, then `showTab` | `{ tabs, tab }` |
| `set` | `name`, `value` (6.3 table) | borrows one setting until the job ends | `{ name, was, now }` |
| `measure` | `sec` (1 to 600), `name` | a segment of the recorder (section 6) | a segment (6.2) |
| `rays` | `hand` 0 or 1 (default 1), `preset` (`sweep`, `circle`, `still`) or `path`, `sec`, `press` (list of `{ at, down }`), `measure` (bool), `world` (bool, v268: the path in three.js's reference space, not the head's), `grip` (list of `{ at, down }`, v270: the hand's grip, as `press`), `axes` (list of `{ at, x, y }`, each -1 to 1, at most 600, v270: the hand's stick from `at` on, up is `y` -1) | pretend controller rays (section 7); with `grip` and `axes` a carried scene or panel steered by its sticks (v270) | `{ frames, hovers, pressed }` (and `gripped`, the grips pressed) and, measured, the segment |
| `pic` | `w` (320 to 1280, default 960), `q` (0.5 to 0.92, default 0.8) | the left eye's picture (section 1.7), posted as `pic?n=` | `{ n, w, h, bytes }` or `err` |
| `probe` | `name` (`^[a-z][a-z0-9-]{0,31}$`), `args` (JSON, at most 8 KB) | runs `bench/probes/<name>.js` (section 10) | what the probe returns, at most 64 KB |
| `script` | `code` (text: the body of an async function `(api, args)`), `args` (JSON, at most 8 KB), `limit` (seconds, 1 to 3600, optional) | runs the code as a probe runs (section 14); only on a relay with `--bench-scripts` | what the code returns, at most 64 KB |
| `wait` | `sec` (0 to 600), or `until` `quiet` (`!HOST.busy`, 60 s at most) | waits | `{ waited }` |
| `reload` | | `HOST.live.reload('bench')`: ends the session; last step only (R1: the relay refuses it elsewhere, and `run` cuts a plan after one in the middle, section 32.5) | none (the result is posted before) |
| `peer`, `room` | `do` and its fields (section 32.4) | a bench room on the headset and its second member in the page (R1); only by hand, `need: 'ar'`, `view: 'asis'` | section 32.4 |
| `view` | `mode` (`fixed`, `near`, `inside`) | the job's view from here on, placed afresh as `open` places it (section 16, v238); needs a session | `{ view }` |
| `ctl` | `key`, `value` | a built story's explore control by its key, as a press on its chip (section 16, v238); explore mode only | `{ scene, key, was, now }` |
| `edit` | `do` (`on`, `off`, `undo`, `idle`, `point`, `select`, `cycle`, `cubes`, `move`, `size`, `panel`), `sec`, `measure` (bool), `hand`, `n` | the studio's editing with a pretend hand, through the studio's own input (section 19, v241); the studio only, needs a session | `on`/`off`: `{ was, edit }`; `undo`: `{ undo: [before, after], id, back }`; the others the `rays` out plus `{ id, kind, name, sel, tab, reached, far, changed, ... }` and, measured, the segment |

`to: 'adb'` jobs have their own commands (section 9.4): `devshot` (`n`), `enter`, `open`, `vrapi` (`from` and `to`, or
neither and `sec`, the last `sec` seconds, 30 by default, v238; and `job`: the id of the job the statistics go onto).

**5.3 A plan** is a file `bench/plans/<name>.json`: a job without `hs`, plus optional `page` (steps for no session),
and optional `others` and `skip` (section 49: the steps every story it does not name gets, and the stories left out; no
job's fields: the relay drops both from a job that carries them).
`tools/bench/bench.mjs run <name|file>` posts it as a job. Builder ONE ships `bench/plans/dev.json` (every story
opened, one chapter measured 10 s (chapter 1, the second; crowds, which has one, chapter 0), explore mode with pretend
rays swept 10 s measured, one picture; the studio's `bliss-xp` 10 s; about 15 minutes; 23 pictures since v237, so `run`
posts it as two jobs, v233) and `bench/plans/picking.json` (cdk5 and the exposome in explore mode, rays swept 20 s
measured: the explore-picking fault of v231); v238 adds `bench/plans/near.json`, every story's explore from the fixed view, near and
inside (section 16); v241 adds `bench/plans/studio-edit.json`, the studio's editing (section 19), and five editing steps at
the end of `dev.json`'s bliss-xp.

**5.4 The record** (`GET /api/bench/jobs/<id>`): the job plus `{ id, state, why, at, taken, ended, hs, progress: { step,
of, note, at }, result, pics: [{ n, bytes }], adb, devshots: [{ n, bytes, type }] }`. A summary: `{ id, label, state,
why, at, ended, hs, steps, ok }`. The `result` posted by the page:

```json
{ "hs": "k3v9q2ma", "ok": true, "why": "", "t0": 1795850000123, "t1": 1795850042000,
  "report": { "...": "5.5, at the start" },
  "steps": [ { "i": 0, "cmd": "open", "ok": true, "t0": 1795850000130, "t1": 1795850006400, "out": { "key": "cdk5", "load": 5900 } },
             { "i": 2, "cmd": "rays", "ok": false, "t0": 0, "t1": 0, "err": "needs a headset session" } ] }
```

`t0`, `t1` are the headset's `Date.now()` (ms): the adb helper reads logcat on the same clock. A step that fails ends
the job (`ok: false`, `why` its error) unless it has `soft: true`. Errors are plain sentences: `needs a headset session`,
`no such story: <key>`, `no such probe`, `the probe threw: <message>`, `the script threw: <message>`, `the script does
not compile: <message>`, `scripts are off at this relay (it was not started with --bench-scripts)`, `no picture: <why>`, `timed out after <n> s`,
`cancelled`, `the performance run is on`, `a shared room was joined`.

**5.5 The report**: `{ release (HOST.shell's, networks-vN), served (version.json's), shell: { n, id }, packages: { <key>:
fp } (the index's), loaded: { <key>: fp } (HOST.fp), device, model, browser, ua (200 chars), xr ('', 'vr', 'ar'),
visibility, hz, hzList, eyeW, eyeH, fbScale, fov, battery ('87', '87+' charging), settings (perfrun's info().settings
plus labels, cards, free, subs, walk, sharp, occlSmooth), story (HOST.curKey), mode ('story', 'explore', 'stories'),
chapter, t, playing, phase, press, mods (HOST.mods.loaded()), errs (count since the last report), boot (R1, section 32.3:
the ms on the headset's clock when the page was loaded), until (HO, 41.4: when bench mode switches itself off, ms on the
headset's clock; 0 while off), endsIn (HO review: the ms until then as the hello was made, 0 while off; not `left`, the
room left), depth (HO, 41.2:
`null` without `occlusion.js`, `{ s: 'noar' }` outside AR, `{ s: 'granted', n, ago }` while depth is on (n the depth frames
with a valid view so far, occlusion's `valid`; ago the ms since the last depth frame, in ms, where occlusion's own log line
says seconds), else `{ s: 'less' }` or `{ s: 'none' }`; read from `HOST.occlusion.state()` alone, which starts and pauses
nothing) }`. Built from
`extras/perfrun/perfrun.js`'s `info()` (exposed, section 6) and the bench's own reads.

## 6. Measuring, and borrowed settings

**6.1 The recorder.** `extras/perfrun/perfrun.js` exposes `HOST.perfRun.rec`: `{ open(kind, story, key), close(why) → segment,
on() , info(), errors(on) → { list } }`, the same `segOpen`, `segClose`, `info`, and the v231 error catching it uses,
able to record while no run is on: its `frame()` measures while `R.on` or a recorder segment is open. A bench segment
is not sent as a run log event and not kept in `perfRun`; `close` returns it. The error catching runs while a bench
job runs and its distinct messages (`cleanMsg`, at most 60) go into the job's `measure` steps' `errlist`.

**6.2 A segment** is perfrun's (`{ kind: 'bench', story, key, why, dur, n, mean, p50, p95, p99, max, miss, stall, long,
hz, calls, tri, js, heap, q, q0, qch, errs }`) plus what the log lacks today, read at the segment's end unless said:
`lines`, `pts` (mean a story frame: `HOST.perf`'s `last()` gains `lines` from `renderer.info.render.lines`; `pts` is
there), `tex` and `geo` (`renderer.info.memory.textures`, `.geometries`), `prog` (`renderer.info.programs.length`), and
`errlist` `[{ n, lvl, msg }]`.

**6.3 Borrowed settings.** The headset settings are the device's; a job borrows them. `with` (whole job) and `set`
(from that step to the job's end) take:

| name | values | through |
| --- | --- | --- |
| `occl` | `off`, `depth`, `room`, `both` (occlusion's modes) | `HOST.occlusion.set` (`xrOccl`) |
| `occlSmooth` | bool | `HOST.occlusion.setSmooth` (`xrOcclSmooth`) |
| `auto` | bool | `HOST.xr.setAuto` (`xrAuto`) |
| `hz` | 30 to 240 | `HOST.xr.setHz` (`xrHz`) |
| `fps` | bool | `HOST.xr.setFps` (`xrFps`) |
| `labels`, `cards` | the label modes | `HOST.xr.setLabels`, `setCards` (the own look) |
| `free`, `subs`, `sfx` | bool | `HOST.xr.setFree`, `setSubsDevice`, `setSfx` |
| `walk` | bool | `HOST.xr.setWalk` (`xrWalk`) |
| `sharp` | the sharp text modes | `HOST.xr.setSharp` |
| `scale`, `fov` | as the setters take | `HOST.xr.setScale`, `setFov` (next session) |
| `body` | bool | `HOST.xr.setBody` (`xrBody`) |

Before the first change the raw `localStorage` values of every key the job will touch are written to `benchBorrow`
(`{ job, at, raw: { key: value or null } }`), then the setter is called. At the job's end, on a failure, a cancel or a
switch-off, the raw values are written back, the setters called again with the old values, and `benchBorrow` removed.
On every boot, before anything else of the bench, a `benchBorrow` left by a crash or reload is put back the same way
(and said in the next result's `why`). Builder ONE confirms each setter's key from the code; a setting not in the
table is refused (`error: 'not a setting the bench may borrow: <name>'`). Never in a room (the bench is not in one).
The value `own` (v234) is this device's own value from before the job borrowed it (`benchBorrow.old`), or the value now
when nothing was borrowed yet: a plan's one stretch with the owner's own occlusion is `set occl own`, measured, then
`set occl off`.

**6.4 The fair settings (v234).** The owner, 28 November 2026: "maybe we also need to switch off the occlusion to get
consistent results". The shipped plans (`bench/plans/quick.json`, `dev.json`, `picking.json`) borrow, through `with`:

| name | value | why |
| --- | --- | --- |
| `occl` | `off` | occlusion's depth is the real desk and room in front of the lenses, so what it hides, and its cost, follows how the headset lies |
| `auto` | `false` | the automatic quality steps foveation, the view's scale and the refresh rate (90 to 72 Hz first) by itself, from the frames it has just seen |
| `hz` | `120` | the rate asked for (the highest the session lists at or below it); with the automatic quality off nothing lowers it |
| `fps` | `false` | the frame-rate read-out is a draw of its own in the eye picture, on when the owner watches |
| `fov` | `story` | the story's own fixed foveation (0.5), not a value chosen by hand on the Debug tab |

Not borrowed: `scale` (the resolution applies only from the next session, so borrowing it would change nothing measured
and could reach a later session; the report's `fbScale` says what the session was made with), `sharp`, the look, `walk`
(the fixed view stops the travel), `body` (VR only, drawn looking down) and `occlSmooth` (nothing with occlusion off):
none changes by itself. `bench.mjs send` and `script` give a job that needs a session (`need` `xr`, `ar` or `vr`, given or
the relay's default) the same `with` unless `--with` gives a value (it wins) or says `asis` (none of them, only what it
names). Every job a plan is cut into, its page part too, carries the plan's `with` (`run --dry` prints it). The result's
report still shows the device's own settings (it is read before the job borrows); everything is put back as 6.3 says.
`dev.json` and `quick.json` keep one short stretch with the owner's own occlusion (airports, 5 s, named *occlusion on*).
Every segment records `occl` and `auto` as it ran; `show` marks one with occlusion other than `off` or the automatic
quality on *NOT COMPARABLE* and names them under the table.

## 7. Pretend rays: the seam

**What stories read** (read before deciding): every story's controller is `GL.renderer.xr.getController(i)` (three.js's
`Group`, `tools/engine/e5_xr.js` `xrController`, every story since December 2026; the studio likewise). A ray is
read from that group's `matrix` (`xrPoint`: `c.o.setFromMatrixPosition(g.matrix)`, `c.d ... transformDirection(g.matrix)`),
only while `c.src` is set and `g.visible`. `c.src` comes from the group's `connected` event (or `HOST.inputs` in
`xrAdopt`); presses come from the group's `selectstart` and `selectend` events, the grip from `squeezestart` and
`squeezeend`. three.js r128 writes the group's `matrix` (and `visible`) each XR frame in `WebXRController.update`,
before it calls the animation loop's callback. `tools/smoke.mjs`'s pretend headset writes `c.g.matrix` from inside
the story (`HOST.cur.peek`); the bench must not touch story code.

**The seam** (`index.html`, `makeRenderer`'s `setAnimationLoop` wrapper, the only change): before calling the
wrapped frame, `if (HOST.bench && HOST.bench.pre) HOST.bench.pre(t, fr)` (try, never in the way). While a `rays` step
runs, `pre` does for its hand, every frame after three.js's update and before the story's frame:

- the pose at this frame's time from the path, in the room's frame: the head's pose at the step's start (the session's
  viewer pose from `fr.getViewerPose(HOST.renderer.xr.getReferenceSpace())`) times the path's local pose (so a path is
  written relative to where the headset lies, as the tests' seats are);
- writes it into the group: `position`, `quaternion` (scale 1), `matrix.compose(...)`, `matrixWorld` copied (the group is
  a child of the scene, whose world is the room's), `visible = true`;
- at the step's start dispatches `{ type: 'connected', data: SRC }` on the group (after `disconnected` for the real
  source there, if any), where `SRC = { handedness: 'right'|'left', targetRayMode: 'tracked-pointer', profiles:
  ['bench'], gamepad: { buttons: six { pressed, touched, value }, axes: [0, 0, 0, 0] }, bench: true }`; a `press` at its
  time dispatches `selectstart` then, at `down: false`, `selectend` with `data: SRC`; a `grip` (v241 for the studio's
  editing, a step's field since v270) `squeezestart` and `squeezeend` likewise (button 1; one button event a frame, the
  earlier first); an `axes` entry sets the stick (`axes[2]`, `axes[3]`) from its `at` on, all four back to 0 at the end;
- at the step's end (also on a throw, a cancel or the session's end): `disconnected` with `SRC`, then `connected` again
  for the real source at that index in `HOST.session.inputSources` if there is one, and `pre` does nothing again.

The real controllers (lying unused) stay on the other hand. Nothing of the story changes, the shell's menu and its
`HOST.collab.ray` wrap see the same ray, and the seam is idle (one property read) when no `rays` step runs. Presets
(relative to the head, 0.25 m right, 0.3 m down, 0.2 m forward): `sweep` yaw -40 to 40 degrees and pitch -20 to 15
degrees, a slow raster of four rows over `sec`; `circle` a 15-degree cone once every 4 s; `still` straight ahead.
`path`: at most 600 points `{ at (s), p: [x, y, z], q: [x, y, z, w] }` or `{ at, p, look: [x, y, z] }`, eased linearly.
`out.hovers`: how many frames the story's ray hit something, read after the story's frame from whether its dot was
visible (`HOST.cur.peek('XR.ctrls[0].dot.visible')` and `[1]`: two fixed expressions, no job text; the built stories
and the studio have them, a hand-written story without them gives `hovers: null`); with no story, on the shell's own
Stories screen (v268), how many frames that hand's ray was on a card or its header (`HOST.home.hovered(hand)`).
Needs a session (`needs a headset session` otherwise). The pretend hand also takes the shell's calibration marks (v295,
`room calibrate`, 32.10): pointing straight down at a spot on the floor, its trigger is a mark as a hand's is.

## 8. The cloud's tool (`tools/bench/bench.mjs`)

Node 22, no packages; `NOTES_RELAY` (default the test place) and `NOTES_TOKEN` as `tools/notes/notes.mjs` takes them
(the password never printed, written or put in an address). Commands:

- `status`: the headsets (id, seen ago, phase, why, session, story, release, battery) and the helper (seen ago) as a
  Markdown table; exit 3 with *No headset is listening: put bench mode on at the headset (developer mode, Debug tab).*
  when none was seen in the last 60 s. Since L3 (36.4) a *name* column: the name of the adb helper beside each page, which `--hs` also takes.
- `send <cmd> [key=value ...] [--need xr] [--with occl=off,auto=false|asis] [--hs id] [--wait 300] [--no-wait]`: one step
  as a job; values parsed as JSON where they parse, else strings. A job that needs a session borrows the fair settings
  (6.4) unless `--with` gives a value or says `asis`; `script` likewise. Waits for the result (polling the record every
  2 s) and prints it.
- `run <plan name|file.json> [--view fixed|asis] [--wait s] [--dry]`: a plan (a name reads `bench/plans/<name>.json`
  from the checkout). A script step in a plan may say `"file": "<path>"` (beside the plan, or absolute) instead of
  `code`: the tool reads it in; with `"call": "<function>"` beside it, for a file that only declares its function
  (`whole-step.js`, as in `bench/plans/dive3-fall.json`), the call with `(api, args)` is put after it. A plan asking for more than 20 pictures (a job's most) goes as several jobs, cut only
  before an `open` step, labelled *(k of n)*, posted and waited for in order (v233), each with the plan's `with`;
  `--dry` prints the jobs it would post (and what each borrows) and posts nothing. (R1, section 32.5) A `reload` in the
  middle cuts a plan too, and the job after it is held until the one before is done and its headset, reloaded, asks
  again (`--hold <s>`, 300 by default; no `--no-wait`); a plan with `room` or `peer` steps is cut only there, and is
  refused through a main-site address.
  (7 December 2026) A job holds at most 200 steps too (the relay's `MAX_STEPS`, 5.1): `cutPlan` and `splitPics`
  (`tools/bench/cmd/lib.mjs`, the number imported from `relay/bench.mjs`) start a new job before an `open` when the
  next stretch would pass 20 pictures or 200 steps; a stretch between two opens of more than 200 steps cannot be cut and
  is an error naming it (*steps 2 to 420 of the plan (from its open of drawlab, no open between) are 419 steps: a job
  takes at most 200 ...*: put an open in, as `bench/plans/drawlab.json` now does), as is a part of a room plan of more
  than 200 steps. **Checked before sending**: `planJobs` makes the exact bodies `run` posts (the page part, each part
  with its *(k of n)* label, a label over 80 characters cut), and `refusal` runs the relay's own `parseJob` on the JSON
  `call()` sends and checks its size (64 KB); one refused ends the command, in `--dry` too and before the first post:
  *The relay would refuse job 2 of 3: steps[5].sec: 1 to 600. Nothing was posted.* (exit 1). `postJob` checks every
  job the same way before it asks the relay anything (`send`, `script`, `whole`, `ab`, `budget`, `replay`, the trace
  job of `--trace`), and `whole`, `ab` and `budget` check all their jobs in `--dry` and before the first post. **The
  queue**: the relay keeps at most 50 jobs waiting (`MAX_QUEUED`, 429 past it), so `run`, `whole` and `budget`, when they
  post two or more jobs at once (`run`: those before its first held part), read the queue first (not in `--dry`) and post
  none when they do not fit: *The relay's queue holds 49 waiting jobs, at most 50: these 2 jobs do not fit. Nothing was
  posted.* (exit 1), never half a plan. Nothing orders a plan's parts against other jobs: another session's job or a
  release's short run may go between two of them. Not checked locally: a script step without `--bench-scripts` (the
  relay's 403). The page's own cut of an automatic plan (section 18) has no step cap; `test-tool.mjs` reads its
  `splitPics` and `shortSteps` out of `bench.js` and holds `after.json` and `dev.json` (whole, and as each story's short
  run) to the relay's check, so a shipped automatic plan that a page would cut into a refused job fails the test. Importing
  `relay/bench.mjs` makes no folder and starts no timer. Before this, `--dry` never ran the relay's check, and the
  drawlab plan was refused twice after it had waited for the headset (its label, then its 420 steps).
- `--view fixed|asis` on `send`, `script` and `run`: the job's `view` (section 15); `show` prints the view in one line
  (*View: fixed (the headset lay at 0.45 m, pitch -70, roll 35 degrees; the scene 1.35 m away, bearing 13, elevation
  -8.5 degrees, scale 0.5; its frame 0 m away ...)*) and marks every segment measured without the fixed view *AS IS*,
  with a line under the table naming them; v234: *placed once it lay still (after n s)* or *placed while it STILL
  MOVED*, a segment the head left by more than 2 cm or 2 degrees *MOVED*, and one with occlusion or the automatic
  quality on *NOT COMPARABLE* (6.4), each with its line under the table.
- `script <file.js> [--args '<json>'] [--open <story>] [--need xr|page|any] [--limit s]`: one job, an `open` step
  first when `--open` says, then the file as a `script` step (section 14); waits and prints as `run` does. `--limit` is
  the script step's own; the job's limit is at least 300 s and leaves room for it. Exit 2 with *This relay runs no
  scripts* when the relay was not started with `--bench-scripts` (asked before sending, and on a 403).
- `jobs [--state s]` (a script step as its code's length and hash), `show <id> [--md out.md] [--json]`: a job's steps
  as a table (cmd, ok, seconds, the main figures; a script's out as a probe's, its code's length and hash above);
  `measure` and measured `rays` steps as perfrun's segment table plus `lines`, `pts`, `tex`, `geo`, `prog`; the
  helper's `vrapi` summary when there is one; errors.
- `pic <id> [n] [--out dir|file]`, `devshot <id> [n] [--out dir|file]`: saves the images (default the system's temporary
  folder) and prints their paths. (v238) An `--out` with an extension is a file: its extension becomes the image's own
  (said on stderr when it was another), a second image numbered `-2` and so on before it.
- `cancel <id>`.
- `delete <id> [<id> ...]`, or `delete --state done,failed,cancelled,expired` (ended states only): the jobs and their
  pictures, gone for good. The relay also deletes ended jobs itself (section 4.2, "Keeping and limits").
- `whole <key ...|all> [--cap s]` and `whole --read <id ...> [--against <ids>]` (30 November 2026): each story played
  whole from its first second and measured in 5 s slices by a script step, read back as one table (section 20).
- `send <cmd> ... --to adb`: one step for the adb helper (`devshot n=1`, `enter`, `open`, `vrapi [sec=30 | from= to=]
  [job=]`); exit 3 with *The adb helper is not listening* when the helper has not asked in the last minute.
- (v238) Without `--wait`, `send`, `script` and `run` wait as long as the relay may keep each job: its `ttl` queued, then
  its `limit` and the minute past it (4.3), not 600 s. `--view` takes `fixed`, `near`, `inside` or `asis`. `status`
  shows a helper that asks as `adb` beside the headset when one headset is listed (*(as adb)*), and the page's release
  with what the site serves when they differ (*networks-v234 (the site serves networks-v236: not reloaded yet)*).
  (v244) The page's report carries `servedShell`, the site's `version.json` shell id: when it is the shell the page runs,
  the release shown is the site's own name (`version.json`'s `version`), as that shell's number is the last release that
  changed the shell (a page on networks-v243 whose shell last changed at v241 was shown as not reloaded).

Exits: 0 done, 1 a job failed or a usage error, 2 the relay refused (401, 404 *this relay has no bench*, a script on a
relay without `--bench-scripts`), 3 no
headset listening (checked before sending, and again when a wait times out with the job still queued).

## 9. The adb helper (`tools/bench/adb/`, builder TWO)

Runs on the owner's computer (Windows, macOS, Linux), Node 22, no packages; `adb` on the `PATH` or `--adb <path>`.
`node tools/bench/adb/adb.mjs [--site https://stories.lab.lbi-netmed.com/] [--relay <url>] [--serial <s>] [--no-awake]
[--watch] [--once]`; `NOTES_RELAY` and `NOTES_TOKEN` as the cloud's tool (the relay defaults to the site's origin).

**9.1 What it reads.** From adb: `adb devices -l` (finds the headset: a model of `Quest`; more than one asks for
`--serial`), `adb shell cat /proc/net/unix` (the DevTools socket: `@chrome_devtools_remote` or a name ending
`_devtools_remote` of the browser's process), `adb logcat -v epoch` filtered to the tag `VrApi`. From the page, over
DevTools (`adb forward tcp:<free port> localabstract:<socket>`, then `http://127.0.0.1:<port>/json/list`, the page whose
URL begins with `--site`, its WebSocket): `Runtime.evaluate` of exactly `HOST.bench && HOST.bench.state()` (returned by
value) and of `EXPR_RECT` in `adb.mjs`: `#benchEnter`'s `getBoundingClientRect()` with `innerWidth`, `innerHeight`,
`devicePixelRatio` and `visualViewport`'s `scale`, `offsetLeft`, `offsetTop`, `width`, `height`, as one JSON string (or
null with no button). Nothing else is evaluated in the page. (`fleet`, section 36, has three fixed expressions of its own, `EXPR_LU`, `EXPR_REALIGN` and
`EXPR_AR` in `fleet.mjs`.)

`HOST.bench.state()` (fixed for builder TWO): `{ on, phase, why, hs, xr, want ('ar'|'vr'), job: { id, step, of } | null,
press: { n, trusted, at, err }, rel (HOST.shell's release), url, now (the headset's Date.now()) }`.

**9.2 The address it opens.** `<site>#dev=on&bench=on&benchxr=ar` (the site with no hash of its own, so never a room's
`#s=`) with `adb shell am start -a android.intent.action.VIEW -d '<address>' com.oculus.browser`: at its start when no
page of the site is open, and again when an `open` job asks. Since v239, when a page of the site is already open the
helper reloads that page at the address through DevTools instead (the address replaced, then `location.reload()`): an
`am start` to an address that differs only after the `#` is a move within the same page, which the app never reads
after its load, so nothing changed (the owner's v238 run: `open` came back done twice and the page stayed in its room).
The step's `out` is `{ url, how }`, `how` `reloaded` or `started`; `bench.mjs` prints it as the helper's, not as a
page's open. The page needs the relay's password already kept in that browser (`relayTokens`): the
helper never gives the page a password; a page `held` with `why` *the relay wants its password* is reported plainly
(*Put the headset on once and enter the relay's password in the menu.*).

**9.3 Pressing Enter AR.** Whenever the page's `phase` is `enter` (after every page load, a new shell's reload among
them): the button's rectangle's centre, then DevTools `Input.dispatchMouseEvent` `mousePressed` and `mouseReleased`
(button left, clickCount 1, CSS pixels), at most once in 15 s. A centre outside the visible part of the page (the
visual viewport) is never pressed: *The Enter button is out of view* (with the pinch zoom, when there is one). Pinch-
zoomed, the presses take the layout's place and the visual viewport's in turn (desktop Chromium takes the first; Quest
Browser unknown). Quest Browser's own page zoom cannot be seen from the page: a press that does not reach the page
says it may be that, and to set it back to 100 %. Then `state().press` tells what happened: `n` grown and
`xr` set within 10 s, done; `err` set, reported with the message; `n` grown, no `err` and no session after 10 s:
*The browser may be asking a question on the headset (to allow AR for this site). Put it on and allow it once.*;
`n` not grown, *the press did not reach the page*. A JavaScript dialog (`Page.javascriptDialogOpening`) is reported
and never answered.

**9.4 Its own jobs** (`to: 'adb'`, taken with `GET /api/bench/next?role=adb&hs=<hs>`, `hs=adb` until the helper has
read the page's id, so a job for no headset in particular, an `open` among them, is taken with no page; a refusal other
than 401 or 404 waits 10 s, not a minute; answered with `progress` and
`result` as the page's are): `devshot` (`n` 1 to 5: `adb shell am startservice -n
com.oculus.metacam/.capture.CaptureService -a TAKE_SCREENSHOT`, the newest file of `/sdcard/Oculus/Screenshots` pulled,
else `adb exec-out screencap -p`; posted to `devshot?n=`; `out: { how }`); `enter` (9.3 once now); `open` (9.2);
`vrapi` (`from`, `to` ms on the headset's clock: the lines of that window posted as 9.5 onto the job named by `job`,
else onto this adb job's own record; `out: { onto, n, all, notes }`); `trace` (27), `record` (29), since 9 December
2026, `systrace` (38) and, since 16 December 2026, `sleep` (45). A device screenshot may show the owner's room through passthrough: taken only when a job asks, kept
only on the test relay. Since L5 each ask also carries the helper's fleet care numbers (39.4).

**9.5 The headset's frame statistics.** The helper keeps the last 30 minutes of `VrApi` lines (logcat on the headset's
clock, `-v epoch`: the same clock as the page's `Date.now()`). The computer's clock may differ by seconds or minutes:
the helper takes the headset's from `state().now` over a round trip under a second (else from the newest `VrApi`
lines' times as they come, else none) and compares a job's `t0`, `t1` and the lines only with that (`hNow()`); an
unreadable line is stamped on it as it comes. Each `GET /api/bench/jobs?state=done` (every 5 s in
watch mode) gives the jobs ended since it last looked; for each of its headset's (`hs`) with `adb` not false and no
`adb` field yet, it posts `POST /api/bench/jobs/<id>/adb`:

```json
{ "vrapi": { "from": 1795850000123, "to": 1795850042000, "n": 42, "per": [
    { "i": 2, "t0": 0, "t1": 0, "fps": 71.8, "fpsMin": 60, "stale": 3, "cpuLvl": 4, "gpuLvl": 4, "cpuPct": 0.41, "gpuPct": 0.88, "tempC": 36.5 } ],
  "all": { "fps": 71.2, "fpsMin": 54, "stale": 9, "cpuLvl": 4, "gpuLvl": 4, "cpuPct": 0.43, "gpuPct": 0.86, "tempC": 36.8, "freeMB": 1500 },
  "rows": [[1795850001000, 72, 0, 4, 4, 0.41, 0.88, 36.5]], "cols": ["t", "fps", "stale", "cpuLvl", "gpuLvl", "cpuPct", "gpuPct", "tempC"] },
  "notes": "parsed 42 VrApi lines; 0 unreadable" }
```

`per`: one entry for each step (its `t0`, `t1` from the result); `rows` at most 3600. A line it cannot read is counted,
never sent. No `VrApi` lines in the window: `{ vrapi: null, notes: 'no VrApi lines in the job's seconds' }`.

**9.6 Awake.** Unless `--no-awake`: `adb shell am broadcast -a com.oculus.vrpowermanager.prox_close` at the start and
`adb shell am broadcast -a com.oculus.vrpowermanager.automation_disable` on exit (Ctrl+C, `SIGTERM`, an error); it changes
no stored setting. Until L5 it was sent again every 5 minutes unread; since L5 (39.1) it is read back every minute from
`dumpsys vrpowermanager`, sent again when it no longer reads `CLOSE` and after a restart (the kernel's boot id), and every 5
minutes unread only on a build that does not report it.

**9.7 Its test** (`tools/bench/adb/test.mjs`, no headset): a shim `adb` (`tools/bench/adb/shim/adb.mjs` with
`adb.cmd` and an executable `adb` beside it) answering `devices -l`, `shell cat /proc/net/unix`, `forward`,
`shell am start` (navigating the stand-in browser by DevTools), `shell am broadcast` (logged), `logcat -v epoch` (canned
`VrApi` lines stamped with the present time, one a second), `exec-out screencap -p` (a small PNG); a local headless
Chromium (Playwright's, `--remote-debugging-port`) standing in for Quest Browser's DevTools, its page the app served by
a relay started on a free port with `--static . --bench --token <random>`; checks: it finds the headset, opens the
address, presses `#benchEnter` with a trusted event (`press.trusted`; headless has no WebXR, so `press.err` is
expected and reported as such), attaches `vrapi` to a job a fake page posted (by HTTP, as the page would), posts a
devshot, and puts the awake broadcast back on exit. Every real-device behaviour stays untested (section 12). Since L3 its rounds run alone with `--only <round,round>`, and a round `fleet` with the shim's `SHIM_DEVICES=fleet`
(36.6); since 9 December 2026 the rounds `systrace` (38.6) and `care` (39.6).

## 10. Probes and plans: where they live

`bench/` at the app root (not under `tools/`, which the relay does not serve and must not start serving): `bench/probes/
<name>.js`, `bench/plans/<name>.json`. The relay serves them as an app folder (`APP_DIRS` and `APP_DEEP` gain `bench`).
`sw.js` passes `bench/` through to the network uncached (`no-store`, as `version.json` and `whatsnew/`); they are not in
`SHELL`. GitHub Pages serves them too; harmless, since the main site's relay has no bench.

**A probe** is a file that calls `HOST.bench.probe('<name>', async (api, args) => { ...; return { ... }; })`; the
bench loads it fresh (`?t=`) as a `<script>` from its own origin under `HOST.quietly`, once a page, and refuses a name
that is not the file's. `api`: `{ args (a copy), story () → HOST.curKey, app () → { mode, t, playing, chapter } , peek
(expr) → HOST.cur.peek(expr) (fixed strings in the probe only), frames (n) → Promise, wait (ms), until (fn, ms), measure
(sec) → segment, renderer () → { info } (read only), log (text) (into the step's out, at most 50 lines) }`. A probe
returns plain JSON (at most 64 KB) within the job's limit; a throw fails the step. Builder ONE ships
`bench/probes/picks.js` (the explore pick cache's size and refills for cdk5 and the exposome: `peek` of fixed
expressions) and `bench/probes/scene.js` (the scene's object, mesh and material counts).

**The takes probe** (v304, `bench/probes/takes.js`; takes: `docs/agents/shell.md`, "Takes: record and play"): plays a
synthetic take, `bench/takes/walk.json` (written by `tools/takes/make.mjs`, `--check`; 20 s of a figure standing 1 m left
of and 0.6 m ahead of where the head was as the scene was placed, swaying, looking about, its hands circling), in the story
on show through `HOST.takes.inject` (this device only, nothing written; `extras/takes/takes.js` loaded by the probe if it has not come),
from the story's moment as it starts. It needs a headset session in story mode, the story playing (a plan's `open`, then
`seek` with `play`). `args`: `{ sec, takes, rec }` (`sec` 1 to 10, 5; `takes` 1 to 4 copies side by side, 0.8 m apart, 1;
`rec` true). Its segments, in order: `before` (no take), `during` (once every copy's figure shows), `seek` (the first 2 s
after a seek 2 s back while they play: every figure planted and warmed again, one a frame; read its `max` and `miss`),
`after` (no take again: `before` and `after` together are the baseline, so the story's own drift over the probe is not
counted as the takes'), and `rec` (a take recorded without a voice with the live mirror drawn, the recording headset's
cost; dropped after; only in developer mode, else `recWhy`). It returns `{ story, xr, sec, count, shown, playing, t, take,
before, during, seek, after, rec, recWhy, diff, recDiff, set, fig, frame, want, off, show, act }`: each segment's `n`,
`mean`, `p50`, `p95`, `max`, `miss`, `calls`, `tri`, `js`, `diff` and `recDiff` against the baseline (the figures' cost a
frame: one draw for the bodies and one for their glows, `set.calls`, and one for their signs), the draw set's stats, the
first figure (`head` in the world, `d` from the viewer, `shown`, `hidden`, `power`), the story's frame (`o`, the floor
under it, and `yaw`), `want` (the take's head at that moment carried by that frame) and `off`, the distance between the
two (0.02 m at most expected). Not in it: a voice and its panner, and the parse of a real take's file (a worker's). A
difference under about 1 ms from one probe is within the story's own variation: repeat it, or an `ab` job. Its plan, by
hand only: `bench/plans/takes.json` (hello at 5 s with one take and lbi's chapter 2 with four, played, each probed
5 s; `node tools/bench/bench.mjs run takes`).

**The plans** (`bench/plans/`): `dev` (every story: a chapter measured, explore with rays measured, a picture; the
studio's bliss-xp), `quick` (airports and cdk5) and `picking` (cdk5 and the exposome's rays and picks); since step 1c
`after`, the short run a new shell posts (every story opened, explore measured 5 s, four pictures; section 34). Each borrows the
fair settings through `with` (6.4); `dev` and `quick` measure once with the owner's own occlusion (*occlusion on*).
(v236) Explore mode's steady state is measured after `wait` 8 s: its values ease for about 4 s after `explore` (the
exposome's pick cache then refills), and a story's first seconds carry its start-up and a garbage collection about 7 s
after opening. `picking` keeps one unwaited segment as well, the first 10 s of explore mode, which is what a person sees.
(v237) `dev` measures the exposome's explore in both states a person gets it in: entered after chapter 2 (the cell, the
story's camera kept) and entered by the story itself at its end (`seek` `t` 580 with `play`, `wait` 8 s for the end at
about 587.7 s, then the 8 s wait), each with rays swept 10 s and a picture: the two looked different on the Quest 3
(the cell's threads at the sway's low angle; the cloud's pick cache as explore's values ease).
(Round 5) `dev` and `quick` `wait` 2 s after each chapter's `seek` before its `measure`: the seek's own frames (about
23 ms: `compileLate`, the labels' textures, a whole-card panel upload) and the second after it carry 4 to 6 missed frames
in every story, and the step's own 1 s settle left 1 to 3 of them in the segment. `dev` also measures each story's start
of chapter 2 as a person gets it: `seek` `t` 4 s before the chapter (its `CH[1].na`, written into the plan from the
stories at v236, with a `label` naming it) with `play`, then `measure` 10 s through the chapter change (the first second
there is the seek's own again). The times are fixed numbers: a story whose narration timing changes needs its `t`
again (`HOST.cur.peek('CH[1].na')`). crowds has one chapter and no such segment. A headset left on a table has a Web
Audio clock that stands still, so the shell's audio watchdog renews its context every 5 s there (3 to 6 ms in one
frame, every narrated story): that is the bench's own, not a fault a worn headset has (assumed), and is left in.

(Slice N2, December 2026) **The studio's data networks**: `bench/plans/datanet.json` (by hand only, about 4 minutes)
opens the scene `datanet` from the relay the headset page runs on (`src: 'relay'`: the studio's test scene, put there
once with `node tools/studio/push.mjs tools/studio/test/scenes/datanet <relay>`), editing off (`edit off`, put back at
the job's end), then the probe `bench/probes/datanet.js` (`do: 'load'`: the network drawn with every picture page, the
time it took and its first 20 s measured; NETD's own counts and `over()`; `stages`, the long loading stages' times in
their frames: `tables`, `read` and `make` one frame each, `verify` the fingerprint's hashing, its sum, `verifyMost` and
`verifyFrames`, about 3 ms a frame; `pagesMB`, the picture pages the scene's data networks hold on the chip, as ETC2), the
fixed view measured and pictured, the
`scene` probe, a measured ray sweep (a pick every 100 ms), `do: 'select'` (the pretend hand, in three.js's space beside
the head, aimed at the node nearest the view's middle whose own ray finds it first; its name read over it at 0.8 s; the
trigger at 1 s; the selection, its lit links and card checked), measured and pictured with the selection, `do: 'clear'`
(the node pressed again, else `DN_ACT.dnClear`), the same at the near view (soft), then the budget step (the studio's
one chapter is its intro, then the scene; soft) and the probe again. The probe evaluates only its own fixed expressions
(the first data network of the scene, `DN.list[0]`) and never presses the card's link. The 30,000- and 100,000-node sets
(`tools/nets/gen.mjs`, outside the repository) go to the relay the same way as scenes of their own, and the plan is run
with its scene's name changed (`docs/agents/studio.md`, "Data networks", "On the headset"). `bench/plans/memes.json` (slice N3, written, not
run) is the same plan for the owner's meme set (about 25,000 nodes with pictures), converted on a laptop in the studio's
Upload pane into the relay's scene `memes` and placed and saved there; its loading may wait up to 300 s.
Step 17 (7 December 2026) adds two probe steps and the plan's steps for them: `do: 'set'` with `set` and `k` (the probe's
own map from `set` and `k` to a fixed call of `STUDIO.dnetBench`: a link kind alone or all of them, back to the data's
defaults, layout k, the hubs, the layers, the map's labels, this device's sharp pictures and names; no text a job sends is
run), returning the record, what is shown and what is drawn, three frames after; and `do: 'near'` (waits up to its time
until the sharp pictures near the eye have held still for 1 s, then says the sharp pictures, names, the map's labels,
draws and `over()`, with the eye's projection used, `DN_XR_P11` and the eye camera's own `projectionMatrix[5]`, and
`nearPx`, the nearest node's size in pixels). The review's fix round adds `do: 'flip'` (one switch, `set` hubs, layers,
kinds, marks, pics or names, flipped every `every` s, 2, inside a measure of `sec` s, 8, so each switch's frame is in the
stretch: its `seg.max` is the switch's hitch, its mean the rest; put back as it was) and `do: 'walk'` (the head moved through
the network inside a measure of `sec` s, 10: `m` metres, 1.5, along where the bench's near view looks and back, `per` s,
3, each way, through `HOST.xr.benchShift`, then put back; it returns the segment and what 'near' returns, so the sharp
pictures' fetches, decodes and uploads and the names' painting are measured while they change). V2 (8 December 2026, the
network viewer outside editing) adds `do: 'card'` (with a node's card shown, `k` 1 carries the card as a hand's grip does,
through the viewer's own grip, carry and let go, to a shared place 0.5 m nearer along the network's facing and 0.35 m up;
`k` 0 Back; it says the place, the record's card and `redrawn`, the card's draws meanwhile, which stay 0), and both plans
measure each selection row again with the card moved (`... selected, card moved`, soft steps), then put it back. `bench/plans/memes.json`
(90 steps, limit 2,400 s) measures at the fixed view each link kind alone, all of them, the first layout's glide, the hubs
off (the glide to `net_memes`) and on, the hubs, the extra layer and the link kinds each flipped inside a measure, the extra
layer on and off, the time layout with its labels and without; at the near view the sharp pictures settled, measured and
pictured, then with the sharp pictures off and on, the names off and on, a walk with both, without the sharp pictures and
without the names; and the selection with its ribbons. Written, not run (the scene `memes` is not on the relay yet).

(12 December 2026) **Presenter mode and stories switched off at the circles**: `bench/probes/presenter.js`, every check of
`bench/plans/presenter.json`, a group plan run by hand in a group's bench room (section 43; a script step never runs in a room).
(18 December 2026) **The busy studio's wait and the extras' log line** (the modularity and code review's small faults, plan
row MR, row 6): `bench/probes/room-faults.js`, every check of `bench/plans/room-faults.json`, a group plan run by hand (section 47).

## 11. Tests (builder ONE)

`relay/test.mjs --bench`: refused without a password off loopback or behind `--proxy`; with no password, another
origin refused (a read and a `text/plain` post); the pruning (age, bytes, room for one, a picture's own job kept, never
a queued or running job) and an old ended job deleted by the sweep after a restart; the helper asking as `adb`; a
`vrapi` step's `job`; 16 long polls at most; 404 without `--bench`; 401 without the password;
a job posted, handed by `next` only to a matching `need` and `hs`, progress, result, pics, `adb` and `devshot`
attached, cancel queued and running, expiry, limits (64 KB, 200 steps, 50 queued, 1 MB result, 1 MB picture), a restart
keeping jobs, and no step field, result or password in the log. `tools/bench/test.mjs`: a relay on a free port with
`--static . --bench --token`, headless Chromium at `#dev=on&bench=on`, `relayTokens` set by an init script; checks the
bar and the phases (`held` in a room, on the main site's host by an init-script stand-in), a page job (`report`,
`open`, `seek`, `explore`, `measure` with `lines`, `tex`, `prog`, `probe`, `set` and its put-back also after a reload
mid-job), and a pretend session (the smoke test's way) for `rays` (hovers counted, the real source connected again
after) and `pic`. Script jobs (section 14): `relay/test.mjs --bench` checks the two start refusals, the 403, the
fields, the listing's length and hash, an automatic plan refused and a log without the code; `tools/bench/test.mjs`
checks exit 2 without the flag and, on a second relay with it, a script's JSON (with `--open`, `--args`, `api.log`), a
throw, a compile error, a script over its own limit and a job after it, a plan's script `file`, the page's refusal when
the relay's ping says scripts are off (the ping answered by Playwright), and a log without the code. The smoke test gains a block `bench` (`--only bench`): the module loads, the seam is idle.

## 12. Open risks (all untested until the owner tries them on the Quest 3)

- **A DevTools click as a user gesture.** `Input.dispatchMouseEvent` gives trusted events and user activation in
  desktop Chromium; whether Quest Browser lets that activation start `requestSession('immersive-ar')` is unknown. If
  not, adb's `input tap` at the button's place on the browser's panel is the next try (needs the panel's place in the
  headset's view: unknown), else a person.
- **The permission question.** Quest Browser may ask to allow VR or AR for the site, outside the page; the helper can
  only say so. Usually asked once per site.
- **VrApi lines for the browser.** Quest Browser's immersive pages may log `VrApi` lines from another process, under
  another tag, or (on newer system versions, OpenXR) not at all; the helper then attaches `vrapi: null` and says why.
- **The eye picture.** Reading the layer's framebuffer inside the frame works in the notebook's design, but on the
  Quest it may stall the frame (a GPU read), read back empty with multisampling, or miss the story panel drawn as a
  Sharp text layer (the notebook waits for `sharpPause`); the picture step is never inside a measured stretch.
- **Pretend rays and real controllers.** Taking a hand's group from a connected real controller and giving it back
  relies on three.js r128 re-mapping sources only on `inputsourceschange`; a controller waking meanwhile may fight the
  seam for a frame. Hand tracking (no controllers) gives `hand` sources: the seam still writes the group.
- **Hours unworn.** The headset's own sleep, the browser freezing a page it thinks hidden (`visibilityState`
  `hidden` when the sensor is covered or uncovered), Wi-Fi saving power, and the session ending by itself; the bench
  says `phase: 'enter'` then and waits.
- **Long poll through the test place's proxy.** A 20 s held request may be cut by Coolify's proxy; the page treats a
  cut as an empty answer and asks again, falling back to a 5 s poll after three cuts.
- **Device screenshots** may be black for an immersive page, or include the room through passthrough.
- **Browser zoom.** Quest Browser's own page zoom changes what a CSS pixel is for DevTools' input and cannot be read
  from the page; the helper says so when a press does not land. Pinch zoom is handled (9.3), tried only in desktop
  Chromium.
- **The first try (about ten minutes, with the helper):** on the computer, first `export NOTES_TOKEN='<password>'`
  (PowerShell: `$env:NOTES_TOKEN='<password>'`: `check` asks the relay too and exits 2 without it); `adb devices`
  shows the Quest; in the checkout, `node tools/bench/adb/adb.mjs check`, then `node tools/bench/adb/adb.mjs --watch`;
  it opens the site, and on the headset the owner allows USB debugging once and, if asked, AR for the site; then from
  the cloud `node tools/bench/bench.mjs status`, `node tools/bench/bench.mjs send report`, `node tools/bench/bench.mjs
  send pic`, `node tools/bench/bench.mjs run picking`. Without the helper: open the test site on the headset, developer
  mode on, Debug tab, *Bench mode: on*, Enter AR, set it down, and the same cloud commands. The step by step list is
  `tools/bench/adb/README.md`.

## 13. What builder ONE learnt while building (v232)

None of sections 4, 5, 8 and 9's names or shapes changed; these are additions and the places the code settles what the
text left open.

- **The relay without notes** keeps the bench in memory (a startup line says so), so a test relay started as 9.7 says
  (`--static . --bench --token <random>`, no `--notes`) has a bench; `--bench` with `--no-notes` is still refused.
- **The record's `adb`** is the job's own `true` or `false` (whether the helper should attach its lines) until the helper
  posts them; then it is the posted object (`{ vrapi, notes, at }`). So the helper attaches when `adb === true`.
- **The record's `why`** is the state's (a failure's reason, `cancelled`, an expiry's); a job's own `why` (an automatic
  plan's reason) is kept as `asked`.
- **A 204 from `next`** carries `X-Bench-Waiting: <n>`: jobs queued for this headset that wait for a session.
- **`GET /api/bench`** also lists the helper by itself: `adb: [{ hs, seen, ago }]`. **`GET /api/bench/jobs?state=`**
  takes a comma list, and `ended` for done, failed, cancelled and expired.
- **`progress`** on a job that is not running for that `hs` answers 200 `{ ok: false, cancel, state }`; **`cancel`**
  answers `{ ok, state, cancel }` (`cancel: true` while a running job waits for the page's next word).
- **`phase: 'enter'`** whenever bench mode listens without a session (not only when a job waits for one): the adb helper
  presses after every page load, and a page without WebXR records `press.err` (`this browser has no WebXR`). `held`
  also says `the performance run is on`.
- **Occlusion's modes** are `off`, `depth`, `room`, `both` (occlusion.js), not `hands`.
- **Pretend rays** are relative to the head's place and heading at the step's start, not its pitch and roll: a headset
  lying on a table points anywhere. Presses also dispatch `select` before `selectend`.
- **`pic` on a page** reads the canvas (the notebook's `grabPage`); its `out` says `xr`. The headset's menu is closed as a
  job begins in a session (developer mode opens it on What is new), so pictures show the story; and What is new does
  not open by itself while a job runs (`shared.js` `devCan`, `HOST.bench.hold()`, 8 December 2026), so a job begun in a
  session's first seconds, before the page came, does not get it over its story a moment later.
- **The probe API** adds `rays(o)` (a `rays` step from inside a probe: `hand`, `preset`, `sec`, `measure`, and since v268
  `path`, `press` and `world`, so a script can aim at a card of the shell's own Stories screen, and since v270 `grip` and
  `axes`, so it can carry a story's scene and steer it with the stick) and
  `session()` (`''`, `'vr'`, `'ar'`). The probes shipped: `picks` (the explore pick's cost a frame: the story's `pickWith`
  timed by fixed expressions and put back; the caches themselves live inside the sets and are not read), `scene`
  (counts by set, lines and points among them), `loads` (`LOAD.ms`). Plans: `quick`, `dev`, `picking`.
- **The test's pretend headset** steps its session on the page's clock (`F.time = performance.now() - 1000 / 72` before
  each step): FPS_FAKE's own clock starts at 0, and a segment fed both clocks measured nonsense. A real session's frame
  times are the page's clock.

## 14. Script jobs (`--bench-scripts`, v232)

The owner, 28 November 2026, of trying a probe on the headset: "can also be uncommitted code if that makes things
faster". So the cloud can send a probe's body as text and try it at once, without committing and deploying it first.

**The step.** `{ cmd: 'script', code: '<text>', args: {...}, limit?: seconds }`. The code is the body of an async
function `(api, args)` that returns JSON. It runs through the probe's own path (`runProbe` in `bench.js`): the same
`api` object (section 10, and 13's `rays`, `session`), the same `args` copy, the same out (an object as it is, anything
else as `{ value }`, `log` lines added, at most 64 KB as every step) and the same error handling (`the script threw:
<message>`; a cancel or switch-off still stops the job). It is compiled with the `AsyncFunction` constructor as the
step starts (`the script does not compile: <message>`). Its time is the job's limit, or `limit` when given (`timed out
after <n> s`: the step fails, and the job goes on as after any failed step). A script or probe past its step's end may
still run, but nothing of it reaches the next step or job: from then on each `api` wait or measure (`frames`, `wait`,
`until`, `measure`, `rays`) throws `the step ended`, and its pretend rays and its recorder segment end with the step.
Only waits through `api` or other awaits are bounded: a script that blocks the page's thread (an endless loop) hangs
the page until the headset reloads it, as a probe would.

**Three switches.**

1. The relay: `--bench-scripts`, which needs `--bench` (else it refuses to start: *--bench-scripts is a part of the
   headset bench: give --bench with it*) and always the relay's password, on a loopback address too (*--bench-scripts
   needs the relay's password ...*). Without it a job holding a script step answers 403 *this relay runs no scripts: a
   script step needs a relay started with --bench-scripts*. `/api/ping` says `benchScripts: true|false` (with
   `bench: true`), `GET /api/bench` says `scripts`. A job `from: 'auto'` holding a script step is refused 400.
2. The page: `bench.js` runs a script step only while bench mode is on and not held (never in a shared room, never on
   the main site, never with developer mode off), and only after asking the relay it took the job from (`/api/ping`,
   fresh for every script step) and hearing `benchScripts: true`; else the step fails *scripts are off at this relay*.
3. The automatic plan: a plan in `bench/plans/` that a headset posts by itself after an update never runs a script
   step: the page refuses the whole plan (its report's `auto.err` says so) and the relay refuses one from `auto`.

**What the relay keeps and says.** The code is part of the job's record (in the 64 KB job limit), handed to the page by
`next` and given by `GET /api/bench/jobs/<id>` (behind the password, as everything). The listing gives each script step
as `{ i, bytes, sha }` (sha256, the first 12 hex digits), never the text; `bench.mjs show` and `jobs` print the same.
No log line holds the code (4.4).

**The trade-off.** With `--bench-scripts`, anyone holding the relay's password can run anything on a page in bench mode,
in the owner's home, with the page's own reach (its origin's storage and the relay's password kept there; and the headset's cameras, on a headset whose browser has the
camera allowed for this site: q3u since 9 December 2026, until it is reset in the browser's site settings, `docs/headset-runs-2026-12-08.md` part 58). That is why it is a second switch, always behind the password, and never on the main
site's relay; turn it on for the test place only while trying probes, and commit a probe once it works.

## 15. The fixed view (v233)

The owner, 28 November 2026, after the first real runs on the Quest 3: "we should make sure that every story is always in
front of the headset at the same place so we get measurable results; the headset could be in any position". The
headset lies unworn on a desk at any height, yaw, pitch and roll; until v233 the bench placed nothing, so what was in
sight, and so the frame time, depended on how it was put down.

**The mechanism: the room carried with the head.** While a job with a session runs (`view: 'fixed'`, the default), the
shell answers three.js from an offset reference space (`HOST.xr.benchView(true)`, `index.html`, the same seam the sticks'
travel uses: `poseSpace`, the frame dressed by `dress`). On the next session frame it reads the head's real pose in
three.js's own space and makes the space whose origin is 1.6 m under the head along the head's own down, turned with the
head: in it the head reads (0, 1.6, 0), level, facing -z, whatever the headset's height, yaw, pitch and roll. Then the
story's own Recenter (`HOST.cur.recenter()`, as the menu's) puts its frame in front of that head. Every story, the
life-size ones and the studio included (the studio's floor too since V1c: below), then sees exactly what a person
standing 1.6 m tall sees after a fresh Recenter: the eye cameras, the controllers, the rays, the menu, occlusion's
views, the HUD line all follow three.js's space, so no story code changed and no eye camera is touched (AGENTS.md: they
are the shell's). A constant offset costs nothing a
frame. Why not Recenter alone: it uses the head's yaw and height, so a headset face up on a desk would look at the
ceiling and one on its side would see the story on its side.

- **When.** Placed at `open`, `explore` and `seek` (and Recenter run again there); re-placed from the head's pose of the
  moment, without a new Recenter, before each `measure`, `rays`, `pic`, `probe` and `script` step (a headset that slid
  keeps the same view); never inside a measured stretch. While it holds the sticks' travel is off (`why()` says
  `bench`) and kept for after.
- **Anchors** (`HOST.anchor`) are lent for the job as settings are borrowed: `HOST.anchor.pause(true)` keeps the
  switch and the stored place but holds nothing (`held()` false, `frame()` and `saved()` null, Place again does
  nothing). At the job's end the fixed view is let go, the anchor answers `saved()` again (`pause('saved')`) while the
  story is recentred in front of the real head, as a session starts, and then holds again (`pause(false)`). Nothing is
  stored or dropped. A new session or the session's end lets the fixed view go by itself. A step left running after a
  cancel, a switch-off or its time limit never places the view or lends the anchor once its job is stopped or ending,
  and lets go a view the shell placed meanwhile.
- **`asis`** places nothing and never recentres: the story stays where the headset left it, as before v233. Every
  segment measured so is flagged by `show`.
- **What is recorded.** `open`, `explore` and `seek` outs, every segment (`measure`, measured `rays`), every picture,
  the report and the result carry `view`: `{ mode, applied, y, pitch, roll, yaw }` (how the headset really lay at the
  last placement, three.js's own space, metres and degrees), `head` (the head as the story has it: `y`, `yaw`, `pitch`,
  `roll`; with the fixed view always 1.6, 0, 0, 0), `rig` (the story's frame, `GL.rig`, from the head: `d` metres,
  `bearing`, `elev` and `yaw` degrees, `s` its scale) and `world` (its scene's root, `GL.world`, the same without `yaw`:
  an explore view spins its scene by itself), and `why` when it was not applied (`no headset session`, `the fixed view
  failed: ...`). `rig` and `world` are the number to compare: with the fixed view they are the same run to run and
  headset pose to headset pose; `y`, `pitch`, `roll` say how it really lay.
- **With no story** (v268: the shell's own Stories screen, `HOST.home`, `HOST.cur` null): the fixed view is still placed,
  but the Recenter step reads `HOST.cur` and quietly does nothing (the home is not recentred, `placed` still says true),
  `rig` and `world` come out `null`, and the replay's head pose (`headPose`, `HOST.cur.peek`) answers nothing. Only `head`
  and `view` describe such a placement; `rays` counts its hovers from `HOST.home.hovered`.
- **What still varies with the headset's pose.** The passthrough picture behind the story in AR (the real room, seen
  from wherever the headset lies: the eye pictures differ there, and the compositor's cost of passthrough is the
  headset's own); occlusion's depth (the real surfaces in front of the lenses: a desk under a headset lying face down
  hides the story; borrow `occl: 'off'` for comparable figures); anything a story takes from the real room (the floor's
  real height, planes, hit tests, the room's mesh: none of the stories needs them to draw; the studio's floor is the
  fixed view's own since V1c, below); the real controllers, if any, lying where they are; and the headset's own state
  (temperature, tracking quality, a proximity sensor that may sleep the display). Frame times are comparable when the
  borrowed settings match.
- **The studio's floor (plan row V1c, 9 December 2026).** Since v290 (slice T4) the studio stands its scene on the
  session's real floor (`xrFloor`, `xrFloorRead` in `tools/engine/e5_xr.js`: the `local-floor` space's height read
  with `frame.getPose(XR.floorSpace, ref)` each session frame; `tools/studio/engine/e8_xr.js` `xrPlaceLife` puts the
  scene's root at that height, `XR.floorY`, every frame). The fixed view answers from its offset space only the head,
  the rays, the grips and the joints (`index.html`, `dress`: `getPose` takes it only for `moves(space)`), so that
  height was the real floor's in three.js's own space (`local`, whose origin is where the session began) used as a
  height in the fixed view's: the scene's root stood 3.59 m under the head on q3x (v337, v339), 4.04 m (v336) and
  4.24 m on q3u (job `20261209-002027-rkml`), by headset and by day, and the meme set's top look cost 13.24, 10.51 and
  8.85 ms at those heights in that one job (the cost follows the height). Since V1c, while the fixed view holds
  (`HOST.xr.benchViewOn()`), `xrFloorRead` gives `XR.floorY` = 0: the fixed view's own floor, 1.6 m under the head it
  places, about where a standing person's eyes put it, whatever the rig's height (*no floor known*, `XR.floorY` null,
  stands the scene `XR_EYE`, 1.6 m, under the rig instead: the same height only while the rig stands at the head, as a
  placement puts it); the real floor is still read beside it (`XR.floorReal`). The studio places its scene each frame, so the first frame of a placement moves a scene
  placed before it onto that floor; let go (the job's end, `view: 'asis'`), the real floor again on the next frame.
  Outside bench mode nothing changes (a worn headset's floor is always the real one); a story that takes `xrFloorRead`
  later gets the same rule without a change of its own. The job's View line then reads *the scene 1.6 m away,
  bearing 0, elevation -90 degrees* for a studio scene (its frame at the head). The near and inside views and a script's
  `HOST.xr.benchShift` move the head in that space, never the floor: `bench/plans/memes-top.json`'s script steps read
  the root's height as it stands (`under` = 1.6 + the shift's y - the root's y, now 1.6 to begin with) and still put
  it 3.59 m and 4.04 m under the head. **Every studio baseline on the bench moves once**: the memes, datanet and
  memes-top plans, the studio's scene in the dev, after and ghost plans (`bliss-xp`) and studio-edit; the scene now
  stands nearer (1.6 m in place of 3.6 to 4.2 m), so a look that fills more of the view may cost more than its old
  baseline. The performance run (`extras/perfrun/perfrun.js`) places no fixed view (the bench holds while it runs), so its studio
  examples stand on the real floor as before. The test: `node tools/bench/test.mjs --only floor`
  (`docs/agents/testing.md`).
- **The test** (`tools/bench/test.mjs`, after the first headset's page has closed): a standing pretend headset (1.6 m, turned 37 degrees) and a second one lying near the floor (0.45 m,
  pitch -70, roll 35, yaw -128, off the origin) run the same plan (cdk5 opened, explore, a paused chapter, a segment, a
  picture): the same `rig`, `world` and `head` numbers, eye pictures alike; `asis` on the lying one differs and is
  flagged; the anchor and occlusion's setting are back after the job, lent during it; pretend rays still hover. Smoke's
  fake answers every space alike, so the test adds offset spaces answered as WebXR does (`XR_OFFSETS`).
- **The Quest's one frame object (v234).** v233 failed on the owner's Quest 3 (Quest Browser 157, AR at 120 Hz, lying
  unworn on a desk): every step said *the fixed view failed: no session frame came*. Script jobs on the headset found why
  (job `20261128-195431-0va9`): the Quest's browser hands every session callback the same `XRFrame` object, frame after
  frame (with the raw `XRSession.prototype.requestAnimationFrame` too), while a fresh frame's poses come through it. The
  shell dresses a frame once per frame object (`dress`, needed here: the sticks' setting was on), and v233's
  `benchPlace` waited for a frame not yet dressed, so with one object none ever came. The headset itself was fine: an
  unworn Quest gave a full viewer pose every frame (`emulatedPosition` false, two views; in `local`, AR's space, its
  head 0.78 m under the origin), and `getOffsetReferenceSpace` answered at once. Since v234 `benchPlace` reads the head
  through the frame's own `getViewerPose` (`RAW`, kept as `dress` wraps it; the dressed one would answer from the fixed
  view already placed) on any frame; a wait with frames but no pose says *no viewer pose in <n> session frames*, one
  with none *no session frame came*. The same placement done by hand on the Quest by a script on its reused, dressed
  frame (job `20261128-195547-j13n`, cdk5) gave the head (0, 1.6, 0) level and the scene at 1.35 m, bearing 13,
  elevation -8.5 degrees: the numbers the headless standing headset gives. The test's pretend headset now reuses one
  frame object as the Quest does (`XR_OFFSETS`), and every placed step must say `applied`.
- **A probe's rays and measure (v234).** A probe or script calls `rays` and `measure` with the api's own view of the job
  (made from the job, so a step that ended stops it), and v233's check whether its job still ran compared that view with
  the running job by identity: every probe that swept rays or measured stopped at once with *the job has ended* (on the
  Quest too, job `20261128-200438-58nz`, the picks probe). The running job is now known by its view record (`vw`).
- **Placed once it lies still (v234).** The owner, 28 November 2026: "be sure to recenter again once I placed the
  headset stable on a table". Each placement (`viewPlace`: open, explore, seek, and before measure, rays, pic, probe,
  script) asks `HOST.xr.benchView(true, { ms: 1000, cm: 1, deg: 1, max: 20000 })`: the shell reads the raw head (`RAW`)
  on every session frame and places only once it has moved less than 1 cm and 1 degree over 1 s (a move starts the
  window again from wherever the head went), from that still pose; after 20 s it places anyway. The answer, and so every
  `view`, says `still` (true or false) and `wait` (seconds); `notStill` counts a job's placements made before it lay
  still. The first placement after a session starts matters most: the person has just pressed Enter AR and is putting
  the headset down. The steps that place have the 20 s on top of their own time limits (a probe's or script's own limit starts after it). `asis` waits for nothing.
- **A move while measuring (v234).** During a measured stretch (`measure`, measured `rays`, a probe's `api.measure`)
  `HOST.xr.benchMove(true)` watches the head in the pose three.js reads anyway (the dressed `getViewerPose`, when asked
  for three.js's own space: plain numbers, nothing made a frame; the frame is dressed while the watch is on): in the
  fixed view how far from the placed head at (0, 1.6, 0) level (the offset space is rigid, so the move is the real
  one), as is from the first pose seen. `benchMove(false)` gives `{ m, deg, n }`, recorded as the segment's
  `view.moved` (`m` metres, `deg` degrees at most); `show` marks a segment past 2 cm or 2 degrees *MOVED* (*the headset
  moved while measuring*). Nothing is re-placed inside a stretch.
- **The test (v234)**: a pretend headset that wobbles for the first seconds and then lies 0.2 m higher is placed only
  once it is still, from there (`still: true`, `y` 1.8); one that never lies still is placed after the (shortened) wait
  with `still: false`, and `show` says so; a wobble during a measure is recorded in `view.moved` and flagged *MOVED*; a
  plan with the shipped plans' `with` has its settings in force while it measures (occlusion off, automatic quality
  off, 120 Hz, no read-out, the story's foveation), its *occlusion on* stretch measured with the device's own `depth`
  and flagged *NOT COMPARABLE*, and every setting the device's own again after.
- **Untested on a headset**: the stillness wait and the move watch on the Quest's own pose noise (1 cm and 1 degree are
  meant to be well above an unworn headset's tracking jitter: unmeasured); the fix itself until the release reaches the owner's Quest 3 (the placement by hand above
  was tried there, not the shell's own code); the eye pictures through passthrough with the headset on its side.

## 16. Near and inside (v238)

The owner's log from wearing the Quest 3 (28 November 2026) showed the exposome at half rate for stretches: 264 to 577
late frames of 1,200, script about 2 ms a frame, about 53,000 triangles, occlusion making no difference. From the fixed
view (the scene about 1.4 m away) every story held 120 Hz on the table. The likely cost is the graphics chip filling
pixels: see-through threads and skins drawn over each other when the scene fills the view, as it does for a person who
walks up to it or leans in. So the bench gets two views that are the same run to run and for every story.

**The definition.** Both start from the fixed view exactly as section 15 places it: the head at (0, 1.6, 0), level,
facing -z, and the story's own Recenter. Then the bench reads the scene's ball and moves the head, never the scene:

- **The scene's ball**: every visible mesh, line and points object under the story's scene root (`GL.world`, which every
  story and the studio have), each as its geometry's bounding ball in the room (three.js's own, kept for its culling; an
  object that three.js does not cull, the box of its finite points; an `InstancedMesh`, each of up to 20,000 of its
  instances, evenly spaced). Left out and counted: a ball wider than 40 m (`wide`: a sky, a floor) and an instanced
  geometry on a plain mesh (`unknown`: its places are in an attribute only its shader reads). The ball round all of them:
  the centre of their box, the radius to the farthest. With no ball at all, the scene's root, said as `by: 'root'`.
- **near**: the head moved along the line to the ball's centre to a third of the distance it was, so the scene looks three
  times as large, every story alike (each story's own Recenter already sizes its scene for the fixed view). Not "until the
  ball fills a fixed angle": tried first, the balls came out as large as the scenes' farthest faint parts (cdk5's 1.35 m
  round at 1.35 m: the head already on its surface), so that rule moved some stories not at all. With no ball (nothing
  shown at that moment, as cdk5 at the very start of a chapter), toward the scene's root, said as `by: 'root'`.
- **inside**: the head at the ball's centre.

The move is `HOST.xr.benchShift(v)` (`index.html`): the same rigid offset space as the fixed view, its origin moved so
the head reads at (0, 1.6, 0) plus `v`, still level. No eye camera is touched or asked for its pose; the story only sees
a head that came closer, as with a person. The move is worked out once a placement (`open`, `explore`, `seek`, `view`),
after the Recenter and three frames, never inside a measured stretch; the placements before `measure`, `rays`, `pic`,
`probe` and `script` keep it, re-reading the head's real pose as ever. A new placement starts from the fixed view again,
so a chapter's own scene gets its own ball.

**What it breaks on purpose.** The stories' rule that no `keepClear` set comes nearer than 0.35 m to the head is for a
person and a story's own close views; inside, the bench puts the head in the middle of the scene. The stories still do
their part: a built story's close view is fitted to where the head was when the scene was placed (`xrClear`, since v282
never to the live head, so moving the head in leaves the scale as it was), and `keepClear` sets hide what would pass
through the head. Near and inside measure what a person leaning in gets; the segment's `view.world` says where the scene
then was.

**As a job's view and as a step.** `view: 'near'` or `'inside'` on a job places every step so; the step `{ cmd: 'view',
mode: 'fixed' | 'near' | 'inside' }` changes it from there to the job's end (placed afresh, so one job measures fixed,
then near, then inside without opening the story again). `as is` stays a whole job's only. Every `view` record gains
`near: { by, r, d0, d, move, deg, objs, wide, unknown }` (metres and degrees: the ball's radius, the head's distance to its
centre before and after, how far it moved, the angle the ball fills when the head is outside it, objects counted). `show` prints a `view` column
(FIXED, NEAR, INSIDE, AS IS) in the measured table, and the view line says how far the head moved.

**A story's explore control (`ctl`).** `{ cmd: 'ctl', key, value }`: the key and the value are looked up in the explore
scene's own list (`ctlsOf(X.scene)`, the chips the panel shows), then the story's own `setCtl` is called with the
story's own value, as a press on its chip; an unknown key says the keys the scene has, an unknown value the values the
control takes. Explore mode only; a story without them (airports, proteins, spatial, the studio) refuses. Crowds' balls:
`{ cmd: 'ctl', key: 'n', value: '1000000' }`; the crowd then builds in slices, so a plan waits before it measures.

**The plan `bench/plans/near.json`**: every story `dev.json` opens (the index's ordered stories and the experiments), each
opened, chapter 2 played for 2 s (crowds: its one chapter), explore mode, then fixed (8 s settle), near and inside (3 s
settle each), 10 s measured each, a picture near and one inside; the exposome also after the story's end (as `dev.json`);
crowds also at 100,000 and 1,000,000 balls, fixed and near. `adb: true`, the fair settings (6.4), 46 pictures, so `run`
posts it as three jobs. About 30 minutes.

**The adb helper's and the tool's faults seen on the Quest 3 (v238).**

- `status` showed `-` under *adb helper* while the helper took jobs: it asks as `adb` until it has read the page's id
  over DevTools, and it had not read it (the devshot job was *taken by adb*). Now the helper also takes the id from
  the relay when exactly one headset was heard from in the last minute (`GET /api/bench`, at most every 30 s), and the
  relay shows an `adb` asker beside the only headset listed (`adb.as: 'adb'`).
- `send vrapi --to adb` was refused (*from and to (ms)*): `from` and `to` are now both or neither; neither is the last
  `sec` seconds (30 by default) on the headset's clock as the helper has it.
- `devshot <id> --out file.png` made a folder: see section 8.
- `run` gave up after 600 s on a job still running: it now waits the job's own `ttl` and `limit` (section 8).
- The page's automatic plan after an update went as one job of 23 pictures (the page fails the 21st): it is now cut as
  `run` cuts it (`splitPics`, before an `open` step, at most 20 pictures a job, labelled *(k of n)*, posted in order).
- `status` said `networks-v234` while the same page's notes said v236: the notes' `release` is `version.json`'s (what
  the site serves), the bench's is `HOST.shell.n` (what the page runs), so the page ran an old shell. With the relay's
  `--watch`, `HOST.live` reads no `version.json` and learns of a new shell only from the relay's `shell` events and the
  file list on reconnecting, so a page that reloaded into an old copy heard nothing more. While idle the bench now reads
  `version.json` once a minute and reloads (`HOST.live.reload('bench')`, at most once in ten minutes) when its shell id
  differs; `status` names both releases when they differ.

**Untested on a headset**: everything in this section. Whether near or inside shows the half rate of the worn log; how
the Quest's stories look from inside (the pictures will say); how a story's close-view cap reacts on the device; the
helper's id from the relay, the vrapi window and the served-shell reload with the real Quest Browser.

## 17. Leaving a shared room (v239)

(R1, section 32: bench mode still leaves and holds back every room but the bench room its own job made, and that one
only for its job.)

The owner's Quest 3 (v238), back on the bench address after a shared room, showed `held` / `in a shared room` and took
no job; two `open --to adb` steps came back done in 0.7 s and changed nothing. The owner: *make it exit a room when
bench mode starts*.

**What was found.** The hold tests `HOST.collab.code`, the room this page is in now: it was right, the page was still in
a room. A page leaves a room only by Leave (or `HOST.collab.leave()`); ending the headset view or going back to the
Stories screen does not, and a page joins one by itself in three ways: the address's `#s=` (the shell writes it into
the address while in a room, so a reload joins again), a room kept on the device that was used on this network in the
last week and not left on purpose (`rejoin` at load and when the network changes), and, in a headset session, the
place of a room's calibrated area (`placeDecide`). The helper's `open` was taken by the helper (the relay hands `to:
'adb'` jobs only to `role=adb`; `bench.mjs` printed its step as a page's open, *: load - ms, build - ms*), but its `am
start` only changed the open page's hash (9.2).

**What bench mode does.** `shared.js` keeps `benchBars()`: true while `HOST.bench.bars()` (bench mode on, developer
mode on, not the main site) or `HOST.benchSoon` (set by `index.html` from `#bench=on` or a kept `benchOn` before
`bench.js` has loaded, cleared by its boot). While it is true: `rejoin` joins nothing (a log line `rejoin: not while
bench mode is on`); a place found is offered, never joined by itself; the boot does not join the address's room (log
`boot: bench mode, room not joined`) and keeps its code for `bench.js` (`HOST.collab.bench.skipped()`, once). `bench.js`
leaves a room with `HOST.collab.bench.out(why)` (log `bench leave`): as Leave, but not on purpose, so the room kept on the
device is not marked left; once bench mode is off, rejoin and the places treat it as before. It does so as bench mode
comes on, at each turn of its loop and in its one-second tick (a room joined by hand while it is on is left too, with a
notice saying to switch bench mode off first); never while a job runs (the job's room watch stops it first). For a minute
the phase's `why` says *left room XYZ (bench mode never runs in a shared room)* or *did not join room XYZ ...*, and the
report carries `left: { code, at, how: 'left' | 'skipped' }`. No setting or stored room changes; the relay's password
stays out of every line. A page also refuses a job with `to` other than `page` (never handed to it by the relay).

**Tests.** `tools/bench/test.mjs`: a pretend headset's page at `#s=<room>&dev=on&bench=on` does not join, says so,
`status` shows it and it takes a job; joined with bench mode off, switched on: left at once, not marked left, a job taken;
an `open --to adb` for it stays queued; a room joined by hand while on is left; opened again with no room, the remembered
room is not joined while bench mode is on and is joined again by itself once it is off. `tools/bench/adb/test.mjs`: with a
page of the site open at `#s=ABC`, `open` reloads it at the bench address (no `am start`), and an `open` job `--to adb`
does the same with `how: 'reloaded'`. `relay/test.mjs --bench`: an adb `open` is never handed to a page.

**Untested on a headset**: whether Quest Browser's page reloads through DevTools as Chromium's does, the leave and the
notice in a real session, and a room's place found while bench mode is on.

## 18. Fresh files, the short plan after an update, the cloud first (v240)

The owner's Quest 3, 29 November 2026: after a change to crowds alone was pushed to `dev`, the cloud's job was taken about
a minute before the page noticed the update (`HOST.live` reads the package index once a minute), so it measured the old
files and the numbers came out the same as before; a minute later the page posted the automatic plan (`dev.json`, every
story, about 20 minutes) and the cloud's next jobs waited behind it; a script job expired in the queue (ttl 900 s). The
owner agreed to this change ("yes do it that way").

**No job on stale files.** The page reads what the site serves past every cache:

- *Before it takes a job*: as a job arrives it reads `version.json` (`no-store`). When the site serves another shell
  and the page may reload (at most once in ten minutes, the v238 rule, `liveReloadAt`), it hands the job back
  (`POST /api/bench/jobs/<id>/back` `{ hs }`: only a job running for that headset with no progress yet; it is queued
  again, for any headset unless it was asked for this one; 409 otherwise; log line `bench job <id> handed back by
  <hs>`) and reloads (`HOST.live.reload('bench')`); the relay hands it out again. When it may not reload yet it runs the
  job and the result carries `stale: 'stale shell: runs networks-vN, the site serves networks-vM'` (`show` prints it in
  bold under the state line).
- *Before each `open` of a story*: `version.json` again (a newer shell is said in the open's `out.stale`), and the
  package index read again through the app's own path, `HOST.packages.read()` (`packages/index.json`, `no-store`; the
  service worker never caches it). That read updates `HOST.packages` and, for a package run here whose fingerprint
  changed, calls `HOST.live.changed(key)`, which marks it stale (`HOST.live.stale`), so `HOST.start` fetches its new
  `main.js?v=<new fp>` fresh. The story on show whose package changed since it ran (`HOST.packages.ran(key)` differs
  from the index) is swapped for its new files with `HOST.swap(key)` instead of being kept as *already open*.
- Every story `open`'s `out` names the package fingerprint it loaded, its first 8 characters (`fp`, from
  `HOST.packages.ran`); `show` prints it in the open row (*crowds 1a2b3c4d: load 5200 ms, ...*). The measure table is
  unchanged.
- **expect** (a job field, `{ <story key>: <fingerprint or its first 4 to 16 hex digits> }`, at most 40): the open of
  such a story re-reads the index every 5 s while the site serves another fingerprint, for up to 120 s (a job sent
  right after a push waits for the deploy), then fails: *the site serves crowds a1b2c3d4, the job expects e5f6a7b8 (not
  deployed yet?)*. The open's time limit grows by those 130 s. `bench.mjs` `send`, `script` and `run` fill it from the
  checkout's own `packages/index.json` for every story the job opens; `--fp <key>=<prefix>[,...]` adds or overrides,
  `--any-fp` sends none. The automatic plan sends none. A read of the index that fails keeps the list as last read
  (`HOST.packages.read`, v240 review: it used to empty it, so the open said *no such story*); the open then runs on
  those files and its result says `index: 'site index unreadable, ran on cached files'` (`show` prints it).
  The failure names `--any-fp` (v246), and a job's own limit grows by 130 s for each open that expects a file
  (`roomFor` in `bench.mjs`). A measuring job sent from a checkout ahead of the site needs `--any-fp` (or an overlay):
  after an `open` fails on its `expect`, the job's next step measures whatever page was on show (plan row M5, 9 December
  2026: twice the studio, first read as crowds; `docs/headset-runs-2026-12-08.md`, part 53).
- **The studio's build** (v246): `tools/studio/build.mjs` stamps an id into `stories/studio.js` (`STUDIO_BUILD`, the hash
  of the built files; `STUDIO.build`) and `tools/release.mjs` names it in `version.json` (`stories.studio.build`). An open
  of a scene, or of the studio itself, reads `version.json` past every cache (`HOST.live.check`, `studioFresh`), waits as
  for a package while the job's `expect.studio` (sent by `bench.mjs` from the checkout's `version.json`, `--fp
  studio=<build>`, none with `--any-fp`) is not the build the site serves, starts the studio on show again with the
  site's file when a newer one is known (`HOST.live.due`, `HOST.rerun`; `HOST.swap` without a scene), and fails when the
  studio then running is not the site's build (*the studio running is build ..., the site serves ...: reload the page*).
  The open's `out.build` and the report's `studio` (`{ build, fp }`) name the file running; `show` prints *Studio
  running: build ...* and *STALE* when it is not the expected one. Why: after v245 was deployed the bench's headset ran
  v244's studio on a v245 page (its profile had no v245 counts): the studio was on show when the update came, its swap
  waited for a quiet moment (`HOST.live`), which a headset session or a bench job never gives, and each open of a scene
  started the studio again with `HOST.run` and the factory it had (the bench's own fresh test looked only at packages).
  A person's page takes the same path (`HOST.rerun` from a link card), so neither runs a studio file older than the
  site's once it is known. The rerun happens inside a headset session too: it does not wait for a quiet moment as a swap
  does. (v247) Offline, with the fresh fetch failing or the page busy loading, it runs the file already loaded (the note
  said once), so a link card never goes dead; with the relay's `--watch` on, or on a `file:` page, where `HOST.live.check`
  gives nothing, `studioFresh` reads `version.json?t=` itself (a `file:` page that cannot read it does not wait).
- A step its job left (ended or timed out: `J.over`, or its token gone) never opens a story (v246: the open's checks,
  `on()`, between each wait); a queued cloud job this headset cannot run now (its `need`) no longer holds the automatic
  plan; `HOST.benchSoon` is cleared in a `finally` even when the boot throws; `adb.mjs` writes its config 0600 in a 0700
  folder.

**The automatic plan after an update.** `benchSig` now keeps `{ shell, pk, fps }` (`fps`: each listed package's
fingerprint as the page's index last read it; `HOST.live.sig()` gives the first two; since the developer tools as
folders, plan row MR, row 10, `shell` is the shell's id with ` x<fingerprint of HOST.extras.fps()>` added when any extra
is listed, so a changed extra, a developer tool among them, counts as a new shell). When it differs from what the page
runs, what is wanted is kept in `benchWant` (`{ shell, all, keys }`, so a reload keeps it) and `benchSig` is written:

- a new shell (or a signature from before v240, which has no fingerprints): the whole plan `bench/plans/<benchPlan>.json`
  as before, its page part first (since step 1c, section 34: the short run `bench/plans/after.json` at once, and the
  whole plan later, as the long run, only once the headset has been quiet 15 minutes);
- packages only: a short plan, labelled *after an update: crowds* (several keys joined by commas), `why: 'update:
  packages crowds'`: the plan's steps before its first `open` (the report), then for each changed story the plan's own
  steps from its `open` to the next `open` (so the two never drift), or for a story the plan does not open (cellstress,
  hello) a plain stretch: `open`, `explore`, `wait 8`, `measure 10` (*explore*), `pic 640`, all soft. No page part.
- It is posted once the bench has been idle 20 s and no job of the cloud's (`from: 'cloud'`, not `to: 'adb'`) is queued
  or running for this headset (`GET /api/bench/jobs?state=queued,running`); meanwhile the report's `auto` says *waits for
  the cloud's jobs*. (A job a relay restart cut off no longer stays *running* meanwhile: section 34.3.)
  **At most one automatic plan**: the parts of the last one (`benchAuto`: `{ ids, keys, full }`) that
  are still queued are cancelled through the relay's own `cancel` as the newer one is posted, and what they would have
  measured is folded into it (its keys, or the whole plan). A newer update that comes while the cloud's jobs wait
  replaces the wanted one the same way, so only the newest is posted.
- `benchWant` stays (with what was folded into it) until the plan is posted: a plan file that cannot be read, no answer,
  a full queue (429) or a relay fault (5xx) leaves it for the next idle turn, which cancels the parts that did go in and
  posts it again; only another refusal (4xx) drops it. No signature is taken while the package index has not been read
  whole (`HOST.packages.ok()`), and `benchSig`'s `fps` are merged per story, so a failed read never passes for every
  story changed.
- Automatic plans are cut at every `open` boundary into jobs of at most 20 pictures and at most **four stories**
  (`AUTO_OPENS`), labelled *(k of n)*. `bench.mjs run` still cuts only at 20 pictures (and, since 7 December 2026, at 200
  steps: section 8; the page's own cut has no step cap, as four stories of the shipped automatic plans stay far below it,
  which `test-tool.mjs` checks; a plan named by `benchPlan` that is not shipped as automatic may not: `drawlab` would go
  as parts of 190 and 259 steps, the second refused, so it stays a plan run by hand).

**The cloud first.** The relay's queue (`relay/bench.mjs` `order`): a job `from: 'cloud'` is handed out before any
queued job `from: 'auto'`, whatever was asked first; otherwise first in, first out by the millisecond it was asked
(`at`, made one later than the last when two come in the same millisecond: an id names only its second, so ordering by
id was random within a second). A running automatic job is never interrupted. The longest a cloud job now waits behind
an automatic one is that one job: four stories of `dev.json` (open, chapter 2 for 10 s, into chapter 2 for 10 s,
explore with rays 10 s after 8 s, a picture, the waits for a still headset), about 4 minutes, at most about 5 with slow
loads (airports' stretch with occlusion adds 5 s); before, up to the whole 20-minute plan.

**Script jobs' ttl.** `bench.mjs script` posts with `ttl: 3600` (it expired at 900 s behind another job).

**Tests.** `relay/test.mjs --bench`: auto, auto, cloud, cloud queued are handed out cloud, cloud, auto, auto; a running
automatic job ends and the cloud job asked meanwhile goes next; a job handed back (409 from another headset or once it has
begun), queued again for any headset and taken again; a result's `stale` kept; `expect` kept, and refused when not hex.
`tools/bench/test.mjs`: a page whose last signature had crowds at another fingerprint posts *after an update: crowds*
with the report and `dev.json`'s own crowds steps; a newer update (cdk5) cancels it and posts *cdk5, crowds*; while a
cloud job is queued for the headset nothing is posted, and once it is cancelled *lbi, cdk5, crowds* is; an `--fp` the
site does not serve fails the open saying both; a plain `send open` carries the checkout's fingerprint and the open and
`show` name it; with `version.json` answering a newer shell a job is handed back, the page reloads and runs it with its
stale line.

**Untested on a headset**: the hand-back and reload on Quest Browser, a deploy that takes longer than 120 s, and the
real wait of a cloud job behind four stories.

## 19. The studio's editing (v241)

The owner, 29 November 2026: "how is performance in studio editing mode these days, are we benchmarking that on the
headset?" (it was not: `dev.json` measured bliss-xp only as viewed), then "yes add the studio editing benchmark too,
use bliss xp and test editing".

**The step `edit`.** `{ cmd: 'edit', do, sec, measure, hand, n }`, the studio only (`the studio is not open (open a scene
first)`), in a session (`needs a headset session`). Everything goes through the studio's own input, as a person's hand:
the pretend hand of section 7 (`drive`, which `rays` now uses too), its ray written into the controller's group every
frame before the studio's frame, its trigger (`selectstart`, `selectend`), and, new, its grip (`squeezestart`,
`squeezeend`, button 1) and its stick (`axes[2]`, `axes[3]`). One button event a frame, whichever is due first (the
story always has a frame between a press and a grip, however slowly frames come). The pose is in three.js's space, worked
out once before the stretch from the head's place and heading (the fixed view's head, or near's), the hand 0.25 m to the
side, 0.3 m down and 0.2 m ahead; the step places the view first (`viewKeep`), never inside a measured stretch. The
studio's `STUDIO.bench` only says where things are (fixed expressions, the job's text only as JSON): `state()`,
`items()` (what `pickables()` offers: each item's middle, box, kind, lock, group, behaviour, motion), `pick(o, d)` (what
`xrPoint` would find: a panel first, then `rayPick`), `button(id)` (the middle of a panel button by its region id, in
three.js's space), `panel()`, `rec(id)`; `edit`, `sel`, `undo` and `calm` only to put back what a job left.

| `do` | What the hand does | Through |
| --- | --- | --- |
| `on`, `off` | points at the Edit button on the Scene pane (its tab pressed first when the pane is not on show; since L4's fix, 37.8, a pane taller than the panel scrolled with its own Up and More from its top until the button shows whole, `scrolled` the presses) and presses | the panel's own press (`xrPress`, `xrRelease`, the region's `fn`: `act('edit')`, `setEdit`); fails unless editing then is on or off |
| `undo` | the Undo button likewise; only when this job moved something (never a change of the owner's), checks the item's record is back byte for byte | `act('undo')` |
| `idle` | nothing selected (the trigger where the ray finds nothing), the ray left there `sec` (10); where the ray finds something everywhere (bliss-xp in AR: its walls round you, or an unseen box the hand is inside) the hand is put away (its group not visible, no ray) and the selection cleared by `select('')`, said as `how: 'select'` | `xrPress` with no hover |
| `point` | the ray from item to item (every item the ray reaches, left to right, half a second each) | `xrPoint`, `rayPick`: hover looks and labels |
| `select` | the trigger on the item nearest the middle of the view (`n`: another), the ray left on it `sec` | `pressItem`, `select`: its outline, tag, the Item pane |
| `cycle` | every item in reach selected in turn, one a second (a group's member selects its group first) | the same |
| `cubes` | the trigger cubes in reach selected in turn, one a second (a cube is found only where nothing else lies along the ray: the middle, then points on its top are tried); fails when none is | the same: a cube's edges, name and corner balls |
| `move` | an object (a model) that stands still (no motion or path; not placed by a behaviour when another is in reach; not locked) selected, taken with the grip at 0.8 s, carried round a 10 cm circle (a turn in 4 s) and let go 0.4 s before the end; fails unless its record changed | `xrGrab`, `carryItem`, `carryWrite`, `xrLetGo`: one Undo step |
| `size` | as `move` but held still and steered with its stick: the left hand (`hand` 0, whose stick sizes) pushes up (larger) then down (smaller), turning it at half speed; `sec` 5 | `holdSticks`, `holdApply` |
| `panel` | the item nearest the middle selected (the Item pane), then the ray across the main panel in three rows | `xrPoint` on the panel: `panelHover`'s patches |

What could not be pretended: both grips at once (sizing with two hands needs a second pretend hand: the real one lies on
the table) and the other hand's stick; a cube's corner balls stretched with the grip (`cubes` selects only); paint mode,
recording a path, the colour picker's drag. `size` with a left hand whose real controller at index 0 is right-handed
steers with the right stick's mapping instead (turn and push).

**The dry run.** Every job is a dry run in the studio: `HOST.bench.dry()` is true from the job's start to its end
(`B.dry`, set inside the job's `try`, cleared in its `finally` after what it left is put back) while the studio is the
story on show. The studio refuses every write at two choke points (`tools/studio/engine/e4_files.js`): `call()` (every
`fetch` the studio makes: a method other than GET and HEAD is refused with `bench: not saved`, so Save, Copy to the relay,
New scene, Duplicate, a file's copy, the direct upload's link, all of which go through `getJSON`) and `upPost` (the one
`XMLHttpRequest` POST; the direct upload's PUT comes only after a link `call` gave); and `store.set`, the studio's one
way into `localStorage` (the draft `studioDraft.*`, Edit's own switch `studioEdit`, the last scene `studioLast.*`, the
recorder's and loops' settings). Each refusal logs `bench: not saved (<what>)` on the console. A job that edits puts back
at its end what it changed in the studio's memory: an object it moved and did not undo (Undo), the selection, and Edit
as it was before its first `edit` step; the draft's timer is stopped (`calm`), so nothing is written a second later
either. An example (`src: 'examples'`) is read only anyway (no Save); the dry run also covers a scene from the relay.

**Measured.** A measured `edit` step's segment is named `edit <do>` (`show` lists it in the measured table with the
stories' columns: calls, tris, lines, pts, js); the studio's frame is the story's frame as for every story (no new hook).
Headless, bliss-xp in AR: about 78 calls and 33k triangles viewing, about 190 calls, 57k to 60k triangles and some 1,600
lines editing (the tags' and looks' batches), near about 20 calls.

**The plan `bench/plans/studio-edit.json`**: the report; bliss-xp opened from the examples, 5 s, *viewing* measured 10 s
(the baseline), a picture; `edit on`; `idle` 10 s, `point` 10 s, `select` 10 s, `cycle` 20 s, `cubes` 10 s (soft),
`move` 10 s, `undo`, `size` 5 s (soft), `undo` (soft), `panel` 5 s, each measured and most with a picture; then near:
`idle` and `move` 10 s each (soft), a picture, back to the fixed view, `undo` (the panel is in reach there); `edit off`,
*viewing again* 10 s, a picture, the report. Ten pictures, the fair settings (6.4), `adb: true`, `limit` and `ttl` 3600.
About 5 minutes. `dev.json`'s bliss-xp gains `edit on`, `idle` 10 s and `move` 10 s measured, `undo` and `off` (all soft,
no picture); the automatic plan's cutting is unchanged (a scene's steps stay in the group its `open` starts).

Run it on the Quest: `node tools/bench/bench.mjs run studio-edit` (with the headset in bench mode, in AR). Each step's
row says what it reached (*49 in reach*), what it moved and how far (*moved 18 cm*), and whether Undo put it back.

**Tests.** `node tools/bench/test.mjs --only studio` (this section alone, about 3 minutes; it also runs at the end of the
whole file): `studio-edit.json` shortened (3 s stretches, one picture) on a pretend headset of its own: every step runs;
Edit pressed with the ray turns editing on; `point` reaches items and hovers; `select` selects (the Item pane); `cycle`'s
last press selects the item or its group; `move` takes an object with the grip, it is away while held and Undo pressed
with the ray puts its record back as it was; `panel` hovers the panel; every editing segment has calls, tris, lines,
pts and js; `show` lists them; during the job a POST to the relay's layout through the studio's own `getJSON` is refused
(`bench: not saved`); no POST, PUT or DELETE to `/api/scenes` leaves the page; nothing new or changed in `localStorage`;
after the job no dry run, editing off and nothing selected or held. `relay/test.mjs --bench`: the relay takes `edit`'s
fields and refuses an unknown `do`.

**Untested on a headset**: all of it on the Quest 3 (every frame time; whether the ray reaches the same items from the
fixed view there; the grip and the stick as Quest Browser's input sources pass them; how the pictures look).


**The frame's profile (v242).** `STUDIO.bench.prof(on, ms)` (`tools/studio/engine/e2_scene.js`, `PRF`;
`docs/agents/studio.md`, "Frame time while editing"): the studio's frame split into sections (ms a frame) with counts
(draw calls, nodes walked and matrices composed, looks gathered, picks, record writes, undo steps, store and draft
writes, panel uploads and their pixels). Off unless asked. It is reached from a script step (section 14, a relay with
`--bench-scripts`), through `api.peek` with fixed strings. One step, whatever stands now (after `edit select`, say), for
`args.sec` seconds:

```js
await api.peek('STUDIO.bench.prof(true, 2000)');
await api.wait((args.sec || 10) * 1000);
return api.peek('STUDIO.bench.prof(false)');
```

Around a stretch (the profile over all of it: one window as long as the job), a step before and one after it, for
`edit idle` and `edit move` (where the time went: idle is what editing costs whatever is done, move the carry's 2 ms
and its long frames):

```json
{"cmd": "script", "code": "return api.peek('STUDIO.bench.prof(true, 600000)');"},
{"cmd": "edit", "do": "move", "sec": 10, "measure": true, "label": "edit move, profiled"},
{"cmd": "script", "code": "return api.peek('STUDIO.bench.prof(false)');"}
```

The profile's own cost while on is a `performance.now()` a section (about 40 a frame), so its stretch's frame times are
a little worse than without it: compare sections with each other, and frame times with a stretch measured without it.

**The frame's switches (v244).** `window.__studioDev` (`docs/agents/studio.md`, "Frame time while editing": every switch
and value) takes one suspect out of the studio's frame while developer mode or the bench is on; a script step sets it
before a measured stretch and `null` after the last (the page keeps it until then, and a reload drops it):

```js
window.__studioDev = args.dev || null;
await api.wait(1000);
return api.peek('STUDIO.bench.dev()');
```

**v245: what to price, and the stale check.** Four more switches, each putting one of v245's mechanisms back as it was so
the headset prices it alone: `{ lists: false }` (every per-item step walks every item, and every object, shape and empty
is drawn through the pose pipeline again while the scene has a behaviour), `{ still: false }` (a still model's inside
entered at every walk), `{ proxies: false }` (the unseen boxes and balls the pointer finds back in the render's walk),
`{ pickmemo: false }` (a pick tests every object again when anything moved). New counts in the profile's `per`: `items:
still models not entered` (holders passed over, all walks), `poses: items drawn by the pipeline`, `sounds: items
visited`, `lists: made again`, `looks: tags moved`, `looks: line sends`, `looks: line points sent` (with `looks: instanced
sends`, `looks: tag sends` and `pick: objects tested`, now the objects whose matrix changed). `STUDIO.bench.stale()`
(between frames) lists the nodes whose kept world matrix differs from one made afresh (`{ checked, stale, nodes }`; it
should be `stale: 0` whatever was done): `node tools/bench/test.mjs --only studio` calls it after the job.

## 20. The whole-story run (30 November 2026)

On the owner's Quest 3, 30 November 2026, `dev.json`'s stretches (one 10 s stretch a chapter after a seek, and the
start of chapter 2) passed every story, while playing each story whole found three slow ones: the exposome's chapter 5
(a mean of 10.32 ms, 13.5 missed frames a second), the muscle story's chapters 6 and 7 and the tissue topology's
chapter 4. A seek lands on a chapter's first seconds; the faults were later in the chapter, as layers built up or faded.
So a story is played as a person gets it, from its first second to the end, and measured all the way.

**The command** (`tools/bench/bench.mjs`; the step's code is `tools/bench/whole-step.js`, a script step, so only on a
relay with `--bench-scripts`, section 14):

```
node tools/bench/bench.mjs whole <key ...|all> [--cap 1500] [--no-wait] [--dry] [--need xr|page] [--view ...] [--hs id] [--wait s]
node tools/bench/bench.mjs whole --read <id|file.json ...> | --read --label "whole story" [--against <id|file.json>[,...]]
```

- `whole <key ...>` posts one job a story, labelled *whole story: <key>*: `open`, `seek` `t` 0 with `play`, the script
  step (`args.cap`, its own limit the cap plus 100 s), and a soft `pic` 640 wide. Each job borrows the fair settings
  (6.4), keeps `adb: true` (the helper attaches its VrApi rows), expects this checkout's package (section 18), has a
  `ttl` of six hours (the jobs queue behind each other) and a limit of the cap plus 900 s (at most 3600). `all` is
  the index's ordered stories (each `story.json`'s `order`; `packages/order.json` until 4 December 2026), then the Experiments the order does not name (the index's `list: "experiments"`:
  cellstress, crowds, hello), 23 stories in all. `--cap` is 10 to 2600 s (default 1500: the longest
  story, ppicell, runs about 15 minutes). `--dry` prints the jobs and posts nothing. Without `--no-wait` it waits for each
  job in turn and prints the table of `--read`; a whole run of `all` takes about three hours.
- `whole --read <id ...>` reads the jobs' records (or files `show --json` wrote) and prints one row a run: story, job,
  seconds played, seconds measured (and *n between*: story seconds no slice measured), chapters, how it ended, the mean
  frame time, missed frames a second, the longest frame, the headset's GPU busy (adb, the run's own seconds), the
  weakest chapter (the most missed frames a second; counted from 1, as a person counts them, while `seek` counts from 0)
  with its GPU busy, and that chapter's worst 5 s slice. `--label <text>` adds the newest done job of each label that
  starts so (`--label "whole story"`: the last run of each story). `--against <ids>` (comma separated): for each story
  read, its chapters before (the older run) and after, with the change in mean.

**The script's result** (the step's `out`, at most 64 KB):

```json
{ "story": "exposome", "mode": "story", "why": "mode explore", "ran": 590, "cap": 1500, "sl": 5,
  "chapters": [ { "ch": 4, "from": 280.1, "to": 356.2, "sec": 75, "gap": 12.4, "n": 7270, "mean": 10.32, "p95": 15.8,
                  "max": 49.6, "miss": 1012, "js": 1.7, "cross": 1, "w0": 1796008377000, "w1": 1796008452000,
                  "worst": { "t": 286.1, "mean": 12.91, "miss": 238, "max": 40.2 } } ],
  "slices": [ [280.1, 4, 12.91, 238, 40.2, 1796008377000] ],
  "bad": [ [280.1, 4, 12.91, 238, 40.2, 1796008377000] ] }
```

`why`: `mode explore` (the story's end opened explore mode: the normal end), `time stands`, `not playing` (two checks
in a row) or `cap`. `ran`: the script's own seconds. A chapter (by its index, from 0): `from` and `to` story seconds,
`sec` measured (5 s a slice), `gap` story seconds no slice measured, `n` frames, `mean`, the highest `p95`, `max` and
`js` of its slices, `miss` missed frames, `cross` slices that ran into the next chapter, `w0` and `w1` the headset's
`Date.now()` at its first and last slice (the adb helper's clock: `--read` takes the GPU busy of those seconds from the
job's VrApi rows), `worst` its slice with the most missed frames. `slices` (at most 400): `[t, chapter, mean, missed,
longest, Date.now()]`; `bad` (at most 60) the slices with 5 missed frames or more, or a mean past 8.6 ms.

**What it does not measure** (said here, by `--read` and in the script's head):

- **About one second in six.** Each `api.measure` first keeps the fixed view and settles, so story time runs on between
  slices: `gap`, summed in `--read`'s *between*. A fault shorter than a second can fall there.
- **A slice is the chapter's it began in.** One that runs into the next chapter is counted in `cross`; a chapter shorter
  than a slice may have none of its own.
- **A story with no narration** (crowds) opens explore mode by itself after about 12 s: the run measures those seconds
  only and ends `mode explore`. The live simulations (flock, robots) are measured as their story plays, not as free
  play after it.
- **The cap** is checked before each slice, so a run may go on one slice and its settling past it; a story longer than
  the cap ends `cap`.
- **The page's figures.** Frame times are the page's (`requestAnimationFrame` intervals, script ms); before blaming
  script, read the job's GPU busy rows (`show`, *The headset's own frame statistics*, or `--read`'s GPU column): the
  exposome's chapter 5 was the GPU's (fill of faint layers), not script.

**Its tests** (`node tools/bench/test.mjs --only whole`, about 30 s; also in the whole run): `whole all --dry` lists
the jobs in order with the fair settings, a story the index lacks and a cap under 10 s are refused, the step's function
on a pretend `api` ends as explore opens and counts `gap`, `cross` and the bad slices, and ends when time stands;
`--read` and `--against` on two records written by the test (the GPU column from VrApi rows, chapters counted from 1);
and a run of airports capped at 16 s on a page (no session) on a relay with `--bench-scripts`.

**Untested on a headset** in this form: the command and the table (the method itself, the same script, ran on the
Quest 3 on 30 November 2026 from a scratch folder).

## 21. The shorter loop: eight additions (30 November 2026)

The owner, 30 November 2026, approved all eight ("yeah that all sounds good, implement these, i can also add a phone via
adb by tomorrow i think"). The aim is a shorter loop between the cloud session, the Quest 3 in bench mode and the owner:
try uncommitted story files without a deploy (22), compare old and new in one job (23), turn the owner's report into a
reproduction of the moment and the view (24), keep the counts the Quest really draws as a baseline (25), measure a real phone (26), see where
the time goes (27), take the release's test lines on the headset (28), and try what the headset's own screen recording
shows (29). Sections 22 to 29 are the design of each; this section is what they share: the decisions, every new name, the
split between four builders, the integrator's part, security and the owner's part. Section 30 is the tests and the plan
for the Quest 3 afterwards. No code was written with this design. Three critics (security, seams, whether it works) read
it the same day; their findings are worked in, and replay (24), the test list (28) and screen recording (29) were cut to
their smaller first step.

**21.1 Decisions shared by all eight, with reasons**

1. **Nothing new on the main site.** Every route below exists only on a relay started with `--bench` (the test place's);
   the page refuses bench mode on `stories.lbi-netmed.com` as before (`BENCH_DENY`), so it never sets the overlay's
   cookie there (22) and never takes a replay snapshot there (24); a snapshot is sent only to a relay whose ping says
   `bench: true`, and a relay without `--bench` drops the field. Why: the main site is the public one (section 1.2).
2. **No `FORMAT` change, nothing in `state()` or `collab.state()`.** A/B switches, the replay snapshot, the test list's
   marks, the overlay's cookie and the phone's wake lock are this device's own, as bench mode is (1.5). The snapshot
   *reads* `collab.state()` (outcomes, as a room would see them) and the bench applies it through the story's own
   `collab.apply()` on a page that is in no room; it adds no key and changes no shape.
3. **Reuse, do not copy.** Stretches are perfrun's segments (6.1); the snapshot's head goes through the fixed view's
   offset space (15, `benchShift`, placed once); a snapshot and a failed test line travel inside a note (the notebook's
   own sending and outbox); the adb helper's DevTools connection (`Cdp`) carries the traces and the phone's pictures;
   its job loop carries the recording and the phone; a recording's still goes up as a devshot. No second measuring,
   picture or upload path, and no new store on the relay but the overlay's memory.
4. **Package files only, never the shell, in an overlay** (22.1). The shell's id, `MODS_FP`, `version.json`'s `n` and
   `sw.js`'s `VERSION` are written together by `tools/release.mjs`; an overlay that changed `index.html` or a module would
   break the rule that the page and its story files come from one version, and would leave a headset on a shell no
   branch holds once the overlay ends. A shell change still goes by a push to `dev` (a minute or two).
5. **Experiments are designed as experiments.** What a Quest captures as video (29), whether Quest Browser traces over
   DevTools (27) and what a phone measures (26) are unknown: each says what it tries, what it reports and what the owner's
   first run decides. Nothing of them is a promise, and each is built as the smallest thing that answers its question
   first: the helper's step and its `out`, run on the Quest once (30.2); a relay route, a store or a tool command only
   afterwards, for what worked (none is designed here). The same for replay (24: a snapshot, not 30 s of movement) and
   the test list (28: a fail is a note; passes stay on the device).
6. **A person's data stays on the test relay or the owner's computer.** A replay snapshot (one head pose and the story's
   state) lives inside its note on a relay with `--bench`, deleted with the note; a screen recording (the room through
   passthrough) and a raw trace never leave the owner's computer (only a still and a small table do); none of them goes
   into the repository or a log line.
7. **Builders never meet in a file.** Each file below has one owner (21.3); where two features need one file the file's
   owner builds both. Builders report what they learnt; only the integrator writes it into this file (section 31).

**21.2 Every new name** (exact; a builder changes none of them without the main conversation)

| Kind | Name | Section |
| --- | --- | --- |
| relay switch | `--bench-overlay` (needs `--bench`; the password always, on a loopback address too) | 22.2 |
| `/api/ping` fields | `benchOverlay: true\|false` (with `bench: true`), `overlay: { gen, until, keys: { <key>: { fp, base } } } \| null` (never the token) | 22.2 |
| `next` answer field | `ov: { tok, gen, until, keys: { <key>: { fp, base } } } \| null` on every `GET /api/bench/next` answer to a page (not to a helper) | 22.2, 22.3 |
| routes | `GET /api/overlay`, `POST /api/overlay/blob?name=<path>`, `POST /api/overlay/<key>`, `POST /api/overlay/<key>/clear`, `POST /api/overlay/clear` | 22.2 |
| query | `GET /api/bench/next?role=adb&kind=quest\|phone` | 26.3 |
| job field | `kind`: `quest` (default) or `phone`, for `to: 'adb'` jobs | 26.3 |
| page steps | `ab` (`name`, `a`, `b`, `sec`, `rounds`, `order`, `settle`, `t`, `play`, `rays`), `budget` (`sec`, `settle`, `chapters`, `explore`), `replay` (`note`, `measure`) | 23, 25, 24 |
| adb steps | `trace` (`sec`, `job`, `step`), `record` (`sec`, `how`) | 27, 29 |
| adb field | the `/adb` body's `phone` (beside `vrapi`, `notes`) | 26.4 |
| cookie | `benchOv=<tok>` (`tok` 32 hex characters, the overlay's secret; `Path=/`, no `Domain`, `SameSite=Strict`, `Secure` on https, `Max-Age=90`, set again on every `next` answer; cleared with `Max-Age=0`) | 22.3 |
| page API | `HOST.bench.ab(name, dflt)`; probe and script `api.ab(name, value)`; `HOST.xr.benchShift(v)` gains an optional `v.q` (set once, not every frame); `HOST.notes.replay` `{ snap() }`; `HOST.notes.checks` `{ list(), mark(id, r), voice(id), open() }` | 23.2, 24, 28 |
| `localStorage` | `devReplay` (`'off'`: no snapshot with notes; absent: on in developer mode), `devChecks` (`{ version, marks: { <line id>: { r, at, note } } }`) | 24.2, 28.2 |
| note fields | `snap` (24.2, parsed and kept only by a relay with `--bench`), `check: { version, id }` (28.3); both in `summary()` | 24.3, 28.3 |
| page ids | the dev card's button `#devChecks`, the page dialog `#checksCard`; the menu's page `PNL.page === 'checks'`, its Debug-tab button *Test list* | 28.4 |
| files | `relay/overlay.mjs`; `tools/bench/budgets/<device>.json` (the baseline, e.g. `quest-3.json`); `tools/notes/test.mjs`; `tools/bench/test-tool.mjs` | 22, 25, 28 |
| tool commands | `overlay put\|status\|clear`, `ab`, `ab --read`, `budget`, `budget --read [--against] [--write]`, `budget --stale`, `replay`, `replay --read`, `checks`; options `--trace` (on `send`, `run`), `--phone` | 22.4 to 28 |
| helper options | `--phone`, `--browser <package>`, `--keep-traces <dir>` | 26, 27 |
| shim modes | `SHIM_DEVICES=phone` and `both`; `SHIM_RECORD` | 26.6, 29 |

**21.3 The builders, by file**

| Builder | Owns (no one else edits these) | Builds |
| --- | --- | --- |
| **R**, relay and the cloud's tool | `relay/server.mjs`, `relay/bench.mjs`, `relay/notes.mjs`, `relay/overlay.mjs` (new), `relay/test.mjs`, `relay/README.md`, `relay/docs/operations.md`, `tools/bench/bench.mjs` (and any `tools/bench/cmd/*.mjs` it splits off), `tools/bench/test-tool.mjs` (new), `tools/bench/budgets/` | 22 whole but the page's part; every route, field and limit of 23 to 29; every tool command |
| **P**, the page's bench | `bench.js`, `index.html`, `extras/perfrun/perfrun.js`, `packages/hello/` (its `src/` and built files), `packages/index.json` (the scan's output only: P runs `node packages/hello/src/build.mjs`, then `node tools/packages/scan.mjs`, before its rounds), `bench/plans/`, `bench/probes/`, `tools/bench/test.mjs`, `tools/smoke.mjs`'s `bench` block if it needs it | 22.3, 23.2, the replay step (24.4), 25.2, the phone's wake lock (26.5) |
| **N**, the notebook and the menu | `extras/notebook/notes.js`, `shared.js`, `notes/index.html`, `tools/notes/test.mjs` (new) | the replay snapshot (24.2), the test list (28.2, 28.4) |
| **A**, the adb helper | `tools/bench/adb/` (`adb.mjs`, `test.mjs`, `shim/`, `README.md`) | 26, 27, 29 helper side |

**Order.** R's first milestone is committed on R's branch before the rest: every route, `PAGE_CMDS`, `ADB_CMDS`,
`JOB_FIELDS`, `parseAdb`, the `next` answer's `ov`, the notes' fields, with `relay/test.mjs --bench`, **and every tool
command the other rounds call**: `send` and `run` with `--trace` and `--phone`, `show` of `trace`, `phone` and `record`
outs, `overlay put|status|clear`, `ab`, `budget`, `replay` with their `--read` forms. N, P and A each merge R's branch
into their own (`git merge`, no rebase) before their end-to-end rounds. Inside R and P, A/B and budgets come before the
overlay (the overlay saves least: a push to `dev` is a minute or two, and 23 already tests both arms in one deploy).
Merged to the integration branch in the order **R, A, N, P** (P's rounds in `tools/bench/test.mjs` need the other three).
No builder edits a file of another's; the seams across owners are fixed here:

- `index.html`'s developer card gains `#devChecks` (P's file) calling `HOST.notes && HOST.notes.checks &&
  HOST.notes.checks.open()` (N's API, 28.2): P adds that button exactly so; it works once N is merged.
- P's `replay` step reads the note's `snap` (24.2 is the contract), fetched through the notes' existing `GET
  /api/notes/<id>`.
- The snapshot reads the head from three.js's XR camera in `notes.js` (as `grabXR` already calls
  `r.xr.getCamera(HOST.cur.peek('GL.camera'))`): no seam in `index.html`, no extra pose query.
- P's replay round (30.1) takes its snapshot through N's API with no job running (it moves the pretend seat,
  `window.__xrSeat`, then starts and stops a note), since `snap()` refuses while a bench job runs.
- `tools/smoke.mjs`'s Debug-tab assertions (the frame rate and developer mode blocks: its height, at most 1500 px) are
  nobody's: N keeps the tab's height (the *Test list* button shares *What is new*'s row) and the integrator fixes an
  assertion that still breaks.

**21.4 The integrator only** (after the four merges, in this order): `sw.js` `VERSION` bumped once; no new app file, so
`SHELL`, `APP_FILES`, `APP_DIRS` and `SHELL_FILES` are unchanged (`relay/overlay.mjs` is the relay's own, `tools/` is not
served); `node tools/packages/scan.mjs` (hello's switch, 23.2), `node tools/release.mjs` (the shell's id and `MODS_FP`
change with `bench.js` and `notes.js`), `whatsnew.json` written by hand; `docs/agents/shell.md` (*The headset bench*: one
paragraph a feature, pointing here), `docs/agents/testing.md` (the new rounds of 30.1), `docs/agents/layout.md` (the new
files), `node tools/docs/toc.mjs` after those, `AGENTS.md` (one line: the shorter loop, this section), `README.txt` (one
line: the developer's test list), `tools/notes/SPEC.md` (two lines pointing at 24.3 and 28.3), and section 31 here from
the builders' reports. On `dev` only the cheap checks (`node --check` on changed files, the builds' `--check`, the scan's
and the release's `--check`); the suites of 30.1 before `main` moves, with `tools/collab.mjs --menus` and `--quick`
since N touches `shared.js`.

**21.5 Security, in this file's terms**

- **The password is shared by every device of the owner's** (1.1). With it alone and `--bench-overlay` on, anyone can
  serve a story's code to a page in bench mode (22): the same reach as a script step (14), so it is a switch of its own,
  never on the main site's relay, behind the password even on a loopback address, cleared by every restart and after at
  most 12 hours (1.1's second exception). The tool refuses to overlay through `https://main.lab.lbi-netmed.com` or
  `https://stories.lbi-netmed.com` whatever the relay says.
- **An overlay is uncommitted code served to a headset in the owner's home, so its bytes need the overlay's secret.**
  Every overlaid answer (the index, a file, a left-out file's 404) needs the cookie `benchOv=<tok>`, a random 128-bit
  token made at every commit or clear, compared in constant time; a request without it gets exactly what it got
  before, 404s included. The token is handed only in `GET /api/bench/next`'s answers to a page (behind the password),
  never in the ping, a log line or a link. The cookie lives 90 s, is set again on every answer (at most 20 s apart) and
  cleared on `pagehide`, so a headset that sleeps or a tab that closes drops it within 90 s, and a lingering one is
  useless once the overlay changes or ends (a new token). No `Domain`, so it never reaches another host. An address with
  a fingerprint (`?v=`) is only ever answered with the bytes of that fingerprint (22.2). While a cookie holds, that
  browser's service worker keeps the overlay's index and files as its offline copy (dropping the deploy's copy of those
  files); the first index read after the overlay ends brings the deploy's back (`HOST.offline.again`): a bench headset
  is a test device. The headset's bench line names the overlay while it holds (*overlay: cdk5 until 14:05*); the relay's
  log names keys, fingerprints and times, never a file's bytes or the token.
- **A replay snapshot holds one head pose and the story's state** (24): developer mode only, never on the main site's
  host, never in a shared room or during a bench job, taken only at Record, sent only to a relay whose ping says
  `bench: true` (another relay drops the field), deleted with its note, never committed and never in a log line; the
  Debug tab says it is taken and switches it off (`devReplay`). No movement track is kept anywhere.
- **A screen recording may show the room through passthrough** (29): only when a job asks, never on a phone; the helper
  deletes the file it made on the headset after pulling it; the video stays on the owner's computer (its temporary
  folder) and only a still goes to the relay, as a devshot (14 days, as every devshot). Never committed.
- **A trace covers the whole browser, every tab** (27): the owner closes other tabs first; it is reduced on the owner's
  computer, keeping only Chromium's own event names from a fixed list (any other name is counted as `other`), and no
  `blink.user_timing` (a page's own mark names); only the small table goes to the relay; the raw file stays only with
  `--keep-traces`.
- **A phone is the owner's own** (26): its pictures are the bench page's only (DevTools' `Page.captureScreenshot`), never
  `screencap` or Meta's capture service (which would show notifications and other apps); `record` is refused on it; a
  separate browser for the bench (`--browser com.chrome.beta`) keeps the relay's password and bench mode out of the
  owner's everyday Chrome.
- **Test marks** (28) stay on the device; a fail goes as an ordinary note tagged `check: { version, id }`. Anything the
  tool prints from a note has its control characters stripped.
- **The repository's rules** (AGENTS.md): page and story files from one version (22.1, the `needs` check 22.2); every
  listener the bench and the notebook add at run time (the wake lock's, the cookie's `pagehide`, the dialog's buttons)
  added under `HOST.quietly`;
  headset settings never in `state()` (none is touched; jobs still borrow them, 6.3); the owner's scene files never
  uploaded into the repository (the overlay takes `packages/<key>/` files only, and only into the relay's memory); sound
  is the shell's (no step makes a sound; a job is muted as ever, 3).

**21.6 What the owner does on their own computer and on Coolify**

1. Coolify, the test place (`dev`) only: add `--bench-overlay` to `RELAY_ARGS` beside `--bench`. Never on `main`'s relay.
   Each deploy restarts the relay and so clears an overlay (intended: the push supersedes it).
2. On the computer: `git pull`, then restart the helper (`node tools/bench/adb/adb.mjs --watch`).
3. The phone (26.7): developer options and USB debugging on, plugged in, the computer allowed; Chrome Beta installed
   for the bench and opened once (recommended: the relay's password and bench mode then stay out of the everyday
   Chrome); then `node tools/bench/adb/adb.mjs check --phone --browser com.chrome.beta` and, in a second terminal beside
   the Quest's, `node tools/bench/adb/adb.mjs --watch --phone --browser com.chrome.beta`. A screen lock with a PIN keeps
   the phone's lock screen up (the helper cannot pass it); none or a swipe lets it wake the page. Keep it charging.
4. Optional: `ffmpeg` and `ffprobe` on the `PATH` (the recording's still, its size and darkness, 29.2). A recording stays
   in the computer's temporary folder (the helper prints where) until the owner deletes it.
5. The Quest 3 run of 30.2, then the test list (28) on the headset once the release is deployed.

## 22. Overlay: story files without a deploy

**22.1 Decisions.** (1) **Packages only.** An overlay replaces files of story packages the deployed checkout already lists
(`packages/<key>/`, the files its index entry names); never a shell file, `stories/studio.js` or `bench/`. A story the
deploy does not have is taken only when asked for by name (`put --new`, the commit's `fresh: true`; the owner, 23 December
2026, for a story whose branch may not go to `dev` yet): the tool runs `tools/packages/check.mjs` on it first, since the
relay repeats none of that, and only pages with the token ever see it (21.1.4 left new packages out). (2) **The index decides.** A page takes a
package's files by the fingerprints in `packages/index.json`; so the overlay serves an overlaid index, and the page,
the service worker, `HOST.live`, `HOST.swap` and the bench's `expect` (18) all follow it unchanged. (3) **Only with the
secret.** Every overlaid answer needs the cookie `benchOv=<tok>`, the overlay's random token, handed only to a page in
bench mode by `next` (22.3); everyone else (a colleague trying the test place, the owner's phone outside bench mode,
anyone who guesses a cookie) gets exactly the checkout's answers. (4) **An address names its bytes.** A file asked with
`?v=` is answered with overlaid bytes only when `v` is that blob's own fingerprint (main.js: the overlay's package
fingerprint); any other `v`, the deploy's included, gets the checkout's file, so the service worker's kept copies
(answered at once since v219) never hold one fingerprint's address with another's bytes. (5) **In memory.** The relay
keeps an overlay in memory (blobs and overlays together at most 64 MB): a restart, i.e. every deploy, clears it, and
nothing is written into the app's folders (still "no endpoint writes to them"). Any push to `dev` restarts the relay and so drops an overlay, a push of docs or tools alone too (it shows no sign of it: no release, no `packages/index.json` change); `overlay put` again once `status` shows the headset asking again (`docs/agents/bench.md`, "After a push"). (6) **Not `--watch`.** The test place
runs no `--watch`, and its stream goes to every page; the page re-reads the index when `next`'s answer says the overlay
changed (22.3), and a job's `open` reads it anyway (18).

**22.2 The relay** (`relay/overlay.mjs`, `makeOverlay({ root, log, fingerprint })` returning `{ api, lookup, ping,
sweep }`; `relay/api/bench.mjs` gives it the route behind the password, one lookup in `serve()` (`relay/api/files.mjs`) before `path.join(REAL, ...)`, the ping
fields and a call in the 5 s `benchSweep`).

- **Start.** `--bench-overlay` without `--bench`: *--bench-overlay is a part of the headset bench: give --bench with it*;
  without a password, on loopback too: *--bench-overlay needs the relay's password ...* (exit 1, as 14's switch). With no
  password a request whose `Origin` is not the relay's own is refused 403, as the bench's. Without the switch every
  `/api/overlay` path answers 404 `{ error: 'this relay has no overlay' }`.
- **`POST /api/overlay/blob?name=<path inside the package>`**: the body is the file's bytes (any type, at most 16 MB).
  Answers `{ fp, bytes }`, `fp` computed as `tools/packages/scan.mjs`'s `fileFp` (text by the name's extension, `TEXT`,
  BOM stripped; else latin1; `relay/overlay.mjs` keeps its own copy of `TEXT`, since `tools/` is not in the relay's
  image, and the relay test compares it with `scan.mjs`'s). A blob is **kept by its content**: under `<fp>` with the
  name's text rule (`t` or `b`) beside it, never by name, so two keys' `main.js` never meet. Uncommitted blobs are
  dropped after 15 minutes. `name`: segments of `[A-Za-z0-9._-]`, none starting with a dot, at most five, no `src` first.
- **`POST /api/overlay/<key>`** `{ entry, ttl, fresh }`: `entry` is the package's entry exactly as the uploader's scan wrote it;
  `ttl` seconds, 10 to 43200, default 7200. The relay checks, in order, and answers 409 `{ error }` naming the first
  failure: the key is in the checkout's own `packages/index.json` (*not a package of this deploy*), or `fresh` is `true` (a new
  story: every file a blob, `main.js` and `story.json` among them, its `api` one a story here has, its `base` `''`); every path of
  `entry.files` is a blob's with that fingerprint (by the path's text rule), the checkout entry's with the same
  fingerprint, or what this key's overlay already holds (*<path>: neither uploaded nor the deployed file*); `entry.fp` is `fingerprint` of the lines `"<path>
  <fp>"` joined by `\n` in `entry.files`' order (*the entry's fingerprint does not match its files*); `bytes` is the sum
  of the files' sizes; every field but `fp`, `bytes` and `files` equals `story.json` as it would be served (blob or
  checkout), parsed (*story.json and the entry differ*); `api` is the checkout entry's; `needs`, when given, is at most
  `version.json`'s `shell.n` (*cdk5 needs shell 251, this deploy serves 249*: the page would refuse it). A checkout file
  the entry leaves out is served 404 to a page with the token while the overlay holds. At commit the named blobs' bytes
  are **copied into the overlay's own map** under `<key>/<path>` (served only from there; a later upload changes
  nothing committed). 413 when blobs and overlays together would pass 64 MB (one cap, checked at every upload and
  commit; the uploads a commit takes are counted once, as its copies). Answers `{ key, fp, base, until, files, bytes }` (`base` the checkout's fingerprint). The uploads the entry
  names are dropped at the commit (copied, or the deployed file taken instead), so none is left *waiting* (the Quest's
  first run, 31.4). A second post for a key replaces the first. Every commit and clear makes a new token (`crypto.randomBytes(16)`, hex) and a new `gen`.
- **`POST /api/overlay/<key>/clear`**, **`POST /api/overlay/clear`**: `{ ok, cleared: [keys] }`. The sweep drops a key
  past its `until` (a new token), and uncommitted blobs after 15 minutes.
- **`GET /api/overlay`**: `{ on, gen, keys: { <key>: { fp, base, at, until, files, bytes, sent: [paths], main } }, blobs,
  bytes }` (`main`: the entry's `main.js` fingerprint, for `status`; `has`: the held files' fingerprints, so a second `put` sends
  only what changed; never the token).
- **Serving** (`lookup(segs, url, req)`, called with `serve()`'s segments after `appFile` passed; it returns `{ buf,
  type, fp }`, a 404, or `null`, and `relay/api/files.mjs` sends a buffer through the same HEAD, ETag and one-range code as a
  file, refactored to take a buffer, so a narration MP3 in an overlay answers `Range` as now). Nothing is overlaid
  unless the `Cookie` header's `benchOv` equals the current token (`crypto.timingSafeEqual` on equal lengths); then:
  `packages/index.json` with at least one key overlaid: the checkout's index with those entries replaced (a new story's
  after the checkout's own, `order` as it is),
  `JSON.stringify(j, null, 2) + '\n'`; `packages/<key>/<path>` of an overlaid key: the overlay's bytes when `v` is absent
  or equals their own fingerprint (main.js: the overlay's package fingerprint), the checkout's file for any other `v`;
  404 for a left-out file; else `null` (the checkout, as now). Overlaid answers are `Cache-Control: no-store`, `Vary:
  Cookie`, `X-Bench-Overlay: 1`, their type by extension, gzip for text. The dot, backslash, NUL and `appFile` checks run
  first, unchanged.
- **Ping** (for the tool and `status`): `benchOverlay: true|false` beside `benchScripts`; `overlay: { gen, until (the
  earliest), keys: { <key>: { fp, base } } }` while one holds, else `null`. **`next`'s answer to a page** (not to a
  helper, `role=adb`) carries `ov`: the same with `tok`, or `null`; with `benchOverlay` off, nothing.
- **Log lines** (4.4's rule): `overlay <key> on <fp 8> (<n> files, <KB> KB) until <hh:mm>` (a new story's `overlay <key> (new) on ...`), `overlay <key> cleared`,
  `overlay <key> expired`, `overlay dropped <n> blobs`. Never a path's bytes, a name beyond the key, or the password.

**22.3 The page** (`bench.js`, P): on every `next` answer while bench mode listens (not `held`) with `ov` set, it sets
the cookie `benchOv=<ov.tok>` (21.2: `Max-Age=90`, renewed by each answer, at most 20 s apart); it clears it on
`pagehide` (not on `visibilitychange`: a page may read as hidden during an immersive session), when bench mode goes
off or is held, when an answer's `ov` is null, and on a `BENCH_DENY` host it never sets it and clears one found. When
`ov.gen` differs from the last one read, or `ov` appears or goes, it calls `HOST.packages.read()` (so within 20 s of a
`put`, `clear` or expiry, not the ping's 60 s cache): a package on show whose fingerprint changed
is swapped by `HOST.live` at a quiet moment between jobs, and the next `open` swaps it (18) whatever. `sigNow` (18) takes
for each key `ov`'s `base` instead of the index's fingerprint when the index's equals the overlay's, and its `pk` is
the bench's own `HOST.fingerprint` of the sorted lines `"<key> <fp>"` (the shell's `HOST.live.sig().pk` would see the
overlay); a story whose `base` is `''` is left out of it whole, its entry kept while it is on show after the overlay's end
too (the same story deployed later is a new entry and counts):
**an overlay or its end never posts the automatic plan**. The open's `out` gains `ov: true` when the
fingerprint it loaded is the overlay's; the report gains `overlay` (`ov` without `tok`, fingerprints cut to 8); the
bench line adds *overlay: <keys> until <hh:mm>*; `siteFresh`'s failure adds *(an overlay of <key> ended?)* when the last
`ov` had one for that key. The token is never stored, logged or put in the report.

**22.4 The tool** (`bench.mjs`, R):

```
node tools/bench/bench.mjs overlay put <key ...> [--build] [--new] [--ttl 2h|<s>] [--dry] [--root <dir>]
node tools/bench/bench.mjs overlay status
node tools/bench/bench.mjs overlay clear [<key ...>]
```

`put`: with `--build`, `node packages/<key>/src/build.mjs` for each built key, then `node tools/packages/scan.mjs`;
without, `scan.mjs --check` and stop (exit 1) when the index is not current. It reads `GET /api/overlay` (exit 2 *This
relay has no overlay: start it with --bench-overlay (the test place only)*), the relay's own `packages/index.json` (no
cookie: the deploy's), and for each key sends the files whose fingerprint differs from the deploy's (blobs), then the
entry; a key whose entry equals the deploy's is *already served* and skipped, and an overlay still held for it is
cleared (*its overlay cleared*; `--dry`: *would be cleared*), so bench pages get the deploy's files again. A key the deploy
does not have is refused without `--new`; with it `check.mjs packages/<key>` must pass, every file is sent and the deploy's
fingerprint is said as *new*. **The shell must match**: it compares the
checkout's `version.json` (`shell.id`, `shell.n`) with the relay's own and refuses (exit 1) when they differ: *the test
place serves shell 249 (…), this checkout 250: push to dev first* (a shell change committed but not pushed is not in `git
status`; with the test place's shell the newer: *this checkout is behind, pull first*); an uncommitted changed file outside `packages/` (from `git status`) is named too: *index.html, bench.js changed
here: shell files are not overlaid, push them*; a `version.json` that differs from the relay's only in the `packages`
entries of the keys being put is no shell change (3 December 2026: `tools/release.mjs` run after a package-only change
writes that package's new fingerprint there, and the put was refused). **Never a file git ignores**:
of the files to send, those `git check-ignore` names (a tracked file never is; a folder outside a git checkout ignores
nothing) are left out of the entry, its `fp` and `bytes` counted again, and the output says which (*Left out, as git
ignores them ...*): the scan walks the folder, and the owner's own scene files must never leave the computer by
accident. The overlay's fingerprint is then not the checkout's index's, so a job needs `--fp <key>=<fp>` or `--any-fp`.
Prints key, files sent, KB, the deploy's fingerprint, the overlay's, until. `status` adds which headsets run it: the
report's `loaded[key]` is the `main.js` the page ran (`HOST.fp`, not the package's fingerprint), compared with the
overlay's `main` (31.4); when the overlay's `main.js` is the deploy's, a page whose index (`packages[key]`) is the
overlay's with that story on show is listed *(its index; main.js is the deploy's)*. `send`, `run` and `whole` print one line *Overlay: cdk5 (until 14:05)* when one holds; their `expect`
(18) is the checkout's, which after `put` is the overlay's, so a job never measures the deploy's files by mistake, and
one sent after the overlay ended fails its open as *not deployed yet?*. `--dry` prints what would be sent.

**22.5 Untested on a headset**: the cookie in Quest Browser and its service worker's fetches, the swap of the story on
show between jobs, and the minute from `put` to the headset's open.

## 23. A/B in one job

**23.1 Decisions.** (1) A change ships **behind a switch read from the bench**: `HOST.bench.ab(name, dflt)`, so a
story needs nothing of the shell and works on an older one (`HOST.bench && HOST.bench.ab ? HOST.bench.ab('crowds.grid',
0) : 0`). Outside a job that set it (and so outside bench mode, which needs developer mode) it is always `dflt`: the
shipped behaviour. The switch is the device's, in memory only (a reload forgets it), never in `state()` or
`collab.state()`, never stored. (2) **Alternate inside one job**, so the headset's temperature, the room and the session
are the same for both. **The default order is ABBA repeated** (`rounds` 2: ABBAABBA): it cancels a drift that grows
evenly with time exactly, while ABAB leaves half a stretch's drift on B; `order: 'abab'` gives the owner's ABAB. (3)
**The same seconds for both**: a step with `t` seeks there before every stretch, so A and B see the same scene.

**23.2 The page** (P). `HOST.bench.ab(name, dflt)`: the job's value for `name` while bench mode is on and a job or its
`ab` step set it, else `dflt`; a Map lookup, cheap every frame. Names `^[a-z][a-z0-9-]{0,31}\.[a-z0-9-]{1,32}$` (the
story's key, a dot, the switch); values a number, a boolean or a string of at most 80 characters. Every switch is cleared
as the job ends (done, failed, cancelled, switched off). The probe and script `api` gains `ab(name, value)` (set for the
rest of the step's job). **The step** `{ cmd: 'ab', name, a, b, sec (2 to 120, default 10), rounds (1 to 8, default 2),
order ('abba' default, 'abab'), settle (0 to 30 s, default 2), t (story seconds, optional), play (bool, default false),
rays (a preset of 7, optional) }`: for each stretch of the order, set the switch, seek `t` (with `play`) when given,
wait `settle`, then on until the story's builds are done (`HOST.cur.peek('GL.jobPend || (typeof PRIME !== "undefined" &&
PRIME.q.length > 0)')` falsy, a fixed expression; at most 30 s more, else the stretch says `settled: false`), place the
fixed view again (15), then measure `sec` (or a measured `rays` sweep of `sec` when `rays`). **A switch must be read
every frame or at a set's rebuild**: one read only while the story loads never takes effect, as the step never reopens
the story (compare such a change with two jobs). A story's README says which kind its switch is.
Its `out`: `{ name, a, b, order: 'ABBAABBA', sec, settle, segs: [{ arm: 'a'|'b', k, w0, w1, n, mean, p50, p95, max,
miss, js, calls, tri, view }], arms: { a: { n, mean, p95, miss, missPerSec, js, calls, tri }, b: {...} } }` (`w0`, `w1`
the headset's `Date.now()` at each stretch's ends, for the helper's GPU rows). `packages/hello` gains the example switch
`hello.many` (0 to 200 more cubes, default 0), documented in its README as *Switches for the bench*, the test's subject.
A story that ships a switch says so in its README beside the switch's default.
The shell's own switch: `home.bands` (`home.js`, v274; default false: a lit Stories card sent whole; true: only its
outline's bands, v273's way; read each frame), described in `docs/agents/shell.md`. `engine.text` (the shared part `vfont`,
`tools/engine/e6_panels.js`, v289; default 1: the text memo on; 0: every font set and every width measured, the same
pixels; read at each `panelTick` and `labelPaint` of every story, the home and the studio's labels). `engine.hover` (the
shared `panelTick`'s button patches, `tools/engine/e6_panels.js`, v291; default the stated constant `HOVER_PATCH`: 0 for the
stories and the Stories screen, 1 for the studio; 1: a change of what is pointed at repaints the pane whole and sends only
the lit rectangles, not the whole card; the studio's own small-canvas patches are its own way behind `HOVER_OWN`; read at
every `panelTick`, never only at load; a taker opts a pane out with a stated `panelHoverOK(P)`, which none does), described
in `docs/agents/shell.md`. `engine.strips` (the shared `panelTick`'s whole paint at a chapter change, `tools/engine/e6_panels.js`,
v399, the Cloud Forest test scene, plan row CF; default 0 since v400 (the q3x A/B of 21 December 2026 lost by the missed-frame rule, `docs/agents/stories.md`), 1 turns it on: a whole paint of a story's main card or foot that a chapter
change in story mode asks for is put off one tick, then the main card goes to its texture in 4 strips of 300 rows, one a
tick, its mipmaps after the last, and the foot whole; Sharp text's layer write of the panel waits from the put-off frame
through the last strip's and comes the frame after at the earliest, the foot's with the main card's; a
number from 2 to 8: that many strips; 0: as before v399, byte for byte; read at every `panelTick`, so an `ab` step needs no
reopening; the Stories screen and the studio never meet it), described in `docs/agents/shell.md`. `engine.split` (the
shared `panelTick`'s whole paint of a story's main card or foot in a headset session, `tools/engine/e6_panels.js`, v401,
the Cloud Forest test scene, plan row CF; default 1 in v401, from the q3x control of 21 December 2026: painted and uploaded in
one frame cost a missed frame, painted now and uploaded the next frame did not; default 0 since v402: its q3x A/B across
real chapter changes lost by the missed-frame rule in all four rounds, `docs/headset-runs.md` part 126; 1 turns it on): the card painted whole is not sent in
that frame's render but at the next frame's look, before the render (`renderer.initTexture`), and Sharp text's layer
write waits through both frames (`P.stf`), the foot's with the main card's; acts only with `engine.strips` at 0, on
three.js r187, on a texture already on the card, never for a forced paint, the Stories screen or the studio; 0: as
before v401, byte for byte; read at every whole paint it could put off, so an `ab` step needs no reopening), described in
`docs/agents/shell.md`, "A card painted in one frame, sent the next". `sharp.read` (Sharp text's write of a panel into its layer, `index.html`, plan row M2b,
single-frame hitches, December 2026; default 0: `UNPACK_ROW_LENGTH` put back to 0, not read; 1: read back first, as
before, a wait for the GPU process each write; read at each write), described in `docs/agents/shell.md`, "Sharp text".
`net.sel2` (the shared network viewer's neighbours' links, NETD in `tools/engine/e2_scene.js`, plan row V5, December 2026;
default `DRAW.sel2`, 4,000, and never more: a job's count of a selection's neighbours' links, 0 none; read at each
selection and each frame while one is shown, a change choosing them again, so the step needs no reopening; for every
network story and the studio's data networks), described in `tools/nets/SPEC.md`, "The neighbours' links".

**23.3 The tool** (R): `node tools/bench/bench.mjs ab <story> <name> <a> <b> [--sec 10] [--rounds 2] [--order abba|abab]
[--settle 2] [--t s [--play]] [--explore [--tab n]] [--rays sweep] [--view ...] [--hs id] [--no-wait] [--dry]` posts one
job (`open`, `explore` when asked, `wait` 8 in explore, the `ab` step; fair settings, `expect`, `adb: true`; `limit` the
stretches' time plus 300 s) and prints the table; `ab --read <id|file>` prints it again. One table: a row for A, one for
B, one for *B - A* (missed a second, the headset's GPU busy from `gpuOf` over each stretch's `w0`..`w1` with the
stretch's first and last VrApi row dropped, their clock being up to a second off (9.5), script ms, mean ms, p95,
longest, calls an eye, triangles k), then a row a stretch; under it the verdict, **in this order**: missed frames a
second, then GPU busy, then script ms, each compared with the arms' spread (stretch to stretch): *B misses 3.1 fewer
frames a second*, *B's GPU is 12 % less busy, more than either arm's spread (2 %, 3 %)*, *within the spread: no difference
shown*; a figure measured in fewer than two stretches of either arm has no spread, so no verdict: *not enough stretches
measured (A 1, B 2; two an arm at least): no verdict*. On a vsynced headset the mean frame time sits at the refresh period while neither arm misses, so mean ms
enters the verdict only when either arm misses. A value a switch takes is parsed as JSON where it parses. **The helper's
rows come after the job** (at its next 5 s round, 3 s after a Quest's job ends, 6 s after a phone's): when the record
asked for them (`adb: true`, not yet the object) and a helper is beside the headset that ran it, the tool reads the record
again every 2 s for up to 15 s before printing, then prints what there is and says *`ab --read <id>` may have them
later*. `send`, `run`, `script` and `whole` wait the same way (they print VrApi rows); `budget` and `replay` do not.

**23.4 Untested on a headset**: whether the build wait catches a switch that rebuilds (the crowds' grid), and the GPU
column (the helper's rows come after the job).

## 24. Replay: the owner's report as the reproduction

**24.1 Decisions.** (1) **A snapshot first** (the critics, 30 November 2026: for "it was slow or wrong here" the view and
the story's state are most of a report's value; 30 s of poses and presses matter only for a press or hover bug, and
replaying them every frame lags three.js's own pose read by a frame, needs a two-hand rays seam and keeps a person's
movements). In developer mode a note recorded in a headset session carries a snapshot taken as Record is pressed: the
story, its fingerprint, mode, chapter, story time, tab, `collab.state()` and the head's pose relative to the story's
frame (`GL.rig`). The bench reproduces it: opens the story, seeks or enters explore, applies the state, places the fixed
view and moves the head once to where it was. Recorded movement and presses come later, as a design of their own, only
if a press or hover report needs them. (2) **Relative to the story's frame**, so the bench's own placement does not
matter. (3) **A regression check is a replay of a kept note** (`bench.mjs replay <note>`, again after a fix), not a
committed file.

**24.2 The snapshot** (N, `notes.js`, `HOST.notes.replay.snap()`). Read once, when called: no frame hook, no buffer.
It returns null unless developer mode is on, a session runs, no shared room is joined, the host is not `BENCH_DENY`'s,
no bench job runs (`HOST.bench.hold()`), `devReplay` is not `'off'` and the relay's last ping said `bench: true`.

```json
{ "v": 1, "at": 1796100000000, "release": "networks-v250", "shell": "688eb71964f0fabd",
  "story": "cdk5", "fp": "1a2b3c4d5e6f7a8b", "xr": "ar",
  "mode": "explore", "chapter": 3, "t": 212.4, "playing": false, "tab": "net",
  "head": [0.0123, 1.6021, -0.0441, 0.0101, 0.2232, -0.0040, 0.9747], "rigS": 1,
  "state": { }, "big": false, "settings": { } }
```

`head`: the head's position and quaternion in the story's frame, `inverse(rig) * cam`, where `cam` is three.js's XR
camera's `matrixWorld` as three.js last updated it (read as `grabXR` reads it, `r.xr.getCamera(HOST.cur.peek(
'GL.camera'))`: reading is allowed, only recomposing the eye cameras is the shell's) and `rig` is
`HOST.cur.peek('Array.from(GL.rig.matrixWorld.elements)')` (a fixed expression); four decimals; `rigS` the rig's scale.
`state` is `HOST.cur.collab.state()` (over 16 KB it is left out and `big: true` said); `settings` perfrun's
`info().settings`. No name, room code or address. A note's `start()` in a session calls `snap()` and puts the result in
the note's body as `snap`; the note goes by the notebook's own sending and outbox, and turning `devReplay` off drops
`snap` from notes still waiting there. The Debug tab's Notes page says *With the story's state and where you stood (test
relay only)* and has the row *Snapshot with notes: on/off* (`devReplay`).

**24.3 The relay** (R, `relay/notes.mjs`). `parseNote` takes `snap` only on a relay with `--bench` (another drops it
without a word) and checks it: at most 24 KB as JSON; `story` `^[a-z][a-z0-9-]{0,31}$`; `fp` 16 hex digits; `head` 7
finite numbers; `t`, `chapter`, `rigS` finite; `mode`, `tab`, `xr` strings of at most 32 characters; `state` an object.
A snapshot that fails is dropped, the note kept, and the answer says `warn: 'snap: <why>'`. `parseNote` ignores a
`replay` field. `summary(n)` gains `snap: { story, mode }` and `check` (28.3), so the notes list shows both. The snapshot
lives and dies with its note: no new route, file, store method or sweep. The log line is the note's, nothing of the
snapshot.

**24.4 The player** (P, the step `{ cmd: 'replay', note, measure (bool, default true) }`; needs a session). It reads the
note (`GET /api/notes/<id>`, the password) and refuses a snapshot whose `story` is no package or story key of this page,
or whose `head` is not 7 finite numbers (*the note has no usable snapshot*). It opens `story` as `open` does (its
`expect` is the snapshot's `fp`: a different fingerprint is said, `fpSame: false`, and the replay still runs), seeks `t`
(playing as `playing`) or enters explore and its tab, applies `state` with `HOST.cur.collab.apply` (the page is in no
room: nothing is published), places the fixed view, then moves the head once: the target `rigNow * head` in the fixed
view's space goes to `HOST.xr.benchShift({ x, y, z, q })` (P extends 15's `benchShift` with an optional `q`, the head's
turn in that space, made in the same one placement: nothing per frame). Then it waits 1 s, measures 5 s when `measure`,
and takes a `pic`. Its `out`: `{ note, story, fp, fpSame, mode, chapter, t, err: { mm, deg } (between the target and
the head three.js reports after the placement), same (the story's `collab.state()` after apply equals the snapshot's),
diff (the top-level keys that differ), seg, pic }`. **What it does not reproduce**: the movement before Record, the hands,
passthrough and occlusion's depth, sound, and anything random in a story.

**24.5 The tool** (R): `node tools/bench/bench.mjs replay <note id> [--no-measure] [--hs id] [--no-wait]` posts the job
(fair settings, `adb: true`) and prints the story, the fingerprint (*same as recorded* or not), *same state* or the keys
that differ, the gap in mm and degrees, the measure row and the picture; exit 1 when the state differs. `replay --read
<id>` prints it again. **Untested on a headset**: `benchShift` with a turn on Quest Browser.

## 25. Budgets: counts per chapter, measured on the headset

**25.1 Decisions.** (1) **What the page can count exactly**: draw calls, triangles, points and line segments (three.js
r128's `renderer.info.render`, summed over the frame by `HOST.perf`), programs compiled (`renderer.info.programs`),
textures and geometries held (`renderer.info.memory`), and bytes uploaded to the GPU (counted by wrapping the context's
upload calls during the step). r128 culls once against both eyes' joined frustum and draws the list once an eye, so a
frame's count divided by the session's views is the count an eye; a frame's count also holds its offscreen passes
(PRIME's 1x1 draws, a story's own render targets), which are drawn once, not once an eye: they are included, divided
like the rest, and a baseline compares like with like. Not counted: GPU time, fill and overdraw (the helper's VrApi rows
and the trace say those). (2) **On the headset, per device.** These counts are the same from run to run on one device
with the same view and settings, but not between devices: a set that picks detail from the eye's pixels and field of
view draws differently (the crowds: 88 draws an eye on a 1280 x 800 page, 736 on the Quest 3, docs/agents/stories.md).
So a baseline belongs to one device model and is taken with the fair settings and the fixed view; a run whose eye size,
scale, views or view differ is *NOT COMPARABLE*. (3) **Draws per chapter, the rest per run.** Draw calls, triangles,
points and lines depend only on what is on show, so they are per chapter (after the seek and a settle) and explore.
Programs, textures and geometries persist in the renderer and an upload is paid once, so they depend on what was
visited before: they are one total for a whole run of every chapter in order, never a chapter's number; a run with a
chapter list reports none of them (no `run` row; since 7 December 2026 each of its rows has `up`, the KB uploaded
while it was sought and measured, 25.2).

**25.2 The step** (P): `{ cmd: 'budget', sec (1 to 10, default 3), settle (0 to 10, default 2), chapters ('all' default,
or a list of indices), explore (bool, default true), why (bool, default false) }` after an `open`. Most of it exists: perfrun's segment already
records `calls`, `tri`, `lines`, `pts` and `js`, and `extras()` `tex`, `geo` and `prog` (bench.js). For each chapter in
order: `seek` (paused), wait `settle` and the build wait of 23.2, place the view again, a segment of `sec`; then explore
(enter, wait 8 s, a segment). New are `views` and the division by it (added to every segment's and `measure`'s out, not
only this step's), and the upload counter. The wrap, only while the step runs, puts own properties on
`HOST.renderer.getContext()` for `texImage2D`, `texSubImage2D`, `compressedTexImage2D`, `texImage3D`, `bufferData`,
`bufferSubData` (bytes: an `ArrayBufferView`'s `byteLength`, a number size as given, an image, canvas, video or bitmap
source width x height x 4) and deletes them after. `out`:

```json
{ "story": "cdk5", "fp": "1a2b3c4d", "device": "quest-3", "views": 2, "eyeW": 2064, "eyeH": 2208, "scale": 1,
  "view": "fixed", "sec": 3, "settle": 2,
  "chapters": [ { "ch": 0, "n": 216, "calls": 61, "callsMax": 64, "tri": 412.3, "triMax": 415.0, "pts": 0, "lines": 51.5,
                  "up": 9216 } ],
  "explore": { "ch": null, "n": 216, "calls": 54, "...": "the same fields" },
  "run": { "upKB": 20480, "progs": 14, "tex": 31, "geo": 120, "kinds": 23,
           "by": [ { "fn": "texImage2D", "src": "canvas", "w": 1024, "h": 1024, "n": 3, "objs": 1, "KB": 12288 },
                   { "fn": "bufferData", "src": "Float32Array", "bytes": 1048576, "n": 4, "objs": 4, "KB": 3600 } ] },
  "warm": { "held": true, "was": "on", "done": 3, "of": 17 } }
```

`calls`, `tri` (thousands), `pts`, `lines` (thousands) are an eye's, means over the segment, `callsMax`, `triMax` the
largest frame's; `run` (only when `chapters` is `'all'`): `upKB` from the step's start to its end, `progs` programs
compiled meanwhile, `tex` and `geo` held at the end; `device` the report's model, lower case, non-letters as `-`. On a
page `views` is 1.

**The Stories cards' warming is held while a run counts (v313).** Since v271 the shell warms the closed Stories cards in
the background (`warmTick`, `tools/home/home.src.js`: each of about 17 cards drawn and uploaded, about 1.2 MP each on a
Quest, one step every few frames from 1.5 s after a story's first frame), and every run counted it: on the Quest 3, 20
of 25 stories' uploads grew by 44 to 66 MB against v250, of which the warming was about 4 MB a story, about 34 MB where it
began from 1 of 17 cards (the Quest 3 with the hold, 7 December 2026: docs/headset-runs-2026-12-07.md parts 13 and 15; the
rest not found). So every budget
step, a chapter list too, sets `HOST.home.warm` false where it was on, for the step only, and puts it back in its
`finally` (never on where it was off, and only while still off: a switch set by something else meanwhile is kept).
`out.warm` says so: `held` (true: this step held it), `was` (`'on'`, `'off'`: already off, `'none'`: no `HOST.home`),
`done` and `of` (cards warm and cards in all, from `HOST.home.state().warm` when the step began; null where unknown).
The hold changes more than the run's uploads: the warming's own draws (its unseen primes and card draws) leave the
chapter and explore rows too, so their calls and triangles can read a little lower than in a baseline that counted it.
`--write` marks a story measured without the warming `"warm": false` (held, already off or no Stories screen); a
baseline story without it counted the warming, and `--against` adds a note where the run and the baseline differ in
this. A baseline written before v313 counted it; `budgets/quest-3.json` is on v313 since 7 December 2026 (every story
`"warm": false`). On the Quest the hold left calls and triangles the same in every row.

**The uploads broken down (7 December 2026).** The rest of that growth (40 to 60 MB more a story on networks-v313 than on
networks-v250, evenly across most stories, calls and triangles not grown) showed only on the Quest: headless (airports on
a pretend session, a 150 x 150 eye) it was 5.5 MB from v250 to v270 and nothing after, so what grew depends on the device
(a size the Quest has larger, a headset-only path). A total cannot name it, so the counter also tallies the uploads by
kind, and one headset run says what is sent:

- `run.by`: the top 12 kinds by bytes, each `{ fn, src, w, h, n, objs, KB }` (a buffer's `bytes` in place of `w` and `h`;
  `d` for a 3D texture's depth). A kind is the call (`fn`), the pixels' source (`src`: `canvas`, `image`, `video`,
  `bitmap`, `imagedata`, a typed array's constructor such as `Float32Array`, `size` for `bufferData(target, size)`, `null`
  for an allocation without pixels, `offset` for a pixel buffer's offset) and its size class (a texture's width x height,
  from the source or the call's arguments; a buffer's bytes rounded up to a power of two). `n` is its calls, `objs` the
  distinct GL objects it went to (the texture or buffer bound to the call's target, read with `getParameter` and given a
  small id each), `KB` its bytes, rounded down: "the same 1024 x 1024 canvas sent 40 times" is one row with `n` 40 and
  `objs` 1. `run.kinds` is how many kinds there were in all; the rows' `KB` sum to at most `upKB`.
- A chapter row's and explore's `up`: KB uploaded from its seek (explore: its entering) to the end of its measure, rounded
  down; the rows' `up` sum to at most `upKB` (what is left is the time between, and the step's end). The counter runs for
  a chapter list too, for its rows' `up` (no `run`, as before).
- `why: true` (`bench.mjs budget <key> --why`, or `send budget why=true`): each kind also keeps `at`, one stack line from
  its first call, the first frame outside three.js and bench.js (addresses cut to the file's name, at most 160
  characters); off by default, since a stack a kind costs more than the tally.

The counter's cost: every upload call goes through a wrapper that adds its bytes (the source's size read); with every
chapter it also tallies the kind (the source's type and size read again, a short string key, a `Map` lookup, one
`getParameter` and a `WeakMap` lookup). A chapter list counts bytes only, but its calls go through the wrapper too since
7 December 2026, so its `js` and frame times carry that small cost where earlier chapter-list runs did not. The calls
wrapped: `texImage2D`, `texSubImage2D`, `compressedTexImage2D`, `compressedTexSubImage2D`, `texImage3D`,
`texSubImage3D`, `compressedTexImage3D`, `compressedTexSubImage3D`, `bufferData`, `bufferSubData`; `texStorage2D`
and `texStorage3D` (allocations without pixels, which three.js r128 never calls) are not, and an allocation counts 0
bytes, as `texImage2D` with null pixels does. Neither `by`, `kinds` nor `up` goes into a
baseline (`--write` copies `upKB` and `progs` only, 25.3): they explain a change, they are not compared. `--read` prints
each run's `by` rows as a table under the budget table, and its chapters' `up` as a line; `show`'s one-line summary names
the top row.

**25.3 The baseline and the tool** (R). `tools/bench/budgets/<device>.json` (not served):

```json
{ "v": 1, "device": "quest-3", "release": "networks-v250", "at": "2026-12-01", "jobs": ["20261201-101500-ab3x"],
  "view": "fixed", "with": { "occl": "off", "auto": false, "hz": 120, "fps": false, "fov": "story" },
  "eyeW": 2064, "eyeH": 2208, "scale": 1, "views": 2,
  "stories": { "cdk5": { "fp": "1a2b3c4d5e6f7a8b", "chapters": [ { "ch": 0, "calls": 61, "callsMax": 64, "tri": 412.3,
               "triMax": 415.0, "pts": 0, "lines": 51.5 } ], "explore": { }, "run": { "upKB": 20480, "progs": 14 } } } }
```

- `node tools/bench/bench.mjs budget <key ...|all> [--sec 3] [--why] [--no-wait] [--dry] [--hs id]`: one job a story (`open`,
  `budget`; fair settings, fixed view, `expect`, `ttl` 6 h), waited for in turn, then `--read`'s table.
- `budget --read <id|file ...> [--against tools/bench/budgets/quest-3.json] [--write <file>]`: a row a story and chapter
  (now, the baseline, the change), and a row for the run; flags *OVER* when calls an eye grew more than 5 % and 4 draws,
  triangles more than 10 %, the run's uploads more than 25 % and 256 KB, or its programs by more than 2; *NOT
  COMPARABLE* when the device, eye size, scale, views, view or the job's settings (`with`, when both say) differ (and for
  the run's row when either run had a chapter list); *NOT MEASURED* (the change `-`, never a drop) when a count is null
  now and the baseline has it; a note when the run's release differs from the story's in the baseline; exit 1 when
  anything is *OVER*. `--write` writes the baseline from the runs (the integrator commits it; the first one after the
  owner's Quest run, 30.2), merged into the file's own when it has one of the same device, eye size, scale, views and
  view: the stories written replace theirs, the others are kept, each story with its own `release` and `at`; a file of
  another kind is refused (exit 1), never overwritten.
- `budget --stale [--against <file>]`: no relay, milliseconds: the stories whose checkout fingerprint differs from the
  baseline's, or that it lacks: *changed since their counts were measured on the Quest*.

**25.4 What a cheap check on `dev` can and cannot do.** Without a headset nothing measures what the Quest draws: a
headless page's counts are not the Quest's (25.1), and the `dev` rule runs no headless suite anyway. What it can do:
`budget --stale` names the stories changed since their last headset count (the list to measure next), and `node --check`.
`tools/bench/test.mjs --only budget` (before `main`) checks the step's mechanics on a pretend session, never the numbers.

## 26. A phone on the adb helper

**26.1 Decisions.** (1) **One helper a device.** A second process, `adb.mjs --watch --phone`, beside the Quest's; each
keeps today's single-device loop. (2) **The phone runs page jobs** (`need: 'page'`): Chrome on Android in bench mode at
the same site, its own `benchId`; its frame times are a real phone's, not an emulation. AR on the phone (Chrome's WebXR
with ARCore) is an experiment: `--xr ar` opens `benchxr=ar` and presses Enter AR as 9.3 does. (3) **No VrApi**: the
phone's statistics are its temperature, thermal status and battery, every 5 s; where its time goes comes from a trace
(27). (4) **It changes no stored setting** (9.6's rule): it wakes the screen, it never sets "stay awake". (5) **The
phone is the owner's own**: its pictures are only the bench page's, taken over DevTools (`Page.captureScreenshot` on the
page's target; 9.1's list gains it), never `screencap` or Meta's capture service, which would show notifications and
other apps; `record` (29) is refused on it (*not on a phone*).

**26.2 Finding it.** `--phone`: the one ready device that is not a Quest (`isQuest` false), or `--serial`; a Quest beside
it is ignored, and without `--phone` the helper keeps taking the one Quest when a phone is also plugged in (as
`findDevice` does today). `--browser <package>` (default `com.android.chrome` with `--phone`, `com.oculus.browser`
without; the owner is advised to give a separate one, `com.chrome.beta`, 21.6); the DevTools socket
`chrome_devtools_remote` (already ranked; Chrome Beta's is the same name), so a socket is used only when it is
`--browser`'s package: its `/json/version` names that `Android-Package`, or, where it names none, the socket is named for
the package or ends `_<pid>` of its process (`pidof`); another browser's socket is never used, and with `--browser` given
one that cannot be tied to it is left alone too (both said in *no page* answers); `open` is `am start -a
android.intent.action.VIEW -d '<site>#dev=on&bench=on' <package>` or the reload of 9.2. The config file keeps a phone's
wireless address under `phone` beside the headset's.

**26.3 Jobs.** The helper asks `GET /api/bench/next?role=adb&hs=<its page's hs>&kind=phone` (the Quest's helper
`kind=quest`; none means `quest`, an older helper). Each helper reads its own page's id over DevTools (the existing
`HOST.bench.state()` read); `hsFromRelay` (taking the one headset the relay hears) is used only without `--phone`. The
relay keeps helpers by `hs` and `kind` together, so two helpers still asking as `adb` are both listed. It hands a `to:
'adb'` job with no `hs` only to a helper of the job's `kind` (`JOB_FIELDS` gains `kind`, `quest` default); `GET
/api/bench` lists each helper with its `kind`; `bench.mjs status` prints it; `--phone` on `send ... --to adb` sets `kind:
'phone'`. **With more than one bench page listed** in `GET /api/bench`, the tool refuses any job without `--hs` (page or
adb; exit 1, naming both pages and their models), since `next` hands a page job with no `hs` to whichever page asks
first; with two helpers listening it refuses an adb job without `--hs` or `--phone`. The automatic plan already carries
its own `hs`.

**26.4 Its statistics.** Every 5 s: `dumpsys battery` (level, temperature in tenths of a degree, plugged) and
`dumpsys thermalservice` (*Thermal Status*, 0 to 6), on the phone's clock (9.5's skew). Attached to each ended job of its
page as 9.5 does, as `phone` in the `/adb` body (`parseAdb` takes it; `vrapi` null): `{ "phone": { "from", "to", "n",
"cols": ["t", "level", "tempC", "thermal"], "rows": [...], "all": { "tempC0", "tempC1", "thermalMax", "level0", "level1"
} }, "notes": "..." }`; `show` prints it under the job.

**26.5 Awake.** The helper: `dumpsys power` every 30 s; asleep, `input keyevent KEYCODE_WAKEUP` and `wm
dismiss-keyguard` (passes only a lock without a PIN). The page (P): while bench mode is on in no session and visible, a
screen wake lock (`navigator.wakeLock.request('screen')`, asked again on `visibilitychange`, listeners under
`HOST.quietly`), released when bench mode goes off; the report says `wake: 'held' | 'refused: <message>' | 'none'`.

**26.6 Its test** (A, `tools/bench/adb/test.mjs`): the shim's `SHIM_DEVICES=phone` (model `Pixel_8`, product `shiba`,
`chrome_devtools_remote`, no VrApi lines, `dumpsys battery`, `thermalservice`, `power`; `screencap` answers an error,
so a call to it fails the round) and `both` (a Quest and that phone): `--phone` finds the phone and ignores the Quest;
without it the Quest is taken; `open` starts `com.android.chrome` (and `com.chrome.beta` with `--browser`); `kind=phone`
asked with the page's own `hs`; the phone's rows attached as `phone`; a devshot taken through DevTools; `record` refused;
the wake-up sent when the shim says asleep; a lone phone without `--phone` still refused as now.

**26.7 Untested on a device** (the phone comes tomorrow): Chrome's DevTools socket over USB, the wake-up and keyguard,
`dumpsys` fields on that model, Chrome's AR, and whether the page's wake lock holds.

## 27. Traces: where the time goes

**27.1 Decisions.** (1) **The helper traces, through the DevTools connection it has** (`Cdp`: `Tracing.start` with
`transferMode: 'ReportEvents'`, `Tracing.dataCollected` events, `Tracing.end`, `Tracing.tracingComplete`), on the
Quest's Quest Browser or the phone's Chrome. 9.1's list of what the helper does over DevTools gains `Tracing.*`; it still
evaluates nothing new in the page. (2) **Reduced on the owner's computer** as the events stream (never all kept); only the
table goes to the relay, as the step's `out`; a trace covers the whole browser, so the owner closes other tabs first
(21.5). (3) **Timed to a page job's step**: the trace job names the page job and a step, and starts when that step
begins, so a trace covers a measured stretch. A traced stretch pays tracing's own cost: its frame times are not
compared with untraced ones. (4) **One category set first** (21.1.5): `frame` only, until the Quest's first run (30.2)
says what Quest Browser accepts; a GPU set is added afterwards if that run shows it is worth it.

**27.2 The step** (`to: 'adb'`): `{ cmd: 'trace', sec (1 to 30, default 10), job (a page job's id, optional), step
(index, optional) }`. With `job` and `step` it polls that job's record every 500 ms until its progress reaches `step`,
at most 60 s (*the job had not reached step n in 60 s*, or *the job ended before step n*), then traces `sec`. It is
**armed first**: it connects to the page and asks the categories before that wait, so the trace starts within the poll's
500 ms of the step beginning. Meanwhile
the helper takes no other adb job (its loop runs one at a time), which is why the wait is short and the tool posts the
trace job late (27.3). Categories: `devtools.timeline,v8,disabled-by-default-devtools.timeline.frame,gpu,viz` and, since
1 December 2026, `xr,toplevel,mojom,disabled-by-default-mojom,ipc,input,base,blink` (each argued below; no
`blink.user_timing`: a page's own mark names); A says in its report which the browser accepted. `out` (at most 64 KB):

```json
{ "sec": 10.0, "t0": 1796100000000, "t1": 1796100010000, "events": 182345, "lost": 0, "cats": ["devtools.timeline", "..."],
  "self": true,
  "threads": [ { "proc": "Renderer", "name": "CrRendererMain", "busyMs": 4123.4, "cpuMs": 2410.6, "pct": 41.2, "scriptMs": 2900.3,
                 "top": [["FunctionCall", 2790.1, 750, 2702.3], ["OnFrame", 610.2, 1200, 98.4], ["FireAnimationFrame", 30.4, 720, 28.1], ["MajorGC", 110.3, 2, 101.9], ["other", 12.0, 40]],
                 "unl": [["XRFrameTransport::FrameSubmit", 8.1, 30, 7.5]], "unlRest": [2, 1.4], "unsafe": [1, 2.5, 1],
                 "in": { "name": "OnFrame", "own": [610.2, 1200, 98.4], "top": [["ScopedBlockingCallWithBaseSyncPrimitives", 400.2, 1200, 9.1]], "rest": [3, 2.5], "unsafe": [0.4, 6] },
                 "blocked": { "ms": 450.3, "n": 2410, "top": [["OnFrame > device.mojom.XRFrameDataProvider > ScopedBlockingCallWithBaseSyncPrimitives", 400.2, 1200, 0.33, 2.1, 9.1, [0.4, 1200, 0, 0, 0]]], "rest": [2, 50.1, 1210] } } ],
  "frame": { "kind": "animation", "anim": 720, "xr": 0, "raf": 720, "rafMs": 5.41, "rafP95": 8.1,
             "mainMs": 4123.4, "mainPct": 41.2, "scriptMs": 2900.3, "scriptPct": 29.0, "scriptFrameMs": 4.03, "scriptFrameP95": 7.2,
             "busyFrameMs": 5.73, "busyFrameP95": 9.1, "intervals": 719,
             "gcMs": 150.2, "gpuMainMs": 2100.4, "gpuPct": 21.0, "vizMs": 300.2, "anchor": "FireAnimationFrame", "anchorN": 720 },
  "notes": "Quest Browser: no GPU process thread named in the trace" }
```

**The categories, one by one** (1 December 2026, the owner: *look into what OnFrame does*, 31.4). A category is asked for
to give names to what runs nested in the frame's wrapper, so its self time splits by itself; it may **send** an unlisted
name (discovery, below) only when its event names are compile-time strings of Chromium, never a URL, a script's function
name, a user-timing mark, a console label or a DOM id. Measured in headless Chromium (a WebGL page drawing every frame,
a CSS animation, timers, `postMessage`, pointer moves; each category traced alone, 3 s): `xr` (0 events a second there:
no session; Chromium's WebXR code names its events with literal `TRACE_EVENT` strings such as `XRFrameProvider::...`,
sent); `toplevel` (about 3,700: `ThreadControllerImpl::RunTask`, `SimpleWatcher::OnHandleReady`, *Receive mojo message*,
`EpollEvent`, `BlinkScheduler_PerformMicrotaskCheckpoint`; a task's posted-from place is an argument, never read; on
Android its *Looper.dispatch: ...* names carry Java class names in brackets, which the shape refuses; sent); `mojom` (about
600: *Receive mojo message*, `GpuChannel::WaitForGetOffsetInRange`; sent); `disabled-by-default-mojom` (about 2,600, most
of them flow arrows the reducer ignores: `Connector::DispatchMessage`, `mojo::Message::Message` and the interfaces'
generated names, `blink.mojom.LocalFrameHost`, which come from Chromium's `.mojom` files; sent); `ipc` (0: legacy IPC's
message names are generated at compile time; sent); `input` (about 400 with pointer moves: `InputRouterImpl::*`,
`WidgetInputHandlerManager::*`, `LatencyInfo.Flow`, a few with `input.scrolling`, which joins `SEND_ALSO`; sent); `base`
(about 1,500: `ScopedBlockingCallWithBaseSyncPrimitives`, the time a thread waits on a sync call, and
`ThreadController active`, which spans a thread's whole waking stretch with the gaps between its tasks and is left out
(`TRACE_SKIP`), else busy would become awake; sent); `blink` (about 2,000: 61 names, all Chromium's in that trace,
`LocalFrameView::Run...LifecyclePhase`, `FrameRequestCallbackCollection::ExecuteFrameCallbacks`, `AsyncTask Run`; no
animation name, function name or id appeared, but Blink is where the page's own things run and its names are not argued
to be all fixed, so it is **recorded but never sends** an unlisted name (`TRACE_RECORD_ONLY`): its time is taken from its
parents, its listed names are named, the rest stay in `other`). Refused: `disabled-by-default-toplevel.flow` (no event of
its own in that trace; flow arrows have no duration; asked alone it pulled in every default category, about 30,000 events
a second), `toplevel.flow`, `cc` and `benchmark` (about 5,200, 8,600 and 7,500: flow arrows and the compositor's
detail, which the categories asked already time), `blink.animations` (none there; its async events carry no duration).
All together, headless Chromium's trace went from about 9,500 events a second to about 16,000 (1.7 times; the reducer
took 0.16 s for a 4 s trace). The names it showed in the new categories were added to `TRACE_NAMES` (842 names), so
`other` stays small: in that trace, with the new categories, the main thread's *other* went from 4,084 ms (mostly the
wait inside `ReadPixels`) before those names were added to none after. The main thread's busy time grew by about 1 %
(4,375 to 4,437 ms): `toplevel`'s tasks hold a little work outside `devtools.timeline`'s, so a busy time from before is
compared with care.

**CPU time** (wait or work, 1 December 2026). A self time is wall-clock (`ts`, `dur`). Beside it the reducer keeps each
name's **CPU self time** where the events carry thread time (a complete event's `tdur`, or `tts` at a begin and at its end):
the event's own CPU (at most its wall time as cut) less its children's, never below 0 and never above its wall self
time. A name's CPU is sent only when the events holding at least 90 % of its time carried thread time (headless Chromium
leaves it off some events of under 50 µs); a row is then `[name, ms, count, cpu]`, else `[name, ms, count]` as before, in
`top`, `unl` and `in`. A thread's `cpuMs` is the CPU of its top-level events, sent on the same 90 % rule. A name whose CPU
is far below its time was mostly waiting (in headless Chromium `CommandBufferProxyImpl::WaitForGetOffset` 4,082 ms, CPU
12 ms). A child without thread time takes nothing from its parent's CPU, so the parent's may be a little high (by at most
the child's own CPU, and never past its wall self time); taking the child's wall time instead would let a wait without
thread time wipe out its parent's CPU, the very thing the figure is for. A begin without `tts` gives no CPU, whatever its
end carries.

**`in`: what runs inside** (1 December 2026). On a `CrRendererMain` or `CrGpuMain` row, the name with the largest
**whole** time (its own and what ran nested in it, so the name stays when what is inside it gets names of its own) that is
neither script (`TRACE_SCRIPT`) nor the wrapper of a task, the message loop or a mojo message (`IN_NOT` in `adb.mjs`; such
a wrapper holds the whole thread): `in.name`, `in.own` (its own ms, count, cpu) and `in.top`, the 8 largest names that ran
nested in it, directly or deeper, by self time (a listed name by name, an unlisted one by name when sendable; the name
itself nested in itself is not counted again), `in.rest` (names past the 8 and their ms) and `in.unsafe` (the names not
sendable, summed: ms, events). A thread tallies at most 512 names inside one name (the rest summed into `rest`). Only the
3 busiest such rows carry it, so 24 rows at their largest stay within 64 KB (43 KB in the test, 27.4). The trace job gained
no field: the relay refuses one it does not know.

**`blocked`: which calls hold the waits** (1 December 2026, the owner: *look into the blocking calls*, after the Quest's
`ScopedBlockingCallWithBaseSyncPrimitives` held 2216.5 ms of the main thread with 101.5 ms of CPU, 31.4). A **wait** is
the self time of a blocking marker (`BLOCK_MARK` in `adb.mjs`: `ScopedBlockingCallWithBaseSyncPrimitives`,
`ScopedBlockingCall`, `WaitableEvent::Wait`, `WaitableEvent::TimedWait`, `Job.WaitForParticipationOpportunity`, base's
names for a stretch a thread spends blocked; in headless Chromium the first sat nested once in itself, so only self time
counts) or of any event whose self time is at least 0.2 ms and whose CPU self time is under 20 % of it, where the event
carries thread time (without it only the markers count). Each wait's wall self time goes to its **chain**: the waiting
name last, after its nearest three callers, joined *A > B > C > wait*; the scopes and plumbing that always sit between a
call and its wait are left out (`CHAIN_THROUGH`: the markers, `ScopedAllow...`, `ImplementationBase::WaitForCmd`,
`CommandBufferHelper::Finish`), so the chain says which call waited on what. A probe in headless Chromium (a WebGL page
calling `gl.finish()`, `gl.readPixels()` and `gl.getError()` every frame, traced with the helper's categories) showed
`GLES2::ReadPixels > ImplementationBase::WaitForCmd > CommandBufferHelper::Finish >
CommandBufferProxyImpl::WaitForGetOffset > ScopedAllowBaseSyncPrimitivesOutsideBlockingScope >
GpuChannel::WaitForGetOffsetInRange > ScopedBlockingCallWithBaseSyncPrimitives`: the sync mojo call is named by its
interface's method in `mojom` (`GpuChannel::WaitForGetOffsetInRange`, listed), with no separate *Send* or *sync reply*
event, so the chain reads *GLES2::ReadPixels > CommandBufferProxyImpl::WaitForGetOffset >
GpuChannel::WaitForGetOffsetInRange > ScopedBlockingCallWithBaseSyncPrimitives* (630 ms over 722 waits in 3 s there; the
GPU process's side meanwhile: `CommandBufferService:PutChanged`, itself low on CPU in software rendering).
`GLES2::GetGLError`, `GpuChannel::WaitForTokenInRange` and the main thread's GC names it showed joined `TRACE_NAMES`.
A caller in a chain is named as in `top`: a listed name, an unlisted one only when sendable (`traceSendable`), else
*(not sendable)*; script (`TRACE_SCRIPT`) is *script*, and a name repeated next to itself is written once. **Rows**:
`CrRendererMain` and `CrGpuMain` rows that waited at all, and any row blocked over 5 % of the stretch, the page's
renderer first, at most 4 rows. `blocked`: `ms` and `n` (all its waits), `top` the 8 largest chains `[chain, ms, waits,
mean ms, longest ms, cpu ms or null, when or null]` and `rest` (chains, ms, waits past the 8; a thread tallies at most
512 chains, the rest summed there). **When** (`[mean offset ms, before, during, after, no script]`): each wait is placed
in the page's frame it starts in (the last frame start at or before it; a wait before the first frame has none). In a
session a frame starts at the outermost `OnFrame` (the Quest Browser's wrapper of an XR frame) when `OnFrame` holds at
least half of the XR frame provider's events, else at `XRFrameProvider::ProcessScheduledFrame`; outside a session at
`FireAnimationFrame`; `frame.anchor` and `frame.anchorN` say which and how many. The offset is from that start; *before*
counts the waits that end by the frame's first outermost script event's start, *after* those that start after its last
script ends, *during* the rest (inside or between its scripts), *no script* those in a frame that ran none. A wait before
the page's script is frame pacing or the frame's data; one after it is the page's frame being submitted. **The privacy
rule holds**: a chain only joins names each of which `top`, `unl` or `in` could already send (a listed name, a sendable
unlisted one, the fixed words *script* and *(not sendable)*), so it adds no new kind of text, and `blink` still never
sends an unlisted name. Size: 4 rows of 8 chains of four names of about 60 characters, with the 24 rows above at their
largest: 52 KB (27.4).

**Frames** (31.4): in an immersive session the page's frames are the XR frame provider's
(`XRFrameProvider::ProcessScheduledFrame` on the renderer's main thread), not animation frames: the frames counted are
those when the thread has more of them than `FireAnimationFrame`s, and `frame.kind` says which (`'xr'` or
`'animation'`), with `anim` and `xr` both counts; `raf`, `rafMs` and `rafP95` are then the counted kind's. The page's
renderer is the `CrRendererMain` with the most of either.

`busyMs`: a thread's top-level events (complete events and begin/end pairs alike) summed; `top` its eight largest names
by **self time** (ms, count): a nested event's time is taken from its parent's, so a thread's names add up to its
`busyMs` (31.4: an older helper summed them inclusive, so `other` passed the thread's busy time and `v8.callFunction`
and `FunctionCall` counted the same time twice). The events are nested by a stack per thread once they are 5 s behind
the latest start (kept until then and sorted by start, so they may arrive in any order within that; at one start the
longer is the parent, and at one start and end a dispatcher holds script and script events nest in `TRACE_SCRIPT`'s
order, so `v8.callFunction` is `FunctionCall`'s child however they were fed); a thread's kept events are nested when they
pass 8,192 and again at twice what is left, so a long busy trace stays linear in time and bounded in memory; an event
that overruns its parent counts only to the parent's end as the parent's own parents cut it (so no grandchild passes
busy), a late event reaching back past the nested part only from its edge and one wholly behind it not at all (`notes`
says how many), an event timed over 10 min past the latest start is a bad timestamp and ignored (`notes` says so), and a
begin never ended is closed at its thread's last time. **Only names from a
fixed list of Chromium's own trace events** kept in `adb.mjs` (`TRACE_NAMES`, one constant in groups: tasks and the
scheduler, mojo and IPC, the page's own work, the compositor, WebXR, WebGL and the command buffer's client, the GPU
process, viz, V8 and its collectors; any other name is summed as `other`); process and thread names likewise from
Chromium's own (`CrRendererMain`, `CrGpuMain`, `VizCompositorThread` ...), else `other`. **Discovery** (the owner's
decision of 1 December 2026, after the Quest's trace put 58 % of the main thread's busy time, 2763 ms over 39,068
events, in `other`, and the raw trace stays on the owner's computer): `top` keeps summing every unlisted name as
`other`, and besides each row names its 12 largest unlisted names by self time (`unl`: name, ms, count), only those safe
to send: the name has Chromium's identifier shape (`traceSendable`: letters, digits and `: . _ -`, single spaces between
words as in *Receive mojo message*, 3 to 64 characters, a letter first; no slash, no lower-case word and one colon read
as a scheme, no known scheme anywhere, no dot and a 2-to-4-letter ending such as `.com` or `.js`, no dotted number such
as an address, no digit run of 5 or more) **and** the event is in a category the helper asks for and sends names of
(not `blink`), any other category it carries being one of Chromium's own
internal ones (`SEND_ALSO`: `toplevel.flow`, `benchmark`, `disabled-by-default-v8.gc` ...: headless Chromium's trace
carries `gpu,toplevel.flow` and `viz,benchmark`, which "every category asked for" would have kept unnamed), never
`blink.user_timing` or `blink.console`. The shape is a coarse filter (`nas.internal` or two plain words pass it, as
`CppGC.AtomicMark` does): the category is the guard. `unlRest` counts the sendable names past the 12
(names, ms); `unsafe` the names that failed (names, ms, of them those that failed on their category alone): they stay in
`other`, unnamed. It is always on (the relay refuses a field a trace step does not have, so no switch was added) and
safe enough: a page's own names (`performance.mark` and `measure`, `console.time` labels) live in `blink.user_timing`
and `blink.console`, which the helper never asks for, and the names in its own categories are compiled into Chromium;
the shape check catches what else could carry an address, a file or an id (headless Chromium's one name that failed it
was a C++ lambda's signature). The names headless Chromium showed this way were added to the list at once. A thread tallies at most 4,096 distinct
unlisted names (past that they are only in `other`, said in `notes`); the table stays within 64 KB (24 rows of 12
names of 64 characters are about 31 KB). `scriptMs`
(a thread's) and `frame.scriptMs` (the page's main thread's): the time inside script (`TRACE_SCRIPT` in `adb.mjs`:
`FunctionCall`, `v8.callFunction`, `EvaluateScript`, `v8.run`, `RunMicrotasks` and V8's compile and execute events),
counted once however they nest, what they call (GC among it) included; the dispatchers around them (`TimerFire`,
`FireAnimationFrame`, `EventDispatch`) are not script. `frame.mainPct` and `scriptPct`: the main thread's busy time and
its script as shares of the traced time (the wait's, or the events' own first to last when that is longer, since tracing
starts before the wait and ends after it: no share passes 100 %), each named for what it is. `frame.raf` the frames
counted; `scriptFrameMs` and `busyFrameMs` the main thread's script and busy time in a frame interval, the mean, and
`scriptFrameP95`, `busyFrameP95` the p95, both over the same intervals (frame k's runs from its frame event to the next,
an event counted in the one it starts in, the last left out as the trace ends inside it; `intervals` says how many; what
runs before the first frame is in neither), since in a session the story's script is not nested in the frame event. `rafMs` and `rafP95` stay the frame event's own time: for animation frames the rAF callbacks,
for XR frames only the browser's hand-off, which `show` never calls a frame's cost; `gpuMainMs` the GPU process's main thread (the CPU's side of the
GPU's work: not the GPU's own busy time, which only VrApi gives on the Quest and nothing on a phone). Addresses, strings
and arguments are never kept. `--keep-traces <dir>` saves the raw trace on the owner's computer. A trace that fails
(`Tracing.start` or `Tracing.end` refused or timed out, or no `tracingComplete` in 30 s) asks `Tracing.end` once more
(3 s); when that fails too the DevTools connection is dropped, which ends the browser's tracing, and the next look at the
page connects afresh.

**27.3 The tool**: `send trace --to adb [sec=10] [job=<id> step=<i>]`, and `--trace` on `send` and `run`: **a wait of
25 s** (`{ cmd: 'wait', sec: 25, label: 'trace gate' }`) is put before the page job's first `measure` (or measured
`rays`, `ab`) step (in a plan, the first job that has one); the page job is posted; the tool watches it and posts the
trace job for that step as the page begins the wait, so the helper has the whole wait to take the job and arm (27.2)
before the stretch starts, and says when the helper took it (*taken 3 s after it was posted, before the step began*) or
that it did not in time. The wait moves the stretch on by 25 s of story time, which a traced stretch may: it is never
compared with an untraced one (27.1). (The Quest's first run, 31.4: a trace job posted as the page reached the step
before was taken 11 s later and missed a 10 s step.)
`show` of either prints the table (*main thread 58.7 % busy, script 31.4 % (2.6 ms a frame interval, p95 3.1, over 1203
XR frame intervals), GC 15.8 ms, GPU process 13.9 % busy*), a script ms column and the names by self time, and a footnote saying what
each column is and that a traced stretch pays tracing's cost. Where the helper sent CPU time, a *cpu ms* column follows
*busy ms* (a dash on a row without it) and each name reads *OnFrame 1832 (1197; cpu 310)*; the footnote adds that a name
whose CPU time is far below its time was mostly waiting. A row's `in` is a line under the table: *Inside OnFrame
(CrRendererMain; its own time 1832 ms over 1197, cpu 310): ScopedBlockingCallWithBaseSyncPrimitives 900.5 (1197; cpu
20.2), ..., 3 more 2.5 ms, names not sendable 0.4 ms (6 events).* A row's `blocked` is a short table after those lines:
*Blocked (CrRendererMain): 2216.5 ms over 4806 waits; 3 more chains 156.1 ms (1212 waits).* and the columns *chain | ms
| a frame | count | mean | longest | cpu | when* (a frame: waits per `frame.anchor` frame; when: *+0.4 ms; before 100 %,
during 0 %, after 0 %*, with *no script* when there were such; a dash where nothing was sent), then one legend sentence.
A table without them prints as before. In a row the unlisted names follow the listed ones, marked
(*; UNLISTED: XRFrameTransport::FrameSubmit 8.1 (30), 2 more 1.4 ms; other (not sendable): 1 name, 2.5 ms (1 by their
category)*), and a line after the table names every unlisted name once, largest first, to be added to `TRACE_NAMES`. An older helper's table (no `self`) is still printed: its
main thread's busy share, said to have no script share, its names said to be inclusive, and for XR frames only their
count.

**27.4 Its test** (A): the shim's DevTools stand-in is headless Chromium (9.7), which answers `Tracing.*` itself: a trace
of 2 s of the stand-in page's frames reduces to a table with `CrRendererMain` and `raf` above 0, within 64 KB, and a
`performance.mark` name made by the page never appears in it; started on a fake job's progress; *had not reached step n
in 60 s* on one that never gets there; the raw trace kept only with `--keep-traces`. A synthetic stream (script inside a task on a frame-less
thread, begin/end pairs, an event overrunning its parent, an XR session whose script runs outside the frame event)
reduces to self times, script and per-frame figures the test works out by hand; 80,000 tasks on a thread in well under
5 s. Discovery: a stream with 17 sendable unlisted names (one holding a listed name, one a begin/end pair, one with
spaces) and 9 that are not (a URL, a file, a long one, a digit run, a scheme, two spaces, a foreign category, one
beside a page's own category, none) reduces to the 12 largest by self time, the rest and the unsendable counted, `other` unchanged, none of the
nine in the table; 24 rows of 12 names of 64 characters stay within 64 KB. The categories (1 December 2026): the eight
new ones asked, none refused or of a page's own; each but `blink` sends an unlisted name, `blink` never (alone or beside an
asked-for one), yet its events take their time from their parents; `ThreadController active` left out, complete or a
begin/end pair. CPU time: from `tdur` and from a begin/end pair's `tts`, own less the children's and never below 0, the
thread's over its top-level events; a begin without `tts` and an end with one gives none; a child without thread time
takes nothing from its parent's; no thread time leaves rows of three and no `cpuMs`; thread time on under 90 % of a
name's time gives no figure. `in`: OnFrame holding a wait, an unlisted sendable name holding a listed one, a page's mark
and itself, beside larger script and a task: chosen, its descendants by self time with CPU, the mark only summed,
its own time, top, rest and the names not sendable adding up to its whole time; not on
a compositor's row. 24 main-thread rows of names of 55 to 64 characters with CPU, 12 unlisted each, `in` on three: about
43 KB; with `blocked` at its largest besides (four rows of 8 chains of four such names and the rest), about 52 KB.
`blocked` (1 December 2026): ten XR frames, `OnFrame` holding the XR frame provider's event, with a sync mojo wait in
`OnFrame` before the script, `gl.readPixels`'s wait two markers deep behind the command buffer's plumbing and the scopes
(left out; the script beyond three callers cut off), script in script holding a wait (one *script*), after the script a
fence call with little CPU under a page's own mark and a task (*RunTask > (not sendable) > ...*, the mark never in the
table), a low-CPU call under 0.2 ms not counted, a marker before the first frame (no when): the chains, ms, count, mean,
longest, CPU and when (offset from `OnFrame`, before, during, after) as worked out by hand; without thread time the
markers only and no CPU; a compositor blocked under 5 % has no `blocked`, a worker over it has; XR frames with no
`OnFrame` round them start the frame, a frame with no script counted so; 11 chains give 8 and the rest. An older record
prints no *Blocked* table; a new one prints it (`traceMd` from the test, and `show` in `tools/bench/test-tool.mjs`). An older record (rows of three, no `in`) prints as before; a new one with the *cpu ms* column, the *Inside* line
and the footnote (`traceMd` from the test, and `show` in `tools/bench/test-tool.mjs`). **The experiment on the Quest**
(30.2): does Quest Browser accept `Tracing.start` during an immersive session; which processes and threads appear; how
its GPU process time compares with VrApi's `gpuPct` for the same seconds; what tracing costs in frame time.

## 28. The test list on the headset

**28.1 Decisions.** (1) **The release's own lines.** `whatsnew.json`'s `test` lines (written by hand at every release)
are the list; their shape stays plain sentences. A line's id is its index and the first six hex digits of its
fingerprint (`2-a1b2c3`), so a reworded line is a new line. (2) **A fail is a note; marks stay on the device** (the
critics, 30 November 2026: a release holds a handful of test lines, and the fail with what went wrong is most of the
value). `devChecks` keeps the device's marks (one release; a new one starts empty); a *Fail* starts the notebook's own
recording, a note tagged `check: { version, id }`, which reaches the relay as every note does. Passes and skips are not
sent: a store of them on the relay is added later only if the owner misses it.

**28.2 The page's part** (N, `notes.js`, `HOST.notes.checks`): `list()` → `{ version, lines: [{ id, text, r, note }] }`
from `whatsnew.json?t=` and `devChecks`; `mark(id, r)` (`'pass'`, `'fail'`, `'skip'`, or `''` to clear) stores only;
`voice(id)` starts the note's recording with `check: { version, id }` (the note's own stop sends it, as ever; its id
goes into the mark); `open()` builds the page dialog `#checksCard` (HTML: the lines, three buttons each, *Close*),
buttons' listeners under `HOST.quietly`, removed with the dialog. Developer mode only.

**28.3 The relay and the tool** (R): `parseNote` takes `check: { version, id }` (`version` `^networks-v\d{1,5}$`, `id`
`^\d{1,2}-[0-9a-f]{6}$`; anything else: the field dropped), and `summary(n)` carries it. No new route or store. The
tool: `node tools/bench/bench.mjs checks [--version networks-vN] [--json]` (default the checkout's `whatsnew.json`
version): a row a line (its number, text cut to 60 characters), then under each the notes tagged with it from the notes
list (id, device, time, the transcript when `tools/notes/notes.mjs transcribe` made one), control characters stripped
from everything printed.

**28.4 The headset** (N, `shared.js`): the Debug tab gains *Test list* on *What is new*'s row (no height added: the
smoke test's limit, 21.3); `PNL.page === 'checks'` draws four lines a page (each up to three lines of text, its mark),
buttons *Pass*, *Fail*, *Skip* under each, *Previous*, *Next*, *Back*; *Fail* then asks *Say what went wrong?* with
*Record* (the notebook's recording, its usual stop and send) and *No*. The page's dev card (P's `index.html`) gains
`#devChecks` *Test list* (21.3). **Its test** (N, `tools/notes/test.mjs`, a relay with `--bench --notes` on a free port,
a headless page at `#dev=on`): the dialog lists `whatsnew.json`'s lines, a mark is kept in `devChecks` and nothing is
posted for a pass, a fail's voice note (the recording stubbed as the smoke test stubs it) carries `check` and the notes
list shows it; the menu's page opens from the Debug tab, its buttons mark, and the Debug tab's height is unchanged.
**Untested on a headset**: the page's reading and pressing in Quest Browser.

## 29. Screen recording: an experiment

**29.1 What is unknown.** Whether `adb shell screenrecord` records anything on a Quest 3 (Android's recorder sees the
system's displays; an immersive page is drawn by the compositor, and passthrough may be withheld), whether Meta's capture
service records video by adb as it takes screenshots (9.4), and whether either shows passthrough or the system's menus.
So the helper tries each and reports; the owner's first run (30.2) decides whether `record` stays. **Built as the
one-shot only** (21.1.5): the helper's step, its `out` and a still through the existing devshot route. No relay route,
store or tool command for videos: the video stays on the owner's computer. If the experiment shows video is worth
having in the cloud, its route is designed then.

**29.2 The step** (`to: 'adb'`, the Quest's helper only: on the phone it fails *not on a phone*): `{ cmd: 'record', sec
(1 to 30, default 8), how ('auto' default, 'screenrecord', 'metacam') }`. `screenrecord`: `adb shell screenrecord
--time-limit <sec> /sdcard/Download/airportnetworks-bench.mp4`, then `adb pull` of that file straight to the computer's
disk (v251: `adb exec-out cat` into memory failed past its 64 MB buffer, about 25 s). `metacam`: `am
startservice -n com.oculus.metacam/.capture.CaptureService -a START_CAPTURE`, `sec` later `STOP_CAPTURE`, then the newest
file of `/sdcard/Oculus/VideoShots` made after the start (both actions are guesses: a refused start is reported, not
fatal); that file is pulled but never deleted (v251: Meta's folder also holds the owner's own videos, and a newer
name there need not be the helper's), said in `notes`. **A capture the helper started is always stopped**: a refused `STOP_CAPTURE` is asked once more a second later,
and when refused again the step fails (*the capture service would not stop ...: the headset may still be recording*)
and nothing else is tried; the helper's stop (Ctrl+C, SIGTERM) sends `STOP_CAPTURE` (twice at most) before it ends.
`auto` tries `screenrecord`, then `metacam` (v251: the Quest 3's first run, where `screenrecord` gave a video and `metacam`
no file), and keeps the first that gives a file over 10 KB. **After a successful pull the helper deletes the file it made
on the headset** (`screenrecord`'s) (that one file, by its full name; a failed delete is said in
`notes`), so no copy of the room stays in the headset's shared storage. The video is saved on the owner's computer as
`<the system's temporary folder>/airportnetworks-bench/<job id>.mp4` (the helper prints the path; `out.file` holds only
the file's name). With `ffmpeg` and `ffprobe` on the `PATH`: `w`, `h`, `sec` read by `ffprobe`, the middle frame taken
as a JPEG and posted as the job's next devshot (the existing route), and its mean brightness reported; without them
those are null and said. `out`: `{ tried: [{ how, ok, ms, bytes, err }], used, bytes, file, w, h, sec, still, luma,
notes }` (`still` the devshot's `n` or null; `luma` 0 to 255). The tool needs nothing new: `send record --to adb
[sec=8] [how=auto]`, and `show` prints `tried` and names the still (`devshot` fetches it).

**29.3 Its test** (A): the shim answers `shell screenrecord ... <path>` by writing a small valid MP4 it carries
(`SHIM_RECORD=ok`; `none` an error, `empty` a zero-length file), `pull <path> <local>` and the delete; `auto` uses
`screenrecord` and never asks the capture service; with `SHIM_RECORD=none` and `SHIM_METACAM=file` (the stop leaves a video
in `VideoShots`, which `ls -t` lists) it falls back to `metacam`, whose file is pulled and left; the file saved in a scratch temporary folder (the test sets `TMPDIR`)
and its size read back; the device file deleted after the pull and not after a failed one; the still made when `ffmpeg`
is there (skipped, said, when not); `record` refused under `SHIM_DEVICES=phone`; `SHIM_METACAM=nostop` with `how: 'metacam'`: the stop asked twice and the step failed;
`SHIM_METACAM=ok` and Ctrl+C mid-capture: `STOP_CAPTURE` sent before the helper ends. **The experiment on the Quest** (30.2):
in AR with a story on show, in VR, and with the system menu opened by hand: which `how` gave a file, its size, its
picture (black, the page only, the compositor's view with passthrough, the menus), and its cost to the page's frame
times (a measure step during it).

## 30. Tests, and the plan for the Quest 3

**30.1 The tests** (run in full before `main` moves; on `dev` the cheap checks only, 21.4)

| Test | Owner | Checks |
| --- | --- | --- |
| `node relay/test.mjs --bench` (new steps after the script steps) | R | `--bench-overlay`'s two start refusals; 404 without it, 401 without the password, 403 another origin; a blob's `fp` equals `scan.mjs`'s for a text and a binary file of each extension class, and `overlay.mjs`'s `TEXT` equals `scan.mjs`'s; two keys uploading a `main.js` of the same name, interleaved, each served its own bytes, and an upload after a commit changing nothing committed; a commit refused for an unknown key, a wrong file fingerprint, a wrong package fingerprint, `story.json` differing, `needs` past the deploy's shell, 64 MB for blobs and overlays together; a good commit: the index without the cookie byte for byte the checkout's, with `benchOv=1` or a wrong token too, with the token (read from a page's `next` answer, never the ping) the overlaid entry; `main.js?v=<overlay fp>` overlaid with the token and the checkout's without it; a changed binary file asked with the token and the deploy's `?v=` the checkout's bytes; a ranged request of an overlaid binary file answered 206 with that range; a left-out file 404 with the token only; the token new after a commit, a clear and an expiry, the old one answering the checkout's; `ttl` 10 s expiring; clear one and all; a restart empty; the ping's fields without a token, `next`'s `ov` to a page and not to a helper; no path's bytes or token in the log. The new steps' fields (`ab`, `budget`, `replay`, `trace`, `record`, `kind`) accepted and refused; `kind` routing between two helpers, and two helpers asking as `adb` with different kinds both listed; `phone` kept by `/adb`. Notes: `snap` kept on a relay with `--bench` and dropped (the note kept) on one without, refused shapes dropped with `warn`, a `replay` field in a body ignored; `check` kept and refused; both in the list's summaries |
| `node tools/bench/test-tool.mjs` (new, no browser, about 1 min) | R | `overlay put hello` from a scratch copy (`--root`: the copy holds `packages/hello`, `stories/list.js`, `tools/packages/SPEC.md`, the index, `version.json`; hello's `main.js` changed there, scanned) against a relay serving the checkout: only the changed file sent, `status`, `clear`, refused through a main-site address, refused when the copy's `version.json` shell differs, `--dry`; a job without `--hs` refused while two bench pages are listed; `ab --read` (the verdict's order: missed, GPU, script), `budget --read --against --write` (a run with a chapter list *NOT COMPARABLE* for the run's row), `budget --stale`, `replay --read`, `checks` (control characters stripped) and `show` of `trace`, `phone` and `record` on records the test writes |
| `node tools/bench/test.mjs --only overlay\|ab\|budget\|replay\|wake` (new rounds; P writes them, run after merging R and N) | P | **overlay**: a relay with `--bench --bench-overlay`, the page in bench mode sets `benchOv` to `next`'s token, `overlay put hello` (a scratch copy, as above) then `send open story=hello`: the open's `ov` and fingerprint the overlay's, the story on show swapped, no automatic plan posted; `clear`: the cookie cleared within one answer and the next open swaps back; bench off clears the cookie. **ab**: hello's `hello.many` 0 against 200 on a pretend session, ABBAABBA, B's calls higher, the build wait seen, the switch back to 0 after the job and after a cancel. **budget**: airports on a pretend session, one row a chapter (the story's chapter count), `views` 2 and calls an eye half the frame's (in `measure`'s out too), the `run` row with `upKB` above 0, explore's row; a chapter list gives no `run`; on a page `views` 1. **replay**: the pretend seat moved (`window.__xrSeat`) and a note started and stopped through N's API with no job running, so it carries `snap`; then `replay <note>`: the same state, the head's gap under 1 mm and 0.5 degrees with a turned head, a picture; a note without `snap` refused. **wake**: `navigator.wakeLock` stubbed, the report's `wake` `held`, and `refused: <message>` when the stub rejects |
| `node tools/notes/test.mjs` (new; N, after merging R) | N | the snapshot in a pretend session (FPS_FAKE and XR_SEAT read from `tools/smoke.mjs` as `tools/bench/test.mjs` reads them): its fields, `head` relative to the rig; null with developer mode off, in a room, on the main host stand-in, while a bench job runs, with `devReplay` off, with a ping lacking `bench`; a note in a session posts it inside the note; `devReplay` off drops it from a note still in the outbox; a relay without `--bench` keeps the note without it. The test list as 28.4 |
| `node tools/bench/adb/test.mjs` (new rounds) | A | the phone (26.6), the trace (27.4), the recording (29.3); every earlier round unchanged |
| the whole smoke test (its `bench` block among them), the whole `relay/test.mjs`, `tools/collab.mjs --menus` and `--quick` | integrator | the module loads; `index.html` changed (`benchShift`'s `q`, `#devChecks`); `shared.js` changed (the menu's Test list page and Debug-tab button), so the menus round and the quick round run, and the smoke test's Debug-tab height still holds. Nothing of `HOST.live`, `HOST.swap`, `HOST.load`, the release script or `--watch` changes, so `tools/live.mjs` is not needed; `sw.js` changes only its `VERSION`, so `tools/update.mjs` is not either; no `collab.state()` shape changes |

**30.2 The plan on the real Quest 3** (the owner's headset in bench mode with the helper; after the release is deployed
on `dev` and the test place restarted with `--bench-overlay`; the cloud runs these in order and reports each as tried):

1. `bench.mjs status` (the helper's `kind` shown); `send report` (`overlay` absent, `wake` none in a session).
2. A/B: `ab hello hello.many 0 200 --explore` (missed frames, GPU busy and calls differ the right way), then one real
   switch where a story has one.
3. Budgets: `budget all` (about 40 minutes), `budget --read <ids> --write tools/bench/budgets/quest-3.json`; the
   integrator commits the baseline; `budget cdk5` again and `--against`: nothing *OVER* (the counts repeat).
4. Overlay: change one line of `packages/hello/src` in the cloud, `overlay put hello --build`, `send open story=hello`:
   the open's fingerprint is the overlay's and `ov` true, the time from `put` to the open's end noted; `overlay clear
   hello`, `send open story=hello`: back to the deploy's. Check the headset's bench line named the overlay.
5. Replay: the owner puts the headset on, opens cdk5's explore, turns to look at something particular, records a note
   (*replay test*), sets the headset down; the cloud runs `replay <note>`: the same state, the gap in mm and degrees,
   and the step's picture compared by eye with what the owner saw.
6. Trace: `send measure sec=10 --trace` in explore of cdk5; the table, and its GPU process time against the job's VrApi
   GPU busy; whether Quest Browser accepted tracing at all, and which categories.
7. Recording: `send record --to adb sec=8` three times (AR with a story, VR, the system menu opened by hand); the owner
   looks at the three files the helper printed, the cloud at the stills (`devshot`), and both say what each shows.
8. Test list: the owner taps through the release's test lines on the headset, one *Fail* with a voice note;
   `bench.mjs checks` shows the note under its line.
9. The phone (when it is plugged in): `adb.mjs check --phone --browser com.chrome.beta`, `--watch --phone --browser
   com.chrome.beta`; `status` lists it beside the Quest; `send report --hs <phone>` and `send measure sec=10 --hs
   <phone> --need page` after `send open story=airports --hs <phone> --need page`; the `phone` rows attached; a devshot
   (the page only); `send trace --to adb --phone`; `budget airports --hs <phone>` (its own baseline, `pixel-...json`,
   written only when the owner wants it).

## 31. What the builders learnt (the integrator writes this from their reports)

Built on 30 November 2026 by four builders (R, A, N, P), merged into `dev` in the order R, A, N, P with no conflict, and
released as `networks-v250`. Every builder's worktree began on an old shallow base, so `git merge` of R's milestone was
refused as unrelated histories; each moved its branch onto the milestone (`git checkout -B`, nothing of its own lost).

**31.1 What differs from sections 21 to 30**

The relay and the tool (R):

- With `--bench-overlay` on, an empty `GET /api/bench/next` to a page is `200 { job: null, waiting, ov }` (with
  `X-Bench-Waiting`), not 204, because a 204 cannot carry `ov`; without the switch it is 204 as before. The page treats it
  as empty.
- The tool's refusal of a job without `--hs` counts the pages listening (asked within the last minute), not every page
  `/api/bench` lists (ten minutes), so a sleeping headset blocks nothing. An adb job with `--phone` is never refused.
- `overlay put` refuses (exit 1) while an app file outside `packages/` has uncommitted changes (22.4 only says they are
  named). The main-site refusal compares the relay address's host, not the whole string.
- A commit takes the deployed file where its fingerprint matches the deploy's even when a blob of it was uploaded, so
  `sent` lists only the changed files. `main.js` is answered with the overlay's bytes for `v` equal to the package's
  fingerprint or to `main.js`'s own. The commit also refuses a wrong `bytes` and an `entry.key` that differs from the
  address's key.
- A repeated upload of the same bytes counts once. (Until the Quest's first run the 64 MB cap counted an upload that was
  then committed twice, the upload and the overlay's copy, until the sweep dropped the upload 15 minutes later; the
  commit now drops it, 31.4.)
- The 403 for another origin applies only to a relay without a password, which `--bench-overlay` never is; the test
  checks 403 through `--origin`.
- `snap` checks: `t`, `chapter` and `rigS` finite numbers; `mode`, `tab` and `xr` optional strings of at most 32
  characters; `state` may be absent when `big` is true; fields outside 24.2's list dropped.
- A test line's id is `<index from 0>-<the first six hex digits of fingerprint(the line's text)>`; the page computes it
  the same way (checked at the merge).
- `budget` gains `--settle` and `--chapters 0,1`; a budget job's limit is 1800 s. `show` also reads a file written by
  `show --json`. `--trace` posts the trace job to the helper of the page that took the page job when it listens, else by
  `--phone` or `--hs`; the trace runs for the step's `sec`, at most 30. Overlay log times are UTC; the tool prints local.
- `sendBuf` (the overlay's ETag, 304, one range, gzip) is a new function beside `sendFile`, not a refactor of it.
- Review fixes (v250, after the merge): `overlay put` of a key the deploy already serves clears that key's overlay still
  held (22.4); the A/B verdict needs two measured stretches an arm for a figure (23.3); `budget --read` shows a null
  count as *NOT MEASURED*, never a change against 0, flags another `with` *NOT COMPARABLE* and notes another release;
  `budget --write` merges into a baseline of the same kind and refuses another (25.3). The helper (A): a socket that
  is not `--browser`'s is never used (26.2); a failed trace ends tracing or drops the connection, and the busy-time
  reducer joins at a doubling cap and sums old intervals (27.2: 80,000 separate tasks on a thread took over two minutes
  before, under a tenth of a second now); a capture is always stopped, at the helper's stop too (29.2). Left as it
  was: a recording over the 64 MB pull buffer (about 25 s of `screenrecord` at its default rate) fails its pull and
  leaves the helper's one file on the headset until the next run overwrites it (29.2's delete after a good pull only);
  fixed in v251 (`adb pull` to disk, below).

The adb helper (A):

- 27.2's *had not reached step n* counts n from 1, as `bench.mjs` prints steps; a job that ended after reaching the step
  says *the job ended before the trace could start (it was past step n)*.
- `cats` are the asked-for categories the browser lists (`Tracing.getCategories`) or that appear in the events: on a
  page target headless Chromium lists none, so the events decide. `lost` is 0 or 1 (the protocol gives no count).
  `top` is each name's self time; `busyMs` the sum of top-level events; GC counted at the outermost GC event on the page's
  renderer main thread (the `CrRendererMain` with the most frames, animation or XR); at most 24 threads.
- A `record` step where nothing produced a file still ends ok, with `used: null` and every try in `tried`. The device
  file is deleted only after a pull over 10 KB; an empty file is left. `luma` is the mean of the middle frame scaled to
  64 px wide in grey.
- A phone job's rows are attached 6 s after it ends (a Quest's after 3 s); a phone helper attaches nothing until it has
  read its page's hs. A Quest's helper that has not read its page's hs skips jobs of pages whose helper is listed as a
  phone. `wireless --phone` keeps the phone's address under `phone` in the config file. On a phone `vrapi` steps return
  `n: 0`; `stats --phone` prints battery and thermal rows.
- The helper's test now takes 6 to 7 minutes (a real minute for the 60 s give-up); without `ffmpeg` and `ffprobe` it
  says the still was skipped.

The notebook and the menu (N):

- `HOST.notes.replay` also has `on()`, `set(on)`, `ping()` and `bench()`; `HOST.notes.checks` also `close()`, `view()`,
  `load()` and `sig()`; `shared.js`'s test API gains `checksView()` and `checksOpen()`.
- `chapter` is -1 for a story without chapters; `snap()` returns null when the story's fingerprint is not 16 hex digits.
  The notebook pings `/api/ping` itself (once, then once a minute in a session in developer mode) and sends `snap` only
  to the relay whose last ping said `bench: true`.
- A fail's voice note: the menu page shows *Stop and send*, and a hold of B or Y also stops and sends a recording the menu
  started; the page dialog asks *Say what went wrong?* (Record / No).
- The Debug tab's row is three across (What is new, Notes, Test list) and the line under it was reworded to keep its line
  count. With developer mode on in a pretend session the tab measures 1624 px with and without Test list, so N's test
  checks only that the height is unchanged; the smoke test's own 1500 px assertion was not run (30.1, the release run).
- The notes page shows *snapshot: <story> <mode>* and *test line <id>* on a row, the snapshot's JSON in an open note, and
  Test line and Replay lines in Markdown.
- `tools/notes/test.mjs` uses stand-ins (`HOST.collab.code` for a room, `HOST.bench.hold` for a job, a ping without
  `bench`) and Chromium's fake microphone; it served an `index.html` whose `MODS_FP` named the checkout's `notes.js`
  until `tools/release.mjs` ran, with Chromium's local-network-access checks off.

The page's bench (P):

- Every bench segment's counts (`calls`, `tri`, `lines`, `pts`, and the new `callsMax`, `triMax`) are an eye's: the
  frame's divided by `views`; `callsFrame` and `triFrame` keep the frame's. `views` is null in a session before any
  placement and 1 on a page.
- The `benchOv` cookie is also renewed by the job's 10 s heartbeat and before each open and replay (no `next` answer
  comes during a job, and a job can outlast 90 s). `sigNow` maps every overlay fingerprint seen to the deploy's, so an index
  read just after an overlay ends is not taken for a change; since v251 an ended overlay's mapping is dropped after the
  index has been read again (twice: a read already in flight may predate the end).
- The `ab` step puts the switch back to its value from before the step as it ends; each stretch records `built`, `build`
  (seconds waited), `dur` and `views`; `w0` is counted back from the stretch's end. The build wait first waits 2 frames
  (a switch takes effect when a frame reads it). `hello.many` is read in hello's `frameFloor` hook, builds 25 cubes a
  frame under `GL.jobPend`, and draws them without culling.
- Budget on a page wakes a paused built story with its `pageWake()` twice a second; `out.view` is `'page'`; rows carry
  `settled`; `progs` is the number of `linkProgram` calls during the step. Every story has `pageWake()` since December 2026 (airports and
  proteins, hand-written until then, had none and were measured as they drew).
- Replay: the snapshot's head is three.js's XR camera, which sits about 29 mm behind the pretend viewer with a 96-degree
  field; the viewer is placed so that the camera lands on the snapshot's pose (the offset read at replay time) and `err`
  is measured on the camera. A snapshot with `big: true` gives `same: false` and a `diff` saying why.
- Wake lock: without the API the report says *refused: this browser has no screen wake lock*; the lock is let go in a
  session. `#devChecks` closes the developer card, then calls the exact expression of 21.3.
- `tools/bench/test.mjs`: Chromium's fake-microphone flags, `XR_TURN` (a turned pretend head); a missing picture now
  fails only its own check, and one round that throws no longer stops the others.

- **The review's leftovers** (v251, C; low findings of v250's review checked against the code): the relay shows one
  listed page beside an anonymous helper of its own kind only (a phone page's report says `device: 'phone'`, a headset's
  `'headset'`), never a phone's helper beside a Quest; the Quest's helper takes the one page the relay hears for its own
  only when that page is no phone's, tablet's or desktop's (an older page's report names none) and its helper is no
  phone's; the page drops an ended overlay's fingerprint map after reading the index again, and reads it twice, as
  `HOST.packages.read()` hands back a read already in flight; the page's test-list dialog disables Record while any note
  records, as the headset's page does; a recording is pulled with `adb pull` to the computer's disk (`.part`, then
  renamed) before the device file is deleted, `auto` tries `screenrecord` first, and a `metacam` file (in the folder of
  the owner's own videos) is never deleted; a `--keep-traces` folder or file this computer refuses, or a full disk, loses
  only the raw trace (said in `notes` and on the console), and the video's folder is made before anything records; `ab`
  leaves a stretch with `settled: false` out of the arms and the verdict (still in the stretch table); `overlay put`
  says *pull first* when the test place's shell is newer; `show` prints the A/B, budget and replay sections once each
  (they read a record's first such step); `gpuOf` with `drop` gives null (not measured) when fewer than three VrApi rows
  lie inside a stretch. Not changed: `overlay put`'s list of shell files leaves out the relay's licences, `README.txt`
  and the `p2p` and `room-test` pages on purpose (no story's page loads them; the comment says so). Untested on the
  headset: `adb pull` of a long recording, the fallback's id with a phone page beside.

**31.2 Pre-existing failures in `tools/bench/test.mjs`'s main flow** (seen by P on the merged base before its own work;
for whoever owns them next, not chased on `dev`): the lying headset's *asis* picture times out after 35 s (and the
comparison after it fails for want of it); the v240 block's *no automatic plan while a cloud job is queued* expects a
need-xr job on a page without a session to hold the plan, which v246's `autoPlan` no longer does; the deadbeef open
expects a message ending *(not deployed yet?)*, which `siteFresh` has not said since `--any-fp`; and *status shows it*
once read its row before the page's hello (timing). (8 December 2026: the need-xr check brought level with v246, a page
job held queued by the test answering the page's asks, and a check of its own that a need-xr job holds nothing; the
deadbeef message green; `docs/agents/testing.md`, known red results.)

**31.3 Untested** (until tried as in 30.2)

- Everything on a real Quest 3 and a real phone: the overlay's cookie in Quest Browser and through its service worker,
  the story on show swapped between jobs, the time from `put` to the open; the `ab` build wait on a real rebuilding
  switch; per-eye counts with `views` 2 and the upload counter; `benchShift` with a turn and the replay's picture by eye;
  the snapshot's head from Quest Browser's XR camera; the menu's Test list read and pressed, *Stop and send* and the
  B/Y hold, the microphone; tracing in Quest Browser (whether it is accepted, which categories, its GPU time against
  VrApi's, its cost in frame time); what `screenrecord` and Meta's capture record on a Quest 3, and whether the file may
  be deleted; Chrome's DevTools over USB on a phone, its screenshots with the screen off, `dumpsys` fields on a real
  model, the wake-up key and `wm dismiss-keyguard`, Chrome's AR, the phone's Wi-Fi, and the screen wake lock on Chrome
  for Android.
- The test place with `--bench-overlay` in `RELAY_ARGS` on Coolify (21.6).
- `overlay put --build` against the real test place; `ab`, `budget`, `replay`, `trace` and `record` jobs end to end on
  a device (only the tests' own records were read).
- The page's `#checksCard` on a phone and in the light theme by eye.
- The helper on Windows (written for it, run only on Linux).
- The release run of 30.1 (the whole smoke test, the whole `relay/test.mjs`, `tools/collab.mjs --menus` and `--quick`):
  not run on `dev`.

**31.4 The Quest 3's first run** (30 November 2026, headset `qt3r5nuh`, v250, the new adb helper), and what it changed
(the tool, the relay and the helper; no new shell: the owner pulls and restarts the helper)

- **A/B** (`ab hello hello.many 0 200 --explore`): script +3.85 ms, mean +1.39 ms, GPU busy 41 against 61 %, calls an eye
  16 against 216. The table printed right after the job said GPU % *-* (*not measured*); `ab --read` seconds later had
  the figures: the helper attaches its VrApi rows a few seconds after the job ends. The tool now waits for them (23.3).
- **Budgets**: all 23 stories counted; cdk5 counted again matched in every chapter; uploads within 32 KB.
- **Overlay**: 14 s from `put` to the story open on the headset. `status` still said *no headset yet* with hello open on
  the overlay (the open said *hello d67c05ef*, the overlay's), because it compared the report's `loaded[key]`, which is
  `main.js`'s own fingerprint, with the package's: it now compares the overlay's `main` (22.4). After `put` and `clear`
  it said *uploads waiting: 1*: the committed upload was kept until the 15-minute sweep; the commit now drops it (22.2).
- **`overlay put` and git** (from the review, confirmed in the code): the scan indexes every non-dot file of the folder,
  so a git-ignored file there would have been uploaded; `put` now leaves out what git ignores and says so (22.4).
- **Traces**: tracing works on Quest Browser during an immersive AR session, with the categories devtools.timeline, v8,
  disabled-by-default-devtools.timeline.frame, gpu and viz. `send measure sec=10 --trace` failed: the helper took the
  trace job 11 s after it was posted (*the job ended before the trace could start (it was past step 1)*); with `sec=40`
  it was taken 0.9 s later and worked. Now a 25 s wait is put before the traced step and the helper arms before it waits
  (27.2, 27.3). A 30 s trace said *rAF - ms a frame* and *0 animation frames* while the renderer's main thread listed
  `XRFrameProvider::ProcessScheduledFrame` 3609 times: in a session those are the frames, now counted as such (27.2).
- **Recording**: `metacam` left no new file in `/sdcard/Oculus/VideoShots`; `screenrecord` gave 19 MB for 8 s; what it
  shows has not yet been looked at by the owner.
- **The trace table** (a second trace, cdk5's explore mode in immersive AR, 10 s; the page's recorder said 1205 frames,
  mean 8.34 ms, script 1.97 ms a frame): it said *script 58.7 % of the main thread, XR frame 0.1 ms a frame*, but 58.7 %
  was the main thread's busy share (script, `FunctionCall`, about 31 %), 0.1 ms was `ProcessScheduledFrame`'s own time
  (105.1 ms over 1204: the browser's hand-off; the story's script ran outside it, 3097.8 ms over 2937 calls), and the
  names were summed inclusive (`other` 8079.4 ms against a busy 5872.1 ms). Now names are self times, script is its own
  share, and a frame's script and busy time are the main thread's by frame interval, mean and p95 over the same intervals
  (27.2, 27.3). Its review: a grandchild overrunning a cut parent is cut by the whole chain, the mean no longer counts
  script before the first frame (a second's load read *11 ms a frame, p95 1*), shares are of the events' own stretch when
  longer than the wait, and late or far-ahead events are said in `notes`.
- **`other` named** (a third trace, 1 December 2026, Quest Browser, immersive AR, 10 s, 1200 XR frames): the main
  thread's self times were `other` 2763 ms (39,068 events), `FunctionCall` 1849.3 (2950), `v8.callFunction` 42.9,
  `XRFrameProvider::ProcessScheduledFrame` 30.3 (1200), `TimerFire` 19.4, `CommandBufferHelper::Flush` 15.5 (2400) of a
  busy 4721.8; the GPU process's `CommandBufferService:PutChanged` 1022.9 (2400), `other` 197.6 (15,603). So 58 % of the
  main thread was unnamed. The owner: *add the names to the list*. `TRACE_NAMES` grew from 110 to 731 likely names (about 40 of them seen in headless Chromium's trace),
  and discovery names the largest unlisted ones that are safe to send (27.2), so the next trace says what is still
  missing (one helper change: the owner pulls and restarts it once).
- **The Quest's names**: the first trace with discovery (cdk5's explore mode, immersive AR, v251, 1 December 2026) named 29 more, nearly
  all the Quest Browser's own frame plumbing (`OnFrame`, `FrameProvider::*`, `AsyncSubmitThread::Submit`,
  `XRFrameProvider::SubmitLayers`): they are in the list since. `OnFrame` alone had 1.5 ms of self time a frame on the
  main thread, more than half of what *other* held. A trace with the
  longer list (the same moment, 1197 frames): the main thread's *other* 49.1 ms of a busy 5365.4 (2303.4 before), and seven
  small swap-chain names more, added too.
- **What OnFrame does: it waits** (the first trace with CPU time and the wider categories, cdk5's explore mode, immersive AR,
  v251, 1 December 2026, 1198 frames, 335,653 events): `OnFrame`'s own time fell to 74.3 ms (CPU 63.6). The 1.5 ms a frame it
  held before is `ScopedBlockingCallWithBaseSyncPrimitives`: 2216.5 ms over 4806 calls (four a frame) with 101.5 ms of CPU,
  the main thread blocked in synchronous calls (the earlier `WaitForGetOffset`, about 0.3 ms a frame, is among them). On
  the browser's XR thread `BeginFrame` is 1559.4 ms with 169.3 ms of CPU: it waits too, most likely for the headset's
  compositor to hand out the next frame. So the main thread was *busy* 6487.4 ms but used 4043 ms of CPU (3.4 ms a frame),
  2844 of it script. Which of the four calls a frame holds the long wait is not named yet. The same thread spends about
  0.6 ms a frame of CPU on controllers and hands (`ParseController` 395.4, `GetInputState` 288.7, `GetHandTrackingData`
  65.8), off the main thread. The 24 names this trace found are in the list. With 2.5 times the events a traced frame
  reads slower (script 2.6 ms a frame against 2.2): not compared with earlier traces.
- **Which calls block** (the first trace with the blocked chains, the same moment, v253, 1 December 2026, 1202 frames): the
  main thread waited 2282.5 ms. `OnFrame > CommandBuffer::GetGpuFenceHandle` holds 1808.8 ms (1.5 ms a frame, the longest
  2.32 ms, CPU 50.3): after the page has drawn, the browser asks the GPU process for the frame's fence and waits until
  that process has worked through the frame's commands. `XRFrameProvider::SubmitLayers > ... WaitForGetOffset` holds
  459.3 ms (0.38 ms a frame), the same kind of wait at submit. Both come after the page's script (from 2.4 ms and 4.1 ms
  into the frame), so they are the handing over of the frame, not pacing before it and not a wait our script causes
  directly. The pacing is on the browser's XR thread: `BeginFrame` waits 1.85 ms a frame from 5.4 ms into the frame.
  Not yet tried: whether the fence wait grows with the number of GL commands (hello, cdk5 and crowds gave 1.5, 1.5 and
  1.4 ms a frame before the chains existed, which speaks against it).
- **The fence wait against what is drawn** (hello in AR, the switch `hello.many` held at 0 and at 200 by a script job, a
  10 s adb trace beside it, 1 December 2026): the wait for the fence 1.55 ms a frame at 0 and 2.14 at 200 (400 more
  draws), the wait at submit 0.35 and 0.29, the GPU process's main thread 1.26 and 2.68 ms a frame, script 2.3 and 5.8.
  So about 1.5 ms of the fence wait is there whatever is drawn and the rest grows by about 1.5 microseconds a draw; a
  draw is paid for in script, on the GPU process's CPU and in that wait. The 200 figures are inflated: traced, the main
  thread needed 9 ms a frame and the headset fell to 97 frames a second. `bench.mjs ab` takes `--trace` without a word
  and traces nothing: hold the switch with `api.ab` in a script step and send `trace --to adb` beside it.
- **What OnFrame does** (1 December 2026, the owner asked). Measured so far (v251, cdk5's explore mode, immersive AR, 10 s,
  1197 XR frames): the main thread's self times `FunctionCall` 2431 ms, `OnFrame` 1832 ms (1197 events, 1.5 ms a frame),
  `CommandBufferProxyImpl::WaitForGetOffset` 355; `OnFrame` is the Quest Browser's own wrapper of an XR frame, and its
  self time is the same in the near-empty hello story (1813 ms) and in crowds (1666 ms), so it is not the story's; the
  session has hand-tracking and anchors on and no depth sensing. Self time cannot say whether that is waiting or work, nor
  what runs inside. The helper now adds (one helper change: the owner pulls and restarts it): CPU (thread) time beside
  every wall time, so a wait shows as time with little CPU; eight more of Chromium's categories (`xr`, `toplevel`, `mojom`,
  `disabled-by-default-mojom`, `ipc`, `input`, `base`, `blink`; 27.2 argues each), whose events nested in `OnFrame` take
  its self time and say by name what it holds; and `in`, the names inside the main thread's largest non-script name,
  printed as *Inside OnFrame (...)* (27.2, 27.3). Untested on the Quest: which of the categories Quest Browser accepts,
  whether it gives thread time, and what its trace costs with them.
- **The blocking calls** (1 December 2026, the owner: *look into the blocking calls*). The trace with CPU time said the
  main thread's `ScopedBlockingCallWithBaseSyncPrimitives` held 2216.5 ms over 4806 events (four a frame) with 101.5 ms of
  CPU, mostly inside `OnFrame` (its own time 74 ms), and a browser thread's `BeginFrame` 1559.4 ms with 169.3 of CPU; known
  candidates `CommandBufferProxyImpl::WaitForGetOffset` (about 355 ms, one a frame) and `CommandBuffer::GetGpuFenceHandle`
  (75.5 ms, one a frame). It did not say which calls hold the waits. The helper now adds `blocked` (27.2): each wait (a
  blocking marker's self time, or a long self time with under 20 % CPU) by the chain of its three nearest callers, with
  ms, waits a frame, mean, longest, CPU and when in the frame (the offset from `OnFrame` or the XR frame event, before,
  during or after the page's script), printed by `show` as a *Blocked* table (27.3). A headless probe of sync GPU calls
  found the sync mojo call named by its method (`GpuChannel::WaitForGetOffsetInRange`) and added three names and the
  main thread's GC names. Untested on the Quest: which chains it shows, whether `OnFrame` holds
  `XRFrameProvider::ProcessScheduledFrame` there (`frame.anchor` says), and the Quest Browser's own sync names.
  *Since then (9 December 2026, q3u):* traces ran on the Quest 3 and read the blocked waits by name (`GetIntegerv` >
  `WaitForGetOffset`, `OnFrame > GetGpuFenceHandle`; `docs/headset-runs-2026-12-08.md` part 39, jobs `20261209-040927-0fm7`
  and `-041103-8c5w` among eight, and part 45, `wf_d7af2ad1-ac4`: 30 s windows, `dm3b`, `v6t8`, `ro9n`, `hama`). Which
  categories Quest Browser accepts and what a trace costs with them were not written up.
- Still untested on the headset when written: the 25 s trace gate, the self times and script a frame on a real trace, the rows wait, the overlay's
  *running on* and the ignore rule against the real test place. (Traces have run on the Quest 3 since: `docs/headset-runs-2026-12-08.md`
  parts 39 and 45, which read the main thread's busy time and script a frame; the other three were not named there.)

## 32. Rooms on the bench (R1, December 2026)

The owner, 6 December 2026: *add testing for shared rooms on the bench headset*. Until now bench mode kept the headset out
of every shared room (section 17), so nothing about rooms was ever measured or seen there. R1 lets a job take the headset
into a **bench room**: a real shared room on the test place's relay, made for that job, with a second member inside
`bench.js` on the headset itself (the *peer*: a plain WebSocket to the same relay; the cloud's proxy carries no WebSocket
upgrade, so it cannot live in the cloud). The next release (R2, networks-v294) makes a shared room use the shell's Stories
screen instead of loading the first story as an invisible carrier; the plan of 32.7 recorded v293's behaviour on the Quest
(R1's run, `docs/headset-runs-2026-12-06.md`) and since R2 checks R2's. Builder A (relay and cloud) wrote 32.1, 32.2, 32.4 to 32.7 and the tests of 32.8; builder B builds the
page side (`bench.js`, `shared.js`, `index.html`, `tools/bench/test.mjs --only rooms`) to this contract.

What must hold, in this order: (1) a headset somebody wears later never finds itself in a bench room, rejoining one or
being offered one, however a job ends (finished, failed, cancelled, the page closed, the browser killed, the relay
restarted by a push, `bench.js` failing to load, bench mode off or past its twelve hours): the last line of defence is a
sweep at the very top of the room client's boot (`HOST.collab.boot`) that needs neither `bench.js` nor bench mode nor
developer mode; (2) a bench room exists only on a relay started with `--bench`, never on the main site's relay, its code
comes only from 32.1's endpoint, no job, step or plan field carries a room code, a job never joins an ordinary room, and
a bench room is never turned into an ordinary room by a relay restart or a revive; (3) the relay's password and the bench
token never reach a job record, a log line, a picture, a page, an address or a file; (4) `FORMAT` stays `networks-64` (it has moved since for other reasons: networks-75 from v339);
(5) the tests prove it without a headset as far as they can.

**32.1 The endpoint.** `POST /api/bench/rooms` (`relay/api/bench.mjs` `benchRoomMake`), only on a relay with `--bench`
(else 404 `this relay has no bench`, as every `/api/bench` path), behind the password exactly as the bench's other
endpoints (the API's `authOk`; with no password, loopback only and an `Origin` of the relay's own). Body (at most 32 KB):

```json
{ "hs": "k3v9q2ma", "version": "networks-64", "avoid": ["ABC", "XYZ"] }
```

`hs` the page's bench id; `version` the page's `HOST.collab.format` (`networks-<n>`), which becomes the room's version (a
member of another version is refused 4006, so the peer's hello carries the same string); `avoid` (optional, at most 64
three-letter codes) the codes the page already holds in any form (its kept rooms, `collabHere`, places, `AJ.failed`): the
relay never hands out one of them, so a bench room can never overwrite or, when forgotten, delete a real room's copy. Any
other field is refused 400 (`code: not a field of a bench room's asking`): a page cannot choose the code. Answers:

| Status | Body | When |
| --- | --- | --- |
| 201 | `{ code, version, bench: true, expire: 600, life: 7200 }` | made: app `networks`, the given version, marked `r.bench = { at, hs }`; `expire` and `life` the relay's `--bench-expire` and `--bench-life` in seconds |
| 400 | `{ error }` naming the field | a bad body |
| 401 | `{ error }` | no or a wrong password |
| 403 | `{ error: "never on the main site's relay: ..." }` | the request's `Host`, any `X-Forwarded-Host` or its `Origin` names `main.lab.lbi-netmed.com` or `stories.lbi-netmed.com` (any case, any port), whatever the relay was started with |
| 405 | `{ error }` | not POST |
| 429 | `{ error: "at most 4 bench rooms at once: ..." }`, `Retry-After: 60` | four bench rooms alive already (or the per-address `--creates` limit) |
| 503 | `{ error }` | the relay's 2000 rooms, or no free code |

The one list of the main site's host names is `relay/bench.mjs` `MAIN_HOSTS`, read by the relay and by
`tools/bench/cmd/lib.mjs` (`MAIN`, `onMain`, which the overlay and room plans use); the page's own copy is `bench.js`'s
(builder B: both names, by the relay base's host and the page's own).

**32.2 What a bench room is on the relay.** An ordinary room in every other way (the same sockets, keys, presence and
limits), plus:

- **In no list a person can see.** Left out of `GET /api/rooms`, `GET /api/near` (`shownOn`, so `nearRooms` too) and the
  count of `GET /api/health`. `GET /api/bench` adds `rooms`: how many bench rooms are alive.
- **Short-lived.** Gone `--bench-expire` seconds (default 600) after its last member left (a room made and never joined:
  600 s after it was made), and `--bench-life` seconds (default 7200) after it was made whoever is in it: each member is
  sent `{ t: 'error', code: 'bench', text }` and closed 4004 `bench`. Today's ordinary expiry (6 hours) is untouched.
  Log: `<code> created (a bench room for <hs>, networks-64)`, `<code> expired (a bench room)`; never the password.
- **Remembered when gone.** The code of a bench room that went is remembered 24 hours (`benchGone`), and while it is:
  `GET /api/rooms/<code>` answers **410 `{ error: 'a bench room: gone', bench: true }`** (never 404); `POST /api/rooms
  { code }` (the ordinary create path, which a page's revive uses) answers **410 `{ error, bench: true }`** and makes
  nothing; a socket to it gets `{ t: 'error', code: 'bench' }` and close **4004** with reason `bench` (an older page sees
  the 4004 it knows); and the ordinary create path never picks such a code for a new room. A live bench room answers
  `GET /api/rooms/<code>` 200 with `bench: true` added, and `POST /api/rooms { code }` 409 `{ error: 'taken', version,
  bench: true }`.
- **Through a restart.** With `--keep` the file keeps each bench room's `bench` mark and the remembered codes
  (`benchGone`), so a restart (every push to `dev`) brings a bench room back as a bench room, never as an ordinary one,
  and a kept bench room past its `--bench-expire` or `--bench-life` is not brought back but remembered as gone (410).
  **Without `--keep` a restart forgets everything**: the code is then unknown (GET 404, a socket 4004 `room`) and a
  `POST /api/rooms { code }` would make an ordinary room. A keep file written by this relay carries `bench` and
  `benchGone`, which an older relay would ignore and so load bench rooms as ordinary ones: a rollback of the relay past
  v293 clears (or moves away) the keep file first. So the page never revives a bench room (builder B): its kept
  copy, its `closed(4004)`, `relayBack` and room-reload paths leave the room on purpose and forget it whenever the code
  is a bench room's (a `bench` mark in device storage, or the code the job was given), whatever the relay answers; and
  any answer with `bench: true`, or a 410, or a close reason `bench`, means the same.
- **Which socket may join it** (builder B). A socket to a bench room must say `&bench=1` (bench.js's peer and `shared.js`
  only for the code bench mode lets through), and a socket that says it may join only a bench room: either mismatch gets
  `{ t: 'error', code: 'bench' }` and close **4004 `bench`** (`relay/server.mjs` `join`). So a worn headset's old `#s=`
  of a bench room, or any join of it by an ordinary path, is refused at the relay too, and a bench rejoin never lands in
  an ordinary room that took the code after a restart without `--keep`.

**32.3 The page side (builder B, summarised here so the contract is in one place).** `bench.js` keeps the code of the room
it made (`J.room`) and lets exactly that code past bench mode's bars (`benchBars(code)` in `shared.js` asks
`HOST.bench.allows(code)`; `heldWhy`, `roomOut`, `roomWatch` skip it; `scriptFn` keeps the strict `heldWhy`, so a script
step is still refused in any room). `HOST.collab.bench.join(code)` itself requires `HOST.bench.allows(code)` and that
`HOST.collab.relay` is the relay the job came from, and goes through the relay only (never peer to peer, never on the
device: a fallback leaves a bench room instead). At every job end (`runJob`'s `finally`: done, failed, cancelled, the
twelve hours, Switch off) the room is left on purpose and forgotten unless the job ended `room keep` + `reload`; the
result says so in `roomEnd`: `{ kept: true }`, or `{ went, held }` (what `bench.forget` removed, and what of the room
was still on the page after it: empty), the relay keeping only those short words. After a keep and reload the next job
takes the room over only if its first peer step is `peer again` (the rooms plan's second part); any other job handed
out first finds the kept room dropped before it starts. `HOST.bench.test({ host })` pretends one of the main site's
hosts for the tests (it can only ever refuse more; `''` clears it). A rejoin answered 410 for an ordinary kept copy
(its code a bench room's since) keeps the copy and joins it no more by itself, as a code that is another room's now;
only a bench copy is forgotten on a 410.
Forgetting (`HOST.collab.bench.forget(code)`) removes `collabRoom.<code>`, its `collabHere` entry, its places (through
`HOST.room.places({ forget: code })`, so anchors go too), its `AJ` entry and the marker, and resets the in-memory
`LOC.code`/`LOC.list` so no later write brings the copy back. *Built:* the first of the two ways below: the copy `room keep`
writes is marked `bench: 1` (it never counts toward the eight nor pushes one out) and goes as soon as the rejoin it bridges
is welcomed; `localRooms()` hands a marked copy to no caller unless bench mode lets that code through, so every reader
(lists, offers, rejoin) is covered at its source; places and `collabHere` are never written for a bench room; the boot's
sweep remembers the codes it forgot for that page, so the address's `#s=` of one is not joined either. A bench room writes **no kept copy at all** except between
`room keep` and the rejoin after the reload that follows it (decided at the one place that writes kept copies), or, if B
keeps the design's marked copies instead, they carry `bench: 1`, never count toward or trigger the eight-room eviction,
and `localRooms()` hands them to no caller but the bench's. The marker `localStorage.benchRoom = { code, job, until,
autoAll: false }` lives at most 600 s; `index.html` reads it into `HOST.benchRoomSoon` only while `HOST.benchSoon` is
true, applies `HOST.collab.autoAll(false)` before `HOST.collab.boot`, clears both and deletes the marker in the failure
handler of `HOST.mods.load('bench')`, and leaves a still-joined bench room at `until` by a timer of its own. The sweep at
the very top of `HOST.collab.boot` (before the `#s=` test and before the boot's rejoin) leaves and forgets every bench
copy and marker unless bench mode is on (or about to be) and the marker is live. The servedNew reload (section 18) waits
while a bench room or marker is live. The peer's hello is `{ t: 'hello', name: 'Bench', kind: 'desktop', here: false,
version: HOST.collab.format, proto: 1 }` (the relay's kinds are `ar`, `vr`, `desktop`, `cam`), its id `bench-<hs>`, its
socket the relay's password as `&token=` exactly as `shared.js` sends it, its listeners under `HOST.quietly`; right after
`peer make` it writes `rid` (10 random characters) as a room's maker does. Every recorded log line and error passes a
redactor of `token=`; no exception text from `new WebSocket` is ever recorded; errors are close codes. Bench joins are
marked as such in the room's own log lines, so the owner's automatic log never mistakes them for a worn headset's.
A bench room is lined up by the bench's own two-spot calibration, in memory only (v295, `room calibrate`: 32.10).

The hello report (5.5) gains **`boot`**: `Math.round(performance.timeOrigin)`, the ms on the headset's clock when the page
was loaded. The cloud's hold (32.5) reads it to know the page has reloaded.

**32.4 The steps.** Two page commands; their fields are checked at the relay (`relay/bench.mjs` `PEER_DO`, `ROOM_DO`,
`ROOM_UNTIL`, `ROOM_FIELDS`), every other field refused 400 (`<field>: not a field of room <do>`): no field ever carries
a room code, an address, a password or code to run. Every step's `out` carries `do`.

| Step | Fields | Does | `out` (besides `do`) |
| --- | --- | --- | --- |
| `peer make` | | `POST /api/bench/rooms` on the job's relay (`avoid`: the page's codes); keeps the code as `J.room`; opens the peer's socket, says hello, writes `rid`. A second make first leaves and forgets the first room | `{ status, code, id, welcomeMs, members, rid }` (`rid` true when written) |
| `peer again` | | reopens the peer's socket to the room of the live `benchRoom` marker (the job after a keep and reload) and sets `J.room` from it | `{ code, welcomeMs, members, present }` (`present`: the headset among the members) |
| `peer at` | `story` (a key, or `all`), `id` (`^[\w-]{1,32}$`), `sec` (1 to 60, default 10) | waits up to `sec` for the headset's presence with a head, then writes a station at the head's x, z: `st.<id> = { story, x, z, yaw, ask: 'walk' }` and, for a story, `st.<id>.play = { mode: 'story', t: 0, playing: false, at: 0 }`; for `all`: `{ story: 'all', kind: 'all', sync: false, arc: false, x, z, yaw, ask: 'walk' }`. Closes the headset menu | `{ head: [x, y, z], age, al, st, wrote: { id, story, x, z }, seq }` |
| `peer move` | `id`, `dist` (-10 to 10, not 0; default 3) | rewrites `st.<id>` with x moved by `dist` metres (the same story) | `{ id, from: [x, z], to: [x, z], seq }` |
| `peer clear` | | deletes every station the peer wrote (`st.<id> = null`) | `{ removed: [id] }` |
| `peer seen` | `want` (optional: `present` true or false, `st` a circle's id or `''`) | what the peer heard: members, the headset's last presence, errors; with `want`, fails on any difference | `{ members: [{ id, kind, here }], present, last: { st, al, sp, age }, errors, closes, diff }` |
| `room home` | | the shell's Stories screen in this session (`HOST.home.toBare('bench')`); outside a room only; ok when already bare | `{ before, after, storyBefore }` (home modes) |
| `room join` | `all` (true or false, default false: the first headset's All arc, `HOST.collab.autoAll`, for the job, put back at its end) | `HOST.collab.bench.join(J.room)`; closes the headset menu | `{ via, status, state }`; fails (and leaves) unless `via` is `relay` |
| `room wait` | `until` (32.4.1), `sec` (1 to 120, default 20) | checks every 100 ms; fails on time-out with the state at that moment | `{ until, ms, state }` |
| `room state` | | records; never fails | `{ state }` |
| `room check` | `want`: 1 to 12 of `ROOM_FIELDS` with plain values (true, false, a number, null, or a string of at most 40 of letters, digits, space, `_ . : -`) | (v295 review) two session frames first, as `room leave`, so what the shell works out a frame (`shown`) is as the step before left it; then as state, and compares | `{ state, diff: ['<field>: wanted X, saw Y'] }`; fails when `diff` is not empty |
| `room leave` | | `HOST.collab.leave()`: on purpose; then (v295) two session frames, so the state is the room left's | `{ state }` |
| `room calibrate` | `by` (`hand`, the default, or `spots`), `sec` (1 to 30, default 10: the wait for a floor pose and the phase *calibrate*) | v295, 32.10: the owner's two-spot calibration, by the pretend hand or the bench's spots handed to the page; nothing when lined up already; the guide's opening by itself off for the rest of the job | `{ by, already?, was, ready, space, spots, presses, drive, src, aligned, alignMs, err, dh, apart, head, anchors, guide, log, ms, state }` (32.10) |
| `room keep` | `until` (`welcomed` default, `joined`, `none`: when `#benchEnter` may show after the reload), `sec` (30 to 600, default 180: the marker's life) | only as the step just before a last `reload` (the relay refuses it anywhere else): leaves not on purpose (`HOST.collab.bench.out`: the copy kept, `#s=` dropped), writes the marker, closes the peer, puts the Stories screen up and waits for `HOST.busy` false and home mode `bare` (fails otherwise) | `{ code, copy: { rid, net, relay }, until, home }` |
| `room clean` | | `HOST.collab.bench.forget(J.room)`, then looks again | `{ removed: [...], remains: [...] }`; fails when anything remains |

**32.4.1 `room wait` conditions** (`until`): `idle` (`!HOST.busy` and `HOST.bare` not busy: the shell between loads, and
since v294 past the start page's Enter, the home up), `joined`, `welcomed` (the room's welcome taken), `taken` (the
room's state applied), `aligned` (`HOST.room` aligned: the room's frame known), `at` (standing in a live station),
`story` (the live station's story loaded, not busy, not placing), `cards` (the All stories cards up), `away` (in the room, at no station), `left` (no longer joined). An `aligned` time-out records `state.guide`,
the first-headset guide's state, so a lone Quest that does not align still says what it showed.

**32.4.2 The state** (`out.state` of every room step; the names `room check` may compare are `ROOM_FIELDS`):
`joined` (bool), `via` (`relay`, `peer`, `local` or `''`), `status`, `welcomed` (bool), `joinHow` (`code`: a join by
code; `auto`: the boot's own rejoin; else what `shared.js` calls it), `endWhy`, `net` (bool: the network is known), `rstate`
and `src` (`HOST.room`'s state and alignment source), `aligned`, `here`, `inRoom`, `away`, `cards`, `allHere`, `placing`
(bools), `mine` and `live` (station ids or `''`), `story` (`HOST.curKey` or `''`), `busy` (bool), `home`
(`HOST.home.mode`), `shown` (`HOST.home.shown()`), `same` (bool: the XR session is the one the job first saw), `pressJoined`
and `pressWelcomed` (bools: at the last `#benchEnter` press), `kept`, `keptLeft`, `keptBench` (a kept copy for the code,
marked left, marked bench), `listed` (a `collabHere` entry), `places` (how many places name the code), `marker` (bool),
`guide` (the first-headset guide's state or `''`), `menu` (bool: the headset menu open), (v295) `saved` (the place of the
room joined now, in memory: `''` none, `bench` this bench room's, `other` another's) and `anchors` (how many saved anchors
the device lists now that it did not as the job's first room or peer step ran, the placement's own (`HOST.anchor`, Anchor on)
left out; `null` when either list cannot be read);
recorded beside them and not comparable: `took`, `session` (a serial), `press` `{ n, joined, welcomed }`, and `log`: the
last 20 room log lines (join, welcome, rejoin, leave, zone, switch, aligned, auto join failed, bench, and since v295
calibrate, mark, floor, origin, and the place lines *place*, *place taken*, *places fitted*) with ms from the job's start,
each through the `token=` redactor.

**32.5 The cut and the hold** (`tools/bench/cmd/lib.mjs` `cutPlan`, `tools/bench/bench.mjs` `run`, `heldBack`). A reload
ends a page job (5.2; the relay now refuses a `reload` anywhere but last, 400), so `run` cuts a plan after each `reload`
that is not its last step. A plan holding `room` or `peer` steps is cut nowhere else (a bench room lives through its job;
a part of more than 20 pictures or 200 steps is an error); any other part is then cut by its pictures and steps as before
(section 8). The part
after a reload is **held**: never queued behind the job before it (it could be handed to the page that is about to
reload and die with it, and its `ttl` would run meanwhile), but posted only when (a) the job before it is `done` (its
result in; any other end and the rest of the plan is not sent: *Job 2 of 2 was not sent: the job before it (<id>) ended
failed*, exit 1), and (b) `GET /api/bench` shows that job's headset heard within 30 s with `report.boot` after that job's
`result.t1` (the same headset clock), phase `idle`, no job, and a session of the plan's `need`. It goes to that headset
(`hs` set), and its `ttl` counts from then. `--hold <s>` (10 to 1800, default 300) is how long `run` waits for (b); a
plan cut at a reload refuses `--no-wait`. `--dry` prints, for a plan cut at a reload, each job's steps (`room wait`, `peer at`
...) and, under the held ones, *held: sent once job k is done and its headset, reloaded, asks again (its ttl from then)*. `run` and `send`
refuse room and peer steps through a main-site address (`onMain(NOTES_RELAY)`): *Never through ...*.

**32.6 The relay's checks of a job** (`parseJob`): room and peer steps only in a page job sent by hand (`from: 'auto'`
refused, so a headset whose `benchPlan` names `rooms` still never runs it by itself), with `need: 'ar'` (VR room runs are
later) and `view: 'asis'` (the fixed view assumes no room); `room keep` only as the step just before a last `reload`;
(v295) `room calibrate`'s `by` only `hand` or `spots` (`by: hand or spots`), its `sec` 1 to 30, no other field (`by`
on any other `room` step: `by: not a field of room <do>`).
`FORMAT` stays `networks-64`: no room key and no `collab.state()` changes shape; the peer writes `rid`, `st.<id>` and
`st.<id>.play` in the app's own shapes and the per-circle `ask`; the bench's marks live in relay memory (`r.bench`,
`benchGone`, the keep file) and in device storage (the kept copy's `bench` field, if any, and the `benchRoom` marker),
none of which is a room key.

**32.7 The plan** `bench/plans/rooms.json`: `need: 'ar'`, `view: 'asis'`, `limit` 900, `ttl` 1800, the fair settings;
run only by hand (`node tools/bench/bench.mjs run rooms`), never in the automatic plan. `run` cuts it after the reload
into two jobs, the second held (32.5). What each step expects of the page:

Job 1 (33 steps since v295: the Stories screen, the calibration, the circles, the reload). Since v295 the plan lines the
lone Quest up itself (`room calibrate`, 32.10): every new step and every step that needs an aligned headset is `soft`
until one passing Quest run (the owner's call; 24, a plain wait, cannot fail), so a Quest whose calibration fails still
reaches the keep and the reload, job 2 still records the start page's Enter in the room, and the failures stand in the
table.

1. `report`. 2. `room home`: the shell's Stories screen, no story. 3. `room wait idle` (30 s). 4. `room state` *before*.
5. `peer make`. 6. `room join all:false`: the join from the Stories screen. 7. `room wait welcomed`. 8. `room check
{ joined: true, via: 'relay', welcomed: true, home: 'bare', story: '', shown: false, saved: '' }`: in a room the cards
hide, no story is loaded and no place was taken (v295: not even an older calibration with no room). 9. `pic`. 10. `room
leave`. 11. `room check { joined: false, shown: true, kept: false, listed: false }`: the cards come back at once, and
nothing of the room is kept.
12. `room join` again. 13. `room wait welcomed`. 14. `room calibrate` (`sec` 20, so the readiness wait is not 2 s over a lone headset's 8 s
for a shared space): the owner's two spots, touched by the pretend hand
on the Stories screen. 15. `room calibrate by:'spots'`: the bench's spots, if the hand did not line it up (else
`already`). 16. `room wait aligned` (10 s): lined up from the spots. 17. `room check { rstate: 'marks', src: 'marks',
aligned: true, saved: 'bench', places: 0, anchors: 0, kept: false, listed: false, marker: false }`: a bench calibration
in memory only. 18. `pic`: the orange crosses on the floor. 19. `peer at hello b1`. 20. `room wait story` (60 s). 21.
`room check { story: 'hello', mine: 'b1', same: true, home: 'hosted' }`: the hand-over from the Stories screen keeps the
session (the story hosts the shell's home, as after any card). 22. `pic`. 23. `peer move b1 3`: walking out. 24. `wait
3`. 25. `room check { story: 'hello', mine: 'b1', away: false }`: walking out keeps the story. 26. `room calibrate
by:'spots'`: still lined up (`already`); a desk reset that dropped the frame (`originMoved`) is lined up again here, and
its `was` shows the loss. 27. `peer at all a1`. 28. `room wait cards`. 29. `pic`. 30. `peer clear`. 31. `room check {
kept: false, listed: false, places: 0, marker: false }`: nothing of the room kept while it is joined. 32. `room keep
until:welcomed sec:180`. 33. `reload`.

Job 2 (37 steps). Steps 1 to 4 need no alignment and prove R2 (on v293, R1's run, step 2 was a `room state` that read
`story: 'airports'`, `home: 'hosted'`): 1. `room wait idle` (60 s): the shell idle after the helper's press of Enter AR on
the start page (until v293 the first story's load; since v294 the home up, `HOST.bare` no longer busy). 2. `room check {
story: '', home: 'bare' }`: the shell's Stories screen, no story loaded. 3. `room check { joined: true, welcomed: true,
joinHow: 'auto', pressJoined: true, marker: false }`: the boot rejoined, Enter was pressed while joined, and the job took
the room over. 4. `pic`. 5. `peer again`. Then the steps that calibrate or need an aligned headset, all `soft` (6 to 19
and 28 to 35), so a Quest that does not line up still leaves, is seen gone, cleans, and makes and joins the second room
from inside a story: 6. `room calibrate` (`sec` 20, as all three by the hand): the reload kept no frame and no anchor, so the pretend hand lines the room up
again on the same spots. 7. `room calibrate by:'spots'`. 8. `room wait aligned` (10 s). 9. the check of job 1's 17. 10.
`room check { away: true, mine: '' }`: no first-headset arc (the marker's `autoAll: false`; the marker keeps the arc off).
11. `pic` *away*. 12. `peer at all a2`. 13. `room wait cards`. 14. `room check { home: 'bare', story: '' }`: the home's
own cards (until v293 a `room state`: hosted in airports). 15. `pic`. 16. `peer at airports c1`. 17. `peer move a2 3`.
18. `room wait story` (60 s; a load since R2, about 0 ms until v293). 19. `room check { story: 'airports', mine: 'c1',
same: true }`. 20. `room leave`. 21. `peer seen { present: false }`: the relay's members prove the headset left. 22.
`room clean`. 23. `open airports`. 24. `room wait idle`. 25. `peer make` (a second bench room). 26. `room join all:true`:
the join from inside a story. 27. `room wait welcomed`. 28. `room calibrate`: inside airports, through the story's
pointer code (`e5_xr`). 29. `room calibrate by:'spots'`. 30. `room wait aligned` (10 s). 31. `room wait cards`: the first
headset's All arc, by itself, once lined up (the step turned the guide's opening by itself off, so `allFirst` no longer
waits for it). 32. `room check { story: 'airports', allHere: true }`. 33. `peer at hello all01`: the arc becomes a circle of
hello, written over the arc's own key (v296; until then `d1`). 34. `room wait story`. 35. `room check { story: 'hello', same: true }`. 36. `room leave`. 37. `room clean`.

R2 (v294) turned job 2's steps 2 and 14 (2 and 11 before v295) from `room state` into these checks (`{ story: '', home:
'bare' }`). If the Quest does not line up, the only R2 evidence is job 2's steps 1 to 4. Until v296 job 2's
33 to 35 failed softly, headless and on the Quest (v295, job `20261206-164404-yxca`): step 33 wrote a second circle, d1,
at the head, at the arc's own spot, and a head that nobody wears does not walk into d1, so the headset stayed 60 s at the
All stories circle (`at all01, live all01, story airports`). The step, not the app, was off: the app never puts two circles
on one spot (its first other circle turns the arc into an ordinary circle where it stands, `arcEnd()`, and a pick at the
arc keeps it the arc, `allPickAt`). Since v296 the step writes over the arc's own key, `all01`, as one circle in one place,
now of hello: the headset at it loads hello in the same session (the rooms test checks it, by the step's label: story
hello, at all01, same session). Every other step of both jobs passed on the Quest, the circles among them.

**32.8 Tests.** `node relay/test.mjs --bench` (*bench rooms: ...*, five steps): the endpoint off without `--bench`, its
password, method and body checks, the three main-site refusals; a room made marked, not one of `avoid`, in none of
`/api/rooms`, `/api/near`, `/api/health`'s count, at most 4 at once, 409 `bench` to the ordinary create path, the mark
through `--keep` and a restart (the file holds no password); the test clock: a keep file written with times 11 minutes
and 3 hours old, so a bench room past `--bench-expire` or `--bench-life` is not brought back and answers 410 `bench` to
a lookup, a create and a socket (4004 `bench`), a remembered code 410, a forgotten one 404, new ordinary rooms never
taking a remembered code, the codes written back; with `--bench-expire 1 --bench-life 4`: an unjoined room gone in
about a second, a joined one told 4004 `bench` after four, an ordinary room untouched; and the step checks: the shipped
plan's two parts taken, a code, relay or token field refused, unknown `do` values, bad `want`s, 13 fields, `room keep`
not just before a last reload, a reload in the middle, `from: 'auto'`, a view other than `asis`, a need other than `ar`;
(v295) `room calibrate by:'menu'`, `sec: 99`, a `guide` field, `by` on a `room wait` and `saved: {}` in a check refused,
a job with both calibrations and a check of `saved` and `anchors` taken.
`node tools/bench/test-tool.mjs` (*run rooms: ...*): `--dry` shows the cut and the hold, `--no-wait` and main-site
addresses refused, `cutPlan` on its own, and live with a page pretended by hand: job 2 is not queued while job 1 runs,
nor once its result is in while the page's `boot` is older, nor while the reloaded page is held with no session; it is
queued for the same headset once the reloaded page asks idle in AR; and a failed job 1 sends no job 2 (exit 1). The page
side's tests: `node tools/bench/test.mjs --only rooms` (a relay of its own with `--bench`, no `--keep`; one pretend Quest
in AR off the origin with no shared space (since v295: it waits in *calibrate* as the real one did), its saved anchors
pretended (`XR_ANCHORS`: `createAnchor`, `requestPersistentHandle`, `persistentAnchors`, `deletePersistentAnchor`, a
`restorePersistentAnchor` that refuses, counters in `window.__anchors`, kept in `localStorage.benchTestAnchors` through
the reload) and the owner's places seeded to the cap (rooms QQA, QQB, QQC with two anchors each, one with `yb`, and an
older calibration with no room: eight handles, which the device lists); peer to peer off; `--bench-expire 20`):
`bench/plans/rooms.json` as shipped through `bench.mjs run` (both jobs run to their last step, `#benchEnter` pressed after
the reload only once the room is joined again and welcomed, the pretend Quest's soft failures listed, each job's
`roomEnd`; since R2, Enter in the room the shell's Stories screen with no story, and the home's own cards at the All
stories circle, both found by label and ok); (v295) each of the three `room calibrate` steps by the hand ok, not lined up
before, *calibrate* once ready, lined up from its marks, the pointer's way giving back each spot within 10 mm (the spots
go out through the head's pose and the floor and come back through the shell's own, so it proves the pointer and the
presses, not where the spots lie in a real room), the spots and the marks 1.5 m apart, a head heard by the peer, no
anchor made; each `by:'spots'` step `already: 'marks'`; both memory-only checks ok; every soft circle step ok, job 2's
arc and its `allHere` and (v296) the arc written over as a circle of hello among them, and that check by its label: story
hello, at `all01`, the same session; every picture of the plan taken, the soft ones too;
`saved` none after each of the three joins and no place line (*place*, *place taken*, *places fitted*) in any room
step's log (job 1's first join among them) nor in the page's log (only since job 1's reload); the seeded places the same
after both jobs (parsed: code, area, anchors, spots), the one with no room among them; no anchor made, none of the eight
deleted; `HOST.collab.bench.marks` refused outside a job and in an ordinary room joined mid-job; a short plan (make, join,
a soft `calibrate` by the hand that the test cuts after spot A (`HOST.room.cancel()` in *mark-b*): it fails as *marks
taken but not lined up* with its record; then `calibrate by:'spots'` lines the room up (the fallback), check, a 4 s wait in
which the test sets `R.wantAnchors` itself (`update`'s own wall: no anchor made, the ask left standing; markAt never asks
in a bench room, so without this the wall was unseen), check, leave, clean) ok, `held` empty; and the control: an anchor the test makes through `HOST.anchor.keep` counts, and its
drop deletes it; after it nothing of the room is left (copy, marker, place, `collabHere`, `#s=`)
and its joins say `bench: 1` in the room's log; a job kept and reloaded, the page closed in the room again with the
marker set, then a fresh page with neither bench mode nor developer mode (bench.js not loaded) and the room's `#s=`:
swept, nothing of it joined; a code in a step refused at the relay, another code refused on the page, an ordinary room
joined mid-job stops the job; a job failed by a check, and one cancelled, while welcomed in the bench room: their
`roomEnd` says the room went and nothing of it stayed, and the page holds nothing of it the moment the job is over; a room
log line with `token=` and the bare password comes out starred in the job record; the page pretending
`main.lab.lbi-netmed.com` (the test hook): the room no longer allowed nor joined and the job stopped, `peer make` refused,
a `room join` after a make refused; a room kept for a reload whose next job never comes (the rejoin waited for across the
page's reload, the last reason it was not recorded): dropped at the marker's end by
the 1 s tick (`roomHold()` false again), the first headset's arc back to the stored default; the relay restarted mid-job:
no room under the code, ever; an ordinary room kept on the
same device untouched, listed and joined again by itself; the password counted 0 in every job record, the relay's log
and its files. `node relay/test.mjs --bench` checks the `bench=1` socket rule both ways.

**32.9 What only the real Quest can show.** Whether a lone Quest aligns in a fresh relay room by itself (since v295
recorded in `room calibrate`'s `was` and `space`), whether the pretend hand's presses take marks there, the
Quest Browser's WebSocket and presence timing, the real hand-over in a real session, the pictures of what the eye sees,
whether the helper's press after the hold works, and how long the reload, the rejoin and the hold take there. Still
beyond the bench (one unworn headset on a desk): two headsets sharing a space, a head that walks, VR's *in this room*
question, the exact v277 place path, bodies, talk and sound, a relay restart or a Wi-Fi drop in the middle of a room, and
anything about a worn headset outside bench mode.

**32.10 Calibration on the bench (v295).** A lone Quest in a fresh relay room never lines up by itself: it has no shared
space, so it waits in the room phase *calibrate*, and its presence carries no head. `room calibrate` does the owner's
two-spot calibration for it (`bench.js` `calibrateStep`).

With `by: 'hand'` (the default) the step starts `HOST.room.calibrate('')` (ok only in the phase *mark-a*). The pretend hand
(section 7, hand 1, `world: true`) then touches two spots on the floor and pulls the trigger on each. It goes through the
same pointer code a hand uses, the Stories screen's (`home.js`) or the story's (`e5_xr`): the shell takes each press as a
mark (`ray`, `press`, `mark` with its 600 ms guard, `steady`), and `markAt` lines the room up from the two spots (`src:
'marks'`). With `by: 'spots'` the page's `HOST.collab.bench.marks(a, b)` (`shared.js` `benchMarks`) hands `markAt` the
same two spots without the hand: it answers only in the job's own bench room (`benchIs`, `BN.code`) while bench mode allows
it (`HOST.bench.allows`), in a headset session here, standing in the room; a calibration it started and `markAt` refused
is cancelled (`{ why }`). Both do nothing when the room is lined up already (`already`: its source).

Order: the job's own bench room, welcomed, and a session, else it fails; `was` (the phase at the step's start), `space` (up
to 8 of the session's `enabledFeatures`, `asked`: whether they hold `shared`, and `id`, `pose`, `ok`, `no`, `align`: the
shared space given, posed, usable, refused, switched on) and the device's handles; the guide's opening by itself off
(`HOST.collab.autoGuide(false)`, memory only, as the tests do; the first value is kept in `J.guideWas` and put back at the
job's end), the menu shut; then up to `sec` for a floor pose, the app not busy and the phase *calibrate* or lined up
(`ready`: the phase then, and how long: right after a welcome a lone headset still waits up to 8 s for a shared space, so
`was` may say *waiting* or *shared-wait* where `ready` says *calibrate*); lined up: `already`; no floor pose: *no floor
pose: local-floor unreadable after N s*; any other phase goes on as it is.

The spots lie 1.5 m ahead of where the headset lies and 0.75 m to each side of its heading (the head from the next frame's
viewer pose, pitch and roll left out, as in `headOf`, mapped into local-floor), both 2 cm over its local floor
(`FLOOR_TIP`), so 1.5 m apart, in front of the left eye, and the same physical spots in every job. The hand points straight
down (a fixed turn: -Z to -Y) and follows the floor's pose every frame (each point mapped through the live local-floor
pose): 0.25 m over spot A down to it in 0.4 s, held there to 1.4 s, slid to spot B by 2.2 s, held there; the trigger down
at 1.0 s and 3.0 s, up 0.15 s later, so it holds each spot 0.6 s before the press and the presses are 2 s apart (3.6 s
in all). The step runs on its own view of the job (as `runProbe`'s), so a body that ran past a time-out drives no hand and
waits for nothing under the next step; its limit is `sec` + 45 s.

After the hand, up to 3 s for lined up from the marks; else it fails by stage, from the shell's own lines: *spot A not
taken (hover none|mark, age N ms, floor yes|no, step a; F frames, P presses)*, *spot B not taken: mark refused <why> (dh
N)*, *spot B not taken (...)* with a `mark ignored` reason when there is one, *marks taken but not lined up in 3 s (phase,
source)*; by the spots: *the bench's spots refused: <why>*; (v295 review) any other error (a head pose or the hand's drive
timed out, an exception) as *<stage>: <its message>*, the stage one of *the room*, *before*, *ready*, *the head pose*,
*the pretend hand*, *lining up*, *the bench's spots*, *the marks*, *the head heard*, *anchors*, with the record so far. Lined up: the peer (when open) must hear a presence with a head
within 5 s (*lined up, but no head reached the room's second member in 5 s (al X)*); then a 2 s window: a saved anchor the
device lists now that it did not before and that is the room's own (`HOST.room.handles()`) is deleted again and fails the
step (*an anchor was made on the device (n), deleted again*); any other new one is only recorded. A calibration a step
leaves unfinished (a time-out, a stop) is cancelled as the step ends (`J.calib`, the per-step `finally`), so the trigger
never keeps taking marks.

The record (`do` besides): `by`, `already` (lined up already: its source), `was` `{ rstate, src, aligned }`, `ready` `{
rstate, src, ms }`, `space`, `spots` `{ a, b, apart }` (local-floor, m), `presses` (hand: what the ray pointed at in the
last frame before each press, `{ kind, age, floor, step }`), `drive` `{ frames, pressed }` (hand), `src`, `aligned`,
`alignMs` (from the second press, or the spots handed over, to lined up), `err` (mm between each spot and the mark taken),
`dh` and `apart` (the marks' heights apart and distance, m), `head` `{ seen, al, ms }` (null with no peer), `anchors` `{
listed, new, room, other }` (null where the device's list cannot be read), `guide` `{ was, now }`, `log` (at most 12 of the
shell's lines since the step began: calibrate, mark, mark refused, mark ignored, calibrate cancelled, floor spots, floor
claimed, aligned, anchors made, no anchor, origin moved; each through the redactor), `ms` and `state`. About 8 s on the
Quest; nothing when lined up already.

A bench calibration lives in memory only (`shared.js`, each a line in a bench room, `benchIs(code)`):
- `markAt` puts no place in the list and runs no `placesFit`, so the owner's places and anchors are never thinned or
  dropped past the cap of 8; it stores nothing (`storeSaved` not called) and asks for no anchor (`wantAnchors` stays off);
- `update` asks for no anchor in a bench room (a second wall: only `markAt` sets `wantAnchors`, so the rooms test sets it
  itself in a bench room to see this wall hold);
- `storeSaved` never adds a bench room's place to the list;
- `placeTake` gives a bench room no place, not even an older calibration with no room (which `placeUsed` would rename to
  the bench code, `storePlaces` then drop and `benchForget` delete with its anchors);
- adding an area writes no place (`areaWrite`);
- the place (`R.saved`) goes when the room is left; `benchHeld` names it `saved` while it stays;
- the room key `rm` is written on the relay, as for any calibration, and goes with the room. `FORMAT` stays: `rm` keeps its
  shape.

`room state` gains `saved` and `anchors` (32.4.2); the job's end adds `anchors` to `roomEnd.held` when the device lists a
saved anchor it did not as the job's first room or peer step ran (the placement's own excepted).

It cannot show a person's hand (tremor, a trigger that bounces), the real tip height (`FLOOR_TIP`), whether local-floor is
the floor, the menu's Calibrate button, the guide's pages and Check, anchors kept and found again, or two headsets on the
same spots. A bench copy left for a code the relay later gives to an ordinary room would make that room's calibration
memory-only too; the boot's sweep forgets such copies, but a code it swept stays a bench code for that page's life
(`BN.swept`). The guards keep `benchIs`, as R1's `storePlaces` does: a narrower test in these lines alone would let such a
room make anchors whose place `storePlaces` then never stores. The owner's open questions, decided for now: the `by: 'spots'`
fallback stays (bench mode's own room only), and every new step stays `soft` until one passing Quest run.

## 33. A crowd on the bench (v296, December 2026)

The owner, 6 December 2026: *yes we should test with 40 maybe even 60 to be sure, event with 40 is planned soon*. Until
now a room had been tried with four people at most (the smoke test's pretend headsets), and `docs/agents/shared-rooms.md`
listed ten or more as untested. v296 lets a bench room (section 32) hold a **crowd**: up to 64 pretend people that the
relay itself plays, so the headset on the bench gets what that many real headsets would send it (a members list with
their names and colours, and each one's presence 15 times a second) while it sends nothing more itself. What it measures
is the headset's side: what drawing, posing and hearing 20, 40 or 60 people costs a frame. The relay's own side is
`relay/load.mjs` (33.8). `FORMAT` stays `networks-64`: no room key and no `state()` changes shape, and the crowd is
members and presences only.

**33.1 Who plays it.** The relay (`relay/crowd.mjs`, the people; `relay/server.mjs` `crowdMsg`, `crowdTick`, `crowdStop`),
not sockets: the page could open 40 sockets of its own, but each would be measured with the headset (their sending, the
relay's 40 x 39 x 15 echoes back into the same page) and one socket announcing many people loses all but 60 messages a
second (`FX_RATE`). Only in a bench room, only from its peer (`bench-<hs>`, the job's own second member), only on a relay
with `--bench`: from anyone else, in an ordinary room, or on a relay without `--bench` (an older relay too) a crowd
message answers as any unknown message does, `{ t: 'error', code: 'bad', text: 'bad message: unknown t "crowd"' }`.

**33.2 The message.** The peer sends `{ t: 'crowd', cid, n, life, at, yaw, st, mine, walk, here, layout, seed }`
(`parseCrowd`): `n` 0 to 64 (`CROWD_MAX`), `life` 10 to 600 s (600), `at` `[x, z]` the circle's centre (the floor's
metres, -100 to 100; `[0, 0]`), `yaw` radians (a three.js camera's: it looks along `(-sin yaw, 0, -cos yaw)`; 0), `st` the
headset's circle (`''`), `mine`, `walk`, `here` shares 0 to 1 (1, 0.3, 0), `layout` `front` or `ring` (`front`), `seed` 0
to 999999 (1), `cid` a short string or a number. Each message says the whole crowd: a field not given takes its default,
never the one before. A bad one is refused with its `cid` (cut to 32 characters): `{ t: 'error', code: 'bad', cid, text:
'bad crowd: <the field>' }`, nothing started or changed.

The answer: `{ t: 'crowd', cid, on: true, n, stats }` (`stats` null for a new crowd; for a change, the stretch before it).
A change keeps the crowd's clock and the first people's phases, so ids 1 to n stay and nobody jumps but by the new
settings; its life starts again. `n: 0` stops it: `{ t: 'crowd', cid, on: false, n: 0, why: 'stopped', stats }` (`stats`
null when there was none). It also ends by itself, the peer told `{ t: 'crowd', on: false, n: 0, why: 'time', stats }`
when its life runs out, and silently when the peer leaves (`gone`: the job's end closes the peer, so a job never leaves a
crowd behind, nor does a reload: `room keep` closes the peer too) or the room goes (`room gone`: `--bench-life`,
`--bench-expire`, a restart; a crowd is never in the keep file). A peer that comes back on a new socket under its id while
the old one hangs on (the relay's *same page again*: the new socket wins, the old one closed 4008) is the same member, so
its crowd plays on and ends when that member leaves. Every start, change and end tells the room's members the new list.
No socket joins a bench room under a `crowd-` id (`{ t: 'error', code: 'bad' }`, closed 4000): those are the crowd's.

The members: `crowd-01` to `crowd-64` (`idOf`), named `Crowd 01` and so on, a colour of twelve by turns, `kind` `vr` and
`ar` by turns (`ar` for those `here`), `here` as their share says, the room's version, `since` the crowd's start (as the
relay's `pub()` has them, no `out`). Their presence (`crowdPose`, about 300 bytes of JSON, a headset's about 400):
`{ t: 'fx', k: 'p.crowd-NN', v: { st, head, hands, g, sp: '', al: '', ts }, by: 'crowd-NN' }`, the head and the two
grips `[x, y, z, qx, qy, qz, qw]`, the two rays `[ox, oy, oz, dx, dy, dz, len]`, `ts` on the relay's clock (the page's
`now()`), so the page smooths them as any (`bufPush`); no `bv` and no `lu` (no version note, no line-up notes), `sp` and
`al` empty (never *lined up here*). The timer runs every 10 ms and sends each person every 66.7 ms, phases spread by the
golden ratio, a late tick making up none and keeping each phase (`nextAt`: the first time after now on the person's own
phase; until the review a late tick put everyone on one phase for good, the whole crowd then going in one tick); each
presence is framed once and written to every member but the peer (`Ws.later`, the cork), none made while nobody else is
there, passed by for a member more than 64 KB behind (`PRES_BACKLOG`), as the relay passes by a real headset's presence,
and counted in that member's own *passed by N presence fx* line too. The peer never hears the crowd.

The people (`roleOf`, `placeOf`, `crowdPose`; a pure function of the settings, the person and the time, so the same seed
repeats exactly): the first `round(n * mine)` stand at `st` (*mine*), the rest in three groups at `crowd-a`, `crowd-b`,
`crowd-c` (circles nobody has), each a ring of 0.9 to 1.5 m round a centre 7 m off at -40, 0 and +40 degrees of the
heading. `walk` and `here` are spread by turns (person i is one of `round(n * share)`). `front`: rows 0.8 m apart from
1.6 m, at least 0.7 m apart along a row, within 50 degrees each side of the heading, each row filled from its middle
out (4, 6 and 8 people in the first three rows, two more each row after: 40 in five rows out to 4.8 m, 60 and 64 in
seven out to 6.4 m), 0.15 m of jitter each way; `ring`: round the circle at 1.4
to 3 m, so about a third in view. A stander faces the centre within 25 degrees, wanders slowly (8 degrees), sways a
centimetre, and points now and then (every 6 to 10 s, one hand by turns, for 2 to 3 s: the grip raised, the ray 2.5 m).
A walker goes round an ellipse of 1.2 x 0.4 m about its spot, the long way along its row (front, the other circles), or
round the ring at its radius, at 0.4 to 0.9 m/s (under 1 m/s with the sway), its head bobbing 1.5 cm at 1.8 Hz and its
arms swinging at 0.9 Hz. Eyes at 1.55 to 1.80 m, the room's floor at 0 (lined up).

The relay's figures (`crowdStats`, a stretch from one answer to the next): `sec`, `n`, `frames` (presences made, only
while a member but the peer was there), `members` (those written to), `sent`, `bytes` and `skipped` (each member's: sent
and passed by, so `sent + skipped` is `frames` at most, give or take the rounding), `kbps` (KB a second a member),
`skippedAll` (all members' passed by), `cpuMs` and `cpuPct` (the relay process's CPU over the stretch, all of it, user and
system, not the crowd's alone: % of one core), `genMs` (the crowd's own time), `lagMax` and `lagP95` (the timer's lateness,
ms). The log: `<code> crowd of N (bench[, changed])` and `<code> crowd ended (<why>): N presences, X MB, K passed by, cpu M
ms` (K all members'). `GET /api/bench` (the password) adds `crowds` (`[{ hs, n, layout, mine, walk, here, sec, left,
frames, skipped }]`, `skipped` all members', never the room's code) and `cpu` (`{ ms, up, rss }`: the relay's user and
system ms since it started, its uptime in ms and its memory in MB).

**33.3 The steps** (`relay/bench.mjs` `PEER_DO.crowd`, `ROOM_DO.people`; `bench.js`).
- `peer crowd` (`n` required, 0 to 64; `life` 10 to 600; `mine`, `walk`, `here` 0 to 1; `layout` `front` or `ring`;
  `seed` 0 to 999999; `sec` 1 to 60, 15: each wait's). The peer in this job's bench room, else it fails. With `n` above
  0 it waits (`sec`) for the headset's presence with a head, as the peer hears it, at most 2 s old: the crowd stands round
  that head (`at` its x and z, `yaw` its heading) and at the page's own live circle (`HOST.collab.live()`, the one it
  draws people against; the presence's `st` only when there is none: right after `peer at` and `room wait story` a
  presence could still name the circle before, and the crowd test's second job then drew none of its ten). Then the
  message (`cid` `c<k>`), the relay's answer within 10 s, and the page's members list holding exactly `n` of the crowd
  (`sec`; not their drawing: the next `measure` catches the first bodies coming). Its limit is `sec` x 2 + 20 s. Out: `n`,
  `layout`, `mine`, `walk`, `here`, `seed`, `at`, `yaw`, `st`, `stHeard`, `age` (ms), `members`, `crowd`, `ms`, `stats`
  (33.2, the stretch before; for a crowd that ended by itself before the step, the figures its end carried) and `ended`
  (that end's why, else null). Refused: *the relay refused the crowd: bad (a relay before v296 knows no crowd)*.
- `room people` (`sec` 1 to 30, 5): `sec` seconds in this job's bench room with the tick's profile on (`HOST.collab.prf`,
  section 27's), outside any `measure` (the profile's marks cost a little). Out: `members`, `crowd` (listed), `heard` (a
  head in the last 2 s, `HOST.collab.persons()`), `drawn` (`HOST.collab.peopleDrawn()`, the last frame: `shown` at this
  circle or everyone, `heads`, `hands`, `dots`, `rays` and `signs` as instances, `bodies` posed in place of a head (those
  out of view counted, never drawn), `unsigned` (no atlas slot), `pres`, `cap`, `slots`, `age`: ms since that frame, null
  before any; the overlay draws only in a session, lined up, so past that the counts are old ones), `bodies` (`on`, `ready`,
  `drawing`, and bodies.js's `n`, `cap`, `calls`, `tris`, `haloTris`), `prf` (`frames`, `sec`, `tick` and `marked` ms a
  frame, the eight dearest steps, and `rx`: the relay's messages this page handled outside the frame, `n`, `ms`,
  `perSec`, `msPerSec`, `kbPerSec`), `cards` and `state`. Its limit is `sec` + 15 s. It fails, *the crowd ended by itself
  (time)*, when the relay ended the crowd on its own (its life, or the room) before or while it reads, rather than reading
  nobody.
- Two settings the bench borrows (section 6): `people` (`collabPeople`: People, everyone or this circle, `HOST.collab
  .seeAll`) and `bodies` (`collabBodies`: Bodies, `HOST.collab.bodies`), each given back at the job's end.

**33.4 The caps (v296).** The owner's decision: every cap 64. `shared.js` `PPL.cap` 64 (heads, signs, and twice that in
hands, dots and rays; 48 before); the signs' atlas 8 x 8 slots of 256 x 64 (2048 x 512, 1.6 % more bytes than v137's 4 x 8
of 384 x 84, so no bigger upload as a name changes), each name tag (384 x 84) drawn at 256 x 56 in its slot (two thirds
of its pixels each way, the sign's size in the room unchanged; 32 slots before, so at 40 people 8 went unsigned);
`bodies.js` `CAP` 65 (the 64 and your own; 49 before): its bones' texture 70 x 65 texels of four floats at most (69 x 65
since v299: the figure's look an instance attribute, 33.9), of
which a frame sends only the rows in use, a multiple of 16 (`endOf`: 17 KB for up to 16 bodies, 35, 53 and 71 KB for up
to 32, 48 and 65; until the review the whole texture every frame, 54 KB before v296 and 71 KB after, whatever the
count). Nobody past the caps is drawn: a body with no room left is a head the next frame; a person with no atlas slot has
no sign (`room people`'s `unsigned`). At the edge: 64 crowd people and a peer that sent a presence of its own would be 65
others, one of them undrawn; the peer sends none and the plan stops at 60, so `peer crowd n 64` draws all 64. The signs'
smaller pictures stay for every room, small ones too (the review asked whether to keep 384 x 84 up to 32 people): the
brief kept the atlas's bytes, a sign 0.3 m wide is 256 pixels across, about what a Quest 3's display resolves of it from
1.6 m (the front row) and more than it resolves from 2 m, and two sizes would mean a second way to draw the atlas; the
Quest's pictures decide.

**33.5 The plan** `bench/plans/crowd.json`: `node tools/bench/bench.mjs run crowd`, by hand only (room and peer steps:
`need: 'ar'`, `view: 'asis'`, never automatic), one job of 56 steps, about 8 minutes, `limit` 900, `ttl` 1800, `with`
`{ occl: 'off', auto: false, hz: 120, fps: false, fov: 'story', bodies: true, people: false, cards: 'fixed' }` (bodies
on, People: this circle, names as signs). Set-up (1 to 13): `report`; `room home`; `room wait idle`; `peer make`; `room
join all:false`; `room wait welcomed`; `room calibrate` (the hand, soft), `room calibrate by:'spots'` (soft); `room wait
aligned` (hard: nobody is drawn in a room that is not lined up); `peer at hello c1`; `room wait story`; `room check {
story: 'hello', mine: 'c1' }`; `wait 5`. The stretches, each `measure 20` but the arrival:

| Steps | Crowd | Measured |
| --- | --- | --- |
| 14, 15 | none | *0 people: hello at its circle*, `pic` |
| 16 to 20 | `peer crowd n 40` front, mine 1, walk 0.3, here 0, seed 1 | *arrival: 40 bodies come in* (10 s), `room people`, `pic`, *40 at my circle, in view, bodies* |
| 21 to 25 | the same, `set bodies false`, `wait 3` | *40, heads and hands*, `pic`, `set bodies true` |
| 26 to 29 | `peer crowd n 40 ring`, `wait 3`, `room people` | *40 round the circle* (about a third in view) |
| 30 to 32 | `peer crowd n 40` front, mine 0.25, `wait 3` | *10 at my circle, 30 at others* (the 30 heard, not drawn) |
| 33 to 38 | `peer crowd n 40` front, here 1, `wait 3`, `room people`, `room state` | *40 here (AR: rays, dots, signs)*, `pic` |
| 39 to 41 | `peer crowd n 20`, `wait 3` | *20 at my circle, bodies* |
| 42 to 46 | `peer crowd n 60` front, `wait 3`, `room people` | *60 at my circle, in view, bodies*, `pic` |
| 47 to 50 | `peer crowd n 60 ring`, `wait 3`, `room people` | *60 round the circle* |
| 51 to 53 | `peer crowd n 0` (the last stretch's relay figures), `wait 5` | *0 people again* (drift and heat) |

Then `peer clear`, `room leave`, `room clean`. Every picture is soft. *How many at most* is the largest of 20, 40 and 60
whose p95 stays under 8.33 ms at 120 Hz, read with the adb helper's GPU and CPU rows.

`show` (and `run`'s `--md`) prints the crowd's table under *Measured* (`tools/bench/cmd/show.mjs` `crowdMd`, once a
record with a `peer crowd`): a row a `measure` with the crowd it ran beside (the last `peer crowd` before it: people,
layout, mine, here) and Bodies then, what was drawn (the last `room people` since that crowd: shown, as bodies, signs;
`-` where none ran), mean, p95, missed a second, calls, triangles, the headset's GPU and CPU % (adb, VrApi, by step), `rx`
ms a second, and the relay's CPU %, KB a second a member and presences passed by for the stretch (the next `peer
crowd`'s answer: the whole stretch to it, its waits and `room people` too). The steps' table reads each `peer crowd` and
`room people` in a line (`crowdLine`).

**33.6 Tests.** `node relay/test.mjs --bench` (*bench crowd: ...*, nine steps): `relay/crowd.mjs` on its own (each field's
refusal, the defaults, the same presence and list for the same settings, 64 ids, here's share, every presence of 64 in
both layouts and both `mine`s at four times in its band and shape: mine in front 0.8 to 7.5 m and within 75 degrees, the
ring 1.3 to 3.1 m, the other circles 5 to 9 m, eyes 1.5 to 1.85 m, unit quaternions, walkers under 1 m/s, a presence
under 400 bytes; `nextAt` on time and after a 300 ms stall: the next after now on each person's own phase, the 40 still
spread); on a relay with `--bench`: the page's own socket, the peer's id in an ordinary room and a relay without
`--bench` all answered unknown t, n 65, an unknown field and a bad layout refused with their `cid`, a `cid` of 100
characters echoed cut to 32, a socket joining as `crowd-01` refused (closed 4000), nothing started; a crowd of 40
answered on, the page's list 42 (named, coloured, ar or vr, the room's version), each of the 40 at 15 a second over 4 s by
the presences' `ts` (the mean 14.5 to 15.5, each 13.5 to 16.5: a drift to 14.3 fails), spread over the period (under a
fifth sent in ticks of more than 12, where one phase would be 40 a tick), a presence's shape (`by`, `st`, head, hands,
grips, `ts` within 2 s, no `bv` or `lu`), none to the peer, `GET /api/bench`'s `crowds` (no code) and `cpu`; a change to
10 in a ring (the stretch's figures: frames, one member, all sent, none passed by; its CPU above 0, within what `GET
/api/bench`'s `cpu` saw round it and matching its %; the list `crowd-01` to `crowd-10`; only those heard), `n: 0` (off,
stopped, its figures; the list back to two; no more presences), `n: 0` with none (off, no figures), the log's three lines
and no password; a member that stops reading (a raw socket paused after its welcome, its buffers filled by twenty 200 KB
writes): presences passed by in `GET /api/bench`, the page that reads still hearing all 64, the stretch's two members,
`skippedAll` and each member's `skipped`, `sent + skipped` within `frames`, the end line's passed by and the member's own
*passed by ... for slow1* line; the peer back on a new socket under its id (the old one closed 4008, the crowd still
playing to the page); the peer gone (the list told, `crowd ended (gone)`); a life of 10 s (off by itself, `time`, its
figures; the list told); `--bench-life 3` (the room closed 4004, the crowd ended with it); `relay/load.mjs` with 4
clients for 2 s (exit 0, 40 to 50 presences a second a client, none passed by, its row and JSON); the steps' fields (11 bad `peer crowd`s,
`at` and `st` among them: the page decides where, two bad `room people`s) refused, `bench/plans/crowd.json` taken (0, 20,
40 and 60 people, bodies on, People: this circle) and refused as an automatic plan.
`node tools/bench/test.mjs --only crowd` (about 3 minutes; a relay of its own with `--bench`; one pretend Quest in AR off
the origin, its saved anchors pretended, peer to peer off): `bench/plans/crowd.json` as shipped through `bench.mjs run`,
its measures and `room people` cut to 2 s and its waits to 1 s: all 56 steps run, every hard one ok (the pretend Quest's
soft failures listed); each `peer crowd`'s list holding the crowd and the room's two; the first crowd at `c1`, round a
head at most 2 s old; each later one answering its stretch (sent above 0, sent and passed by within the frames made);
each `room people`: all of the crowd heard, shown and signed (none unsigned, the caps 64, a frame's `age`), as bodies once ready or heads, *here* as rays, dots and
signs only, the profile and `rx` filled; 60 in front: 60 bodies posed; every stretch measured; `show`'s crowd table a row
a stretch; no crowd on the relay after the job; the three settings as before; the plan's pictures saved with the test's
own (`--shots`). Then a second job (Bodies off, People: this circle, `cards` fixed): mine 0.25 of 40, 40 listed and come
(`pres`) and 10 drawn (heads, signs; not `heard`, a head in the last 2 s, which a page still behind its socket after the
first job's 60 bodies read as none in a review's run); People: all, 40 heads, 80 hands, 40 signs; 64 all walking round the ring: 64 heads, 64 signs, none
unsigned, 128 rays; the job ending with its crowd on: gone with the peer (`crowd ended (gone)`); the settings given back.
A software GPU's frame figures say nothing of a Quest's, so only counts are checked. Found on the first run: the second
job's ten were drawn as none, the crowd standing at the circle its presence named a moment before (now the page's live
circle, 33.3); and at 60 bodies the pretend page fell behind its socket (a picture took 18 s and timed out), and the relay
passed by up to 21,519 presences in that stretch (2,543 and 7,583 on other runs; none at 40 or below): the backlog rule
doing its job for a page too busy to read, as it would for a Quest. Found by the review (v296): the stagger lost for good
after one late tick; the backlog path, the CPU figure and `relay/load.mjs` untested; `sent + skipped === frames` false while
the page's socket was closing (frames were made for nobody); the second job's `heard` read on a page behind its socket;
`room people` reading an ended crowd as nobody; the bones' texture sent whole in small rooms. Each is fixed above.

**33.7 What it cannot show.** Real people (how they move, crowd round, block the view), headsets that are worn (each of
40 real ones also sends its own presence and draws the others: here one headset draws and the relay sends), 40 headsets
on one Wi-Fi access point (here one headset's one connection), the presences' real size (about 300 bytes here, about 400
from a Quest: `bv`, `lu`), talk and sound, the others' menus shared, a shared space, the owner's own body among them, an
event's length (the plan is 8 minutes; heat over an hour is not seen), and a crowd across a reload (none survives one).
Untested until the first run on the Quest: everything of 33.5's figures, and whether the signs at two thirds of their
pixels read well there. (Since 6 December 2026 the crowd has run on the Quest 3: 33.9, `docs/headset-runs-2026-12-06.md` part 4.)

**33.8 The relay under load** (`relay/load.mjs`, the cloud only: `node relay/load.mjs [--n 10,20,40,60,80] [--sec 10]
[--warm 3] [--workers k] [--json file]`). The relay's presence path was built for about 30 headsets (v219: `broadcast`,
`PRES_BACKLOG`, the 20 ms cork); this tries that design at 10 to 80 with real sockets: a relay of its own on this machine
(`--bench` and a random password, for `GET /api/bench`'s `cpu`), one ordinary room per n, n WebSocket clients in worker
threads (cores - 2), each a member that says hello and sends its presence 15 times a second from `relay/crowd.mjs`'s
people (the ring, so any n has a place), every client hearing every other. After 3 s of warm-up, 10 s measured: the
relay's CPU (its own process, user and system) and memory, each client's messages, KB and presences a second, the lowest
client, the presences missing against what the others sent, the relay's own *passed by* lines, the delay from a
presence's `ts` to its arrival (one in eight, the same clock), and the clients' own CPU (all their threads; near their
cores' worth it would say the clients, not the relay, set the limit). The password goes to the relay in its environment
(`COLLAB_TOKEN`), never on its command line; the script ends the relay it started and removes its own notes folder, so
whoever runs it (an agent too) has nothing to stop or clean up. `node relay/test.mjs --bench` runs it for 2 s with 4
clients.

Run once, 6 December 2026, on the cloud machine (4 cores, Intel Xeon at 2.30 GHz, Node v22.23.5, loopback, no TLS, 2
worker threads):

| n | relay CPU, % of a core | relay MB | each client: messages/s | KB/s | presences/s (of) | missing % | passed by | delay p50 / p95 / max, ms | clients' CPU % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 2.8 | 57 | 135.3 | 43.8 | 135.3 (135) | -0.2 | 0 | 14 / 21 / 22 | 6.3 |
| 20 | 2.3 | 59 | 285.1 | 92.0 | 285.1 (285) | 0.0 | 0 | 12 / 21 / 25 | 5.6 |
| 40 | 3.5 | 63 | 584.1 | 188.2 | 584.1 (585) | 0.1 | 0 | 11 / 21 / 22 | 8.6 |
| 60 | 4.5 | 68 | 884.5 | 285.2 | 884.5 (885) | 0.1 | 0 | 11 / 21 / 25 | 13.3 |
| 80 | 6.7 | 75 | 1184.7 | 381.7 | 1184.7 (1185) | -0.1 | 0 | 12 / 22 / 27 | 20.1 |

At 80 members the relay sends 80 x 79 x 15 = 94,800 presences a second (30 MB a second) on 7 % of one core: each
presence is framed once and the cork sends each member's tick in one write. Nothing was passed by and every client heard
all but the window's edges (the negative *missing*: messages in flight as the window opened). The delay is the cork's
(a tick's messages held up to 20 ms to leave in one packet: about 10 ms on average, 20 at most, the same at every n; the
`ts` is taken as a client sends, so the clients' 5 ms timer adds nothing to it). So the relay's design holds well past its 30: at the event's 40
it used 3.5 % of a core here. Not shown: the test place's machine (Coolify behind its proxy, with TLS: its proxy's CPU
and per-connection buffers are not measured), real Wi-Fi, a headset that falls behind (the crowd test shows the backlog
rule doing that), and presences of a Quest's real size.

**33.9 The Quest's first crowd (6 December 2026) and what v299 changed.** Two jobs on the Quest 3 at 120 Hz in a bench
room, AR, hello at its circle (the reports: the main conversation's scratch notes). The crowd plan (33.5) on v296, job
`20261206-200725-s8dh`: mean frame time, the GPU's busy share (adb), and the room tick's profile (`HOST.collab.prf`, ms a
frame; *soundZone* is the step that only calls `liveSt()`, `content()` and `HOST.audio.zone()`):

| Steps | Stretch | Frame mean | GPU % | Tick | soundZone | overlay: room, people, bodies |
|---|---|---:|---:|---:|---:|---:|
| 14 | 0 people (start) | 8.35 | 42 | - | - | - |
| 18, 20 | 40 in front, bodies | 10.92 | 73 | 5.37 | 1.63 | 3.08 |
| 23 | 40, bodies off (heads and hands) | 8.75 | 46 | - | - | - |
| 28, 29 | 40 round the circle, bodies (31 drawn) | 12.04 | 60 | 6.72 | 3.62 | 2.52 |
| 35, 37 | 40 *here* (AR: no bodies) | 10.90 | 41 | 5.85 | 4.87 | 0.43 |
| 41 | 20 in front, bodies | 13.35 | 59 | - | - | - |
| 44, 45 | 60 in front, bodies | 17.18 | 62 | 11.74 | 6.60 | 4.50 |
| 49, 50 | 60 round the circle, bodies (41 drawn) | 16.65 | 57 | 11.30 | 7.28 | 3.39 |
| 53 | 0 people again (end) | 12.25 | 38 | - | - | - |

At 40 in front: 14 draw calls (the story's), 144k triangles an eye; at 60, 216k. The relay under 4 % of a core and nothing
passed by; the page handled 600 messages a second at 40 (12.7 ms a second) and 900 at 60 (15.7 ms). The pictures were
right (40 and 60 bodies with their signs; 40 *here* as rays, dots and signs).

*soundZone* grew from stretch to stretch whatever the number of people, and the frame at the end with nobody was 4 ms
slower than at the start. The drift plan (33.10) on v297, job `20261206-201623-n1p6`, one pretend person standing still:

| Minute | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | after they left |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frame mean | 8.33 | 8.79 | 10.42 | 11.50 | 12.94 | 13.97 | 15.16 | 16.25 | 16.75 |
| Tick | 2.07 | 3.82 | 5.54 | 6.83 | 8.21 | 9.36 | 10.57 | 11.61 | - |
| soundZone | 1.22 | 3.10 | 4.84 | 6.17 | 7.56 | 8.70 | 9.92 | 10.96 | - |
| overlay | 0.36 | 0.26 | 0.26 | 0.25 | 0.26 | 0.25 | 0.26 | 0.25 | - |

So 1.3 to 1.7 ms a frame more each minute in a room at a circle: 60 frames a second after 8 minutes, and an hour's event
unusable. The cause (`docs/agents/shell.md`, "The sound zone's writes"): `HOST.audio.zone()` set 12 Web Audio params
each frame by `.value`, which in Chromium is an automation event that only rendering removes, each new one placed by
walking the list; the bench's context does not render (no tap: suspended; an unworn Quest's audio clock stands still), so
the events piled up and stayed. v299 clears each param's events before it is set (the sound the same, sample for
sample), and the same in Talk, `sfx.js` and the studio's emitters. Headless, the shell's own `zone()` with the context
suspended: 222 us a call in the first simulated minute, 2,677 in the sixth before; 5 to 9 us a call over 30 simulated
minutes after.

The bodies (`docs/agents/shared-rooms.md`, "What a crowd costs"): *overlay* 3.08 ms a frame at 40 in front and 4.50 at
60 is mostly the solver, and the GPU's 73 % at 40 bodies (46 % as heads and hands) is their vertices, two draws an eye.
v299 cuts what draws the same picture bit for bit: three.js's Euler bookkeeping in the solve, its rest turns and part
lists made once, a figure's quaternions updating no Euler angles, the shoulders from the matrices just made, the look an
instance attribute (a texture read fewer a vertex), and the view test (each eye's four sides against a capsule of 1.1 m
round a body's head's vertical, where a cone and a 1.6 m ball drew 28 of a ring's 40 with 14 in view). Headless, the
tick's *overlay*: 40 in front 0.94 to 1.08 ms a frame before, 0.75 to 0.86 after; 60 in front 1.43 to 1.50, then 1.00
to 1.04; 40 in a ring 0.74 to 0.92 (26 drawn), then 0.44 to 0.56 (18); 60 in a ring 1.08 to 1.16 (37), then 0.68 to
0.73 (32). Untested on the Quest until the next runs (run since, 6 December 2026, v299: the drift plan flat at 8.33 to 8.37 ms, job
`20261206-221055-nbd4`, and the crowd plan, job `20261206-221057-9elp`: 40 in front 8.56 ms, 60 in front 9.05 ms,
`docs/headset-runs-2026-12-06.md` part 5; the estimates below were not read out in those words): the drift plan (*soundZone* flat, about 0.03 ms a frame, is the
estimate), the crowd plan (*overlay* at 40 in front about 2.3 to 2.6 ms and at 60 about 3.4 to 3.8, the investigation's
estimate from the solver alone; the ring lower again; the GPU's share with one texture read fewer a vertex), and whether a
body ever pops in at the edge of the view.

**33.10 The drift plan** `bench/plans/drift.json` (v299): `node tools/bench/bench.mjs run drift`, by hand only (room and
peer steps), one job of 45 steps, about 11 minutes, `limit` 900, `ttl` 1800, `with` as the crowd plan's. The same set-up
(1 to 13), then *0 people: hello at its circle* (`measure 20`); `peer crowd n 1` (front, mine 1, walk 0, here 0, seed 1:
one person standing still); then eight times, a minute apart, `room people 5` (the tick's profile: *soundZone*,
*overlay* and the rest) and `measure 10` (*one person, minute 0* to *minute 7*) with a `wait 40` between; then `peer crowd
n 0`, `wait 5`, *0 people again* (`measure 20`), `peer clear`, `room leave`, `room clean`. What it answers: does a room's
cost grow with time alone (v297's did, 33.9)? A row's tick and *soundZone* should stay within the first's; any step that
grows minute by minute is a leak of the same kind. Run it after a change to anything a room does each frame, and before
an event. What it shows of the sound is the bench's case only: the job is hushed (no `sound`), nobody wears the headset
or taps it, so the shell's context is suspended or *running* with its clock standing still, the case in which v297 piled
up the zone's events (and the one an unworn headset at an event is in); a worn headset whose context renders, where the
audio thread clears the events as it plays (headless, running: 8 to 18 us a call before v299, flat), is never seen here. Run on the Quest 3 on v299 (job `20261206-221055-nbd4`, 514 s, 45 steps ok): the frame mean stayed 8.33 to 8.37 ms through all eight minutes (v297: 8.33 rising to 16.25) and the room tick 0.94 to 0.72 ms a frame (`docs/headset-runs-2026-12-06.md` part 5).
Write its result as the bench's suspended (or stopped-clock) case, not as a worn headset's.

## 34. The short run after a release, the long run when idle, lost jobs (step 1c, December 2026)

The owner, 6 December 2026: *dont let the headset limit you with pushing, running a 45 minute test after each dev release
is too much anyway, shorten that test run and only run long versions of it when the headset is idle and do not block
releases when it runs*. Until now a new shell made the headset post the whole `bench/plans/<benchPlan>.json` at once
(`dev.json`: 226 steps, 23 openings, its page part first, cut at four stories: seven jobs, about 25 minutes, nearer 45
with the first openings after a deploy), and a push to `dev` meanwhile restarted the test relay: a job whose result was
lost in the restart stayed *running* in the relay's records, the headset idle, until its limit and a minute had passed.

**34.1 The short run.** `bench/plans/after.json`, *after a release: every story opened, explore measured 5 s*: the 21
stories `dev.json` opens, the zoom and the dive, and the studio's `bliss-xp`, each `open`, `explore`, `wait 4`, `measure
5` (*explore*; the scene `wait 4`, `measure 5` *scene*), all soft; four pictures (airports, lbi, ppicell, the dive);
the shipped plans' `with` (occlusion off, automatic quality off, 120 Hz, the counter off, the story's field of view);
`need: xr`, `limit` 1800, `ttl` 3600; no page part (`dev.json`'s page part, an opening of cdk5 and the load and scene
probes, now runs only in the long run: a page-side change in load time is seen when the headset has been idle). A new shell posts it at once in place of the long plan, whatever
`benchPlan` names (`why: 'update: shell N'`), cut as every automatic plan at four stories (`AUTO_OPENS`): six jobs.
The 4 s wait lets explore mode's values ease and the garbage collection about 7 s after an opening pass (section 10, v236),
so the 5 s stretch is explore's steady state, comparable from one release's short run to the next (not with `dev.json`'s
stretches, which are longer and swept with rays). `bench.mjs run after` sends it from the cloud as one job (four
pictures). The packages-only plan (section 18) stays as
it was: the changed stories' own steps of `<benchPlan>.json`. `benchplan=none` turns all of it off.

*Its time on the Quest 3*, estimated from the every-story runs' records (`docs/headset-runs-2026-12-06.md` 2, SPEC 18):
`dev.json` takes about 25 minutes for 23 openings, about 62 s a story, of which 42.5 s are its own waits and stretches;
the rest, about 18 s a story over nine steps, is each step's overhead (the progress post, the head's still-check before a
placement, the picture's read-back and upload) and the opening itself (0.3 to 2.7 s, 1.3 s on average in the v293 table;
the studio's whole open step 3.1 to 3.7 s for a 0.4 s load, so an open costs its load and about 3 s). For `after.json`
that gives, a story: the open (load plus 3 s), explore (0.5 s and its placement, about 2 s), the 4 s wait and the 5 s
stretch (with its overhead about 6.5 s): about 17 s, 24 openings about 6.7 minutes, plus four pictures (about 15 s), the
six jobs' own start and end (the report, borrowing and putting back the settings, the result: about 20 s), and the zoom
and the dive's loads (not in the table; 3 s each assumed): **about 7.5 minutes**, about 8 with the slower first openings
after a deploy. (Run on the Quest 3 by itself after every release from v321 on: `docs/headset-runs-2026-12-08.md` parts 1 to 24.)

**34.2 The long run.** `<benchPlan>.json` whole (`dev` by default; a headset whose `benchPlan` names `quick` or another
plan keeps that as its long run; none for `none`, nor for `after`, the short run then being the whole plan). A new shell
arms it (`benchLong`, kept on the device: `{ shell, n, k, kId, id, of, done, why, sig }`, `k` the next part to post, `kId`
and `id` the last one posted, `sig` the plan's fingerprint as its first part went). It is posted by itself only when all of
these hold:

- nothing of an update is still wanted (`benchWant` empty: the short run, or a packages-only plan, has been posted);
- nothing is queued or running for this headset (`GET /api/bench/jobs?state=queued,running`, jobs `to: 'page'` for this
  headset or for none): no job of the cloud's (any, even one this page cannot take now: a cloud job queued for a session
  the page is not in holds the long run until it is taken, cancelled or past its `ttl`), no automatic job of its own
  (the short run's parts, the long run's last part);
- the headset has been **quiet for 15 minutes** (`T.long`): no job but a part of the long run has ended (the short run's
  parts included), no cloud job was seen queued or running, the page has not been held since (the performance run above
  all; developer mode off switches bench mode off), and bench mode has been on and the page loaded that long (`B.quiet`,
  in memory: a reload, switching bench mode on or the end of a hold starts it again);
- it has been idle 20 s (`T.idle`) with no job running, no bench room or its marker, no reload pending;
- it can take the part now: its page part at any time, its other parts in a headset session when they need one.

One part at a time, its page part first (*(page part)*), then parts of four stories (*(k of n)*), each `from: 'auto'`,
`why: 'idle: the long run after shell N'`. The next part only once the last has ended and the headset has been idle 20 s
again, so a job the cloud sends always goes before the long run's next part: it never waits behind more than the one
part running (about 4 minutes), and after it the long run waits its 15 quiet minutes again. The quiet counts from the
short run's last part's end, so the long run's first part comes at the earliest 15 minutes after the short run has ended,
about 23 minutes after the release reached the headset. With nothing else sent, the seven parts of `dev.json` follow each
other 20 to 40 s apart. Nothing in this holds back a push: a push while a part runs
loses that part as any job (34.3), and a new shell arms a new long run.

**At most once a shell.** A part is counted as posted (`k` moved on, written to `benchLong`) before it is sent, so a
reload in between skips it rather than posting it twice; a full queue (429) or a fault of the relay (5xx) puts it back
for the next idle turn, no answer leaves it counted (it may have gone in), another refusal ends the long run (`why`).
`done` once the last part is posted; a reload or bench mode switched off and on keeps all of it. **A part the cloud
cancelled** (`bench.mjs cancel <id>`, queued or running) ends the long run for this release (`why: 'part N was
cancelled'`): that is how to stop it. **A newer shell supersedes it**: the new shell's long run is armed in place of the
old one; its short run, posted first, cancels any queued part of the old long run (the fold code of section 18); and the
new long run waits for its own 15 quiet minutes after that short run. A packages-only update that cancels a queued part
of the long run puts it back (`k = kId`), so it is posted again later. **A plan changed between parts** (a push of tools
or docs that edits `bench/plans/<benchPlan>.json` restarts the relay and keeps the shell) ends the long run (`why: 'the
plan dev changed after part N'`): the parts are cut again from the file each time, and a changed plan would skip or repeat
one.

The page's report (and `HOST.bench.state()`) carries `long`: `{ plan, n, k, of, done, why }`, and `left` (seconds of
quiet still wanted) or `session` (the need it waits for) when it waits. `bench.mjs status` prints one line for them: *The
long run (posted by itself only when the headset is quiet, SPEC 34): k3v9q2ma: dev after shell 297, 2 of 7 parts posted,
waits 11 more min of quiet* (or *not begun*, *next part when idle*, *all 7 parts posted*, *stopped (part 3 was
cancelled)*). The report reaches the relay with the page's hello, once a minute.

**34.3 Lost jobs.** A page asks for work (`GET /api/bench/next`) only while it runs no job: the loop awaits each job to its
end, the result's post included, and (new) every loop waits while a job still runs or its result is still being posted
(`B.job`, then `B.ending` until the post has returned), as after bench mode was switched off and on during a job's end;
a loop that a newer one replaced while it asked the site what it serves (just after it was handed a job) gives the job
back rather than run it beside the newer one. The relay's rule below rests on these guards.
Every ask now names the page's boot (`&boot=<ms>`, `performance.timeOrigin` on the headset's clock, as the report's
`boot`), and the relay keeps it on the job it hands to a page (`boot`). As a page asks, each job running for its headset
with `to: 'page'` and no cancel asked (`relay/bench.mjs` `lost`) is **failed at once**, `lost: true`, `why: 'lost: the
headset dropped it (a reload or a relay restart), no step failed'`, when

- the asking page is the one that took it (the same boot): its result's post was lost, as when the test relay restarted
  for a push at that moment; or
- another page of the headset asks (a reload: a later boot) and the job has had no word for 30 s (`LOST_MS`: neither its
  taking nor a progress; a page running a job posts progress every 10 s, so a second tab still running it is never cut).
  A job dropped by a reload is so said up to about 30 s after its last progress, not at the reloaded page's first ask.

A page that names no boot (one from before this) cuts nothing, as before; the sweep still ends such a job at its limit and
a minute (`no word from the headset`). A running job whose cancel was asked still ends as `cancelled`. The page's own word
after a reload in the middle of a job (`the page reloaded during step <n>`, section 3) is posted before its first ask, so
it is what the record says whenever the relay was up for it. The relay's log: `bench job <id> lost <ms>`; the listing's
summary has `lost: true`. **The loss is the relay's reading**: a result its headset still posts for it is taken (the job
done or failed by its result, `lost` gone, the log line *(its loss taken back)*), and a hand-back (`back`) of one never
begun queues it again likewise; a result from another headset is refused (409). Never cut: the adb helper's
jobs (`to: 'adb'`, asked for apart), a whole-story job (one job the page runs to its end, asking nothing meanwhile), the
rooms plan (`reload` is a job's last step: that job has ended and its result is posted before the page reloads, and the
part after it is a job of its own, section 32.5), a plan's page part, the overlay (not a job) and A/B jobs (steps of a
job). `bench.mjs show` prints such a job as **lost** with the step it had reached (*Lost at step 3 of 12 (measure): the
page dropped it, no step failed. Send it again if it is still wanted.*), `jobs` lists it as *lost*, and `send`, `run`
and `whole` end 1 as for any job that is not done.

**34.4 Tests.** `node relay/test.mjs --bench`: a job taken by a page naming its boot keeps it; another boot within 30 s of
its last word and a page naming none cut nothing; the page that took it asking again fails it as lost (the summary says
lost, the log says lost); its result after all from its headset is taken (the loss taken back), from another headset 409;
a lost job never begun, handed back, is queued again; the adb helper's job of that headset still runs; a cancelled one
ends cancelled; the rule on a record's clock; after a restart, a page job and an adb job of one headset 40 s without word:
the page job lost as a reloaded page asks, the adb job still running; `after.json` taken as an automatic plan. `node
tools/bench/test.mjs --only short` (a relay of its own, a page with no session, the plans stand-ins, idle 1 s and the quiet
10 s; about 4 minutes; the whole test runs it too): the real `after.json` cut by the page's own cut into six jobs of at
most four openings; a new shell posts the short run, not the long one; the long run's page part comes 10 s after the short
run's end, its first part only after the page part ended; a cloud job sent while part 1 runs goes before part 2, which
comes 10 s after the cloud job; never two parts at once; three parts in all, nothing after another quiet or a reload; a
newer shell cancels a queued part (the page's asks held), posts its short run and arms its long run afresh, which waits
its own quiet; a job whose result post is aborted is failed as lost at the page's next ask, and `show` and `jobs` say
lost; bench mode switched off and on while a job's result is held 4 s on its way: no ask until it is in, the job done and
never lost; the performance run on (stood in for) longer than the quiet after a short run: the long run's page part a full
quiet after it ends; a part cancelled by the cloud ends the long run (*part 1 was cancelled*), nothing more posted; a
503 puts the page part back, a post with no answer counts it (skipped), and part 1, queued over a reload, and part 2 are
posted once each; the plan changed after the page part ends the long run (*the plan longtest changed after part 1*);
`benchplan=none` posts nothing after a new shell, `benchplan=after` the short run and no long run. `node
tools/bench/test.mjs --only auto` runs the automatic plan's sections of the whole test alone (v238's cut, tried on
`after.json`, and v240's packages-only plans; about a minute; the two failures of section 31.2 in its v240 block are
still there). `node tools/bench/test-tool.mjs`: `show` of a lost record, and `status`'s long-run line.

**34.5 Untested on the Quest 3** (when written): the short run's real time, a real relay restart in the middle of a job, and the long run
starting by itself after a real quiet quarter of an hour. Since networks-v321 the short run and, after its quiet quarter of an hour, the long run (*idle: the long run after shell N*) have run by themselves after each release on the Quest 3 (`docs/headset-runs-2026-12-08.md`, parts 1 to 24; the long run's seven parts about 25 minutes); a restart in the middle of a job is the relay's tests' alone.

## 35. The ghost hands (7 December 2026)

**What the bench found** (job `20261207-031428-d73s`, the probe `bench/probes/inputs.js` in the plan
`bench/plans/ghost.json`, by hand only; the headset lying on a table, nobody wearing it, in hello and the studio's
bliss-xp): the session reports two input sources, both tracked hands (`targetRayMode` tracked-pointer, profiles
oculus-hand, an `XRHand` of 25 joints, a gamepad of 10 buttons, none pressed); every pose is emulated (`emulatedPosition`
true, the head's too); all 25 joints of each hand and both grips sit at one point with radius 0, a placeholder, not a
hand. three.js r128 shows each controller group whose target ray has a pose (`WebXRController.update`, before the
app's frame), so the stories' ray (`tools/engine/e5_xr.js` `xrController`: a 6 mm ball and a line in 0x9fe8ff) drew from
the left hand's target ray 5 cm in front of the head: 13.5 degrees wide in the left eye, the pale blue disc and its ray
in every bench picture; and the right hand's ray hovered hello's globe (`XR.ctrls[1].hover`, its dot shown).

**What the bench does now** (`bench.js`):

- While a job runs (`B.job`), `pre()` hides the controller groups 0 and 1 (`getController(i).visible = false`) every
  session frame, after three.js showed them and before the story's frame, except the hand a pretend `rays` or `edit`
  step drives (`B.rays`, `RY.hand`: as section 7) once its step has its first viewer pose (before it, for about a frame,
  that hand is hidden too, and `pre()` shows it at `go`). Every reader of those groups skips a hidden one, so no ray, tip or
  dot is in a picture or a measure and nothing is hovered: the stories' `xrPoint` (`e5_xr.js`) and the studio's
  (`tools/studio/engine/e8_xr.js`) return at `!g.visible` (the hover and dot cleared, a held thing let go), and their
  ray and tip are the group's children; the shell's Stories screen (`tools/home/home.src.js`, the rays loop) hides its
  line, tip and dot when `g.visible` is false. Two assignments a frame and one comparison, nothing allocated (the groups
  read once a renderer). Outside a job, or with bench mode off, nothing changes: three.js shows the groups again the
  next frame. Only the target-ray groups are hidden: the grip and hand groups (`getControllerGrip`, `getHand`) are left
  alone, since nothing in the shell, the engine, the studio or a story asks for them (three.js r128 makes and moves them
  only when asked), so nothing draws there.
- A real source's press is not stopped (three.js still passes it to the groups), only counted: the job adds
  `selectstart` and `squeezestart` listeners to `HOST.session` with `HOST.quiet` set (again if a session begins during
  the job) and removes them at its end; the pretend hand's presses are dispatched on the group and never counted. The
  result carries `presses: { select, squeeze }` (the relay keeps it, `relay/bench.mjs` `parseResult`).
- A job's report (at its start and every `report` step, not the hello's) names the inputs: `inputs: { hands,
  controllers, other, posed, emulated, line }`, read in the next session frame (`post()`, once; without one in 1.5 s,
  no poses; a second ask meanwhile shares the first's answer), for example *2 hands (emulated), 0 controllers*. `show` prints it in the report step's figures and as the
  header line *Inputs: 2 hands (emulated), 0 controllers; real presses 0 (select 0, squeeze 0)*.

**Numbers before this release** (every measure, picture and `rays` hover count from a headset lying with its hands
reported) included the ghost's ray and tip, and sometimes its hover (a hover's pick and the dot's draw): they are not
strictly comparable with later ones, though the cost was small (one line, one ball, at most one pick a frame).

**Tests**: `node tools/bench/test.mjs` (the main section, after the probes): a job hides both real groups each frame,
no dot or hover, shown again after it; two selects and a squeeze dispatched on the session during the job are counted;
the job's report and its report step name *0 hands, 2 controllers* and `show` prints the Inputs line. The same checks
run alone with `--only ghost` (a page of its own in a session, airports open). The presses counted are any real
source's, a worn hand's too. **Untested on the
Quest 3** until a job runs there (it ran on 7 December 2026, networks-v306, job `20261207-045536-57v9`: *Inputs: 2 hands (emulated), 0 controllers; real presses 0*, no disc in the pictures, `docs/headset-runs-2026-12-07.md` part 5; the line with real hands, worn, is untested).

## 36. Several headsets over Wi-Fi, each by a name (L3, 8 December 2026)

The owner, 8 December 2026: "adb things can be done right away, we might not use it at the event yet but soon" and "also
prepare for multiple headsets via wireless adb right away, i got two quest 3 for you and two quest 2 so we can also test
multiplayer things". Tools only: no shell file, no `shared.js`, no `bench.js`; one small, backward-compatible relay change
(36.4). User's guide: `tools/bench/adb/README.md`, "Several headsets over Wi-Fi". **Untested on any real headset when written**: every
device-side behaviour below (adb over Wi-Fi to a Quest 2 or 3, pairing, adb's mDNS, a Quest's serial number over Wi-Fi,
Meta's capture service on a Quest 2, the force-stop and reopen into AR, `realignNow` on a worn headset) is tested against
the stand-in adb only. Since the evening of 8 December 2026 the owner's four headsets are served by name (**q3x** Quest 3, **q2s** and **q2c** Quest 2 the bench's, **q3u** Quest 3 the owner's, used by the bench since the morning of 9 December on the owner's word *use it for now*, until asked back): `status`' name column, `--hs <name>` and `send open --to adb --hs <name>` work on them (`docs/headset-runs-2026-12-08.md`, parts 38 and 48); which of `fleet`'s one-off commands (`pair`, `reopen`, `realign`, `shot`) were tried on them by hand is not written down.

**36.1 One process or one per headset.** `node tools/bench/adb/adb.mjs fleet <command>` (`tools/bench/adb/fleet.mjs`;
`adb.mjs` hands `fleet` on before reading its own options). `fleet watch` is a launcher: it starts one `adb.mjs watch
--serial <the headset's adb address> --name <its name>` per named headset and marks each line with the name. Chosen over
one process serving all because `adb.mjs` keeps one device's state in module globals (the page's DevTools connection, the
`VrApi` log and its clock skew, the battery, the awake setting, the forwards, the capture under way, what it has said):
a process each reuses all of it unchanged (the single headset's way is byte for byte the same code), and one headset's
hung adb call, DevTools socket or crash never stalls the others. The launcher starts a helper that ended again (10 s,
doubling to 60 s while it ends within a minute); one that has said *Lost the headset* for two minutes is looked for
again (36.2) and, found at another address, started there. A headset not reached gets one line and is tried every
minute. Ctrl+C (or `SIGTERM`) goes to each helper (not on Windows, where the console delivers Ctrl+C to each itself),
which puts its awake setting back; the launcher waits up to 30 s and ends 130 (143). The one-off commands (`list`,
`shot`, `lu`, `realign`, `reopen`) do their work themselves, every headset at once (`Promise.all`), each with `adb -s
<its address>` and its own DevTools forward (`adb forward tcp:0 localabstract:<socket>`, removed before the command ends).
The event's commands (`open`, `prox`, `setup`, `ready`, `console`, `mirror`, EV) are 42. A helper keeps the code it started
with: after these tools change, stop `fleet watch` (Ctrl+C) and start it again (42.2: a helper from before EV knows no hold
set from this computer; `fleet open` says when it sees one).

**36.2 The names and reaching them.** A name: a letter, then up to 15 letters, digits or `-`, lower case
(`NAME_RE`, `nameWhy` in `adb.mjs`); never eight letters and digits alone (a bench page's id, which `--hs` also takes)
nor `all`. Kept in the helper's own config (`configFile()`, outside the repository, 0600) under `fleet`: `{ <name>: { addr
(host:port adb connects to), serial (the hardware serial, `getprop ro.serialno`), model ('Quest 3', 'Quest 2', ...), how
('tcpip' | 'pair'), at } }`, beside the single headset's `addr` and the phone's `phone`, which `adb.mjs` keeps as before
(its `wireless` and `wireless off` keep `fleet`). Never the relay's password, never a pairing code.

- `fleet add <name>` with the headset on the cable (the one Quest there, or `--serial`): its Wi-Fi address (`ip -f inet
  addr show wlan0`, `ip route`, `getprop dhcp.wlan0.ipaddress`), `adb -s <serial> tcpip <--port, 5555>`, 2 s, `adb connect
  <ip>:<port>` (up to six tries), remembered with `how: 'tcpip'`. `--connect <host:port>`: a headset adb reaches over Wi-Fi
  already (`how: 'pair'` when adb's mDNS lists that address as `_adb-tls-connect._tcp`). Refused: a name taken by another
  headset, a headset that has another name (each said with `fleet forget`).
- `fleet pair <name> <host:port> <code>`: `adb pair` with the six-digit code (refused unless six digits; hidden in
  everything printed, never kept; it is a one-time code, but `adb pair` takes it on its command line, so the process list
  shows it while the pairing runs), then the address to connect to from `adb mdns services` (the `_adb-tls-connect._tcp` entry of the
  instance `adb pair` named, `adb-<serial>-<6>`, or the same host), or `--connect`; `how: 'pair'`.
- Every command first runs `adb devices -l`, then `adb connect` to each remembered address that is not `device`
  (`connectQuiet`, 6 s, all at once; an `offline` entry disconnected first), then, for each still not reached, adb's mDNS
  for its serial at another address (`mdnsHas`: the instance named `adb-<serial>` or `adb-<serial>-<6 letters or digits>`,
  matched against the remembered serial whole, so a serial that itself ends in `-` and six of them is not cut short; a paired headset's port changes whenever Wireless debugging restarts; DHCP may move
  any): found and connected, the new address is remembered and said (*found again at ... (was ...; remembered)*). Each
  ready Quest's hardware serial is read, and a name takes the device with its serial (the remembered address first, then
  Wi-Fi, then the cable); an entry whose serial cannot be read counts only at its own address. One not reached: one line,
  *<name> (<model>, <serial>): cannot be reached: ...*: not allowed this computer; *refused*: for `tcpip`, wireless adb off
  after a restart (*Plug it in once and run: ... fleet add <name>*), for `pair`, Wireless debugging off (turn it on; pair
  again if it asks); else *does not answer at <addr>: is it switched on, awake and on the same Wi-Fi as this computer?*.
  The others are served; the exit is 3.
- The model in words (`modelName`): adb's `model:` with `_` as a space (`Quest_3`, `Quest_2`, `Quest_3S`, `Quest_Pro`), else
  the product's code: `eureka` Quest 3, `panther` Quest 3S, `hollywood` Quest 2, `seacliff` Quest Pro, `monterey` Quest
  (`isQuest` takes `monterey` too). The bench page's own report already names a Quest 2 from its user agent (`extras/perfrun/perfrun.js`'s
  `/Quest\s?(3S|3|Pro|2)/`), so `status`'s device column needed nothing.

**36.3 What fleet reads and does in a page.** Quest Browser's DevTools only (`/json/version`'s `Android-Package` is
`com.oculus.browser`, or, without one, the socket is `chrome_devtools_remote` or named for the package); the page of
`--site` (default the test place), a room's (`#s=`) before a bench page. Three fixed expressions in `fleet.mjs`, each by
`Runtime.evaluate` returned by value, nothing else:

- `EXPR_LU` (reads): the release (`HOST.shell.n`), the bench page's id and phase (`HOST.bench.state()`), the session
  (`HOST.session`, AR or VR from `HOST.mode`), the story, and from `shared.js`: `HOST.collab`'s `code`, `status`, `via`,
  `name`, `guide().status` (`lineUp()`: `k`, `h`, `text`), `guide().lined`, `staff().lu` (`luOut()`: `ck`, `c`, `cm`), and
  `HOST.room`'s `state`, `aligned`, `src`. It is the headset's own reading, so it works while the room's socket is lost
  (`status` `connecting`, said as *LOST: reconnecting*). In words (`luWords`): lined up *yes*, *lining up*, *NO*,
  *elsewhere*, *on its own*; how (*the shared space*, *its own spots*, *the room's origin*, *the PC's trackers*); checked
  (*2 cm at spot A*, *by eye*, *with someone*, *not yet*); *N cm from another's calibration*.
- `EXPR_REALIGN` (acts): `HOST.room.realignNow()` when the page is in a room and a session; else why not. It acts **at
  once, without asking the wearer** (the laptop's *Re-align* in *Setting up a room* asks the headset first, v333): `fleet
  realign` says so on every run, needs names or `all` (none is refused), and reads `EXPR_LU` 3 s later. It is not silent in
  the headset: `realignNow` shows its *Re-aligning* notice, the orange crosses while it looks for its own spots, and, in AR
  in a room, asks the wearer to check the line-up by eye once it has re-aligned (`eyeWant('realign')`); every run says
  that too.
- `EXPR_AR` (finds; EV, 42.1: replaced by `FIND_AR`, which finds this app's button the same way first and any page's AR
  button after it, buttons only): *Enter AR to continue* (`#xrgo`, when it says AR) else the bar's `#btnAR`, its rectangle with
  the window and the pinch zoom as `EXPR_RECT` (9.1), pressed by `pressPoint` and `Input.dispatchMouseEvent` (a real input
  event). EV adds `EXPR_DOC` (the document's address, title, `readyState`, whether it is this app), `EXPR_VIS` (the tab the
  wearer sees), `EXPR_XRHOOK` and `EXPR_XRSEEN` (the AR hook and its record, on any page, 42.1); the DevTools commands `Page.navigate`, `Page.reload`, `Page.addScriptToEvaluateOnNewDocument` and
  `Page.handleJavaScriptDialog` (a `beforeunload` question only).

`fleet reopen <name> <room link>` (EV: now `openOn`, 42.1, with the same lines, and held from this computer, 42.2): the link must be http(s) with no quote, space, backslash, backtick or `$` (it goes to
the remote shell in single quotes); `adb shell am force-stop com.oculus.browser`, 1 s, `am start -a
android.intent.action.VIEW -d '<link>' com.oculus.browser`, the page of the link's origin and path (45 s), its Enter AR
button, the press, a session within 15 s (else exit 4: a browser question on the headset needs a person once). Each step
said; the wearer is told to lose AR and the shared space for 10 to 30 s.

`fleet shot`: on every headset at once `devshot(run)` (9.4's capture service, else `screencap`; `adb.mjs` exports it with
the adb call of that headset) beside `EXPR_LU`; each picture `<name>-<hhmmss>.png|jpg` in `--out` or
`<tmp>/airportnetworks-fleet/<time>`, and `index.html`: one figure each with its name, model, time, how it was taken and
its line-up (or why no picture), plain HTML, no image library. The pictures may show the room: they stay on that computer.

`fleet list` adds per headset `dumpsys battery` (level, charging) and `dumpsys power` (awake or asleep); `--json` for
`list` and `lu` writes JSON alone on stdout (notes go to stderr).

**36.4 The name at the relay and in the cloud's tool.** The helper's long poll carries its name: `GET
/api/bench/next?role=adb&hs=<hs|adb>&kind=quest&name=<name>` (`adb.mjs --name`, which `fleet watch` gives each; checked
against `HELPER_NAME` in `relay/bench.mjs`, 400 otherwise). The relay keeps the helpers by page id, kind and name
(`benchHelper`; two named helpers still asking as `adb` are both listed; a name is kept once: its newest ask drops the
same name's other entries, so a helper that has read its page's id since, or whose page's id changed, is listed beside that
page alone) and lists the name in `GET /api/bench`, on the
helper (`adb[].name`) and on its page's row (`headsets[].adb.name`). Backward compatible both ways: an older helper sends
no name and is listed as before; a newer helper's name is ignored by an older relay. `MAX_POLLS` (16, unchanged) holds
four pages and four helpers at once. A named helper never takes the page's id from the relay's guess (v238's *the one headset the relay
hears from*, which with four headsets is another's) and attaches statistics only once it has read its own page's id.
Since L5 the same ask carries the helper's fleet care numbers, kept beside its name (39.4).

`tools/bench/bench.mjs`: `status` has a *name* column (the name of the helper beside the page) and names each helper in
its helpers line; `--hs` takes an id or a name (`NAME_RE`), a name read as the page its helper serves (`hsByName`, said on
stderr: *--hs q2a: the page <id>.*), the name's newest entry; a name whose newest entry has not read its page's id yet
(exit 3, saying that the helper opens the bench page by itself, when it starts and after two minutes without one, and that
`adb.mjs open --serial <its address>` on the owner's computer opens it at once; HO fix 2, 41.5: one that sends `held` is
said to keep the page closed, with only the open on the owner's computer; its review round: one not heard for over 30 s is
said to have perhaps stopped or lost the relay) or an unknown one (exit 3, the known
listed) is refused. A job sent without `--hs` while several pages or helpers listen is
refused as before, its message naming each page's helper.

**36.5 For the event PC and L4.** At the event: `fleet list`, `fleet shot` (every headset's crosses on one sheet) and
`fleet lu` (`docs/event-runbook.md`, "The headsets from the laptop", since EV). L4, rooms with several real headsets on the bench (done: section 37, v342), builds on
this: `fleet watch` with each headset's bench page open, its name in `status`, `--hs <name>` for each job, and the room
plans' steps per headset; (written before 37:) it still needed a job runner that sends one plan's parts to several pages at once and waits for
all of them (`bench.mjs run` sends to one headset), the relay password entered once on each headset, bench mode on each,
and `fleet reopen` and `fleet lu` to bring every headset into one room and check the line-up between steps.

**36.6 Tests.** `tools/bench/adb/test.mjs --only fleet` (the shim's `SHIM_DEVICES=fleet`: two Quest 3 and two Quest 2 with
their own Wi-Fi addresses, batteries and DevTools, `fleet-net.json`'s knobs for the cable, a drop, a restart, sleep and
Wireless debugging's ports; each headset's DevTools a stand-in on a free port listing only its own page of the local
Chromium and naming `com.oculus.browser`; the room page `/fl/` with `HOST.collab`, `HOST.room` and `HOST.bench` as
`shared.js` and `bench.js` give them): 28 checks, listed in the README's "Its test"; its `parse` round matches mDNS
instances to serials (`mdnsHas`). `relay/test.mjs --bench`: a bad name 400, three named helpers listed beside the unnamed
one, the page's row naming its helper, a name kept once (one that asked as `adb` and then beside a page, one whose page's
id changed). `tools/bench/test-tool.mjs`, "helpers by name": the name column, `--hs` by name for a page job and an adb job,
an unknown name, a name with no page yet (the message saying how the page gets opened), a helper that has read its page
since and one whose page's id changed (the newest taken, not refused), a bad name, and the refusal without `--hs` naming
the helper.

## 37. Several headsets in one bench room together (L4, 8 December 2026)

The owner, 8 December 2026: "i got two quest 3 for you and two quest 2 so we can also test multiplayer things". One command
takes two to four named bench headsets into one bench room of their own, one of them acting and the others seeing, and
meets them at sync points the relay holds: `node tools/bench/bench.mjs run together --hs q3x,q3u` (or `--hs
q3x,q3u,q2s,q2c`; the first named acts). By hand only, like `run rooms` (32): no automatic plan holds a group step.
Everything in 32 stays: a bench room only on a `--bench` relay, never on the main site, never a worn headset in one (bench
mode's `benchBars`), no room code in a job, step, plan or record, the password and bench token in no record. `FORMAT` is
unchanged (networks-75): a group changes no room key and no `collab.state()`; the comparisons read what `shared.js` already
has (`HOST.collab.members`, `persons()`, `peopleDrawn()`, `live()`, `handLog()`, `same()`). First run on two real Quest 3s
on 9 December 2026 (q3x and q3u, networks-v344): every sync point of the story part passed, the studio part did not (37.8,
fixed there in v345 and run again the same night: part 38 of `docs/headset-runs-2026-12-08.md`, q3x and q3u, 16 of 16 sync points; then all four, q3x, q3u, q2s and q2c, at v351, part 48: 15 of 16, the studio move's aim missed on the owner's much changed scene, not a fault of the room).

**37.1 The group at the relay.** `POST /api/bench/groups` (the password, as every bench endpoint) takes `{ v: 1, label,
members: [{ role: 'act'|'see', name, job }] }` (`relay/bench.mjs` `parseGroup`): two to four members (`GROUP_MIN`,
`GROUP_MAX`), exactly one acting, each job a page job (`parseJob(.., { group: true })`) for its own headset (`hs` set, no
two the same), `from: cloud`, `need: ar`, `view: asis`, no `reload`, no peer step, no `room keep`; exactly one `group room`
step, before it only `room home`, `room wait` and `room state`; the same sync points in the same order in every member;
`group same` and `group pick` only in the acting member. Group steps in a job posted alone are refused (*group steps only
in a group's job*). The relay queues one job a member (each with `group: { id, k, n, role, name, label }`; the group id
`g<yyyymmdd>-<hhmmss>-<4>`, `GID`), counts them against `MAX_JOBS` and `MAX_QUEUED` together, logs *bench group <gid>
queued N jobs <ids>* and answers `201 { group, ids }`. `GET /api/bench/groups` lists the groups of the jobs it keeps, `GET
/api/bench/groups/<gid>` is the group's view (`gView`: label, members with their state, step and why, `broken`, `room`,
`roomAlive`, each sync point's state, arrivals and time), `POST /api/bench/groups/<gid>/cancel` cancels every member (a
queued one at once; a running one is marked, which breaks the group at once (37.2), and its page stops at its next
progress). Nothing of a group is kept but its members' records: the sync points live in memory (`BG`), and a relay that
restarts lists the members again with no sync point or room (a running job is lost there anyway, 34.3); a group's bench
room kept in the `--keep` file comes back with its mark's `group` (the gid, never a sync point or the room's tie to the
group: `roomAlive` reads the rooms themselves).

**37.2 Sync points (the barriers).** A member's page arrives with `POST /api/bench/groups/<gid>/sync` (`parseArrive`: `hs`,
`job`, `name`, `sec` 1 to 300, default 60, `look` at most 8 KB, `wait` the long poll, at most 20 s) and asks again until
it settles. A sync point is **done** once every member has come (each member's arrival time and look handed to all),
**failed** when `sec` has passed since the first came (*<names> (not taken yet) did not come within N s*) or a member will
not come: its job ended before it (*<name> ended done before this sync point*, a soft step's time-out) or it sent no word
for `LOST_MS` (30 s; a page posts progress every 10 s and asks again within 20 s while it waits; the relay's held answer
looks again every 2 s, and reads the members' records again only when a job's change wakes it). A group is **broken**
once any member ends other than done (failed, lost, cancelled, expired) or a running member is cancelled (at once, not at
its page's next progress): every sync point then fails at once with `broken: true` and *the group broke: <name> ended
failed: <why>*; a member's progress with a sync point still ahead answers `stop: 'the group broke: ...'`, so a member in a
long step stops within 10 s; a queued member of a broken group is never begun (cancelled, *not begun: ...*). A broken
answer stops the page's job even where the step is soft (`Stop`): the others would wait at every later sync point for
nobody. Every member still leaves the room at its job's end (32.3's `roomDrop` and the record's `roomEnd`).

**37.3 The group's room.** The sync point `room` (`POST .../room`: `hs`, `job`, `version` the page's `FORMAT`, `avoid` the
bench codes the device holds, `sec` 10 to 300, default 120) makes the room once every member has come: never on a main
host (403), members whose `FORMAT`s differ get *the members run different formats: q3x networks-74, q2s networks-73* and no
room; else one bench room (`benchRoomNew`, `BENCH_ROOMS` counted as in 32, its code avoiding every member's list, `bench:
{ at, hs: the actor's, group }`), logged *<code> created (a bench room for group <gid>, <hs>, <format>)*, the one log line
with the code. Only the answers to that sync point carry the code (with `bench`, `expire` and `life` as `POST
/api/bench/rooms`); no record, listing or view does, and the page's step out leaves it out.

**37.4 The page's steps (`bench.js`, `group`).** `PAGE_CMDS.group: do, name, sec, look, want, tol, story, off, scene`:

- `group room` (sec, default 180): leaves any bench room it held, arrives, takes the code as `B.room` and `J.room` (the room
  `room join` then joins, 32.2), and asks `HOST.collab.handLog('on')` every second to the job's end (v330's hand lines; never
  `off` at the end: the sampling stops by itself 3 s after the last asking, and a run log that asks for it meanwhile keeps it).
  Out: `n`, `ms` (its own wait), `wait` (the relay's, first to last), `members`.
- `group sync` (name, sec, default 60; `look: true` with `want` and `tol`): with a look, two frames, then `gLook()`: its
  member id, the members it lists and hears (a head in the last 2 s), the people drawn (`peopleDrawn().shown`, and `age`, the
  ms since the overlay drew them), aligned, its circle (`live().id`), story, mode, t, playing, chapter, `collab.state()` as
  FNV-1a fingerprints of canonical JSON (the whole and each top key, at most 64) with a move by hand's `ts` and `h` left out
  (only on an object that carries `ts`, as every such write does: a key `h` of anything else is compared), the studio item
  the actor moved (`item`: `id` printed, `key` the id as the studio has it, at most 120 characters, its record's fingerprint
  and place; the actor's `movedId` tells the others which); since L4's fix (37.8) also `none`, why there is no
  `collab.state()` (the studio's: *the studio sends none yet: its scene <name> cannot be read (the relay has no scene of that
  name)* or *is loading*; another story's *the story gives none*), and `menu`, the shell's menu level then (`limited` or
  `full`, `HOST.collab.menuLevel()`). Each asking adds the look's `lag` (ms from the look to that
  asking), so the relay keeps each look with its own moment. `want` compares this headset's look with the actor's: `present`
  and `heard` (each other member listed, heard), `drawn` (at least the others' count shown, drawn within the last 2 s: the
  counts of an overlay that stopped drawing are old ones), `story`, `st` (one circle), `mode`, `playing`, `t` (the actor's
  time, plus, while playing, the gap between the two looks' moments at the relay, each its arrival less its `lag`, within
  `tol` s, default 0.5), `state` (equal by value: the differing top keys named; none to compare says the look's `none`),
  `item` (the record the actor moved, by its
  `key`, the distance named when it differs). Out: the rows of every member, its look, its hand lines (`handLog()`: `sent`,
  `drawn`), `checks` and `diff`; any difference fails the step. The page asks with a fresh request each time (one slow
  answer never fails the askings after it) and stops asking once its step timed out or its job ended.
- `group same` (actor only; `story`, or `off: true`): Everyone into one story (`HOST.collab.sameSet`, `sameRelease`; v321's
  room key `same`, developer mode), waited for until the room holds it. Not the studio.
- `group pick` (actor only; `story`, `scene` only with `studio`): a pick at its All stories circle (`allPickAt`); for the
  studio it also writes the circle's state `{ scene }` with no items, so every headset there opens that relay scene fresh,
  as a circle made for a scene does. Refused while `same` holds (`group same off` first).

Also changed in `bench.js`: `seek`, `play` and `pause` in a room go through the story's own `togglePlay` (`playSet`), which
`shared.js` wraps to publish the clock (setting `A.playing` alone was taken back by the room's clock), in every room job, the
rooms plan's too; as a person's press, a `play` at the story's end (within 0.05 s of it, the engine's `togglePlay`) starts it
again from 0; `room wait until
studio` (the studio open with its scene, not busy, at this circle; since L4's fix, 37.8, its scene's listing read too, from
`STUDIO.state().listing`, and a scene it cannot read, `missing`, `auth` or `error`, fails the wait at once: *room wait studio:
the studio cannot read the scene "test" (the relay has no scene of that name)*, a room wait's `ROOMNO`); the step limits of a
group step (its `sec` plus 45 s).

**37.5 The plan and the tool.** `bench/plans/together.json` (`group: { min: 2, max: 4 }`; limit 1500 s, ttl 1800 s): the
Stories screen, the group's room, a join, the pretend hand's calibration (soft), sync *joined* (present, heard, drawn; soft)
and a picture; the actor's *Everyone into one story: hello*, `room wait story`, sync *in-story* (story, circle, present,
drawn); the actor seeks to 20 s paused, plays, pauses, opens explore and sets one control, each followed by a sync point and
one comparing (time within 0.5 s, 0.75 s playing; explore's `collab.state()` equal); 10 s measured together; then (soft: it
needs the relay's own scene `bliss-xp`, which the test relay holds, an older copy of the example `examples/bliss-xp`: a
studio circle in a room reads only the relay's scenes, never an example; until L4's fix the scene `test`, which it never
held: 37.8) `same` released, the studio picked with scene `bliss-xp`, an object
moved by the actor's pretend hand and its record and the studio's `collab.state()` compared on every headset (the station's
state, the same on every device by design), 10 s measured in the studio, the move undone; the room left, sync *left*, `room
clean`. `with.hz: 120` is asked of every member, as in the other plans: each headset takes the highest rate it lists at or
below it (a Quest 2 that lists no 120 runs 90), and the report's device column says the rate it ran: the job's `report`
step's, else its measured stretches' (each stretch's row its own), never `result.report`'s, which the page reads before the
job borrows its settings (`jobHz`, `tools/bench/cmd/group.mjs`; the Devices line adds *(72 Hz before the job borrowed its
settings)* where they differ, and a job's own header *AR at 72 Hz before the job, 120 Hz in it*, its *Settings before the
job*). A step with `"who": "act"` or `"see"`
goes to that role alone (`tools/bench/cmd/group.mjs` `groupBody`), every other to each member.

`tools/bench/bench.mjs run <plan with a group> --hs a,b[,c,d]` (ids or helper names, 36.4; a list only for `run`): the
group checked as the relay would (`groupRefusal`, `--dry` prints each member's steps without asking the relay), every
headset listening (else exit 3 naming the deaf), each studio pick's scene asked of the relay's listing (since L4's fix,
37.8: one it lacks, or a relay that keeps no scenes, said as *Note: the relay has no scene "x": the plan's studio part (soft)
will fail at its room wait, saying so; the rest of the plan runs.*, and posted all the same; `pickScenes`, `sceneNote` in
`tools/bench/cmd/group.mjs`), the queue room for all, one `POST`, *Group <gid> queued: q3x <id>, q3u <id>*, then each member's step and each sync point as it changes, and the report: members and devices, *The group's room*
(a row a headset), one table a sync point (headset, role, ok, came ms, waited ms, story, mode, t, playing, circle,
lists/hears/drew, state, item, checks, hands sent, differs or error), *Frame time while together* (a row a measure step and
headset, with its device: a Quest 2's frame times are noted, not judged). Exit 0 only when every member is done; `--no-wait`
prints the gid. `show <gid>` prints the report again, `show <member>` names its group, `jobs` has a group column, `cancel
<gid>` cancels every member.

**37.6 What a failure looks like.** A member that fails a hard step (or is cancelled, lost, or its page reloaded) breaks the
group: the others fail at their next sync point at once (at most 10 s later in a long step) with *the group broke: <name>
ended failed: <its why>*; each leaves the room (`roomEnd`), and the relay drops the empty room after `--bench-expire`. A
sync point whose `sec` runs out fails for everyone with who did not come. Different formats make no room. A soft group
step that fails (the studio part when the relay has no scene `bliss-xp`: its `room wait studio` at once, saying so) is a row
marked NO in its table, and the job goes on.

**37.7 Tests.** `node relay/test.mjs --bench-group` (part of `--bench`): the body's checks, the group's room made once with
the union of avoid lists, sync points that hold, pass the looks and time out, a failed, lost or cancelled member breaking the
group at once (progress saying stop, a queued member never begun), formats that differ, a group cancelled, no code in any
record, listing, view or job file, the log's one line, the members after a restart (61 checks). `node
tools/bench/test-tool.mjs`, "run together": the plan as shipped cut for two and four headsets, `--dry`, the refusals (one
headset, five, a list outside `run`, a plan without a group, the main site), the posting, `show <gid>`'s tables and `jobs`,
and (L4's fix) the rate each member ran at: a report step's 120 Hz and a measured stretch's 90 Hz over a report before the job
that read 72 Hz, in the Devices line, the frame-time rows and a job's own header; and `run together`'s note before posting
(its relay keeps no scenes; `sceneNote` with a listing that has the plan's `bliss-xp` and one that lacks it).
`node tools/bench/test.mjs --only together` (add `--unreleased` before a release: it serves `index.html` with an empty
`MODS_FP`, so the working tree's `bench.js` runs, and turns Chromium's local network checks off for that page): two pretend
headsets, each a browser context of its own, in one bench room on a relay of its own with the plan's scene; the
plan as shipped, its stretches shortened, run as `run <plan> --hs a,b`; every sync point done with both, the room made
once, no code or password in any record, at *joined* each headset listing, hearing and drawing the other with a hand line
of one person drawn, one story at one circle, time, play, pause and explore's state the same, the studio item's record the
same after the move, the report's tables, both out of the room after; then a member cancelled while the actor waits at a
sync point: the actor fails in under a second with the group's why and both leave; then a member whose page went away (its
browser context closed, as a headset whose Wi-Fi dropped): the actor's sync point fails once that member sent no word for
`LOST_MS`, saying so, and the actor leaves the room. A member's page that reloads (the job
lost, 34.3) is proved by the relay's test alone. Since L4's fix (37.8) the round is the real case: both pages have the
room's limited menu (no `collabMenus` full: `page()`'s `limited`, which also takes back smoke's `FPS_FAKE` asking for full),
the relay holds 15 scenes as the test relay does (`bliss-xp`, a copy of the repository's `examples/bliss-xp`, where the test
relay's own is an older copy, 37.8, and 14 empty ones with long names), so the Scene pane runs taller than the headset panel, and the studio part, soft in the plan, must pass here: editing
on after the pane scrolled to its Edit button, an object moved, its record and the studio's state the same on both, the
move undone, both looks' menu `limited`; and the cancelled member's group first picks the studio with a scene the relay has
not got: `run` says so before posting (and nothing for the plan as shipped), both room waits fail at once saying so, and its
sync point's state check names why there is none (20 checks, about 2.5 minutes). What it cannot prove: the move on the test
relay's own, older `bliss-xp`, two real devices (both pages run on one machine's clock, at one seat, each lined up by
its own pretend hand in memory, so the shared space is not a physical one), a worn headset, Wi-Fi between headsets, sound,
frame times worth reading. On the Quest: the first run was `run together --hs q3x,q3u`, its *joined* table (present,
heard, drawn) read before the time checks, then all four (37.8 and the headset-runs parts above).

**37.8 The first run on two Quest 3s, and its fix (9 December 2026).** Group `g20261209-001753-2x5q` (q3x acting, job
`20261209-001753-awou`; q3u seeing, `20261209-001753-gcq1`; networks-v344): every sync point of the story part passed
(joined, in-story, seek, play, pause, explore, in-studio), the studio part did not, and the device column was wrong.

- *the headset panel shows no edit button* (`edit on`): the studio makes a panel button pressable only where it shows whole
  (`tools/studio/engine/e9_panels.js` `drawBlock`'s `inView`, a button's region only when live), and `STUDIO.bench.button`
  reads those regions. On the test relay the Scene pane lists its 15 scenes, the examples, New scene and (for `test`) the
  note that the scene cannot be found before its Edit row, which fell below the panel's fold; the test's relay held one
  scene, so the pane fitted there. Not the room's limited menu: the studio never reads the menu level (a run with the full
  menu and 15 scenes failed the same way). Fix (`bench.js` `edit`'s `button`): the pane scrolled with its own Up and More
  by the pretend hand, from its top down, until the button shows, as a person does (`scrolled` in the step's out; nothing
  widened: the same press any headset has).
- *editing is off*, then *item: the actor named no item it moved; state: no collab.state() to compare*: the test relay has no
  scene `test`, so each headset's studio opened it fresh for the circle and its listing came back 404 (`missing`): no items,
  and the studio's `collabState()` stays `undefined` while a scene opened fresh for its circle has its saved layout unread
  (`freshWait`, `tools/studio/engine/e6_items.js`). Fix: the plan's scene `bliss-xp`, the test relay's own scene of that name
  (read from its listing on 9 December 2026: 130 files, its layout saved on 12 November 2026, 77 objects, 16 cubes, 17
  sounds, 7 groups: an older copy of `examples/bliss-xp`, which has 81, 22, 35 and 10). It is not the example the dev and
  after plans open (`open scene=bliss-xp src=examples`): a studio circle in a room reads only the relay's scenes (an example
  open as a device comes to the circle goes back to the relay first, `exLeave` in `roomState`, `e6_items.js`), so a group
  pick names a relay scene, and `run` asks the relay's listing for it before posting (37.5); `room wait studio` waits for
  the listing and fails at once naming a scene it cannot read; the look's `none` says why a state is missing. The studio's state is comparable by
  design (the station's shared state, the same on every device), so the plan keeps `want: ['item', 'state']`.
- The move never changes the relay's scene: a job is a dry run (SPEC 19: `bench.js` sets `B.dry` for the whole job, and the
  studio's `getJSON` refuses every write while `HOST.bench.dry()`, `tools/studio/engine/e4_files.js`), a layout is saved only
  by the Save button, never by itself, the moved record lives in the bench room's state, dropped with the room, and a job's
  end takes back a move it did not undo (`editPutBack`). A job that dies between `edit move` and `edit undo` leaves nothing on
  the relay.
- *q3x: Quest 3, 72 Hz* beside stretches measured at 8.34 ms: the device column read `result.report`, taken before the job
  borrowed `with: { hz: 120, auto: false }`, when q3x's own settings (90 Hz, automatic quality on) had idled at 72 Hz. Fix:
  `jobHz` (37.5). A `report` step can never come before the borrow: `bench.js` borrows a job's `with` before its first step.

`bench.js` changed: a shell module (`MODS_FP`), so it needs a release; until then the browser test runs with `--unreleased`.
Run again: `node tools/bench/bench.mjs run together --hs q3x,q3u`. (Done: part 38 of `docs/headset-runs-2026-12-08.md`, v345; the studio part passed.)

## 38. The system trace: what else runs on the headset (M5's tool, 9 December 2026)

Plan row M5 asks, for a slow frame, what else ran on the headset: Chromium's own trace (27) sees only the browser. Built
with fleet care (39) as one tools-only change (no shell file, no `bench.js`, no release); the relay changes are one line of
`ADB_CMDS` and the step's check. User's guide: `tools/bench/adb/README.md`, "System traces". Written against the stand-in adb and a made-up trace
(`tools/bench/adb/shim/systrace.mjs`); **first run on a Quest 3 on 9 December 2026** (q3x, 18 traces of 10 s): what it
answered and what it changed is 38.7. A build may lack atrace's categories, the GPU's kgsl files or `ps -T`; each lack is a
note in the step's `notes`, or a clear failure where nothing can be traced.

**38.1 The step.** `systrace` for the adb helper (`to: 'adb'`, the Quest's helper only: a phone's refuses it, *not on a
phone*): `sec` 1 to 30 (default 10), and `job` with `step` together or neither, as `trace` (27): the capture starts when
that page job's progress reaches `step` (from 0; polled every 500 ms). The wait lasts as long as the step's own job's
limit leaves after the capture (`sysWaitS`: `limit` - `sec` - 120 s, at most 900 s, at least 60 s where the limit allows it
and never more than `limit` - `sec`, at least 5 s: 170 s for a 10 s capture in an adb job's default 300 s, 50 s for a limit of
60; the relay expires a running job after its limit and a minute with no word, and the step's only word is its start),
the page job's
time in the queue included (first run: the helper took the system trace job 44 s before the page took its job, and the
60 s that `trace`, 27, still waits ran out while the page job sat queued). Each step is said both ways, as people count and
as `step=` does (first run: `step=5` came back as *step 6* and read as one too far): *System trace: armed, waiting for job
<id> to reach step 6 (step=5; at most 170 s, its time in the queue included).*, *the job had not reached step 6 (step=5) in
170 s; it waited 44 s of them in the queue, and no headset had taken it*, *the job ended before step 6 (step=5): it was
cancelled at step 3 (step=2)*. `relay/bench.mjs` checks it with `trace`'s rules (`ADB_CMDS.systrace: sec, job, step`). The
cloud's tool: `node tools/bench/bench.mjs send systrace --to adb --hs <name> [sec=10] [job=<id> step=<i>]`, which names
the step first (*step=5 is job <id>'s step 6 of 6: measure 10 s; the job is running.*, or *Job <id> has no step=6 (its 6
steps count from 0): the trace would wait for nothing.*), or `--systrace` on `send` and `run` beside a page job's measured
step as `--trace`, with one difference: the 25 s wait goes before the steps that lead into the measured one (`LEAD`:
`open`, `seek`, `explore`, `play`, `pause`, `set`, `view`, `ctl`, `wait`), not right before it, so the story reaches the
measured stretch at the time it would untraced (first run: a wait right before the measure let the story play on 25 s, so
a stretch two seconds into a chapter was measured 27 s in and the stall it was after never came; `--trace` keeps its wait
right before the step, 27.3). The system trace job is posted to the helper beside the page that took the job, as the page
begins the wait (*System trace job <id> queued (step 6 of job <id>, step=5, which the page begins after a 25 s wait and the
3 steps leading into it).*, then *taken ...*); `run` puts the wait in after it has cut the plan into jobs, in the job that
holds the measured step (the review of 9 December 2026: put in before, a cut before the `open` leading into the measure ended
one job with the wait and began the next with that `open`, so the system trace job found no wait in the measured job and the
helper armed as the measure began); `run --dry` lists the steps with *(the trace gate)*; a page job that ends
first is said with the step the system trace waited for and the last progress the relay had (*--systrace: job <id> ended
(done) before the relay heard it reach step 3 (step=2, the wait put before step 6); the last progress the relay had from
it: step 2: no trace*: the first run's job `t0ea` ran 93.5 s and was said to end *before its step 6*); `--md` writes
`<out>-systrace.md`. Refused: `--trace` and `--systrace` together (each needs the helper for the whole stretch),
`--systrace` on an adb job (`send systrace --to adb` is that), with `--no-wait`, and on `run together`.

**38.2 What it runs on the headset.** Nothing installed: only the shell's own commands. Armed before the step, so the
capture starts within the poll: `atrace --list_categories` (the step asks `sched`, `freq`, `thermal`, `memreclaim`,
those listed; no `gfx` since the first run: none of its events was read, and every app's graphics marks came with it into
the buffer; no `idle`: its `cpu_idle` events were never read, a CPU's idle share is the rest of its busy share in the
windows; no `sched`: the step fails; none listed: *this headset has no atrace that lists its categories (not found, exit
127)*), `ls /sys/class/kgsl/kgsl-3d0` (which of `gpubusy`, `gpu_busy_percentage`, `gpuclk` exist: said in `notes` and
kept as `kgsl`), the cpufreq policies (one line each: related CPUs, the most and the present kHz), `dumpsys thermalservice`
and `ps -A -T -o USER,PID,PPID,TID,NAME,CMD`. Then `atrace -t <sec> -b <kB>` streamed line by line (`-b` is a CPU's buffer,
`sysBufKB`: 1.2 MB a second, 4 to 16 MB a CPU and at most 96 MB in all, so 12 MB a CPU for 10 s on a Quest 3's six CPUs;
first run: 5 MB a CPU filled the busiest CPU about 5 s into a 10 s trace with `gfx` on, 38.7; a buffer refused at once with
nothing traced is asked again at 5 MB, said: *atrace refused a 12288 KB buffer a CPU (exit 1): asked again with 5120 KB*),
with the kgsl sampler beside it: a remote `sh` loop (no double quotes,
`samplerScript`) whose first line is its shell's pid (`p <pid>`), then reads `/proc/uptime` (atrace's own clock) and the
files the GPU has about every 100 ms (`sleep 0.1`: about 10 short processes a second of its own, filed under `adb shell` by
that pid and `task_newtask`, said in `notes`; first run: every 20 ms, about 40 short processes a second, 2.2 to 2.5 s of CPU
in a 10 s trace, while `gpu_busy_percentage`, kgsl's own average, moved 1 to 3 points in a trace), prints `s <uptime>
<gpubusy busy> <gpubusy total> <gpu_busy_percentage> <gpuclk Hz>` (`-` for a missing file) and ends by itself 3 s after the
capture's length on the headset's own clock, so it never outlives a lost connection by more. After it: `ps` again (the two
listings merged, the later one winning, `mergePs`: first run, 310 to 357 threads a trace that had ended before the one `ps`
after the capture were unknown, most of them the sampler's own) and the heat again. The `ps` before is taken as the helper
arms, up to the whole wait for the step before the capture, so a thread only it names is marked old and taken only where the
trace agrees: the same name in the trace and, where the trace has a tgid for it, the same pid (the review of 9 December
2026: a tid given to a new thread during a long wait took the old thread's process); the trace's tgid wins over either
listing, and a contradicted entry is said (*n threads whose ps entry the trace contradicts ...: that entry not taken*). When
atrace did not end by itself (a timeout, an error, the connection lost), `atrace --async_stop` runs afterwards, so the
headset is not left tracing with its buffers held (said in `notes`: *atrace did not end by itself: stopped afterwards ...*);
a helper that quits while a capture runs (Ctrl+C, SIGTERM, SIGHUP) stops it the same way. atrace's and the shell's own words
on a failure never go to the relay (they may name anything the device chooses: a path, a package or process name, a
build): the record and the step's failure get a fixed word from the exit code (`exitWord`: *not found, exit 127*, *not
allowed, exit 126*, *exit N*, *no end within N s*), and the words themselves are printed on the helper's console only
(*atrace -b 12288 said (on this computer only, never sent): ...*).

**38.3 The reduction** (`tools/bench/adb/systrace.mjs`, `systraceReducer`, on the owner's computer as the text streams).
ftrace's text lines (`<comm>-<tid> (<tgid>) [<cpu>] <flags> <seconds>: <event>: <fields>`, with or without the tgid and
flags columns, the flags of four to six characters, a `<...>` name where the kernel lost it); a line older than a
thread's last change of state does not move that change back; read: `sched_switch`, `sched_waking`/`sched_wakeup`, `sched_blocked_reason`,
`mm_vmscan_direct_reclaim_begin`/`end`, `cpu_frequency`, `gpu_frequency`, `kgsl_pwrlevel`, `kgsl_gpubusy`,
`thermal_temperature`, the lost-events lines (`CPU:N [LOST n EVENTS]`), and of `tracing_mark_write` only atrace's own
`trace_event_clock_sync: realtime_ts=` (the headset's wall clock for `t0` and `t1`; without it, the helper's reading of the
headset's clock around the capture, said in `notes`), `task_newtask` (a task made during the capture by the line's own
thread: with `CLONE_THREAD`, 0x10000, a thread of its maker's process, else a process of its own whose parent is the maker,
so a task gone before `ps` is still named by whose it was, `forkLabel`: `kernel`, `adb shell`, `app` (an app's, a
browser's or zygote's child), `system`, `unknown` when its maker is; the name on that line is still the maker's, copied at
the clone, and kept only until a line of the task's own names it, so a thread the renderer makes is never taken for a
renderer), the header's `entries-in-buffer/entries-written` and CPUs, and of the sampler's lines its pid. Every event is
counted by CPU (its count, first and last) and by kind.

**Where the trace is whole** (first run, 38.7). atrace keeps no ring unless asked (`-c`): a CPU whose buffer fills records
nothing more, and a thread switched in there before shows running, one woken for it runnable, to the trace's end. The
threads' states are kept as they end (thread, state, start, end, a D sleep's reason; five numbers each, at most 6 million)
and every figure is summed from them in `finish` over the stretch in which every busy CPU recorded: a busy CPU has at least
60 % of the busiest one's events (a full buffer holds about as many) and is whole from its first event to its last; the
stretch runs from the latest first to the earliest last of them, when that cuts more than 50 ms off an end and the CPU's
silence at that end is also more than four times its longest quiet stretch between its first event and its last (the review
of 9 December 2026: a busy tickless CPU merely idle for the last 50 ms was taken for a full buffer and every figure lost the
tail; one quiet no longer than it had been before is idle, said: *CPU n has no events in the last 0.1 s, no more than 4 times
its longest quiet stretch before (200.5 ms): taken as idle, not a full buffer*, and nothing is cut for it) (`cut`: `from`,
`to`, `of` in ms from the first line, `end` the CPU whose buffer filled first, `start` a CPU that began late, as a ring that
overwrote its oldest would; said in `notes`), else the whole trace. The frames, the long frames and the windows keep to it
too, their ms counted from its start, and the step's `t0` and `t1` are its ends on the headset's clock. A stretch under
100 ms is no stretch: nothing cut, said.

Out, at most 120 KB (the windows coarsened to 20, 50, 100 or 250 ms, then the thread list cut, until it fits):

- `procs` and `threads`: per process and per thread (the busiest 40) busy ms, longest run, runs, ms runnable but waiting
  for a CPU, the longest such wait, ms in D sleep, the share of the CPUs;
- `frame`: the page renderer's frames: the `CrRendererMain` (a browser child's when `ps` says) with the most wake-ups after
  at least 1.5 ms asleep, each wake-up a frame start (a guess from scheduling, said in `notes`): n, median, p95, over 20 ms,
  over 33 ms, the longest. A gap over 20 ms is a long frame only when the renderer's main thread was busy for at least half
  of it (running, runnable or in D sleep); one it slept through for the most part is counted apart (`asleep`,
  `asleepLongest`: an idle page, or one waiting on the GPU or the compositor, which scheduling alone cannot tell apart) and
  left out of n, the median and the rest;
- `long`: each frame over 20 ms (the longest 20): when, its ms, the renderer's own run, runnable, longest wait, asleep, D
  sleep and where, `CrGpuMain`'s ms, the six labelled threads that ran most on any CPU in it, each cluster's clock, the
  CPUs' busy share, the GPU's busy share and clock, direct reclaim ms;
- `gaps`: the same figures for the five longest gaps over 20 ms that the renderer slept through;
- `win`: per window (10 ms) its start, the CPUs' busy share, each cluster's clock (MHz), the GPU's busy share (kgsl's own
  `kgsl_gpubusy` events, else `gpu_busy_percentage`, else the growth of `gpubusy`'s two counters between two samples, held
  from the earlier; `gpuFrom` says which) and clock; a sampled value holds at most 100 ms past the last sample;
- `dBlocked` (D sleep by the kernel function named, offsets dropped: `sched_blocked_reason`, which the kernel writes as it
  wakes the thread, after `sched_waking`; taken while the thread is still in D, else charged to the D sleep that ended at
  most 2 ms before it; a thread leaving D forgets its caller, so a stale one never carries over to a later sleep), `heatTrace` (the hottest thermal zone of each kind
  during the capture), `events`, `lost`, `cpus`, `policies` (each cluster's CPUs and most MHz, from the policies or, when
  none were read, told apart by their clock changes, said), `notes`;
- `cut` (above, or null), `span` (its ms), `cpuSpan` (each CPU's events and its first and last ms), `kinds` (the events by
  kind, the 24 commonest: the kinds read here by name, any other by its family's first word from a fixed list, `clk_*`,
  `sde_*`, `binder_*` and the like, else `other`: what fills the buffer), `buffer` (the header's entries held and written
  and the CPUs: more written than held is a ring that overwrote, said); lines over 1 ms out of time order are counted in
  `notes` (atrace merges the CPUs' buffers by time).

The step adds `tool: 'atrace'`, `cats`, `bufKB`, `kgsl` (the GPU's files read), `t0`, `t1`, `heat: { before, after }` and its
own notes.

**38.4 Names.** Nothing is named by its shape: only names on fixed lists leave the owner's computer (`procLabel`,
`threadLabel` in `systrace.mjs`), everything else is a fixed word. Processes, on their name as `ps` gives it: `browser`,
`browser child` (any `com.oculus.browser:` process; `gpu` for the privileged or GPU child, `renderer` for the child whose
threads include `CrRendererMain`, `other renderer`), `surfaceflinger`, `system_server`, `vrshell`, `systemux`,
`compositor` (Meta's system driver, a compositor or timewarp binary), `kernel` (kthreadd's children), `idle`, `unknown`
(no `ps` entry); Android's own daemons and system packages and the Quest's own system packages on the list `SYS_PROCS`
by that name; then every process whose user is not one of the system's (`SYS_USERS`: Android's fixed users by the names
toybox gives them, or a number under 10000) is `app`, whatever its name (a `u0_a…` or `u0_i…` user, a number from 10000,
a package named like the system's); the system's own hardware services `hal <kind>` for a kind on `HAL_KINDS`, else `hal`;
adb's shell (this helper's sampler, `ps`, `dumpsys`) `adb shell`; any other process of a system user `system`. Threads:
the names on `T_FIXED` (Chromium's, Android's runtime and system threads, the compositor's, each run of digits as `#`),
in any process; every other thread `other`; the kernel's threads by their first word from `K_THREADS` (`kworker`,
`ksoftirqd`, `kswapd`, `kgsl…` and the like), else `kernel`. No argument, no userspace mark, no path, no user's name. The
lists grow by hand after a real run (38.7). This helper's sampler and the short processes it starts are `adb shell` (its
pid from its first line, its children by `task_newtask`). The raw text stays only with `--keep-traces <dir>`
(`<dir>/<job id>.systrace.txt`, with the sampler's lines; a folder this computer refuses is said, the step still done),
and beside it the names behind the labels (`<job id>.systrace-names.txt`, the reducer's `names()`: each label's processes as
`ps` names them, the threads labelled `other` or `kernel` by their own names, the thermal zones by name, with busy ms and
counts; *the raw trace and the names behind the labels are kept on the owner's computer*), so the lists can grow by hand
from a real run. Since 40.1 (the owner, 9 December 2026, multiple choice: "All, --fix too"; q3u: "q3u too") the same raw
text and names file also go to the relay after every system trace, on every headset, q3u included, compressed and behind
the password, kept 7 days: **the raw upload carries every process and thread name, by the owner's choice**, and with them
whatever else the kernel's trace buffer held during the capture: thermal zones and CPU clocks by name, and any text a program
on the headset wrote into the trace's marker file (atrace's `tracing_mark_write` and `print` lines; with the four kernel
categories traced, `SYS_CATS`, apps' own markers are not switched on, so these are rare: the helper's clock marker and
programs that write the file themselves). The Wi-Fi network's name the helper last read is replaced by `<wifi>` in the copy
sent (40.4). The owner's word covers the names; that the raw text also holds such marker text is said here, in 40.4 and in
the helper's line, and the owner confirmed it on 9 December 2026, about 18:30, asked whether marker text may go to the relay too: "Yes, as is" (the raw trace whole, the Wi-Fi name masked, the same password and seven days). The reduced record (the step's `out`, `show`, the listing) still names only what
the fixed lists above name. A job whose id is not a bench
job's (`JOB_ID`: `^\d{8}-\d{6}-[a-z0-9]{4}$`) is left alone before anything runs, so no id goes into a file name unchecked
(*A job whose id is not a bench job id was left alone (nothing run, nothing written).*).

**38.5 Show.** `bench.mjs show` prints the step's line (*8 CPUs, 2 s, 2589 events (12 LOST); renderer frames: 166, median
11.1 ms ...; busiest app 1745 ms ...; GPU 41 % busy on average, 90 % at most (gpu_busy_percentage)*), the clusters, the
processes and threads tables, the frames over 20 ms, a summary of each window column (mean, least, p95, most) and the
windows around the three longest frames, the heat, the D sleeps and the notes (`systraceLine`, `systraceMd` in
`tools/bench/cmd/show.mjs`); since the first run also the buffer a CPU in the heading, the cut in the line (for example
*the figures 0 to 4987.2 ms of 9964.1 (CPU 3's buffer filled)*), the GPU's files read, each CPU's events with their first and last ms, the
events by kind and the buffer's entries held and written.

**38.6 Tests.** `node tools/bench/adb/test.mjs --only systrace` (53 checks since 40.5's review round): the made-up trace (two clusters of four CPUs, the renderer
waking every 11.1 ms, one 50 ms frame while an app's thread holds its CPU with a direct reclaim and the GPU busier, a D
sleep, 12 events lost, an app's mark with a secret and a path) reduced: its labels, frames, the long frame's figures, the
windows, the clock, under 120 KB, nothing of the app, the mark or the path; the same without `ps` or policies; `gpubusy`'s
counters; the names' rules (a numeric user, `root` and `shell`, a third-party package named `com.meta.`/`com.oculus.`,
the threads of a process not on a list: none sent by name); a block of lines as a real kernel writes them, beside the
stand-in's own format (no tgid column, six-character flags, a `<...>` name, `prev_state=R+` and `D|W`, `sched_waking`
with `target_cpu`, a `tracing_mark_write` clock line and a print, `kgsl_gpubusy`, `gpu_frequency`, `thermal_temperature`,
`sched_blocked_reason` after the wake, a gap the renderer slept through), an empty trace and one cut off mid-line; the
first run's failure as fixed data (`makeFilled`, 38.7: six CPUs each keeping its first 2,500 events, CPU 3 full at about
half the trace on a kworker just switched in, CPU 2 later on statsd's binder, the renderer woken from CPU 0 and run on the
full CPU; the sampler with its pid and a short process every 100 ms, a thread the renderer makes, logcat only in the `ps`
before, a vendor daemon with a secret name, pinned clocks, four thermal zones, `clk` events, a kind nobody reads, a line out
of time order, the header): the cut at CPU 3's last event, no ghost (the kworker and statsd's binder short, the renderer's
longest wait 1 ms, no frame over 20 ms), no unknown thread (one with the `ps` after alone), the kinds, the D sleeps'
reasons, the heat, the flat GPU clock, the names only in `names()`, `systraceMd`'s new parts (the reducer before the fix
showed that kworker running 1,482 ms, statsd's binder 450 ms, the renderer runnable 1,159 ms and 40 frames over 20 ms); the
cut's rule (two busy CPUs, one quiet for the last 100 ms after a 200 ms quiet stretch in the middle: idle, nothing cut, said;
one stopping 600 ms early with no quiet stretch: a full buffer, cut there); an old `ps` entry (a tid only the listing
before names, another name in the trace: not taken, said; the same name: taken; the trace's tgid over the listing after);
the sampler's script (its pid, 100 ms); `systraceMd`; then a job through the stand-in adb (armed first, the processes listed
and nothing captured before the step, the wait's words, atrace's arguments (no `gfx`) and buffer, the sampler, `ps` before
and after (the shim's `ps-before.txt`), the headset's clock from the marker, the raw text and the names file only with
`--keep-traces`, no `idle` asked, no `--async_stop` after a clean run), a page job cancelled while it waits (*the job ended
before step 2 (step=1): it was cancelled at step 1 (step=0)*), atrace ending with an error
(`--async_stop` run and said), a 12 MB buffer refused at once (the shim's `atraceMaxKB`: asked again with 5120 KB, the note
in fixed words, atrace's own words, which name an app's package, on the console only), the wait's length (`sysWaitS` at
limits 300, 60 and 1) and `exitWord`, a job id that is not a bench id (nothing run, no file), the minute's looks held while a job
runs and SIGHUP ending the helper with 129, a build without atrace (*not found, exit 127*) and a phone's helper refusing it (the raw upload's
three checks: 40.5). `relay/test.mjs`: the step's
fields (good, a step without a job, half a second, a path for a job, on a page job). `tools/bench/test-tool.mjs`: `send
--systrace` (the job posted for the measure step, its tables shown), its four refusals, `send systrace --to adb --hs q3a`,
the step named first for `job=` and `step=` (and a step the job does not have), `run --systrace --dry` with the wait before
`open`, `seek` and the plan's own wait (and `--trace` right before the measure), a plan cut before the `open` leading into the
measure (the wait in the measured job, before that `open`, none at the end of the job before), a page job that ends before the gate, and
`show` of a system trace record.

**38.7 The first real run** (9 December 2026, q3x, a Quest 3: 18 traces of 10 s). It answered the checks this section listed, and found what the
reducer and the step now do differently.

The checks:

- (a) `sched_blocked_reason`'s order against the wake: as the reducer reads it (after `sched_waking`, while the thread is
  still in D or within 2 ms of the D sleep's end): the callers charged about 95 % of the D sleep, each a plausible kernel
  function;
- (b) toybox's `ps -A -T -o USER,PID,PPID,TID,NAME,CMD`: `NAME` is the process's name and `CMD` the thread's under `-T`, as
  AOSP's toybox and as `parsePs` reads them; the processes came out as browser, renderer, gpu, vrshell, surfaceflinger,
  system_server, adbd and the like, the users as `SYS_USERS` has them;
- (c) `kgsl_gpubusy` never comes: no atrace category asked turns kgsl's events on, so a Quest never sends them;
  `gpu_busy_percentage`, sampled, matched vrapi's GPU figure within a point and is what the windows read (`gpuFrom`);
- (d) `thermal_temperature`'s `temp` is millidegrees: the CPU and GPU zones matched `dumpsys thermalservice` within 1 to
  2 C, the battery zone read the cell's 38 to 43 C (a Quest 3's thermal service's own battery and skin types are board
  sensors at 53 to 64 C: 39.3); the zones of no kind the reducer knows (a board sensor's, 62 to 66 C) come as `other`, and
  the names file lists every zone by name;
- (e) the trace clock is the boot clock: every 10 ms window had a GPU value from the sampler's uptime.

What it found, and what changed:

- **A full buffer.** Every trace held about 595,000 events, none lost, the header's entries held equal to written, over
  8.8 to 9.9 s: atrace keeps no ring by default, so each CPU's 5 MB buffer filled and stopped, the busiest about 5 s in,
  and every figure after that was a ghost: a kworker shown running 3,762 ms, statsd's binder 3,700 ms, the VR runtime
  service's thread 4,293 ms, the renderer runnable for about 5 s, 40 to 82 frames over 20 ms a trace from about 5 s on.
  Now: the figures keep to where every busy CPU recorded (38.3, said), the buffer is 1.2 MB a second up to 16 MB a CPU
  (38.2), `gfx` is no longer asked, and the record says each CPU's events, the kinds that fill the buffer and the header's
  counts. `makeFilled` (38.6) is this failure as fixed data.
- **Unknown threads.** 310 to 357 threads a trace (2.2 to 2.5 s busy) belonged to no process `ps` named, most of them the
  sampler's own short processes (one every 20 ms), gone before the one `ps` after the capture. Now: `ps` before and after,
  `task_newtask` naming a gone task by its maker, the sampler's pid on its first line, a sample every 100 ms.
- **What the record could not say.** The processes behind `system` and `other` and the GPU's files read: now `kgsl` in the
  record and, with `--keep-traces`, the names file beside the raw text (38.4).
- **The heat.** The trace's zones are not the thermal service's skin and battery readings: (d) above.
- **A flat GPU clock.** `gpuclk` read 456 MHz in every window of every trace while the GPU's busy share moved: the Quest
  holds its GPU at a fixed level of its own; the column stays, so a change of level would show.
- **The wait for the step** (38.1): a race of 44 s in the queue against the 60 s give-up, `step=` told one too far, and the
  25 s gate that moved the measured stretch 27 s on: the wait now as long as the job allows, each step said both ways, the
  gate before the lead-in steps for `--systrace`.

Still open: frames over 20 ms well before any buffer filled look genuine and are not explained, for example one of
118.7 ms 1.2 s into a trace, in which the renderer's main thread ran 95 ms and a `ThreadPoolForeg` thread 112 ms with the
CPUs 65 % busy and no D sleep or reclaim: the page's own work, which scheduling cannot name. Chromium's trace (27) of the
same stretch is the next step, with `--keep-traces` for the raw text. The name
lists (`SYS_PROCS`, `HAL_KINDS`, `T_FIXED`, `K_THREADS`) grow by hand from a names file, never by shape; none was kept on
the first run.

## 39. Fleet care: unworn headsets kept ready (L5, 9 December 2026)

Plan row L5. Ideas from github.com/phfr/qfleetctrlr (GPL): every command and reader written fresh from Android's and
Meta's own commands, nothing copied. Tools only (`tools/bench/adb/adb.mjs`, `fleet.mjs`; the relay keeps the numbers,
39.4; the cloud's `status` shows them). User's guide: `tools/bench/adb/README.md`, "Fleet care". Written against the stand-in
adb, which answers as Android 12 to 14 and as an Android 10 Quest 2 build; a command a build lacks gives a clear line (or a
cell *unknown*, *not reported*), never a crash. First used on the bench's four headsets on 9 December 2026: the HOT rule
changed then (39.3).

**39.1 Awake, read back.** `watch` and `wake` (unless `--no-awake`): `prox_close` (9.6) at the start; then every minute
(`AWAKE.look`) the boot id (`cat /proc/sys/kernel/random/boot_id`) and `dumpsys vrpowermanager`'s *Virtual proximity
state*: `CLOSE` holds (*Read back: ... (held as worn)*, said once); anything else: sent again and read again (said; once
*this build does not take it* if it still does not read `CLOSE`); a new boot id: *The headset restarted (its boot id
changed): ... put on again*, at once when the link comes back (`linkTick`) and in the minute's look. No such line (a Quest 2
or an older build): one line, and the override every five minutes unread (`AWAKE.every`). Nothing is read while the link
is lost, and a read that adb did not carry is no answer. On exit (Ctrl+C, SIGTERM, and SIGHUP when the terminal is closed:
exit 129) `automation_disable` and one read (*The headset may sleep again as it is set to (its proximity state reads
DISABLED).*). `kill -9` or a power cut on the owner's computer leaves the override held until the headset restarts; by
hand: `adb -s <address> shell am broadcast -a com.oculus.vrpowermanager.automation_disable` (README, "Fleet care").

**39.2 A new address.** `watch` reads `getprop ro.serialno` when it starts (`HW`). A lost headset is looked for as before
(the remembered address, adb's devices); not found there, by its serial number: another address adb already has (or the
cable) whose serial number is `HW`, else adb's mDNS (`adb mdns services`, an instance named for `HW`, `_adb._tcp` or the TLS
connect type) at an address that is not the old one, connected and its serial number read back before it counts
(`movedTo`). Taken: *The headset <HW> answers at <address> now (was <old>; remembered in <adb.json>).* (`rememberAddr`: a
named helper's `fleet` entry when its serial number matches, else the one address `adb.mjs` keeps). An address that answers
with another headset's serial number is refused (*answers with another headset*), checked for any device found, the cable
too, whenever `HW` is known. `adb.json` is written whole to `<file>.tmp-<pid>` and renamed over the file, and read again
just before each change is merged in (`cfgRead`, `writeCfg`; `fleet.mjs` `saveFleet` merges only the names it changes), so
two helpers under `fleet watch` keep each other's addresses; a file that is there but does not parse (cut off, not an
object) is left as it is and nothing is written (*<file> could not be read (not JSON): left as it is, nothing written; fix
or remove it by hand.*: a helper says it and goes on, `fleet add`, `remember` and `forget` refuse). `fleet watch` reads the new address off
its helper's line and starts it there next time.

**39.3 The care numbers** (`careOf`, one look; each part null where its command is refused or says nothing readable):
`dumpsys thermalservice` (`parseHeat`: the thermal status and the hottest CPU, GPU, battery and skin readings of the
*Current temperatures from HAL* section, read as the dump is made, when it lists one, and of that section alone; else of
the *Cached temperatures* section, what the service last kept, which changes only when a sensor reports a change and so
can be hours old: then the readings are said as *cached* in `check`'s and `watch`'s Care line, fleet list and preflight,
the console and a system trace's heat in `show`; the relay keeps no such word, so `status` cannot say it. A heading is a
line of words ending in a colon, without braces; a section runs to the next. Until 18 December 2026 the hottest over both
sections was taken: q3u's CPU read 87 C and its GPU 86.9 C, unmoved, for five hours that day, an old cached value, and
9 December's 87 C below most likely too. The owner's pasted report of q3u that day, the test's fixture
`tools/bench/adb/shim/thermal-q3.mjs`, showed it: the cached section kept CPU 86.9 to 87.0 C and GPU 86.9 C, the current
one read CPU 66.5 to 68.9 C and GPU 60.3 to 66.5 C. It also showed what the other two kinds are on a Quest 3. Type 3, the
*skin* kind: board sensors (the hottest `soc-usr`, 60.2 C, beside the chip, with the chip's thresholds 89, 92, 95 and
115 C; `pcb*-usr`, `rf-usr`, the cameras') and the headset's own estimate of its surface, `surf-virt-usr`, 39.6 C, with
thresholds of 48, 50, 52 and 60 C. Type 2, the *battery* kind: the power chip's zone `pm8550b_tz`, 57.8 C, and the cell,
41 C (`battery` 41.0, the fuel gauge `bq27z561-0` 41.1, the virtual `batt-virt-usr` 40.7). So `parseHeat` also gives
`surface` (a sensor named `surf-virt-usr`, the one name a real report has shown; no Quest 2 report has been seen, so a
Quest 2 may name none), and then `skin` is the hottest other type 3, said as *board* with its name (`skinName`, kept
when 16 characters or fewer); `battery` is the cell's reading where named (`battery`, else a fuel gauge `bq...`, else
`batt-virt-usr`), else the hottest type 2; `power` the power chip's zone (`pm..._tz`). Types 4 (USB), 6 and 7 (the
current limiter's levels: 0.0, -93.0, 1125.0, never a temperature) and 9 (the neural processor) are not read, nor the
cooling devices and static thresholds listed after the current section. The Care line then reads *Heat: surface 39.6 C,
CPU 68.9 C, GPU 66.5 C, board 60.2 C (soc-usr), battery 41 C, power chip 57.8 C, thermal status 0 (none)*; without a
surface estimate, as before (*CPU ..., skin ..., battery ...*)), `cmd wifi
status`, else `dumpsys wifi | grep -m 4 -E 'Wi-Fi is|Wifi is|mWifiInfo'` (`parseWifi`: on, connected, the network's name,
dBm, link Mbit/s, MHz), `df /sdcard`, else `df /data` (`parseDf`: toybox's 1K blocks or an older df's sizes), `dumpsys
activity activities` (`parseFront`: the resumed and visible apps, Android 12's task lines and 10's activity lines, without
the system's own windows, `SHELL_APPS`; the app in front is the first resumed, else visible, that is not the system's; the
heaviest dump of the look, so read at most every five minutes, `FRONT_EVERY`, the last answer kept between) and,
for `check`, the override. Flags (`careFlags`): *HOT* (`heatHot`: the thermal status 2 or more, `HOT_STATUS`, the system's
own verdict that it holds the headset back; the temperatures are shown, never judged. 9 December 2026: all four headsets in
bench mode, mostly idle, at thermal status 0, read 53 to 64 C on the skin or battery types and 58 to 87 C on the CPU or
GPU, so the first lines, 48 C and 85 C, flagged every one; on a Quest 3 those skin and battery types are board sensors (the
battery type read 58 to 63 C while the system trace's battery zone read the cell's 41 C, 38.7), and a chip's own zones run
that hot under an ordinary load. The system trace's readings gave no better line), *Wi-Fi
weak* (under -70 dBm), *Wi-Fi off* or *not connected*, *storage LOW* (under 2 GB), *NOT in front* (another app, or only the
shell), *Quest Browser is in front, but no bench page of the site is open*. Where: `check` a line each (`careLines`, and
*Proximity: ...*) and a *Fleet care:* warning a flag; `watch` once a minute (`careTick`): its lines on start and after a
reconnect, a warning when a flag comes or goes. Never while a job runs: the minute's look and the override's read
(`proxTick`) wait while one of the helper's own job steps runs (`systrace`, `trace`, `vrapi`, any) and for 15 s after a page
round last saw the headset's page on a job (`jobBusy`), since a `dumpsys` hitches a frame and would show in the trace; the
override's read after a reconnect still runs. `fleet list` the columns *heat* (the surface estimate
where named, then the hottest CPU, GPU or skin reading and its kind, *board* when a surface estimate is named: *31.5 C
surface, 52.5 C CPU (thermal 2)*; preflight's *heat* cell the same, and the console's the surface estimate with the
hottest in its tooltip), *Wi-Fi*, *free*, *in front* and a line a flag (`--json`: `heat`, `wifi`, `free`, `front`, `flags`). The network's and apps' names stay on the owner's computer.

**39.4 To the relay.** Each long poll carries the last look as numbers and fixed words only (`careQuery`): `heat` (the
headset's surface estimate where the dump names one, since 18 December 2026; else the hotter of the skin and the battery
kinds, as before; whole °C, -40 to 150), `soc` (the hotter of the CPU and the GPU, -40 to 200), `therm`
(0 to 6), `rssi` (-127 to 0), `free` (GB, 0 to 4096), `front`
(`page`, `browser`, `shell`, `other`), `prox` (`close`, `open`, `none`). `relay/bench.mjs` `parseCare` keeps the valid ones
and leaves out any other value or key (never an error, never a name: an `ssid` or a package is dropped); `benchHelper` keeps
them with `at` beside the helper (`GET /api/bench`: `adb[].care`, `headsets[].adb.care`), an ask with none keeps the last.
Backward compatible both ways (an older helper's `heat` was the hottest of all). The relay keeps no word of which
`heat` is, so `status` shows the number alone: from a helper of 18 December 2026 or later on a Quest 3 it is the surface
estimate (q3u's 40 C that day); from an older helper, or a headset naming no surface estimate, the hottest skin or battery
kind, on a Quest 3 a board sensor or the power chip (q3u's 60 C). The 53 to 67 C *skin* numbers in `docs/headset-runs.md`
up to 18 December 2026 were that board sensor, not the headset's surface. `bench.mjs status` ends with *Fleet care
(each helper's last look, L5): <name>: 40 C, CPU/GPU 88 C (thermal 2) HOT, Wi-Fi -75 dBm weak, 1.5 GB free LOW, NOT in
front: another app, proximity NOT held* (`careLine`, HOT by the same rule: the thermal status alone, *(n min old)* from 3
minutes).
(HO, 10 December 2026, 41.2) Also, after those: `bat` (the battery, 0 to 100, read each minute), `chg` (1 charging or full,
0 not), `vol` (the media volume in per cent, 0 to 100) and `mute` (1 or 0), read every five minutes (`VOL_EVERY`, never
while a job runs, never by a `--once` helper), `look` (the last look's age in seconds, 0 to 9999, only beside the care
numbers), `blook` and `vlook` (the battery's and the volume's own ages in seconds, beside them; a battery reading over five
minutes old is not sent), `own` (`1` only: adb.json's fleet record for `--name` says `owner: true`, set by `fleet mark <name> owner`) and
`dev` (`quest-2`, `quest-3`, `quest-3s`, `quest-pro`, `other`: adb's model name, `devWord`). The relay lists `chg` and
`mute` as true or false, `own` as true, the rest as numbers or the word; anything else is left out as before.
(HO fix, 10 December 2026, 41.5) Last, `held` (`1` only): the helper holds its reopen, since bench mode was switched off from
the overview. It is sent with every ask while the hold lasts, from the first ask of a helper started again with the hold
kept in `adb.json`, never by a `--once` helper. The relay lists it as true. It is
not a reading: a new ask without it ends it, even an ask that sends no care at all and so keeps the last numbers; the same
ask's long poll keeps it. (HO fix 2, 10 December 2026) A helper started again with the hold kept and its page closed asks as
the page's id saved with the hold, not as `adb` (41.5), so the overview's Bench mode on and a job for that id or the
helper's name reach it; only a hold kept without a page's id, and none to be had from the relay's list, still asks as
`adb`. (HO fix 2's review round) The cloud's tool and the overview read `held` only from a helper heard within 30 s
(41.5).

**39.5 Preflight.** `node tools/bench/adb/adb.mjs fleet preflight [<name ...>|all] [--fix] [--ssid <name>] [--json]`
(`pfRead`, each setting its own reader in `PF_READ`): `settings get global zen_mode` (Do Not Disturb: off is 0; the owner,
9 December 2026: "Do Not Disturb — i think this caused me a lot of issues with no sound in the past, so better make sure all
the quests play sound and are on about 30% volume if possible"), the media volume (the music stream, 3: `cmd media_session
volume --stream 3 --get`, *volume is 5 in range [0..15]*, else Android 10's `media volume --stream 3 --get`, and `dumpsys
audio`'s `- STREAM_MUSIC:` block for *Muted:* (Android 10: *Mute count:*), its *Min:* and *Max:* where the command says
nothing, and the index kept under a mute, the speaker's, since the command says 0 while muted; `parseVolume`: fine at 20 to
45 % of the range and not muted, `VOL_FINE`), `settings get system screen_off_timeout` (an hour or more), `settings get
global low_power` (battery saver off), `dumpsys package com.oculus.browser` (its version; `android.permission.CAMERA` and
`horizonos.permission.HEADSET_CAMERA` granted where asked for), `getprop debug.oculus.guardian_pause` (read only), the
override, the Wi-Fi (against `--ssid`, else the passwords file's `wifi`, 42.13, else the name most headsets are on). One table (name, Do Not Disturb, volume, screen
timeout, battery saver, camera, proximity, Wi-Fi, Quest Browser, guardian; the volume cell as *5/15 (33 %)*, *1/15 (7 %,
LOW)*, *MUTED, 6/15 (40 %)*), a clear line for each problem with what fixes it, a note for what a build cannot report (*could
not be read on this headset (unknown); not counted*), and *n problems left* or *Every headset reached is ready*. `--fix`
(`PF_FIX`, each a list of tries): Do Not Disturb only ever switched off, `cmd notification set_dnd off`, else `settings put
global zen_mode 0` (nothing turns it on); the volume is read only (since 9 December 2026, about 14:00: all four headsets
read 0 of 15 on the speaker, and a Quest kept that volume against `cmd media_session volume --stream 3 --set`, `--adj
raise` and an injected volume key, so `--fix` sets none and its line says *Set it with the volume buttons to about a third
(5 of 15[, unmuted]): a Quest keeps its volume against adb's commands, so preflight only reads it.*; the owner: "do not
further go into this"); `settings put system screen_off_timeout 14400000`; `cmd power set-mode 0`, else `settings put global low_power 0`; `pm
grant com.oculus.browser <permission>`; `prox_close`. After each try that key is read again, and the next try runs only
while it still reads wrong; a try that fails or whose words say it was refused (`PF_REFUSED`: an exception, *Unknown
command*, a usage text, *not found*, *Can't find service*) goes on to the next without counting. Then everything is read
again for the table (*(fixed)*, *(fix refused)*). The Wi-Fi network, the browser's version and the guardian are checked
only, never written. Exit 5 while a problem is left (after `--fix`: one it cannot set, the volume among them), 3 a headset not
reached. Since 40.2 the table also goes to the relay (`bench.mjs preflight` shows it), and since 40.3 the cloud starts the
same check on one headset or all (`bench.mjs send preflight [fix=true] --to adb --hs <name|all>`). **Tried on the four
headsets on 9 December 2026** for the volume (above); the other commands are AOSP's; a Quest build that answers neither
volume command, or prints neither format, gives *unknown*, not counted.

**39.6 Tests.** `node tools/bench/adb/test.mjs --only care` (29 checks since 40.5's review round): the readers on Android 12's and 10's outputs, the
numbers to the relay with no name (`heat` and `soc` apart, the HOT rule: 9 December's readings at status 0 and 1, up to
64 C and 87 C, shown and never flagged, status 2 flagged whatever the readings), `check`'s lines, its flags and a build without the override, an Android 10 build's
`dumpsys wifi`; a long `watch` over Wi-Fi: the override read back, each ask carrying `front=page` and `prox=close`, never a
name; a restart (the link down, back with a new boot id: said, the override sent and read back); a new address
(`net.json`'s `ip` and `mdns`: found in mDNS by the serial number, connected, remembered, its jobs going on there); Ctrl+C
read back; a build without the override and one that will not take it. `--only fleet`: the list's care columns, flag lines
and `--json`, the heat cell's kind; `parseVolume` on Android 12's and 10's words, muted and not, `PF_REFUSED` on refusals
and on harmless output; `preflight` (each column, Do Not Disturb on three headsets, a low, a loud and a muted volume, 14
problems and their lines), `--fix` (each fix and its read-back: `set_dnd off`, never a volume `--set`, `set_dnd on` or
`zen_mode` 1, nothing written to the Wi-Fi, the browser or the guardian, five left with the volume's line, exit 5), an
Android 10 build's fallbacks (`zen_mode 0`, `low_power 0`) with `--ssid` (one left: its loud volume), a build with no volume command (*not counted*),
`--json`; `adb.json` cut off: `forget` refuses, the file left as it was, no `.tmp-` file left. The
shim (`tools/bench/adb/shim/adb.mjs`, `careReply`): each headset's care profile (`FLEET[].care`; single mode `net.json`'s
`care`; `zen`, `vol`, `volMax`, `muted`, `novol`), its settings written by a fix kept in its state file. `relay/test.mjs`: care listed beside its helper, out of range
values, an app's and a network's name dropped, `soc` kept and an out-of-range one dropped, an ask with nothing readable
keeping the last. `tools/bench/test-tool.mjs`: `status`' care line, HOT at thermal status 2 and not for 88 C CPU/GPU at
status 0.

## 40. The helper's output straight to the relay (9 December 2026)

The owner, 9 December 2026, about 15:15: "can you not make the adb tool write its output directly into the relay?"; asked
which parts (multiple choice), "All, --fix too", and whether q3u, the owner's own Quest 3, takes part: "q3u too". Three
parts, tools only (no release): a system trace's raw text beside its reduced record (40.1), preflight's table (40.2), and
preflight started from the cloud, read only or with its fixes (40.3). Every new endpoint is behind the relay's password
(`authOk` runs before `benchApi`, as for every bench path); the password travels only in the `Authorization` header and is
never in a log line, a file or an address (AGENTS.md). The helper keeps working against an older relay (40.1, 40.2). The
owner, once after pulling: restart `node tools/bench/adb/adb.mjs fleet watch` (the relay takes the change with the `dev`
deploy).

**40.1 Raw system traces.** After each system trace (38), on every headset (q3u included), the helper sends the raw atrace
text and the names behind its labels (38.4's names file), each gzip-compressed, beside that job's step:

- `POST /api/bench/jobs/<id>/systrace/<i>/raw` and `.../names`, `Content-Type: application/gzip`, while the job runs.
  The path is checked before anything is read: the id a bench job's (`^\d{8}-\d{6}-[a-z0-9]{4}$`) that the relay holds,
  the step `<i>` that adb job's own `systrace` step, the part `raw` or `names`; else 404 (*no such job*, *not a system trace
  step of this job*). The file's name is the relay's own (`systrace-<i>.txt.gz`, `systrace-<i>-names.txt.gz`,
  `sysrawName` in `relay/bench.mjs`), never the request's. 415 unless `application/gzip`, 409 unless the job is running,
  413 over the limit (`binBody`), 400 when the body is not gzip (`isGzip`: the magic and the method), 413 when it alone is
  over the relay's whole total (said with the total). Then the body is **unpacked once and counted before it is kept**
  (`gzipCheck`, the text let go as it comes): 400 *it is not whole gzip* (cut short, a bad CRC or length in its trailer,
  bytes after it), 413 *it unpacks to more than 1 GB of text* (the names: *64 MB*), so a small body that would unpack to
  tens of GB is never kept for anyone to fetch. The answer: `{ ok, bytes, days: 7 }`. Log line: the job's id, the step, the
  part and its bytes; never a name or a line of the text.
- Limits (`MAX_SYSRAW`, `MAX_SYSNAMES`, `SYSRAW_ALL`, `KEEP_SYSRAW`; the helper's `SYSRAW_MAX` and `SYSNAMES_MAX` are the same
  numbers and its test compares them): **48 MB compressed for the text**, since a 10 s trace is tens of MB of text and a
  30 s one at atrace's largest buffer (96 MB) about 2 million lines, about 30 MB compressed, so 48 MB leaves room; 4 MB for
  the names; **512 MB in all**, kept apart from the jobs' own bytes (`MAX_BYTES`), the oldest going first when a new one
  would pass it (`sysrawPrune`, before the write, never counting the one being written over); **7 days**, then the sweep
  (every minute) deletes it, and a read past them is refused even before the sweep has run. What each may unpack to
  (`MAX_SYSTEXT`, `MAX_SYSNAMESTEXT`): **1 GB of text**, since that 30 s trace is about 250 MB of text and 1 GB leaves four
  times the room, and **64 MB of names** (a few thousand threads' names are well under 1 MB). A relay that keeps no notes (a
  test's) holds them in memory: **64 MB in all** there (`SYSRAW_MEM`); `BENCH_SYSRAW_ALL` (bytes) lowers the total, and
  only the tests set it. The job record lists them (`sysraw: [{ i, part, bytes, at }]`): the entry is written before the
  file and taken back when the file's write fails, and deleted after the file, so no file is ever kept that no entry counts
  (the total and the 7 days hold for every file); a job deleted (14 days, or by the jobs' own limits) takes its files with
  it.
- `GET` the same paths gives the file as it was sent (`application/gzip`), or 404 *no raw trace of that step here (the
  helper sends it as the step ends; kept 7 days)*.
- The helper (`gzPack` in `adb.mjs`): the reducer's lines compressed as they come, in the order `--keep-traces` writes them
  (the sampler's lines too), handed to zlib about 64 KB at a time (one write a line left zlib's queue 88 s to drain for two
  million lines, and 555 MB held; in batches it drains at once), so nothing whole is held in memory; past 48 MB compressed
  what came is let go at once and the step says *The raw system trace was over 48.0 MB compressed (the relay's limit): not
  sent to the relay.* The relay expires a running job after its limit and a minute with no word, so a progress word goes
  before the last of the compression (*systrace: packing the raw trace*) and again before each upload (*systrace: sending
  the names behind the labels*, *systrace: sending the raw trace*); the names (at most 4 MB) go first, so they are kept even
  when the raw text is over the limit or cut; each upload waits up to 5 minutes. Sent: *The raw system trace went to the
  relay (N MB compressed, its names beside it; kept 7 days; it names every process and thread and holds any text a program
  wrote into the trace): node tools/bench/bench.mjs systrace-raw <id> --step <i> --out <folder>.*; the step's `out.raw` is
  `{ sent: true, bytes, names }` or `{ sent: false, why, names }` in fixed words (over the limit, the password, the job had
  ended, an older relay, not reached; `names` the names file's bytes when it went), and its notes say so. **An older
  relay** (404 *no such endpoint*, or 405) is said once a helper's
  run (*The relay <origin> takes no raw system traces yet (an older relay): none reaches it until it is updated (said
  once).*), with where the trace is kept: `--keep-traces <dir>` keeps it as before (38.4, unchanged), else the line names
  that switch. A refused upload never fails the step.
- `node tools/bench/bench.mjs systrace-raw <job id> [--step <i>] --out <folder>` fetches each systrace step's parts (or the
  one step named) and unpacks them into `<folder>/<id>-<i>.systrace.txt` and `<id>-<i>.systrace-names.txt` (streamed:
  a 30 MB trace never whole in memory); a step without one says why (*not sent: ...*, *sent, no longer kept*, *the job is
  still running*, *a helper before SPEC 40*), exit 1 when nothing was written. The id is checked against the relay's shape
  before anything is asked, the files are named from it alone, and an answer for another job is refused; each part is
  unpacked with its text counted (`gunzipTo` in `tools/bench/cmd/lib.mjs`, the relay's own limits: 1 GB, 64 MB): past
  them, or cut short, it stops and the file is deleted, whatever a relay sends. It ends with *They name every process and
  thread on the headset and hold any text a program wrote into the trace: keep them on this computer, never commit or
  share them.* `--out` is required.
- `bench.mjs show` of the job adds, under the system trace's tables, *Raw trace at the relay: 9.8 MB compressed, the names
  behind its labels beside it (0.1 MB), kept until 2026-12-16 15:30 UTC: node tools/bench/bench.mjs systrace-raw <id> --step
  <i> --out <folder> (it names every process and thread, and holds any text a program wrote into the trace: keep it on your
  own computer).*, or why it is not there (with the names file where only it went; `sysrawLine` in
  `tools/bench/cmd/show.mjs`).

**40.2 Preflight's table at the relay.** `fleet preflight` (39.5), with or without `--fix`, posts its table after printing
it (`pfRelayRow`, `pfSend` in `fleet.mjs`): to `--relay`, else `NOTES_RELAY`, else the site's origin, with `NOTES_TOKEN`
as the password (without it, the passwords file's `relay-password` for that relay, 42.16). *Preflight's table went to the relay (no Wi-Fi network's name): node tools/bench/bench.mjs preflight shows
it.*; not taken: *Preflight's table was not sent: <why>; it stays on this computer.* (the password, an older relay, no
bench, not reached), and the command's exit code is preflight's own either way (0, 5, 3).

- `POST /api/bench/preflight { rows }` (at most 64 KB, 1 to 32 rows; `parsePreflight` in `relay/bench.mjs`): a row is `{
  name, at, fix, how, job?, dnd, vol, timeout, saver, camera, prox, browser, guardian, wifi, problems, fixed, refused,
  unknown }`. `name` a helper's name (a letter, then up to 15 letters, digits or `-`) or a page's id; `how` `fleet` (the
  owner's computer) or `job` (40.3, with that job's id); each cell `{ ok: true, false or null, say }`, `say` at most 80
  characters of letters, digits, spaces and `. , : % ( ) / + ? - _` (the helper turns any other character into `?`; else
  400), and of **its cell's own form** (`PF_FORM`, as `pfRead` writes it: Do Not Disturb and battery saver *ON*, *off* or
  *unknown*; the volume *[MUTED, ]n/m (p %[, LOW|, LOUD])*; the timeout *n min* or *n s (SHORT)*; the camera the permission
  names *CAMERA*, *HEADSET_CAMERA*, *USE_SCENE*, each with * NOT granted* where so, or *not asked for*; the override *held*,
  *not reported* or a state in capitals with *(not held)*; the browser a version of digits and dots, *?* or *NOT installed*;
  the guardian *on*, *paused* or *not reported*); a text of another form is kept as *?*, its `ok` kept. So the relay keeps
  no free text in any cell, whoever posts it: what it checks is the shape and these forms; which words go in is the
  helper's. The Wi-Fi only `{ ok, on, connected, rssi, same }`, numbers and true or false, **never the network's name or a
  password** (there is no string field for it); `problems`, `fixed`, `refused` and `unknown` lists of the cells' keys.
  Unknown fields are left out, a bad value is a 400 naming it. Log line: the count of rows.
- The relay keeps the newest row of each headset (`mergePreflight`), each 14 days, at most 32, in one file beside the jobs
  (`preflight/last.json`, through the bench's store, so R2 where the bench is on R2); `GET /api/bench/preflight` gives `{
  now, rows }`, newest first.
- `node tools/bench/bench.mjs preflight [--json]`: one table, a row a headset (name, when it was read, how: *fleet
  preflight* on the owner's computer or *from the cloud*, each with *, with fixes* where asked, each cell with *(fixed)* or *(fix REFUSED)*, the Wi-Fi as its
  signal and *another network* where the helper saw one, the problems), then a line where Quest Browser's versions differ,
  one for cells a build could not read, and the volume's reminder (set by hand, 39.5) where it is a problem (`preflightMd`).
  Exit 0 every headset ready, 5 a problem left, 3 none kept, 2 an older relay.

**40.3 Preflight from the cloud.** `node tools/bench/bench.mjs send preflight [fix=true] --to adb --hs <name|id|all>`: an
adb job of one step `{ cmd: 'preflight', fix?, name? }` (`ADB_CMDS.preflight: ['fix', 'name']`, `fix` true or false, `name`
a helper's name: the one the relay lists for that headset's helper, which `bench.mjs` adds) for each headset named, `--hs
all` every Quest's helper listening beside a bench page (`--hs all` is taken by this command only). The row goes by the
helper's `--name`, else the step's `name`, else the name `fleet add` gave the headset (`adb.json`'s fleet, by its serial
number), else its page's id (`pfName`), so a helper started by hand without `--name` keeps a fleet headset's row under its
fleet name, not beside it under the page's id. The
helper (`preflightStep` in `adb.mjs`) reads the same settings as `fleet preflight` for its own headset and, with
`fix=true`, makes the same fixes as `--fix` (Do Not Disturb off, the screen timeout, battery saver, the proximity override,
the camera permission; **the volume read only**, 39.5); one headset alone compares no Wi-Fi network (`same` is null) and
no browser version. Its row goes to the relay (`how: 'job'`, the job's id) and is the step's `out` (`sent` says whether the
relay took it). **Refused while a measuring job runs on that headset**, since a fix mid-measurement would change what it
measures: `bench.mjs` leaves out a headset whose page runs a job (*Not sent to q3x: its page runs job <id> (a measuring
job: preflight waits until it has ended; send it again then).*; none left: *Nothing sent: every headset named runs a
job.*, exit 1), and the helper refuses again on its own side (`pfBusy`: its page's job seen within 15 s, another job of its
own, or any job but this one the relay lists as running for its headset, `GET /api/bench/jobs?state=running`) with the same
words, so a job queued just before a page job starts still does nothing. A relay that cannot say (no answer, or not 200)
counts as busy: *the relay could not say whether a measuring job runs on this headset (...): preflight waits (send it
again)*, nothing read or written. With `fix=true` it asks again before each setting's fix (`pfOne`'s guard), so a job
taken while the settings were read stops the fixes there (*...; stopped before dnd's fix*, the ones made before it said).
Refused on a phone's
helper, and for a helper that knows neither its name nor its page's id. Without `--no-wait` it waits for every job and
prints the rows as `bench.mjs preflight` does, then a line for any job that failed: exit 0 every headset ready, 5 a
problem left, 1 a job failed or a headset was left out. The job's limit is 180 s.

**40.4 Privacy.** The rule of 38.4 changes by the owner's choice (9 December 2026, multiple choice: "All, --fix too";
q3u: "q3u too"): **the reduced record keeps names only from the fixed lists; the raw upload carries every name** (every
process, thread, app and thermal zone the trace saw, on every headset, q3u included), behind the password, kept 7 days,
fetched only by `systrace-raw` into a folder of one's own and never committed. **The raw text holds more than names**:
every line the kernel's trace buffer held during the capture, which includes any text a program on the headset wrote into
the trace's marker file (`tracing_mark_write`, `print`). The categories traced are the kernel's four (`SYS_CATS`: `sched`,
`freq`, `thermal`, `memreclaim`): no app category and no Wi-Fi category is switched on, so apps' own trace sections are not
written and such lines are rare (the helper's clock marker, programs that write the file themselves). The Wi-Fi network's
name the helper last read (fleet care, once a minute) is replaced by `<wifi>` wherever it stands as a whole word in the copy
sent (`ssidHide`; a name of fewer than 3 characters is left, as it would match ordinary text); the copy `--keep-traces`
keeps on the owner's computer is left whole. The owner's word covers the names; the marker text is said here, in 38.4, in
the helper's line and in `systrace-raw`'s; the owner confirmed it on 9 December 2026, about 18:30, asked whether marker text may go to the relay too: "Yes, as is" (the raw trace whole, the Wi-Fi name masked, the same password and seven days). Preflight's table carries no network's name
and no password (40.2: no field can hold one, and no cell keeps a text of another form than its own). The relay's log
names jobs, steps, parts, bytes and counts only.

**40.5 Tests.** `node relay/test.mjs --bench` (575 checks after the review round): the limits as above and the helper's equal; the
prune (the oldest past 7 days, then the oldest past the total, the one being written over never chosen); the merge (newest
a headset, 14 days, at most 32); each refusal of the raw path (no password 401, a bad or unknown id, a step that is not the
job's systrace step or a page job's, a path in the id or the part, a wrong type 415, a job queued or ended 409, a names
file over 4 MB 413, not gzip 400), a write and its read byte for byte, the record's `sysraw`, a second write replacing the
first, still read after the job ended, an eight-day-old one swept after a restart (its job kept); preflight's refusals (no
password, no rows, a bad name, a string in the Wi-Fi, a signal past 0 dBm, a cell's text with quotes, a problem that is no
key, `how` neither word, a job that is a path), a network's name given anyway left out, one row a headset newest first,
kept over a restart and never listed as a job; the preflight step's field (`fix` true or false, `name` a helper's name, no
other, adb only); the log never naming a process, a network or a cell. The review round added: a cell of another form than
its own kept as *?*; `gzipCheck` (whole, cut short, past its limit, bytes after it); through the endpoint a gzip cut short
(400) and a names file of about 65 KB that unpacks past 64 MB (413), neither kept nor listed; on a relay that keeps no
notes, its total lowered by `BENCH_SYSRAW_ALL`, a body over 48 MB (413 or cut), one past the whole total (413, said), and
three traces where the third lets the first job's go (its entry gone, the log saying it); an eight-day-old trace refused
before the first sweep after a restart. `node tools/bench/adb/test.mjs --only systrace` (53): the names, then the raw
text at the relay, each after its progress word, equal to the files `--keep-traces` keeps (the Wi-Fi network's name as
`<wifi>` in the copy sent, whole in the copy kept), `gzPack` over its limit and 300,000 lines in batches in order,
`ssidHide` (a whole word only), an older relay said once and the step still done; `--only care` (29): the preflight step
read only (no write command run, the row at the relay), with `fix=true` (the fixes made, no volume `--set`), the row by
the cloud's name and by the fleet name, refused while the relay lists a page job running on the headset, refused when the
relay cannot say (nothing read), the fixes stopped when a job is taken while the settings are read, `preflightMd`;
`--only fleet` (39): `fleet preflight`'s table at the relay
(no network's name, the fixes by key), the volume only read (*five problems left after --fix*), an older relay said and
nothing else changed. `node tools/bench/test-tool.mjs` (187): the usage text naming `preflight`, `send preflight` and
`systrace-raw`; `preflight`, `send preflight` (one headset with its listed name in the step, `fix=true`, the refusals,
`--hs all` with one headset busy and `--hs` that headset alone, the wait and its table, `show` of the job), `systrace-raw`
(`--out` required, an id of another shape refused before anything is asked, a step that is no systrace refused, both
files unpacked byte for byte, `gunzipTo` past its limit or cut short deleting the file), `show`'s raw line (never a name
from the files) and an older relay's line.

## 41. The headset overview (HO, 10 December 2026)

The owner, 9 December 2026 (`docs/plan-2026-12-08.md`, "The headset overview (HO)"): one page on a laptop or a tablet that
shows every bench headset at a glance, and a few buttons that a person can press without the cloud. All three slices (HO1
the read-only page, HO2 the new readings, HO3 the actions) in one step, networks-v361.

**41.1 The page.** `headsets.html`, `headsets.js`, `headsets.css` at the relay's root (the relay's `APP_FILES`, not
`sw.js`'s `SHELL`: it is no part of the app and never cached by it). Every relay serves it, as it serves the logbook's page;
only one with a bench has anything to show (a relay without one answers its reads 404 and the page says so), and a copy on
another host (GitHub Pages copies the folder) has only its meta policy. Its head line (`HEADSETS_HEAD` in `relay/api/files.mjs`):
`default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self';
base-uri 'none'; form-action 'none'; frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`,
`X-Robots-Tag: noindex, nofollow`. The password (the owner's answers): asked on the page, kept in `sessionStorage`
(`headsetsToken`, this tab only) unless *Remember on this device* is ticked, which writes the relay's own `relayTokens`
entry for this origin as the app does; *Use the remembered password* takes that entry; *Forget* removes both; after 30
minutes without a key, a pointer or a touch the tab's copy is dropped and the form shown again (*Signed out after 30 idle
minutes*). The last touch is kept in the tab's `sessionStorage` (`headsetsInput`, at most every 10 s) and read back on a
reload and when the tab is shown again, so neither starts the half hour afresh nor reads anything first. The idle sign-out is
the tab's: a remembered password opens the overview again in a new tab on this device, until *Forget* (the form says so).
A read still on its way when the tab signs out draws nothing and keeps no picture (a counter bumped by each sign-out). The
password goes only in the `Authorization` header, never in an address, a log line or the page. A 401 asks
again; a relay with no bench (404) says *This relay has no bench*. Every 5 s while the tab is visible: `GET /api/bench` and
`GET /api/bench/jobs?state=queued,running`; every 60 s `GET /api/bench/preflight` and the last done overview Screenshot
job of each headset (its PNG as a `blob:`); a job the page follows is asked about every 2 s, only while the tab is shown. A
relay restart (`cpu.up` lower) is said while no headset is heard again. When the relay stops answering, every age on the
cards counts on from the last good read, and after 30 s the cards are marked and their buttons off until it answers again.

One card a headset, by the helper's name (a page joined by its `hs`, or by a helper asking as adb beside it): bench mode in
words (*ready for jobs*, *waiting for the headset view*, *running a job*; with no page listed, *off (switched off from the
overview): its helper keeps the bench page closed until Bench mode on is pressed* while the helper sends `held` and was heard
within 30 s (HO review: a helper gone quiet holds nothing any more), its source the helper and its ask's age, else *not in
bench mode*; a page listed always wins over the helper's word. HO fix 2: a held helper that asks as `adb` (its hold kept
without the page's id) reads *... keeps the bench page closed and has not read the page's id, so Bench mode on cannot reach
it*, its Bench mode on greyed (*its helper has not read the page's id yet*), and the card's note says how to open the page
on the computer the helper runs on: `node tools/bench/adb/adb.mjs open --serial <its address>`, `fleet list` showing the
address; that note only with no page listed, HO fix 2's review round, 41.5), when it ends (the clock time on the viewer's
clock and the time left, from the page's `endsIn` less its hello's age, so neither device's clock matters; a warning within
the hour), the session, the release (*an older shell* when the site serves a newer one), the battery (the page's report,
else the helper's `bat`), the volume (`vol`, `mute`, else the day's settings with when they were checked), depth sensing
(the page's `depth`, its `ago` in ms plus the hello's age; *unknown* when the page was last heard over 15 s ago; never
*yes* from the model alone; a Quest 2 reads *none (Quest 2)* whatever its page says), heat, Wi-Fi, free storage, the app in
front, whether it counts as worn, the helper, the jobs queued and running. Each row says its source and its age: *page*
(the hello's age), *helper* (`care.at` plus `look`; the battery's own `blook` and the volume's `vlook` where sent; bench mode
from `held`, `care.at` alone), the
day's settings (their time) or *relay*. A Quest 2 card carries *not officially supported* as a plain chip, and neither
warning colours nor fault words (*weak*, *low*, *HOT*): its readings are notes (the owner, 8 December 2026). A card not
heard for ten minutes is greyed with *not heard since*, its buttons gone. After a job is asked the card's buttons wait
10 s (the relay's gap, 41.3), saying so.

**41.2 The owner's mark and care.** `node tools/bench/adb/adb.mjs fleet mark <name> owner|none` sets or removes `owner:
true` on that headset's fleet record in adb.json; its `watch --name <name>` then sends `own=1` (39.4) and the card says
*The owner's headset*, and every action asks first with the owner's warning. The new readings are 39.4's `bat`, `chg`,
`vol`, `mute`, `look`, `blook`, `vlook`, `own`, `dev`, `held` and 5.5's `until`, `endsIn` and `depth`. The relay checks the report's
`until`, `endsIn` (numbers) and `depth` (`s` one of `granted`, `none`, `less`, `noar`; a whole `n`, the depth frames with a
valid view; `ago` in ms) and leaves out anything else in them (`parseHello`); the rest of a report is the page's word, shown
by the overview as text only.

**41.3 Overview jobs.** A job posted with `from: 'overview'` (`relay/bench.mjs` `overviewError`, `OVERVIEW_STEPS`): fields
`v, label, to, need, hs, ttl, limit, from, why, steps` only; `hs` required (eight letters and digits); `ttl` 60 (the
default), `limit` at most 120 (the default), `need` `any`; exactly one step: to the helper `devshot` (one screenshot),
`open` or `preflight` (read only: `fix` never true, no `name`: the helper writes its own row), to the page `renew`, `benchoff` or `reload`. Never a script, an
overlay, A/B, preflight's fixes or any other step, so a password typed on a tablet runs nothing but these. The relay
(`relay/api/bench.mjs`): 404 for a headset nobody has heard from in ten minutes (a page job: no page with that `hs` listed; a
helper's step: no helper asking with that `hs`), at once rather than after its minute; 409 while a job runs on that headset that is not the overview's (the error names it, `job`), 409
while another overview job of that headset waits or runs (one at a time), 429 with `Retry-After` within 10 s of the last
overview job asked for that headset (`OVERVIEW_GAP`, in memory, the headset asked longest ago forgotten first once it holds
more than four times the headsets kept). Queued jobs never block it, and an overview job goes
first in line (order: overview, the cloud's, the automatic ones). The log says *(overview)*, never a step or the password.

**41.4 Renew and off.** The page's `renew` step (`bench.js`) sets bench mode's end twelve hours from now (`HOURS`) and keeps
it in `benchOn` as a switch-on does, no reload, refused when bench mode is off. `benchoff` must be a job's last step (the
relay refuses it elsewhere, and in an automatic plan); the page posts the job's result first, then switches bench mode off
with why *switched off from the overview* (kept in `B.why` while off, unlike other switch-offs) and says hello at once,
so the next `GET /api/bench` reads phase *off*, the why and `until: 0`. Such a page asks for nothing more: `bench.mjs` does not count a page
whose row reads phase *off* as listening, so a job without `--hs` is not refused for it while its row stays listed (up to
ten minutes); a job with `--hs` naming such a page says *bench mode is off on <id>* and how to put it on again. The page's
loop sends no second hello after a benchoff job's own last one.

**41.5 The helper.** `devshot` and `open` are refused while a job runs on the headset: the helper's own word (another of its
jobs, or the page ran one within 15 s) or the relay's running list for the job's `hs`. A relay that cannot answer does not
block a screenshot (it only reads) but does block an `open` (*the relay could not say whether a job runs on this headset*),
as preflight's own check does: *a job runs on this headset (job <id>): no screenshot now* / *bench mode is not opened again now, try again
when it has ended*.

Each refusal names the job wherever the helper knows it (HO fix, 10 December 2026: on q2s a cloud screenshot during the
automatic long run was refused with no job named, while the relay's own 409 named it). The page's job by the id its state
gives (`job.id`, read every 2 s, kept beside the time it was seen; HO review: the id goes once the page shows no job, so a
refusal in the 15 s after names the relay's running job or none, never one that has ended; a job never refuses itself);
another of the helper's own running jobs by its id (the helper keeps their ids, not only a count; it takes one adb job at a
time, so this is a guard); else the relay's running list, asked within 8 s as before. A job the helper knows
runs but cannot name is refused all the same, without the id: a screenshot too, even when the relay cannot say. Preflight's
refusal has the same shape: *a measuring job runs on this headset (job <id>): preflight waits until it has ended (send it
again then)*.

When the page reads phase *off* with why *switched off from the overview*, `watch` holds its reopen (the bench address
opened again after two minutes without a page, `REOPEN_MS`, `BENCH_ADB_REOPEN_MS` for tests) until an `open` job (from the
overview or the cloud) or bench mode on again by hand. A person who took the headset off the bench is not put back. While
it holds, `watch` sends `held=1` with each ask (39.4). The page, silent, leaves the relay's list after ten minutes; the
overview then still says *off (switched off from the overview)* from the helper's word (41.1), and offers Bench mode on.
The hold is kept in `adb.json` too (HO review, 10 December 2026): `held`, `{ key: { at: when it began, ms, hs: the page's id
} }` (HO fix 2; the older `{ key: ms }` is still read, as a hold without a page's id, `holdOf`), the key `name:<name>`
for a helper with `--name`, else `hw:<serial number>` (a phone's helper without a name keeps none). The file is read again
just before each change and never written over when it does not read, as every writer of it does; `saveCfg` and
`forgetCfg` keep `held` as they keep `fleet`. A helper started afresh (by hand, or `fleet watch` starting one that ended)
with a hold kept says so (*... is kept from before this helper started: it opens the bench page again only when asked
(open).*), opens nothing at its start (even when it cannot look for the page) nor after two minutes without a page, and
sends `held=1` from its first ask. An `open` job or bench mode on by hand ends it and takes it out of the file. A `--once`
helper holds and keeps the hold as `watch` does, but never sends `held=1`. EV (42.2) adds a second kind, the hold from this
computer (`by: 'laptop'`, with the address opened), which `fleet open`, the console and `fleet setup` write and the helper
takes while it runs; a bench page found on ends only an overview hold, and no Enter is pressed while a laptop hold stands.
Known gap, accepted: the hold is armed only when
the helper's look at the page (every 2 s) reads the *off* with its why, so a page closed or reloaded before that look is
opened again after two minutes, as before HO. Press *Bench mode off* and leave the page open for a few seconds.

HO fix 2 (10 December 2026, the real test on q3u at 08:08 to 08:38 UTC). After Bench mode off from the overview the owner
restarted `fleet watch`, first with the bench tab open, then with it closed. The restarted helper opened nothing, as meant,
but with no page to read it asked as `adb` (a named helper never takes a page's id from the relay's list), the page's entry
left the relay's list 600 s after the off, and nothing could switch q3u on again remotely: the overview greyed Bench mode on
(*has not read the page's id yet*), `bench.mjs send open --to adb --hs q3u` was refused by the tool with the old hint (*the
helper opens the bench page by itself*), a job by the page's id was never taken (it expired after 900 s), and the relay
rightly refuses `hs` `adb` for a job (an empty `hs` would reach any helper; left as it is). The owner opened the page by hand
with `adb.mjs open --serial <address>`. Before the saved hold an old helper reopened the page at its start, so the gap could
not arise. Now:

- The hold is saved with the page's id (`{ at, hs }`): the helper reads it every 2 s from the page, so it knows it when the
  hold is armed. It ends with the hold.
- A helper started with a saved hold that names a page's id, and no bench page found at its start, asks the relay as that
  id, with its name and `held=1` (*No bench page found: asking for jobs as its page's id <id>, saved with the hold ...*), as
  it would beside its page. The overview's Bench mode on and `bench.mjs send open --to adb --hs <name or id>` reach it; an
  `open` job opens the bench address and ends the hold, as before; a screenshot or a read-only preflight needs no page and
  works too. The relay needed no change: an overview job to the helper needs a helper asking with that `hs` within ten
  minutes, not a page (41.3), and its jobs go to the ask whose `hs` is theirs.
- A page found later gives its own id, as before: one with another id (Quest Browser's storage wiped, say) is asked as from
  then on; a hold that goes on (the page off) follows it into `adb.json`, its start kept, and bench mode on there ends it.
- A hold saved without a page's id (the older form) still asks as `adb`, and the helper says how to open the page by hand
  (`adb.mjs open --serial <its address>`). The cloud's tool says the same for a named helper that asks as `adb` while it
  sends `held` (`--hs <name>`, exit 3: *its helper keeps the bench page closed since bench mode was switched off from the
  overview (held) ...*), never that the helper opens the page by itself; `status` says *held* in the adb column and, in the
  helpers' line, how each held helper's page is opened (*send open --to adb --hs <name>, or the overview's Bench mode on*,
  or the open on the owner's computer for one asking as `adb`), and *(no page of that id listed)* beside an id the relay no
  longer lists.

HO fix 2's review round (10 December 2026):

- An id learned while the hold lasts is saved with it wherever it comes from: from the page (each look, as above) and, for a
  helper without a name, from the relay's list (*the one headset the relay hears from*, `hsFromRelay`, asked every 30 s),
  so a helper started again with the page closed asks as it.
- A hold saved without a page's id (the older form), no page found: a named helper looks once, before its first ask, at the
  relay's list of helpers for the id it asked as before it started again (`hsOfName`: the relay keeps one entry a name for
  ten minutes, and this helper's own first ask drops it), takes it and saves it with the hold (*No bench page found, and the
  hold was kept without its page's id: the relay last heard this helper (<name>) as the page <id> ...*); one without a name
  takes the one headset the relay hears from, as above. Only when neither gives an id does it ask as `adb` and say how to
  open the page by hand.
- A page found off for another reason while the hold lasts (no why: switched off by hand, or reloaded, since `bench.js`
  forgets the overview's word on a reload) keeps the hold, said once (*The bench page is off, but not by the overview
  (switched off by hand, or reloaded, which forgets the overview's word): the hold goes on until an open job or bench mode
  on.*). A page reloaded after Bench mode off from the overview reads just so, and ending the hold there would let the
  helper open bench mode again two minutes after the tab is closed, which the hold is for; a switch-off by hand asks for no
  bench mode either. Only an `open` job or bench mode on ends it.
- One limit for *held*: the cloud's tool counts a helper's `held` only while it was heard within 30 s (`HELD_AGO`, the
  overview's `SEEN_OK`), so `status` (the adb column, the helpers' line), `--hs` and the overview say held of the same
  helpers (before, the tool said it for a minute). `--hs <name>` of a helper asking as `adb` and not heard for over 30 s
  says it may have stopped or lost the relay (*... was last heard <n> s ago: it may have stopped or lost the relay*, with
  `fleet list`, `fleet watch` and the open by hand), never that it holds or opens the page by itself.
- The overview's note on how to open the page by hand shows only with no page listed: a helper asking as `adb` beside a
  listed page (matched to it when the relay lists that page alone) reads the page's id within seconds, and the hold
  follows that id; the card keeps the older note (*has not read the page's id yet*) and the page's own *off*.

The volume is read every five minutes and never while a job runs; the battery is read once a minute even during a job (a
`dumpsys battery` is cheap, and a measuring job's statistics carry it, `withBattery`), and a reading over five minutes old
(the reads failed since) is not sent. On an Android 10 Quest 2 the volume comes from the older `media volume` form; where
neither form answers no volume is sent.

**41.6 Tests.** `node tools/bench/test-overview.mjs [--shots <dir>]` (51 checks): a local relay with `--bench` and pretend
pages and helpers (a Quest 3 page with its helper, a Quest 2 page with its helper, a Quest 2 helper alone, the owner's
Quest 3 helper that goes quiet), the page in headless Chromium at 1280x800 and 820x1180: the head line, a wrong password,
the cards and their facts, the Quest 2 unflagged, the owner's mark, a card greyed, each button's job (one step, `ttl` 60,
`hs`), the confirmations, the relay's refusals (403, 409, 429), each row's source and age, the end with the time left, the
buttons waiting 10 s after a job, a Quest 2's depth and plain numbers, a relay that stops answering (ages counting on, the
buttons off, back when it answers), a page no longer listed whose helper sends `held` (off, switched off from the overview,
from the helper, Bench mode on offered), the same with the helper last heard 45 s ago (not in bench mode) and without `held`
(not in bench mode), HO fix 2: the same helper with `held` asking as `adb` (the page kept closed said, the note with `adb.mjs
open --serial <its address>`, Bench mode on greyed saying why) and then as the page's id again (Bench mode on offered,
pressed, its `open` job taken by the helper by that id, the card on again; HO fix 2's review round: the same helper asking as
`adb` beside its page listed and matched to it, the page's *off* and the older note, no open by hand), a Quest 2 helper
alone with `held` whose page never said hello, so the relay lists no page of its id at all (its card, by the helper's name,
reads off and offers Bench mode on, and the `open` job is taken by the helper by that id), a reload after 31 idle minutes, Remember, the 30 idle minutes, Forget, a relay without
a bench, the console clean, the log without the password. `node relay/test.mjs --bench`: the page's head line, care's new
fields (`blook`, `vlook`; `held` listed as true, absent when not sent or not 1, kept through the same ask's long poll, ended by
a new ask without it), every overview refusal (a headset nobody heard from, a preflight `name`), the order; its overview
step already has a helper's job taken by a helper that alone asks with that `hs`, no page of it listed (HO fix 2 left the
relay as it was). `node tools/bench/test-tool.mjs` (HO fix 2, its last step): a named helper sending `held` while it asks as
`adb` (`--hs <name>` exit 3, the page kept closed and the open on the owner's computer said, never *opens the bench page by
itself*), `status`'s helpers' line for it and for one asking as an id no page of which is listed (*(no page of that id
listed)*, *held*, how its page is opened), *(held)* in the adb column, `send open --to adb --hs <name>` posted to that id;
HO fix 2's review round: 31 s later, the helper asking as `adb` not heard since (`--hs <name>` exit 3, *it may have stopped
or lost the relay*, nothing said of a hold), no helper said *held* in `status`. `node
tools/bench/test.mjs --only overview` (10): renew and benchoff on a real page, depth's four states from a stand-in
`HOST.occlusion` that is only read. `node tools/bench/adb/test.mjs --only open,care,fleet,systrace`: refusals while a job runs, each naming the job (the
relay's list; the page's job though the relay cannot say; the relay's list for a page job with no readable id; refused
without a name when neither knows it; preflight the same; the page's job just ended, refused without its id; `localJob`, a
job never refusing itself), the held reopen (and the
reopen as before; `held=1` with each ask while held, none after bench mode on by hand or an open job), the hold kept in
`adb.json` (`holdKey`, `holdKept`; kept while held, gone after an open job), a `--once` helper holding without `held=1`, a
helper started again with the hold kept and the page gone (nothing opened at its start or after the wait, `held=1` from its
first ask, an open job ending it), HO fix 2: the hold saved with its page's id (`holdOf`: `{ at, hs }`, the number-only
form read as a hold without one, an id not a page's dropped), and a named helper (`--name`, as `fleet watch` runs it, the
stand-in relay as strict as the real one about `hs`): saved with the page's id; started again with the page closed, every
ask as that id with its name and `held=1`, nothing opened, an `open` job for that id taken, the address opened, the hold
gone from `adb.json`; a page found with another id asked as, the saved hold following it with its start kept, bench mode on
there ending it; the number-only form asking as `adb` with `held=1`, the open by hand said, an `open` job for no headset in
particular ending it; HO fix 2's review round: started again after the hold followed the other id, the page closed, every ask
as the new id; that page found off with no reason (as by hand, or reloaded), the hold going on, said, `held=1` with every
ask, bench mode on there ending it; the number-only form with the relay listing the helper's name beside an id (another
name's entry and its own as `adb` beside it), that id taken and saved with the hold, an overview `open` job for it taken; a
helper without a name, the number-only form, no headset heard at its start (asking as `adb`, said), then the relay hearing
from one: its id taken and saved with the hold, its start kept, every ask as it; `careQuery`'s readings and ages, `devWord`, `own=1`, `fleet mark`, no volume read during a job, the Android 10 volume
form and none at all.

Untested until tried: the page on a real tablet and laptop, every button against a real headset, the readings from a real
Quest's adb, depth in real AR on q3x and q3u, Meta's screen capture on a Quest 2, the held reopen on a real helper (tried on
q3u on 10 December 2026: the gap HO fix 2 closes; the fix and its review round untested on a real headset until tried
there).

## 42. The event's laptop tools for the headset fleet (EV, 10 December 2026)

The owner, 10 December 2026, for the event on 14 December: "for the event i think what would be helpful is if i can open a
url in ar from adb on all of the devices, since we will show this app but might show wwiznet too. it would also be great if
we had some one stop thing that we can run on the laptop in the room where we can once plug in new devices, it asks for an
identifier and then it adds them to the wireless adb fleet"; then "do the live table and give me the option to switch
webpages into ar from there too if possible so that i can switch single headsets". Their choices: the venue's Wi-Fi joined
in setup, a morning check, mirroring one headset (scrcpy), and for wwiznet any button saying AR, `--press '<text>'` naming
another (wwiznet's address is not known yet: the console takes a typed one). Tools only (`tools/bench/adb/fleet.mjs`,
`console.mjs`, `console/`, `adb.mjs`'s hold and lock, the stand-ins); no shell, relay or package change. The runbook:
`docs/event-runbook.md`, "The headsets from the laptop"; the owner's five-minute check: `docs/event-fleet-check.md`.
**Untested on any real headset when written**: every step below is tested against the stand-in adb, the stand-in scrcpy
and stand-in pages only (`tools/bench/adb/test.mjs`, rounds `fleetopen`, `hold`, `setup`, `ready`, `mirror`, `console`,
`console2`, `rooms`, `cfglock`, `arfind`, `tty`, `password`, `relaypw`, `pwfile`, `kit`). The review's fix round (42.8) changed what is marked *(review)* below.
The relay's password from this computer (`fleet password`, `setup --relay-password`, the console's Relay password) is 42.11;
the passwords file, the venue Wi-Fi and the relay's password written once on the laptop and read by setup, password, the
console, ready and preflight, is 42.13, its review 42.14; the event kit (one line on the laptop, then the console in the
browser, with Start a room and End of day) is 42.15.

**42.1 `fleet open`.** `fleet open <url> <name ...>|all [--ar] [--press '<text>'] [--room <XYZ> [--defaults]] [--fresh]
[--force] [--no-awake] [--yes] [--stagger <s>] [--json]`, and `fleet open --bench <name ...>|all`. The address: http or https, no double quote, space,
backslash, backtick, control character or bidi control, at most 2,000 characters; a `'` or a `$`, which a real address may
hold, is taken and reaches the page as it is (`am start` gets the address sh-quoted whole, `shq`) *(look, sec-12)*; `--press`:
1 to 60 printable characters. Two or more headsets (or `all`) ask first on a terminal, after a line each saying what it shows now (*Open <url>
in AR on q3a, q3b? Whatever they show now is replaced [y/N]*), and are refused in a script without `--yes` (*Nothing was
opened*); *(EV look, owners-day ow-7)* `all` (or no names) leaves a headset marked as the owner's (41, `fleet mark`) out
unless it is named beside it, said (*q3u is marked as the owner's headset: left out (name it with all to include it: fleet
open ... all q3u)*); the same for `prox`, `realign` and `ready --fix`, and the console's **All** ticks every row but the
owner's (said in the status line). One headset after another, `--stagger` seconds apart (default 2, 0 to 30), so a venue's Wi-Fi does
not take every page's load at once. Per headset (`openOn`, the console's own too):

1. The guard: the tab the wearer sees (`shownTab`: one tab as it is; of several the focused one, `EXPR_VIS`, else a visible
   one, else one of `--site`); a bench page running a job (`EXPR_LU`'s phase *busy*) is skipped unless `--force` (the job
   is lost).
2. The hold (42.2), written before anything opens.
3. With `--ar` (unless `--no-awake`): the headset woken (`KEYCODE_WAKEUP` when `dumpsys power` reads it asleep) and the
   proximity override held (`prox_close`), as the helper does at its start.
4. Opened: `--fresh`: `am force-stop com.oculus.browser`, 1 s, `am start -a android.intent.action.VIEW -d '<url>'
   com.oculus.browser`; else in the tab shown, in place (`Page.navigate`; no `loaderId`, an address differing only after the
   `#`: `Page.reload`, once the page's own `location.href` reads the new address, up to 3 s: four sent at once otherwise
   reloaded the address before, *(EV rooms)*), a `beforeunload` question answered yes only while this open's own navigate or reload waits on it,
   and said (*the page asked before being left (unsaved changes on the headset?): answered yes*) *(look, pw-8)*; one the press
   or the page itself causes, and any other box, said and never answered; a throw from adb's start (a character it cannot pass)
   is a failed open, its holds put back *(look, sec-3)*; else
   (Quest Browser closed or no page) `am start`, a new tab. Before an in-place open with `--ar` the AR hook is set for the new
   document (`Page.addScriptToEvaluateOnNewDocument`, the critique's objection 4).
5. The page waited for, up to 45 s (its address the one asked for, after 10 s its origin alone: a redirect; `readyState`
   complete and its load event); Quest Browser's error page or a navigate error: *the address did not load*, a certificate
   named as such. *(EV look, the owner's five-minute check of 10 December: on a bench headset the test site came back as the
   bench page, whose bar covered Enter AR, FAILED three times; hold-lock hold-2, owners-day ow-2)* An open of this app that is
   not the bench page says `bench=off` in its `#` (`benchOff`; not on the event site, where bench mode never runs, and not
   when the address says `bench=off` itself): bench mode off at this load, no bar, the room joined; once the page is up
   the bench mode kept in its storage for this site is forgotten (`EXPR_BENCHFORGET`, what the page's own switch-off does),
   said (*bench mode was kept on this headset for this site (from the bench): off at this load and forgotten, so a reload
   keeps it off (Bench page puts it back)*); a page that did not take the word (an older release) is said, its bar named.
   The app's `HOST` is a `const` at the top of `index.html`, no property of `window`: `EXPR_LU`, Re-align and the rest read
   it as `typeof HOST` first (`HOST_JS`; before, they saw nothing on a headset). The bench page is `--bench-site`'s (the test
   site by default), never `--site`'s *(owners-day ow-1)*; `--site` and `--bench-site` are checked as any address
   *(console-lockdown sec-4)*. *(review of the second fix round)* The bench words as the page reads them (`benchWord`; bench.js
   and `index.html`: any `bench` word but `bench=off` turns bench mode on): `bench=on`, `bench=1` and a bare `bench` are the
   bench page (`isBenchAddr`; the console's Open, Room box and Reopen, and the tab the line-up reads, `roomFirst`, alike); an
   address of this app opened as the app with one of them (a room's address, `fleet open <url>` as passed on) has it replaced
   by `bench=off` (`benchOff`).
6. With `--ar`: already in a session (this app by `EXPR_LU`, another page by the hook) is said and left; else the button
   (`FIND_AR`, up to 20 s for a page that draws it late), pressed by `pressPoint` and three `Input.dispatchMouseEvent`s (a real
   input event) unless something else is on top at its centre *(review)*, and the session seen within 15 s: this app by
   `EXPR_LU` (its room line), another page by the hook's record
   (`EXPR_XRSEEN`: asked, on, refused with its error, ended; the session's `visibilityState`: *in AR, but hidden: the
   proximity override is not held*). No button to press says why: the bench page's bar over it (*Enter AR is under the bench
   bar: the page is in bench mode ...*), this app's Enter AR still hidden (*the shell shows it only once the headset's
   browser says it offers AR here*), under More, or no WebXR. An immersive-vr session is *in VR, not AR* (exit 4) unless `--press` named its button.
   *(EV look, ar-press pw-9)* A refusal for want of a person's gesture (`SecurityError` or `NotAllowedError`) is tried once
   more before it is said: the element picked clicked by a script that DevTools runs as a person's gesture
   (`Runtime.evaluate` with `userGesture`, `EXPR_PICKCLICK`), said (*refused (...): pressed once more, as a person's
   gesture*), the earlier refusal then left aside; a second refusal says *(..., a second press too)*; *(review of the second
   fix round)* a second press that asks for nothing new within 12 s says so (*the page asked for immersive-ar and was refused
   (SecurityError ...); pressed once more as a person's gesture, it asked for nothing new in 12 s: the press did not count as a
   person's. Press it on the headset, or try again.*), before the endings for a question on the headset or a button that asks
   for no session (stand-in `xr=denyonly`). Whether a Quest counts
   either press, a device shows. Another site's session is said as the page's own record (*in AR (as the page's own record
   says; fleet shot <name> shows it for sure)*: console-lockdown sec-11). *(owners-day ow-4)* The proximity override held
   by the open is said once at the end (*The proximity override is held on q3a, q3b: they stay awake when put down
   (battery, heat) until a restart or fleet prox off all (the end of the day).*), by `fleet open` and the console alike.
   Just before the press the same hit test runs once more on the element picked (`FIND_AR` with `check`, the element kept
   under `Symbol.for('fleet.pick')`): gone, moved or covered since, nothing is pressed *(look, pw-6)*. A press whose button
   leaves the page (a form, an address set by its script, a link around it) is seen (`Page.frameNavigated` of the main frame)
   and said, the row naming where the headset is now: *the press left the page: it shows <host/path> now, not an AR start*
   (exit 4) *(look, pw-3)*; only a navigation seen is a leave. *(review of the second fix round, device-only)* DevTools'
   connection closing after the press with no navigation seen (a browser may drop it as a session starts) is no leave: the
   page is looked for again by its address (twice at most), attached again and read on (*DevTools lost the page after the
   press; found it again (<host/path>) and read on.*); not found, *DevTools lost the page after the press and did not find
   it again[: the headset shows <host/path> now]: whether it is in AR is not known ... Look (fleet shot <name>).* (exit 4).
   Whether a Quest drops it at all, only a device shows (the test drops the stand-in's DevTools connection by hand, `&slowxr`).

The button (`FIND_AR`, objection 3; the owner's rule "any button saying AR", never a link, rewritten by the look of 10
December, 42.9). **What is pressed:**

- **Buttons only**: `button`, `[role=button]`, `input` button or submit, three.js's `#ARButton`, A-Frame's
  `.a-enter-ar-button`, in the page and in its open shadow roots (a web component's own button; its hit test looks through
  the shadow root too). Shown: displayed, visible, at least 1 px, not disabled (a disabled fieldset too), not
  `aria-disabled`, no `inert` or `aria-hidden` on it or around it, and the opacities of it and every box around it together
  above 5 % (a faded-out menu kept in the page is not shown) *(look, pw-5)*.
- In this order: this app's `#xrgo` (when it says AR) or `#btnAR`; then `#ARButton`; then by its words, normalised (its
  text, else `aria-label`, `title` or `value`, leading signs dropped):
  1. *enter*, *start*, *launch*, *view in*, *open in*, *try (in)*, *go to* or *switch to* followed by *AR*, *MR*, *mixed
     reality*, *augmented reality* or *passthrough*, at most with *mode*, *session*, *experience*, *view* or *now* and signs
     after them (anchored at the end *(review)*: *Enter AR*, *START AR*, *View in AR mode*, *Enter MR*);
  2. the whole text **AR** in capitals (or *mixed reality*, *augmented reality* or *passthrough* alone), unless it is a
     language switch (below);
  3. *(look, ow-5)* when neither is there, **the one** button of at most five words with **AR** or **MR** in capitals as a
     word, or *mixed reality*, *augmented reality* or *passthrough*, in it (*AR View*, *Show in AR*, *See it in AR*, *Enter
     immersive AR*); two or more such buttons: none pressed, both listed; never one that takes something away or turns it
     off (below);

  then A-Frame's button; ties by document order.
- With `--press '<text>'`, tried instead and alone: the whole text equal (any case), else the words that begin it followed
  by a sign or the end of a word, the rest saying no stop or help word (so `--press AR` never presses *AR tutorial* or *AR
  off*, nor a take-away word: *AR reset*) *(look, pw-4)*; buttons before a language switch before links, over both groups:
  the rank first, then the words equal before leading, then document order (*(review of the second fix round)*: a link *AR*
  never wins over a button *AR experience*) *(look, pw-4)*.

**What is never pressed:**

- A **link**: an `a[href]`, or anything inside one (a `<button>` or `role=button` wrapped in `<a href>`: its press would
  follow the link) *(look, pw-1)*. Only when `--press` names it, and only when it stays in the page (the same address but for
  its `#`, or `javascript:`); a link to another page is refused, its address said **as data in quotes, never inside a command
  to copy** (*"Enter AR" is a link to another page ("https://..."): not pressed ... open its address as you would any other,
  after checking it*) *(look, sec-1)*.
- A button whose words say *stop*, *exit*, *leave*, *end*, *quit*, *close*, *off* or *not supported* (or unsupported, not
  available, not allowed); in rule 3 also one with a help, learning, shopping or settings word (*learn*, *about*, *tutorial*,
  *guide*, *help*, *info*, *how*, *what*, *why*, *faq*, *filters*, *glasses*, *shop*, *buy*, *store*, *price*, *more*, *read*,
  *watch*, *video*, *settings*, *language*, *disable*): so *Learn about AR*, *Try AR filters*, *Start AR tutorial*, *Go to AR
  glasses shop*, *AR off* are only listed under *Also saw*. *(review of the second fix round)* In every rule, and after a
  `--press` match, a word that takes something away or turns it off (`NOPE`: *cancel*, *hide*, *remove*, *reset*, *delete*,
  *dismiss*, *clear*, *undo*, *disable(d)*, *deactivate*, *unload*, *uninstall*, *turn off*, *switch off*, *share*,
  *download*, *report*): a lone *Remove AR*, *Cancel AR* or *Delete AR model* is never pressed. Kept apart from the stop words,
  which also tell a page now in AR by its stop button.
- A **language switch** saying a bare *AR* (Arabic) *(look, pw-2)*: `lang` or `hreflang` on it or on a box within three
  levels around it; an `id`, `class` or `aria-label` around it saying *lang*, *locale*, *i18n* or *translat*; or another button
  or link beside it (within two levels) whose words are a language code (*EN*, *DE*, *fr-CH* ...) or a language's own name
  (*English*, *Deutsch*, *Français* ...). Listed as *AR (a language switch)*; `--press AR` still presses it when it is the only
  *AR*. A bare lower-case *ar* is never rule 2.
- Anything in a **frame** (`iframe`): its buttons are not looked at; when nothing is found the frames' addresses (origin and
  path) are said as data, so the owner can open that address itself *(look, pw-7)*. Nothing drawn in a canvas.

The hit test *(review)*: after scrolling it into view, the element on top at the button's centre (`elementFromPoint`, then
through open shadow roots) must be the button or inside it, or a box around the button that is not the page itself (a button
that lets the press through to its own wrapper, `pointer-events: none` on it) *(look, pw-6)*; anything else on top (a cookie
banner, a consent box, a sticky header, a link) would take the press, so nothing is pressed, looked at again for the 20 s,
then *The button "START AR" is covered by a "Accept cookies" at its centre (a banner or a box over it would take the press):
nothing pressed* (exit 4). Up to three others that mention AR, VR or XR are listed after the press (*Also saw ...*, *(a
link)*, *(a language switch)*). No button: exit 4, nothing pressed, with the words looked for and `fleet shot <name>`. A page's
own words in any line (its title, a button's words, a box's message, an error) have control characters and bidi controls
replaced by `?` (`clean`) *(look, sec-2)*.

The hook (`EXPR_XRHOOK`, `xrHook`): an accessor on `XRSystem.prototype.requestSession` (and on `navigator.xr` when it has
its own), so a page's own replacement of it is wrapped too; it records under `window[Symbol.for('fleet.xr')]` the calls, the
mode, the state, the time, the session's `visibilityState`, an error's name, and whether it was set before the page's own
scripts (`early`) and when it was set (`since`; `EXPR_XRSEEN` gives `hookedAgo` by the headset's own clock *(review)*). Set on a
new document through DevTools (`Page.enable` first: without it Chromium keeps the script but runs it in no new document, which
the review's test found in the console), and by `Runtime.evaluate` after load (a session started before that is not seen:
the console says *none, watched since hh:mm*). It changes nothing the page does.

**Rooms** *(EV rooms, the owner, 10 December 2026: "actually we should also put all headsets into a room, so lets also add
that, or could be done by giving an url?")*: both. `--room XYZ` takes three letters, any case, upper-cased as shared.js takes
a room's code (`roomCode`, `/^[A-Z]{3}$/`, else *A room code is three letters, A to Z (such as ABC): "XY1" is not one.*), and
`roomAddr` puts `s=XYZ` first in the address's `#`, keeps its other words in their order (`relay=...`, `dev=on` ...) and drops
an older `s=` or `fresh`; `--defaults` adds `fresh` (shared.js, v328: each headset's settings back to the defaults once, as it
joins that room; not `--fresh`, which force-stops Quest Browser). *(review of the second fix round)* shared.js reads `fresh`
at every load of the page, so once the join is seen fleet open takes it out of the tab's address (`EXPR_FRESHDROP`,
`history.replaceState`), said (*its settings went back to the defaults as it joined; &fresh taken out of its address now, so
a reload does not do it again.*): a later reload (Reload, a new release, a service-worker reload) never resets again. The app
itself also writes the room's own address at the join (`HOST.setUrl` with the room's `#s=XYZ...`, which carries no `fresh`);
the stand-in page does not, so the test sees fleet open's own. Only for this app's addresses (`ourApp`: the event site,
the test site, `--site`, `--bench-site`): another site is refused (*A room is for this app's addresses (...): <host/path> is
another site, whose rooms these tools do not know. Nothing was opened.*), as are the bench page (bench mode holds the
address's room back) and `--defaults` without a room. An address of this app that names `s=XYZ` itself is checked the same
way without `--room`. Every headset ends on the same address, `#s=XYZ` (with `&relay=...` when the address names the room's
relay), so a reload stays in the room. These tools make no room: it must exist first (started on one device, Shared, Start a
room; a headset that kept a copy of it brings it back by itself, shared.js `revive`). A page that is not this app's (a
redirect, another site's error page) is said at once, before the AR step (*not this app's page (<host/path> "<title>"): no
room joined, nothing pressed.*, exit 4) *(review of the second fix round)*. After the page is up and before AR,
up to 15 s, `EXPR_LU` (now with `end`, the room's `endWhy`, and `last`, `joins().code`): in room XYZ, said when it joined
only then (*in room XYZ (connected)*); else, each exit 4 and nothing pressed: the relay's password asked for (*waits for the
relay's password before it joins room XYZ: enter it once on the headset (its box may cover Enter AR)*); bench mode on (*bench
mode holds room XYZ back*); another room (*in room ABC, not XYZ*); the relay's *no such room* (4004 on a first join:
shared.js leaves it, `endWhy` *no room*: *there is no room XYZ on its relay (the relay said no such room; the page left it): a
room must exist first. Start it on one device (Shared, Start a room) and use its code, then open again.*); none after 15 s,
with its connection. The question on a terminal adds *, into room XYZ* (and *each one's settings back to the defaults as it
joins*; the console's says *once, as it joins; a reload later does not do it again*); the table a column *room XYZ* (*yes*, *NO*, *NO (ABC)*), then *In room XYZ: <names>. Each ends on the address
#s=XYZ (and its relay, if one is named): a reload stays in the room.*; `--json` a row's `room`. Leaving the room: the bench
page (`--bench`, the console's **Bench page**), or an open of an address without one. Round `rooms`: the stand-in page's
room `NOR` is the relay's no such room, `#needpw` its password.

The table after: `| name | opened | page | AR | note |` (with `--room`, `| room XYZ |` before the note), then *Held from this computer: <names> (...)* naming every headset a
hold stands on after it, failed ones too *(review)*; `--json` the rows alone on stdout (`{ name, opened, url, title, xr,
pressed, confirmed, hidden, held, prox, room, why, code }`), every step line on stderr. The lines name an address by its host and path
only (`shortUrl`: a query or `#` may carry a room or a token) *(review)*; am's own first line stands for Node's *Command
failed: <the whole command>*. Exit 0, 4 one not opened, loaded or entered, 3 one not
reached, 1 the address or `adb.json`. `fleet reopen <name> <room link>` is now `openOn` with `--fresh`, `--ar`, `--force` and
no wake, its lines unchanged; it writes the hold too. `fleet prox on|off [<name ...>|all]`: the proximity override held
(`prox_close`) or given back (`automation_disable`), each read back.

**42.2 The hold from this computer.** A page opened from the laptop must not be taken back by the bench helpers (`fleet
watch`), which reopen the bench page after two minutes without one (36.1) and press its Enter. `openOn` writes a hold to
`adb.json`'s `held` before it opens (`saveHeld`): `{ at, hs: the bench page's id when one was open, by: 'laptop', url: the
address's origin and path, at most 200 characters, never its query or `#` }`, under both `name:<name>` and `hw:<serial>`
(a helper with or without `--name` finds it). `holdOf` reads `{ at, hs, by, url }` (the older forms as overview holds, 41.5).
`saveHeld` returns the holds it found; an open that fails before anything was opened (Quest Browser not stopped, the address
not taken by `am start`, DevTools refused on the tab kept) puts them back as they were (`holdBack`) *(review)*: the helpers look
after the headset as before. A hold has no age limit (an expiry could hand a headset on show back to its helper mid-event):
`fleet list` says its day when it is another day's and *over 12 hours ago*, and the console's *Held* cell turns amber.
The helper (`syncHold`, at the start of each look at the page, every 2 s) takes a laptop hold written while it runs, says
once *A page was opened from this computer at HH:MM (<url>): this helper leaves the headset alone (no bench page opened, no
Enter pressed) until fleet open --bench <name>, the overview's Bench mode on, or the cloud's send open --to adb.*, sends
`held=1` with each ask (so `status` and the overview read it as held: *switched off from the overview*, an accepted
mislabel until after the event, objection 14), opens nothing after two minutes and presses no Enter (a bench page found on
ends only an overview hold, never a laptop hold). A hold gone from the file on two reads in a row is released (*The hold was
ended on this computer: this helper looks after the bench page again.*). `fleet open --bench`, an `open` job (the overview's
or the cloud's) and `fleet setup`'s next open end it.

Every writer of `adb.json` goes through `cfgUpdate` (objection 1): an exclusive lock file `adb.json.lock` (`O_EXCL`), carrying
its owner's pid and a random word; the file read again under it, changed, the lock checked to be still this process's, the
whole written to a file of the process's own and renamed over it, the lock removed only while it is still this process's; a
file that does not read is never written over. A lock older than 4 s is a writer that died: taken over by renaming it aside
(a rename only one process wins), and removed only when the lock put aside is the one judged stale (the same words and the
same file; a fresh one taken by mistake is linked back unless a newer one stands) *(review: two takers could each remove the
other's new lock)*. A lock not got in 6 s (longer than the 4 s, so a dead writer's is always taken over first) is never gone
around *(review)*: nothing is written, `cfgUpdate` returns `{ wrote: false, bad: 'locked' }` and the line says *adb.json
stayed locked by another of these tools for 6 s (adb.json.lock): left as it is, nothing written; the next change tries
again* (a fleet command: *... try again.*, exit 1). `saveCfg`, `forgetCfg`, the name a helper remembers, `holdKeep` (the
helper's hold) and fleet's `saveFleet`, `saveHeld` and `holdBack` all take it, so a hold written by `fleet open` while four
helpers rewrite their addresses is never lost (the test's `cfglock` round: nine processes at once, 240 changes, none lost).

Helpers started before this build know no laptop hold (objection 2): `fleet watch` must be stopped (Ctrl+C) and started
again after these tools are updated (the README, the runbook and `fleet watch`'s usage say so). `fleet open`, the console (at
its start and every minute: its terminal once, the page's banner and each Open's question) and `fleet setup --site` look at the
process list (`ps -A -o pid=,etime=,args=`, PowerShell's `Win32_Process` on Windows) for `adb.mjs watch` processes without
the marker `fleet watch` now starts each helper with, `--holds 2` (a helper started by `fleet watch` with `--name` and no
marker, or one by hand started before `fleet.mjs` or `adb.mjs` was last changed) *(EV look, hold-lock hold-1, hold-9,
owners-day ow-10)*; a process list that cannot be read is said too. *(review of the second fix round)* A helper of these tools
also leaves its own word as it starts, `helpers/<pid>.json` beside `adb.json` (`{ pid, at, holds: 2 }`, 0600 in a 0700
folder, removed as it stops; `adb.mjs watch`'s `helperMark`), trusted only for a process that started at most 5 s before it
was written and less than 10 minutes before (a pid used again by a later process is not); a helper with either the marker or
its word is never said, whether `fleet watch` started it or a person by hand, and whatever file a `git pull` touched since;
words left by a helper that ended without removing them, 10 minutes old and their pid no helper now, are removed. Each one
said names why: *A bench helper that knows no hold set from this computer runs (pid N, since HH:MM, started by fleet watch
from before these tools were updated: no --holds 2): it may open its bench page over a page opened from here, or press its
Enter. Stop fleet watch (Ctrl+C) and start it again.*, or for one started by hand before the tools changed *(..., started
before these tools were updated): ... Stop it (Ctrl+C in its terminal) and start it again.* With no helper running: *no
helper runs for it: the bench page waits for Enter (fleet watch, or add --ar)* after `--bench`.

**42.3 `fleet setup`.** `fleet setup [--ssid <venue>] [--security wpa2|wpa3|open] [--site <url>] [--name <name>] [--no-fix]
[--port <n>] [--password-file <file>|--no-password-file] [--relay-password|--no-relay-password] [--relay <url>]`: one headset
after another on the cable, each about 20 s, until Enter alone. (`--relay-password`: the relay's password given to each page
on the cable, 42.11.) With the passwords file (42.13: `--password-file`, else `FLEET_PASSWORD_FILE`, else
`~/fleet-passwords.txt`) it takes the Wi-Fi's name, password and security and the relay's password and address from it, gives
the relay's password on the cable without the switch (`--no-relay-password`: not), says first what it will do with each
headset (*For each headset on the cable: its name (Enter takes the one suggested); joins "Venue Hall" (wpa2, the password
given); the relay's password given on the cable (main.lab.lbi-netmed.com, checked once from this computer before the first
headset): its page opened on stories.lbi-netmed.com/ in 2D for it and held from this computer (a bench headset leaves bench
mode; --no-relay-password: none of this); ...*), and asks nothing but each name (and, only where this computer does not reach
the relay, whether to go on: 42.11, 42.13).
*(EV look, wifi-password pw-1 to pw-8)* Its questions (`lineIn`) keep no history (the Up arrow never brings a password
back), echo nothing at a terminal unless a plain question waits (a password typed ahead is not shown), drop a line typed
while nothing is asked (a stray Enter during a headset's 20 s no longer ends the run: owners-day ow-12), and end the line on
Ctrl+C at the hidden question. Where the input is not a terminal (Git Bash's mintty, an editor's terminal) the typing would
show: the question says so and names the passwords file (42.13; a file with no label is read as before, its first line the
password, when no line starts with a "word:" and no comment comes first, the file read once and left as it is) and `FLEET_WIFI_PASSWORD` (taken out of the environment at once), either never
asked, never shown and scrubbed as a typed one;
an empty or wrong-length one is refused before adb is asked anything. *(review of the second fix round)* Given where no
password is used, without `--ssid` or with `--security open`, it is said (*The password given (FLEET_WIFI_PASSWORD) is not
used: without --ssid <venue> this setup joins no Wi-Fi (it only reads the network each headset is on).*, or *"<ssid>" is
open (--security open)*), never read or sent, and the variable leaves this process's environment all the same, so adb and
every other process it starts never inherit it. The password is 8 to 63 bytes (counted in bytes, not
characters); a 64-digit hex key is said not taken (Android's command reads it as a passphrase); it is scrubbed in each form
it is sent in (as typed and sh-quoted); a headset it did not join in 30 s asks again at once for that headset (the last
one too). The network's name is counted in bytes (at most 32) and compared after Unicode's normal form, or from the hex
form a headset may report.

1. A Quest on the cable not yet seen in this run (an `unauthorized` one waited for until it is allowed: *put it on and allow
   USB debugging (tick Always allow)*; Enter skips it).
2. Its name: the suggestion first (a known serial: its own name, *known as q3a (added 10 December)*; else `nameFor`: the
   first free of `q3a`, `q3b` ... for a Quest 3, `q3sa` ... a Quest 3S, `q2a` ... a Quest 2, `qpa` ... a Quest Pro, `qa` ...);
   Enter takes it; a name refused (`nameWhy`, or another headset's) is asked again; renaming a known headset asks first and
   keeps its owner's mark. The same headset seen again in the run under another cable serial (adb started again, plugged in
   again: its serial number read with `getprop ro.serialno`) is left alone, said *(review)*.
3. With `--ssid`: the venue's Wi-Fi joined before adb leaves the cable (joining changes the address). The password is asked
   once per run, not shown (a terminal's echo off), kept only in memory and scrubbed from every line; Enter alone skips the
   step. A join the headset took but that did not come in 30 s (the password may be wrong) asks again at once for that headset
   (*q3a did not join "<ssid>" in 30 s: the password may be wrong. Type it again (...), or Enter alone: join it by hand*;
   at the next headset before the EV look, pw-5); a new one is scrubbed too (the one before stays scrubbed). `adb -s <serial> shell -T` with the command on its standard input, never on a command line: `cmd wifi
   connect-network '<ssid>' wpa2|wpa3|open ['<password>']` (sh single quotes), then up to 30 s for the network and an
   address. Refused (Android 10 has no such command; a Quest may refuse it: a SecurityException) or not joined: the headset's
   Wi-Fi settings are opened (`am start -a android.settings.WIFI_SETTINGS`) and the line says to join by hand (a network with
   a sign-in page or a company login only works that way); Enter reads again, a second Enter skips it. The objection 5 is
   taken: the by-hand way is the normal text, the adb way a shortcut.
4. The day's settings: preflight's read and `--fix` (unless `--no-fix`), its lines (`pfLines`) said while the headset is in
   the hand; the volume only by hand (a Quest keeps its own).
5. Adb over Wi-Fi (`addOnCable`, `fleet add`'s steps: its Wi-Fi address, `tcpip <port>`, 2 s, `adb connect`, remembered). A
   rename saves the new name and takes the old one away in one write, only once the add has worked (`remember`'s `from`)
   *(review: the old name was taken away first, and a reader saw the headset under neither name, or lost it on a failure
   other than a Fail)*.
6. With `--site`: the site opened in 2D (`openOn`, held from this computer).
7. What is left by hand once per headset (Quest Browser's WebXR flag, the question on its first AR, Space Setup in this room,
   Take all stories, the relay's password), and *Write <name> on tape on its strap*.

The end: `| name | model | serial | Wi-Fi address | network | settings left | notes |` and *All of them at once: ... fleet
ready, fleet open <url> all --ar*. Exit 0, 3 one not over Wi-Fi, 5 a setting or the network left, 1 the input ended at a
question (a script; the table so far) or Ctrl+C (130). `--name <name>`: one headset, no loop. A headset that restarted
(adb off Wi-Fi after a restart: *tcpip* does not survive one) is mended the same way: plug it in, Enter keeps its name.
`adb tcpip` headsets are not announced on mDNS (only Wireless debugging's are), so a new DHCP address is found again only on
the cable (objection 6): the runbook asks for DHCP reservations.

**42.4 `fleet ready`.** `fleet ready [<name ...>|all] [--site <url>] [--ssid <name>] [--fix] [--json]`: the morning check.
Without `--ssid`, the passwords file's `wifi` (42.13) is the network checked against (its name alone; the passwords in the
file are let go as it is read), said once (*From <file>: the Wi-Fi's name.*); preflight takes it the same way.
Per headset, all at once: `reached`, `dumpsys battery` and `power`, `careOf`, preflight (`pfOne`, `--fix` as preflight's),
`luRead` on `--site`; across rows `pfFinish` (the Wi-Fi network: `--ssid`, else the one most are on; Quest Browser's
version: the one most have); the site's release from the laptop (`<site>version.json`, 8 s). It never posts to the relay.

| Cell | Green | Amber | Red |
| --- | --- | --- | --- |
| reached | over Wi-Fi | the cable only | not reached (*plug it in and run fleet setup; Enter keeps its name*) |
| battery | 40 % or more | 20 to 39 % | under 20 %; *charging* said, not counted |
| settings | no preflight problem | any other (the volume, the timeout, battery saver, the proximity override) | Do Not Disturb, muted, the camera not granted |
| Quest Browser | the version most have | | another |
| Wi-Fi | the network, -70 dBm or better | weaker | another network, off, not connected |
| free | 2 GB or more | under 2 GB | under 0.5 GB |
| heat | the reading | HOT (thermal status 2 or more, `heatHot`) | |
| awake | awake | asleep | |
| release | the site's | | another (*reload it*); no page of the site: `-`, not counted |

Words in every cell (*amber ...*, *RED ...*), colour only on a terminal and without `NO_COLOR`; a line per amber or red cell
with what to do (preflight's lines), then *Ready: ... Not ready: q2b (battery 15 %, ...)*. A Quest 2 follows the same rules
(readiness, not frame time). Exit 0 only when every row is green, 3 one not reached, else 5. `--json`: `[{ name, model,
overall, cells: { reached: { c, say }, battery, settings, browser, wifi, free, heat, awake, release }, lines }]`.

**42.5 `fleet console`.** `fleet console [--port <n>] [--site <url>] [--preset <name>=<url> ...] [--every <s>] [--light]
[--scrcpy <path>] [--relay <url>] [--open-browser]` (`tools/bench/adb/console.mjs`, the page `console/console.html`, `.js`, `.css`, with
`headsets.css`'s look, the app's font and icon; a table, not cards). Its Relay password, and `--relay`'s meaning there: 42.11;
the passwords file's relay-password, read once as it starts and offered as a button that sends none: 42.13. `--open-browser`,
Start a room, End of day, the passwords line, a faulty passwords file and an empty fleet: 42.15.

Who may use it (objection 7): Node's `http` on **127.0.0.1 only**, `--port` 0 by default (the system's choice). The address is
printed once, with a random 24-byte token in its path: *Console: http://127.0.0.1:<port>/c/<token>/ (this computer only;
whoever opens it acts on every headset: it opens the console for 30 s after its first use, and Enter here prints a new one)*.
The first request to it sets a cookie (`fleetc-<port>`, a second random value, HttpOnly, SameSite=Strict, Path=/c/,
Max-Age 12 hours) and redirects to `/c/`, so the token leaves the address bar; no `--open` (a browser started on the command
line would show the token in the process list). *(EV look, console-lockdown sec-6, sec-7, owners-day ow-9)* The token trades
again for 30 s after its first use (a second tab), then it is spent: a copy in the scrollback, a recording or the browser's
history opens nothing later. Enter in the console's terminal prints a new address and spends the old one at once; a page
already open keeps its cookie. The cookie is named for the port, so a server on another port of this computer neither
receives nor replaces it, and any cookie of that name whose value matches counts (a stray one beside it does not lock the
page out); kept 12 hours, so a browser that restarts keeps it. Every request: `Host` is `127.0.0.1:<port>` or
`localhost:<port>` (else 421, against DNS rebinding); the cookie, compared in constant time (else 404: for `/`, `/c/` and a
spent or wrong token a short page saying to open the address the terminal printed, or press Enter there for a new one, never
the token; the API, no body). A port given with `--port` that another console holds says so as the lock does; one another
program holds: *Port N is taken by another program on this computer: start the console with another --port, or without
--port (a free one is taken).* A post: `Content-Type: application/json` (415), `Origin` its own and `Sec-Fetch-Site` same-origin when sent (403),
at most 8 KB and `sure: true` (400). `sure` is only the page's own confirmation, not a lock: the token, the cookie, Host and
Origin are. Every answer: `Cache-Control: no-store`, `Content-Security-Policy: default-src 'none'; script-src 'self';
style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors
'none'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`,
`Cross-Origin-Resource-Policy: same-origin` (no page of another port can embed a screenshot). Files: a fixed list.
*(EV look, console-lockdown sec-2, sec-5, sec-8, sec-11; owners-day ow-8)* Every terminal line goes through fleet's `clean`
(no control character of a page's title, a button's words or a dialog's reaches the terminal); a name and an action are
looked up as the object's own (`constructor` or `__proto__` are neither); no cap on names but the fleet's size (*More names
(N) than named headsets (M).*); a preset's name is judged trimmed, as it is saved, refuses control and format characters
(a right-to-left override among them) and any built-in's name, trimmed or in another case. AR on another site is read from a
record the page could write itself: the row says *as the page says* and `fleet open` says *in AR (as the page's own record
says; fleet shot <name> shows it for sure)*.

One console per computer: `console.lock` beside `adb.json` (`{ pid, port, at }`, written with `wx`, never the token); another
console's lock stands while its pid lives and its port answers (a pid used again by another program does not keep it): *A
console already runs on port N (pid N, since HH:MM): use its window, or stop it with Ctrl+C there.* (exit 1). Presets in
`console.json` beside `adb.json` (`{ presets: [{ name, url }], last }`), not in `adb.json`; built in, not saved: *This app:
event site* (`https://stories.lbi-netmed.com/`), *This app: test site* (`https://stories.lab.lbi-netmed.com/`) and `--site`
when another; `--preset name=url` saves one, as does the page's *Save as preset*.

What it reads (objection 8), one loop a headset spread over the period, every `--every` seconds (default 10, 2 to 600): `dumpsys
battery`; over DevTools (forwards kept in a scope of the headset's own) the tabs' addresses and titles from `/json/list`, the
tab shown (looked for again, `EXPR_VIS`, only when the tabs change), one DevTools connection kept open to it that sets the AR
hook on each new document (`Page.addScriptToEvaluateOnNewDocument`), `EXPR_XRSEEN` on it, and `EXPR_LU` only on this app's
pages (the built-in sites' and `--site`'s origins). Every 60 s `dumpsys power` and `careOf` (heat, Wi-Fi, storage; the app in
front every 5 minutes); `--light`: DevTools and the battery alone. Never while an action runs on that headset; a headset not
reached is looked for every 30 s; new names in `adb.json` are picked up every 30 s. *Pause reading* stops the loop. The cost
of one `EXPR_LU` on a worn Quest at 120 Hz is not measured (objection 8 asks for a frame-time job on q3x: left for the
owner's check, `docs/event-fleet-check.md`). The kept connection sends `Page.enable` before
`Page.addScriptToEvaluateOnNewDocument` *(review)*; a new connection (another tab, the console started again) sets the script
again, since each connection's scripts end with it. A headset not reached keeps none of its readings *(review)*: battery,
awake, page, AR, room, heat and care are cleared when it stops answering (*it stopped answering (adb: ...): is it switched
on, awake and on the same Wi-Fi as this computer?*) and when it is not found again.

The API under `/c/`: `GET api/state` (`{ now, site, presets, last, every, paused, helpers, apps: this app's addresses, rows,
log }`; a row: `{ name, model, owner,
reached: 'wifi'|'cable'|'', why, battery: { level, charging, at }, awake, front, page: { url, short, title, tabs }, pageWhy, xr:
'ar'|'vr'|''|'?', xrHidden, xrSince (when `?`: since when, this computer's time), room, lined, roomAsked, roomConn, roomEnd, app, heat, hot, held, shot: { at }, busy: {
what, at, by }, seen }`, every reading empty while `reached` is `''`, `why` in plain words (`pageWhy`: adb's own words in
brackets and the address and port left out, no full stop after a question) *(review)*; the log: the last 50 actions with
their lines, `done` and `failed`, the names that did not do it *(review)*); `POST api/act` `{ sure, by: the window's 8 letters, names, what: open|enter|shot|mirror|reload|reopen|bench,
url, ar, press, fresh, room, defaults }`: 202 `{ id }`, 409 `{ busy: [{ name, what, by }] }` when a named headset runs an action (nothing
started), 400 for a bad name, address, text or mirror of several. The actions are fleet's own: open `openOn`; enter `openOn`
with `stay` (no address: the tab shown kept and its button pressed); reopen `openOn` `--fresh --force` at the tab's address
(else the last opened, else `--site`), with `--ar` only when the headset shows AR now, and the bench page as `--bench` (no
hold, its own Enter) *(review: always in AR before)*; *(review of the second fix round, hold-lock hold-12)* an Open of the
bench page's address (`isBenchAddr`: `bench=on`, `bench=1`, a bare `bench`) is the bench page as `fleet open` tells it,
opened at the bench address (`benchAddr(--bench-site)`), no hold, its own Enter in AR, the terminal's line marked *(the bench
page)*, and Press with it refused (400, *Press is not for the bench page: in AR its own Enter is pressed. Empty the Press
box, or use Bench page.*); the page's question says *Open the bench page (<address>, bench mode on) on ... and end the hold
from this computer (the bench helper takes it back)?* and sends no Press; said first (*reopened in 2D (it was not seen in AR)*); bench `openOn` `--bench`; shot `devshot`, kept in memory only and lost when
the console stops (`GET api/shot/<name>`; *Clear*, `POST api/clearshot`); mirror `mirrorOn` (42.6); reload `Page.reload` on
the tab shown. Several headsets one after another 2 s apart (open, enter, reopen, bench). Each headset's action ends ok or
not (`openOn`'s code, the screenshot's or mirror's error, the reload, not reached): a failed one goes into the entry's
`failed` and the terminal says *<action> FAILED on <names>* *(review)*. `POST api/presets` `{ name, url }`
(`url: null` removes one); `POST api/pause` `{ paused }`.

The page: the state fetched every 2 s while it is shown; a row a headset (a tick; name, model, the owner's mark, how reached
or why not; battery, amber under 40 %, red under 20 %; awake and the app in front; the page's host and path, its title, *N
tabs*; AR green, amber with *hidden* or *but asleep*, VR, none, or *none* with *watched since hh:mm: a session started before
then would not show* for `?` *(review)*; room and line-up on this app's pages; heat, amber when HOT; held, with its day when
another day's, amber over 12 hours; seen, greyed after 30 s; a headset not reached: **NOT REACHED** in red in the page's cell
with why, every other reading empty, the row greyed at once, *last hh:mm:ss* *(review)*) and its buttons (Open, Enter AR,
Screenshot, Mirror, and under *More* Reload, Reopen, Bench page, so a row stays one line at 1280 px; each with a title saying
what it does) *(review)*; a bar for the ticked rows, its buttons off while none is ticked (*Tick a headset first*) *(review)*;
the Open bar (presets, *Type an address*, *in AR*, *Press (button text, optional)*, *Save as preset*).

*(EV rooms)* For this app's addresses (`apps` in the state: the event site, the test site, `--site`, `--bench-site`, at
their own path) the Open bar shows **Room** (three letters) and the tick *settings back to the defaults as they join*; for
another site or the bench page neither. The page checks the code as shared.js does (`/^[A-Z]{3}$/` after upper-casing:
*A room is three letters, A to Z (such as ABC): nothing was opened.*) and the tick only with a room; the question says *Open
on q3a, q3b (2 headsets), into room QRS?* and *, into room QRS (each one's settings back to the defaults once, as it joins; a
reload later does not do it again)? ... The room must be started already (on one device: Shared, Start a room).*; the server checks again (`room` only with *open*, only
for this app's addresses and never the bench page, `defaults` true or false and only with a room: else 400), opens
`roomAddr`'s address and checks the room before AR as `fleet open --room` does. Each headset keeps the room asked for
(`roomAsked`, the last Open from here; **Bench page** clears it; **Reopen** opens the page again into it, said in its
question). The *Shared room* column says plainly: asked and in it, the code with *lined up* (green; connected and lined
up), *lining up*, *NOT lined up*, *not in AR yet* or its connection (*LOST: reconnecting*) under it; asked and not in it,
**NOT in XYZ** in red with why (*in ABC*, *in no room*, *no such room*, *bench mode holds it back*, *not this app's page*);
not asked, the room it is in, as before; the tooltip in whole sentences. A refusal (a bad
address, 409, 400) and this window's action that ended FAILED show in a red line under the bars (for 8 s before the EV look;
now until the next action or *Dismiss*); *What was done*
says *done* or **FAILED on <names>** (*; done on the others*) per action *(review)*. Every action asks first in the dialog
(*Open https://... on q3a, q3b (2 headsets), in AR? Whoever wears them loses what they see now.*), the owner's headset named;
Escape cancels. A busy row says what runs and whether from this window or another. Everything from the server goes in as
text. The console stopped: a banner, the buttons off. Ctrl+C: the reading ends, each DevTools connection and forward closed,
the lock removed; mirror windows stay open. A fleet command in a terminal beside it is not locked out.

*(EV look, the eleven points)*: the heading short (the about text folded under *About this page*), the reading's state beside
it; the heading, both bars, the last action's word (with its time) and the red line stay at the top while the table scrolls;
the red line stays until the next action or *Dismiss* (not 8 s); the width up to 1880 px; one line a row at 1280 px (a long
page, reason or line cut with ... and whole in the cell's tooltip, never broken mid-word); Mirror under *More* with Reload,
Reopen and Bench page, *More* a menu over the rows below that pushes none and closes on a press elsewhere; words beside each
colour (battery *low: charge it* under 20 %, *getting low* under 40 %; heat in °C with Android's thermal status in words:
*warm*, *may slow down*, *slowing down*, *too hot*); the app in front as *the home screen in front* or *another app in front*
(its package only in the tooltip, off a shared screen); AR *headset asleep*, *hidden: not worn?*, *watched since hh:mm*, *as
the page says* (another site's own word), the why in the tooltip; the room column *Shared room*; held *from here* or *bench
off* with its time; a screenshot taken from this window brought into view and said; an Open that cannot be pressed grey,
not pale blue, and *None ticked: tick a headset, or use a row's own buttons* beside the bar; checkboxes 28 px, the whole cell
ticks; the refusal words *type a whole address (https://... or http://...)*; a row not reached greys its readings, not its
reason.

*(review of the second fix round, and the look after it)*: the last action's word follows the action to its end: *Open on
q3a: running (its lines are under What was done).*, then *Open on q3a: done.*, or in red *Open FAILED on q3b (done on the
others): <its reason's first words, at most 120 characters>* (the entry's `id` from the 202; another window's actions leave
it alone). Held says *this laptop* (was *from here*) or *bench off*, with its time. A reason no longer cut to a stub: the
awake, AR, room and page cells' second line wraps at spaces to two lines (a row not reached, its reason in the page cell, to
four), and the cut widens with the window (about 21 characters in the page cell at 1280 px, a quarter of every pixel past
1280 more; the others 14 and an eighth), so at 1920 *LOST: reconnecting, lined up* and a page's host and path show whole.
At 1280 px the table stays inside its frame with *this laptop* in Held (cells 3 px apart, the Do buttons a little smaller);
a screenshot brought into view is a figure at most 260 px or 36 % of the window high and is scrolled to again once its
picture has loaded, so at 1280x800 it shows whole under the table (seen in the look's pictures, not measured on the
owner's laptop).

**42.6 `fleet mirror`.** `fleet mirror <name> [--eye left|right|both] [--angle <deg>] [--scrcpy <path>]`: one headset's eye
in a window of its own. scrcpy found by `--scrcpy`, else the PATH (a `.mjs` stand-in run with Node), `--version` first:
missing, exit 1 with the install lines (macOS `brew install scrcpy`; Windows `winget install --exact Genymobile.scrcpy` or the
release zip on PATH; Linux the release or `snap install scrcpy`, distribution packages often older than 4.0); older than 4.0,
a warning (4.0 fixed mirroring a Quest: a black screen or flicker since about Horizon OS v74). Started detached (its exit not
awaited; one that ends within 2 s: its words, exit 4), its output in `mirror/<name>.log` beside `adb.json` (*(EV look)* a folder
of this user's alone, 0700, the file 0600, never written through a link; its pid in `mirror/<name>.pid`: a second Mirror of a
headset whose window still runs is said, *already mirrored ... close that window first*, exit 4, nothing started; *(review
of the second fix round)* the window counts as running only while that pid is a scrcpy started when the file was written
(`procOf`: `ps -o etime=,args= -p`, PowerShell's `Win32_Process` on Windows; a start more than 60 s off is a pid used again),
a process list that cannot be read keeping the old answer; the file is removed when the pid is gone or another program's,
and when scrcpy ends within its first 2 s):
`scrcpy -s <addr> --window-title <name> [--crop W/2:H:X:0] [--angle <deg>] --no-audio --no-control --max-fps 24
--video-bit-rate 8M --max-size 1024 --video-buffer 200` with `ADB` set to fleet's own adb (scrcpy's bundled adb of another
version would restart the server and drop every wireless connection and forward). The crop: `wm size`'s width halved (the
left eye `W/2:H:0:0`, the right `W/2:H:W/2:0`, both none), else the model's (Quest 3 4128x2208, Quest 2 3664x1920); `--angle`
22 on a Quest 3 for one eye, else 0 (users' reports). It costs the headset an encoder (objection 10: 24 frames at 1024 px)
and shows what the wearer sees: the line says both. *(review)* A size read narrower than 1.4 to 1 is not two eyes side by side:
shown whole (no crop, no angle), said; after the 2 s, scrcpy's log is read for its first frame's size (*INFO: Texture: WxH*,
`mirrorShape`): another shape than the part asked for (by more than 15 %) is said (*the crop may not fit this headset*); the
line ends with the way out, *close it and run fleet mirror <name> --eye both*, and the log's path. A black window cannot be
told from here. How sure: the side-by-side layout, fairly; what a Quest's `wm size`
answers, the angle and whether a crop flickers on scrcpy 4: not known until tried on q3x and q2s (the community's 16:9 crops
for tuning: Quest 2 `1730:974:1934:450`, Quest 3 left `1776:993:150:608` with `--angle`).

**42.7 What was left, and why.** Objection 11 (the estimate): noted; the build ran in the order open, setup, mirror,
console, ready (mirror before the console, whose Mirror button uses it). Objection 12 (forwards left after a SIGKILL): no
clean-up at start, since the helpers' forwards look the same as fleet's and removing them would cut a running helper; a
refused DevTools socket is forwarded again. Objection 15 (more commands): the console's Reload is built; Home, volume, sleep
and logs are not. Objection 16 (tests): the console is two rounds; the stagger and the 409 race are tested; the stand-in
pages fake WebXR, so `xr=hang`, `no` and `vr` test fleet's handling only, not Quest Browser's.

**42.8 The review's fix round (10 December 2026).** Every finding was taken, the low ones too, but these parts of them: a hold
gets no age limit (said in 42.2: an expiry could hand a headset on show back mid-event; it is said instead); the wrong Wi-Fi
password stays in the scrub list after a new one is typed (scrubbing more never shows more); a headset seen twice under two
cable serials is not tested (the stand-in adb lists a headset on the cable by its serial number alone); a black mirror window
cannot be detected (only a first frame of another shape); the full address stays in `fleet open`'s own question on the
terminal (typed there by the person who reads it). New tests: `fleetopen` (*Try AR filters* and *Start AR tutorial* never
pressed, *Enter AR mode* pressed, a cookie banner's link over the button, the hold put back or kept), `setup` (a rename whose
add fails, a wrong password asked again: the stand-in's `wifipw`, the password's sha256, never the password, in its knob
file), `mirror` (a one-eye size, a first frame of another shape), `console` (a headset dropping off, a failed action),
`console2` (the bar's buttons, *watched since*, Reopen per headset, NOT REACHED and FAILED in the page) and `cfglock`. Two
flakes of the test file itself, older than this round, went with it: the `open` round's next page load cut by the helper's reload 50 ms
after its address change (*interrupted by another navigation*; the round now waits for that reload), and the stand-in relay
handing a job to a helper stopped while its one-second ask still waited (the job left running made the `care` round's
preflights refuse as a measuring job after `hold`, about one run in three; an asker that has gone now takes no job).

**42.9 The look of 10 December 2026 (five lenses) and its fix round.** A second review read the tools by five lenses (the
Wi-Fi password, the AR press, the hold and its locks, the console's lock-down, the owner's day) and the console's look; 56
findings stood after checking, the low ones taken too, beside the owner's five-minute check (bench mode kept on a bench
headset covered Enter AR, 42.1 step 5) and the owner's ask for rooms (42.1, *Rooms*; 42.5). Each finding, as it ended
(the code marks each place with *(EV look, <lens> <id>)*; the tests are the rounds named):

| Lens | Finding | Ended |
| --- | --- | --- |
| wifi-password | pw-1 the password in readline's history (the Up arrow) | fixed: no history at any question (42.3; `tty`) |
| wifi-password | pw-2 not hidden where the input is no terminal (Git Bash's mintty) | fixed: the question says the typing may show; `--password-file` and `FLEET_WIFI_PASSWORD` (42.3; `setup`) |
| wifi-password | pw-3 only the raw password scrubbed | fixed: each form sent (sh-quoted too) (`setup`) |
| wifi-password | pw-4 length in UTF-16 units; a 64-digit hex key | fixed: bytes; the hex key said not taken (Android's command reads it as a passphrase) (`parse`) |
| wifi-password | pw-5 a wrong password for the last headset never asked again | fixed: asked again at once for that headset (`setup`) |
| wifi-password | pw-6 typed ahead, echoed | fixed: nothing echoed unless a plain question waits (`tty`) |
| wifi-password | pw-7 Ctrl+C at the hidden question | fixed: the line ended, the output not swallowed (`tty`) |
| wifi-password | pw-8 the network's name in characters, compared exactly | fixed: bytes, Unicode's normal form, the hex form (`parse`) |
| ar-press | pw-1 a button inside a link pressed | fixed: it is a link, never pressed (`arfind`) |
| ar-press | pw-2 a language switch's AR (Arabic) | fixed: told by `lang`, its box's words or its neighbours (`arfind`) |
| ar-press | pw-3 a press that leaves the page unseen | fixed: `Page.frameNavigated` said (`fleetopen`) |
| ar-press | pw-4 `--press` matching links first, and *AR tutorial* | fixed: buttons first, no help or stop word after a leading match (`arfind`) |
| ar-press | pw-5 a faded, `inert` or `aria-hidden` box | fixed: every box around it looked at (`arfind`) |
| ar-press | pw-6 a wrapper that takes the click called covered; a banner sliding in | fixed: the wrapper accepted, the hit test again just before the press (`arfind`) |
| ar-press | pw-7 shadow roots and frames | fixed: open shadow roots walked; a frame's address said as data (`arfind`) |
| ar-press | pw-8 every `beforeunload` question answered | fixed: only while this open's own navigate or reload waits (`fleetopen`) |
| ar-press | pw-9 whether a DevTools press counts as a person's gesture on a Quest | fixed in part: a `SecurityError` or `NotAllowedError` refusal is pressed once more as a person's gesture (`Runtime.evaluate` with `userGesture`), said; whether a Quest counts either press, only a device shows (`fleetopen`, the stand-in's `xr=deny1`) |
| ar-press | pw-10 a force-stopped page closes no relay socket (a ghost in the room until the relay notices) | left: how long the relay keeps a presence after a force-stop is a device and relay check; these tools already open in place unless `--fresh` or Reopen asks |
| hold-lock | hold-1 the console never warned of an old helper | fixed: at its start and every minute, terminal, banner and question (42.2; `console`) |
| hold-lock | hold-2 bench mode kept in the page survives a laptop open | fixed: `bench=off` and the kept switch forgotten (42.1 step 5; `fleetopen`) |
| hold-lock | hold-3 Reopen told the bench page by its `#` | fixed: by its own bench phase (`console2`) |
| hold-lock | hold-4 a helper without `--name` ended only the serial's key | fixed: the name's key too (`hold`) |
| hold-lock | hold-5 any lock error on Windows wrote without the lock | fixed: EPERM, EACCES and EBUSY waited for (Windows only: not tested here) |
| hold-lock | hold-6 the hold read once, the bench page opened seconds later | fixed: read again just before each bench page (not tested apart) |
| hold-lock | hold-7 an ended hold written back | fixed: never (not tested apart) |
| hold-lock | hold-8 `status` calls a laptop hold *switched off from the overview* and names `send open` | left: telling the two apart needs the relay (its ask's `held` takes only `1`), and the status line, its test (`test-tool.mjs`, which runs `bench.mjs`) and a CLAUDE.md line (never `send open` for a headset held from the laptop) are the main conversation's; said in 42.2 and the runbook (do not press *Bench mode on* while a page is on show) |
| hold-lock | hold-9 old helpers told by file times | fixed: the `--holds 2` marker (42.2; `console`) |
| hold-lock | hold-10 Windows' fallback writes `adb.json` in place | fixed: the rename retried; a half-written file read again, the hold unknown, the console keeps its names (`console`, `cfglock`) |
| hold-lock | hold-11 two consoles in two narrow windows | fixed: the lock written whole and linked into place (`console`) |
| hold-lock | hold-12 Ctrl+C between the hold and the open; the bench address told two ways | fixed: holds in flight put back; one test, `isBenchAddr` (`fleetopen`) |
| console-lockdown | sec-1 a page's link inside a command to copy | fixed: said as data in quotes (`arfind`) |
| console-lockdown | sec-2 a page's words with control characters in the lines | fixed: `clean`, the console's terminal too (`arfind`, `console`) |
| console-lockdown | sec-3 control characters in an address | fixed: refused; a throw from adb's start a failed open (`fleetopen`) |
| console-lockdown | sec-4 `--site` not checked | fixed: `--site` and `--bench-site` checked as an address (42.1 step 5) |
| console-lockdown | sec-5 inherited names and actions | fixed: own properties, a map without a prototype (`console`) |
| console-lockdown | sec-6 the token a reusable bearer | fixed: 30 s after its first use, Enter prints a new one (42.5; `console`) |
| console-lockdown | sec-7 the cookie for every port | fixed: `fleetc-<port>`, CORP (42.5; `console`) |
| console-lockdown | sec-8 preset names with direction marks, compared untrimmed | fixed (42.5; `console`) |
| console-lockdown | sec-9 the console lock empty for a moment | fixed: written whole and linked (`console`) |
| console-lockdown | sec-10 the mirror's log in the shared temp folder | fixed: `mirror/` beside `adb.json`, 0700 and 0600, no link followed (42.6; `mirror`) |
| console-lockdown | sec-11 another site's page can forge its AR record | fixed: said as the page's own claim (42.5; `console2`) |
| console-lockdown | sec-12 `'` and `$` refused | fixed: taken, `am start` sh-quoted whole (42.1; `fleetopen`) |
| owners-day | ow-1 the bench page of `--site`, the event site | fixed: `--bench-site`, the test site by default (42.1 step 5) |
| owners-day | ow-2 the test site on a bench headset stays the bench page | fixed: as hold-2; the five-minute check's step 3 says what to see |
| owners-day | ow-3 Reopen forgets the Press words | fixed: pressed again on the same page (not tested apart) |
| owners-day | ow-4 the proximity override held silently | fixed: said at each open's end; `fleet prox off all` after the event (42.1; `fleetopen`) |
| owners-day | ow-5 narrower than "any button saying AR" | fixed: the one button of at most five words with AR in it (42.1; `arfind`) |
| owners-day | ow-6 quotes in cmd and PowerShell | fixed: the runbook's *Quotes* |
| owners-day | ow-7 `all` and no names include the owner's headset | fixed: left out unless named, said (42.1; `fleetopen`, `ready`) |
| owners-day | ow-8 the console's cap of 20 | fixed: the fleet's size, said (`console`) |
| owners-day | ow-9 a session cookie | fixed: 12 hours; a taken port said (`console`) |
| owners-day | ow-10 the console and `setup --site` never warned of an old helper | fixed: as hold-1 (`console`) |
| owners-day | ow-11 the check's expect lines miss the first-AR question and a bench job | fixed: `docs/event-fleet-check.md` steps 3 and 4 |
| owners-day | ow-12 a stray Enter ends setup; two Mirror windows | fixed: lines typed while nothing is asked dropped (42.3; `tty`); one window a headset (42.6; `mirror`) |
| owners-day | ow-13 the runbook's prerequisites | fixed: `dev`, a new terminal after winget, scrcpy 3.x |
| owners-day | ow-14 whether a Quest 2 offers AR at three.js's example | fixed in the docs (try q3x, report which); whether it does, only a device shows |

The console's look (its eleven points): 42.5, *(EV look, the eleven points)*. What none of this settles, only a headset:
whether a Quest counts the press (or the second one) as a person's gesture; the first-AR question and the boundary;
whether a Quest 2 offers AR on another site; a room's line-up after an open from the laptop; the relay's ghost after a
force-stop; the cost of the console's reading and of a mirror on a worn headset.

**42.10 The review of the second fix round (10 December 2026).** A review of the look's fix round (42.9) found 16 more: 2
medium, 14 low; each taken, the low ones too, but one left (the code marks each place with *(EV review of the second fix
round)*; the tests are the rounds named):

| Finding | Ended |
| --- | --- |
| medium: rule 3 (the one button saying AR) pressed a lone *Remove AR*, *Cancel AR*, *Hide AR*, *Reset AR*, *Dismiss AR*, *Delete AR model* | fixed: the take-away words (`NOPE`), in every rule and after a `--press` match, kept apart from the stop words (42.1; `arfind`) |
| medium: `--defaults` left `&fresh` in the address, so a reload reset the settings again | fixed: taken out of the tab's address once the join is seen, said (42.1, *Rooms*; `rooms`); the claim holds only for the stand-in and a page that never writes its room's address: the app writes `#s=XYZ...` without `fresh` at the join (`HOST.setUrl`), so this is a second guard; the console's question says *once* |
| low: the console's Open of a bench address went as the app (a laptop hold, the app's Enter AR) | fixed: the bench page, as `fleet open` (42.5; `rooms`) |
| low: refused, pressed once more, and that press asked for nothing: the refusal lost | fixed: said before the other endings (42.1 step 6; `fleetopen`, stand-in `xr=denyonly`) |
| low: a mirror's pid used again by another program blocked Mirror for 24 h | fixed: the pid must be a scrcpy started when the file was written; the file removed otherwise and when scrcpy ends at once (42.6; `mirror`) |
| low: the console's lock needs a hard link (FAT, exFAT, some synced folders) | fixed: any link error but EEXIST falls back to creating the lock whole in place with `wx` (`cfglock`) |
| low: tables and plain lines printed page and relay words uncleaned | fixed: every table cell and every plain line through `clean` (`printLine`, `table`); the JSON stays as it is |
| low: DevTools' connection closing after the press called a leave | fixed: only a seen navigation is a leave; the page found again and read on (42.1 step 6; `fleetopen`, the stand-in's connection dropped); whether a Quest drops it, only a device shows |
| low: `--password-file` and `FLEET_WIFI_PASSWORD` silently unused without `--ssid` or for an open network | fixed: said, never read or sent, the variable out of the environment all the same (42.3; `setup`) |
| low: `--press` let a link with the words equal win over a button leading with them | fixed: the rank first over both groups (42.1; `arfind`) |
| low: `isBenchAddr` and `benchOff` knew only `bench=on` | fixed: any bench word but `bench=off` (`benchWord`), the console's Room box and Reopen too (42.1 step 5; `arfind`) |
| low: the last action's word stayed on *started* | fixed: done, or FAILED with its reason, in red (42.5; `console2`) |
| low: the Do column over the frame at 1280, cells cut at 18 to 20 characters at 1920, the screenshot below the fold | fixed: 42.5's last paragraph; seen in the look's pictures at 1280x800 and 1920x1080 |
| low: a helper by hand with `--name` called old; a `git pull` makes every one old for good | fixed: a helper's own word as it starts (`helpers/<pid>.json`), the line naming why (42.2; `console`); no silence switch needed |
| low: hold-8, the bench's `status` and the cloud's rule still point at `send open` for a headset held from the laptop | left: the relay (its ask's `held` takes only `1`), `bench.mjs`'s status text and CLAUDE.md are not these tools': the main conversation adds the CLAUDE.md line (never `bench.mjs send open --to adb` for a headset whose status says held while a page opened from the laptop may be on show) and the status text, or the relay carries `held=laptop`; 42.2 and the runbook say it meanwhile |
| low: a room asked for on a page that is not this app's said nothing until *no button saying AR* | fixed: said at once, nothing pressed (42.1, *Rooms*; `rooms`) |

What only a headset settles, beside 42.9's: whether Quest Browser drops DevTools as a session starts, and whether the page
is then found again.

**42.11 `fleet password`: the relay's password from this computer (10 December 2026).** The owner, 10 December 2026: "is
there a way to give the headsets the password for the relay via adb or a link or something or should i just host the relay
locally without a password?" Their choice among the ways offered: a command on the laptop that gives the password to each
headset over adb, typed hidden once, each headset keeping it for good, and `fleet setup` offering it while a headset is on the
cable. A link was ruled out by the room rule (*the relay's password never goes into a log line, link, address, room key or
file*: AGENTS.md, Shared rooms). Tools only (`fleet.mjs`, `console.mjs`, `console/`, the stand-in adb's probe); no shell, relay
or package change: it works with the app as the event site serves it (networks-v331). **Untested on any real headset when
written** (round `relaypw` of `tools/bench/adb/test.mjs`, stand-ins only).

`fleet password [<name ...>|all] [--site <url>] [--relay <url>] [--check] [--forget] [--replace] [--yes]`. The site is the
event site, `https://stories.lbi-netmed.com/`, by default (whose relay is `main.lab.lbi-netmed.com`), `--site` another copy
(its relay: the copy's own server, a relay serving the app); `--relay` names another relay (its address alone, https, or http
on a local network, or wss and ws as the app takes one; a name, a password, `?` or `#` in it refused), for a copy opened with
`&relay=`. A relay on plain http is refused unless it is on this computer or the local network (loopback, 10.x, 172.16 to
31.x, 192.168.x, 169.254.x, IPv6's private and link-local ranges, a `.local`, `.lan` or `.home.arpa` name, a name of one
label): its password would cross the internet in the clear, from this computer's check and from every page's calls; a local
one is said once (*is on plain http (the local network): the password crosses that network in the clear ...*). `all` leaves
the owner's headset out (name it to include it).

1. **The password**, once: from `FLEET_RELAY_PASSWORD` when set (read as `fleet.mjs` loads and taken out of this process's
   environment at once, so adb and every other process it starts never inherit it; every other `fleet` command lets it go
   unused, setup without `--relay-password` says so), else the passwords file's `relay-password` (42.13, from 11 December
   2026), else asked at a terminal, hidden (`lineIn`'s hidden question: no
   history, nothing typed ahead shown, Ctrl+C clean). Not inherited is not unseen: the process's own start environment keeps
   it for the same user (`ps e`, `/proc/<pid>/environ`) until the command ends, as the shell that set it does; bash's
   `read -rs` makes a variable that is not exported, given to the one command alone. Where the input is not a terminal it is
   never read (the typing could show, or a script would have to hold it): the line says how to set the variable hidden
   (PowerShell 7: `$env:FLEET_RELAY_PASSWORD = Read-Host -MaskInput`; Windows PowerShell 5: `Read-Host -AsSecureString`
   through `NetworkCredential`; cmd: from PowerShell instead; bash, macOS and Git Bash: `read -rs FLEET_RELAY_PASSWORD`, then
   `FLEET_RELAY_PASSWORD="$FLEET_RELAY_PASSWORD" node ...` on one line), or to run it in a terminal (Git Bash's own window:
   `winpty node ...`). Trimmed as the page trims it; refused (`relayPwWhy`, never naming it): empty, a control character,
   under 4 characters (the printed lines are scrubbed of words of 4 or more; a shorter one could not be kept out of them),
   over 512, a character above U+00FF (an HTTP header cannot carry it: the page's own fetch refuses it as this computer's
   does). Never an argument, never an address; a file only as the passwords file the owner writes and keeps on the laptop,
   which these tools read and never write but for `fleet watch`'s one `relay-password` line (42.16) (42.13: on the owner's
   word of 11 December 2026, for the laptop tools only; until then there was no file for it). Taken from the environment, the line reminds to clear it from the shell after (`Remove-Item
   Env:FLEET_RELAY_PASSWORD`, `unset ...`). The variable (or a terminal to ask at) is looked at first; the headsets are
   reached next, and the question comes only when one of them was reached (none reached: exit 3, nothing asked or checked).
2. **One check from this computer**, before any page: `GET <relay>/api/ping`, first with no password (a relay that wants
   none says so and nothing is given; none at all never counts as a wrong try), then with it as `Authorization: Bearer`, no
   redirect followed. Wrong (401): *says this is not its password (checked from this computer): no headset was touched*,
   exit 1. Held back (429, *too many failed attempts*): the same, wait a minute. Not this app's relay: said, nothing done.
   Not reached from here (the laptop's own network, a certificate it does not trust): said, *Go on with the headsets? [y/N]*
   (`--yes` goes on): each headset then checks it itself, and the first refusal stops the rest; with `--replace`, which
   forgets each kept word before it tries this one, not reached here stops (exit 1, no page touched).
3. **The cable first.** A headset reached over Wi-Fi that is on the cable too is given it over the cable (*on the cable too:
   the password goes over the cable*). Over Wi-Fi, **adb is not encrypted** (`adb tcpip`): the DevTools traffic, the password in
   it, crosses the network in the clear; said once (*adb over Wi-Fi is not encrypted (adb tcpip): the password crosses this
   network in the clear on its way to q3a, q3b. Safer: on the cable (fleet setup --relay-password, or fleet password with the
   headset plugged in), or on your own Wi-Fi before the day.*) and asked first (`--yes` in a script). On the cable, one headset
   or several: no question. What happens to the pages is said once as a line, never asked: *Each page goes to <site> in 2D,
   one headset after another: a headset in AR or in a room is taken out of it (and held from this computer until Bench page
   or fleet open --bench).*
4. **One headset after another**, never at once: the site opened in place in the tab it shows (`openOn`, held from this
   computer as `fleet open` holds; `Page.navigate` replaces the page, so a headset in AR or in a room is taken out of it: the
   page goes to the site in 2D), its Shared dialog opened
   (`HOST.collab.dialog(true)`, which binds the dialog's listeners at its first opening), the relay's part waited for (8 s),
   the password typed into the page's own field and Enter pressed in it, as a person does: `#shHome` when the page offers the
   relay (shared.js's `HOME_RELAY`: the event site offers its home relay; `homeTry`), `#shPass` when the relay asks (a page the
   relay serves, *detect*'s 401, or one named by `#relay=`, *listRooms*' 401: `authTry`). `homeTry` is not on `HOST.collab`, so
   the field and its Enter are the way in for both. With `--relay` naming a relay the page neither offers nor uses, the page is
   opened once more with `#relay=<that relay>` (as a room link names one; never the password). The page's own check is waited
   for (10 s); both fields are emptied and the dialog closed again whatever happened. DevTools' connection dropped meanwhile
   (a browser may drop it): found again by the page's address, the outcome read and the fields emptied on the new one. Ctrl+C
   (or the console stopped) while a page holds the typed word: its fields are emptied and its dialog closed first, best effort
   (`PW_LIVE`, `pwLiveEnd`: *q3x: stopped while its page held the password in its Shared dialog: the field emptied and the
   dialog closed.*). The page's own check, once started, still runs to its end (its `tryT` holds the word until then, as
   after a person's Enter).
   A word the page **keeps already** for that relay (and uses) is checked on the relay by the page itself first (`pwVerify`:
   `GET <relay>/api/ping` with the page's own word, read from its `relayTokens` in the page and never out of it; the answer
   handed to the page's own `HOST.collab.relaySaw`, which networks-v331 has): taken, *kept already, the relay takes it
   (left)*; refused (the relay's password changed since), the page lets it go itself (*stale*: its dialog asks again, as after
   any refused call; an older page without `relaySaw` is made to forget it by its dialog) and the new one is given through
   `#shPass` (*the password it kept for <relay> is refused by the relay now (its password changed since?): the page let it go;
   giving the new one*); not reached from the headset, *kept already, NOT checked (left)* (`--replace` gives it again);
   held back, *too many wrong tries*, the rest stopped.
5. **Read back**: only booleans and words, by a fixed function in the page: whether `relayTokens` (localStorage, per relay
   origin) has a key for the relay's origin, which relay the page uses (this one, another, none; `served` from
   `HOST.collab.internals()`, so a page its relay serves that has not asked yet reads *not known yet*), the page's states.
   Never the field's value, never the token.
6. **Outcomes**, one table (name, password, uses <relay>, note), the held line (*each page stays on <site>, in 2D ... A bench
   headset goes back with fleet open --bench <name>, or the console's Bench page*) and *The password is kept on each headset
   for <relay> (until Forget the password, or its site data is cleared); this computer keeps nothing.*

| Word | Means | Then |
| --- | --- | --- |
| kept and accepted | the page checked it on the relay and keeps it; it uses that relay now | next headset |
| kept already, the relay takes it (left) | it keeps one for that relay, uses it, and the page's check on the relay just now passed: nothing typed (`--replace`: the page's own Forget the password first, then given again) | next |
| kept already, NOT checked (left) | it keeps one and uses that relay, but the page could not reach the relay to check it | next (`--replace` gives it again, and the page checks it) |
| WRONG on this headset | the relay refused it from the headset though the laptop's check passed (another relay by that name? changed since?) | **the rest stopped** (each wrong try counts against the venue's network: the relay allows 20 a minute an address) |
| too many wrong tries (this network) | the relay holds the headset's network back for a minute | **the rest stopped** |
| NOT kept: the relay not reached | the headset could not reach the relay (the venue's firewall, no internet) | next (its own network) |
| NOT given: another relay | the page uses another relay | said how: `--relay`, or Forget the other's password |
| NOT given / not asked for | no Shared dialog (an older copy), or no question after 8 s | said, `fleet shot` |

Exit 0, 1 (usage, the password or the laptop's check), 3 (a headset not reached), 4 (a headset not given it). `--check`: a
page of the site read where it is, nothing opened or changed in it: *password kept* **no**, or for a kept word the page's
own check on the relay (`pwVerify` without telling the page): **yes, the relay takes it**, **yes, REFUSED by the relay**
(exit 4: `fleet password <name>` gives the new one), **yes, not checked** (the relay not reached from the headset, or the
network held back: then not checked again on the rest); and whether it uses that relay; a headset showing no page of the
site says so. That check is a request to the relay from the headset: a refused word counts as one wrong try there. `--forget`: the site opened, the page's own *Forget the password* pressed (the
dialog opened first, since a page its relay serves names that relay only once Shared has asked); a password kept for a relay
the page does not use now cannot be forgotten there: said how by hand (Quest Browser's settings, the site's data).

**`fleet setup --relay-password [--relay <url>]`**: asked once for the whole setup (hidden, or `FLEET_RELAY_PASSWORD`), held
in memory only, checked once from this computer before any headset (a wrong one: *No headset was set up.*), then given to each
headset's page while it is on the cable, after its settings and before adb goes over Wi-Fi; the end table gains a *relay
password* column, and *By hand* no longer names the relay's password where it was kept. A refusal stops it for the rest of
that setup (*Relay password not given (stopped after q3a's refusal)*), the rest of the setup goes on; exit 5 when one was not
kept. Its end says which headsets were left held from this computer (*Held from this computer: q3a, q3b (each page stays on
<site> in 2D ...)*), and the warning about bench helpers started before this version runs with `--relay-password` as with
`--site`. Without the switch, and with no `relay-password` in the passwords file (42.13), setup is as before; with one there,
setup gives it as the switch does, holding each page on the site in 2D the same way (`--no-relay-password` leaves all of it
out, and is what a refusal at the laptop's check says to run again with).

**The console's Relay password** (42.5): a button in the ticked bar and under each row's *More*, for this app's site chosen in
*Open* (at its own path: a room typed there is left out; the bench page refused) and its relay (the console's own `--relay
<url>` when started with one, else the site's, as above). Its question names the relay, the site in 2D, the stop rule and the
Wi-Fi caveat, and holds a password field, made as the dialog opens and taken out of the page as it closes whatever the answer
(`type=password`, `autocomplete=new-password`, which browsers neither fill nor offer to save as a login, and the password
managers' ignore marks `data-lpignore`, `data-1p-ignore`, `data-bwignore`; no form, no name field beside it; Enter sends;
whether the owner's browser keeps to that is untested). The question says what happens to the pages (*a headset in AR or in a
room is taken out of it*) and that a kept word is checked on the relay by the page and replaced only when refused. The
server refuses what `fleet password` refuses (`relayPwWhy`, a 400 that never echoes it), and a relay on plain http elsewhere
than this computer or the local network. The password goes in the post's body alone, to the console's own server under the same rules as every action
(the cookie, `Origin`, JSON, 8 KB); the server takes it out of the post at once, holds it for that action only (its forms
scrubbed from every line meanwhile, counted, so two actions drop only their own) and lets it go at the end. One check from this
computer, then each ticked headset in the table's order, the cable first; *What was done* gets one line a headset,
*q3x: relay password: kept and accepted, the page uses <relay> now.*, *WRONG on this headset: ...*, *not given (stopped after
q3x's refusal)*; never the password, in the state, the log, a file (nothing goes into `console.json`) or the terminal. A row
whose Shared room column says *waits for the relay's password* shows where to give it from (*More, Relay password gives it from
here*); nothing is done by itself. The console never takes `FLEET_RELAY_PASSWORD`.

**Where the password goes, and where it never goes.** It travels only inside the DevTools connection to the page, as a
`Runtime.callFunctionOn` argument to a fixed function of `fleet.mjs` (`pwType`; never pasted into an expression an error path
could print; an exception in the page is said as *the page threw an error* alone), and in the laptop's one check to the relay
named. Never in a command-line argument (shell history, the process list), an adb argument (the stand-in logs them; a
headset's process list shows them), an address (no `#token=`, no query), a file (`adb.json`, its holds, the console's state and
`console.json`, the mirror's logs, presets), a printed line (every line scrubbed of its forms) or an error. The headset keeps it
in `relayTokens` as a person's typing would; this computer keeps nothing.

**How the test proves it** (round `relaypw`; the stand-in page is v331's Shared dialog: `HOME_RELAY`'s offer, `homeTry`,
`authTry`, `authSaw`, `authForget`, *detect* and *listRooms*, the listeners bound at the dialog's first opening, `HOST` a
top-level `const`; the stand-in relay answers right, wrong (401), none and limit (429), with CORS, and can refuse the pages
alone, hold their network back, or drop the pages' or the laptop's connections): a wrong word stops at the laptop with no adb
command at all and one wrong try in the relay's log; the password never read from a pipe, an empty one and `--relay` with a `?`
refused; over Wi-Fi the line said once and asked (no: nothing opened); kept and accepted through the offered relay (the page
in 2D, held, both fields empty after, the dialog closed); `--check`; kept already left (the page checked it on the relay, nothing typed) and
`--replace`; right at the laptop but refused on q3b: q3b WRONG, q2a and q2b stopped with their pages untouched; limit; away on
each headset, the next still tried; the laptop not reaching the relay (no: adb never asked; `--yes` goes on); a relay that asks
(its own page, `#shPass`); a copy offering none with `--relay` (opened again with `#relay=`); `--forget` then `--check`; the
cable taken over Wi-Fi (DevTools forwarded over the cable's serial, never the Wi-Fi address; no question); at a terminal
(`script(1)`'s pty) the question hidden; setup with the switch (given on the cable before `tcpip`, the column), refused on the
first (the second not given, the setup going on), a wrong word (no headset set up), the variable without the switch (said,
unused); the console (the hint, the field's type and autocomplete, emptied by Escape and as it is sent, Enter, kept on one row,
the wrong word and the stop rule on two ticked, a post without the cookie refused, an empty password or one with a room refused
without echoing it). Since the review (42.12): the relay's password changed (`--check` REFUSED with the page told nothing,
then a plain run: the page lets the old one go itself and takes the new one), a kept word the headset cannot check (left,
said), `--replace` with the laptop's check not reached (refused, no page touched), two headsets on the cable (no question, the
pages' line), a relay on plain http on the internet, a 3-character password and one with the euro sign (refused before adb,
none printed; the console's server too), Ctrl+C while the page checks it (130, the field emptied and the dialog closed
first), DevTools dropped meanwhile (found again, the outcome read, the fields emptied), setup's held line, the console's field
(`new-password`, the only password field, no form, gone after Escape and after sending). **The secrecy proof**, with the
test's own words: the first password, the second (the relay's after its change: quotes, a backslash, a dollar, a space, a per
cent sign and an accented letter) and the wrong word, each in every form it could come back in (as typed, JSON-escaped, as an
address part, sh-quoted, its inside sh-escaped, backslash-escaped, base64 of its UTF-8 and Latin-1 bytes; each file read for
both byte forms): in no stdout or stderr of any run (a run still going or cut off by its time included), no adb command line
the stand-in logged, no address any page was given or either relay saw (every navigation recorded), no console message or
page error of the stand-in headsets' pages or the console's page, no file under the run's folders (`adb.json` and its holds,
the logs, the stand-in's state, the console's files), no file new in the computer's temporary folder during the round (the
headless browser's own profile left out: it stands for the headsets' storage, where the page keeps the password by design),
not in the console's state or *What was done*; and the stand-in adb, given the passwords' SHA-256 (`SHIM_SECRET_SHA`, comma
separated), hashes each of its arguments and environment values at every call and notes a match by name or place only: a
probe shows it sees `FLEET_RELAY_PASSWORD` in its environment and the second password as an argument when they are there,
and across every run (the variable set for the tools each time) it saw nothing. That probe covers adb's children only: no
other program is started by these commands (scrcpy only by `mirror`, which never has the password), and none is probed.

What only a headset shows: whether Quest Browser's 2D page takes the field and Enter from DevTools as Chromium does (the
stand-in is desktop Chromium's), and whether its focus or keyboard gets in the way; whether a headset on the venue's Wi-Fi
reaches `main.lab.lbi-netmed.com` (a firewall or a captive portal: *NOT kept: the relay not reached*); whether a real page's
`relaySaw` lets a refused kept word go as the stand-in's does (written again from v331's `authSaw`). Left: nothing of the
brief; the relay's own limit (20 wrong tries a minute an address, the venue's headsets all behind one address) is why the
first refusal stops the rest.

**42.12 The review of `fleet password` (10 December 2026).** A review of 42.11 found 16: 1 medium, 15 low (some the same
finding twice); each taken, the low ones too, none left (the code marks each place with *(EV review of fleet password)* or
*(EV review, finding N)*; the tests are round `relaypw`):

| Finding | Ended |
| --- | --- |
| medium: a kept password was never checked on the relay, so a stale one read *kept already (left)*, and `--check` said *yes* from `relayTokens` alone | fixed: the page checks its kept word on the relay (`pwVerify`) before the dialog and when the dialog shows one kept; refused, the page lets it go (`relaySaw`) and the new one is given; not reached, *NOT checked* said; `--check` says whether the relay takes it, exit 4 when refused (42.11, item 4 and the table) |
| low: the stand-in never drove the *stale* path with a changed password | fixed: the stand-in page has v331's `relaySaw`; the round changes the relay's password after a page kept the old one (`--check`, then a plain run) |
| low: Ctrl+C or a dropped DevTools link left the word in the page's field and the dialog open | fixed: `PW_LIVE` and `pwLiveEnd` in main's `quit`, the questions' and setup's Ctrl+C and the console's stop; the connection found again when it drops; tested by a Ctrl+C and a drop while the page checks it |
| low (twice): a password under 4 characters was never scrubbed | fixed: refused (`relayPwWhy`) here and in the console's server |
| low: plain http to any host sent the password in the clear with no word | fixed: refused unless local; a local one said once (42.11) |
| low: a character above U+00FF read as *not reached* | fixed: refused before any check (`relayPwWhy`), and `relayPing` says `badchars` before any fetch |
| low (twice): the console's field had `autocomplete="off"`, which Chrome and Edge ignore on a password field | fixed: `new-password`, the password managers' ignore marks, the field made as the dialog opens and taken out as it closes, no form; untested on the owner's browser |
| low: the secrecy proof looked only for the raw word and one address form, with a word of letters and digits | fixed: a second password with quotes, a backslash, a dollar, a space, a per cent sign and an accented letter; every form scanned |
| low: the proof's scope (files outside the run, a run cut off, the pages' console, children but adb) | fixed: new files in the temporary folder, every run's output as it goes, the pages' console and errors; that the probe covers adb only is said (above) |
| low: several headsets on the cable were asked, against the brief; `--replace` with the laptop's check not reached forgot a working word before an unchecked one | fixed: asked only over Wi-Fi, the pages' fate said as a line; `--replace` needs the laptop's check |
| low (twice): *is left* read as *left alone* | fixed: *a headset in AR or in a room is taken out of it: the page goes to <site> in 2D*, in the line, the console's question, this part and the runbook |
| low: setup `--relay-password` left the headsets held without a word, and the old-helper warning ran only with `--site` | fixed: setup's end says the held line; the warning runs with `--relay-password` too |
| low (twice): the docs said the variable was out of the environment, not that it stays in the process's own start environment | fixed: *not inherited by any process it starts*, and the start environment said (item 1); bash's way without `export` |
| low: the password was asked before the headsets were reached | fixed: reached first; none reached, nothing asked or checked (exit 3) |

**42.13 The passwords file: the venue Wi-Fi and the relay's password written once on the laptop (11 December 2026).** The
owner, 11 December 2026, for the event on 14 December, after trying `fleet password` on q3x and q2s: each headset gets the
venue Wi-Fi and both passwords when it is first added to the fleet (`fleet setup` on the cable), and "also give the option to
read all from a text file so that i do not have to type it each time". This relaxes the room rule that the relay's password
is never in a file (AGENTS.md, Shared rooms), for these laptop tools only and on the owner's word: the file is the owner's, on
the laptop, outside every repository; the tools READ it and never write, copy, move or print it (one exception since 18
December 2026: `fleet watch` writes its `relay-password` line, typed hidden by the owner, 42.16). Everything else of 42.11's
secrecy stays. Tools only (`fleet.mjs`: `pwFileParse`, `pwFileWhere`, `pwFileLoad`, `pwFileLine`; `console.mjs`,
`console/`); no shell, relay or package change. **Untested on any real headset and on the owner's Mac when written** (round
`pwfile` of `tools/bench/adb/test.mjs`, stand-ins only, on Linux).

The file, plain UTF-8 text written by hand (on a Mac: `nano ~/fleet-passwords.txt` after `touch` and `chmod 600`, or TextEdit
in plain text with its substitutions off; the runbook, `docs/event-runbook.md`, *The password, on every device*, says how):

```
# fleet-passwords.txt: the event's passwords (keep it outside the repository)
wifi: Venue Hall
wifi-password: the venue's Wi-Fi password
wifi-security: wpa2
relay-password: the relay's password
relay: https://main.lab.lbi-netmed.com
```

One `label: value` a line; the labels in any case. `wifi`: the network's name, as `--ssid` (1 to 32 bytes). `wifi-password`:
as a typed one (8 to 63 bytes, no 64-digit hex key, no control character). `wifi-security`: `wpa2`, `wpa3` or `open`, as
`--security` (left out: wpa2). `relay-password`: as `fleet password` takes one (`relayPwWhy`: 4 characters or more, none above
U+00FF). `relay`: the relay's address written whole, with `https://` (or `http://` on this computer or the local network, or
`wss://`, `ws://`), as `--relay` takes it; a value without one is refused, so a relay password written on that line by
mistake is never taken for an address and printed (left out: the site's own relay, as 42.11). Any label may be left out. Lines
starting with `#` and blank lines are skipped (a `#` inside a value is part of it); a UTF-8 BOM and CRLF line ends are taken
(Windows' Notepad). The value is the text after the first colon, its surrounding spaces trimmed: a password that starts or
ends with a space cannot be written here (type it, or give it in `FLEET_WIFI_PASSWORD` or `FLEET_RELAY_PASSWORD`). **The file
of before**: a file with no known label is the `--password-file` of before, its first line the Wi-Fi password (*From <file>:
the Wi-Fi's password (read as the old file without labels: its first line).*), only when that first line is not blank and not a
comment and no line starts with a "word:" (a letter, then up to 29 letters, digits, spaces, `-` or `_`, then a colon). So a
file whose every label is misspelt (*Wi-Fi:*, *Wi-Fi password:*, *relay pasword:*), one that starts with a comment (the example
above with every label misspelt), an empty one or one of comments alone is refused line by line and never sent as a Wi-Fi
password (review of the passwords file, findings 1 and 8); the refusal adds *The file of before, with no label, has the Wi-Fi
password on its first line, no comment above it and no line starting with a "word:"; a password with a colon in it goes on a
line wifi-password: ...*. The old file's password is checked as a typed one (no control character). A file that is not UTF-8
text (a NUL, or a byte UTF-8 does not read: UTF-16, older Notepad's *Unicode*) is refused whole: *line 1: not plain UTF-8 text
...: save it as UTF-8* (finding 13).

A fault is said by its line number and label alone, never the line's text (a mistyped line may be a password), and stops
`setup`, `password` (giving) and `console` before anything is done (exit 1): no colon, a label not ours, a label twice, an empty
value, a value the command would refuse. *The passwords file /Users/x/fleet-passwords.txt is not taken: line 3: not one of the
labels (wifi, wifi-password, wifi-security, relay-password, relay); line 5 (relay-password): empty. Each is said by its line and
label alone, never its text (a mistyped line may be a password). Fix the file, or run with --no-password-file. Nothing was
done.* `ready`, `preflight`, `password --check` and `--forget`, which need a name or an address at most, say the same refusal
(any of this section's: a fault, a git working tree, a file that does not read) as a warning ending *Going on without it (this
command needs nothing from it but a name or an address).* and go on without the file, so a slip in the relay's line never stops
the morning check (findings 4 and 15).

**Where it is looked for**, once a command: `--password-file <file>`; else `FLEET_PASSWORD_FILE` (a path, so it can be set
once in `~/.zshrc`: `export FLEET_PASSWORD_FILE=~/event/fleet-passwords.txt`); else `fleet-passwords.txt` in the home folder
(`os.homedir()`: `/Users/<you>` on a Mac, `C:\Users\<you>` on Windows), only when anything is there (`lstat`: a broken link
at that place is said, *does not read (ENOENT)*, never taken for no file; finding 12). `--no-password-file` reads none of the
three (with `--password-file`: refused). A leading `~` is the home folder (a quoted `"~/..."` the shell left as it is). A file
named by the first two that is not there is refused (*does not read (ENOENT). Nothing was done.*). **Who wins**: the command
line and the environment: `--ssid`, `--security`, `--relay`, `FLEET_WIFI_PASSWORD` and `FLEET_RELAY_PASSWORD` over the file,
each said once by label, never a value (findings 7 and 10): *Not taken from /Users/x/fleet-passwords.txt: --security wins over
its wifi-security; FLEET_WIFI_PASSWORD wins over its wifi-password.* (Before the file had labels, `--password-file` won over
`FLEET_WIFI_PASSWORD`; now the variable wins, and this line says so.) The file's `relay` wins over the relay of `--site`, since
its `relay-password` belongs to it; when the two differ that is said: *The passwords file's relay (main.lab.lbi-netmed.com) is
used, not the relay of --site stories.lab.lbi-netmed.com/ (stories.lab.lbi-netmed.com): the file's relay-password belongs to
it. --relay <url> chooses another.* Each command says once which file and which labels it took, never a password, the relay's
host whenever its address is taken (finding 5): *From /Users/x/fleet-passwords.txt: the Wi-Fi's name, password and security,
the relay's password and address (main.lab.lbi-netmed.com).*

| Command | Takes from the file | Asks |
| --- | --- | --- |
| `fleet setup` | `wifi` (no `--ssid`), `wifi-password` (no `FLEET_WIFI_PASSWORD`), `wifi-security` (no `--security`), `relay-password` (given on the cable as `--relay-password` does, without the switch; not with `--no-relay-password` or `FLEET_RELAY_PASSWORD`), `relay` (no `--relay`) | each headset's name only (Enter takes the suggestion; `--name`: nothing); first a line of what it does with each headset (*For each headset on the cable: its name (Enter takes the one suggested); joins "Venue Hall" (wpa2, the password given); the relay's password given on the cable (main.lab.lbi-netmed.com, checked once from this computer before the first headset): its page opened on stories.lbi-netmed.com/ in 2D for it and held from this computer (a bench headset leaves bench mode; --no-relay-password: none of this); the day's settings set; adb over Wi-Fi.*, findings 8 and 9). One more question can come: where this computer does not reach the relay, *Go on with the headsets? [y/N]* (42.11; `--yes` answers it). A refusal at that check (a stale password in the file, a relay holding back) stops before the first headset and adds *Run again with --no-relay-password to set up the headsets without it (or correct relay-password in <file>).* |
| `fleet password` | `relay-password` (giving it; `--check` and `--forget` take none), `relay` (no `--relay`) | over Wi-Fi the caveat's question alone (`--yes` skips it); the check from this computer first and the stop rules of 42.11 as before; `--check` and `--forget` go on without a faulty file (said) |
| `fleet console` | `relay-password`, held for the console's run, and `relay` (no `--relay`), read as it starts | Relay password's question gains a button, *Use the password from fleet-passwords.txt* (focused; the typed field stays beside it), which posts `fromFile: true` and no password: the console's server gives its own copy. Both at once, or the button where none was read: refused (*nothing was given*). The state tells the page the file's path and name only (`pwFile`, `pwFileName`) |
| `fleet ready`, `fleet preflight` | `wifi` (no `--ssid`): the network checked against, its name alone | nothing more; the passwords let go as the file is read |
| every other command | nothing: the file is not read | |

**Safety.** (1) A file inside a git working tree is refused: from its real path (links followed) every folder up is looked at
for a `.git` (a folder, or a worktree's or submodule's file): *The passwords file ... lies inside a git working tree (<dir>):
keep it outside the repository, so it can never be committed, such as ~/fleet-passwords.txt in your home folder (read by
default). Nothing was done.* (a link names its real place: *, which is <real>,*). Where the tree holds the home folder too (a
dotfiles repository, `~/.git`), the home folder is no way out and the words say so (findings 3 and 11): *... your home folder
is inside that tree too (a dotfiles repository?), so ~/fleet-passwords.txt is no way out. Keep it in a folder outside <dir> (on
a Mac, for example /Users/Shared/fleet/fleet-passwords.txt, made yours alone with chmod 600), named with --password-file <file>
or FLEET_PASSWORD_FILE.* Not a file, or over 64 KB: refused. (2) On macOS and Linux a file other users may read or write
(`mode & 0o077`, as TextEdit's and nano's 644 is) is warned of, the command going on: *... may be read by other users of this
computer. Make it yours alone:*, then the line alone: `chmod 600 /Users/x/fleet-passwords.txt`. Also warned of (finding 5): a
file of another user's (*belongs to another user of this computer (user id N), who could change it*), and a folder other users
may change without the sticky bit, or owned by another user than you or root (*is in a folder other users of this computer may
change (<dir>): they could put another file in its place*), since a replaced file could name another relay for the password.
`/tmp` and `/Users/Shared` have the sticky bit: no word. Windows: no check (a home folder is the user's alone by default). (3) Read once a command and held in memory until it ends
(the console: until it stops), each password in fleet's scrub list meanwhile (the console's counted, so one action's end keeps
it scrubbed); ready and preflight let the passwords go at once. (4) Never written, copied, renamed or touched: its bytes and
modification time stay as they were. (5) Its values reach no log line, link, address, argument, adb command line, child's
environment, the console's page, state or What was done, or any other file. The Wi-Fi password reaches a headset as before
(42.3: `cmd wifi connect-network` on adb's standard input, `shell -T`), the relay's as in 42.11 (typed into the page's Shared
dialog over DevTools, on the cable in setup).

**How the round proves it** (`pwfile`, stand-ins only): parsing (labels in any case, a BOM, CRLF, comments, blanks, the file of
before with a line after it); never the file of before by mistake (every label misspelt, an empty file, a comment first, a
password line with a "word:" line after it, a "word:" start, a control character, comments alone, UTF-16, a NUL: each refused
by line, nothing taken); a faulty file, one whose every label is misspelt and one in UTF-16 refused by password and setup,
each fault by line and label, its lines' text nowhere, adb never asked, while ready and `password --check` say it and go on;
the order `--password-file`, `FLEET_PASSWORD_FILE`, the home folder's (HOME and USERPROFILE a folder of the round's),
`--no-password-file`, `--ssid` winning (said), a `~`, a missing file (ready goes on); a git working tree refused (a `.git`
folder, a worktree's `.git` file, a link into one) before adb, a home folder that is a git tree itself (a folder outside it
suggested, never the home folder), a broken link at the default place (said; ready goes on), ready going on past each; the
`chmod 600` line, a folder others may change (no sticky bit; the sticky bit: no word), a file of another user's (when the test
runs as root); preflight and ready taking `wifi`; setup asking nothing but the names, the plan line, joining the file's network
(the stand-in adb checks the password's SHA-256), giving the relay's password on the cable (DevTools forwarded over the cable
before `tcpip`); `--no-relay-password`, `FLEET_WIFI_PASSWORD` and `--security` over the file (said by label); one headset by
`--name` asking nothing; an open network from the file (`wifi-security: open`); a stale `relay-password` stopping setup before
any headset with the `--no-relay-password` hint, and `FLEET_RELAY_PASSWORD` winning over it; the file of before read by setup
(said as such), taking nothing in `fleet password` and the console; `fleet password` with the file (`--yes`: nothing asked;
over Wi-Fi the caveat's question alone; `FLEET_RELAY_PASSWORD` and `--relay` winning, said, the variable's wrong word stopped
at this computer; the file's relay over `--site`'s, said), `--forget`; the console's button (its post carries no password:
kept and accepted) and `--no-password-file` (no button, refused). **The secrecy proof** extended: four words in the files (the
Wi-Fi password with a space and a `#`; the relay's with quotes, a backslash, a dollar, a space, a per cent sign and an accented
letter; an old password on a comment line and on the faulty files' mistyped lines; a wrong one in `FLEET_RELAY_PASSWORD`), each
in relaypw's eight forms and, since the review (finding 2), its first six characters, its random end, and the whole word in
lower and upper case, in no run's output, no adb command line, adb's environment, argument or standard input (the stand-in
adb is given each word's SHA-256, its length and a rolling hash, so it notes a word inside a longer variable, argument or `adb
shell -T`'s input too, by place alone; the Wi-Fi's password alone allowed on that input; a probe proves each look first), no
address a page was given or a relay saw, no message of the pages or the console's page, no text, field value or request body of
the console's page, no console state or What was done, no file under the run's folders but the passwords files (and the probe's
own), none new in the temporary folder; and every passwords file's bytes, modification and change times unchanged and its
folder's listing the same after every run (its access time is left out: reading moves it). The test empties
`FLEET_PASSWORD_FILE` and runs with a home folder of its own, so a file of the owner's is never read by it.

What only the owner's Mac or a headset shows: TextEdit's plain text (Format, Make Plain Text; with Edit, Substitutions, Smart
Quotes, Smart Dashes and Text Replacement off and Edit, Spelling and Grammar, Correct Spelling Automatically off, since each can
change a password's characters; and the name it saves, not *fleet-passwords.txt.txt*) and the mode it writes; the copies the
Mac itself keeps (TextEdit's Versions, iCloud for Desktop and Documents, Time Machine; the runbook says how to avoid them);
zsh's `~` and `~/.zshrc`; the real path of a file under `/var` or `/tmp` (`/private/...` on a Mac: the git check follows it);
whether a real Quest joins with the file's password and keeps the relay's (as 42.3 and 42.11). Left: nothing of the brief;
AGENTS.md's room rule on the relay's password (Shared rooms) is worded by the main conversation.

**42.14 The review of the passwords file (11 December 2026).** A review of 42.13 found 16: 5 medium, 11 low (some the same
finding twice); each taken, the low ones too (the code marks each place with *(EV review of the passwords file, finding N)*;
the tests are round `pwfile`, and the setup round's file of before):

| Finding | Ended |
| --- | --- |
| 1, 8 (medium): a file with no label spelt right was read as the file of before, its first line (a comment, a misspelt label line) sent as the Wi-Fi password, the relay's line never read, nobody told; an empty file too | fixed: the file of before only when its first line is not blank or a comment and no line starts with a "word:"; otherwise each line refused by number (*not one of the labels*, *no colon*) with a word on the file of before; an empty file or comments alone refused; tests for misspelt labels, an empty file, a comment first. The From line names it *read as the old file without labels* |
| 2 (medium): the secrecy proof did not look at adb's standard input, a word inside a longer variable, the console page's own posts and text, a cut-off or case-changed copy, or a sibling file left beside the passwords file | fixed: the stand-in adb looks inside every variable, argument and `shell -T`'s input by a rolling hash and SHA-256 (the Wi-Fi password alone allowed on that input), proven by a probe; the console page's text, field values and request bodies scanned; each word's first six characters, random end, lower and upper case searched; the change time and the folder's listing compared after every run. The access time is not: reading moves it |
| 3, 11 (low): a home folder that is a git tree itself (a dotfiles repository) refused the default file and the words then suggested the home folder; the tree was not named as such | fixed: where the tree holds the home folder, the words say so and name a folder outside it (on a Mac `/Users/Shared/fleet/`), with `--password-file` or `FLEET_PASSWORD_FILE`; the runbook says the same |
| 4, 15 (low): a fault in the default file stopped ready, preflight, `--check` and `--forget`, which need a name or an address at most | fixed: those say the refusal as a warning and go on without the file; setup, giving and the console still stop. The chmod line is still said by every command that reads the file: the file holds the passwords whichever command reads it |
| 5 (low): no warning for a file of another user's or a folder others may change; the relay's host not said before its password went there | fixed: both warned of (the sticky bit, as `/tmp`, not); the From line names the relay's host whenever its address is taken |
| 6 (low): the runbook did not name the copies editors and the Mac keep (TextEdit's Versions, nano's backups, iCloud, Time Machine) | fixed: the runbook says where to save it (the home folder, not Desktop or Documents), to delete a `~` or `.save` copy, that Time Machine keeps one, and to delete the file after the event |
| 7 (low): `FLEET_WIFI_PASSWORD` now wins over the file (before the labels, `--password-file` won), and nothing said a file's value was passed over | fixed: *Not taken from <file>: ... wins over its <label>.* for `--ssid`, `--security`, `--relay`, `FLEET_WIFI_PASSWORD` and `FLEET_RELAY_PASSWORD` |
| 9 (medium): with the file's relay-password a refusal at the laptop's check stopped all of setup with no word on how to go on; the question where the relay is not reached was not said | fixed: the refusal adds *Run again with --no-relay-password to set up the headsets without it (or correct relay-password in <file>).*; the plan line says the check comes first; the question is in the table above and the runbook. Setup still stops on a refusal rather than going on without it: a stale password is mended in the file, and a fleet set up without it would need `fleet password` later |
| 10 (low): the file's relay won over the relay of `--site` unsaid | kept, said: the file's relay-password belongs to the file's relay, so the pair stays together; a line says so when the two differ, `--relay` chooses another; tested |
| 12 (low): a broken link at the default place was taken for no file | fixed: `lstat`, so it is said (*does not read (ENOENT)*) |
| 13 (low): the file of before skipped the control-character check; a UTF-16 file or one with a NUL was read as text | fixed: the same check as a labelled `wifi-password`; a NUL or a byte UTF-8 does not read refuses the file whole (*save it as UTF-8*) |
| 14 (low): the runbook named only Smart Quotes for TextEdit, nano's file made with 644 | fixed: nano first, after `touch` and `chmod 600`; for TextEdit Smart Quotes, Smart Dashes, Text Replacement and Correct Spelling Automatically off, and the name checked (not `.txt.txt`) |
| 16 (low): the round left out misspelt labels, an empty file, an open network from the file, `FLEET_RELAY_PASSWORD` in setup, a stale relay-password, the file of before after the change, UTF-16 and the file's relay against `--site` | fixed: each added (the file of before: setup, password and the console) |

**42.15 The event kit: one line, then the console in the browser (16 December 2026).** The owner, 16 December 2026: "Event
setup streamline, like no manual commands etc, maybe one command then it opens a webpage and the rest can be done from there
... preferably a launcher or something so noobs can handle it"; on the plan: "make the launcher script so that it also works in
windows cmd or powershell and linux if that is easy". Tools and docs only (`tools/bench/adb/kit/`, `fleet.mjs`, `console.mjs`,
`console/`); no shell, relay or package change, no new `VERSION` (nothing in `sw.js` `SHELL` or the relay's `APP_FILES`
changed). The runbook: `docs/event-runbook.md`, "The launcher". **Untested on macOS, on Windows and on any real headset when
written**: the sh launcher was run for real on Linux (real Node and platform-tools downloads, the tools from a local stand-in for
the branch, since `dev` did not hold the kit yet), the PowerShell one under PowerShell 7 on Linux up to Node's unpacking (the
Windows `node.exe` cannot run there), the rest against stand-ins (round `kit` of `tools/bench/adb/test.mjs`).

| Part | What it does |
| --- | --- |
| The one line | From the `main` branch (the owner, 17 December 2026; *Whose code it runs*, below). macOS and Linux, in Terminal: `sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.sh)"`. Windows, in PowerShell: `[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.ps1 \| iex` (the first part turns on TLS 1.2 for Windows PowerShell 5.1); in cmd, `event-kit.cmd` (downloaded and double-clicked, or its line), which runs the same script through `powershell -ExecutionPolicy Bypass` and, offline, the copy the kit keeps. `sh -c "$(curl ...)"` rather than `curl ... \| sh`: the script is whole before it starts (a cut-off download runs nothing) and its standard input stays the terminal, so its questions and nano work; the script is one function called on its last line for the same reason. The PowerShell script is plain ASCII (5.1 reads a download with no charset as Latin-1) and never calls `exit` (under `iex` it would close the window) |
| The kit's folder | One folder of the user's, no administrator, Homebrew, git, Xcode tools or profile edit: macOS `~/Library/Application Support/networks-event-kit`, Linux `${XDG_DATA_HOME:-~/.local/share}/networks-event-kit`, Windows `%LOCALAPPDATA%\networks-event-kit`; `EVENT_KIT_HOME` names another. It holds Node, `platform-tools/`, `app/` (the tools), `kit.mjs`, `manifest.txt`, the `fleet` (`fleet.cmd`) wrapper and, if the user puts it there, `scrcpy/` |
| The manifest | `tools/bench/adb/kit/manifest.txt`: `node <version>` (22.24.0, the LTS of 7 December 2026) and `file <path>` for each file the tools need from the branch (the kit's own five, `adb.mjs`, `fleet.mjs`, `console.mjs`, `systrace.mjs`, the README, the console's page, `headsets.css`, the B612 fonts with their licence, the icon). The launchers and the test read the same file; the test walks every import of `adb.mjs`, `console.mjs` and `kit.mjs`, the files the console serves and the stylesheet's `url()`s, and fails when one is not listed. A path up, an absolute path, a backslash, a file twice, no or a second Node line: refused |
| Node | The launcher (sh or PowerShell) fetches the manifest, then Node's official build for the system and processor (macOS and Linux x64 and arm64, a Mac under Rosetta given arm64; Windows x64 and arm64; 32-bit refused) from nodejs.org with that version's `SHASUMS256.txt`, and uses it only when its SHA-256 matches (`sha256sum` or `shasum -a 256`; `Get-FileHash`). It stays until the manifest names another, then the old one is removed. It is unpacked into `<kit>/node-unpack` and its folder renamed into place whole, so an unpacking cut short (Ctrl+C, a closed window, a sleeping laptop) leaves no Node that the next run would take as whole; the sh launcher also fetches again a Node that does not answer `node -v` (review finding 3). Windows unpacks with its own `tar.exe`, `Expand-Archive` where there is none. A proxy in `HTTPS_PROXY` is used by Node's downloads too (`NODE_USE_ENV_PROXY`, not passed on to the console) |
| The tools (`kit.mjs`, step 1) | Every file of the manifest from the same base (`raw.githubusercontent.com/.../main/`; `EVENT_KIT_BASE` names another, https, or http on 127.0.0.1 alone) into `app.new`, then swapped in whole. On the default base the run is pinned to one commit (review finding 2): the launcher asks GitHub which commit `main` is at (`api.github.com/repos/unfriend/airportnetworks/commits/main`, one unauthenticated request, `Accept: application/vnd.github.sha`), fetches the manifest and `kit.mjs` from that commit's raw files and gives it to `kit.mjs` as `--commit`, which fetches every tool from it too: never a mix of two pushes, as raw.githubusercontent.com's cache of a few minutes can serve a branch's files. `EVENT_KIT_BASE` set to `dev`'s raw files (a trial, below) is pinned the same way, to the commit `dev` is at (`.../commits/dev`), so a trial runs as `main` will. GitHub's API not reached (or its hourly limit hit): the branch's files as they come, as before; a failure or `--offline` keeps the copy there was. Run again, everything is brought up to date. A console running already (its lock): said, and nothing replaced under it |
| adb (step 2) | Google's SDK Platform-Tools from dl.google.com, never committed or bundled: Google's `repository2-1.xml`, its stable channel's newest for this system; the size and SHA-1 it lists checked before the zip is unpacked (the kit's own zip reader: no entry or link outside the folder, adb's x bit kept). The first time, Google's terms are named and the user asked (yes by default; with no terminal, yes). Up to date, kept; Google not reached or the archive wrong, the copy there was kept (none: the kit stops and says so) |
| The passwords file (step 3) | `~/fleet-passwords.txt` (on Windows the profile folder) made only when there is none, with its labels alone (`wifi:`, `wifi-password:`, `relay-password:`, and `#` notes), created exclusively and 600, empty, and only then given its labels: on Windows its inherited rights are taken off and the user's alone given (`icacls`, by SID) before anything is written in it (review finding 4). In a terminal it opens in nano (macOS and Linux; TextEdit can change a quote or a dash), Notepad on Windows, else the system's text editor with *Press Enter*. Then each line is said by its label alone: *filled* or *EMPTY*, or the fault 42.13 names, and, while any line has a fault, that the tools take nothing from the file, its filled lines neither (an empty line is a fault: a line not needed is deleted, as the file's own note says; review finding 1); the user is asked whether to open it again. A file there already is never rewritten; its rights are made the user's alone again. The kit writes no value, copies none and prints none |
| The shortcut (step 4) | macOS `Event console.command` on the Desktop; Windows `Event console.cmd` on the Desktop (PowerShell on the kit's copy of `event-kit.ps1`, then a pause); Linux `<kit>/event-console.sh` and an applications-menu entry (`~/.local/share/applications/networks-event-console.desktop`). Each runs the launcher again: everything brought up to date, then the console. Another `EVENT_KIT_BASE` is written into the shortcut, but never `dev`'s (17 December 2026): the shortcut takes `main`, and a trial on `dev` is the line each time, never written down. A laptop set up while `dev` was the default has no base in its shortcut (`dev` was the default, so none was written), but its kept launcher still defaults to `dev`: the first launch refreshes that launcher from `dev`, and the second takes `main` (once `dev` holds this kit). Plus `<kit>/fleet` (`fleet.cmd`), the runbook's fleet commands with the kit's Node and adb |
| Headsets and the console (step 5) | No headset named: said, and in a terminal the user is offered `fleet setup` on the cable at once. Then `fleet console --site <event site> --open-browser` (with `--scrcpy` when `<kit>/scrcpy/` holds it; otherwise a line says where scrcpy comes from: optional, Mirror alone needs it), with the kit's `platform-tools` first on `PATH`. Ctrl+C stops the console; closing the window too |
| `--open-browser` | The console gives its one-time address to the system's opener (`open`, `rundll32 url.dll,FileProtocolHandler`, `xdg-open`; `FLEET_BROWSER_OPENER` names another, for the test) once it listens, and again for each new address Enter prints. No opener, or one that fails within 5 s: said, and the printed address works as before. The trade-off: the address, token and all, now passes through the opener's argument list (seen by this computer's other users for a moment) and the browser's history. It stays the 30 s protection of 42.5: the token trades for the 12-hour cookie for 30 s after its first use and is spent then; a copy read from the history later opens nothing |
| Start a room | A button beside the Room box: POST `/api/rooms` (`{app: 'networks'}`, no version: the first device's) on the console's relay (`--relay`, the passwords file's, or `--site`'s), with the file's `relay-password` as the Bearer when it was read; the code lands in the Room box and the log. The password is never in the page, the state or a line. 401 (with or without the file's password), 429, 503 and no answer each said in words. A relay on plain http anywhere but this computer itself (127.x, `localhost`, `[::1]`), that is one on the local network: refused before anything is sent, since the password would cross that network in the clear (review finding 5; the relay's https address, as `node relay/server.mjs --lan` serves, or the relay's own page). An empty room ends after the relay's `--expire`, 6 h by default |
| End of day | A button: asked first, with the two lists. The proximity override given back on every headset but the owner's (the owner's too when this console's computer opened something on it), as `fleet prox off`; each headset this computer took from its bench page (its hold names the bench id, 42.2) sent back to the bench page and its hold ended, as `fleet open --bench`, 2 s apart. The closing line says what is left by hand: delete the passwords file (and change those passwords if a backup took it), the headsets that failed, Exit in the owner's headset and any headset still in a story, and stopping the console |
| The passwords line | Under the banner: the file read as the console started, which labels are filled and which are not (the relay's password missing in red), never a value; no file: where it would go; `--no-password-file`: said |
| A file with faults | Changed from 42.14 finding 4 (*the console still stops*): a passwords file the tools refuse (an empty line as the launcher leaves it, a mistyped label) no longer stops the console, since the launcher starts the console before the file may be filled. Nothing is taken from it; the terminal and the passwords line say why by line and label alone, never a line's text; Relay password asks for the password, Start a room goes without one. Setup and giving still stop on it |
| No headset named | The console starts all the same (it stopped with exit 3 before), says how to name one, and its table fills in as headsets are named (looked for every 30 s) |

**Whose code it runs** (review finding 2; the branch chosen by the owner, 17 December 2026). The kit trusts the `main` branch of
`unfriend/airportnetworks` on GitHub, over TLS: the launcher, the manifest, `kit.mjs` and every tool are fetched from it at each
launch and run as the user, and `fleet.mjs` reads the passwords file. Node and adb are checked against their makers' own
checksums; the tools are not checked against anything but the commit they come from, since a checksum written in the same branch
would say nothing about who pushed it. Until 17 December 2026 the one line pointed at `dev`, so whoever could push to `dev` ran code
on every event laptop at its next launch, a half-finished push included. Asked where the one line should point, the owner
answered: "The main branch". `main` moves only when the owner says, after trying `dev`; so what runs on event laptops is what the
owner let through, and a change to the kit reaches them only once `main` moves (whoever can push to `main` still runs code on
every event laptop at its next launch). On 17 December 2026 `main` (of 11 December) did not hold the kit yet: until the owner
moves it, the one line fails with a 404 (*Not Found*); a kit set up before, once its launcher takes `main`, says *The kit could not
be fetched from the main branch (it may not hold the kit yet): using the copy there was* and goes on with the copy it has (with
no copy, the launcher stops with the same reason; GitHub's API not reached, it says *Offline*). The one-time console address passes through the opener's
argument list (`--open-browser`, above): accepted, since the token trades once within 30 s.

**Trying a change to the kit** (before `main` moves). `EVENT_KIT_BASE` set to `dev`'s raw files, with `dev`'s launcher, runs
`dev`'s kit once, pinned to the commit `dev` is at (the launcher says *The dev branch at ...*). macOS and Linux, in Terminal:
`EVENT_KIT_BASE=https://raw.githubusercontent.com/unfriend/airportnetworks/dev/ sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.sh)"`.
Windows, in PowerShell: `$env:EVENT_KIT_BASE = 'https://raw.githubusercontent.com/unfriend/airportnetworks/dev/'; [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.ps1 | iex`
(the variable stays set in that window: close it afterwards). In cmd: `set "EVENT_KIT_BASE=https://raw.githubusercontent.com/unfriend/airportnetworks/dev/" & powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.ps1 | iex"`
(the same: close the window afterwards). The shortcut the trial writes takes `main`, never `dev`; the next run from it, or from the
one line, puts `main`'s kit back. Event laptops take `main`: no trial on them on an event day.

What stays by hand, and why: allowing USB debugging and ticking *Always allow* in each headset the first time (Android asks
the wearer); the cable for each headset once (`fleet setup`); typing the passwords into the file (the kit never holds them);
Exit in a headset a person is wearing; deleting the passwords file after the event. scrcpy is not fetched: it is optional,
macOS has it from Homebrew only, and its builds differ by system. Tests (round `kit`): the manifest's coverage and refusals;
the PowerShell script parsed by PowerShell when `pwsh` or `PWSH` is there; the zip reader; Google's list; the passwords report;
the launchers' one commit on `main` (on `dev` for a trial) and Node's unpacking beside (as text), no launcher's code naming `dev`'s files, the shortcut never keeping `dev`'s base, `--commit` (every file from that commit, a wrong one refused); a
whole `kit.mjs` run from stand-ins and its reruns (up to date, a damaged archive refused, Google not reached, offline, the file made
600 again, no value in any output); `--open-browser` with a stand-in opener; Start a room (right and wrong
password, unconfirmed); the page's passwords line, Start a room and End of day (proximity on all but the owner's, the bench
headset back on its bench page, the closing line); a console with no file, no headset and no opener; a console with a faulty
file; Start a room refused on a plain-http relay on the local network. `test.mjs` refuses a round named without `--only`, and a
name no round has, rather than starting every round.

**42.16 `fleet watch` asks for the relay's password and keeps it in the passwords file (18 December 2026).** The owner, 18
December 2026, after starting `fleet watch` in a new terminal window with no `NOTES_TOKEN` (every helper said *no NOTES_TOKEN:
jobs and statistics need it* and *The relay wants its password*, and for an hour none reached the relay): "the fleet watch
should ask for its password if it does not have it and save it on the computer if possible so it survives restarts". Asked
where, the owner chose the passwords file (42.13). This lifts 42.13's *never written* for one line and one command: `fleet
watch` alone writes `relay-password` there, a password the owner typed hidden and the relay took. Tools only (`fleet.mjs`:
`watchRelay`, `relayPwOfFile`, `helperRelayPw`, `pwFileWriteRelay`, `watchPassword`; `adb.mjs` reads the file through
`helperRelayPw`). **Untested on the owner's Mac (hidden typing in zsh), on Windows and the file's mode there** (round
`watchpw` of `tools/bench/adb/test.mjs`, stand-ins only, on Linux, the terminal through `script(1)`).

Where the password comes from, once, before any helper starts, each said by its label and never by its value:

1. `NOTES_TOKEN` when set (*The relay's password for the helpers: NOTES_TOKEN (the passwords file is not read for it).*):
   nothing is read, asked, checked or written; the helpers inherit it as before.
2. Else the passwords file's `relay-password` (the file found as the other fleet tools find it: `--password-file`,
   `FLEET_PASSWORD_FILE`, `~/fleet-passwords.txt`; `--no-password-file` reads none), only when the file's own `relay` line
   is absent or names the same origin as the relay the helpers ask (`--relay`, else `NOTES_RELAY`, else the bench site's
   origin: `watchRelay`). Every refusal and warning of 42.13's reading stays, said as a warning with *Nothing is taken from it
   or written into it.*; watch goes on. Two exceptions: an empty `relay-password:` line alone (the event kit's file as it comes,
   42.15), and a file with no line yet (empty, made by `touch`, or comments alone), are no fault for watch: the place to write.
   The `relay` line is looked at first: a file whose `relay` names another relay is that relay's, with a `relay-password` or
   without one: *Not taken from <file>: its relay-password belongs to the relay on its relay line (<host>), not <host>, the
   relay asked here.* (or, with none in it, *Nothing written into <file>: it is kept for the relay ...*).
3. Else, at a terminal, asked once, hidden (`lineIn`'s question: *The relay's password for the helpers (<host>; not shown;
   Enter alone: start without it):*). Enter alone starts the helpers without it.

A password from the file or typed is checked before the helpers start with one cheap request that needs it: `GET
<relay>/api/ping`, first without the password (never a counted try), then with it (`relayPing`, as `fleet password` checks
it); it lists no helper and no headset in `status`. Taken: *The relay at <host> takes ...*. Refused (401): *The relay at
<host> refused the passwords file's relay-password (<file>).* or *refused the password typed: try again (it is
case-sensitive).*, then asked (again) at a terminal, three tries at most (one `relayPwWhy` refuses counts); after the third
the helpers start without it, as before, and nothing is kept. The relay not reached (or holding the network back, or not
answering as this app's relay): the password is given to the helpers for this run, *not checked*, and not kept. A relay that
wants no password: none is given.

Keeping it: a typed password the relay took is written into the passwords file under `relay-password` (`pwFileWriteRelay`):
the file made when there is none (`~/fleet-passwords.txt`, or where `--password-file` or `FLEET_PASSWORD_FILE` names it; mode
600 on macOS and Linux; its one comment line *# fleet-passwords.txt: the event's passwords for the headset tools
(tools/bench/SPEC.md 42.13). Keep it outside any repository, yours alone.*); in a file that is there, every other line,
comment, BOM and line end byte for byte, its `relay-password` line replaced (only after the relay refused it) or filled, else
the line added at its end; written through a temporary file beside it and a rename, the file's mode kept; read back first and
not written if it would not read as written. Said: *Made <file> (yours alone: mode 600) with the line relay-password ...* or
*Wrote into <file>, replacing the refused one, (its other lines as they were) the line relay-password ...*; never the value.
Never written: a file the reading refuses (inside a git working tree, not a plain file, over 64 KB, a fault); a file whose
`relay` line names another relay, whether it holds a `relay-password` or not (it is asked at each start, and said why); the old file without labels; with
`--no-password-file`; with `--no-save-password` (asked, used for this run, not kept); without a terminal.

The helpers get the password only as `NOTES_TOKEN` in each one's environment: never an argument, a printed line (it is
scrubbed from every line, the helpers' too), adb.json, a trace or the relay beyond its `Authorization` header. Each helper is
started with `--no-password-file`, so it never reads the file itself: the password, or none, is `fleet watch`'s choice.
Without a terminal and with no password anywhere nothing is asked: *The helpers start without the relay's password (jobs and
statistics need it): NOTES_TOKEN is not set, the passwords file holds none for <host>, and this input is not a terminal, so
none is asked. Run fleet watch once in a terminal (it asks, hidden, and keeps it in <file>), or write relay-password: <the
password> into that file.*

The same reading (step 2, no asking, no writing) for the other commands that need `NOTES_TOKEN`: the helper run by hand
(`adb.mjs watch` and `adb.mjs check`, which take `--password-file <file>` and `--no-password-file` too) and `fleet
preflight`'s table (40.2; the file is then read with its passwords, not the Wi-Fi's name alone). A helper's *The relay wants
its password* adds *or run fleet watch once in a terminal (it asks and keeps it in the passwords file)*.

Tests (round `watchpw`, one stand-in headset, the stand-in relay's `/api/ping`): `NOTES_TOKEN` wins, the file not read or
written; the file's password taken, nothing asked, the file byte for byte; no file at a terminal: asked, made 600 with the
one comment line, the next start asks nothing; a wrong one typed: asked again, nothing written until one is taken, three wrong:
started without; the file's refused: its line replaced, CRLF, comments and mode kept; no terminal: the line above; the file
inside a git working tree; another relay's file, with and without a `relay-password`; the relay not reached; the password in
no printed line, adb.json, adb command, argument or address, and in the helper only as `NOTES_TOKEN` (its command line and
environment read from `/proc` while it ran); `--no-save-password` and `--no-password-file` (asked, used, nothing written); the
event kit's empty `relay-password:` line and an empty file filled; the old file without labels not written; `adb.mjs check`
run by hand sending the file's password as `Authorization`, and `fleet preflight`'s table sending it with its post.

## 43. Presenter mode and stories switched off, on the bench (PR, AC, 12 December 2026)

networks-v363 (FORMAT networks-78) added two developer-mode features to shared rooms (`docs/agents/shared-rooms.md`,
"Presenter mode (developer mode)" and "Stories switched off at the circles (developer mode)"): presenter mode (plan row PR,
room key `pres`: one headset in the room points and presses, every other is held, its ray drawn 0 long, its grip and sticks
locked) and stories switched off at the circles (plan row AC, room key `storiesoff`: cards taken off every All stories
circle). `bench/plans/presenter.json` checks both on two to four real bench headsets in one bench room, as a group plan of 37
(`group: { min: 2, max: 4 }`, limit 1,200 s, ttl 1,800 s, the same borrowed settings and the same opening as
`together.json`: the room home, the group's room, join, calibrate twice and *joined*). By hand only, never in an automatic
plan: `node tools/bench/bench.mjs run presenter --hs q3x,q2s` (or up to four, `--hs q3x,q3u,q2s,q2c`; the first named
acts; `--dry` checks it as the relay would and posts nothing).

**43.1 Why a probe.** A script step never runs in a shared room, the bench room too (`bench.js` `scriptFn`: `heldWhy(true)`
says *in a shared room*), and no step kind reads `pres()` or `storiesOff()`, so every check is one probe,
`bench/probes/presenter.js` (10), its `args.do` one of `on`, `roles`, `press`, `menu`, `beam`, `hidden`, `hand`, `presoff`,
`soff`, `cards`, `pick`, `showall`, `clean`. It reads the shell's own hooks (`HOST.collab`, `HOST.room.gripLocked()`,
`sticksLocked()`, `HOST.menu.cards()`, `HOST.home.cards()`, the room log `window.__collabLog`) and the story's pointer
through fixed expressions; `args` are data, each checked. A check that passes returns `{ ok: true, said, ... }`, `said`
first, so `show <member>` reads it on the step's line; one that fails throws a short why, the step's error. Neither the
probe nor its out holds the room's code. A probe needs no release (`sw.js` passes `bench/` through), but a headset loads it
from the site it runs on: it is there once pushed to `dev`.

**43.2 What the plan checks** (23 sync points, 68 steps: the actor's job 59, each seer's 54; the soft steps are rows
marked NO, the hard ones end the group):

- A. Presenter mode. `on` (the actor): Everyone into one story (hello) with presenter mode on in the same write
  (`sameSet(key, { pres: true })`), then every headset in hello at the All stories circle (*in-story*), the actor seeks to
  20 s, paused (*seek-seen*, soft). `roles actor` (every headset): the actor presents, free; every other held by it
  (blocked, grip and sticks locked, the log's *presenter: here*). `press refused` (a seer): the pretend hand aimed at the
  story panel's Explore now with the trigger pressed: the shell's hover at the controller, never the panel, the ray drawn 0
  long, the mode the same here and in the room's clock, and a new *presenter: refused* line in the log since the press (the
  notice's title alone proves nothing: `presStep` showed the same title as the headset was held). `presSay` says nothing for
  a tracked hand's pinch or within 6 s of its last word, so where `session.inputSources[1]` is a hand or a refusal was told
  less than 6 s before, the refusal is not judged (`judged: false`, said on the row) and the rest still is. `menu held` (a
  seer): the headset menu takes its ray, a 0.6 m ray off it, the Spaceship button greyed (no region); `menu free` (the
  actor): the menu takes its ray, Spaceship pressable. The Spaceship button is judged only where a ship could fly
  (the ships' `whyNot()` empty, `HOST.extras.get('ships')` since v373: a right controller connected); elsewhere it is greyed for that reason too and the row says
  *Spaceship not judged* (`ship.judged` false). Nothing on the menu is pressed. While the actor sweeps its pretend ray (16 s)
  a seer draws it (`beam`, `peopleDrawn().rays`; its own rays 0 long, `ownJudged` false where no controller of its own is
  connected and shown) and takes a picture; while the seers sweep theirs the actor draws none of them (`hidden`,
  `presHid`). `press acts` (the actor): the ray on the panel, Explore now pressed, explore here and in the room's clock
  (*press-seen*, soft). `hand` (hard): `presWho` to the other headset whose room id sorts first; `roles handed` on every
  headset (that one presents, every other held, the actor too) and the actor's own press now refused (*swapped*). `press
  auto` (every seer): the new presenter's press on Replay story acts (story mode here and in the room's clock), any other
  seer's (three or four headsets) is refused, its mode not judged since the presenter presses at the same moment
  (*new-press-seen*, soft: every headset in story mode). `presoff` (hard), `roles off` (nobody blocked, the sticks free) and
  a seer's picture; Release (`group same off`).
- B. Stories off. `soff` (the actor, hard): Six handshakes (hello), Flock and Three qubits switched off in one write
  (`storiesOffSet([keys])`, each key one the circles list); `cards off` on every headset while hello still plays
  (`storiesOff()` and `cardsOff()` are the three, none in `HOST.menu.cards()`), every headset at *off-seen* before the
  actor's pick (without it the pick took the circle from under a slower seer's check: three pretend headsets, 12 December
  2026); back to the cards (`group pick all`), `cards off` again with the drawn arc (`HOST.home.cards()`, read only once
  rebuilt for the list on show: a key on every card and as many as `HOST.menu.cards()`, since `home.js` names a card `''`
  while `XR.landRev` is behind `HOST.listRev`, which the key's change bumps; else the step waits and fails *the drawn arc
  not rebuilt*), a seer's picture of the arc (the
  Experiments set after hello: no Six handshakes, no Flock), a seer's pick of hello at its circle refused (`allPickAt`
  false, the circle still at its cards, *stories off: refused*). `showall` (`storiesOffAll()`, hard) and `cards all`:
  `cardsOff()` empty, the keys of the set on show back in the cards and the arc (Three qubits, a main-set story, is checked
  through `cardsOff()` and `storiesOff()` alone while the Experiments set is on show).
- C. End clean: `clean` puts back whatever still holds (one story, presenter mode, stories off; never fails), every
  headset leaves (*left*) and `room clean`.

**43.3 How long.** About 90 s headless (two pretend Quests), 100 s with three; on headsets about 6.5 to 8.5 minutes (the
opening 1 to 1.5, part A about 3.5, B 1, C under 1), up to 4 more while the group's room waits for a slow member.

**43.4 What it cannot show.** Nobody wears the headsets: real hands, how being held feels, the notice read by a person,
holding both sticks (the staff hold), the stick click to the spaceship and the sticks' spin with real sticks (only
`sticksLocked()` is read), sound. The aim at the story panel needs the panel in view where the headset lies; the pictures
are the left eye looking where it lies. A bench headset with no right controller connected has no Spaceship button to
judge, and one whose hand 1 is a tracked hand no refusal notice (the rows say *not judged*). The Experiments set's cards
are read, not opened (`HOST.menu.open` would change the address). One presenter at a time is read from the shared key on
each headset, not counted across them. `roles` reads the last *presenter: here* line of the room log, which keeps 1,000
lines: a plan much longer than about 15 minutes could lose it on a headset whose role never changed (*log as none*). The
probe steps have no limit of their own (`bench.js` `limitOf` gives one only to `script`): a hung probe holds the others at
the next sync point until its `sec` runs out. A physical shared space needs worn headsets.

**43.5 Tests.** `node tools/bench/bench.mjs run presenter --hs <id>,<id> --dry` (ids of eight letters need no relay):
the group passes the relay's `parseGroup`. Before the commit the plan ran once headless (12 December 2026) on two pretend
Quests, `tools/bench/test.mjs`'s `togetherRound` set-up (a relay of its own with `--bench`, each page with the room's
limited menu) in a scratch copy: both members done in 84 s, every step ok, the soft ones too, no room code or password in
the records, both out of the room. After the review's fixes (43.6) it ran again the same way on two pretend Quests (88 s)
and on three (about 100 s, the third seer's `press auto` refused): every step ok. No round of `tools/bench/test.mjs` runs
it yet.

**43.6 The review (12 December 2026)** of the first commit, every finding:

| Finding | Done |
| --- | --- |
| 1 (medium): `press refused` passed on the notice's title, which `presStep` had shown as the headset was held | fixed: a new *presenter: refused* log line since the press is the proof; not judged (said) for a tracked hand 1 or a refusal told within 6 s |
| 2 (medium): `cards off` read the drawn arc as empty while `home.js` named its cards `''` (not rebuilt yet) | fixed: the arc counts only with a key on every card, as many as `HOST.menu.cards()`; otherwise the step waits, then fails *not rebuilt* |
| 3 (low): the Spaceship check passed whenever the ship could not fly anyway | fixed: *Spaceship not judged: <why>*, `ship.judged` false |
| 4 (low): the new presenter's own press after the hand-off was not tried | fixed: `press auto` (every seer), with *new-pressed* and *new-press-seen* |
| 5 (low): `beam`'s own-ray part checks nothing without a connected controller | kept, said plainly: `ownJudged` false and *not judged* on the row; `press refused` proves the 0 long ray |
| 6 (low): three writes for three keys | fixed: one write, `storiesOffSet([keys])` |
| 7 (low): probe steps have no limit of their own | left: only `bench.js` could give one (a shell file); said in 43.4 |
| 8 (low): the room log keeps 1,000 lines | left: the plan is about 8 minutes; said in 43.4 |
| 9 (low): no pointer in `docs/agents/shell.md` and `shared-rooms.md` | fixed: a line in each; `CLAUDE.md` left to the main conversation |
| (found while checking the fixes) the actor's pick at the circle raced a slower seer's `cards off` while hello played | fixed: sync point *off-seen* before the pick |

## 44. three.js per device (TJ stage 1, 15 December 2026)

networks-v364 lets one device run the next three.js, r187 (`three-r187.min.js`), instead of r128 (`three.min.js`, the
default), with `three-compat.js` beside either (`THREE.COMPAT`: r128 learns the newer names, r187 keeps r128's look;
`tools/three/README.md`). The page's chooser, an inline script before three.js in `index.html`, loads r187 only when
`localStorage.threeRev` is `187`, developer mode is on and the page is not on the main site (written before the plain tag of
`three.min.js`, which it then hides in a comment, so every other device keeps a tag the browser fetches early). If r187 or
the compat file does not come, the page loads r128 (and the compat file once more) and stores `128-fallback`, which tries
r187 once more at the next load (`187` again when it comes); a second miss stores `128-failed`, r128 until r187 is chosen
again. People switch it in developer mode (the page's *three.js* line beside the Logbook link, the headset menu's Debug tab
beside the foveation button; *Reload now* behind a second press). The bench reads, switches and compares it here. No step or
setting here changes `FORMAT` or any `state()`.

**Since the flip (step 10, networks-v370)** the two copies trade places: `three.min.js` is r187 (the default of every page;
`three-r187.min.js` the same bytes, kept for the shells from before the flip) and r128 is `three-r128.min.js`, loaded only
where `threeRev` is `128`, developer mode is on and the page is not on the main site. An r128 that does not come (or whose
compat file does not) loads `three.min.js` instead and stores `187-fallback`, which tries r128 once more at the next load
(`128` again when it comes); a second miss stores `187-failed`, r187 until r128 is chosen again. `187`, `''` and the words
from before the flip (`128-fallback`, `128-failed`) are the default. A stored `128` written before the flip (it was then the
default, written back by the row or the A arm of `three-ab`) now chooses r128 on a developer-mode device: `three default`
clears it before a measurement of the default. A `three.min.js` that is not r187 (a stale cache) is mended by
`three-r187.min.js` (`docs/agents/shell.md`, "Two copies of three.js"). The words below are v364's, from before the flip;
where they name `128-fallback` or `128-failed`, a page after the flip says `187-fallback` or `187-failed` for r128 not had.

**44.1 What every record says.** Every job's report (at its start and at each `report` step, and each hello) carries `three:
{ rev, repairs, want, asked }`: the revision this page runs, `THREE.COMPAT.repairs.length`, what the device asks for from its
next load (`threeRev`: `''`, `128`, `187`, `128-fallback` or `128-failed`; since the flip `187-fallback` and
`187-failed`) and what the chooser loaded this time (`self.THREE_ASKED`: `128`, `187` or `128-fallback`; since the flip
`187-fallback`). `bench.mjs status` has a *three* column (`r128 (0 repairs)`, `r187 (8
repairs), asks r128`, `r128 (0 repairs), r187 did not load (tried again next load)`, `..., r187 did not load twice`; since
the flip `r187 (0 repairs), r128 did not load (tried again next load)` and `..., r128 did not load twice`; `-` for a page
before v364), after *release*, so `| networks-vN |` still matches. A note's context and a run log's context carry
`three: { rev, repairs, asked }`; a note's replay snapshot carries `three` (the revision as a string, kept by the relay's
`SNAP_KEYS`) because r187's XR camera, whose pose the snapshot's `head` is, is the left eye, 3 to 4 cm off r128's between the
eyes. The performance run's `info()` (its JSON result) carries `three: { rev, repairs }`; its run-log line has no room left
(22 fields), so the run log reads it from the context.

**44.2 What a measured stretch records.** Every `measure` (a step, a probe's or script's `api.measure`, `budget`'s and `ab`'s
stretches) adds `three: { rev, repairs, glErr, glCodes, glBefore, prog, settled, layer, depthSensing, fov }`: GL errors read
with `getError` as the stretch begins (`glBefore`: those left from before it, read and cleared) and as it ends, never in
between, since a read waits for the GPU and would nudge the frame times compared (review of v364); GL keeps each code raised
until it is read, so `glErr` is the number of codes raised in the stretch, each once (at most 8), `glCodes` which ones,
`renderer.info.programs.length`, `HOST.xrSettled` (the frames the shell had to put back to the headset, 0 when all is well),
the session's layer kind (`baseLayer`'s constructor name: `XRWebGLLayer` on both copies here: three-compat.js takes r187's
projection layer away, so r187 runs the classic layer r128 made, not the projection layer r187 itself would take (kept as
`THREE.COMPAT.projectionLayer`; no switch gives it back yet, a later step's), `renderer.xr.hasDepthSensing()` where three.js
has it (r187; `null` on r128 and outside a session) and the foveation read back from the layer (`HOST.xr.fovNow()`). Every
segment also counts `h25`, its frames over 25 ms (hitches; perfrun.js `segStats`, in the JSON, not in the run log's 22
fields).

**44.3 The step `three` and the setting `three.zdepth`.** `three rev=128|187|default` writes `threeRev` (`default` removes
it: the device as if never switched) and returns `{ was, now, running, next, dev }` (`next`: what the next load takes, as
`HOST.dev.three()` says: r187 only with developer mode on, off the main site; since the flip r128 only so, r187 otherwise). The relay refuses a job with a `three` step
unless its last step is `reload` (so the page loads that copy at once), and in an automatic plan; the page checks the reload
too. A `set` step's name and a job's `with` keys may now be two words joined by a dot. `set name=three.zdepth
value=ours|three` (borrowable, put back at the job's end as every borrowed setting is; no storage key, this page's memory
only) sets `THREE.COMPAT.ownDepth`: `ours` (the default) keeps r187's own depth sensing off (three-compat.js hands r187 a
stub for `xr.getBinding()`, `occlusion.js` senses depth), `three` lets r187 start its own. Refused on r128 (*three.zdepth
only on r187*). Not `own`: the borrow reserves that word. It changes the depth path only, read each frame: the layer kind was
fixed when the page loaded (44.2), so a switch in a running session is measured on the classic layer either way.

**44.4 `bench.mjs three` and `--three`.** `node tools/bench/bench.mjs three <128|187|default> --hs <id> [--wait s]` posts a
job of `three` and `reload` (need any, limit 60 s), waits until it is done and the reloaded page (its `boot` after the job's
end) asks again, idle or waiting for the headset view (`heldBack`, need any: up to `--wait`, 300 s by default), then prints
the revision it runs. Exit 1 when the page said its next load takes another copy (187 asked with developer mode off or on the
main site; since the flip 128 so) or the headset then runs another (r187 did not load: `128-fallback` or `128-failed`;
since the flip r128 did not load: `187-fallback` or `187-failed`); nothing else is posted then.
`--three <rev>` on `whole`, `budget` and `run` does the same first (waiting until the headset is idle in a session of the
jobs' need), then posts the jobs, which keep `--no-wait`; `--dry` says it would.

**44.5 Pictures in a whole run, and hitches.** `whole <key> --pics <n>` (0 to 19; the job's last `pic` step makes 20)
passes `pics` to `whole-step.js`: it reads the chapters' starts (`CH`), spreads n chapters over them (all of them when n is at
least their number) and takes one picture (`api.pic`, 640 px wide, counted against the job's 20) between two slices once
story time has passed that chapter's middle (the last chapter's middle from the typical chapter's length); a chapter passed by
is said in `pics` (`passed by`, `not reached`), and a failed picture too, and the run goes on. The slice after a picture is
shorter by the story seconds the picture took, so every later slice starts where it would without pictures
(`tools/bench/test.mjs --only whole` compares the two on the pretend story). Each chapter also counts `h25` (frames over 25
ms) and `gl` (GL errors, from 44.2); `whole --read` has *over 25 ms* and *three* columns. A probe's or script's `api.pic(o)`
takes a picture as the `pic` step does (`o.w`, `o.q`).

**44.6 `three-ab`.** `node tools/bench/bench.mjs three-ab <plan.json | whole:k1,k2,...> --hs <id> --order abba|baab --state
<file.json> [--pics n] [--view fixed] [--cap s] [--dry]` compares r128 (arm A) with r187 (arm B), two arms each in the order
given (abba: A B B A; baab: B A A B). Each call does the next due thing and exits, so a command stays under 590 s: when the
arm before still has a job queued or running it says so (exit 0); otherwise it runs that arm's `three` (as 44.4, waited for;
exit 1 when the headset then runs another copy, nothing posted) and posts the arm's jobs with no wait (a plan as `run` cuts
it, each label ending *(three-ab A1)* and so on; a plan cut at a reload is refused), writing the arm, its revision, the
`three` job and the job ids into the state file; after the fourth arm it runs `three default` and says *done*. The state file
(`{ v, what, hs, order, pics, view, arms: [{ k, arm, rev, three, ran, jobs, at }], reset, done }`) is written whole each
time, never inside the repository; one whose `what`, `hs` or `order` differ is refused. `three-ab --read <file.json> [--md
out.md]` prints every job's three.js (a job whose revision is not its arm's, or that did not end done, is named and left
out) and each row: whole runs by story (mean ms, missed/s, longest ms, over 25 ms, GL errors), a plan's stretches by job,
step and name (mean, missed/s, p95, over 25 ms, GL errors; an `ab` step's arms each), as A run 1, A run 2, B run 1, B run 2,
A and B (each the mean of its two runs), B minus A and the spread (the larger of |A1 - A2| and |B1 - B2|).

**44.7 The plans.** `bench/plans/three-look.json` (need xr, the fair settings; 52 steps, 8 pictures): tutorial, airports,
lbi, dive and starter-net each opened, its middle chapter sought and played (5 of 8, 6 of 10, 8 of 14, 7 of 12, 2 of 2),
`measure sec=5`, `pic`; drawlab's hidden balls (as `hidden.json`: c100k, before, 1x); crowds in explore; the shell's own
Stories screen through the probe `bench/probes/home.js` (`HOST.home.toBare('bench')` in the session: no room step, which
would need AR as is). `three-look-ar.json` (need ar, occlusion `depth`, the shell's default when on: the bench's occlusion
values are off, depth, room and both): airports `measure sec=10` and 3 pictures, lbi 2 pictures. `three-gate.json` (need xr;
56 steps, 4 pictures): drawlab's hidden balls, each cut a, b1, ab1 (a+b1), b2 and c, `measure sec=10`; crowds in explore,
`measure sec=10`, `pic`; starter-net in explore (its network has one size, its data's: the whole network, every link the
budget allows), `measure sec=10`, `pic`; hello's switch `hello.many` at 0 and 200 (an `ab` step, one round, 10 s each:
it is an A/B switch, not an explore control); the example scene `bliss-xp` (`src: examples`), `measure sec=10`, `pic` twice.

**44.8 The tests.** `node tools/bench/test.mjs --only three` (headless, a pretend page on the test relay): the relay's and
the page's refusals of a `three` step without a last reload and of `three.zdepth` on r128, the step switching a real page to
r187 and back, `--three`'s wait before it posts, `three-ab`'s order, state file, resumption and *done*, and `--read`'s
arithmetic on records written there (a job of the wrong revision left out). `--only whole` also runs the pretend story with
and without pictures and compares the slices' story times.

**44.9 What only a headset shows.** Whether r187 starts a session, draws, keeps the eye lock and reads depth on a Quest; the
layer kind, the foveation read back and `hasDepthSensing` there; the frame times of 44.6. Untested until measured on q3x. The
r187 numbers are r187 with three-compat.js, not r187 as it comes: the classic layer, its own depth sensing off unless
`three.zdepth` says otherwise, r128's draw order and culling.
**44.10 The probe `eyes`** (step 9's reserve, plan row TJ; `bench/probes/eyes.js`). r187 draws each eye's whole list in
turn, r128 drew each object for both eyes: twice the program and state changes a frame on r187 (dive about 0.7 ms a frame
slower on both Quest 3s). `THREE.COMPAT.eyeOrder` (three-compat.js, read each headset frame, r187 only) is `'eye'` (r187's
own, the default) or `'object'` (r128's order, the same pixels). The probe measures the two in the story on show, in one
session: arm a `'eye'`, arm b `'object'`, in the order `abba` (or `baab`, `abab`; `rounds` 1 to 4), each stretch settled
`settle` seconds (0 to 30, 2) and measured `sec` seconds (2 to 60, 10); the page's own value is put back after. It
returns `{ story, app, rev, sec, settle, order, segs, arms: { a, b }, bMinusA, kept }`: each stretch's `n`, `mean`,
`p50`, `p95`, `max`, `miss`, `js`, `calls`, `tri`, `views`, `dur` and `three` (44.2), and `frames`, `misses` and
`why`: the renders three-compat.js drew in r128's order in it, those it gave back to r187's, and those by reason
(`COMPAT.eyeWhy`: `eyes`, `transmission`, `clipping`, `override`, `list`, `layers`, `unlinked`, `lights`, `light kind`,
`light values`; `tools/three/README.md`). They count top-level renders, not frames: a page that renders two lit scenes
a frame counts two, so read `frames` against the stretch's `n` (an arm b with `frames` 0, or well under `n`, measured
r187's order); each arm's `n`, `mean` (weighted by frames), `p95`, `miss`, `frames`, `misses` and `why`. Arm b's `js`
includes what r128's order costs the CPU (a material's uniforms refreshed at every draw, about 1 microsecond a draw on
a laptop). Refused on r128 (*no eye order on this page*) and outside a session (*no headset session*). A plan
for dive: `open` dive, `seek` to its middle chapter with `play` false, `probe name=eyes args={"sec":10,"rounds":2}`,
need xr, the fair settings (44.7). Read `bMinusA` against the spread of each arm's own stretches (`segs`); the
difference to find is about 0.7 ms. Untested on a headset; headless (a stand-in api in the pretend headset) arm b
drew every frame in r128's order on r187, and the probe refused r128.

## 45. A sleep and its wake: real-world occlusion after waking (plan row OL, 16 December 2026)

The owner, 16 December 2026: "Occlusion still not working sometimes, why?"; chose "Log it, test sleep". The one possible
fault the research found is the recovery after the headset sleeps (`docs/agents/shell.md`, "Real-world occlusion: each
frame, depth, room and a sleep"), never tried on a headset: the bench's headsets never sleep, as the adb helper holds the
proximity sensor as covered (9.6, 39.1). This lets one sleep happen on purpose.

**45.1 The helper's step `sleep`** (`tools/bench/adb/adb.mjs` `sleepStep`; the relay's `ADB_CMDS` and its check in
`relay/bench.mjs`): `{ cmd: 'sleep', sec (5 to 1800, 60), how ('prox' or 'key', prox), job, step (together or neither: a
page job's id and the step it waits for, as trace's, `waitForStep`), after (0 to 120 s after that step begins, 5) }`. It
lets the hold go as the headset taken off. Which broadcast does that differs between system software versions (9.6), so it
sends both: `am broadcast -a com.oculus.vrpowermanager.automation_disable` (the one Meta documents now: the sensor given
back, so an uncovered sensor reads the headset as off a head) and `...prox_open` (older software: *Virtual proximity
state: OPEN*); with `how: 'key'` also `input keyevent KEYCODE_SLEEP` at once. Then it reads `dumpsys power` (`parsePower`)
about every second for up to `sec` x 0.4 s (at most 15 s) until it says asleep (or dozing, or the screen off); still awake,
the sleep key once (when not already sent) and up to `sec` x 0.2 s (at most 5 s) more. A headset still awake after that
fails the step at once, *the headset did not sleep (dumpsys power still says Awake after ...)*, woken and held again, so
neither the sleep's seconds nor much of the probe's wait (45.2) is spent; where `dumpsys power` cannot be read it carries
on (`slept` null). Otherwise it waits out `sec` seconds from the first broadcast, then holds it again (`prox_close`, or
`automation_disable` when the helper holds nothing, `--no-awake`), asked again for up to a minute while the link comes
back, and presses `KEYCODE_WAKEUP`. Meanwhile the minute's read-back (`proxTick`) holds nothing (`SLEEP.on`), and a helper
stopped mid-sleep wakes the headset before anything else. `out`: `{ how, sec, after, held, t0, t1 (the headset's clock),
before (the proximity state), sent: [{ what, ok }] (each broadcast or key; ok only says the headset gave no error, not that
it did anything), slept (true, false or null: not read), by ('prox': the broadcasts, 'key': the sleep key), asleep: { prox,
power } (the proximity state and the last power reading of the look), woke: { ok, tries }, after2: { prox, power } (2 s
after waking) }`. Refused on a phone. `bench.mjs send sleep sec=60 --to adb --hs <hs>` sends it alone. On q3x (17 December, headset runs
part 89) the sleep key put it to sleep (`by` "key", `slept` true) and woke first try after 60 s; neither broadcast (`automation_disable`,
`prox_open`) made it sleep. After a 300 s sleep the helper's wake check over Wi-Fi failed (12 tries) because adb came back later; the page woke anyway.

**45.2 The probe `occlsleep`** (`bench/probes/occlsleep.js`): reads occlusion's state (`HOST.occlusion.state()`, its
`status`, `line()`) and the report's depth (`HOST.bench.depth()`) before; waits up to `wait` s (120: the helper lets it
sleep 5 s into the step and gives up within about 20 s more, so a headset that does not sleep costs two minutes, not five)
for the session to be
hidden and up to `back` s (1900) for it to be visible again (this session, or a new one when the sleep ended it), with one
`visibilitychange` listener on the session for the true times (`events`); then reads them `at` seconds after waking (1, 10
and 60). Returns `{ before, hid, woke: { slept, same }, after: [...], events, verdict }`, `verdict` `back` (granted at the
last reading), `stopped`, `gave up`, `no session` or the state the last reading had. Each reading: `st`, `why` (the Debug
line's state), `line`, `mode`, `quad`, `depth` (`enabled`, `usage`, `format`, `why`, `shape`, `used`, `decided`, `eyes`,
`frames`, `valid`, `errors`), `ago` (ms since the last depth), `active` (`depthActive`), `renews`, `resumes`, `bindings`,
`redecides`, `tries`, `gaveUp`, `hidLast`, `report`.

**45.3 The plan** `bench/plans/occl-sleep.json` (need xr, AR, limit 1500 s; borrows the fair settings but `occl`
`depth`): report, open airports, wait 8 s, the probe, a picture, report. Run by hand only:

```
node tools/bench/bench.mjs run occl-sleep --hs q3x --sleep 60
```

`--sleep <s>` (5 to 1800; not with `--trace`, `--systrace` or `--no-wait`): once the page job runs, the tool posts the
helper's `sleep` step for the headset that took it (`job` and `step` the plan's probe step, `after` 5), so the helper lets
it sleep 5 s into the probe and wakes it `s` seconds later; `show <id>` prints the probe's `out`. A run log does not
record while the bench is on, so the probe's readings are the record (and the relay's room logs if in a room: never here).

**45.4 Untested** (only q3x can show it; the first question answered on q3x, 17 December, 45.1: neither does): whether `automation_disable` or `prox_open` makes a Quest 3 hide the session
(its display off) as taking it off does, and whether its sleep setting (the owner's: four hours) delays that, and whether a headset whose real sensor is covered then sleeps; whether `KEYCODE_SLEEP` puts it into a deeper
sleep and whether adb over Wi-Fi survives that (the helper asks again for a minute; else put it on or press its power
button); whether the page's timers run while hidden (the probe's `events` carry the session's own times); whether the
session survives the sleep or ends (`woke.same`); and what occlusion does after (renew, back, or gave up). The helper's
part is tested with the stand-in adb (`tools/bench/adb/test.mjs --only sleep`: the order of the broadcasts and keys, held
and not, a build that sleeps only by `automation_disable`, only by the key or never (the stand-in's `care.sleepBy`), from a page job's step, a page job that ended first, Ctrl+C mid-sleep); the probe and the plan are not run
headless (the bench needs a headset session).

## 46. The bench in its own folder, and its start (plan row MR, row 10, step 6, 17 December 2026)

The last step of the developer tools as folders: `bench.js` moved by `git mv` to `extras/bench/bench.js`, byte for byte
(cksum 2861192609 236590 before and after; its numbers on the headsets compare with baselines taken through these bytes),
with an `extra.json` that makes it a developer tool (`dev: true`, `global: "bench"`, `needs` 377, no `link`: the bench was
never handed one). It left `tools/app-files.mjs`'s `FILES` and `MODULES`; its place in the shell's fingerprint (14) stays
empty. `HOST.mods.load('bench')` and `HOST.bench` are the one seam: no call site changed.

**46.1 The start keeps bench mode.** As a shell file the bench was cached with the shell and always there; as an extra it
needs the extras' index and one more fetch, and a bench headset that cannot load it asks for no job until a person or
the cable helper opens the page again. So the page's start (`tools/shell/index/26-boot-and-offline.html`, `bWant`,
`bTry`), while bench mode is wanted (`#bench=on` with developer mode, or bench mode kept and not run out):
- forgets nothing because a load failed: the stored bench mode (`benchOn`), the bench room's marker (`benchRoom`, still let
  go at its own end, and `HOST.benchRoomSoon` still letting its rejoin through) and the headset's id (`benchId`) stay, and
  `HOST.benchSoon` stays true (no room joined by itself);
- asks again by itself, 3 s on, then 6, 12, 24 and every 30 s, for as long as bench mode is wanted:
  `HOST.mods.load('bench', true)`, which is the slot's `tool('bench', true)`: the index read anew (no-store), a 404 of the
  bench's files forgotten (the slot otherwise leaves an extra whose files answered 404 out for the page's life) and the
  slot's 30 s after a failed fetch passed by; a try always ends, since the slot gives up a fetch that stalls instead of
  failing (the index after 20 s, the bench's file after 60 s, its body included: `timed` in part 11);
- says what it waits for, in plain words (`HOST.benchWait()`, from `HOST.extras.why('bench')`): a bar at the top of the
  page after 2 s (`#benchWait`, the bench bar's colours) and a line on the headset menu's Debug tab, such as *Bench mode
  waits for the bench: its file did not load (bench.js, 503); asking again in 12 s (3 tries).*;
- once the bench is there, boots it exactly as before (`Bn.boot(hp)`, `HOST.benchSoon` cleared).
A page not in bench mode never starts asking; one with only a job's borrowed settings to put back asks again quietly
(no bar). Bench mode no longer wanted (run out, developer mode off) stops the asking and forgets the bench room's marker,
as a failed load did before.

**46.2 Offline and the service worker.** `sw.js` keeps its rule for developer tools: not taken at install, kept by its
fingerprint once fetched (`extras/bench/bench.js?v=<fp>` in the packages' cache). A bench page that loaded the bench once
starts it again offline from that cache (the index from the cache too, as the worker answers it when the network is gone).
When the worker holds an older bench and the index names a newer one, the newer one is fetched: the index is always fetched
from the network (no-store; the cached copy only when the network fails), and the newer fingerprint is a new address.

**46.3 A change inside `extras/bench/` alone** is no release: the scan gives the folder a new fingerprint, the idle page
reloads, and its automatic plan's signature (the shell's id and `HOST.extras.fps()`) has changed, so it posts its short run,
once, as after a new shell. Until 18 December 2026 only the relay's `--watch` told the page (it tells the extras' index as
a shell file); on the test site nothing did, since every push to `dev` restarts the relay with the new files already in
place: on q3x at v381 a two-line comment pushed at 00:15 never reached the idle headset, its bench column still on the old
fingerprint twenty minutes later. Now the page looks by itself, as it looks for a new shell (`servedNew`):

- While bench mode is on, once a minute (`T.served`; tests shorten it), the idle page reads `extras/index.json` past every
  cache and compares it key by key with the extras it runs: each side as `{ key: fp }` of the entries the slot keeps (its
  `entry()` rule mirrored: a valid key, fingerprint, title, entry file and its fingerprint, a developer tool's global and
  needs; the first of a key or of a tool's global wins). The refused ones are left out on both sides, as `fps()` leaves them
  out (an `api` above the slot's, `needs` above this shell's, a tool whose global the shell has), so the view is the
  automatic plan's signature's: an extra this page refuses, changed or not, is no change and costs no reload. The page's
  side is the slot's list as it was when this bench was loaded, so an extra whose files later answer 404 is still counted
  as run.
- On a difference the page reloads through the same door as for a newer shell (`takeShell`): never during a job or while
  its result is being posted, never with `HOST.busy`, a bench room or its marker, and at most once in ten minutes
  (`liveReloadAt`, HOST.live's guard).
- A reload loop cannot happen: before it reloads the page keeps the served index's fingerprint (`benchXFor` in
  `localStorage`, the last 50) and never reloads again for that index, whatever it runs afterwards: a cache or a second
  copy of the site serving the old index, or a comparison that never comes out equal, costs one reload at most. An index
  that does not come, is not JSON or lists no extras changes nothing (the last answer stands). Where storage keeps nothing,
  the page does not reload for the extras at all.
- Jobs are never refused or handed back for the extras: they run, and only the idle page reloads. Meanwhile the page says
  so: its report's `extrasStale` (`the site serves bench 64c74221: not reloaded yet`, or `other extras than this page runs`;
  `reloaded once for them, not again` once it has), shown by `bench.mjs status` in the `bench` column after the
  fingerprint, and an open step's line names it as it names a stale shell. When that text changes the page says hello at
  the loop's next turn, so `status` shows it within seconds of the look.
- Under `--watch` HOST.live may reload first; the page then runs the new extras and its own look finds nothing: one reload.

A job's result is posted before any reload. Seen the same night: the long run's part running when v381 came was recorded
as lost with all 40 steps done, because the bench cleared `B.job` before posting the result and HOST.live reloaded for
the new shell in that moment. `HOST.bench.hold()` now answers while the result's post is under way too (`B.ending`), and a
post with no answer, a 5xx or a 429 is tried again after 2, 5 and 10 s, the reload waiting meanwhile (and the watchdog,
which would otherwise call the quiet loop deaf, waits too).

**46.4 Status shows which bench a headset runs.** `HOST.mods.loaded()` names each developer tool the extras' slot gave as
`<global>@<its folder's fingerprint>` after the shell's modules (`bench@82f19f40120955f6`); the bench's report already
sends that list as `mods`, and the relay keeps the report as it comes. `bench.mjs status` has a last column, `bench`: the
first 8 characters of that fingerprint, which is `extras/index.json`'s `fp` for the key `bench`; `shell` for a page from
before the move, `-` for none said. The other columns keep their order.

**46.5 Tests.** `tools/bench/test.mjs --only start` (21 checks, about three minutes): the index served 8 s late, the index's
first ask and then the bench file's first ask left unanswered (given up after 20 s and 60 s, asked again), the index 404
then 200 (with a bench room's marker), the bench's file 404 then 200 and 503 twice then 200, the network gone at the start
and back, three pages not in bench mode, offline from the worker's cache, a newer bench over the cached one.
`--only folder` (11 checks, about three minutes): a copy of the app under a relay of its own WITHOUT `--watch`, as the test
site is (until 18 December under `--watch`, which made it pass for the wrong reason), the page's look shortened to 1.5 s: a
comment added to its bench and the scan run there: the idle page reloads by itself once, posts its short run once, and
status's bench column moves to the new fingerprint; an index that is not JSON, 404 or cut: no reload; a stale copy
serving the old index: one reload, then none (the ten-minute guard cleared each time, so the page's own memory holds it); a
second change inside the guard: the bench column says "not reloaded yet", then one reload, an extra for a newer shell and
one with no files beside it costing none more; the refused extra given a new fingerprint: no reload; storage that keeps no
mark (`benchXFor`'s write throws): the change said, no reload, then one once storage is back; a change while a job runs,
the result's post answered 503 and then late: the job ends done, then the page reloads, once (red before the fix). Then
the same late post under a relay WITH `--watch` over the same copy.
`tools/bench/test-tool.mjs`: the status column. The smoke block *bench*: `HOST.mods.loaded()` names `bench@<fp>`.


## 47. The busy studio's wait and the extras' log line, on the bench (plan row MR, row 6, 18 December 2026)

Row 6 of the modularity and code review (the small faults, networks-v374) made two changes that were only read in the
review: a device that gets the room's update order (*Update the room*) waits while its studio is busy (an upload, a
conversion, a save or a recording; the studio's `busy()`), 30 s at most, before it reloads (`shared.js` `reloadGo`); and a
throw in an extra's own hook, or in the room's call into the extras, goes into the room's log as *extra hook failed*
(`hook`, `key`, `e`) once for each key and hook, at most 64 (`index.html`'s `HOST.extras` `note`, `shared.js`
`extraFailed`). The owner, 18 December 2026, asked for both to be tested headless and on two bench headsets.
`bench/plans/room-faults.json` does both on two to four headsets in one bench room, a group plan of 37 (`group: { min: 2,
max: 4 }`, limit 600 s, ttl 1,800 s, the same borrowed settings as `presenter.json`). By hand only, never in an automatic
plan: `node tools/bench/bench.mjs run room-faults --hs q3x,q3u` (the first named acts; `--dry` checks it as the relay
would). Every check is one probe, `bench/probes/room-faults.js` (10; a script step never runs in a room), its `args.do`
one of `hook`, `busy`, `order`, `case`, `extra`, `clean`. Nothing changed in the app, the bench page or the relay.

**47.1 The steps** (8 sync points and the room's; the actor's job 26 steps, each seer's 27):
- The opening: the Stories screen; the seers open the studio on the example `bliss-xp` that ships with the app (`open
  scene=bliss-xp src=examples`, before the group's room: a studio circle in a room would read only the relay's scenes, 37.8;
  the seer stays at no circle, so nothing of the relay's scenes is read, written, saved, uploaded or converted, and the job
  is a dry run besides, 37.8); the group's room, a join (the actor from the Stories screen, the seers from the studio), the
  pretend hand's calibration (soft: a headset not lined up sends no head) and *joined* (present and heard, soft).
- A, the wait. `hook` on every headset (hard): `HOST.collab.reloadTest(fn)` set, so an order reloads nothing (`fn` keeps
  the order's id and moment), and the session marks an order leaves read first; *hooked*: the order goes out only once
  every headset has its hook, and a headset that could not set it fails a hard step, which breaks the group before any
  order. Case 1: `busy sec 6` on the seers (hard), *busy-1*, `order` on the actor (hard: *Update the room* pressed twice
  through `HOST.collab.roomReload.ask`, the headset menu button's own `reloadAsk`: the first press arms it, the second sends;
  its *room reload asked* line waited for), `case want ends` on every headset (soft), *case-1*. Case 2, after part B: `busy
  sec 0` (busy for good), *busy-2*, `order` (waits until 21 s after the actor's first: an order within 20 s of the last
  from that device is dropped, `RL.at`), `case want never`, *case-2*.
- B, the extras' line: `extra` on every headset (soft), then *extra* (present and heard, soft): every headset still lists
  and hears the others.
- C: `clean` on every headset (never fails), the room left, *left*, `room clean`.

**47.2 What each check reads.** Every time comes from the headset's own room log (`window.__collabLog`, each line's `t`,
`performance.now()` in ms); the lines are taken by time. An order's id is the line's `order` (v383); on an older shell,
which a headset may run for a few minutes after a push while it fetches the probe fresh, its `n`, which there carried the
id over the line's number (the probe's `orderOf`: 47.5).
- `busy`: `HOST.cur.busy` wrapped (the studio's own answer or-ed in): busy from now until `sec` s after this headset's next
  *room reload* line, or for good with `sec` 0 (at most 90 s, the wrap's own end). It is pretend (`pretend: true` in the
  out, with `real`, the studio's own answer then): no real busy state can be started and thrown away with nothing
  written. An upload, a conversion and a save write to the relay; a path recording (`REC`, `e6f_path.js`) needs editing on,
  rests and may set the item down on the floor (`setRec`, a change of the room's record and of Undo), plays its pulse and,
  with *my voice*, opens the microphone.
- `case`: exactly one *room reload* line (its `in`, the wait before the order is obeyed: at least 3,000 ms in a headset
  session) written -1,000 to 5,000 ms after the order was made (the line is written as the order arrives, `reloadIn`; its
  moment on the relay's clock, `HOST.collab.now`, less the order's own stamp `at`, made on the actor's copy of that clock:
  the time the order took to come, the relay's round trips included; *not timed* where either is missing), one *room
  reload now*, the hook called once with that order, no *room reload skipped*, and `sessionStorage`
  `roomReload` written with that order (the real path ran up to the hook). Then, where the headset was busy, `ends`: *room
  reload now* 0 to 1,000 ms after busy ended (the poll is every 500 ms; never before; not judged where busy ended before the
  wait began), and `never`: *room reload now* 28,000 to 36,000 ms after its wait began (the line's `t` plus `in`: 60 polls
  of 500 ms). Elsewhere (the actor, not in a studio): *room reload now* within 1,000 ms after its own wait. Its out: `in`,
  `waited` (from the wait's start), `lag` (the order's time to come), `after` (from busy's end), `busyEnd`, `heardT`, `nowT`. Its finally takes the wrap off
  and puts the marks back (47.3).
- `extra`: the spaceships started as the shell starts an extra by name (`HOST.extras.start('ships', 'bench')`, which
  loads it as the shell does; *flying* or why not on its line); one of its own hooks the shell calls by itself, `frame`,
  `out` or `presIn` (the first this page has not had fail), wrapped to throw on every call, each throw in its own words (so
  the console note's memory of a why, `X.said`, is not what keeps it to one) until it has thrown 20 times or 8 s passed:
  exactly one new *extra hook failed* line with that `hook` and `key` `ships` and its words; then `HOST.extras.presIn`,
  which `shared.js` calls for every presence it hears, wrapped to throw 10 times: exactly one line, `hook` `presIn`, `key`
  `''`. Both wraps come off in a finally, then the ship lands as the wearer lands it (the right stick clicked twice,
  `HOST.extras.press('stick2')`), else `HOST.extras.stop`. Each guard keeps a key and hook for the page's life, so a
  second run on a page that stayed takes the next hook and says *not judged* where none is left (send `reload` first to
  judge it all again).
- A check that passes is an `ok ...` line in the step's `lines` with the numbers it read, and the step's `said` sums it up
  (`show <member>` reads it on the step's line); one that fails throws `failed ...` with its numbers, the step's error
  (soft: the later checks still run).

**47.3 Nothing left behind.** `clean` takes the hook off (`reloadTest(null)`), any wrap, puts the marks back and lands the
ship. Should the job end before it (a hard step failed, a cancel, the group broke), the probe's watcher is the job's
finally: once `HOST.bench.hold()` says no job runs, the wraps come off and the ship lands at once; 12 s on (an order heard
before the end has passed its wait by then) the hook comes off and the marks go back. An order heard after the job ended
is obeyed as the shell does (the hook reloads), so a headset never ignores a real order. The marks: `roomReload` (written
by `reloadGo` just before it calls the hook) is removed, since at the next load within 10 minutes the boot takes it for a
reload by an order (`reloadBack`): it checks the order's release against its own and reloads once or twice more where
the site serves another shell, logs *room reload back*, and in a headset session puts the headset back at its circle
(`reloadKeep`). `roomReloadSeen` goes back to what it was before `hook`: its `at` would make the headset skip a real order
for 30 s (*one obeyed just now*); its ids are the test's own, which the relay never sends again.

**47.4 How long, and what it cannot show.** About 92 s headless (two pretend Quests); on headsets about 4 to 5 minutes (the
opening 1 to 1.5, case 1 about 15 s, part B about 15 s, the 21 s between the orders, case 2 about 40 s). It cannot show: a
real reload (none happens: the hook stands in, after the real path's own marks), a real busy studio (pretended, 47.2),
nobody wearing the headsets, an extra other than the spaceships, sound. A headset that reloaded after all shows in `status`
as a new page: its row's job gone back to idle at once, the group broken with *<name> ended lost* (34.3), and the others'
next sync point failing *the group broke*.

**47.5 Tests.** `node tools/bench/test.mjs --only room-faults` (13 checks, about 4 minutes): the plan as shipped on two
pretend Quests (both done, every step ok, the soft ones too; case 1's seer about 20 ms after busy ended, its wait 3,000
ms; case 2's about 30.15 s; one line each for `frame` and the room's `presIn` though each threw 8 to 22 times; neither page
reloaded, nothing left; two orders at the relay; no code or password in any record), then the plan again on the same
pages (the next hook, `out`, judged; the room's call *not judged*), then a group cancelled with the hooks set and the seer
busy for good (the watcher takes it all off within about 17 s of the job's end, no reload), then the plan with the
seer's `HOST.collab.reloadTest` hidden for the run (its `hook` step fails, the group breaks at *hooked* with *ended
failed*, the actor's `order` never runs, no *room reload* line of any kind on either page, nothing left). *room reload*
came 7 to 23 ms after the order was made. Each check was seen red in a
scratch copy whose `shared.js` did not wait for a busy studio and whose two guards were taken out: case 1 *-3000 ms after
busy ended*, case 2 *2 ms after its wait began*, *22 lines* and *11 lines*. `tools/bench/test-tool.mjs` takes the plan as
a group of two and of four (every shipped plan). Found on the way: the order lines (*room reload asked*, *room reload*,
*room reload now*, *skipped*, *again*, *back*) put the order's id in their data as `n`, which overwrote the line's number
in `shared.js`'s `log`, so the log's upload to the relay (`upload`, `e.n > UP.n`) never sent such a line. Repaired in v383
(the owner's choice of 18 December 2026): the id is the line's `order`, and `log()` keeps a caller's `t`, `n` or `ev` as
`_t`, `_n` or `_ev`; `tools/collab.mjs --reload --cases 11` checks the order's lines reach the log a headset sends (red
before the repair).

## 48. An idle bench headset left in an empty space (18 December 2026)

The owner, 18 December 2026: "bench mode should not leave the headsets in bliss xp but in an empty space so that they do
not constantly run hot". A bench page stayed in whatever its last job opened: both Quest 3s sat for over an hour in their
AR session in the studio's example scene `bliss-xp` after their long run ended (`bench/plans/dev.json` ends on the
studio's rows), one of them at a CPU of 87 C the whole time.

**48.1 What empties, and when.** A bench page in a headset session (AR or VR) that has had no job for `T.empty` (120 s)
closes what a job left open, a story or the studio (48.9: never what a wearer opened), and stays in its session with nothing of a story drawn: in AR the room alone,
in VR the scene's dark colour. The count starts afresh as a job ends, as the session begins, as the story on show changes
(a job's), and with every second in which the page may not empty, so it runs only while all of these hold: bench
mode on; no job running and no result being posted (`B.job`, `B.ending`); the phase idle or lost (a relay that does not
answer still empties), so never held (`heldWhy`: a shared room, the main site, developer mode off; the performance run);
no shared room joined or named (`HOST.collab.code`), no bench room and no marker of one (`B.room`, `markGet`), no reload
of the bench room due; the shell not loading (`HOST.busy`); something open (`HOST.curKey` or `HOST.cur`). A page that is
not in a session never empties: it does not heat a headset, and a page on a laptop may be someone's to look at. The parts
of one plan follow each other within seconds, so nothing is emptied between them. Nor while a wearer's story is kept
(48.9).

**48.2 How.** The shell's own way to end a story with none following, in a session: `HOST.home.toBare()` (the `room home`
step's, D13): `HOST.teardown` (the story's `dispose`, every listener it added removed, its scene let go), then the shell's
Stories screen with no story (`HOST.home`, bare), placed where the story's frame stood, the session kept. Then
`HOST.home.empty(true)`, new in `home.js` (`tools/home/home.src.js`) for this, before the home's first frame: bare with
nothing of the Stories screen drawn and no stars (the home's loop keeps the cards hidden, `H.show` false, and draws only
what the shell itself shows: the rays where a controller is, the menu when it is opened, the bench's line). Until the next
story, a new bare entry or the session's end; a wearer's trigger brings the Stories screen back (the press starts no card;
a trigger at the shell's own thing, the menu or a calibration's mark, is pressed as ever: 48.10).
A shell older than this `home.js` has no `empty`: its cards stay up, and the report says `cards: 'shown'`. Afterwards the
frame loop draws next to nothing: on the pretend Quest, 2 draw calls and 4 triangles a frame, against 14 calls and 46,000
triangles in `hello` and 64 calls and 30,000 triangles in `bliss-xp`.

**48.3 Seen from outside.** Emptying is never a job and posts nothing but the page's ordinary hello. The page's `why` is
*emptied after 2 min without a job* while it stays so (phase idle), so `node tools/bench/bench.mjs status` shows the
headset's row with that word and no story (its mode column says *stories*: the page's own Stories screen is open behind
the session, as after `room home`). The report has `empty: { after, on, at, was, cards, err }` (`after` the time in ms,
`on` whether the page is emptied now, `was` the key it closed, `cards` *hidden* or *shown*, `err` why the last try did not
empty); `HOST.bench.state()` has `empty` while emptied. The page's line, the bar and the headset menu's Bench card, says
*idle: emptied after 2 min without a job*. The console says what it closed, once. A wearer's story kept (48.9) is said
in the line (*idle: a story opened by hand stays until the next job*), in the report (`empty.kept` true) and in
`HOST.bench.state().kept`; the why stays empty, and `status` shows the story cell as *<key> (by hand)*. A change of
`kept` sends a hello at the loop's next turn, as a change of the why does.

**48.4 The next job.** Runs as ever: an `open` opens its story (the home hands the session over, `HOST.run`). A step that
needs a story or the studio on an emptied page, without an `open` first (`seek`, `play`, `pause`, `explore`, `ctl`,
`view`, `measure`, `rays`, `edit`, `ab`, `budget`, `replay`), fails before it does anything with *no story is open: the
bench emptied this page after 2 min without a job; open one first*; so does a probe's or script's `api.peek`. `report`,
`set`, `wait`, `pic`, `room`, `peer`, `group`, `three`, `renew` behave as on any page with no story. A cloud session that
sends `open` and then, minutes later, `measure` alone finds the page emptied: send them in one job, or `open` again.

**48.5 The headsets' own runs.** The short run after a release, the long run and the *after an update* plan each begin
every part with its own `open` (`splitPics` and `shortSteps` cut only before an `open`), and post as before: emptying
touches neither `B.idleSince` nor the long run's quiet (`B.quiet`, which reads jobs, not what is open), changes no
setting, hold or wake state, and posts no job.

**48.6 The time.** `T.empty`, 120,000 ms; for the page's life `HOST.bench.test({ empty: <ms> })` as the bench's other
waits, where 0 means never (the only one of `T` that takes 0). Nothing stores it.

**48.7 Tests.** `node tools/bench/test.mjs --only idle-empty` (42 checks, about 3.5 minutes; the whole test runs it
too): the main relay, one pretend Quest in AR, the time 6 s. After a job that opened `hello`, and after one that opened
`bliss-xp`: not emptied 4.5 s after the job, emptied once the time is up (no story as the shell has it with none, still
in its session, the home bare with its Stories screen hidden), the most draw calls and triangles of the last 12 renders
before and after, the why and the line, `bench.mjs status`'s row, no job posted and no stored value changed, the closed
story's clock standing still; a session with nothing open empties nothing; a report on the emptied page; `explore`,
`measure` and `seek` without an `open` fail with the words; an `open` with a measure runs and measures; nothing emptied
during a job of 10 s or between two parts sent together (the first 7 s long); not with bench mode off, while the
performance run holds, in a shared room (its code stubbed), or with the time 0, and emptied once each is put back; a
wearer's trigger brings the Stories screen back. Each check was seen to fail on a scratch copy with one of six
mutations. Since 48.9 (42 checks): a job's own `open` (`hello`, `bliss-xp`) never kept as a wearer's; the cards the
trigger brought back stay after the time, the page no longer called emptied (the why empty, the report's `empty.on`
false); a story opened with `HOST.go` while idle, and a second from it, still open at twice the time in the session, the
line's words, `status` with no why and *hello (by hand)*; after a job of 1 s it empties after the time. Each new check
was seen to fail on a scratch copy with one of four mutations (no wearer's state; a job not ending it; a job's open
taken as a wearer's, by keeping the last look across the job; the cards' emptied state not let go and the words taken
out).

**48.8 Untested.** On a real headset: the heat (the main conversation compares each Quest 3's CPU and GPU temperature in
`bliss-xp` and emptied, from the helper's care readings), and whether Quest Browser keeps an AR or VR session whose
frames draw next to nothing (the code relies on the home's loop still rendering its scene every frame, as the bare
Stories screen always has, the cards hidden: never a frame with no render at all). A real wearer on a real headset: a
story opened from the cards or the menu kept, and emptied after the next job (48.9).

**48.9 Only what a job left open (the owner's choice, 18 December 2026).** Asked what should happen to a story a wearer
opened in a bench headset, the owner chose *Keep the wearer's story*: the owner tries stories in these same headsets,
which stay in bench mode. Each second (`handTick`, before `emptyTick`) the page reads what is on show with what it reads
anyway: the story on show (`HOST.curKey`, or `HOST.cur` with none), and on the emptied page whether the home's cards are
still hidden (`HOST.home.state().empty`). No new listener in the shell.
- *A job's.* What is on show while a job runs or its result is posted (`B.job`, `B.ending`: its `open`, `reload`, `room`
  steps, the automatic runs' parts, which are jobs too), and the first look after it ends, is the job's. So is the first
  look in a session: what the page came up with in bench mode (after a reload or a new release: a story from the address,
  or the Stories screen with nothing to close), or what was chosen on the page before the headset view began. These
  empty as in 48.1. The emptying itself is the bench's.
- *A wearer's.* A change of the story on show in a session while no job runs: a card of the Stories screen or of the
  menu's Stories, a story's own link (`HOST.go`), one story ending into the next, and the emptied page's cards brought
  back with the trigger (the page is then no longer called emptied: `empty.on` false, the why empty). A look while the
  shell loads waits for the load. From then on nothing is emptied (`B.hand`), however long, through the session's end
  and a new session, until a job has run and ended; after that the count of 48.1 starts as the job ends and applies to
  whatever is on show.
- *Not a change.* A live update that swaps the same story in place (`HOST.swap`, the same key); the home's cards brought
  up over a story (the menu's Stories, hosted): a story brings them up by itself too (a new wearer, the session's start),
  so they are no sign of a hand, and a story left under them by a job still empties; a card picked there is a change.

**48.10 A trigger at the shell's own thing (18 December 2026).** The together plan on q3x and q3u at v383, both pages
emptied for hours, and room-faults on q3x emptied for two minutes, failed their calibration by hand softly with *spot B
not taken (hover mark, ..., step a; ... 2 presses)*; the bench's spots then lined them up. q3u passed room-faults at the
same release as its seer (the studio opened first, the home hosted, not emptied), and both passed at v381, before 48.2.
The cause was the home's trigger on an emptied page (`tools/home/home.src.js`, its `selectstart`): it swallowed every
first press to bring the cards back, also one aimed at a calibration's mark, so the hand's first press marked nothing and
its second took spot A. Since then a trigger whose ray the shell's own things answered on the last frame (the menu, a
mark, the check by eye, a question: `H.own`, read only while no card is drawn) is pressed as ever, the cards back once the
press is made (`H.unEmpty`); only a trigger at nothing is swallowed, as 48.2 says. A wearer of an emptied headset was hit
the same way by a first press on an open menu's button; that press now counts too. `node tools/bench/test.mjs --only
together` begins with both pages emptied (3 s, then never again) and asserts the hand's two spots on both, red on v383's
`home.js` with the same words; `--only idle-empty` asserts that a trigger whose ray the shell answers (stubbed as the menu
would) on the emptied page is pressed once, the cards back after it. A press still pending when its hand loses its ray is
made at the trigger's release (or dropped when the hand disconnects), and the cards come back on the frame after.

## 49. New stories in the routine plans (the second modularity review, row 5, 20 December 2026)

The short run (`after.json`) and the long plan (`dev.json`) named their stories by hand, so a new story was measured only
once someone added its lines. Each now also holds `others`, the steps for one story (its `open` step without a `story`),
and `skip`, the stories it leaves out on purpose. Where a plan is read to be posted, every story on a set of cards that its
steps do not open and `skip` does not name gets those steps, its key put into the `open` step, before the plan's first
opening of something not a story (the studio's `bliss-xp`): on the page from `HOST.stories()` (not refused), in
`extras/bench/bench.js` `withOthers` (the short run, a packages-only update's steps, the long run); from the cloud from
`tools/stories.mjs` `listedKeys`, in `tools/bench/cmd/lib.mjs` `withOthers` (`bench.mjs run` and `three-ab` before `expect`
is worked out, so the new story's fingerprint is expected too; `planJobs` too). `listedKeys` follows the page's own rule
and order (the Stories screen's, then the Experiments set's, each in the index's order, less the refused), so the two put
in the same steps for one tree. Neither field is a job's: both are dropped before a post, and the relay drops them from a
job that carries them (`relay/bench.mjs` `PLAN_ONLY`; it refused them with a 400 at first, and a page still on the
bench.js from before them, open when they came, posts them with its automatic plans until it reloads). A script step in
`others` is refused as one in `steps`.

- Where the stories come from: on a page, the site's own (`HOST.stories()`, once the package index has been read whole,
  `HOST.packages.ok()`, read again once if it is not: before that the page has only the app's own list. Still not read,
  the short run is posted without its others and its automatic plan line says so; the long run waits, since a part posted
  without them would change the plan's fingerprint and end it); in the cloud, the local checkout's (`bench.mjs run` and
  `three-ab` say on stderr how many stories the others added). A checkout ahead of or behind the site therefore opens
  stories the headset's site does not have, or misses some it has: run a plan from the cloud only from a checkout at the
  site's commit.

- `after.json`'s others: open, explore, wait 4, measure 5 (*explore*), as its own lines. Its skip: the two test benches with
  plans of their own (`cellstress`, `drawlab`) and the examples (`hello`, `exring`, `exhubs`, the six starters), so the
  short run is what it was (24 openings) until a new story comes, each about 17 s more.
- `dev.json`'s others: open, chapter 1 played from its start (2 s, then 10 s measured, *chapter 2*), explore, wait 8, rays
  swept 10 s measured, a picture (its lines without the stretch into chapter 2, whose time is each story's own). Its skip:
  the same, and `zoom` and `dive`, which it did not open before (the short run measures both); take them out of `skip` to
  have the long run measure them.
- A packages-only update of a story the plan skips still gets the plain stretch of section 18.
- Checked by `tools/bench/test-tool.mjs` without a headset: the page's and the cloud's `withOthers` give the same steps,
  a story the plans have never seen (`newstory`) is put in, and every job the page would post of either plan is taken; by
  `tools/bench/test.mjs` (`--only short`), on a real page: the page's stories (`HOST.bench.stories()`) are the cloud's
  `listedKeys`, in order; by `relay/test.mjs` (`--bench`): `after.json` posted as the page builds it is taken, and as an
  old page posts it, `others` and `skip` in, too, both dropped.
