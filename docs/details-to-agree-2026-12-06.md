# Details to agree, 6 December 2026

This covers the four parts of your reply. For each one: the choices to agree, what we decided ourselves, and the questions only you can answer. Nothing has been built yet. The research behind it is `docs/seven-questions-2026-12-06.md`.
All of it fits around v296, the 40-person crowd test being built now. Four pieces can start at once with no release. After v296 come the link cards, then the studio's Data network together with a studio link card (the only change to the room's format), then takes.
By estimate it is about 28M tokens. Our estimates have run two to three times low, so plan for 55 to 85M. Every size below is low in the same way.
Twelve questions are at the end. Each can be answered in a word or a line, and our suggested answer is in brackets.

## 1. The storytelling framework, all the way

### Short version

At the end, an author writes five things: `story.json`, a README, the sets (the 3D content), one file of chapters and one file for explore mode. Everything else comes from shared defaults. Any piece can be replaced by writing your own version of it, so nothing limits a story.

The drawing rules ("how many balls", "how to draw many molecules") are a guide with numbers measured on your Quest 3, plus a warning from the bench. They never refuse anything. Much is measured already:
- 100,000 balls held 120 Hz;
- 34 draws an eye is the most any chapter uses;
- near your head, what costs is the pixels lines cover, not how many lines there are.

A hidden test story, `drawlab`, measures the rest in one headset job of 15 to 20 minutes: molecules, labels, meshes, kinds of line, and 100,000 picture points for part 4.

Then come shared drawing parts, with those numbers as defaults a story can change: many balls in one draw, molecules at three distances, links kept within a budget, and many labels in one draw. The studio's network item uses the first of them.

Old stories move onto shared parts only where a check proves they draw exactly the same.

### To agree

1. **Old stories.**
   - Recommended: move an old story only where a check proves the same program or the same pictures. That covers the headset part lists of nine stories, a block every story ends with in 11 stories, and the chapter-list block in 19.
   - Alternative: move all 25 stories onto the defaults now.
   - Why: no story's own version of a shared name equals the shared part (0 of 18, 0 of 13). A bulk move means 25 picture proofs and 25 whole-story headset runs for nothing you would see.
2. **Far molecules as balls.**
   - Recommended: a far molecule is 6 to 25 balls, as *Back into the cell* and CDK5 draw them. The middle distance gets low-detail surfaces, and only the nearest few get full surfaces.
   - Alternative: surfaces at every distance, which caps a crowd at about 100 molecules.
   - Why: thousands of molecules fit only as balls.
3. **Many labels.**
   - Recommended: past about 20 labels on show, they go into one batched draw with the same look.
   - Alternative: one sprite (a flat picture that always faces you) per label, always.
   - Why: each label costs about 50 µs of script a frame, so 200 labels would cost about 10 ms, more than a whole frame.
4. **Panes described once keep two wordings.**
   - Recommended: one description, where page words and headset words may differ, plus a custom row as an escape.
   - Alternative: one wording for both.
   - Why: moved panes stay pixel-identical, and stories keep their own words.
5. **A hidden test story, `drawlab`.**
   - Recommended: a new story, for developer mode and the bench only.
   - Alternative: add its scenes to the crowds test bed.
   - Why: crowds' numbers are a baseline worth keeping unchanged.
6. **The template trimmed to two engine files** (chapters and explore) once the defaults exist.
   - Recommended: delete its five copied engine files.
   - Alternative: keep them as a full example.
   - Why: an author who copies them owns them, so later improvements to the defaults never reach that story.
7. **The final test of the framework.**
   - Recommended: a real story you want next, built only from the guide and the shared parts.
   - Alternative: a throwaway trial story.

### Decided

- **What an author writes:**
  - `story.json` and a README;
  - `src/build.mjs`, about three lines, with `uses` as the one way to take another story's sets;
  - the sets;
  - `e3_story.js`: the chapters (`CH`, `FACTS`);
  - `e4_explore.js`: the scenes, the controls, the state described once (`XDEF`) and the panes described once (`PANES`).
  
  A missing `e1`, `e2`, `e5`, `e6` or `e7` file means the shared default from `tools/engine/defaults/`.
- **Freedom:** every part is opt-in through a `//#use` line. A story replaces a part by declaring the same name and writing `-name`. A set may build any three.js object. The only refusals stay the shell rules that `check.mjs` already makes.
- **The drawing rules are advice:** nothing refuses a count, at build time or at run time. Warnings come from three places:
  - the guide;
  - `bench.mjs budget --against` (an *OVER* row);
  - the dev plan's limits: script +0.3 ms, mean frame +0.5 ms, GPU busy (how busy the graphics chip is) +8 points.
- **Groups are resolved at build time** (`//#use @xr`, `-name`). `main.js` keeps plain `//#use` lines, so `engine.js` does not change and older shells still open the stories.
- **The nine stories' `e5_xr` part lists are one list:** 113 names, in the same order (checked). airports, proteins and spatial share a second list.
- **A duplicate-name check in the story build**, copied from the studio's. Without it, a replaced part the story forgot to drop wins silently.
- **The drawing parts live in `tools/engine/e2_scene.js`**, beside `MOLS`. They read story globals only with `typeof`, so the studio can use them too.
- **Built once, for networks and for any story:** the budget object `DRAW`, links kept within a budget, and the pick grid. They come with the network parts (N1), because the studio needs them first. Balls, molecule crowds, label batches, build slices and the kit's maths come after the lab (P1-6).
- **The shared state keeps the package rule:** a story changes its state's shape only together with its own `v`. Once `XDEF` exists, `build --check` fails otherwise. Part 1 never touches `FORMAT` or `shared.js`.
- **A moved story raises its `needs`** to the release that brings its parts.
- **`.mol` files gain an optional `coarse` ball list.** It is new work in `tools/mol/build.py`. P1-6 first checks that `molParse` ignores an extra header key.
- **The lab uses only the bench's existing steps.** `bench.js` is v296's and stays untouched.
- **Every number in the guide carries its source and a tag:** measured, derived or guess. Fixed after the check:
  - crowds' figures are cited from `packages/crowds/src/README.md` (the point-size note is at :51);
  - ppicell has 20 `.mol` files, not 21;
  - the 400,000-point row is from v240 (98 % GPU and 94 fps from near, 88 % from inside), so that limit depends on the view;
  - 250,000 points is the shipped default, not a measured limit;
  - ppicell's "about 40,000 balls" is unconfirmed;
  - 25 objects, 20 labels and 75 % GPU are our guesses until the lab measures them.
- **Proof that a move changed nothing:** `progdiff.mjs` 0, or `same.mjs` and `panelsame.mjs` 0. Then `bench.mjs whole <key>` on the headset.
- **The guide's own test:** an agent given only the guide writes a two-chapter story. Every place where it had to read code becomes the guide's next fix.

### Questions for the owner

Questions 11 and 12 at the end: the template's copied files, and the framework's final test.

## 2, 3 and 4. Networks in the studio, wwiznet in and out, 100,000 pictures

### Short version

The studio gets a new item, the *Data network*, before any story uses networks. You place it from the Add pane, point at a node to see its name, and press to select it. Everyone at the circle then sees that node and its neighbours lit, with a card showing its large picture, its values and its link.

The studio's upload page reads a dropped wwiznet folder or ZIP: that is how a dataset gets in. Our only additions are two columns, `image` and `url`, which wwiznet reads as plain text. Writing wwiznet out, and exporting a story's data, are built only where and when you name them (your word of 6 December: "we only need this in specific places and i will let you know where and when").

100,000 pictures can be done without much extra work, if each picture seen from afar is a 32-pixel thumbnail. That is about 26 MB to download and 73 MB of headset memory. The selected node loads its own 512-pixel picture.

Your original picture files stay on your laptop. What goes up is one data file, 13 picture pages and a few bundles of 512-pixel copies.

Sharp thumbnails close up come later, once your meme set has been measured. Nothing of this has run on a Quest yet.

### To agree

1. **A new studio item.**
   - Recommended: the *Data network*, a new kind of item beside Small World.
   - Alternative: stretch Small World.
   - Why: Small World is a game about people, with 12 nodes at most. The room's format (a room refuses devices on another) changes once for it, together with part 7's studio link card.
2. **The selection is shared at the circle.**
   - Recommended: shared by default, with *just me* as an option.
   - Alternative: each person's own by default.
   - Why: the screens make the same choice for playback, and pointing things out to a group is the point.
3. **What the relay keeps.**
   - Recommended: the dataset's tables and config as given, plus a data pack, picture pages and 512-pixel bundles made on the laptop. Your originals stay on the laptop.
   - Alternative: the relay serves every picture file.
   - Why: a scene lists 2,000 files at most, and the alternative needs relay changes.
4. **100,000 pictures in the first version.**
   - Recommended: 32-pixel thumbnails, plus a 512-pixel picture of the node you select.
   - Alternative: at most 2,048 pictures, but sharp (64 to 128 px).
   - Why: you asked for 100,000, and sharp ones would need 273 MB or more of headset memory. A 32-pixel thumbnail looks sharp from about 2 m and soft nearer.
5. **Small thumbnails or sharper ones.**
   - Recommended: small, 26 MB to download and 73 MB of memory for 100,000.
   - Alternative: sharper, 134 MB and 146 MB.
   - Why: 40 headsets on one Wi-Fi would fetch about 1 GB instead of 5.4 GB.
6. **Limits.**
   - Recommended: 4 data networks a scene, 100,000 nodes each, 1,000,000 links stored, 20,000 links drawn by default and 60,000 at most.
   - Alternative: set none until the bench has measured.
   - Why: the bench then confirms or raises them. A story that uses the parts sets its own.
7. **Our two extra columns.**
   - Recommended: `image` and `url`, with no suffix, so wwiznet still reads the folder.
   - Alternative: a separate pictures file.
   - We would suggest `image` to wwiznet's maintainers only once it works, and only if you want.
8. **Pictures square and opaque.**
   - Recommended: no rounded corners and no soft edges.
   - Alternative: rounded pictures, at a cost nobody has measured.
   - Why: opaque squares let the graphics chip skip pictures hidden behind others. That is what makes 100,000 plausible.
9. **wwiznet out: settled by you (6 December).** In and out is fine, but only in the places you name, when you name them. So nothing is exported by default: no *Download (wwiznet)* button and no export tool for the stories until you ask for one in a given place. `NETK` keeps a writer for tables, so such a request is small. The stories move onto the network parts later: hello first; cdk5, topo, soil's data, qubits and mutation never.

### Decided

- **Two shared parts.**
  - `NETK` goes in `tools/engine/e1_head.js`. It reads and writes wwiznet's tables, holds a one-file data pack and the graph maths, and provides the pick grid and budgets that any call can override.
    - The pack is a `.bin` file. Every index in it is a 32-bit number, so going past 100,000 later needs no new format.
    - `NETK` uses no three.js, so the Node tools can run it too.
  - `NETD` goes in `e2_scene.js`. It draws the picture points, discs, glow, links and the selection.
  - Both go into existing parts files, so the engine's version number does not change.
- **Layouts:** a layout shown in a room is stored, never computed on each device, because Node and Chromium give different numbers. Nothing thins out or vanishes as a head comes near; only texture detail drops.
- **The item:**
  - kind `w`, in a new file `tools/studio/engine/e6zp_dnet.js`, saved as `datanets` in `layout.json`;
  - placed 1.5 m in front of you, 2 m across;
  - moved, turned and sized like a shape; a locked one refuses.
- **The selection** lives in the item's record, as a screen's `play` does.
  - It is never saved and makes no Undo step.
  - `sync: 'own'` keeps it on this device. No new room key is needed.
  - A device holding a different pack ignores it and says the network changed.
- **The room's format:** the next number after v296 lands. Today `networks-64` stands in both `dev` and v296's worktree, so it will probably be `networks-65`. It is bumped once, together with part 7's studio link card.
- **Picking** follows the screens' pattern.
  - With editing on, a press selects the item. Otherwise it picks a node, for visitors too.
  - Hover picks at most every 100 ms. Nothing is picked while the item glides.
- **Drawing:**
  - pictures are opaque points written to depth, with no `discard`, as large as the chip's point limit allows (read at load);
  - links are additive, strongest first, in one draw range;
  - the selection's links are drawn in a second draw of at most 4,000;
  - in all, about 18 draws an eye.
- **The card** is a canvas of at most 512 px, redrawn only when the selection changes. Its `url` line becomes a link card through part 7's gate.
- **Fetching** uses `cache: 'no-cache'`, so the relay answers 304 when nothing changed. The studio's default, `no-store`, would download 26 MB at every opening.
- **Picture pages:**
  - KTX2 in its small mode (ETC1S, a compressed picture format): 4,096 x 2,048 px, holding 8,192 thumbnails of 32 px each;
  - thumbnails grouped by where their nodes sit, and pages drawn nearest first;
  - made on the laptop with the encoder we already ship, and stored as `.bin`, a kind the relay already accepts.
  
  Measured here on made-up tiles:
  - 1.99 MB a page;
  - 31.6 s to encode on one core;
  - 35 ms to unpack;
  - the same bytes on every run.
  
  That is about 1.4 bits a stored texel (a texel is one pixel of a texture) once the smaller copies are counted. The first figure, 1.89, counted only the full-size level.
- **Thumbnails may bleed into their neighbours** at the smallest mipmap levels (the smaller copies of a texture used far away). N1 checks this. If it shows, each thumbnail gets an edge, or the page gets fewer levels.
- **The selected node's 512-pixel picture** comes with one byte-range request from bundles of at most 256 MB. Uploads stream to disk on the relay (`relay/server.mjs:2486`), so a bundle costs no relay memory; the check's worry came from a small-body reader at :2244. The upload limit is 512 MB.
- **A device whose chip takes neither ETC2 nor ASTC** shows discs instead of pictures. Uncompressed pages would need 546 MB.
- **wwiznet in** follows wwiznet's guide:
  - `id`, `x y z` and up to 8 named layouts, `color`, `name` and the type suffixes;
  - edges by `source` and `target`; links with unknown ids are skipped and counted;
  - `config.json` is read only at version 1;
  - `data_description.txt` is shown on the card;
  - a ZIP is read with the studio's fflate.
  
  Without `x y z`, the laptop makes a seeded layout for up to 20,000 nodes.
- **Converting runs in Chrome or Edge on a laptop.** The encoder is untested in Safari and Firefox. A headset says *Convert on a laptop*.
- **wwiznet out** writes `nodes.tsv`, `edges.tsv`, `config.json` (our look as the preset `studio`), the description and the 512-pixel pictures, up to 512 MB. Values match to 32-bit floats.

### Questions for the owner

Questions 3, 4 and 5 at the end: your meme set, the relay's disk, and who may select.

## 5. Recordings in stories ("takes")

### Short version

A take is you, recorded in the headset while a story plays: your head, both hands and your voice. It is kept in a copy of the story on the relay and plays in step with the story. It pauses when the story pauses and jumps when you jump, and at a circle everyone sees it at the same spot. It appears as the room's mannequin in your colour, at your height, standing where you stood. Laptops and phones hear the voice only.

To make one, you stand where the guide should stand and press *Record a take* on the menu. You talk and point while the story plays, then open the menu and press *Keep*.

The riskiest part is already proven. Your voice note of 30 November came from a Quest 3 in AR while a story played, and its microphone recording is fine.

The first slice is one shell release after v296. It changes no story and not the room's format. Placing a take on a page, and putting a take into a story for everyone (only with your yes), come after it.

### To agree

1. **Where a take lives.**
   - Recommended: in a copy of the story on the relay.
   - Alternative: with the story itself, for every device that knows the relay's password.
   - Why: a circle already plays a copy for everyone, and the story stays untouched.
2. **How a take is made.**
   - Recommended: recorded in the headset while the story plays.
   - Alternative: recorded in the studio, or imported from a motion file and a sound file. Import can come in T2.
   - Why: the headset has the head, the hands and a microphone that is proven to work.
3. **Timing.**
   - Recommended: alongside the story; it pauses and jumps with it.
   - Alternative: a take that holds the story while it talks.
   - Why: alongside is what you asked for. Holding would be a second kind of take, later.
4. **The figure.**
   - Recommended: the room's mannequin, as the tutorial's guide is drawn.
   - Alternative: your own avatar. That needs a model loader, so it comes later as T5.
5. **The narration during a take with a voice.**
   - Recommended: as when you recorded. If the narration was on, both play; if it was off, the narration goes quiet for the take.
   - Alternative: always quiet.
   - Why: viewers hear what you heard while recording.
6. **On laptops and phones.**
   - Recommended: the voice only.
   - Alternative: the figure too.
   - Why: a page has no life-size place to put it.
7. **Placing a take.**
   - Recommended: it plays where and when you recorded it; to change that, record again. Time and place can be fine-tuned on a page in T2.
   - Alternative: a placing tool in the headset first.
   - Why: this is the easiest way.

### Decided

- **The microphone works on the Quest.** Note 20261130-104953-iphc was made in AR, in Quest Browser 157, with the exposome playing and the narration on. It holds a good 48 kHz recording that started 0.13 s late. Whether the Quest asks for permission inside a session is still untested.
- **Recording uses MediaRecorder** at 48 kbit/s, as the notebook does (`notes.js:129-180`).
- **The voice becomes an MP3 on the relay**, through the relay's existing sound route (96 kbit/s mono).
  - Why: MediaRecorder's WebM file has no duration, so it cannot be seeked reliably.
  - It converts only because the relay's ffmpeg names its reader `matroska,webm`, so the smoke block converts a real MediaRecorder file.
  - A relay without ffmpeg greys out *With my voice*.
- **Poses:** the head and both grips, 30 times a second; a tracked hand without a controller uses its wrist. They are rounded as the studio's records are.
  - Poses take about 250 KB a minute and the voice about 700 KB.
  - A take is at most 10 minutes, so its poses stay under the relay's 4 MB limit for recordings.
- **Files in the copy's folder:**
  - `recordings/takes.json`, the list. It is a file of its own, so the copy's editor cannot drop a take.
  - `recordings/take-<n>.json`, the poses.
  - `sounds/take-<n>.mp3`, the voice.
  
  The relay already accepts these paths and does not change. `HOST.arrange.put` for JSON files is new code. The voice's path is read back from `upload()`, because the relay rewrites names.
- **Clock:** a take runs on `APP.t`, the clock that the timeline, `#key&t=` and the room use, in story mode only.
  - Each take keeps pairs of take time and voice time, written at the start and at every resume.
  - The pairs absorb the microphone's late start and its pause delay. That delay is unmeasured on the Quest.
- **Where the figure stands:** on the floor under the story's frame, which is the rig plus the scene's grip offset.
  - It never follows the scene's size, zoom or turn.
  - At a circle that spot is the circle's spot.
  - It is read at most 10 times a second, because `xrPose()` allocates.
- **The figure** is a body set from `bodies.js`.
  - It is sized to the take's eye height and carries a small "recorded" sign.
  - It dims within 0.6 m of a viewer's head and hides within 0.35 m, as the tutorial's guide does.
- **The voice** plays through the shell's sound (`HOST.audio.fx()`), placed at the figure's head.
  - It is kept within 80 ms of the take's clock, as the studio does.
  - It follows the Sound and Narration switches.
  - No new audio context.
- **When the story changes:**
  - paused: the figure holds still and the voice pauses;
  - a seek or a chapter jump: the figure's feet are planted again and the voice moves to the new place;
  - explore mode, the Stories screen or a headset away from the story: the take is hidden and silent.
- **Code:** a new shell module, `takes.js` (`HOST.takes`), loaded on demand and called from the session's frame hook beside the spaceships. No story file changes and `engine.js` does not change. Every story with `arrange` gets takes.
- **No change to the room's format.** A station already names its copy, and writing it again makes every device read the copy again.
- **Stopping:**
  - A recording stops when you open the menu, at the story's end, at a seek, in explore mode, at a change of story or when the session ends. The last 0.5 s is trimmed.
  - At most 4 takes play at once, and a copy holds at most 30.
  - A take recorded on an older version of the story says so in the list.
  - Recording is a developer-mode feature, like *Copy to relay*.

### Questions for the owner

Questions 6, 7 and 8 at the end: where takes live, the narration during a take, and a take made public.

## 7. Link cards

### Short version

A link card shows a title, a line or two of text, sometimes a picture, and the site's name. On a laptop or phone, one click opens the page in a new tab, and the app stays open in its own tab.

In a headset, opening a page means leaving AR. So the first press turns the card into "This leaves the headset view", and a second press opens the page. Coming back is one press of Enter AR in our tab. There the story waits, paused; in a room, the room's clock goes on.

In a shared room everyone sees the card, but opening it is only yours: nothing is sent to the others.

There are two releases. First come the shell's cards, on the Stories screen and in a story's panel, with no change to the room's format. Then comes a link card item in the studio.

Nobody has tested what Quest Browser does when a page opens from inside AR. So half an hour with someone wearing the headset should follow the first release.

### To agree

1. **Order.**
   - Recommended: the shell's cards first.
   - Alternative: the studio card first.
   - Why: every card needs the shell's gate, and the studio card can then share the network item's format change.
2. **Two presses in a headset, one click on a page.**
   - Recommended: two presses in a headset (the card turns back by itself after 8 s), one click on a page.
   - Alternative: one press everywhere.
   - Why: a stray press costs you AR, and in a room your view of the circle.
3. **The story when you leave.**
   - Recommended: outside a room it pauses. In a room you come back at the room's moment.
   - Alternative: it plays on.
4. **Who may open link cards in a room.**
   - Recommended: everyone, guests too.
   - Alternative: only people with the full menu.
   - Why: opening is each person's own.
5. **Outside `https` pages only, for now.**
   - Recommended: yes.
   - Alternative: cards may also go to our own stories. That is about 0.1M more, and in a room it would change the circle's story for everyone.
6. **Pictures only from our own files** (the story's package, the scene's files).
   - Recommended: yes; nothing is fetched from the linked site before a press.
   - Alternative: a preview of the site's own picture, fetched through the relay.
7. **Google and YouTube addresses.**
   - Recommended: allowed as links. The app itself still loads nothing from Google.
   - Alternative: refused.
8. **Where the Stories-screen cards are listed.**
   - Recommended: in `index.html`, beside the Studio card. A new card means a small release.
   - Alternative: each card as a package of its own. That is about 0.3M more, and every list of stories must learn to skip it.

### Decided

- **One gate:** `HOST.link(to)` in `index.html`, used by every card. `check.mjs` refuses `window.open(` in a story; no built file calls it today.
- **The address rule:**
  - `https` only, at most 2,000 characters;
  - no `user:pass@`;
  - no parameter named like a token, key, password or signature, and none starting with `x-amz-`. This keeps the relay's password and signed storage links out of cards.
  
  A refused address draws a plain card that opens nothing. `check.mjs` keeps an identical copy of the rule, and both copies are tested against the same list.
- **The press opens the page at once**, inside the press (`window.open(url, '_blank')`), not through `HOST.go`, which waits. `opener` is cleared inside a `try`, since browsers may refuse that.
- **Links inside a story's panel on a page** go through the gate, so the page itself never navigates.
- **In a headset:**
  - If the page opened, the shell ends the session itself, which does not step the AR/VR fallback down.
  - If the browser refused, the session stays and the card says so.
  - Ending from the bare Stories screen, with no story loaded, gets its own path in the shell, and the smoke check covers it too.
  - A developer address word, `#linkend=keep`, lets the worn test try keeping the session instead.
- **The place is kept in case the browser drops our tab.** A new writer keeps the place for 30 minutes; today's keep is 120 s, so `restoring()` learns the reason "link". The place lives in the tab's session storage, so it survives a reload of the tab but not a closed tab.
- **Never on the bench:** in bench mode and in the performance run, `HOST.link` opens nothing and says so.
- **Nothing of a link is shared or stored:** not in `state()`, a room key, an effect or a log line. The narration never reads a card (`.linkcard` joins the voice's skip list).
- **A card in a panel** is `<a class="linkcard" href=… data-site=…>` with a picture, a title and text, drawn in both the page and the headset versions (the headset one in `drawStoryEl`). The pass story writes every card in both languages.
- **The studio card:**
  - kind `k`, saved as `links`;
  - at most 20 a scene, each a 768 x 480 canvas of about 2 MB;
  - with editing off anyone can press it, visitors too, and the press leaves no record in the room;
  - a trigger cube may show or hide it, but never opens it.
- **Not now:** the reader page in the headset menu, the relay's page preview, and the "Show my circle" offer.

### Questions for the owner

Questions 2, 9 and 10 at the end: the event, which pages, and who wears the headset.

## The order

### What may run side by side

- This machine has 4 cores, so at most two agents run at once (the cores less two). v296's builder is one of them until it is done.
- Never side by side:
  - two slices that edit the same source file;
  - two release slices (only one agent at a time touches `sw.js`, `version.json`, `whatsnew.json` and `index.html`);
  - two slices that edit `shared.js`, or a format change beside any other `shared.js` change;
  - two builders in hello.
- In `tools/engine/` and `tools/studio/`, slices that edit different source files may run side by side in separate worktrees. The built files are rebuilt after a merge, never merged by hand: `engine.js`, `home.js`, every `main.js`, `stories/studio*.js` and `packages/index.json`.
- One headset job at a time. No builder measures while another does, and nothing is pushed while a job runs or waits.
- If the 40-person event runs on `dev`, no release lands there in the two days before it, and the format change not in the week before. On `main`, nothing here reaches it until you say.

### Slices

| Slice | What | Main files | Release / format | Test | Size, est. (plan for) | Beside |
|---|---|---|---|---|---|---|
| N1 | Network parts `NETK` and `NETD`; the shared `DRAW` budget, links and pick grid; `tools/nets/`: loader, a generated 100,000-node test set, test, SPEC | `tools/engine/e1_head.js`, `e2_scene.js`, `engine.js` on branch `nets`, `tools/nets/*` | none alone; goes out with N2 | `tools/nets/test.mjs`: tables round trip to the same bytes; graph maths; pick against brute force on 100,000; pages the transcoder reads. Also `pack.mjs --check`, and `all.mjs` with no `main.js` changed | 1.5M (3 to 4.5M) | v296, P1-1, P1-2, P1-3, L1; not P1-6 |
| P1-2 | `drawlab`: one scene per kind of drawing, with count and size ladders, 100,000 picture points among them; plan `bench/plans/drawlab.json` | `packages/drawlab/`, `packages/index.json`, the plan | none (a package) | `build --check`, `scan --check`, `check.mjs --load`; one contact sheet; one headset job of 15 to 20 min after v296's crowd run | 1.9M (4 to 5M) | v296, N1, P1-1, P1-3 |
| P1-1 | The author's guide `AUTHORING.md` and the drawing rules `DRAWING.md`, each number with its source and tag | `tools/packages/`, the template's README, one line in AGENTS.md, one number in `docs/agents/stories.md` | none | a cheap agent checks every cited number; a trial author builds a hidden two-chapter story from the guide alone (never committed) | 0.8M (2 to 2.5M) | any slice (docs only) |
| P1-3 | Groups at build time (`@xr`, `-name`), shared defaults, duplicate-name check | `tools/engine/groups.mjs` (new), `parts.mjs`, `story.mjs`, `hooks.mjs`, `tools/engine/defaults/` | none | `all.mjs --check` (every `main.js` byte-identical), `test-groups.mjs`, `hooks.mjs --check` | 0.6M (1.2 to 1.8M) | v296, N1, P1-1, P1-2; not P1-4 or P1-5 |
| L1 | Link gate and the shell's cards | `index.html`, `tools/engine/e6_panels.js`, `tools/voice/`, `check.mjs`, smoke; rebuilds every story, `home.js`, `engine.js` and the studio | release (v297) | one smoke check: page click, pretend headset off the origin, bare Stories screen, bench refusal, `check.mjs` refusal. Also the builds' `--check` and a bench picture | 0.9M (2 to 2.7M) | non-release slices that leave `e6_panels.js` alone |
| Worn half hour | Press cards in AR and in VR, alone and in a room, and in the installed app; try `#linkend=keep` once | none | none | a person wearing the headset | no tokens | none |
| N2 + L2 | The studio's Data network item, then the studio link card, on the same branch | new `e6zp_dnet.js` and `e6zp_link.js`; `e6_items.js`, `e4_files.js`, `e8_xr.js`, `e7_explore.js`, `e9_panels.js`; the test scenes; the format line in `shared.js`; docs | release (v298), the one format change | smoke blocks `datanet` and the studio's; one collab round (A selects, B sees); headset: the 100,000-node test set at the fixed and near views, `budget`; a 20-card scene's texture memory | 3.6M (7.5 to 10.5M) | non-release slices only |
| T1 | Takes: record and play | new `takes.js`, `tools/takes/make.mjs`, `bench/probes/takes.js`; `index.html`; `shared.js` (menu rows); the relay's file list | release (v299) | smoke block `takes`: fake microphone, a real MediaRecorder file converted, the figure within 2 cm, the voice within 0.15 s. Headset probe on a synthetic take; then you record one | 2.5M (5 to 7.5M) | non-release slices |
| N3 | Laptop converter and upload row (wwiznet in) | `e7b_upload.js`, `ktx2.js`, `e6zp_dnet.js` | release (v300) | studio smoke with a converted folder; `test-ktx2.mjs` for ETC1S; your meme set on the bench | 2.2M (4.5 to 6.5M) | non-release slices |
| N4 | wwiznet out, only where and when you name it (a *Download* button, a story's export) | `tools/nets/`, the place named | as needed | counts match; layouts come back exactly | small, each | on request only |
| P1-4 | One set harness | `story.mjs`, two new files | none | hello's ring and a soil set match their own harnesses | 0.5M (1 to 1.5M) | after P1-3 |
| P1-6 | Balls, molecule crowds, label batches, build slices, the kit's maths, `.mol` coarse balls; `drawlab` moved onto the parts | `e2_scene.js`, `kit.js`, `tools/mol/build.py`, `engine.js`, the studio | release | `test-draw.mjs`; an A/B job in `drawlab`; `all.mjs --check` | 2.8M (5.5 to 8.5M) | after the lab's numbers; not beside N1 |
| P1-5 | Shared code as parts; the provable moves (the end-of-story block in 11 stories, the chapter-list block in 19) | `e3_story.js`, `e7_app.js`, `hooks.mjs`, the moved stories | release | `progdiff` or `same.mjs` 0 for each moved story; the every-story run; `whole` for the moved ones | 1M (2 to 3M) | not beside another release |
| P1-7 | Panes and state described once (`PANES`, `XDEF`) | `e4_explore.js`, `e6_panels.js`, `e7_app.js`, `story.mjs`, hello, plus qubits or soil | release | `panelsame` exact; one collab round; `whole hello` (fewer whole-card sends) | 2M (4 to 6M) | the only builder in hello; not beside L1 |
| P1-8 | Search parts; one way to paste other stories' sets (`uses`) | `e4`, `e5` and `e6` parts, `story.mjs`, the pasters' `build.mjs` | release | `panelsame` 0; `all.mjs --check` byte-identical | 1.5M (3 to 4.5M) | after P1-7 |
| P1-9 | The timeline as data, and `bake.mjs` | `e3_story.js`, `tools/engine/bake.mjs`, hello | release | hello unchanged in `same` and `panelsame`; a retimed copy, baked, plays the same | 1.5M (3 to 4.5M) | after P1-7 |
| T2 to T4 | Takes: placed on a page; moved in the headset, with pointing; baked into a story with your yes | `index.html` (the copy's editor), `takes.js`, `shared.js`, `tools/takes/bake.mjs`, `check.mjs` | releases, no format change | `takes` smoke block extended; `collab --arr`; `whole <key>` | 2.6M (5 to 8M) | not beside another release |
| N5 | Sharp thumbnails near you, morphs between layouts, labels, ribbons | the studio, `NETD` | release | your meme set on the bench | 1.5M (3 to 4.5M) | after your meme set is measured |
| P1-10 | Final test: a new story built from the guide and the parts only | `packages/<new>/` | none | `check --load`, `whole`, `budget` | 0.8M (1.6 to 2.4M) | after P1-6 |
| P1-11 | Refresh the budgets and the guide's numbers | `tools/bench/budgets/quest-3.json`, `DRAWING.md` | none | `budget --stale` empty | 0.3M, plus 30 min of headset | after P1-6 |

### The sequence

1. **Now, beside v296.** One slice at a time, because two agents fill the machine:
   - N1 first, because it leads to the studio, your priority;
   - then P1-2, so the lab is ready when the headset is free;
   - then P1-1 and P1-3.
   
   None needs a release; N1's `engine.js` stays on its branch.
2. **When v296 is pushed and its crowd run is done:** the `drawlab` job, 15 to 20 minutes on the headset.
3. **v297: L1.** Then the worn half hour, with a person.
4. **v298: N1, N2 and L2 together.** This is the one format change. Then the 100,000-node test set on the headset. If the near view goes over 8.33 ms, the first version ships 16-pixel thumbnails (17 MB of memory) instead.
5. **v299: T1.** Then you record a take.
6. **v300: N3.** Then your meme set on the bench, and N5 after it. N4 (wwiznet out) only where and when you name it.
7. **The framework's releases:** P1-6 once the lab's numbers are in, then P1-5, P1-7, P1-8 and P1-9, with T2 to T4 between them. P1-4, P1-10 and P1-11 need no release and fit any free slot.

The version numbers are expected ones; they shift if another release comes in between.

### Releases, format and headset time

- **One change to the room's format in all of this:** v298. v296 has none today (`networks-64` in its worktree), and N2 reads the number again once v296 lands.
- **Releases merged:** N1 with N2 and L2.
- **Headset time:** each release costs about 25 minutes for the automatic every-story run, plus the slice's own job.
- **Sizes:** about 28M by estimate: framework 14M, networks 7.7M (N4 left out until asked), takes 5.1M, links 2M. Ours run two to three times low, so plan for 55 to 85M. The first wave (N1, P1-2, P1-1, P1-3) is about 4.8M by estimate, 10 to 14M on our record.

## All questions for the owner

1. Is this order fine: link cards, then the studio's Data network with the studio link card, then takes, then the converter and the framework's releases? (yes)
2. The 40-person event: which site, and when? (`main` or `dev`, and a date)
3. Your meme set: about how many pictures and links, and does it have its own layout (`x y z`)? (two numbers, and yes or no; above 20,000 nodes the first version needs a layout)
4. Is there about 5 GB free on the test relay's disk for 512-pixel copies of 100,000 pictures? (yes; no means 256-pixel copies, about 1.5 GB)
5. At a circle, may anyone select nodes for everyone, or only staff? (anyone)
6. Takes: kept in a copy of the story, or with the story for every developer device on the relay? (copy)
7. While a take with your voice plays: the narration as it was when you recorded, or always quiet? (as recorded)
8. May a take of yours (your voice and your motion) ever go into a story's package, public in git and on the site, with your yes for that take? (yes, per take)
9. Which link cards first, and where? (the lab's site on the Stories screen; "Read the paper" in micro's and pet's last chapters, whose credits already cite the papers)
10. Who can wear the headset for half an hour after link cards reach `dev`, and when? (a name and a day)
11. May we delete the template's five copied engine files once the shared defaults exist? (yes)
12. The framework's final test: a real story you want next, or a throwaway trial? (a subject, or "trial")

## What only a headset can show

- Every drawing number from `drawlab`: frame time, slow frames, how busy the graphics chip is, the point-size cap, and whether WebGL 2 paths run.
- The 100,000 picture points:
  - frame time at the fixed and near views and from inside the cloud;
  - memory with 73 MB of pages;
  - how 32-pixel thumbnails look at 1 to 3 m, and whether they bleed;
  - picking among dense nodes with a real ray;
  - a selection seen by two headsets at a circle.
- Molecule crowds changing level without popping; balls and fades near the head; batched labels that are legible and do not stall on their first draw.
- Takes:
  - the voice in step with the figure and the story (unheard until someone listens);
  - the microphone's permission prompt and pause delay;
  - narration leaking into a recording;
  - where the figure stands against a viewer.
- Link cards:
  - whether a press in AR may open a page;
  - whether the session ends or stays;
  - whether our tab and its room survive in the background;
  - coming back with Enter AR;
  - the installed app, and a phone in AR.
- The bench cannot show any leaving or coming back: nobody wears it, and it refuses outside pages on purpose. It shows only the left eye and plays no sound. Everything here is untested until someone wears the headset.
## The owner's answers (6 December 2026)

- **Yes to all** suggested answers (1, 4, 5, 6, 7, 8, 11).
- **2, the event:** on `main`, with perhaps a newer push to `main` before it (the owner's word moves `main`; every suite a change
  touches runs first, AGENTS.md "Testing"). No date yet.
- **3, the meme set:** about 25,000 nodes for now. That is above the first version's 20,000 for a layout made on the laptop,
  so N3's seeded layout takes up to 50,000 nodes (a set with its own `x y z` needs none).
- **9, link cards:** "just one card with a test for now, can go to stories.lbi-netmed.com for now, should be placeable like a
  story card now but different look since its a link"; asked which placing, the owner chose **placed in the studio**. So the
  studio link card (kind `k`) and the shell's gate `HOST.link` come first, as v297, with their own format change
  (`networks-65`); the Data network changes the format again in its release. No Stories-screen link card for now.
- **10, the worn half hour:** the owner, on 7 December 2026.
- **12, the framework's final test:** an existing story, perhaps airports, moved onto the framework from the guide and the
  shared parts.
