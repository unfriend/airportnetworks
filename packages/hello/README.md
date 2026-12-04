# Six handshakes (the example story package)

A story of about a minute and a half, then an explore mode: 60 people stand in a ring, each knowing the two people on
either side. Rewiring a few of the friendships at random (keeping one end, moving the other to anyone on the ring)
makes everyone close: the average number of handshakes between two people falls from 7.9 to about 5 with five
shortcuts, while the ring still looks local (friends of friends still know each other). Rewire everything and it
becomes a random tangle: close, but no longer local. That is the small-world network of Duncan Watts and Steven
Strogatz:

> D. J. Watts and S. H. Strogatz, Collective dynamics of 'small-world' networks. Nature 393, 440 to 442 (1998).

- Made by: the app's authors, as the example for `tools/packages/template` (hidden: open it with `#hello`, or from the
  Stories screen in developer mode).
- Data: none. The network is an example, made from a seeded random draw (`src/sets/net.js`, `HELLO`), and every
  number the story and explore mode show is computed from it as the page runs ("in this example"). Nothing to ask
  permission for.
- Narration: none (captions only). To add one, put `audio/narration.mp3` here, write its timing into
  `NARRATION_SYNC` in `src/engine/e3_story.js`, build, and run `node tools/packages/scan.mjs`.

## Building it

`src/` is a copy of `tools/packages/template` with its own sets (`net.js`, the network and its numbers; `ring.js`, the
people, the links and the counter; `path.js`, the chain from A to B) and story (`src/engine/e3_story.js`) and explore
pane (`e4_explore.js`, its twin for the headset in `e6_panels.js`).

```
node packages/hello/src/build.mjs            # writes packages/hello/main.js
node tools/packages/scan.mjs                 # the index
node tools/packages/check.mjs packages/hello --load
```

The network's numbers can be checked in Node: `node -e "const H = require('./packages/hello/src/sets/net.js');
console.log(H.stats(0), H.stats(0.05))"`.

Its address: `#hello`, `#hello&t=60` (a moment of the story), `#hello&explore&rw=0.1&a=1&b=31` (explore mode, a tenth of
the links rewired, people 1 and 31 picked; `view=top` or `low`).

## Switches for the bench

The headset bench's A/B step (`tools/bench/SPEC.md` 23) compares a change behind a switch in one job. This story ships
one example switch, the bench's test subject:

- `hello.many`: 0 to 200 more cubes under the ring, each one draw call an eye. **Default 0** (the story as shipped: no
  cubes). Read every frame (`manyStep` in `src/engine/e7_app.js`), so it takes effect within a job; a higher count builds
  the cubes it lacks a few a frame, saying `GL.jobPend` meanwhile, as a switch that rebuilds a set would.
  `node tools/bench/bench.mjs ab hello hello.many 0 200 --explore`.

Outside a bench job that set it (and so always outside developer and bench mode) `HOST.bench.ab('hello.many', 0)` gives
the default.

- `hello.layer` (v275, the headset layer experiment: `docs/agents/shell.md`, "The layer (experiment)"): true (or `on`, 1)
  takes the story's headset code from the shell's `layer.js` (`HOST.layer`) instead of its own pasted copy. **Default
  unset**: then `#hello&layer=on` in the address when the file ran (so on a fresh page load: a page that had loaded
  hello before runs the twin, and only the probe says so), else `LAYER_ON` in `src/build.mjs` (false): the
  pasted copy, the twin, byte for byte as every story is built. Read once, as the story starts (and the shell loads
  `layer.js` before then only when it is on), so a job sets it with a `script` step (`api.ab('hello.layer', true)`) and
  then opens another story and this one again; an `ab` step cannot alternate it within one opening. The bench probe
  `layer` says which arm ran. `main.js` holds both bodies (about 420 KB, against 244 KB before), so the twin is not
  smaller than before.
