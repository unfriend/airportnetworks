# The flock (`packages/flock/main.js`)

Starlings at dusk, flying all around you: a short story (about two minutes), then the flock flies on in explore mode for
as long as you stay. Built like the tour and the muscle story: edit the sources here, then

```sh
node packages/flock/src/build.mjs          # writes packages/flock/main.js
node packages/flock/src/build.mjs --check  # exits 1 if packages/flock/main.js is out of date
node packages/flock/src/build.mjs --full <file> # the whole program the shell puts together (main.js is the story's own code)
```

and bump `VERSION` in `sw.js`.

| Path | What it is |
| --- | --- |
| `sets/flock.js` | the one set: the simulation, the birds and the falcon, the sky, the land, the reeds, the network links (manifest: `sets/flock.md`) |
| `engine/` | the tour's engine parts, adapted: one scene and no Proteins tab, life-size placement in a headset, a camera that follows the flock on a screen, the trigger or a click sends a falcon; the start in steps for the shell's loading bar (`LOAD` in `e7_app.js`, as in every engine) |
| `build.mjs` | puts the shared kit (`tools/engine/kit.js`), the set and the engine parts together |
| `harness.html`, `shot.mjs`, `sweep.mjs` | the set on its own (`harness.html?set=flock&cam=0,-26,0.25,0,1.6,0&follow=1&anim=1`; `follow` aims at the flock, `fov` sets the lens) and screenshots, as in `packages/lbi/src` |

Serve the repository root (`python3 -m http.server 8123`) and run the tools from this folder
(`node shot.mjs flock "<query>|<query>" <prefix>`, `node sweep.mjs <prefix> "3,28,45"`); shots go to `shots/`.

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The story's own `src/engine/e2_scene.js` lights times `THREE.COMPAT.LIGHT` (1 on r128, pi on r187, whose lights are
physical), as the shared engine's. `story.json`'s `needs` is 365 (the story reads `THREE.COMPAT`).
