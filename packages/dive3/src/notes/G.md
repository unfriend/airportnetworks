# The gate of the base: what the headset is asked, and how to read it

One measuring session on a Quest 3 (`q3x`, 90 Hz) before any real model is built (plan step G; the plan's pages:
`docs/history/all-the-way-in-3/01-look-and-base.md`, "The gate"). **Nothing below has been on a headset yet**: the expected
figures are counted in software, for an eye 96 degrees high and about as wide, looking level from the seat.

## How to run it

The story of this branch must be on the site the headset has open (a change of the package alone: no new `VERSION`), and the
relay must take script jobs (`--bench-scripts`, as for `hover-ab`). q3x idle in bench mode in AR; plugged in, not worn. One
after the other, none while another agent measures:

| part | command | on the headset |
|---|---|---|
| the load twice, the still tests | `node tools/bench/bench.mjs run dive3-gate --hs q3x` | about 6 min |
| the bare fall in AR | `node tools/bench/bench.mjs run dive3-fall --hs q3x` | about 5 min |
| the bare fall, the VR picture | `node tools/bench/bench.mjs run dive3-fall-vr --hs q3x` | about 5 min |

Then for each: `node tools/bench/bench.mjs show <id> --json > <scratch>/<id>.json` (a minute after the job, the headset's own
rows come late) and `node packages/dive3/src/gate-read.mjs <scratch>/<id>.json`, which prints the tables below filled in. The
falls read with `bench.mjs whole --read <id>` too. Pictures: `bench.mjs show <id>` says where; 1 to 7 of the first part are the still
tests named in its script step, both eyes side by side.

By hand, one test held: a script step's `api.ab('dive3.probe', '<name>')`, or an `ab` step with `"name": "dive3.probe", "a": "empty", "b":
"wet"`. In the harness: `harness.html?z=-5&sur&look=level&fov=96&probe=<name>`.

## The still tests

Cost = (the test's GPU % less the empty eye's beside it) x 11.11 ms. Expected = 0.26 x layers + 0.0095 x layers x operations + 0.3 a
100,000 triangles + 0.6 a see-through layer. Passes: at most 30 % over what is expected.

| `dive3.probe` | what it shows | operations (family's limit) | layers | expected ms | passes at most | GPU % | measured ms | verdict |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `empty` | nothing but the story's own panel: the floor | 0 | 0 | 3.4 to 3.6 in all | - | | | |
| `dry` | matt things (a shell round your head, the whole eye, as the next seven) | 102 (130) | 1 | 1.24 | 1.61 | | | |
| `gloss` | dry with a shine | 165 (165) | 1 | 1.84 | 2.39 | | | |
| `leaf` | leaves | 102 (105) | 1 | 1.24 | 1.61 | | | |
| `wet` | tissue | 216 (225) | 1 | 2.33 | 3.03 | | | |
| `lacquer` | proteins, DNA | 183 (185) | 1 | 2.01 | 2.61 | | | |
| `water` | sea and river | 158 (160) | 1 | 1.78 | 2.31 | | | |
| `haze` | the backdrop, drawn in AR too | 43 (45) | 1 | 0.67 | 0.87 | | | |
| `glass` | one see-through layer over nothing | 105 (105) | 1 | 1.87 | 2.43 | | | |
| `lamp` | 20,000 lights | 15 (15) | 1.48 | 0.60 | 0.78 | | | |
| `loaf.near` | 25 hollow loaves cut by a level plane 0.4 m under your eyes | 258 (275) | 1.32 | 3.85 | 5.00 | | | |
| `loaf.near.whole` | the same loaves uncut | 209 (225) | 0.48 | 1.34 | 1.74 | | | |
| `loaf.far` | the same three times as far and as large (1.2 m under) | 258 (275) | 1.32 | 3.85 | 5.00 | | | |
| `loaf.far.whole` | uncut | 209 (225) | 0.48 | 1.34 | 1.74 | | | |
| `loaf.low` | ten, the cut 0.14 m under your eyes, seen along | 258 (275) | 2.13 | 5.88 | 7.64 | | | |
| `loaf.low.whole` | uncut | 209 (225) | 0.70 | 1.68 | 2.18 | | | |
| `tris` | 150,040 triangles, 22 draws, 10 programs | 152 (161) | 0.51 | 1.32 | 1.71, and p95 at most 12.5 ms, 0.5 missed a second | | | |
| `empty` with `dive3.fill` 300 (`fill.300` in the plan) | a plain layer of 300 operations: the cost line itself | 300 | 1 | 3.11 | 4.04 | | | |

**The cut beside the same loaf whole**: near and far 2.51 ms more (passes at most 3.26), low 4.20 ms (at most 5.46). Almost all of
that is not the cut's own 50 operations: a cut writes its own depth, so the card can throw nothing away early, and every pixel of
every triangle is worked on, hidden or not (1.32 layers against 0.48). If the headset measures far less, it does throw some away.

**The cut in both eyes**: pictures 1 to 3 (`loaf.near`, `loaf.far`, `loaf.low`), both eyes in one. In each eye the cut face must be level, its light
line closed all round, and the green pins stand half out of the face: a pin sunk or floating, or a face that lies elsewhere in the
other eye, fails it. Whether it *looks* right with two eyes needs a person wearing the headset: `bench.mjs` cannot say.
If it fails: real cap geometry at fixed cut heights, eight a loaf.

## The fall and the load

| what | passes | measured |
|---|---|---|
| each of the 12 chapters, AR and the VR picture | GPU at most 85 %, p95 at most 12.5 ms, at most 0.5 missed frames a second | |
| the load | at most 6 s cold, no step over 100 ms | |

## What to watch

- **The GPU's clock.** A share of a slower clock is not the same milliseconds. The reader prints the clock level and gives no verdict
  where a test's differs from the empty eye's; then run that part again. A share of 97 % or more is a floor.
- **The load is not decided here.** The committed data is 2.2 MB of small stand-ins, not the plan's 18 MB, and the files come from the
  headset's own cache at the second opening. For the plan's third question true-size stand-ins (`node
  packages/dive3/src/models/standins.mjs`, without `--scale`) have to be served for one run, and never committed.
- The stand-in levels are far lighter than the real ones: a fall that passes says the base is sound, not that the story will be.
- The VR part is an AR session drawn as VR (`dive3.asvr`), as in part 130; a real VR session was not asked.
- **Budgets of cut levels.** Test H takes a level's `over` from its own `load(Z)`, and the stand-ins say 1 for capped things too. If the
  loaves cost what is expected here, a capped level must count every triangle's pixels (about 2.7 times what shows for a
  hollow loaf), not only the nearest, or its budget reads too low.
- Expected layers of the loaves and `tris` hold for a level look; the bench's fixed view is one.
