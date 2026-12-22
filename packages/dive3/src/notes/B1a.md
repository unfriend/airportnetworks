# B1a: the spine

**Sources.** The engine files e2 to e7, the clock, the bands, the ruler, the panel, the facts and the geodata are dive's
(ours). The recording is a byte copy of dive's. The stand-ins draw only our own numbers (`FACTS`, `PL`) and `geodata.js`. No
code from the Cloud Forest vivarium is in the spine.

**Illustrative.** Everything in the stand-in sets: places, sizes and counts follow `PL` and `FACTS`, their shapes are plain bodies.

## What the other files can rely on

- `D3.apply`'s `eye` is the placed seat `[x, y, z]` in the content's frame, in units; `az` is the page's turn in degrees. `uRootW` and
  `uCI` are written by `diveApply`, just before.
- `D3.px(at, size)` takes view units (a level's numbers times 10^(L - Z)).
- `diveChild(key)` gives a set its `child` from `PL`; `PL.geo.axes()` is a function.
- A set's `move` text is `void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q)`: it runs before a born thing rises and before a copy is
  laid at its place. Its `body` text holds the whole function, `void d3Body(inout Surf s, vec3 L)`.
- The order of drawing is `D3.first(z, order)`; `stParts` uses plain `renderOrder`, enough for stand-ins.
- Two parts with the same material options share one program: `cells.js` draws floor, cells and red cells with one text and moves only the
  floor's numbers. Ten programs are few: a set with three or more texts at a hand-over will feel test H.

## What *In a ball* would take, should it come back

dive's second way to see it in a headset (a ball of 0.42 m at the focus instead of the room). It is out of dive3's e2, e4, e5 and e6. Back it needs:
the choice (`DSUR`, a `localStorage` name of its own, the panel's switch in both twins, `HOST.settings` untouched); in e2 the ball's core (its
radius, the edge ring, the shaders' cut by the head's ball, a uniform in every family of `look.js`); in e5 `xrPlaceLife` false for it, so the
shared `xrPlace` with `xrCap` and an `XR.baseR` fit places it, `xrGrabScene` false, the grip and the two hands; `life: true` out of
`story.json`; a cover test for the ball's disc, `--clear` and the budget once more (the ball draws fewer pixels, not fewer triangles).

## Missing

- Nothing here was seen in a headset: placement, comfort, AR with depth, the panel in the hand and the frame rate are untested. The
  costs are the plan's cost line, not a measurement.
- `README.md` (who made it, what it shows) is the documenter's; `check.mjs` warns until it is there.
- The stand-ins' steps over the line of the pop sweep (test I), corrected: this note first said 1 to 4 steps each on liver, nucleus,
  chromatin and helix. The review found, on the page at 0.01 decades, 19 steps over in the chromatin and none elsewhere; around you,
  which nobody had run, chromatin, nucleus, liver, cells and helix over, and whole parents leaving in one step (J: Z -6.2, -8.2, -1.9).
  Since the fix round every chapter passes both ways (`shot.mjs --pass`, SPEC.md section 10) but the liver, which waits for the real
  person and blanket, and three steps of the chromatin on the page (Z -6.90, -6.91, -7.37), which wait for the real nucleus and DNA.
