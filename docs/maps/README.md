# The maps

Three maps of the app, drawn by hand for the owner on 19 December 2026 and kept current here. Each is a source,
`<name>.svg`, in the one style `kit.css`, and a picture, `<name>.png`, written from it (the source needs the style and
the app's font, B612 from `fonts/`, so the picture is what a person and GitHub look at). The numbers and names on each
map are listed in `facts.json` with the file or folder that gives today's value; `node tools/docs/maps.mjs --check`
says when one has gone stale.

The maps are also on the public architecture page, `architecture.html`, inline (sharp at any width, light or dark with
the page): `node tools/docs/arch.mjs` reads each `<name>.svg`, `kit.css` (scoped there to `svg.map`), each map's caption
and `seams.json` (the table of the seams under the first map: seam, what crosses it, what refuses a breach, and the
checks' files; words only, no counts) when it writes the page. A map's caption is the last paragraph of its section
below, the one place it is written: plain words, no numbers (nothing checks a number there; the page's tool refuses one).

The folder is flat on purpose: a map's source and its picture sit side by side under one name, beside the one style and
the one list of facts, so a redraw touches files that are next to each other.

## The app and its seams

![The app and its seams](overview.png)

What it is for: the first look at how the app is built, for someone new to it. It shows which parts plug into the
shell, what crosses each seam and which check refuses a breach.

The shell sits in the middle. The studio, the extras and the stories (put together from engine parts) plug in above it;
the shared rooms, the relay and the headset bench sit below it. Each seam is labelled with what crosses it and, in cyan,
the check that refuses a breach. The pages, surface and units checks are among the cheap checks run before every push;
the contract and routes tests run only in the full suites.

## Inside the studio

![Inside the studio](studio.png)

What it is for: before working on the studio (`docs/agents/studio.md`): where a scene comes from, what it is made of,
and which test holds each seam.

How the studio works: scenes are converted on a laptop, kept by the relay and loaded from one description of every kind
of item. Each item gets its own hooks from a registry and comes alive through one pose pipeline, with sequences playing
in time. Items are shared as room keys and edited with the grip. Tests guard each of these seams.

## How a story is put together

![How a story is put together](story.png)

What it is for: before writing or changing a story (`tools/packages/AUTHORING.md`): from an author's folder to the
shell that runs it, and the two rules where story and shell meet.

How a story is put together: an author's folder stands on a shared framework. It is built and published as one
package, and devices pick it up by its fingerprint. The shell then loads it and runs it in a headset or in a shared
room. Below the flow is the seam where story and shell meet. Two checks guard it, and the shell still reads the older
stories there by a fallback.

## Keeping them current

- `node tools/docs/maps.mjs --check` (Node only, well under a second; one of the cheap checks of `node tools/checks.mjs`):
  the lint below, and every fact in `facts.json` against the tree. It fails when a probe's value is not the one the map
  prints, and when a number or a file name on a map lies in no fact's words (a new label cannot slip in unchecked; the
  allow-list there holds the few words with a digit that state no fact, each with its reason). It also fails when a
  picture was not drawn from today's svg: `--render` writes into each png a stamp (a `tEXt` chunk `maps-source`, the
  sha256 of the svg and `kit.css`), and an svg or the kit changed without a new picture turns the check red.
- `node tools/docs/maps.mjs --measure [name]` measures the maps in headless Chromium (a browser check, left out of the
  cheap run): the rules under "Rules the measure enforces".
- `node tools/docs/maps.mjs --render [name]` measures first, refuses to write the picture of a map that breaks a rule,
  then writes `<name>.png` (2560 px wide, the dark look).
- `node tools/docs/maps.mjs --measure --page architecture.html` (a browser check too) measures the maps where the page
  holds them, light and dark: the same rules, each element's computed look the same as on the map's own page (the
  page's style reaches no map, the kit's reaches each), and at 420 px wide only each map's box scrolls sideways.

A map is redrawn when `--check` says a fact is stale, or when a seam it shows changes: edit the svg (and the fact's
words and value in `facts.json`), run `--check`, then `--render`, then `node tools/docs/arch.mjs` (the page holds the maps), and commit the svg, the png,
`facts.json` and `architecture.html` together.
The tag at the top right says the release and day the map was drawn (`drawn at v395 · 20 Dec 2026`); it is not checked
against `sw.js`, since a map is redrawn when a fact changes, not at every release.

### A fact

Each entry of `facts.json` names the map, the exact words on it (the map's texts joined by one space, in the order they
are drawn), the value it prints, and a probe that reads today's value from the tree without running a test or a browser:

- `count`: the entries of a folder whose names match (`dirs`: folders only). *29 parts*: `tools/shell/index`, `^[0-9]`.
- `keys`: the keys of a JSON file that match, with or without a field. *Talk, Trackers, Camera mode, Phone AR*:
  `tools/shell/units.json`, the units with `wrapped` (with `names` and `chip: "closed"`: each name a text in a chip so
  marked).
- `read`: a regular expression in a file; `get` is `match` (its first group), `count`, `all`, `items` (the matches of a
  second pattern inside the first group) or `test`. *networks-80*: `FORMAT` in `tools/shell/shared/01-head-and-session.js`;
  *12 older*: the items of `INFO_TODO` in `tools/packages/check.mjs`; the 13 kinds: the names in
  `tools/studio/engine/records.js`.
- `exists`: a file or folder (a file name on a map); with `dir: true` it must be a folder (a folder on a map,
  *packages/<key>/*: the folder itself, not one file in it).
- `cheap`: the cheap rows of `tools/lib/manifest.mjs` (those `node tools/checks.mjs` runs without `--all`).
- `saidIn`: a count only running a test would give (*records test · 2,059*) must stand in that test's row of
  `docs/agents/testing.md`; a new count there turns the map red until it is redrawn. So the map is checked against the
  row, not the test: a row left stale leaves both stale (the tests print no count a probe could read).
- `minus`: one probe less another (*20 say what they are themselves*: the packages less `INFO_TODO`).

## Drawing a map

### What a map is

One file `<name>.svg` holding exactly one `<svg class="map" viewBox="0 0 1280 800" role="img" aria-label="...">`,
hand-written, native shapes and `<text>` only. It starts as the others start: the `<defs>` with the arrowhead marker
`ah` and the dot pattern `dots`, the `bg` rect, the dots rect, the title (`h`, baseline y 62), the subtitle (`sub`,
y 88) and the tag at the right (`tag`, x 1240, text-anchor end). The drawing itself lives between y 120 and y 768, x 40
to x 1240.

No `<style>`, `<script>`, `<foreignObject>`, `<image>`, no `transform`, no colours written by hand (every colour comes
from a class), no font sizes written by hand (every size comes from a class), no ids but the kit's `ah` and `dots`.
`--check` refuses each of these, and any class `kit.css` does not define. Never restate the style in a map; change
`kit.css` only for every map at once.

### The pieces

- **Panel**: `<rect class="panel" rx="10">` with a stripe on its top edge, `<path class="stripe s-ROLE" d="M x+12 y
  H x+w-12"/>`. Roles and their stripe colours: `s-shell` cyan, `s-story` violet, `s-studio` amber, `s-room` green,
  `s-relay` rose, `s-engine` blue, `s-tools` slate. A panel's title is `pt` (17 px bold) at x+18, y+32; body lines are
  `t` (14 px) 20 px apart; small print is `s` (12.5 px, muted) and file names `mono` (12 px; B612 like the rest, since
  `fonts/` holds no monospace and a system one would make the pictures differ from machine to machine).
- **Chip**: `<rect class="chip" rx="6">` inside a panel, at least 12 px from the panel's edges; one line (height 36,
  text baseline y+23) or two (height 52: `t` at y+22, `s` at y+40). `chip closed` (accent frame) marks a part that is
  closed off or done; `chip open` (dashed) a part not yet closed; `chip warn` (amber) something to watch. Use these three
  only where the map means it, and explain them in a small legend panel if you use them.
- **Arrow**: `<line class="arrow">` or `<polyline class="arrow">`, level or upright pieces only,
  `marker-end="url(#ah)"` (and `marker-start` for both ways), ending 2 px short of the panel it points at. `arrow dash`
  for something that happens at build time or seldom. Arrows run in the gaps between panels, never through a panel or
  a text.
- **An arrow's label** sits on a pill drawn after the arrow, so the line passes behind it: `<rect class="pill"
  height="22" rx="11">` with `<text class="lbl" text-anchor="middle">` at the pill's centre x and y+16. The name of
  the check that guards a seam is a second pill, `pill g` with `guard` text. A pill is at least 12 px wider than its text
  and lies wholly in a gap: it never touches a panel.
- **Legend**: a small panel (`s-tools`) with the two or three encodings the map uses.

### Rules the measure enforces

`--measure` loads the map with the app's own font and measures it until it prints clean: every text lies inside the
smallest panel, chip or pill around it with 10 px to spare at each side (6 px in a pill); only the title, subtitle and
tag may stand free; no two texts touch; chips lie inside their panel; pills touch no panel; panels and chips do not
overlap; no arrow runs through a panel or a text; nothing comes nearer than 24 px to the picture's edge.

Then `--render` writes the picture. Look at it once: is the reading order plain, are the gaps even, does anything
crowd? Fix, measure again, render again. Two looks at most.

### What makes a map good

- It shows a mechanism: what flows, who asks whom, what is made from what. A box that only names a thing earns no place.
- Every arrow says what crosses it, in two or three words.
- Eight to twelve panels at most, about seventy texts at most; white space is part of the drawing. Align to an 8 px
  grid; equal gaps between like things; one reading direction (left to right for a flow, top to bottom for layers).
- Plain British English, the words a person would use; a code name only as small print under the plain words.
- Numbers only where they are true today, each with its fact in `facts.json`.
