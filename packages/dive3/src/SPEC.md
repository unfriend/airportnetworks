# All the way in 3 (`dive3`): the contract its files keep

"All the way in" (`packages/dive`) told again: the same unbroken fall from the Earth to the double helix, the same clock,
recording, words, ruler, panel and page camera (but for its swing at the very end, `DIVE_SWING`), with new models, light and, on a page, a camera's lens. dive itself is never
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
Which cut a level may use: none for the liver (its skin opens, `LOB_FILM`); the lobules and their cells `ride` (their ground lies in the plane); the nucleus
`cap`. The cell, the chromatin and the helix are cut by no shader: the cell is carved open in its file and lies whole under the plane. A `ride` mesh ignores its own place and scale: it is laid by `uScale`, so what moves it is the material's
`move` text (`cells.js` sinks its floor so).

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
- **What the headset has to take in is short.** A plain table of numbers over about 10 KB is no program: it goes into a file of `src/sets/` of its own, named in the
  build's `TABLES` ("The program is written slim", section 7), and is read as before, but only in `build` or later: where the set is made (`SETS.x = function (K) {..`)
  the files are not in yet, and the error says so. Comments and white space cost nothing. No `toLocaleString`, `Intl` or `localeCompare` before the load's steps:
  the first call of one was three quarters of the program's own start; `diveNum(n)` writes 12,742.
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
- Every shared number is `K.U.<name>` (= `D3.u`), written by `D3.apply`, and `uRootW` and `uCI` by `diveApply`. A material is `D3.mat`'s. What is the same for all corners of a draw is worked
  out once a draw and eye, in float64: `uDraw` (a mesh's own frame into the content's), `uDrawK` (how much larger it gets), `uShow` (from there onto the picture), `uEyeC` (this eye, in the content's
  frame). In a set's own vertex code use these, never a product with `modelMatrix`, `viewMatrix` or `projectionMatrix` at each corner.
- **A number asked for at every draw** (a uniform with a getter) is worked out when what it is made of has changed, not each time, and makes no array or object: a headset collects that garbage in one frame of
  40 to 60 ms (`parkLight`, `BODY_FAR.now`).
- **Nothing leaves while it can be seen**, on the page, around you, or in AR: a thing goes (`to`, `visible`, a level's end) once it is
  under its smallest size, behind another, or wholly in the haze *from every way you can look*, not only in the page's view. A thing that still
  shows is let go outside in: its material made with `leave: true` and `U.uGone` set each frame to `D3.leave(Z, z0, z1, r0, r1)`, the
  radius round the focus (units) past which nothing of it is drawn: from r0 at Z = z0, where it is hidden or closed anyway, to r1 at z1,
  nearer than any of it stands. The haze closes on it by itself (in AR its edge is
  clean cut), a vertex at a time: a floor of two big triangles goes dark whole (the cell's lid did), so give it rings about the focus. A stand-in's part takes it as `leave: [z0, z1, r0, r1]`, with `to` just after z1.
- **What the closing hid may not come back.** The haze closes to 4.9 units by Z -1.2 and opens again to -1.5: whatever stands past it
  (the person, the blanket) is let go in between: `D3.leave(Z, -1.02, -1.22, 9, 4)`,
  is the way for a thing that must leave the view. (The person and the blanket do not: they stand whole until one is under the belly's wall and nothing of them is seen, `UNDER` in `sets/body.js`.)
  An earlier start or a smaller first radius shows as the picture
  going dark in steps around you. The organs open again after -1.46, not before.
- **What lies behind is drawn last** (`renderOrder`: a floor, a far wall, whatever is dear and mostly covered). three.js sorts within one order by when a
  material was made, not by how near a thing is, so without it a floor may be shaded first and covered after: the cell's chapter paid 7.5 ms so, 4.9 now.
- **A change of level never pops.** For 0.3 s of the fall (`D3.meltW(Z)`, in decades) two levels are drawn: the finer comes in over the
  whole of the one before, then that one goes, each laid over by its alpha, a function of Z alone (a share of the pixel's samples stood on the
  screen as a grid of dots). For so long, and no longer, `D3.melting` puts the material into the pass of see-through things, still writing its depth: no other program, but
  it is drawn after the backdrop. **The finer level is drawn after the coarser**: of a crowd give each level its `renderOrder`, .01 a level. `FORMS.figure`, `FORMS.swarm`, `dnaRun` and `stParts` do it. A set that picks levels itself
  shows both and calls `D3.melt(material, here, over, w)`: how long this level has been there and how long it is past its time, decades (`Infinity`,
  `-Infinity`: does not apply), each level with a material (its own `uSwap`). A fifth number says how far behind the new level the old one steps before it leaves (.03 of its distance);
  0 where another ground lies close under it, which would swallow it in two frames (the city's blocks and their courts). Copies that swap by `iWin` do it in the shader: keep one drawn until its end + `D3.meltW(Z)`
  and say so with `D3.melting(material, on)`. `counts(Z)` counts both: `G.count(Z, px)` gives a figure's. What makes room for a thing that comes in (a parent's ground, by its draw range)
  does so `D3.meltW(Z)` after it, never at the same Z, or a hole shows: what lies in an opening is whole *before* it opens
  (its `from` is one `D3.meltW` over that Z), its outer third going over into the colour, the normal and the roughness of what surrounds it. J looks for such holes. Two big crowds of one set should change at least 0.04 decades apart.
- **An edge is a share of the pixel, not a `discard`.** `D3.mat` smooths its own (cap, cap's line, `uGone`). A set's own hole does it the same way: `d3Cov *= d3Edge(x)`
  in its body, x > 0 where it stays (`d3Soft(x)`: whole at the edge and a pixel wider, for two edges that meet with nothing behind, and for what `d3In` returns); the material
  needs a cut, `leave` or `soft: true`. In `d3In`, `d3Q` holds the value compared with `vCut.yz` squared; the cut's line follows from it.
- **Every ground outdoors runs to the horizon**: `pull: true`, and it stays until its inner edge, where the next ground takes over, is `D3.AIR`
  (400) units off: `to` = log10(2 x that edge in metres / 400). What stands on it too (a crowd's `win`). Past 400 units the air has taken it.
- **The lawn, its trees and its sky stay round the person, whole and solid, until one is under the belly's wall** (`DUSK` in `look.js`, Z -.42 to -1.12): from Z .15 on the air's 400 units keep
  their metres (`HERE`), and nothing of the park is taken by a closing haze (that made ghosts of the tree and the head against a pale sky). One share, `D3.dim` (k; v: red goes
  last), takes the park's light (`parkLight`), its sky, its clouds and its air down together to a blue hour (`HELD`). What lies on the lawn takes a little of the lawn's dusk (`BODY_OUT`) and stays before the lawn, which is pulled (`tuck: true`). At `PARK_OUT`
  (-1.515 around you, -1.1 on a page: `sets/park.js`) the wall hides all of it, whichever way you look (`test-places.mjs opening` holds that), and it is no longer drawn, but for the sky and one tree: `WINDOW` brings the
  day back in the opening overhead and takes it out by -1.8. In AR it is your room: the outdoors goes in a narrow band from its ends inwards (`BODY_ROOM`), the belly last (`BODY_LEFT`), over the cut-away that lies under it.
- **What is outdoors moves as one over the liver** on the way in (`PL.body.lift(Z, seat, out)`, `DIVE_LIFT` in `sets/dive.js`): levels before the liver's take it on their group. A thing that hangs on the body but must stay
  with the focus undoes it (`d3:belly`, `sets/inner.js`).
- **A ground that uncovers itself by a cut starts in the colour, plan and tilt of what it cuts**, over the whole cut while that is new and at its edge for as long as it has one (no level does so
  since 24 December 2026: the liver's skin opens instead, `LOB_FILM` in `sets/cells.js`). Else it is a round patch on it, whatever its colour.
- **In AR nothing near the focus is see-through**: no material of a set's thins a thing out; hide by tint (`uShare`), size, or `leave`.
  A large thing with a soft edge (`leave`, a cut) that goes out in the far band is five steps with hard edges, for its alpha is a share of a pixel's four samples: put it into `D3.melting` for as long, with
  `blendSrc` One (its colour is multiplied already) and its triangles in order from the seat outwards. And what lies under a cut's edge is drawn before it, or your room shows there as a hair line.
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

**Nothing stands between the seat and the story's text** (23 December 2026; the bench's pictures had beads and strands across the whole panel
from Z -6.4 to -7.6). The scene only grows about the focus, so each thing goes outward along its own ray from there and, seen from the
seat, sooner or later passes everything that stands on that ray. The rays that pass between your eyes (10 cm of sway each way) and the panel with
its bar are one wedge, to the left and up; `src/models/seat.mjs` has it (`freeText(p, r)`: is a ball of radius r clear of it; `offText(p)`: by
how many radians). It is a rule of layout, never of hiding: whoever lays something out that is ever nearer than the panel (1.0 m) asks `freeText`
and bends its way or sets it down elsewhere. A ground that the panel's foot stands in may pass; the test is `shot.mjs --text` (T, section 10).
The DNA does it so: `aside()` turns whole stretches of the main chain about the focus, stiff in the middle and dying away along the chain, the loop overhead is woven clear of
it, and far clusters in the way are strewn again (`dna-cloud.mjs`). The other models needed nothing.
The ladder's block hangs as far off on your right and is drawn over everything, so whatever passes nearer than it is seen behind it while both your eyes say it is
before it. So it has a wedge too (`BLOCK`, `offBlock`; `freeSeat` asks both; `shot.mjs --text --block`), and the DNA keeps it; since 23 December 2026 the block stands 1.03 m
off as the panel does (1.28 before, the same size to the eye), since the 24th further to the side (section 6). Of the cell a little still passes its lowest edge, over no word (Z -4.7, -6.3 to -6.45, under 2 % of the block).
The other way round, **what the words tell of stands beside the panel, never behind it**, and clear of the ladder on the right: about 16 degrees to either side of
straight ahead are free. The reader does (T measures every corner of it from both eyes, Z -7.6 to -8.4). And what the wedge takes away on the upper left is made up for behind the
panel, about 1.7 m off (`upper` in `dna-cloud.mjs`): nearer than 1.5 m nothing can pass there without having crossed the words first. Between the two wedges, 0 to 30 degrees
to your right, is the one way over your head for something near: there the loop overhead has its folds (`ABOVE`).

## 4. The stand-ins

Each file in `src/sets/` that says *a stand-in* draws its level as plain lit bodies in this contract, at the shared places, so
the whole journey can be seen, driven and measured while the real sets are made. They are written on `stStand` and `stParts`
(`src/stubs/stand.js`) and are replaced file by file; `src/stubs/{look,forms,lens,places}.js` stand in for `src/sets/`'s files of
the same names. **`build.mjs` uses a stub only while the real file is absent** and says which are still in
(`--stubs look,lens` forces some; `D3_STUBS` in the harness's bundle). None of them is in any more (23 December 2026: the build says *no stand-in is left*); the files
stay in `src/stubs/` for a new level's first days. `stand.js` is built in only while a set or a stub calls it.
(The stand-in cell and nucleus ended at their cut in the vertex shader; the real models have their own ways, src/notes/S7.md and S8.md. What a cut would drop still costs its shading, pixel by pixel.)

## 5. The backdrop, the sky

The one far sphere (`d3:back`, 33.3 units, `D3.mat('haze')`, drawn last) is the spine's, `diveGround()`; in AR it is not drawn, and your
room shows through. Its colour, `d3Far`, is also what every far thing goes over into: `top` overhead to `med` at the horizon and below, lighter towards the key
light (both in `D3_MOOD`, a row a Z). It is left out where something else closes the view all round: the walls of `sets/around.js`, from Z -5.66 on (`notes/around.md`); in the liver it wears that one's own dark red (`AROUND.air`). Whoever wants another sky changes those two, never a set. three.js' stars of the shell stay hidden: the globe's set brings its own.

## 6. The scale (always on screen), the panel

The story's own (`src/sets/scale.js`; dive's stays as it is): **one instrument at the edge of the view, one draw, one program**. The
ruler: zero at its left end, divisions that grow apart with the scene, the next finer ones coming in once they stand 5 px apart; the bright bar
is its largest power of ten, the value over it at zero (letters that slide with a division crawl). The ladder: a power of ten a
tick, every third named; a short tick on the names' side a landmark; **one marker only, the bead at the view's width**, and a name turns yellow only while the bead stands at it. **At most two names show and never on each other**: the one the words
are at, bright (`SCALE_SAID`: a changed script changes it), and the next, paler. At a change of unit the ruler's value turns into the next in place, in a sixth of a second. On a page the ladder stands at the right edge on the ruler's line, 15 of its letters' cells high (`SCALE.tall`; as tall as the window it was a thin pole), the ruler just over the timeline (`SCALE.low`, px), out of the picture's middle and clear of `#panel`; a small screen (under
640 px wide or 500 high) starts the ladder below the chapter title, upright, or right of it, on its side. In a headset both are one
block well out of the picture's middle, which turns on its own middle to face you (24 December 2026; it stood over the wheel and the enzyme): the spine 35 degrees to your right, inside the left
eye's picture too, which ends at 40; its top at the height of your eyes, the ruler at its foot, 24 under them. There **one name alone** shows, the one the words are at, on the spine's near side (the longest
reaches in to 20), and no unit; at a change the old one goes out before the next comes in.
Two things of the same draw stand by what they name instead, facing you: `chromosome 4` at the goal of the fall while it is one (`GOAL`: in its land's own tan, a little lighter, since yellow is the ladder's alone; from the seat as large as the ladder's names), and the gene's letters over
their bases (`TAPE`, notes/S9.md).
**The letters are distances to their outline** (one picture, a byte a texel, 1 MB, measured and painted by `scale.words` during the load, once B612 has come), not pictures of
letters: sharp at every size, and under everything, drawn first, a dark edge as wide everywhere (it is what keeps them readable on roofs, grass
and a bright room) with a soft shade beyond it (`SCALE.shade`: page, VR, and darkest over a room). No plate. What matters less (the next name, a size, the way still to go) is a
quieter colour, never see-through. From the seat a size's capitals are 0.85 degrees tall, a name's 1.06. Two names keep `SCALE_GAP` cells between them; test part S holds
that, the sizes and the ends. **Widths are real pixels** (`uPx` and the camera that draws, an eye's too): a line is at least 1.6 px on a page, 2.6 with a softer
edge in an eye, where the head never rests; thinner things fade, never thin. On a page it is drawn after the lens (`LENS.after`), so it is never blurred. The panel's words are dive's; the small
print of the Earth, the river, the park, the skin, the liver, the chromatin and the helix is this story's own (`SMALL` in `e3_story.js`), and so is the Earth's line on the ruler.

## 7. The headset, the load

- One way to see it: **around you** (the focus 1.2 m ahead of the seat and 0.7 m under your eyes, a unit 0.36 m), in VR and AR.
  `story.json` says `life: true`: the grip carries the panel only. dive's *In a ball* is not here (`notes/B1a.md` says what bringing
  it back would take).
- The load's steps (`init`, `e7_app.js`): the scene and the frames, the ruler's words painted one at a time (`scale.words`); the data files (`FORMS.load`,
  `diveFetch`), `shaders.bin` first, and the grain (`D3.prep`), made in Workers; in a session the programs asked for from here on, beside everything else (`askTexts`, `askTurn`, below); the backdrop; each level's `build`
  and then all it draws with to the card (`diveSend`); on a page `LENS.warm`; the story, explore mode, the panels; each thing drawn once, unseen, with each of its materials (`diveFirst`); in a session the
  panels painted and sent (`divePanels`), the fall gone through once, unseen, at the places of `shaders.at` (`diveThrough`), and the first frame (`diveOnce`).
- **The pace.** With a session a turn of the load is 4 ms (`LOAD_MS`) after a frame of the session's own has been handed over, and the next waits for
  the next frame; without one, or when no frame comes for 200 ms, 40 ms at a time. A step or a build gives `LOAD_REST` when it has
  done enough for one frame (a program asked for, 1 MB sent): the turn ends only where there are frames to keep. It gives `LOAD_WAIT` when it waits
  for a file or the driver: the turn ends anywhere. Without frames the turns follow each other by messages, since a tab in the background wakes its
  timers once a second.
- **Enter VR and Enter AR** do nothing, and stay unseen if they were, until the load's last step (`btnHold`): a session begun while the story is still
  built would stand without a frame.
- **What is left** (a Quest 3, 24 December 2026, the state of ed21c4bd). With the programs kept by the browser, at 72 Hz: 11.7 and 12.2 s, 2 and 6 late frames, the longest 29 and 59 ms, 71 and 69 frames in the worst second.
  **With no program kept** (the very first opening on a device, after an update of the browser, or after many other stories), at 90 Hz: 20.4 s, 43 late frames, the longest 149 ms, 73 frames in the worst second; before, every
  program was asked for at the end: 14 late frames a second for 3 s with the card standing still. The long ones are single programs (the cells, the lobule's cut face, the helix), and no page can cut one up: the driver
  does all of it as it links (corners' and pixels' texts 1.4 s in all, links 8 s). Only a shorter text helps: on 24 December 2026 the three longest took 291, 203 and 169 ms; what a corner works out was cut (a table for the lobules, a direction instead of three points for the bodies in the cells' skins), and the
  guesses went from 283, 128 and 124 to 124, 113 and 96 (guesses, not measured again; the second had taken 1.6 times its guess). Single late frames of 30 to 60 ms, once or twice a fall, at places that change, are collections of the browser's memory:
  of some 50 to 95 KB a frame 9 to 15 are the story's own, 36 to 75 three.js's (each vector handed to the card), 5 the shell's.
- **What was late, and what mended it.** The program ran from a Blob, compiled on the page's thread, 26 to 37 ms (`story.json` `aside`: `docs/agents/shell.md`); the ruler's 52 words were
  painted at a turn's end in one go, 36 ms (`scale.js`, `words`: one at a time, each read back at once); a picture's smaller copies were made of the empty room for it, then again of the picture
  (`sendPicture`); the driver's words on each program were asked for as it was first used, 5 to 40 ms each (in a session only for one that could not be linked); the card was drawn anew in the
  story's first frame (`loadSay` gives the last words a step before).
- To see a first opening on the bench: `delete HOST.loaded.dive3` before it; one with no program kept: a text of its own in each shader (a job that only opens the story again sees neither): `node packages/dive3/src/shaders.mjs --salt <word>`,
  then the scan, in a tree of its own; never for a commit (test R is red with such a file).
- **Programs.** What the card is given is not what `D3.mat` wrote: `D3.lean` settles every `#ifdef`, takes out what nothing reads and shortens the rest (so many materials come to one text; a pixel's colour goes
  to `d3Out`), in four short steps for a text it does not know. `node packages/dive3/src/shaders.mjs` writes all of them to `data/shaders.bin`: the texts (`shaders.list`), which look has which (`shaders.of`), how long each takes a Quest 3
  (`shaders.ms`: 25.8 ms and 0.0453 for each operation of a corner, 0.072 for each of a pixel; right within a tenth) and the fewest places of the fall at which all of it is used (`shaders.at`). **Run it after any change of a look**, then the
  build and the scan; test R says when it is behind. An old file is no fault, only slower.
- **The pacer** (`ASK`, `askTurn`): one program at a time, from the load's first second on, asked for without a call that waits. After it at least three quiet frames, and never more than a sixth of a second's frames lost
  (`ASK_LOST`); the longest that still fits goes next. Out of the session before the load is done, and at `dispose`, what was asked for is let go (`askDrop`, `askEnd`). The first three are the shortest, and tell whether the browser has kept them: if so (`askKept`) they go one after a calm second, or 0.6 s after the last.
  `ASK.log` has a row for each: when, what it should have taken, what it took, how long they take of what was thought. When one is ready its uniforms are asked for in one frame and it is drawn with in the next, into a small target
  with four samples a pixel as the headset's own (with a plain one the driver made the rest of it at the first jump). So a new look costs an opening 60 to 110 ms: give two things one text with different numbers where that makes
  no pixel dearer.
- **The program's own start.** `e1_head.js` puts the story's function in brackets, so the browser compiles all of it at once, and its call is short; nothing in its
  body may set a timer or make an `Error` (finding the line in 900 KB took a Quest 3 23 ms), so the load begins in a microtask.
- **The program is written slim** (23 December 2026: `main.js` 774 -> 358 KB, put together with the engine's parts 1,010 -> 595). `build.mjs` does it; the sources stay as they are.
  - *No comments, no needless white space*: `tools/engine/slim.mjs`, a reader of the language's own tokens (its head says what goes and what stays; `tools/engine/test-slim.mjs`).
    Each line break between two tokens stays, so a line is still a line of a source: a browser's message names `main.js:<line>` of the program put together, and
    `node packages/dive3/src/build.mjs --where <line>` says which file and line that is (`--where <line> <bundle>` for the harness's); `check.mjs` names the source's line by itself.
    A comment that must stay is `// check: allow ..` or, on a line of its own, a licence's notice. Where it stops with *a / after a }*, put the value before the `/` in brackets.
  - *Tables* (`TABLES`): `places-data.js` stays the source, in the repository and for the model files; the build writes its big lists (over `MOVE` characters) to `data/places.bin`
    and pastes the object with a getter in place of each. Every number comes back to the last bit (`test-places.mjs tables`). After `models/layout.mjs`: the build, then the scan.
    `--check` fails when the file is not what the source makes.
  - *Only what is named*: of dive's facts and map (`SHARED`) and of `stubs/stand.js`, the declarations some set, module or engine file names, and what those need; of `GEO` the entries
    asked for as `GEO.<entry>`; another story's file (`REUSE`) while something says `DUSE_<name>`. So a stand-in's tools go with the last thing that names them.
    A name asked for only in a string (`eval`, a test's `peek`) is not seen: name it in code.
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
download: 18 MB of data (24 at most), 120 MB of textures on the card (`build.mjs --sizes`; a stand-in, committed small, counts as its target).
The pictures' limit was 100 MB until 22 December 2026. It was a guess from before the loading was paced: a Quest 3 has 8 GB, what hurt was many pictures sent in one frame, and `diveSend` now sends
them one by one before their scene shows. The Earth's one picture without a seam (22 MB; 29.5 until 23 December 2026) and Vienna's painted ground (21 MB) are what it pays for; all
together 117.6 MB now, so there are 2 for what still comes. The sum counts what reaches the card: what the load
makes itself too (the nucleus's grain, 5.6 MB), not the pictures of the files that no material names. The scale takes one of the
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

**What a program costs to make** (the pacer, section 7) is the other half: `shaders.ms` in milliseconds of the driver, each at once and in one frame. 33 programs, 2.5 s in all on 24 December 2026; one of more than
some 80 ms is worth a shorter text, never a poorer look.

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
  still tests (half a minute, their pictures in a browser), S the scale (names apart, sizes and ends from the seat), T the text's free view (the rule's numbers against `xrSetup`, the DNA's data, and pictures: two minutes). `--no-browser` leaves the browser parts out.
- `node packages/dive3/src/shot.mjs`: pictures (`"z=3.2|rec=96" name --sheet 4 [--sur] [--ar]`; a page's is the laptop's own window, 1440 x 810, the view shifted clear of the panel, a pale card there; `&bare`: the whole view, nothing over it, as the tests draw it), `--turn <model>` (a model's sheet), and the tests
  that need a picture: `--band all` (I, the pop sweep; where the body moves over the liver a step over the limits is looked at again in shorter ones; `--pop` plants a pop to be found), `--swaps all` (J, changes of level, and that nothing opens during a hand-over: no tile darker than before and after it, each pixel followed by its own depth, and in AR none that lets more of your room
  through; an opening with nothing coming or going goes into its list `OPENS`), `--clear` (K, nothing within 0.35 m of the seated
  eyes), `--text <step> [--ar] [x from:to]` (T, what is drawn between the seat's eyes and the story's panel, mesh by mesh), `--compile` (M, every program on a page, around you, in AR), `--linear` (N), `--probes` (P, the still tests). `--solid all` (R, whole in AR). Its head lists every option.
  A picture as a headset's left eye has it, the panel in it: `"z=-7.2&text&look=eye" name --sur --size 1680x1760`.
- **What every scene must pass, by chapter: `shot.mjs --pass <chapter key, 1 to 12, or all>`** (10 to 40 s a chapter): J and I on the page; J and I, every
  0.004 decades, *around you*; J in AR; R in AR (`--solid`: nothing see-through in the box round the focus within the clear radius, no clear
  strip between two grounds). A scene is not finished on the page's I and J alone: a parent that is off the page's picture may
  still stand beside you. (The page's I goes in steps of 0.01 decades; from the cells on in 0.004, where
  the crowd's own parallax is more than the limit in a longer step: what is a pop does not shrink with the step.) I predicts a frame as the picture before it magnified, and as a flat ground
  seen aslant, at the focus's height and in the cutting plane, and pixel by pixel by its own depth: the best counts. The cell and the nucleus, whose rows are a pixel or two wide at 320 x 200, are swept
  at 640 x 400 (24 December 2026).
  **Known red** (24 December 2026, looked at large, frame by frame): J around you at Z -6.149 (0.074) and in AR at -6.153 (0.092) and -6.284 (0.067), at the lower right edge: the dark channel between two
  sheets of the cell's ER passes through the corner as they drift by themselves; no level changes there and nothing opens. The limit stays; anything else J says of the nucleus is new.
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
- `node packages/dive3/src/test-places.mjs [part ..]`: the shared places against the plan and dive, and (`tables`) the data file against its source, number by number
  through the story's own loader, in its Worker and by hand. `node tools/engine/test-slim.mjs [--quick | --all]`: the slim writer.
- `src/gate-read.mjs <record.json>`: the gate's table from a headset's record.
- `src/harness.html`: the page those pictures are taken of; its head lists every query.

## 11. What makes it one shot

As dive's: no cut, no cross-fade of a whole picture, no slideshow stop, no sound cue.
