# A data story package's sources (the data template)

The template for a story whose numbers are the authors' and whose every number says where it comes from (S5, 9 December
2026): `tools/packages/template/` with its data made a pack that a generator writes and the story looks up, each number
with its source, and a standard Sources tab (`tools/engine/SPEC.md`, "Data and sources (S5)"). No science is worked out
in the app: the numbers are looked up, as the tissue topology, soil and brain kinase stories look theirs up (those three
keep their own lookups). Everything the template's `README.md` says holds here (starting, the defaults, the rules, the
timeline as data); this folder differs in these files:

- `data/gen_data.mjs` (in a package `src/data/gen_data.mjs`): the generator, run in Node. It reads the numbers, packs each
  field (`tools/engine/datak.mjs`'s `packField`: codes of a type and how to make them numbers again, deflated where large),
  names each field's sources and writes `sets/data.js`; `--check` says whether that file is current. The template's numbers
  are made up from a seed: rain at eight gauges on a made-up island, twelve months each, six gauges from a log (standing
  in for the authors' own numbers, and said to be made up), two read off a chart by two readers, and each gauge's yearly sum worked out by the generator. A
  story of yours reads the authors' files here instead (they never go into the repository: only what this writes does).
- `sets/data.js`: the pack, `YOURKEY_DATA` (`new.mjs` names it after the key): `about`, `sources` (each record: id, label,
  by, what, where, kind, how it was got, readers, permission, note, example), `fields` (`gauge` the names, `place` where
  each stands, `rain` a gauge's twelve months, deflated, its sources by gauge, and `year` the sums) and `facts` (counts,
  the wettest gauge and its wettest month: worked out by the generator). Never edited by hand.
- `sets/island.js`: the island as a set, a column a gauge as tall as its rain in a month or the year, coloured by how its
  number was got, each column's number pickable (`dataSpots`: `set.datav`). Its params, all seekable: `island_grow`,
  `island_month` (0 to 11, easing between months), `island_year` (0 a month, 1 the year), `island_src` (the colours of
  the sources) and `island_sel` (a gauge selected, -1 none; a step param). Its anchors: `centre`, `wet`, `read`, `sel` and
  `g0` ... `g7`; its views `default` and `close`. It waits for the deflated field (`SETS.island.prep = () => LOOK.done`).
- `engine/e1_head.js` and `engine/e2_scene.js`: the defaults extended (`//#extend`) by the data's parts (`@data-data`:
  `DATAK`, in the head; `@data`: `dataSpots`, in the scene).
- `timeline.json`: five chapters (64 s): the columns rising; the months going by, coloured by source; the year; the
  sources, the wettest gauge selected; and explore mode; and the narration's timing (the story's own clock, `[[0, 0], [64,
  64]]`, until `node tools/voice/narrate.mjs <key>` writes a voice's).
- `text.json` (T1): the story's words by key, English only; a number looked up is filled in with its unit and its source's
  label (`{2}`, `{3}`); the Sources tab's own rows are the engine's words, the sources' and the fields' the data's.
- `engine/e3_story.js`: `LOOK = DATAK.open(YOURKEY_DATA)`, the story's lookup, which the set, the words and the Sources
  tab read; `FACTS` (the generator's); `said(k, i, j)` and `from(k, i, j)` (a number and its source's label, as the panel
  quotes them); `storyVals()` (`wet`, `last`) and `NARROW`.
- `engine/e4_explore.js`: the Sources tab (`//#use @data-pane`, before `XDEF`; `PANES.sources` is `dataRows`): the number
  picked and where it comes from, the fields, the sources and the source picked; the fields of `XDEF` (`dataField`,
  `dataIx`, `dataCol`, `dataSrc`, and the scene's `month` slider and `year` switch, each driving its param), so a shared
  room sees the same; a column named by pointing and picked by pressing (`pickWith~7` ... `choosePick~7`); `STEP` holds the
  step param; the last line drops `@explore-std`'s `STEP` and its four pick stubs, which the group replaces.
- `src/test-data.mjs` (written by `new.mjs`): the pack checked (`DATAK.check`), the generator current, every number shown
  with its source, the generator's facts agreeing with the numbers looked up.

Start one with `node tools/packages/new.mjs <key> --data --build` (`--set <name>` names the set, `island` when unsaid;
`tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`. By hand: copy it
as the template (`tools/packages/AUTHORING.md`, section 2, with `template-data` for `template`, its `data/` as `src/data/`),
give `story.json` `"needs"` the build's floor (the data parts' release: the build prints the lowest), build, scan and
check. `tools/packages/AUTHORING.md`, section 20, "A data story", says what to change first: the generator's reading and
its sources, then the set.
