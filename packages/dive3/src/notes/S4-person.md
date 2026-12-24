# S4, the person on the blanket

What it is: a made-up adult asleep on the back in the sun, one arm behind the head, about 1.7 m long. Models: `src/models/person.mjs`
with `person-head`, `-body`, `-pose`, `-parts`, `-cloth` (the parts), `-hair`, `-drape` and `-wear` (hair, how a cloth is hung, what
is worn), `-make` (the workshop: a clean cut, a hem), `-work` (threads). Data: `data/person.bin`. Set: `src/sets/body.js`. Plan:
`docs/history/all-the-way-in-3/03-body.md`.

**Sources.** No photograph, scan or person was used. The measures are the plan's table (03-body.md, section 3) and `PL.body` in
`src/sets/places.js`; the skin about the opening is `skin()` in `organs-base.mjs`. The hands are the kit's proof hand
(`tools/forms/proofs/hand.mjs`); the ear and the lips' rolls began as the picnic story's (`packages/picnic/src/data/head.mjs`).
All of it is our own; no licence of others is touched by these files beyond the kit's (tools/forms, see its notices).

**Building it.** Body and trunk each take some 95 s of processor time, in four threads. Side by side on a machine that others use too they pass the kit's 90 s
a model (190 to 200 s once); one after the other they do not (78 and 69 s with ten other jobs running): `node tools/forms/run.mjs packages/dive3/src/models/person.mjs --jobs 1`.

**Meshes.** `person.body` (head, hair, glasses, arms, legs, the jumper; 35,356 / 10,300 / 2,300 / 719 triangles) and
`person.trunk` (shirt, bare belly, shorts; some 16,550 / 3,700 / 800 / 520) stand side by side and
change level together, on the whole figure's width: 354, 151, 30 and 10 px, which is Z .55, .92, 1.62 and 2.1 (`DIVE_PX`, 370 px a
unit; the plan's table counted half of that). Cloth edges hide where they meet, so no seam needs to hold. `person.trunk`'s finest
level is without the piece of skin under the arch of the ribs; `person.patch` is that piece, drawn with level 0 only. It has two places
for every point, the closed belly and the skin drawn apart (see `S5.md`). The coarser levels are whole. The finest level of both
is stored in the order it may go over the opened belly (`going`, person.mjs): from Z -1.15 on what no eye on the way can see, by rays from where a head may be (`seenTo`: legs behind hips, backs of things; 20,000 triangles of it by -1.33). Each part has a budget of its own (`FINE`, person-parts.mjs);
hems and the hairline are ribbons of small triangles, so no edge shows teeth. The shade at a hem is worked out from the
distance to the cloth, not from rays: rays gave spots there.

**The set** (`src/sets/body.js`), all from Z but the breath, which is from the story's time:

| Z | What |
| --- | --- |
| 1.95 to .3 | born flat out of the grass; three times a level finer |
| 1.0 to -.3 | the breath: 4 mm, 4.4 s, still by -.3 |
| -.46 to -.97 | the skin over the liver draws apart (`bodyOpen`) |
| -.5 to -1.515 | it moves over the liver with all that is outdoors (`PL.body.lift`, S5.md) and stands in the blue hour, whole, until one is under the belly's wall and none of it is seen any more (`UNDER`; on a page -1.24, in AR -.99) |

**The clothes are hung, not drawn** (`person-wear.mjs`, `person-drape.mjs`): a T-shirt and shorts a little larger than the body are let
down on it, some 240 steps of a net of threads that may not stretch, may bend a little, and lie on the body and on themselves; the
folds are what comes out. The shirt has ridden up to the lower ribs (`hemY`). Then the tailor: every edge is turned over (`turned`: a
round edge and an inner side), a band with a groove runs along hem, neck and sleeves, the shorts have a waistband with loops, a fly, a
button, pockets and turned-up legs. A cloth's inner side is marked (the fourth of `kind`): from the second level on it is left out,
and `tucked` puts it back where thinning let it through. `IRON` lists the three dents that were as deep as wide: all shade, they looked
like holes. The skin runs on 90 mm under the hem; at the shorts it goes over, from three
fingers above the band's edge, to what the shorts hang on (`hips`, `person-wear.mjs`), a millimetre under the cloth, and sinks below the edge. The band bridges what is hollow between the hip bones and presses in what
stands out: with the body's own skin there one saw a black slot of 7 to 12 mm under the band, or a tab of skin lay over it by the hip.
Close up the grain fades (`uGrainA`, Z -.45 to -.95): nearer than arm's length it read as leather, the weave as a waffle.

**What it needs of others.** The blanket
and its things are in `data/blanket.bin`: build it again after `person.bin` (its dents follow the figure). The shade of the figure on
the wool is the blanket's; the edge for the grass is its anchor `blanket.edge`.

**The hair** (`person-hair.mjs`; new on 23 December 2026: the one combed sheet with swells on it was a helmet) is a low dark skin with some
190 locks on it, each a narrow leaf of six rows that starts under its neighbours, runs the way the hair is combed (`comb`: from a parting that
is no straight line and the crown's whorl to the hairline) and ends in a point of its own; then loose ones before and over the ears and on the
jumper, and 60 single hairs that stand off against the sky. The strands are the grain's hair tile (8), laid along each lock by its uv
(`D3_STRAND` in look.js; `SPAN` here and the 48.0 there are one number). Leaves half as long read as feathers.

**The skin** has its places: redder at the ribs, hips, navel, knees, elbows, heels, knuckles, nose and ears, paler on the belly, brown on forearms
and shins with an edge where the sleeve ends, a pink line where the shirt has ridden up, the print of the band; seven moles (`moles`), and some 330 fine hairs on
the near forearm (`down`), which one sees at grazing light only. In the material (`BODY_SKIN`, body.js): creases that cross (tile 0), blood
in slow patches and freckles (both in the hair's tile, where a strand has no use for them; the fourth of a skin's `kind` says how many freckles).
On the belly the blood's share is small (0.2): with 0.4 it was a rash. The red line between light and shade is taken back by 0.6
(whole on cloth): full, the near arm was orange. The belly's muscles are half as deep as they were, a soft round over the band instead.

**The cloth** has slack where it has a cause for it (`person-wear.mjs`: the arm pits, the ridden-up hem; less on the side that lies on the wool, where it crumpled),
a seam round each arm hole, two rows of stitches along the hem, and at its hems the sun comes through (`edgeOf`, person.mjs). The shorts are rubbed pale on their ridges and dark
in their folds (`bow`).

**Illustrative.** The skin's and the clothes' colours, the hair, the breath. The breast bone, the arch of the ribs with the soft pit under it and the hip bones show as gentle
swellings (`archH`, person-body.mjs), not as measured.

- **Inside the shorts' band** lies more of the same cloth, from the band in under the skin (`shade`, `person-wear.mjs`): from the seat,
  looking back low over the belly at Z -1.4, one saw through under the band to the far side, and black by the hip. It is paler than the shorts, since
  hardly any light comes in there.
