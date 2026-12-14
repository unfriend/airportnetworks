# The headset runs

The running page for what the bench headsets measure (plan row RP; the owner's answer of 10 December 2026: measurements
once, in `docs/headset-runs.md`). From 14 December 2026 every headset run is written up here, and nowhere else: a new part
at the end, numbered on from the last one. The plan's rows and `docs/now.md`'s step lines name the part instead of
copying its numbers.

The earlier pages are frozen as of 14 December 2026 and stay where they are, since detail files, specs and code cite them
by part and by line: `docs/headset-runs-2026-12-03.md` (3 and 4 December), `docs/headset-runs-2026-12-06.md`,
`docs/headset-runs-2026-12-07.md` and `docs/headset-runs-2026-12-08.md` (8 to 14 December, parts 1 to 73; the last,
part 73, is WebGPU in a headset session on q3x and q2s). The numbering goes on here: part 74 is the first, below, and
**the next part is 75**.

A part says: its headset or headsets by name (q3x, q3u, q2s, q2c; a number is compared only with its own device's
baseline), the release (`networks-vN`) and the overlay or branch if any, the jobs' ids, what was measured, the numbers,
and what they found; anything only a person in the headset can judge is said as untested. A Quest 2 result is noted, never
a finding to fix. How to run and read the jobs: `tools/bench/SPEC.md` and `docs/agents/testing.md`, "The headset bench".

Part 74 traces the aging ovary's cold-open stall on q3x and q3u at once (about 17:54 to 18:17 UTC): only a first opening stalls, about 6 s in, most likely the section set's slice-built objects.

## 74. The aging ovary's cold-open stall traced on both Quest 3s (networks-v363, q3x and q3u, plan rows M5 and M2b)

Two Sonnet agents measured at the same time, one for each headset, on 14 December 2026 from 17:54 to about 18:17 UTC. They used **q3x** (`zxtw6v8v`, the verdict) and **q3u** (`qt3r5nuh`). Both are Quest 3s, both were in AR and not worn, both ran networks-v363 on OculusBrowser 158, at 120 Hz in the job, with occlusion off, automatic quality off and the fixed view. Each headset is compared only with itself. Nothing was cancelled or pushed, and no repository file was changed. The records are in the scratchpad `/tmp/claude-0/s/752934113924/scratchpad/ovary/` (`q3x/`, `q3u/`, `q3x-<job>.json`), and the headless checks are in `.../ovary/hl/`.

**What was run.** The same plan ran 12 times on each headset:
- six system-trace cold opens (`plan.json`: job 1 `report, reload`, job 2 a 25 s gate, `open ovary`, `measure 20`; `--systrace`);
- three browser-traced runs of the same plan (`--trace`, whose window is 25 to 45 s after the open);
- three system-traced chapter-2 runs (`plan-ch2.json`: the same open, then `seek` chapter 2 playing, `wait 2`, `measure 12`).

The system trace is armed in the gate and starts as the open begins (SPEC 38.2), so trace time is roughly time since the open began. The open took 2.7 to 2.8 s on a real first opening and 1.3 s otherwise.

**A plan fault: only the first try on each headset was a cold open.** The bench's `reload` step is `HOST.live.reload('bench')`, which keeps the place: the page comes back on the story it showed (`HOST.live.restoring()`, `index.html` about line 7009; SPEC line 122, *the place kept*). It does not come back on the tutorial.
- Try 1 opened the ovary after a reload that brought back the story before it (zoom on q3u): `load 1574 ms, build 1210 ms` on q3x and `load 1572, build 1205` on q3u.
- Every later try's reload brought the page back on the ovary. Those opens read `load - ms, build 880 to 988 ms (already open)`; the build figure is the boot's own, finished about 25 s before the gate ended.
- So tries 2 to 6, the browser-traced runs and the chapter-2 runs measured a page whose ovary had been built about 27 s earlier.
- They also measured later moments of the story, because the kept place kept playing. These were the same moments on both headsets try by try (q3x and q3u: 184 and 185k triangles in try 3, 66k in try 4; from try 6 on, a steady 10 calls and 114k).
- A true cold open needs `open tutorial` before the `reload`.

**Page numbers** (20 s; frames' worst ms, missed refreshes; *stall* is perfrun's longest run of consecutive frames each over 1.5 refresh periods, 12.5 ms at 120 Hz, summed: `perfrun.js:238-239`; heap MB at the end):

| try | q3x job | q3x worst / missed / stall / heap | q3u job | q3u worst / missed / stall / heap |
| --- | --- | --- | --- | --- |
| sys-1 (**cold**) | `20261214-175512-dtia` | **39.13 / 56 / 43.8 / 144** | `20261214-175512-s7r8` | **37.79 / 48 / 83.3 / 143** |
| sys-2 | `-175723-wpke` | 25.96 / 12 / 26.0 / 95 | `-175721-3nio` | 20.21 / 13 / 20.2 / 88 |
| sys-3 | `-175922-rf4b` | 17.05 / 11 / 17.0 / 99 | `-175919-3d5g` | 21.04 / 17 / 45.9 / 88 |
| sys-4 | `-180118-g0fy` | 17.14 / 9 / 17.1 / 101 | `-180116-017k` | 16.93 / 16 / 16.9 / 96 |
| sys-5 | `-180315-bcmk` | 20.21 / 13 / 35.9 / 95 | `-180315-4otx` | 20.84 / 14 / 36.5 / 94 |
| sys-6 | `-180513-pmqq` | 18.45 / 3 / 18.4 / 98 | `-180510-plsw` | 20.09 / 4 / 32.2 / 90 |
| br-1 | `-180711-37yf` | 20.7 / 3 / 36.9 / 96 | `-180708-4f5q` | 18.3 / 2 / 18.3 / 91 |
| br-2 | `-180855-nzbs` | 18.45 / 1 / 18.5 / 97 | `-180857-bkxj` | 18.41 / 4 / 45 / 92 |
| br-3 | `-181038-juov` | 17.9 / 2 / 17.9 / 97 | `-181043-oct3` | 14.26 / 3 / 14.3 / 93 |
| ch2-1 (12 s) | `-181222-bvxe` | 16.9 / 5 / 33.4 / 96 | `-181229-z21w` | 17.06 / 9 / 17.1 / 91 |
| ch2-2 | `-181408-7tfy` | 16.74 / 5 / 16.7 / 97 | `-181414-0u1i` | 18.57 / 4 / 36.2 / 93 |
| ch2-3 | `-181550-euwc` | 16.25 / 1 / 16.2 / 97 | `-181600-gyg6` | 16.8 / 3 / 16.8 / 92 |

- Mean frame time was 8.34 to 8.51 ms everywhere. Only the cold open was slow: 48 to 56 missed against 1 to 17.
- The cold open's heap ended 42 to 56 MB above the warm tries' 88 to 101 MB.
- Trace jobs, q3x: `-175513-f6qu`, `-175725-g29n`, `-175923-0t2u`, `-180120-gak5`, `-180317-zf1r`, `-180514-qumy`, browser `-180714-zb00`, `-180858-aq3d`, `-181041-t8y7`, chapter 2 `-181224-23q7`, `-181409-dqo9`, `-181552-495a`.
- Trace jobs, q3u: `-175513-jc09`, `-175723-2hk9`, `-175921-zqpv`, `-180118-iev8`, `-180317-0ni6`, `-180512-mj4w`, browser `-180712-kp2b`, `-180900-2wxx`, `-181046-0deh`, chapter 2 `-181230-ha2r`, `-181416-v3ln`, `-181601-n4x2`.
- Every job prefix is `20261214-`, and every job ended done.

**What the system traces show.**
- **The cold open, the same on both.** The traces have 22 runs of the renderer's main thread over 20 ms on q3x and 24 on q3u.
  - First, a cluster during the open and its first second: q3x 2.28 to 3.16 s and 4.16 to 4.37 s; q3u 2.05 to 2.66 s and 3.28 to 4.15 s. Runs were 23 to 63 ms, the main thread running 12 to 55 ms of each.
  - Then **one long run about 6.1 s after the open ended**: q3x 93.4 ms at 8,906 ms, q3u 87.1 ms at 8,766 ms.

    | | q3x | q3u |
    | --- | ---: | ---: |
    | main thread ran (ms) | 72.3 | 64.2 |
    | runnable (ms) | 3.9 | 10.4 |
    | asleep (ms) | 17.2 | 12.5 |
    | Chromium's renderer thread pool, beside it (ms) | 103 | 101 |
    | CrGpuMain (ms) | 7 | 7.1 |
    | big cores (MHz) | 2,056 | 2,279 |
    | GPU busy | 65 % | 66 % |

    The GPU clock was 456 MHz on both. D sleep and reclaim were 0.

  - On q3u the page's own stall, 83.3 ms of consecutive slow frames, is this run. On q3x the worst frame was 39.13 ms.
  - It sits at the same moment on two devices, so it is a fixed piece of work after a first opening, not scheduling.
- **The warm tries.** Each trace has one or two runs of 41.9 to 82.3 ms at no fixed time:
  - q3x: 8.38, 8.05, 8.52 to 8.54, 5.17 / 13.39 / 17.21 and 14.93 s;
  - q3u: 4.29, 6.55, 12.63, 5.73, 1.58 / 15.35 s.

  Again the main thread was mostly running (runnable 0.3 to 10.6 ms), with the thread pool beside it (17 to 63 ms), and no D sleep, reclaim or GPU clock change.
  - The trace's "frame" is a wake-up after at least 1.5 ms asleep (SPEC 38, `frame`), so one run can be several page frames with no sleep between them.
  - On the page these were 2 to 3 slow frames: worst 17 to 26 ms, stall 26 to 46 ms (q3x sys-2: 67.6 ms in the trace, 25.96 ms worst; q3u sys-3: 56.3 ms, stall 45.9).
  - The ovary had been built long before, so this is not the story's build. Most likely these are garbage collections: the browser traces show V8 mark-compact marking on the thread pool (q3x and q3u, 8 to 14 ms a worker) and 25.7 to 38.1 ms of main-thread GC in 20 s.
- **Browser traces** (25 to 45 s after the open, warm, no stall in them):
  - main thread 57 to 59 % busy, script 21.9 to 22.6 % (1.8 to 1.9 ms a frame), GPU process 13.0 to 13.5 %;
  - the longest wait was the GPU fence (`OnFrame > GetGpuFenceHandle`, longest 2.96 to 3.64 ms);
  - nothing long by name: no layout, decode, compile or upload.
- **Chapter 2 (M2b).** No long page frame in six runs (worst 16.25 to 18.57 ms). Chapter 2 itself is light: 6.4 calls and 11k triangles. The system traces' single 42.5 to 82.3 ms runs (q3x 7.0 and 8.2 s; q3u 7.18, 1.40 and 6.15 s) did not show on the page, the same pattern as the warm tries. Every chapter-2 run was warm.
  - M2b's 58 ms frame was in **explore** (part 45: 58.4 ms on q3x, in one of three jobs), not in chapter 2, so it was neither looked for nor seen here.
  - Chapter 2's 52.96 ms in part 50 came from the dev plan. That plan opens the ovary, seeks chapter 2, waits 2 s and measures 10 s, so it measures about 3 to 13 s after a first opening, which spans the 6 s run above.

**What runs 6 s after a first opening: the section set building between frames** (`packages/ovary/src/sets/section.js`).
- In chapter 1 the story shows only the body and the ovary (`e3_story.js:215`). The organ is built in the load (`early(30)`, `e7_app.js:87`), and the charts have no slices. So the section is the only hidden set still building.
- The engine gives it 1 ms a frame while a headset presents (`buildMs`, `buildTurn`, `tools/engine/e2_scene.js:54-61`).
- Its jobs run in order: the young section's stain (1024 x 1024, `section.js:78-117`, `tex: 1024` at :266), that section's objects (`objects()`, :179-258), then the old section's stain (512 x 512, :268) and objects.
- When the young stain ends, `compileLate(slab)` (:116) sends the 4 MB texture with its mipmaps in that frame.
- `objects()` yields once an object (:241). It places every vessel, macrophage, scar and follicle into four builders (`L.builder()`, `look.js:83-156`). Those builders grow plain JS arrays by `push`: position 3, normal 3, colour 3, centre 3, object 4 and edge 1, which is 17 numbers (8-byte doubles) a vertex (`look.js:103-117`). They are copied to Float32Arrays in 196,608-number chunks at the end (`toF32`, :125-129).
- The young section's four meshes come to 339,804 vertices (129,528, 172,032, 4,560 and 33,684), the old one's to 193,068.

Headless (Chromium with SwiftShader on this machine, the section sliced at 1 ms right after the load, five runs):
- The section's work after the load was 753 to 910 ms in 507 to 609 slices.
- The young stain ended at slice 366 to 390 (423 to 446 ms of work), and its texture took 3.3 to 4.7 ms.
- The slices of the young section's objects that came next, about slices 366 to 480, overran the 1 ms budget again and again, the worst by 11.6 to 16.9 ms.
- In one run with the heap read per slice, a single slice added 2.2 to 13.6 MB to the heap, and young-generation collections freed 17 to 25 MB every 3 to 6 slices. The overruns sit on those jumps (array growth copies and collections), not on the arithmetic.
- The old section's objects overran by up to 7.2 ms.

Assume the Quest does this work 1.5 to 2 times slower than this machine (q3x's cold build was 1,210 ms against 884 ms here, part of both in capped slices). Then the young stain ends 550 to 780 frames after the first story frame, 4.6 to 6.5 s, and its objects follow at once. The long run came 6.1 s after the open on both headsets. V8 runs its parallel scavenges and concurrent marking on Chromium's thread pool, which fits the 101 to 103 ms beside the main thread. It also fits the heap still 42 to 56 MB higher at the end of the cold try.

**Verdict.**
- The ovary's cold-open stall comes only on the story's first opening on a page. That is why it came "1 in 3" before: only the first open of the ovary in a page is cold.
- It is one fixed moment about 6 s after the open: main-thread work with Chromium's thread pool busy beside it, not starvation, reclaim, heat or the GPU.
- On the evidence it is the section set's slice-built objects job, right after the young section's stain. Its "1 ms" slices allocate megabytes each into the builders' plain arrays, and those slices plus the collections they cause run long.
- Confidence:
  - high: first opening only, the fixed moment, and the thread kinds (q3x and q3u agree to 0.15 s);
  - medium: that the section's objects are the work (the timing estimate and the headless allocations; no headset trace names it).
- The same build lands inside the dev plan's "chapter 2" stretch, so part 50's 52.96 ms is most likely the same thing and not chapter 2.
- The warm tries' trace runs are two or three slow frames, most likely collections, and need nothing.
- M2b's rare 58 ms explore frame stays open: not caught, and not chased here.

**The smallest fix the evidence supports.** Give `look.js`'s builder typed, growable storage: Float32Arrays doubled by `set` when full, with `geometryGen` handing over trimmed copies, and no plain-array `push`.
- `toF32` already rounds to 32-bit floats, so the numbers, and so the pixels, stay the same.
- It removes about two thirds of the bytes and the repeated reallocation of multi-megabyte arrays, and keeps them out of V8's collected heap.
- organ and charts use the same builder: the organ in the load, the charts at once.
- It is a package change only (ovary's `src/sets/look.js`, then its build), with a headless check first: the slicing script `hl/time4.mjs` should show the per-slice heap jumps gone and the worst slice near 1 ms.

**What is next.** One A/B on the headsets settles cause and fix together:
- `bench.mjs overlay put ovary --build` with the fix, on q3x (the verdict) and q3u beside it, compared each with itself;
- a corrected plan: `report`, `open tutorial`, `reload`, then `open ovary`, `measure 20`;
- three true cold opens each way, untraced (traced jobs add 11 to 14 missed frames), reading worst, missed and stall around 6 s after the open;
- one system-traced cold open each way.

If the stall stays with the fix, the next step is a browser trace aimed at the open (a manual `send trace --to adb job=<id> step=<open>` after a 12 s wait) to name the work.
