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
| `sets/look.js` | `PLOOK`: the shared uniforms, the GLSL every program pastes in (tone writing sRGB itself, the sky and the world in a reflection, the glint in the scene's frame per eye, wrap, transmission, the hemisphere, the noise lookups, the tiles' bump), the noise and the four tiles made at the load, scene.bin read into geometries and shade maps, `plMat`, the switches (`picnic.*` through `HOST.bench.ab`) |
| `sets/meadow.js` | `SETS.meadow`: ground, grass, flowers, park and sky (five programs); the load's own jobs (`MEADOW_JOBS`); the page's views |
| `sets/rug.js` | `SETS.rug`: the blanket and the picnic things (blanket, gloss and craft programs) |
| `sets/person.js` | `SETS.person`: skin, hair and cloth (three programs); its update calls `PGLASS.frame` |
| `sets/glass.js` | `PGLASS` (a helpers file, after the look): the glass test (bench switch `picnic.glass`): nothing made until it is first on or a bench job sets it (to any value: then made and sent to the card hidden); then the skin drawn as glass over scene.bin's own geometry with `data/glass.bin`'s organs and skin under the shirt, and the shirt (at 2) drawn as glass or (at 3) left out, the shorts and jumper split off the cloth; the layers change only once glass.bin has come; one program (`picnic.glass`) |
| `glass/organs.mjs`, `glass/gen_glass.mjs` | the generator of `data/glass.bin` (Node, our own code, with `data/`'s fields, nets, decimation and bakes; a hash of its own, so scene.bin never changes for it): the liver under the right ribs moulded to the wall's inside, the ribs, cartilages, breastbone and spine as tubes at a depth under the torso, the window just below the right costal margin and its carved slab (skin, the fat's lobules between septa, a fascia, the muscle's fascicles, the peritoneum), the skin under the shirt; and the checks the generator and the test share (`glassChecks`) |
| `data/*.mjs` | the generator of `data/scene.bin` (Node, our own code): signed distance fields (`sdf.mjs`), the person (`person.mjs`: the body, the hands and feet, the paint and the decimation's weights; `head.mjs`: the sculpted head, ears and face, its paint), hair, clothes and props (`hair.mjs`, `cloth.mjs`, `props.mjs`), sparse surface nets (`nets.mjs`), quadric decimation with region weights (`qem.mjs`), a BVH and the bakes (`bvh.mjs`, `bake.mjs`), the file's layout (`pack.mjs`) and the driver (`gen_scene.mjs`) |
| `timeline.json`, `text.json` | the chapters (here 0 to 16 s, close 16 to 32 s, made 32 to 48 s), the timed changes (the sets shown, the panel lines, four labels, the page's camera) and the words |
| `engine/e2_scene.js` | the scene (no lights used by the sets, the stars hidden, a wide camera), the page's life-size camera |
| `engine/e3_story.js`, `engine/e4_explore.js` | the story's panel text, and explore mode: the Scene tab (the page's views, what is in it, the credit) and the Look tab (this device's look, `PLOOK.X`: never in `collab.state()`) |
| `engine/e5_xr.js` | the headset: life size on the floor (the floor plane where the session gives one, else 1.6 m below the head) |
| `engine/e6_panels.js` | a whole copy of the default panel parts (`tools/engine/defaults/e6_panels.js`) with the picnic's own hint under the story: the grip carries the panel, never the scene |
| `minis.js` | the miniature `picnic.blanket` (the stations' icon), built into `../minis.js` by `node tools/lowpoly/build.mjs --only picnic` |
| `test-data.mjs` | the data's own test (Node) |
| `test-picnic.mjs` | the scene's own test: scene.bin's and glass.bin's hashes, its bakes in range and the organs where they lie (Node), then in a headless page the shaders compiled and no load job's call over 18 ms, two updates at one t giving the same uniforms and draw order, the park's sway reading the time alone, the caps (triangles, draws, programs), every vertex at least 0.35 m from the seat's head with the floor 1.6 m and 1.0 m below it, and the Look tab and the draw order switch leaving `collab.state()` alone |

From the repository's root:

```
node packages/picnic/src/data/gen_scene.mjs           # writes data/scene.bin (about a minute; --part <name> runs one part,
                                                      # cached in --cache <dir>, the system's temporary folder by default)
node packages/picnic/src/data/gen_scene.mjs --check   # whether data/scene.bin is the one the sources make (by their hash)
node packages/picnic/src/glass/gen_glass.mjs          # writes data/glass.bin, the glass test's organs (about a minute)
node packages/picnic/src/glass/gen_glass.mjs --check  # whether data/glass.bin is current (src/glass, src/data, sets/data.js)
node packages/picnic/src/build.mjs && node tools/packages/scan.mjs
node tools/lowpoly/build.mjs --only picnic            # after a change to src/minis.js
node packages/picnic/src/test-data.mjs
node packages/picnic/src/test-picnic.mjs              # about 15 s (a headless page; --no-browser: the files' checks alone)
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

The switches the bench may set, their defaults and the budgets: `../README.md`.

**Tried and taken out (21 December 2026)**. Three more values of `picnic.far` were built and measured on q3x
(`docs/headset-runs.md` part 127): 2 left out the park's triangles that face away from the seat and the lawn behind the
tree line, 3 worked the light out at the vertices, and 4 did both. Fewer triangles saved nothing; the light at the
vertices saved 0.12 to 0.16 ms but dimmed the backlit crown rims, and none met the 0.55 ms mark, so most of the cost
seems to be covering the view at all. The code is in commits `98449e01` and `d668bcbb`.
