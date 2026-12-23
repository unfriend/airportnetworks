# The arm (`sets/arm.js`, `models/arm.mjs` and `arm.py`, `data/arm.bin`)

A right arm in the manner of a museum's anatomical figure: porcelain over hand and forearm, the bare muscles, tendons and bones above a clean cut, an apple on a
block of dark oiled wood.

## What is measured and what is drawn

- **Measured:** the bones (upper arm, forearm, shoulder blade, collar bone), the muscles and the forearm's skin: BodyParts3D 4.0, (c) The Database Center for Life Science,
  licensed under CC Attribution 4.0 International. The meshes are coarse: refined and smoothed here, so a millimetre says nothing.
- **Another source:** the hand and wrist's skin is MakeHuman's base mesh with its own weights (CC0), fitted to BodyParts3D's hand bones, whose own skin is too crude for fingers.
- **Worked out here:** the poses. Joints lie where the bones say (the hinge through the trochlea, the forearm's turn, three joints a finger, the thumb's saddle). The hand closes until all
  five pads touch the apple (within 0.1 mm, the deepest 0.09 mm in). Every muscle is a stack of rings along its fibres, carried through the poses so that tendons keep their length and bellies
  their volume and nothing goes into bone or into a neighbour. From rest to full lift the biceps' long head shortens from 134 to 103 mm and its widest section grows from 12.1 to 16.0 cm2;
  the short head from 119 to 84 mm and from 13.6 to 19.4 cm2; the triceps' long head lengthens from 256 to 276 mm. This is geometry, no simulation of force.
- **Drawn:** the nerve (C5 and C6, the plexus in brief, the musculocutaneous nerve on its textbook course into biceps and brachialis; no other nerve, no vessels, no fat), the cut, the apple, the wood and
  rod, the pale fringes where the shoulder blade's muscles begin, every surface's fine pattern, the trembling (8 a second or so, irregular, from the time alone).
- The small heart is the heart set's own (`data/heartlet.bin`, notes/heart.md), with its beat; `SETS.arm.prep` waits for both files.
- The points of light are the known genes of `NMD_DATA`'s groups; where on its place a point sits means nothing.

## How it moves

`arm.bin` holds ten poses along one path, 0 to 9: grip 0 to 3, lift 3 to 6, giving 6 to 9, and an eleventh for the weak biceps. Loaded (in a Worker), they become one table of numbers that the vertex shader
reads: four poses are blended for the place, two for the normal and the light. The light (how open a point lies, how much of the softbox it sees) is baked for every pose.
So `update` only sets a few numbers; the ropes on their arrival cost most (about 0.1 ms).

## Where it meets the others

- **To `cord`** (29.6 s): what fades here darkens but still hides what is behind it, so as `arm_a` falls the figure sinks 0.55 away from before the slice of the cord.
- **From `heart`** (226 s): the same small heart in the same place, size and beat.
- **To `stack`** (277.6 to 281.8 s): as the genes lift off the figure steps back 0.95 and down 0.21, behind the disc they make; and as the set leaves, its points shrink away (`stay`), for the
  disc's own points stand in the same places.
- **From `twin`** (503.3 to 504.3 s): twin's threads lie at the end where `MUSCLE_DATA.ropeOn` lays them and go by growing thin (`twin_a`); ours lie in the same places and grow as those thin, titin's on the
  rope's skin as there. They are opaque (`silk`), not the kit's threads of light: light adds up, and gold over blue would turn white.

## Two ways to stand

`ARM.left()` looks at `MUSCLE_DATA.join.front`: with x below 0 the hand is on the left and biceps, nerve and shoulder blade are open to the front; with x above 0 (the first join) the lifted hand stands
before the biceps, so those views go round the arm. Both are the same right arm, turned, never mirrored. Each has its own views, signs and fits.
The story uses the first. The second shows more of the arm at once, but `cord`'s model was worked out for the neck of the first (`models/cord.py`), so it would have to be made again.

## Things to know

- The kit's last curve (`fxCurve`) has a pole just below zero, and a smoothed edge carries values a little outside their range: `solid` clamps the baked light, or single pixels come out white or green.
- Fine bumps under a mirror sparkle near an outline: `armWet` blurs where the surface turns faster than the pixels can show.
- The build strips comments out of shaders: never use one as a marker to replace.

## Built again

`arm.py` (its head has the sources, packages and times: about 20 minutes) writes a folder of raw numbers, `ARM_RAW=<that folder>/raw node packages/muscle/src/models/arm.mjs`
packs them. The same input gives the same bytes. After a change to `ends` in the piece `parts`, only the steps from `parts` on are needed (3 minutes).

## Weak

- The subscapularis' fibres bend in even waves, a little like combed hair; the real muscle has several bundles that meet at angles.
- The skin ends in one even shell of porcelain; a real cut would show fat and fascia. That is meant, but it is a figure, not a dissection.
- The collar bone is cut off short, and the shoulder ends there, on purpose.
