# On the blanket: its sources

This folder is the `src/` of the story package `packages/picnic/` (the Cloud Forest study's test scene, plan row CF),
begun with `node tools/packages/new.mjs` from the plain template and then given its own scene and headset files
(`engine/e2_scene.js`, `engine/e5_xr.js`) and no field rows, so it is not held to the template's shape (the own test
`tools/engine/test-extend.mjs` holds only the stories still made from one). One person asleep on a picnic
blanket in a park in the evening sun, life size at your feet: a test of how real a scene can look in a headset. The look
follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code of theirs is copied.

| File | What is there |
| --- | --- |
| `sets/data.js` | `PICNIC_DATA`: the frame (metres; the floor under the seat, +y up, -z ahead), the sun, the blanket, the person's frame, the picnic things, the near trees and the tree line (`sunVisTrees`: the pool of sun), the grass, the flowers, the shade maps' boxes; read by the story and by the generator |
| `sets/look.js` | `PLOOK`: the shared uniforms, the GLSL every program pastes in (tone writing sRGB itself, the sky and the world in a reflection, the glint in the scene's frame per eye, wrap, transmission, the hemisphere, the noise lookups, the tiles' bump), the noise and the four tiles made at the load, scene.bin read into geometries and shade maps, `plMat`, the switches (`picnic.*` through `HOST.bench.ab`) |
| `sets/meadow.js` | `SETS.meadow`: ground, grass, flowers, park and sky (five programs); the load's own jobs (`MEADOW_JOBS`); the page's views |
| `sets/rug.js` | `SETS.rug`: the blanket and the picnic things (blanket, gloss and craft programs) |
| `sets/person.js` | `SETS.person`: skin, hair and cloth (three programs) |
| `data/*.mjs` | the generator of `data/scene.bin` (Node, our own code): signed distance fields (`sdf.mjs`), the person, hair, clothes and props (`person.mjs`, `hair.mjs`, `cloth.mjs`, `props.mjs`), sparse surface nets (`nets.mjs`), quadric decimation with region weights (`qem.mjs`), a BVH and the bakes (`bvh.mjs`, `bake.mjs`), the file's layout (`pack.mjs`) and the driver (`gen_scene.mjs`) |
| `timeline.json`, `text.json` | the chapters, the timed changes and the words |
| `engine/e2_scene.js` | the scene (no lights used by the sets, the stars hidden, a wide camera), the page's life-size camera |
| `engine/e3_story.js`, `engine/e4_explore.js` | the story's text and explore mode |
| `engine/e5_xr.js` | the headset: life size on the floor (the floor plane where the session gives one, else 1.6 m below the head) |
| `test-data.mjs` | the data's own test |

From the repository's root:

```
node packages/picnic/src/data/gen_scene.mjs           # writes data/scene.bin (about a minute; --part <name> runs one part,
                                                      # cached in --cache <dir>, the system's temporary folder by default)
node packages/picnic/src/data/gen_scene.mjs --check   # whether data/scene.bin is the one the sources make (by their hash)
node packages/picnic/src/build.mjs && node tools/packages/scan.mjs
node packages/picnic/src/test-data.mjs
node tools/packages/check.mjs packages/picnic --load
```
