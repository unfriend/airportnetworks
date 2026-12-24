# Extras: the contract

An extra is something the shell offers beside the stories, a game first: the spaceships (`ships/`). Each is a folder
here, `extras/<key>/`, and nothing outside its folder names it: deleting the folder and running
`node tools/packages/scan.mjs` takes it away (no menu row, no error; stories, the studio and its goggles work as
before), and copying a folder in and scanning adds one. The owner, 17 December 2026: "i want the planes functionality
to be independent modules, like the stories they should be easy to remove or swap out without a lot of code changes,
just removing or replacing the file should be enough". The shell's side (the slot, `HOST.extras`):
`docs/agents/shell.md`, "Extras". A starter to copy: `tools/extras/template/`.

## The folder

- `extra.json`: what the shell reads (below).
- Its entry script (`entry`), and optionally a sounds script (`sounds`), both at the folder's top: plain scripts, run by
  the shell as inline script after their text is checked against the index's fingerprint.
- Anything else it fetches itself (models, data: `X.url(file)` gives the address with its fingerprint), at most 4
  folders deep. `README.md` (this folder's own notes), `src/` and `test/` are not listed and never fetched.

## `extra.json`

| Field | | |
| --- | --- | --- |
| `key` | optional | the folder's name (a lower-case letter, then 1 to 30 lower-case letters, digits or `-`); not `flight`, `index`, `shell`, `story`, `stories` or `none`. Left out: the folder's name |
| `api` | required | the slot's version it is written for: 1. A shell with an older slot lists it, refused |
| `title` | required | at most 60 characters: the menu's and the notices' name, the studio's goggles card |
| `desc` | required | what it is, for people (the studio's card, the docs) |
| `entry` | required | its script (`main.js`, `ships.js` ...) |
| `sounds` | optional | a script run before `entry` that defines its sounds (below) |
| `needs` | optional (required for a developer tool, 377 or more) | the shell release it needs (`HOST.shell.n`); an older shell lists it, refused |
| `load` | optional | `"xr"`: fetched as a headset session begins or is asked for (and in idle time on a headset); otherwise only when asked (a control, the menu, the studio's goggles, someone's presence) |
| `controls` | optional | the controls it claims: `"stick2"` (the right stick clicked twice), `"a"` (A, the right controller's `buttons[4]`) and, since shell 405, `"b"` (B, its `buttons[5]`, a short press). Several extras may claim the same one ("The controls" below) |
| `menu` | optional | `{ "label": "...", "note": "..." }` (at most 40 and 300 characters): a row on the headset menu's Settings page |
| `room` | optional | `true`: it takes part in shared rooms (a presence part and effects, below) |
| `version`, `authors` | optional | its own words, shown nowhere yet |
| `dev` | optional | `true`: a developer tool (below), not a game |
| `global` | developer tool: required | the `HOST` member its file sets (`notes` for `HOST.notes`): a name no other extra gives and not one the shell sets itself |
| `link` | developer tool: optional | the link from `shared.js` it is handed through its own `link(L)`: `"shell"` (`HOST.shellLink`) or `"notes"` (`HOST.notesLink`) |

No other field is allowed: the scan leaves the folder out with a line saying why.

### Developer tools

An extra with `dev: true` is a developer tool (the developer tools as folders, the modularity and code review, plan row
MR, row 10: the notebook is here, `notebook/`, since its third step, the takes, `takes/`, and the performance run,
`perfrun/`, since its fourth, and the headset bench, `bench/`, since its sixth, the last). Its file does not register: it sets
`HOST.<global>`, as the shell's own modules do, and the shell finds it by that name: `HOST.mods.load('<global>')` (or
`HOST.extras.tool('<global>')`) fetches it once from the app's root, checks it against the index's fingerprint and
resolves to the member, so a call site never changes when a tool's file moves. A member `HOST` already has is never fetched
over: one there when the index is first read (the shell's own) refuses the tool and is given as it is, and one set
later (a test's stand-in) is kept as the tool. It has no `controls`, `menu`, `room` or `load: "xr"` (the scan leaves such a folder out): it is never
fetched at a headset session, and the frame, the session, the menu, the Debug tab, the people list, presence and effects
pass it by; the studio's goggles never list it. Its `needs` is required, and 377 or more (the first release that knows `dev`), so a shell from before
developer tools, which does not know `dev`, lists it refused instead of loading it as a game. An installed copy does not take its file at
install; once fetched it is kept by its fingerprint like any extra's file. Its fingerprint is in `HOST.extras.fps()`, which
the bench's automatic plans compare. The shell offers a tool's buttons only while it is listed (`HOST.extras.listed(global)`):
without its folder nothing offers it and nothing is thrown.

The bench (`bench/`, `HOST.bench`, `global: "bench"`, `needs` 377, no link): the page's start keeps bench mode while the index
or its file is slow or missing and asks again by itself (`HOST.mods.load('bench', true)`, which is `tool('bench', true)`:
the index read anew, a 404 of its files forgotten), saying why (`HOST.extras.why('bench')`); `HOST.mods.loaded()` names
it `bench@<its fingerprint>`, which `bench.mjs status` shows (`docs/agents/shell.md`, "The headset bench").

The notebook (`notebook/`, `HOST.notes`, `global: "notes"`, `link: "notes"`, `needs` 377): its key is not `notes`, because
`sw.js` never caches a path that holds `/notes/` (its fetch handler leaves the notes page, `notes/`, live). A device that
never fetched a developer tool online has none offline (an accepted risk: developer devices and bench headsets are online).

## The index

`node tools/packages/scan.mjs` writes `extras/index.json` (`{ api: 1, extras: [...] }`) beside `packages/index.json`:
each entry is its `extra.json` with its key, `fp` (its files' fingerprint), `bytes` and `files` (each file's
fingerprint). `--check` fails when it is out of date and names an entry whose folder is gone. A change inside an
extra's folder needs no `VERSION`: the shell reads the index each time a page starts (no-store), fetches each file as
`extras/<key>/<file>?v=<fp>` from the app's root (`HOST.appRoot()`, on a page under `s/<n>/` too), and the service worker keeps them in the packages' cache (`networks-packages`), which
outlives the releases; an installed copy takes each listed extra's code and sounds at install (a developer tool's when first asked for), and drops the files of
an extra no longer listed as it activates. A listed extra whose folder has gone (the index not scanned again: the
server answers 404) fails quietly: one console line, then it is left out for that page (no control, menu row or
notice), as if it were not listed.

## The entry script

```js
HOST.extras.register('<key>', function (X) {   // or register(function (X) { ... }): the extra whose file runs now
  // X: { key, title, api, meta(), url(file), hold(h), release(), busy(), quietly(fn) } and, since shell 405, choosing(), how()
  return { /* the hooks below, every one optional */ };
});
```

The factory runs once, with `HOST.quiet` set (its listeners are the shell's: a story change never takes them). `X.hold(h)`
takes the controllers (one holder at a time; `h`: `{ claims(src, kind), steers(src), why, let(by) }`: which input sources
it claims, presses (`kind` `'select'`, `'squeeze'`), its stick (`'stick'`: true and the stick moves neither the story nor the wearer) and rays (no `kind`), whose stick it steers with, the words another is told
while it holds them, and what to do when another takes them); `X.release()` gives them back; `X.busy()` says why not
(`''` free). While it holds a controller the shell's guard stops that controller's presses before three.js and the shell
hear them, its ray points at nothing and is not sent, the shell's and the stories' sticks leave it, and a click of the
stick it steers with counts only near its middle.

`X.choosing()` (shell 405) is true while the chooser is up (below): an extra that reads its controller itself takes it as at
rest then (no stick, trigger, grip or button). A button still down after `start('chooser')`, or as `X.choosing()` turns
false, belonged to the chooser: ignore it until it has been let go. `X.how()` is how the right stick brings it out, for its words, in lower case:
*click the right stick twice*, or *click the right stick twice and choose it* where others claim it too (`''` when it claims
no `stick2`). An extra whose `needs` is under 405 asks for both first (`X.how && X.how()`).

The hooks (each called by the slot in a try: a throw is noted once on the console and never stops the frame):

| Hook | When |
| --- | --- |
| `link(L)` | the shell links in (and again for each new link): `L` has `now()`, `rt()` (the relay's render time), `id()`, `name()`, `colour()`, `member(id)`, `code()`, `room()` (lined up in a room), `roomM()`, `notice(title, text, ms)`, `log(ev, o)`, `camera()`, `phone()`, `changed()` (the menu redrawn), and `send(v)`: an effect on its own key |
| `session(s)` | a headset session begins (`s`) or ends (`null`) |
| `frame(s, t, f)` | each frame of a headset session, after the frame is dressed (three.js's poses), before any callback draws. No allocation a frame, no picks or walks (the frame-time rules of `docs/agents/stories.md`) |
| `input(control, why)` | a control it claims was used: `'stick2'` (the right stick clicked twice, while it alone claims it), `'a'` (A's rising edge), `'b'` (B, a short press), neither while another holds the controllers. A and B are pressed for many things, so their press is quiet: no log line, no menu redraw and, in presenter mode, no notice, unless `input` returns `true` (it acted) |
| `menu()` | its row: `{ label, on, note }` |
| `toggle(why)` | its row pressed (`'menu'`), or its plate in the chooser while it runs (`'chooser'`: put away). It returns `false` when it was to start and did not (anything else: it did) |
| `card()` | (shell 405) what the chooser shows of it, asked as the chooser opens: `{ object, step(dt, t, hot), title, line }`, or `null` ("The chooser" below) |
| `whyNot()` | why it cannot start now (`''` it can): its row greyed with the words |
| `start(why)`, `stop(why)` | started or stopped by name (the studio's goggles naming it, its plate in the chooser, `'chooser'`; presenter mode stops it; `'switch'`: another extra comes out in its place, so it goes at once and gives no notice of its own): `start` returns `''` or why not |
| `running()` | whether it runs (the menu's eye cones, presenter mode, the stories' stick checks through the holder) |
| `out()` | its part of this headset's presence, 15 a second (`room: true` only): plain JSON, or `null` |
| `presIn(id, v, ts)` | someone's presence: its part (`undefined`: none, gone or landed) |
| `fxIn(v, by)` | an effect on its key from member `by` (the relay's word) |
| `detach()` | before a story is disposed: take its objects out of the story's scene (hang them in the next one's, `HOST.stage()`) |
| `line()` | the Debug tab's line |
| `person(id)` | what the Shared dialog's people list says of someone (`''` nothing) |

### The controls

- The right stick clicked twice: with one extra listed that claims `stick2`, its `input('stick2')`; with two or more, the
  chooser (below). Of those, one is out at a time: once one has started (its `start` gave `''`) another that runs is stopped
  (`stop('switch')`), so for a moment both are there; refused, the other stays out and keeps the controllers. `X.busy()`
  does not count it.
- A and B go to the extra that runs and claims them. With none running A goes to the first listed that claims it, B to
  nobody. Nothing is passed on while another holds the controllers or the chooser is up, nor a button already down as its
  controller appears.
- B is passed on as it goes down; in developer mode, where B held records a note, as it is let go before that hold. While an
  extra that claims `b` runs, B pressed twice on the right controller shows no frame-rate read-out (Y twice on the left
  one still does).
- The scan lists the extras by `needs` (none: 0), then by key: a shell from before 405 gives a control to the first listed
  only, so an extra such a shell can run comes before one it refuses.

### The chooser

Where two or more extras claim `stick2`, the right stick clicked twice shows a plate for each in front of the wearer
(`chooser.js`; `docs/agents/shell.md`, "The chooser"): its miniature on a stand, its title (else its menu label) and one
line of its controls, which `card()` gives:

- `object`: a `THREE.Object3D` that fits a box 0.12 m wide and 0.11 m high (it may stand a little out of it), its base's
  middle at the origin, facing +z (towards the wearer). An object of its own, never the one the extra has out: the
  chooser hangs it while it is up and takes it down after. Make it once and give the same one each time (it is asked at
  every opening, and unseen early in a session, so that its programs are ready). `null` while it is not ready: `card()` is
  asked again four times a second; not again in that opening when it threw or returned nothing.
- Its materials are its own too: while it hangs the chooser puts them in the see-through pass (`transparent`) and gives its
  meshes render orders of its own (theirs among themselves, 0 to 20, kept), and puts both back. Lit by its own shader or
  unlit, since the story's lights are not the chooser's; additive glows small, with `depthWrite: false`.
- `step(dt, t, hot)`: each frame while it is up; `dt` and `t` in seconds, `hot` 0 to 1, eased, how picked it is. Livelier
  as it grows. No allocation a frame.
- `title` (up to 24 characters), `line` (up to 90: *Stick steers, A boosts, trigger fires*).

An extra without `card()` stands there with its menu label and a plain shape. One whose `whyNot()` says why shows that
instead of its line, and its plate cannot be chosen.

## Shared rooms

An extra with `room: true` sends its presence part as `x: { <key>: ... }` in this headset's presence (each extra its own
part) and its effects on the room-wide key `x.<key>` (the relay's `KEY` rule; batched by the extra, at most what the
relay allows a member: 60 a second with presence's 15). Nothing of it is a room key, nothing is stored, and nothing
reaches a story's effect hook. A page or headset that hears an extra listed here but not yet loaded fetches it (presences
repeat; an effect meanwhile is stale and not kept). Presenter mode: on a headset that is not the presenter, no extra
starts (one running may stop) and the slot stops every running one when presenter mode begins. `FORMAT` networks-80
brought these keys (`docs/history.md`).

## Sounds

Its `sounds` script defines them with the shell's own engine, never an audio context of its own:

```js
SFX_LIB.define({ '<key>-ding': { kind: 'game', gap: 60, level: 0.3, desc: '...', make(x) { const { tone } = SFX_LIB.parts; tone(x, 880, 0, { peak: 0.05, d: 0.1 }); return x.t + 0.12; } } });
```

Each name starts with the extra's key and a `-` (`ships-zap`): the sounds share one table with the shell's and every other
extra's, and `define` never replaces a name already there (a different recipe under a taken name is left out with one
console line).

`SFX_LIB.parts` holds the recipes' parts (`N`, `PENTA`, `clamp`, `tone`, `hiss`, `thud`, `tap`, `swish`, `blip`, `bell`,
`mallet`); a name the shell has already stays the shell's. It plays them with `HOST.sfx.play(name, { at: [x, y, z] })`,
on `HOST.audio`'s context like every sound effect: the Sound effects switch, the volume and the voice limit hold. The
sound board (`tools/sfx.html`) lists them under *Extras' sounds*, and `tools/sfx-render.mjs` renders them.

## Rules an extra keeps

- No story reads A or X (`buttons[4]`) or the right stick's double click: they are kept for extras, which claim them in
  `extra.json`. The left stick's double click stays moving with the sticks.
- Nothing of an extra is ever in a story's `state()` or `collab.state()`; its settings, if any, are this device's.
- Sound only through `HOST.sfx.play` (no `AudioContext`, no hum or drone unless the owner asks).
- In a headset: no allocation a frame, nothing see-through and large (the spaceships' `ADD` blending for glows), never
  `GL.rig` or `HOST.anchor` moved; a draw hook reads `camera.matrixWorld`, never `getWorldPosition` on the eye camera.
- Tests that need an extra reach it as `HOST.extras.get('<key>')` and pass over with one line when the index does not
  list it.
