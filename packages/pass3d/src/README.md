# How Faster than the shark is made

`node packages/pass3d/src/build.mjs` builds `main.js`; `node packages/pass3d/src/test-data.mjs` holds the words against the school, the
outbreak, the crowd and the data files. The words, in both languages: `text.json`; the times: `timeline.json`. A text changed in
one language is changed in the other. The voice speaks RAS, RAF, MEK and ERK as names, so its own lines (`.say`) spell them that way.

## The sets (`sets/`)

- `look.js` (`LK`): the light, the materials, the loading of the model files, from The living cell and The living neuron. `lens.js`: the
  page's lens (soft far and near, glow, grain); not in a headset. It focuses on what stands in the middle of the picture, and
  close beside something sharp every point asks its own depth, so that a sharp head has no ragged edge.
- `school.js` (`SCHOOL`): the swimming, without a picture, so that Node can test it. The one live simulation: seeking puts the school
  back to rest, or to one of the last seconds' snapshots. `fish.js`: the sardine and how it is drawn (three levels), `water.js`:
  the light in the sea, the surface from below (the window through which one sees the sky is worked out by refraction).
- `sea.js`: school, shark and sea. `sea_k` how many neighbours each fish minds, `sea_warn` sends a warning each time it passes a
  whole number, `sea_rate` slows the sea, `sea_shark` the shark's way in metres, `sea_steer` hands it to you.
- `spread.js` (`SPREAD`): the outbreak, pure. `world.js`: the Earth, the airports, the routes; `world_days` 0 the map, 1 every airport as far
  out as the illness takes to get there.
- `skin.js`: 3,214 cells with a cut, the call, the closing; `skin_stuck` the cell whose RAS cannot let go, and its mound.
- `atoms.js`: balls drawn from one point each; `relay.js`: the chain from the receptor to ERK, `relay_go` its
  hand-overs, 0 to 8.
- `you.js`: the crowd. Who stands where, who gives the flame to whom and when is worked out once and read by the shaders from a small
  table; four levels a person, the nearest with eyes, lids, fingers and knitted wool. One gap in the crowd is kept free: there the
  camera comes close, and there you stand in a headset.
- `dots.js` (`DOTS`, `CTLS`): the lights that fly from one scene into the next, the stars, and the controls in both languages.

In a headset the sea and the crowd are as big as in life and you stand in them; the other scenes float in front of you
(`engine/e7_app.js`, *standing in it*). In passthrough every scene floats.

## The models (`models/`)

- `net.mjs`: airports, routes and the story's outbreak from `packages/airports/src/sets/model.js` into `data/net.bin`.
- `relay.py <folder with the .cif files> <out>`: the proteins into `data/relay.bin`. The entries themselves are not in the repository.
- `shark.py`: the shark into `data/sea.bin`. `people.py <out>`: the people into `data/people.bin`. `balls.py` and `kit.py`: shared.
- `data/col*, dat*, sky*`: the Earth as six cube faces (colour; height, ice and city lights; clouds).

Python with numpy, scipy, numba, embreex, scikit-image, meshoptimizer, fast-simplification and gemmi.
