# The headset runs of 3 December 2026
#### Frozen as of 14 December 2026 (plan row RP): nothing more is written here; new headset runs go to `docs/headset-runs.md` (from part 74).
What the Quest 3 measured after the session of 2 and 3 December (`docs/history/sessions/session-2026-12-02.md`): the new Stories page
of release networks-v267, and the dive's new look (`docs/dive-look/README.md`) against the dive as it was. The owner,
3 December: "for now just run the things on the headset and note down ... the findings". So nothing here was acted
on: the last part lists what the numbers point to.

How it was run: the Quest 3 lying still in bench mode, nobody wearing it, AR at 120 Hz (8.33 ms a frame), release
networks-v267 from the test place, jobs sent with `node tools/bench/bench.mjs`. Pictures are the left eye looking
where the headset lies. Not seen at all: looking up, sideways and behind, the controllers, comfort, sound.

## 1. The Stories page (`packages/landing/`, v267)

Job `20261203-023257-i6s5`.

- Asked to open the bench from the start page, the headset came up on story `landing`, mode `stories`: Enter VR or AR
  on the start page opens the page, not airports.
- The page drew 17 cards, `XR.stories` true, nothing to go back to.
- It opens faster than airports did: load 268 ms and build 20 ms, against 587 ms and 378 ms.
- Ten seconds on each Stories screen:

| Screen | Frames | Mean | p95 | Worst frame | Missed | Draw calls | Textures, geometries, programs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| the page's | 1198 | 8.36 ms | 9.12 ms | 33 ms | 4 | 21 | 23, 26, 13 |
| airports' own | 1199 | 8.36 ms | 9.09 ms | 38 ms | 6 | 21 | 26, 33, 19 |

- The example story opened from the page kept the session: the cards closed and the story played.
- In the pictures the arch of cards is the same on both screens.

Not tried: a card pressed with the trigger or by pinch, the stick-click menu on the page, the Experiments set and
back, Exit back to the start page, a room joined from the page, the headset taken off and put on again.

## 2. The dive: the new look against the old, in one session

The old dive is release networks-v267's package (`8e55923`), served to the headset through the bench's overlay from a
working copy at that commit; the new one is `dev`'s (`95cf792`). `bench.mjs whole dive` plays the story from its first
second, around the viewer, and measures it in 5 s slices. Two runs of each, in the order old, new, new, old.

| Run | Job | Mean | Missed frames a second | Longest frame | GPU busy |
| --- | --- | ---: | ---: | ---: | ---: |
| old, first | `20261203-022359-z48r` | 10.15 ms | 18.0 | 39 ms | 93 % |
| old, second | `20261203-024403-ezbd` | 10.53 ms | 22.3 | 150 ms | 93 % |
| new, first | `20261203-022847-0rjc` | 11.20 ms | 28.2 | 342 ms | 94 % |
| new, second | `20261203-023929-e9gd` | 10.92 ms | 26.0 | 42 ms | 94 % |

**The new look costs about 0.7 ms a frame over the whole story** (old 10.3 ms, new 11.1 ms, the means of two runs),
and about six more missed frames a second. Neither holds 120 Hz outside the Earth, the park and the helix; that was so
before.

By band, mean ms a frame (first and second run):

| Band | Old | New | Change | How sure |
| --- | --- | --- | ---: | --- |
| Earth | 8.41, 8.45 | 8.42, 8.41 | 0 | sure |
| River | 10.22, 10.34 | 10.88, 10.93 | +0.6 | sure: both pairs agree |
| City | 10.45, 11.24 | 12.86, 13.09 | +2.1 | sure: the largest rise |
| Park | 8.48, 8.71 | 9.19, 8.55 | about 0 | the first new run measured only 5 s |
| Through the skin | 10.43, 11.45 | 12.48, 12.12 | +1.4 | likely; the old runs differ by 1 ms |
| Liver | 9.04, 9.75 | 11.67, 10.44 | +1.7 | likely; noisy (+0.7 to +2.6) |
| Lobules | 15.24, 13.02 | 14.87, 14.95 | unclear | the old runs differ by 2.2 ms; the slowest band either way |
| Among the cells | 13.54, 13.48 | 13.97, 13.27 | 0 | sure |
| Inside one cell | 10.62, 10.72 | 11.56, 11.06 | +0.6 | likely |
| Nucleus | 11.91, 12.23 | 13.54, 12.44 | +0.9 | likely; noisy (+0.2 to +1.6) |
| Chromatin | 10.80, 11.98 | 11.36, 12.64 | +0.6 | likely: both pairs agree, the runs differ by 1.2 ms |
| Double helix | 8.39, 8.41 | 8.43, 8.42 | 0 | sure |

- **It is the GPU, not script.** Script time a frame is the same in old and new in every band (1.4 to 1.7 ms); GPU
  busy is 93 to 94 % over the story and 97 to 98 % in the lobules.
- **Long frames are not the look's.** The first new run had one frame of 342 ms in the liver band, the second none
  over 42 ms, and the second old run had one of 150 ms.
- **Run to run, a band moves by up to 1 ms** (2 ms in the lobules), so a difference under about 0.5 ms a band is not
  shown by two runs.

What one eye draws, a mean over each band (`bench.mjs budget dive`, jobs `20261203-023324-7h92` new and the overlay's
run old). The dive is not in the stored baseline `tools/bench/budgets/quest-3.json`.

| Band | Draw calls old, new | Triangles (thousands) old, new | Points old, new |
| --- | --- | --- | --- |
| Earth | 15, 15 | 23.6, 23.6 | 1,819, 1,819 |
| River | 16, 16 | 16.5, 16.5 | 8,273, 10,546 |
| City | 16, 16 | 15.9, 15.9 | 6,473, 8,746 |
| Park | 19, 18 | 37.0, 30.4 | 6,495, 8,788 |
| Through the skin | 21, 21 | 65.8, 65.8 | 6,494, 8,787 |
| Liver | 19, 19 | 46.4, 46.4 | 41, 61 |
| Lobules | 21, 21 | 34.3, 34.3 | 20, 20 |
| Among the cells | 14, 14 | 4.4, 4.4 | 20, 20 |
| Inside one cell | 16, 16 | 7.4, 7.4 | 6,020, 6,020 |
| Nucleus | 24, 24 | 34.2, 40.0 | 37,500, 37,500 |
| Chromatin | 24, 24 | 21.2, 21.4 | 32,260, 32,260 |
| Double helix | 21, 21 | 38.7, 38.7 | 12,198, 12,198 |

Draw calls did not rise anywhere (one fewer in the park). The points rose by about 2,270 from the river to the skin
(the park's shadow dots, which also draw around the viewer through the skin band). The nucleus has 5,800 more
triangles (the rounded mitochondria). The city, the skin and the liver are slower with the same calls and triangles:
there the cost is in the fragment shaders. Uploads over a run: 143,104 KB old, 139,423 KB new.

## 3. The new dive in pictures (around the viewer)

Job `20261203-023630-mcku`: one picture in each band and one at the helix's end.

- The Earth (a blue globe below, stars), the river as a ribbon at dusk, the city's ring of lights under a lavender
  sky, the striped lawn with the wheel: all as on a page, seen from above the ground.
- Through the skin: the glass body with its organs on the blanket. Around the viewer the tartan and the grass are
  still bright; the dimmed stage of the page pictures is much less marked.
- The liver: large plain fields of yellow fat and red muscle fill the view. From inside, this band gained least.
- The lobules: the viewer stands in a room of light pink honeycomb with the veins as dark holes. The dark re-key that
  works on a page is hardly seen here, because the room's walls are the painted lattice in its far colour.
- Among the cells and inside one cell: wine-dark cells with pale sinusoids; the cell opens onto rounded mitochondria.
- The nucleus: coloured territory balls, the mitochondria as peach capsules overhead.
- Chromatin and the helix: spools on purple; the cream helix with its base pairs, whole at the end.

## What the numbers point to (not done)

(Acted on later the same day: part 4, one switch at a time, and three look items drawn a cheaper way.)

- **The city first** (+2.1 ms, the surest rise, with unchanged counts): its switches are `DX_LONG_RAMPS` (the costly
  shader paths run over a longer stretch), `DX_BLOCKLIGHT` and `DX_CLOUD`; the lights' new pattern (streets, pin-point
  lamps, the old town's ring) has no switch.
- **The skin and the liver** (+1.4 and +1.7 ms): `DX_BODY_VEIL` (one blended full-view layer for about 4.6 s),
  `DX_BODY_DOME`, `DX_BODY_FAT`, and the park's shadow dots still drawn around the viewer (`DX_SHADOWS`).
- **The river** (+0.6 ms): the shadow dots (2,270 more points) and the river's brighter ribbon.
- **The nucleus** (+0.9 ms): 5,800 more triangles from the rounded mitochondria (`DX_MITO_ROUND`: 0 gives the old
  lozenge) and the territory balls' shading.
- **The cell and chromatin** (+0.6 ms each): the capsules; the spools' shading (`DX_SPOOL`).
- **How to test one switch:** build the dive with that constant flipped in a working copy at `dev`'s commit, send it
  with `bench.mjs overlay put dive --build` from there, run `bench.mjs whole dive` (or an `ab` job), then
  `overlay clear dive`. One flip a run, and two runs each, since a band moves by up to 1 ms from run to run.
- **The lobules around the viewer** look much as before (a light pink room), and remain the slowest band (13 to 15 ms):
  a look change there has to be made in the room's own painting, and the frame time there is a separate job.

## 4. The switches one at a time (the frame-time round, later the same day)

Every switch of the look round was made flippable while the story runs (`HOST.bench.ab`, `packages/dive/README.md`,
"Switches for the bench"), so one `ab` job compares the look as it ships (arm A) with the earlier way (arm B) on the same
seconds, ABBAABBA, four stretches an arm. B - A under 0 is what the look item costs. t is recording seconds; the window
measured runs from about t + 3.5 s for the stretch's length. SE: the standard error of the difference. Release
networks-v267, the dive from the bench's overlay (fingerprint `aeb96277`).

| Switch | Band, t, stretch | B - A ms | SE | Job |
| --- | --- | ---: | ---: | --- |
| `dive.ramps` | city, 33.5, 18 s | -0.44 | 0.17 | `20261203-035701-c83y` |
| `dive.blocklight` | city, 49.3 held still, 8 s | +0.45 | 0.48 | `c83y` |
| `dive.lights` | city, 35.5, 18 s | -0.08 | 0.19 | `c83y` |
| `dive.relief` | river into city, 24, 20 s | -0.14 | 0.04 | `c83y` |
| `dive.cloud` | park, 58, 18 s | -0.04 | 0.02 | `c83y` |
| C1: `dive.dx` ramps, blocklight, lights, relief, shadows | city, 33.5, 20 s | -0.79 | 0.30 | `c83y` |
| `dive.shadows` | river, 23, 10 s | -0.05 | 0.07 | `20261203-045220-eil5` |
| `dive.shadows` | park, 60, 16 s | -0.01, -0.12 | 0.11, 0.09 | `eil5`, `20261203-050003-8rk5` (3 rounds) |
| C4: `dive.dx` relief, shadows, lights, ramps | river, 22, 11 s | -0.79 | 0.05 | `eil5` |
| `dive.veil` | skin, 90, 8 s | -0.23, -0.15 | 0.10, 0.09 | `20261203-035757-g5lq`, `20261203-043204-utwz` (3) |
| `dive.fat` | skin, 90.5, 12 s | -0.32, -0.24 | 0.48, 0.42 | `g5lq`, `20261203-043207-v5z5` (3): t 90.5 drifts 1.9 ms, unjudged |
| `dive.dome` | liver, 104.5, 12 s | -0.29, -0.44 | 0.15, 0.25 | `g5lq`, `20261203-043209-x4i1` (3) |
| `dive.shadows` | skin, 80, 18 s | +0.09, +0.03 | 0.09, 0.07 | `g5lq`, `20261203-043211-u833` (3) |
| C2: `dive.dx` veil, dome, fat, shadows, stage | skin, 82, 20 s | -0.09 | 0.07 | `g5lq` |
| C3: `dive.dx` dome, fat | liver, 104.5, 12 s | -0.25, -0.50 | 0.21, 0.19 | `g5lq`, `20261203-043214-824k` (3) |
| `dive.mito` 6 against 0 | cell, 162, 16 s | +0.18 | 0.01 | `20261203-050507-sd91` (the rounded ones are the cheaper) |
| `dive.mito` 6 against 0 | nucleus, 182, 20 s | +0.22, +0.16 | 0.17, 0.11 | `sd91`, `20261203-051156-hqeq` (3) |
| `dive.spool` | chromatin, 207, 18 s | -0.29, -0.47 | 0.19, 0.14 | `20261203-051735-5nme`, `20261203-052214-a213` (3) |

- The GPU is saturated (97 to 98 % busy) in every stretch of the city, the skin, the liver, the cell, the nucleus and
  the chromatin, with 20 to 45 missed frames a second: there the busy column says nothing, the mean says it all.
- A band drifts by up to 1 to 2 ms within one job at some seconds (t 90.5 in the skin, t 104.5 in the liver): the ABBA
  order cancels an even drift, but the spread then hides a small difference.

**The cheaper ways** (release networks-v269, the dive's overlay `3e3d4f3a`; arm A the look as it ships, arm B the same
look drawn a cheaper way, the switch's third value `'cheap'`), job `20261203-060327-nx1h`:

| Cheaper way | Band, t, stretch | B - A ms | SE | Missed a second, A to B | Kept |
| --- | --- | ---: | ---: | --- | --- |
| the ground's octaves of weight 0 skipped (`dgOct`) | city, 33.5, 18 s | -1.87 | 0.19 | 35.9 to 24.0 | yes |
| the same | river, 22, 11 s | -0.70 | 0.02 | 15.1 to 5.5 (GPU 92.8 to 84.8 %) | yes |
| the dome's branch only where it shows | liver, 104.5, 12 s | -0.28, -0.30 | 0.23, 0.14 | 11.6 to 7.9; 10.1 to 7.1 | yes, a marginal gain (1.2 SE, then 2.1 SE in `20261203-061735-331k`, 3 rounds; pooled -0.29 ± 0.12): the same picture, so kept |
| the fat's sines only where fat can show | liver, 104.5, 12 s | -0.02 | 0.23 | 11.5 to 11.1 | no |
| the spools' normal from the vertex stage | chromatin, 207, 18 s | -0.42 | 0.14 | 28.5 to 25.1 | yes |

The headset's pictures of each pair (job `20261203-062436-g2ne`: the city at recording s 40 and 47, the liver at 115.4,
the chromatin at 220; overlay `3e3d4f3a`, whose cheaper arms are the final code) are only a plausibility check: by eye
nothing tells a pair apart, but the passthrough and the lamps' flicker make a pair differ as much as the ramps on and off
at s 50 (job `20261203-064642-8yeo`), where the harness shows a real difference. That the picture is the same rests on the
harness around you (`docs/dive-look/README.md`, "The frame-time round"); no picture compares the final overlay with the
deploy's dive.

**The ceilings again, after** (the overlay `365d2d11`, job `20261203-062735-wpd1`; arm B the earlier way, which now draws
with the cheaper code too):

| Ceiling | Before: B - A, SE, A ms | After: B - A, SE, A ms |
| --- | --- | --- |
| C1 city | -0.79, 0.30, 13.51 | -0.48, 0.13, 10.41 |
| C2 skin | -0.09, 0.07, 12.00 | -0.15, 0.01, 10.12 |
| C3 liver | -0.50, 0.19, 10.97 | -0.21, 0.19, 9.55 |
| C4 river | -0.79, 0.05, 10.61 | -0.28, 0.01, 9.00 |
| E14 chromatin (the spools) | -0.47, 0.14, 12.54 | +0.01, 0.08, 11.03 |
| E1 city (the ramps alone) | -0.44, 0.17, 13.56 | -0.38, 0.12, 10.77 |

A's own frame time comes from different jobs, hours apart, and a band moves by up to 1 ms between runs: only the B - A
of one job is a measurement. The skin's ceiling (0.09 ± 0.07, then 0.15 ± 0.01) did not change beyond the noise. Not
seen: looking up, sideways and behind; whether the pictures look the same to a person in the headset.

**The whole story before and after** (`bench.mjs whole dive`, release networks-v269; before: the test place's dive
`84403cd5`, the look as it shipped; after: the overlay `365d2d11`, the final code; run in the order before, after, after,
before):

| Run | Job | Mean ms | Missed a second | Longest ms | GPU busy |
| --- | --- | ---: | ---: | ---: | ---: |
| before 1 | `20261203-065048-9whq` | 10.48 | 20.9 | 45 | 94 % |
| after 1 | `20261203-065711-qhhe` | 10.18 | 17.9 | 43 | 92 % |
| after 2 | `20261203-065712-y3kd` | 10.09 | 16.5 | 24 | 92 % |
| before 2 | `20261203-080018-zs8d` | 10.43 | 20.4 | 37 | 94 % |

The whole story is about 0.32 ms a frame and 3.5 missed frames a second better. The two after runs were queued in an
earlier try and taken over from its notes, not queued by the agent that read them: their open steps show `365d2d11`.
`zs8d` was sent with `--any-fp` (the tool expects the worktree's fingerprint after the overlay is cleared); its open step
shows `84403cd5`.

By band (mean ms of the 5 s slices, the two runs of each code averaged; a slice counts only when its whole 5 s lie in one
band, by the slices' mean start over the four runs, so the slices at recording s 22, 34, 53, 77, 102, 120, 139, 157,
176 and 225 are left out; the pairs are after 1 - before 1 and after 2 - before 2):

| Band | Slices at s | Before | After | After - before | Pairs |
| --- | --- | ---: | ---: | ---: | --- |
| Earth | 4, 10, 16 | 8.43 | 8.40 | -0.03 | -0.03, -0.03 |
| River | 28 | 8.61 | 8.42 | -0.19 | -0.18, -0.20 |
| City | 40, 47 | 13.21 | 11.07 | -2.14 | -2.30, -1.98 |
| Park | 59, 65, 71 | 8.45 | 8.44 | -0.01 | -0.01, -0.01 |
| Through the skin | 83, 90, 96 | 9.97 | 9.20 | -0.77 | -0.83, -0.71 |
| Liver | 108, 114 | 10.11 | 9.53 | -0.58 | -1.04, -0.12 |
| Lobules | 127, 133 | 16.70 | 16.66 | -0.04 | 0.00, -0.08 |
| Among the cells | 145, 151 | 13.61 | 13.63 | +0.02 | -0.02, +0.05 |
| Inside one cell | 164, 170 | 10.61 | 10.59 | -0.02 | -0.01, -0.02 |
| Nucleus | 182, 188, 194, 201 | 11.72 | 11.78 | +0.06 | +0.14, -0.02 |
| Chromatin | 207, 213, 219 | 12.60 | 11.91 | -0.69 | -0.24, -1.13 |
| Double helix | 231, 238, 244, 250 | 8.42 | 8.43 | +0.01 | +0.02, -0.01 |

- **The city** gains about 2 ms, as the octaves' `ab` said (1.87). The edge slice at s 34 (half river, half city) falls
  from 14.6 to 11.4 ms; **the river** itself gains only about 0.2 ms: the `ab`'s 0.70 for the river measured a stretch
  that runs into the city's ground from s 31.6.
- **The skin** (-0.77, the pairs agree) and **the liver** (-0.58, pairs -1.04 and -0.12) gain more than any `ab` there
  shows (the dome about 0.3), and no job says where from: the octaves' saving also reaches the picnic's grounds, but it
  was measured only in the city and the river (an `ab` of it at s 85 to 100 would say). The liver is noisy: the same code
  measured 12.35 and 14.79 ms at s 102.
- **The chromatin**: the same sign as the spools' `ab` (0.42 ± 0.14), its size uncertain: one slice (s 213) gains 2.3 ms
  in both pairs, and the same code differs by up to 1.8 ms between runs at s 219. Read the spools by the `ab`.
- **The lobules** (16 to 17 ms, GPU 98 %) and **the cells** did not change; the slice at s 139 (the lobules' last view,
  16.1 ms in all four runs) is an edge slice and is left out.
- Run-to-run noise is about 0.1 ms a band where nothing changed, more in the liver and the chromatin. The 3 December
  bands of part 3 compare other commits on release v267 and are not paired with these runs.

## 5. The lobules (the next morning, 4 December 2026)

The dive's slowest stretch, the lobules and the first of the cells: release networks-v270 on the Quest, the dive as an
overlay of branch `dive-lob`, every job one `ab` round (ABBA, two stretches an arm, 6 s, settle 3 s, still at one
recording second). Why it is slow and what was tried: `docs/dive-look/README.md`, "The lobules, 4 December 2026".

**What the floor costs.** At s 139 about 16.3 ms of GPU work in a 16.7 ms frame (GPU 99 %): about 3.6 ms that is not the
dive's (with all the dive's levels off the GPU is 43 % busy at 8.34 ms), the lobule's floor about 9.3 ms and its room
about 3.4 ms, all of it fill (the jobs of 3 December, `docs/dive-look/lobules-measured.md`).

| Job | What (A against B) | s 139: A, B ms (GPU %) | B - A | s 150: A, B ms (GPU %) | B - A |
| --- | --- | --- | ---: | --- | ---: |
| `20261204-044719-sitk` | shipped / S1 2 by 2 mitochondria | 16.70, 14.68 (99.0, 98.7) | -2.02 | 14.16, 12.61 (98.8, 98.7) | -1.56 |
| `sitk` | shipped / S2 warp at weight 0 | 16.76, 15.64 (98.9, 98.6) | -1.12 | 14.16, 13.41 (98.8, 98.7) | -0.75 |
| `sitk` | shipped / S3 octaves' break | 16.75, 15.01 (98.8, 99.0) | -1.74 | 14.20, 14.52 (99.0, 99.0) | +0.33 |
| `sitk` | shipped / S1 + S2 + S3 | 16.70, 12.18 (99.0, 98.8) | -4.52 | 14.16, 11.71 (98.9, 98.9) | -2.45 |
| `20261204-045529-3qdp` | shipped / S3 as a return before the loop | 16.76, 16.01 | -0.75 | 14.14, 15.82 | +1.68 |
| `20261204-050044-1id3` | S1 + S2 / S1 + S2 + S3 | 13.72, 12.20 (99.0, 98.6) | -1.52 | 11.86, 11.77 (99.0, 98.5) | -0.08 |
| `1id3` | shipped / S3, at s 170, 185, 200 | 10.16 to 9.68, 12.57 to 11.32, 10.63 to 9.52 | -0.48, -1.25, -1.12 | | |
| `20261204-050629-jql5` (10 s) | adopted / the old way | 12.21, 16.74 (98.5, 99.0) | +4.53 | 11.75, 14.19 (98.5, 98.8) | +2.44 |
| `20261204-050631-gxyn` | adopted / C1 `dive.mitoin` 2.5 | 12.21, 10.16 | -2.06 | 11.75, 11.75 | 0.00 |
| `gxyn` | adopted / C2 `dive.lightroom` | 12.20, 10.63 | -1.57 | 11.75, 10.82 | -0.93 |
| `gxyn` | adopted / C3 `dive.lod` 0.06 | 12.18, 11.62 | -0.56 | 11.73, 11.11 | -0.63 |

Standard errors 0.01 to 0.07 ms. Refreshes missed a second at s 139: 59.9 shipped, 27.7 adopted; at s 150: 70.0 and 18.6.
S1, S2 and S3 (the break) are the code; the return before the loop is not. C1 to C3 change the picture and wait for the
owner (pictures: `docs/dive-look/README.md`). 8.33 ms is not in reach in this stretch with the picture unchanged.
Mean ms and its standard error carry these verdicts; near 16.6 ms vsync quantises the frame, and refreshes missed a
second can rise for one saving alone while the mean falls (S1 at s 139: 59.9 to 67.7; S3 alone: 59.7 to 66.7), and the
GPU % of an arm reads 98.0 to 99.0 %. Not measured: a moving head, pictures from the headset.

## 6. The lobules: the whole story, before and after (4 December 2026)

`bench.mjs whole dive` four times on the Quest 3, in the order before, after, after, before: before is the deploy
(networks-v270, dive `ae5c01fa`, sent with `--any-fp`), after is the overlay of `dive-lob` (`5540ee34`); 205 s measured
of about 252 s played, all 12 chapters, the headset lying still.

| Run | Job | Mean ms | Missed a second | Longest ms | GPU % | Slowest 5 s slice |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| before 1 | `20261204-052008-mrko` | 10.23 | 18.57 | 30 | 92 | s 139, 16.41 ms |
| after 1 | `20261204-052524-o0jp` | 9.64 | 9.57 | 33 | 92 | s 133, 12.51 ms |
| after 2 | `20261204-053005-585s` | 9.71 | 10.71 | 30 | 92 | s 133, 12.62 ms |
| before 2 | `20261204-053508-oniz` | 10.22 | 17.91 | 31 | 92 | s 139, 16.31 ms |

By band, the 5 s slices wholly inside it (the mean of the two runs each way; pair 1 is after 1 - before 1, pair 2 after
2 - before 2):

| Band | Slices | Before ms | After ms | Change | Pair 1 | Pair 2 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Earth | 3 | 8.38 | 8.36 | -0.02 | -0.03 | -0.02 |
| River | 2 | 8.41 | 8.39 | -0.02 | -0.03 | -0.02 |
| City | 2 | 11.12 | 11.05 | -0.07 | -0.16 | +0.03 |
| Park | 3 | 8.40 | 8.41 | +0.01 | 0.00 | +0.02 |
| Skin | 3 | 9.22 | 9.07 | -0.15 | -0.10 | -0.20 |
| Liver | 2 | 9.69 | 9.84 | +0.15 | +0.11 | +0.19 |
| **Lobules** | 2 | 16.82 | 12.44 | **-4.38** | -4.41 | -4.35 |
| **Among the cells** | 2 | 13.77 | 11.35 | **-2.42** | -2.43 | -2.41 |
| Cell | 2 | 10.59 | 9.28 | -1.31 | -1.30 | -1.33 |
| Nucleus | 4 | 11.78 | 10.87 | -0.92 | -1.03 | -0.80 |
| Chromatin | 2 | 12.15 | 10.75 | -1.40 | -1.42 | -1.39 |
| Helix | 4 | 8.40 | 8.41 | +0.01 | 0.00 | +0.01 |

- The lobules and the cells: the gain is real, both pairs within 0.06 ms of each other, and it matches the still A/B
  jobs (-4.5 ms at s 139, -2.4 ms at s 150).
- The cell, the nucleus and the chromatin: the band means gain in both pairs, but one 5 s slice there scatters by about
  1 ms between two runs of the same code (s 194: 9.92 and 11.66 after; s 219: 9.33 and 10.58 after), so these means
  only agree in sign with S3's still A/B jobs (s 170 -0.48, s 185 -1.25, s 200 -1.12), which carry the claim.
- The liver: no change shown. Its two slices go opposite ways (s 108 slower after in both runs, 10.29 and 10.52 before,
  10.94 and 11.26 after; s 114 faster, 9.00 and 8.95 before, 8.57 and 8.58 after), and slices there scatter by about
  0.3 to 1 ms between runs of the same code. If it matters: a still A/B at s 108, `dive.dx` `''` against
  `mito22,warp0,octbrk`, one round. The skin's -0.15 is likewise inside that scatter. The earth, river, park and helix
  hold the refresh in every run (their same-code spread about 0.01 to 0.03 ms).
- GPU % reads 92 for the whole of every run and tells the runs apart no more than the longest frame does (one hitch of
  30 to 33 ms in each); mean ms and missed refreshes do.
- The whole story: mean 10.22 to 9.68 ms, missed a second about 18.2 to 10.1; the worst chapter (7) from about 16.6 ms
  and 61 missed a second to 11.2 to 12.4 ms and 27 to 35.
- Not measured: a moving head; how it looks to someone wearing it; the judder of vsync at 12 ms.

## 7. v271 on the Quest, 4 December 2026: the Stories cards warmed

networks-v271 (the Stories cards drawn and sent in the background while a story plays, `docs/agents/shell.md`,
"Warming (v271)") measured on the deploy the same morning, about 05:52 to 06:45 UTC, the Quest 3 lying still in AR at
120 Hz, nobody wearing it; then re-read job by job by a second reader (`bench.mjs show <id> --json`), who sent nothing.

**The stuck pinch.** The plans as built did not measure the warming. The headset's left input source is a hand whose
gamepad button 0 read pressed the whole time: probe job `20261204-055428-syvf`, ten samples over 20 s, every one
`lH10 rH00` (left hand, button 0 pressed; right hand, none). So `handsBusy` was true for good, `state().warm.why` stayed
`hands` and the warming never started: v271 behaved as v270 there. Every unmasked "warm" arm ran cold in effect (done 0
or 1 of 17), and so did the automatic plan afterwards. The measuring agent added labelled MASKED copies of the plans,
which hide the pinch from the warming only (a `gamepad` with both buttons unpressed on the input sources for the
script's length; the draws and uploads untouched). On the fresh page the mask took only at the third try (it had to
cover the session's `inputSources` too, and wait 6 s). Two later probes (`20261204-063759-4s3p`, `-064128-77in`, on
v271 while airports played, 15 and 18 s) caught no stuck button: both sources hands, buttons 0 and 1 up, the ray and
grip poses present but emulated, the wrist joint's pose present, three.js's controller groups visible, `why` none.
Nothing was stuck in them and nobody wore the headset, so they could not say whether tracking separates a stuck hand
from a resting one; v272 limits a hold to 5 s instead (shell.md, "The hold limit").

**The masked numbers, with the cold arm beside them** (airports: 2 s of control, the cards rebuilt undrawn by a flip
of the menu's set, 100 frames, then "during", 5 s of frames while the cards warm or not, then the first opening's
first second; the jobs ran in the order warm, cold, cold, warm, masked warm, cold, masked warm, masked warm, cold):

| Arm | Job | During: mean ms | p95 | longest | over 12 ms | Warm at end | Open: frames | longest | over 12 | cards drawn | textures |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | --- |
| warm, unmasked | `20261204-055243-mwh1` | 8.36 | 9.7 | 20.5 | 3 | 0/17, hands | 105 | 27.8 | 10 | 17 | 9 to 26 |
| cold | `20261204-055330-ifax` | 8.34 | 9.5 | 11.8 | 0 | - | 109 | 21.4 | 10 | 16 | 10 to 26 |
| cold | `20261204-055507-4r6j` | 8.33 | 9.5 | 12.6 | 3 | - | 108 | 34.1 | 10 | 16 | 19 to 35 |
| warm, unmasked | `20261204-055537-0eqf` | 8.35 | 9.5 | 12.2 | 2 | 1/17, hands | 102 | 58.8 | 11 | 16 | 19 to 35 |
| warm, MASKED | `20261204-055627-3xgx` | 8.37 | 9.8 | 21.0 | 5 | 17/17 | 117 | 19.2 | 6 | 0 | 35 to 35 |
| cold | `20261204-055704-mjzo` | 8.38 | 9.7 | 16.3 | 8 | - | 109 | 22.5 | 9 | 16 | 19 to 35 |
| warm, MASKED | `20261204-055733-e638` | 8.40 | 10.0 | 17.3 | 9 | 17/17 | 118 | 19.8 | 3 | 0 | 35 to 35 |
| warm, MASKED | `20261204-055803-dbae` | 8.40 | 10.0 | 16.4 | 10 | 17/17 | 117 | 15.3 | 3 | 0 | 35 to 35 |
| cold | `20261204-055832-c1va` | 8.39 | 9.5 | 18.1 | 6 | - | 111 | 22.9 | 9 | 16 | 19 to 35 |
| lbi started, unmasked | `20261204-055908-8frz` | 8.60 | 11.7 | 29.3 | 30 | 1/17, hands | 112 | 21.0 | 10 | 16 | 9 to 25 |
| lbi started, cold | `20261204-055938-97lt` | 8.67 | 11.3 | 39.9 | 30 | - | 110 | 18.9 | 10 | 16 | 9 to 25 |
| lbi started, MASKED | `20261204-060007-xrb7` | 8.68 | 11.7 | 39.8 | 32 | 17/17 | 118 | 21.9 | 4 | 0 | 25 to 25 |
| fresh page, unmasked | `20261204-060052-ulgu` | - | - | - | - | 0/17 at start, hands | 105 | 46.5 | 11 | 17 | - |
| fresh page, MASKED (third try) | `20261204-060343-rhne` | - | - | - | - | 17/17 at start | 117 | 31.3 | 2 | 0 | - |

(lbi: 6 s from its first built frame, its first 2 s 8.77 / 8.86 / 9.03 ms mean, longest 29.3 / 39.9 / 39.8, over 12 ms
13 / 12 / 17. The fresh page: reloads `20261204-060042-ppf1` and `-060331-989v` before; the two masked tries that did
not take, `20261204-060148-wnls` and `-060242-gbkz`, opened at 27.1 and 37.3 ms longest, 9 over 12 ms, 17 cards drawn.)

- **The warming works**, with the pinch hidden: in airports 17 of 17 cards warm about 1.5 s into the 5 s window (done
  7, 12, 17 at 0.5 s steps), `bad` 0; in lbi it started after the 1.5 s wait and was through about 3 s later; on the
  fresh page all 17 were warm after 6 s. The first opening then drew 0 cards and made no texture, in all five masked
  runs; frames over 12 ms fell from 9 to 11 to 2 to 6, the opening's mean from 9.0 to 9.8 ms to 8.5 to 8.6.
- **Its cost, with limits (the second reader)**: the masked "during" means (8.37 to 8.40) overlap the cold ones (8.33
  to 8.39), but p95 was higher in 3 of 3 masked runs (9.8 to 10.0 against 9.5 to 9.7 in all six cold-effect runs), and
  over-12 counts averaged 8 against about 4. The cost is diluted: the warming takes about 1.5 s of the 5 s window, so
  about 180 frames carry it, and the job's rows do not split the window; the headset's GPU busy (56 to 61 %) and fps
  (whole-job rows, about 20 s each) say nothing about it. One run of lbi each way: no extra once its warming had begun
  (over 12 ms in the 4 s after the first 2 s: masked 15, cold 18, unmasked 17). n is 3 against 4, not paired.
- **The longest frame at the opening: no gain established.** The runs where nothing was warmed range from 21.4 to 58.8
  ms; the masked ones 15.3 to 21.9, and 31.3 on the fresh page, inside that range. The opening's second frame is 15 to
  34 ms in every arm (cold 21.4 / 34.1 / 21.6 / 19.9; masked 19.2 / 19.8 / 15.3, lbi 20.9, fresh page 31.3): the
  the cards are not its cause; what is has not been found. The robust gains are 0 cards drawn, no new texture,
  fewer frames over 12 ms and a lower mean.
- **lbi's `why: build` was never seen**: lbi's load ended before the script's first frame in every arm (1.8 to 2.5 s);
  unmasked, `handsBusy` answered first; masked, `why` was empty for 688 frames. That the hold works during a build is
  shown only by the smoke step.
- **The automatic plan** after it (`20261204-060452-u0a9`, `-060453-1hmz`, `-060453-gdr8`, all ok, none failed): every
  story's mean 8.34 to 8.44 ms, the highest p95 9.84 (pass, chapter 2), the most missed in an 11 s measure robots 16,
  cdk5 14, lbi 14, airports 13, mutation 13, soil 12. It ran with the pinch unmasked, so it measured v271 as v270. The
  dive, zoom, cellstress and hello are not in it. Single frames over 25 ms: exposome chapter 2 51.5, ovary chapter 2
  36.5, airports chapter 2 30.7, crowds chapter 1 28.7, flock 25.7.
- **The dive** (`20261204-060429-o2ea`): fingerprint `5540ee34` as expected, loaded in 3911 ms, built in 3322, opened;
  the 3 s after the open ran at 107 fps (min 84, 115 stale refreshes), one sample right after a load, unjudged.
- Not measured: anybody wearing it; a real pinch or a hand at rest in view; how the first opening feels.

## 8. v272 on the Quest, 4 December 2026: nothing hidden from the app

v272 changes one thing: a held trigger, grip or pinch holds the warming back for 5 s at most (`HOST.home.warmHold`).
Measured about 07:22 to 07:55 UTC, the headset lying still, nobody wearing it; a second reader read every job again,
and the numbers below are the ones that stood. Job ids all begin `20261204-07`.

- **The pinch was back.** The left hand's button 0 read pressed in every sample of every job (probe `2319-3tiy`:
  ten of ten). Why is not known.
- **The warming ran all the same.** Both warm arms (`2356-qqzo`, `2527-jckb`) went 2, 7, 12, 16, 17 of 17 at half-second
  steps after the cards were rebuilt, why empty, none bad; both cold arms (`2427-khti`, `2458-zkzg`) stayed at 1 of 17.
  On v271 the same headset stayed at 0 or 1 of 17 with why "hands". The pinch's own 5 s wait was never seen: its clock
  was spent before every job began.
- **The limit itself** (`2922-6msa`, a squeeze event dispatched on the second controller by the script, not a real
  grip): done stayed 1 with why "hands" for 5.0 s after the hold began, then 4, 9, 14, 17 at half-second steps.
- **What warming costs a playing story.** In the three half-second windows it mostly runs in: mean 8.45 and 8.49 ms warm
  against 8.34 and 8.43 cold; frames over 12 ms 4 and 7 against 2 and 3. Two runs an arm, and the two cold runs differ by
  as much, so: small, not clearly outside the spread. The whole 6 s: 8.40 and 8.45 against 8.40 and 8.43.
- **The first opening with the cards warm:** 0 cards drawn and no new texture in both runs, against 16 cards and 16
  textures cold; frames over 12 ms 4 and 3 against 8 and 7; mean 8.58 and 8.59 ms against 9.01 and 9.10. The opening's
  second frame is still slow in every arm (18.5 and 20.3 ms warm, the cold arms' longest 21.7 and 26.9): the cards are
  not its cause, and a gain in the longest frame is not shown.
- **A fresh page whose session began in airports** (`2729-r1gl`, `2827-k89i`; about 25 s after the reload): 17 of 17 warm
  at the start. The opening drew 1 and 2 cards (not 0; which and why was not read), no new texture, 3 and 2 frames over
  12 ms, but its second frame took 28.0 and 36.4 ms, no better than before.
- **The dive as deployed:** fingerprint `6f2f3bf0` (`3004-je4e`).
- **Every story on v272** (the automatic plan, `3024-9lpl`, `3025-lbfr`, `3025-wws0`; the dive is not in it): 43 rows, all
  ok, means 8.33 to 8.46 ms, highest p95 9.54, at most 13 missed frames in a 10 s row; single frames over 25 ms in
  airports "occlusion on" (35.6), the exposome's chapter 2 (33.4) and the ovary story's chapter 2 (33.4, 32.0).
- **Open:** the slow second frame at every opening of Stories; the 1 or 2 cards drawn on a fresh page; a real pinch or
  grip on a worn headset; why the lying headset reads a pinch.

## 9. The slow second frame at every opening, 4 December 2026: found and taken away (v273)

Measured on v272 as deployed, about 08:19 to 08:41 UTC, the Quest 3 lying still in AR at 120 Hz, nobody wearing it. A
bench script took the story's real Stories button (the closure in its main panel's regions, through `HOST.cur.peek`, before
the measured frames) and called it inside the session's frame, and Back (`xrLandingClose`) the same way; it wrapped the
story's own functions (`xrBegin`, `xrUpdate`, `panelTick` per panel, `audioSync`, the DOM updates, `updateSets`, the labels)
and the shell's (`renderer.render`, `texImage2D`, `texSubImage2D`, `generateMipmap`, `HOST.setUrl`, `HOST.home.hosted`) with
`performance.now()`, and gave each frame its row (the scripts and readers: the agent's scratchpad, `open-frame/hs/mkO.mjs`,
`rd.mjs`). Job ids all begin `20261204-08`.

- **Not a panel.** In the frames of an opening (`1923-gbu2`, `2206-5mnw`) the story's own work from `xrBegin` to the end of
  its render took 2 to 4 ms; the main panel was not drawn at the opening (it is hidden behind the cards, `P.want` false)
  and drew 0.1 ms at the closing; no whole story panel was sent. The frame after the flip came 12 to 15 ms after the one
  before while the story's work in it was 2 to 3 ms, and the next frame was late (16 to 19 ms): about 10 ms of the
  browser's own work, outside every script. The same at the closing.
- **Taken away, one at a time.** With `HOST.setUrl` doing nothing for an opening (`2206-5mnw`) the second frame was 9.3 and
  9.0 ms; with the narration held it stayed slow (16.8, 18.4); with only the address left alone (`HOST.hist.replace`) or only
  the title and top bar (`HOST.chrome`) (`2345-haw9`) it stayed slow in three of four (two openings an arm: the address
  alone 16.6 and 17.3, the title alone 10.5 and 17.2, too few to say whether either alone would do; v273 leaves both
  alone). With both left alone and
  `HOST.onStories` still set (`2520-v928`, the shape of the fix): the opening's second frame 8.8, 10.1, 8.0, 10.6 ms and the
  closing's 9.2, 10.8, 8.3, against 18.0, 17.2, 19.2 and 17.4, 17.1, 16.5 in the openings between them done as now.
  So the cause is the address and the page's title written in the frame (`xrUpdate` calls `HOST.setUrl` when
  `XR.stories` flips): under 1 ms of script, then the browser misses the next frame.
- **The fix** (v273, `index.html`): in a headset session `HOST.setUrl` sets `HOST.onStories` at once and leaves the address
  and title for the session's end (`HOST.urlLater`); a shared room's address still goes at once. Before the push it was
  measured by installing that exact function from a script, openings done the v272 way between them:

| Story, job | Way | The opening's 2nd frame (ms), five | Longest in its first second | Over 12 ms | The closing's 2nd frame |
| --- | --- | --- | --- | --- | --- |
| airports, `3040-lwzb` | v272 | 19.3, 18.0, 16.8, 16.9, 18.3 | 16.8 to 19.3 | 1, 1, 1, 1, 2 | 16.7, 17.8, 16.5, 15.2, 17.8 |
| airports, `3040-lwzb` | v273 setUrl | 7.9, 9.8, 8.2, 10.0, 9.5 | 9.8 to 14.4 | 3, 0, 0, 0, 0 | 8.1, 8.2, 8.1, 8.3, 17.7 |
| lbi, `3204-7vxl` | v272 | 18.3, 18.3, 16.8, 16.9, 16.3 | 16.8 to 18.3 | 1, 1, 1, 2, 3 | 17.0, 17.2, 17.4, 18.0, 17.0 |
| lbi, `3204-7vxl` | v273 setUrl | 7.5, 10.0, 9.7, 9.3, 9.5 | 10.1 to 15.9 | 0, 0, 0, 0, 1 | 9.2, 9.9, 9.1, 16.2, 8.8 |

  The first opening's first twelve frames, airports v272: 7.8 19.3 7.4 6.4 8.6 8.5 7.9 8.5 10.2 6.9 6.5 6.1; with the fix:
  8.0 7.9 8.3 8.4 9.3 7.7 8.9 9.2 7.4 10.1 7.8 7.0. Two closings in ten with the fix still had one slow frame (17.7,
  16.2): their frame after the flip held about 2 to 3 ms after the story's render that the openings do not have; holding
  the narration or the timeline for the closing (`3355-phue`) did not take it away, and it was not found. The openings
  with the fix were not all on time either: in `3355-phue` 2 of 9 had a 16.5 ms second frame (and 3 of 9 closings 16.0
  to 16.3), so 2 of the 23 fix openings in `2520-v928`, `3040-lwzb`, `3204-7vxl` and `3355-phue`; and the longest frame in
  an opening's first second with the fix was often above 10 ms (9.8 to 14.4 and 10.1 to 15.9 in the table; 16.2 to 20 in
  three of four in `2520-v928`): the second frame is now on time, other single late frames still come now and then.
- **The bare Stories screen** (`3546-lyx4`, no story panel there): it has no opening; its entry from a story (`toBare`) took
  25.8 and 28.8 ms for its first two frames (the home's own scene rendered the first time, 23.1 ms), and a change of set
  (Experiments and back) draws all seventeen cards anew over about nine frames, 7 to 10 frames over 12 ms with either
  `setUrl`: a cost of its own, not this one.
- **A fresh page** (reloads `3653-eq4s`, `3800-0owz`, `4007-v018`; 17 of 17 cards warm 12 s after): the first opening's
  second frame 26.9 ms on v272 (`3703-b6b1`) and still 24.9 with the fix (`3808-gzwj`): the render in the frame of the flip
  took 3.4 to 3.8 ms, and the next frame began 12 ms late: the cards drawn by the renderer for the first time. Drawn once
  each beforehand, unseen (opacity 0, one every 6 frames, a script's stand-in for v273's new warming step, `4020-b189`), the
  first opening's second frame was 9.3 ms; the seventeen unseen draws cost 5 frames over 12 ms in about 100. One run each
  (no spread): that same opening still had a 21.5 ms frame later in it (4 over 12 ms), and the second opening's second
  frame was 17.3 ms (two lit cards, sent whole there: the next point).
- **The one or two cards drawn on a fresh page** (part 8) were the pet card, lit by the lying headset's left hand (its ray
  rests on it: `hov[5:card]` in every opening of every job above), drawn and sent whole in the opening's frame (1 MB).
  With two lit (`4020-b189`, second opening) the second frame was 17.3 ms. v273 sends a card's light as its outline's
  four bands (`P.hb`), never the whole card again.
- **Not measured before the push**: v273's `home.js` (the unseen warming step and the bands) cannot be overlaid; the plan
  for after the push is in the agent's scratchpad (`open-frame/hs/plan-after-push.txt`). The overlays were not used: the
  stories' `main.js` changed only by a path their own panels never take.
- **Open:** the occasional slow closing, and the rarer slow opening (2 in 23) with the fix; the fresh page's gain from one
  run of a stand-in, the shipped step not measured yet; a real press (its click and buzz were not in these openings); a
  worn headset.

## 10. v273 as shipped, and what was still late (4 December 2026)

v273 (`e119aba4`) was on the Quest 3 from 09:31:45 UTC, in AR at 120 Hz, lying still, nobody wearing it. Every job below
reports release networks-v273, shell 273. The automatic plan's six parts were cancelled (`c8zt` ran 50 s first). A second
reader checked every number from the kept job files; these are the corrected ones. Job ids begin `20261204-09`, the arms
job `20261204-10`. "Longest" and "over 12" are over the whole second after the flip (124 frames), not its first frames.

**A. Openings and closings as shipped** (the second frame after the flip, in ms, five of each):

| Story, job | Openings, 2nd frame | Longest in the second | Over 12 ms | Closings, 2nd frame | Closings, longest | Closings, over 12 |
| --- | --- | --- | --- | --- | --- | --- |
| airports, `3250-o1ce` | 8.6, 17.3, 17.5, 16.5, 16.6 | 17.1, 17.3, 17.5, 16.5, 16.6 | 1, 2, 2, 2, 2 | 9.2, 10.2, 8.5, 8.4, 9.1 | 14.6, 10.2, 13.7, 16.8, 10.0 | 1, 0, 4, 1, 0 |
| lbi, `3403-bfqo` | 8.5, 15.7, 16.0, 16.1, 17.1 | 16.9, 17.0, 16.2, 16.1, 17.1 | 2, 3, 3, 3, 2 | 16.0, 14.7, 16.3, 9.9, 9.7 | 16.0, 14.7, 16.3, 14.8, 10.6 | 1, 1, 3, 2, 0 |
| flock, `3638-926k` | 8.3, 19.4, 16.5, 15.4, 16.8 | 16.5, 19.4, 16.8, 16.9, 17.2 | 1, 2, 2, 2, 3 | 9.7, 8.2, 9.0, 8.6, 8.7 | 16.5, 18.6, 17.0, 10.1, 20.1 | 1, 4, 3, 0, 2 |

A fresh page (airports, `3524-cbgb` after the reload `3514-hjhz`; 17 of 17 cards warm and used): the first opening's
second frame 8.3 ms (v272 26.9, the stand-in 24.9), then a 17.2 ms frame at the fourth; its first closing 16.7, the second
opening 16.6, the second closing 8.7 (later frames there up to 24 to 26 ms, as in v272's fresh pages).

- The first opening of a session had its second frame on time in 4 of 4 (8.3 to 8.6 ms).
- Openings 2 to 5 had it late in 12 of 12 (15.4 to 19.4 ms): as late as v272's 16.3 to 19.3, not the 7.5 to 10.0 of the
  setUrl stand-in in part 9.
- In 15 of 15 warm openings, the first ones too, a second late frame (15.7 to 17.2 ms) came 8 to 10 frames after the
  flip; in the airports and flock first openings it was the tenth. So "the first opening on time"
  means only its second frame.
- Closings: the second frame on time in 10 of 10 in airports and flock (8.2 to 10.2), late in 3 of 5 in lbi (16.0, 14.7,
  16.3). A late frame later in the closing's second came in 7 of the 10 airports and flock closings.
- In the late openings the frame after the flip held `HOST.home.hosted` 1.2 to 2.3 ms and a `texSubImage2D` (0.1 to 0.4 ms),
  no whole-card send; the late frame's own scripts were small (xrBegin 0.1 to 0.4, render 0.7 to 1.1 ms) and the wait
  before its `xrBegin` 12.3 to 16.3 ms, outside the story's scripts. The card lit was index 5 every time (pet; robots in
  the Experiments set), drawn once at a first opening and twice at a later one.
- `HOST.setUrl` showed as 0.1 ms at most (on v272 0.8): the address fix itself holds; it is not what is left.
- Every story on v273 (`run dev`, jobs `3805-teuf`, `3805-3cnc`, `3804-xnmk`, 230 steps all ok): means 8.33 to 8.47 ms
  (v272: 8.33 to 8.46), p50 8.33 to 8.38, p95 8.96 to 9.65 (the studio 10.14). No per-story pairing with v272 was done.

So v273's note ("that frame is now on time (8 to 10 ms) in almost every opening") held for the first opening of a
session and for most closings, not for openings 2 to 5.

**B. The arms, one session** (`20261204-101227-xt6d`, airports, v273 as deployed, sent from the deployed checkout). Three
bench script steps in turn, five openings and closings each, every frame attributed to 15 frames after the flip; the GL
calls wrapped (`texImage2D`, `texSubImage2D`, `generateMipmap`) and the cards' draws counted. The arms: *bands* (as
shipped); *whole* (each card's `P.hb` set null for the arm: a lit card sent whole, as v272); *kept* (the bands, but each
card's light sticky: a null written to `P.hover` ignored, so a card lit at the close stays lit as the screen reopens).
The cards were warm (17 of 17 used). The story played on from 0 s, so each arm saw a later stretch of airports.

| Arm | Openings, 2nd frame (1 to 5) | The later late frame | Card draws an opening (1; 2 to 5) | Closings, 2nd frame |
| --- | --- | --- | --- | --- |
| bands | 8.4, 25.3, 23.2, 24.7, 18.3 | 19.7 (10th), 17.8 (8th), 16.3 (8th), 18.0 (8th), 18.5 (9th) | 2; 4 each (cards 5 and 15) | 9.4, 8.9, 8.4, 9.4, 8.3 |
| whole | 10.9, 9.2, 9.4, 9.1, 9.5 | none over 12 but 14.7 (9th, opening 5) | 3; 2 each (card 5) | 9.2, 9.2, 16.5, 8.5, 9.3 |
| kept | 8.4, 6.2, 9.4, 7.7, 7.9 | 16.3 (9th, opening 1); then longest 11.4, 13.8, 13.1, 12.3 | 1; none | 9.7, 8.9, 8.4, 15.4, 10.2 |

- **Every band send was followed by a late frame**: 9 of 9 frames with a band send (8 `texSubImage2D` and 2 mipmaps, two
  cards; `hosted` 1.9 to 3.4 ms) were followed by a frame of 16.3 to 25.3 ms, its wait before `xrBegin` 12.5 to 19.5 ms.
  The kept arm's one band send (one card, 4 strips, `hosted` 1.7 ms) too: 16.3 ms.
- **The whole sends were not**: 9 of 10 frames with a whole send (one `texImage2D` 0.1 to 0.5 ms and its mipmaps,
  `hosted` 0.6 to 1.3 ms) were followed by a frame of 9.0 to 10.9 ms; the tenth by 14.7 ms.
- **Two draws an opening, and why**: at openings 2 to 5 the lit card was drawn in the frame after the flip and again 8 to
  10 frames after the flip. The rays cannot reach hidden cards, so the light read in the opening's frame is none: the card
  lit at the last close is drawn dark, then lit again when the ray finds it and the 60 ms throttle lets `panelTick` look.
  In the bands arm the late frame 8 to 10 frames in follows that second draw because it sends bands: the same second draw
  sent whole (the whole arm, every opening) was followed by 9.0 to 10.1 ms in 4 of 5 and 14.7 once. So the second draw
  alone does not make a late frame. With the light kept (the kept arm) openings 2 to 5 drew nothing and had no frame over
  14 ms, which fits either reading, since that arm sent bands.
- In the bands arm the other hand's ray also rested on a card (15) at every opening, in the whole arm only at the first:
  the bands arm sent twice as many strips. One card's bands were enough for a late frame (the kept arm's opening 1, and
  12 of 12 in A with only card 5 lit).
- The kept arm's closings had runs of 12 to 18 ms frames 4 to 10 frames after the flip with no script work in them (four
  of five closings, 4 or 5 such frames each; 5 to 8 over 12 ms in the second after each closing); the other arms' closings
  had at most 1 in the first 16 frames and 0 to 2 in the second, the whole arm's among them, which ran between bands and
  kept. That arm ran last, on a later stretch of the story; not attributed, and the sticky light is not excluded:
  v274 keeps a hidden card's light in its own way, so its closings are read per arm against these. lbi's late closings in
  A were not looked at again.

**What it points to, and what stays a guess.** In one session in one story, with each arm run once in a fixed order (no
A-B-A), the late frames at the openings follow the bands' sends (10 of 10 with the kept arm's one), and the whole sends
were on time (9 of 10). A `texSubImage2D` as such is not it: every closing sent a two-call `texSubImage2D` in the frame
after the flip, and the frame after it was on time in 13 of 15; the eight strips and two mipmaps were the difference. The dark-then-lit relighting doubles
the sends an opening but is not shown to make a frame late by itself. Why a band send (`drawImage` into a small canvas, then
`texSubImage2D` from it and `generateMipmap`) makes the next frame wait 12 to 19 ms while a whole `texImage2D` does not is
not measured: the wait is outside the scripts, likely the browser or the graphics chip; a guess.

**v274** sends a lit card whole again (the bands behind the bench switch `home.bands`, `HOST.bench.ab`), leaves a hidden
card's light as last drawn and skips the cards in the opening's frame (looked at the next frame, where the rays are): an
update saved at each reopening, not shown to matter for the late frames. It
is a shell change (`home.js`): not measured before the push. The plan for after it: one job a story (airports, lbi,
flock) with the arms *whole* and *bands* in turn by the switch, and a fresh page (the agent's scratchpad,
`open-frame-2/plan-after-push.txt`).

- **Not measured**: v274's code; a real press; a worn headset; looking up, sideways or behind; lbi's and flock's arms
  (only airports had arms); a second arms run (the first left no verdict open: every band send late, every whole send
  but one on time).

## 11. v274 on the Quest, 4 December 2026: the double draw gone, whole against bands not settled

One Quest 3 (`qt3r5nuh`) in bench mode, release networks-v274, nobody wearing it. One round, no job repeated. Fingerprints
as expected (airports e4e75b75795980b8, lbi 865b769684d1837f, flock 9014ca6e327cdcb3). No step failed in any job; no
VOID-hb and no NO-LIGHT in the three arm jobs; every arm's warm0 used 17 of 17, bad 0. "Late" means a frame over 12 ms; the
normal spread near 8.33 ms is about 6 to 10.5 ms.

**What was run.** The headset still sat on v273, so `send open --to adb` (`20261204-105002-xu7i`, done) reloaded it onto v274.
The automatic plan posted six jobs at once; all six were cancelled (`105024-8wbj`, `105025-2f4e`, `105025-icxe`,
`105025-29xz`, `105026-i6rb`, `105026-d3e6`). Then one arm job a story, six arms each: airports `20261204-105106-cgik`, lbi
`20261204-105450-wtxw`, flock `20261204-105844-0fd4`; a reload (`20261204-110231-eyod`) and the fresh page, airports
(`20261204-110239-60wp`); then `run dev`: `20261204-110341-x7oq` (1201.8 s, 199 steps, all ok), `20261204-110342-pwkf` (27
steps, all ok) and the cdk5 page part `20261204-110341-59xo` (4 steps).

**The double draw (arms 1 and 6, openings 2 to 5).** Default arms, light kept, a resting hand's ray on the card.

| Story, job | Cards drawn at openings 2 to 5 | 2nd frame, arm 1 | 2nd frame, arm 6 | Under 12 ms | Over 12 ms at indices 7 to 11 |
|---|---|---|---|---|---|
| airports `105106-cgik` | 0 of 8 | 7.9, 8.3, 8.5, 8.1 | 8.0, 7.3, 8.4, 8.1 | 8 of 8 | 0 of 8 |
| lbi `105450-wtxw` | 0 of 8 | 8.5, 9.4, 8.2, 7.8 | 8.5, 7.9, 7.8, 8.2 | 8 of 8 | 0 of 8 |
| flock `105844-0fd4` | 0 of 8 | 9.2, 8.1, 8.1, 7.2 | 7.8, 8.6, 8.8, 8.6 | 8 of 8 | 0 of 8 |

- The proof criterion (7 of 8 in each story) is met by 8 of 8 in all three: 24 of 24 openings drew no card and had an
  on-time second frame. v273's openings 2 to 5 were late in 12 of 12 (15.4 to 19.4 ms), with a second late frame 8 to 10
  frames in, in 15 of 15. On v274 none of the 30 default openings has a frame over 12 ms at indices 7 to 11.
- Opening 1, second frame arm 1 / arm 6: airports 8.2 / 7.1, lbi 8.8 / 8.6, flock 9.0 / 8.9. Opening 1 drew a card in 5 of 6
  cases (none in lbi arm 1).
- Left in the first frames of airports' default arms: a frame of 12.2 to 13.4 ms at index 4 or 5 in arm 6 openings 1 to 3
  (13.1, 12.2, 13.4) and arm 5 openings 1, 3 and 5 (13.0, 13.1, 13.4); none in arm 1. Barely over 12, not explained. Airports
  arms 3 and 4 have the same size at indices 6 and 7 (12.5, 12.2, 12.3, 13.8).

**Whole sends and band sends (arms 2, 3, 4; every opening relit).** The frame after the send, read at index 3 (v274 sends in
frame 2).

| Story, job | Arm 2, whole | Arm 3, bands | Arm 4, whole | Late: arm 2 / 3 / 4 |
|---|---|---|---|---|
| airports `105106-cgik` | 16.5, 9.3, 8.2, 9.3, 8.4 | 17.3, 16.5, 12.0, 16.9, 14.7 | 10.3, 10.0, 9.1, 9.5, 8.3 | 1 / 4 / 0 of 5 |
| lbi `105450-wtxw` | 9.6, 8.7, 8.7, 9.9, 8.6 | 10.7, 11.5, 16.6, 10.6, 16.3 | 16.5, 9.7, 16.2, 10.3, 10.7 | 0 / 2 / 2 of 5 |
| flock `105844-0fd4` | 16.7, 10.3, 9.9, 10.3, 17.2 | 17.5 and 15.7 (opening 1, two sends), 25.0, 25.4, 16.5, 17.3 | 10.0, 15.3, 16.8, 16.1, 9.0 | 2 / 5 of 5 openings (6 of 6 sends) / 3 of 5 |

- Airports: whole late in 1 of 10, bands in 4 of 5 (the 12.0 ms is above the spread but not counted). Arms 2 and 4 agree.
- Lbi: whole 2 of 10, bands 2 of 5; arms 2 and 4 disagree (0 and 2), so no separation. Arm 4 lit two cards (5 and 15), arms
  2 and 3 one: the arms are not like for like.
- Flock: whole 5 of 10 late, bands always late and the latest (25.0 and 25.4 ms). Arms 2 and 3 lit two cards; arm 4 lit
  cards 5 and 15, then 5 and 16 at openings 4 and 5. Whole sends at the default openings: 15.9 and 16.7 ms, late both
  times (a whole send late in flock in 7 of 12 counting them); airports 10.7 and 9.0, lbi 10.7.
- Pooled: whole 8 of 30 late (10 of 35 with the default openings), bands 11 of 15. By the plan's rule (settled only if all
  three stories show it) this is NOT settled: only airports shows it. Whole is not shown to be clean. Bands are never
  better than whole in any story.

**Closings, light kept (arms 1 and 6, 10 closings) against dropped (arm 5, 5 closings).** Sums of frames over 12 ms.

| Story | Kept: late 2nd frames; to frame 16; first second | Dropped: late 2nd frames; to 16; first second | Per closing, first second, kept / dropped |
|---|---|---|---|
| airports | 3 of 10; 15 (1 and 14); 32 (6 and 26) | 2 of 5; 12; 25 | 3.2 / 5.0 |
| lbi | 0 of 10; 0; 7 (4 and 3) | 3 of 5; 3; 7 | 0.7 / 1.4 |
| flock | 1 of 10; 1; 4 (4 and 0) | 0 of 5; 0; 5 | 0.4 / 1.0 |

- First-second sums, arms 1 to 6: airports 6, 5, 36, 26, 25, 26; lbi 4, 20, 26, 6, 7, 3; flock 4, 3, 7, 8, 5, 0.
- Kept is not worse than dropped in any story. The drift from arm to arm is larger than any kept-against-dropped difference
  (airports arm 1 0.6 a closing, arm 6 5.2, dropped arm 5 5.0). Airports arms 3 to 6 all have 4 to 9 frames over 12 ms in the
  second after a closing, the dropped arm too; v273's kept arm had 5 to 8. So that level is not specific to the kept light: a
  later stretch of the story or the order of the arms, not attributed. "The v273 regression did not return" can only be said
  as "kept is not worse than dropped".
- Arm 5 drew no card at any opening (15 of 15), so its openings are not a copy of v273; its closings are comparable.
- Lbi closings in arms 2 and 3 had 20 and 26 frames over 12 ms in the first second, against 3 to 7 in the other arms.

**The fresh page** (airports, warm0 17 of 17), one try each:

| | 2nd frame | Longest | Late frames in the second (index: ms) |
|---|---|---|---|
| Opening 1 | 8.3 | 24.8 | 16.1 at 3 (after the whole send), 24.8 at 4, 13.9 at 42 |
| Closing 1 | 9.8 | 24.1 | 24.1 at 13, 20.5 at 49, 21.7 at 57 |
| Opening 2 | 8.1 | 24.9 | 24.9 at 7, 12.6 at 40, 23.3 at 63, 20.2 at 101 |
| Closing 2 | 17.5 | 25.1 | 17.5 at 2, 25.1 at 3, 13.5 at 50 |

- The second frame of the first two openings is on time: 8.3 (v273 8.3, v272 26.9) and 8.1 (v273 16.6). Frames of 20 to 25 ms
  still fill the page's first minute. This is no better than v273's fresh page (17.2 at the fourth frame, later up to 24 to
  26 ms). Closings: v273 16.7 then 8.7, v274 9.8 then 17.5; nothing can be made of that.

**Every story** (x7oq, pwkf, 59xo). All 22 stories ran, no step failed. Story measures 8.34 to 8.45 ms, explore rays 8.33 to
8.36 (the exposome's step after the story's end 8.39), against v273's 8.33 to 8.47; differences of 0.05 ms are inside the
spread and no story was paired with v273. The cdk5 page part (59xo): all steps fps 111.2, cpu 39 %, gpu 49 %; the open 98.5;
steps 3 and 4 117 and 119 (cpu 38 and 40 %, gpu 45 %).

**Slow frames not explained.** Whole sends late in flock (5 of 10, plus 2 of 2 at the default openings) and lbi arm 4 (16.5,
16.2); band sends of 25.0 and 25.4 ms in flock; isolated frames: lbi 40.9 at index 86 (arm 1 opening 2) and 20.1 at 103 (arm
6 closing 2), airports 21 at 29 (arm 4 opening 3) and 21.8 at 34 (arm 5 opening 5), 20 at 55 (arm 2 opening 2), 20 at 38
(arm 4 closing 3), lbi 21.1 at 9 (arm 5 opening 1), flock arm 1 opening 3 five frames over 12 at indices 21 to 34, flock arm 2
opening 1 16.9 at 108. Warm airports had 20 to 21.8 ms frames, so only 24 to 25 ms frames were absent there.

**What stays open.** Whole against bands (by story: airports clean, lbi a tie, flock whole late in about half; the lit cards
differ between arms in lbi and flock; why bands wait longer is not known). The late whole send in flock and lbi arm 4. The
airports closing drift (a test needs the arms in rotating order and several runs). The fresh page's 20 to 25 ms frames. The
isolated slow frames. `why: "hands"` appears in airports arm 4, flock arm 6 and every warm1: not found what it names; no
effect on used 17 of 17.

**Not measured**: a real press; a worn headset; how anything feels or sounds; any story other than airports, lbi and flock
for openings; the dive's lobules; `bench.mjs whole` runs; any second run of an arm job.

## 12. The layer on the Quest, 4 December 2026: the layered example story against its pasted twin (v275)

One Quest 3 (`qt3r5nuh`) in bench mode, release networks-v275, 120 Hz, nobody wearing it. One A/B job, one round, no second
job. The headset was still on v274 after the gate opened, so `send open --to adb` (`20261204-124612-soap`, done) reloaded
it onto v275. The automatic plan posted six jobs at once; all six were cancelled (`124637-fcyx`, `124636-qaol`,
`124636-9v3c`, `124636-0d6d`, `124635-nxmn`, and the running part 1 of 6, `124635-74hj`).

**What was run.** Job `20261204-124832-ragi`, queued 12:48:32, ended 12:53:24: 47 steps, all ok, none failed, `errs` 0
everywhere. Final report: release networks-v275, served networks-v275, shell 79fc23cba0880297. hello's fingerprint
6cdf76be0827756c is the same in the job's `expect`, in `packages/index.json` and in the report; every "open hello" step
answered 6cdf76be. Four arms in the order A B B A (A is the twin, B the layered body), each a 20.1 s story stretch (after
chapter 1 plays) and a 15 s pretend-ray sweep in explore. Draw load was the same in every arm: 29,404 triangles in story,
29,416 in rays; 17.8 and 18.6 draw calls a frame.

| arm | switch (`hello.layer`) | ran | modules loaded | layer api | hello load ms |
|---|---|---|---|---|---|
| A1 | false | twin | occlusion ships notes perfRun bench | 0 | 255 |
| B2 | true | layer | occlusion ships notes perfRun bench layer | 1 | 287 |
| B3 | true | layer | same | 1 | 204 |
| A4 | false | twin | occlusion ships notes perfRun bench layer | 1 | 254 |

layer.js first appears in B2 (its load includes fetching the file). A4 ran the twin although layer.js was still loaded:
the module stays for the page's life and the switch is read only as a story starts. The probe was right in every arm.

**Frames** (ms; GPU and CPU are the adb helper's vrapi row for the step).

| arm | seg | frames | mean | p50 | p95 | p99 | longest | missed | longest stall | js ms/frame | GPU / CPU | fps (vrapi) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A1 | story | 2399 | 8.37 | 8.37 | 9.22 | 10.18 | 17.30 | 10 | 17.3 | 1.53 | 45% / 38% | 120.0 |
| A1 | rays | 1795 | 8.36 | 8.38 | 9.12 | 9.83 | 15.62 | 4 | 41.8 | 1.44 | 45% / 37% | 120.6 |
| B2 | story | 2395 | 8.38 | 8.36 | 9.22 | 10.47 | 16.80 | 14 | 26.6 | 1.61 | 45% / 37% | 119.6 |
| B2 | rays | 1797 | 8.35 | 8.36 | 9.07 | 9.66 | 15.02 | 2 | 29.7 | 1.48 | 45% / 36% | 120.5 |
| B3 | story | 2394 | 8.39 | 8.36 | 9.23 | 10.43 | 19.19 | 16 | 54.0 | 1.59 | 45% / 36% | 119.7 |
| B3 | rays | 1796 | 8.35 | 8.34 | 9.13 | 9.51 | 32.76 | 5 | 45.8 | 1.46 | 45% / 36% | 120.2 |
| A4 | story | 2396 | 8.38 | 8.36 | 9.25 | 10.29 | 17.17 | 13 | 17.2 | 1.57 | 45% / 37% | 119.8 |
| A4 | rays | 1797 | 8.35 | 8.36 | 9.13 | 9.56 | 18.11 | 3 | 30.7 | 1.45 | 45% / 37% | 120.1 |

The longest stall is a different measure from the longest frame and the two disagree both ways (A1 rays: 41.8 ms stall,
15.6 ms longest frame; B3 story: 54 ms stall, 19.2 ms longest frame). Single hitches occur in A and in B and are not read
as a layer effect. A 32.8 ms frame appears only in B3 rays (A4's longest is 18.1), a single late frame; no arm is free of
stalls. Pretend-ray hovers: 857 (A1), 858 (B2), 853 (B3), 857 (A4); 0 presses. Battery 42 C in every row.

**A against B** (medians of each kind's two segments) beside the spread inside each kind.

| seg | quantity | A (A1 / A4) | B (B2 / B3) | B minus A | spread in A | spread in B |
|---|---|---|---|---|---|---|
| story | mean | 8.37 / 8.38 | 8.38 / 8.39 | +0.01 | 0.01 | 0.01 |
| story | p50 | 8.37 / 8.36 | 8.36 / 8.36 | -0.00 | 0.01 | 0.00 |
| story | p95 | 9.22 / 9.25 | 9.22 / 9.23 | -0.01 | 0.03 | 0.01 |
| story | missed | 10 / 13 | 14 / 16 | +3.5 (11.5 to 15) | 3 | 2 |
| story | js ms/frame | 1.53 / 1.57 | 1.61 / 1.59 | +0.05 (1.55 to 1.60) | 0.04 | 0.02 |
| story | GPU | 45 / 45 | 45 / 45 | 0 points | | |
| rays | mean | 8.36 / 8.35 | 8.35 / 8.35 | -0.01 | 0.01 | 0.00 |
| rays | p50 | 8.38 / 8.36 | 8.36 / 8.34 | -0.02 | 0.02 | 0.02 |
| rays | p95 | 9.12 / 9.13 | 9.07 / 9.13 | -0.02 (9.125 to 9.10) | 0.01 | 0.06 |
| rays | missed | 4 / 3 | 2 / 5 | -0.5 | 1 | 3 |
| rays | js ms/frame | 1.44 / 1.45 | 1.48 / 1.46 | +0.02 | 0.01 | 0.02 |
| rays | GPU | 45 / 45 | 45 / 45 | 0 points | | |

- Mean, p50, p95 and GPU: every A-to-B difference is at most 0.02 ms and 0 GPU points. That is inside the spread between
  the two arms of the same kind (p95 up to 0.06 ms), so none of it is called real.
- Script time is the one quantity that does not sit cleanly inside the noise. B is above A in both segments, and in the
  story segment both B arms (1.59, 1.61) sit above both A arms (1.53, 1.57). The mean gap is about 0.05 ms a frame (about
  3%); the smallest gap between an A and a B arm is 0.02 ms. In rays the gap is 0.02 ms and the arms touch (B 1.46 against
  A 1.45). With two arms a kind a clean split like this happens by chance 1 time in 6 (one-sided), so it is not a proven
  cost. It is a possible cost of up to about 0.05 ms of script a frame, and it does not show in frame time, missed frames
  beyond noise, or GPU.
- Missed frames, story: B 14 and 16, A 10 and 13. The difference (+3.5 on 11.5) is about one standard error of counts this
  size (about 3.6). In rays the misses are alike (A 4 and 3, B 2 and 5).
- Drift. Order A B B A. Story means 8.37, 8.38, 8.39, 8.38; rays means 8.36, 8.35, 8.35, 8.35: no monotone drift, and a
  straight-line drift would cancel. The visible pattern is a hump: story js 1.53, 1.61, 1.59, 1.57; story missed 10, 14,
  16, 13; rays js 1.44, 1.48, 1.46, 1.45. The two middle arms are the B arms, so a curved drift (warming then cooling) and a
  small layer cost look the same here, and A B B A cannot tell them apart.

**Pictures.** Picture 1 (A1) and picture 2 (B2) show the same scene: the "Six handshakes" panel tilted at left (Network tab,
"None" rewiring, "Tilted" view; handshakes 2.0, at most 15, friends' friends 50%, shortcuts 0, A to B 15), at right the
ring of 60 beads, the cyan marker, the pretend ray, the light blob and the orange plate. A pixel comparison (difference
over 40 grey levels) found 0 differing pixels in the panel region and 784 in the ring region (about 1.6%, all inside the
ring and its beads: the sweep's different ray position and bead highlights). Nothing is missing from either.

**Verdict by the plan's rule.** Story: SAME. Rays: SAME. p50 within 0.1 ms (0.00 and 0.02), p95 within 0.3 ms (0.01 and
0.02), GPU within 5 points (0), probe right in every arm, no failed step, no picture differs. Missed frames in the story
segment are borderline: B's median is 15 and A's 11.5, a difference of 3.5. That passes "a quarter" of B's 15 (3.75), which
is how `rd.mjs` reads the rule; it fails "a quarter" of A's 11.5 (2.9) and "within 2". Read as one standard error it is
SAME. Under the strictest reading the story segment would be OPEN and the plan would allow one second job; none was
queued, as one re-run would not settle a difference of 3.5 in counts of that size.

**The sentence this supports.** In one 47-step job on the Quest 3 (networks-v275, 120 Hz, nobody wearing it), the layered
body of the example story (hello) and its pasted twin gave the same frame time (means 8.35 to 8.39 ms, p50 and p95 within
0.02 ms between the two, 45% GPU-busy in all, no failed step, same picture) in a 20 s story stretch and a 15 s pretend-ray
stretch; the layered body used about 0.05 ms more script a frame in the story stretch and had a few more missed frames
there (14 and 16 against 10 and 13), neither proven to be real.

**Every story on v275** (`run dev`: page part `20261204-125346-zpjq`, cdk5, 4 steps; `20261204-125347-0qb0`, 199 steps;
`20261204-125348-kvrd`, 27 steps; all ok, none failed, about 22 minutes). The v274 columns are the five update jobs of
11:37 UTC on the earlier release (`tbiy`, `2eit`, `3pye`, `xohr`, `e2cj`; 40 to 45 steps each, all ok), run about an hour
before the A/B, not in this session. Mean ms / missed frames; "ch 2" a chapter-2 stretch after 2 s, "into" 4 s before
chapter 2 played into it.

| story | v275 ch 2 | v275 into | v274 ch 2 | v274 into |
|---|---|---|---|---|
| airports | 8.36 / 2 | 8.39 / 9 | 8.42 / 12 | 8.36 / 4 |
| lbi | 8.39 / 8 | 8.42 / 13 | 8.45 / 14 | 8.41 / 11 |
| nmd | 8.35 / 3 | 8.41 / 11 | 8.35 / 3 | 8.39 / 8 |
| endo | 8.41 / 11 | 8.39 / 8 | 8.42 / 12 | 8.37 / 6 |
| pet | 8.33 / 0 | 8.38 / 6 | 8.34 / 0 | 8.38 / 8 |
| micro | 8.38 / 6 | 8.39 / 8 | 8.35 / 2 | 8.36 / 4 |
| ovary | 8.40 / 11 | 8.37 / 5 | 8.40 / 11 | 8.37 / 5 |
| qubits | 8.35 / 2 | 8.41 / 12 | 8.36 / 3 | 8.41 / 11 |
| mutation | 8.40 / 10 | 8.41 / 11 | 8.43 / 12 | 8.37 / 5 |
| topo | 8.39 / 10 | 8.39 / 8 | 8.37 / 7 | 8.42 / 13 |
| pass | 8.36 / 3 | 8.38 / 6 | 8.38 / 6 | 8.37 / 5 |
| soil | 8.40 / 11 | 8.41 / 10 | 8.37 / 5 | 8.39 / 8 |
| cdk5 | 8.40 / 10 | 8.40 / 9 | 8.40 / 10 | 8.39 / 7 |
| exposome | 8.37 / 5 | 8.41 / 11 | 8.36 / 4 | 8.39 / 9 |
| proteins | 8.35 / 2 | 8.37 / 5 | 8.33 / 0 | 8.41 / 11 |
| spatial | 8.40 / 11 | 8.39 / 8 | 8.44 / 17 | 8.45 / 16 |
| ppicell | 8.37 / 7 | 8.42 / 14 | 8.35 / 2 | 8.43 / 13 |
| flock | 8.38 / 6 | 8.36 / 4 | 8.35 / 2 | 8.39 / 8 |
| robots | 8.40 / 12 | 8.43 / 13 | 8.37 / 5 | 8.44 / 18 |
| tutorial | 8.39 / 8 | 8.42 / 12 | 8.39 / 7 | 8.38 / 7 |

Also on v275 (`kvrd`): crowds chapter 1 8.41 / 17 missed (js 1.33); the studio's bliss-xp example 8.45 / 21 missed (js
3.20). The airports occlusion-on stretch was 8.39 / 4 on v275 (8.40 / 5 on v274). Frame means sit at the refresh, 8.33 to
8.43 on v275 (20 stories; 8.45 with the studio example) and 8.33 to 8.45 on v274. GPU-busy was 41 to 79% by story (endo
79%, soil 76%, ppicell 76%, nmd 67%; every other story 41 to 70%) with CPU 35 to 39%. A mean near the refresh says only
that frames were on time; headroom is in the GPU row. The change between v274 and v275 is at most 0.06 ms in a stretch
mean (airports ch 2, lbi ch 2, spatial "into"). Missed counts differ by up to 10 between the two runs of the same unchanged
story (airports ch 2: 12 to 2; spatial ch 2: 17 to 11; robots ch 2: 5 to 12): the noisy figure, with no story-wide trend.
Script ms was lower on v275 in 24 of 40 stretch pairs and within 0.1 ms in all but the first lbi, airports and endo
values (read from the table, not totalled further). The runs covered the 20 ordered stories, crowds and the studio's
bliss-xp example; cellstress, dive, hello and zoom were not played by either run.

**The release note.** `whatsnew.json` (v275, `untested`) says the layered example "has not run on the Quest yet" and that the
frame-time comparison is "planned". This job has now run it there, nobody wearing the headset, so that sentence is out of
date. The line "Nobody has worn the headset with the switch on" still holds. The note was not edited.

**What stays open.** Whether the 0.05 ms a frame of extra script in B is a cost or a mid-job hump (it would need an order
such as A B A B B A, more arms, or the same job again; one more job alone could not settle it, and it does not reach frame
time or GPU). Missed frames in the story segment (+3.5, borderline, about one standard error).

**What this job could show:** about 0.03 ms in mean frame time, 0.05 ms in p50, 0.1 ms in p95, 5 points of GPU-busy (whole
points), and about 8 or more missed frames in 20 s; script time down to about 0.05 ms a frame, only as a hint. A frame mean
cannot go below the refresh (8.33 ms), so at 45% GPU a small cost shows only in script time and misses.

**Not measured**: a worn headset (real controllers, pointing, grabbing, placing, the sticks, comfort, sound; the rays were a
pretend sweep with 0 presses); a shared room; a whole-story run in layer mode; the first seconds after a story starts (every
measure begins 10 s after the open); the load itself beyond one open per arm (204 to 287 ms); anything under 0.1 ms in p95;
more than two arms of each kind; the other 25 stories (they do not load layer.js). How anything sounds: unheard.

## 13. The pilot on the Quest, 4 December 2026: airports put together by the shell (v276)

One Quest 3 (`qt3r5nuh`) in bench mode on the test site, release networks-v276 (`dev`, commit 905fd0b8), 120 Hz,
nobody wearing it. v276 is the pilot of "the engine in the shell": the shell keeps every shared engine part in
`engine.js` (`HOST.engine`, api 1) and puts the airports story together each time it opens (`HOST.loadLate`: the
story's own text is fetched, the parts are put in, the program runs from a Blob address). The other stories are still
built ahead with the parts pasted in. After the push the headset reloaded itself onto v276 and posted its automatic
every-story plan. The page part (`20261204-153328-l8kg`) and part 1 of 6 (`20261204-153328-oux5`, 44 steps) ran; parts
2 to 6 were cancelled so the pilot's own job could run (`153328-39pa`, `153329-xm3u`, `153329-kzat`, `153329-8kvb`,
`153330-858s`).

**What was run.** The pilot job `20261204-153408-uq1k`: 20 steps, all ok, `errs` 0, queued 15:34:08, taken 225 s later
(after part 1), ended after 108 s. Its steps: a probe, three openings of airports each after another story (tutorial,
tutorial, lbi), a 20 s story stretch (after chapter 1 plays, 10 s after the first opening), explore with 15 s of
pretend rays and one picture, a 10 s stretch 4 s after the third opening, and probes. Then the every-story run sent
from the cloud (`node tools/bench/bench.mjs run dev`): page part `20261204-153959-de5l` (cdk5, 4 steps),
`20261204-153959-r2z1` (199 steps), `20261204-154000-5gxa` (27 steps). All three ended done, every step ok, `errs` 0
in every stretch, about 23 minutes together. The comparison is the same run on v275 (part 12: `125346-zpjq`,
`125347-0qb0`, `125348-kvrd`, read here from `d0`, `d1`, `d2`), about three hours earlier on the same headset. Between
them airports' package fingerprint changed (84c412c8 to 74b1ee51: the story now says it takes the engine); the other
stories' fingerprints are the same.

**The probe.** The script step reads `HOST.engine` and the list of loaded shell modules.

| probe | story open | engine api | modules loaded | pk |
|---|---|---|---|---|
| headset's own part 1, report at its start (cdk5 open, before airports opened in that job) | cdk5 | not asked | occlusion ships notes perfRun bench | - |
| pilot, "before" (step 0) | endo | 1 | occlusion ships notes perfRun bench engine | 1 |
| pilot, after the first opening (step 3) | airports | 1 | same | 1 |
| pilot, end (step 19) | airports | 1 | same | 1 |
| every-story run, report at its start (page part: airports, left open by the pilot) | airports | not asked | same, with engine | - |
| every-story run, report at the start of its part 1 of 2 (`r2z1`) | cdk5 | not asked | same, with engine | - |

So the first probe was taken with endo open, and `engine` was already in the list then: the probe does not show that
`engine.js` is fetched only as airports opens. What the two readings do show: at the start of part 1 (cdk5 open,
nothing put together yet in that job) the list had no `engine`; part 1 opened airports first and then the other
stories, and every later reading has it. That fits "loaded when airports opens", but the opening of airports and the
other stories after it cannot be told apart from these readings. The release id in every probe is d87b1921e6f84ba9
(v276's shell).

**Airports' openings** (ms; "after" is the story that was open before).

| opening | load ms | build ms |
|---|---|---|
| v274, first opening after a package change (from the earlier notes, not read again here) | 1131 | not in the notes |
| v275, every-story run (`d1`; first opening of that run, after the cdk5 page part) | 521 | 324 |
| v276, headset's own part 1, the first opening after the update (`oux5`, step 1) | 740 | 358 |
| v276, pilot opening 1 (after tutorial) | 567 | 290 |
| v276, pilot opening 2 (after tutorial) | 468 | 261 |
| v276, pilot opening 3 (after lbi) | 420 | 256 |
| v276, every-story run (`r2z1`, step 1, after the cdk5 page part) | 495 | 245 |

The adb helper's fps for the opening steps: 97.5 (lowest second 75) at the pilot's first opening, 106.5 at the second,
119 at the third; the lbi opening between them 64.7 (lowest 10), lbi's own build being 2126 ms. The pilot's tutorial
openings were 380 and 220 ms load.

**Frames** (ms; GPU and CPU are the adb helper's vrapi row for the step; draw calls and triangles a frame in the story's
view, both eyes). Airports only, v276 against v275 beside the pilot.

| run | seg | frames | mean | p50 | p95 | p99 | longest | missed | longest stall | js ms/frame | GPU / CPU | fps (vrapi) | calls | tris |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v276 pilot | story, 20 s | 2393 | 8.38 | 8.37 | 9.07 | 9.90 | 46.08 | 14 | 46.1 | 1.17 | 48% / 35% | 119.7 | 11 | 44k |
| v276 pilot | rays, 15 s | 1799 | 8.34 | 8.35 | 9.38 | 10.14 | 17.13 | 1 | 17.1 | 1.11 | 89% / 38% | 120.4 | 12.7 | 44k |
| v276 pilot | story, 10 s after the 3rd opening | 1189 | 8.44 | 8.36 | 9.19 | 10.95 | 46.66 | 17 | 56.4 | 1.19 | 47% / 36% | 119.8 | 11 | 44k |
| v276 every-story | chapter 2 | 1198 | 8.36 | 8.36 | 9.01 | 9.75 | 22.79 | 5 | 22.8 | 1.12 | 47% / 34% | 120.0 | 11 | 44k |
| v276 every-story | into chapter 2 | 1200 | 8.35 | 8.38 | 9.05 | 9.76 | 16.25 | 2 | 16.3 | 1.13 | 48% / 33% | 120.3 | 11 | 44k |
| v276 every-story | rays, 10 s | 1200 | 8.33 | 8.35 | 9.17 | 9.52 | 10.55 | 0 | 0.0 | 1.18 | 85% / 35% | 120.4 | 12.7 | 44k |
| v275 every-story | chapter 2 | 1198 | 8.36 | 8.35 | 9.08 | 10.08 | 20.09 | 2 | 20.1 | 1.10 | 48% / 36% | 119.8 | 11 | 44k |
| v275 every-story | into chapter 2 | 1196 | 8.39 | 8.35 | 9.23 | 10.73 | 19.08 | 9 | 33.2 | 1.09 | 48% / 36% | 120.0 | 11 | 44k |
| v275 every-story | rays, 10 s | 1198 | 8.35 | 8.36 | 9.26 | 9.95 | 16.82 | 2 | 16.8 | 1.08 | 85% / 34% | 120.3 | 12.7 | 44k |
| v276 part 1 | chapter 2 | 1200 | 8.36 | 8.38 | 9.10 | 9.91 | 17.24 | 2 | 17.2 | 1.15 | 47% / 37% | 120.3 | 11 | 44k |
| v276 part 1 | into chapter 2 | 1199 | 8.36 | 8.37 | 9.04 | 9.59 | 16.63 | 4 | 16.6 | 1.14 | 47% / 35% | 120.3 | 11 | 44k |
| v276 part 1 | rays, 10 s | 1198 | 8.35 | 8.36 | 9.32 | 9.83 | 16.65 | 2 | 16.7 | 1.21 | 84% / 37% | 120.2 | 12.7 | 44k |

The draw load is the same in every row (11 calls, 44k triangles in the story; 12.7 calls in rays). The pretend rays
gave 852 hovers and 0 presses in the pilot. Temperature 41 C all through the pilot, battery 100 per cent on the
charger (not charging). Over the whole pilot job the headset's own figure was 116.1 fps; the low rows are the openings
above. Two stretches of the pilot hold one 46 ms frame each (the first story stretch and the one after the third
opening; stalls 46.1 and 56.4 ms). None of the airports stretches in the every-story runs has one (longest 22.8 ms on
v276, 20.1 ms on v275, one 33.2 ms stall on v275; the fourth plan stretch, occlusion on, 16.8 and 17.6 ms). Whether
that is the pilot's way of opening, a seek, or chance in two stretches is not known; part 12 saw a 54 ms stall in one
layer arm and 42 ms in the twin.

**Every story, v276 against v275** (`run dev`, the same plan both times: for each story a chapter-2 stretch after 2 s
and a stretch 4 s before chapter 2 played into it; crowds chapter 1; the studio's bliss-xp example). Mean ms / p95 ms
are the average of the story's two stretches (one stretch for crowds and the studio); missed frames are listed a
stretch (chapter 2, then "into"); load is the story's opening in the run, ms; js is script ms a frame, averaged the
same way. The 22 rows are every story the run plays: the 20 ordered stories, crowds and the studio example
(cellstress, dive, hello and zoom were not played by either run).

| story | v275 mean / p95 | v276 mean / p95 | missed v275 | missed v276 | load v275 → v276 | js v275 → v276 |
|---|---|---|---|---|---|---|
| airports | 8.38 / 9.16 | 8.36 / 9.03 | 2, 9 | 5, 2 | 521 → 495 | 1.10 → 1.13 |
| lbi | 8.41 / 9.41 | 8.39 / 9.45 | 8, 13 | 8, 12 | 2291 → 1913 | 2.19 → 2.55 |
| nmd | 8.38 / 9.23 | 8.41 / 9.25 | 3, 11 | 11, 9 | 1962 → 1179 | 1.93 → 1.99 |
| endo | 8.40 / 9.46 | 8.41 / 9.45 | 11, 8 | 15, 8 | 2610 → 1673 | 2.11 → 2.16 |
| pet | 8.36 / 9.04 | 8.39 / 9.02 | 0, 6 | 5, 8 | 2129 → 1780 | 1.27 → 1.29 |
| micro | 8.39 / 9.14 | 8.38 / 9.06 | 6, 8 | 3, 12 | 2238 → 1788 | 1.27 → 1.27 |
| ovary | 8.38 / 9.19 | 8.42 / 9.20 | 11, 5 | 10, 16 | 1500 → 1245 | 1.31 → 1.36 |
| qubits | 8.38 / 9.10 | 8.39 / 9.02 | 2, 12 | 6, 12 | 620 → 521 | 1.40 → 1.51 |
| mutation | 8.41 / 9.29 | 8.41 / 9.22 | 10, 11 | 9, 11 | 645 → 501 | 1.55 → 1.58 |
| topo | 8.39 / 9.14 | 8.38 / 9.09 | 10, 8 | 7, 10 | 1240 → 974 | 1.44 → 1.46 |
| pass | 8.37 / 9.50 | 8.38 / 9.43 | 3, 6 | 2, 7 | 1523 → 1072 | 1.58 → 1.62 |
| soil | 8.41 / 9.24 | 8.40 / 9.39 | 11, 10 | 4, 15 | 1328 → 885 | 1.65 → 1.74 |
| cdk5 | 8.40 / 9.36 | 8.43 / 9.26 | 10, 9 | 10, 17 | 495 → 527 | 1.50 → 1.56 |
| exposome | 8.39 / 9.20 | 8.38 / 9.13 | 5, 11 | 8, 4 | 2345 → 1999 | 1.39 → 1.42 |
| proteins | 8.36 / 9.05 | 8.36 / 9.02 | 2, 5 | 1, 6 | 463 → 312 | 1.13 → 1.14 |
| spatial | 8.39 / 9.15 | 8.39 / 9.20 | 11, 8 | 6, 9 | 441 → 456 | 1.56 → 1.60 |
| ppicell | 8.39 / 9.30 | 8.38 / 9.30 | 7, 14 | 3, 14 | 2803 → 2686 | 1.69 → 1.79 |
| flock | 8.37 / 9.35 | 8.37 / 9.18 | 6, 4 | 1, 9 | 540 → 462 | 1.26 → 1.31 |
| robots | 8.41 / 9.39 | 8.41 / 9.31 | 12, 13 | 8, 15 | 951 → 498 | 1.48 → 1.52 |
| tutorial | 8.41 / 9.22 | 8.38 / 9.22 | 8, 12 | 5, 11 | 285 → 272 | 1.75 → 1.75 |
| crowds | 8.41 / 9.76 | 8.41 / 9.07 | 17 | 11 | 435 → 424 | 1.33 → 1.34 |
| studio | 8.45 / 9.71 | 8.36 / 9.12 | 21 | 6 | 984 → 378 | 3.20 → 3.25 |

The rays stretch of every story is in the run too (22 stretches on each release, exposome twice): the mean differs by
+0.006 ms on average and the p95 by -0.01 ms. One stretch stands out: ppicell, v276 8.49 ms mean, p95 10.21, 22
missed, against 8.36, 9.44 and 4 on v275 (p50 8.37 on v275 and 8.36 on v276, so a run of late frames rather than a
slower story).

**The spread.** Two stretches of the same story in the same run differ in their mean by a median of 0.04 ms (largest
0.08) on v276 and 0.03 ms (largest 0.06) on v275; in p95 by 0.11 ms (largest 0.35) and 0.07 ms (largest 0.42); in
missed frames by 6 (largest 11) and 3 (largest 10). Against that, v276 minus v275 over the 22 stories: mean -0.002 ms
on average (spread 0.025; every story between -0.03 and +0.04 except the studio example, -0.09, where v275 had 21
missed frames); p95 -0.09 ms on average (lower on v276 in 15 of 22; -0.04 without crowds, -0.69, and the studio,
-0.59; soil +0.16 the largest rise, flock -0.17 and airports -0.13 the largest falls besides those two); missed frames
-0.7 on average (spread 4, from -15 for the studio to +5 for ovary). Means are inside the spread except the studio
example (-0.09, beyond the largest 0.08; one stretch each, and it is lower on v276); p95 and missed are inside it
story by story except crowds and the studio (p95 -0.69 and -0.59, beyond the largest 0.42; the studio -15 missed,
beyond 11), also single stretches that are lower on v276. The whole column is a little lower on v276. No step failed
in either run: 0 of 230 steps on v276 and 0 of 230 on v275 with ok false, no job not done, `errs` 0 in all 67 measured
stretches of each (the plan's stretches, the rays ones and the extra occlusion and studio ones). Stories that moved
most in any column: ppicell's rays (above); lbi's script time, 2.19 to 2.55 ms a frame (+0.36; the three stretches
2.35, 2.02, 1.87 on v275 and 2.75, 2.36, 2.25 on v276), with its mean 8.41 to 8.39 and its GPU rows (48%, 54% and 46%)
the same on both.

**Airports against the others.** Airports in the same run: mean 8.38 to 8.36, p95 9.16 to 9.03, missed 2 and 9 to 5
and 2, rays mean 8.35 to 8.33 and missed 2 to 0, script 1.10 to 1.13 ms (the two stretches; rays 1.08 to 1.18), GPU
48% on both, 85% in rays on both: every difference is inside the spread above. Loading: the other stories' load fell
in 19 of 21 (the median story took 0.83 of v275's time; spatial and cdk5 rose by 15 and 32 ms) and their build in 17
of 20 (median 0.77). Airports' load was 0.95 of v275's (521 to 495 ms) and its build 0.76 (324 to 245 ms). So
airports' build fell as much as a typical story's and its load less. The whole run was faster to open than v275's, so
a move of airports' load alone is not the engine's doing, and the numbers do not separate any effect of putting
airports together when it opens from that general shift (its cause is not known: the runs differ in time of day and in
what the headset had cached). Script time rose a little everywhere: higher on v276 in 21 of 22 stories, +0.06 ms a
frame on average (airports +0.03, studio +0.05, lbi +0.36). That is not airports' alone, so it is not read as the
pilot's cost on its face; it does not show in frame time or GPU. Its cause is not found.

**What this says**

- Airports' frame time on v276 is the one it had on v275: stretch means 8.34 to 8.44 ms in the pilot and 8.33 to 8.36
  in the every-story run (v275 8.35 to 8.39), p95 9.01 to 9.38 against 9.08 to 9.26, GPU-busy 47 to 48% in story and
  84 to 89% in rays on both, the same 44k triangles and 11 calls. The 22-story comparison has no step failing and no
  difference in mean beyond the spread except the studio example, lower on v276 (-0.09).
- The openings measured were no slower: airports loaded in 420 to 740 ms on v276 (the slowest the first opening after
  the update, 740) against 521 ms on v275 in the same run position, and its build was 245 against 324 ms. Later
  openings in a page were faster than the first (567, 468, 420 ms in the pilot). Because every other story's load also
  fell, this is "no slower in these openings", not "faster".
- Script time is up about 0.06 ms a frame in nearly every story and 0.36 ms in lbi; airports +0.03. Not a pilot effect
  on its face (the other stories are not put together this way), not visible in frame time, a thing to watch in the
  next run.
- Two of the pilot's three airports stretches hold one 46 ms frame; the airports stretches of the every-story runs
  (three on each release) do not (longest 22.8 ms). One frame each, cause unknown.
- One run cannot show a difference smaller than the spread (0.04 ms in a mean, 0.1 ms in a p95, about 6 missed frames
  in 10 s), a slower opening that happens only some of the time, or anything that depends on a worn headset.

**Not shown**

- A worn headset: real controllers, pointing, grabbing, the sticks, comfort, sound (the rays were a pretend sweep with
  0 presses; the voices and sounds are unheard).
- The first opening on an installed copy of the app (the headset ran the site as a page); the first opening measured is
  the one after the update's reload, 740 ms, once.
- An opening with the cache cold beyond that one first opening: the pilot never emptied the cache and opened airports
  three times, on a page that had already loaded other stories.
- A script that runs from a Blob address gets no compiled-code cache from the browser, so a slower second opening would
  show first on a larger story than airports. Not measured: only airports is put together this way, and its second and
  third openings (468 and 420 ms) were faster than the first.
- The first seconds after a story starts (every stretch begins 4 to 10 s after an opening), and a shared room.
- When `engine.js` is fetched: the first probe already had it with endo open (see the probe).

## 14. v277 on the Quest, 4 December 2026: three stories state their zoom limits and hear the session

One Quest 3 (`qt3r5nuh`) in bench mode on the test site, release networks-v277 (`dev`, commit 2b4ce8a1), 120 Hz,
nobody wearing it. v277 is the second step of the pilot "the engine in the shell". The shared headset parts now read
what a story states (`XR_NEAREST` and `XR_FARTHEST`: the nearest and farthest the scene's middle comes, for the
thumbstick, the footer's Zoom and the placing; `XR_DRAG_LAT`: the scene turns like a globe) and tell a story what it
hears (`xrOn('enter', fn)` and `xrOn('end', fn)`: a headset session began, ended). Airports, network medicine
(`proteins`) and the spatial interactome (`spatial`) lost their own copies of that code and now state 1.9 and 6, the
flag, and two listeners (enter: the highlighted routes' tubes 1.4 times as thick; end: back to 1). The one change a
user should see: the panel's Zoom buttons step by the distance from the scene's middle (times 1.3 or 1/1.3), as the
thumbstick does, where they stepped by the height above the surface. The v275 layer experiment was taken out, and
every story was rebuilt.

**What was run.** After the push the headset reloaded itself onto v277 and posted its automatic every-story plan. All
six parts were cancelled so the check could run first: part 1 (`20261204-162707-s02g`) was running and ended cancelled
after 7 steps, none failed; the other five (`162709-n471`, `162709-meub`, `162709-7ftx`, `162708-wdd7`, `162708-n1zj`)
were queued and never ran. The first send of the check was refused by the relay (a label over 80 characters, the
sender's mistake; nothing ran). Sent again with a shorter label it ran as `20261204-162805-5543`: 41 steps, done,
every step ok, 0 errors in its four measured stretches, taken 0.2 s after it was asked, ended after 201.7 s. Then the
every-story run from the cloud (`node tools/bench/bench.mjs run dev`): `20261204-163236-azhu` (page part, 4 steps),
`20261204-163237-h5cr` (199 steps) and `20261204-163237-aw54` (27 steps). All three done, every step ok, 0 errors in
all 65 measured stretches. Failed steps in any job: none (0 of 41 and 0 of 230; 0 of the 7 of the cancelled part). The
comparison is the same run on v276 (part 13) and on v275 (part 12), read from the same files as part 13. The three
runs were on one headset at three different hours.

The check job's steps: a probe, open tutorial, then for airports, proteins and spatial: open (airports also: seek to
chapter 1, play, 2 s, a 20 s story stretch), explore, 8 s, a 15 s pretend-ray sweep measured, a script that reads the
state, a script that works the shared Zoom, a script that shows a path between two ends, 3 s and a picture. Then micro
and lbi, which state nothing: open, 5 s, the same state script. The headset was already in its AR session throughout,
so every story adopted a running session as it opened: the tubes at 1.4 below show that the `enter` listener ran in a
real session.

**The probe.** Step 0, with airports open: engine api 1; modules loaded `occlusion ships notes perfRun bench engine`;
`typeof HOST.layer` and `typeof HOST.layerFor` both `undefined` (the layer is gone); the shell's id `95347a02c14af545`
(v277's).

**What the three stories state, read in the real session.** Read after the story's explore mode had run 8 s and the
ray sweep, by a script that calls the shell's own functions.

| story | nearest (`xrMinD()`) | farthest (`XR_FARTHEST`) | drag flag | old names (`XR_MAX_D`, `XR_MIN_PLACE`) | listeners | session on | mode | tubes' scale | view's distance |
|---|---|---|---|---|---|---|---|---|---|
| airports | 1.9 | 6 | 1 | undefined, undefined | enter 1, end 1 | yes | explore | 1.4 | 3.15 |
| proteins | 1.9 | 6 | 1 | undefined, undefined | enter 1, end 1 | yes | explore | 1.4 | 4.27 |
| spatial | 1.9 | 6 | 1 | undefined, undefined | enter 1, end 1 | yes | explore | 1.4 | 4.39 |
| micro (states nothing) | 0.3 | not stated (0) | 0 | undefined, undefined | none | yes | story | not read | 3.6 |
| lbi (states nothing) | 0.9 | not stated (0) | 0 | undefined, undefined | none | yes | story | not read | 3.6 |

The three stories read the same stated numbers and the same listeners; the two that state nothing have no listener, no
drag flag and no farthest, and read the near value the shared code gives them (0.3 and 0.9, not 1.9). In none of the
five does an old name exist any more.

**The Zoom steps.** A script put the view's distance at a start value, called the shared `xrZoom` with a factor, and
read the distance it aimed at; then the view was put back. Expected: the start times the factor, held between 1.9 and
6.

| call | expected | airports | proteins | spatial |
|---|---|---|---|---|
| from 3, in (1/1.3) | 2.308 | 2.308 | 2.308 | 2.308 |
| from 2.5, out (1.3) | 3.25 | 3.25 | 3.25 | 3.25 |
| from 2.2, in (1/1.3) | 1.9 (1.692 held at the nearest) | 1.9 | 1.9 | 1.9 |
| from 5.5, out (1.3) | 6 (7.15 held at the farthest) | 6 | 6 | 6 |
| the view put back | the distance before (3.15, 4.27, 4.39) | 3.15 | 4.27 | 4.39 |

All twelve readings are as expected, to the last digit shown.

**The path and the tubes.** A path was shown between two ends in each story (airports: indices 0 and 86; proteins: 85
and 91; spatial: 0 and 104; the script names them by code or symbol). Each story then read: the path present (1), the
tubes' scale 1.4 and the tube mesh present (1). Same in all three. The picture of each was sent to the owner and is
not in the repository. Showing a path pulls airports' view back (its `runPath` flies to a wider view), so the globe is
smaller there than in v276's picture; the placed view was the same (scale 0.33 against 0.32, 1.25 m away).

**Frames.** The check job's stretches beside v276's pilot (ms; GPU and CPU are the adb helper's vrapi row for the
step; calls and triangles a frame in the story's view, both eyes), and v277's airports stretches in the every-story
run.

| run | seg | frames | mean | p50 | p95 | p99 | longest | missed | longest stall | js ms/frame | GPU / CPU | fps (vrapi) | calls | tris |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v277 check, airports | story, 20 s | 2393 | 8.38 | 8.36 | 9.08 | 10.18 | 41.59 | 16 | 41.6 | 1.19 | 48% / 35% | 119.7 | 11 | 44k |
| v277 check, airports | rays, 15 s | 1799 | 8.34 | 8.35 | 9.27 | 9.73 | 16.94 | 1 | 16.9 | 1.29 | 89% / 36% | 120.4 | 12.7 | 44k |
| v277 check, proteins | rays, 15 s | 1799 | 8.34 | 8.37 | 8.95 | 9.35 | 16.61 | 1 | 16.6 | 1.09 | 47% / 35% | 120.3 | 12.6 | 33k |
| v277 check, spatial | rays, 15 s | 1799 | 8.34 | 8.36 | 9.05 | 9.55 | 16.05 | 1 | 16.1 | 1.53 | 59% / 36% | 120.3 | 25.5 | 108k |
| v276 pilot, airports | story, 20 s | 2393 | 8.38 | 8.37 | 9.07 | 9.90 | 46.08 | 14 | 46.1 | 1.17 | 48% / 35% | 119.7 | 11 | 44k |
| v276 pilot, airports | rays, 15 s | 1799 | 8.34 | 8.35 | 9.38 | 10.14 | 17.13 | 1 | 17.1 | 1.11 | 89% / 38% | 120.4 | 12.7 | 44k |
| v277 every-story, airports | chapter 2 | 1195 | 8.39 | 8.36 | 9.04 | 10.22 | 44.67 | 9 | 44.7 | 1.13 | 47% / 34% | 119.5 | 10 | 44k |
| v277 every-story, airports | into chapter 2 | 1199 | 8.37 | 8.37 | 9.10 | 10.54 | 16.37 | 7 | 28.7 | 1.15 | 48% / 34% | 119.9 | 10 | 44k |
| v277 every-story, airports | rays, 10 s | 1198 | 8.35 | 8.38 | 9.22 | 9.67 | 16.10 | 2 | 16.1 | 1.19 | 85% / 36% | 120.3 | 12.7 | 44k |
| v276 every-story, airports | chapter 2 | 1198 | 8.36 | 8.36 | 9.01 | 9.75 | 22.79 | 5 | 22.8 | 1.12 | 47% / 34% | 120.0 | 11 | 44k |
| v276 every-story, airports | into chapter 2 | 1200 | 8.35 | 8.38 | 9.05 | 9.76 | 16.25 | 2 | 16.3 | 1.13 | 48% / 33% | 120.3 | 11 | 44k |
| v276 every-story, airports | rays, 10 s | 1200 | 8.33 | 8.35 | 9.17 | 9.52 | 10.55 | 0 | 0.0 | 1.18 | 85% / 35% | 120.4 | 12.7 | 44k |

The pretend rays gave 854 hovers and 0 presses in airports, 849 in proteins and 854 in spatial. Temperature 41 C all
through the check job, battery 100 per cent on the charger (not charging). Over the whole job the headset's own figure
was 116.7 fps; the low rows are the openings (below). Airports' check stretch against v276's pilot stretch (the same
steps: a seek to chapter 1, 2 s, 20 s): mean 8.38 and 8.38, p95 9.08 and 9.07, missed 16 and 14, script 1.19 and 1.17
ms, GPU 48% on both. Airports' rays: mean 8.34 on both, p95 9.27 and 9.38, script 1.29 against 1.11 ms (the same sweep
in the every-story run gave 1.19 on v277 and 1.18 on v276, so the 1.29 reads as that job's, not a rise).

Two things in the airports rows to say plainly. First, the 40 ms frame: the check job's story stretch, which starts 2
s after the seek, holds one frame of 41.6 ms (v276's pilot: 46.1 ms in that stretch and 46.7 in another), and the
every-story run's first airports stretch (chapter 2, 2 s after the opening) holds one of 44.7 ms; the other airports
stretches on v277 top out at 16.1 to 17.1 ms (one stall of 28.7 ms). So the late frame at the first stretch after an
opening or a seek is still there on v277, twice in six stretches (on v276 twice in seven, v275 none in four). Other
stories hold 30 to 61 ms frames in all three runs (stretches over 30 ms: v275 4, v276 5, v277 6 of 65), so it is not
only airports'. Second, the draw count: in the every-story run airports' two chapter stretches draw 10 calls and
44,207 triangles on v277, where both earlier releases drew 11 and 44,375 in the same stretches (and the occlusion
stretch 11 against 12); the check job's story stretch and the rays sweeps are 11 and 44,375 and 12.7 as before. One
call and 168 triangles less in a story stretch, cause not looked for.

**Openings** (ms; the check job's after tutorial, the every-story run's after the cdk5 page part).

| opening | load ms | build ms |
|---|---|---|
| airports, v277 check job | 514 | 286 |
| airports, v277 every-story run | 566 | 336 |
| airports, v276 every-story run | 495 | 245 |
| airports, v276 pilot's three | 567, 468, 420 | 290, 261, 256 |
| airports, v275 every-story run | 521 | 324 |
| proteins, v277 check job (v276 run: 312; v275: 463) | 267 | 92 |
| spatial, v277 check job (v276 run: 456; v275: 441) | 424 | 187 |
| micro, v277 check job | 1676 | 1373 |
| lbi, v277 check job | 2559 | 2271 |
| tutorial, v277 check job | 393 | 77 |

Airports opened in 514 and 566 ms on v277, inside the 420 to 740 ms that v276's openings showed. Over the 20 other
stories (not airports or the studio) the opening in the run was 1.00 times v276's at the median, quicker in 10 and
slower in 10: no shift. Airports' build went 245 to 336 ms between the two every-story runs; its two v277 openings
differ by 50 ms among themselves, v276's openings by 45 ms (245 to 290), so one opening each cannot call it.

**Every story, v277 against v276** (`run dev`, the same plan: for each story a chapter-2 stretch after 2 s and a
stretch 4 s before chapter 2 played into it; crowds chapter 1; the studio's bliss-xp example). Mean ms / p95 ms are
the average of the story's two stretches (one for crowds and the studio); missed frames are listed a stretch (chapter
2, then "into"); load is the story's opening in the run; js is script ms a frame, averaged the same way, for v275,
v276 and v277. The same 22 stories as part 13.

| story | v276 mean / p95 | v277 mean / p95 | v277 minus v276 | missed v276 | missed v277 | load v276 → v277 | js v275 → v276 → v277 |
|---|---|---|---|---|---|---|---|
| airports | 8.36 / 9.03 | 8.38 / 9.07 | +0.02 / +0.04 | 5, 2 | 9, 7 | 495 → 566 | 1.10 → 1.13 → 1.14 |
| lbi | 8.39 / 9.45 | 8.41 / 9.39 | +0.02 / -0.05 | 8, 12 | 10, 13 | 1913 → 1996 | 2.19 → 2.55 → 2.46 |
| nmd | 8.41 / 9.25 | 8.38 / 9.23 | -0.03 / -0.02 | 11, 9 | 4, 9 | 1179 → 1451 | 1.93 → 1.99 → 1.94 |
| endo | 8.41 / 9.45 | 8.41 / 9.46 | -0.00 / +0.01 | 15, 8 | 14, 9 | 1673 → 1923 | 2.11 → 2.16 → 2.02 |
| pet | 8.39 / 9.02 | 8.37 / 9.13 | -0.02 / +0.11 | 5, 8 | 0, 8 | 1780 → 1779 | 1.27 → 1.29 → 1.29 |
| micro | 8.38 / 9.06 | 8.37 / 9.10 | -0.02 / +0.04 | 3, 12 | 1, 7 | 1788 → 1702 | 1.27 → 1.27 → 1.25 |
| ovary | 8.42 / 9.20 | 8.40 / 9.15 | -0.02 / -0.05 | 10, 16 | 9, 9 | 1245 → 1241 | 1.31 → 1.36 → 1.32 |
| qubits | 8.39 / 9.02 | 8.38 / 9.02 | -0.02 / +0.00 | 6, 12 | 4, 8 | 521 → 513 | 1.40 → 1.51 → 1.40 |
| mutation | 8.41 / 9.22 | 8.39 / 9.22 | -0.02 / -0.00 | 9, 11 | 7, 9 | 501 → 465 | 1.55 → 1.58 → 1.56 |
| topo | 8.38 / 9.09 | 8.38 / 9.16 | -0.01 / +0.07 | 7, 10 | 5, 9 | 974 → 986 | 1.44 → 1.46 → 1.44 |
| pass | 8.38 / 9.43 | 8.37 / 9.39 | -0.00 / -0.04 | 2, 7 | 4, 7 | 1072 → 1100 | 1.58 → 1.62 → 1.56 |
| soil | 8.40 / 9.39 | 8.39 / 9.19 | -0.01 / -0.21 | 4, 15 | 5, 18 | 885 → 1003 | 1.65 → 1.74 → 1.70 |
| cdk5 | 8.43 / 9.26 | 8.39 / 9.23 | -0.03 / -0.03 | 10, 17 | 10, 9 | 527 → 517 | 1.50 → 1.56 → 1.56 |
| exposome | 8.38 / 9.13 | 8.39 / 9.23 | +0.02 / +0.10 | 8, 4 | 6, 12 | 1999 → 2009 | 1.39 → 1.42 → 1.39 |
| proteins | 8.36 / 9.02 | 8.36 / 9.00 | +0.00 / -0.01 | 1, 6 | 0, 7 | 312 → 295 | 1.13 → 1.14 → 1.13 |
| spatial | 8.39 / 9.20 | 8.38 / 9.22 | -0.01 / +0.03 | 6, 9 | 7, 6 | 456 → 449 | 1.56 → 1.60 → 1.60 |
| ppicell | 8.38 / 9.30 | 8.36 / 9.25 | -0.02 / -0.05 | 3, 14 | 4, 6 | 2686 → 2646 | 1.69 → 1.79 → 1.76 |
| flock | 8.37 / 9.18 | 8.36 / 9.23 | -0.01 / +0.06 | 1, 9 | 1, 6 | 462 → 424 | 1.26 → 1.31 → 1.27 |
| robots | 8.41 / 9.31 | 8.39 / 9.20 | -0.02 / -0.11 | 8, 15 | 10, 8 | 498 → 590 | 1.48 → 1.52 → 1.50 |
| tutorial | 8.38 / 9.22 | 8.40 / 9.23 | +0.02 / +0.01 | 5, 11 | 9, 11 | 272 → 281 | 1.75 → 1.75 → 1.77 |
| crowds | 8.41 / 9.07 | 8.40 / 9.16 | -0.01 / +0.09 | 11 | 11 | 424 → 503 | 1.33 → 1.34 → 1.30 |
| studio | 8.36 / 9.12 | 8.35 / 9.13 | -0.01 / +0.01 | 6 | 2 | 378 → 607 | 3.20 → 3.25 → 3.09 |

The rays stretch of every story is in the run too (22 stretches on each release): the mean differs by -0.004 ms on
average (v277 8.3505, v276 8.3541, v275 8.3482) and the p95 by 0.00 (9.157, 9.156, 9.165). One stretch stands out on
every release: ppicell's rays, v277 8.40 ms mean, p95 9.59, 12 missed, against 8.49, 10.21 and 22 on v276 and 8.36,
9.44 and 4 on v275. The late run is smaller than on v276 and not gone: 12 is inside the spread of 13 missed frames
between two stretches of one story, so it is not read as a fault of either release.

**The spread.** Two stretches of the same story in the same run differ in their mean by a median of 0.03 ms (largest
0.07) on v277 and 0.04 (largest 0.08) on v276; in p95 by 0.11 ms (largest 0.23) and 0.11 (largest 0.35); in missed
frames by 4 (largest 13) and 6 (largest 11); in script time by 0.05 ms (largest 0.36, lbi) and 0.04 (largest 0.39).
Against that, v277 minus v276 over the 22 stories: mean -0.008 ms on average (spread 0.015, every story between -0.03
and +0.025); p95 0.00 on average (spread 0.07; from -0.21, soil, to +0.11, pet; lower on v277 in 10 of 22); missed
frames -1.0 on average (spread 2.5, from -4 for ovary, cdk5 and the studio to +4.5 for airports). Every story is
inside the spread in every column: no story is worse than v276 beyond it. Airports: mean +0.02, p95 +0.04, missed 5
and 2 to 9 and 7 (+4.5, against a largest spread of 13), GPU 48% on both. The whole table is level with v276.

**Script time over three releases** (the last column of the table; script ms a frame, average of the story's
stretches). Averaged over the 22 stories: v275 1.593, v276 1.651, v277 1.611. v276 minus v275: +0.058 (higher in 21 of
22; lbi +0.37, without lbi +0.044). v277 minus v276: -0.040 (lower in 19 of 22, from -0.16 for the studio to +0.02;
without lbi -0.037). v277 minus v275: +0.018 (higher in 14 of 22, from -0.11 to +0.28 for lbi; without lbi +0.006).
The ray sweeps agree in direction: 1.590, 1.651 and 1.626 over 22 sweeps (v277 lower than v276 in 13 of 21 stories).
So the rise that part 13 found on v276 went mostly back on v277: about 0.7 of it in the story stretches (0.040 of
0.058 over the 22 stories; by the median change of the 21 without lbi, 0.6) and about 0.4 in the ray sweeps. It did not grow and it did not stay in full. It went back
in stories that state or hear nothing new (qubits 1.40, 1.51, 1.40; the studio 3.20, 3.25, 3.09; endo 2.11, 2.16,
2.02) as much as in the three that lost their copies (airports 1.10, 1.13, 1.14; proteins 1.13, 1.14, 1.13; spatial
1.56, 1.60, 1.60: no fall in those three). lbi: 2.19, 2.55, 2.46 (stretches 2.35 and 2.02, then 2.75 and 2.36, then
2.64 and 2.28). Per story the changes are of the size of the spread between two stretches (median 0.05 ms); the
average over 22 is what shows the pattern. No frame time or GPU column moved with it. Its cause is still not known.

**What this says**

- Every step of every job ran and was ok (0 of 41 and 0 of 230 failed, 0 errors in the 65 stretches of the run and in
  the 4 of the check job).
- The three stories state 1.9 and 6, the flag 1 and have two listeners each, in a real AR session; micro and lbi state
  nothing and have none; no old name is left in any of the five.
- The shared Zoom steps came out exactly as the rule says in the three stories: 3 to 2.308, 2.5 to 3.25, 2.2 held at 1.9,
  5.5 held at 6, and the view put back to where it was.
- A path shown in each story gave tubes at 1.4 times, so the `enter` listener ran in a real session. That the `end`
  listener puts them back to 1 was not tried here (the session never ended).
- Frame time is v276's: airports' check stretch 8.38 ms mean, p95 9.08, 16 missed against 8.38, 9.07 and 14 on v276's
  pilot; proteins and spatial rays 8.34 ms, 1 missed each, GPU 47% and 59%. In the 22-story run the mean is -0.008 ms
  against v276 and no story is outside the spread in mean, p95 or missed frames.
- Script time: the v276 rise (+0.058 ms) went about 0.7 back on v277 in the stories and about 0.4 in the rays; v277 is
  +0.018 above v275. Cause unknown; the three stories that changed show no fall of their own.
- The late frame of 40 ms or so at a first stretch is still there (41.6 and 44.7 ms in two of six airports stretches);
  other stories show such frames in every release. Cause unknown.
- Airports' chapter stretches in the every-story run draw one call and 168 triangles less than on v275 and v276; not
  explained.
- One run cannot show a difference smaller than the spread (0.03 ms in a mean, 0.1 ms in a p95, about 5 missed frames).

**Not shown**

- Nobody wore the headset: real controllers, pointing, grabbing, comfort and sound are untested (the rays were a pretend
  sweep with 0 presses; no sound was listened to).
- A real thumbstick moved to its stops, and a drag near a pole, were tried only in a pretend headset on a computer (the
  smoke block that states the numbers), not on the Quest. The Zoom steps here come from calling the shared function, not
  from pressing the panel's buttons.
- The Paths tab's ends carried from the page into the headset, and the tubes thin again on the page after leaving the
  session: the bench is always inside a session, so the `end` listener never ran.
- The pictures are the left eye, where the headset lies, with the path shown; they are not a view from a worn headset.
- A shared room, and an installed copy of the app (the headset ran the site as a page).

## Earlier in the same session

On v264 and v265 (in `docs/history/sessions/session-2026-12-02.md`): the three rebuilt stories hold the same frame time as before
(airports 8.39 ms, proteins 8.37 ms, spatial 8.40 ms over the whole story); Explore pressed in a tilted chapter of
airports turned the globe by 26.8 and 16.6 degrees on v264 and by 0 on v265; a pick flies to 2.6 above the surface;
*Take all stories* reads *All stories here*.

## The lobules: C1 taken (4 December 2026)

The owner took C1 ("take C1", 4 December 2026): the painted mitochondria of the lobule's floor fade in as a
mitochondrion's length grows from 2.5 to 4.5 px, not 1 to 3 (`packages/dive/src/sets/lobule.js` `dlobMito`; the bench
switch `dive.mitoin` now defaults to 2.5, and 1 gives the earlier look). C2 and C3 were not taken. Measured on the
overlay `6f2f3bf0` (deploy `5540ee34`, networks-v271), the Quest 3 lying still.

A/B, one round, ABBA, 6 s stretches, settle 3 s, A `dive.mitoin` 1 (the look before), B 2.5 (the new default); job
`20261204-070405-egyl`, the guard saw the overlay's fingerprint first. GPU busy ms is GPU % times mean ms.

| Recording s | A ms | B ms | B - A ms | SE ms | Missed a second A / B | GPU % A / B | GPU busy ms A / B |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 134 | 12.76 | 10.75 | **-2.01** | 0.06 | 43.5 / 4.8 | 98.0 / 98.3 | 12.5 / 10.6 |
| 136 | 12.52 | 10.47 | **-2.04** | 0.04 | 37.4 / 4.0 | 98.8 / 98.0 | 12.4 / 10.3 |
| 139 | 12.14 | 10.16 | **-1.98** | 0.02 | 26.3 / 2.7 | 98.4 / 98.0 | 11.9 / 10.0 |
| 141 | 12.02 | 12.04 | +0.03 | 0.04 | 23.9 / 24.6 | 98.7 / 98.8 | 11.9 / 11.9 |
| 145 | 12.16 | 12.13 | -0.03 | 0.02 | 27.3 / 26.8 | 98.4 / 98.9 | 12.0 / 12.0 |

- From s 141 the mitochondria are past the fade's start either way and painted as before: no cost changes there, as the
  pixels say (identical from s 144). s 139's 10.16 ms is the 10.16 ms of the option's job (`20261204-050631-gxyn`).

The whole story on the overlay, `bench.mjs whole dive`, against this morning's two runs of the savings alone (part 6):

| Run | Job | Mean ms | Missed a second | Longest ms | GPU % (the story's step) | Slowest 5 s slice | The lobules' slowest |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| after 1 (savings) | `20261204-052524-o0jp` | 9.64 | 9.57 | 33 | 92 | s 133, 12.51 ms | s 133, 12.51 ms |
| after 2 (savings) | `20261204-053005-585s` | 9.71 | 10.71 | 30 | 92 | s 207 (into the chromatin), 13.34 ms; then s 102, 13.18 | s 133, 12.62 ms |
| C1 | `20261204-070846-vzrb` | 9.53 | 7.55 | 43 | 92 | s 40 (the city), 12.44 ms | s 139, 12.33 ms |

- GPU % is VrApi's row for the step that plays the story; the job's "all" row, with the open, seek and picture steps,
  reads 91 in all three. Part 6's table names s 133 as run 585s's slowest slice: that is the lobules' slowest, not the
  whole story's (s 207, 13.34 ms).

By band, the 5 s slices wholly inside it (slices placed by the three runs' mean start; `docs/dive-look/bench/lob-build/bands-c1.js`):

| Band | Slices | Morning ms (two runs) | C1 ms | Change |
| --- | ---: | ---: | ---: | ---: |
| Earth | 3 | 8.36 | 8.34 | -0.01 |
| River | 1 | 8.43 | 8.50 | +0.07 |
| City | 2 | 11.05 | 11.13 | +0.07 |
| Park | 3 | 8.41 | 8.42 | +0.01 |
| Skin | 3 | 9.07 | 9.03 | -0.05 |
| Liver | 2 | 9.84 | 9.00 | -0.84 |
| **Lobules** | 2 | 12.44 | 11.36 | **-1.08** |
| Among the cells | 2 | 11.35 | 11.31 | -0.04 |
| Cell | 2 | 9.28 | 9.21 | -0.06 |
| Nucleus | 4 | 10.87 | 10.47 | -0.40 |
| Chromatin | 2 | 10.75 | 10.16 | -0.59 |
| Helix | 4 | 8.41 | 8.39 | -0.02 |

- The lobules: the slice from s 133 went from 12.51 and 12.62 to 10.48 ms; the slices from s 126 (12.23) and s 139 (12.33,
  most of it s 140 to 144, where nothing changes) did not move. The lobules' slowest slice is now s 139 at 12.33 ms. The
  verdict on C1 is the A/B's above (SE 0.02 to 0.06 ms); the band's row, two slices of one run, is only consistent with
  it (the bands where C1 changes nothing move by up to 0.84 ms between runs).
- The liver, the nucleus and the chromatin: C1 changes no pixel there (the harness: 0 pixels at s 102 to 133 and from
  s 144), so these are the run-to-run scatter already seen in part 6 (the liver's slice from s 108: 10.94 and 11.26 this
  morning, 9.51 now).
- The slowest slices of the whole story lie between 12.2 and 12.4 ms in this run: the city at s 40 (12.44; 12.18 and
  12.42 this morning), the skin into the liver at s 102 (12.40; 12.47 and 13.18 this morning), the lobules at s 139 and
  s 126. Only the lobules' s 133 slice is C1's doing: s 102 and s 207 (into the chromatin: 11.93 and 13.34 this morning,
  11.25 now) are slices where C1 changes no pixel, so their drop below 12.4 is scatter between runs.
- Not measured: a moving head; how the later fade looks to someone wearing the headset (the pictures are the harness's
  software graphics).
