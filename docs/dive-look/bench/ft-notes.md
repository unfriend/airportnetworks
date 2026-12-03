# dive-ft notes 2026-12-03T03:19:19Z
- APP.t = recording s = story*1.1. City Z4.7..3.8 = rec 35.8..46.5; blocks rise rec 48.2..52; band rec 36.85..56.1. clock helper: scratchpad/dive-ft/clock.js (diveZ(story t)).
- whole runs: same-t slices new runs differ 0.05-0.6 ms (rec40 18.44/18.19, 47 11.17/11.23, 53 11.18/11.76).
- plan: plan files with open + several ab steps (run <file>); abMd reads only first ab step -> write plans/abread.mjs.
- existing dive bench switches: dive.off, dive.lod in engine/e2_scene.js updateSets.
- city: DX_LONG_RAMPS = DGR.base (JS, per frame st(Z)) + blocks frag literal 0.6/0.35; DX_BLOCKLIGHT const bool in blocks frag; DX_CLOUD JS per frame (dgrFrame). Lights pattern: DGR_FINE dgrLit text change + lightsMorph [4.65,3.95] (was [4.45,4.05]) + day [4.1,2.5] (was [3.8,2.5]).
- Design: dxAb(name,dflt) in sets/dive.js (typeof HOST guard + HOST.bench.ab('dive.'+name)); 'dive.dx' comma list -> DX_OLD values (ceiling). Shader switches by fragmentShader text swaps on registered materials (dxReg/diveDx each frame only when HOST.bench present); three r128 keeps per-material programs Map, so each variant compiles once (settle).
- Proof tool: scratchpad/dive-ft/shaders.mjs <bundle> <root> -> hashes every material's shader after build. base: shaders-base.txt (58 mats, all fa5edaf658).
- Switches planned: ramps, blocklight, lights(+lightsMorph), relief (globe Alps, unswitched before), cloud, shadows (drawRange start), stage (DPIC.stage), veil, dome, fat, mito (lazy alt geometry), spool, mw (numeric).
- BUILT: switches in sets (dive.js dxAb/dxReg/diveDx; e2_scene calls diveDx when HOST.bench). shaders.mjs: 58 materials identical to base. variants.mjs: every variant compiles (no errors) and takes effect; default pixel hashes base==new at z 4.2, 1.6, -0.55, -4.85.
- overlay put dive aeb96277 until 15:32 (ttl 43200) at 03:32:46Z; committed index.json
- commits 0ca832c (switches), 049c6d0 (index.json). trial job 20261203-033313-874i queued behind exposome whole run.
- plans: scratchpad/dive-ft/plans/{city,skin,river,cell,chromatin}.json from make.mjs [rounds]; reader abread.mjs <ids> [--full]; park.json superseded.
- windows (rec s): veil 93.8-98.0; glass 76.6-81.5; cloud 58.9-78.8; blocks 48.2-52.0; stipple 208.8-211.4; bands earth 0-22 river 22-36.9 city 36.9-56.1 park 56.1-80.9 skin 80.9-102.3 liver 102.3-120.5 lobules -141.4 cells -160.1 cell -179.9 nucleus -206.8 chromatin -228.8 helix -255.8
- TRIAL 20261203-033313-874i done: proof DIVE_DX n0->1 on 'ramps' base 4.7->4.5->4.7, programs 97. ab dive.ramps t36 play sec10 rounds1: A 15.02/15.29, B 14.46/14.72 -> B-A -0.56 ms (SE 0.19), missed 53.5->47.7/s, GPU 97.7% both (saturated, uninformative). B stretch 2 had a 163 ms frame (blocks variant compiled on first draw mid-stretch). Stretch = sec+settle+2.5 s. Stretch SD ~0.19 -> rounds 2 gives SE ~0.13.
- 03:50Z review round: overlay was gone (relay restart?); put again
- 03:51Z domeprobe.out: around you the dome branch runs on 15% of the view at rec 105.9, 58% 110.5, 94% 115.4, 51% 118.7; the face (fat code, every face px) 33-96% through the liver. E8 and C3 moved to t 104.5 sec 12 (108-120); C3 = dome,fat. C4 sec 11, E10 sec 10 (river ends 36.85; ramps' ground starts Z 5.1 = rec 31.6, so ramps/lights do act in the river). check-overlay.js step after each open.
- 03:52Z overlay put again 03:50Z (aeb96277 until 15:50). Guard job 20261203-035205-8ved done: open fp aeb96277 ov:true, check-overlay.js out {fp aeb96277, DIVE_DX n0}. Plans rewritten (make.mjs 2): city 18, skin 15.3, river 7.1, cell 6.3, chromatin 3.1 min + opens. No source change, no commit. Remainder rule: call one only when |ceiling|+2SE < the lowest 3 Dec pair difference (city 1.62, skin 0.67, liver 0.7, river 0.54, cell 0.34, nucleus 0.2, chromatin 0.56).
city job 20261203-035701-c83y queued
skin job 20261203-035757-g5lq queued
1
20261203-043204-utwz
1
20261203-043207-v5z5
1
20261203-043209-x4i1
1
20261203-043211-u833
1
20261203-043214-824k
river: gate open, overlay ok, sent
# A/B: dive.shadows, A true against B false

Order ABBAABBA, 10 s a stretch, settle 3 s; job 20261203-045220-eil5 (done).

|  | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A (true) | 23.55 | 94.8 | 1.67 | 10.71 | 23.13 | 31.3 | 15.1 | 15.9 |
| B (false) | 23.3 | 94.3 | 1.65 | 10.66 | 23.02 | 31.6 | 15.1 | 16 |
| B - A | -0.25 | -0.5 | -0.02 | -0.05 | -0.11 | 0.3 | 0 | 0 |

| stretch | arm | frames | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k | settled |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | A | 942 | 23.76 | 94.6 | 1.7 | 10.67 | 23.42 | 29.6 | 15.5 | 16 | yes |
| 2 | B | 935 | 24.75 | 94.2 | 1.65 | 10.77 | 23.03 | 30.1 | 14.9 | 15.9 | yes |
| 3 | B | 954 | 21.9 | 94 | 1.65 | 10.53 | 23.09 | 31.6 | 15.4 | 16 | yes |
| 4 | A | 935 | 23.4 | 95.2 | 1.66 | 10.74 | 23.04 | 31.3 | 14.5 | 15.9 | yes |
| 5 | A | 931 | 24.75 | 95 | 1.68 | 10.81 | 22.74 | 30.8 | 15.5 | 16 | yes |
| 6 | B | 950 | 23.17 | 94.3 | 1.63 | 10.6 | 23.04 | 29.3 | 14.5 | 15.9 | yes |
| 7 | B | 937 | 23.37 | 94.6 | 1.66 | 10.73 | 22.93 | 31.2 | 15.5 | 16 | yes |
| 8 | A | 947 | 22.28 | 94.5 | 1.64 | 10.62 | 23.31 | 30.4 | 14.7 | 15.9 | yes |

Verdict:

- Missed frames: within the spread (2.48, 2.85): no difference shown.
- GPU busy: within the spread (0.7 %, 0.6 %): no difference shown.
- Script: within the spread (0.06 ms, 0.03 ms): no difference shown.
- Mean frame time: within the spread (0.19 ms, 0.24 ms): no difference shown.

(missed/s: refreshes with no new frame a second; GPU %: the headset's own GPU busy (adb VrApi) over each stretch, its first and last row left out; script ms: the story's script a frame; mean, p95, longest: ms between frames; calls an eye and tris k: what one eye draws.)

# A/B: dive.shadows, A true against B false

Order ABBAABBA, 16 s a stretch, settle 3 s; job 20261203-045220-eil5 (done).

|  | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A (true) | 10.08 | 87.9 | 1.91 | 9 | 13.69 | 21.1 | 19.2 | 56.1 |
| B (false) | 9.7 | 87.2 | 1.9 | 8.99 | 13.8 | 45 | 19.3 | 56.1 |
| B - A | -0.38 | -0.7 | -0.01 | -0.01 | 0.11 | 24 | 0.1 | 0 |

| stretch | arm | frames | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k | settled |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | A | 1833 | 5.28 | 87.7 | 1.9 | 8.77 | 12.36 | 19.8 | 18.8 | 56.3 | yes |
| 2 | B | 1808 | 7.25 | 86.6 | 1.84 | 8.85 | 13.02 | 45 | 18.8 | 56.2 | yes |
| 3 | B | 1807 | 9.07 | 87.6 | 1.9 | 8.9 | 13.4 | 21.2 | 18.8 | 56.1 | yes |
| 4 | A | 1777 | 10.25 | 87.4 | 1.88 | 9.01 | 13.95 | 21.1 | 18.8 | 56 | yes |
| 5 | A | 1763 | 11.19 | 88.2 | 1.91 | 9.08 | 14.31 | 21 | 19.5 | 56 | yes |
| 6 | B | 1761 | 11.68 | 87.5 | 1.93 | 9.14 | 14.62 | 19.8 | 19.8 | 56 | yes |
| 7 | B | 1773 | 10.81 | 87.1 | 1.93 | 9.08 | 14.17 | 20.5 | 19.7 | 56.1 | yes |
| 8 | A | 1761 | 13.6 | 88.1 | 1.95 | 9.13 | 14.14 | 19.9 | 19.8 | 56.1 | yes |

Verdict:

- Missed frames: within the spread (8.32, 4.43): no difference shown.
- GPU busy: within the spread (0.8 %, 1 %): no difference shown.
- Script: within the spread (0.07 ms, 0.09 ms): no difference shown.
- Mean frame time: within the spread (0.36 ms, 0.29 ms): no difference shown.

(missed/s: refreshes with no new frame a second; GPU %: the headset's own GPU busy (adb VrApi) over each stretch, its first and last row left out; script ms: the story's script a frame; mean, p95, longest: ms between frames; calls an eye and tris k: what one eye draws.)

# A/B: dive.dx, A - against B relief,shadows,lights,ramps

Order ABBAABBA, 11 s a stretch, settle 3 s; job 20261203-045220-eil5 (done).

|  | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A (-) | 24.82 | 94.4 | 1.68 | 10.61 | 21.18 | 31.7 | 15.2 | 15.9 |
| B (relief,shadows,lights,ramps) | 13.42 | 92 | 2.32 | 9.82 | 18.66 | 30.6 | 15.1 | 15.1 |
| B - A | -11.39 | -2.4 | 0.64 | -0.79 | -2.53 | -1.1 | -0.1 | -0.8 |

| stretch | arm | frames | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k | settled |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | A | 1033 | 28.09 | 94.6 | 1.68 | 10.69 | 19.41 | 30.5 | 15.4 | 15.9 | yes |
| 2 | B | 1116 | 14.95 | 92.1 | 2.3 | 9.93 | 19.48 | 27.6 | 15.3 | 15.1 | yes |
| 3 | B | 1133 | 12.52 | 91.7 | 2.29 | 9.76 | 18.6 | 29.9 | 14.5 | 15 | yes |
| 4 | A | 1043 | 24.86 | 94.7 | 1.66 | 10.61 | 20.88 | 30.2 | 14.5 | 15.7 | yes |
| 5 | A | 1050 | 22.16 | 94 | 1.67 | 10.53 | 22.6 | 28.4 | 15.5 | 15.9 | yes |
| 6 | B | 1127 | 13.6 | 92.3 | 2.35 | 9.83 | 19 | 29.9 | 15.3 | 15.1 | yes |
| 7 | B | 1137 | 12.61 | 91.9 | 2.32 | 9.75 | 17.55 | 30.6 | 15.3 | 15.1 | yes |
| 8 | A | 1042 | 24.14 | 94.3 | 1.71 | 10.61 | 21.84 | 31.7 | 15.4 | 15.9 | yes |

Verdict:

- Missed frames: B misses 11.39 fewer frames a second, more than either arm's spread (5.93, 2.43).
- GPU busy: B's GPU is 2.4 % less busy, more than either arm's spread (0.7 %, 0.6 %).
- Script: B takes 0.64 ms more script a frame, more than either arm's spread (0.05 ms, 0.06 ms).
- Mean frame time: B is 0.79 ms a frame faster, more than either arm's spread (0.16 ms, 0.18 ms).

(missed/s: refreshes with no new frame a second; GPU %: the headset's own GPU busy (adb VrApi) over each stretch, its first and last row left out; script ms: the story's script a frame; mean, p95, longest: ms between frames; calls an eye and tris k: what one eye draws.)

| job | step | switch | A / B | A ms | B ms | B - A ms | SE ms | B - A raw | stretches | GPU % A | GPU % B | missed/s A | missed/s B | range ms |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20261203-045220-eil5 | 2 | dive.shadows | true / false | 10.71 | 10.66 | -0.05 | 0.07 | -0.05 | 4+4 | 94.8 | 94.3 | 23.5 | 23.3 | 0.28 |
| 20261203-045220-eil5 | 3 | dive.shadows | true / false | 9.00 | 8.99 | -0.01 | 0.11 | -0.01 | 4+4 | 87.8 | 87.2 | 10.1 | 9.7 | 0.37 |
| 20261203-045220-eil5 | 4 | dive.dx | "" / "relief,shadows,lights,ramps" | 10.61 | 9.82 | -0.79 | 0.05 | -0.79 | 4+4 | 94.4 | 92.0 | 24.8 | 13.4 | 0.94 |
river job 20261203-045220-eil5 read; E11 A spread .36 -> rerun 3 rounds
# A/B: dive.shadows, A true against B false

Order ABBAABBAABBA, 16 s a stretch, settle 3 s; job 20261203-050003-8rk5 (done).

|  | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A (true) | 12.06 | 88.4 | 1.91 | 9.13 | 14.13 | 34 | 19.5 | 56.1 |
| B (false) | 9.94 | 87.8 | 1.93 | 9.01 | 13.77 | 24.9 | 19.5 | 56.2 |
| B - A | -2.12 | -0.6 | 0.02 | -0.12 | -0.35 | -9.1 | 0 | 0.1 |

| stretch | arm | frames | missed/s | GPU % | script ms | mean ms | p95 ms | longest ms | calls an eye | tris k | settled |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | A | 1807 | 8.07 | 88.8 | 1.93 | 8.9 | 13.61 | 18.6 | 19.8 | 56.3 | yes |
| 2 | B | 1826 | 7.2 | 87.5 | 1.93 | 8.82 | 13.19 | 19.8 | 19.1 | 56.3 | yes |
| 3 | B | 1809 | 8.88 | 87.5 | 1.93 | 8.9 | 13.54 | 19 | 18.8 | 56.2 | yes |
| 4 | A | 1762 | 12.24 | 87.7 | 1.9 | 9.13 | 14.28 | 20.1 | 18.8 | 55.9 | yes |
| 5 | A | 1774 | 12.73 | 88.1 | 1.9 | 9.07 | 13.87 | 21.2 | 19.2 | 56 | yes |
| 6 | B | 1792 | 9.38 | 87.6 | 1.96 | 8.98 | 14 | 19.5 | 19.8 | 56.2 | yes |
| 7 | B | 1767 | 11.38 | 86.7 | 1.94 | 9.06 | 14.06 | 24.9 | 19.8 | 56.1 | yes |
| 8 | A | 1759 | 12.61 | 88.1 | 1.93 | 9.14 | 14.5 | 20.3 | 19.8 | 56 | yes |
| 9 | A | 1697 | 13.69 | 89.6 | 1.88 | 9.43 | 14.35 | 21.3 | 19.8 | 56.3 | yes |
| 10 | B | 1766 | 13.23 | 88 | 1.91 | 9.11 | 13.96 | 18.1 | 19.8 | 56 | yes |
| 11 | B | 1743 | 9.56 | 89.3 | 1.89 | 9.19 | 13.88 | 19.1 | 19.8 | 56.3 | yes |
| 12 | A | 1763 | 13.04 | 87.8 | 1.91 | 9.13 | 14.14 | 34 | 19.8 | 56 | yes |

Verdict:

- Missed frames: within the spread (5.61, 6.02): no difference shown.
- GPU busy: within the spread (1.9 %, 2.6 %): no difference shown.
- Script: within the spread (0.05 ms, 0.07 ms): no difference shown.
- Mean frame time: within the spread (0.53 ms, 0.37 ms): no difference shown.

(missed/s: refreshes with no new frame a second; GPU %: the headset's own GPU busy (adb VrApi) over each stretch, its first and last row left out; script ms: the story's script a frame; mean, p95, longest: ms between frames; calls an eye and tris k: what one eye draws.)

| job | step | switch | A / B | A ms | B ms | B - A ms | SE ms | B - A raw | stretches | GPU % A | GPU % B | missed/s A | missed/s B | range ms |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20261203-050003-8rk5 | 2 | dive.shadows | true / false | 9.13 | 9.01 | -0.12 | 0.09 | -0.12 | 6+6 | 88.4 | 87.8 | 12.1 | 9.9 | 0.61 |
cell job 20261203-050507-sd91 queued
cell: E12 B-A .18 se .01; E13 .22 se .17; E13 spread 0.64 -> rerun 3 rounds
rerun job 20261203-051156-hqeq
chromatin job 20261203-051735-5nme queued
spool r1 spread 0.52/0.53 ms -> rerun r3

main conversation 05:35: dev pushed (networks-v269: the shell's own Stories screen and the studio's sticks). The gate is CLOSED until the test place serves v269 and the headset has finished its automatic plan (about 25 minutes). dive-ft has dev merged (e91d0e9; your uncommitted dive files untouched), so 'overlay put dive --build' is accepted on the new shell: put the overlay again once the gate says open.
dome cheap harness: dome branch px shipped/cheap 31487/0 (105.9), 147945/3838 (110.5), 241336/23672 (115.4); diff 0 at 110.5,115.4. fat cheap: sines px 44641/26296 (99.5), 152978/41892 (105.9), 245730/360 (110.5), 241336/0 (115.4); diff max 1/255 2 px
05:36 merge e91d0e9 (dev v269) appeared in dive-ft; gate closed; cheap arms built (ramps=dgOct skip, dome, fat, spool vertex basis), harness diffs: ramps 0, dome 0, fat max1 2px, spool max14 49px@220
05:39 overlay.mjs version.json fix + test-tool step (77 ok) + SPEC 22.4 line, uncommitted
06:03 overlay dive 3e3d4f3a (cheap arms) until 18:03; check-overlay prefix -> 3e3d4f3a; cheap.json queued job 20261203-060327-nx1h
06:17 cheap job nx1h done: ramps city -1.87+-0.19, river -0.70+-0.02; dome -0.28+-0.23 (spread .98); fat -0.02+-0.23; spool -0.42+-0.14. rerun dome r3
06:24 dome r3 job 331k: -0.30+-0.14 -> adopt; fat cheap not adopted (removed). adopted build vs shipped (harness): 0 diff at river/city/park/liver x2; spool 49 px max14 at rec 220, 194 px at 236.5
06:27 pics job g2ne (8 headset pics shipped/cheap: ramps 40,47; dome 115.4; spool 220) in shots/dive-ft/hs. adopted overlay 365d2d11 until 18:27; after.json queued
06:46 after job wpd1 done: C1 -0.48+-0.13 (A 10.41), C2 -0.15+-0.01, C3 -0.21+-0.19, C4 -0.28+-0.01, E14 +0.01+-0.08, E1 ramps -0.38+-0.12. ramps left for owner
- 06:49 docs commit + bench overlay.mjs commit made; checks green; overlay 365d2d11 until 18:27
run: whole runs order before/after/after/before; started Thu Dec  3 06:50:37 UTC 2026
run1 before 20261203-065048-9whq
run1 done
20261203-065711-qhhe
20261203-065712-y3kd
07:57 resumed: jobs 9whq(before) qhhe y3kd(after) done; now run4 before: overlay clear dive then whole
run4 before 20261203-075639-bsm4 queued 07:57
bsm4 failed (expected fp); run4 before resent with --any-fp: 20261203-080018-zs8d
08:11 run4 before zs8d done; overlay put again 365d2d11 until 20:06; computing bands
08:13 report written; whole-done

## Fix round (review of the frame-time round), 3 Dec
- F2 rejected: nx1h/g2ne/331k open steps say dive 3e3d4f3a (doc right); wpd1 365d2d11.
- Whole-story table recomputed by slice index (bands2.js): slices straddling a band edge left out (t 22, 34, 53, 77, 102, 120, 139, 157, 176, 225).
  River (t28 only) -0.19; City (40,47) -2.14; Skin -0.77; Liver (108,114) -0.58 pairs -1.04/-0.12; Lobules -0.04; Cells +0.02; Chromatin -0.69 pairs -0.24/-1.13.
- Pooled: veil 0.19±0.07 (2.8 SE), dome cost 0.33±0.13; dome cheap 0.29±0.12 pooled (nx1h 1.2 SE, 331k 2.1 SE).
- Headset pairs g2ne differ as much as ramps on/off 8yeo (grey >3: 22k-82k vs 191k): plausibility only.
- No source change: docs only, no rebuild, no ab job.
- Committed 2ccf883 (docs only). toc/scan/release/build --check 0. Overlay dive 365d2d11 until 20:06 (no headset yet). No job queued.
