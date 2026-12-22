# S4, the person on the blanket

What it is: a made-up adult asleep on the back in the sun, one arm behind the head, about 1.7 m long. Models: `src/models/person.mjs`
with `person-head`, `-body`, `-pose`, `-parts`, `-cloth` (the parts), `-make` (the workshop: a clean cut, a hem, folds),
`-work` (threads). Data: `data/person.bin`. Set: `src/sets/body.js`. Plan: `docs/history/all-the-way-in-3/03-body.md`.

**Sources.** No photograph, scan or person was used. The measures are the plan's table (03-body.md, section 3) and `PL.body` in
`src/sets/places.js`; the skin about the window is `PL.body`'s own surface. The hands are the kit's proof hand
(`tools/forms/proofs/hand.mjs`); the ear and the lips' rolls began as the picnic story's (`packages/picnic/src/data/head.mjs`).
All of it is our own; no licence of others is touched by these files beyond the kit's (tools/forms, see its notices).

**Meshes.** `person.body` (head, hair, glasses, arms, legs, the jumper) and `person.trunk` (shirt, bare belly, shorts) stand side
by side and change level together, on the whole figure's width; cloth edges hide where they meet, so no seam needs to hold.
`person.trunk`'s finest level has the window's hole, cut along `PL.body.rim('skin')`; `person.lid` is the piece from it and has
the same edge, point for point. The coarser levels are whole: the lid is drawn with level 0 only.

**Illustrative.** The skin's and the clothes' colours, the folds (drawn by hand from the raised arm and the hem, not computed),
the hair (about 420 locks on a shell). The breast bone, ribs and hip bones show as gentle swellings, not as measured.

**Not there yet (the next stage).** The skin turning to glass, the lid opening, the breath, the hand-over to what lies under the
wall. The lid is only hidden from Z -0.42 on. `person.blanket`, `person.things` and the picture `wool` are place holders for the
blanket's builder (marked in `person.mjs`); the anchor `blanket` is final. The shade of the figure on the blanket is not baked.
