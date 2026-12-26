# Writing a story: the author's guide

## Start here

A story in this app is a narrated 3D scene that ends in explore mode, where people try it themselves: on a computer, a
phone or a headset. Each story is one folder, `packages/<key>/`, and making one changes nothing outside it. This first
part is the short path: the words you will meet, a first story in five commands, a first change, and where to read on.
The numbered sections after it are the reference: read one when you meet what it describes, not before.

The running example is `packages/hello/`, *Six handshakes*: sixty people in a ring, each knowing their four nearest, and
how a few rewired friendships bring everyone close. It is made from the plain template and keeps its shape, so open it
beside this guide. Two more stories were made from this guide alone, as tests of it: `packages/exring/` (*A ring of
neighbours*, from the plain template) and `packages/exhubs/` (*Hubs*, from the network starter).

### The words you will meet

| Word | What it is |
| --- | --- |
| story | what a person opens: chapters with a panel of text, then explore mode |
| package | the folder that holds one story, `packages/<key>/`: `story.json` (its card), `README.md`, `main.js` (built) and `src/` (yours) |
| key | the story's short name: its folder, its address (`#hello`), its constant `HELLO_DATA` |
| shell | the app around the stories (`index.html`): the page, sound, the headset, loading a package; a story asks it for things through `HOST` |
| set | one thing the story draws, a file `src/sets/<set>.js` that makes three.js objects (hello: `ring` and `path`; section 3) |
| param | a number a set draws from, named `<set>_<name>` (`ring_rw`: how much of the ring is rewired); the engine eases it; `<set>_a` is the set's fade |
| data | `src/sets/data.js`: the story's data and every number it quotes (`FACTS`), computed there, checked by `src/test-data.mjs` (section 3) |
| chapter | one part of the story: a name, a start and an end in story seconds, a section of the panel (`CH` in the code; section 4) |
| timeline | `src/timeline.json`: the chapters, each param's value at the start and every timed change (a set shown, a param eased, a camera move, a line of text, a sound) |
| words | `src/text.json`: every word the story shows, by key and language, read in the code with `T('<key>')` (section 15) |
| panel | the story's text beside the scene; in a headset, a flat panel drawn on a canvas |
| explore mode | after the story: scenes to open, tabs of controls, numbers worked out as you choose (section 5) |
| scene | a set people can open in explore mode, listed in `SCENES` |
| pane | one tab's content, described once in `PANES` and drawn twice: as HTML on a page and on the headset's canvas |
| `XDEF` | the fields of explore mode a shared room keeps in step (hello: the two people A and B), each said once; `COLLAB_V` is the version of their shape (section 6) |
| engine file | a file of `src/engine/`: `e3_story.js` (the chapters' words) and `e4_explore.js` (explore mode) are yours; the other five are shared defaults you may add to with `//#extend` (section 2) |
| part | a named piece of shared code (`tools/engine/`), taken by a `//#use <name>` line instead of written again |
| group | many parts under one name: `//#use @story-std`, `@story-end`, `@explore-std` hold everything but your story's content |
| the build | `node packages/<key>/src/build.mjs`: makes `main.js` from `src/`, checks it and refuses what would break |
| the scan | `node tools/packages/scan.mjs`: writes `packages/index.json`, the list of packages the app reads |
| `check.mjs` | `node tools/packages/check.mjs packages/<key>`: the rules; with `--load` it also plays the story in a hidden browser |
| `needs` | in `story.json`: the oldest release of the shell the story works with; the build prints the lowest yours can say |
| publish | `node tools/packages/publish.mjs <key> "<what changed>"`: builds, checks, commits and sends your story to the test site (section 11) |

### A first story in five commands

From the repository's root, on the branch `dev` (Node 20 or newer; `docs/working-on-a-story.md` says how to get the
repository):

```
node tools/packages/new.mjs mystory --title "My story"                # 1. make packages/mystory/ from the template
node packages/mystory/src/build.mjs && node tools/packages/scan.mjs   # 2. build main.js, then the index
node tools/packages/check.mjs packages/mystory --load                 # 3. check the rules, then play it in a hidden browser
node relay/server.mjs --static . --watch --build                      # 4. look: open http://localhost:8787/#mystory
node tools/packages/publish.mjs mystory "A first story" --dry         # 5. publish (without --dry it is sent)
```

1. **Make.** `new.mjs` writes `story.json`, `README.md` and `src/` from the plain template, with your key put in
   everywhere: nothing to rename or delete. The fields only you know say *FILL IN*, and `check.mjs` warns while one
   does. The story is listed `"hidden"`: only `#mystory` opens it. Other starters: `--globe` (the Earth), `--net` (a
   network), `--cell`, `--protein`, `--body`, `--zoom` (from the Earth to a protein) and `--data` (numbers with their
   sources), sections 13 to 20; and `--film`, a story told as one film, with light, models and a script (section 21). `--set <name>` names its first set (unsaid: the key without its dashes).
2. **Build.** Run the build and then the scan after every change in `src/`. The build refuses, saying what to write, on
   anything it can see is wrong ("What tells you what is wrong", below).
3. **Check.** `check.mjs` reads the rules off your code; `--load` plays every chapter, opens every explore scene and
   paints the headset's panel on every tab, and fails on any error. It needs Playwright (below).
4. **Look.** The relay serves the app and builds your story again each time you save a file in `src/`; the open page
   takes the new build by itself. Add `--lan` and open the address it prints in a headset's browser on the same Wi-Fi.
5. **Publish.** `--dry` does everything but the commit and the push, and puts back what it wrote (a new file stays, and is
   named). It also writes `src/state-shape.json`, the record of what your story shares in a room, which every push is
   checked against: keep it, it is committed with the story (section 6). Without `--dry`, a minute or two later the story
   is on the test site, `https://stories.lab.lbi-netmed.com/#mystory`. A change to a package needs no release of the app,
   and no file outside the story's folder but the index: no list anywhere has to be told of a new story.

Playwright, for `check.mjs --load` and the pictures: Node must find it from the repository's folder. Install it there
once (`npm i --no-save playwright`, then `npx playwright install chromium`), or link a global copy (git ignores the
link), or set `PLAYWRIGHT_MODULE` to its `index.mjs`; `check.mjs` says which, with the path, when it cannot find it:

```
ln -s "$(dirname "$(dirname "$(command -v node)")")/lib/node_modules" node_modules
```

### A first change

With the relay running and `#mystory` open:

1. In `mystory`'s `src/sets/data.js`, change `N = 1500` to `N = 600` and save. The page shows 600 points, and the
   panel says *600 points gather into a ball*: the text quotes `FACTS.points`, worked out in that file, never typed in.
2. In `src/text.json`, change the words of `"title.lede"` and save: the line under the title changes.
3. In `src/timeline.json`, move the event `{ "t": 2, "on": "mystory_grow", "what": "ramp", ... }` and the sound cue
   under it to `"t": 5`: the points start to gather three seconds later, with their sound.
4. Run step 3 of the five commands again, then publish.

That is the loop: change `src/`, look, check, publish. Everything else in this guide is about what to change.

### The files you edit

| File | What goes there |
| --- | --- |
| `story.json`, `README.md` | its card (title, kick, colour, one sentence), who made it, its data and the permission to show it (section 1) |
| `src/sets/data.js` | the data and every number the story quotes, `<KEY>_DATA`, with its `facts` (`FACTS` in the text; section 3, "A file of data or helpers") |
| `src/sets/<set>.js` | what the story draws, a file a set (section 3) |
| `src/build.mjs` | its list `SETS`: the data first, then the sets in the order the story shows them (the build writes `SET_ORDER` from it) |
| `src/timeline.json` | the chapters, every timed change and the narration's timing (section 4) |
| `src/text.json` | the story's words by key and language (section 15) |
| `src/engine/e3_story.js` | `NARROW`, `FACTS` and each chapter's text, `storyHTML()` (section 4); the rest is `//#use @story-std` |
| `src/engine/e4_explore.js` | explore mode: `SCENES`, `TABS`, `XDEF`, `COLLAB_V`, `PANES` (section 5); the rest is `//#use @explore-std` |
| `src/test-data.mjs` | a check for each number the story quotes (section 10) |

hello's `src/` holds these, the files its build writes (`program.json`, `shape.json`), its miniature's (`minis.js`,
`props.json`), and two short `//#extend` files: `engine/e2_scene.js` (its path drawn on its ring, and a switch for the
headset bench) and `engine/e7_app.js` (one part of the default dropped for it). `src/README.md` in each story says what
its files are for.

Your engine files hold your story's content alone. You add to the shared code with functions of your own, which it calls
where you write one: `storyVals()` and `storyTimed()` (the values and timed code of section 4), `exploreMore(tg, c)`
(what a control asks of the sets beyond its param, section 5) and `tabPicked(k)` (what a tab picked by hand brings). A
part you write yourself you drop on its group's line: `//#use @explore-std -pickWith`, then your own `pickWith`.

A slider or an on/off switch is one field of `XDEF`: `num: { label, min, max, step }` or `toggle: '<its words>'`, and
`param: '<set>_<param>'` for the param it drives; a row `{ field: '<name>' }` in a tab's `PANES` places it, on the page
and in the headset (section 5, "A slider or a switch"). The template shows one of each, `size` and `core`.

### What tells you what is wrong

The build fails, saying what to write, on: a `needs` too low (it prints the lowest your story can say); a pane row whose
page part you do not take (it names the `//#use` line to add); a slider on a field that is no number, or a switch on one
that is no `'bool'`; a name declared twice; a timeline line or set your text does not have; a scene in `SCENES` that is
no set of `build.mjs`'s list; a changed shared state without a new `COLLAB_V` once the story is published or listed
(section 6); a narration whose last pair is not the last chapter's end (you moved the last chapter's end: it prints the
pair to write, `"sync": [[0, 0], [<end>, <end>]]` while there is no recording; section 4). It warns, and `check.mjs` with
it, on a slider or switch that drives a set explore mode never shows, and on allocations in a set's `update`.
`check.mjs --load` then plays the story in a page, opens explore mode and paints the headset's panel on every tab. What
passes both opens in a headset; how it looks and feels there stays untested until someone wears one (section 7).

### Where to go next

| To ... | Read |
| --- | --- |
| draw something of your own | section 3, Sets, with hello's `src/sets/ring.js` open |
| make a model: a cell, a protein, a figure, an organ | `tools/forms/README.md` (its example: one from a formula, one from atoms) |
| tell it: chapters, words, timing, sound, a voice | section 4, Chapters |
| let people try it | section 5, Explore mode |
| have it work in a shared room | section 6 (most of it is done for you by `XDEF`) |
| know what the headset does for you | section 7; what a headset can draw: `tools/packages/DRAWING.md` |
| know which rules the checks hold you to | section 8 |
| test it, take pictures of it | section 10 |
| start from the Earth, a network, a cell, proteins, a body, a zoom or a table of numbers | sections 13, 14, 16 to 20 |
| **make a finished film of it**: idea, script, one way of the view, light, models, voice, last pass | section 21, in the order one works; start with `--film` |
| write it in two languages | section 15 |
| work from your own fork, or hand a story back | `docs/working-on-a-story.md` |
| look up a field of `story.json` or the package contract | `tools/packages/SPEC.md` (where it and this guide differ, the contract is right: say so) |
| look up a shared part | `tools/engine/SPEC.md` (`node tools/engine/groups.mjs @<group>` lists a group's parts) |

The guide's older notes (when each part came, what the plan called it, how stories were written before) are in
`docs/history/authoring-guide-2026-12.md`.

## Contents

- Start here (above)
1. What a story is
2. Making one from the template
3. Sets: what the story draws
4. Chapters: the story part
5. Explore mode
6. Shared rooms
7. The headset
8. The rules a story keeps, and why
9. Replacing a part
10. Testing
11. Publishing
13. A globe story
14. A network story
15. Words in more than one language
16. A cell story
17. A protein story
18. A body story
19. A zoom story
20. A data story
21. From a working story to a finished one

(Section 12, the plan's steps, moved to `docs/history/authoring-guide-2026-12.md`; the numbers of the others stay, as other
files point to them.)

## 1. What a story is

A story is a folder, `packages/<key>/`. The app lists every folder it finds there (`packages/index.json`, written by
`node tools/packages/scan.mjs`) and loads one when someone opens it.

```
packages/<key>/
  story.json        what the app needs to list it: title, colour, card text, where it is listed
  README.md         who made it, what it shows, where its data comes from, the permission to show it
  main.js           built: never edit it by hand
  minis.js          built (optional): its miniatures for a shared room
  icon.png          optional: its card's picture on the page
  audio/            optional: narration.mp3
  data/             optional: files it loads, through pkgUrl('data/...')
  src/              its sources: build.mjs, engine/, sets/, README.md, SPEC.md, test-*.mjs, minis.js, props.json
```

How it runs. The shell (`index.html`) owns the page, the one WebGL renderer, sound and any headset session. It loads
`main.js`, which calls `HOST.register('<key>', function (HOST) { ... })`. The function builds the story in short steps
(`LOAD`: the scene, each set, the story, explore mode, the headset panels), then plays the story part, then opens
explore mode. It returns an object the shell talks to: `{ inputs, caption, recenter, panels, xrPose, collab, arrange,
info, openStories, peek, dispose }` (`info`: what the shell reads of the story, small functions; `openStories`: the
headset's Stories screen opened; `peek`: for tests and the console only; `langs` too, which the default part always returns, null with one language,
and which the shell reads as one language where a story's own return leaves it out). Each
member, what it gives and who reads it: `tools/packages/SPEC.md`, "What a story returns", a table
`node tools/spec/contract.mjs` holds every package to (a member missing, of another type or in no row fails). You do not write that object: the default `engine/e7_app.js` (`tools/engine/defaults/`, section 2)
takes it whole, the part `storyReturn` (section 4, "What the parts write for you").

Parts. Most of a story is shared code: the engine's parts in `tools/engine/e1_head.js` to `e7_app.js`, and the kit
`tools/engine/kit.js` (maths and three.js helpers, the `K` your sets get). A line such as

```js
//#use buildCamera setYaw smoothSeg spinEase storyCam
```

in one of your engine files stands for those parts. A name with a `~` (`updateSets~2`) is one of a part's variants.

Put together when it opens. With `"engine": 1` in `story.json` your `main.js` keeps only your own code and the `//#use`
lines. Each time the story opens, the shell puts the parts in (`engine.js`, `HOST.engine.assemble`). So a fix to a
shared part reaches your story with no build of yours. `node packages/<key>/src/build.mjs --check` proves that the
program put together is byte for byte the whole program; `--full <file>` writes it out (`--full -` to the screen).
Every built story is in this form. Use it.

`needs`. The oldest shell release your story works with. An older app shows its card as needing a newer app. The shell
release is `HOST.shell.n`, the number `tools/release.mjs` stamps into `index.html` (`version.json`'s `shell.n`): the release
in which a shell file last changed, so it can be below `sw.js`'s `VERSION`. `check.mjs` warns on a `needs` above it, and `check.mjs --load` fails at once, naming it. The build
prints the lowest `needs` your story can state: it reads the parts your `main.js` names (a group is already its plain
`//#use` lines there), the pane rows and the few names your own text calls, and knows from which release each is there.
A `needs` below that fails the build (the plain build and `--check` alike), which writes nothing and prints the number
and what sets it; a higher one builds, with a note. `new.mjs` writes the lowest its starter allows; take a part that came
later and the build tells you to raise it. Keep a higher `needs` only where your story leans on a change made inside a part that
kept its name, which no floor sees: an older app would open it and draw it wrong. The floors are in
`tools/engine/story.mjs` (`FIRST_SHELL`, `NEEDS_FLOOR`, `PART_FLOOR`, `ROW_FLOOR` and the rest; `needsFloor`). A set of yours that takes `smin`, `smax` or `perp` (a `//#use`
line in your own `engine/e1_head.js`: `//#extend`, then `//#use smin smax perp`, section 2) is drawn by `tools/engine/shot.mjs`,
not by a `harness.html` of your own that loads set files with the kit alone.

Your build also writes `src/program.json` (the part-reach record): a fingerprint of your whole program,
comments and spaces left out, and the parts it takes. Commit it with your change. It is not part of your package's
fingerprint (no device gets it); `--check` fails while it is out of date, and when a shared part changes, the records
that change show which stories need a look (`tools/engine/SPEC.md`, "The part-reach record").

A first `story.json`:

```json
{
  "key": "yourkey", "api": 1, "version": "0.1.0",
  "title": "Your title", "kick": "A short line above it", "col": "#8fd3ff",
  "desc": "One sentence for its card.",
  "authors": "Your name",
  "list": "hidden", "needs": 350, "engine": 1
}
```

- `key`: the folder's name. A lower-case letter, then 1 to 30 lower-case letters, digits or `-`. Not a key the app
  already has, and not a word the address uses (the list is in `SPEC.md`).
- `list`: `"hidden"` while you work (opened only by `#yourkey`, or from developer mode's Stories screen);
  `"experiments"` for the Experiments cards; `"stories"` for the main cards. See section 10 on `hidden` and the check.
- Later: `len` (`"Story 1:34"`), `minis` and `icon` (its miniature), `life` (life size: section 3), `order` (its place on
  the main Stories screen; the maintainers set it).

## 2. Making one from the template

`node tools/packages/new.mjs <key>` ("Start here") does steps 2 to 4 below and leaves nothing to rename: the template's
set is your first set (`--set <name>`), its data `<KEY>_DATA`, and `story.json` and `README.md` are written with *FILL IN*
where only you know the words. `--globe` starts from the globe template (section 13). Run `node tools/packages/new.mjs
--help` for every switch. By hand, the same steps:

1. Pick the key (above).
2. Copy the template to `packages/<key>/src/`, all but its `minis.js`, from the repository's root:

   ```
   mkdir -p packages/<key>/src
   cp -r tools/packages/template/build.mjs tools/packages/template/engine tools/packages/template/sets tools/packages/template/timeline.json tools/packages/template/text.json tools/packages/template/README.md packages/<key>/src/
   ```

   That gives `build.mjs`, `README.md`, `timeline.json` (the chapters and every timed change, as data: section 4),
   `text.json` (the story's words by key and language: section 15),
   `sets/` (the template's set, `orb.js`, and its data, `data.js`, whose `YOURKEY_DATA` you may rename) and `engine/` with
   two files of your own, `e3_story.js` (the chapters' words)
   and `e4_explore.js` (explore mode), each your story's content and one shared group (`@story-std`, `@explore-std`;
   "Groups and defaults", below); the rest of the engine files are the shared defaults (below). The template's `README.md` is now your `src/README.md`: rewrite it to say what your story is, its sets and
   its data.
3. The template's `minis.js` (left out above) is an example miniature named `yourkey`. Take it only when you make your
   own: rename it and name it in `story.json` (`"minis": "minis.js"`, `"icon": "<key>.<set>"`). A `src/minis.js` that
   `story.json` does not name fails the check.
4. Write `packages/<key>/story.json` (above) and `packages/<key>/README.md`.
5. Build, list and check it, from the repository's root:

   ```
   node packages/<key>/src/build.mjs                 # writes packages/<key>/main.js
   node tools/packages/scan.mjs                      # writes packages/index.json
   node tools/packages/check.mjs packages/<key>      # the rules it can read off the code
   ```

   Run the build and then the scan after every change in `src/`: each build changes `main.js`, and the index holds its
   fingerprint, so `scan.mjs --check` fails until the scan has run again. (The relay's `--build`, below, does both for
   you each time you save.)
6. Look at it. `node relay/server.mjs --static . --watch --build` serves the app and builds your story again each time
   you save a file in `src/`; open `http://localhost:8787/#<key>`. Add `--lan` and open the address it prints in a
   headset's browser on the same Wi-Fi. (Any plain server works too: `python3 -m http.server 8123`, then
   `http://127.0.0.1:8123/#<key>`; then build by hand.)

You now have the template's set (points in a ball) in a two-chapter story. Make it yours file by file:

| File | What you write there |
| --- | --- |
| `sets/data.js` | the story's data and the numbers it quotes, one constant (`<KEY>_DATA`) with its `facts` (section 3, "A file of data or helpers"); first in `build.mjs`'s `SETS` |
| `sets/<name>.js` | one file per set (section 3); list them in `build.mjs`'s `SETS`, the data first (hello: `['data', 'ring', 'path']`), then the sets in the order the story shows them: the build writes `SET_ORDER` from that list (`tools/engine/SPEC.md`, "One list of sets"); explore mode opens on the scene most on show as the story ends, and on `SET_ORDER`'s first when none is (section 5, "Entering explore mode"), so list `SCENES`' first scene first (the build warns otherwise); another story's set as `'<key>/<set>'` (section 3, "Another story's set") |
| `timeline.json` | the chapters (key, name, start, end), the params' start values and every timed change: sets shown and hidden, params eased, camera waypoints, story labels, panel lines, sound cues (section 4) |
| `text.json` | the story's words, each by its key in each of its languages (`"langs": ["en"]`): chapter names (`ch.<chapter>`), panel lines, labels' words (`{lbl.*}` in a timeline label), tabs and scenes (`tab.*`, `scene.*`), controls' labels (`x.*`); the story reads them by `T('<key>', ...values)` (section 15) |
| `engine/e3_story.js` | `//#use @story-std` first, then how far back a view stands on a phone (`NARROW`), the numbers the story quotes (`FACTS`), `storyHTML()`: each chapter's text, its lines named for the timeline, its words `T('<key>')` (section 15), and `buildStory` with `//#use @story-end` last, which writes the panel and builds the timeline, running what your code times itself (`storyTimed()`, section 4) |
| `engine/e4_explore.js` | explore mode: scenes, tabs, the shared state (`XDEF`, `COLLAB_V`), panes, then `//#use @explore-std` last; your own in `exploreMore(tg, c)`, `tabPicked(k)` and your picking (sections 5 and 6) |

The other five engine files are the defaults in `tools/engine/defaults/`, which the build takes as if your `engine/`
held them: `e1_head.js` (the head), `e2_scene.js` (the scene's parts), `e5_xr.js` (the headset), `e6_panels.js` (the
headset's panel: each tab's pane drawn from `PANES`, the twin of its HTML pane) and `e7_app.js` (narration, entering
explore mode, the address `#<key>&explore&...`, the returned object). Later improvements to them reach your story with
no work of yours.

**Your own engine file: add to the default** (`//#extend`). Where your story needs one of the five
to say more (a part added, a constant of your own such as `XR_CARRY`, a part of the default replaced by yours), write a
file of the same name in your `engine/` whose first line is `//#extend`, then only your lines:

```
//#extend -XR_TITLE
// the panel's title: the story's own name
const XR_TITLE = 'My story';
// the airport's stats with a swatch
//#use stats~3
```

The build reads it as the default with your lines in it, so the default's later fixes still reach your story. Your lines
go straight after the default's last `//#use` line: at the end of `e2_scene.js`, `e5_xr.js` and `e6_panels.js`; in
`e1_head.js` before `KEY` and the sets (so a part your sets use as they load, `MATHS`, `smin`, goes there); in
`e7_app.js` before the closing `});`, after the story's `return`: only functions go there (a `const` or a `let` would never
be set, and the build refuses one: write it in `e2_scene.js` or `e5_xr.js`). `-name` on the `//#extend` line drops a part of the default (as on a group's line:
`//#extend -xrCap` in `e5_xr.js` makes its `//#use @xr` a `//#use @xr -xrCap`; a variant by its whole name, as the
default's line writes it, `-audioInit~2`); then declare your own, or take another variant, among your lines. A part the default takes already may not be named again (drop it first to place it yourself),
and a name declared twice fails the build, saying to write the `-name` on the `//#extend` line. hello's
`engine/e2_scene.js` is one: `//#extend -FRAME`, then its own `FRAME`, `{ path: 'ring' }` (its path drawn in its ring's
frame, so the two turn together). Airports' head and panel are such files (`packages/airports/src/engine/e1_head.js`, `e6_panels.js`); `tools/engine/SPEC.md`, "Extending a
default", has every rule.

**A light, a lens or a longer load of your own.** The engine's `frame` and `init` have openings, functions you state in your
`engine/e7_app.js` (`//#extend`), so you never copy either: `frameDraw(S, t, dt, xr)` draws the picture your way (true when it
did; a headset is always drawn straight), `frameSets(at, S, t, dt, xr)` works `'before'` and `'after'` the sets' update,
`frameView(v, dt, xr)` gives the view a frame is drawn from, and `loadMore(at, label, k)` adds load steps after a set
(`'set'`) or once the scenes are together (`'scenes'`). They run every frame: make no object in them.
`tools/engine/SPEC.md`, "The openings in frame and init", has each one's moment and a whole film story's file. A film's dark
card beside the scene, as tall as what has been said, is a part: `//#use pageCard` and `const PAGECARD = pageCard({ back:
0x030309 });` in your `engine/e2_scene.js` ("The film's page card" there). All of these need shell 407 (`needs`).

**A film story's load, model files, lens and light.** A story with heavy sets and model files (`data/<name>.bin`), lit as a film is,
takes the film layer: one line, `//#extend film`, in `engine/e1_head.js`; every engine file it does not write itself is then the film
layer's too (`new.mjs <key> --film` writes such a story; section 21 leads from there to a finished one). It opens in small turns, so a headset's loading card stays still, and has the page's soft focus and glow.
Its light and its materials are one line, `const FX = fxLight();` in `sets/look.js`: a set then makes solid things, glass, a floor,
beads, threads and glows with `FX.solid(set, { .. })` and its fellows, in one studio, with no three.js light. You state only what is
yours (`loadAlso`, `TWIN_JOBS`, `DATA_FILES`, the openings of `fxLight`). `tools/engine/SPEC.md`, "The film layer", has
a set whole, each maker and each opening.

**The models themselves.** A shape is made before the story runs, by a script in your `src/models/`: from a formula, from a
protein's measured atoms, from public data. The kit for it is one for every story, `tools/forms/`; its `README.md` says which way
to take for which shape, sets the Python side up with one command (`node tools/forms/python.mjs --setup`; a script in Node needs
nothing) and says where raw files come from. Start with its example, a cell from a formula and a protein from its atoms: copy
`tools/forms/example/models/first.mjs` and `example/sets/first.js` into your story, run the first, and the set draws what it wrote.
Never copy the kit into a story. What a script reads of another story is named in your `src/ties.json`.

**One long shot.** A story that goes from the whole Earth or a field down to a molecule without a cut takes `wayPath` and
`wayRuler` too: its world in metres, its sets as levels that melt in as the view comes down, a ruler that is always true. The way
is said in the script, line by line: `tools/story/README.md`, "The way of the view", has every file it needs.

You need no file at all for the parts your pane rows draw with in the headset: the build adds them (a `num` row's
`numRow`, a `list` row's `drawList`, a `search` row's `searchField KROWS drawKeyboard` and `xrPickSuggestion` ...) to the
default and to an `//#extend` file, after its last `//#use` line with a comment saying so (`tools/engine/SPEC.md`, "The
row parts the build adds"). The page's (in `e4_explore.js`, always yours) you add yourself; the build names them.

**Your own engine file: a whole copy.** Only where your story must change the default's own lines (a pane drawn by hand, a field carried into explore mode by
`APP.enterExplore`, a place read from the address in `initEnd`), copy the default into your `engine/` and change the
copy:

```
cp tools/engine/defaults/e2_scene.js packages/<key>/src/engine/
```

From then on that file is yours: the build takes it instead of the default, and improvements to the default no longer
reach it (`node tools/engine/groups.mjs` lists, for each default, the stories that take it and those that extend it), nor
does the build add your rows' parts to it (it fails, naming the `//#use` line to add). So copy only the file you must
change, and change as little as you can. Where this guide says to add a part to `engine/e1_head.js`, `e2_scene.js`,
`e5_xr.js`, `e6_panels.js` or `e7_app.js`, it means your own file: an `//#extend` one, or your copy. A story that has its
own file that reads exactly as the default does is told so by its build's `--check` (*it may go*): delete it, and the
build takes the default with the same result. An own `e1_head.js` that differs from the default only in its first comment (the story's
description, as the older stories had it) is no reason to keep one: the default's comment points to the `README.md`
beside `src/`, so move the description into `packages/<key>/README.md` and take the default (airports did). The
build's note says *may go* only for a file that reads byte for byte as the default; `node tools/engine/groups.mjs` also
names the files that differ from a default only in comment and blank lines.

End every engine file with a newline: a file that ends in a `//#use` line without one cannot be put together byte for
byte, and the build says so.

**Groups and defaults.** Most engine code is shared parts named on `//#use` lines, and a group names many at
once: `//#use @xr` in `engine/e5_xr.js` is the whole headset, `//#use @panel` at the top of
`engine/e6_panels.js` and `//#use @audio` in `engine/e7_app.js` the panel's and the sound's shared parts, `//#use @init`
there the blocks of section 4 ("What the parts write for you"); `//#use @story-std`, `//#use @story-end` (inside
`buildStory`) and `//#use @explore-std` hold the rest of your two own files' plumbing (`tools/engine/SPEC.md`, "The standard story and explore mode"); `node
tools/engine/groups.mjs @xr` prints a group's names (`tools/engine/SPEC.md`, "Groups, defaults and the duplicate-name
check"). The build writes the group out as plain `//#use` lines, so `main.js` is the same as if you had listed them. A
missing `e1_head.js`, `e2_scene.js`, `e5_xr.js`, `e6_panels.js` or `e7_app.js` is the default of that name (`e5_xr.js`'s
is the line `//#use @xr`). The default `e2_scene.js` declares no `SET_ORDER`: the build writes it from `build.mjs`'s list of sets, unless your engine files declare their own (a set you never show, or show in
another order); `SCENES` may then name only those sets.

## 3. Sets: what the story draws

A set is one thing the story shows: hello has two, the ring and the path across it. Each is a file `sets/<name>.js`
that defines `SETS.<name>`, a function of the kit `K` that builds three.js objects and returns what the engine needs.
Shortened from hello's `sets/ring.js`:

```js
SETS.ring = function (K) {
  const { THREE, clamp, prog } = K;
  const set = K.newSet('ring');               // set.group, set.setAlpha(a), the fades
  const H = HELLO_DATA, N = H.N;              // the story's data (sets/data.js, below)
  const people = new THREE.InstancedMesh(ball, K.fade(set, material), N);
  set.group.add(people);
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion();
  const cur = { s: H.stats(0), count: 0 };    // what the frame shows, in one object made once
  function update(S) {                        // S: every param's value now
    const show = clamp(S.ring_people, 0, 1);
    cur.s = H.stats(H.pOf(clamp(S.ring_rw, 0, 1))); cur.count = clamp(S.ring_count, 0, 1);
    for (let i = 0; i < N; i++) { /* place person i from show alone */ }
    people.instanceMatrix.needsUpdate = true;
  }
  return Object.assign(set, {
    params: { ring_a: 1, ring_people: 1, ring_links: 1, ring_rw: 0, ring_count: 1 },
    update,
    anchors: { centre: [0, 0, 0], top: () => [0, DISC * cur.s.avg * cur.count + 0.05, 0] },
    labels: [{ text: () => [`${f1(cur.s.avg)} handshakes`, 'on average'], at: 'top', cls: 'cyn', alpha: S => prog(S.ring_count, 0.6, 1) }],
    cam: { default: [0, 34, 5.2, 0, 0.12, 0], top: [0, 78, 5.0, 0, 0, 0] },
    controls: [{ key: 'rw', label: 'Rewired links', options: [['0', 'None'], ['0.05', '5%'], ['1', 'All']] }],
    explore(c) { return { ring_people: 1, ring_links: 1, ring_count: 1, ring_rw: H.levelOf(+c.rw || 0) }; },
    api: () => ({ pick, pos: i => H.pos(i), now: () => cur }),
  });
};
```

**What a set gives.** The whole contract:

- `params`: every value the set reads, with its resting default. Names start with the set's key. `<key>_a` is the set's
  fade (0 to 1); the engine applies it (`set.setAlpha`), not you. Other params are 0 to 1 unless said otherwise. With
  every param at its default (and `_a` 1) the set shows its calm, resting look. The engine eases params, so every
  in-between value must look right (a morph, not a jump). A param that picks something by number (a person, a gene)
  goes into `STEP` (`e4_explore.js`): it jumps instead.
- `update(S, t, dt)`: called every frame while the set's `_a` is above 0; makes the picture from `S` (the params) and `t`
  (seconds) alone. Caches are fine; anything that piles up from frame to frame is not. Why: the story can be sought to
  any moment, and a shared room jumps.
- `anchors`: named points in the set's own frame (an array, or a function that gives one), for labels, sounds and the
  camera. The engine puts the story's own labels on them too, so give one for everything the narration points at.
  Another set reads one in its own `update` with `anchorOf('<set>', '<anchor>')` (an array, in that set's frame, which is
  yours while neither set moves its group: a ring drawn round a network's hub, section 14).
- `labels`: `text` (`[bold, rest]`, or a function that gives it, as hello's counter), `at` (an anchor's name, a point or a
  function), `cls` (a colour: `''`, `'mag'`, `'amb'`, `'grn'`, `'cyn'`) and `alpha(S)` (when to show it, 0 to 1). Few and
  short: about six on show at once, the bold part one to three words, the rest under about 30 characters.
- `cam`: named views `[az, el, dist, tx, ty, tz]` in degrees and set units. `default` is required of a set the camera
  looks at (a scene of explore mode, a set a `cam` event names); a set that is never either (drawn beside another, as a
  ring round a network's hub) may leave `cam` out. A set fits a ball of radius about 1.1; at `dist` 3.6 the field of view
  (32 degrees) frames radius 1.
- `controls` and `explore(c)`: explore mode's rows of buttons (two to four controls of two to five options each), and
  the params they ask for: `c` holds the chosen value of each control by its key, and `c.t` the seconds since the scene
  opened.
- `api()`: what the rest of your story may ask the set (hello: `pick`, `pos`, `now`).
- Optional: `keepOut(p)` and `still(p)` (keep the page's camera out of a solid thing), `keepClear` (below), `idle(dt, ms)`,
  `finish()` and `early(ms)` (the build budget, below).

To look at a set by itself while you make it, `node tools/engine/shot.mjs <key> <set>` draws it alone in about a second,
at any time, params and view, into a picture (section 10, "A set on its own").

Inside `update`, allocate nothing: make vectors and matrices once, outside it (as hello's `m4`, `v`, `sc`, `q`). Why:
garbage comes back as a collection that drops 5 to 6 frames in a headset about every 40 s (`DRAWING.md`, "Build time
and load"). Upload only what changed: `K.upload(attribute, n)` looks at the first `n` items and sends only the stretch
that changed since it last went (nothing when none did).

**The kit `K`** (`tools/engine/kit.js`, where each has a line saying more):

| Name | What it does |
| --- | --- |
| `THREE` | three.js r187 |
| `smooth(x)`, `clamp(x, a, b)`, `lerp(a, b, x)`, `prog(x, a, b)` | an eased 0 to 1; `x` kept between `a` and `b`; a mix; how far `x` has gone from `a` to `b`, eased, 0 to 1 |
| `rng(seed)`, `gauss(r)`, `unit(r)` | a seeded random function; a normal draw from one; a random direction from one |
| `v3.add`, `sub`, `mul`, `dot`, `cross`, `len`, `norm`, `lerp` | maths on `[x, y, z]` arrays |
| `rgb(c)`, `ramp(stops, t)` | `'#rrggbb'` (or a number) as `[r, g, b]` 0 to 1; a colour along `[[t, [r, g, b]], ...]` |
| `newSet(key)` | a new set: `{ group, uA, mats, fades, setAlpha(a) }` |
| `points(set, opts)`, `lines(set, opts)` | glowing round points and lines that fade with the set (`opts`: `additive`, `uniforms`, `vertex`, `head`, `hard`) |
| `fade(set, mat, base)`, `solid(mat, ...names)`, `rim(set, opts)` | a lit three.js material that fades with the set; a shader drawn opaque at full fade; a glassy bubble that glows at its rim |
| `pointsGeo(n)`, `linesGeo(n)` | geometry for `n` points (`position`, `aCol`, `aSize`, `aA`) or `n` segments (`position`, `aCol`, `aA`, `aT`), all zero: fill the arrays |
| `tube(pts, radius, tubular, radial, closed)`, `merge(list)`, `paint(geo, c)` | a tube along points; geometries joined into one; a constant vertex colour |
| `upload(attr, n)`, `showMs(dt, ms)`, `dispose(set)` | send only the changed stretch of an attribute; the ms a set on show may build in this frame; free the set's GPU memory |
| `U`, `GLSL` | the uniforms every set material shares (`uPx`, `uTime`) and their GLSL, with `pointPx(size, mv)` |

How much to draw: `DRAWING.md`. In short: few draws (join neighbours into one mesh, or instance them), few see-through
layers, no whole panel uploads, and measure on the headset.

**Drawing many things: the shared parts.** Thousands of balls, a crowd of molecules or more than about 20 labels go
through the engine's drawing parts rather than code of your own (`DRAWING.md`, "Shared drawing parts", has what each
draws and its numbers; `tools/engine/SPEC.md`, "The drawing parts", its calls). Add their names to a `//#use` line of
your own files (section 2, "Your own engine file": an `//#extend` file is enough): `MATHS` and `SLICE` to `engine/e1_head.js`'s (a set file may call
them as it loads), `BALLD`, `molCoarse`, `MOLC` and `LABELD` to `engine/e2_scene.js`'s (`MOLC` needs `BALLD`,
`molCoarse` and the molecule parts `MOLS molLoad molParse molMaterial` before it; `packages/drawlab/src/engine/` has
both lines). Then, in a set:

- `BALLD.make({ n, way: 'imp' })`: one draw for up to 200,000 balls; write `ball` (x, y, z, r) and `col` (RGBA bytes)
  and call `moved()` or `tinted()` with the range that changed. Pick only a set that stands still (the pick's grid is
  built again after every move); draw balls seen from very close or from inside the `ico` way.
- `MOLC.make(set, { kinds, n, kind, pos, quat, scale })`: a crowd far, middle and near; call `prep(ms)` while it builds
  and `update(now, GL.camera)` each frame, and `settle(GL.camera)` at every jump or seek (its levels otherwise depend on
  what was played before); `moved(first, count)` when molecules move (placed again 2 ms a frame); `dispose()` in the
  set's own `dispose`.
- `LABELD.make({ n, h })`: `add(pic, x, y, z)` for each label (`add(pic, x, y, z, a, w)` keeps a place `w` px wide for
  one whose words change), `alpha(i, a)` to show or hide one, `sort(GL.camera)` each frame in `update` (it sorts only
  when the eye or a label has moved); its painting is sliced (`idle`, `finish`, `show`); `dispose()` in the set's own
  `dispose` (its pages).

Each part reads its numbers from the story's `DRAW` (balls 200,000, ballsNear 100,000, spheres20 30,000, spheres80
10,000, molFar 20,000, molMid 3,000, molNear 100, molTris 1,000,000, labelSprites 20, labelsBatch 200: the top counts
drawlab held 120 Hz on a Quest 3) and fills in those it lacks (so they are in `DRAW` only once a part is made). To use
other numbers, set them in `DRAW` before the part is made, or give `budget: { ... }` to `make`; each part's `over()`
names what is past them. The parts warn, they never refuse a count; `labelSprites` is advice for you alone (batch past
about 20 labels on show).

**A set that takes long to build.** Each set is built as one step of the load, and a headset draws its loading scene
only between steps. A set whose build takes more than a few milliseconds builds in slices instead, within one budget a
frame that every such set shares (about 1 ms in a headset, 2 to 8 ms on a page): it returns `idle(dt, ms)` (build at
most `ms` now; say `true` while work is left), `finish()` (build the rest at once: tests call it) and, for a set shown
from the first second, `early(ms)` (build behind the loading card). To take the budget, replace `updateSets~2` in
your own `engine/e2_scene.js`'s `//#use` line with `BUILD buildMs buildTurn PRIME primeCheck primeStep updateSets~3` (as
`packages/endo/` does). `docs/agents/stories.md`, "The muscle story ... is built the same way", has the details. `SLICE.job(pieces)` (`//#use SLICE` in
`engine/e1_head.js`) writes `idle`, `finish`, `early` and the slice on show for you: give it the build as functions
`f(ms)` that say `true` when done, generators, or `{ n, each(i) }`, and call `job.hook(set)`. A function piece must keep
to the `ms` it is given (a long loop over every item belongs in `{ n, each(i) }`); `job.late()` counts the steps that
did not (`SLICE.warn = true` logs the first).

**A set the head must not come too near: `keepClear`.** In a headset a close view is fitted to where your head was when
the scene was placed (the rig's origin), never to the live head. A set that exports `keepClear: true` (or a function
that gives, per object, where it is never drawn) is never brought nearer than 0.35 m to that point. To use it, replace
`xrCap` in your own `engine/e5_xr.js`'s `//#use` lines (`//#use @xr -xrCap`, then a line of its own) with `xrCap~2
XR_NEAR _xsm xrKey xrDrawn xrSampler _xjob xrPrep xrClear` (as `packages/endo/` and `packages/exposome/` do). Nothing
moves away because a head comes close: that was the owner's word (4 December 2026, "i do not want visual changes, just
in some cases the story model moved away when ones head got close").

**Life size.** A story whose scene stands round you (the flock, the robots) sets `"life": true` in `story.json`, works
in metres (one unit is one metre, eyes 1.6 m above the floor), places itself with the hook `xrPlaceLife(v)` (section 7)
and never moves `GL.rig`; the grip moves only its panel. The pass story mixes the two: its school of fish is life size
inside a story that is not (`"life": false`, its own holder `XR.lifeOff`).

**A file of data or helpers.** A file of `sets/` need not be a set: the story's data, the numbers it quotes, or helpers
several sets share (hello's `data.js`: its ring, its rewirings and the numbers it quotes). It declares one constant, made by a function run once, and
ends with its Node export line:

```js
const TRIAL_DATA = (() => {
  const N = 1500, SEED = 7;
  const facts = { points: N };          // every number the text quotes, computed here
  return { N, SEED, facts };
})();
if (typeof module !== 'undefined') module.exports = TRIAL_DATA;
```

List it in `build.mjs`'s `SETS` before the sets that read it (`['data', 'trial']`). The build drops the export line and
pastes the rest inside the story's function, so in the story it is a plain constant every set, the scene and the text
read; your `src/test-data.mjs` reads the same file in Node (with `vm`, as `new.mjs`'s stub does, or `require`). Name the
constant after the story (`<KEY>_DATA`; `new.mjs` does), never a short name a part may have (`GL`, `X`, `S`): the
build refuses a name declared twice and says where both are. `e3_story.js` then takes the numbers once:
`const FACTS = TRIAL_DATA.facts;` (section 4, "The numbers it quotes").

**Another story's set: `uses`.** Your build's list of sets may name another story's set
as `'<key>/<set>'`: `const SETS = ['data', 'lbi/body', 'organ']` pastes `packages/lbi/src/sets/body.js` between your own
`data.js` and `organ.js`, as it is (its Node export line dropped, as your own sets'). `{ use: 'micro/organs', upTo:
'<a line in it>' }` takes it only up to that line (pet leaves out micro's harness gallery so). That list is the one way
to take another story's set: never write a path into another package. The build reads the file, records it, and fails
with the other story's sets named if it has no such set. What you take is in the who-takes-what table (`node
tools/engine/uses.mjs`; `node packages/<key>/src/build.mjs --uses` prints yours), from which `node tools/engine/all.mjs
packages/lbi/src/sets/body.js` rebuilds every story that takes it, the relay's `--build` rebuilds yours when the other
changes, and `publish.mjs` names your story among its readers. A build that has to wrap or cut a file its own way
(zoom's `REUSE`, the pass story's originals, the exposome's `c-cut.mjs`) reads it with `use('<key>/<set>', { upTo })`
from `tools/engine/story.mjs`, so it is in the table too (`tools/engine/SPEC.md`, "Taking another story's sets: uses").
A set you take is the other story's: a change it makes reaches your story at your next build, so build and look after
it changes (`all.mjs --check` says when your `main.js` is out of date, naming what you take).

## 4. Chapters: the story part

**A story with a voice: write the script, not the timeline.** Where a voice tells the story, everything that moves hangs on what
it says, and the seconds follow from how long that takes. So write `src/script.mjs`: a chapter's words together, a line
of the panel beside what the voice says, then what moves on that line (`[':2', 'move', 'pond_ring', 4, 1]`: from its second
sentence on). `node tools/story/score.mjs <key>` writes `src/timeline.json` and the lines of `src/text.json` from it, and the
timeline is never edited by hand again: make a sentence longer, and the rest of the story moves along. The guide, with two whole
stories to start from, file by file: `tools/story/README.md`, "The script". The part `storyHTML` (`//#use storyHTML`) puts the script's
lines on the panel. `--import` makes a script from a timeline
you have. A story without a voice, or one retimed in the studio, keeps to the timeline as this section describes it, which
is also what the script turns into.

`engine/e3_story.js` holds the story part's words and `src/timeline.json` its timing. A new story starts on the timeline
as data: every starter does (`tools/packages/template/timeline.json` and the others'), as hello and airports do. The chapters, the params' start values and every placed change are
`src/timeline.json`, which the build checks and pastes into `main.js` (so nothing new is fetched), and which you can
retime in the studio and bake back ("Retiming it", below). What your story works out from its data rather than places
stays code, run beside the data ("Code beside data", below). The older stories still write their chapters and timed
changes as code, which keeps working ("As code", at the end of this section). The chapters, in `src/timeline.json`:

```json
"chapters": [
  { "key": "ring", "name": "Ring", "a": 0, "b": 24 },
  { "key": "far", "name": "Far", "a": 24, "b": 46 },
  { "key": "short", "name": "Shortcuts", "a": 46, "b": 72 },
  { "key": "small", "name": "Small world", "a": 72, "b": 94 }
],
```

and in `e3_story.js` the group `//#use @story-std` makes `CH` from them (the part `CH`, `tlChapters()`). Times are story time in seconds. `C.ring.a` is a chapter's start; `T_END` the story's end. A story made from a
template keeps its narration's timing in the same file ("The narration beside the timeline", below): its last pair is the
last chapter's end, so when you move that end, move the pair with it (`"sync": [[0, 0], [50, 50]]` for a last chapter
ending at 50, while there is no recording); the build refuses the story until you do and prints the pair.

**The numbers it quotes: `FACTS`.** Compute every number the story shows from the data, once, at load (hello:
`FACTS.none.avg`, the average handshakes with no shortcut, from its own network). Never type a number in where it can
be computed. The starters (and so `new.mjs`) declare it in `e3_story.js` from the data file, `const FACTS =
<KEY>_DATA.facts;`, and quote it in the text (`${T('title.points', num(FACTS.points))}`, the words `"{0} points gather into
a ball."` in `text.json`: section 15); computing the facts in
`sets/data.js` keeps them where `src/test-data.mjs` can check each one (section 3, "A file of data or helpers").

**The text: `storyHTML()`.** Each chapter is a `<section>` of HTML, its lines shown and hidden on story time, its words
the story's own by key, `T('<key>')`, from `src/text.json` (section 15: a second language is a column of that file):

- `data-line="ring.lede"`: the line's name (the template's are `<chapter>.<name>`); a `line` event of the timeline gives
  its time: it comes in at `t` and goes at `t + dur`, else at its chapter's end, except in the last chapter, whose lines
  stay to the story's end. Give a last-chapter line a `dur` (or, as code, a `data-out`) if it must go.
- A line whose time your code works out from the data (airports' legend, one line a community) keeps `data-at="3"`: it
  appears 3 s into its chapter; `data-out="14.5"`: it goes at 14.5 s; with no `data-out` it goes at its chapter's end
  (in the last chapter, never). A chapter may hold both kinds.
- A headset's panel cannot scroll, so lines that share a place take turns: hello's `turns(part, part)` stacks them in
  one grid cell, each fading as the next comes.
- `step(line, colour, bold, text)`: a point of a list (`ul.steps`), with its colour bar (hello's and the templates';
  as code, `step(at, out, colour, bold, text)`).
- Classes: `.lede` (the line under the title), `.amber` (the chapter's point), `.credits` (citations: small, never
  read out).
- The last chapter's button `<button id="btnGoExplore">` opens explore mode.
- You write `storyHTML()` (or, in a story with a script, take the part of that name, which writes the panel from the script's
  lines), returning one chapter's text a key (a function, so the panel is written again in another
  language: keep the numbers it quotes as numbers, worked out once, and write them inside `storyHTML()` with `num()`,
  never a string made before it, which would keep the first language's 12,345 or 12.345 after a switch; `num()` writes
  whole numbers, so a number with decimals has a helper of its own, as hello's `f1`); the line `//#use @story-end` in
  `buildStory` (`panelWrite`, `cam` and `storyRun`) writes the sections onto the panel with the language switch above
  them and times each `data-at` line (`storyPanel`), then builds the timeline (`tlRun`, below,
  which adds the `data-line` ones among them in the panel's order). Each chapter's item in `ST.items` gets `grow: []`: a story whose bars grow on
  story time (airports' `data-grow`) fills it on a line of its own straight after (`for (const it of ST.items) it.grow =
  ...`), and its own `updateStoryDOM` reads it.

**The timeline** (`tools/engine/SPEC.md`, "The timeline as data"). The rest of `src/timeline.json`, hello's:

```json
{ "v": 1, "about": "...",
  "chapters": [ { "key": "ring", "name": "Ring", "a": 0, "b": 24 }, ... ],
  "start": { "ring_people": 0, "path_from": "$A0", ... },
  "ev": [
    { "t": 0.6, "on": "panel", "what": "line", "line": "ring.title" },
    { "t": 2.5, "on": "ring_people", "what": "ramp", "dur": 4, "from": 0, "to": 1 },
    { "t": 9, "on": "camera", "what": "cam", "set": "ring", "view": "default", "spin": -12 },
    { "t": 2.5, "on": "sound", "what": "cue", "name": "patter", "set": "ring", "at": "front", "opt": { "dur": 4, "gain": 0.3 }, "note": "the people appear" },
    ... ] }
```

- `start` keys values at time 0, so a set's resting defaults never leak into the story.
- The kinds: `show` and `hide` a set (`dur`, 1 when unsaid: the set fades in or out over it), `ramp` (`dur`, `from`,
  `to`: a param eased), `key` (`v`: a param set at a moment) and `jump` (`from`, `to`: a step param's change) a param,
  `cam` (a camera waypoint: a set's named view, turned by `spin` degrees; `"ease": "spin"` eases it as a slow turn),
  `label` (a story label the sets do not have: `set`, `at`, the anchor, `html`, `dur`, `cls`; its `html` is words as
  written, with no `$name`: a label that quotes a number worked out from the data is made in `storyTimed()`, timed from
  the data by `tlAt`, "Code beside data" below), `line` (a panel line
  comes in), `cue` (a sound effect: `name`, `set`, `at`, `opt`). Times are story seconds from the story's start, not
  from the chapter's. A value the data computes is `"$name"`, given by your code (`$A0`: the person at A); `note` says why
  (words for the file's readers: a note changed leaves the copies' timings standing).
- In `e3_story.js` the starters hold all of it as two groups: `//#use @story-std`
  first (the timeline's parts, `CH`) and `//#use @story-end` last in `buildStory` (the panel, `cam` and `storyRun`: `const
  wp = []` and `tlRun(wp, cam, vals, code)`). Your timed code and the values the data names are functions of your own,
  which `storyRun` passes to `tlRun` where you write them: `function storyVals() { return { A0, B0, L1 }; }` and
  `function storyTimed() { ...your timed code... }` (top level in `e3_story.js`: they read what any function reads, not
  `buildStory`'s own names; hello's are in `packages/hello/src/engine/e3_story.js`). Code that needs `buildStory`'s own
  names drops the part, `//#use @story-end -storyRun`, and writes `const wp = [];` and `tlRun(wp, cam, { A0, B0, L1 },
  () => { ... })` after that line itself.
- What the kinds call is the engine's: a `cam` event calls the `cam` you give `tlRun` as `cam(t, set, view, spin, ease,
  nudge)` (the part `cam`: the line `//#use cam` after `const wp = []`), a `label` event the engine's `label(set, at,
  html, tIn, tOut, cls)`, and the end of every build of the timeline calls `buildCamera(wp)`, which makes the camera's
  path. A story with a camera of its own (airports: `[t, lat, lon, height, tilt, heading]`) gives `tlRun` a `cam` of its
  own with those arguments (airports' maps a named view of its globe to its own form) and declares its own
  `buildCamera(wp)`, which `tlBuild` then calls; waypoints that are no set's named view (airports' places on the globe,
  some worked out from the path) stay in the code. A story whose `label` takes other arguments (airports': an airport and
  a pillar's height) makes its labels in the code, not as `label` events.
- **Code beside data**: what is worked out rather than placed (hello's pulses along the path, the shortcuts' snaps as the
  rewiring passes each link's level) stays code, in `tlRun`'s last argument (`storyTimed()` under `@story-end`), where the
  engine's own calls do it
  (`ramp(param, t0, t1, v0, v1)`, `key(param, t, v)`, `cam(...)`, `label(...)`, `sfxCue(...)`: "As code", below). It
  reads the data's times with `tlAt(lane, fields)`, the event on a lane that has those fields (`tlAt('ring_rw', { from:
  0, to: '$L1' })`: a retime moves an event and sets its length, never its values), so it follows when the data is
  retimed, even when a lane's events change places or one is deleted (then `null`: make nothing of it). A label quoting
  a number of the data, shown as the story selects its hub: `const j = tlAt('net_sel', { to: '$hub' }); if (j)
  label('net', 'hub', `<b>The hub</b> · ${FACTS.hubLinks} links`, j.t, j.t + 12, 'amb');`. `tlAt(lane, i)`,
  the i-th in time order, only for a lane of one event. Make nothing timed before `tlRun` (it would be lost when a copy builds its own timeline: the console says so).
  The code runs again each time a copy builds its timeline: `tlBuild` empties the keys, waypoints, cues and story labels
  first, but a list of your own that the code fills (airports' `ST.hopEnds` and `ST.cam`) the code empties itself, at
  its start, or a copy's build would add to the story's.
- The data's sound cues come before the code's in the list. A copy on the relay keeps its cue edits by their place in
  that list, so a story that moves its cues into the data leaves an older copy's cue edits on other cues (they are
  dropped by their `was`). Where the story made its cues in time order, end the code by sorting them by time, as
  airports does (`SFXQ.cues.sort((x, y) => x.t - y.t);`: the list is the old one again, and an older copy's cue edits
  keep their cue); else say so when you move them.
- A fault in the file (a kind it does not know, a missing or unknown field, a `$name` your code does not give, a panel line
  your text has no `data-line` for, a line timed twice, a set the story does not have) fails the build with its place; a
  `data-line` no event times is a warning of the build (it never shows). An event naming a param or a point (`at`) the
  story lacks, and a `start` value your code does not give, are left out and said in the console when the story builds.
- A copy's label words are anyone's who may write to the relay: a copy plays its labels' words as your own labels' or cut
  down to text with `<b>`, `<i>` and `<br>`, and the bake refuses other markup. Your own file may hold any.

Next to it you state: `DEF_MORE`, `LIN` and `LOG` (the engine's own params, and those keyed at an even pace or on a log
scale), `FIT` (views nudged beside the side panel), `NARROW` (how much further back a view stands on an upright phone)
and `MORPH` (a set that turns into another at a hand-over). hello leaves all but `NARROW` empty. `@story-std` brings the
empty ones (the parts `DEF_MORE`, `FIT` and `MORPH`): a story with its own drops the part on the group's line and writes
its own after it (`//#use @story-std -FIT -MORPH`, then `const FIT = { ... }, MORPH = { ... };`); `NARROW` is always
yours.

**Sound effects.** A `cue` event plays a sound at story time from a point in the scene (in code, `sfxCue(t, name, set,
anchor, options)`); hello:

```json
{ "t": 6, "on": "sound", "what": "cue", "name": "grow", "set": "ring", "at": "centre", "opt": { "dur": 4, "gain": 0.35 }, "note": "their links" }
```

The names: `grow`, `link`, `snap`, `whoosh`, `bubble`, `pick`, `ping`, `step`, `rise`, `knock`, `heart`, `flutter`,
`rush`, `patter`, `spark`, `pulse`, `clink`, `ratchet`. About one every 12 to 25 s, at a gain of 0.3 to 0.45 under
speech. In explore mode a reaction is `sfxAct(name, set, anchor, options)`. `node tools/sfx-cues.mjs <url> <key>` checks
the names, places, density and overlaps without listening (serve the folder first). How it sounds stays *unheard*
until someone listens. A cue's place comes from the part `sfxPos(set, at, out)` (in `@audio`): a set's anchor or a point
it labels: a set's anchor by name, else a place the set's `point(at)` gives (airports: `'LHR'`, an airport by its code;
`sfxCue(t, name, 'globe', 'LHR')`). A story that names its places another way still drops it in its own `e7_app.js`,
`//#use @audio -sfxPos`, and declares its own `sfxPos(set, at, out)` there.

**Narration.** (With a script, `src/script.mjs`, the voice's words are its `say` lines, and a line is as long as the voice takes: the
start of this section.) None by default: the story then runs at the pace its text can be read. `NARRATION_SYNC` maps the
recording's clock (or, with no recording, the reading pace) to story time, and `NARRATION_ENDS` says where each
chapter's words end in the recording (a slideshow stop waits for them). Both are tables in `engine/e3_story.js`, or, in a
story on the timeline as data, its `src/timeline.json`'s `narration` (below; a story made from a starter begins with
the story's own clock there). The tools below
write them wherever the story keeps them.

- No recording: `node tools/pace.mjs <url> --write <key>` writes the pace from the words on the panel.
- A synthetic voice: `node tools/voice/narrate.mjs <key>` renders `audio/narration.mp3` and the table, then
  `node tools/voice/check.mjs <key>`. After every change to the spoken words, run both again. The voice's setup is
  `tools/voice/README.md`, "Setup (once)". Run it with `--dry` first (`--lines` only lists the lines and their times): it
  speaks and lays out the lines, prints the narration as it would be written and writes nothing into the app (`--out
  FILE` keeps the MP3 to hear).
- What is spoken is each line's `data-say`, not the panel's text. `data-say=""` keeps a line silent (headings, titles,
  captions).

How the voice's script is written (`tools/voice/README.md`, "The script"): one speaker talking to the listener, "we" and
"you", short spoken sentences, one idea each; one running image through the story; round numbers in speech ("about
3,000"), computed like the panel's; point at the picture ("watch every dot fly home"); each chapter ends on the next
one's question. The panel keeps the key points and the exact numbers. `packages/ppicell` is the example to read.

Set `len` in `story.json` (`"Story 1:34"`) to the story's length once it is paced.

Retiming it: copy the story to the relay (developer mode's *Copy to relay*, `<key>-copy`), open the studio on a page,
and press *Timing* on the copy's row (Scene tab, Copies of stories). The lane view shows the story's events, a lane each
set, param, the camera, the labels, the panel lines and the sound, with the chapters on the ruler: drag them (Shift: free,
Alt: a copy), nudge with the arrows, Delete, or type an event's time and length; Undo and Redo; *Save* writes the timing
into the copy, which every device that plays it plays (`#<key>&arr=<key>-copy`; *Play the copy*). When it is right,
`node tools/engine/bake.mjs <key>` (the relay's password as `BAKE_TOKEN`) prints what moved and writes `src/timeline.json`
(`--dry` only prints; `--check` says whether the file holds it, exit 0, also after the bake and the build; `--build`
builds after; a bake again writes nothing), then commit the file, `main.js` and `packages/index.json`. A copy made before
the story's file changed is refused unless the file holds its timing already (open its Timing again, which offers *Save*
at once, and save); the copy's other edits (places, captions) stay the copy's, and your file's notes stay yours.

**The narration beside the timeline** (`tools/engine/SPEC.md`, "The narration as data"). A story on the timeline as data may keep its narration's timing in `src/timeline.json` too, between
`start` and `ev`:

```json
"narration": { "about": "where the times come from",
  "sync": [ [0, 0], [4, 3.6], [16.8, 11], [18, 12.2], ... ],
  "ends": { "title": 17.15, "nodes": 39.3, ... } },
```

- `sync` is the old `NARRATION_SYNC` (`[recording s, story s]` pairs, each after the one before in both), `ends` the old
  `NARRATION_ENDS` (recording seconds by chapter key); the build checks them and fails a fault with its place.
- `@story-std` takes the part that reads it (`tlNarration`), so a story made from a starter writes nothing for it; its
  `timeline.json` starts with `"sync": [[0, 0], [<end>, <end>]], "ends": {}` (no recording: the story's own clock). A
  story without the group writes `//#use tlNarration` in place of its two tables, before `//#use storyT narrT T_END`;
  the build refuses the data without the part and the part without the data.
- The last pair is the story's end: its story time is the last chapter's end (the build checks it). With no recording,
  change it with the chapters (`[[0, 0], [50, 50]]` when the last chapter ends at 50). With a voice, put the story's own
  clock back (`"sync": [[0, 0], [50, 50]], "ends": {}`), build, and run `narrate.mjs` again, which lays the voice out on
  the new chapters (it reads them from the served page, so the build comes first).
- `node tools/voice/narrate.mjs <key>` and `node tools/pace.mjs <url> --write <key>` write the file's `narration` then
  (narrate the pairs and the ends, pace the pairs), keeping its `about` and the rest of the file, and build. A panel line
  the timeline times (`data-line`) is read at its `line` event's time; one no event times never shows and is not read.
  Then `node tools/voice/check.mjs <key>`, and commit `audio/narration.mp3` with the file, `main.js` and the index.
- The narration is not part of a copy's timing (a retime moves the events, never the recording). In the lane view a copy
  of such a story shows *Voice (read only)* above the lanes once a voice is laid out (its `ends` written: airports', or
  `narrate.mjs`'s; on its own clock or a reading pace a story shows none, nothing being spoken): each spoken line (its
  `data-say`, else its words; a line a helper writes, such as the template's `step(...)` and the globe's `legendHTML`,
  found by its name among the helper's arguments) from its panel line's own time to where the next one starts or the
  chapter's words end. Drag a panel line and see where it now falls against the voice; the voice lane itself never moves.

**What the parts write for you.** Some lines every story wrote alike are parts, each taken in place by a `//#use`
line at column 0, inside a function where the block stood (`tools/engine/SPEC.md`, "Blocks and helpers as parts"). You
do not write: the panel's sections and their timing (`panelWrite`, in `@story-end`), `cam` (in `@story-end`), the
start of `initEnd` (`//#use @init`) and its end (`//#use initGo`), the object the story returns (`//#use storyReturn`,
last), nor the rest of the starters' plumbing: `//#use @story-std`, `//#use @story-end` and `//#use @explore-std`
(section 5, its opening list). Where your story needs its own, write your lines in place of the
`//#use` line, or drop one block of a group: `//#use @init -initKeys` and then your own `keydown` listener (lbi's '/'
key to the search). A key that focuses the search needs no listener of your own: `const SEARCH_KEY = '/'` and the
shared `initKeys` takes it (airports). A story with effects in a room or more to
dispose writes the whole returned object itself (the flock, the robots, crowds), with `storyReturn`'s `info` and
`openStories` lines as they are (`tools/packages/check.mjs` refuses one without them, but those in its `INFO_TODO`). `@init`, `initGo` and `storyReturn` are
in the default `e7_app.js`: to change one, take your own copy (section 2, "Your own engine file"). A set's small helpers
`smin`, `smax` and `perp` are parts of `e1_head` too: take them in an `engine/e1_head.js` of `//#extend` and `//#use smin
smax` (section 2), or on the `//#use` line of your own copy; the shared set harness (section 10) has them, a story's own
old `harness.html` does not.
Never write your own copy: the build fails on a `smin`, `smax` or `perp` a story declares itself
beyond the copies the older stories already held (`HELPER_COPIES` in `tools/engine/story.mjs`); a different function
that happens to be called `perp` takes another name.

**As code** (the older stories, written before the timeline was data). The chapters are written in `e3_story.js`
(hello's, as code):

```js
const CH = [
  { key: 'ring', name: 'Ring', a: 0, b: 24 },
  { key: 'far', name: 'Far', a: 24, b: 46 },
  { key: 'short', name: 'Shortcuts', a: 46, b: 72 },
  { key: 'small', name: 'Small world', a: 72, b: 94 },
];
```

The panel's lines carry `data-at` (and `data-out`), which `@chapters` times. The timeline: still in `buildStory`, the
story keys its params and camera:

- `show(set, t0, t1, t2, t3)` fades a set in over `[t0, t1]` and out over `[t2, t3]`;
- `start({ param: value })` keys values at time 0, so a set's resting defaults never leak into the story;
- `ramp(param, t0, t1, v0, v1)` eases a param; `key(param, t, v)` sets one at a moment;
- `cam(t, set, view, spin, ease, nudge)` adds a camera waypoint (a set's named view, turned by `spin` degrees; `'spin'`
  eases it as a slow turn), and `buildCamera(wp)` at the end makes the path (`cam` is a part: the line `//#use cam`
  after `const wp = []`);
- `label(set, anchor, html, tIn, tOut, cls)` adds a story label the sets do not have;
- `sfxCue(t, name, set, anchor, options)` a sound (above).

(`show` and `start` are a story's own two-line helpers, `ramp(k + '_a', t0, t1, 0, 1)` and `key(n, 0, v)` for each
value.) Such a story is not retimed in the studio. To move one onto the data, write each placed call as an event of
`src/timeline.json` (a chapter's `data-at` plus its start is a `line` event's `t`; `data-out` minus `data-at` its
`dur`; `label(..., tIn, tOut)` a `label` event with `dur` `tOut - tIn`; `show(set, t0, t1)` a `show` event with `dur`
`t1 - t0`), name the panel's lines (`data-line`), keep what is worked out in `tlRun`'s code, and prove the timed state
the same before and after (`TR`, the waypoints, the cues, the labels, the panel's times): airports' and the templates'
proofs, `tools/engine/SPEC.md`, "The timeline as data".

## 5. Explore mode

After the story, explore mode lets people try the sets themselves. hello's `engine/e4_explore.js`, shortened:

```js
const SCENES = [['ring', T('scene.ring'), T('scene.ring.about', num(HELLO_DATA.N), word(HELLO_DATA.K))]];
const TABS = [['network', T('tab.network')]];
const XDEF = {
  'a b': { first: [A0, B0], kind: 'int|null', ok: isPerson, set: (a, b) => setPair(a, b, false) },
};
const COLLAB_V = 1;
const PANES = { network: () => [ /* its rows, below */ ] };
//#use @explore-std -STEP -ctlSound -pickWith -pickPos -pickText -choosePick
const STEP = new Set(['path_from', 'path_to']);
function exploreMore(tg) { /* the chain from A to B: path_from, path_to, path_show */ }
```

- `SCENES`: a set people can open, with its name and one sentence (its words from `text.json`: section 15).
- `TABS`: the panel's tabs. Each tab has a pane.
- `XDEF`: your own fields that a room shares (hello: the two people `a` and `b`, set together), each once: its first
  value, its kind, its check and its setter (below, "Your own fields in `X`"); `COLLAB_V`, the version of their shape
  (section 6).
- `PANES`: each tab's rows, drawn on the page and in the headset (below, "Each pane described once").
- `//#use @explore-std`, last, gives the rest: `X` (everything explore mode shows: the tab, the scene, each scene's
  control values `X.ctl`, your own fields `...xFirst()`, and what stays on this device, `t0` and `turn`; at first the
  first tab, the first scene, every control at rest), `STEP` (none), `exploreTargets()` (turns `X` into param targets:
  the set's `explore(c)`, then the params your fields name, `param: 'ring_n'`, then your `exploreMore(tg, c)` where you
  write one, for what a `param` cannot say: hello's chain from A to B), `buildExplore()` (the tabs, the panes and their
  listeners), `pickTab(k)` (then your `tabPicked(k)`), `renderAll()`, `sceneRows()` (the Scene tab's rows) and each
  control described once: `NUM`, `TOGGLE`, `setNum`, `xToggle` and the rest ("A slider or a switch", below).
- What you write yourself you drop on the group's line, then declare: hello drops `STEP` (two params that jump: a param
  that picks something by number), `ctlSound` (its own sounds as a control changes) and the four parts that pick
  (`pickWith`, `pickPos`, `pickText`, `choosePick`: "Picking things", below). A value that stays on this device and no
  pane shows is a plain `let` of yours (hello's `pickT`, when the chain was picked); one a pane shows needs an `X` of
  your own: `-X` on the group's line and your `const X = { ..., ...xFirst(), <yours> };` after it.
- `CAM_ALIAS` names a control option's camera where it is not the view of the same name.

**Each pane described once.** Each tab is drawn as HTML on the page (`#pane-<tab>`) and on a canvas for the headset's
panel. You describe it once, in `PANES` (`engine/e4_explore.js`), and the parts draw both: `renderPanes()` (in your
`renderAll()`) writes the page's, `drawTabPane` (`//#use drawTabPane drawPane` in the default `engine/e6_panels.js`) the
headset's, and `paneClick` (`$('#explore').addEventListener('click', paneClick)` in `buildExplore()`; the shared
`buildExplore` of `@explore-std` adds it, and `paneInput` and `paneEnter`) makes the page's buttons do what the rows say;
the headset's do the same. hello's:

```js
const PANES = {
  network: () => [
    { sub: { page: T('x.sub.page'), xr: T('x.sub.xr') } },
    { head: T('x.rw'), ctl: ['ring', 'rw'], px: 24, h: 56 },
    { head: { page: T('x.two.page'), xr: T('x.two.xr') } },
    { chips: () => [[{ id: 'who:a', label: T('x.a', who(X.a)), col: CYAN }, { id: 'who:b', label: T('x.b', who(X.b)), col: AMBER }],
      [{ id: 'across', label: T('x.across'), on: X.a === A0 && X.b === B0, act: () => setPair(A0, B0) }, { id: 'clear', label: T('x.clear'), act: () => setPair(null, null) }]], gap: 16 },
    { stats: statRows },
    { head: T('x.view'), ctl: ['ring', 'view'] },
    { note: T('x.note', num(HELLO_DATA.N)), room: 40, lines: 2 },
  ],
};
//#use @explore-std -STEP -ctlSound -pickWith -pickPos -pickText -choosePick
//#use statsHtml
```

(`PANES.network` is a function, so its words are made again in the language on show; `statsHtml`, the page's part of a
`stats` row, is one the build names when a row needs it.)

A tab's rows are a list, or a function giving one (soil's: its words computed once a pane). A row is of one kind: the
first it gives of `search`, `ends`, `chips` or `ctl`, `list`, `seg`, `stats`, `big`, `plot`, `num`, `sub`, `title`,
`note` and a custom row (`html`, `draw`); a `head` on it comes first, whatever the kind. A `field` or `toggle` row is
first made the row of its field's control. The kinds, each drawn on both
sides:

- `sub`: a sentence under the tab (`p.sub`); `head`: a small grey heading (`p.grp-h`), on its own or above any other row
  (a `chips` or `ctl` row most often); `title`: a heading in a colour (`h3`, `col`); `note`: the small print at the end,
  in the headset only where there is room (`room`, `lines`).
- `chips`: buttons, `{ id, label, on, col, act }` (or lines of them, `[[...], [...]]`); without an `act` a chip is a
  label. On the page an `id` `'mod:3'` becomes `data-act="mod" data-v="3"`, an `id` without a colon `data-act="<id>"`
  (escaped, so an id made from data may hold `&`, `<` or quotes); an item's `attrs` writes its own (escape its values
  with `esc`). `ctl: [scene, key]`: a set's control as chips, wired to `sceneCtl` (a row may give
  its own `opts`, `id`, `on`, `sw` for a swatch, `act` and `attrs`, each a function of the option's value).
- `stats`: rows of `[name, value, more, swatch]` (a list or a function), `dl.stats` on the page; `num: key`: a slider
  (below).
- `field: '<name>'`: the control your field of `XDEF` gives, its slider (`num`) or its switch
  (`toggle`); `toggle: '<name>'`: that field's switch, one button `<its words>: on` or `off`, lit while on, a press
  turning the field over. Both keep the row's `head`, `when`, `only` and sizes ("A slider or a switch", below).
- `list`: rows of `{ id, n, name, line, note, sw, small, on, act }` (a list, or a function
  of the side, `'page'` or `'xr'`), drawn as `look` says: `'rank'` (numbered, a ranking: airports' hubs), `'legend'` (a
  swatch, the name, a note, a small line; a row with an `act` is a button: airports' communities) or `'hops'` (the legs
  of a path, in the colour `col`); `max` (`{ page, xr }` where they differ) and `more(n)`, the line under a cut list. A
  row's `act` is clicked and pressed as a chip's.
- `seg: '<label>'` with `items` (`{ id, label, on, act }`): a label and a row of buttons, the page's bar look (`.grp`,
  `.seg`); with `num: key` a slider in place of the buttons; `cls` more classes on the page (`'opt'`: hidden on a phone);
  in the headset `same: true` goes on the line before. A tab named `bar` with no pane of its own is written into the
  page's `#viewctl` (airports' Color, Pillars, Route lines) and drawn by `drawFootX~2` as the headset's explore footer,
  its signature `sigFootX`.
- `big: () => words`, `col`: one large result (`div.result`; airports' flights, the share still connected).
- `plot: () => ({ xs, max, lines: [[ys, colour]], mark, base })` (or null), `keys: [[words, colour]]`, `tail`, `label`:
  a small graph of values 0 to 1 against 0 to `max`, a dashed line at `mark`, a caption naming each line (airports'
  closures). A quick graph in passing, never a chapter.
- `ends: [{ id, label, value(), pick(i, text), on(), show(), hint, act }, ...]`: fields side by side, each typed in with
  the search's suggestions (a pick calls `pick`), kept while typed in; in the headset buttons, pressed `act` (airports'
  Paths tab, From and To: a press picks the end the globe or the keyboard fills next).
- A custom row, your escape for anything the kinds do not draw: `{ html: () => '...', draw: (ctx, P, x, y, W, bottom) =>
  height, acts: { '<the attributes of a button html writes>': act } }`.

Any row may say `only: 'page'` or `only: 'xr'`, `when: () => ...` (shown only while true), and the headset's sizes where
they are not the defaults (`px`, `h`, `lh`, `lines`, `gap`). Its words (`sub`, `head`, `title`, `note`, a chip's `label`)
may be a string, a function giving one, or `{ page, xr }`: the page says *click*, the headset *press*. `live: '<name>'`
wraps a row's HTML in `<div data-live="<name>">` for your own code to write again in place (soil's numbers while its
slider moves). Every kind, its HTML and its headset numbers: `tools/engine/SPEC.md`, "Panes and state described once".
Section 10 shows how to look at both panes without a headset.

A pane you would rather draw by hand stays possible: write your own `render<Tab>()` and, in your own
`engine/e6_panels.js` (`//#extend -drawTabPane`, or a copy of the default), your own `drawTabPane(ctx, P, x, y, W, bottom)` that calls
`drawPane(X.tab, ...)` for the tabs `PANES` describes and your `draw<Tab>Pane` for the others (soil's Scenes tab is the
shared `drawScenesPane`). Then keep the two in step. The canvas's helpers (all in `tools/engine/e6_panels.js`; each `id`
names one thing on the panel, for pointing), for such a pane or a custom row's `draw`:

- `textBlock(ctx, text, x, y, W, px, lineHeight, colour, weight, maxLines)`: wrapped text; gives back its height.
- `head(ctx, x, y, text)`: a small grey heading; gives back 34.
- `flow(ctx, P, items, x, y, W, bottom, { px, h })`: chips that wrap, as the HTML's; an item is
  `{ id, label, on, col, fn }`; gives back its height.
- `vButton(ctx, P, id, x, y, w, h, label, fn, { on, primary, px })`: one button.
- `stats(ctx, x, y, W, rows)`: rows of `[name, value, more]`, as the HTML's `dl.stats`; gives back their height.
- `vSlider(ctx, P, id, x, y, w, value, lo, hi, colour, set)`: a slider 48 px high; dragging it calls `set(v)` with
  `v` not rounded.

The parts a row kind needs on the page are `//#use` lines of yours in `e4_explore.js`; those it needs in the headset
(the `e6_panels.js` column, and `xrPickSuggestion` in `e5_xr.js`) the build adds itself where the file is the default or
an `//#extend` file (nothing to write; a slider needs no copy of `e6_panels.js`). The build
checks them for every kind but a custom row: a missing part it cannot add (a page part, or a headset part your own whole copy of `e6_panels.js` lacks) fails
the build, which names it, the `//#use` line to add and the file (a slider's `NUM`, `sOf`, `vOf`, `setNum` are parts
in `@explore-std`; a story that keeps its own, as soil, is told where to declare a missing one). A custom row's `html` and `draw` are yours: what they call throws when the
row is first drawn, and `check.mjs --load` paints the page's pane and the headset's panel on every tab (section 10), so
it shows there. The build reads as a row each object written in a tab's list (or pushed, concatenated or mapped into it):
a `num`, `field` or `stats` key inside a row (a list's items), in a table or in a constant of yours is no row and asks
for nothing; a row you first keep in a constant is not read, and only `check.mjs --load` meets it. By kind, in `e4_explore.js` and in `e6_panels.js` (the default `e6_panels.js` takes
`drawTabPane drawPane flow head~2 vSlider stats`; the build adds the rest of this column for your rows; a variant, `stats~2`
or `stats~3`, you take yourself: `//#extend -stats` and `//#use stats~3`):

| Rows | `e4_explore.js` | `e6_panels.js` |
| --- | --- | --- |
| every pane | `PANE_ACT paneWords paneRows paneItems paneCtl paneKey renderPane renderPanes paneClick` (and `esc`, in `e1_head.js`) | `drawTabPane drawPane` (and `VC textBlock` from the file's first line) |
| `head` | | `head~2` |
| `chips`, `ctl` | `chip`; a `ctl` row also `ctlsOf ctlOf ctlValue sceneCtl` | `flow` |
| `stats` | `statsHtml` | `stats` (`stats~2` with `kw`) |
| `title` with `col` | `inkCol` (in `e3_story.js`) | |
| `num` | `numOf paneInput NUM sOf vOf setNum` (parts, from `XDEF`'s `num`; or your own, as soil's) | `numRow vSlider` |
| `toggle` | `chip paneItems TOGGLE xToggle`, and `paneRows~2 ctlRow` in place of `paneRows` | `flow` (the default's) |
| `field` | its control's row's (`num` or `toggle`), and `paneRows~2 ctlRow` | its control's row's |
| `list` | `listHtml itemAttrs` (and `paneEnter` on `keydown` for a legend's rows) | `drawList` |
| `seg` | `segHtml itemAttrs` (with `num`: `numOf paneInput`) | `drawSeg`; the bar: `drawFootX~2 sigFootX` |
| `big` | | |
| `plot` | `plotHtml` | `drawPlot` |
| `ends` | `endsHtml attachSuggest searchItem` | `drawEnds` |
| `stats` with a swatch | `statsHtml~2` | `stats~3` |
| custom | what its `html()` calls | what its `draw()` calls |

The template's `e4_explore.js` (through `@explore-std`, which holds the first row's parts and `paneInput`, `paneEnter`)
and the default `e6_panels.js` take those the template's rows use.

**Your own fields in `X`.** A set's `controls` come with everything wired: both panes, the room, the address and
entering explore mode. A field of your own (hello's `a` and `b`; a count, an age) is described once and then goes
through a few places of yours:

1. `XDEF` (`e4_explore.js`, before `//#use @explore-std`): `name: { first, kind, in, ok, set }`, and
   its control and param, `num`, `toggle`, `param` ("A slider or a switch", below). `first` is its
   value at the start (`X` takes it through `...xFirst()`); `kind` `'int'`, `'num'`, `'str'`, `'bool'` or `'int[]'` (a
   list of whole numbers: airports' airports closed by hand, its path's two ends), with
   `'|null'` where null is allowed (a null passes then without `in` or `ok`); `in` the values allowed or `ok(x)` a test;
   `set` the setter a room's value goes through (unstated: the value is put into `X`; called `set(x, ui)`, `ui`
   true when set here by hand through the field's slider or switch, so it may sound). An entry `'a b'` names fields set
   together (`first` an array, `set(a, b)`; `kind` may be a list, one a field); its `in` and `ok` apply to each field
   alike (`in` one list for all, `ok(x, name)` told which field by its name). Such an entry is taken all or nothing: one
   field of it that fails its check (airports' `closeK` over the slider's end) leaves every field of the entry as it was,
   so name fields together only where they mean one thing (airports' `closeMode closeK closed`, a closure). From it come the room's state (`collabState`, `collabApply`, section 6) and the headset panel's
   signature (`sigMainX`, below): nothing to write there.
2. `exploreTargets()`: the params it asks for, after the set's `explore(c)` (`tg.ring_n = X.n`); under `@explore-std`
   the field says it, `param: 'ring_n'`, or for anything more your `function exploreMore(tg, c) { ... }`, which the
   shared `exploreTargets` calls last.
3. A setter that checks the value, changes `X` and redraws the panes (`renderAll()`; a slider's readout changes in
   place instead, below). Nothing else: section 6 says why it need not send anything.
4. A row in `PANES` that shows it (both panes): `{ field: 'n' }` for its slider or switch.
5. `APP.enterExplore()` (`e7_app.js`, your own copy): the value nearest to what the story showed. `S` there holds the
   story's params at that moment (`X.n = Math.round(clamp(S.ring_n, N0, N1))`).
6. If a link or a picture should open there: `initEnd()` (`e7_app.js`, your own copy) reads it from the address (micro:
   `&age=70`). Its start is
   shared (`//#use @init`: the theme, the buttons, the space bar, playing or paused, and `hp`, the address, with `&t`
   read) and so is its end (`//#use initGo`: the frame loop); you write only the lines between, from
   `if (hp.has('explore'))`.

A value that stays on this device (a timer, a hover, hello's `pickT`) never goes into `XDEF`: a `let` of yours, or your
own `X` where a pane shows it.

**A slider or a switch.** Each is said once, in its field of `XDEF`; the shared parts
(`@explore-std`) make the rest. For a count `X.n` from 8 to 400 that sets the param `ring_n`, and a switch that sets
`ring_glow`:

```js
// e4_explore.js, before //#use @explore-std
const XDEF = {
  n: { first: 200, kind: 'int', num: { label: 'Balls', min: 8, max: 400 }, param: 'ring_n', set: (n, ui) => setN(n, ui) },
  glow: { first: false, kind: 'bool', toggle: 'Glow', param: 'ring_glow' },
};
const PANES = { scenes: () => [...sceneRows(), { field: 'n' }, { field: 'glow' }] };
// a setter only where something more happens (unstated: the value is put into X); ui: true when moved here by hand
function setN(n, ui) {
  const n0 = X.n;
  X.n = n;
  if (ui && Math.floor(n0 / 50) !== Math.floor(n / 50)) sfxAct('step', X.scene, null);   // by hand: a tick each 50
}
```

- `num: { label, min, max, step, col, text }`: the slider. Left out: `label` the field's name, `col` cyan, `step` 1 for an
  `'int'` and a hundredth of the range for a `'num'`, `text` the value with as many decimals as the step. `min` and `max`
  are said here once: a value moved by hand is put on the step's grid and within them (`setNum`), and a room's value
  past them is refused (no `ok` repeating them).
- `toggle: '<its words>'` (or `{ page, xr }`): the switch, on a `'bool'` field: one button, *Glow: on* or *Glow: off*, lit
  while on, as the headset's own switches read; a press turns the field over (`xToggle`) and redraws the panes. It is
  drawn as a chips row of that one button on both sides (no switch drawing of its own: `tools/engine/SPEC.md`, "Each
  control described once", "The rows").
- `param: '<set>_<param>'`, or `v => ({ ring_glow: v ? 1 : 0, ring_hue: ... })`: what the field drives in explore mode,
  each frame (`true` and `false` as 1 and 0, so the set eases a switch as any param). Anything a `param` cannot say goes
  into your `exploreMore(tg, c)`, called after it. In the story the field drives nothing: the param is the set's own
  default (its `params`) all through unless `timeline.json` keys it, and the field's `first` is where explore mode starts,
  the param easing from one to the other as explore opens. So choose the set's default for the story's look: the globe
  template's `earth_pins: 0` keeps its story without pins, and `pins`' `first: true` shows them in explore mode.
  Explore mode shows its scene's set alone (that set's `<set>_a` 1, every other set's 0), so a field that drives a param
  of a set that is no scene there (a ring beside a network) drives its fade too: `param: v => ({ halo_a: v ? 1 : 0,
  halo_on: v ? 1 : 0 })`, or `exploreMore` sets it. The build warns where neither does (*halo is no scene there ... its
  fade halo_a stays 0*), and so does `check.mjs`: the switch would read *on* and draw nothing.
- `{ field: '<name>' }` in a tab's rows places the field's control; it keeps the row's `head`, `when` (the globe
  template's pin height shows only while its pins are on: `{ field: 'pinH', when: () => X.pins }`), `only` and sizes.
  `{ toggle: '<name>' }` writes the switch's row by name.
- Nothing else to write: the page's input listener (`paneInput`), the readouts and sliders changed in place while one
  is dragged (`syncNums`, a whole redraw would cut a drag short), the headset's slider (`numRow`, which the build adds to
  the default `e6_panels.js`), the room's state and the panel's signature all come from the field.
- The build refuses a `num` on a field that is no number (`'int'`, `'num'`), a `toggle` on one that is no `'bool'`, a
  field row whose field gives neither, and a control whose part you dropped from the group, each naming the line to
  write; it warns on a switch named as a setting that belongs to the device (*Labels*, *Subtitles* ...: section 6).
- A slider drawn some other way (a radius on a log ruler, as topo's): give its `num` `log: true` (the page's and the
  headset's slider then run 0 to 1000 along the ruler), drop `-sOf -vOf` on the group's line and write your own
  `sOf(o, v)` (the slider's place from the value) and `vOf(o, s)` (back). A log ruler's `'num'` field gets no step when
  it gives none, so a value moved by hand is only kept within `min` and `max`, not put on a grid (a hundredth of the
  range is coarse at the ruler's low end), and its text shows three figures; give `step` for a grid of your own. A story outside `@explore-std` takes the parts
  by name: airports, `//#use xOf xCtl NUM sOf vOf numOf xSet setNum syncNums` and `xOk~2` (`tools/engine/SPEC.md`, "Each
  control described once"). A story with its own (soil) keeps its own `NUM`, `setNum` and `syncNums`, and its `num` rows
  draw from them.

A room's value comes back through the same setter (XDEF's `set`, without `ui`), once it passed its kind, its `num`'s
ends, `in` and `ok`.

**When the headset's panel is drawn again.** The panel is repainted only when its signature changes. With `XDEF` it is
the part `sigMainX` (`//#use sigMainX` in `e6_panels.js`): the tab, the scene, the controls and each of XDEF's fields.
Something else your panes show (a count of your own, soil's `XR.on`) goes into `function sigMainXS() { return [...]; }`,
its terms added at the end. A value that changes often (a live count) is better after `'\u0001'` in a signature of your
own (`sigMainX` written by hand), so it patches its own band instead of the whole card. Why: sending a whole card to the
graphics chip cost about 0.75 missed frames each time on the Quest (`DRAWING.md`, "Panels").

**Search.** A search box with suggestions on the page and a keyboard in the headset is one
row in a tab's `PANES` and three things you write (a search row needs all three: the row's box calls `searchPick` on the
page; a story with no search row and its own `xrPickSuggestion` needs no `searchPick`, below):

```js
{ search: { page: 'Search a gene, or a process', xr: 'Search a gene' }, label: 'Search genes' },
```

```js
function matches(q, limit) { /* your items' indices that q finds, best first, at most limit */ }
const searchItem = (i, side) => [ITEMS[i].sym, ITEMS[i].name, ITEMS[i].group];   // its name, a line, a note (side: 'page' or 'xr')
function searchPick(i, text) { /* i picked (null: the query as typed, Enter with nothing marked) */ }
```

and the parts on `//#use` lines: `searchBox attachSuggest` in `e4_explore.js` (yours); `searchField KROWS drawKeyboard` in
`e6_panels.js` and `xrPickSuggestion` in `e5_xr.js`, which the build adds to the defaults and to `//#extend` files (a
whole copy of yours takes them itself). The build refuses a search row while one of these is missing,
naming it. On the page the box is written once and kept, so a redraw never loses what
is typed; in the headset the row is a search button that opens the keyboard, which takes the pane while open (close it
in your `tabPicked(k)`, or your own `pickTab`: `XR.kbd.open = false`). A fourth item from `searchItem(i, 'xr')` colours its note in the headset.
`const KBD = { hint, noun, tip, row, digits, space, pair }` changes the keyboard: `hint` its hint line (words, or a
function that gives them each draw), `noun` (*No <noun> matches*), `tip` (a line while nothing is typed), `row` the
suggestions' layout (`{ x, px, cut, note }`: where a suggestion's line starts, its font size in pixels, the line cut at
`W - cut`, the note's cut; unstated `{ x: 170, px: 22, cut: 420, note: 220 }`), `digits: false` (no row of digits),
`space: true` (a Space key in place of the dash), `pair` (`{ test, say, label, go(q) }`: a query of two such as lbi's
and airports' routes, `AMS TO SYD`: no suggestions, `say` in their place, the last key reads `label`, pressing it calls
`go(q)`); every field may be left out. `const searchSkip = /.../` shows no suggestions for a query it matches. endo,
lbi, nmd and airports use these parts in panes of their own (`tools/engine/SPEC.md`, "Search").

Two ends of a route (airports' Paths tab): an `ends` row (above) gives each end a field typed in
with the same suggestions, and your `searchPick(i, text)` decides what a suggestion pressed on the keyboard does in the
tab that has no search row (airports: the next end, From then To). The shared `xrPickSuggestion` fills the search box
only when the search row is in the open tab's pane. A `SEARCH_KEY` (`const SEARCH_KEY = '/'`) is a key the shared
`initKeys` takes to open the tab with the search row and focus its box.

Without a search row: a story whose one search box serves every tab and sits above them writes it itself, with the
part: `${searchBox('Search ...', '<its aria-label>')}` in `buildExplore`'s HTML (a `buildExplore` of its own:
`-buildExplore` on the group's line; the placeholder, then the
`aria-label`), then calls `attachSuggest($('#q'), $('#qs'), onPick)` once. `onPick(i, text)` is called as `searchPick`
is: `i` the item picked (a click, or Enter on a marked suggestion) or `null` (Enter with nothing marked: run `text`, the
query as typed); it sets the box's text itself if it should change (a search row's box does that for you). Its own
`drawTabPane` opens the keyboard from a button of its own (`XR.kbd.open = true`) and draws `drawKeyboard(ctx, P, x, y,
W)` while it is open. A story that writes its own `xrPickSuggestion(i)` (endo, lbi and nmd; lbi's fills a route's end)
need not declare `searchPick`: only the shared `xrPickSuggestion` and a `PANES` search row call it.

**Picking.** `pickWith(rc)` says what a ray (a `THREE.Raycaster`) points at (hello: `{ person: i }`); `pickPos(p)` where
it is in its set's frame; `pickText(p)` the tip's two lines; `choosePick(p)` what a click does. `@explore-std` holds the
four as stubs that pick nothing: a story with things to pick writes all four and drops the stubs,
`//#use @explore-std -pickWith -pickPos -pickText -choosePick`. Never test every object
every frame: sample where things are at load, or give a pick a time budget a frame.

**Entering explore mode.** `APP.enterExplore()` in the default `engine/e7_app.js` carries the story's look over. It
opens the scene of `SCENES` most on show at that moment or 1.5 s later (a short fade between two views of one set counts
as that set), and `SET_ORDER`'s first set when no scene is on show, so list `SCENES`' first scene first in `build.mjs`
(the build warns otherwise); then its view and the control values nearest to what the story showed. `&scene=<set>` in
the address opens another (below). Your own fields it carries only where you add them in your own copy (step 5 above).

**The address.** `initEnd()` reads it: `#hello&explore&scene=ring&rw=0.1&view=top&tab=network&now` opens explore mode
there (`&now`: no easing), and `#hello&t=60` opens the story at 60 s, paused. A set's controls go by their `key`; your
own fields only where `initEnd()` reads them (step 6 above). Tests and pictures use both.

## 6. Shared rooms

In a shared room people stand at stations. Everyone at a station sees the same story moment and the same explore state;
the camera stays each person's own. The shell publishes play, pause, jumps and mode changes. Your story gives two
functions, and with `XDEF` (section 5) they are parts:

```js
const COLLAB_V = 1;
//#use collabView collabSetView xOk~2 xApply collabState collabApply
```

(`@explore-std` holds them; `xOk~2` also refuses a value past a field's slider's ends, `num`'s `min` and `max`.)

`collabState()` gives `{ v: COLLAB_V, tab, scene, ctl: every scene's controls, ...each of XDEF's fields in its order }`.
`collabApply(v)` takes a state of the same `v`: the tab, the scene and each control where they are known, then each of
XDEF's entries that passes its kind, its slider's ends, `in` and `ok` and differs from `X`, through its setter, in XDEF's order; a field
missing, bad or unknown is left alone. A story whose state has another form (computed fields) writes the two
functions itself instead. XDEF sends each field as `X` holds it: keep it in `X` in the form
it is sent (airports keeps the airports closed by hand as a list, `int[]`, and its path's ends as `[from, to]`, each an
airport's index).

A story older than `COLLAB_V` whose state has no `v` (soil) cannot take XDEF without
changing that shape: the parts' state always adds `scene` and `ctl` (and `v` with a `COLLAB_V`), so a device on the old
copy and one on the new would no longer understand each other. Keep the two functions and no `COLLAB_V` until the
shape must change anyway; then add `COLLAB_V` (and, if it fits, XDEF) with that change, in the package alone: the
shell reads a state with no `v` as version 0, so the copies with `COLLAB_V` 1 and the older ones are told apart without a
release (`docs/agents/shared-rooms.md`, "A story's state version"). Never give the state a top-level field `v` that means anything else.

**How a change reaches the room.** You never send the state yourself. The shell reads `collabState()` five times a
second and sends it when its value changed (`docs/agents/shared-rooms.md`, "How a story hooks into the room"). So a
setter only changes `X` and redraws. A field that `collabState()` leaves out never leaves the device, and the check
cannot see that (`apply(state())` still gives the same state back): put every field another person should see into
`XDEF`. The template's `pushState()` sends nothing either: it brings the labels your panes add up to date
(`updateExtraLabels()`, empty in the template). Keep each thing a person can change in a top-level field of its own:
when two people change different fields at once, the room keeps both (it merges field by field).

The rules:

- `collabState()` is plain JSON of outcomes only: what was chosen. Never the camera, a hover, an open menu, typed text,
  a timer, the page's layout, anything random or per device, a sound, or a headset setting.
- `collabApply(v)` checks every field, ignores fields it does not know, never publishes, and sets through the story's
  own setters so both panels follow. `apply(state())` gives the same `state()` back. (The returned object runs it with
  sound effects quiet.)
- `v`: your state's shape. Change the shape only together with `COLLAB_V`. The shell compares it: a device whose copy has another `v` than the station's state neither applies that state nor sends its own
  over a newer one, and takes the newer copy at once where the site has it (else it is told the site lacks it yet); a
  newer copy writes over an older copy's state. `FORMAT` in `shared.js` is the app's and never changes for your package.
  A story whose state has no `v` (soil) is version 0: add `COLLAB_V` 1 with its first change of shape (the paragraph
  before "How a change reaches the room"); `check.mjs` warns on a top-level `v` in `collabState` that is not `COLLAB_V`,
  and fails a story that shares its state with no `COLLAB_V` (the older stories, soil among them, are listed as version 0).
  The build holds a
  story with `XDEF` to it: it reads the shape (XDEF's fields and kinds, each scene's control keys) and keeps it in
  `src/shape.json` (commit it; it is not part of the package's fingerprint, so it reaches no device). A build or
  `--check` whose shape differs from the record while `COLLAB_V` is the same fails and says *raise COLLAB_V*; with
  `COLLAB_V` raised, the build records the new shape. A story `new.mjs` writes starts with the record as a draft
  (`"draft": true`): while the story is hidden (`"list": "hidden"`, as `new.mjs` writes it) and until its first
  publication the build records a changed shape again under the same `COLLAB_V` (and says so), since no other device holds
  a copy yet. Its first publication seals the record (`publish.mjs` drops the draft line), and so does its first build
  once you list it (`"stories"` or `"experiments"`): from then on the rule holds. A hidden story that reaches other devices
  without `publish.mjs` (a commit to `dev`): drop the line `"draft": true` by hand first. A story with `XDEF` and no `COLLAB_V` (soil) is told to add one
  once its shape changes. A story without `XDEF` is not checked: its shape is yours to keep. What the check
  cannot see is yours to judge: a set's controls not written as a literal list (`controls: [ { key: '...' } ]`; one
  built by a function or a spread is not read), and values (a control's options, XDEF's `in` and `ok`: an option added,
  dropped or renamed changes which states `apply()` takes, and an older copy ignores that value). Raise `COLLAB_V` by
  hand there when an older copy should ignore the whole state (`tools/engine/SPEC.md`, "The v rule").
- Every story, with `XDEF` or without, also has `src/state-shape.json`: the keys and value types of its `state()` as
  the page reads it when the story opens and in explore mode, under its version (commit it; like `src/shape.json` it
  reaches no device). `node tools/spec/contract.mjs` (in the push tier) fails a changed shape under the same `COLLAB_V`;
  raise it, then `publish.mjs` writes the new record (a new story's first one too; by hand:
  `node tools/spec/contract.mjs --write-states --packages <key>`, which needs Playwright;
  while the story is a draft, hidden or `"draft": true` in `src/shape.json`, it writes a new shape under the same
  version).
- Effects: a moment others should see happen (a ball thrown) is an effect, not state. Send it with
  `HOST.collab.effect(type, data)`; hear it in the returned object's `collab.effect(type, data, by)` (`by`: who sent
  it; `packages/robots/` does both). Effects pass and are gone; their data means the same on every device. An effect
  carries your state's version (`COLLAB_V`, from networks-v398): a copy of another version drops it, so an effect whose
  data changes meaning raises `COLLAB_V` as a state does; a story at `COLLAB_V` 1 or above that sends effects gives
  `story.json` `needs` 398 or above, or a device on an older shell is heard by no one (`check.mjs` fails it;
  `docs/agents/shared-rooms.md`, "Effects and their version").
- The rest of the returned object's `collab` (`APP`, `scene`, `view`, `setView`, `hover`, `panel`, `place`) is the same
  in every story: keep the template's.

**Settings that belong to the device.** The headset's own settings are the shell's or the device's, each person's for
themselves: never a field of your `XDEF`, `X` or `collabState()`, and never a switch of your own that does the same
(`AGENTS.md`, "The shell and stories"): labels, cards, free moving, subtitles, the two sound switches (sound effects and
narration), panels, frame rate, refresh rate, automatic quality, occlusion and its smooth edges, moving with the sticks,
menu sharing, my body, bodies, talk and the menu's level. So a story does not add a *Show labels* switch: the headset's
Labels setting hides them, for that person (the build warns on a `toggle` whose words name such a setting).
A field's slider or switch (`num`, `toggle`, section 5) is shared as any field: its value is the room's, its look on each
device the same. What your story shows by choice (which labels a scene names, a layer on or
off) is an outcome and may be shared, under its own name. Anything else per device stays out of the state too: the pass
story's language, its slideshow and its panels mode, and a story's language from `text.json` (section 15: the parts
keep it per device for you).

A device without your package shows your station as *Not on this device*.

## 7. The headset

The engine does the headset for you: entering and leaving, placing the scene, the panels, the rays and their tips, the
labels as sprites, the grip, the sticks, Recenter, the stars, the Stories screen and the subtitles. All of it comes
from the shared parts in `engine/e5_xr.js` and `e6_panels.js`, the same in every story, so a fix to one reaches all.

Where a story needs its own way, it never rewrites a part. It does one of these (`SPEC.md`, "What a story fills,
states and hears", lists every name):

- **Fills a hook**: declares one of the hook names itself and drops that part from its `//#use` line. For example
  `xrPlaceLife(v)` (place a life-size scene), `xrSceneHit(c)` (what the ray hits in the scene), `xrGrabScene(c, h)` (the
  grip on the scene), `xrTip` (the tip), `xrStars(on)`, `drawExplorePane`, `xrHint`.
- **States a value** the parts read: `XR_NEAREST` and `XR_FARTHEST` (how close and how far the sticks zoom),
  `XR_PICK_SET`, `XR_CARRY`, `xrSize(d)`, `xrStand(dt)` and others.
- **Hears a moment**: `xrOn('enter', fn)`, `xrOn('end', fn)`, `xrOn('reset', fn)`. `xrOn` is not in `@xr` (the
  default `e5_xr.js`): a story that hears one writes its own `e5_xr.js` with `//#use @xr-on` (`@xr` with `xrOn`) and its
  listeners after it (airports: thicker highlights while in a headset). The other groups of this file are `@xr`'s two
  halves, `@xr-core` (the session, placing, labels, pointing, the grip, the sticks) and `@xr-home` (the shell's Stories
  screen), for a story that writes its own lines between them; `node tools/engine/groups.mjs @xr-on` prints a group.
- **Answers by kind**: `xrPressOwn(c, h)`, `xrDragOwn(c)`, `xrReleaseOwn(c, p)`, `xrClick(c, p)`.

A part reads a stated name only behind `typeof` on the same line (`typeof XR_NEAREST === 'number' ? XR_NEAREST :
...`). So you may leave any of them out. `node tools/engine/hooks.mjs <key>` lists what your story fills and replaces.

Frame time: a headset draws 120 frames a second, 8.33 ms each. `DRAWING.md` says what costs what, measured on a Quest
3. The checklist before a story is called done is in `SPEC.md`, "Frame time in a headset: a checklist".

What only a device can show (the controllers, placement, comfort, a shared space, calibration, anchors, sound, frame
rate) stays *untested* until someone tries it there. Say so when you hand the story over.

## 8. The rules a story keeps, and why

The rules in `AGENTS.md` that bind a story, each with its reason. *Checked* means `tools/packages/check.mjs` refuses a
story that breaks it; *warned* means it prints a `warn` line where your own code (the `main.js` you write, with its
`//#use` and `//#from` lines, not the engine's parts) shows a likely break, and refuses nothing (`tools/packages/lint.mjs`,
tested by `node tools/packages/test-check.mjs`); the others are yours to keep. A warning names the line in `main.js` and,
where the text is found in one source file, that file's line too. A case you mean (a shuffle at build time read by an
update, a timer that ends itself) is let through with a comment on its line, the line before or the line that starts its
function or set: `// check: allow random`, `alloc`, `traverse`, `timer` or `sig`. The warnings read text, not the running
program: what they cannot see (an allocation in a function the update calls) they do not warn about. The engine's shared
parts are not your code and are not read with your package; `node tools/packages/check.mjs --engine` reads them by the same
rules, each part by itself.

| Rule | Why | Checked |
| --- | --- | --- |
| The renderer only from `HOST.makeRenderer(...)`, never `new THREE.WebGLRenderer` | the shell owns the one renderer and the headset session, which outlive a story | yes |
| Never navigate the page; change story with `HOST.go(key)`, never `HOST.start` | several handlers run inside the old story's calls while it changes | yes |
| Never read A or X (`buttons[4]`) | it and the right stick's double click are kept for extras (`extras/`) | yes |
| Sound only through `HOST.audio` (`sfxCue`, `sfxAct`, the narration); never an `AudioContext` | the shell owns sound, the mute buttons and the watchdog that keeps it alive | yes |
| No hums or backgrounds unasked | the owner's rule: only the flock and the pass story have one | no |
| A draw hook (`onBeforeRender`) never calls `getWorld*`, `updateWorldMatrix` or the like on the camera it gets | in a headset that camera is an eye; the call put the eye at the room's origin. Read `camera.matrixWorld` | yes |
| Links out of the app only with `HOST.link(address)`, never `window.open` | one gate for every link | yes (`window.open`) |
| Nothing loaded from another origin: everything through `pkgUrl('data/...')` | the app works offline, and loads nothing from anyone else | yes |
| No `eval` or `new Function` (the engine's own `peek` aside) | code that cannot be read cannot be checked | yes |
| A file at most 16 MB, the folder at most 64 MB | a headset downloads and keeps it | yes (a warning over 4 MB for `main.js`) |
| `update` depends only on params and time; step params are never eased | the story can be sought, and a shared room jumps | warned (`random`: `Math.random` in a set's update or a frame function, or a `performance.now` or `Date.now` that times a motion there; the live simulations, the flock, the robots and the pass story's fish, excepted); easing not |
| Allocate nothing a frame, walk no tree a frame, no live number in a panel's signature | the garbage comes back as a collection that misses frames; a walk of every object costs each frame; a signature that changes every frame uploads the whole card every frame (`docs/agents/stories.md`, "Frame time in a headset") | warned (`alloc`: a `new ...`, `[...]` or `{...}` that every call of a set's update, a draw hook or the story's own frame functions (`frame`, `updateSets`, `exploreStep`, `placeLabels` ...) makes, not one under an `if`, a ternary, a guard's `return` or in a function only defined there; `traverse`: `.traverse(` there; `sig`: `APP.t`, `performance.now`, `Date`, `uTime` or the frame rate in the first part of a `sigMain*` or `sigFoot*`) |
| A load step never runs long; long builds share the build budget | a headset draws its loading scene only between steps | no |
| Every pane twice (`render*` and `draw*`), kept in step | a headset cannot show the page's HTML | no (look at both: section 10, "Pictures") |
| Use only the story group of `HOST` (`tools/spec/surface.json`): never a shell or tools name, never `HOST` as a whole value | the shell may rename what is not in the story group; a name a story needs is asked for in `surface.json` | yes (`docs/spec/README.md`) |
| Return `info` and `openStories` (the engine's `storyReturn` gives both) | the shell reads a story only through them, never by a `peek` string | yes (the older stories in `INFO_TODO` still pass through the shell's seam) |
| `dispose()` clears the story's timers | a timer left running writes into the next story's panes (they share ids) | warned (`timer`: a `setTimeout` or `setInterval` whose handle is not kept, or kept and not cleared in `dispose` or a function it calls; a `setTimeout` whose callback stops on `LOAD.gone` ends by itself, and a short one, at most 1000 ms, that only sets a class, an attribute or a style of its own function's elements, such as a search box's blur closing its list, is left out) |
| Never move `GL.rig` past `HOST.anchor`: check `HOST.anchor.held()` and `HOST.anchor.locked(kind)` first; wait on `xrWalking()` | a placement the person anchored is theirs; moving with the sticks is the shell's | no |
| Nothing moves away or shrinks because a head comes close; a close view is fitted to the rig's origin | the owner, 4 December 2026 | no |
| The headset settings (labels, subtitles, sound switches, frame rate, occlusion ...) never in `state()` | they belong to the device, not the room | no |
| `collab.state()` plain JSON of outcomes; `apply` checks every field and never publishes | section 6 | no |
| Numbers computed from the data at load, not typed in | they stay right when the data changes | no (a check was tried: most numbers typed into a panel are no data's, but a size, a code or a quote, so it warned on the wrong ones) |
| No 2D charts (bars, lines, scatter plots) as chapters | the owner's rule: dull in a headset, better on a poster | no |
| Plain British English, short sentences, a gloss for every term (the qubits and ovary stories are American) | the readers are a general audience | no |
| No patient or variant data; only well-documented interactions and places | the data's permissions, and correctness | no |
| Report what only a device shows as untested, and sounds as unheard | nobody has seen it yet | no |

The listeners your story adds to the page or window need no removing: the shell removes every one when the story
changes. Its timers it does not: that is `dispose()`.

## 9. Replacing a part

When no hook does what you need, replace the part:

1. Find the part: `tools/engine/<file>.js`, its `//#part <name>` line and the comment above it.
2. In your engine file of the same name, take the name out of its `//#use` line (for `e1_head`, `e2_scene`, `e5_xr`,
   `e6_panels` or `e7_app` that you take as the default: a file `//#extend -<name>`, section 2, "Your own engine file").
3. Write your own declaration with the same name, in the same file, where the part stood.
4. Build, and read the whole program if in doubt: `node packages/<key>/src/build.mjs --full -`.

The trap: forget step 2 and the name is declared twice. The build refuses that: a name declared twice at
top level, a part you take and your own declaration or two of your own, fails the build, and the message names both
places and says to write `-name` on the group's line (or the `//#extend` line) or to rename yours. Read `node tools/engine/hooks.mjs <key>` too:
your replacement shows as NEW (a warning, not a failure).

Replace as little as you can. A replaced part no longer gets the shared fixes: after a change to a part `node
tools/engine/all.mjs` names the stories that keep their own copy of it (*not reached*), and someone looks at each by hand.
Before you replace `frame` or `init`, read what they already open to you (section 2, "A light, a lens or a longer load of
your own").

To write one part of a group yourself, drop it on the group's line and declare it in that file: `//#use @xr -xrTip`,
then `function xrTip(...) { ... }`. Name each group once on a line. A block part (section 4) is replaced the same way,
with no declaration: your own lines where its `//#use` line stood, or `-name` on its group's line and your lines after it.

**Moving a story of your own onto the parts.** A story written before the parts (its own engine
files, its own copies of what are now parts) moves one file at a time, and nothing a person sees or a room sends may
change. The order airports took:

1. Make a base to compare with: `git worktree add <scratch>/base dev` (outside the repository's tree).
2. The engine files that read as a default go (section 2, "Your own engine file"): the build's `--check` notes each
   (*may go*) and `node tools/engine/groups.mjs` names the files that differ from a default only in comments.
3. Each own file takes its groups where its lines are the group's, dropping on the group's line (`-name`) what it keeps
   (`//#use @audio -sfxPos`, `//#use @init -initKeys`); `@xr-on` where it hears `xrOn` (section 7).
4. The block parts (section 4, "What the parts write for you"), the search parts (section 5, "Search"), then the
   timeline as data (section 4, "The timeline"), each only where the story's code is the same thing. A part
   that would change what is drawn, read or sent stays the story's own, and `src/README.md` says why.
5. `PANES` and `XDEF` only where the story's panes and state have their shape (section 5; section 6 for a state with no
   `v`).
6. `node tools/engine/hooks.mjs --check`: a part the story replaced that is listed as still to share (`TODO` in
   `hooks.mjs`) and that the story now takes fails it (*no longer replaced: take it out of the list*): take the pair out
   of `TODO` (the list only shrinks) in the same commit.
7. `needs` in `story.json`: the floor of the newest part taken (`PART_FLOOR`: 311 for the search parts, 312 for the
   timeline); the build says so if it is lower.
8. Prove it against the base (the tools in `tools/engine/`, Playwright for all but the first): `progdiff.mjs <base>
   <key>` (the program's lines that changed), `same.mjs <base> . --keys <key>` (pictures: 0.00% at every moment),
   `panelsame.mjs <base> . --keys <key>` (the headset's panels, every button pressed), `xrsame.mjs <base> . --keys
   <key>` (the headset code's state, value by value), and for a search `pagesearch.mjs <base> . --keys <key>` and
   keyboard moments in `panelsame.mjs`'s `EXTRA` (both list each story's own queries: add yours). Then section 10's
   checks. The smoke block and `check.mjs --load` need a shell at least as new as `needs`: where the tree's shell
   (`index.html`'s stamp, `HOST.shell.n`, not `VERSION` in `sw.js`, which can be ahead of it) is older, or the change ships
   in a release of its own, run
   them in a scratch copy at that release (the tree's `VERSION` is changed only by the release itself). From the
   repository's root (`<scratch>` outside it, N the release):

   ```
   mkdir -p <scratch>/app && git ls-files -z | tar --null -T - -cf - | tar -xf - -C <scratch>/app   # the tracked files
   ln -s "$(pwd)/node_modules" <scratch>/app/node_modules          # only where the checkout finds Playwright so
   # in <scratch>/app: sw.js's VERSION to 'networks-vN' and whatsnew.json's "version" to the same (both, or a room's
   # round fails: docs/agents/testing.md, "Traps for a test writer"), then:
   cd <scratch>/app && node tools/release.mjs
   node tools/smoke-all.mjs --blocks <key> -j 1 --logs <scratch>/logs   # its block: a story on a set of cards (a hidden one has none: check.mjs --load alone)
   node tools/packages/check.mjs packages/<key> --load
   ```

   A test of the story's own that read its old code by pattern (airports' `test-globe.mjs` read `const CH = [...]`)
   reads the new place.

## 10. Testing

What to run, cheapest first:

```
node packages/<key>/src/build.mjs && node tools/packages/scan.mjs   # after every change: build, then scan
node --check packages/<key>/main.js
node packages/<key>/src/build.mjs --check          # main.js is current, and put together byte for byte
node tools/packages/scan.mjs --check               # the index is current
node tools/packages/check.mjs packages/<key> --load --phone
```

`check.mjs --load` serves the app with your package alone, opens it headless (Playwright with Chromium), waits for it to
load, plays every chapter, opens every explore scene, checks that `apply(state())` gives the same state back and fails on any
error. It also paints the headset's panel on the page as a headset does, on each of explore mode's tabs in every scene, and
fails on a throw there, naming both. `--phone` does it again at a phone's size (390 x 844, touch); `--shots <dir>` keeps
pictures, the panel's among them (`<key>-desktop-panel-<tab>.png`). hello passes with `--load --phone`.

What it tells you, and what to do. `FAIL` must be mended before the story is shown; `warn` may be meant, so look at the
moment it names. Each line names your own file and line where there is one:

| It says | It means | What to do |
| --- | --- | --- |
| `FAIL` ... *names the view 'lwo' of the set ring* | a view, a control, a control's value or a param by a name the set has not; the app would show the default view, or do nothing, without a word | write the name it suggests, or add it to the set (the build refuses this too) |
| `FAIL` ... *the set ring's explore() drives ring_rv* | a control moves a param no set reads | the same |
| `FAIL` ... *the headset's panel throws when painted (explore scene path, tab network)* | a pane that works on the page and breaks in a headset, in that scene | open the line it names |
| `FAIL` ... *the picture is one colour from 0:50 to 1:08* | nothing is drawn, or something covers it all | open `#<key>&t=50` and look |
| `warn` ... *the view holds nothing from 0:00 to 0:08* | a set is on show, but the camera looks past it | mend the view's numbers in the set's `cam`; or let the set's parts come in as the set does |
| `warn` ... *the view leaps at 0:41* | everything on show jumps within a moment: in a headset, a jolt | give the move time, or cut while the picture is dark |
| `warn` ... *the set ring looks different at 1:06 when the story is jumped there and when it is played up to there* | the set keeps something from one frame to the next | work everything out from `S` and `t` in `update`: no flag, no count, no `+= dt` (section 3) |
| `warn` ... *the update of the set ring reads ring_glwo* | a param's name misspelt in the set | write it as `params` has it |
| `warn` ... *the set extra is never shown* | the timeline never fades it in and no explore scene opens it (a film: it was never on show while the story played) | show it, or take it out of `src/build.mjs`'s list |
| `warn` ... *the words changed since the recording was made* | the voice says the old sentence | `node tools/voice/narrate.mjs <key>`, or ask the maintainer (`tools/voice/README.md`) |

Playwright must be where Node finds it from the repository's folder: `npm i --no-save playwright` and
`npx playwright install chromium` there, once (git ignores `node_modules`). With Playwright installed globally, set
`PLAYWRIGHT_MODULE` to its `index.mjs` (for example `/usr/lib/node_modules/playwright/index.mjs`), or link the global
`node_modules` folder into the repository's folder. A new `git worktree` has no `node_modules` of its own. Without it,
`--load` stops with *Cannot find package 'playwright'* and says which of these to do (with the global copy's path where
there is one beside your Node).

**Pictures.** `check.mjs --shots <dir>` keeps two for each page size: the story half way, and explore mode as it
opens. For a moment of your choosing, open an address in headless Chromium: `#<key>&t=60` (the story at 60 s, paused)
or `#<key>&explore&scene=<set>&<control>=<option>&now`. For a state no address reaches, set it as the room would,
`HOST.cur.collab.apply(...)`, or run any expression inside the story with `HOST.cur.peek('...')`. The headset's panel
can be painted on a page too: `panelTick(XR.main, performance.now(), true)` draws the main panel (1,024 x 1,200) on its
canvas, `XR.main.cv`. That is how to put a canvas pane beside its HTML twin without a headset. A script that does all
of it (keep it outside the repository; it opens the page as `check.mjs` does; tried on hello):

```js
import { createRequire } from 'node:module';
import fs from 'node:fs';
const REPO = '/path/to/the/repository/';
const { serve } = await import(REPO + 'tools/lib/serve.mjs');
const { chromium } = createRequire(REPO)('playwright');
const srv = await serve(REPO);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
await c.addInitScript(() => { for (const [k, v] of Object.entries({ collabAutoWelcome: 'off', collabMenus: 'full', collabAutoAll: 'off',
  collabAskDefault: 'walk', tutorialHold: 'off', runAuto: 'off' })) localStorage.setItem(k, v); });
const p = await c.newPage();
await p.goto(srv.url + 'index.html?nosw#yourkey&explore&now');
await p.waitForFunction(() => typeof HOST === 'object' && HOST.cur && HOST.cur.peek('LOAD.done'), null, { timeout: 120000 });
await p.evaluate(() => HOST.cur.collab.apply({ ...HOST.cur.collab.state(), n: 20 }));   // a state of your own
await p.waitForTimeout(2500);                                                           // the params ease there
await p.screenshot({ path: 'page.png' });
const png = await p.evaluate(() => HOST.cur.peek('panelTick(XR.main, performance.now(), true), XR.main.cv.toDataURL()'));
fs.writeFileSync('panel.png', Buffer.from(png.split(',')[1], 'base64'));
await b.close(); await srv.close();
```

A 404 for a narration your story does not have is expected. Keep pictures small (640 x 400) and few.

**Your own tests.** Put plain Node tests of your maths and data in `src/test-*.mjs` (or `src/data/test-*.mjs`): each exits
1 on a failure and ends with a line that sums it up (*12 of 12 checks passed*). `publish.mjs` runs those in `src/`, and
`node tools/test-own.mjs --only packages/<key>/` runs them as the whole run does: each under its own timeout, a line each,
a table at the end. `node tools/test-own.mjs` alone runs every story's, the engine's and the studio's own tests
(`docs/agents/testing.md`, "Every own test in one run"): a new `test-*.mjs` in those folders is in it without a word.
Put temporary files under `os.tmpdir()`, never in the checkout: the run gives each test a temporary folder of its own,
removed when the test passes (kept with `--logs`).

**A set on its own.** One harness draws any set of any built story by itself, put together
from your sources the way your build puts them: the kit, the head's parts, every set and its data as `build.mjs` gives
them, and the parts of the other engine files your sets name. Headless Chromium, software graphics, 640 x 400:

```
node tools/engine/shot.mjs hello --list                     # the story's sets (nothing written, no browser)
node tools/engine/shot.mjs hello ring                       # packages/hello/src/shots/ring.png (git ignores shots/)
node tools/engine/shot.mjs hello ring --t 30,80 --cam top --params '{"ring_rw":0.05}'   # ring-1.png, ring-2.png
node tools/engine/shot.mjs hello ring --cam top --cam low   # two views: ring-1.png, ring-2.png (or --cam 'top|low')
node tools/engine/shot.mjs soil field,net --t 2             # two sets in one frame (the first one's params win): field+net.png
```

- `--sweep ring_rw:0:1:8` runs a param through its range on one contact sheet; `--film` says where a sweep leaps.
- `--t` story time in seconds (several, or `--t` again: a picture each); `--cam` a view the set names (its
  `cam.default` unless given) or six numbers `az,el,dist,tx,ty,tz`; several views: `--cam` again, or one `--cam` split by
  `|` and quoted (`--cam 'top|low'`: the shell reads a bare `|` as a pipe); `--params '<json>'` or `--p name:value,...`
  (numbers only) over the sets' defaults (a set's fade `<set>_a` as its params give it, 1 where they do not); `--size WxH`;
  `--out file.png`. Without `--out` every run writes the same file again (`<set>.png`, several sets `<a>+<b>.png`): give
  `--out` to keep a picture.
- `--build finish` (the default: `finish()` once the set is made), `slices` (as the engine builds a hidden set: `early`
  then `idle(dt, ms)` within the build budget, the picture once it is done; it says how many frames) or `none`. A set's
  `prep(25)` runs a frame at a time before the set is made, as a load step.
- The time stands still unless you say: the same command gives the same picture. A live simulation: `--sim 4` runs it
  4 s first in steps of 1/60 s (the same picture each run), `--see cam` tells its `see()` where the camera is. `--anim 2`
  lets the time run on in real time from `--t` and takes the picture 2 s after the page is ready, so at about `--t` + 2 s
  and never quite the same picture twice. A set that builds in its own `update` a slice a frame (crowds' crowd) shows
  only part of itself at first: the build says so (`note:`); give it time with `--sim`.
  `--call '<code>'` runs once first, with `set`, `sets`, `S`, `K` and `peek` (an expression read inside your program).
- `--fov`, `--near`, `--far` (32, 0.01, 200), `--no-labels`, `--no-info`, `--bg rrggbb`, `--no-build`.

It prints each picture's file and numbers (build ms, draws, triangles, points, lines, the params as drawn, your `--p`
and `--params` among them, and the views), the page's
notes and errors, and exits 1 on an error. It refuses in words, with no picture: a switch it does not know, a number
that is not one, a set your story does not have, a view your set does not name and a param name no set declares or reads
(each with what there is, and *did you mean* where a name is a letter or two off). A `warning:` from the build names a
name your sets read that your engine files declare themselves (below). By hand:
`node packages/<key>/src/build.mjs --sets` writes the set program (`packages/<key>/src/shots/set-program.js`); serve the
app's folder and open `tools/engine/harness.html?key=<key>&set=<set>&t=3&cam=default` (the page's head comment lists
every word of the address). Your set sees what it sees in the story: its own names, `HOST` (a stand-in with
`needBodies`), `GL.renderer`, `GL.camera`, `GL.scene`, `GL.sets` and `XR.on` false. A set that reads another set is
drawn after it (ppicell's walls read the cell: `cell,walls --p cell_a:0`). What the harness cannot draw: a set that
reads a name your engine files declare themselves rather than take as a part (proteins' and spatial's cells `CM`, made in
their own `e2_scene.js`; airports keeps its `GLOBE` and `AM` in `sets/globe.js`, so its globe is drawn), and the dive's sets, which only its chain (`diveApply`) places
and shows: keep such a name in a set file or use the story's own harness. Only dive, flock, pass, tutorial and zoom keep
one of their own (`packages/<key>/src/harness.html`); a new story needs none.

**The built story, looked at.** The tools in `tools/story/` work on every built story, yours from its first build on, and need
nothing declared:

```
node tools/story/shot.mjs hello --headset     # each chapter's middle from the headset's seat (without --headset: the page)
node tools/story/film.mjs hello               # does anything pop or flicker where the chapters begin
node tools/story/cost.mjs hello --every 6     # what each moment draws (its ms are a guess: only the headset tells)
node tools/story/seat.mjs hello --every 6     # nothing nearer than 0.35 m to your face
node tools/story/all.mjs hello                # all of them, and how the story opens on a slow device
```

Which one after which change, how to read what they say, and the small `src/tools.json` in which a story says what is special
about it: `tools/story/README.md`. They estimate; a headset measures.

**The smoke test** is the maintainers'. It runs before `main` moves. Every story on a set of cards (`list: "stories"` or
`"experiments"`, with an `order` or not) has a block of its own, `--blocks <key>`: load, scrub, seeking, slideshow, cues,
explore, draw hooks, load in steps, anchored placement. A hidden one (`list: "hidden"`, as `new.mjs` writes it) has none
and is covered by `check.mjs --load` (`docs/agents/testing.md`, "Smoke blocks"; what a new story gets by itself:
`docs/agents/packages.md`).

**On the headset: the bench** (maintainers, with the bench password; `tools/bench/SPEC.md`). A headset left in bench
mode runs jobs sent from a computer:

- `node tools/bench/bench.mjs overlay put <key> --build`: try your uncommitted files on the headset without a push (then
  `overlay clear`). Only for a package the test site already lists: a new story is published once first.
- `node tools/bench/bench.mjs budget <key>`, then `budget --read <job> --against tools/bench/budgets/quest-3.json`: its
  draws, triangles, points, uploads and programs against the baseline. An *OVER* row is a finding.
- `node tools/bench/bench.mjs whole <key>`: the whole story played and measured, chapter by chapter. A change of over
  1 ms in mean frame or script time is a finding.
- `node tools/bench/bench.mjs ab <key> <switch> <a> <b>`: two ways in one job, through `HOST.bench.ab(name, default)` in
  your code (hello's `hello.many`).

How the bench warns, and what its limits are: `DRAWING.md`, "How the bench warns".

## 11. Publishing

From the repository's root, on `dev`:

```
node tools/packages/publish.mjs <key> "<what changed, one sentence>" [--test "<what to try>"] [--dry]
```

In order, it stops with a plain sentence at the first problem: it refuses when you are not on `dev` or files outside
`packages/<key>/` are changed; fetches `dev`; builds your package (and its miniatures, and any build that reads your
sources); runs your `src/test-*.mjs`, `node --check`, the scan and the checks; writes `src/state-shape.json` where it is
missing; says when the spoken words changed since
the recording; commits, merges GitHub's `dev` if it moved on, and pushes. Where the push tier's git hook is on (every
cloud session; a laptop once `git config core.hooksPath tools/githooks` has run), the push is refused until the tier has
passed: publish says so and keeps your commit; run `node tools/prepush.mjs`, then `git push origin dev`. It prints the
test site's address,
`https://stories.lab.lbi-netmed.com/#<key>`. `--dry` does everything but the commit and the push, and puts back what it
wrote. It never deletes, never forces and never rewrites history.

A change to a package's files needs no new app release: its fingerprint in `packages/index.json` reaches every device.
`main` (the main site) moves only when the owner says.

A story's work touches only `packages/<key>/` and `packages/index.json`. The story table in `AGENTS.md`, `README.txt`
and `docs/agents/*` are brought up to date by the maintainers at a release. Your story documents itself: `README.md`,
`src/README.md`, `story.json`. From a fork, `docs/working-on-a-story.md` says how to hand it back.

## 13. A globe story

The Earth as the scene, the airports story's look (every part and option in `tools/engine/SPEC.md`, "The globe
parts"). Two ways, the second building on the first.

**The globe template** (`tools/packages/template-globe/`: the Earth as a set, the template's camera, the places in
`sets/data.js`). `node tools/packages/new.mjs <key> --globe --build` starts one (Start here). By hand: copy it instead of
the template in section 2, step 2, and go on with steps 3 to 6 as there, with `"needs"` the build's floor in `story.json`:

```
mkdir -p packages/<key>/src
cp -r tools/packages/template-globe/. packages/<key>/src/
```

It is the template with five files of its own; copied and built, it is a working story (built, opened, its labels
placed and faded, explore mode; `node tools/engine/test-globe.mjs` builds it as a made-up package each time):

- `sets/earth.js` (`'earth'` in `build.mjs`'s `SETS`), both as functions, since a set's file is pasted before
  `engine/e2_scene.js` states `GLOBE`:

  ```js
  SETS.earth = K => Object.assign(globeSet(K, GLOBE, 'earth'), {
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['europe', 'Europe']] }],
  });
  SETS.earth.prep = () => globePrep(GLOBE);   // its land drawn in the load's steps
  ```

  Its views are `default` (`GLOBE.explore`) and each of `GLOBE.views`, so `cam(t, 'earth', 'europe')` and explore mode's
  View control take them as any set's; its anchors are `centre` and each of `GLOBE.places`; a place by number is
  `'lat_lon'`. A view or control you add to `GLOBE.views` goes into the View control's options too.
- `engine/e2_scene.js`, the default scene extended (`//#extend`, section 2) with the globe's options and its two lines:

  ```js
  //#extend
  const GLOBE = globeOptions({ explore: [30, 10, 2.2, 0, 0], views: { europe: [50, 12, 0.9] }, places: { vienna: [48.2, 16.4] } });
  //#use @globe-look
  //#use globeSet globePrep
  ```

  The land (`GLOBE_LAND`, one of `@globe-look`'s parts) is pasted as any part, but the shell keeps it out of `engine.js`:
  as your story opens it fetches `globe-land.js` beside `engine.js` because a `//#use` line names it. Nothing to do
  (`tools/engine/SPEC.md`, "The land, a file of its own").

  Options are colours (`ocean`, `ground`, `coast`, `lines`, `rim`, `glow`: `[r, g, b]` from 0 to 1), `r` (its radius),
  `land`, `lakes`, `grid`, `atmosphere` (false: none), `sun`, the headset's zoom (`near`, `far`: heights above the surface,
  in radii), a page's (`zoom`), explore's first view (`explore`), named views (`views`, `[lat, lon, height]`), points
  (`places`, `[lat, lon, height]`, `placeH` where a place gives no height) and explore's drag and fly-to (`dragSpeed`,
  `maxLat`, `flyLat`, for the globe camera below): `tools/engine/SPEC.md`, "The options".
- `timeline.json` (section 4): a story of two chapters on the globe as data: `cam` events on its views (`{ "what": "cam",
  "set": "earth", "view": "europe", "spin": 100 }`, spin: degrees of longitude), a `label` event on a place by name
  (`"at": "vienna"`, `"html": "<b>Vienna</b>"`) and one on a place by number (`"at": "35.7_139.7"`), a sound from a place
  (a `cue` event, `"name": "pick", "set": "earth", "at": "vienna"`), and the panel's lines.
- `engine/e3_story.js`: the template's (`//#use @story-std`, `//#use @story-end`; the build writes `SET_ORDER` from
  `build.mjs`'s list, `['earth']`), `//#use globeToView labelFade legendHTML` after `@story-std`, and the chapters'
  words. Each label fades as its point slips behind the globe (`labelFade`,
  which the shared `placeLabels` and the headset's `placeLabelXR` ask; a set of yours with a body says how far a point
  shows with `shows(p, c)`, as `globeShows` does). A legend in a chapter's HTML: `legendHTML([['#46d9ff', 'Vienna',
  'places.vienna'], [[1, 0.7, 0.23], 'Tokyo', 'places.tokyo']])`, a swatch and words a line, each at its time (a
  timeline line's name for `data-line`, as here, or seconds into the chapter for `data-at`), on the page and in the
  headset. In code (tlRun's code, or a story as code) the same are `cam(t, 'earth', 'europe', spin)`, `label('earth',
  'vienna', '<b>Vienna</b>', t0, t1)` and `sfxCue(t, 'pick', 'earth', 'vienna')`.
- `engine/e4_explore.js`: the template's explore mode with the Earth as its scene (`SCENES`).

Make it yours as the template (section 2): your places, views and words; more sets beside the Earth (a network on it)
as section 3 says. The generic camera looks at the globe's middle from over a place; there is no tilt, and a waypoint
goes the way the engine eases it.

**The globe camera: places, tilt, the short way round** (the airports story's way: `packages/airports/src/`, its
README's "The globe parts"). A view is `[lat, lon, height, tilt, heading]`; the waypoints unwrap the longitude (the short
way round, or `way: 'east'` on eastward however far); the height eases on a log scale; explore mode orbits the globe
(drag, wheel and pinch within `GLOBE.zoom`, `flyTo(lat, lon, h)`); the headset's zoom and drag come from the options.
Instead of the template's camera parts:

- `engine/e2_scene.js`: `//#use @globe` (the look, `globeSet`, `globePrep`, `globePose`, `applyCamera~2`) in place of
  `applyCamera` on the `FRAME` line (`-globeSet -globePrep` if your globe is your own set).
- `engine/e3_story.js`: `//#use @globecam` in place of `buildCamera setYaw storyCam` (and `cam`): in `buildStory`,
  `globeCam(wp, t, [lat, lon, height, tilt, heading], way)` for a waypoint the code works out, then `buildCamera(wp)`;
  the timeline takes them as data (`src/timeline.json`, section 4):

  ```json
  { "what": "globe", "t": 12, "view": "europe" }
  { "what": "globe", "t": 20, "ll": [35, 139, 1.4, 30, 0], "way": "east" }
  ```

  (exactly one of `view`, a name of `GLOBE.views`, and `ll`; with timeline data, `cam: globeSetCam(wp)` in `tlRun`'s
  options maps a copy's `cam` events to globe views). A `label` event's `at` may be a set's point: `{ "what": "label",
  "t": 29.8, "set": "globe", "at": "LHR", ... }` on airports, `"48.2_16.4"` on a `globeSet`.
- `engine/e4_explore.js`: `//#use @globe-orbit` in place of `orbit`, `flyTo`, `orbitStep`, `collabView` and
  `collabSetView` (the shared view is a globe view, `[lat, lon, height, tilt, heading]`: say so in your `COLLAB_V` if a
  room already knew another shape), and your page's drag calls `orbitDrag(dx, dy)`, the wheel `orbitZoom(f)`; entering
  explore mode, `globeOrbitFrom(storyT(t))` opens it where the story's camera is.
- `engine/e5_xr.js`, your own: `//#use @xr-on` (or `@xr`) and `//#use globeXR` (the headset's zoom limits and drag from
  the options).

The template's own explore mode (its scenes' views, `showView`, `flyNear`) is written for the generic camera: with
`@globe-orbit` write explore mode's views as places (`flyTo(lat, lon, h)`), as airports does. `node
tools/engine/test-globe.mjs` tests the parts' maths; the set harness draws a `globeSet` as any set (section 10).

**A network on the globe, explored** (airports). Its explore mode is the template's, written with the
rows of section 5: a search row (an airport by its code or city) in its first tab, an `ends` row for a route's From and
To, `list` rows for a ranking (`rank`), a legend that isolates a group (`legend`) and a path's legs (`hops`), `big` and
`plot` for a result and its curve, a `num` row for a count, and a tab `bar` of `seg` rows for the globe's colour,
pillars and line brightness (the page's `#viewctl`, the headset's footer). Its state is `XDEF` with an `'int[]'` field
for a list of nodes; its sound cues name the globe set and an airport's code (`sfxPos` reads the set's `point`); `const
SEARCH_KEY = '/'` focuses the search. `packages/airports/src/engine/e4_explore.js` is the example to copy from, its
`README.md` says what stays its own (the picking on the globe, a tab's side effects in `tabPicked(k)`, which the shared
`pickTab` calls).

## 14. A network story

A network as the scene, on the shared network viewer the studio's Data network uses (the build prints the lowest
`needs`; every part and option in `tools/engine/SPEC.md`, "Network stories", and `tools/nets/SPEC.md`, "netGen" and "The balls"). A network of up to 2,000 nodes is drawn as real spheres in one draw;
a larger one as discs (pictures, if it has them, later).

**The network template** (`tools/packages/template-net/`: a network made from a seed as a set, its Network tab in explore
mode). `node tools/packages/new.mjs <key> --net --build` starts one (Start here; `--set <name>` names the network's set,
`net` unsaid). By hand: copy it instead of the template in section 2, step 2, and go on as there, `"needs"` the build's
floor. Built, it is a working story: the ring shown, its hub labelled and selected, the ring pulling into its springs'
shape, then explore mode with the Network tab. Its files beside the template's:

- `sets/data.js`: the network's recipe, `gen` (netGen's options), the numbers the words quote of the recipe (`facts`),
  and those of the made network (`madeFacts(deg, hub)`):

  ```js
  const gen = { kind: 'smallworld', n: 300, k: 4, p: 0.1, seed: 7, layouts: ['ring', 'force'], labels: { ring: 'Ring', force: 'Springs' } };
  const facts = { nodes: gen.n, near: gen.k, moved: Math.round(gen.p * 100) };
  const madeFacts = (deg, hub) => ({ hubLinks: deg[hub], links: deg.reduce((a, d) => a + d, 0) / 2 });
  ```

  A number of the network as it is made (its hub's links, the median, a share of link ends) cannot be worked out from
  the recipe alone: the story makes the network in the load's steps, then knows `NET.deg` (each node's links, in node
  order) and `NET.hub` (the node with the most links, the first such), before `buildStory` runs. `engine/e3_story.js`
  merges `madeFacts(NET.deg, NET.hub)` into `FACTS` as `buildStory` begins, so the words quote `${FACTS.hubLinks}` as any
  fact, and `src/test-data.mjs` makes the same network in Node (`tools/nets/netgen.mjs`: `made(gen)` gives `{ n, m, deg,
  hub }`, counted as the story counts them) and checks each number again; add a check there for each one you add.

  Another kind: `'scalefree'`, `'communities'` (with `groups` and `out`: its nodes coloured by group and a `group` column),
  `'ring'`, `'grid'`; up to 10,000 nodes (keep it under 2,000 for spheres; netGen makes 300 in a few frames of the load, 10,000
  in a few seconds of slices). The layouts by name, in order: `force` (springs), `ring`, `sphere`, `grid`, `groups`; the
  timeline names them by number in that order. The same seed makes the same network on every device and every run, so a
  selection made in one room holds in another.
- `sets/net.js`: the set, two lines (`netSet` and its `prep`, `netPrep`: the network made and loaded in the load's steps,
  which the load runs until done before it makes the set; a set made sooner takes the network once it is made).
  Its params: `net_la` and `net_lb` (two layouts by number), `net_mix` (0 the first, 1 the second: a blend between that
  seeking finds again), `net_node`, `net_bright`, `net_links`, `net_linkw`, `net_names` (the look), `net_sel` (a node the
  story selects, -1 none), `net_view` (explore mode's view, set by explore mode itself). In explore mode the Network tab's
  fields stand in for the story's layout and selection: `netLay` (the layout, glided to) for `net_la`, `net_lb` and
  `net_mix`, `netSel` for `net_sel`; a field of your own that drives one of those four does nothing there (a slider
  blending two layouts in explore mode is not built yet). Its anchors: `centre` and `hub` (the node with the most links),
  and any you name in `NET.anchors` (`{ seed: 12 }`), each where its node is drawn now, through a blend too. Its views:
  `default` frames the whole network; `close` stands nearer its middle, for a layout that gathers the nodes there (the
  springs), not a ring, whose middle holds only its chords.
- `engine/e1_head.js` and `engine/e2_scene.js`, the defaults extended (`//#extend`) by the network's parts and its options:

  ```js
  const NET = { gen: YOURKEY_DATA.gen, scale: 2, look: 'discs', card: true };
  //#use @netview @netset
  ```

  Others, each unsaid in the template: `size` (`'degree'`: each node sized by its links), `color` and `label` (the
  columns its colours and names follow), `anchors`. Explore mode's Network tab starts from `look`, `size`, `color` and
  `label` (the template's `XDEF` takes its firsts from `NET`), so each is said once; the tab's *Its own* then sets the
  field to `''`, which decides over `NET` (from shell 349: `netViewX`'s floor, which `new.mjs` writes into `needs`).
  `card: true` shows the node card beside the network while a node is selected (the template's story selects its hub);
  leave it out and there is no card at all (the owner: "not always shown, only if the story needs it"). The card of your
  own (`own: true`: the headset menu's *Card* page) and a card anyone moves (`card: { shared: true, move, can }`) are there
  for a story that wants them (`tools/engine/SPEC.md`, "The network set").
  A selection (the story's `net_sel` or explore mode's) draws the node's links as ribbons and, from the shell release that
  carries V5 (plan row V5 names it), its neighbours' own links too, thinner and dimmer beneath them (at most `DRAW.sel2`, 4,000, the strongest first); nothing
  while only pointing, nothing to write and nothing in `state()` (it follows from the selection). For none, set
  `DRAW.sel2 = 0;` in `engine/e2_scene.js` after its `//#use @netview @netset` line (`tools/engine/SPEC.md`, "A selection's
  neighbours' links").
- `timeline.json`: chapters as section 4, with the network's own events: a label on its hub (`"set": "net", "at": "hub"`),
  the story's selection jumping to it (`{ "on": "net_sel", "what": "jump", "from": -1, "to": "$hub" }`: `$hub` is
  `storyVals()`'s in `engine/e3_story.js`), the layouts blended (`{ "on": "net_mix", "what": "ramp", "dur": 8, "from": 0,
  "to": 1 }`, with `net_la` 0 and `net_lb` 1 in `start`), the nodes grown (`net_node`). A step param (`net_la`, `net_lb`,
  `net_sel`) jumps; `net_mix` ramps. A label that quotes a number of the made network (*The hub · 39 links*) is made in
  `storyTimed()` (section 4, "Code beside data"), since a label's `html` takes no `$name`.
- `engine/e4_explore.js`: the Network tab, `//#use @netview-pane` before `XDEF`, `PANES.network = netRows`, and the fields
  it shows, each written out in `XDEF` (a field you leave out is a control the tab leaves out):

  ```js
  netLook: { first: 'discs', kind: 'str', in: NETVS.LOOKS },
  netLay: { first: 1, kind: 'int', ok: netOk.lay },
  netNodeK: { first: 1, kind: 'num', num: NETNUM.nodeK, param: 'net_node' },
  netSel: { first: [], kind: 'int[]', ok: netOk.sel },
  netCard: { first: true, kind: 'bool', toggle: 'Node card' },
  ```

  The layout and look are chips, the sizes and brightness sliders, the node pressed in explore mode is `netSel` (so a
  shared room sees the same), the card's switch `netCard` (shown only where `NET.card` asks for the card). The last line drops `@explore-std`'s picking stubs, which the
  group replaces: `//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick` (and the story writes its `STEP`:
  `net_la`, `net_lb`, `net_sel`, `net_view`).

Make it yours: the recipe, its layouts and their names, the words, more chapters; another kind of network, other sets beside it
(the Network tab drives the first network set of `build.mjs`'s list).

**A set beside the network** (a ring round the hub, an arrow to a node): a set of your own, listed after the network's
set in `build.mjs`, that places itself each frame at the network's anchor, `const p = anchorOf('net', 'hub')` in its
`update` (section 3). It is never a scene, so it needs no `cam`; in explore mode it shows only where a field brings its
fade in (`param: v => ({ halo_a: v ? 1 : 0, halo_on: v ? 1 : 0 })`, section 5), and the build warns where none does. A network of your own data (a pack made by `node tools/nets/convert.mjs`, pictures and all) loaded from the
story's own files is the next step, not built yet: `netPrep` makes its network from `gen` alone. What only a headset shows
(spheres' frame time, the tab in a worn headset) stays untested until someone wears one (section 7).

The set harness (`node tools/engine/shot.mjs <key> <set>`) cannot draw a network set alone: `netSet` reads explore mode's
parts and the story's own `NET`, which the harness does not paste. Pictures of a network story come from
`node tools/packages/check.mjs packages/<key> --load --shots <dir>` (the story played, explore mode, the panel), which
`new.mjs --net` prints in its next steps.

## 15. Words in more than one language

A story's words are data (the build prints the lowest `needs`; every part in `tools/engine/SPEC.md`, "Translations as
data"): `src/text.json`, each word by its key in each of the story's
languages. A second language is a column more in that file, and nothing else. The templates and `new.mjs` start on it,
English only. The language is each device's own, never shared in a room.

**The file.**

```json
{ "about": "...", "langs": ["en", "de"], "strings": {
  "ch.title": { "en": "Hello", "de": "Hallo" },
  "title.points": { "en": "{0} points gather into a ball.", "de": "{0} Punkte sammeln sich zu einer Kugel." },
  "lbl.set": { "en": "<b>A set</b> · its points", "de": "<b>Ein Set</b> · seine Punkte" },
  "x.size": { "en": "Size", "de": "Größe" } } }
```

- `langs`: the first is the language the story is written in (its recording `audio/narration.mp3`; a chapter's name in
  it is the one in `timeline.json`, which the studio and the bake read).
- Every key has every language listed: the build refuses one that lacks one, naming both:

  ```
  packages/<key>: src/text.json:
    "title.lede" has no "de", a language the story lists (langs: en, de): write its words in de
  ```

- `{0}`, `{1}` ... are what the story fills in: `T('title.points', num(FACTS.points))`. `num(n)` writes a number as the
  language does (12,345; 12.345). It rounds to a whole number (4.4 shows as 4): write a share or a decimal yourself.
  A translation that fills other values than the first language's is warned.
- Words go where HTML goes (the panel, a label) as HTML: a `<b>` may stand in them; in the panes as plain text.

**Which key goes where.**

| Key | Where the shared parts put it |
| --- | --- |
| `ch.<chapter>` | the chapter's name, in the chapter list and the headset's panel (in the first language as `timeline.json` names it: the build checks) |
| `tab.<tab>` | the tab's name in explore mode (`TABS`) |
| `scene.<set>`, `scene.<set>.about` | a scene's name and its words (`SCENES`) |
| `{<key>}` in a timeline label's `html` | put in by the label (`"html": "<b>LHR</b>{lbl.london}"`) |
| any other | yours: `T('<key>')` in `storyHTML()`, `PANES`, a control's label (`num: { label: () => T('x.size') }`, `toggle: () => T('x.core')`: a function, read each time it is drawn) |

A key the file lacks is refused by the build where the build can read it: `T('<key>')` written whole, each whole value of
`T`'s first argument (`T(n === 1 ? 'p.more.one' : 'p.more', n)`), and each value the story gives a property it hands to `T`
(`X.pathErr = 'p.err.ends'` for `T(X.pathErr)`). A key put together, `T('color.' + c)`, is warned of only when no key
begins so, and one passed through a plain name, `T(k)`, is not read: write those keys with care, a missing one shows as
the key itself. `tools/packages/check.mjs` warns on a key the story names nowhere; a key built at run time is counted as
named when the story writes its start, `T('color.' + c)`.

**The title.** `story.json`'s `title` is the card's, in the first language only: the starters write the panel's title
from it (`esc(XR_TITLE)` in `storyHTML()`, and the headset's panel draws `XR_TITLE`). For a title in the language on
show, give it a key of its own (`"name": { "en": "Six handshakes", "de": "Sechs Händedrucke" }`), write
`<h1 data-line="title.title">${esc(T('name'))}</h1>` in `storyHTML()`, and tell the headset's panel with a file
`engine/e6_panels.js` of your own:

```js
//#extend
// the panel's title in the language on show (drawMain draws xrTitle() where the story states one)
function xrTitle() { return T('name'); }
```

The pass story does the same (`packages/pass/src/engine/e6_panels.js`, `xrTitle`).

**The switch.** With more than one language, the parts show one switch a device: on the page above the story panel's
chapters, in the headset under the story panel (at the hint's right), and in explore mode where your `PANES` put
`...langRows()` (the templates: at the end of the Scene tab; nothing with one language). A device starts in the link's
`&lang=<code>`, else the language last chosen in this story on this device, else the device's own, else the first.
Pressing another writes every word again: the panel and its timing, the chapter names, the labels, tabs, scenes and
panes, both headset panels. A set with words of its own may give `setLang(l)`; the parts call it.

**A recording a language.** `audio/narration.mp3` is the first language's; `audio/narration-<code>.mp3` beside it is
another's (`node tools/packages/scan.mjs` lists it). A language without its own plays the first's, the words staying in
the language chosen. Every recording keeps the narration's timing in `timeline.json` (one timeline for all), so record a
second language to the first's chapter times.

**Testing.** `node tools/packages/check.mjs packages/<key> --load` with two languages puts each on, checks the words
change and both panels paint, in the story and in explore mode. Untested on a headset until someone wears one: the
switch on the headset's panels and a second recording swapped in a headset session (section 7).

## 16. A cell story

A human cell as the scene, with proteins placed where each is documented (the build prints the lowest `needs`; every
part and option in `tools/engine/SPEC.md`, "The cell"). It is the
cell the spatial interactome and Back into the cell draw (the same membrane, nucleus, envelope and pores, nucleolus, ER,
Golgi, mitochondria, lysosomes, endosomes, peroxisomes and cytoskeleton, the same numbers), now shared parts any story
takes; those two stories keep their own copies.

**The cell template** (`tools/packages/template-cell/`: a cell with 26 proteins as a set, its Cell tab in explore mode).
`node tools/packages/new.mjs <key> --cell --build` starts one (Start here; `--set <name>` names the cell's set, `cell`
unsaid). By hand: copy it instead of the template in section 2, step 2, and go on as there, `"needs"` the build's floor.
Built, it is a working story of four chapters: the membrane alone; the rooms revealed one by one and labelled; the proteins
placed, then the ER's alone; NF-κB selected and moved through a nuclear pore into the nucleus. Then explore mode with the
Cell tab. Its files beside the template's:

- `sets/data.js`: the proteins, one a line, and the moves:

  ```js
  const proteins = `
  INS|Insulin|a hormone that lowers blood sugar|ext
  RELA|NF-κB p65|switches on inflammation genes|cyto nuc
  NUP62|Nup62|lines the nuclear pore|ne:pore
  CS|Citrate synthase|starts the citric acid cycle|mito:in
  `;
  const moves = [{ sym: 'RELA', from: 'cyto', to: 'nuc', at: [0, 1] }];
  ```

  A line is `SYM|name|what it does|places`, its usual place first. The places are thirteen: `ext` (outside the cell), `pm`
  (the plasma membrane), `cyto`, `cytosk`, `nuc`, `nucl` (the nucleolus), `ne` (the nuclear envelope), `er`, `golgi`,
  `mito`, `lyso`, `endo` (endosomes and vesicles), `perox`. A hint after a colon says where in one: `in` (inside an
  organelle: its lumen or matrix), `out` (its outer face), `pore` (a nuclear pore), `mt` or `actin` (the cytoskeleton's);
  one hint a place, and only where it means something (`in` and `out` on the membranes and organelles, `pore` on `ne`,
  `mt` and `actin` on `cytosk`); the four fields have `|` between them, so no `|` inside a field.
  Give each protein the places UniProt's subcellular location and the Human Protein Atlas give it, the main ones only:
  the science rule (`AGENTS.md`) asks for well-documented locations and, for links, textbook complexes only; the template
  draws none. Say "in this map" for anything counted from your list. A line it cannot read fails `src/test-data.mjs`
  and stops the story's load, the line named (`CELLK.parse`).
  A move takes a protein's balls in one place to another over a stretch of the set's `cell_move` (`at`, 0 to 1): to its
  own balls there if it lists that place (hidden until they arrive), across the envelope through the nearest pore. Every
  number the words quote is in `facts`, those of the made cell (its organelles, its pores) in `madeFacts(C)`, which
  `engine/e3_story.js` merges into `FACTS` as `buildStory` begins; `src/test-data.mjs` reads, places and moves the proteins
  in Node as the story does (`tools/engine/cellk.mjs`) and checks each number again.
- `sets/cell.js`: the set, one line: `cellSet(K, { proteins, moves, per: 8, detail: 0.5 }, 'cell')`. `per` is the balls a
  protein in each of its places (one is a dot, eight a small cloud); up to 10,000 balls are drawn as real spheres in one
  draw (`DRAW.spheres80`; past that, impostors). `detail` is the skins' (0.5: 28,024 triangles; 1, the two stories' own:
  115,584). Its params: `cell_org` (the organelles revealed in order, 0 to 10, each over one: 1 is the membrane alone, 2
  adds the nucleus ...), `cell_shell` (the skins' strength), `cell_prot` (the proteins revealed, 0 to 1), `cell_iso` (a
  place alone, by number: `"$er"` in the template, `storyVals()`'s), `cell_sel` (a protein selected, by its number in the
  list), `cell_move`; all seekable. Its anchors (for labels and sounds): `centre`, each organelle (`pm`, `nuc`, `nucl`,
  `ne`, `er`, `golgi`, `mito`, `lyso`, `endo`, `perox`, `cytosk`, `centro`), `sel` and `mover` (where the selected and the
  moving protein are now). Its views: `default`, `close`, `nucleus`.
- `engine/e1_head.js` and `engine/e2_scene.js`, the defaults extended (`//#extend`) by the cell's parts: `//#use
  @cell-data` and `//#use @cell`. The cell's options are the set's own, in `sets/cell.js`.
- `timeline.json`: chapters as section 4, with the cell's own events: `cell_org` ramped from 0 to 1 (the membrane) and 1 to
  10 (the rooms), labels at the organelles' anchors (`"set": "cell", "at": "nuc"`), `cell_prot` ramped 0 to 1, `cell_iso`
  jumping to `"$er"` and back, `cell_sel` jumping to `"$mover"` with the camera on the `nucleus` view, `cell_move` ramped
  0 to 1, and the sounds (`grow`, `pick`, `whoosh`) at anchors. A step param (`cell_iso`, `cell_sel`) jumps; the others
  ramp.
- `engine/e4_explore.js`: the Cell tab, `//#use @cell-pane` before `XDEF`, `PANES.parts = cellRows` (the tab's key,
  `parts`, is not the set's name), and its fields, each written out in `XDEF` (a field you leave out is a control the tab
  leaves out):

  ```js
  cellIso: { first: '', kind: 'str', ok: cellOk.place, param: v => ({ cell_iso: CELLK.ix(v) }) },
  cellSel: { first: -1, kind: 'int', ok: cellOk.prot, param: 'cell_sel' },
  cellShell: { first: true, kind: 'bool', toggle: () => T('x.cellShell'), param: 'cell_shell' },
  cellMove: { first: false, kind: 'bool', toggle: () => T('x.cellMove'), param: 'cell_move' },
  ```

  The places are chips (*Show one place*), the membranes and the move switches, the protein pointed at is named at the
  tip and pressed is selected in `cellSel` (so a shared room sees the same), the selected one's line under them. The last
  line drops `@explore-std`'s picking stubs, which the group replaces: `//#use @explore-std -STEP -pickWith -pickPos
  -pickText -choosePick` (and the story writes its `STEP`: `cell_iso`, `cell_sel`).

Make it yours: your proteins and their places, a move of your own (or none: `moves: []`, and drop `cellMove`), the words,
more chapters; `per` and `detail` to taste, within `tools/packages/DRAWING.md`. A set beside the cell (an arrow to a
protein) places itself at the cell's anchors, `anchorOf('cell', 'sel')`, as section 14's set beside a network.

The set harness draws the cell alone: `node tools/engine/shot.mjs <key> cell --p cell_a:1` (with `--cam close`, `--p
cell_iso:4` ... for the others; `cell_a` rests at 0 in the template). Pictures of the story come from `node
tools/packages/check.mjs packages/<key> --load --shots <dir>`. What only a headset shows (the see-through skins' cost near
and inside the cell, the tab and the pick in a worn headset) stays untested until someone wears one (section 7).

## 17. A protein story

Proteins as the scene, each as its structure (the build prints the lowest `needs`; every part and option in
`tools/engine/SPEC.md`, "Proteins"). One protein alone at three
distances (far: a few balls, its rough shape; middle: its surface; near: each amino acid a ball, coloured by its chain)
and a crowd of a few kinds packed in a cube, drawn at three distances by how near each molecule is: Back into the cell's
crowd, now shared parts any story takes; Back into the cell, crowds, drawlab and zoom keep their own.

**The protein template** (`tools/packages/template-protein/`: four proteins and a crowd of them as a set, its Protein tab
in explore mode). `node tools/packages/new.mjs <key> --protein --build` starts one (Start here; `--set <name>` names the
set, `prot` unsaid); it copies the four structure files into the package's `models/` from Back into the cell's. By hand:
copy it instead of the template in section 2, step 2, copy those four files and their `index.json` entries from
`packages/ppicell/models/` into `packages/<key>/models/`, and go on as there, `"needs"` the build's floor. Built, it is a
working story of four chapters: ubiquitin from far to near; the crowd of 600 seen whole, then from inside, calmodulin lit
wherever it is; tubulin's alpha-beta pair near, each chain lit and labelled; then explore mode with the Protein tab. Its
files beside the template's:

- `sets/data.js`: the proteins, one a line, the crowd and the complex:

  ```js
  const proteins = `
  ubq|Ubiquitin|marks proteins to be broken down|PDB 1UBQ (Vijay-Kumar et al., 1987)|0.45|UBB UBC
  tub|Tubulin|an alpha-beta pair: the building block of microtubules|PDB 1JFF (Lowe et al., 2001)|0.15|TUBA1A TUBB
  `;
  const crowd = { side: 550, want: 600, seed: 23 };
  const complex = { key: 'tub', chains: ['A', 'B'] };
  ```

  A line is `key|name|what it does|credit|share|symbols`. The key is the name of its structure file in the package's
  `models/` folder (`models/<key>.mol`); the credit where the structure comes from, as the file's own credit says
  (`src/test-data.mjs` checks they agree); the share its part of the crowd (relative); the symbols (optional) the gene
  symbols a cell story names it by (section 16), so a cell's protein can be opened as its structure later. Five or six
  fields with `|` between them, so no `|` inside a field. The science rule (`AGENTS.md`) asks for illustrative but
  correct structures, well documented: a Protein Data Bank entry (public domain, CC0; `tools/mol/build.py` fetches it from
  the PDB by its code), credited as its authors, and for complexes, textbook ones only. Say "in this crowd" for anything counted from your list. The crowd is
  `side` angstroms across (550: 55 nm) and holds `want` molecules by the shares, packed from `seed` so that none
  overlaps: the same crowd on every device and at every seek. A 55 nm cube holds at most about 1,350 of the starter's four
  kinds (a want of 1,500 packs 1,229): a bigger `want` needs a bigger `side`, and `test-data.mjs` says when molecules do
  not fit. On a Quest 3 the starter's 600 hold 120 Hz in every view and 1,229 still do, but seen from inside the GPU is then
  91 % busy; 3,000 seen from inside do not hold it (`tools/packages/DRAWING.md`, "Proteins alone and in crowds"). Every number the words quote is in `facts`;
  `src/test-data.mjs` reads the proteins, finds each file and its credit, and packs the crowd in Node as the story does
  (`tools/engine/protk.mjs`), checking that every molecule fits.
- `models.json` (in `src/`): the structures' recipe for `tools/mol/build.py` (`tools/mol/README.md`: where each comes from,
  its chains, its looks). A protein of your own is an entry there, built with `tools/mol/build.py
  packages/<key>/src/models.json packages/<key>/models` (its Python and setup in `tools/mol/README.md`), then a line in
  `sets/data.js`.
- `sets/prot.js`: the set, `PROT = { proteins, crowd, size: 1.2, heroR: 0.32 }` and `SETS.prot = K => protSet(K, PROT,
  'prot')`, its prep `protPrep(PROT, ms)` (the files fetched and the crowd packed in the load's steps). `size` is the
  cube's side in the set's units, `heroR` the radius every protein is shown alone at. Its params: `prot_one` (the protein
  alone shown, 0 to 1), `prot_look` (0 far, 1 middle, 2 near; between, a cross-fade), `prot_hero` (which protein, by its
  number in the list: `"$complex"` in the template, `storyVals()`'s), `prot_chain` (one chain lit, -1 none), `prot_open`
  (the crowd, 0 hidden to 1), `prot_fit` (the protein alone shrunk into the room at the crowd's middle, 0 to 1),
  `prot_kind` (one protein lit in the crowd: `"$lit"`), `prot_sel` (a molecule selected), `prot_turn` (both turned,
  degrees); all seekable. Its anchors (for labels and sounds): `centre`, `hero`, `chain0`, `chain1` ..., `corner`, `sel`
  and each protein's key (its molecule nearest the middle). Its views: `far`, `default`, `near`, `cube`, `inside`.
- `engine/e1_head.js` and `engine/e2_scene.js`, the defaults extended (`//#extend`) by the proteins' parts: `//#use
  @prot-data` and `//#use @prot`.
- `timeline.json`: chapters as section 4, with the proteins' own events: `prot_look` ramped from 0 to 2, `prot_open` and
  `prot_fit` ramped, the camera on `cube` and then `inside`, `prot_kind` jumping to `"$lit"`, `prot_hero` to
  `"$complex"`, `prot_chain` jumping 0 then 1 with labels at `chain0` and `chain1`, and the sounds (`grow`, `pick`,
  `step`, `whoosh`). A step param (`prot_kind`, `prot_hero`, `prot_sel`, `prot_chain`) jumps; the others ramp.
- `engine/e4_explore.js`: the Protein tab, `//#use @prot-pane` before `XDEF`, `PANES.protein = protRows` (the tab's key,
  `protein`, is not the set's name), and its fields, each written out in `XDEF` (a field you leave out is a control the
  tab leaves out):

  ```js
  protKind: { first: '', kind: 'str', ok: protOk.kind, param: v => protKindP('prot', v) },
  protSel: { first: -1, kind: 'int', ok: protOk.mol, param: 'prot_sel' },
  protOne: { first: false, kind: 'bool', toggle: () => T('x.protOne'), param: v => ({ prot_one: v ? 1 : 0, prot_open: v ? 0 : 1 }) },
  protLook: { first: 1, kind: 'num', num: { label: () => T('x.protLook'), min: 0, max: 2, step: 0.05, text: v => T(v < 0.5 ? 'x.far' : v < 1.5 ? 'x.mid' : 'x.near') }, param: 'prot_look' },
  ```

  The proteins are chips (*Light one protein*), *One protein alone* a switch, *Distance* a slider; the molecule pointed
  at is named at the tip with its credit, and pressed is selected in `protSel` (so a shared room sees the same). The last
  line drops `@explore-std`'s picking stubs, which the group replaces: `//#use @explore-std -STEP -pickWith -pickPos
  -pickText -choosePick` (and the story writes its `STEP`: `prot_kind`, `prot_hero`, `prot_sel`, `prot_chain`). The group
  also brings the story's `pickSig` (`protSig`: a headset's still ray over a still crowd is not tested again); a story
  with a `pickSig` of its own drops it (`-protSig`) and calls `protOf().sig(out)` there.

Make it yours: your structures and their credits, the crowd's size and shares, the complex, the words, more chapters;
within `tools/packages/DRAWING.md` (`DRAW.molFar`, `molMid`, `molNear`, `molTris`: the crowd's levels keep to them by
themselves, `MOLC`'s budgets). A set beside the proteins places itself at their anchors, `anchorOf('prot', 'sel')`.

The set harness draws it alone: `node tools/engine/shot.mjs <key> prot --p prot_a:1` (with `--p prot_look:2 --cam near`,
`--p prot_one:0,prot_open:1 --cam cube` ... for the others; `prot_a` rests at 0 in the template). Pictures of the story
come from `node tools/packages/check.mjs packages/<key> --load --shots <dir>`. What only a headset shows (the crowd's cost
from inside, the levels changing as the head moves, the tab and the pick in a worn headset) stays untested until someone
wears one (section 7).

## 18. A body story

A human body and its organs as the scene (the build prints the lowest `needs`; every part and option in
`tools/engine/SPEC.md`, "The body"). The LBI tour's standing figure as a total-body
PET scan, with the tissue microanatomy story's organ models inside it, each where it lies: organs shown in turn and named,
one body system alone (the rest ghosts), one organ selected and brought out of the body to a spot in front of the chest,
turned there and put back, all seekable. Shared parts any story takes now; the LBI tour, micro, ovary, pet, topo, zoom and
dive keep their own.

**The body template** (`tools/packages/template-body/`: twelve organs in the figure as a set, its Body tab in explore
mode). `node tools/packages/new.mjs <key> --body --build` starts one (Start here; `--set <name>` names the set, `body`
unsaid). By hand: copy it instead of the template in section 2, step 2, and go on as there, `"needs"` the build's floor.
Built, it is a working story of five chapters: the scan as the tracer spreads; the organs coming in one by one, named,
the scan cooling to a ghost behind them; digestion alone, every other organ a ghost; the heart selected, brought out to
the spot and turning, then put back; then explore mode with the Body tab. Its files beside the template's:

- `sets/data.js`: the organs, one a line, and what the chapters show:

  ```js
  const organs = `
  brain|Brain|thinks, feels and steers the rest of the body
  heart|Heart|pumps blood round the body
  kidneys|Kidneys|filter the blood and make urine
  `;
  const show = { sys: 'digestion', organ: 'heart' };
  ```

  A line is `key|name|what it does`. The key is one of the thirty organs the shared table knows (`BODYK.ORGANS` in
  `tools/engine/e1_head.js`): brain, pituitary, salivary, thyroid, oesophagus, lungs, heart, aorta, breasts, liver,
  stomach, spleen, pancreas, adrenals, kidneys, intestine, colon, marrow, bladder, tubes, ovaries, uterus, cervix, vagina,
  prostate, testes, fat, skin, muscle, nerve. The table holds each one's model, its body system, its size and its place,
  so a line places its organ by anatomy with nothing more; a pair (the kidneys, adrenals, ovaries, breasts ...) is drawn
  as two, the first on the person's left (the copy a selection brings out) and the second its mirror image, and named as
  one. The name is your word for it; what it does a short, well
  documented line, as a textbook would say it (the science rule, `AGENTS.md`). Three fields with `|` between them, so no
  `|` inside a field; the order is the order the organs come in. `show` names the system the third chapter shows alone (a
  key of `BODYK.SYSTEMS`: `nervous`, `endocrine`, `breathing`, `circulation`, `digestion`, `urinary`, `reproductive`,
  `blood`, `movement`, `skin`) and the organ the fourth brings out (a key above). Every number the words quote is in
  `facts`, and `engine/e3_story.js` adds those it counts from the organs as the story reads them (how many systems they
  belong to, how many are in the one shown alone). `src/test-data.mjs` reads the organs as the story does
  (`tools/engine/bodyk.mjs`), builds each one's model with its pick spheres, checks what `show` names and the quoted
  numbers, and keeps the organs' triangles within 60,000 (the starter's twelve are 26,620; all thirty 59,300).
- `sets/body.js`: the set, `BODY = { organs, spot: [0, 0.25, 0.42], focusR: 0.22 }` and `SETS.body = K => bodySet(K,
  BODY, 'body')`, its prep `bodyPrep(BODY, ms)` (the figure's 52,394 points and the organs' models made in the load's
  steps). `spot` is where an organ brought out stands (in front of the chest), `focusR` its radius there; `scan: false`
  leaves the figure out (the organs alone), `ghost` sets a ghost organ's strength (0.2). Its params: `body_pet` (the
  tracer: 0 just injected, 1 the steady scan), `body_scan` (the scan's strength), `body_org` (the organs shown in the
  list's order: ramp it from 0 to `"$n"`, the template's `storyVals()`, and each eases in over one), `body_names` (their
  labels), `body_sys` (one system alone, its number: `"$sys"`), `body_sel` (an organ selected, its number in the list:
  `"$sel"`), `body_focus` (the selected organ brought out, 0 to 1) and `body_turn` (it turned there, degrees); all
  seekable. Its anchors (for labels and sounds): `centre`, `head`, `feet`, `chest`, `belly`, `injection`, `aorta` (the
  figure's point on the aortic arch), `spot`, `sel`, and each organ as `organ:<key>` and as its key where that is free:
  every organ but the aorta, which is `organ:aorta` only, since `aorta` stays the figure's. Its views:
  `default` and `side` (the whole figure), `torso` and `organ` (the spot).
- `engine/e1_head.js` and `engine/e2_scene.js`, the defaults extended (`//#extend`) by the body's parts: `//#use
  @body-data` and `//#use @body`.
- `timeline.json`: chapters as section 4, with the body's own events: `body_pet` ramped from 0 to 1, `body_org` ramped
  to `"$n"` with `body_names`, the camera on `torso` and then `organ`, `body_sys` jumping to `"$sys"` and back to -1,
  `body_sel` to `"$sel"`, `body_focus` and `body_turn` ramped, a label at `sel`, and the sounds (`grow`, `step`, `pick`,
  `whoosh`). A step param (`body_sys`, `body_sel`) jumps; the others ramp.
- `engine/e4_explore.js`: the Body tab, `//#use @body-pane` before `XDEF`, `PANES.organs = bodyRows` (the tab's key,
  `organs`, is not the set's name), and its fields, each written out in `XDEF` (a field you leave out is a control the
  tab leaves out):

  ```js
  bodySys: { first: '', kind: 'str', ok: bodyOk.sys, param: v => ({ body_sys: BODYK.sysIx(v) }) },
  bodySel: { first: -1, kind: 'int', ok: bodyOk.organ, param: 'body_sel' },
  bodyScan: { first: true, kind: 'bool', toggle: () => T('x.bodyScan'), param: 'body_scan' },
  bodyFocus: { first: false, kind: 'bool', toggle: () => T('x.bodyFocus'), param: 'body_focus' },
  ```

  `bodyOk` cannot know your list: a system none of your organs belongs to, or a number past your last organ, counts as
  none in the set and the tab; to refuse them in a shared room too, narrow the field's `ok` (`ok: v => bodyOk.organ(v) && v
  < YOURKEY_DATA.facts.organs`). The systems your organs belong to are chips (*Show one system*), *Scan* and *Bring the
  organ out* switches; the organ
  pointed at is named at the tip with what it does and its system, and pressed is selected in `bodySel` (so a shared room
  sees the same), its lines under the switches. The last line drops `@explore-std`'s picking stubs, which the group
  replaces: `//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick` (and the story writes its `STEP`:
  `body_sys`, `body_sel`). The group also brings the story's `pickSig` (`bodySig`: a headset's still ray over a still body
  is not tested again); a story with a `pickSig` of its own drops it (`-bodySig`) and calls `bodyOf().sig(out)` there.

Make it yours: your organs and what each does, the system and the organ the chapters show, the spot, the words, more
chapters. An organ the table lacks is not a line yet: it is a row of `BODYK.ORGANS` and a model of `ORGANK` (a change to
the shared parts, `tools/engine/SPEC.md`). A set beside the body places itself at its anchors, `anchorOf('body', 'sel')`
or `anchorOf('body', 'heart')`.

The set harness draws it alone: `node tools/engine/shot.mjs <key> body --p body_a:1,body_org:12,body_names:1 --cam torso`
(with `--p body_a:1,body_org:12,body_sel:3,body_focus:1 --cam organ` for the heart brought out; `body_a` rests at 0 in the
template). Pictures of the story come from `node tools/packages/check.mjs packages/<key> --load --shots <dir>`. Counted
headless, the scan is one draw of 52,394 points and the organs one or two (solid and ghosts, 26,620 triangles each for
the twelve), the organ brought out one more; what a frame costs on a Quest 3, the tab and the pick in a worn headset stay
untested until someone measures and wears one (section 7; `tools/packages/DRAWING.md`, "The body and its organs").

## 19. A zoom story

One zoom across scales as the scene (the build prints the lowest `needs`; every part and option in
`tools/engine/SPEC.md`, "The zoom across scales"). From the whole Earth to a person
standing at a place, into one of the person's organs to a cell, into the cell to a crowd of proteins and to one protein at
its true size, with a scale bar always on screen (a round length, kilometres to nanometres, drawn in the scene, so a
headset shows it too). One value moves it all, the size of the view, and every moment of it is seekable. Shared parts any
story takes now; All the way in (`dive`) and One thread (`zoom`) keep their own.

**The zoom template** (`tools/packages/template-zoom/`: five levels as one set, its Zoom tab in explore mode).
`node tools/packages/new.mjs <key> --zoom --build` starts one (Start here; `--set <name>` names the set, `zoom` unsaid,
never a level's name: `earth`, `body`, `cell`, `prot` and `mol` are refused); it copies the crowd's four structure files
from `packages/ppicell/models/` into the package's `models/`. By hand: copy it instead of the template in section 2, step
2, copy those files, and go on as there, `"needs"` the build's floor. Built, it is a working story of five chapters (82 s):
the whole Earth, then down to the place (the view from 25,000 km across to 4 m over 21 s); a person standing there, the
organs coming in and the liver selected; into the liver to one of its cells (to 40 µm over 15 s), its organelles and
proteins coming in; into the cytosol to the proteins' crowd (to 100 nm over 8 s), the ubiquitins lit, and into one of them
at its true size (to 6 nm over 4 s), its look from coarse balls to each building block; then explore mode with the Zoom
tab. Its files beside the template's:

- `sets/data.js`: where the person stands, the organs, the organ the zoom goes into, the cell's proteins and the crowd's:

  ```js
  const place = { key: 'vienna', name: 'Vienna', at: [48.21, 16.37] };
  const organs = `
  liver|Liver|stores sugar, makes proteins for the blood and clears waste
  `;
  const cell = `
  ALB|Albumin|the blood's main protein, made in the liver|er:in ext
  `;
  const proteins = `
  ubq|Ubiquitin|marks proteins to be broken down|PDB 1UBQ (Vijay-Kumar et al., 1987)|0.45|UBB UBC
  `;
  const crowd = { side: 550, want: 600, seed: 23 };
  const into = 'liver';
  ```

  Each list is the one its level's part reads, written as the starters before this one say: `organs` as section 18's (each
  a key of `BODYK.ORGANS`, placed by anatomy), `cell` as section 16's (each place a documented one), `proteins` and `crowd`
  as section 17's (each protein with its structure file in `models/`; the first is the one the zoom ends on). `place` is a
  name and `[latitude, longitude]`; `into` the organ the zoom goes into, a key of `organs`. Every number the words quote is
  in `facts`, and `engine/e3_story.js` adds those it reads off the levels (each level's size in the scale bar's words, how
  many cells line up across a millimetre, the powers of ten from the Earth to the crowd). `src/test-data.mjs` reads the
  levels with the data and chains them as the story does (`tools/engine/zoomk.mjs`), checks that at most two are drawn at
  every view on a page and in a headset, that the timeline's zoom stays within the slider's ends and at a scale's pace, and
  reads the organs, the cell's proteins and the crowd as their parts read them (the crowd packed from its files).
- `sets/zoom.js`: the levels' options (`GLOBE`, `BODY`, `CELL`, `PROT`, `MOL`: here, not in an engine file, so the set
  harness draws the zoom alone), the zoom, `ZOOM = { levels, above: 0.6, below: 0.6 }`, and `SETS.zoom = K => zoomSet(K,
  ZOOM, 'zoom')`, its prep `zoomPrep(ZOOM, ms)` (each level's own prep, then its set, a step at a time in the load's
  steps, so every level is made before the story starts). A level is a set of its own and what places it:

  ```js
  { name: 'Cell', size: 2e-5, unit: 1e-5, at: YOURKEY_DATA.into, canvas: '#183a44',
    make: K => cellSet(K, CELL, 'cell') },
  ```

  `size` is what the level measures across, in metres (the Earth 12,742 km, a person 1.8 m, a cell 20 µm, the crowd 55 nm,
  one protein 4.6 nm), each at least a decade below the one before. It is a number, read before any set is made (the
  slider's ends): the one protein's is the longest side of its structure file (`models/index.json`'s `size`, in
  angstroms), so with another protein first in the data give its longest side there (your test checks the two agree; the
  words quote the side read off the file, `molLong` in `engine/e3_story.js`). The last level may not be so small that the
  slider's end is under 0.22 nm across: the scale bar's shortest length is 0.1 nm (the chain refuses it). `unit` is the metres of one of its set's own units
  (the globe's radius is the Earth's, 6,371 km; a body's unit is a metre; a cell's radius is one unit), or `s => metres`,
  worked out once the set is made (the one protein's from its file's radius, so it stands at its true size). Where it sits
  in the level before: `place: [lat, lon]` on a globe (the person, `origin: [0, -0.93, 0]` putting the feet on the
  ground), else `at`, a point of the level before or the name of one of its anchors (the cell at the body's `liver`, the
  crowd at a point of the cell's cytosol, the one protein at the crowd's middle), `origin` and `turn` if it needs them.
  `focus` is where the view goes in the level (unsaid, where the next level sits). `canvas` is the colour of the level's
  stuff (the ground, the liver's tissue, the cytosol), drawn round the view after the level has grown past it and until
  the next is whole. `in`, `out` and `outXR` are its windows (log10 of its size over the view's: when it comes in, when it
  goes on a page and in a headset; `ZOOMK.TIER` unsaid; the Earth keeps longer, `out: [1.8, 2.4]`; the crowd goes sooner
  in a headset, `outXR: [-0.1, 0.2]`, so that it and the one protein coming in are not drawn together there). `explore` sets params
  of its own set's after the set's own explore (the one protein stays shown: `{ mol_one: 1, mol_fit: 0, mol_look: 2 }`).
  `ZOOMK.chain` refuses, naming the level, when the set is made and in your `src/test-data.mjs`: a level less than a
  decade below the one before, three levels drawn at once, a gap where nothing is drawn and no canvas, `place` where the
  level before is no globe, and the rest the SPEC lists. The zoom's params: `zoom_z` (the view's size, log10 of the metres
  across it: 7.4 the whole Earth, 0.6 a person, -4.4 a cell, -8.2 one protein), `zoom_ruler` (the scale bar, 0 to 1),
  `zoom_canvas` (the canvas, 0 to 1), `zoom_glide` (explore mode's), and every level's own (`body_org`, `body_sel`,
  `cell_org`, `cell_prot`, `prot_kind`, `mol_look`, `mol_turn` ...), each as section 16, 17 or 18 says; a level's fade
  (`<level>_a`) is the zoom's to set. Its anchors: `centre`, `focus` and each level's as `<level>.<anchor>` (`earth.vienna`,
  `body.liver`, `body.sel`, `cell.nuc`, `prot.ubq`, `mol.hero`); its views `default`, `side` and `top`, about the focus.
- `engine/e1_head.js` and `engine/e2_scene.js`, the defaults extended (`//#extend`) by the levels' parts and the zoom's:
  `@body-data`, `@cell-data`, `@prot-data` and `@zoom-data` in the head; `@globe-look` with `globeSet` and `globePrep`,
  `@body`, `@cell`, `@prot -BALLD` (`@cell` has it) and `@zoom` in the scene, and `updateSets~3` in place of the default's
  `updateSets~2` (`//#extend -updateSets~2` on the first line, `//#use updateSets~3` last): its build turns and its sending
  to the card, one thing a frame, serve the zoom's hidden levels too (the zoom never sends them itself). A level of another
  kind is its parts here and a line in `levels`; the shared levels are made whole in the load's steps, and a level of your
  own that builds in slices (`SLICE`'s `idle`) takes one slice a frame while it is hidden.
- `timeline.json`: chapters as section 4, with the zoom's own events: `zoom_z` ramped from one level to the next, and
  each level's events while it is on show (`body_org` ramped to `"$n"` with `body_names`, `body_sel` jumping to
  `"$into"`, `cell_org` and `cell_prot` ramped, `prot_kind` lit, `mol_look` from 0 to 2, `mol_turn`), labels at the levels'
  anchors (`body.liver`, `mol.hero`) and the sounds. Camera speed is tied to scale: a ramp eases, so its peak is 1.5 times
  its mean, and the build warns of a ramp of `zoom_z` past half a decade a second at its peak (`ZOOMK.pace`; your test
  refuses it): from the Earth at 7.4 to a person at 0.6 takes at least 6.8 / 0.5 x 1.5 = 20.4 s (the template's 21). A
  level's events run while it is hidden too, so a seek finds it as it should be.
- `engine/e4_explore.js`: the Zoom tab, `//#use @zoom-pane` before `XDEF`, `PANES.scales = zoomRows` (the tab's key,
  `scales`, is not the set's name), and its two fields:

  ```js
  zoomZ: { first: -8.14, kind: 'num', num: { label: () => T('x.zoomZ'), min: ZOOM_RANGE[0], max: ZOOM_RANGE[1], step: 0.05, text: v => ZOOMK.words(Math.pow(10, v)) },
    ok: zoomOk.z, param: 'zoom_z' },
  zoomSel: { first: [-1, -1], kind: 'int[]', ok: zoomOk.sel, param: v => zoomSelP(v) },
  ```

  `ZOOM_RANGE = ZOOMK.range(ZOOM.levels, ZOOM)` gives the slider's ends from the sizes alone (`XDEF` is read before any
  set is made); explore mode first shows the last level a little under the view, where the story ends (-8.14,
  `ZOOMK.home`). The levels are chips (*Go to*: the view glides there at 0.6 decades a second at most, gaining speed, the
  same pace in kilometres as in nanometres), the view's size a slider whose words are the scale bar's, what is across the
  view now, and the thing selected. Pointed at, an organ, a protein of the cell or a molecule of the crowd is named at the
  tip; pressed, it is selected in `zoomSel` (`[level, thing]`, `[-1, -1]` none; `zoomSelP` gives it to that level's own
  `<level>_sel` and -1 to the others), so a shared room sees the same view and the same selection; each device glides to
  the shared view at its own frames, and nothing per device is in the state. The last line drops `@explore-std`'s `STEP`
  and its picking stubs, which the group replaces: `//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick`,
  and the story writes its `STEP` (`zoom_z`, `zoom_glide` and the levels' step params: `body_sys`, `body_sel`, `cell_iso`,
  `cell_sel`, `prot_hero`, `prot_chain`, `prot_kind`, `prot_sel`, the same four of `mol_`). The group also brings the
  story's `pickSig` (`zoomSig`: a headset's still ray over a still view is not tested again). While the view glides by
  itself the tab's own fields do not change, so two lines keep the tab up to date, at most four times a second and never a
  frame: `function exploreMore() { zoomTick(); }` (or the call in an `exploreMore` of your own) and `const sigMainXS = () =>
  zoomPanelSig();` (the headset's panel).

  The three labels' words in `text.json` (`lbl.place`, `lbl.into`, `lbl.hero`) name the data's place, organ and first
  protein in words of their own: a timeline label's `{lbl.*}` takes no values, so change them when you change `place`,
  `into` or the first protein (your test fails while one does not name what the data says). The panel's lines take theirs
  as values (`{0}`, `{1}` ...: the cell's line names the data's organ).

Make it yours: your place, the organ the zoom goes into, the cell's and the crowd's proteins, the words, the chapters'
times. A level of your own goes into `levels` with its size, unit and place: a city between the Earth and the person, a
tissue between the organ and the cell. The starter shows only the canvas from about a 50 km view to 290 m, from 23 cm to
3 mm and around 2 µm; dive fills such gaps with its region, city, park and picnic, its liver and lobule. A set beside the
zoom places itself at its anchors, `anchorOf('zoom', 'body.liver')`.

Nothing a level draws with waits for its first frame on show (after the starter's two first-use hitches on both Quest
3s: the crowd's swap to one protein linked a shader and sent a label in one frame, the body's
arrival sent the organs' seven labels in one). The zoom does it for you: every material is compiled in the load, the
other materials an object switches to with them (give an object of a level of your own its switch-to materials as
`userData.alt = [...]`, as `protSet`'s hero surface carries its dithered copy); a level about two decades of the view from
coming in has its pictures sent and anything still uncompiled compiled, one thing a frame; in a headset its labels are
made then, hidden, one a frame, and the story's timed labels on the zoom from the start. `ZOOM.warm` is that distance in
decades of the view (2 unsaid; 0 turns it off). Headless in the pretend Quest the starter now links no shader after its
first frame and sends no picture from 20 to 28 s or from 61 to 70 s (`tools/engine/SPEC.md`, "The zoom drawn", the warm);
what the two moments cost on a worn Quest 3 is the bench's to say (`bench.mjs whole <key>`). The load is where a shader
costs nothing seen: a shader compiled while the story runs is a whole link, 1 to 13 ms on a Quest, in one frame. The zoom
waits for a frame not already busy for it (at most 30 tries), well before the level shows, but a long link can still cost
a frame at 120 Hz. So make a level's materials when its set is made, not later in its update, and name the ones an object
switches to in `userData.alt`: then the load compiles them all and the warm finds nothing left to link.

The set harness draws it alone: `node tools/engine/shot.mjs <key> zoom --p zoom_z:0.6,body_org:7,body_names:1` (the
person, the scale bar at 1 m), `--p zoom_z:-4.6,cell_org:10,cell_prot:1` (the cell, at 10 µm). Pictures of the story come
from `node tools/packages/check.mjs packages/<key> --load --shots <dir>`. Counted headless, the zoom's own draws are two
(the canvas, 960 triangles, and the scale bar, 2), and a frame draws at most the two levels of a hand-over beside them: the
heaviest moment is the hand-over to one protein, the crowd at a 25 nm view with the protein in its middle (14 calls, about
390,000 triangles, as section 17's crowd seen from inside, which took 8.34 ms on a Quest 3 by itself); in a headset the
crowd goes sooner, so that moment is not drawn together there. Not measured on a headset: measure the stretch from 66 to
72 s on the bench (`bench.mjs whole <key>`, its GPU-busy rows) before you call your zoom done, and narrow the crowd's
`outXR` further or lower its near count if it is over. What a frame costs on a Quest 3 at each hand-over, the levels going
sooner in a worn headset, the canvas's pattern and the scale bar read there, the tab and the pick with a hand stay
untested until someone measures and wears one (section 7; `tools/packages/DRAWING.md`, "The zoom across scales").

## 20. A data story

The authors' numbers as the scene, each with its source (the build prints the lowest `needs`; every part and option in
`tools/engine/SPEC.md`, "Data and sources"). The tissue topology,
soil and CDK5 stories showed the way: a generator, run once on a laptop, reads the authors' files and writes the numbers
the story shows into `sets/data.js`; the app only looks them up, never works one out. Now that is one shared lookup,
`DATAK`, and every number it gives knows where it came from: the authors' own, worked out offline, read off a
figure (and by how many people), our own reading, or made up. A Sources tab lists the sources and says, for any number
picked, which one it comes from. Shared parts any story takes now; topo, soil and cdk5 keep their own packs.

**The data template** (`tools/packages/template-data/`: made-up rain on a made-up island, eight gauges, twelve months,
every source labelled made up, `example: true`, the sums worked out from made-up numbers too; the tab then says made up
beside each, whatever its `how`). `node tools/packages/new.mjs <key> --data --build` starts one (Start here; `--set
<name>` names the set, `island` unsaid). By hand: copy it instead of the template in section 2, step 2, and go on as there,
`"needs"` the build's floor. Built, it is a working story of five chapters (64 s): the island and its gauges; the months,
the two gauges read off a chart lit in their colour; the year, each column the sum of its months; the sources; then
explore mode with the Sources tab. Its files beside the template's:

- `data/gen_data.mjs`, the generator: run `node packages/<key>/src/data/gen_data.mjs` after changing it or the authors'
  files (`--check` says whether `sets/data.js` is what it writes; your test runs that). It reads the numbers (the
  template makes them from a seed; yours reads the authors' files, which never go into the repository: only what it writes
  does), names the sources and packs each field:

  ```js
  const sources = [
    { id: 'log', label: 'Example gauge log', by: 'An example weather group', what: 'Monthly rain at six gauges, in millimetres, and where each gauge stands',
      where: 'A table made up for the template', kind: 'example', how: 'authors', permission: 'Made up for the template: no permission needed', example: true },
    ...
  ];
  const fields = {
    rain: packField(rain, { t: 'u16', x: [['/', 10]], d: 12, deflate: true, src: ['log', 'chart'], si: from, name: 'Monthly rain', unit: 'mm', dp: 1, items: 'gauge', cols: MONTHS }),
    ...
  };
  ```

  A source says who (`by`), what, where (a paper, a figure's number: never a path of the authors' files, nor a donor's
  id), its `kind`, `how` its numbers were got (`authors`, `computed`, `read` with `readers`, `ours`, `example`) and
  `permission`: what it is shown under, the licence or the authors' word and its date (`docs/data-and-permissions.md`).
  `packField` stores the numbers as codes of a small type (`u16` tenths of a millimetre here), checks that every one comes
  back within a millionth (`round: true` where you round on purpose: then within half a step) and refuses a code out of the
  type's range; `deflate` for a large field; `src` the source, or a list with `si` saying which one each item (or each
  value) comes from. `name`, `unit`, `dp`, `items` (the field of the items' names) and `cols` (a name a column) are
  what the Sources tab shows. A field without a `name` is looked up but not listed (the gauges' places). `facts` are the
  numbers the words quote, worked out here; `DATAK.check` refuses a pack with a fault before it is written, and
  `DATAK.advice` prints what it had better do. A source's words are cut in the headset: its `what` and `where` get
  four lines there, its `permission` and `note` four more (about 230 characters each; the page shows them whole), so
  keep each pair short. A field without `dp` shows a whole number as it is and any other to at most three decimals: give
  `dp` where the data has a fixed number of decimals. Drop `example: true` from every source of yours: it is for made-up
  numbers only, and the tab says made up wherever it is.
- A large pack: the lookup opens it when the story file runs, before the loading card, and decodes its plain fields there
  in one go. Deflate a large field (`deflate: true`; it is read after `LOOK.ready`), or open the pack in a load step of
  your own; `DATAK.advice` names a plain field of more than 200 KB of base64. The set that draws a deflated field waits
  for it in its `prep` (`LOOK.done`), as the island does.
- `sets/data.js`: what the generator writes, `<KEY>_DATA`; never edited by hand.
- `sets/island.js`: the set draws the numbers (a column a gauge, in the colour of how its rain was got) and gives each a
  spot, `dataSpots(set, 'island', n)`, `put(k, 'rain', i, month, x, y, z, r)` where the number is drawn, so a ray names
  the number it meets. Its params: `island_grow`, `island_month`, `island_year` (the yearly sums instead), `island_src`
  (the colours of the sources) and `island_sel` (the gauge selected); its anchors `wet`, `read`, `sel` and `g0` ...;
  while the month eases a column is a blend of two months, and its spots name the nearer one;
  its prep waits for the lookup (`LOOK.done`: a deflated field is read before the first frame).
- `engine/e1_head.js` and `engine/e2_scene.js`, the defaults extended (`//#extend`) by `@data-data` and `@data`.
- `engine/e3_story.js`: `const LOOK = DATAK.open(<KEY>_DATA);`, and the words quote `FACTS` and the lookup:
  `LOOK.text('rain', i, j)` is the number with its unit, `LOOK.sourceOf('rain', i, j).label` where it comes from.
- `engine/e4_explore.js`: the Sources tab, `//#use @data-pane` before `XDEF`, `PANES.sources = dataRows`, and the
  fields it reads:

  ```js
  dataField: { first: '', kind: 'str', ok: dataOk.field },
  dataIx: { first: -1, kind: 'int', ok: dataOk.item, param: 'island_sel' },
  dataCol: { first: -1, kind: 'int', ok: dataOk.col },
  dataSrc: { first: '', kind: 'str', ok: dataOk.source },
  ```

  The tab shows the number picked (its value in the colour of how it was got, on the page and in the headset alike, what
  it is, its source), else the field picked, the fields as chips, the sources as a list (every one on a page, four in a
  headset, the one picked brought to the top there) and the source picked (what, where, how, what it is shown under). It
  says so while a deflated field is still read, and draws itself again once it is; a field that could not be read is said
  above the rest. Pointed at, a number is named at the tip with its source; pressed, it is
  picked (`pickWith~7` ...: `//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick`, the story's `STEP` its
  selection param). `() => [...dataRows(), ...]` adds rows of your own.

Make it yours: the generator reading your authors' files, your sources with their permission, your fields, the set
drawing them, the words. `src/test-data.mjs` runs `DATAK.check` and the generator's `--check`, reads every field with
its sources, checks every number shown has one and looks each quoted number up again: add a check for each number your
words quote. Pictures of the story come from `node tools/packages/check.mjs packages/<key> --load --shots <dir>`. The
Sources tab with a hand, the pick of a number with a ray and the list's colours in a headset stay untested until someone
wears one (section 7).

## 21. From a working story to a finished one

The way to a story told as one film: one view that travels through one world, true to scale, with light, models and a
voice. The steps stand in the order one works in. Each says what to do, what good looks like, and what went wrong here
when others did it. What a tool or a part can do in full is told where it lives.

```
node tools/packages/new.mjs mystory --film --title "My story"           # a small film story that runs
node packages/mystory/src/build.mjs && node tools/packages/scan.mjs
node tools/story/all.mjs mystory                                        # every check of the film, some four minutes
```

What it writes is a real story of 80 seconds: from a red blood cell down to one haemoglobin and back. It passes every
check. Change it into yours bit by bit and build after each bit, so that a story runs all the time. Each place you change
has a line with `CHANGE:` (`grep -rn CHANGE: packages/mystory/src`); `src/README.md` has the files, a line each. What a
change asks of them:

| You want | Files, and nothing else |
| --- | --- |
| another sentence, a pause, a movement, a sound, a chapter | `script.mjs` |
| a number in a sentence | `{0}` in the script's line; `sets/data.js` (`FACTS`), `engine/e3_story.js` (`values`), `test-data.mjs` |
| a place the view goes to | `sets/world.js`: its name, also inside `WAY({ .. })`; then `way.names` in the script |
| a scene | `sets/<name>.js`; its name in the list of `build.mjs`; its labels in `text.json` |
| a scene taken out | the same three, then what still names its marks, stops or lines: the build refuses each, with its file and line |
| a model | `models/<name>.mjs`, run once: it writes `data/<name>.bin`; then the scene that draws it. One taken out: both files (`check.mjs` names a file that nothing draws) |
| a param of a scene | the scene, `params` and `update`; the script moves it |
| a mark on the ruler | `sets/trip.js`, and `mark.<key>` in `text.json` |
| a control in explore mode | `engine/e4_explore.js`, and its words in `text.json` |

After `script.mjs` run `node tools/story/score.mjs mystory --speak` (without the voice installed leave `--speak` out: it
guesses the lengths). After anything: the build, then the scan. Timeline, way and chapter words are written for you.

### 21.1 The idea and the brief

Fill in `src/BRIEF.md`, one page, before anything else, and send it to the person whose science it is.

- **The one sentence** is what someone tells a friend the next day. "Haemoglobin" is a topic; "one cell carries a billion
  oxygens, because it is packed with a protein that has four seats" is a sentence.
- **The running image** carries the whole story: a ferry with benches, a house with rooms, a diary. One only. Where it stops
  being true, the voice says so.
- **The pictures**, three to eight: for each, what one knows after it. A picture after which one knows nothing new goes.
- **True and illustrative** are two lists. Each shape, number and process has a source, or it stands in the second list and
  the panel's small print says so.

*What went wrong*: a chapter that was a chart: flat in a headset, and better on the poster it came from. A protein was
nearly put where it does not occur in life, because its model was at hand: check each thing's place, not only its shape.

### 21.2 The script

Write it all in `src/script.mjs` before a scene is made: the words, and under each line what moves with it
(`tools/story/README.md`, "The script"). Read it aloud. Measure it with the voice (`--speak`); `--times` says when each line comes.

- One person talks to one listener: "we" and "you", short sentences, one idea in each, a question where one would ask it
  oneself. Round numbers in the voice, the exact ones on the panel. Each chapter ends on the next one's question.
- The voice and the panel are two texts: the panel keeps the key point, the voice says it as people talk.
- 90 seconds to five minutes, some 150 words a minute; a chapter of 15 to 45 seconds, two to four spoken lines.
- Each movement hangs on the line it belongs to (`[':2', 'move', ..]`: with its second sentence), never on a second.

*Good*: with your eyes shut, somebody can follow it. *What went wrong*: a sentence was corrected on the panel and not in
the voice, and the two said different things. Story seconds typed into scenes and explore mode stayed where they were when
a sentence grew: give such a moment a name in the script (a mark); the tool refuses typed ones.

### 21.3 A rough film with plain shapes

Now the whole film, badly: every place at its true size, the whole way, the voice, the panel, and a ball or a box for each
thing. This scene works as it stands, once `NEST` is a place in `sets/world.js` and `'nest'` in the list of `build.mjs`:

```js
// sets/nest.js
SETS.nest = function (K) {
  const { THREE } = K, set = K.newSet('nest'), L = TRIP.level(set, SETS.nest.world);          // its things hang in L.g, in units of its own
  FX.of(set).gain(1, 1, 1);                                                                    // its light: key, fill, mirrored
  const egg = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), FX.solid(set, { col: '#d9c7a0', rough: .6, near: 1 }));
  L.g.add(egg);
  return Object.assign(set, {
    mood: { top: '#141a24', low: '#0a0c11', pool: '#39455c', size: 1 },                        // the dark behind: above, below, the pool of light
    params: { nest_a: 1, nest_warm: 0 },                                                       // nest_a: how much it is on show, the way's own; the rest the script moves
    update(S, t) { if (!L.put(S)) return; egg.scale.y = 1 + .2 * S.nest_warm; },               // from params and time alone, so a jump gives what playing gives
    anchors: {}, labels: [],
  });
};
SETS.nest.world = { unit: 1e-6, at: NEST, lw: [-5, -5.3, -12, -12] };                          // a unit is a micrometre; it comes as a view unit falls from 10^-5 to 10^-5.3 m
```

Play it to somebody who does not know it. Move, cut and join now: it costs minutes, and days later on.

*Good*: they can tell you the sentence of the brief. *What went wrong*: a finished place had been built for one way past
it; when the way changed, one saw holes on the side nobody had made. What still looks off after a few tweaks is thrown
out and built anew, and only a stand-in is thrown out lightly.

### 21.4 The way of the view

The world lies in metres in `sets/world.js`, each thing where it really is. The script says, line by line, what is looked
at, how many metres a *view unit* is, and the turn (`down(30, -8)`: from 30 degrees above, 8 to the side). The picture is
about 2.2 view units high. In a headset a view unit is 0.45 m and your seat 2.8 of them before what you look at; the
page's camera stands 3.6 before it, so the page never shows how near things come.

- At most 1.25 powers of ten a second, 2.4 view units a second across, 14 degrees a second of turn; half of that is
  pleasant. `node tools/story/score.mjs mystory --way` tells where it is more. A big zoom wants a long line or a silence.
- Hold still while something is explained: the same place twice, a tenth closer or turned a little, so that it lives.

*Good*: `--way` finds nothing, and the best picture has the longest line. *What went wrong*: a line got shorter, two places
of the way came to lie side by side, and the picture juddered there. The tool names it now (`it leaps`): make the two one.

### 21.5 The scenes, one by one

First the scene the film stands or falls with. Begin with its stand-in from 21.3 and set the view, the depth and the light by
it; its model (21.7) comes when those are right. A round, some ten times a scene:

```
node tools/engine/shot.mjs mystory cell --sweep globin_o2:0:4:5      # one scene alone, a param run through
node packages/mystory/src/build.mjs && node tools/packages/scan.mjs
node tools/story/shot.mjs mystory --at 9,20,33                       # in the film, on the page; then the same with --headset
```

- Depth: something near, the subject, and what is far sinks into haze (`FX.of(set).fog(from, how fast)`, in view units).
  Nothing floats that should rest. Copies differ in turn, size and tone, and stand unevenly.
- A headset sees all round, up and down: every ground goes on into the haze.
- What nobody sees is off (`mesh.visible = false`, by a param or by `L.win(..)`): a scene on show costs all of itself.
- Nothing nearer to the seat than 0.35 m, .78 view units. `near: 1` cuts a solid there; copies and beads shrink away in
  their own `move` line, as the starter's crowd does. On a page `near` counts from the camera, twice as far off on an upright
  phone, and cuts nothing there: what must open to let you see, open by the view's own width (`part`, `gone`, `hole`).
- A wide ground needs corners where one looks, or it goes dark as you come near: `FX.floor`, `F.heightfield`, or rings that
  grow finer towards the middle.

Every option of `FX.solid`, `FX.beads` and the rest, and every number in their arrays (`iA`, `iAux`, `iTint`), what it does and what
it is unstated: the tables in `tools/engine/SPEC.md`, "The light and the makers".

*What went wrong*: a crowd was cleared round the thing one looks at and not round the seat: 0.26 m from the face, and the
page showed nothing of it. A ground that ended just outside the page's picture was an island in the headset. A crowd of
copies ended in the dark behind an opening: a ground with the same grain under it, and nobody sees where.

### 21.6 Light and materials

The studio is there: a warm key from the upper left behind you, a cool rim from the right, a soft dark behind. Give each
scene its `mood`, so that chapters differ at a glance, and each thing its material: `rough`, `coat` (wet, lacquered), `thin`
(light comes through), `wrap` (soft), `grain` (each with its numbers: `tools/engine/SPEC.md`, "The light and the makers"; what a headset can
draw: `tools/packages/DRAWING.md`).

- One or two colours mean something, and nothing else has them.
- Look for what makes a picture cheap, by name: flat neon on navy; light burnt out to white; everything equally shiny;
  even spacing; balls and cylinders standing in for things; facets on a round outline; a fade like a slide.
- Solids are never see-through: they melt, open, are cut, or their light goes. Of glass, one layer before the subject.

*What went wrong*: a solid with a soft edge (`near`, `part`, a melt) is shaded even where it is hidden, and a wall of them
cost milliseconds: where nothing can come near, leave `near` out. Haze set on a wide page swallowed the picture on a phone
held sideways, where the camera stands further off: `sets/look.js` moves it back with the page, keep that line.

### 21.7 The models

A shape is made once, by a script in `src/models/`, from a formula, measured atoms or public data. `tools/forms/README.md`
says which way for which shape, and has a first model to copy (`example/models/first.mjs`):

```
node packages/mystory/src/models/shell.mjs            # writes data/shell.bin; the first time it may fetch a file
```

The scene waits for the file, `SETS.nest.prep = ms => MODELS.prep('shell', ms);` after its function, and takes a shape out
of it: `const geo = MODELS.geo('shell', 'body', 0)`, for the mesh and for the material (`FX.solid(set, { geo, .. })`; 0 is the
finest level). `finish` bakes the light in: `reach`, how far it looks for shade, `thick`, how solid the thing is, both in the model's units.

- Some 10,000 triangles for what one looks at, 1,000 for a copy near by, 250 further off; a file of 0.3 to 1.5 MB.
- Its source and licence: `README.md`, the script's `credits`, the first lines of the model file.

*What went wrong*: copies with few triangles looked like splinters until they were made softer first (`blur`). A smooth
protein came out white in its hollows, where no atom was near enough to colour it: colour it by the nearest atom, as
`models/blood.mjs` does. A bone cut off short looked like a part of a machine: a thing ends where it ends, or in the haze.

### 21.8 The hand-overs

Each scene says in `world.lw` when it comes and goes, `[a, b, c, d]`: it melts in as a view unit falls from 10^a to 10^b
metres and out from 10^c to 10^d. A zoom shows at once whether it is true, so:

1. The finer thing is there, whole, before it is seen and before the coarser one goes: its b is larger than the other's c.
2. The view goes through an opening that exists, or one that opens round you (`near`): a pore, a cut, a window in a skin.
3. Both sides agree on place, colour, light and turn at that moment. Write it down in the brief, a line for each.
4. At every width something fills the picture to its edges.

```
node tools/story/film.mjs mystory --from 20 --to 25            # every frame: report.txt, worst.jpg; then with --headset
```

*Good*: no frame of which one can say "now it changed". *What went wrong*, each more than once: a patch that appears, a
colour that jumps, the edge of a disc. One finds them in single frames, not by watching.

### 21.9 Sound, labels, the panel

- A sound every 12 to 25 seconds, for something that happens in the picture, at a gain of about .3 under a voice (its names:
  section 4, "Sound effects"). No hum, no music, no background: there were some, and they were taken out.
- A scene names two or three things, each while the voice speaks of it: `const N = TRIP.names(L, [['nest', [0, 1.2, 0], MARK.near,
  MARK.far]])`, then `anchors: N.anchors, labels: N.labels`, and `lbl.nest` in `text.json`. Beside the thing, never over it.
- Three or four lines a chapter on the panel, one of them amber (`panelSays` in `engine/e3_story.js`): the one to remember.
- Every number comes from `sets/data.js`, worked out from what its source gives; `test-data.mjs` works it out again.

*What went wrong*: a flat scene stood through the text panel in a headset. Only `shot.mjs --headset` shows it. A scene all
round you sets `panel = true` on its light (`FX.of(set)`), and leaves the panel free.

### 21.10 After each step: the tools and their numbers

| After | Run (in `tools/story/`, with `mystory`) | It must say |
| --- | --- | --- |
| words, pauses, movements | `score.mjs --speak`, `score.mjs --way` | no fault; nowhere too fast, and no leap |
| anything | the build, the scan | no refusal; read what it warns of |
| a new scene or param | `node tools/packages/check.mjs packages/mystory --load` | ok; no view of nothing, no set that is never shown |
| a picture | `shot.mjs`, also with `--headset`; `shot.mjs --phone` | no picture of nearly one colour; the rest you see |
| a hand-over | `film.mjs --from --to` | the places it names look right, frame by frame |
| something near, or all round you | `seat.mjs --every 2` (it looks finer where it is near) | nearest 0.40 m or more; under 0.35 is a fault |
| something big, many, see-through | `cost.mjs --every 2 --top 8` | under 200,000 triangles, better 140,000, and no moment that draws far more than before; its ms are a guess, `bench.mjs whole` measures them |
| a model, a loop in a scene | `opening.mjs` | ok: no turn over 160 ms, at most 90 over 15 and 24 over 30 |
| a number | `node packages/mystory/src/test-data.mjs` | all passed |
| a day's work | `all.mjs` | 9 of 9 ok; look at the places it names after `look` |

What each tells and how to read it: `tools/story/README.md`. They estimate; milliseconds are a headset's to tell.
*What went wrong*: a skin came to 0.33 m for a second, between two moments a tool had looked at: after a change to a hand-over
give `seat.mjs` its half seconds (`--at 22,22.5,23`). And no tool finds a dull picture.

### 21.11 Explore mode

The film ends, and the same world is in the viewer's hands: the way as a slider, the script's stops as chips (their words:
`ctl.<name>` in `text.json`), and one or two controls that change something the story spoke of. A control is a field of `XDEF`
with its `param` and a row in `PANES`; the page, the headset's panel and the shared room follow (section 5).

*Good*: a sentence like "do this, and look there" that shows something the film did not. *What went wrong*: a control moved
something that was not on show where one stood, so nothing happened. Say where to look, and try each control at each stop.

### 21.12 The voice

When the words have stood for some days: `node tools/voice/narrate.mjs mystory --lines` (what will be read, and how), then
without `--lines`, then `node tools/voice/check.mjs mystory`, and `len` in `story.json` as the tool says. What it says wrongly
goes into `src/say.json` (`tools/voice/README.md`). A word or a pause changed after that is a new recording; the tools say so.

### 21.13 The headset

Open it in one early, with the rough film, and again after each scene: `node relay/server.mjs --static . --watch --build
--lan` prints the address (the maintainers' bench: `docs/agents/bench.md`). Only there one finds out whether the way is
comfortable, how big a thing feels and at what height it sits; whether text and labels can be read, and what stands before
them; whether it keeps 90 pictures a second and the loading card stays calm; edges that crawl and thin lines that shimmer;
the controllers in explore mode; two people in a room. Until somebody wore it, `README.md` says "untested in a headset",
and of its sounds "unheard".

*What went wrong*: a program or a picture first used in the middle of a story halted it for a moment. The load sends
everything first, if each scene's `prep` asks for its files and a material that is only swapped in later stands in its
mesh's `userData.alt`.

### 21.14 The last pass

Pictures at full size (`shot.mjs --size 1280x720`), each beside the best real one: a micrograph, a photograph, a film. Ask
"what looks worst now?", write it at the top of the list in `BRIEF.md`, mend that, and ask again: three rounds at the least.
Then a phone, upright and sideways (`--phone`, `--size 844x390`). Then the person whose science it is, once more.

*Good*: the first line of the list is one you can live with. *What went wrong*: small pictures hid that the trees one flies
past were lumps of twenty faces. On a phone held sideways one story showed nothing but its labels for a while, and nobody
had looked.

### 21.15 Publishing

`README.md` (who made it, sources, licences, what is illustrative, what is untested), `story.json` (title, one sentence, `len`,
`authors`, `"list"` from `"hidden"` to `"experiments"`), a miniature if you like (section 2). Then sections 10 and 11, and
`node tools/packages/publish.mjs mystory "<what changed>"`. A story that loads much asks for its opening test at every push:
`src/tools.json`, `{ "opening": { "push": true } }`. A `"hidden"` story has no smoke block; `node tools/smoke-all.mjs --blocks mystory
-j 1` says how to give it one for a run.
