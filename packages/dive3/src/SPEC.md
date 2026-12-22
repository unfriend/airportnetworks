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
    *build(K, F) {},                       // F: the focus in its units. A generator: `yield` after each millisecond of work (below, "How a build is written")
    update(S, t) {},                       // S.dz is Z; t for idle motion only
    drawn(Z) {},                           // optional: whether it draws at Z, where diveOn's rule (8 px to the child's ground at the far sphere) does not do
    cover(Z, view) {}, contains(p, r) {}, sdf(p) {}, prime: [], labels: [], mats: [],
    load(Z) { return [{ family, share, over, ops }]; },    // share of the whole eye, times drawn over, operations: D3.ops(m).f;
                                                           // a thing with a cut: cut: 'cap' too, its over by section 9
    counts(Z) { return { draws, tris, points, segs, glass, models }; },
  });
};
yield* diveOf(D3_BLANKET(set, K, F)), D3_INNER  // called once by body.js;  D3_CELLS(set, K, F) by lobule.js: generators too
                                            // each adds its meshes to set.group and returns { update(S, t), load(Z), counts(Z) }
```

**How a build is written.** In a headset the load has 4 ms of each frame, since you move your head while the loading card stands
before you, and a frame late there is felt. So `build` is a generator and the load runs it until those are over:

- `yield` after at most about 1 ms of work on a laptop: in every loop over vertices, copies or rows, every 256 or so of them. A yield costs nothing
  while there is time left. Test O fails for a piece over 8 ms. (An old `build` that returns `true` to be called again still runs.)
- `yield* diveMats(name, make)` for a crowd's materials, one level's a piece; `yield` after any other `D3.mat`.
- `yield* FORMS.sort(name, px0)` before `FORMS.swarm(name, mat, px0)` for more than 500 copies, the same function to both.
- `const part = yield* diveOf(D3_CELLS(set, K, F))` for a part of a level made in another file; it takes a part that is no generator as well.
- **Everything the set will ever draw hangs in `set.group` when the build ends**, hidden or not, since the load sends it to the card from there: its arrays,
  its programs, its pictures. What does not hang there is told: a mesh's other materials in `mesh.userData.alt = [..]`, geometries
  kept for later in `set.prime`. A picture is found through its material's uniforms (or `map`). What is not told goes up in the frame that first shows it.
- An array over about 1 MB goes to the card in one frame all the same: split it, or make it an instanced crowd.
- Fill typed arrays made once at their full size; no array or object a vertex: the garbage of a build is what makes its longest pauses.
- Work that needs no three.js and takes long belongs in a Worker: `FORMS.away(work, arg, got, lost)`, `work` a function that stands by itself (it is sent as text),
  its arrays given back by transfer; `lost` does it by hand, in slices, where there is no Worker, where it fails, or where nothing is heard of it for about
  20 s (it says every 2 s that it lives, so slow files are no failure; work that never pauses must end well inside that).
- Nothing is made, sorted or filled in an `update`, the first one included.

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
- **Every ground outdoors runs to the horizon**: `pull: true`, and it stays until its inner edge, where the next ground takes over, is `D3.AIR`
  (400) units off: `to` = log10(2 x that edge in metres / 400). What stands on it too (a crowd's `win`). Past 400 units the air has taken it.
- **In AR nothing near the focus is see-through**: no material of a set's thins a thing out; hide by tint (`uShare`), size, or `leave`.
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
The stand-in cell and nucleus end at their cut in the vertex shader (`uSpan`, `uTop`): what the cut would drop still costs its shading, pixel by pixel.

## 5. The backdrop, the sky

The one far sphere (`d3:back`, 33.3 units, `D3.mat('haze')`, drawn last) is the spine's, `diveGround()`; in AR it is not drawn, and your
room shows through. three.js' stars of the shell stay hidden: the globe's set brings its own.

## 6. The scale (always on screen), the panel

As dive's, in the story's own file (`src/sets/scale.js`, a copy of dive's, which stays as it is): every text has a soft dark halo,
the spine and the ruler a soft dark strip (a page and AR; no plate). A small screen (its width under 640 px or its height under 500)
starts the ladder below the chapter title, upright, or right of it, on its side; letters' cells stay 20 px, and only the two nearest
names and the sizes near the bead are written. On a page it is drawn after the lens (`LENS.after`), so it is never blurred. The panel's words are dive's; the small
print of the Earth, the river, the park and the chromatin is this story's own (`SMALL` in `e3_story.js`).

## 7. The headset, the load

- One way to see it: **around you** (the focus 1.2 m ahead of the seat and 0.7 m under your eyes, a unit 0.36 m), in VR and AR.
  `story.json` says `life: true`: the grip carries the panel only. dive's *In a ball* is not here (`notes/B1a.md` says what bringing
  it back would take).
- The load's steps (`init`, `e7_app.js`): the scene and the frames; the data files (`FORMS.load`, `diveFetch`) and the grain (`D3.prep`), both
  made in Workers; the backdrop; each level's `build` and then all it draws with to the card (`diveSend`); on a page `LENS.warm`; the story, explore
  mode, the panels; each thing drawn once, unseen, with each of its materials (`diveFirst`); in a session the panels painted and sent (`divePanels`) and
  the first frame gone through once, unseen (`diveOnce`).
- **The pace.** With a session a turn of the load is 4 ms (`LOAD_MS`) after a frame of the session's own has been handed over, and the next waits for
  the next frame; without one, or when no frame comes for 200 ms, 40 ms at a time. A step or a build gives `LOAD_REST` when it has
  done enough for one frame (a program asked for, 1 MB sent): the turn ends only where there are frames to keep. It gives `LOAD_WAIT` when it waits
  for a file or the driver: the turn ends anywhere. Without frames the turns follow each other by messages, since a tab in the background wakes its
  timers once a second.
- **Enter VR and Enter AR** do nothing, and stay unseen if they were, until the load's last step (`btnHold`): a session begun while the story is still
  built would stand without a frame.
- **What is left.** On a Quest 3 at 72 Hz (22 December 2026) the first opening since the page came is 2 to 7 late frames, the longest 40 to 63 ms, 67 to 70
  frames in the worst second; one more opening on the same page 1 to 3, up to 32 ms, 71. The longest is the browser running the 900 KB program itself, before
  the story is asked for anything: one, two or three frames' wait before the switch did not mend it. The shell's own card (its first picture, 0.4 s in) is another.
  A bench job that opens the story again on the same page does not see the first: `delete HOST.loaded.dive3` before it.
- **Programs** are asked for one a frame and never waited for: the shell's `compile` would (`three-compat.js`, `link`), so `sendAsk` keeps a program's uniforms
  from it. When one is ready (`isReady`) a frame asks its uniforms and the next draws with it once, into a small target with four samples
  a pixel as the headset's own (with a plain one the driver made the rest of it at the first jump).
- **The program's own start.** `e1_head.js` puts the story's function in brackets, so the browser compiles all of it at once, and its call is short; nothing in its
  body may set a timer or make an `Error` (finding the line in 900 KB took a Quest 3 23 ms), so the load begins in a microtask.
- `LOAD.ms` holds each turn's part of a step, ms: the first place to look when an opening is late.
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
download: 18 MB of data (24 at most), 100 MB of textures on the card (`build.mjs --sizes`; a stand-in, committed small, counts as its target). The ruler takes three of the
programs and the backdrop one, so the levels share six while settled and ten at a hand-over: one text for many things, only its uniforms differing.

**The cost line** (measured on a Quest 3 on 22 December 2026, `docs/headset-runs.md` parts 132 and 133), the story's own milliseconds an eye, over the
3.44 of an empty eye with the panel:

    ms = 0.006 x (operations of the pixels that show + 0.65 x operations of a cut thing's other pixels) + 1.5 x (triangles + lights) / 100,000

Operations: `D3.ops(m).f` times the share of the eye; a pixel shows when it passes the depth in the order of drawing; nothing extra for a layer or for
glass (every see-through layer shows); the backdrop's 42 where nothing covers it, not in AR. So detail belongs in the surface (grain, colour, baked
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
  that need a picture: `--band all` (I, the pop sweep), `--swaps all` (J, changes of level), `--clear` (K, nothing within 0.35 m of the seated
  eyes), `--compile` (M, every program on a page, around you, in AR), `--linear` (N), `--probes` (P, the still tests). `--solid all` (R, whole in AR). Its head lists every option.
- **What every scene must pass, by chapter: `shot.mjs --pass <chapter key, 1 to 12, or all>`** (10 to 40 s a chapter): J and I on the page; J and I, every
  0.004 decades, *around you*; J in AR; R in AR (`--solid`: nothing see-through in the box round the focus within the clear radius, no clear
  strip between two grounds). A scene is not finished on the page's I and J alone: a parent that is off the page's picture may
  still stand beside you. (The page's I goes in steps of 0.01 decades; nucleus, chromatin and helix in 0.004, where
  the tangle's own parallax is more than the limit in a longer step.) With the stand-ins one chapter fails: the skin, on the page only, one step (Z -0.20):
  the stand-in organs and the liver's dome come in at once behind the glass belly; the real organs have to be there from Z .02.
- `src/gate-read.mjs <record.json>`: the gate's table from a headset's record.
- `src/harness.html`: the page those pictures are taken of; its head lists every query.

## 11. What makes it one shot

As dive's: no cut, no cross-fade of a whole picture, no slideshow stop, no sound cue.
