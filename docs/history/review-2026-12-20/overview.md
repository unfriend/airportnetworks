# Second modularity review, 20 December 2026: all findings

The review was read-only on `dev` at networks-v395 (commit c8e98db). Twelve areas, each read by one reviewer and then checked by a second agent who opened the cited places again. A verdict of *confirmed* means the checker found the claim as written; *partly* comes with the corrected statement; *unverifiable* means the first checker did not settle it. Where a second pass ran the claim or recounted it, its result is given as *second check*. Severity and effort (S, M, L) are the reviewer's.

| Area | Score (1 to 10) | Findings | Confirmed | Partly | Not settled |
|---|---:|---:|---:|---:|---:|
| What the shell still knows about particular stories, and what a new story needs outside its folder | 7 | 9 | 6 | 3 | 0 |
| The contract between a story and the shell: HOST in groups, the story hooks, the lifecycle, versions | 6 | 9 | 5 | 4 | 0 |
| Shared rooms: how story state and the room client depend on each other today | 6 | 9 | 5 | 4 | 0 |
| The shared engine as a module system (parts, groups, use and extend lines, floors, the build, engine.js) | 6 | 8 | 6 | 2 | 0 |
| Dependencies between stories (sets, data and models one story takes from another; open rows 18 and 19) | 6 | 7 | 5 | 2 | 0 |
| How far the existing stories are from the standard a new story gets (open row 17) | 5 | 8 | 4 | 4 | 0 |
| The story templates and the scaffold tool (new.mjs, the eight templates, the starters) | 7 | 10 | 6 | 4 | 0 |
| The guides for story authors, judged as guides | 5 | 9 | 4 | 5 | 0 |
| Code quality today of the shell (its parts and units), the shell modules, the extras and the relay | 6 | 10 | 5 | 5 | 0 |
| Code quality today of the engine sources, the Node build and check tools, and the story sources | 6 | 10 | 7 | 3 | 0 |
| Test coverage: what is tested, how, when, and where the gaps are | 6 | 10 | 10 | 0 | 0 |
| How independently a story can be developed, published, cached and loaded | 7 | 9 | 7 | 2 | 0 |

