# Six handshakes (the example story package)

A story of about a minute and a half, then an explore mode: 60 people stand in a ring, each knowing the two people on
either side. Rewiring a few of the friendships at random (keeping one end, moving the other to anyone on the ring)
makes everyone close: the average number of handshakes between two people falls from 7.9 to about 5 with five
shortcuts, while the ring still looks local (friends of friends still know each other). Rewire everything and it
becomes a random tangle: close, but no longer local. That is the small-world network of Duncan Watts and Steven
Strogatz:

> D. J. Watts and S. H. Strogatz, Collective dynamics of 'small-world' networks. Nature 393, 440 to 442 (1998).

- Made by: the app's authors, as the running example of the author's guide (`tools/packages/AUTHORING.md`), in the
  shape `tools/packages/new.mjs` gives a story from the plain template. On the Experiments cards; `#hello` opens it.
- Data: none. The network is an example, made from a seeded random draw (`src/sets/data.js`, `HELLO_DATA`), and every
  number the story and explore mode show is computed from it as the page runs ("in this example"); its own test,
  `node packages/hello/src/test-data.mjs`, works each one out again. Nothing to ask permission for.
- Narration: none (captions only). A synthetic voice would be `node tools/voice/narrate.mjs hello`
  (`tools/voice/README.md`), which writes `audio/narration.mp3` and the narration's timing into `src/timeline.json`.

## Building it

`src/README.md` says what each file is for. From the repository's root:

```
node packages/hello/src/build.mjs            # writes packages/hello/main.js
node tools/packages/scan.mjs                 # the index
node tools/packages/check.mjs packages/hello --load
```

Its address: `#hello`, `#hello&t=60` (a moment of the story), `#hello&explore&scene=ring&rw=0.1` (explore mode, a tenth of
the links rewired; `view=top` or `low`; `&now`: no easing).

## Switches for the bench

The headset bench's A/B step (`tools/bench/SPEC.md` 23) compares a change behind a switch in one job. This story ships
one example switch, the bench's test subject:

- `hello.many`: 0 to 200 more cubes under the ring, each one draw call an eye. **Default 0** (the story as shipped: no
  cubes). Read every frame (`manyStep`, the frame's floor hook, in `src/engine/e2_scene.js`), so it takes effect within a
  job; a higher count builds the cubes it lacks a few a frame, saying `GL.jobPend` meanwhile, as a switch that rebuilds a
  set would. `node tools/bench/bench.mjs ab hello hello.many 0 200 --explore`.

Outside a bench job that set it (and so always outside developer and bench mode) `HOST.bench.ab('hello.many', 0)` gives
the default.

## Changes

- 20 December 2026: rebuilt on the plain template (the second modularity review, row 4): its data, words and timeline
  as data, the standard story and explore mode, two small `//#extend` files. One switch went on purpose: explore mode no
  longer reads `&a=<person>&b=<person>` (the two people picked, by number). The template's app reads `&scene=`, a
  control by its key (`&rw=`, `&view=`) and `&tab=`; two people more would take a whole copy of `engine/e7_app.js` in
  place of its small `//#extend` file, or a hook in the shared default that every story would carry. Explore mode opens
  with A and B across the ring already picked (people 1 and 31, the old example's `&a=1&b=31`), and *Across the ring*
  picks them again in one press.
