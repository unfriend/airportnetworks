# The headset bench (`HOST.bench`, `bench.js`, v232)

The owner, 28 November 2026: a way for the cloud session to test things on the real Quest 3 by itself. "We just put the
Quest into some mode, and then it accepts commands from you or from some JSON file from the relay so you can test
whatever you just need", built "with and without adb"; "my headset is set to 4 hours anyway and the sensor is covered".
So the owner opens the test site, enters AR once by hand and sets the headset down; it stays awake for hours unworn.

This file is the design: the decisions, the JSON, the endpoints, the split between the two builders. Builder ONE builds
the app's module, the relay's part, the cloud's tool, probes, plans and docs; builder TWO builds `tools/bench/adb/`
only. Everything builder TWO needs from builder ONE is fixed here (sections 4, 5, 8, 9); a change to those sections
after both have started is agreed in the main conversation first.

## 1. Decisions, with reasons

1. **Only committed code runs on the headset** (but for script jobs, below). A job is JSON: a list of steps from a fixed
   list of commands (section 5). A `probe` step names a script file in the repository (`bench/probes/<name>.js`), loaded
   from the page's own origin; no other step carries script text, and a probe never turns a job's arguments into code (no `eval`, `Function`,
   `HOST.cur.peek` of an argument). Why: the relay's password is shared by every device of the owner's; with it alone
   nobody should be able to run code of their own on a headset in the owner's home. **The one exception** (the owner,
   28 November 2026: "can also be uncommitted code if that makes things faster"): a `script` step carries its own code,
   and runs only on a relay started with a second switch, `--bench-scripts` (section 14).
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
   (`relayFind`, the password as a Bearer header), it survives the relay restarting on every push to `dev`, and the
   cloud's tool and the adb helper use the same endpoints with `fetch` and no packages. Each ask is also the page's
   heartbeat (last seen).
5. **No room key, no `FORMAT` change, nothing in `state()`.** Bench mode is this device's own, like developer mode
   and the performance run. A job that would change what a room sends is impossible because bench mode is refused in
   a room (section 3).
6. **Reuse, do not copy.** Segments are measured by `perfrun.js`'s own recorder (section 6), pictures read back as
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
| `bench.js` (app root) | ONE | the module, loaded on demand by `HOST.mods` (name `bench`), stamped in `MODS_FP`, in `sw.js` `SHELL`, the relay's `APP_FILES`, the shell's fingerprint and `--watch`'s shell files, as `perfrun.js` is |
| `index.html`, `shared.js`, `perfrun.js`, `notes.js`, `sw.js` | ONE | hooks only (sections 3, 6, 7) |
| `bench/probes/<name>.js`, `bench/plans/<name>.json` | ONE | served by the site (section 10) |
| `relay/server.mjs`, `relay/bench.mjs`, `relay/test.mjs`, `relay/README.md` | ONE | section 4 |
| `tools/bench/bench.mjs`, `tools/bench/test.mjs` | ONE | section 8; the page and relay test |
| `tools/bench/adb/` (`adb.mjs`, `test.mjs`, `shim/`, `README.md`) | TWO | section 9 |
| `tools/bench/SPEC.md` | this design | ONE adds what it learns while building, below section 12 |
| docs (`docs/agents/shell.md` a section *The headset bench*, `testing.md`, `layout.md`, `AGENTS.md` at most two lines, `README.txt`), `whatsnew.json`, `version.json`, `whatsnew/` | ONE | release `networks-v232` |

Names: the module `HOST.bench`; `localStorage` keys `benchOn`, `benchId`, `benchXr`, `benchPlan`, `benchBorrow`,
`benchSig`, `benchJob` (v240: `benchWant`, `benchAuto`, section 18); the relay's store folder `.bench/` beside `.logs/`.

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
for jobs while it runs; the other way, `perfrun.js`'s `start()` (and a run waiting on its card for a session) refuses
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
plan of the changed stories; at most one automatic plan a headset; none while a cloud job waits; cut at four stories.) What the relay answered to the last automatic plan
(`{ at, status, err }`: a 507 or 429 among them) is the report's `auto`, so the cloud's `status` and `show` see it.

## 4. The relay (`--bench`)

**4.1 On and off.** `node relay/server.mjs ... --bench`. Refused at start (a plain message, exit 1) without a password
(`COLLAB_TOKEN` or `--token`) unless the relay listens only on a loopback address (the tests), and without one behind
`--proxy` even on loopback (a reverse proxy in front makes it public). With no password, a request carrying an `Origin`
that is not the relay's own (or an `--origin`) is refused 403, so no web page of another origin can use the bench
through the API's `Access-Control-Allow-Origin: *`. Kept beside the notes
(the notebook must be on: `--bench` with `--no-notes` is refused): `<notes>/.bench/` in a folder, `.notes/.bench/` in
R2, with the stores of `relay/notes.mjs`'s style (`benchFolderStore`, `benchR2Store` in `relay/bench.mjs`, parsing and
limits there, routes in `server.mjs` as `benchApi`). `/api/ping` adds `bench: true` and `benchScripts: true|false`. Without `--bench` every
`/api/bench` path answers 404 `{ error: 'this relay has no bench' }`. Everything is behind the password (the API's
`authOk`, as every endpoint but `/api/health`); CORS as the rest of the API.

**4.2 Endpoints.** JSON in and out unless said; `no-store`. `hs` is `^[a-z0-9]{8}$`; a job id is the notes' id pattern
(`NOTE_ID`, `20261128-142233-ab3x`).

| Method, path | Who | Body or query | Answer |
| --- | --- | --- | --- |
| `GET /api/bench` | cloud, helper | | `{ now, headsets: [{ hs, seen, ago, phase, why, xr, job, adb: { seen, ago } \| null, report }], queued, running, scripts }` (a headset is listed for 10 minutes after it was last seen; `scripts`: `--bench-scripts` is on) |
| `POST /api/bench/hello` | page | `{ hs, report }` (report at most 32 KB) | `{ ok, now }`; sent at start, on every phase change, after each job and every 60 s |
| `GET /api/bench/next?hs=&xr=vr\|ar\|&wait=20` | page | `xr` empty: no session | 200 `{ job }` (state now `running`, `hs` set) or 204 after `wait` seconds (at most 25) with nothing; a job is handed only when its `need` is met and its `hs` (if any) matches |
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

**Keeping and limits.** An ended job (`done`, `failed`, `cancelled`, `expired`) is deleted with its pictures 14 days
after it ended (the 5 s sweep). A new job that would make 1001 deletes the oldest ended job first; a picture or device
screenshot that would take the jobs past 1 GB (pictures, device screenshots, results' and helper lines' JSON) deletes
the oldest ended jobs first, and is refused 507 only when the queued and running ones alone fill it. In memory: at most
32 headsets and 32 helper ids (the one heard from longest ago makes room; any not heard from in ten minutes is dropped
by the sweep), and at most 16 long polls held at once (another `next` is answered after one look, as `wait=0`).

**4.3 Job states** (`state`): `queued` → `running` → `done` | `failed` | `cancelled` | `expired`. `expired`: queued
longer than its `ttl` (default 900 s, at most 24 h), or running longer than its `limit` plus 60 s with no progress
(`why: 'no word from the headset'`). A relay restart keeps every job (they are in the store); a `running` job's result
is still taken after a restart. The queue is the stored jobs in `queued`, oldest first; since v240 the cloud's before any `from: 'auto'` (section 18). A headset (`hs` and its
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
| `open` | `story` (a key), or `scene` and `src` (`examples` default, or `relay`) | opens it as the performance run does (`HOST.start`, the studio at `#studio&scenes=<examples>&scene=<name>`), waits until loaded (90 s story, 75 s scene) | `{ key, load, build, was }` (perfrun's load figures) |
| `seek` | `chapter` (index from 0) or `t` (story seconds); `play` (default false) | `APP.seek`, settle 1 s | `{ mode, chapter, t, playing }` |
| `play`, `pause` | | `APP` as the shell's own buttons | `{ t, playing }` |
| `explore` | `tab` (index or the tab's `data-tab` id, optional) | `APP.enterExplore`, then `showTab` | `{ tabs, tab }` |
| `set` | `name`, `value` (6.3 table) | borrows one setting until the job ends | `{ name, was, now }` |
| `measure` | `sec` (1 to 600), `name` | a segment of the recorder (section 6) | a segment (6.2) |
| `rays` | `hand` 0 or 1 (default 1), `preset` (`sweep`, `circle`, `still`) or `path`, `sec`, `press` (list of `{ at, down }`), `measure` (bool) | pretend controller rays (section 7) | `{ frames, hovers, pressed }` and, measured, the segment |
| `pic` | `w` (320 to 1280, default 960), `q` (0.5 to 0.92, default 0.8) | the left eye's picture (section 1.7), posted as `pic?n=` | `{ n, w, h, bytes }` or `err` |
| `probe` | `name` (`^[a-z][a-z0-9-]{0,31}$`), `args` (JSON, at most 8 KB) | runs `bench/probes/<name>.js` (section 10) | what the probe returns, at most 64 KB |
| `script` | `code` (text: the body of an async function `(api, args)`), `args` (JSON, at most 8 KB), `limit` (seconds, 1 to 3600, optional) | runs the code as a probe runs (section 14); only on a relay with `--bench-scripts` | what the code returns, at most 64 KB |
| `wait` | `sec` (0 to 600), or `until` `quiet` (`!HOST.busy`, 60 s at most) | waits | `{ waited }` |
| `reload` | | `HOST.live.reload('bench')`: ends the session; last step only | none (the result is posted before) |
| `view` | `mode` (`fixed`, `near`, `inside`) | the job's view from here on, placed afresh as `open` places it (section 16, v238); needs a session | `{ view }` |
| `ctl` | `key`, `value` | a built story's explore control by its key, as a press on its chip (section 16, v238); explore mode only | `{ scene, key, was, now }` |
| `edit` | `do` (`on`, `off`, `undo`, `idle`, `point`, `select`, `cycle`, `cubes`, `move`, `size`, `panel`), `sec`, `measure` (bool), `hand`, `n` | the studio's editing with a pretend hand, through the studio's own input (section 19, v241); the studio only, needs a session | `on`/`off`: `{ was, edit }`; `undo`: `{ undo: [before, after], id, back }`; the others the `rays` out plus `{ id, kind, name, sel, tab, reached, far, changed, ... }` and, measured, the segment |

`to: 'adb'` jobs have their own commands (section 9.4): `devshot` (`n`), `enter`, `open`, `vrapi` (`from` and `to`, or
neither and `sec`, the last `sec` seconds, 30 by default, v238; and `job`: the id of the job the statistics go onto).

**5.3 A plan** is a file `bench/plans/<name>.json`: a job without `hs`, plus optional `page` (steps for no session).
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
chapter, t, playing, phase, press, mods (HOST.mods.loaded()), errs (count since the last report) }`. Built from
`perfrun.js`'s `info()` (exposed, section 6) and the bench's own reads.

## 6. Measuring, and borrowed settings

**6.1 The recorder.** `perfrun.js` exposes `HOST.perfRun.rec`: `{ open(kind, story, key), close(why) → segment,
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
`Group`, `tools/engine/e5_xr.js` `xrController`; the three hand-written stories and the studio likewise). A ray is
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
  time dispatches `selectstart` then, at `down: false`, `selectend` with `data: SRC`;
- at the step's end (also on a throw, a cancel or the session's end): `disconnected` with `SRC`, then `connected` again
  for the real source at that index in `HOST.session.inputSources` if there is one, and `pre` does nothing again.

The real controllers (lying unused) stay on the other hand. Nothing of the story changes, the shell's menu and its
`HOST.collab.ray` wrap see the same ray, and the seam is idle (one property read) when no `rays` step runs. Presets
(relative to the head, 0.25 m right, 0.3 m down, 0.2 m forward): `sweep` yaw -40 to 40 degrees and pitch -20 to 15
degrees, a slow raster of four rows over `sec`; `circle` a 15-degree cone once every 4 s; `still` straight ahead.
`path`: at most 600 points `{ at (s), p: [x, y, z], q: [x, y, z, w] }` or `{ at, p, look: [x, y, z] }`, eased linearly.
`out.hovers`: how many frames the story's ray hit something, read after the story's frame from whether its dot was
visible (`HOST.cur.peek('XR.ctrls[0].dot.visible')` and `[1]`: two fixed expressions, no job text; the built stories
and the studio have them, a hand-written story without them gives `hovers: null`).
Needs a session (`needs a headset session` otherwise).

## 8. The cloud's tool (`tools/bench/bench.mjs`)

Node 22, no packages; `NOTES_RELAY` (default the test place) and `NOTES_TOKEN` as `tools/notes/notes.mjs` takes them
(the password never printed, written or put in an address). Commands:

- `status`: the headsets (id, seen ago, phase, why, session, story, release, battery) and the helper (seen ago) as a
  Markdown table; exit 3 with *No headset is listening: put bench mode on at the headset (developer mode, Debug tab).*
  when none was seen in the last 60 s.
- `send <cmd> [key=value ...] [--need xr] [--with occl=off,auto=false|asis] [--hs id] [--wait 300] [--no-wait]`: one step
  as a job; values parsed as JSON where they parse, else strings. A job that needs a session borrows the fair settings
  (6.4) unless `--with` gives a value or says `asis`; `script` likewise. Waits for the result (polling the record every
  2 s) and prints it.
- `run <plan name|file.json> [--view fixed|asis] [--wait s] [--dry]`: a plan (a name reads `bench/plans/<name>.json`
  from the checkout). A script step in a plan may say `"file": "<path>"` (beside the plan, or absolute) instead of
  `code`: the tool reads it in. A plan asking for more than 20 pictures (a job's most) goes as several jobs, cut only
  before an `open` step, labelled *(k of n)*, posted and waited for in order (v233), each with the plan's `with`;
  `--dry` prints the jobs it would post (and what each borrows) and posts nothing.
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
null with no button). Nothing else is evaluated in the page.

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
else onto this adb job's own record; `out: { onto, n, all, notes }`). A device screenshot may show the owner's room
through passthrough: taken only when a job asks, kept only on the test relay.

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
every 5 minutes, and `adb shell am broadcast -a com.oculus.vrpowermanager.automation_disable` on exit (Ctrl+C,
`SIGTERM`, an error); it changes no stored setting.

**9.7 Its test** (`tools/bench/adb/test.mjs`, no headset): a shim `adb` (`tools/bench/adb/shim/adb.mjs` with
`adb.cmd` and an executable `adb` beside it) answering `devices -l`, `shell cat /proc/net/unix`, `forward`,
`shell am start` (navigating the stand-in browser by DevTools), `shell am broadcast` (logged), `logcat -v epoch` (canned
`VrApi` lines stamped with the present time, one a second), `exec-out screencap -p` (a small PNG); a local headless
Chromium (Playwright's, `--remote-debugging-port`) standing in for Quest Browser's DevTools, its page the app served by
a relay started on a free port with `--static . --bench --token <random>`; checks: it finds the headset, opens the
address, presses `#benchEnter` with a trusted event (`press.trusted`; headless has no WebXR, so `press.err` is
expected and reported as such), attaches `vrapi` to a job a fake page posted (by HTTP, as the page would), posts a
devshot, and puts the awake broadcast back on exit. Every real-device behaviour stays untested (section 12).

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

**The plans** (`bench/plans/`): `dev` (every story: a chapter measured, explore with rays measured, a picture; the
studio's bliss-xp), `quick` (airports and cdk5) and `picking` (cdk5 and the exposome's rays and picks). Each borrows the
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
  job begins in a session (developer mode opens it on What is new), so pictures show the story.
- **The probe API** adds `rays(o)` (a `rays` step from inside a probe: `hand`, `preset`, `sec`, `measure`) and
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
in the owner's home, with the page's own reach (its origin's storage and the relay's password kept there; not the
passthrough camera, which no page can read). That is why it is a second switch, always behind the password, and never on the main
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
life-size ones and the studio included, then sees exactly what a person standing 1.6 m tall sees after a fresh Recenter:
the eye cameras, the controllers, the rays, the menu, occlusion's views, the HUD line all follow three.js's space, so no
story code changed and no eye camera is touched (AGENTS.md: they are the shell's). A constant offset costs nothing a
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
- **What still varies with the headset's pose.** The passthrough picture behind the story in AR (the real room, seen
  from wherever the headset lies: the eye pictures differ there, and the compositor's cost of passthrough is the
  headset's own); occlusion's depth (the real surfaces in front of the lenses: a desk under a headset lying face down
  hides the story; borrow `occl: 'off'` for comparable figures); anything a story takes from the real room (the floor's
  real height, planes, hit tests, the room's mesh: none of the stories needs them to draw); the real controllers, if
  any, lying where they are; and the headset's own state (temperature, tracking quality, a proximity sensor that may
  sleep the display). Frame times are comparable when the borrowed settings match.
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
their part: a built story's close view caps its scale against the head (`xrClear`, which lets go when the head is at the
scene's middle), and `keepClear` sets hide what would pass through the head. Near and inside measure what a person
leaning in gets, those caps included; the segment's `view.world` says where the scene then was.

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

**The plan `bench/plans/near.json`**: every story `dev.json` opens (`packages/order.json`'s and the experiments), each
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
  (`roomFor` in `bench.mjs`).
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
fingerprint as the page's index last read it; `HOST.live.sig()` gives the first two). When it differs from what the page
runs, what is wanted is kept in `benchWant` (`{ shell, all, keys }`, so a reload keeps it) and `benchSig` is written:

- a new shell (or a signature from before v240, which has no fingerprints): the whole plan `bench/plans/<benchPlan>.json`
  as before, its page part first;
- packages only: a short plan, labelled *after an update: crowds* (several keys joined by commas), `why: 'update:
  packages crowds'`: the plan's steps before its first `open` (the report), then for each changed story the plan's own
  steps from its `open` to the next `open` (so the two never drift), or for a story the plan does not open (cellstress,
  hello) a plain stretch: `open`, `explore`, `wait 8`, `measure 10` (*explore*), `pic 640`, all soft. No page part.
- It is posted once the bench has been idle 20 s and no job of the cloud's (`from: 'cloud'`, not `to: 'adb'`) is queued
  or running for this headset (`GET /api/bench/jobs?state=queued,running`); meanwhile the report's `auto` says *waits for
  the cloud's jobs*. **At most one automatic plan**: the parts of the last one (`benchAuto`: `{ ids, keys, full }`) that
  are still queued are cancelled through the relay's own `cancel` as the newer one is posted, and what they would have
  measured is folded into it (its keys, or the whole plan). A newer update that comes while the cloud's jobs wait
  replaces the wanted one the same way, so only the newest is posted.
- `benchWant` stays (with what was folded into it) until the plan is posted: a plan file that cannot be read, no answer,
  a full queue (429) or a relay fault (5xx) leaves it for the next idle turn, which cancels the parts that did go in and
  posts it again; only another refusal (4xx) drops it. No signature is taken while the package index has not been read
  whole (`HOST.packages.ok()`), and `benchSig`'s `fps` are merged per story, so a failed read never passes for every
  story changed.
- Automatic plans are cut at every `open` boundary into jobs of at most 20 pictures and at most **four stories**
  (`AUTO_OPENS`), labelled *(k of n)*. `bench.mjs run` still cuts only at 20 pictures.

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
| `on`, `off` | points at the Edit button on the Scene pane (its tab pressed first when the pane is not on show) and presses | the panel's own press (`xrPress`, `xrRelease`, the region's `fn`: `act('edit')`, `setEdit`); fails unless editing then is on or off |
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
  `packages/order.json`'s stories, then the Experiments the order does not name (the index's `list: "experiments"`:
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
