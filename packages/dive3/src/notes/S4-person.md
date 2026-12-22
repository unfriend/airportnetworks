# S4, the person on the blanket

What it is: a made-up adult asleep on the back in the sun, one arm behind the head, about 1.7 m long. Models: `src/models/person.mjs`
with `person-head`, `-body`, `-pose`, `-parts`, `-cloth` (the parts), `-make` (the workshop: a clean cut, a hem, folds),
`-work` (threads). Data: `data/person.bin`. Set: `src/sets/body.js`. Plan: `docs/history/all-the-way-in-3/03-body.md`.

**Sources.** No photograph, scan or person was used. The measures are the plan's table (03-body.md, section 3) and `PL.body` in
`src/sets/places.js`; the skin about the window is `PL.body`'s own surface. The hands are the kit's proof hand
(`tools/forms/proofs/hand.mjs`); the ear and the lips' rolls began as the picnic story's (`packages/picnic/src/data/head.mjs`).
All of it is our own; no licence of others is touched by these files beyond the kit's (tools/forms, see its notices).

**Meshes.** `person.body` (head, hair, glasses, arms, legs, the jumper; 32,572 / 10,300 / 2,300 / 719 triangles) and
`person.trunk` (shirt, bare belly, shorts; some 12,900 / 3,700 / 800 / 400, the window's piece among the finest) stand side by side and
change level together, on the whole figure's width: 354, 151, 30 and 10 px, which is Z .55, .92, 1.62 and 2.1 (`DIVE_PX`, 370 px a
unit; the plan's table counted half of that). Cloth edges hide where they meet, so no seam needs to hold. `person.trunk`'s finest
level has the window's hole, cut along `PL.body.rim('skin')`; `person.lid` (552) is the piece from it with the same edge, point for
point. The coarser levels are whole: the lid is drawn with level 0 only. Each part has a budget of its own (`FINE`, person-parts.mjs);
hems, the hole and the hairline are ribbons of small triangles, so no edge shows teeth. The shade at a hem is worked out from the
distance to the cloth, not from rays: rays gave spots there.

**The set** (`src/sets/body.js`), all from Z but the breath, which is from the story's time:

| Z | What |
| --- | --- |
| 1.95 to .3 | born flat out of the grass; three times a level finer |
| 1.0 to -.3 | the breath: 4 mm, 4.4 s, still by -.3 |
| .02 to -.20 | the trunk turns to glass inside an oval (.165 x .215 m half axes); sleeves, chest and legs stay solid |
| -.34 to -.50 | the lid's veil goes |
| -.42 to -.56 | the glass closes towards the opening and is skin again |
| -.98 to -1.16 | shirt and shorts sink into the skin (`uHow.z`): their edge hung there as a loose strip |
| -1.02 to -1.22 | the whole figure is let go outside in (`leave`, `D3.leave(Z, -1.02, -1.22, 9, 4)`), with the blanket; head, arms, legs and blanket gone at -1.2, its things at -.92, the trunk at -1.62 |

Seen at the joining, the model's own: a small hole in the shorts' crease (P .066, -.062, .042) shows what lies behind; the bowel's lowest loop is
painted the shorts' blue there (`sets/inner.js`) until the cloth is closed.

**The glass is one layer.** `person.glass` is the trunk's own data once more with a see-through material that still writes its depth.
For that the faces stand in the file in the order they hide each other (`nearFirst` in person.mjs, `patched` so that the packer keeps
it), seen from the seat and from the page's camera. A cloth's lining is marked in `aKind.w` (`unlined`, `faceIn`): it comes last and is not there while
its outer side is glass. The veil is worked out at the corners, so the material stays inside the limit test-dive3.mjs holds a wet pixel to (its block M; 227 operations now).
The glass replaces look.js's last line, `gl_FragColor = d3FinO(d3Light(s, V));`: when that line changes, body.js stops with an error
that says so.

**The window's edge** has a thickness: a band of 8 mm goes down from the hole's rim (skin, fat, muscle; `band` in person-cloth.mjs, last in
`person.trunk`'s finest level, marked as a lining, so it is not there while the wall is glass). The skin runs on 90 mm under the shirt's hem,
so that no gap opens there from low down. Close up the grain fades (`uGrainA`, Z -.45 to -.95): nearer than arm's length it read as leather, the weave as a waffle.

**What it needs of others.** What lies under the wall must be drawn from Z .02 or the blanket
shows through the glass; and a cage or wall must close the back from wherever a head looks in, since the trunk's far side is not drawn (the stand-in
`sets/inner.js` does both: the trunk's own outline 7 mm in, closed at both ends, seen from inside alone; the real organs have to keep it). What lies far from the focus goes into the haze (in AR into your room), the far wall
of the cavity among it: `INNER_IN` there draws it in towards the focus, so there is a wall behind the opening until the body goes. The blanket
and its things are in `data/blanket.bin`: build it again after `person.bin` (its dents follow the figure). The shade of the figure on
the wool is the blanket's; the edge for the grass is its anchor `blanket.edge`.

**Illustrative.** The skin's and the clothes' colours, the folds (drawn by hand from the raised arm and the hem, not computed), the
hair (some 180 locks on a shell), the breath. The breast bone, ribs and hip bones show as gentle swellings, not as measured. That skin turns to
glass is our picture.
