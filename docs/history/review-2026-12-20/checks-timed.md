## The checks and quick tests, timed (in a copy of dev, 20 December 2026)

| Command | Exit | Seconds | Result |
|---|---:|---:|---|
| `node tools/checks.mjs --list` | 0 | 0 | 46 rows; 10 marked [b], 2 marked [s]; the list says [w] rows only warn |
| `node tools/checks.mjs` | 0 | 25 | 36 checks: 35 ok, 0 failed, 1 warning (now: log lines older than 24 h to move to docs/history); 9 left out (browser or over 20 s). Slowest: stories 11.8 s, test-scenes 8.7 s |
| `node tools/checks.mjs --all` | 1 | 86 | 45 checks: 41 ok, 3 failed, 1 warning. Failed: tour, smallworld, tracker-guide (all 0.4 s, 'no font file DejaVuSans.ttf (make.mjs serves fonts/)': the machine lacks that font; fonts/ holds only B612). Slow rows: drawlab-page 35.9 s, xp 12.2 s, contract 7.2 s. Ended well within 590 s |
| `node tools/spec/contract.mjs` | 0 | 7 | all kept (storyjson 24 fields, 32 packages; three r187, 161 THREE names, 18 named not in r187) |
| `node tools/spec/test-contract.mjs` | 0 | 0 | all 87 passed |
| `node tools/engine/test-contract.mjs` | 0 | 1 | 28 of 28 checks passed |
| `node tools/shell/units.mjs --check` | 0 | 0 | 6 units of shared.js, no crossing |
| `node tools/docs/rules.mjs` | 0 | 0 | 16 warnings (mostly 'now' older than 24 h), exit 0 |
| `node tools/test-own.mjs --list` | 0 | 0 | 69 runs listed; plus a 'left out' list (relay/test.mjs, collab, smoke, audio, live, update, room-test, output page, notes, bench tests, voice check, logbook check, vendor cross) |
| `node tools/test-own.mjs --no-browser` | 1 | 253 | 66 passed, 1 failed, 2 skipped (test-bake, spatial layout need a browser), 252 s in all. Failed: tools/studio/test-records.mjs, 1 of 1261 checks: 'g. the build before step 1b (4dd9341c...^) is in this checkout and an ancestor of HEAD' (an artefact of my git archive copy with a one-commit history; green in a real clone). Slowest: nets/test.mjs 75.8 s, nets/test-convert 36.3 s, test-new 19.8 s. Fit in one run, no batches needed |
| `node tools/packages/test-check.mjs` | 0 | 38 | 129 of 129 checks passed (9.3 s when run inside test-own) |
| `node tools/packages/test-new.mjs` | 0 | 119 | 363 of 363 checks passed (353 inside test-own at 19.8 s; times differ widely) |
| `node tools/test-paste.mjs` | 0 | 2 | 34 of 34 passed |
| `node tools/test-checks.mjs` | 0 | 0 | 33 of 33 passed |
| `node tools/test-args.mjs` | 0 | 1 | 33 of 33 passed |
| `node tools/packages/check.mjs packages/hello --load` | 0 | 10 | ok, 3 warnings (alloc: array literal in path's update every frame); 94 s story played, panel painted 2 times |
| `node tools/packages/check.mjs packages/starter-net --load` | 0 | 10 | ok, no warnings; 40 s story, panel painted 3 times |
| `node tools/packages/check.mjs packages/airports --load` | 0 | 15 | ok, 1 warning; 231 s story, panel painted 6 times |
| `node tools/smoke-all.mjs --list` | 0 | 0 | 100 blocks (one 'block time' each, 900 to 1500 s caps) |
| `node tools/smoke.mjs --list` | 0 | 0 | 81 'block' lines (smoke-all lists 100: some blocks are smoke-all's own, e.g. per story), 504 'step' lines (named checks), 585 lines |
| `node tools/collab.mjs --list (and --list --checks)` | 0 | 0 | 53 rounds, 865 named check lines (919 lines); 57 lines of flags |
| `node tools/audio.mjs --list` | 0 | 0 | 43 steps/checks |
| `node tools/smoke-all.mjs --blocks "start page" -j 1 --logs <logs>` | 0 | 5 | ok, 2 steps, 0 failed. Also ran 'headset settings': ok, 13 steps, 38 s wall (39 s) |
| `for f in sw.js sfx.js occlusion.js bodies.js ik.js flight.js output.js three-compat.js extras/*/*.js; do node --check ...` | 0 | 0 | no FAIL lines; extras/*/*.js matched bench.js, notes.js, perfrun.js and others (all parse). Under 1 s |

- I ran git init and one base commit inside the copy at /tmp/claude-0/s/917691863726/scratchpad/review2/checks-run/copy. Its history is one commit. I linked node_modules to /opt/node22/lib/node_modules. Nothing under /home/user/airportnetworks was changed.
- Red on dev today: tools/checks.mjs --all fails tour, smallworld and tracker-guide, all on 'no font file DejaVuSans.ttf (make.mjs serves fonts/)'. fonts/ holds only B612 woff2, so these three need a system DejaVu font. This is a machine dependency of the checks, not a drift in the built examples. The failure message is only 'Node.js v22.23.5' with the cause on the next line, which is confusing.
- test-own's studio/test-records.mjs check 'g' needs git history (commit 4dd9341c^ an ancestor of HEAD). It fails in a git-archive copy and would pass in a real clone, so it depends on the checkout's history.
- test-own prints each test's result twice (a live line and a summary table). It leaves out relay/test.mjs, collab, smoke, audio, live, update, bench and notes tests, and the browser ones with --no-browser: test-bake and spatial layout were skipped.
- checks.mjs default (25 s) and rules.mjs run clean but show 16 'now' warnings because the handover 'now' log holds entries older than 24 h (fix: node tools/docs/now.mjs). Warnings never fail the run, so this stays at warning level.
- The 'syntax' row in checks.mjs only parses scripts changed since HEAD ('0 scripts changed'), so on a clean tree it passes trivially. Step 9's full node --check loop is the real parse test, but it covers only the listed shell files.
- 'collab-flags' only checks that every flag has a docs row (--check-docs) and runs no round. The 'units' row checks only that shared.js has 6 units with no crossing.
- Timings vary a lot between runs of one test: test-new took 119 s alone and 19.8 s inside test-own, test-check 38 s alone against 9.3 s. This suggests machine load or cached builds.
- Tools wrote temp dirs outside the tree (/tmp/test-own-*, /tmp/new-test-*). Inside the copy, git status stayed clean after the smoke blocks. smoke-all serves the app itself on a free port, so no network is needed.
- The smoke 'start page' block is very cheap (5 s, 2 steps); 'headset settings' costs 38 s for 13 steps. The caps in smoke-all are 900 to 1500 s a block. That is far above the measured costs for these two, which suggests the whole suite (about 100 blocks) is feasible in about 1.5 h as documented.
- The package --load checks print 'warn alloc' for hello (3). They never fail, as documented. airports and hello pass.
