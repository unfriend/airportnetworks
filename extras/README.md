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
| `controls` | optional | the controls it claims: `"stick2"` (the right stick clicked twice) and `"a"` (A, the right controller's `buttons[4]`). One extra a control: the scan leaves out a later one that claims a control already claimed (by key), and the shell does the same |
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
  // X: { key, title, api, meta(), url(file), hold(h), release(), busy(), quietly(fn) }
  return { /* the hooks below, every one optional */ };
});
```

The factory runs once, with `HOST.quiet` set (its listeners are the shell's: a story change never takes them). `X.hold(h)`
takes the controllers (one holder at a time; `h`: `{ claims(src, kind), steers(src), why, let(by) }`: which input sources
it claims, presses (`kind` `'select'`, `'squeeze'`) and rays, whose stick it steers with, the words another is told
while it holds them, and what to do when another takes them); `X.release()` gives them back; `X.busy()` says why not
(`''` free). While it holds a controller the shell's guard stops that controller's presses before three.js and the shell
hear them, its ray points at nothing and is not sent, the shell's and the stories' sticks leave it, and a click of the
stick it steers with counts only near its middle.

The hooks (each called by the slot in a try: a throw is noted once on the console and never stops the frame):

| Hook | When |
| --- | --- |
| `link(L)` | the shell links in (and again for each new link): `L` has `now()`, `rt()` (the relay's render time), `id()`, `name()`, `colour()`, `member(id)`, `code()`, `room()` (lined up in a room), `roomM()`, `notice(title, text, ms)`, `log(ev, o)`, `camera()`, `phone()`, `changed()` (the menu redrawn), and `send(v)`: an effect on its own key |
| `session(s)` | a headset session begins (`s`) or ends (`null`) |
| `frame(s, t, f)` | each frame of a headset session, after the frame is dressed (three.js's poses), before any callback draws. No allocation a frame, no picks or walks (the frame-time rules of `docs/agents/stories.md`) |
| `input(control, why)` | a control it claims was used: `'stick2'` (the right stick clicked twice), `'a'` (A's rising edge, not while another holds the controllers). A is pressed for many things, so its press is quiet: no log line, no menu redraw and, in presenter mode, no notice, unless `input` returns `true` (it acted) |
| `menu()` | its row: `{ label, on, note }` |
| `toggle(why)` | its row pressed (`'menu'`) |
| `whyNot()` | why it cannot start now (`''` it can): its row greyed with the words |
| `start(why)`, `stop(why)` | started or stopped by name (the studio's goggles naming it; presenter mode stops it): `start` returns `''` or why not |
| `running()` | whether it runs (the menu's eye cones, presenter mode, the stories' stick checks through the holder) |
| `out()` | its part of this headset's presence, 15 a second (`room: true` only): plain JSON, or `null` |
| `presIn(id, v, ts)` | someone's presence: its part (`undefined`: none, gone or landed) |
| `fxIn(v, by)` | an effect on its key from member `by` (the relay's word) |
| `detach()` | before a story is disposed: take its objects out of the story's scene (hang them in the next one's, `HOST.stage()`) |
| `line()` | the Debug tab's line |
| `person(id)` | what the Shared dialog's people list says of someone (`''` nothing) |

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
