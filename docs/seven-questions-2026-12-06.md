# Seven questions of 6 December 2026: what we have, what is missing, what to build

The owner's seven points of 6 December 2026 (a storytelling framework, networks in the shell and studio, wwiznet's format, network data on the relay, a story to the studio and back, 40 people in a room, links), researched against networks-v295 by 19 agents (readers, designers, skeptics who checked every claim against the code, a writer and a critic). Nothing was built for it.

None of the seven is finished, but most of them build on parts we already have. The cheapest start is the 40-people test on the headset, with a guide for story authors written alongside it. Networks in the studio come next.

All sizes below are token estimates. Ours have run two to three times too low (AGENTS.md, "Working economically"), so read each one as a minimum.

---

## 1. A framework for telling stories

**Short answer.** We are about halfway, and the harder half is done. Everything that runs a story is now one engine of 387 shared parts. The shell puts those parts into every story when it opens (`engine.js`), so one improvement to an engine part reaches every story put together from `engine.js` after one release, without rebuilding it (a story that pastes another story's sets is still rebuilt). The author's side is not a framework yet. A new story still copies seven engine files, writes every explore pane twice (once for the page, once for the headset) and writes its room state by hand. Hello, the smallest story, has 829 hand-kept lines, and only about 350 of them are the story itself.

**What exists today.**
- The parts: `tools/engine/e1_head.js` to `e7_app.js`, plus `kit.js`. There are 387 `//#part`s; `docs/agents/stories.md:166` still says 340. `tools/engine/pack.mjs` packs them into `engine.js`.
- Timeline: `e3_story.js`. Headset: `e5_xr.js`, 1,525 lines, used by all 25 stories. Panels: `e6_panels.js`. Sound, loading and arrangements: `e7_app.js` (`ARR` at :447).
- The extension surface is written down: hooks and stated names in `tools/packages/SPEC.md:251-327`, with the registry in `tools/engine/hooks.mjs:27-60`.
- The template: `tools/packages/template/`, 513 lines in 7 engine files plus a set and a build. Its README asks for `needs: 280`; hello has 282.

**What is missing**, in the order an author would gain from it:
1. **Panes described once.** Today 98 `render*` panes have 97 `draw*Pane` twins, kept in step by hand. Each panel's signature fields (`sigMainX`) are also listed by hand.
2. **Explore state described once.** All 25 stories write `collabState` and `collabApply` themselves. Nothing but a reviewer's memory makes sure `FORMAT` is bumped (`shared.js:30`).
3. **Defaults instead of copies, and a guide.** There is no author's guide. The set contract lives in one story's spec (`packages/lbi/src/SPEC.md:59-95`), and `docs/working-on-a-story.md` was written for cdk5.
4. **A shared network part** (point 2).
5. **One set harness.** 17 stories each carry their own `harness.html` and `shot.mjs`. Hello and the template have none, so a new author has to copy one to render a set.
6. **One way to paste another story's sets.** Today there are four ways: paths in pet's `SET_FILES`, zoom's `REUSE`, the pass story's whole-file wrap, and the exposome's cut script. The list of which story pastes what is kept by hand in AGENTS.md.
7. **The timeline as data**, with a way to bring a relay copy's edits back into git (point 5).

**What we can take from the stories into one version** (checked against the code):

| Take | Where it is repeated today |
|---|---|
| The `e5_xr.js` `//#use` list as a named group | two groups of identical files, not one: (a) cellstress, crowds, hello; (b) micro, mutation, ovary, qubits, soil, topo. hello's file has an extra blank line and comment, so whether the part names match is not yet diffed: slice D starts with that diff |
| Chapter sections, the returned object, `dispose`, the start of `initEnd` | identical blocks in about 9 to 22 stories (the readers' counts, not all re-checked) |
| Search with suggestions and the keyboard | airports, endo, lbi, nmd, proteins, spatial (2 to 5 lines differ) |
| Graph maths | airports and proteins share `bfs`, `bestPath` and `connectivity` byte for byte (`model.js:118-170` and `:99-151`); hello has a fourth BFS |
| Small helpers | `smin` in seven identical copies; `perp` in four (other functions named `perp` are different maths) |

What to leave as it is:
- the existing network clouds (soil, endo, cdk5, the exposome), each tuned on the Quest;
- the globes, cells, bodies and organs;
- the slides and towers, and the live simulations;
- the pass story's two languages.

**Recommended way.** Build it in eight slices, F1 to F8 (see "An order to build it in" below).
- F1 to F3 are cheap and change nothing you can see.
- F5 (panes and state described once) is the main gain.
- Old stories move only where the move gives the same bytes or the same pixels, proved by `tools/engine/same.mjs` and `panelsame.mjs`.
- All eight together come to about 9M tokens by estimate, and could reach 20M.

**What needs your decision.**
- Whether to go as far as F5 for new stories (a medium-large job), or stop at the guide and the defaults (F1 to F4).
- That old stories are not moved in bulk: hello moves, plus one more story as proof.
- Where the shared network part lives. Point 2 recommends the engine's head, not the kit.

---

## 2. Networks in the shell and the studio

**Short answer.** Not yet. Each story draws its own networks. The only network in the studio is Small World, which is a game about people: at most 12 nodes and no import (`tools/studio/engine/e6zn_net.js:1-21`). It can be done:
- one shared network part, `NETK`, which `engine.js` carries to every story and to the studio;
- a new studio item, a *Data network*, next to Small World.

The built stories keep their own drawing unless one is reworked anyway.

**What exists today.**
- In the kit: points and lines (`kit.js:58`, `:91`) and the build budget. In the engine: the `xrTip` hover label (`tools/engine/e5_xr.js:1201`).
- Graph maths copied into airports, proteins and hello (point 1).
- ppicell already reads and writes wwiznet folders (point 3).
- The studio already takes head parts (`tools/studio/engine/e1_head.js:14`, `tools/studio/taken.txt`).

**What is missing.** Shared graph maths, drawing, picking and file reading, and a studio item that holds a dataset.

**Recommended way.**
- **Where it lives.** A part, `NETK`, in `tools/engine/e1_head.js`, after the kit.
  - A story asks for it with `//#use`, and the studio lists it in `taken.txt`. `pack.mjs` carries it with no tooling change.
  - Not in `kit.js`: then every story and the studio would carry it whether they use it or not.
  - A story that uses it raises its `needs`.
- **What it holds.**
  - The graph: adjacency, degree, BFS, path, components, and the k strongest links.
  - Files: a wwiznet TSV reader and writer, and one binary pack (`.bin`) that loads without parsing. The reader is new code: ppicell's `wizRead` is tied to its own columns, so it cannot simply be lifted out.
  - Drawing:
    - nodes as glow points, discs, balls or pictures;
    - links as lines or ribbons, because one-pixel lines "all but vanished" in a headset;
    - links drawn strongest first, within a budget;
    - a small second geometry for the selection;
    - a GPU morph between stored layouts.
  - Picking from a grid built at load. It never runs every frame and never while positions ease.
- **Two rules it keeps.**
  - A layout shown in a room is stored, never computed on each device. Node and Chromium drift apart (`packages/spatial/src/layout.mjs:7-9`).
  - Nothing thins out with head distance. Your words were "i want to see the networks up close" (`docs/agents/stories.md:1602`).
- **The studio item.**
  - It is kind `w`, with a record `w.<id>`: where it stands, its folder, its colour and size columns, the link look, the labels, and `sync: 'own'` for "just me".
  - The room keeps one outcome, `wr.<id>`: the pack's fingerprint, at most 12 selected nodes, and the moment.
  - Using it: point at a node to see its name. Press the trigger to select it, and everyone at the circle sees it lit with its neighbours, plus a card with its picture.
  - Hover, the card's page and the labels are never put in the room.
  - Code to change: `ITEM_KEY` and its second regex (`e6_items.js:2194`, `:2212`), `LIMITS` and `readLayout` (`e4_files.js:364`, `:375`), and `roomState` (`e6_items.js:2181-2186`).
- **Which stories move.**
  - First hello, which proves the path for new stories.
  - Then ppicell's TSV code only; `test-wiz.mjs` proves the bytes are unchanged.
  - airports, proteins, endo and soil move only when reworked, and each then needs a whole-story run on the headset.
  - Never: cdk5's layouts (they are the authors'), qubits and mutation (live maths), topo's and soil's data (looked up, not computed), nmd, micro, spatial, lbi and pet (special drawings), and the live simulations.
- **Size.** NETK with hello is about 2.5M tokens. The studio item and the upload row are about 3.5M. These two are the most likely to run over: a new reader, a pack format, four node looks, two link looks, picking and the graph maths.

**What needs your decision.**
- A new studio kind and `FORMAT` `networks-65`. A room then refuses devices on an older format.
- The selection shared at the circle by default, with "just me" as an option.
- The starting limits: 4 data networks a scene, 65,535 nodes, and 20,000 links drawn by default (60,000 at most). These are guesses until the bench measures them. The cost is in pixels of blended lines, not in the number of links.

---

## 3. wwiznet's format for our network data

**Short answer.** Yes as our exchange format, in and out. No as the way the built stories store and load their data. ppicell already writes and reads the format. The built stories need their compact data files, for three reasons:
- airports and proteins have no generator;
- most generators' input files are not in the repository (`docs/data-and-permissions.md:66-80`);
- reading tens of megabytes of TSV on a Quest would break the rule that a load step never runs long.

Several exports need your word, and some need the authors' as well.

**What exists today.**
- wwiznet's guide: `/home/user/menchelab/wwiznet_dist/docs/for_agents/data-folder-setup.md` (v0.14.0).
  - `nodes.tsv` has `id` first; `edges.tsv` has `source` and `target`.
  - A column's suffix gives its kind: `_n`, `_norm`, `_c`, `_a`, `_kv`. A column with no suffix is text (:80-90).
  - Presets go in `config.json` (about :166-215).
  - It names no image column.
- ppicell's writer (`packages/ppicell/src/sets/pwiz.js:83`, ZIP at :293) and reader (`pnet.js:335`, `:349`), tested by `packages/ppicell/src/data/test-wiz.mjs`.

**What is missing.** An export for the other stories, and a general reader (NETK, point 2).

**Recommended way.**
- **Exports.** A tool, `tools/nets/export.mjs <key> --out <dir>`, runs each story's own decoder in Node, as ppicell's exporter does, and writes a wwiznet folder. The output goes outside the repository or into a relay scene's `originals/nets/<key>/`, never into git.
- **New stories.** The generator writes a wwiznet folder first, and the build packs it into `packages/<key>/data/<name>.net.bin`.
- **Two columns of our own**, with no suffix so that wwiznet still reads the folder: `image` (a path inside the folder) and `url` (a page to link to, point 7).
- **Size.** About 1.2M tokens, after NETK.

Story by story (the rights come from `docs/data-and-permissions.md` and were not re-read for this):

| Export | Stories |
|---|---|
| Yes, with attribution | airports (ODbL: attribution and share-alike), proteins, spatial, ppicell (already done) |
| Only after your word (and the authors' where needed) | cdk5 (the best fit: nine scene layouts as `x_<scene>`; needs the authors' coordinates before the story's own scaling); soil (kinds numbered, never named, hedges kept); topo (cells and edges, no slide or donor ids); the exposome and endo (only the links the story ships); nmd; micro; pet (never anything from `Network_VR`) |
| No | qubits, mutation and hello (computed live); lbi's web (its illustrative links would pass for data); flock, robots, the pass story's fish |

What does not fit the format in any story:
- look-ups such as triangles and curves;
- time: chapters, waves, moves;
- arcs and routed curves;
- trees;
- direction and sign as drawn;
- a node copied into several places;
- the story's own words and hedges. These go into `data_description.txt`.

**What needs your decision.**
- Which datasets may be exported at all, and where the exports may live.
- Whether to ask wwiznet's maintainers to adopt an `image` column.

---

## 4. Network data with pictures on the relay

**Short answer.** Yes, and the first version needs no change to the relay. You drop a wwiznet folder with an `images/` folder onto the relay's upload page. The studio keeps it as given and makes a compact pack and picture pages that a Quest loads quickly. You then place the network life size from the Add pane. This is point 2's studio item plus one upload row.

The first version takes up to about 512 pictures, at 128 px each. More than that needs KTX2 picture pages, which is one small relay change. The meme network is not in the repository; what to prepare is listed below.

**What exists today.**
- What the relay accepts: models, audio, video, images and data (`.bin` only). Anything at all is accepted under `originals/`, where it is served as a download (`relay/scenes.mjs:15-21`, `:208`; `relay/server.mjs:2136-2150`).
- At most 2,000 files a scene, 4 folders deep (`scenes.mjs:11`), and 512 MB an upload.
- Scenes on a public relay need the password. Pages keep it for each relay address in `relayTokens` (`shared.js:320-329`).
- The studio plans uploads and converts files in the page (`tools/studio/engine/e7b_upload.js:502`, `:735`). Encoding runs on a laptop only.
- `/api/nets` (`relay/nets.mjs`) is ppicell's store of protein pairs. It holds names and pairs only and is not reused here.

**Recommended way.**

```
<scene>/originals/nets/memes/nodes.tsv, edges.tsv, config.json, images/...   kept as given
<scene>/nets/memes/net.bin          the pack (a data file, accepted today)
<scene>/nets/memes/pics-0.jpg ...   picture pages (images)
```

- **Upload.** The upload page shows the folder as one row, for example "Network memes: 1,204 nodes, 3,880 links, 1,204 pictures", with tick boxes for the columns to keep. Conversion runs on a laptop; a headset says "Convert on a laptop".
- **Copied folders.** A folder copied with `tools/studio/push.mjs` works too, and the Add pane offers "Convert". Small datasets (up to 5,000 nodes, 50,000 links and no pictures) can be placed straight from their TSV files.
- **The 2,000-file limit.** Past 2,000 files, the relay's listing drops `originals/` first. The pack and the picture pages survive, but "Convert again" can no longer see the originals, and neither can the Add pane's "not converted" row. With 512 pictures a scene stays under the limit only while it holds at most about 1,400 other files. A large picture set therefore goes in as one ZIP, or the relay's limit is raised for `originals/nets/`, which is a relay change.
- **Memory on the Quest** (an estimate, nothing measured): two thumbnail pages and one close-up page on the GPU, about 63 MB.

**What to prepare for your meme network.**
- `nodes.tsv`:
  - `id`, `name` and `image` (for example `images/m0001.jpg`);
  - columns such as `year_n`, `template_c`, `platform_c` and `views_n`;
  - `x y z` if you already have a layout.
- `edges.tsv`: `source`, `target`, `relation_c`, and an optional `weight`.
- `images/`: the pictures, in any size.

**The rules that still hold.**
- Meme pictures are other people's work. They stay on your relay, behind its password, and never go into the repository or a public example. The committed test dataset draws its own pictures.
- No node names in log lines.
- The password never goes into a pack, a config file or a link.
- No patient or variant data in a room.

**What needs your decision.**
- How the data is stored. Recommended: keep the originals and make a pack on a laptop. The alternative is for the relay to serve the TSV files directly.
- The picture limits: 512 in the first version, 2,048 later.

---

## 5. A story copied to the relay, an avatar added in the studio, then brought back

**Short answer.** Not as one loop yet, for three reasons:
- "Copy to relay" makes an arrangement: chapter lengths, keyframes, captions and where each set stands. It holds no geometry.
- The studio refuses to open a copy as a scene.
- No story can load a model file.

The smallest loop that would work:
1. We freeze a chapter into a stand-in model inside an ordinary studio scene.
2. You place and animate a figure beside it.
3. We turn the figure's place, clip and timing into a new set of the story that plays on the story's clock.

Nobody has tried yet whether the frozen stand-in is good enough to work against.

**What exists today.**

| Step | Today |
|---|---|
| Copy to relay | an arrangement only (`tools/engine/SPEC.md:14-20`) |
| Open the copy in the studio | refused on purpose; only "Open" is offered (`tools/studio/engine/e4_files.js:188-197`) |
| An animated figure in a studio scene | works: GLB, glTF and FBX with clips and skins (`docs/agents/studio.md:177-199`) |
| A story loading a GLB | no: the loader is in the studio only (`tools/studio/build.mjs:44`) |
| Story and scene seen together | no: a device runs one story at a time |

**Recommended way: one trial.**
1. A cloud tool, `tools/stage/snap.mjs <key> --chapter <k>`, opens the story headless at that chapter and exports what is on show. It makes a plain relay scene, `<key>-stage`, with the stand-in locked in place and our robot beside it.
2. You open `<key>-stage` in the studio, place the robot, pick a clip (perhaps a path or a sequence too) and save. This part works today.
3. A second tool, `tools/stage/take.mjs <key>-stage`, reads the layout back, inverts the stand-in's pose and maps the times. A sequence's time 0 is the chapter's start. The clip's time comes from story time, so seeking and rooms work.
4. The story gets a figure set, and the model loader is pasted into its own package (about 97 KB, no shell release).
5. You look at it on the headset.

The trial's details:
- **Story:** hello. It is on the Experiments cards, and its 60 people suit a figure.
- **Figure:** our own tour robot, `examples/studio-tour/models/robot.glb`, made from `tools/studio/tour/parts.js`. Its clips are Idle, Walk, Wave, Jump and Dance.
- **Size:** about 500 to 650 lines and 1 to 1.3M tokens, with no app release, if the stand-in export works. Nobody has tried it: after the shader materials are swapped for plain ones, it is not known what comes through of points, lines and glow, and instancing does not export at all. If little survives, the tool becomes a box for each set and the trial is worth less. So an hour's check comes first: export hello's ring and look at what survives.

**The weak points, said plainly.**
- The exporter drops every shader material (`tools/studio/vendor/GLTFExporter.js:1011-1013`), and 24 of the 25 stories with sets use them. It also has no instancing.
  - The tool swaps in plain materials and adds a box for each set.
  - So the result is a stand-in to arrange things against, never the story itself.
- Where a story sits in the headset depends on its distance, the hand size, the globe's offset and the focus turn (`tools/engine/e5_xr.js:45-57`). The way back is exact only if the tool records all of them.
- Why a separate `<key>-stage` scene and not the copy itself: the studio keeps a scene's `story` field when it saves (`tools/studio/engine/e4_files.js:430-433`), so lifting the refusal to open a copy would let two editors write one layout.

**What does not come back.**
- Behaviours (look, follow, avoid) and trigger cubes. They react to people, and a story's set must depend only on its settings and the time.
- Sound items. Sound belongs to the shell; a voice becomes narration lines or a sound cue.

**The rule that bites.** Your own files never go into the repository. Your avatar can go into a story's package only with your written yes and its licence named in the package's README (`tools/packages/check.mjs:89`). Otherwise it stays on the relay. A later step could let a story show a stage's figures straight from the relay through `HOST.arrange.url` (`index.html:5571-5585`); you would then see it on your devices only.

**After the trial, if the loop is worth it:**
- the loader as a shell module, for every story;
- the relay layer just described;
- the bake (point 1, F8).

**What needs your decision.**
- The story and the figure for the trial.
- Whether anything of yours may ever become public.

---

## 6. People in the room, and 40 of them on the headset

**Short answer.** We do test people in the room, but only a few, and never on the headset.
- The most pretend people any test draws at once is four (`tools/smoke.mjs:16603`).
- No test measures frame time with people present, and the docs list "ten or more people" as untested (`docs/agents/shared-rooms.md:1790`).

The run with 40 cannot be done today, because the bench's pretend peer sends no presence. It needs one build first (about 600 lines and one shell release), then one job of about 8 minutes on the headset.

**What exists today.**
- **Smoke test:** the bodies block feeds pretend people through `HOST.collab.presIn` (`shared.js:14892`), four at most.
- **Collab suite:** up to four pretend headsets (`tools/collab.mjs:617`), and one scripted socket person sending a head 10 times a second (`:1724-1742`).
- **Relay test:** only the bench room's cap of 4 (`relay/test.mjs:2175-2196`). The relay's presence path was built for about 30 headsets (v219, `relay/server.mjs` near :469), but nothing tests it at that size.
- **Bench:** the rooms plan's single peer listens and never sends presence (`bench.js:2110`).
- **Calibration:** since v295, `room calibrate` lines the bench room up (68 of 70 steps, `docs/headset-runs-2026-12-06.md`, part 3), so pretend people can now be drawn. This is also a risk: nobody is drawn while the room is not lined up (`shared.js:9100`), so if `room calibrate` fails on a later run, the crowd is not drawn and the numbers mean nothing.

**Recommended way.** The test relay plays the 40 people itself. It does so only in the bench's own room, and only while a bench job asks for it.

Why not the other ways:
- **40 sockets in the headset's page.** Each would receive the other 39 people 15 times a second: about 23,400 messages a second into the Quest. No real headset carries that.
- **One socket announcing many people.** The relay passes 60 messages a second for each member, so it would drop 540 of every 600.
- **Feeding the page directly.** There is no socket and no parsing, so this measures drawing only, which the smoke test already covers.

The design:
- **`relay/crowd.mjs` (new).**
  - Each person's head and hands are a pure function of the seed, the person's number and the time. Each is sent 15 times a second, spread out rather than all at once.
  - Some stand and some walk, slower than 1 m/s so that bodies step rather than glide.
  - They stand as an audience in front, or in a ring round the circle; some stand at other circles.
  - The crowd is never in the room's member list, so Talk, OSC and the timeouts never see it.
  - It ends when the peer leaves, when asked for zero people, when its time runs out, or when the relay restarts.
- **Bench additions.** Two new steps, `peer crowd` and `room people`. Two settings the job can borrow, `people` and `bodies`. About 6 read-only lines in `shared.js` that count what is drawn and what each message costs.
- **The plan, `bench/plans/crowd.json`**, run by hand only. It has 9 measured stretches of 20 s each:
  1. nobody;
  2. 40 arriving;
  3. 40 in view, with bodies;
  4. 40 as heads and hands only;
  5. 40 in a ring;
  6. 10 here and 30 at other circles;
  7. 40 in the same physical room;
  8. 20;
  9. 64, past the overlay's cap of 48;
  
  and then nobody again.
- **What we expect** (estimates):
  - 40 bodies add up to about 132,000 triangles in two draw calls.
  - There are only 32 name signs, so 8 of the 40 have none.
  - "How many at most" is the largest of 20, 40 and 64 whose 95th-percentile frame stays under 8.33 ms.
- **Safety.**
  - The main relay refuses bench rooms (`relay/server.mjs:3250-3251`).
  - The relay starts a crowd only in a bench room, and only for the bench's own peer.
  - Nothing is stored, and there is no `FORMAT` change.
- **Optional:** `relay/load.mjs` (about 110 lines, cloud only). It tests the relay's 30-headset design with 40 and 80 real sockets, on the cloud machine's CPU rather than Coolify's.
- **Size:** one Opus builder, one review and one fix round, about 600 lines across the relay, `bench.js`, `shared.js`, a plan and two test suites, then the headset run: about 2 to 3M tokens; plan for 5M (the rooms design cost 1.17M against about 0.5M said).

**What it cannot show.**
- 40 real devices, with their network jitter and late messages.
- Talk with 40 voices, shared menus and story effects.
- The relay sending to 40 people on Coolify's machine.
- Anyone wearing the headset.
- VR: room steps need AR.
- Heat over a long event.

**What needs your decision.**
- Whether to go ahead. It is a release: v296 if it goes first.
- Whether to add `relay/load.mjs`.

---

## 7. Links to other pages

**Short answer.** Partly. Our own links already keep you in AR: changing story keeps the headset session, as the Studio and Tracker guide cards do.

An outside website cannot be shown live inside AR on the Quest. This is the readers' finding from the web and was not re-checked. What we can do:
- show the site's title, text and pictures on a card in the scene;
- offer "Open in the browser" as a clearly marked last step that leaves AR;
- bring you back with one press of Enter AR.

Wireless adb cannot keep AR either. Any page it opens ends the session, and it works only on your own headset with a PC beside it. A trigger cube that shows a link's card gives you "based on where the headset is" with no adb at all.

**What exists today.**
- `HOST.go` (`index.html:4046`), the link cards `LINKS` (`:4064-4069`) and `HOST.menu.go` (`:4102-4112`).
- `HOST.start` can open a story at a given moment (`:3895`, `:4031`). At a station in a room it cannot, because the room's clock wins (`:4029-4030`).
- Chromium counts a controller press as a tap (`index.html:1210-1211`), so `window.open` inside a press should be allowed. This is untested on a Quest.
- Ending a session on purpose does not step the AR ladder down (`index.html:1659`, `:1677`).
- A kept place survives a reload for 120 s only (`:5290`).
- `tools/packages/check.mjs:152` refuses page navigation in a story, but not `window.open`.
- We do not listen for the browser's page-to-page AR hand-over (`sessiongranted`). wwiznet's bundle does.

**Recommended way.**
1. **One gate in the shell: `HOST.link(to)`**, next to `HOST.go`.
   - It allows our own stories (with `&t=` and `&explore`), studio scenes, page cards, and `https://` addresses only.
   - It refuses every other scheme, any `user:pass@`, and any `token=` or `key=`. The relay itself accepts `?token=`, so this refusal is our own rule.
   - A story's panel gets a link line (`<p class="link" ...>`), drawn in both twins through `drawStoryEl` (`tools/engine/e6_panels.js:690`). The narration voice skips it.
   - `window.open(` is added to `check.mjs`'s refusals.
   - About 180 lines, plus every story rebuilt and a release.
2. **A reader page in the shell's headset menu**, built like the notebook's. About 320 lines.
   - It shows the title, site, text and pictures.
   - Its "Open in the browser" button opens a new tab inside the press and then ends the session itself.
   - Its content comes from the link's own words or from a `page.json` file. A `page.json` in a package works as it is. One kept in a relay scene must sit under `originals/`, where the relay serves it as a download that `fetch` can still read (`relay/scenes.mjs:205-209`); a browser tab cannot open it there, since a new tab cannot send the password. The alternative is to teach the relay a new file kind, which is a relay change.
3. **An offer to the circle.** About 120 lines, no `FORMAT` change.
   - "Show my circle" sends a quiet message naming a link that the story or scene already holds, never a free address.
   - Others see "Read / Not now".
   - A phone or laptop in the room gets an ordinary link, so no QR code is needed to hand a page to a phone.
4. **A studio link item, kind `k`.** About 600 lines and a `FORMAT` bump.
   - Anyone can press it, visitors too, and a press entry lets any model act as a link.
   - A link never fires from a trigger cube (walking is not a tap). It is never replayed for others or for people who join later.
   - `ITEM_KEY` and its second regex (`e6_items.js:2194`, `:2212`) must learn `k`.
5. **Optional, later: `/api/peek` on the relay.** A preview of an outside page (its title and picture), for listed sites only, and off by default.
6. **Optional, after a worn test: our own `sessiongranted` listener** (about 20 lines).

Steps 1 to 4 come to about 1,200 lines and 1.5 to 2.5M tokens.

**What needs your decision.**
- Whether outside links are wanted at all, and whether the relay may fetch previews from outside sites.
- Whether a room's limited menu also blocks links to our own stories.
- Half an hour with someone wearing the headset, before step 2. It should answer:
  - Does `window.open` from a press work in AR?
  - Does the new tab float beside the scene?
  - Does our room socket survive in the background?
  - Does Enter AR bring the place back?
  - Does `sessiongranted` work?

---

## An order to build it in

How each slice runs:
- One builder, one review and one fix round.
- A slice marked *release* bumps `VERSION`.
- Only one agent at a time may touch `sw.js`, `version.json`, `whatsnew.json` and `index.html`, so two release slices never build at the same time.
- A push waits until the bench headset is idle.

| # | Slice (point) | Needs first | Release | Size | Test |
|---|---|---|---|---|---|
| A | Crowd test (6) | nothing | yes | 2-3M (plan 5M) | `relay/test.mjs --bench` crowd steps; `tools/bench/test.mjs --only crowd`; then `bench.mjs run crowd` |
| B | Author's guide, F1 (1) | nothing | no | 0.3M | an agent writes a two-chapter story from the guide alone; `build --check`; `check.mjs --load` |
| C | One set harness, F2 (1) | nothing | no | 0.5M | shots of hello's ring and of one soil set match their own harnesses |
| D | `//#use` groups, F3 (1): two groups | a diff of the two name lists | yes | 0.5M | `story.mjs` proof for each moved story; `pack.mjs --check` |
| E | Repeated code as parts, F4 (1) | D | yes | 0.5-1M | `same.mjs` shows 0; hello's smoke block |
| F | NETK and hello (2; replaces 1's F6a) | E first is better: both touch hello | yes | 2.5M | `tools/nets/test.mjs` (TSV to pack to TSV, BFS, pick); bench `whole hello` and `budget hello` |
| G | Link gate and panel links, step 1 (7) | nothing | yes | 0.5M | a smoke check; the worn half hour |
| H | Studio Data network and upload row (2, 4) | F | yes, `FORMAT` | 3.5M | a smoke block; a collab round (a selection between two devices); the bench at the near view |
| I | Studio link item, step 4 (7) | G | yes, `FORMAT` | 0.8M | the studio's smoke block |
| J | Reader and circle offer, steps 2 and 3 (7) | G and the worn half hour | yes | 0.8M | smoke and a collab check |
| K | Pictures at scale: KTX2, close-ups, morphs (4) | H, and your meme set measured | yes, and the relay | 1.5M | `relay/test.mjs`; the meme set on the bench |
| L | Exports (3) | F, and your word on rights | no | 1.2M | counts match each story; cdk5's layouts come back exactly; `test-wiz.mjs` unchanged |
| M | Story-to-studio trial (5) | no other builder in hello at the time | no | 1-1.3M | `check.mjs packages/hello --load`; bench `whole hello`; your look |
| N | Panes and state described once, F5 (1) | E | yes | 2M | `panelsame.mjs` exact; a collab round; bench `whole hello` |
| O | Search parts F6b, and one way to paste F7 (1) | E | yes | 1.3M | `panelsame.mjs`; `all.mjs --check` byte-identical |
| P | Timeline as data, and bake, F8 (1, 5) | N | yes | 1.5M | a relay copy retimed, baked, and played the same |

Notes on the order:
- H and I both bump `FORMAT`. Built into one release they bump it once (`networks-65`); built apart they bump it twice.
- F takes the place of the framework's F6a. Airports' and proteins' graph maths moves later, when those stories are reworked. The pass story and the exposome paste airports' model, so they must be rebuilt then.
- D, E, F, M and N all work in hello. Only one builder at a time may be in hello, or the trial (M) uses another small story.
- A to P together come to about 21M tokens by estimate, or 40M or more on our record.

**What could start at once.**
- **A, the crowd test.** You asked for it, it depends on nothing, and since v295 the bench room calibrates.
- **B, the guide**, alongside it. It is docs only, suits a cheap model, and shares no files with A.

After those come G, then C, D and E. Then F and H, which put networks into the studio.

---

## What only a headset can show

- **With 40 people:** frame time and GPU and CPU load; the moment the first bodies arrive; whether 32 name signs are enough. The bench cannot show this with anyone wearing the headset, it shows the left eye only, and room steps need AR.
- **NETK:** what links and pictures cost, the GPU memory of the picture pages, and whether a picture at 1 m is sharp enough.
- **The studio's Data network:** picked with a real ray, and a selection seen at a circle by two headsets.
- **Links:**
  - `window.open` from a press in AR, the tab beside the scene, the room socket in the background, and coming back;
  - `sessiongranted`;
  - how legible the reader is, and how the stick scrolls it;
  - an offer with two headsets and a phone.
- **The trial figure:** whether its animation plays, its frame time, and its place against the stand-in.
- **F5's panes:** fewer whole-card uploads, not more.
- **Everywhere:** sounds and voices stay unheard, and comfort untried, until someone wears the headset.

## What this did not look at

- How Quest Browser handles `window.open`, DOM overlay and `sessiongranted`. Only third-party sources were found.
- No export was run on any story. Which sets survive the GLB exporter, and whether cdk5's data gives the authors' raw coordinates, are open.
- The studio's picking code (`e8_xr.js`) for a new kind of item.
- Whether the two `e5_xr.js` groups use the same part names.
- The counts of repeated blocks (22, 17, 18 stories), the network clouds, globes and cells, beyond the readers' notes.
- The real size of one presence message, and whether the bench's `measure` counts work done for the socket.
- The rights for each dataset, the meme network itself, and how wwiznet treats an extra `image` column.
- How a chapter link would jump the time at a station in a room.
- Every cost figure: all are estimates.
- No test, smoke or bench job was run for this answer, and nothing in the repository was changed.
