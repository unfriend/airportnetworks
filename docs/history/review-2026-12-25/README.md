# The newest stories: how independent they are, and how to make the next one

Read-only review of branch `dev`, 25 December 2026.

- **Commit reviewed:** `f374df7ad313a16070bb6d235082d190ea88590c`. It was still the tip of `dev` when the review ended. Nothing was changed, committed or pushed; every experiment ran in scratch clones.
- **The 17 stories** (list "experiments", not "earlier"): airports3d, cdk5live, dive3, endo3d, exposome3d, future, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, ppicell3d, qubits3d, soil3d, topo3d.
- **Marks:** *verified* = run or traced in the code. *agent-run* = run by one of the four sub-agents, not repeated by me. *read only* = read, not run.
- **Two names used below.** The *film stories* are the six with the full camera lens, light and paced loading: soil3d, infection, muscle, future, exposome3d, ovary3d. The *sculpted stories* are the ten with a copied sculpting kit (`src/models/kit.py`: Python that turns formulas and Protein Data Bank entries into meshes with baked light): cdk5live, endo3d, exposome3d, micro3d, mutation3d, pass3d, pet3d, ppicell3d, qubits3d, topo3d. exposome3d is in both groups, and the only one whose model scripts run Blender (its table light, tree and tablets). Until 26 December this report wrongly called the ten "Blender stories".

---

## 1. The three answers

### Modularity: independent when running, not when maintained

Each story runs alone. None loads another story's files, and the shell names none of them. soil3d went out without a shell release. A story can be removed with only generated tables and two hand-written test lists to update.

Behind that sits **a second engine that lives only as copies**. Lens, light, model reader, paced loader and frame drawing are pasted into 6 to 16 stories. In those files 9,225 of 13,447 code lines (69 %) are repeats, and nothing tracks them. Fixes already fail to travel: a loader fix made in soil3d and exposome3d never reached infection, future and muscle, and all three fail the same smoke step today.

### New stories: easy at starter level, no path to the newest level

Following only the guides, an agent made a correct small story in 26 minutes, with one build error, one check error and three look-ups in engine sources. It never had to open another story.

The guides stop there. They do not mention the lens, the unbroken shot, model building, the film and cost checks or the opening test. soil3d and infection were not started from a starter: 0.3 % and 0.2 % of their lines come from one, while 37 % and 30 % are identical to other stories. **Today an author has to copy a finished film story.**

There is also a gate problem. The push check on GitHub grows with every story and has nearly used up its 15 minutes.

### Story tools: about seven should be shared, and the biggest gap is timing

The film stories each carry the same picture, film, cost, seat and opening tools, so those should become one set that takes a story key. Three stories each wrote their own tool for tying every movement to a spoken line, so that is the most useful one to build properly. What is missing: checks that notice a black picture, a leaping camera, a misspelt view, or a sentence that no longer matches its recording.

---

## 2. The path to a new story: today and recommended

| Step | Today | Recommended | Change |
|---|---|---|---|
| 1. Idea and storyboard | Not covered; infection and soil3d wrote their own brief | A one-page brief template in the starter | 10 |
| 2. Start | `new.mjs` for a simple story (0.1 s, works well). For film level: copy a finished story (infection's first commit was 7,031 copied lines) | `new.mjs --shot`: a small film story that already runs on the shared parts | 10 |
| 3. Script and timing | `timeline.json` by hand, or one of three home-made tools | One score file: words, pauses, movements by line; the tool writes the timeline | 8 |
| 4. Camera | One path across all scenes is not covered; the starter's zoom has fixed levels | Camera points tied to lines in the same score file, with a speed and leap check | 8 |
| 5. Lens and light | Copied: about 420 lines of lens, 650 to 730 of light | Two shared engine parts, switched on in one line | 4, 5 |
| 6. Models and textures | Copied helpers; setup described in single stories | One shared model kit, one setup file, one guide page | 9 |
| 7. Voice and subtitles | Covered by the guide | Keep; add a check that the recording matches the words | 7 |
| 8. Look at it | Single pictures covered; contact sheets, flicker, nearness and cost are not | `node tools/story/<tool> <key>` | 6 |
| 9. Explore and rooms | Covered | Keep | – |
| 10. Check | `check.mjs --load`: honest about playing, blind to several faults | The same command sees more | 7 |
| 11. Publish | The guide's path ends in a red push check: the engine's own tests must be edited by hand, and a hidden story is refused | Publish with no file touched outside the story | 1, 2 |

---

## 3. What to change, in order

Size: **S** about 0.3 to 0.5 million agent tokens, **M** 1 to 1.5, **L** 3 to 4, for building, one review and one round of fixes. The basis is the last review's own records (about 1.34 million for one middle-sized row). Earlier estimates here ran two to three times too low, so treat these as the low end.

| # | What | Why | Size | Risk | Needs |
|---|---|---|---|---|---|
| 1 | **Keep the push check inside its time** | It already fails on a slow run, and every story adds to it | M | low | – |
| 2 | **Let a new story through without editing shared files** | The guide's path ends in a red check | S | low | – |
| 3 | **Carry over the fixes that did not travel** | Three stories are red now; two tools give wrong or no answers | S | low | – |
| 4 | **Three small openings in the engine's frame and start** | 16 stories hold a private copy for 1 to 8 changed lines | M | medium | – |
| 5 | **One shared film layer: loader, model reader, lens, light** | The largest copied block, already drifting | L | medium to high | 4 |
| 6 | **One set of story tools** | Same tools in 5 or 6 stories, with different faults | M | low | easier after 5 |
| 7 | **A load check that sees more** | 10 of 12 planted faults passed it | M | low | – |
| 8 | **One tool from script to timeline and camera** | Three stories wrote three | M | medium | – |
| 9 | **One model kit with a written setup** | 15 copies; the setup is not reproducible from the repository | M | low | – |
| 10 | **A film starter and a guide chapter** | Closes the gap between starter and finished level | M | low | 5, 6, 8 (9 helps) |

### 1. Keep the push check inside its time

- **Evidence (verified, GitHub's own logs):** one part, the contract check, opens every story in a browser (`tools/spec/contract.mjs:223`).

  | When | Stories | Contract check | Whole check |
  |---|---:|---:|---:|
  | 22 Dec | 37 | 101 s | 369 s |
  | 23 Dec | 38 | 115 s | 379 s |
  | 24 Dec, 14:37 | 50 | 297 s | 589 s |
  | 25 Dec, `f374df7` | 53 | 396 s | 796 s |
  | 25 Dec, `2427fe1e` (a slower run) | 53 | 577 s | stopped at 900 s |

  Its limits are 600 s for that part (`tools/prepush.mjs:62`) and 900 s for all. Three runs in about 15 hours were stopped there: `5871d8e5`, `3b7043f6`, `2427fe1e`. Each was red only because time ran out.
- **Also:** the last part is described as "without a browser", yet it runs the browser opening tests of soil3d, infection and exposome3d, while those of future and muscle are left out. Only the last two are named in `tools/lib/manifest.mjs:184,186`.
- **What:** open only the stories a push changed, and all of them when the engine or shell changed; run that full pass split over several machines. Treat all five opening tests alike.
- **Done when:** a push that changes one story ends in under 6 minutes on GitHub with 55 stories, and an engine change still opens every one.

**Built on 25 December** (branch `claude/pensive-albattani-fhxyj7`). A push opens the stories it reaches and says which and why (`tools/lib/touched.mjs`); anything not on a short list of files no story opens with opens every one. On GitHub the tier runs in eight shares beside each other, with one verdict still named *push tier*. Here one changed story takes 10 to 21 s in the contract where all 53 took 217. The opening tests of all five stories that have one are in the tier now; they run one at a time, and a failed one once more. **On GitHub** (run 51792060465, every story opened, the slowest case): green in 3 min 53 s, the longest share 221 s, no second try needed; the day before the review the same work took 9 min 49 s, and on 25 December one run was stopped at 15 min. A push of one story is not measured there yet.

### 2. Let a new story through without editing shared files

- **Evidence (verified):** the small story made from the guides failed the engine's own test: `FAIL each story made by new.mjs from a template … trialnet: e6_panels: numRow (extends)`. The stories allowed to extend an engine file are typed by hand in `tools/engine/test-extend.mjs:203,211`; no author's guide mentions it. 16 of the 17 stories had to be added to it by hand.
- **Evidence (agent-run, then traced):** the contract check fails a new story twice. It does not see hidden stories, though `new.mjs` writes "hidden" (`contract.mjs:334,535`; `new.mjs:199`). It also asks for `src/state-shape.json`, which only `AUTHORING.md:1196-1199` mentions.
- **Also (agent-run):** `sfx-cues.mjs` refuses a hidden story, and `pace.mjs --write` writes nothing and reports success.
- **What:** the tests work their lists out from the files. The contract check takes a story key and accepts hidden stories. `publish.mjs` writes the missing record.
- **Done when:** `new.mjs`, one added slider and `publish --dry` lead to a green push check with only `packages/<key>/` and the generated index changed.

**Built on 25 December** (the same branch). A trial story with a slider and an override of its own passed the whole tier with changes only in its folder and `packages/index.json`; five faults planted in it were each stopped. Given up for it: an override that really changes something, but that its author did not mean, is no longer caught by a list kept by hand; it shows in the story's committed record (`src/program.json`).

### 3. Carry over the fixes that did not travel

- **Loading bar (verified):** smoke blocks run on the untouched stories: infection 95 reports for 162 steps, future 134 for 218, muscle 132 for 195, all *loads in steps* FAILED. soil3d and exposome3d have the missing line (`soil3d/src/engine/e7_app.js:125`). `docs/now.md:123` lists this for infection and future as "to settle before `main`"; muscle is not named there. soil3d has a different red step of its own (`docs/now.md:122`: a first picture of 4.1 s where 4.0 is allowed; read only).
- **future's sounds (verified, twice):** the smoke block also reports "4 cues without a place".
- **ovary3d (verified):** its scenes cannot be drawn alone. `sets/models.js:29` builds the file address from the page's own address, so the tool gets "HTTP 404".
- **Single-scene pictures (verified on 2 scenes, agent-run on all):** the copied `look.mjs` fails on 11 of soil3d's 17 scenes and 3 of muscle's 9, because it removes helper code that scenes share. In ovary3d it fails on all 9, because of the address above. The engine's own `tools/engine/shot.mjs` draws nearly all of them.
- **infection's cost (agent-run, cause verified):** its tool has no price for the planet, so it says 5.4 ms where future's copy says 6.6 ms.
- **Colour guards (read only for the effect):** a guard against negative light is in four copies of `look.js` but not in future (`:92`) or ovary3d (`:102`); a second one is in future and exposome3d but not in muscle, infection, soil3d or ovary3d. Whether it ever shows is not tested.
- **Done when:** the smoke blocks of infection, future and muscle are green, and every scene of the six can be drawn alone.

**Built on 25 December** (the same branch): all seven points.

- The smoke blocks of infection, future and muscle are green; every scene of the six can be drawn alone (ovary3d 0 of 9 before, soil3d 6 of 17).
- **Loading bar, corrected:** no viewer will see a difference. The loader's loop is one task, the browser paints only between tasks, and the last word of each task was given before too. What the fix brings is the report for every piece of work that the smoke test counts.
- **Colour guards:** they do show, barely. 18 of 228 pictures changed, by 1 to 43 pixels each: wrong black or bright specks are gone (soil3d, infection, future).
- infection's cost tool knows the planet: 7.2 ms at 20 s where it said 6.1.
- Left: soil3d's own red step (one task of 4.3 s where 4.0 is allowed) belongs to the shared loader, change 5; dive3's own light curve has no guard either (read only).

### 4. Three small openings in the engine's frame and start

- **Evidence (verified):** 16 of 17 stories (all but airports3d) replace the engine's `frame` and `init` whole. Their `frame` differs from the engine's (`tools/engine/e7_app.js:418`) by 1 to 8 lines, always starting with the same two: set the light, then let the lens draw.
- **Why it matters (verified):** I changed one line of the shared `frame` in a clone and rebuilt everything. The tool listed 29 stories as reached and **said nothing about the 16 that keep their own copy**. The watcher for replaced parts covers only two engine areas, not this one (`tools/engine/hooks.mjs`).
- **What:** openings for "before drawing", "draw the picture" and "one more step while loading". Seven stories also share one film-style page card (`pageLook`, `cardFit`, `namesFit`; five of the seven are nearly line for line the same): bring it in as a second step.
- **Done when:** the nine sculpted stories outside the film group use the engine's `frame` and `init`, with unchanged pictures, and the watcher names any that do not.

**Built on 25 December** (the same branch, networks-v407; `tools/engine/SPEC.md`, "The openings in frame and init" and "The film's page card").

- **Five openings:** `frameView`, `frameSets`, `frameDraw`, `loadMore`, `PAGECARD`. A story states a few lines; the build asks for shell 407 where it does.
- **Who takes what:** the nine sculpted stories outside the film group take the engine's `frame` and `init`. The six film stories and dive3 take `frame`; their load waits for change 5. The card is one part for seven stories (cdk5live, micro3d, mutation3d, pass3d, pet3d, ovary3d, airports3d).
- **Private copies left, all older stories:** `frame` in six (22 before), `init` in ten (19 before, six of these ten are film stories).
- **Pictures:** 16 stories at eight moments, each beside a second untouched copy: the same but for the noise the untouched copies show too. In the pretend headset 75 of 75 frames the same (15 stories).
- **The watcher:** after a change to a shared part, `reach.mjs` and `all.mjs` name the stories that keep their own copy (*not reached*).
- **A fault found on the way (verified, on `dev` too): Faster than the shark drew nothing in VR.** Where you stand was a constant written after the story's `return`, so it was never set, and every frame threw. Mended, and the build now refuses such a line. Passthrough was always fine. Not yet worn.
- **A fault of the test (on `dev` too):** the smoke block *engine* was red for nine stories, because a build's warnings were read as part of its program. Mended; the app was never affected.
- One review (three small findings, all mended). Smoke blocks of all 17 stories green. Frame time in a headset: not measured.

### 5. One shared film layer

- **Used today by** the six film stories; dive3 is where much of it came from and can stay apart.
- **Evidence (verified):** how alike the copies are, line by line: lens 98 to 100 % (soil3d and infection differ in one line, the name of a stored setting); model reader 97 to 100 % in five; paced loader 91 to 98 % in five; light and materials 76 to 98 %.
- **Extra reason:** the loader reaches into three.js's internals in seven stories, so the next three.js update has to be repeated in each.
- **Order:** loader and model reader first, then the lens, then only the common core of the light. Each story keeps its own materials.
- **Done when:** the six build from shared parts, still pictures match pixel for pixel at agreed moments, opening tests and smoke are green, and one headset run shows no slower frames.

**First half built on 25 December** (the same branch, networks-v407; `tools/engine/SPEC.md`, "The film layer"): the paced load, the model reader and the lens. The light and the materials come next.

- **Who takes what:** muscle, future, infection, soil3d and exposome3d take all seven parts; ovary3d takes the lens and the one way into three.js's internals. Its load asks for one program at a time and its reader answers questions: another design, kept.
- **Where it lives:** `film-layer.js` (83,625 bytes, 29,696 zipped), fetched beside `engine.js` only for a story that names a part of it. The first film story opened fetches about 10 KB more (zipped), each one after it about 19 KB less. The stories' sources lost 4,892 lines; the engine gained 908.
- **three.js's internals:** one place in place of six.
- **Pictures:** six story moments in six stories the same pixel for pixel, on a page and in the pretend headset. In explore mode the pretend clock runs a little differently; an untouched copy given the same shift differs from itself as much.
- **The load:** the same steps in the same order; the opening tests are green in all five (muscle's was red in 2 of 4 runs before, on a busy machine).
- **soil3d's red step** is not the loader's: it is the first picture after the load, when the software card builds its programs in one go (3.8 to 5.3 s, before and after alike).
- One review (nothing high or medium, two gaps in the tests, both closed). **Not measured in a headset**, which this change's "done when" asks for.

**Second half built on 25 and 26 December** (the same branch; `tools/engine/SPEC.md`, "The light and the makers"): the light and the materials of the six film stories.

- **Four parts:** `FXK` (colours, studio, grain, pieces of shader), `fxMakers` (solid, glass, floor, beads, links, threads, glow), `FXMELT` (melting in, a clean cut), `fxLight` (the light, 20 openings).
- **What a story still states:** muscle nothing, infection one word, future and exposome3d a few lines, ovary3d some hundred. soil3d takes three of the four and keeps its own daylight: sharing that would have cost more openings than it saved lines.
- **Sizes:** `film-layer.js` 84 to 152 KB (30 to 53 zipped), each story's file about 30 to 40 KB less; 1,423 lines added, 7,507 removed.
- **Pictures:** 48 story moments and 48 frames in the pretend headset the same pixel for pixel, with the same programs and draws; AR again with alpha.
- **What guards it:** the scenes change 129 places in the shared shader texts by their words; a test looks up each one. ovary3d's file of prepared programs notices a change to the shared parts.
- **Found on the way:** a patch for AR in future (`sets/net.js`) has matched nothing for some time. Mended in a trial it made the threads fainter, the opposite of its purpose: better removed.
- **The nine other sculpted stories cannot stand on this light:** their pictures would change. They fall into three families; cdk5live, micro3d, mutation3d and pet3d are the place to start. One reader for both model formats needs an adapter. Both are later steps.
- One review (two medium, two low, all mended). **Not measured in a headset.**

#### Are materials shared already, and what else could be? (asked by the owner after reading)

**No, not between the new stories.** The engine shares only a few basic ones (`tools/engine/kit.js`, the molecule, globe and atmosphere materials). The film quality materials are pasted into each story's `look.js`, in two families:

| Family | Stories | What it offers | How alike |
|---|---|---|---|
| `FX` | the six film stories | solid, glass, floor, beads, links, threads, glow, backdrop, mood | Every one of these is identical in exposome3d, future and muscle. infection changed three, ovary3d small parts, soil3d the most (its own daylight) |
| `LK` | the nine other sculpted stories | solid, balls, copies, lamps, fading | Two dialects. cdk5live, micro3d, mutation3d and pet3d: 61 to 99 %. endo3d, ppicell3d and topo3d: 66 to 94 %. pass3d and qubits3d stand further off |

So materials are the best candidate of all: the same names and the same use, only pasted. They belong in this change, `FX` first, `LK` after it.

| Other candidate | Needed today by | Verdict |
|---|---|---|
| Reader for model files | five film stories, nine sculpted stories (another format) | **Share**, one reader for both formats |
| Film-style page card | airports3d, cdk5live, micro3d, mutation3d, ovary3d, pass3d, pet3d | **Share** (change 4) |
| The journey: world, path, ruler | infection, soil3d | **Share** with the score tool (change 8) |
| Building people | future, infection, muscle; infection already borrows future's scripts | **Share the model scripts** (change 9), not the figures |
| Molecules from the Protein Data Bank | most of the 17 name it as a source | **Share the way from file to shape** (change 9; `tools/mol` exists). The drawing code does not repeat |
| Planet | future, infection | **Wait** for a third story |
| Scenes, explore modes, story text | – | **Keep in the story.** I looked for repeated runs of five or more lines outside the layers named here and found only small glue, at most 35 lines |

How alike: measured by script, line by line (verified). Who needs people and molecules: a word search, so approximate (read only).

### 6. One set of story tools

See section 4 for the table and the command sketch. **Done when:** the copies are gone from the six stories and each tool runs on all 17, or says plainly why it cannot.

**Built on 26 December** (the same branch; `tools/story/README.md`).

- **The tools:** `shot`, `film`, `cost`, `seat`, `opening`, `gate` and `all`. Each ran on all 17 stories and on hello; `gate` works on the six film stories. `all` takes one to four minutes a story.
- **Gone:** 48 copies (3,015 lines). What is special to a story stands in `src/tools.json`; seven stories have one, no story needs one. `tools/engine/shot.mjs` has what `look` had, and `tools/engine/slices.mjs` is a build option.
- **Unchanged:** every `main.js` byte for byte; the page pictures too.
- **Old faults found:** the opening test had missed turns, and a second opening in the same browser is about twice as slow, so each opening now has a browser of its own.
- One review (one high, three medium, four low, all mended). The high one: `seat` left out a surface that was invisible when first seen. Old against new over 1,539 moments: no number changed.
- **Faults the tools found in the stories (not mended):** nearer than 0.35 m: cdk5live's neuron (0.21 m at 252 s), topo3d's land (0.22 m at 302 s), qubits3d's chip board (0.24 m at 268 s). One load turn of pass3d takes 4.5 s on the slowed processor.
- **Only a headset can show** real milliseconds and comfort. **Taken back on 26 December:** `cost` had called five stories too dear (pass3d at 20.6 ms first). Run whole on a Quest 3 they hold 115 to 119 pictures a second at 120 Hz, and over twelve stories the estimate has next to nothing in common with the headset, in size or in order (`docs/headset-runs.md`, part 157). The tool now says so and is good for one question only: does a moment draw much more than before.

### 7. A load check that sees more

I planted 12 faults: 8 in the small story (agent-run; the misspelt view repeated by me) and 4 in infection (verified, planted together).

| Fault | Load check | Anything else? |
|---|---|---|
| Camera view name misspelt | passes | – |
| Slider wired to a misspelt value | passes | – |
| New scene never shown in the story | passes | – |
| Camera looking at nothing | passes | – |
| Scene that breaks when jumping in time | passes | – |
| Headset panel that throws in the second explore scene | passes | – |
| Movement on an unknown value | caught, good message | – |
| Label at an unknown place | caught, good message | – |
| **Picture entirely black** (infection) | **passes** | passes data test, opening test and smoke |
| **View leaps 0.7 m and back** (infection) | **passes** | passes the same; only soil3d has a check |
| **Sentence changed, old recording kept** (infection) | **passes** | passes the same |
| Ball of 3 million triangles (infection) | passes | caught by the opening test, because it took 2.2 s to build |

infection's smoke block was red with the faults, but on exactly the step that is red without them.

- **Also (verified, `tools/packages/check.mjs:756`):** when an explore scene throws, only the first line of the message is printed, with no file or line.
- **What:** paint the headset panel for every explore scene; print the author's own file and line; refuse unknown views and slider values; warn on a scene never shown, an empty picture and a leaping camera; compare a played moment with a jumped-to one; store a fingerprint of the words with the recording.
- **Done when:** the ten faults that pass today are refused or warned about, and all 17 stories still pass.

**Built on 25 December** (the same branch; `tools/packages/SPEC.md`, `tools/engine/names.mjs`, `tools/packages/look.mjs`).

- **Refused by the build:** a view, control, value or param by a name no set has, with the file, the line and the nearest right name.
- **Refused by `--load`:** the same inside an explore scene, a picture that is one colour while the story shows something, a headset panel that throws in any scene.
- **Warned of:** a set never shown, a view of nothing, a leap and back, a set that looks different when jumped to, a sentence changed since its recording (the voice check refuses that one).
- All 12 faults of the table are caught now but the three million triangles, which the opening test catches.
- **Time:** about a tenth more (soil3d 146 to 162 s). The push check gains only the names, about half a second a story.
- **False alarms:** all 53 stories pass. The review found forms of correct code the names check refused (none in a story today); it now refuses only what it can read for sure.
- **Found by it (verified):** the voice in *The living muscle* said "scattered all through your biceps", though the text was corrected on 24 December and the commit says "recorded again": the new recording was never committed. Spoken again; only that line differs. And one view by a name that did not exist (muscle, no visible effect).
- **Open:** pass3d's school of fish looks a little different after a jump. The rule allows that only for four named simulations.
- One review (one high, four medium, two low, all mended).

### 8. One tool from script to timeline and camera

- **Needed today by** infection and soil3d (`src/score.mjs`, only 17 % alike) and exposome3d (`src/weave.mjs`, `src/words.mjs`). muscle's generator is not in the repository at all (`packages/muscle/src/README.md:8`), so its timeline can no longer be regenerated.
- **What works in them:** movements are written as "two seconds into this line", so a changed sentence moves everything with it. soil3d's rebuilt its committed files byte for byte (agent-run, twice).
- **What does not:** times still typed by hand outside the score, such as `soil3d/src/engine/e4_explore.js:98-100` (175, 185.5, 216) and `sets/dunes.js:220`. After adding 11 s to one line these pointed at the wrong moment and no test noticed (agent-run).
- **Done when:** the three stories produce the same timeline from the shared tool, and one longer sentence needs no other edit.

**Built on 26 December** (the same branch; `tools/story/README.md`, "The script"; `tools/story/score.mjs`).

- **One readable file a story, `src/script.mjs`:** the panel's line, under it what the voice says, and by line what moves. The tool writes the timeline, the story's words and the way of the view.
- **Who has one:** infection, soil3d and exposome3d gave up their own tools; muscle has its script back and ovary3d got one, both read out of the finished timeline and giving it back event for event. future has none: its times follow another recording, and 4 of 413 events could not be read.
- **One longer sentence needs no other edit (agent-run):** 11 s more in one early line of each of the three, then every event, view and set after it the same, only later, but a lamp that blinks on the story clock.
- **Two more parts in the film layer:** `wayPath` and `wayRuler`, the one long way of the view and its ruler, for infection and soil3d. `film-layer.js` 152 to 196 KB (69 zipped).
- **Pictures:** infection the same pixel for pixel; soil3d's ruler stands a little higher on a phone and in focus mode.
- **It refuses:** a movement or place by a name no set has, a value of the wrong kind, and a recording that no longer fits the script. No such fault in any of the 53 stories; misspelt on purpose, it caught 727 of 813 movements and 294 of 519 places.
- One review (four high, seven medium, six low, all mended). The guide's two examples are now built word for word by a test.
- **Open:** typed seconds in muscle and future (six places); infection's way has 18 stretches over the tool's speed limits and 23 small leaps, as before.

### 9. One model kit with a written setup

- **Evidence:** `kit.py` in ten stories (83 to 100 % alike), `models/lib.mjs` in five (91 to 100 %). The Python setup lives outside the repository with no list of versions. exposome3d's kit points to a setup section its README does not have (verified).
- **Hidden ties (verified):** infection's model scripts import from future (`models/hall-crowd.mjs:6`, `hall-two.mjs:7`, `core.mjs:7,46`) and read a file of airports3d (`globe.mjs:13`). No tool records this. If future goes, infection still runs, but its people and network can no longer be rebuilt.
- **Done when:** one command sets up the tools from a list with versions, one small model is rebuilt from scratch on a fresh machine, and the ties are listed by `tools/engine/uses.mjs`.

**Built on 26 December** (the same branch; `tools/forms/README.md`).

- **One kit** in `tools/forms/` (`kit.py`, `models.mjs`) for 15 copies of 3,334 lines; what a story sets otherwise is a setting.
- **One command:** `node tools/forms/python.mjs --setup`, 18 s and 0.5 GB on an empty folder, every library with its version and hash. Two models made from scratch with it have the committed bytes.
- **The same models:** for each of the 15 copies at least one model made old and new, byte for byte the same; four more in the review. No file in a `data/` folder changed.
- **66 raw files with their hash;** the README names the few older scripts that still fetch without one.
- **The ties:** 21 in 13 stories, named in `src/ties.json`; a new one that is not named is refused.
- **A first model to copy:** a red blood cell from a formula, a small protein from its atoms.
- One review (four medium, seven low, all mended). **Not tried:** the three scripts of exposome3d that run Blender.

### 10. A film starter and a guide chapter

- **What:** `new.mjs --shot`: two scenes, one unbroken camera path, lens, one small model, a score file. With it, a chapter "From a working story to a finished one". It should be built last; written earlier, it would only teach copying.
- **Done when:** an agent with only the guides gets from the starter to a three-chapter film story that passes every check, without opening another story.

**Built on 26 December** (the same branch; `tools/packages/template-film/`, `AUTHORING.md`, section 21).

- **The starter:** `new.mjs <key> --film` writes *Four seats for oxygen*: 80 seconds, one unbroken way from a red blood cell to its haemoglobin and back, about 280 lines of its own. Everything else comes from the film layer and from default engine files a story no longer copies.
- **The guide:** 15 steps from the starter to a finished film, each with what to write, how to check it and when it is good.
- **The proof (agent-run):** one agent, told to open no other story, made *Why a leaf is green* (`greenleaf`, three chapters, 85 seconds, with a voice) in 77 minutes and 0.27 million tokens. Its weak places: nothing comes for five seconds after "Now let the light in", and small pops on the way out. No scientist has read it.
- **Two rounds of findings, 36 in all:** the review's 14 (a title with quotation marks broke the starter) and the trial's 22 (explore controls that did nothing, swapped lines in the old order on the panel, the makers' numbers told only in the source). Mended, or said in the guide.
- **Untested in a headset:** both films' falls through a skin. The voices are unheard.

### Looked at and not recommended now

- **Cutting the remakes loose from the old stories.** It works, the numbers stay in one place, and a missing original gives an exact message. Copy the data only when an old story is really retired (4 KB to 1.2 MB each).
- **Sharing the planet.** Two stories share most of its code (future, infection), and 18 identical pictures (3.3 MB) sit in four stories. That costs download, but keeps each story whole.

---

## 4. Story tools

"Alike" is the share of identical code lines between copies.

| Tool | What it does | Stories | How much the copies differ | Recommendation |
|---|---|---|---|---|
| `shot` | Pictures at story seconds | the six film stories, dive3 | 74–88 % alike; soil3d adds the headset view | **Share as is**, taking soil3d's |
| `film` | Finds jumps and flicker | the six, dive3 | 97 % alike | **Share as is** |
| `pages` | Serves the story to the other tools | the six | 94–100 %; ovary3d adds a seat view that needs its own engine | **Share with settings** |
| `cost` | Estimates graphics time per moment | the six | 67–98 %; only future and ovary3d price a planet; three end times are out of date | **Share with settings**; end time read from the timeline |
| `seat` | Nearest thing to the viewer's face | the six | 79–97 %; each has a different fix for false readings | **Share with settings**, all fixes together |
| `test-opening` | Loading in a slowed headset | five (not ovary3d) | 84–92 %, mostly the key | **Share as is** |
| `slices` | Cuts scene building into short steps | five (not ovary3d) | 95–100 %, soil3d 69–82 % with its cut marks | **Share as is**, as a build option |
| `score`, `weave` + `words` | Script to timeline and camera | infection, soil3d, exposome3d | 17 %: same job, three designs | **Share with settings** (change 8) |
| `gate` | Calibrates cost on a headset | future, ovary3d | 94 % | **Share with settings** |
| `models/lib.mjs` | Packs models into one file | five | 91–100 % | **Share with settings** (change 9) |
| `models/kit.py` | The sculpting kit: formulas to meshes, baked light | ten | 83–100 % | **Share as is** (change 9) |
| `look` | One scene alone | the six | about 93 %; fails on many scenes | **Drop**; give `tools/engine/shot.mjs` its sheet, sweep and light |
| `lengths`, `tris` | Voice seconds; triangles by part | soil3d | – | **Drop as separate tools**; fold into score and cost |
| `test-data` | Checks the story's own facts | 14 | the content differs, rightly | **Keep in the story** |
| `panel`, `shaders`, `lean`, `merge` | Special jobs | exposome3d; ovary3d | – | **Keep in the story** until a second one needs them |
| dive3's own tools | Its own zoom engine | dive3 | – | **Keep in the story** |

**Sketch of the command**

```
node tools/story/shot.mjs <key> --at 30,95 [--headset]
node tools/story/film.mjs <key> [--from 60 --to 75]
node tools/story/cost.mjs <key>
node tools/story/seat.mjs <key>
node tools/story/opening.mjs <key>
node tools/story/all.mjs <key>        # everything, with one summary
```

The story declares only what is special, in a small `src/tools.json`: extra material prices, moments to look at, limits it agreed to. Name, length and chapters come from its own files.

**Still done by hand that a tool should do**

1. Fitting movements to the voice, and moving them after a changed sentence.
2. Copying the film layer and tools from the last story, then bringing over later fixes.
3. Setting up the model tools and fetching source files.
4. Updating the length in `story.json` (the voice tool only prints a reminder).
5. Card pictures: draw, then reduce the colours by hand.
6. Knowing which tools to run after which change.

---

## 5. The last review's seven rows, for the new stories

The second modularity review (20 December 2026, called MR2 in the plan) ranked seven changes.

| Row | What it asked for | For the new stories | Evidence |
|---|---|---|---|
| 1 | An honest load check | **Partly** | Plays every chapter; soil3d, infection and muscle pass in 146, 141 and 174 s, and a scene that throws while loading is caught in 7 s (verified). Blind to the faults in change 7 |
| 2 | The shell survives a story that fails to start | **Holds** | A deliberate error in infection's build ended with "failed while it was built" (verified). The five copied loaders keep the needed signal, ovary3d uses the engine's (traced) |
| 3 | Story rules on every push | **Partly** | All 17 pass and the rules run on each push, but the check runs out of time and treats equal tests differently (change 1) |
| 4 | Rebuilt example and short guide | **Partly** | Very good for a starter-level story; nothing for the newest level |
| 5 | New stories join smoke, rooms and headset plans by themselves | **Holds** | All 17 have a smoke block (verified); rooms and headset plans read only. Nobody is told when a block turns red: three are |
| 6 | Older stories move to the standard | **Not applicable** | The new stories are on it. But 13 remakes now tie their originals in place, which makes retiring an old story harder |
| 7 | The contract given meaning | **Partly** | All 17 keep a record of their shared state (verified), but a new hidden story is refused, and the step is missing from the short guide |

---

## 6. What a story takes, and what breaks when it goes

- **From other stories, at build time (verified):** 15 of 17 take files, nearly always data. 13 take from the story they retell. future takes from ppicell (not from lbi, which it retells), infection from airports. exposome3d and pass3d take nothing.
- **From the shell:** only a handful of agreed names (verified for soil3d and infection; the check of names is green for all).
- **Taking out a new story** (soil3d, infection, future; agent-run): two generated tables go stale, and the hand-written lists in `test-extend.mjs`, plus `test-uses.mjs:114` for infection, turn red.
- **Taking out an original (verified for soil, agent-run for nmd):** soil3d no longer builds: "use 'soil/data': there is no story soil". The finished `main.js` keeps running.
- **Files outside the package for a new story (verified for soil3d):** at the merge, the generated index and `test-extend.mjs`. After it, about 20 documents and drawings, many generated.
- **Real duplication:** loader, model reader, lens, `frame`, the common part of the light, the page card, the tools, the model kits. **Rightly different:** scenes, explore modes, story text, materials, data tests.

### Hard for someone else to change

- **soil3d's loader** opens a bracket in one file and closes it in another, and its build patches the program to fit (`src/engine/e1_head.js`, `e7_app.js`).
- **muscle's timeline** comes from a generator nobody else has.
- **Adding a chapter to soil3d** touches seven files, three of them with times or lists typed by hand.
- **ovary3d:** its README says a changed line changes the times after it, and that the author moves the events.

### What works and should stay

- Packages that stand alone: own files, own data, no shell release needed.
- `new.mjs`, the glossary and the five commands. The untouched starter passes everything in 14 s.
- Build messages that name the file and the exact line to add.
- One description per control: it gives the page slider, the headset slider, the shared state and the limits.
- `tools/engine/shot.mjs`: any scene, moment and view in about 3 s.
- Movements tied to spoken lines, and soil3d's camera check.
- A short SPEC in each film story, including soil3d's list of what is worst now, and notes with sources and licences.
- Remakes take the original's numbers instead of retyping them.
- The seat, film and opening checks: right ideas, only in the wrong place.

---

## 7. Not checked, and smaller findings

**Not checked**

- Nothing ran on a real headset. Frame rate, comfort, placement, controllers: untested. No sound or voice was listened to.
- Load check in a browser: only soil3d, infection and muscle. Smoke: only infection, future and muscle. Opening tests: soil3d, infection, exposome3d and muscle, not future.
- No shared-room round, no headset plan, no rebuilt Python or Blender model, no rendered voice, no real publish.
- Whether the missing colour guards ever show in a picture.
- What each story cost in time or tokens per step; the history does not say.
- Of the 17, I read six in depth. For the others I compared structure and sampled the code.

**Smaller findings**

- The live preview rebuilds only the first save when an editor saves by renaming; later saves are ignored without a word (agent-run).
- The guide recommends pictures of 640 x 400 (`AUTHORING.md:1423,1435`), which gives the phone layout; 960 x 600 is right.
- `AUTHORING.md` names `ctlValue` and `LIN` without showing how to use them; both cost the test author a look into engine sources.
- A number beside a slider stays old while dragging unless the author adds lines the guide only hints at.
- Nine stories get a false warning that a title is "named nowhere": it is the voice's text.
- Five stories list their explore scenes in a form the build cannot read, so it does not check them.
- infection and soil3d log errors as "muscle: a twin was lost" (`sets/models.js:160`).
- Three `cost.mjs` copies have an old end time: infection 541 s instead of 385, ovary3d 468 instead of 363, exposome3d 541 instead of 489.
- The cost tools judge against 11.1 ms a frame, the drawing guide against 8.33 ms.
- micro3d and mutation3d have a newer automatic focus that the other small lenses lack.
- Six tool copies carry a fixed path to this machine's browser package.
- soil3d's `SPEC.md:102` says the seat tool can report 0.00 m wrongly.

**What this review cost:** four sub-agents, about 1.0 million tokens (277, 254, 248 and 223 thousand), plus the main conversation.

---

## Appendix A. The trial story, step by step

"A rumour in a village" (`trialnet`), made by an agent with only the guides: three chapters, one new scene, one slider. It has no voice, miniature or second language.

| Step | Time | What happened |
|---|---|---|
| Read the guides | 4 min | About 20,500 words of `AUTHORING.md`'s 31,800, plus 2,100 in `working-on-a-story.md`; much of section 4 is about older stories |
| `new.mjs trialnet` | 0.1 s | 12 files, 321 lines, nothing outside the package |
| Build and check, untouched | 14 s | Green, three "FILL IN" reminders |
| Write data, scene, chapter, slider | about 6 min | – |
| First build | 0.3 s | **Error 1:** a missing line; the message gave the line and the file |
| First load check | 21 s | **Error 2:** "Cannot read properties of undefined (reading '0')", no file or line |
| Second load check with pictures, own pictures | 48 s + 3 s | Green; pictures right the first time |
| Drag the slider | – | **Silent fault:** the number beside it stayed at the old value |
| Live preview | 3 to 10 s a save | **Silent fault:** later saves ignored when the editor renames |
| `publish --dry` | 38 s | Green |
| Contract check | 504 s | **Red, two faults** (change 2) |
| Engine's extend test (run by me) | – | **Red, one fault** (change 2) |

**Look-ups in source files: three, none in another story.** What `LIN` is (`tools/engine/SPEC.md:637`); what `ctlValue` takes (`tools/engine/e4_explore.js:16`); how a number follows a dragged slider (`SPEC.md:1089`, `e4_explore.js:213`).

## Appendix B. What each story takes, and what its merge changed outside its folder

| Story | Files taken from | Hand-edited shared files at the merge |
|---|---|---|
| airports3d | airports (data and network maths) | `test-extend`, `test-uses`, three names in the contract check |
| cdk5live, micro3d, mutation3d, endo3d, pet3d, ppicell3d, qubits3d, topo3d | cdk5, micro, mutation, endo, pet, ppicell, qubits, topo (data; for some also the look-up code) | `test-extend` |
| pass3d | none | `test-extend` |
| muscle | nmd (data) | `test-extend` |
| future | ppicell (data) | `test-extend` |
| ovary3d | ovary (data and helpers) | `test-extend` |
| dive3 | dive (facts, earth data) | many engine, shell, bench and smoke files: it brought its own engine layer |
| exposome3d | none | `test-extend` |
| infection | airports (data and network maths) | `test-extend`, `test-uses` |
| soil3d | soil (data and look-ups) | `test-extend` |

Source: `node tools/engine/uses.mjs` (verified) and the merge commits (agent-run; soil3d verified). The generated `packages/index.json` changes for every story. After each merge the same documents follow: AGENTS, NOTICE, README, what's new, layout, stories, permissions, narration timings, architecture pictures.

## The owner's choices (25 December 2026, multiple choice)

- **Build all four blocks:** clear the way first (1 to 3), one shared film layer (4, 5), shared tools and a sharper check (6, 7), the path to a film story (8 to 10). And the question answered under change 5.
- **New film stories go on in parallel** while the layer is built.
- **The remakes' ties to the old stories stay** until an old story is retired.
- **On a branch of its own**, `claude/pensive-albattani-fhxyj7`, pushed to GitHub; `dev` is not touched.
