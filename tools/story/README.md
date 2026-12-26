# The story tools

What a built story looks like, what it costs and how near it comes, without a headset: one set of tools for every
story. A story needs to declare nothing: its name, its length, its chapters and its scenes come from its `story.json`,
its `src/timeline.json` and the running story itself. They look at the built story, so build it first
(`node packages/<key>/src/build.mjs`). Pictures go to `packages/<key>/src/shots/`, which git ignores, unless `--out`
says otherwise. `--help` lists every flag. Playwright is found by itself.

What they say is an estimate. Milliseconds, comfort and how a thing looks up close are a headset's to tell
(`docs/agents/bench.md`), and the cheapest check of a set alone is still `node tools/engine/shot.mjs <key> <set>`.

## Which one after which change

| You changed | Run |
| --- | --- |
| one set's look | `node tools/engine/shot.mjs <key> <set>` (seconds; `--sweep` runs a param through, in the film layer's light) |
| a picture of the story, the camera, a hand-over | `shot.mjs`, then `film.mjs` round that moment |
| something big, near, see-through or with many threads | `cost.mjs`, `seat.mjs` |
| how things load: a model file, a set's prep, a loop in a set | `opening.mjs` |
| the film layer's materials | `gate.mjs`, and then a headset |
| all of it, before a push | `all.mjs` |

Two tools look for faults over time, and they see different things. `node tools/packages/check.mjs packages/<key>
--load` (its half `tools/packages/look.mjs`) runs the whole story in seconds, drawing next to nothing: where the camera
is and what is on show, so it finds views that leap, views of nothing, a black picture, a set that remembers. Run it
after every change to the timeline or the camera. `film.mjs` draws every frame of a stretch and compares the pictures:
it finds a pop or a flicker in what you see, which no pose shows (a wall that comes in at once, a shimmer, a sort order
that flips). Run it where you changed a picture, and once round every hand-over when a chapter is new.

## The tools

**shot.mjs** `<key> [--at 30,95] [--headset | --ar] [--six] [--explore <set> --ctl k=v]`

- Tells: what the story looks like at its story seconds, on the page or from the headset's seat, one picture each and a
  contact sheet, with draws and triangles. With no `--at`: the story's own moments, else each chapter's middle.
- Run it: after any change you can see. Some 15 s for two moments of a film story.
- Read it: `--headset` is an eye at the seat, 84 degrees tall, with the panel and the labels where they hang, `--ar` the
  same over a drawn room, `--six` looks all ways round. Your head is 1.35 m over the floor. No lens, no edges of a glass.

**film.mjs** `<key> [--from 60 --to 75] [--headset | --ar] [--mp4 <file>]`

- Tells: every frame of a stretch, none played, so two runs give the same film: where the picture pops or flickers
  (`report.txt`, `worst.jpg`). With no stretch: a second and a half round the beginning of every chapter.
- Run it: after a change to a hand-over, a fade, a sort order or anything that shimmers. About a minute with no stretch.
- Read it: a place it names is a place to look at, not a fault. A camera that moves fast is named too.

**cost.mjs** `<key> [--at 30,95 | --every 4] [--top 12] [--whose]`

- Tells: about how many milliseconds an eye of a Quest 3 takes over each moment, and what takes them: solid, glass,
  threads, beads, glow, in layers over the whole eye. `--whose` names the triangles.
- Run it: `--every 4` before a story first goes to a headset, `--at` after a change to one scene.
- Read it: the order of the moments is worth more than the numbers. 11.1 ms is a frame at 90 Hz, 9.4 ms is 85 % of it.
  A material nobody has measured counts as `other`, and the last lines name it: then the numbers are a guess.

**seat.mjs** `<key> [--at 30,95 | --every 4] [--near .6]`

- Tells: the nearest surface to your face at each moment, which way it is and whose, all six ways round.
- Run it: after a change to the camera, to a set's size or place, or to anything you sit among.
- Read it: under 0.35 m is a fault (`docs/agents/stories.md`, "A free head") and it exits 1, unless the story agreed to
  it. Dots, lines and labels are not counted. A lone pixel is told and is no fault.

**opening.mjs** `<key> [--steps] [--parts] [--top 20]`

- Tells: how the story opens in a pretend headset on a processor slowed six times: the longest turns of its load, those
  over 15 and over 30 ms, and whether a twin's work was refused.
- Run it: after a change to what a story loads or builds. The push tier runs it for a story that asks (`opening.push`).
- Read it: the limits are 160 ms for one turn, 90 turns past 15 ms and 30 past 30 ms. An opening over one is followed by a
  second in a fresh browser, and only what both break fails; the last line says when it took two. `--steps` says in which step,
  `--parts` what ran in it. A story whose load is not cut into turns is told its numbers and held to nothing.

**gate.mjs** `<key> plan <out.json> | read <record.json> | count`

- Tells: what the film layer's materials cost on a headset, drawn alone over the example package. `plan` writes a job
  for the bench, `read` reads its record, `count` counts the same scenes here, beside what a headset once took.
- Run it: after a change to the film layer's light or to a story's `sets/look.js`, when a headset is free.
- Read it: `count` and the headset's column should stay within some 0.4 ms of each other (`netnear` is 1.5 too dear).
  Where they part, the prices in `count.mjs` are behind.

**all.mjs** `<key> [--every 6] [--only shot,seat] [-j 2]`

- Tells: everything above that needs no headset, and whether the built `main.js` is what its sources build; one line
  each, one exit code, each tool's whole word in a file.
- Run it: before a push of a story you worked on. Two to four minutes for a film story.
- Read it: the lines that say FAIL, then the sheets. The opening runs last and alone, since it is a timing. A tool that says
  nothing, stops short of its last line, or falls silent for five minutes (the opening ten; `--patience`) has failed too.

`lib.mjs` (what they know of a story), `page.mjs` (the story's page and the headset's seat), `count.mjs` (the prices),
`near.mjs` (what is nearest) and `part.mjs` (a tool run by `all.mjs`)
are shared; a tool of one story's own can stand on them too, as `packages/exposome3d/src/panel.mjs` does. Their test:
`node tools/story/test-story-tools.mjs`, with `--browser [key]` by hand after a change to a tool. `tools/engine/slices.mjs`
cuts a story's sets into small pieces as it is built (`build({ .., slices: true })`): not a tool to run.

## tools.json

What is special to a story, in `packages/<key>/src/tools.json`. Leave it out as long as nothing is. A field that stands
nowhere below is refused, so a slip of the pen is not read as "nothing to say".

| Field | What it holds |
| --- | --- |
| `about` | a sentence for whoever reads the file |
| `at` | story seconds worth looking at, for `shot`, `cost` and `seat` (none: each chapter's middle) |
| `cost.prices` | ms a layer of the story's own materials by name, as a headset measured them (`{ "planet-ground": 5 }`); `other` is no material and is refused |
| `cost.most` | the ms a moment may take, where the story agreed to another limit than 9.4: then `cost` fails over it |
| `cost.why` | who agreed to it and why (needed with `cost.most`) |
| `seat.not` | what the seat tool takes for a surface and is none: `[{ "name", "why" }]`, a material's or a drawing's own name, never a type such as `ShaderMaterial`; the tool says how many drawings each one left out, and which name fits nothing any more |
| `seat.agreed` | a stretch that comes nearer than 0.35 m on purpose: `[{ "from", "to", "least", "why" }]`, story seconds and metres |
| `opening.push` | `true`: the push tier runs the story's opening test whenever a push reaches it |
| `opening.most` | the longest turn it may have, ms, where 160 is not its limit |
| `opening.over15` | how many turns may take over 15 ms, where 90 is not its limit |
| `opening.over30` | how many over 30 ms, where 30 is not |
| `opening.parts` | functions of its own that `--parts` should name (`["PLANET.prep"]`) |
| `gate.sets` | files of its `src/sets/` that its `look.js` reads, which then travel with a gate's job (`["away"]`) |

## What it takes to be right

- The prices of beads and threads were fitted to one run of the gate on a headset (23 December 2026). Two shortcuts of
  the counting are in them, told in `count.mjs`; both go only together with a new run.
- The seat is one place: your head where it was as the scene was placed, 1.35 m over the floor. Standing up, leaning in
  and walking about are not looked at.
- A tool runs in software graphics. Nothing here says how a story feels, sounds or runs: that stays untested until a
  headset has shown it.
