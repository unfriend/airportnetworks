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
| a word the voice says, or a pause | `score.mjs <key> --speak`, the story's build, `tools/packages/scan.mjs`; when the words stand, `tools/voice/narrate.mjs <key>` |
| a movement, a sound, a mark, a word of the panel | `score.mjs <key>`, the build, the scan |
| the way of the view | `score.mjs <key> --way`, the build, then `film.mjs` round that moment |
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

## The script

A story is a script first: spoken lines, and everything that moves hangs on them. It is one file, `src/script.mjs`, and
`score.mjs` writes from it what the build reads: `src/timeline.json`, the chapters and lines in `src/text.json`, and,
where the view goes one long way, `src/sets/way.js`. Never edit those by hand. Make one sentence longer, and everything
after it moves along: nothing else needs an edit.

```
node tools/story/score.mjs <key>              writes the files the script says
node tools/story/score.mjs <key> --speak      first measures each spoken line that is new or changed with the voice
node tools/story/score.mjs <key> --times      when each line and each mark begins: story seconds, the recording's
node tools/story/score.mjs <key> --way        where the view goes too fast, turns too fast or leaps
node tools/story/score.mjs [<key>] --check    writes nothing; exit 1 when a file is not what the script says
node tools/story/score.mjs <key> --import     writes a script from a timeline.json and a text.json made by hand
```

A whole script, of two chapters:

```js
export default {
  sound: 'pond.stone',                                   // where a sound is, if its line does not say
  start: { pond_day: .1 },                               // what a param is before anything moves it (0 if not said)
  chapters: [
    {
      key: 'pond', name: 'The pond',
      words: `
        title @ begin+.3 = A stone falls in
        still = Early morning. <b>Nothing moves.</b>
          say = Look at this pond. It is early. Nothing moves yet.  [.8]
        ring = One stone makes <b>one ring</b>.
          say = Then a stone falls in. And a ring runs out, all the way to the edge.
      `,
      on: {
        begin: [
          [0, 'show', 'pond', 1.5],
          [0, 'view', 'pond.wide', { spin: 4, ease: 'spin' }],
        ],
        still: [
          [':2', 'move', 'pond_day', 4, 1, 'the sun comes up as he says early'],
        ],
        ring: [
          [-1, 'view', 'pond.near'],
          [.6, 'sound', 'drop', { gain: .5 }, 'the stone'],
          [.6, 'mark', 'fell', 'the water opens'],
          [':2', 'move', 'pond_ring', '>', 1, 'until he has said it'],
          [':2+.5', 'label', 'pond.edge', 3, 'the ring'],
        ],
      },
    },
    {
      key: 'sea', name: 'The sea', lead: 2,
      words: `
        same = The sea does the same.
          say = The sea does the same thing. Only the stone is the wind.
      `,
      on: {
        begin: [
          [0, 'hide', 'pond', 1],
          [.5, 'show', 'sea', 1.5],
          [0, 'view', 'sea.wide'],
        ],
        end: [[-2, 'move', 'pond_day', 2, 0, 'evening']],
      },
    },
  ],
};
```

### The words

One line of the panel, and under it what the voice says while it stands there.

- `name = words`: a line of the panel. The name is yours, short, one a line in its chapter; never `say`, `begin` or `end`.
- `say = words` under it: the voice's. Its words are its own: spoken sentences, no small print. Leave it out and the line is
  silent: it comes in .3 s after the voice has ended the line before it, or where `@` says (`title @ begin+.3`).
- `[.8]` at the end of a spoken line: so much more silence before the next one.
- `name =` with nothing, and a `say` under it: the voice goes on and the panel stays as it is.
- `//` begins a comment. HTML (`<b>`) and entities go to the panel as they are. `"  words"` in quotes keeps the spaces.

The words land in `text.json` as `ch.<chapter>`, `<chapter>.<line>` and `<chapter>.<line>.say`. Every other word there
(labels, controls, explore mode, another language) you write in that file yourself, and the tool leaves it alone.

They reach the panel in `src/engine/e3_story.js`: each line says its name, and beside it what the voice says.

```js
const said = k => ` data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say')) : ''}"`;
const line = (k, tag = 'p', ...v) => `<${tag}${said(k)}>${T(k, ...v)}</${tag}>`;     // (v: the numbers for {0}, {1} in its words)
function storyHTML() {
  return {
    pond: line('pond.title', 'h1') + line('pond.still') + line('pond.ring'),
    sea: line('sea.same') + '<p data-line="sea.go" data-say=""><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>',
  };
}
```

### What moves

`on` says it line by line: under a line's name a list of `[when, kind, ...]`. `begin` and `end` are the chapter's own.

`when` is a number, seconds after the line begins (`-1`: before), or a text:

| `when` | is |
| --- | --- |
| `1.5` | 1.5 s into the line this stands under |
| `':3+.2'` | .2 s after its third sentence begins |
| `'>+.3'` | .3 s after its last word |
| `'ring+1'`, `'ring:2'`, `'ring>'` | the same of another line of the chapter |
| `'begin+1'`, `'end-1'` | after the chapter begins, before it ends |
| `'sea.same-2'` | a line of another chapter |

Hang a movement on the line it belongs to, and on the sentence if it is long: then it stays with its words. A
movement's length may be a moment too: `'>'` moves until the line has been said, `'end'` until the chapter ends.

| `kind` | what follows it |
| --- | --- |
| `move` | param, how long, to what, (a note): from where the last one left it. `{ from: 0 }` in the note's place: from there |
| `jump`, `key` | param, to what: at once |
| `view` | `'set.view'`, (`{ spin, ease, nudge }`): the camera's next named view |
| `show`, `hide` | set, how long |
| `sound` | name, (`'set.place'`), (`{ gain, dur, pitch }`), (a note) |
| `label` | `'set.place'`, how long, its words, (a class) |
| `mark` | name, (what happens then): a moment the sets need to know ("Marks", below) |
| `way`, `tempo`, `stop` | the one long way of the view ("The way of the view", below) |
| `line` | (a line's name), (how long): a panel line at a moment of its own |
| `ev` | any other event, as `timeline.json` has it, without its `t` |

What each becomes in the timeline: `tools/packages/AUTHORING.md`, section 4.

### The rhythm, and the script's other fields

`pace` holds the silences, in seconds; say only what you want otherwise: `{ lead: 1.4, after: .75, tail: 1.95, silent: .3,
early: 0, round: .5 }`. That is: before a chapter's first spoken line, between two lines, after its last one, how long a
silent line waits, how long before the voice the panel's line comes in, and to what a chapter's length is rounded up. A chapter may
have a `lead` and a `tail` of its own, and `start` values. Under .73 s between two lines the recording is slowed down there.

- `start`: what a param is as the story begins. `rest: 'set'` in it: params it does not name begin as their set has them.
- `clock: 'recording'`: every second of the script is one of the recording's, 1.1 to a story second. For two older scripts;
  leave it out in a new one. `score.mjs --times` prints both.
- Two or more people on one story: a file a chapter. `script.mjs` then reads
  `import pond from './script/pond.mjs';` ... `export default { chapters: [pond, sea] };`, and each file exports its chapter.
- It is a module, so loops and names of your own work: `...[0, 1, 2].map(i => [i * .4, 'sound', 'drop'])`.

### How long a line is

`--speak` lets the voice say each new or changed line and writes `src/voice.json`: its length and where each sentence
begins. It needs the voice (`tools/voice/README.md`, "Setup"); a line takes some seconds, once. Without it a new line's
length is guessed from its letters (.4 s off as a rule, 1.3 at most) and the tool says which ones. Guesses are good enough
to build on; measure before you time a picture to a word. The recording itself comes last: `node tools/voice/narrate.mjs
<key>`, then the build. The tool says when it no longer fits the script.

### What it tells you

A fault, and nothing is written: a line without words, two lines of one name, a moment on a line that is not there, a kind it
does not know, a moment outside the story, a mark given twice, a way that runs back. A note: a movement that begins
before the last one of the same param has ended, a start value nothing moves, a mark nobody reads. A param or a view no set
has is the build's to refuse. `--check` runs with the cheap checks (`node tools/checks.mjs scripts`) for every story that
has a script.

### Marks

A set, or explore mode, must sometimes know when something happens: when the stone lands. Never type the second: it stays
behind when the words move, and nothing says so. Give the moment a name in the script, `[.6, 'mark', 'fell', 'the water
opens']`, and read `MARK.fell` in the set. `MARK` is in `sets/way.js`: name that file in the build's list of sets, before
those that read it. Offsets are fine while they are the set's own time, `MARK.fell + 1.6`; if the moment belongs to
another line, give it a mark of its own. The tool looks for typed seconds (`TRIP.pose(175)`, `S.trip_at > 290`, explore
mode's `at: 175`) and `--check` refuses them. A list of moments under a name of its own it cannot see.

Best of all is no mark: a param the script moves says the same thing, and works in a jump.

### The way of the view

A story may be one long shot through one world, from the field down to a molecule, with one view, the ruler's set's own,
`trip.default`, that stays still while the world goes by. The script then says the way: where in the world one is, line by line.

```js
way: { param: 'trip_at', names: 'POND, STONE, flat, down' },       // the param it runs by; what the lines below may name
...
begin: [[0, 'view', 'trip.default'], [0, 'way', 'POND', 8, 'flat']], // the one view there is; looks at POND, 8 metres to a view unit, level
ring:  [[0, 'way', 'POND', 8, 'flat'], [5, 'way', 'STONE', .02, 'down'], [1, 'tempo', 'slow'], [5, 'stop', 'stone']],
```

`way`: what is looked at, how many metres a view unit is, the turn. The first and the last are names or expressions of
places in the story's own file. Between two of them the view goes evenly by powers of ten. To hold still, say the same
place twice. `tempo` names how fast time runs from here on (`text.json`, `pace.<word>`; `''`: nothing), `stop` a place
where explore mode halts. The tool writes `sets/way.js`: `WAY`, `TEMPO`, `STOPS`, `MARK`. The story takes them so:

```js
// src/engine/e1_head.js: the parts it takes (story.json's "needs": 407)
//#use wayPath wayRuler

// src/build.mjs: sets/way.js, then sets/world.js, before the sets; the set trip among the sets, first

// src/sets/world.js: the places, in metres, and the way through them
const POND = [0, 0, 0], STONE = [.4, -.02, 0];
const TRIP = wayPath(WAY({ POND, STONE, flat: wayPath.ground(8), down: wayPath.ground(50) }), {});

// src/sets/pond.js: a set stands in that world as a level
SETS.pond = K => {
  const set = K.newSet('pond'), L = TRIP.level(set, SETS.pond.world), stone = L.win(-.5, -1);
  L.g.add(...);                                                      // hang things in L.g, in the level's own units
  return Object.assign(set, { update(S) { if (!L.put(S)) return; ... } });
};
SETS.pond.world = { unit: 1, at: POND, lw: [9, 9, -3, -4] };         // a unit is a metre; it goes as a view unit falls from 1 mm to .1 mm

// src/sets/trip.js: the way's param, and its ruler
const RULER = wayRuler(TRIP, { marks: [['pond', 12], ['person', 1.7], ['stone', .04]], tempo: TEMPO, top: 2, bot: -4 });
SETS.trip = K => { return RULER.set(K); };
SETS.trip.prep = ms => RULER.prep(ms);
SETS.trip.fit = RULER.fit;

// src/engine/e7_app.js: before the sets are laid, which of them show
function frameSets(at, S, t, dt, xr) { if (at === 'before') TRIP.drive(S); }
```

Every field of `wayPath` and `wayRuler`: `tools/engine/SPEC.md`, "The film layer".

`--way` reads the way as the story runs it and tells where it is too fast: over 1.25 powers of ten a second, 2.4 view
units a second across, 14 degrees a second of turn; and where it leaps, two places close together that say different
things. Give those lines more time, or make the two places one. What it feels like only a headset tells.

### A story that has no script yet

`score.mjs <key> --import` writes one from its `timeline.json` and `text.json`, and says whether the same timeline comes
back, event for event. It cannot know which line a movement belongs to: it takes the one being said, or in the silence
before a line that one. So read it once and hang elsewhere what belongs elsewhere. It works where the lines stand as the
voice needs them. *The future, remade* does not yet: its times follow another recording.

Their test: `node tools/story/test-score.mjs`. The files: `score.mjs` (the command), `script.mjs` (how a script is read and
laid out), `import.mjs`, `way.mjs`, `typed.mjs`.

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
- Read it: it fails over 160 ms for one turn, over 90 turns past 15 ms or 24 past 30 ms. `--steps` says in which step,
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
- Read it: the lines that say FAIL, then the sheets. The opening runs last and alone, since it is a timing.

`lib.mjs` (what they know of a story), `page.mjs` (the story's page and the headset's seat) and `count.mjs` (the prices)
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
| `cost.prices` | ms a layer of the story's own materials by name, as a headset measured them (`{ "planet-ground": 5 }`) |
| `cost.most` | the ms a moment may take, where the story agreed to another limit than 9.4: then `cost` fails over it |
| `cost.why` | who agreed to it and why (needed with `cost.most`) |
| `seat.not` | what the seat tool takes for a surface and is none: `[{ "name", "why" }]`, a material's or a drawing's name |
| `seat.agreed` | a stretch that comes nearer than 0.35 m on purpose: `[{ "from", "to", "least", "why" }]`, story seconds and metres |
| `opening.push` | `true`: the push tier runs the story's opening test whenever a push reaches it |
| `opening.most` | the longest turn it may have, ms, where 160 is not its limit |
| `opening.over15` | how many turns may take over 15 ms, where 90 is not its limit |
| `opening.over30` | how many over 30 ms, where 24 is not |
| `opening.parts` | functions of its own that `--parts` should name (`["PLANET.prep"]`) |
| `gate.sets` | files of its `src/sets/` that its `look.js` reads, which then travel with a gate's job (`["away"]`) |

## What it takes to be right

- The prices of beads and threads were fitted to one run of the gate on a headset (23 December 2026). Two shortcuts of
  the counting are in them, told in `count.mjs`; both go only together with a new run.
- The seat is one place: your head where it was as the scene was placed, 1.35 m over the floor. Standing up, leaning in
  and walking about are not looked at.
- A tool runs in software graphics. Nothing here says how a story feels, sounds or runs: that stays untested until a
  headset has shown it.
