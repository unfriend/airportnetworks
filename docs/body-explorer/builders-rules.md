# For every builder of "Inside us" (packages/inside)

Read first, in this order: `packages/inside/src/SPEC.md` (the contract, binding); your part's design in
`$FB/parts/design-*.md` (written by a colleague; the SPEC wins where they differ);
`tools/packages/AUTHORING.md` lines 2400 to 2670 (how a film story is made, and what went wrong before); `tools/forms/README.md` (the model kit);
`tools/engine/SPEC.md` lines 4060 to 4330 (the light and its makers). Then the giver story's own `src/notes/*.md` for what you take over.

**The bar.** The owner wants work that someone who does this for a living is impressed by, and the visual fidelity of the flu story
(`packages/infection`). You are an artist first: study real references (photographs of the real thing, micrographs; fetch them, look at them; sources that
answer from here: the Wellcome API, `openi.nlm.nih.gov` one query at a time, PMC figures; helpers and pictures in
`$S/ref`), get a rough version on screen early, then spend MOST of your time looking and mending: render, zoom in, crop, compare with
the reference and with the flu story's frame, name the worst thing, mend it, look again. At least four rounds. If a thing still looks off after a few
tweaks, throw it out and build it another way. Look at your pictures with the Read tool at 1280x800 or as crops at full size, not only as thumbnails.
View frames one after the other where something moves or hands over. The page and the headset (`--headset`, or no lens) both.

**Where you work.** Your own worktree and branch, named in your brief; never another checkout. Start every command with `cd <your worktree> &&`.
Your files only; what you need from another part goes into your report. Temporary files, downloads and pictures: your own folder
`$FB/look/<your name>/` (pictures) and `.../fb/src/<your name>/` (downloads). Append a line to
`$FB/log/<your name>.md` after each step (shell redirect), so nothing is lost if you are cut off.

**Tools.** `node tools/engine/shot.mjs inside <set> ...` draws one set alone, with its light (`--headset`-like: no `--lens`; `--p name:value`; `--sweep`). In the
story: `node packages/inside/src/build.mjs && node tools/packages/scan.mjs`, then `tools/story/shot.mjs`. Python models: `node tools/forms/python.mjs <script.py>`
(set up already, with nibabel, xatlas, triangle). Playwright is there (Chromium in software: keep it to one page at a time, `--jobs 1`; six builders share 4 cores and 15 GB:
no job over 4 GB of memory, and prefer small pictures while you search and large ones when you judge).

**Rules.** No `rm`, `git stash`, `git reset --hard`, `git clean`, `git checkout -- <file>`, `kill`, `pkill`, `git push`, no bare `sleep` (a wait is
`node -e "setTimeout(()=>{},N)"`); a long command runs under `timeout` with at most 590 s, in the foreground; never end your turn while a command of yours still runs. No
recursive grep over the whole repository: name folders. Large files (SPEC, main.js, engine parts) by Grep and line ranges. Change nothing outside `packages/inside/` unless your brief says
so; never `index.html`, `shared.js`, `sw.js`, `engine.js`, `film-layer.js`. Commit by explicit paths, often, on your branch; end the commit as your session's attribution says; no model names in files. No bench commands, no logbook, no
notes. No report files: your final message is your report. No patient data, no personal data in any request to an outside service; no pictures of real people into the repository. Data files need a source and a licence that allows it
(CC0, CC BY, public domain, or our own numbers), named in the model file's first lines and in your notes.

**Your final report** (under 700 words): what stands; the paths of at most 6 pictures that show it best and 3 that show its worst (full size, in your look folder); what you threw out and why; numbers (triangles, draws, MB
per state; nearest to the seat); what you changed of the contract; what is still weak, honestly, worst first; what another part must do for you.

## The push window (26 December, 18:16 to 18:56 UTC, longer than first said)
Everything we made exists only on this machine. The push checks need the processors for ten minutes. By 18:14 UTC (`date -u`): commit a state that matches (sources, data, built files) and opens. From 18:16 to 18:56 start nothing heavy: no Python generators, no browsers, no builds; read, plan, write code, look at pictures instead. A run under way may end. Then go on as before.

## Two lists every one of us keeps (26 December, 18:25 UTC)
- `packages/inside/src/ties.json`: a script of ours (models/, wings/) that reads a file of another story is named there with what it takes; `node tools/engine/uses.mjs --check` (30 s) says when one is missing. Add your line in the same commit.
- `packages/inside/src/state-shape.json`: the shape of the shared state. Whoever adds a field to `state()` raises COLLAB_V and runs `node tools/spec/contract.mjs --write-states --packages inside` (15 s).

## Still one push round (26 December, 18:58 UTC)
- Until 19:04 UTC: nothing heavy (the checks' first part has a time limit).
- 19:04 to 19:30 UTC: heavy work again, but ONE heavy process per builder at a time (one browser, or one Python; no parallel runs), started with `nice -n 10`.
- After 19:30 UTC: as before.
- Merge `fullbodyexplorer` before you go on: it holds all your newest work, the clothed figures, the zoom builder's planner and two mended rule tests.
- A quick picture of one place, without waiting for the levels below: `node $FB/spot.mjs <end> <lw> <open|closed|glass> <out.jpg>` (13 s for the heart at -5.2).

## THE quiet window (26 December, 19:56 to 20:22 UTC): nothing heavy at all
With one process each the machine still stood at a load of 25 and the push checks ran out of time. Until the branch is on GitHub all our work lives on this one machine. So from 19:56 to 20:22 UTC: no Python, no browser, no build in a loop; reading, writing code, notes. Commit what opens by 19:52 UTC. After that push the checks take 6 minutes instead of 21, and we will not need such a window again.

## Quiet window (26 December, 22:50 to 23:04 UTC)
Nothing heavy: no Python, no browser, no build. A run under way may end. Reading, writing code, notes, looking at pictures. The push checks need the processors for ten minutes; without them three hours of everybody's work live on this one machine only.

## After the pause (26 December, 23:50 UTC)
- A usage limit stopped everybody at 23:36; nothing is lost, your uncommitted files lie where they were. Joined into `fullbodyexplorer` by then: fe601c9a (shell 5fe428c7, organs df2e9dd0, flesh fa3a6f5f, outside ab69f6d7, nets ec9facd3, zoom 6a9c8778). Merge it before your next `join`.
- Joining cost a hand-made repair twice: `sets/trip.js` (its uA stands at nought now, so it has no part in the air's mix; its names and the tags have a uA of their own) and `sets/organs.js`. Keep both when you merge.
- Before `join`, all of these at the same time, about a minute: `build.mjs --check`, `tools/packages/scan.mjs --check`, test-tree, -data, -order, -hand, -net, `tools/packages/check.mjs packages/inside`, `tools/engine/uses.mjs --check`.
- Commands: nothing in the foreground longer than about a minute; long Python runs in parts, or in the background with their log in your look folder. One heavy process at a time still holds, with `nice -n 10`.
- 27 December, 00:20 UTC: `nice -n 10` counts at last. This machine weighs whole sessions (sched_autogroup), so a nice inside a session was worth nothing against another one; a small helper of mine (fb/usher.sh) now hands every process of nice 5 or more on to its session. So: start EVERY heavy command and every browser with `nice -n 10`, always; what is not niced takes the push checks' time away (they failed at 00:12 for that alone). While the push checks run your things go slowly: that is meant, do not start a second one beside it.

## Heavy commands stand in one queue (27 December, 00:20 UTC, binding)
Ten builders at once brought four processors to a load of 21 and the memory to 1.3 GB: everything ran five times slower than it need. From now on every heavy command goes through
`$FB/heavy.sh <MB> <command ...>`: anything that opens a browser (look.mjs, shot.mjs, film.mjs, spot, test-links, test-ride: 1500), Python over 300 MB (its real peak: say it honestly), a whole build with bakes (1000). Three run at the same time, each when its memory is free; it gives nice 10 by itself and passes your command's exit code on.
- It may wait up to 9 minutes (`WAIT=<s>` changes that; exit 75: no place, nothing was started). So start it in the BACKGROUND with its output in a file of your look folder, and write code, read or look at pictures meanwhile; or in the foreground with `WAIT=60`.
- Light things need no queue: node checks without a browser, --check runs, git, greps, single python pictures.
- Several widths in ONE look.mjs call are far cheaper than several calls: a page costs 20 to 40 s before its first picture.
- While the push checks run (the file fb/QUIET is there) no new heavy command starts: write code then.
- What runs at this moment may end by itself.

- After a join the coordinator finds data/links_<wing>.bin behind its wing again and again (26 December: globe, heart, liver, nose): the headset then links programs while the view moves. Whoever changes a material, a shader or a set runs `heavy.sh 1500 node packages/inside/src/programs.mjs --only <wing>` as the LAST thing before 'join' and commits the file with it.
- 01:30 UTC: heavy.sh keeps the order now (first come, first served; one whose memory is not there lets the next by) and waits 900 s by default. A page that stays open (live.mjs) has one place of its own beside the three, 20 minutes at most.

## Pictures from the Quest 3 itself (27 December, 02:05 UTC): use this before a browser here
The queue for browsers is long (fourteen waiting), the headset is free most of the time, and what it shows is the truth: its colours, its view, its frame times. So:
`$FB/hs/shoot.sh <your worktree's word> '<places>' [seconds a place]`
for example `shoot.sh brain '[["w.brain",-2.9,"open"],["w.brain",-6.4,"open"],["hall",null,"glass",true]]' > look/brain/s1.txt 2>&1` in the background: end, lw (null = home), closed|open|glass, true = with the network; at most 16 places, the ones you changed.
- It sends your worktree as it lies there now (build first; nothing half written), waits its turn behind the others, then takes some 10 s a place and 40 s for coming and going. It prints ms a frame, missed frames, draws, triangles of BOTH eyes, what did not load and every error of the page, and the folder with 1.jpg .. n.jpg and sheet.jpg.
- 90 Hz is 11.1 ms. Budget: 250,000 triangles an eye standing (500 in the table's thousands), 230,000 each while two levels hand over.
- `AR=1` before it: with the real room behind (black in the picture).
- Only through this script (it holds the headset's lock); no other bench command, never another headset. No place in the queue here is needed for it.
- A browser here is still right for the page, the phone, films of a ride, and tests.
- 27 December, 03:18 UTC, binding, after the Quest 3 hung in its own system at 02:08: a copy goes to a headset (hs/shoot.sh) only after it has run 60 s in a pretend session here (look.mjs or src/nets/insess.mjs with --headset, in the queue) without an error of the page and without a frame far longer than the others. A level that throws in every frame, or one frame of many seconds, can take the whole headset down, and then nobody can measure. When a headset listens again, the coordinator sends the first copy himself.
- 27 December, 03:32 UTC, binding, instead of the rule about data/links_<wing>.bin: do NOT run programs.mjs before 'join' any more (each run is ten minutes of the queue, and the next join makes it old). The lists are made once for all wings by the coordinator when the round of joins is in. Take a queued run of it out (stop your own background task). Say in 'join' which wings' materials changed.
- Say 'join' as soon as a piece stands by its own pictures; do not wait for the next improvement.
- 27 December, 05:32 UTC: GitHub's fullbodyexplorer is e03f207b (the push tier passed while the machine was quiet). A usage limit cut all of you off at 04:17; it can come again. So: work in short rounds, commit after each, say 'join' as soon as a piece stands. ONE more round each (your list in your log), then your final report. Think and read sparingly: line ranges, small pictures, no second look at what already stands.
- A test that opens a browser goes into tools/lib/manifest.mjs beside packages/inside/src/test-links.mjs ({ timeout, browser: 'only' }), or the push tier runs it as a plain one and fails.
- A material that waits (a second look) goes into userData.alt of its thing: a wing put away lets it go from there. $F/src/mine/mats.mjs <root> <wing> names what would stay.
- 27 December, 06:07 UTC: PICTURES FROM THE HEADSET FIRST. The queue here holds eleven jobs of 5 to 15 minutes; the q3x stands idle, takes 16 places in two minutes, shows the truth (its lens, its frame time) and costs this machine nothing. New rule instead of the 60 seconds: a copy that passes `node packages/inside/src/build.mjs --check` and `node tools/packages/check.mjs packages/inside`, and whose changed sets were drawn ONCE here without an error since their last change of code (one picture is enough), goes to the q3x: `hs/shoot.sh <your name> '[["w.brain",-7.3,"open"],...]' 1` in the background; the folder it prints holds sheet.jpg and the numbers. Take your own waiting job out of the queue (touch the file it names) when the headset has answered its question. The machine's own pictures only for the page's look and for back-to-back frames.
- 27 December, 06:24 UTC: the bench holds 64 MB of copies in all, and our package is 52 to 55 MB: hs/shoot.sh takes the old copy away first now (hs/put.sh), and says why when one is refused. It refused some since 06:12: if yours did, send it again. No new data over 1 MB without taking as much away.
- 27 December, THE OWNER'S WORD: "it has to work on a hot headset too, at least 72 fps". CORRECTED 07:12 (what stood here before, that the headset had throttled, was WRONG: it stayed at 41 to 43 C with its graphics clock at level 2). What was measured, second by second (node F/hot/line.mjs <job as json>):
  (a) FOUND, 07:24: 13 to 60 of 90 frames missed from 06:54 on, the PROCESSOR at 93 to 99 %: the headset's page had run out of memory (2,221 MB free at 05:36, 136 at 07:12: every opening of the story leaves some 80 MB behind; the zoom's builder looks for what). Your misses between 06:54 and 07:22 say nothing about your sets when 'cpu' stood over .85. put.sh loads the page anew every fourth copy now.
  (b) THE HOT RULE, 07:16: with the room in view (AR) the graphics chip runs at 456 MHz; a severely hot headset drops one level, to 350 MHz (processor 1.65 to 1.38 GHz; Meta's page on CPU and GPU levels, 30 November 2026). 72 frames there leave 4.86 million cycles a frame, 90 frames cool leave 5.07. So the share of the graphics chip in our 90 Hz runs says it directly: AT MOST 88 % STANDING = 72 frames on a hot headset with 8 % to spare. (hs/shoot.sh prints it at the end of each place's line from now on: gpu.) It goes with pixels and layers more than with triangles: about 5 points per 100,000 (both eyes), the rest is the full picture. Over 88 % now: w.brain -7.25 to -7.6 (97), -1.35 (96); w.heart -1.3 (95), -2.2 (97), -2.4 (94), -2.5 (96), -3.5 (90); w.nose -4.65 (93); m.liver -0.95 closed (91); w.liver -1.1 (93, an old run).
- 27 December, 07:50 UTC: THE HEADSET IS AWAY for about 36 hours. No hs/*.sh; changes that want measuring go as a line into hs/later.md.
