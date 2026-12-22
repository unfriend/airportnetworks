# All the way in 3 (`dive3`): the contract its files keep

"All the way in" (`packages/dive`) told again: the same unbroken fall from the Earth to the double helix, the same clock,
recording, words, ruler, panel and page camera, with new models, light and, on a page, a camera's lens. dive itself is never
changed. Where a section says *as dive's*, `packages/dive/src/SPEC.md` holds the text under the same number.

- Built by `node packages/dive3/src/build.mjs` from `src/engine/e2..e7`, `src/sets/`, `src/stubs/` and the parts it takes from
  the engine (`//#use`) and two other stories (`REUSE`); then `node tools/packages/scan.mjs`. `main.js` is never edited.
- One owner a file. A scene builder replaces its set's file in `src/sets/` and adds its models in `src/models/`; its sources,
  licences, what is illustrative and what is missing go into `src/notes/<owner>.md`.

## 1. The one number: Z(t)

As dive's, to the digit: `diveZ`, `diveRate`, `diveTAt`, the bands, tilt and turn in `src/sets/dive.js` are its text. Story
time 0 to 232.5 s; the recording (its bytes too) runs 1.1 times as long, and the shell's clock shows the recording's. Test A compares
Z(t) with dive's own at 50 times and at every 10 ms.

## 2. The frame and the slab

The view unit is half the view's width: 370 px a unit at the focus on a page and in a headset. The root's origin is the focus, y up, x
east, z south; `diveApply(Z, t, S, { xr, ar, eye, az, dE, linear, near, far })` turns the root (page only), calls `D3.apply` and gives
each level its scale 10^(L - Z). It is a pure function of Z, t and the seat.

`PL.slab(Z)` gives the heights over the focus, in units: `uPlane` 0.4 (nothing stands higher near the focus), `uCut` (where the opened
things are cut), `uLid` (the cut face shown) and `uTide` (the floor of an opened thing): `uTide <= uCut <= uLid <= uPlane`.
Which cut a level may use: the liver `plane`; the lobules and their cells `ride` (their ground lies in the plane); the cell,
the nucleus and the chromatin `cap`. A `ride` mesh ignores its own place and scale: it is laid by `uScale`, so what moves it is the material's
`move` text (the stand-in of `cells.js` sinks its floor so).

## 3. The set contract

```js
SETS.cell = function (K) {                 // K: makeKit's { THREE, newSet, rng, .. } after diveKit(K); K.U is D3.u
  const set = K.newSet('cell');
  return Object.assign(set, {
    L: ZL('size_hepatocyte'), Lkey: 'size_hepatocyte', child: diveChild('cell'),   // the child's { at, q, r } from PL
    files: ['cell', 'nucleus'], far: 'cell.lid',           // data/<name>.bin it needs; the picture its parent shows of it
    build(K, F) {},                        // F: the focus in its units. Returns true to be called again (a step of the load, 50 ms at most; the headset takes about twice what a laptop does)
    update(S, t) {},                       // S.dz is Z; t for idle motion only
    drawn(Z) {},                           // optional: whether it draws at Z, where diveOn's rule (8 px to the child's ground at the far sphere) does not do
    cover(Z, view) {}, contains(p, r) {}, sdf(p) {}, prime: [], labels: [], mats: [],
    load(Z) { return [{ family, share, over, ops }]; },    // share of the whole eye, times drawn over, operations: D3.ops(m).f;
                                                           // a thing with a cut: cut: 'cap' too, its over by section 9
    counts(Z) { return { draws, tris, points, segs, glass, models }; },
  });
};
D3_BLANKET(set, K, F), D3_INNER(set, K, F)  // called once by body.js;  D3_CELLS(set, K, F) by lobule.js
                                            // each adds its meshes to set.group and returns { update(S, t), load(Z), counts(Z) }
```

- `models` in `counts(Z)` is what test C reads: `[{ name, px, level, levels: [{ px, tris }], here }]`, `px` from `D3.px(at, size)`
  now, `level` -1 while nothing is drawn, `here: false` where a thing is left out for another reason than its size. `name` is the
  model file's, or `<set>.<name>`: the model file's `levels` then go before the table of sizes.
- Everything drawn is a child of `set.group`, whose place stays 0; focus at the origin (`F` taken off in float64 before the arrays are
  made). After the load only `visible`, draw ranges, instance counts, uniforms and a mesh's own `position`, `scale` and turn change, each a function
  of Z, t and the seat alone, never of the frame before: test E reads all of them, in order and shuffled. (`set.group`'s place stays 0.)
- Every shared number is `K.U.<name>` (= `D3.u`), written by `D3.apply`, and `uRootW` and `uCI` by `diveApply`. A material is `D3.mat`'s.
- **Nothing leaves while it can be seen**, on the page, around you, or in AR: a thing goes (`to`, `visible`, a level's end) once it is
  under its smallest size, behind another, or wholly in the haze *from every way you can look*, not only in the page's view. A thing that still
  shows is let go outside in: its material made with `leave: true` and `U.uGone` set each frame to `D3.leave(Z, z0, z1, r0, r1)`, the
  radius round the focus (units) past which nothing of it is drawn: from r0 at Z = z0, where it is hidden or closed anyway, to r1 at z1,
  nearer than any of it stands. The haze closes on it by itself (in AR its edge is
  clean cut), a vertex at a time: a floor of two big triangles goes dark whole (the cell's lid did), so give it rings about the focus. A stand-in's part takes it as `leave: [z0, z1, r0, r1]`, with `to` just after z1.
- **What the closing hid may not come back.** The haze closes to 4.9 units by Z -1.2 and opens again to -1.5: whatever stands past it
  (the person, the blanket) is let go in between: `D3.leave(Z, -1.02, -1.45, 9, 2)`,
  gone at -1.46, is what the real person and blanket do (sets/body.js, sets/blanket.js). An earlier start or a smaller first radius shows as the picture
  going dark in steps around you. The organs open again after -1.46, not before.
- **A change of level never pops.** For 0.3 s of the fall (`D3.meltW(Z)`, in decades) two levels are drawn: the finer comes in over the
  whole of the one before, then that one goes, each laid over by its alpha, a function of Z alone (a share of the pixel's samples stood on the
  screen as a grid of dots). For so long, and no longer, `D3.melting` puts the material into the pass of see-through things, still writing its depth: no other program, but
  it is drawn after the backdrop. **The finer level is drawn after the coarser**: of a crowd give each level its `renderOrder`, .01 a level. `FORMS.figure`, `FORMS.swarm`, `dnaRun` and `stParts` do it. A set that picks levels itself
  shows both and calls `D3.melt(material, here, over, w)`: how long this level has been there and how long it is past its time, decades (`Infinity`,
  `-Infinity`: does not apply), each level with a material (its own `uSwap`). Copies that swap by `iWin` do it in the shader: keep one drawn until its end + `D3.meltW(Z)`
  and say so with `D3.melting(material, on)`. `counts(Z)` counts both: `G.count(Z, px)` gives a figure's. What makes room for a thing that comes in (a parent's ground, by its draw range)
  does so `D3.meltW(Z)` after it, never at the same Z, or a hole shows: what lies in an opening is whole *before* it opens
  (its `from` is one `D3.meltW` over that Z), its outer third going over into the colour, the normal and the roughness of what surrounds it. J looks for such holes. Two big crowds of one set should change at least 0.04 decades apart.
- **An edge is a share of the pixel, not a `discard`.** `D3.mat` smooths its own (plane, cap, cap's line, `uGone`). A set's own hole does it the same way: `d3Cov *= d3Edge(x)`
  in its body, x > 0 where it stays (`d3Soft(x)`: whole at the edge and a pixel wider, for two edges that meet with nothing behind, and for what `d3In` returns); the material
  needs a cut, `leave` or `soft: true`. In `d3In`, `d3Q` holds the value compared with `vCut.yz` squared; the cut's line follows from it.
- **Every ground outdoors runs to the horizon**: `pull: true`, and it stays until its inner edge, where the next ground takes over, is `D3.AIR`
  (400) units off: `to` = log10(2 x that edge in metres / 400). What stands on it too (a crowd's `win`). Past 400 units the air has taken it.
- **In AR nothing near the focus is see-through**: no material of a set's thins a thing out; hide by tint (`uShare`), size, or `leave`.
- **A cut face is not flat paper.** Without a body of your own `d3Face` draws it: the thing's own colour, a quarter paler (`uCap.w` of `uCap` over it), a grain that
  grows with it, darker under the rim, a pale line at the edge and a fainter one inside it. In your own body call `d3Face(s, L)` where `d3Cut > 0.5` and add to it. The inside test must
  be the thing's own shape, or its face tears: `slab`, `ball`, `tube` (long), **`rod`** (a short one along its model's x, round ends) and **`ring`** (about its model's y), the last two with
  `uRod` (half length or ring's radius, inner radius, outer radius, the model's units), else `own`. `uGone` closes a cut face as it closes its walls, but a wide
  one goes by a melt (`to`) while it still reaches past every edge of the view: shrunk, it is a paper disc that hangs in front.
- **Two solids cut in one plane that run into each other** (territories in the envelope) tear along the edge: keep them apart, or give the
  inner one `under: 1` (`2` for one inside both).
- **Nothing finer than two pixels, least of all at the focus.** Thousands of triangles each smaller than a pixel drew a ragged black hole of about 20 px at the zoom's
  focus on the Quest 3 (never in software), and tubes thinner than a pixel a ring of dots. So a ground takes over from its child's only where its inner
  rim is at least 40 px wide, what of it lies within 36 px of the focus is one fan to the foot, and a thin thing ends or changes level before 2 px.
- Sizes on screen: under 8 px a thing is not drawn (the DNA thread: 3), born from 8 to 12, at most 300 triangles to 60 px, 3,000 to 250.

## 4. The stand-ins

Each file in `src/sets/` that says *a stand-in* draws its level as plain lit bodies in this contract, at the shared places, so
the whole journey can be seen, driven and measured while the real sets are made. They are written on `stStand` and `stParts`
(`src/stubs/stand.js`) and are replaced file by file; `src/stubs/{look,forms,lens,places}.js` stand in for `src/sets/`'s files of
the same names. **`build.mjs` uses a stub only while the real file is absent** and says which are still in
(`--stubs look,lens` forces some; `D3_STUBS` in the harness's bundle). When the last stand-in set is gone, `stand.js` goes too:
it is built in only while a set or a stub calls it.

## 5. The backdrop, the sky

The one far sphere (`d3:back`, 33.3 units, `D3.mat('haze')`, drawn last) is the spine's, `diveGround()`; in AR it is not drawn, and your
room shows through. Its colour, `d3Far`, is also what every far thing goes over into: `top` overhead to `med` at the horizon and below, lighter towards the key
light (both in `D3_MOOD`, a row a Z). Whoever wants another sky changes those two, never a set. three.js' stars of the shell stay hidden: the globe's set brings its own.

## 6. The scale (always on screen), the panel

The story's own (`src/sets/scale.js`; dive's stays as it is): **one instrument at the edge of the view, one draw, one program**. The
ruler: zero at its left end, divisions that grow apart with the scene, the next finer ones coming in once they stand 5 px apart; the bright bar
is its largest power of ten, the value over it at zero (letters that slide with a division crawl). The ladder: a power of ten a
tick, every third named; a short tick on the names' side a landmark; **one marker only, the bead at the view's width**, and a name turns yellow only while the bead stands at it. **At most two names show and never on each other**: the one the words
are at, bright (`SCALE_SAID`: a changed script changes it), and the next, paler. At a change of unit the ruler's value turns into the next in place, in a sixth of a second. On a page the ladder stands at the right edge, the ruler just over the timeline (`SCALE.low`, px), out of the picture's middle and clear of `#panel`; a small screen (under
640 px wide or 500 high) starts the ladder below the chapter title, upright, or right of it, on its side. In a headset both are one
block 30 degrees to the right of the focus, over the slab, which turns on its own middle to face you. No plate: a soft dark shade under lines and letters
(`SCALE.shade`: page, VR, and darkest over a room). **Widths are real pixels** (`uPx` and the camera that draws, an eye's too): a line is at least 1.6 px on a page, 2.6 with a softer
edge in an eye, where the head never rests; thinner things fade, never thin. On a page it is drawn after the lens (`LENS.after`), so it is never blurred. The panel's words are dive's; the small
print of the Earth, the river, the park and the chromatin is this story's own (`SMALL` in `e3_story.js`), and so is the Earth's line on the ruler.

## 7. The headset, the load

- One way to see it: **around you** (the focus 1.2 m ahead of the seat and 0.7 m under your eyes, a unit 0.36 m), in VR and AR.
  `story.json` says `life: true`: the grip carries the panel only. dive's *In a ball* is not here (`notes/B1a.md` says what bringing
  it back would take).
- The load's steps: the sets and frames; the data files (`FORMS.load`, `diveFetch`); the light (`D3.prep`) and the backdrop; each
  level's `build`; the first drawing; on a page `LENS.warm`.
- The frame is the engine's part `frame`, pasted into `e7_app.js` with one line changed: `LENS.draw` first, on a page, with the sets' time
  `tSet` (the story's in the story, the wall clock in explore, where the grain and the haze so go on). Test L holds the paste to the engine's.
- `dispose` lets the scene go, then the models' pictures and files (`FORMS.dispose`): a picture a set holds outside the scene needs nothing of its own.
- Bench switches (`HOST.bench.ab`): `dive3.off` (levels and the parts `blanket`, `inner`, `cells`, `back`), `dive3.fill` (a probe of
  so many operations a pixel), `dive3.asvr` (an AR session drawn as VR), `dive3.probe` (what each part of the light costs: one still test in place of the fall: `src/sets/probe.js`,
  the names, `notes/G.md`, what each should cost and how the gate is run and read). A part switched off comes back when the switch is let go.

## 8. Explore, the room

As dive's: one state, the target Z, `{ v: 2, z }`. On a page explore mode has the lens's switch (*Camera effects*), this device's own.

## 9. Budgets

A headset at 90 Hz, each eye: 4.5 ms by the cost line below (6.0 while two scales show), 150,000 triangles (170,000), 22 draws with the ruler's (26), 10 programs (14), one see-through layer (2), 20,000 points. The
download: 18 MB of data (24 at most), 100 MB of textures on the card (`build.mjs --sizes`; a stand-in, committed small, counts as its target). The scale takes one of the
programs and the backdrop one, so the levels share eight while settled and twelve at a hand-over: one text for many things, only its uniforms differing.

**The cost line** (measured on a Quest 3 on 22 December 2026, `docs/headset-runs.md` parts 132 and 133), the story's own milliseconds an eye, over the
3.44 of an empty eye with the panel:

    ms = 0.006 x (operations of the pixels that show + 0.65 x operations of a cut thing's other pixels) + 1.5 x (triangles + lights) / 100,000

Operations: `D3.ops(m).f` times the share of the eye; a pixel shows when it passes the depth in the order of drawing; nothing extra for a layer or for
glass (every see-through layer shows); the backdrop's 68 where nothing covers it, not in AR. So detail belongs in the surface (grain, colour, baked
light): 10,000 triangles cost what 25 operations over the whole eye do. 0.65 is the factor that fits the twelve chapters of the stand-in fall best, AR and VR
together, looking level: 0.38 ms off on average (root mean square), 0.79 at the worst (chapter 7, too low); the cell and the nucleus come out 0.02 to 0.43
too low. The three loaves of the gate alone say otherwise: cut near and far cost 1.65 more than the line, seen along 0.8 less, so a cut
that lies right across the view may cost up to 1.7 ms more than test H says. Looking down at the focus costs more than looking level (nucleus: 1.7 ms more); test H takes
the dearer, the headset has measured only the level one.

**A thing with a cut** (`cut: 'cap'`) writes its own depth, so little of it is hidden early: the headset works on the pixels of every one of its
triangles, those behind, inside and over the cut too, at 0.65 of the price of one that shows. A hollow loaf costs about 2.7 times what shows of it, a shell you stand in the whole eye several
times. Its row in `load(Z)` says so: `{ family, cut: 'cap', share, over, ops }`, `share` what shows, `share x over` all its triangles' pixels as a share of
the eye (one row may stand for all the cut things of a set; a sum over the eye is never scaled down to fit it). Without `cut`, a row is taken by its `name`
(the mesh's) or its family. Test H counts them itself in a browser, by the set's own vertex shaders (`move` too), takes the larger, and fails a set that is no
stand-in and says under four fifths of it, with the number to write; what has no cut it counts too, but only the milliseconds use that. With `--no-browser` it takes your word. To spend less: give the cut only to what
the plane crosses now (what lies wholly under it gets an uncut material, what lies wholly over it is not drawn), and nest fewer walls.

## 10. Tests and harness

- `node packages/dive3/src/test-dive3.mjs [--only A,H] [--bundle f]`: A clock, B coverage, C sizes, D containment, E purity, F
  precision, G prewarm, H budget (a quarter of a minute: the layers of cut things in a browser), L AR and the slab, M costs, N the curve's one line, P the bench's
  still tests (half a minute, their pictures in a browser). `--no-browser` leaves the browser parts out.
- `node packages/dive3/src/shot.mjs`: pictures (`"z=3.2|rec=96" name --sheet 4 [--sur] [--ar]`), `--turn <model>` (a model's sheet), and the tests
  that need a picture: `--band all` (I, the pop sweep), `--swaps all` (J, changes of level, and that no tile is darker during a hand-over than before and after it; an opening with nothing
  coming or going goes into its list `OPENS`), `--clear` (K, nothing within 0.35 m of the seated
  eyes), `--compile` (M, every program on a page, around you, in AR), `--linear` (N), `--probes` (P, the still tests). `--solid all` (R, whole in AR). Its head lists every option.
- **What every scene must pass, by chapter: `shot.mjs --pass <chapter key, 1 to 12, or all>`** (10 to 40 s a chapter): J and I on the page; J and I, every
  0.004 decades, *around you*; J in AR; R in AR (`--solid`: nothing see-through in the box round the focus within the clear radius, no clear
  strip between two grounds). A scene is not finished on the page's I and J alone: a parent that is off the page's picture may
  still stand beside you. (The page's I goes in steps of 0.01 decades; nucleus, chromatin and helix in 0.004, where
  the tangle's own parallax is more than the limit in a longer step.) With the stand-ins one chapter fails: the skin, on the page only, one step (Z -0.20):
  the stand-in organs and the liver's dome come in at once behind the glass belly; the real organs have to be there from Z .02.
- **Frame after frame, as a viewer sees it: `node packages/dive3/src/film.mjs`** (the picture tests step in decades; its head lists every option):
  `--strip <s|rec:s|z:Z> [--view page|sur|ar] [--sway]`: 24 consecutive frames at 1/72 s, a sheet, the worst place close up and a film four times slower.
  `--scan <chapter|all> [--view ..] [--sway]`: a chapter's runs across every hand-over and spread evenly, a table of moments with the mesh at fault, the
  worst as pictures (about a minute and a half a chapter and view). Each frame is carried into the next by the known motion (its own depth, the growth, the turn,
  the head; what rides or is cut in the slab's plane grows in the plane alone) and what is left is measured, on display values:
  *shimmer* (a tile of 16 x 16 pixels where over 12 go up, down and up again by 0.04, within a third of a second or, crawling, a second), *lone pixels* (brighter or darker than all their neighbours by 0.12 for one frame, over one every fourth frame),
  *a pop* (a tile's left-over 0.02
  over its usual one in one step; an edge that only steps a pixel is told apart), *motion that jumps* (0.35 px a frame) or *stands still while the rest grows*, *the light* (the
  whole picture 0.004 off the line of its neighbours). `--test` (under a minute) holds the floors: silent on a still, smoothed scene under a swaying head, and eight planted faults found.
  `--film <out.mp4> [--sound] [--size ..] [--fps ..] [--ss 2] [--parts n --part k]`: the fall as a film, in pieces that are kept and joined; `--time` says what it will take.
  `--jumps <out.mp4>`: every frame of a film looked through for one-frame steps, in seconds; it sees the page's camera effects, which the scans leave out.
  `--board <reference> <query> --out <outside the repository>`: the real thing beside ours.
  In a headset's view the pixels are the Quest 3's eye picture's: 1680 x 1760, **13 a degree in the middle** (measured in its own pictures by the ruler: 364 px for 0.576 m at 1.2 m), about half
  of the 25 that `DIVE_PX` and every size in this file count with: what is said to be 2 px wide is 1 there, unless the eye picture is made larger. So a rim, a gap or a grain that must hold
  round you is made 4 px by this file's count, and judged with `--view sur --sway`.
- `src/gate-read.mjs <record.json>`: the gate's table from a headset's record.
- `src/harness.html`: the page those pictures are taken of; its head lists every query.

## 11. What makes it one shot

As dive's: no cut, no cross-fade of a whole picture, no slideshow stop, no sound cue.
