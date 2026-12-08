# The headset runs of 8 December 2026

What the Quest 3 on the bench (`qt3r5nuh`, AR, 120 Hz, bench mode) measured in the night of 7 to 8 December 2026, after
the page `docs/headset-runs-2026-12-07.md`: the short run after networks-v321 (part 1) and Network theory after its graph
maths moved, networks-v323 (part 2). Every number below is copied from the job reports (`node tools/bench/bench.mjs show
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
