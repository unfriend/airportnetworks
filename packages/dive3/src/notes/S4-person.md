# S4, the person on the blanket

What it is: a made-up adult asleep on the back in the sun, one arm behind the head, about 1.7 m long. Models: `src/models/person.mjs`
with `person-head`, `-body`, `-pose`, `-parts`, `-cloth` (the parts), `-hair`, `-drape` and `-wear` (hair, how a cloth is hung, what
is worn), `-make` (the workshop: a clean cut, a hem), `-work` (threads). Data: `data/person.bin`. Set: `src/sets/body.js`. Plan:
`docs/history/all-the-way-in-3/03-body.md`.

**Sources.** No photograph, scan or person was used. The measures are the plan's table (03-body.md, section 3) and `PL.body` in
`src/sets/places.js`; the skin about the opening is `skin()` in `organs-base.mjs`. The hands are the kit's proof hand
(`tools/forms/proofs/hand.mjs`); the ear and the lips' rolls began as the picnic story's (`packages/picnic/src/data/head.mjs`).
All of it is our own; no licence of others is touched by these files beyond the kit's (tools/forms, see its notices).

**Meshes.** `person.body` (head, hair, glasses, arms, legs, the jumper; 31,754 / 10,300 / 2,300 / 719 triangles) and
`person.trunk` (shirt, bare belly, shorts; some 16,300 / 3,700 / 800 / 350) stand side by side and
change level together, on the whole figure's width: 354, 151, 30 and 10 px, which is Z .55, .92, 1.62 and 2.1 (`DIVE_PX`, 370 px a
unit; the plan's table counted half of that). Cloth edges hide where they meet, so no seam needs to hold. `person.trunk`'s finest
level is without the round piece of skin over the liver; `person.patch` is that piece, drawn with level 0 only. It has two places
for every point, the closed belly and the skin drawn apart (see `S5.md`). The coarser levels are whole. The finest level of both
is stored in the order the air takes it over the opened belly (`going`, person.mjs: its table belongs to `BODY_FAR` in
`sets/body.js`). Each part has a budget of its own (`FINE`, person-parts.mjs);
hems and the hairline are ribbons of small triangles, so no edge shows teeth. The shade at a hem is worked out from the
distance to the cloth, not from rays: rays gave spots there.

**The set** (`src/sets/body.js`), all from Z but the breath, which is from the story's time:

| Z | What |
| --- | --- |
| 1.95 to .3 | born flat out of the grass; three times a level finer |
| 1.0 to -.3 | the breath: 4 mm, 4.4 s, still by -.3 |
| -.46 to -.97 | the skin over the liver draws apart (`bodyOpen`) |
| -.7 to -1.62 | all of it goes soft with distance into the air (`BODY_FAR`); nothing is let go by a table of its own |

**The clothes are hung, not drawn** (`person-wear.mjs`, `person-drape.mjs`): a T-shirt and shorts a little larger than the body are let
down on it, some 240 steps of a net of threads that may not stretch, may bend a little, and lie on the body and on themselves; the
folds are what comes out. The shirt has ridden up to the lower ribs (`hemY`). Then the tailor: every edge is turned over (`turned`: a
round edge and an inner side), a band with a groove runs along hem, neck and sleeves, the shorts have a waistband with loops, a fly, a
button, pockets and turned-up legs. A cloth's inner side is marked (the fourth of `kind`): from the second level on it is left out,
and `tucked` puts it back where thinning let it through. `IRON` lists the three dents that were as deep as wide: all shade, they looked
like holes. The skin runs on 90 mm under the hem; under the shorts' band it sinks in from 10 mm above the band's edge on, or a tab of skin lies over the band by the hip.
Close up the grain fades (`uGrainA`, Z -.45 to -.95): nearer than arm's length it read as leather, the weave as a waffle.

**What it needs of others.** The blanket
and its things are in `data/blanket.bin`: build it again after `person.bin` (its dents follow the figure). The shade of the figure on
the wool is the blanket's; the edge for the grass is its anchor `blanket.edge`.

**The hair** (`person-hair.mjs`) is one combed sheet that rises out of the skin along the forehead (its first millimetres in the
skin's own tone: no line, no fringe of flakes), parted, with broad locks as swells of the same sheet, and ten loose locks on the
jumper behind. Single locks along the forehead were tried twice and looked like teeth.

**The skin** has its places: redder at the knees, elbows, heels, knuckles, nose and ears, paler on the belly, brown on forearms and
shins; two slow clouds of tone more in the material (`BODY_SKIN`, body.js). The red line between light and shade is taken back by 0.6
(whole on cloth): full, the near arm was orange. Hairs are finer than a pixel at every distance the story has
and are not drawn: on the shins they are a tone.

**Illustrative.** The skin's and the clothes' colours, the hair, the breath. The breast bone, ribs and hip bones show as gentle
swellings, not as measured.

- **Inside the shorts' band** lies more of the same cloth, from the band in under the skin (`shade`, `person-wear.mjs`): from the seat,
  looking back low over the belly at Z -1.4, one saw through under the band to the far side, and black by the hip.
