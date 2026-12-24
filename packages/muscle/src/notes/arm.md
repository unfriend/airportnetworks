# The arm (`sets/arm.js`, `models/arm.mjs` and `arm.py`, `data/arm.bin`)

A right arm as an anatomist would lay it open: bare muscles, tendons and bones from the shoulder to the wrist, a living hand that keeps its skin, the lower neck where its nerve comes out, an apple on a
small dish. Slim rods of blackened bronze hold it from behind, over a low dark base. The small heart stands where the chest would be, on its own rod.

## What is measured and what is drawn

- **Measured:** the bones (upper arm, forearm, shoulder blade, collar bone, vertebrae C3 to T1 with their discs), 19 muscles of shoulder, upper arm and elbow and 15 more of the forearm with their long tendons: BodyParts3D 4.0, (c) The Database Center for Life Science, licensed under CC Attribution 4.0 International. The meshes are coarse:
  refined and smoothed here, so a millimetre says nothing.
- **Another source:** the hand and wrist's skin is MakeHuman's base mesh with its own weights and unfolding (CC0), fitted to BodyParts3D's hand bones, whose own skin is too crude for fingers.
- **Worked out here:** the poses. Joints lie where the bones say (the hinge through the trochlea, the forearm's turn, three joints a finger, the thumb's saddle). The hand closes until all
  five pads touch the apple (within 0.1 mm). Every muscle is a stack of rings along its fibres, carried through the poses so that tendons keep their length and bellies
  their volume and nothing goes into bone or into a neighbour. From rest to full lift the biceps' long head shortens from 134 to 102 mm and its widest section grows from 12.1 to 16.0 cm2;
  the short head from 119 to 85 mm and from 13.6 to 19.4 cm2; the triceps' long head lengthens from 256 to 276 mm. This is geometry, no simulation of force.
- **Drawn:** the nerve (C5 to C7's roots out between the vertebrae, the plexus in brief, the musculocutaneous nerve on its textbook course into biceps and brachialis; no other nerve, no vessels under the
  skin's edge), the cord in its canal, the skin's edge with its fat and fascia, the hand's creases, veins, nails and blood (at their textbook places, worked out in 3D by `skinmap`; no photograph is in it),
  the apple, the rods and base, the pale fringes where the shoulder blade's muscles begin, the order of the fibres under the shoulder blade, every surface's fine pattern, the trembling (irregular, from the time alone).
- **Left out:** the neck's muscles and the trapezius, which would hide the nerve; the first rib and the top of the breastbone were tried and taken out again (cut off short they looked like a machine's part). The rods stand for them.
- The small heart is the heart set's own (`data/heartlet.bin`, notes/heart.md), with its beat; `SETS.arm.prep` waits for both files.
- The points of light are the known genes of `NMD_DATA`'s groups; where on its place a point sits means nothing.

## Where the skin ends

At the wrist. Skin all along the forearm to the elbow was tried in clay beside it, resting and lifted: it made a pale doll's limb that starts next to the biceps and hid the forearm at work. The cut is made of rings round the wrist: skin
with its thickness, an uneven yellow line of fat, fascia that frays out over the tendons. Écorché arms in the Wellcome Collection (V0008976, V0008977: public domain) end their skin at the same place.

## How it moves

`arm.bin` holds ten poses along one path, 0 to 9: grip 0 to 3, lift 3 to 6, giving 6 to 9, and an eleventh for the weak biceps. Loaded (in a Worker), they become one table of numbers that the vertex shader
reads: four poses are blended for the place, two for the normal and the light. The light (how open a point lies, how much of the softbox it sees) is baked for every pose.
So `update` only sets a few numbers. The hand's skin has two pictures in the same file: its slopes and its tone (blood, nail, tan).

Beside grip, lift, weak and give the timeline has: `arm_run` (where the signal is on the nerve: 0 the cord, 1 the biceps, up to 2 the last third), `arm_stop` (it breaks off at the shoulder), `arm_wake` (a light runs through the
biceps' threads), `arm_cut` (the neck opens between C5 and C6 and a slice of the cord comes out), `arm_pair` (0 to 1 a light from the biceps to the heart, 1 to 2 back again), `arm_ropes` over 1 (the ropes' colours leave muscle and
heart). All are 0 in explore mode, which changes nothing.

## Where it meets the others

- **To `cord`** (29.6 s): the slice that comes out from between C5 and C6 grows into the very slice `cord` begins with (its outline is read from `cord.bin`, its place and size are cord's at `cord_in` 0), so the change of set lies
  under one still picture. If `cord` changes its first view, `SL0` in `sets/arm.js` has to follow. What fades here darkens but still hides what is behind it.
- **From `heart`** (226 s): the same small heart in the same place, size and beat.
- **To `stack`** (277.6 to 281.8 s): as the genes lift off the figure steps back 0.95 and down 0.21, behind the disc they make; and as the set leaves, its points shrink away (`stay`), for the
  disc's own points stand in the same places.
- **From `twin`** (503.3 to 504.3 s): twin's threads lie at the end where `MUSCLE_DATA.ropeOn` lays them and go by growing thin (`twin_a`); ours lie in the same places and grow as those thin, titin's on the
  rope's skin as there. They are opaque (`silk`), not the kit's threads of light: light adds up, and gold over blue would turn white.

## Things to know

- The views `title`, `weak` and `last` have their target at the hand's depth: the page's lens focuses there. `set.stop` 0.5 keeps the heart behind legible.
- The kit's last curve (`fxCurve`) has a pole just below zero, and a smoothed edge carries values a little outside their range: `solid` clamps the baked light, or single pixels come out white or green.
- Fine bumps under a mirror sparkle near an outline: `armWet` blurs where the surface turns faster than the pixels can show.
- The build strips comments out of shaders: never use one as a marker to replace.
- The hand's unfolded skin is open along its own seam (across the palm): a triangle that crosses it must take all its corners from one side (`parts`, "across a seam"), or the whole picture is squeezed into a line.

## Built again

`arm.py` (its head has the sources, packages and steps: 13 minutes in all) writes a folder of raw numbers, `ARM_RAW=<that folder>/raw node packages/muscle/src/models/arm.mjs`
packs them. The steps from `parts` on (2 minutes) give the same bytes again.

## Weak

- The elbow's muscles are pinched where they begin when the arm is bent: seen from below at half a metre they look knotted.
- The hand's skin does not wrinkle more as it closes: its creases are painted once, for a half-closed hand.
- The collar bone and the neck end in the air and are held by rods. That is a collection's way of showing them, but a viewer may wonder.

## With the set `places`

While `places_a` is over 0 (237 to 282 s, and explore mode's view "Five places") the genes stand on the loupes' rims and round them (`placed()`), not at the five places in the arm; the arm's own
five labels are hidden. `places_two` draws the figure in to the left and shows the second one: `ARM.second(geo)` makes it out of the same materials with its own numbers (`uW`, `uK`, `uSlack`,
`uWho`), mirrored by its matrix, the key light mirrored with it. With `places_a` at 0 every picture is what it was before the set came (compared pixel by pixel at 16 seconds, 24 December 2026).
