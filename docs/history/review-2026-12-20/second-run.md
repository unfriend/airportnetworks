## Claims run a second time (not one of the twelve areas' findings)

### `story-throws-in-frame`: refuted

Restored e3_story.js from the original. Added `throw new Error('boom in update');` as the first line of update(S, t) in packages/exthrow/src/sets/exthrow.js (line 28), rebuilt with node packages/exthrow/src/build.mjs and node tools/packages/scan.mjs (the string is in main.js). Ran the same Run A and Run B scripts as above.

Observed: Run A: pageerror 'boom in update' repeats every frame (more than 13 in the log tail, in the lines I kept). After 8 s on #exthrow: busy=false, cur set, curKey='exthrow', and the page text shows the story's panel (title 'Throws', 'A story package, made from the template', 'Slideshow: ...'). HOST.go('hello'): busy=false, curKey='hello', hello's panel present. HOST.start('hello'): the same, curKey='hello'. Run B: hello, then exthrow (busy=false, curKey='exthrow', panel shown, update errors every frame), then HOST.go('airports'): busy=false, curKey='airports', airports content shown. HOST.start('airports') worked too. So a throw in a set's update keeps the shell usable and other stories start; the cost is a flood of page errors per frame.

### `check-load-misses-throw`: confirmed

Copy in /tmp/claude-0/s/917691863726/scratchpad/review3/check-gaps/copy. Inserted `wobble(people, S.circle_r);` as the first statement of `function update(S)` in packages/exring/src/sets/circle.js. Ran build.mjs, then check.mjs --load. Opened the page headless (own script run45.mjs using tools/lib/browser.mjs and serve.mjs). Read check.mjs's load(). Undone by unpacking the pristine tar (main.js md5 back to 0fa3fe44dd54562a384c302c86d41899).

Observed: `node packages/exring/src/build.mjs` -> `wrote packages/exring/main.js (36 KB, 338 KB put together); then node tools/packages/scan.mjs`, exit 0. `node tools/packages/check.mjs packages/exring --load` -> `loaded exring on a desktop page: 75 s of story, played, explored; ...` then `packages/exring: ok`, exit 0. Headless at #exring&t=45: if I seek to 45 and leave it PAUSED (hash alone, or APP.seek(45)), there is no error in 12 s. If I then set `APP.playing=true`, the page error `wobble is not defined` fired 223 times in 4 s (t advanced to 49.0). So the throw appears while the story plays through the circle set (shown from t=38.5). check.mjs --load looks at these story times (tools/packages/check.mjs): line 560 sets `APP.t = 0.5; APP.playing = true` and waits 3 s (about t 0.5 to 3.5); line 566 sets `APP.playing = false; APP.t = T*0.5` (37.5 s for the 75 s story) and waits 1.5 s, paused; then line 572 enterExplore, line 589 `enterStory(0)`. Nothing plays through t 38.5 to 75, where the circle set shows, so a throw in its update is never hit. Errors are collected at lines 518-520 (pageerror and console error), but the circle set never runs during the check.

Corrected: True, with one refinement: with the story paused at t=45 (seek only) the error does not show either; it shows once the story plays. The check's gap is that it plays only about 0.5 to 3.5 s and then sits paused at T/2 = 37.5 s, just before the circle set is shown at 38.5 s.

### `check-load-stale-main`: confirmed

Set the timeline's start `ring_grow` from 0 to "abc" in packages/exring/src/timeline.json. Ran build.mjs, then check.mjs --load (and also check.mjs --build). Compared the md5 of main.js. Undone from the tar.

Observed: build.mjs printed `packages/exring: src/timeline.json:\n  start: { <param>: a number or a $name }`, exit 1, and main.js's md5 stayed 0fa3fe44dd54562a384c302c86d41899 (old). `check.mjs packages/exring --load` still printed `loaded exring on a desktop page: 75 s of story ...` and `packages/exring: ok`, exit 0. Without --build the check does not compare main.js with the sources (check.mjs lines 385-389 run `build.mjs --check` only under --build). With `check.mjs packages/exring --build` the stale main.js shows as `warn packages/exring/main.js: not what src/build.mjs makes: build it again (  start: { <param>: a number or a $name })`, `packages/exring: ok, 1 warning`, exit 0: a warning only, exit 0.

Corrected: Confirmed. Detail: even --build does not fail it, only warns (exit 0).

### `build-unknown-flag`: confirmed

Ran `node packages/exring/src/build.mjs --chek` and `node tools/packages/check.mjs packages/exring --lood`, comparing main.js's mtime and md5 before and after. Read the flag code.

Observed: Before: mtime 1797755653, size 36389, md5 0fa3fe44dd54562a384c302c86d41899. `build.mjs --chek` -> `wrote packages/exring/main.js (36 KB, 338 KB put together); then node tools/packages/scan.mjs`, rc=0. After: mtime 1797755991 (rewritten; the content was identical because the sources were unchanged). So the typo is a real write and not a check. `check.mjs packages/exring --lood` -> `packages/exring: ok`, rc=0, nothing loaded and no complaint. Lines: tools/engine/story.mjs line 1312 `build({ src, sets, engine = ENGINE, args = process.argv.slice(2) })`; the flags are read only by `args.includes(...)`: `--uses` at line 1327, `--full`/`--sets` at 1395, `--list` at 1401, `--check` at 1424; there is no unknown-flag test. packages/exring/src/build.mjs lines 16-17 read `--root` with `args.indexOf('--root')`. tools/packages/check.mjs line 41 `ARGS = process.argv.slice(2)`, line 98 `dirArg = ARGS.find((a, i) => !a.startsWith('--') && ...)` silently skips any `--word`; `--build` and `--load` are `ARGS.includes(...)` at lines 388, 419, 442 and 444. For contrast, tools/smoke-all.mjs has a FLAGS/BARE set (line 36) and refuses unknown options.

Corrected: Confirmed for both.

### `publish-unknown-flag`: confirmed

Read only (publish.mjs not run). Read tools/packages/publish.mjs lines 4, 23, 34-38.

Observed: Line 35: `const args = process.argv.slice(2), flag = n => args.includes('--' + n);` Line 37: `const pos = args.filter((a, i) => !a.startsWith('--') && !(ti >= 0 && i === ti + 1));` Line 38: `dry = flag('dry')`. A mistyped `--dyr` is dropped from pos by the startsWith('--') filter at line 37 and is never read by flag('dry'), so `dry` is false and nothing is said. The USAGE string at line 34 is printed only for a missing sentence (line 67: `if (!sentence.trim() && !dry) stop(... USAGE)`). With a key and a sentence given, `publish.mjs <key> "text" --dyr` goes on as a REAL run. The same holds for `--tset`, `--allow-othr`. A single-dash typo (`-dry`) lands in pos instead, and it is ignored too if it comes after the sentence (only the first two positionals are read).

Corrected: Confirmed by reading.

### `smoke-new-story`: partly

Ran `node tools/smoke-all.mjs --list` (100 lines) and `node tools/smoke.mjs --list` (585 lines) in the copy and grepped for exring, exhubs, starter-net, hello. Also ran `node tools/smoke-all.mjs --blocks exring -j 1 --logs ../logs`. Grepped AUTHORING.md for 'smoke'.

Observed: Grep for exring|exhubs|starter-net|hello (case-insensitive): smoke-all --list has no match. smoke.mjs --list has a single match, line 416 `step panel back: a plain back seen only from behind, never pointed at, following the panels (hello, pass in German)`, which is a step name and not a block. smoke-all --list names blocks such as: start page, airports, lbi, nmd, endo, pet, micro, ovary, qubits, mutation, topo, pass, soil, cdk5, exposome, proteins, spatial, ppicell, flock, robots, tutorial, then non-story ones (headset, home, parked, studio...). `--blocks exring` -> `no such block: exring` followed by the block list, rc=2. AUTHORING.md quotes: line 1409 `**The smoke test** is the maintainers'. It runs before `main` moves; a package has no block of its own (hello is covered by `check.mjs --load`, `docs/agents/testing.md`).` Line 1271 `The smoke block and `check.mjs --load` need a shell at least as new as `needs``. Line 1283 `node tools/smoke-all.mjs --blocks <key> -j 1 --logs <scratch>/logs`, which sits in step 8 (lines 1266-1286, 'Prove it against the base'), the procedure for changing an existing built story such as airports. The other 'smoke' lines of AUTHORING.md are as listed.

Corrected: The first half is true (no block for exring, exhubs, starter-net or hello). 'AUTHORING.md tells the author to run a block per key' is only partly right: the `--blocks <key>` line (1283) is in the step for changing an existing story (the key is a built story such as airports), and line 1409 states that a package has no smoke block and relies on `check.mjs --load`. The text is consistent, but the line 1283 template used with a new key fails with `no such block: exring`.

### `num-rounds`: confirmed

Grepped `num` in tools/engine/e3_story.js and the guide.

Observed: tools/engine/e3_story.js lines 969-971: comment `//#part num`, then `// a whole number as the language on show writes it: 12,345 in English (as the kit's fmt), 12.345 in German`, then `const num = n => Math.round(n).toLocaleString(LANG === 'en' ? 'en-US' : LANG);`. tools/packages/AUTHORING.md lines 1722-1723: `- `{0}`, `{1}` ... are what the story fills in: `T('title.points', num(FACTS.points))`. `num(n)` writes a number as the language does (12,345; 12.345).` So num(4.4) gives 4 and the guide does not say it is whole-number only. The engine's own comment does say 'a whole number', and the exring set circle.js lines 5-7 comments say 'the parts' num() gives whole numbers only' and defines its own num1.

Corrected: True. The code is honest about it (comment says 'a whole number'), but the guide's sentence leaves out the rounding.

### `netgen-silent`: confirmed

In the copy's packages/exhubs/src/sets/data.js changed the gen recipe to `{ kind: 'scalefree', colour: 'red', n: -5, k: 4, ... }`. Ran build.mjs and check.mjs --load. Undid it from the tar (cmp against a saved original: restored). Then set `"net_lb": 1` to 7 in packages/exhubs/src/timeline.json (start), ran build.mjs, check.mjs --load and build.mjs --check; undid it from the tar.

Observed: n:-5 plus colour:'red': `node packages/exhubs/src/build.mjs` -> `wrote packages/exhubs/src/program.json (the story's own text changed: 6661d9ae4ad4387f -> 25f50e45c54421f1)` and `wrote packages/exhubs/main.js (32 KB, 654 KB put together); ...`, exit 0, no warning. `check.mjs packages/exhubs --load` -> `loaded exhubs on a desktop page: 78 s of story, played, explored; the headset's panel painted 5 times (the story, 2 tabs); ...` and `packages/exhubs: ok`, exit 0. net_lb 7 (the recipe has 3 layouts): build exit 0 `wrote packages/exhubs/main.js (32 KB, 654 KB put together) ...`; `check.mjs packages/exhubs --load` -> `packages/exhubs: ok`, exit 0; `build.mjs --check` -> `packages/exhubs/main.js is up to date` ... exit 0. Nothing complained in either case. I did not inspect what the page drew for the bad values; only that no error, warning or console error appeared.

Corrected: Confirmed: neither a negative n with an unknown option nor an out-of-range layout index is reported by the build, the --check or the --load check.

