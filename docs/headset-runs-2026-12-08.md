# The headset runs of 8 December 2026

What the Quest 3 on the bench (`qt3r5nuh`, AR, 120 Hz, bench mode) measured in the night of 7 to 8 December 2026, after
the page `docs/headset-runs-2026-12-07.md`: the short run after networks-v321 (part 1), Network theory after its graph
maths moved, networks-v323 (part 2), the short and long runs after networks-v324 (parts 3 and 4) and after networks-v325 (parts 5 and 6),
and the short run after networks-v326 (part 7). Every number below is copied from the job reports (`node tools/bench/bench.mjs show
<id>`, `whole --read`, `budget --read`); none is estimated.

## 1. After networks-v321: every story opened, explore measured 5 s

v321 (`docs/plan-2026-12-07.md`, steps A1 to A4, C1 and D1) rebuilt every story on more shared parts (proven the same on
pretend devices), moved the globe's land into `globe-land.js` and Network theory's narration timing into data. The plan
`bench/plans/after.json` ran by itself (*update: shell 321*), six jobs, `20261207-235711-0zjb` to `20261207-235714-cs4v`:
all done, no step failed, no console error in any story (`errs` 0).

| story | load ms | build ms | explore mean ms | p95 | worst | missed |
|---|---:|---:|---:|---:|---:|---:|
| airports | 1191 | 491 | 8.55 | 9.47 | 78.9 | 16 |
| lbi | 3641 | 3200 | 8.38 | 9.26 | 18.44 | 4 |
| nmd | 2127 | 1674 | 8.38 | 9.25 | 17.3 | 4 |
| endo | 2667 | 2267 | 8.33 | 9.05 | 9.66 | 0 |
| pet | 2217 | 1853 | 8.33 | 9.25 | 10 | 0 |
| micro | 2147 | 1857 | 8.33 | 9.27 | 12.3 | 0 |
| ovary | 1664 | 1259 | 8.47 | 8.97 | 72.78 | 12 |
| qubits | 716 | 348 | 8.33 | 9.06 | 9.81 | 0 |
| mutation | 729 | 371 | 8.52 | 9.29 | 47.1 | 14 |
| topo | 1387 | 991 | 8.33 | 9.21 | 10.04 | 0 |
| pass | 1618 | 1269 | 8.39 | 9.18 | 17.74 | 3 |
| soil | 1341 | 988 | 8.33 | 9.08 | 10 | 0 |
| cdk5 | 767 | 337 | 8.33 | 9.28 | 10.11 | 0 |
| exposome | 2418 | 1724 | 8.33 | 9.08 | 9.49 | 0 |
| proteins | 480 | 221 | 8.33 | 8.97 | 9.83 | 0 |
| spatial | 445 | 204 | 8.33 | 9.1 | 10.27 | 0 |
| ppicell | 2984 | 2260 | 8.39 | 9.42 | 16.68 | 5 |
| flock | 519 | 340 | 8.39 | 9.35 | 21.75 | 5 |
| robots | 970 | 676 | 8.33 | 9.03 | 10.2 | 0 |
| tutorial | 496 | 133 | 8.33 | 9.17 | 10.27 | 0 |
| crowds | 502 | 235 | 8.33 | 8.98 | 9.73 | 0 |
| zoom | 3373 | 2897 | 8.43 | 9.12 | 39.5 | 7 |
| dive | 6751 | 6049 | 8.34 | 9.04 | 9.99 | 0 |
| studio (bliss-xp, scene) | 777 | - | 8.42 | 9.08 | 21.11 | 9 |

The worst frames of airports (78.9 ms), the aging ovary (72.8 ms) and mutation (47.1 ms) are single stalls inside the 5 s
(the means stay at 8.47 to 8.55 ms); not chased tonight, watched in the next runs. The pictures (airports with its land,
lbi, ppicell, dive) are the logbook's sheet `img/20261208-v321-headset.jpg`.

## 2. networks-v323: Network theory on the shared graph maths

v323 (step D2) moved airports' paths, search and closures onto `MATHS` and the new graph part `NETG`
(`tools/engine/SPEC.md`). Queued from the cloud as soon as the headset ran v323 (after the short run's jobs):

| job | what | result |
|---|---|---|
| `20261208-003032-b5x6` | `whole airports` (`e2171dc9`) | 234 s played, 190 s measured; 8.38 ms mean, 0.75 missed a second, longest frame 47 ms, GPU 77 %; weakest chapter 6 (108 s on): 8.42 ms, 1.2 missed a second, GPU 88 %; worst 5 s at t 120 s: 8.66 ms, 20 missed |
| `20261208-003034-v9t8` | `budget airports` | every row ok against `tools/bench/budgets/quest-3.json` (baseline v313): calls 8 to 9 an eye, triangles 44k to 82.6k, 3,214 points; the run's uploads 121,126 KB against 121,101 (+25), 0 programs more |

Against v320's run of the same (`20261207-193933-b8tq`: 8.40 ms, 0.97 missed a second, 57 ms longest, GPU 77 %; chapter 6
8.46 ms, 1.48 missed a second): the same within the run-to-run spread, a little better if anything. The Closures tab's first
opening was not measured by itself (the whole run opens explore mode but measures its start only).


## 3. After networks-v324: every story opened, explore measured 5 s

v324 carries the night's test fixes (a page following a circle in its first seconds stays with it, the Everyone into one
story row only in developer mode, the prefab shelf read again after a failed read); no story's own code changed but three
comment-only rebuilds (airports, pass, proteins). The plan `bench/plans/after.json` ran by itself (*update: shell 324*),
six jobs, `20261208-041429-jmbt` to `20261208-041431-z3f8`: all done, no step failed, no console error in any story
(`errs` 0).

| story | load ms | build ms | explore mean ms | p95 | worst | missed |
|---|---:|---:|---:|---:|---:|---:|
| airports | 774 | 471 | 8.38 | 9.14 | 20.6 | 3 |
| lbi | 3545 | 3169 | 8.33 | 8.91 | 9.67 | 0 |
| nmd | 2105 | 1632 | 8.37 | 9.23 | 14.54 | 4 |
| endo | 2638 | 2254 | 8.39 | 9.15 | 22.65 | 5 |
| pet | 2222 | 1825 | 8.35 | 9.28 | 15.6 | 1 |
| micro | 2122 | 1842 | 8.33 | 9.19 | 10.45 | 0 |
| ovary | 1469 | 1142 | 8.47 | 9.18 | 59.98 | 9 |
| qubits | 596 | 317 | 8.33 | 8.99 | 9.6 | 0 |
| mutation | 663 | 369 | 8.35 | 8.99 | 15.59 | 1 |
| topo | 1295 | 934 | 8.33 | 9.09 | 9.89 | 0 |
| pass | 1542 | 1248 | 8.35 | 9.55 | 14.95 | 1 |
| soil | 1317 | 1020 | 8.33 | 8.95 | 9.84 | 0 |
| cdk5 | 788 | 356 | 8.33 | 9.08 | 10.71 | 0 |
| exposome | 2339 | 1684 | 8.33 | 9.15 | 10.11 | 0 |
| proteins | 438 | 216 | 8.37 | 9.17 | 19.6 | 4 |
| spatial | 448 | 211 | 8.35 | 9.14 | 16.53 | 1 |
| ppicell | 3021 | 2290 | 8.42 | 9.29 | 53.04 | 6 |
| flock | 502 | 323 | 8.38 | 9.46 | 23.48 | 5 |
| robots | 983 | 724 | 8.33 | 9.15 | 10.47 | 0 |
| tutorial | 483 | 146 | 8.33 | 9.35 | 10.37 | 0 |
| crowds | 417 | 216 | 8.33 | 9.19 | 11.09 | 0 |
| zoom | 3442 | 2925 | 8.38 | 9.31 | 15.05 | 4 |
| dive | 6859 | 6095 | 8.33 | 8.98 | 10.35 | 0 |
| studio (bliss-xp, scene) | 436 | - | 8.36 | 9.03 | 14.18 | 2 |

Against part 1 (v321): airports' single stall is gone (worst 20.6 ms against 78.9, 3 missed against 16; it opened in
774 ms against 1,191), mutation's too (15.59 against 47.1); the aging ovary's stays (59.98 ms, 9 missed, against 72.78
and 12) and ppicell has one this time (53.04 ms against 16.68): single frames inside the 5 s, the means 8.42 to 8.47 ms,
as before not chased. The long plan (*dev after shell 324*, seven parts) followed by itself.

## 4. After networks-v324: the long run (dev plan, seven parts)

The plan *dev: every story, a chapter (after 2 s) and its start played through* followed the short run by itself (*idle:
the long run after shell 324*), seven jobs, `20261208-043632-6jco` to `20261208-045953-ypb8`: all done, no step failed,
`errs` 0 in all 43 measured stretches. Against the same plan after v323 (`20261208-005829-erd6` to `20261208-012149-vxt5`):

| story · stretch | mean v323 | mean v324 | p95 v323 | p95 v324 | worst v323 | worst v324 | missed v323 | missed v324 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports · chapter 2 | 8.4 | 8.43 | 9.13 | 9.12 | 56.31 | 60.35 | 12 | 14 |
| airports · occlusion on | 8.35 | 8.34 | 9.15 | 9.23 | 17.82 | 16.72 | 1 | 1 |
| airports · into chapter 2 | 8.37 | 8.38 | 9.14 | 9.14 | 16.96 | 16.62 | 5 | 7 |
| lbi · chapter 2 | 8.42 | 8.48 | 9.47 | 9.66 | 17.18 | 18.66 | 13 | 19 |
| lbi · into chapter 2 | 8.41 | 8.46 | 9.35 | 9.45 | 18.02 | 42.35 | 10 | 18 |
| nmd · chapter 2 | 8.49 | 8.37 | 9.25 | 9.36 | 54.61 | 20.35 | 23 | 5 |
| nmd · into chapter 2 | 8.38 | 8.4 | 9.15 | 9.3 | 17.55 | 17.02 | 7 | 10 |
| endo · chapter 2 | 8.41 | 8.38 | 9.6 | 9.52 | 18.92 | 16.71 | 12 | 6 |
| endo · into chapter 2 | 8.42 | 8.44 | 9.24 | 9.4 | 17.3 | 16.87 | 12 | 15 |
| pet · chapter 2 | 8.35 | 8.44 | 9.1 | 9.15 | 16.09 | 82.58 | 2 | 14 |
| pet · into chapter 2 | 8.38 | 8.37 | 9.17 | 9.22 | 17.23 | 17.15 | 7 | 5 |
| micro · chapter 2 | 8.34 | 8.34 | 9.16 | 9.09 | 16.35 | 15.91 | 1 | 1 |
| micro · into chapter 2 | 8.4 | 8.36 | 9.26 | 9.17 | 16.86 | 16.64 | 10 | 4 |
| ovary · chapter 2 | 8.39 | 8.38 | 9.23 | 9.19 | 31.6 | 17.65 | 8 | 6 |
| ovary · into chapter 2 | 8.41 | 8.36 | 9.15 | 9.2 | 16.71 | 16.71 | 10 | 4 |
| qubits · chapter 2 | 8.36 | 8.35 | 9.12 | 9 | 16.74 | 16.91 | 4 | 3 |
| qubits · into chapter 2 | 8.35 | 8.37 | 9.06 | 9.01 | 16.88 | 17.18 | 2 | 7 |
| mutation · chapter 2 | 8.4 | 8.36 | 9.3 | 9.18 | 21.21 | 16.72 | 7 | 5 |
| mutation · into chapter 2 | 8.38 | 8.4 | 9.39 | 9.29 | 16.85 | 16.97 | 7 | 9 |
| topo · chapter 2 | 8.41 | 8.41 | 9.21 | 8.98 | 16.76 | 16.93 | 11 | 9 |
| topo · into chapter 2 | 8.4 | 8.38 | 9.1 | 9.07 | 17.57 | 16.61 | 10 | 8 |
| pass · chapter 2 | 8.37 | 8.37 | 9.27 | 9.3 | 17.38 | 18.04 | 6 | 6 |
| pass · into chapter 2 | 8.42 | 8.38 | 9.2 | 9.13 | 17.54 | 17.28 | 12 | 7 |
| soil · chapter 2 | 8.4 | 8.4 | 9.28 | 9.17 | 20.49 | 21.91 | 10 | 9 |
| soil · into chapter 2 | 8.45 | 8.41 | 9.17 | 9.15 | 17.05 | 17.02 | 17 | 11 |
| cdk5 · chapter 2 | 8.42 | 8.4 | 9.29 | 9.2 | 17.28 | 22.33 | 10 | 11 |
| cdk5 · into chapter 2 | 8.39 | 8.41 | 9.3 | 9.19 | 16.85 | 16.75 | 9 | 11 |
| exposome · chapter 2 | 8.36 | 8.36 | 9.18 | 9.02 | 24.69 | 21.49 | 4 | 4 |
| exposome · into chapter 2 | 8.36 | 8.35 | 9.23 | 9.02 | 16.93 | 16.76 | 3 | 2 |
| proteins · chapter 2 | 8.36 | 8.34 | 9.05 | 8.96 | 21.8 | 16.51 | 5 | 1 |
| proteins · into chapter 2 | 8.37 | 8.35 | 9.04 | 9 | 16.88 | 17.05 | 5 | 3 |
| spatial · chapter 2 | 8.35 | 8.37 | 9.14 | 9.19 | 17.26 | 16.56 | 2 | 6 |
| spatial · into chapter 2 | 8.4 | 8.4 | 9.08 | 9.22 | 17.13 | 18.03 | 9 | 10 |
| ppicell · chapter 2 | 8.37 | 8.38 | 9.18 | 9.54 | 17.13 | 17.98 | 6 | 8 |
| ppicell · into chapter 2 | 8.42 | 8.43 | 9.24 | 9.28 | 16.93 | 17.11 | 12 | 14 |
| flock · chapter 2 | 8.38 | 8.35 | 9.22 | 9.24 | 22.42 | 17.26 | 10 | 2 |
| flock · into chapter 2 | 8.35 | 8.37 | 9.18 | 9.3 | 16.61 | 17.76 | 2 | 4 |
| robots · chapter 2 | 8.38 | 8.38 | 9.34 | 9.32 | 16.86 | 17.09 | 7 | 6 |
| robots · into chapter 2 | 8.42 | 8.45 | 9.28 | 9.45 | 16.87 | 17.87 | 13 | 16 |
| tutorial · chapter 2 | 8.37 | 8.35 | 9.18 | 9.48 | 16.73 | 16.89 | 7 | 2 |
| tutorial · into chapter 2 | 8.38 | 8.41 | 9.08 | 9.67 | 16.64 | 17.63 | 6 | 12 |
| crowds · chapter 1 | 8.39 | 8.37 | 9.47 | 9.17 | 24.75 | 22.98 | 10 | 5 |
| studio · bliss-xp | 8.33 | 8.34 | 9.11 | 9.08 | 11.74 | 13.74 | 0 | 2 |

The means stay between 8.34 and 8.48 ms in both runs, as v324 changed no story's code (three comment-only rebuilds). The
longest single frames move from run to run: pet's chapter 2 had one of 82.6 ms this time (16.1 before), nmd's 54.6 ms
went (20.4), lbi's *into chapter 2* had one of 42.4 ms (18.0). One stall shows in both runs and in the earlier ones:
airports' chapter 2, 56.3 and 60.4 ms (12 and 14 missed in 10 s); a single frame a run, not chased tonight.

## 5. After networks-v325: every story opened, explore measured 5 s

v325 carries the second batch of fixes: a story's own narration while a worker from before story packages (the main
site's v135) still looks after the page, and What is new waiting for a bench job; no story's code changed. The short
run ran by itself (*update: shell 325*), six jobs, `20261208-054745-d3se` to `20261208-054747-yd79`: all done, no step
failed, `errs` 0.

| story | load ms | build ms | explore mean ms | p95 | worst | missed | errs |
|---|---:|---:|---:|---:|---:|---:|---:|
| airports | 854 | 482 | 8.36 | 9.17 | 14.95 | 2 | 0 |
| lbi | 3799 | 3381 | 8.33 | 9.01 | 10.49 | 0 | 0 |
| nmd | 2065 | 1655 | 8.4 | 9.12 | 25.42 | 3 | 0 |
| endo | 2676 | 2239 | 8.33 | 9.27 | 9.98 | 0 | 0 |
| pet | 2375 | 1903 | 8.35 | 9.28 | 16.11 | 1 | 0 |
| micro | 2157 | 1834 | 8.33 | 9.17 | 10.01 | 0 | 0 |
| ovary | 1596 | 1242 | 8.49 | 9.29 | 72.51 | 13 | 0 |
| qubits | 705 | 378 | 8.35 | 9.11 | 16.56 | 1 | 0 |
| mutation | 727 | 372 | 8.33 | 8.95 | 9.86 | 0 | 0 |
| topo | 1304 | 950 | 8.34 | 9.12 | 10.13 | 0 | 0 |
| pass | 1659 | 1300 | 8.33 | 9.63 | 10.83 | 0 | 0 |
| soil | 1343 | 1016 | 8.33 | 9.08 | 9.98 | 0 | 0 |
| cdk5 | 825 | 398 | 8.33 | 9.03 | 9.98 | 0 | 0 |
| exposome | 2481 | 1763 | 8.36 | 9.34 | 18.94 | 2 | 0 |
| proteins | 432 | 218 | 8.33 | 9.13 | 10.65 | 0 | 0 |
| spatial | 424 | 222 | 8.35 | 9.12 | 15.15 | 1 | 0 |
| ppicell | 2988 | 2256 | 8.33 | 9.12 | 9.8 | 0 | 0 |
| flock | 539 | 331 | 8.33 | 9.35 | 10.01 | 0 | 0 |
| robots | 1005 | 718 | 8.33 | 9.03 | 10.01 | 0 | 0 |
| tutorial | 486 | 145 | 8.42 | 9.22 | 43.06 | 6 | 0 |
| crowds | 503 | 234 | 8.33 | 9.1 | 10.07 | 0 | 0 |
| zoom | 3491 | 2972 | 8.39 | 9.58 | 17.41 | 4 | 0 |
| dive | 6823 | 6078 | 8.33 | 9.06 | 10.08 | 0 | 0 |
| studio (bliss-xp, scene) | 525 | - | 8.35 | 9.16 | 15.33 | 2 | 0 |

Against part 3 (v324): the same means (8.33 to 8.49 ms) and load times within about 10 %. The aging ovary's single stall
in explore mode shows a third time (72.51 ms, 13 missed; 59.98 at v324, 72.78 at v321): it is the ovary's own, steady
from release to release, and worth a look on its own day. ppicell's stall of v324 is gone (9.8 ms), the tutorial has one
this time (43.06 ms, 6 missed): single frames inside the 5 s, as before not chased.

## 6. After networks-v325: the long run (dev plan, seven parts)

The long plan followed v325's short run by itself (*idle: the long run after shell 325*), seven jobs,
`20261208-060948-gfdu` to `20261208-063307-mnto`: all done, no step failed, `errs` 0 in all 43 stretches; the pushes of
the architecture page and the docs that went out meanwhile did not cut it. Against part 4 (v324):

| story · stretch | mean v324 | mean v325 | p95 v324 | p95 v325 | worst v324 | worst v325 | missed v324 | missed v325 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| airports · chapter 2 | 8.43 | 8.45 | 9.12 | 9.19 | 60.35 | 81.9 | 14 | 15 |
| airports · occlusion on | 8.34 | 8.44 | 9.23 | 9.31 | 16.72 | 17.09 | 1 | 9 |
| airports · into chapter 2 | 8.38 | 8.43 | 9.14 | 9.3 | 16.62 | 16.92 | 7 | 14 |
| lbi · chapter 2 | 8.48 | 8.43 | 9.66 | 9.43 | 18.66 | 17.72 | 19 | 16 |
| lbi · into chapter 2 | 8.46 | 8.4 | 9.45 | 9.31 | 42.35 | 18.19 | 18 | 9 |
| nmd · chapter 2 | 8.37 | 8.41 | 9.36 | 9.21 | 20.35 | 17.39 | 5 | 11 |
| nmd · into chapter 2 | 8.4 | 8.44 | 9.3 | 9.25 | 17.02 | 17.12 | 10 | 15 |
| endo · chapter 2 | 8.38 | 8.44 | 9.52 | 9.58 | 16.71 | 17.02 | 6 | 15 |
| endo · into chapter 2 | 8.44 | 8.45 | 9.4 | 9.37 | 16.87 | 55.22 | 15 | 18 |
| pet · chapter 2 | 8.44 | 8.34 | 9.15 | 9.01 | 82.58 | 16.56 | 14 | 1 |
| pet · into chapter 2 | 8.37 | 8.48 | 9.22 | 9.49 | 17.15 | 92.74 | 5 | 17 |
| micro · chapter 2 | 8.34 | 8.36 | 9.09 | 9.05 | 15.91 | 17.41 | 1 | 4 |
| micro · into chapter 2 | 8.36 | 8.37 | 9.17 | 9.1 | 16.64 | 17.02 | 4 | 5 |
| ovary · chapter 2 | 8.38 | 8.42 | 9.19 | 9.36 | 17.65 | 52.93 | 6 | 15 |
| ovary · into chapter 2 | 8.36 | 8.41 | 9.2 | 9.36 | 16.71 | 16.85 | 4 | 10 |
| qubits · chapter 2 | 8.35 | 8.36 | 9 | 8.99 | 16.91 | 17.17 | 3 | 4 |
| qubits · into chapter 2 | 8.37 | 8.35 | 9.01 | 8.94 | 17.18 | 16.81 | 7 | 3 |
| mutation · chapter 2 | 8.36 | 8.36 | 9.18 | 9.63 | 16.72 | 17.7 | 5 | 4 |
| mutation · into chapter 2 | 8.4 | 8.41 | 9.29 | 9.69 | 16.97 | 16.92 | 9 | 9 |
| topo · chapter 2 | 8.41 | 8.41 | 8.98 | 9.19 | 16.93 | 20.18 | 9 | 10 |
| topo · into chapter 2 | 8.38 | 8.35 | 9.07 | 9.08 | 16.61 | 17.43 | 8 | 3 |
| pass · chapter 2 | 8.37 | 8.41 | 9.3 | 9.91 | 18.04 | 16.81 | 6 | 11 |
| pass · into chapter 2 | 8.38 | 8.38 | 9.13 | 9.51 | 17.28 | 16.8 | 7 | 8 |
| soil · chapter 2 | 8.4 | 8.35 | 9.17 | 9.18 | 21.91 | 17.71 | 9 | 3 |
| soil · into chapter 2 | 8.41 | 8.43 | 9.15 | 9.4 | 17.02 | 16.76 | 11 | 15 |
| cdk5 · chapter 2 | 8.4 | 8.4 | 9.2 | 9.26 | 22.33 | 17.89 | 11 | 10 |
| cdk5 · into chapter 2 | 8.41 | 8.41 | 9.19 | 9.32 | 16.75 | 17.32 | 11 | 11 |
| exposome · chapter 2 | 8.36 | 8.38 | 9.02 | 9.29 | 21.49 | 18.02 | 4 | 8 |
| exposome · into chapter 2 | 8.35 | 8.37 | 9.02 | 9.25 | 16.76 | 17.06 | 2 | 5 |
| proteins · chapter 2 | 8.34 | 8.33 | 8.96 | 9 | 16.51 | 9.73 | 1 | 0 |
| proteins · into chapter 2 | 8.35 | 8.37 | 9 | 9.03 | 17.05 | 17.03 | 3 | 5 |
| spatial · chapter 2 | 8.37 | 8.41 | 9.19 | 9.18 | 16.56 | 17.35 | 6 | 11 |
| spatial · into chapter 2 | 8.4 | 8.39 | 9.22 | 9.2 | 18.03 | 17.44 | 10 | 8 |
| ppicell · chapter 2 | 8.38 | 8.37 | 9.54 | 9.37 | 17.98 | 20.85 | 8 | 7 |
| ppicell · into chapter 2 | 8.43 | 8.42 | 9.28 | 9.29 | 17.11 | 16.83 | 14 | 13 |
| flock · chapter 2 | 8.35 | 8.35 | 9.24 | 9.31 | 17.26 | 17.11 | 2 | 3 |
| flock · into chapter 2 | 8.37 | 8.35 | 9.3 | 9.12 | 17.76 | 16.48 | 4 | 3 |
| robots · chapter 2 | 8.38 | 8.37 | 9.32 | 9.06 | 17.09 | 17.07 | 6 | 5 |
| robots · into chapter 2 | 8.45 | 8.39 | 9.45 | 9.23 | 17.87 | 51.3 | 16 | 10 |
| tutorial · chapter 2 | 8.35 | 8.37 | 9.48 | 9.14 | 16.89 | 16.79 | 2 | 5 |
| tutorial · into chapter 2 | 8.41 | 8.39 | 9.67 | 9.17 | 17.63 | 17.46 | 12 | 8 |
| crowds · chapter 1 | 8.37 | 8.41 | 9.17 | 9.13 | 22.98 | 24.53 | 5 | 11 |
| studio · bliss-xp | 8.34 | 8.38 | 9.08 | 9.22 | 13.74 | 16.31 | 2 | 7 |

The means stay between 8.33 and 8.48 ms; no story's code changed. Network theory's chapter 2 stall shows a third time
(81.9 ms, 15 missed in 10 s; 60.4 and 56.3 before): steady, its own, worth a look on its day. The whole-body PET's long
frame moved from chapter 2 (82.6 ms at v324, 16.6 now) to *into chapter 2* (92.7 ms): one frame a run, wandering.

## 7. After networks-v326: every story opened, explore measured 5 s

v326 adds developer mode's Architecture link on a page's Stories screen; nothing a headset draws changed. The short run
ran by itself (*update: shell 326*), six jobs, `20261208-063615-6nq1` to `20261208-063617-br0a`: all done, no step
failed, `errs` 0.

| story | load ms | build ms | explore mean ms | p95 | worst | missed | errs |
|---|---:|---:|---:|---:|---:|---:|---:|
| airports | 850 | 495 | 8.35 | 9.19 | 17.22 | 1 | 0 |
| lbi | 3828 | 3388 | 8.34 | 8.93 | 11.36 | 0 | 0 |
| nmd | 2120 | 1725 | 8.36 | 9.05 | 16.99 | 3 | 0 |
| endo | 2652 | 2296 | 8.35 | 9.22 | 16.36 | 1 | 0 |
| pet | 2349 | 1880 | 8.33 | 9.13 | 10.32 | 0 | 0 |
| micro | 2184 | 1903 | 8.33 | 8.98 | 10.14 | 0 | 0 |
| ovary | 1528 | 1193 | 8.47 | 9.23 | 66.04 | 11 | 0 |
| qubits | 686 | 367 | 8.33 | 8.99 | 10.55 | 0 | 0 |
| mutation | 649 | 345 | 8.33 | 9.05 | 9.44 | 0 | 0 |
| topo | 1281 | 928 | 8.33 | 9.02 | 9.85 | 0 | 0 |
| pass | 1609 | 1267 | 8.44 | 9.63 | 62.44 | 8 | 0 |
| soil | 1340 | 1043 | 8.33 | 8.95 | 9.8 | 0 | 0 |
| cdk5 | 720 | 345 | 8.33 | 8.97 | 9.58 | 0 | 0 |
| exposome | 2437 | 1697 | 8.33 | 9.1 | 10.2 | 0 | 0 |
| proteins | 428 | 212 | 8.46 | 9.07 | 50.06 | 9 | 0 |
| spatial | 452 | 217 | 8.4 | 9.15 | 19.45 | 6 | 0 |
| ppicell | 2992 | 2272 | 8.35 | 9.34 | 16.3 | 1 | 0 |
| flock | 542 | 332 | 8.33 | 8.87 | 9.57 | 0 | 0 |
| robots | 967 | 681 | 8.33 | 9.02 | 9.57 | 0 | 0 |
| tutorial | 463 | 155 | 8.35 | 9.24 | 16.35 | 1 | 0 |
| crowds | 501 | 233 | 8.33 | 9.14 | 10.46 | 0 | 0 |
| zoom | 3429 | 2910 | 8.36 | 9.4 | 16.29 | 2 | 0 |
| dive | 6795 | 6056 | 8.34 | 8.94 | 11.58 | 0 | 0 |
| studio (bliss-xp, scene) | 536 | - | 8.37 | 9.05 | 16.06 | 4 | 0 |

Against part 5 (v325): the same means (8.33 to 8.47 ms) and load times. The aging ovary's single stall comes a fourth
time (66.04 ms, 11 missed); this time the pass story (62.44 ms) and the proteins story (50.06 ms) had one each, single
frames inside the 5 s that were not there at v325.

## 8. An adb capture of an AR page shows the room (plan row L0)

Job `20261208-171637-i47v` (`send devshot n=2 --to adb`), 8 December 2026, 17:16 UTC, the bench Quest 3 at networks-v333
in an AR session in the studio (the Bliss XP scene), lying on the bench. The helper took it through Meta's capture
service (`how: metacam`, `com.oculus.metacam/.capture.CaptureService`, `TAKE_SCREENSHOT`), 2.1 s, one picture of
1,440 x 1,440 (one eye), 156 KB JPEG. It shows the real room through passthrough (the floor, a chair and a desk in a dim
room) with the app drawn over it (the scene's screen, its cards, the bench's notice), as the owner said ("screenshots
from adb bring whole image but lets check again to be sure"). So an operator PC can see over adb whether a headset's
orange crosses sit on the tape, given light in the room; the bench's own `pic`s (the page's render) stay black there.
The picture stays on the test relay (14 days, as every devshot) and in the logbook; not in the repository.

