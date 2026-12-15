# The robot gang (`packages/robots/main.js`)

A gang of robot vacuums in a room with you: a short story (about two minutes), then free play for as long as you stay. On a
screen you stand in a model living room and click the floor to walk; in a headset the room is your own, read from the
headset's room setup (WebXR plane and mesh detection), and the gang drives on your floor. Built like the flock: edit
the sources here, then

```sh
node packages/robots/src/build.mjs          # writes packages/robots/main.js
node packages/robots/src/build.mjs --check  # exits 1 if packages/robots/main.js is out of date
node packages/robots/src/build.mjs --full <file> # the whole program the shell puts together (main.js is the story's own code)
```

and bump `VERSION` in `sw.js`. The contract between the parts is `SPEC.md`.

| Path | What it is |
| --- | --- |
| `sets/robots.js` | the one set: the simulation (rules, bumps, crumbs, the avatar), the robots, the model living room, rooms drawn from a description, the dusty floor, the links (manifest: `sets/robots.md`) |
| `engine/` | the flock's engine parts, adapted: one scene, a screen camera with three views (above, low down on the gang, your eyes), click to walk, the headset's room (`xrRoom` in `e5_xr.js`), the trigger on the floor spills crumbs |
| `build.mjs` | puts the shared kit (`tools/engine/kit.js`), the set and the engine parts together |
| `sweep.mjs` | screenshots of the whole story, as in `packages/flock/src` |

The set on its own: `node tools/engine/shot.mjs robots robots --sim 20 --see cam` (a room through `--call
"set.setRoom(...)"`; the box and the L-shaped room of the story's own harness, deleted on 7 December 2026 with its `shot.mjs`, are in
`git show c67518b:packages/robots/src/harness.html`). Serve the repository root (`python3 -m http.server 8123`) and run
`node sweep.mjs <prefix> "5,25,65" [width height]` from this folder; shots go to `shots/`. The gang is a live simulation, so `sweep.mjs` runs the story on (without drawing) up to each shot.

In the browser console: `HOST.cur.peek('GL.sets.robots.state()')` (robots, piles, the player, the room),
`HOST.cur.peek('simStory(0, 30)')` or `simExplore(20)` (run on fast), `HOST.cur.peek('XRR')` (the headset's room).
Useful hashes: `#robots&t=25`, `#robots&explore&rule=chain&robots=12&trails=on&links=on&view=low`, `&crumbs`,
`&walk=1.5,1.2`, `&view=eyes`.

## The headset's room

Every story asks for `plane-detection` and `mesh-detection` as optional features when it starts an AR session (a
session survives a change of story, so the gang may inherit one; VR asks for no room scan, so there the gang gets the
virtual room and no *Set up your room*). `xrRoom(frame, ref)` runs every frame and reads the
room again when the detected planes or meshes change, once a second besides (poses can move without a change, and a
first read can come before tracking has them), at most twice a second, or at once after the reference space was reset;
`setRoom` skips a room that has not changed, so the cleaned floor stays. The room: the floor (the plane labelled floor,
else the lowest large plane facing up), the walls (planes labelled wall, or tall unlabelled vertical ones; door and
window frames, wall art and invisible wall faces are skipped), the furniture (labelled seats, cupboards, beds and other
surfaces, and detected volumes; tables and desks are left out, and so are volumes raised more than 12 cm off the floor,
the robots go under them). A recentre (a reset with a transform) carries the robots, piles, trails and cleaned floor to
the new coordinates (`shift`); without a transform the robots start again from the dock. The set's frame is then the
reference space moved down to the floor: `GL.world` = inverse(rig) x translation(0, floor, 0), so the room stays put
when the rig (panels, anchors) moves. Without a room (no feature, no room setup) a virtual room hangs on the rig, 1.6
m below your head: the model living room in VR, a bare 4 m x 5 m box in passthrough; the panel (and, where there is
space, the story panel) offers *Set up your room* where the browser can start the headset's room setup (once a
session, as Quest allows). The story panel's paragraphs may carry a headset wording in `data-xr` (you walk yourself
there; the trigger spills crumbs). `tools/smoke.mjs` checks this with a pretend headset (a floor plane, four walls and
a couch: the set gets a real room, the robots stay in it, the floor is where the plane is, the trigger on the floor
spills crumbs). What the headset really reports, the passthrough look and comfort can only be checked on a device.

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The cleaned map's boxes go to the GPU with `copyTextureToTexture(src, dst, null, position, 0, 0)`, r187's order; the
story's own `src/engine/e2_scene.js` lights times `THREE.COMPAT.LIGHT`, as the shared engine's. r128 keeps today's
behaviour through `three-compat.js`, which teaches it these names; `story.json`'s `needs` is 365.
