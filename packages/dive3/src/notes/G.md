# The gate of the base: what the headset is asked, and how to read it

One measuring session on a Quest 3 (`q3x`, 90 Hz) before any real model is built (plan step G; the plan's pages:
`docs/history/all-the-way-in-3/01-look-and-base.md`, "The gate"). **Run on 22 December 2026** (dive3 `410fe81c`, scenes still stand-ins;
`docs/headset-runs.md` parts 132 and 133): what was measured is in the tables. The expected figures are counted in software, by the line those runs gave, for an eye 96 degrees high and about as wide, looking level from the seat.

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

Cost = (the test's GPU % less the empty eye's beside it) x 11.11 ms. Expected = the cost line of SPEC.md, section 9:
0.006 x operations x (layers that show + 0.65 x a cut thing's other layers) + 1.5 a 100,000 triangles or lights, and 1.3 more for the two cuts that
lie across the view. Passes: at most 30 % over what is expected.

| `dive3.probe` | what it shows | operations (family's limit) | layers | expected ms | passes at most | GPU % | measured ms | verdict |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `empty` | nothing but the story's own panel: the floor | 0 | 0 | 3.4 to 3.6 in all | - | 31.0 | 3.44 in all | the floor |
| `dry` | matt things (a shell round your head, the whole eye, as the next seven) | 102 (130) | 1 | 0.69 | 0.90 | 38.0 | 0.78 | passed |
| `gloss` | dry with a shine | 165 (165) | 1 | 1.07 | 1.39 | 40.9 | 1.10 | passed |
| `leaf` | leaves | 102 (105) | 1 | 0.69 | 0.90 | 36.5 | 0.62 | passed |
| `wet` | tissue | 216 (225) | 1 | 1.37 | 1.78 | 42.0 | 1.23 | passed |
| `lacquer` | proteins, DNA | 183 (185) | 1 | 1.17 | 1.52 | 40.4 | 1.05 | passed |
| `water` | sea and river | 158 (160) | 1 | 1.02 | 1.33 | 38.9 | 0.88 | passed |
| `haze` | the backdrop, drawn in AR too | 43 (45) | 1 | 0.27 | 0.35 | 33.0 | 0.22 | passed |
| `glass` | one see-through layer over nothing | 105 (105) | 1 | 0.71 | 0.92 | 35.0 | 0.44 | passed |
| `lamp` | 20,000 lights | 15 (15) | 1.48 | 0.43 | 0.56 | 33.5 | 0.27 | passed |
| `loaf.near` | 25 hollow loaves cut by a level plane 0.4 m under your eyes | 290 (305); 258 when measured | 1.32 | 4.42 | 5.75 | 73.6 | 4.73 | passed |
| `loaf.near.whole` | the same loaves uncut | 209 (225) | 0.48 | 1.94 | 2.52 | 48.5 | 1.93 | passed |
| `loaf.far` | the same three times as far and as large (1.2 m under) | 290 (305); 258 when measured | 1.32 | 4.42 | 5.75 | 73.8 | 4.75 | passed |
| `loaf.far.whole` | uncut | 209 (225) | 0.48 | 1.94 | 2.52 | 48.2 | 1.91 | passed |
| `loaf.low` | ten, the cut 0.14 m under your eyes, seen along | 290 (305); 258 when measured | 2.13 | 3.37 | 4.38 | 54.7 | 2.62 | passed |
| `loaf.low.whole` | uncut | 209 (225) | 0.70 | 1.41 | 1.83 | 41.4 | 1.15 | passed |
| `tris` | 150,040 triangles, 22 draws, 10 programs | 152 (161) | 0.51 | 2.72 | 3.54, and p95 at most 12.5 ms, 0.5 missed a second | 57.2 | 2.90 | passed |
| `empty` with `dive3.fill` 300 (`fill.300` in the plan) | a plain layer of 300 operations: the cost line itself | 300 | 1 | 1.80 | 2.34 | 48.3 | 1.91 | passed |

**The cut beside the same loaf whole**: measured near 2.80, far 2.84, seen along 1.47 ms more. A cut writes its own depth, so the card can throw
little away early and works on the pixels of every triangle, hidden or not (1.32 layers against 0.48); it does so for about 0.65 of the
price. Two of these three stand against the third (near and far dearer than that, seen along cheaper), so the line has its 1.3 ms there.

**The cut in both eyes**: pictures 1 to 3 (`loaf.near`, `loaf.far`, `loaf.low`), both eyes in one. In each eye the cut face must be level, its light
line closed all round, and the green pins stand half out of the face: a pin sunk or floating, or a face that lies elsewhere in the
other eye, fails it. Whether it *looks* right with two eyes needs a person wearing the headset: `bench.mjs` cannot say.
If it fails: real cap geometry at fixed cut heights, eight a loaf.

## The fall and the load

| what | passes | measured |
|---|---|---|
| each of the 12 chapters, AR and the VR picture | GPU at most 85 %, p95 at most 12.5 ms, at most 0.5 missed frames a second | passed with stand-ins: 35 to 82 % (part 132) |
| the load | at most 6 s cold, no step over 100 ms | 2.7 to 5.0 s; OVER: one step of 179 to 189 ms (the city's ground, split since, not measured again) |

## What to watch

- **The GPU's clock.** A share of a slower clock is not the same milliseconds. The reader prints the clock level and gives no verdict
  where a test's differs from the empty eye's; then run that part again. A share of 97 % or more is a floor.
- **The load is not decided here.** The committed data is 2.2 MB of small stand-ins, not the plan's 18 MB, and the files come from the
  headset's own cache at the second opening. For the plan's third question true-size stand-ins (`node
  packages/dive3/src/models/standins.mjs`, without `--scale`) have to be served for one run, and never committed.
- The stand-in levels are far lighter than the real ones: a fall that passes says the base is sound, not that the story will be.
- The VR part is an AR session drawn as VR (`dive3.asvr`), as in part 130; a real VR session was not asked.
- **Budgets of cut levels.** Test H counts what the eye shades in a browser, every triangle's pixels of what has a cut, and fails a finished set
  whose `load(Z)` says under four fifths of that. It takes the dearer of a level look and one down at the focus; the headset measured the level one.
- Expected layers of the loaves and `tris` hold for a level look; the bench's fixed view is one.
