# The headset runs of 7 December 2026
#### Frozen as of 14 December 2026 (plan row RP): nothing more is written here; new headset runs go to `docs/headset-runs.md` (from part 74).
What the Quest 3 on the bench measured on 7 December 2026, after the pages `docs/headset-runs-2026-12-06.md` and
`docs/headset-runs-2026-12-03.md`: the first run of the draw lab (`drawlab`, step 4 of `docs/plan-2026-12-06.md`) on
networks-v301 (part 1), the studio's Data network (part 2), takes (part 3), the scene push comparing content, not on the headset (part 4), the ghost hands (part 5), the shared drawing parts against the lab's own (part 6), the stories moved onto shared blocks (part 7) `MOLC`'s middle level after its fix, with ppicell's repeating long frames (part 8), the stories moved onto the shared search, played whole (part 9), ppicell played whole after its fix (part 10), hello on the timeline as data (part 11), airports on the framework (part 12), the budgets measured again on networks-v312 (part 13), the meme set in the studio before step 17 (part 14), the budgets with the Stories cards' warming held (part 15), the meme set with step 17 (part 16), where the uploads go, with the sharp text layer on and off (part 17), the meme set after the switch and walk fixes (part 18), and airports, pass and the exposome on the shared globe parts (part 19). `tools/packages/DRAWING.md`, "What drawlab measured", holds the same numbers as the drawing rules' table.
Every number below is copied from the job reports (`node tools/bench/bench.mjs show <id>`: the `## Measured`
table and the VrApi table of each); none is estimated.

## 1. drawlab, the first run (networks-v301)

**How it ran.** `bench/plans/drawlab.json` (written by `packages/drawlab/src/plan.mjs` from the ladders and ways in
`packages/drawlab/src/sets/lab.js`, `LADDER`, `MID`), cut by the relay into three jobs of the one headset (`qt3r5nuh`,
Quest 3, AR at 120 Hz, eye 1,680 x 1,760, drawlab package `b1d3c19e`, nobody wearing it, lying still: pitch about -18
degrees). Settings as the other runs: fps on, 120 Hz, automatic quality off, labels face, cards fixed, occlusion depth,
the bodies on. The jobs ran one after the other:

| Job | Id | Steps | Ran | Scenes |
|---|---|---:|---:|---|
| 1 of 3 | `20261207-003555-8lol` (`8lol` below) | 190 | 514.7 s | balls, molecules, labels, meshes |
| 2 of 3 | `20261207-003556-bdht` (`bdht`) | 138 | 342.5 s | lines, points |
| 3 of 3 | `20261207-003556-hj4g` (`hj4g`) | 121 | 244.7 s | picture points, the empty lab again, two spheres of 80 triangles at 200k and 400k |

Every step of every job was `ok`; no measure carried an error. Each measure is about 4 s (the frames column of the
tables: the mean of about 480 frames at 120 Hz, fewer where the headset dropped frames). Views: *FIXED* is the bench's
fixed view (the scene 1.25 m away, scale 0.6, its ball about 1.0 m round); *NEAR* moves the head about 0.84 m toward the
scene, to 0.42 m from its centre; *INSIDE* puts the head at its centre (0 m). The first measure of job 1 and the one at step 114 of job 3
are the empty lab (the two 80-triangle sphere rungs of steps 118 and 120 follow it).

**The rule used for "held 120 Hz".** A rung held when its mean frame was at most 8.4 ms (8.33 ms is 120 Hz) **and**
its missed frames were under 1 % of its frames (the `missed` column over the `frames` column; *missed* counts
refreshes with no new frame, so it can pass the frame count when frames take longer than a refresh: 373 missed in 133
frames). A rung that misses by 0.01 to 0.14 ms or by a few frames is marked *NO* as the rule says and called marginal
in the text; with one run each these cannot be told from noise (see the end).

**The tables.** One row a rung. *count*: the ladder's count; *way*: how it is drawn; *missed*: missed over frames;
*draws*: the report's `calls` column (the story's draws a frame); *tris k / points*: the report's `tris k` or `pts`
column; *GPU %*: the VrApi `gpu %` of that measure's step (the headset's own figure; `-` where the row is empty: none
was); *job*: the short job id and the step number of the measure in its report.


### 1.1 Balls (job 1)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 10k | ico20 | FIXED | 8.33 | 8.95 | 0/492 | 9 | 200 k tris | 62 | yes | 8lol (step 13) |
| 30k | ico20 | FIXED | 8.33 | 9.26 | 0/492 | 9 | 600 k tris | 79 | yes | 8lol (step 15) |
| 100k | ico20 | FIXED | 16.54 | 18.55 | 242/242 | 9 | 2000 k tris | 94 | NO | 8lol (step 17) |
| 200k | ico20 | FIXED | 30.57 | 33.08 | 373/133 | 9 | 4000 k tris | 99 | NO | 8lol (step 20) |
| 400k | ico20 | FIXED | 93.11 | 100.01 | 437/43 | 9 | 8000 k tris | 99 | NO | 8lol (step 22) |
| 10k | impostors | FIXED | 8.33 | 9.09 | 0/480 | 9 | 10000 pts | 45 | yes | 8lol (step 26) |
| 30k | impostors | FIXED | 8.33 | 9.1 | 0/492 | 9 | 30000 pts | 49 | yes | 8lol (step 28) |
| 100k | impostors | FIXED | 8.33 | 9.07 | 0/492 | 9 | 100000 pts | 67 | yes | 8lol (step 30) |
| 200k | impostors | FIXED | 8.33 | 9.14 | 0/480 | 9 | 200000 pts | 77 | yes | 8lol (step 32) |
| 400k | impostors | FIXED | 10.49 | 12.36 | 17/384 | 9 | 400000 pts | 92 | NO | 8lol (step 34) |
| 10k | ico80 | FIXED | 8.33 | 9.11 | 0/492 | 9 | 800 k tris | 83 | yes | 8lol (step 38) |
| 30k | ico80 | FIXED | 13.94 | 15.68 | 270/287 | 9 | 2400 k tris | 94 | NO | 8lol (step 40) |
| 100k | ico80 | FIXED | 39.55 | 41.88 | 410/103 | 9 | 8000 k tris | 99 | NO | 8lol (step 42) |
| 100k | impostors | NEAR | 8.33 | 9.04 | 0/480 | 6 | 100000 pts | 83 | yes | 8lol (step 46) |
| 100k | ico20 | NEAR | 23.24 | 25.46 | 345/175 | 6 | 2000 k tris | 93 | NO | 8lol (step 48) |
| 100k | impostors | INSIDE | 8.33 | 8.93 | 0/480 | 5 | 100000 pts | 74 | yes | 8lol (step 52) |
| 200k | ico80 | FIXED | 100.46 | 100.7 | 440/40 | 8.7 | 16000 k tris | 90 | NO | hj4g (step 118) |
| 400k | ico80 | FIXED | 100.45 | 100.86 | 440/40 | 9 | 32000 k tris | 100 | NO | hj4g (step 120) |

### 1.2 Molecules, far (job 1)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 300 | - | FIXED | 8.33 | 8.92 | 0/480 | 9 | 3498 pts | 42 | yes | 8lol (step 63) |
| 1k | - | FIXED | 8.33 | 8.9 | 0/480 | 9 | 11882 pts | 42 | yes | 8lol (step 65) |
| 3k | - | FIXED | 8.33 | 8.82 | 0/492 | 9 | 35728 pts | 47 | yes | 8lol (step 67) |
| 10k | - | FIXED | 8.33 | 8.77 | 0/480 | 9 | 117664 pts | 62 | yes | 8lol (step 70) |
| 20k | - | FIXED | 8.33 | 9.03 | 0/492 | 9 | 235810 pts | 80 | yes | 8lol (step 72) |

### 1.3 Molecules, middle (job 1)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 30 | - | FIXED | 8.33 | 8.93 | 0/492 | 13 | 10 k tris | 43 | yes | 8lol (step 77) |
| 100 | - | FIXED | 8.33 | 8.88 | 0/480 | 13 | 33 k tris | 44 | yes | 8lol (step 79) |
| 300 | - | FIXED | 8.33 | 9.3 | 0/480 | 13 | 100 k tris | 50 | yes | 8lol (step 81) |
| 1k | - | FIXED | 8.34 | 9.17 | 0/480 | 13 | 338 k tris | 67 | yes | 8lol (step 84) |
| 3k | - | FIXED | 8.33 | 9.24 | 0/480 | 13 | 1005 k tris | 81 | yes | 8lol (step 86) |

### 1.4 Molecules, near (job 1)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 3 | - | FIXED | 8.33 | 9.01 | 0/492 | 10 | 7 k tris | 42 | yes | 8lol (step 91) |
| 10 | - | FIXED | 8.33 | 8.95 | 0/492 | 12 | 20 k tris | 43 | yes | 8lol (step 93) |
| 30 | - | FIXED | 8.33 | 8.86 | 0/492 | 13 | 55 k tris | 45 | yes | 8lol (step 95) |
| 100 | - | FIXED | 8.33 | 9.08 | 0/480 | 13 | 194 k tris | 57 | yes | 8lol (step 98) |
| 300 | - | FIXED | 8.42 | 9.42 | 4/476 | 13 | 598 k tris | 75 | NO | 8lol (step 100) |
| 100 | - | NEAR | 8.33 | 9.08 | 0/480 | 10 | 194 k tris | 56 | yes | 8lol (step 104) |

### 1.5 Labels (job 1)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | sprite | FIXED | 8.33 | 8.98 | 0/492 | 19 | 10 pts | 42 | yes | 8lol (step 117) |
| 20 | sprite | FIXED | 8.33 | 9.04 | 0/480 | 29 | 20 pts | 43 | yes | 8lol (step 119) |
| 50 | sprite | FIXED | 8.47 | 9.49 | 5/474 | 59 | 50 pts | 46 | NO | 8lol (step 121) |
| 100 | sprite | FIXED | 8.55 | 10.26 | 12/475 | 109 | 100 pts | 51 | NO | 8lol (step 124) |
| 200 | sprite | FIXED | 9.81 | 11.08 | 0/411 | 209 | 1 k tris | 59 | NO | 8lol (step 126) |
| 10 | batch | FIXED | 8.33 | 8.95 | 0/491 | 10 | 10 pts | 42 | yes | 8lol (step 130) |
| 20 | batch | FIXED | 8.33 | 9.04 | 0/480 | 10 | 20 pts | 41 | yes | 8lol (step 132) |
| 50 | batch | FIXED | 8.33 | 9.03 | 0/492 | 10 | 50 pts | 41 | yes | 8lol (step 134) |
| 100 | batch | FIXED | 8.33 | 9.01 | 0/492 | 10 | 100 pts | 42 | yes | 8lol (step 136) |
| 200 | batch | FIXED | 8.33 | 9.02 | 0/480 | 10 | 1 k tris | 42 | yes | 8lol (step 138) |
| 200 | sprite | NEAR | 9.79 | 11.12 | 2/411 | 206 | 1 k tris | 62 | NO | 8lol (step 142) |
| 200 | batch | NEAR | 8.33 | 9.26 | 0/491 | 7 | 1 k tris | 47 | yes | 8lol (step 145) |

### 1.6 Meshes (job 1)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 | own | FIXED | 8.34 | 9.13 | 0/480 | 18 | 10 k tris | 42 | yes | 8lol (step 157) |
| 25 | own | FIXED | 8.33 | 9.23 | 0/492 | 33 | 26 k tris | 44 | yes | 8lol (step 159) |
| 50 | own | FIXED | 8.33 | 9.2 | 0/492 | 58 | 51 k tris | 48 | yes | 8lol (step 161) |
| 100 | own | FIXED | 8.37 | 9.32 | 2/480 | 108 | 103 k tris | 56 | yes | 8lol (step 164) |
| 200 | own | FIXED | 8.73 | 10.18 | 6/461 | 208 | 205 k tris | 70 | NO | 8lol (step 166) |
| 10 | merged | FIXED | 8.33 | 9.12 | 0/491 | 9 | 10 k tris | 43 | yes | 8lol (step 170) |
| 25 | merged | FIXED | 8.33 | 8.97 | 0/480 | 9 | 26 k tris | 43 | yes | 8lol (step 172) |
| 50 | merged | FIXED | 8.33 | 8.84 | 0/492 | 9 | 51 k tris | 46 | yes | 8lol (step 174) |
| 100 | merged | FIXED | 8.33 | 8.97 | 0/492 | 9 | 103 k tris | 51 | yes | 8lol (step 176) |
| 200 | merged | FIXED | 8.41 | 9.44 | 4/476 | 9 | 205 k tris | 62 | NO | 8lol (step 178) |
| 10 | inst | FIXED | 8.33 | 9.14 | 0/480 | 9 | 10 k tris | 43 | yes | 8lol (step 182) |
| 25 | inst | FIXED | 8.33 | 9.29 | 0/480 | 9 | 26 k tris | 43 | yes | 8lol (step 184) |
| 50 | inst | FIXED | 8.33 | 9.13 | 0/480 | 9 | 51 k tris | 45 | yes | 8lol (step 186) |
| 100 | inst | FIXED | 8.33 | 9.02 | 0/480 | 9 | 103 k tris | 49 | yes | 8lol (step 188) |
| 200 | inst | FIXED | 8.33 | 8.93 | 0/492 | 9 | 205 k tris | 58 | yes | 8lol (step 190) |

### 1.7 Lines (job 2)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | - | FIXED | 8.33 | 9.04 | 0/480 | 9 | 30000 pts | 48 | yes | bdht (step 10) |
| 1k | line add | FIXED | 8.33 | 9.07 | 0/480 | 10 | 30000 pts | 52 | yes | bdht (step 13) |
| 3k | line add | FIXED | 8.33 | 8.95 | 0/492 | 10 | 30000 pts | 59 | yes | bdht (step 15) |
| 10k | line add | FIXED | 8.33 | 9.21 | 0/491 | 10 | 30000 pts | 81 | yes | bdht (step 17) |
| 30k | line add | FIXED | 10.15 | 11.98 | 7/396 | 10 | 30000 pts | 96 | NO | bdht (step 20) |
| 60k | line add | FIXED | 17.75 | 20.33 | 237/231 | 10 | 30000 pts | 98 | NO | bdht (step 22) |
| 1k | line opaque | FIXED | 8.33 | 9.31 | 0/492 | 10 | 30000 pts | 54 | yes | bdht (step 26) |
| 3k | line opaque | FIXED | 8.37 | 9.09 | 2/490 | 10 | 30000 pts | 59 | yes | bdht (step 28) |
| 10k | line opaque | FIXED | 8.33 | 9.41 | 0/492 | 10 | 30000 pts | 77 | yes | bdht (step 30) |
| 30k | line opaque | FIXED | 9.59 | 11.49 | 1/419 | 10 | 30000 pts | 94 | NO | bdht (step 32) |
| 60k | line opaque | FIXED | 17.64 | 19.73 | 233/232 | 10 | 30000 pts | 99 | NO | bdht (step 34) |
| 1k | ribbon add | FIXED | 8.33 | 9.05 | 0/491 | 10 | 2 k tris | 53 | yes | bdht (step 39) |
| 3k | ribbon add | FIXED | 8.33 | 8.88 | 0/480 | 10 | 6 k tris | 60 | yes | bdht (step 41) |
| 10k | ribbon add | FIXED | 8.33 | 9.17 | 0/492 | 10 | 20 k tris | 81 | yes | bdht (step 43) |
| 30k | ribbon add | FIXED | 12.06 | 14.14 | 108/333 | 10 | 60 k tris | 95 | NO | bdht (step 45) |
| 60k | ribbon add | FIXED | 20.12 | 22.28 | 258/203 | 10 | 120 k tris | 98 | NO | bdht (step 47) |
| 1k | ribbon opaque | FIXED | 8.33 | 9.19 | 0/480 | 10 | 2 k tris | 54 | yes | bdht (step 51) |
| 3k | ribbon opaque | FIXED | 8.33 | 8.93 | 0/491 | 10 | 6 k tris | 60 | yes | bdht (step 53) |
| 10k | ribbon opaque | FIXED | 8.33 | 9.39 | 0/480 | 10 | 20 k tris | 80 | yes | bdht (step 55) |
| 30k | ribbon opaque | FIXED | 9.94 | 11.66 | 2/403 | 10 | 60 k tris | 94 | NO | bdht (step 57) |
| 60k | ribbon opaque | FIXED | 18.38 | 20.33 | 222/218 | 10 | 120 k tris | 99 | NO | bdht (step 59) |
| 10k | ribbon opaque | NEAR | 16.14 | 18.25 | 248/248 | 7 | 20 k tris | 96 | NO | bdht (step 63) |
| 60k | ribbon opaque | NEAR | 64.55 | 66.77 | 447/64 | 7 | 120 k tris | 99 | NO | bdht (step 65) |
| 10k | ribbon add | NEAR | 10.7 | 12.74 | 22/374 | 7 | 20 k tris | 97 | NO | bdht (step 68) |
| 60k | ribbon add | NEAR | 45.78 | 48.47 | 390/88 | 7 | 120 k tris | 98 | NO | bdht (step 70) |
| 10k | line add | NEAR | 8.42 | 9.64 | 5/475 | 7 | 30000 pts | 87 | NO | bdht (step 74) |
| 60k | line add | NEAR | 34.26 | 37.13 | 360/119 | 7 | 30000 pts | 96 | NO | bdht (step 76) |

### 1.8 Points (job 2)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 1k | glow | FIXED | 8.33 | 9.17 | 0/492 | 9 | 1000 pts | 42 | yes | bdht (step 89) |
| 10k | glow | FIXED | 8.34 | 9.29 | 0/480 | 9 | 10000 pts | 50 | yes | bdht (step 91) |
| 30k | glow | FIXED | 8.33 | 9.06 | 0/480 | 9 | 30000 pts | 73 | yes | bdht (step 93) |
| 100k | glow | FIXED | 8.97 | 10.34 | 15/447 | 9 | 100000 pts | 92 | NO | bdht (step 96) |
| 1k | disc | FIXED | 8.33 | 9.13 | 0/491 | 9 | 1000 pts | 43 | yes | bdht (step 100) |
| 10k | disc | FIXED | 8.33 | 9.09 | 0/492 | 9 | 10000 pts | 44 | yes | bdht (step 102) |
| 30k | disc | FIXED | 8.33 | 9.03 | 0/492 | 9 | 30000 pts | 48 | yes | bdht (step 104) |
| 100k | disc | FIXED | 8.33 | 8.89 | 0/492 | 9 | 100000 pts | 69 | yes | bdht (step 106) |
| 30k | disc same | FIXED | 8.33 | 9.23 | 0/492 | 9 | 30000 pts | 55 | yes | bdht (step 111) |
| 100k | disc same | FIXED | 8.33 | 9.17 | 0/480 | 9 | 100000 pts | 79 | yes | bdht (step 113) |
| 30k | glow big | FIXED | 11.85 | 13.47 | 83/339 | 9 | 30000 pts | 83 | NO | bdht (step 119) |
| 100k | glow big | FIXED | 34.92 | 37.84 | 359/117 | 9 | 100000 pts | 99 | NO | bdht (step 121) |
| 30k | disc big | FIXED | 8.33 | 8.94 | 0/491 | 9 | 30000 pts | 57 | yes | bdht (step 126) |
| 100k | disc big | FIXED | 8.33 | 9.1 | 0/492 | 9 | 100000 pts | 78 | yes | bdht (step 128) |
| 100k | glow | NEAR | 23.69 | 24.85 | 344/172 | 6 | 100000 pts | 95 | NO | bdht (step 133) |
| 100k | disc | NEAR | 8.33 | 8.94 | 0/480 | 6 | 100000 pts | 82 | yes | bdht (step 136) |

### 1.9 Picture points (job 3)

| count | way | view | mean | p95 | missed | draws | tris k / points | GPU % | held | job |
|---|---|---|---|---|---|---|---|---|---|---|
| 1k | ktx2 | FIXED | 8.33 | 9.11 | 0/480 | 9 | 1000 pts | 42 | yes | hj4g (step 14) |
| 3k | ktx2 | FIXED | 8.33 | 8.95 | 0/492 | 9 | 3000 pts | 42 | yes | hj4g (step 18) |
| 10k | ktx2 | FIXED | 8.33 | 8.97 | 0/480 | 10 | 10000 pts | 45 | yes | hj4g (step 22) |
| 30k | ktx2 | FIXED | 8.33 | 9.01 | 0/492 | 12 | 30000 pts | 52 | yes | hj4g (step 27) |
| 10k | ktx2 big | FIXED | 8.33 | 9.03 | 0/480 | 10 | 10000 pts | 52 | yes | hj4g (step 32) |
| 30k | ktx2 big | FIXED | 8.33 | 8.88 | 0/492 | 12 | 30000 pts | 72 | yes | hj4g (step 36) |
| 10k | ktx2 exact | FIXED | 8.33 | 8.96 | 0/492 | 10 | 10000 pts | 46 | yes | hj4g (step 42) |
| 30k | ktx2 exact | FIXED | 8.33 | 8.91 | 0/492 | 12 | 30000 pts | 51 | yes | hj4g (step 46) |
| 1k | raw | FIXED | 8.33 | 9.14 | 0/492 | 9 | 1000 pts | 42 | yes | hj4g (step 53) |
| 3k | raw | FIXED | 8.33 | 9.15 | 0/480 | 9 | 3000 pts | 43 | yes | hj4g (step 57) |
| 10k | raw | FIXED | 8.42 | 9.03 | 6/475 | 10 | 10000 pts | 47 | NO | hj4g (step 61) |
| 30k | raw | FIXED | 8.33 | 9.11 | 0/492 | 12 | 30000 pts | 55 | yes | hj4g (step 65) |
| 30k | raw big | FIXED | 8.33 | 8.92 | 0/492 | 12 | 30000 pts | 71 | yes | hj4g (step 69) |
| 10k | raw | NEAR | 8.33 | 8.98 | 0/492 | 7 | 10000 pts | 56 | yes | hj4g (step 76) |
| 30k | raw | NEAR | 8.33 | 8.96 | 0/480 | 9 | 30000 pts | 75 | yes | hj4g (step 80) |
| 10k | ktx2 | NEAR | 8.33 | 9.03 | 0/493 | 7 | 10000 pts | 54 | yes | hj4g (step 87) |
| 30k | ktx2 | NEAR | 8.33 | 8.95 | 0/492 | 9 | 30000 pts | 75 | yes | hj4g (step 91) |
| 30k | ktx2 exact | NEAR | 8.33 | 8.91 | 0/492 | 9 | 30000 pts | 76 | yes | hj4g (step 96) |
| 30k | ktx2 | INSIDE | 8.33 | 9.04 | 0/492 | 8 | 30000 pts | 57 | yes | hj4g (step 102) |

### 1.10 Empty lab, start against end (drift)

| Measure | mean | p95 | missed | draws | GPU % | textures alive | geometries alive | job |
|---|---|---|---|---|---|---|---|---|
| empty, start | 8.41 | 9.2 | 4/476 | 8 | 41 | 36 | 59 | 8lol (step 10) |
| empty, end (after every scene) | 8.33 | 9.02 | 0/492 | 8 | 41 | 236 | 73 | hj4g (step 114) |

No drift in frame time: the end is as good as the start (8.33 against 8.41 ms; GPU 41 and 41 %) after 18 minutes
and every scene. The start's 8.41 ms is the empty lab's own first measure, 0.01 ms over the rule, with 4 missed
frames; that is the noise floor of the rule, not a scene. What did grow is what stays alive: textures 36 to 236 and
geometries 59 to 73 (the `tex` and `geo` columns), shader programs 43 at both ends. The two measures after it in job
3 (two 80-triangle sphere rungs at 200k and 400k, 16,000 and 32,000 k triangles) ran at 100.46 and 100.45 ms over 40
frames, GPU 90 and 100 %, the headset's own fps 41.8 and 10.2: a ceiling test, not a rung of the ladder.

### 1.11 The comparisons the ladders were made for

For each: the highest count that held 120 Hz by the rule above, and the first that did not (in the view named).

**Impostors against spheres of 20 and 80 triangles** (balls, fixed view).

| Way | Highest that held | First that did not |
|---|---|---|
| impostors (one point a ball) | 200k (8.33 ms, GPU 77 %) | 400k (10.49 ms, 17 missed in 384, GPU 92 %) |
| spheres, 20 triangles | 30k (8.33 ms, GPU 79 %) | 100k (16.54 ms, 242 missed in 242, GPU 94 %) |
| spheres, 80 triangles | 10k (8.33 ms, GPU 83 %) | 30k (13.94 ms, 270 missed in 287, GPU 94 %) |

At the same 100k: impostors 8.33 ms at GPU 67 %, spheres of 20 triangles 16.54 ms, of 80 triangles 39.55 ms. Near
(100k): impostors 8.33 ms at GPU 83 %, spheres of 20 triangles 23.24 ms; inside, impostors 8.33 ms at GPU 74 %. The
impostors held in all three views at 100k; the spheres were measured near at 100k only (20 triangles, not held) and
not inside.

**Molecules at three distances** (fixed view).

| Scene | Highest that held | First that did not |
|---|---|---|
| far (coarse balls, impostors) | 20k molecules (235,810 points, 8.33 ms, GPU 80 %): the top rung | none |
| middle (low-detail surfaces) | 3k (1,005 k triangles, 8.33 ms, GPU 81 %): the top rung | none |
| near (full surfaces) | 100 (194 k triangles, 8.33 ms, GPU 57 %) | 300 (598 k triangles, 8.42 ms, 4 missed in 476, GPU 75 %): marginal |

At the same count of 300: far GPU 42 %, middle GPU 50 %, near GPU 75 %. Near 100 with the head close (NEAR): 8.33 ms,
GPU 56 %, the same as fixed (GPU 57 %).

**One sprite a label against one batch** (labels).

| Way | Highest that held | First that did not |
|---|---|---|
| a sprite each | 20 (29 draws, 8.33 ms, GPU 43 %) | 50 (59 draws, 8.47 ms, 5 missed in 474, GPU 46 %): marginal; 100 gave 8.55 ms, 12 missed; 200 gave 9.81 ms, 209 draws |
| one batch | 200 (10 draws, 8.33 ms, GPU 42 %): the top rung | none |

Near, at 200: a sprite each 9.79 ms (206 draws, GPU 62 %), the batch 8.33 ms (7 draws, GPU 47 %).

**Own meshes against merged and instanced** (10 meshes were 10 k triangles in the reports).

| Way | Highest that held | First that did not |
|---|---|---|
| each its own | 100 (108 draws, 8.37 ms, 2 missed in 480, GPU 56 %) | 200 (208 draws, 8.73 ms, 6 missed in 461, GPU 70 %) |
| merged into one | 100 (8.33 ms, GPU 51 %) | 200 (8.41 ms, 4 missed in 476, GPU 62 %): marginal, 0.01 ms over |
| instanced | 200 (8.33 ms, GPU 58 %): the top rung | none |

At 25 objects (the number the guess named) all three held: own 8.33 ms at GPU 44 %, merged and instanced 8.33 ms at
GPU 43 %. The own-mesh way's GPU cost over instanced: 56 against 49 % at 100, 70 against 58 % at 200.

**1-pixel lines against ribbons, additive against opaque, and near the head** (lines; the nodes' 30,000 points are in
every row, the baseline with no links, 8.33 ms at GPU 48 %).

| Way and view | Highest that held | First that did not |
|---|---|---|
| lines, added up, fixed | 10k (8.33 ms, GPU 81 %) | 30k (10.15 ms, 7 missed in 396, GPU 96 %) |
| lines, opaque, fixed | 10k (8.33 ms, GPU 77 %) | 30k (9.59 ms, 1 missed in 419, GPU 94 %) |
| ribbons, added up, fixed | 10k (8.33 ms, GPU 81 %) | 30k (12.06 ms, 108 missed in 333, GPU 95 %) |
| ribbons, opaque, fixed | 10k (8.33 ms, GPU 80 %) | 30k (9.94 ms, 2 missed in 403, GPU 94 %) |
| lines, added up, near (10k and 60k only) | none | 10k (8.42 ms, 5 missed in 475, GPU 87 %): marginal; 60k 34.26 ms |
| ribbons, added up, near (10k and 60k only) | none | 10k (10.7 ms, 22 missed in 374, GPU 97 %); 60k 45.78 ms |
| ribbons, opaque, near (10k and 60k only) | none | 10k (16.14 ms, 248 missed in 248, GPU 96 %); 60k 64.55 ms |

At 60k (fixed): lines added up 17.75 ms, lines opaque 17.64, ribbons added up 20.12, ribbons opaque 18.38. Added up
against opaque in the fixed view: ribbons 12.06 against 9.94 ms at 30k, lines 10.15 against 9.59 ms. Near, at 10k,
the ribbons cost the most opaque (16.14 ms); lines added up were 8.42 ms (marginal). Lines were measured near only added
up, so near lines opaque was not measured and the two are not compared like for like.

**Glow points against discs** (points).

| Way | Highest that held | First that did not |
|---|---|---|
| glow, the network's size | 30k (8.33 ms, GPU 73 %) | 100k (8.97 ms, 15 missed in 447, GPU 92 %) |
| discs, the network's size | 100k (8.33 ms, GPU 69 %): the top rung | none |
| discs, size *same* | 100k (8.33 ms, GPU 79 %): the top rung | none |
| glow, size *big* | none | 30k (11.85 ms, 83 missed in 339, GPU 83 %); 100k 34.92 ms |
| discs, size *big* | 100k (8.33 ms, GPU 78 %): the top rung | none |
| glow, near | none | 100k (23.69 ms, 344 missed in 172, GPU 95 %) |
| discs, near | 100k (8.33 ms, GPU 82 %) | none |

At 100k the discs with size *same* ran at GPU 79 % against the glow's 92 % (8.33 against 8.97 ms). With size *big* the
glow's GPU at 30k went from 73 to 83 %; the discs' from 48 to 57 % (disc 30k, network's size, against disc 30k, *big*).
The reports give only the control values (*net*, *same*, *big*), not the pixel sizes, and do not isolate what blending
or the discard cost. What the values mean is the lab's own controls (`packages/drawlab/src/sets/lab.js:33` to `35`): *net*
the network's own size, *same* discs as large as the glow, *big* three times the size, and for pictures *exact* one
picture level a point against *net*, the level from its pixels (the network parts').

**Picture points from KTX2 pages against uncompressed, near and inside** (pics, up to 30k, 12 draws at
30k). Every rung held but one: the highest tested, 30k, held in every way and view, so no count was found where it
stopped.

| Way and view | 30k | 10k |
|---|---|---|
| KTX2, fixed | 8.33 ms, GPU 52 % | 8.33 ms, GPU 45 % |
| uncompressed, fixed | 8.33 ms, GPU 55 % | 8.42 ms, 6 missed in 475, GPU 47 %: the one that did not hold (marginal; 30k held) |
| KTX2, size *big* | 8.33 ms, GPU 72 % | 8.33 ms, GPU 52 % |
| uncompressed, size *big* | 8.33 ms, GPU 71 % | - |
| KTX2, level *exact* | 8.33 ms, GPU 51 % | 8.33 ms, GPU 46 % |
| KTX2, near | 8.33 ms, GPU 75 % | 8.33 ms, GPU 54 % |
| uncompressed, near | 8.33 ms, GPU 75 % | 8.33 ms, GPU 56 % |
| KTX2, level *exact*, near | 8.33 ms, GPU 76 % | - |
| KTX2, inside | 8.33 ms, GPU 57 % | - |

KTX2 against uncompressed shows no difference in frame time or, within 3 points, in GPU busy at these counts. Whether
the KTX2 rows really read compressed pages on this headset (or fell back as the lab's panel says it would) is not in
the three reports: the `ready` control prints `- -> -`.

**The empty lab, start against end**: above.

### 1.12 What only the headset told, and what these numbers do not show

Only the headset tells the GPU busy figures and where a rung's frame time breaks. Most clear failures came with the
GPU at 83 to 99 % (spheres, lines and ribbons at 30k, glow points), but the rungs with many draws failed with it lower:
sprites at 100 and 200 labels (GPU 51 and 59 %, 109 and 209 draws), own meshes at 200 (GPU 70 %, 208 draws). The
reports do not say why (the CPU was not isolated); the marginal rungs, 8.41 to 8.55 ms, sat at 46 to 75 % except lines near at 10k (GPU 87 %). The gaps
between ways are the headset's own: impostors held 200k where spheres of 20 triangles held 30k, a batch held 200
labels where sprites held 20, discs held 100k where glow held 30k.

What these numbers do not show:

- One headset, lying still on the bench, nobody wearing it: no head movement, no hands, no comfort, no heat from a long
  session (the headset read 38 to 39 C at the end of every job), no real passthrough.
- One run each: no repeats, so a rung within about 0.15 ms of the rule or a few missed frames over the 1 % cannot be
  told from noise (the marginal rows: labels, molecules near 300, meshes merged 200, lines near, pictures uncompressed
  10k). The rule's two limits are mine, not a platform's.
- A measure is about 4 s of a still scene after a 1 s wait: no seeking, no sound, no story's own script on top.
- GPU % is the VrApi window of that measure's step; a rung that runs below 120 Hz draws fewer frames in it, so read the
  column between held rungs with care and not as a load across rungs that failed.
- The pictures (17: four to nine a job, the left eye looking where the headset lay) show that every scene drew; a pale
  blue disc sits in the middle of every one, and it is unexplained: no code of drawlab's sets or engine draws a disc
  (`CircleGeometry` and `RingGeometry` are in none of them) and the bench's `bench.js` has none by search. They are not
  a measure of anything.
- No scene was measured with another running: a real story draws several of these at once; the sums are not these
  tables'.

## 2. The studio's Data network (networks-v302 and v303)

What the Quest 3 measured of the studio's Data network (step 7 of `docs/plan-2026-12-06.md`: `tools/studio/engine/e6zp_dnet.js`,
`tools/nets/SPEC.md`). Numbers are from the three job reports (`node tools/bench/bench.mjs show <id>`: the step table,
`## Measured`, `## Budgets` and the VrApi table) and from `show <id> --json` (the probes' `out`); none is estimated. The rule
for "held 120 Hz" is part 1's: mean at most 8.4 ms and missed under 1 % of the frames.

**How it ran.** `bench/plans/datanet.json` (`tools/bench/SPEC.md`; the probe `bench/probes/datanet.js`), 25 steps, one job
a set, on the one headset `qt3r5nuh` (Quest 3, AR at 120 Hz, eye 1,680 x 1,760, nobody wearing it, lying still: pitch -17.9
degrees; settings as part 1). The 30,000 and 100,000 sets were made by `node tools/nets/gen.mjs --n <n> --busy --workers 2` (the pictures drawn as photographs
would be: busy) and pushed to the test relay; the 2,000 job used the committed test scene `datanet` (`tools/studio/test/make.mjs`, `makeSet`
n 2000, degree 5, seed 7, 64 px pages on 2,048 x 2,048, no busy flag) with its own layout, not a pushed set. Each job: open the scene, editing off, a probe that waits for the pack and its
picture pages while it measures 20 s, then fixed view (measure, pointing rays swept over the set, a pick of a node in the
middle and its selection, measure), the head moved 1.98 m toward the scene (near: 0.99 m from the scene's ball centre; the same
four steps), the budget step, a last probe. Every measure is about 10 s (1,198 to 1,203 frames).

| Job | Id | Set | Thumbnails | Pages | Release | Ran |
|---|---|---|---|---|---|---:|
| 1 of 3 | `20261207-013928-1g2k` (`1g2k`) | `datanet`, 2,000 nodes | 64 px on 2,048 x 2,048 | 2 | networks-v302 | 175.5 s |
| 2 of 3 | `20261207-014736-ruwv` (`ruwv`) | `dnet100k`, 100,000 nodes | 32 px on 4,096 x 2,048 | 13 | networks-v302 | 174.8 s |
| 3 of 3 | `20261207-022004-l87j` (`l87j`) | `dnet30k`, 30,000 nodes | 64 px on 4,096 x 2,048 | 15 | networks-v303 | 168.4 s |

v303 moved the 64 px pages from 4,096 x 4,096, which the encoder refuses, to 4,096 x 2,048 (`DRAW.draws` 18 to 20). Every step
of `1g2k` and `ruwv` was `ok`; in `l87j` one step failed (step 18, the near pick, below), every other was `ok`. No measure
carried an error (`errs` 0).

### 2.1 The measured stretches

*missed*: missed over frames; *draws*: the report's `calls` column; *points*: its `pts` column; *GPU %*: the VrApi `gpu %` of
the same step; *held*: by the rule above.

**`datanet`, 2,000 nodes (`1g2k`)**

| view | what was going on | mean | p95 | missed | draws | points | GPU % | held | step |
|---|---|---:|---:|---:|---:|---:|---:|---|---:|
| FIXED | still | 8.33 | 9.18 | 0/1202 | 10 | 2000 | 51 | yes | 6 |
| FIXED | the ray swept across it | 8.33 | 9.16 | 0/1200 | 10.5 | 2000 | 51 | yes | 9 |
| FIXED | node 1642 selected | 8.33 | 9.27 | 0/1203 | 17 | 2009 | 52 | yes | 11 |
| NEAR | still | 8.33 | 9.17 | 0/1202 | 8 | 2000 | 56 | yes | 15 |
| NEAR | the ray swept across it | 8.33 | 9.03 | 0/1200 | 10.9 | 2001 | 57 | yes | 17 |
| NEAR | node 620 selected | 8.33 | 9.05 | 0/1202 | 15 | 2007 | 57 | yes | 19 |

**`dnet100k`, 100,000 nodes (`ruwv`)**

| view | what was going on | mean | p95 | missed | draws | points | GPU % | held | step |
|---|---|---:|---:|---:|---:|---:|---:|---|---:|
| FIXED | still | 8.33 | 9.18 | 0/1202 | 21 | 100000 | 80 | yes | 6 |
| FIXED | the ray swept across it | 8.33 | 9.20 | 0/1201 | 21.5 | 100000 | 81 | yes | 9 |
| FIXED | node 55375 selected | 8.33 | 9.31 | 0/1203 | 28 | 100006 | 81 | yes | 11 |
| NEAR | still | 8.38 | 9.38 | 5/1198 | 20 | 100001 | 90 | yes | 15 |
| NEAR | the ray swept across it | 8.33 | 9.28 | 0/1200 | 21 | 100001 | 91 | yes | 17 |
| NEAR | node 40375 selected | 8.37 | 9.32 | 4/1199 | 26 | 100006 | 92 | yes | 19 |

**`dnet30k`, 30,000 nodes (`l87j`)**

| view | what was going on | mean | p95 | missed | draws | points | GPU % | held | step |
|---|---|---:|---:|---:|---:|---:|---:|---|---:|
| FIXED | still | 8.33 | 9.06 | 0/1202 | 23 | 30000 | 70 | yes | 6 |
| FIXED | the ray swept across it | 8.33 | 9.08 | 0/1200 | 23.5 | 30000 | 70 | yes | 9 |
| FIXED | node 17871 selected | 8.37 | 9.32 | 6/1198 | 30 | 30011 | 71 | yes | 11 |
| NEAR | still | 8.33 | 9.36 | 0/1203 | 21 | 30000 | 84 | yes | 15 |
| NEAR | the ray swept across it | 8.34 | 9.43 | 1/1200 | 24 | 30001 | 84 | yes | 17 |
| NEAR | no selection (the near pick found no node) | 8.35 | 9.38 | 3/1201 | 21 | 30000 | 84 | yes | 19 |

Where it held: all 18 stretches of all three sets held 120 Hz by the rule. The nearest to the limit were `dnet100k` near
(means 8.37 and 8.38 ms, 4 and 5 missed in about 1,200 frames, 0.3 to 0.4 %; the worst frames 16.53 and 18.48 ms, the
report's `stall` 30 and 36.8) and `dnet30k` fixed with a node selected (6 missed in 1,198, 0.5 %, worst frame 19.62 ms, `stall`
62). Where it did not hold: nowhere in these stretches. The GPU % grew with the set and the view: 51 to 57 % at 2,000, 70 to 84
% at 30,000 (the near view 14 points above the fixed one), 80 to 92 % at 100,000, so the 100,000 set near is the least
headroom measured here (92 %, with part 1's rungs failing from GPU 83 to 99 %, 1.12). The 20 s the probe measured while it
waited for the pages (step 4, `out.seg`): `1g2k` mean 8.33 p95 9.3, 0 missed of 2,405 (GPU 51 %); `ruwv` mean 8.36 p95 9.56
worst 20.34 ms, 11 missed of 2,402 (GPU 79 %); `l87j` mean 8.36 p95 9.46 worst 20.76 ms, 13 missed of 2,403 (GPU 69 %): also
held (0.54 % at most: 13 of 2,403).

Pointing: the ray swept across the set, a pick every 100 ms: hovering in 650 of 1,201 frames fixed and 1,163 of 1,201 near
(2,000; script 1.35 and 1.38 ms a frame), 651 of 1,202 and 1,194 of 1,201 (100,000; 1.75 and 1.89 ms), 650 of 1,201 and
1,193 of 1,201 (30,000; 1.76 and 1.76 ms); 0 presses in every sweep.

### 2.2 The loading

| | `datanet` 2,000 (`1g2k`) | `dnet100k` (`ruwv`) | `dnet30k` (`l87j`) |
|---|---:|---:|---:|
| open step, load (step 2) | 1004 ms | 429 ms | 1116 ms |
| the pack's `ms` (the probe, step 4) | 0 | 5569 | 4541 |
| pages loaded / failed (of) | 2 / 0 (2) | 13 / 0 (13) | 15 / 0 (15) |
| `stats.draws` (the set's own draws) | 3 | 14 | 16 |
| the stages' ms: verify (most one, frames) | 2.9 (2.9, 1) | 16.9 (3.2, 6) | 6.6 (3, 3) |
| read / make | 4 / 12 | 16 / 116 | 12 / 50 |
| MB of pages (`pagesMB`) | 5.3 | 69.3 | 80 |
| the run's uploads (budget step 23, `run.upKB`) | 23,424 KB | 22,016 KB | 22,016 KB |
| textures / geometries alive (budget `run`) | 30 / 38 | 43 / 50 | 43 / 52 |
| shader programs (budget `run`) | 0 | 0 | 0 |
| draws an eye, chapter / explore (budget) | 10 / 10 | 20 / 21 | 23 / 23 |

All pages of all three loaded, none failed, and the state read `ready` at the probe and again at the end of every job. A
`ms` of 0 in the 2,000 set's probe means the report did not carry a load time at that step: the pages were in before the probe
looked (its open step took 1,004 ms). The 100,000 set's 13 pages took 5.6 s and the 30,000 set's 15 pages 4.5 s from the probe's
view; the report gives `stages.make` only as a stage total, 116 ms (100,000) and 50 ms (30,000) (not a longest single stretch; only
verify has a per-frame figure: its longest frames were 3.2 and 3 ms). The `maxPt` of the probe's `stats` was 1023 in all three jobs (see `tools/packages/DRAWING.md`, "What drawlab
measured").

### 2.3 The picks

| set | view | node | dist | `cos` | tried | selected | lit | card | its picture | set's draws |
|---|---|---:|---:|---:|---:|---|---:|---|---|---:|
| 2,000 | fixed | 1642 | 3.06 | 0.894 | 16 | 1642 | 8 | yes | ready | 6 |
| 2,000 | near | 620 | 1.37 | 0.905 | 207 | 620 | 6 | yes | ready | 6 |
| 100,000 | fixed | 55375 | 2.99 | 0.864 | 176 | 55375 | 5 | yes | ready | 17 |
| 100,000 | near | 40375 | 0.53 | 0.756 | 558 | 40375 | 4 | yes | ready | 17 |
| 30,000 | fixed | 17871 | 2.92 | 0.882 | 93 | 17871 | 10 | yes | ready | 19 |
| 30,000 | near | none | - | - | 803 | - | - | - | - | - |

`dist`, `cos`, `tried`, `lit` and `draws` are the probe's own fields. Each pick pressed the trigger once and was let go by a
second press ("pressed again"). At 100,000 near the pick's node (40375) was not the node named in the hover's `tip` (the tip
read "Node 76274"; `hovered` false). The near pick of the 30,000 set found no node: the probe threw "no node a ray from the hand
finds first (803 tried)" (step 18, a soft step: the plan went on); step 21 then read "nothing selected" and step 19's measure was
of the set without a selection. The same step found nodes 207 and 558 tries deep at 2,000 and 100,000. The reports do not say
why 803 tries found nothing at 30,000; it was one run and the view and the hand were the same as in the other jobs (the head
0.99 m from the ball's centre), so it is not told whether the set (v303's page change) or the probe's search is at fault.

### 2.4 The pictures

Each job took four pictures (the left eye, 640 x 670: fixed, fixed with a node selected, near, near after the pick attempt). In the
30,000 job the near pick threw and nothing was selected, so its fourth picture is the near view without a selection; in the near
pictures of the 2,000 and 100,000 jobs the selected node's card is not visible either, so the near pair does not show a selection.
contact sheets in the session's scratchpad (`pics/sheet.jpg`, `pics100k/`, `pics30k/`; `node tools/bench/bench.mjs pic <id>`).
At the fixed view each set is a cloud of coloured points with the thumbnails tiny; the selected node shows its card (the
512-pixel picture ready) beside the set (2,000: node 1642 red; 100,000: 55375 green; 30,000: 17871 blue); near, the
thumbnails read as numbered tiles ("607" at 2,000; "5274", "15251", "20374" at 30,000 and 100,000), sharp enough to read
the generator's numbers at 0.99 m. The links drew as lines (6,002 at 2,000; 20,002 at the others, the budget's 6 and 20 k). The
pale blue disc of part 1 sits in the middle of every one of these too.

### 2.5 What these do not show

- One headset, lying still, nobody wearing it: no head movement, no hands (the pointing is the bench's pretend ray), no comfort,
  no heat (38 C at the end of the 30,000 job), no real passthrough.
- One run each: no repeats; the near runs of the 100,000 and the fixed selected stretch of the 30,000 set (4 to 6 missed
  frames, worst frames 16.5 to 19.6 ms) cannot be told from noise at this count. The sets differ in more than their size
  (thumbnail size, page size, release: v302 against v303), so the three rows are not a ladder of one thing.
- The left eye only in the pictures, looking where the headset lay; no look up, sideways or behind.
- Test sets drawn by a generator (`tools/nets/gen.mjs --busy`), not real photographs: a photograph's colours and detail would
  change what the pages compress to (`pagesMB`) and may change the fill; the numbers are for pages of this size, not for
  real images.
- No other scene running beside the set; a story with a Data network in it would add its own draws.
- The near pick of the 30,000 set found no node (above): nothing was measured of a selection there.

## 3. Takes (networks-v304)

What the Quest 3 measured of takes (step 8 of `docs/plan-2026-12-06.md`: `takes.js`, `docs/agents/shell.md`, "Takes: record
and play"). Numbers are from the job report (`node tools/bench/bench.mjs show 20261207-024414-yu2x`: the step table and
the VrApi table) and from `show <id> --json` (the probes' `out`); none is estimated. The rule for "held 120 Hz" is part 1's.

**How it ran.** `bench/plans/takes.json` (the probe `bench/probes/takes.js`; `tools/bench/SPEC.md`, "The takes probe"), 10
steps, one job (`20261207-024414-yu2x`, 76.8 s, every step `ok`), on `qt3r5nuh` (Quest 3, AR at 120 Hz, eye 1,680 x 1,760,
nobody wearing it, lying still, occlusion off, automatic quality off). The take is synthetic (`bench/takes/walk.json`, made by
`node tools/takes/make.mjs`: a person walking and turning, no voice), put into the story on this device only
(`HOST.takes.inject`, nothing written to the relay). Each probe measures 5 s a segment: *before* (no take), *during* (the
takes shown), *seek* (the 2 s after a jump 2 s back while they play), *after* (no take again) and *rec* (a take recorded
without a voice, the live mirror drawn, then dropped). Its differences are *during* and *rec* less the mean of *before* and
*after*, so the story's own change over the probe is not counted as the takes'.

| Story | Takes | Before | During | After | Rec | Seek (2 s) | During less baseline | Rec less baseline |
|---|---:|---|---|---|---|---|---|---|
| hello, chapter 0, t 23.7 | 1 | 8.39 ms, p95 9.11, 4 missed of 597 | 8.35 ms, p95 9.06, 1 of 601 | 8.36 ms, p95 9.11, 2 of 600 | 8.36 ms, p95 9.09, 2 of 599 | max 17.96 ms, 4 of 248 | mean -0.03 ms, p95 -0.05, js +0.02 ms | mean -0.02 ms, p95 -0.02, js +0.28 ms |
| lbi, chapter 1, t 63.8 | 4 | 8.47 ms, p95 9.43, 11 of 593 | 8.71 ms, p95 10.63, 19 of 576 | 8.43 ms, p95 9.49, 7 of 595 | 8.54 ms, p95 10.41, 15 of 592 | max 38.58 ms, 15 of 230 | mean +0.26 ms, p95 +1.17, js +0.54 ms | mean +0.09 ms, p95 +0.95, js +0.28 ms |

- **One take costs nothing measurable** in hello: every segment held 120 Hz, recording with the live mirror too.
- **Four takes in lbi cost about 0.26 ms a frame on average and 1.2 ms at the 95th percentile**, about half a millisecond of
  it script (`js` 2.68 to 3.31 ms). lbi at that moment was already over the rule without any take (before: 11 missed of
  593, 1.9 %); with four figures 19 of 576 (3.3 %). The GPU was busier too (VrApi: 55 % in the probe's step against 50 % at
  the step before it; CPU 43 % against 42 %).
- **A seek with four takes playing gave one frame of 38.6 ms** and 15 missed frames in the 2 s after it (hello with one: 18.0
  ms, 4 missed). No seek without takes was measured, so how much of that is the story's own jump is not known; the fix round
  already warms one figure a frame and plants the others at once (`docs/agents/shell.md`, "Takes: record and play").
- **The figure stands where the take says**: its head 0 m (hello) and 0.001 m (lbi) from the take's head carried into the
  world by the story's frame (the check asks for 2 cm).
- The draws and triangles moved with the stories' own scenes over the probe (hello's draw calls 10.5 before, 15.6 after), so
  the probe's call and triangle differences (hello +1 call, lbi +10) are not the figures' alone. The figures are drawn as one
  instanced set (2,470 triangles a body, 840 a halo; at most 5 a set).

**What this does not show.** A real take (the probe's is made by maths and has no voice: no voice file fetched, parsed or
played, no panner, no microphone); a person wearing the headset (the live mirror seen, comfort, recording by hand, Keep and
Drop on the menu); one run only, at one moment of two stories; a second device playing the copy; a room. The owner's
recording is the next step (developer mode, *Record a take*).

## 4. The scene push compares content (not on the headset)

After `tools/studio/push.mjs` learned to compare files of the same size by their content (`GET /api/scenes/<name>?sums=1`,
`relay/docs/operations.md`), a dry push to the test relay (R2 store) of the 30,000-node set: the old local copy, whose
`net.bin` is the same size as the relay's (7,576,624 bytes) but other bytes, now reads *different there*, where the size-only
rule had called it the same and skipped it (the fault behind part 2's hand-replaced `net.bin`); the copy the relay holds reads
*17 the same there, 0 different*.

## 5. The pale blue disc: the Quest's ghost hands (networks-v304 to v306)

The owner, seeing part 2's pictures: "i think that pale blue disc is a "hand" maybe the quest sees a ghost hand again?".
The probe `bench/probes/inputs.js` (plan `bench/plans/ghost.json`, hello and the studio's bliss-xp) on networks-v304, job
`20261207-031428-d73s`: the session reported two input sources, both tracked hands (`oculus-hand`, 25 joints, a gamepad of
10 buttons, nothing pressed), every pose emulated (the head's too), all 25 joints of each hand and both grips on one point
(0.43, 1.82, -0.43 m) with radius 0. The left hand's target ray started 0.05 m before the head, so the stories' ray tip
(`tools/engine/e5_xr.js` `xrController`: a 6 mm sphere and a line in `0x9fe8ff`) looked 13.5 degrees wide in the left eye:
the disc and its line in every bench picture. The right hand's ray hovered hello's globe (its dot shown). So every bench
picture and measure before v305 had a ghost ray drawn, sometimes with a hover.

v305 (`tools/bench/SPEC.md` 35) hides both controller groups while a job runs (a hand a pretend rays step drives excepted),
counts real presses and names the inputs. The same plan on networks-v306, job `20261207-045536-57v9`: *Inputs: 2 hands
(emulated), 0 controllers; real presses 0*; both groups hidden at each probe (`controllers shown no/no`), nothing pale blue
in hello, and in the studio only bliss-xp's own glass (the hourglass and the screen); the pictures show no disc and no ray.
Not shown: whether a worn headset ever reports such a ghost (outside bench mode nothing changed).

## 6. The shared drawing parts against the lab's own (networks-v308)

`bench/plans/drawlab-ab.json` (step 10, `HOST.bench.ab` switch `drawlab.parts`: A 0 the lab's own drawing, B 1 the shared
parts `BALLD`, `MOLC`, `LABELD`), job `20261207-053757-7fas` on networks-v308 (AR, 120 Hz, the fixed view unless named),
116 steps, 662 s, every step ok. Each pair is ABBA, 6 s a stretch:

| pair | A (lab's own) | B (shared part) |
| --- | --- | --- |
| balls impostors 200k | 0 missed/s, 8.33 ms | 0, 8.33 ms |
| balls ico20 30k | 0, 8.33 ms | 0.08, 8.33 ms |
| balls ico80 10k | 0, 8.33 ms | 0, 8.33 ms |
| balls impostors 100k near | 0, 8.33 ms | 0, 8.33 ms |
| balls impostors 100k inside | 0, 8.33 ms | 0, 8.33 ms |
| molfar 20k | 0, 8.33 ms | 0.25, 8.35 ms |
| **molmid 3k** | **0.25, 8.35 ms** | **7, 11.03 ms** (p95 12.72 ms) |
| molnear 100 | 0, 8.33 ms | 0, 8.33 ms |
| molnear 100 near | 0.17, 8.35 ms | 0, 8.33 ms |
| labels batch 200 | 0, 8.33 ms | 0.5, 8.36 ms |
| labels batch 200 near | 0, 8.33 ms | 0, 8.33 ms |
| labels batch 200 small pages | 0.41, 8.35 ms | 0, 8.33 ms |

Eleven pairs show no difference. `MOLC`'s middle level does: at 3,000 molecules, with the same 8 calls an eye, the same
1,004,518 triangles and the same 1.1 ms of script on both sides, the shared part costs about 2.7 ms more a frame, so the
cost is the GPU's. v310 fixed it (part 8); only drawlab uses `MOLC`.

## 7. The stories moved onto shared blocks, played whole (networks-v308)

Step 11 (v308) moved 22 stories onto the shared chapter list, start and end, each proven to put together the same program
(`progdiff` 0). `node tools/bench/bench.mjs whole <key>` for the 13 moved main-card stories, jobs `20261207-053758-tz7s`
to `20261207-053808-nsn2` (AR, 120 Hz):

| story | played s | mean ms | missed/s | longest ms | GPU % | weakest chapter |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| lbi | 646 | 8.39 | 0.75 | 63 | 62 | 2: 8.43 ms, 1.37 missed/s |
| nmd | 535 | 8.37 | 0.57 | 50 | 79 | 2: 8.40 ms, 0.93 missed/s |
| endo | 461 | 8.41 | 1.02 | 64 | 72 | 3: 8.55 ms, 2.38 missed/s, GPU 92 % |
| pet | 362 | 8.39 | 0.77 | 47 | 73 | 1: 8.40 ms, 1.04 missed/s |
| micro | 486 | 8.38 | 0.75 | 52 | 65 | 7: 8.39 ms, 0.85 missed/s |
| ovary | 467 | 8.38 | 0.66 | 28 | 56 | 6: 8.39 ms, 0.84 missed/s |
| qubits | 535 | 8.38 | 0.64 | 57 | 52 | 5: 8.40 ms, 0.87 missed/s |
| mutation | 504 | 8.38 | 0.68 | 50 | 48 | 2: 8.39 ms, 0.84 missed/s |
| topo | 528 | 8.38 | 0.67 | 54 | 64 | 5: 8.38 ms, 0.78 missed/s |
| pass | 406 | 8.41 | 0.98 | 49 | 61 | 4: 8.48 ms, 1.51 missed/s, GPU 87 % |
| soil | 664 | 8.39 | 0.81 | 56 | 68 | 2: 8.41 ms, 1.12 missed/s |
| ppicell | 910 | 8.40 | 1.01 | 142 | 71 | 7: 8.43 ms, 1.39 missed/s |
| tutorial | 215 | 8.40 | 0.91 | 68 | 47 | 3: 8.44 ms, 1.36 missed/s |

Every story ran to explore mode and held 8.37 to 8.41 ms over the whole story, the range the every-story runs of 3
December gave the same stories (`docs/headset-runs-2026-12-03.md`, 8.33 to 8.43 ms an opening): the move cost nothing the
Quest shows. ppicell's one 142 ms frame is a single frame in 910 s (chapter 7's worst 5 s: 8.72 ms, 27 missed).

## 8. `MOLC`'s middle level after its fix, and ppicell's repeating long frames (networks-v309 and v310)

**`MOLC` after the fix** (v310: molecules shown whole drawn with `molMaterial`'s own program, only fading ones with the
dithered copy; `tools/packages/DRAWING.md`, "MOLC's middle level and the discard"). `bench/plans/molc-ab.json`, job
`20261207-081758-2n27` on networks-v310 (AR, 120 Hz, the fixed view unless named), 47 steps, 239 s, every step ok. Each
pair is ABBA on the switch `drawlab.parts` (A 0 the lab's own, B 1 the shared parts):

| pair | A (lab's own) | B (shared part) | on v308 (part 6), B |
| --- | --- | --- | --- |
| **molmid 3k** | 0 missed/s, 8.33 ms | **0.25, 8.35 ms** | 7, 11.03 ms |
| molmid 1k | 0, 8.33 ms | 0.25, 8.35 ms | - |
| molfar 20k | 0.25, 8.35 ms | 0.08, 8.34 ms | 0.25, 8.35 ms |
| molnear 100 | 0.74, 8.38 ms | 0, 8.33 ms | 0, 8.33 ms |

The 3k pair in full: GPU busy 84.2 against 84.3 %, script 1.11 against 1.14 ms, p95 9.25 against 9.34 ms, 8 calls an eye
and 1,004.5 k triangles on both sides; the bench's verdict on every row is *no difference shown* (one B stretch held a
single 17.4 ms frame). The mixed crowd of 20,000 (the shared parts only, a load past the budget on purpose): 12.03 ms
(p95 15.04, 133 missed in 4 s) at the fixed view and 10.59 ms (p95 12.33, 14 missed) near, against 14.78 and 11.15 ms on
v308, where the dithered program drew every middle and near molecule. Pictures 1 (the middle 3k) and 2 (the mixed 20k
near) show the molecules shaded whole, as before.

**ppicell played whole again** (job `20261207-074447-of9e`, networks-v309, ppicell's package unchanged since v308): 908 s
played, 8.40 ms mean, 1.04 missed a second, GPU 71 %, the same as part 7's run (`20261207-053807-f1o6`: 8.40 ms, 1.01).
Its longest frame repeats: both runs hold the same burst of long frames at the same story times, all in chapter 7 (532 to
717 s) and at its end:

| story time (5 s slice from) | v308 `f1o6` longest | v309 `of9e` longest |
| --- | ---: | ---: |
| 655 s | 141.6 ms | 141.9 ms |
| 661 s | 125.3 ms | 124.7 ms |
| 667 s | 83.2 ms | 82.7 ms |
| 680 s | 99.7 ms | 92.3 ms |
| 686 s | 75.3 ms | 77.4 ms |
| 717 s (chapter 8 begins) | 84.3 ms | 83.9 ms |

Elsewhere no frame passes 57 ms in either run. A burst that repeats to the millisecond at a story time is the story's own
work at that moment, not the headset's noise; what it is, is being looked for.

## 9. The stories moved onto the shared search, played whole (networks-v311)

Step 15 (v311) moved endo, lbi and nmd onto the shared search parts (`searchBox`, `attachSuggest`, `drawKeyboard`,
`xrPickSuggestion`); headless their panels are the same pixel for pixel with the keyboard open or shut (`panelsame` 0)
and their page search the same at every step (`pagesearch`). `node tools/bench/bench.mjs whole endo nmd lbi`, jobs
`20261207-095000-z8ir`, `20261207-095001-vr59`, `20261207-095002-a4bw` (AR, 120 Hz), against part 7's runs on v308:

| story | played s | mean ms (v308) | missed/s (v308) | longest ms | GPU % | weakest chapter |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| endo | 461 | 8.42 (8.41) | 1.10 (1.02) | 59 | 72 | 3: 8.59 ms, 2.68 missed/s, GPU 92 % |
| nmd | 534 | 8.38 (8.37) | 0.66 (0.57) | 52 | 79 | 6: 8.40 ms, 0.89 missed/s |
| lbi | 646 | 8.39 (8.39) | 0.84 (0.75) | 64 | 62 | 2: 8.42 ms, 1.17 missed/s |

The same as before the move, within 0.01 ms. A whole run never opens the headset's keyboard, so the keyboard itself was
not measured on the Quest (untested there; headless the same pixels).

## 10. ppicell played whole after its fix (networks-v311, ppicell `59186b10`)

The fix (`cell.js` keeps up to six drawings and makes the story's next states ahead in 1 ms slices, 7 December 2026;
`docs/agents/stories.md`, "Garbage and load") played whole: job `20261207-104032-rhs8` (AR, 120 Hz), 909 s played, 8.40 ms
mean, 1 missed a second, GPU 71 %, the same as part 8's two runs (8.40 ms, 1.01 and 1.04). Part 8's burst is gone:

| story time (5 s slice from, this run's) | v309 `of9e` longest | after the fix `rhs8` longest |
| --- | ---: | ---: |
| 655 s | 141.9 ms | 17.1 ms |
| 661 s | 124.7 ms | 16.6 ms |
| 667 s | 82.7 ms | 17.1 ms |
| 679 s | 92.3 ms (680 s) | 17.3 ms |
| 685 s | 77.4 ms (686 s) | 18.0 ms |
| 716 s (chapter 8 begins at 722 s) | 83.9 ms (717 s) | 17.7 ms |

Chapter 7 (532 to 722 s) now peaks at 27.3 ms (at 618 s). Left: single long frames, one in a 5 s slice, at 77 s
(66.4 ms, chapter 2 begins), 262 s (53.5), 415 s (40.7), 495 s (67.1), 778 s (62.0) and 894 s (58.8); part 8's runs held
none over 57 ms outside chapter 7. Single frames a few ms longer, at times that do not repeat the build's jumps, fit a
garbage collection over a larger heap (six drawings kept); a trace over one of them would say. Not chased (one frame in
a slice, the mean unchanged).

## 11. hello on the timeline as data (networks-v312)

Step 16 (v312) moved hello's timing into `src/timeline.json` (headless: every timed part the same as before, its panels
the same pixel for pixel). `node tools/bench/bench.mjs whole hello`, job `20261207-105746-8ppd` (AR, 120 Hz, hello
`713ab34d`): 92 s played, 8.38 ms mean, 0.75 missed a second, longest frame 25 ms, GPU 45 %; weakest chapter 4 (77 s on):
8.39 ms, 0.93 missed a second. No earlier whole run of hello stands beside it; the numbers are those of a story inside the
budget. A copy with a saved timing was not played on the headset (untested there).

## 12. airports on the framework (step 18, a package change on networks-v312)

Step 18 moved airports onto the shared parts (the default head, `@xr-on`, `@panel`, the search parts, `@init`,
`storyReturn`, `@chapters`, `src/timeline.json`; headless the same pictures, panels, headset panels and search as before).
`node tools/bench/bench.mjs whole airports`, job `20261207-121250-0lfg` (AR, 120 Hz, airports `0fc1fc9a`): 233 s played,
8.40 ms mean, 0.86 missed a second, longest frame 56 ms, GPU 77 %; weakest chapter 6 (108 s on): 8.44 ms, 1.32 missed a
second, GPU 88 %. No whole run of airports before the move stands beside it (part 7 measured the 13 main-card stories,
airports not among them); the numbers sit in the 8.37 to 8.41 ms every other story held there. The keyboard, a session
entered and left, and explore from a tilted moment were not tried on the headset (untested there).

## 13. The budgets measured again (step 19, networks-v312)

`node tools/bench/bench.mjs budget <key>` for all 25 stories on the Quest 3 (`qt3r5nuh`, networks-v312, idle, bench mode
on; eye 1,680 x 1,760, scale 1, fixed view, 120 Hz, occlusion off); the new baseline is `tools/bench/budgets/quest-3.json`
(commit `ddc3a5c`, release networks-v312, 7 December 2026), the one before it was networks-v250 (30 November, 23 stories).
Jobs, round one (20 done): nmd `20261207-121906-c4dx`, endo `-121907-suni`, pet `-121907-wua8`, ovary `-121908-5yy1`, micro
`-121908-hke3`, qubits `-121909-gp3k`, mutation `-121910-w5ly`, topo `-121911-y444`, pass `-121911-ypka`, soil
`-121912-kmjz`, cdk5 `-121913-wdji`, exposome `-121913-roy1`, proteins `-121914-209n`, spatial `-121915-xkr7`, ppicell
`-121915-w2id`, flock `-121916-mzy3`, robots `-121917-7m6m`, tutorial `-121917-4iz4`, cellstress `-121918-loa9`, crowds
`-121919-8yx6` (all `20261207-12...`). Five were lost (airports `-121904-7ont`, lbi `-121905-cyzw`, dive `-121919-bds1`,
hello `-121920-knqj`, zoom `-121921-dxgi`: the headset dropped them, a push to `dev` at about 12:44 restarted the relay; no
step failed) and sent again once, all done: airports `20261207-125224-h0jz`, lbi `-125225-0sfi`, dive `-125226-9b9l`,
hello `-125227-v0nn`, zoom `-125227-nc0s`. None failed, none left out of the baseline.

**The against table** (`budget --read <25 ids> --against` the old v250 baseline, run before the new file was written; 304
lines, kept in the session's scratchpad, not in the repository). It exits 1 on its *OVER* rows:

- **20 OVER rows, all on the run's uploads** (none on calls, triangles or programs). Old to new, KB: nmd 85,130 to 139,405;
  endo 106,913 to 160,955; pet 39,927 to 82,547; micro 63,973 to 117,747; qubits 85,925 to 138,362; mutation 95,871 to
  148,439; soil 59,314 to 105,480; exposome 62,321 to 106,663; cdk5 86,339 to 185,511; proteins 60,704 to 125,210; ppicell
  62,916 to 119,492; spatial 63,058 to 157,481; flock 47,439 to 113,906; tutorial 81,788 to 165,239; robots 157,722 to
  204,573; cellstress 7,024 to 51,819; crowds 12,282 to 26,870; airports 60,733 to 123,151; lbi 129,641 to 192,109; hello
  106,539 to 138,173. (The measuring agent said 21; the table has 20 rows, the 21st match was its legend line.)
- **Cause: mostly not found.** Most stories gained an even 44 to 66 MB, which points at the shell rather than one story.
  One part is the shell's warming of the closed Stories cards since networks-v271 (`warmTick`,
  `tools/home/home.src.js`: each of about 17 cards drawn and uploaded from 1.5 s after a story's first frame), which every
  budget row counted: a headless A/B by release gave airports' run uploads 55,454 KB at v250, 60,958 at v270, 64,298 at
  v271 and the same at v274, v280, v298 and v312. From v313 every budget step holds the warming while it counts
  (`out.warm`, `tools/bench/SPEC.md` 25.2), and the Quest's run with the hold (part 15) shows its share: about 4 MB a
  story where every card was already warm when the count began, about 34 MB where only 1 of 17 was (cdk5, spatial,
  tutorial, the cell stress test, the flock; cdk5's, spatial's and tutorial's larger growth here is that). The other 40
  to 60 MB a story grew since v250 on the Quest (5.5 MB headless, v250 to v270) is not found here (found in part 17: the sharp text layer's copy of the panel). Pass fell 233,746 to
  181,449 KB (not found). Not OVER: ovary (+3 MB) and topo (+55 MB, 310,753 to 365,962, under the threshold of 25 %).
- **Shrinking rows.** Calls an eye are 2 to 3 lower in every chapter and explore of every story (110 rows -2, 77 rows -3, 9
  rows -1; airports 1 to 2). Likely cause: commit `00563ea` ("the ghost hands hidden during a job", `bench.js`), which hides
  the two emulated hands' ray groups; not measured apart. Triangles are 0.2k lower in the pass story's chapters and 0.1k in
  topo's explore (the ghost hands' disc); every other row is the same to 0.1k.
- **New stories, no comparison:** dive 11 to 21 calls an eye in its chapters, run uploads 173,491 KB, 1 program; zoom 11 to
  22 calls, 175,731 KB, 2 programs.

**What the maxima are now.** Most calls an eye: 32, the tour's chapter index 8 (34 on v250), then endo 25, pass 25 (its explore),
micro 23, nmd 22. Most triangles: 344.4k, endo chapter index 3 (the same). Most points: 99,836, crowds' explore (the same). Most
lines: 115.5k, the pass story's chapter index 4 (the same). A whole run's uploads: 26,870 KB (crowds) to 365,962 KB (topo).
`tools/packages/DRAWING.md` and `docs/agents/stories.md` carry these. `budget --stale` says every story is as measured.

## 14. The meme set in the studio, before step 17 (networks-v312)

The meme set's part 3 pack (`tools/nets/memes/README.md`; 34,967 nodes, 22,434 of the main set and 12,533 of the extra
layer, 397,360 links, the look *pictures*) uploaded to the test relay as the scene `memes`, one Data network item
(`memes1`, 1.6 m wide). `node tools/bench/bench.mjs run memes`, job `20261207-125528-muzo` (AR, 120 Hz, the studio in
explore, two pretend hands, battery 82 %). The set was ready in 5,668 ms (the pack and its picture pages, probed). The
numbers below are the starting point of step 17 (its builder read this job's report).

| step | view | frames | mean ms | p95 | p99 | worst | missed | calls | js ms | GPU % |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 6 the set, still | fixed | 1,203 | 8.33 | 9.33 | 10.00 | 11.05 | 0 | 20 | 1.55 | 84 |
| 9 the ray swept across it | fixed | 1,200 | 8.33 | 9.62 | 10.44 | 11.04 | 0 | 22.5 | 1.78 | 84 |
| 11 one node selected | fixed | 1,202 | 8.33 | 9.48 | 10.09 | 10.79 | 0 | 27 | 1.74 | 85 |
| 15 the set, still | near | 1,192 | 8.44 | 9.57 | 10.86 | 66.12 | 14 | 18 | 1.59 | 96 |
| 17 the ray swept across it | near | 1,153 | 8.68 | 10.31 | 14.13 | 52.72 | 29 | 21.9 | 1.79 | 96 |
| 19 one node selected | near | 1,174 | 8.55 | 9.85 | 14.52 | 15.31 | 26 | 25 | 1.75 | 97 |

The views: *fixed* is the scene as placed, 3.4 m away; *near* put the head 0.99 m from the middle of the set's ball (1.15 m
across). An eye drew 34,967 points and 20,000 line segments in every step; the run uploaded 22,016 KB. CPU stayed at 38 to
40 % and level 2 to 3, GPU level 2. Read: from 3.4 m the set holds the frame (0 missed, GPU 84 %); close to it the GPU
runs at 96 to 97 % and frames are missed (14 to 29 in 10 s), with single long frames of 53 and 66 ms. Those are likely
pages of pictures arriving (not traced). The four pictures (the left eye) were shown to the owner. They are not kept here,
because the set's pictures are the owner's data.

## 15. The budgets with the Stories cards' warming held (networks-v313)

v313 makes every budget step hold the shell's warming of the closed Stories cards while it counts (`out.warm`,
`tools/bench/SPEC.md` 25.2; part 13 for why). `node tools/bench/bench.mjs budget all` on the Quest 3 (`qt3r5nuh`,
networks-v313, the same settings as part 13), 25 jobs, all done: airports `20261207-141043-rn4w`, cdk5 `20261207-141051-ynag`, cellstress `20261207-141057-jgbu`, crowds `20261207-141057-mael`, dive `20261207-141058-91n2`, endo `20261207-141045-outr`, exposome `20261207-141052-n54l`, flock `20261207-141055-v6ov`, hello `20261207-141059-n869`, lbi `20261207-141043-se10`, micro `20261207-141046-x44e`, mutation `20261207-141048-nkxu`, nmd `20261207-141044-82g8`, ovary `20261207-141047-fzja`, pass `20261207-141050-8fpo`, pet `20261207-141045-m73m`, ppicell `20261207-141054-1p2o`, proteins `20261207-141053-3888`, qubits `20261207-141048-slh8`, robots `20261207-141055-kuqs`, soil `20261207-141050-x75j`, spatial `20261207-141053-17p7`, topo `20261207-141049-e0ay`, tutorial `20261207-141056-995o`, zoom `20261207-141100-kny2`. Written as the new baseline,
`tools/bench/budgets/quest-3.json` (networks-v313, every story `"warm": false`); `budget --stale`: every story as measured.

**Against the v312 baseline** (`--against`, before the new file was written; every row *ok*, each story with the note
that the baseline counted the warming):

- **Calls and triangles: the same in all 223 chapter and explore rows.** The warming's own draws did not show in an eye's
  counts.
- **Run uploads:** about 4 MB less where every card was warm when the count began (`out.warm.done` 17 of 17): 3.8 to 5.2
  MB in 11 of those 15 stories (airports 2.1 less, pet 0.7 more, lbi and nmd 8.9 less). About 34 MB less where the count began with 1 of
  17 cards warm: cdk5 185,511 to 151,430 KB, spatial 157,481 to 123,398, the cell stress test 51,819 to 17,728, the flock
  113,906 to 84,573 (29 MB), tutorial 165,239 to 125,776 (39 MB); and dive 173,491 to 139,400 (34 MB, 17 of 17 warm this
  time; its v312 job likely began cold). Partly warm at the start: the exposome 11, crowds 15, ppicell and robots 16.
- **What it says.** The warming was a small part of the 44 to 66 MB a story grew from v250 to v312: about 4 MB, or about
  34 MB from cold (which is why cdk5, spatial and tutorial grew more than the others). The rest, 40 to 60 MB a story on the
  Quest and 5.5 MB headless (v250 to v270), is not found yet (part 17: the sharp text layer's copy of the panel). Since the warming had finished in most stories and still
  sent about 4 MB during the count, some cards are drawn and sent again while a story plays (a card's texture changed).

## 16. The meme set with step 17 (networks-v314)

`node tools/bench/bench.mjs run memes` (the plan of 90 steps, `bench/plans/memes.json`), job `20261207-150612-oqpk` (the
Quest 3, AR, 120 Hz, the studio `b6e9936c`; the scene `memes` with the step 17 pack, version 2, fingerprint
`947be902ee223402`), all 90 steps done in 531 s. Loaded in 4,033 ms (5,668 in part 14); the load's longest frame 17.1 ms,
in the stage that works out the map's labels.

| what | view | mean ms | p99 | worst | missed | GPU % |
|---|---|---:|---:|---:|---:|---:|
| the set as the data says (mention, series, origin) | fixed | 8.33 | 9.15 | 9.36 | 0 | 63 |
| a node selected | fixed | 8.33 | 9.25 | 9.94 | 0 | - |
| each kind alone, every kind, the looks map, each glide | fixed | 8.33 | 9.2 to 10.4 | 9.4 to 11.0 | 0 | - |
| the network layout | fixed | 8.39 | 10.86 | 16.0 | 2 | 65 |
| hubs off (glide to `net_memes`), extra layer on | fixed | 8.33 | 9.0 to 10.2 | 9.8 to 10.9 | 0 | - |
| the tags layout, after its glide | fixed | 8.53 | 13.68 | 62.1 | 12 | 72 |
| the time layout with its labels | fixed | 8.33 | 9.44 | 9.81 | 0 | - |
| the time layout, labels hidden | fixed | 8.44 | 9.86 | 45.6 | 6 | 80 |
| near, sharp pictures and names | near | 8.33 | 9.36 to 9.63 | 9.9 to 10.4 | 0 | 66 |
| near, the ray swept | near | 8.35 | 9.68 | 16.2 | 2 | 67 |
| near, a node selected with its ribbons | near | 8.37 | 10.15 | 22.2 | 6 | 67 |

Flips inside a measure (8 s, a switch every 2 s): hubs 8.37 ms, worst 16.4; layers 8.36, worst 17.2; kinds 8.38, worst 20.1.
The walk (1.5 m into the cloud and back, 3 s each way, 10 s): with sharp pictures 8.57 ms, p99 14.1, one frame of 117 ms
(23 pictures uploaded); its twin with sharp pictures off 8.37, worst 16.4; with names off (sharp on, the atlas already
made) 8.40, worst 16.7 (56 uploaded). The eye's projection `p11` on the Quest 3 is 0.835 (the studio's guess
`DN_XR_P11` 0.9).

Read: at 3.4 m and close up the set now holds 8.33 ms with the GPU at 55 to 80 % (84 to 97 % in part 14, before step 17's
defaults: fewer kinds of link drawn at first). Left: single long frames at a few switches (the tags layout's first frames
62 ms, hiding the time layout's labels 46 ms, a selection's ribbons 22 ms) and the first walk with sharp pictures (one
117 ms frame, likely the atlas made on first use; not traced). The nine pictures were shown to the owner and are not kept
here (the set's pictures are the owner's data).

## 17. Where the uploads go, and the sharp text layer (networks-v317)

**The breakdown.** `node tools/bench/bench.mjs budget airports lbi cdk5 --why` on the Quest 3 (`qt3r5nuh`, networks-v317,
the settings of part 13; v317 lists a count's uploads by call, source and size, `tools/bench/SPEC.md` 25.2): airports
`20261207-155246-7ygt`, lbi `20261207-155247-foep`, cdk5 `20261207-155247-qg8t`. Against the v313 baseline every row
*ok*: calls and triangles the same in all 38 chapter and explore rows; run uploads airports 126,077 KB (+4,976), lbi
212,220 (+28,994), cdk5 152,422 (+992).

| story | panel 1024 x 1200, three.js (`texImage2D`) | the same, the sharp text layer (`texSubImage2D`, `write`) | bar 1024 x 176, both ways | the rest | per chapter |
|---|---:|---:|---:|---:|---:|
| airports | 52,800 KB, 11 calls | 57,600 KB, 12 calls | 15,488 KB | 189 KB | 11,008 KB (the first 15,808) |
| lbi | 72,000 KB, 15 calls | 72,000 KB, 15 calls | 21,120 KB | about 47,000 KB (buffers: 1 MB and 512 KB `bufferData`, thousands of 512 B to 4 KB `bufferSubData`) | 11,008 to 24,581 KB |
| cdk5 | 57,600 KB, 12 calls | 57,600 KB, 12 calls | 16,896 KB | about 20,000 KB (buffers) | 11,008 to 13,920 KB |

- **One whole panel a chapter, sent twice on a Quest.** Each chapter's seek draws the panel and its bar once: three.js
  sends the canvas to the panel's texture (`texImage2D`, 4.8 MB and 0.7 MB), and the shell's sharp text layer
  (`index.html`, `write`, v174; Quest Browser's default *layer*) sends the same canvas into the compositor's quad layer
  (`texSubImage2D`, 4.8 MB and 0.7 MB): 11,008 KB a chapter in every story, nothing else in airports. Inside a chapter's
  measure the panel is not drawn again: no repeated whole-card uploads.
- **The growth since v250 is the layer's writes.** The v250 baseline's run uploads equal v317's less the layer's writes:
  airports 60,733 KB (126,077 - 57,600 - 7,744 = 60,733), lbi 129,641 (212,220 - 72,000 - 10,560 = 129,660), cdk5 86,339
  (152,422 - 57,600 - 8,448 = 86,374). So the 40 to 60 MB a story that parts 13 and 15 could not place is the sharp text
  layer's copy of the panel, counted since some release after v250 (the counter, `21ef889d`, did not change until v313;
  not found why the v250 runs did not count the layer: likely the session had no layer then), not new drawing by the
  stories. Headless (no XR layers) never counts it, which is why headless grew only 5.5 MB.

**Does the second copy cost frames?** One A/B round (`20261207-160335-njyx`, the plan in the session's scratchpad: `set
sharp layer` or `off`, `seek` 4 s before a chapter with `play`, `measure` 10 s through the change; four chapters each of
airports and lbi, the order swapped every chapter; fair settings):

| story, chapter | first | sharp *layer*: missed, p99, worst ms | sharp *off*: missed, p99, worst ms |
|---|---|---:|---:|
| airports 2 | layer | 8, 10.10, 42.61 | 0, 9.38, 10.21 |
| airports 3 | off | 2, 9.47, 16.98 | 6, 9.79, 33.53 |
| airports 4 | layer | 14, 14.49, 16.86 | 2, 9.67, 15.38 |
| airports 5 | off | 7, 10.10, 17.81 | 11, 10.95, 17.27 |
| lbi 2 | layer | 10, 12.28, 17.46 | 6, 9.93, 17.06 |
| lbi 3 | off | 3, 9.93, 17.59 | 2, 9.61, 17.43 |
| lbi 4 | layer | 6, 10.52, 17.17 | 1, 9.46, 17.14 |
| lbi 5 | off | 23, 16.11, 47.87 | 6, 10.66, 24.75 |

- Missed frames: *layer* 73, *off* 34 over the eight changes; but whichever came first missed more in seven of eight
  (the first seek to a time draws the labels and compiles: part 13's 23 ms). Taking the order out (layer first: 38 to 9;
  off first: 25 to 35), the layer costs about 2 to 5 missed frames a chapter change, most of it lbi 5 (23, a 57 ms stall).
- The worst frame at a change is one missed refresh (about 17 ms) either way; p99 is higher with the layer in 6 of 8.
  Means 8.33 to 8.48 ms both ways. VrApi: GPU 42 to 93 %, the same in both.
- **Verdict: small, left as it is.** A chapter change on a Quest misses about one more frame with the sharp text layer,
  which the owner chose for its sharper text (v174 to v177). Skipping three.js's copy of the panel while the layer shows
  it (the hole needs only the card's outline) would halve the bytes; not built, noted in `docs/plan-2026-12-06.md`.

## 18. The meme set after the switch and walk fixes (networks-v319)

v319 makes a data network's pick grids (a slice a call), sharp-picture atlas and drawing programs while it loads (`NETD.prep`,
`tools/nets/SPEC.md`, "What a switch costs, and what is made ahead"), keeps each link kind's list, keeps names to their
place on the label page and reads the eye's projection from the eye. `node tools/bench/bench.mjs run memes` (92 steps: part
16's plan and a new step, *flip lays*), job `20261207-162117-bqb4` (the Quest 3, AR, 120 Hz, the studio `b114d676`, the same
scene), all 92 steps done in 462.5 s. Against part 16's job `20261207-150612-oqpk` (worst ms, missed frames):

| what | v314 (`oqpk`) | v319 (`bqb4`) |
|---|---:|---:|
| the walk 1.5 m into the cloud and back, sharp pictures on | 117.36, 36 (programs 30 to 31) | 17.01, 14 (programs 27 throughout) |
| the walk with no sharp pictures | 16.42, 6 | 16.21, 2 |
| the walk with no names | 16.70, 9 | 20.94, 20 |
| the tags layout after its glide | 62.10, 12 | 9.53, 0 |
| the time layout, its labels hidden | 45.56, 6 | 9.76, 0 |
| the net layout after its glide | 16.00, 2 | 9.48, 0 |
| near, a selection with its ribbons | 22.18, 6 | 19.59, 4 |
| flips: hubs / the extra layer / kinds | 16.44 / 17.15 / 20.13 | 20.51 / 17.09 / 16.64 |
| flips: layout tags, then net (new) | - | 16.96, 6 |
| one kind alone: origin / net with hubs off | 9.39, 0 / 10.70, 0 | 14.14, 4 / 15.90, 3 |
| loading: the whole load, its longest frame in a stage | 4,033 ms; marks 17.1 | 1,444 ms; prep 27.4 (181 ms over its frames), marks 9.2 |

- **Fixed:** the walk's 117 ms (the sharp pictures' program and atlas made during the walk) is now one missed refresh at
  most; no program is compiled after loading (27 from the load on). The long frames after the tags layout's glide (62 ms) and
  with the time layout's labels hidden (46 ms) are gone, though the builder found no cause for them headless: likely the
  pick grid each layout built on first use, now made while loading.
- **Moved to loading, as expected:** `prep` takes 181 ms over its frames, its longest 27.4 ms (a program's compile; it
  cannot be cut), under the loading card. The whole load was quicker this time (1,444 ms against 4,033; the pack likely
  cached).
- **Not fixed:** the selection's ribbons near the eye (19.6 ms, 4 missed; the card's picture-only redraw did not remove
  it). Flips still cost one or two refreshes each (16 to 21 ms). The walk with names on and no sharp pictures missed more
  (20 against 9) and two single stretches missed 3 to 4 frames that part 16 did not (origin alone, net with hubs off): one
  run each, not told apart from noise.

## 19. Airports on the template, with the shared globe parts (networks-v320)

v320 puts the globe into shared parts (`globeSet`, the globe camera, labels, the legend; `tools/engine/SPEC.md`, "The globe
parts") and moves airports onto the template (its tabs as `PANES`, its room state as `XDEF`, the shared keys); pass and the
exposome take the shared globe. On the Quest 3 (`qt3r5nuh`, AR, 120 Hz, idle, bench mode):

| job | what | result |
|---|---|---|
| `20261207-193933-b8tq` | `whole airports` (`337f7b1f`) | 234 s played, 190 s measured; 8.40 ms mean, 0.97 missed a second, longest frame 57 ms, GPU 77 %; weakest chapter 6 (108 s on): 8.46 ms, 1.48 missed a second, GPU 88 % |
| `20261207-195252-09t8` | `budget airports` | every row ok, every figure the baseline's (v313): calls 7 to 9 an eye, triangles 44k to 82.6k, 3,214 points; the run's uploads 121,101 KB, the same to the kilobyte |
| `20261207-193935-bbsn` | `budget pass` | every row ok; calls and triangles unchanged; uploads 178,349 KB against 176,972 (+1,377) |
| `20261207-193936-b42c` | `budget exposome` | every row ok; calls and triangles unchanged; uploads 111,412 KB against 102,559 (+8,853) |

- **No cost from the move.** Airports' whole run matches part 12's (step 18, job `0lfg`: 8.40 ms, 0.86 missed a second,
  56 ms, GPU 77 %; chapter 6 8.44 ms, 1.32 missed a second, GPU 88 %); the missed counts differ by about as much as two
  runs of one unchanged story do (part 9). Its budget is the baseline's in every column.
- **The uploads that rose** in pass (+0.8 %) and the exposome (+8.6 %) stay well under the flag (25 %). The baseline keeps
  no breakdown by kind, so the cause is not shown; the exposome's 8.9 MB is close to one more redraw of its 1024 x 1200
  card in the whole run (4,800 KB an upload, two with the sharp-text layer, part 17), and its card is now most of its
  uploads (17 of them, 81.6 MB of 111.4 MB).
- The first `budget airports` (`20261207-193935-1xai`) was lost when a logbook push restarted the test relay; `09t8` is
  the same job sent again.
- Not tried on the headset (untested there): the new panes in use, the search in the Airport tab, the closures slider,
  a room between two devices on format networks-68.
