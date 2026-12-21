# On the blanket: its sources

This folder is the `src/` of the story package `packages/picnic/` (the Cloud Forest study's test scene, plan row CF),
begun with `node tools/packages/new.mjs` from the plain template and then given its own scene and headset files
(`engine/e2_scene.js`, `engine/e5_xr.js`, `engine/e6_panels.js`) and no field rows, so it is not held to the template's
shape (the own test `tools/engine/test-extend.mjs` holds only the stories still made from one). One person asleep on a
picnic blanket in a park in the evening sun, life size at your feet: a test of how real a scene can look in a headset.
The look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code of theirs is
copied.

| File | What is there |
| --- | --- |
| `sets/data.js` | `PICNIC_DATA`: the frame (metres; the floor under the seat, +y up, -z ahead), the sun, the blanket, the person's frame, the picnic things, the near trees and the tree line (`sunVisTrees`: the pool of sun), the grass, the flowers, the shade maps' boxes; read by the story and by the generator |
| `sets/look.js` | `PLOOK`: the shared uniforms, the GLSL every program pastes in (tone writing sRGB itself, the sky and the world in a reflection, the glint in the scene's frame per eye, wrap, transmission, the hemisphere, the noise lookups, the tiles' bump), the noise and the four tiles made at the load, scene.bin read into geometries and shade maps, `plMat`, the switches (`picnic.*` through `HOST.bench.ab`); `VLIT`, the tone and two light helpers again for the vertex stage (picnic.far 3 and 4) |
| `sets/meadow.js` | `SETS.meadow`: ground, grass, flowers, park and sky (five programs); the load's own jobs (`MEADOW_JOBS`, the far park's second layouts among them: `parkFew`); the switch `picnic.far`'s draw ranges and the far 3 paths in the park's and the ground's shaders; the page's views |
| `sets/rug.js` | `SETS.rug`: the blanket and the picnic things (blanket, gloss and craft programs) |
| `sets/person.js` | `SETS.person`: skin, hair and cloth (three programs) |
| `data/*.mjs` | the generator of `data/scene.bin` (Node, our own code): signed distance fields (`sdf.mjs`), the person (`person.mjs`: the body, the hands and feet, the paint and the decimation's weights; `head.mjs`: the sculpted head, ears and face, its paint), hair, clothes and props (`hair.mjs`, `cloth.mjs`, `props.mjs`), sparse surface nets (`nets.mjs`), quadric decimation with region weights (`qem.mjs`), a BVH and the bakes (`bvh.mjs`, `bake.mjs`), the file's layout (`pack.mjs`) and the driver (`gen_scene.mjs`) |
| `timeline.json`, `text.json` | the chapters (here 0 to 16 s, close 16 to 32 s, made 32 to 48 s), the timed changes (the sets shown, the panel lines, four labels, the page's camera) and the words |
| `engine/e2_scene.js` | the scene (no lights used by the sets, the stars hidden, a wide camera), the page's life-size camera |
| `engine/e3_story.js`, `engine/e4_explore.js` | the story's panel text, and explore mode: the Scene tab (the page's views, what is in it, the credit) and the Look tab (this device's look, `PLOOK.X`: never in `collab.state()`) |
| `engine/e5_xr.js` | the headset: life size on the floor (the floor plane where the session gives one, else 1.6 m below the head) |
| `engine/e6_panels.js` | a whole copy of the default panel parts (`tools/engine/defaults/e6_panels.js`) with the picnic's own hint under the story: the grip carries the panel, never the scene |
| `minis.js` | the miniature `picnic.blanket` (the stations' icon), built into `../minis.js` by `node tools/lowpoly/build.mjs --only picnic` |
| `test-data.mjs` | the data's own test (Node) |
| `test-picnic.mjs` | the scene's own test: scene.bin's hash and its bakes in range (Node), then in a headless page the shaders compiled and no load job's call over 18 ms, two updates at one t giving the same uniforms and draw order, the park's sway reading the time alone, the caps (triangles, draws, programs), every vertex at least 0.35 m from the seat's head with the floor 1.6 m and 1.0 m below it, and the Look tab and the draw order switch leaving `collab.state()` alone; the far park's values (I in Node: far 1's arrays and first layout as they were, by a hash, and far 2's layouts; D, E, G and J in the page: each value's triangles, draws and draw ranges, two updates at one t, AR, and the pictures: far 2 the same as far 1 from the seat's head at eight headings and low at the tree line's foot, far 3 within a small mean of it, far 4 as 3, and a note of what 2 loses walked 7 and 10 m out) |

From the repository's root:

```
node packages/picnic/src/data/gen_scene.mjs           # writes data/scene.bin (about a minute; --part <name> runs one part,
                                                      # cached in --cache <dir>, the system's temporary folder by default)
node packages/picnic/src/data/gen_scene.mjs --check   # whether data/scene.bin is the one the sources make (by their hash)
node packages/picnic/src/build.mjs && node tools/packages/scan.mjs
node tools/lowpoly/build.mjs --only picnic            # after a change to src/minis.js
node packages/picnic/src/test-data.mjs
node packages/picnic/src/test-picnic.mjs              # about 6 s (a headless page; --no-browser: the Node checks alone, A, B and I)
node tools/packages/check.mjs packages/picnic --load
```

The generator: `gen_scene.mjs` runs its parts in order (`skin`, `hair`, `cloth`, `rug`, `things`, then `bake` over a BVH
of them all and `maps`, the two shade maps), then packs them; each part is cached under the hash of the generator's
sources, `sets/data.js` and its parameters (`--part <name>` runs one, from the cache what it needs), so a run that
finds its parts cached is quick, and a change to any of those files makes every part again: about two minutes here, 3 to 5
on a slower machine (each part well under the 590 s a command may take). `data/scene.bin` is a JSON header (the hash, each mesh's
arrays, boxes and counts, the two shade maps) and its aligned typed arrays (`data/pack.mjs`); `--check` compares the
hash, not the bytes, since floating point may differ between Node versions. Commit `data/scene.bin` with its sources.

Where the person meets the rest (stage B fixes): the blanket's wool is pressed up to the body's underside, not by a
fixed depth (`props.mjs`, `blanketPress`: on a 1 cm grid, the body's lowest point traced from below, the wool 2 mm into
the skin there and smoothed over 4.5 cm; the blanket's grid 160 x 128), so the hands, heels and toes rest in it; skin
corners more than 1.5 mm under the wool or 2.5 mm under the clothes and hair are dropped before the decimation. The
left forearm and hand are joined to the body with no blend (a blend swelled them into the shirt), and the shirt and the
shorts are kept 0.6 mm off them (`P.restL`). The shorts' legs end in a hollow 1.6 cm deep round the thigh (`cloth.mjs`,
`opening`), never nearer than 5 mm to the outer cloth and never inside the pelvis's band, where the raised thigh's
shorts go on past the leg's hem (a hollow there left a skin thinner than the 3 mm cells, holed, the unlit thigh black
through it). The header's `buttons` (`r`, the axes `u` and `v`, the centres `c`) gives the cloth shader its holes and
rim (`sets/person.js`, `PL_BTN`: the rest position `vP0`, so the breath does not slide them).

## The far park's variants (`picnic.far` 2 to 4)

The far park (the near trees, the tree line and the ground past 8 m) cost 0.75 ms a frame on q3x at 120 Hz against its
mark of 0.55 ms (headset runs part 122; the Cloud Forest test scene, plan row CF, 21 December 2026). A reading of where
it goes (one Quest 3 eye drawn in software from the load's own jobs) found 36,413 triangles an eye, only about 30 % of
them facing the eye and inside it, and about 1.8 M fragment invocations an eye at about 170 operations each, a third of
that the tone and sRGB (crowns 45 %, tree line 32 %, far ground 18 %, trunks 5 %); its split of the 0.75 ms (pixels
about 0.45, triangles about 0.25) is an estimate. Its critic held the pixels the larger and surer share and the
triangle side unproven, so two cheap, separate variants were built, each a measure of one side, and a third of both.
Every value is read every frame (`PLOOK.tick`, a whole number in `uSw2.z`); 1 stays the default and the Look tab writes
1 and 0; 2 to 4 are for the bench's A/B rounds.

| Value | What it draws | Triangles an eye (headless, the whole scene) | Draws |
| --- | --- | --- | --- |
| 0 | no park, no sky, the ground's near rings | 118,017 | 9 |
| 1 | the park, the ground and the sky as they were (the first layout of each index, the same arrays: test I's hash) | 154,958 | 11 |
| 2 | the second layouts: the same picture from the room with 9,391 fewer triangles | 145,567 | 11 |
| 3 | as 1, the park and the lawn past 12 m lit and toned at their vertices | 154,958 | 11 |
| 4 | 2 and 3 together | 145,567 | 11 |

- **2, fewer triangles** (`parkFew`; the ground's job). The park's triangles again, written after the first layout in
  its index (the draw range picks one), less the 8,660 of 32,957 whose plane has the seat's head (0, 1.2, 0) more than 4
  m behind it: they face away from every eye within 4 m of it, so the GPU culls them anyway, but only after fetching
  and placing them for each eye. Each near tree's core is drawn before its trunk and limbs (their parts inside it then
  fail the depth test unshaded). The ground's index gets its near rings again and then its far rings less the 731 of
  3,456 triangles wholly past the tree line's foot (its front row stands at least 1.15 m inside `lineR` and reaches below
  the ground; a triangle goes when its nearest point is past `lineR` less 1 m all along its azimuths). Nothing depends on
  where the head is: the layout is made once at the load, and the picture from the room is 1's (test J: the same within
  0.05 % of the pixels at the seat's head facing every 45 degrees, and low, 0.4 m up, at the tree line's foot where the
  ground was trimmed: the sun's gap, its slope's and its sector's edges and the widest spacing between the near trees;
  in the fix round's run 1 pixel differed at one heading, none elsewhere). So 2 and 4 are the seat's and the room's:
  walked out with the sticks in VR (or the page's camera taken far out) a near crown's far side shows open (test J's
  note, looking at the nearest tree from its side: 1,333 of 256,000 pixels differ from 1 at 7 m from the seat, 3,849 at
  10 m), and neither is made the default without an answer for walking (a margin of 8 m would leave out only 4,621 of
  the 8,660 triangles, about half the saving). The design's per-eye window of sectors (a draw hook) was not built: the
  critic found it removed only triangles the GPU already rejects cheaply, and it would hang on the head's pose.
- **3, light at the vertices**. The park's vertex stage works out the light the fragment stage works out for 1 (the
  wrapped sun, the sky, the light through the leaves, the rim, the haze) and tones it at four levels of the noise's
  factor on the albedo (0.45 to 1.56: the bark's span and the leaves'); the fragment stage reads the noise and evaluates
  the cubic through the four toned colours (within one level of 255 of toning each pixel). The cubic goes on in its
  Newton form, the first level and its three differences made at full precision in the vertex stage, so the park's
  half-precision fragment stage multiplies by no large weights that cancel (at worst under 0.36 levels of 255 in a
  simulation of half precision at each operation, against 0.57 for the four weights first built; the fix round, 21
  December 2026). The same varyings carry them (red in `vC`, green in `vL`, blue in `vV` and `vH.x`, each the level and
  its differences; the leaf share in `vH.y`), so 1 keeps its own; both stages branch on the uniform alone. The lawn past
  12 m (one noise lookup there, no map, the trees' shade alone) does the same at four levels of each channel's albedo.
  The fragment work there falls from about 170 operations (the park) and 130 (the ground, at full precision) with about
  14 slow ones (divides, logarithms, powers, square roots) to about 30 and 50 with none as first built, and by about 13
  and 35 more with the Newton form (a dot product a channel for the park, three multiply-adds a channel for the lawn,
  where the four weights took about 30 and 55). Every part of the park takes it, the crowns too (the critic's widening:
  they are the largest share), the trunks with them (5 % of the work, one program path with no branch on the kind). The
  tone and the two light helpers are written once for both stages (`PLOOK.VLIT`). No program is added (11).
- **4**: both; it draws 3's picture with 2's triangles.

The look of 3 against 1, headless (640 x 400, software graphics, no multisampling), over the far's pixels: a mean
difference of 0.25 to 0.35 levels of 255, a 99th percentile of 5 to 12, at most 21 to 65 in a few hundred pixels: the
rims of crowns lit from behind and patches of the tree line's tall quads, where the light now changes linearly across a
triangle. Test J holds a mean of at most 1 and a 99th percentile of at most 16 at the seat's two views. Only the
headset can say whether it shows, and the look of 3 and 4 there is untested: headless graphics run the park's
half-precision stage at full precision. In their A/B rounds look for banding in the shaded crowns and the tree line; if
it shows, the cubic's basis (`s`, `w` in the park's fragment stage) goes to full precision (`highp`), the noise lookup
and the colour staying at half.

What the bench measures, at 120 Hz in AR, ABBA as part 122: 2 against 1 (the triangle side: the tris column 145.6k against
155.0k), 3 against 1 (the fragment side, the same triangles), 4 against 0 at the fixed and the near view against the
mark (0.55 ms, about 6.6 % at 120 Hz), then at 90 Hz. Expected, from the reading and its critic (both estimates, the
split unknown within a factor of two): 2 saves about 0.03 to 0.08 ms (the triangles it leaves out are ones the GPU
culls early), 3 about 0.15 to 0.35 ms, 4 lands at about 0.35 to 0.55 ms.

First, though, 1 against 0 again with this build: the park's and the ground's vertex stages now carry far 3's paths for
every value (four tones behind a uniform branch, the ground 12 more varying floats), and the Quest's GPU sets aside
registers and output space for the largest path, not the one taken, so 1 itself may cost more than part 122's 0.75 ms.
Each value is compared with this build's 1 (and 0), never with part 122. If 1 has grown, far 3's light goes to a
program of its own for the park (a material swapped per value: 12 programs, the cap; one for the ground as well would
pass it), decided on that measurement. The load in a headset is untested too: the ground's job takes three calls and
the park's second layout one more (here the ground's last call, the mesh and its trim, 9 ms, the second layout 3 ms;
the whole load's steps 0.40 s over 58, 0.92 s from the page's start to the last step); read the bench's load time on
this build's first run against the earlier ones (the mark: the whole build at most 1.0 s).

Held back: coarser front clumps (about 0.03 ms, faceted outlines) and a picture of the tree line on a band (a bake, a
program, 4 MB).

The switches the bench may set, their defaults and the budgets: `../README.md`.
