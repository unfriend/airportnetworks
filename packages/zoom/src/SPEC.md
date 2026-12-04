# One thread (`zoom`): the contract

The builders' contract, written by the foundation builder (1 December 2026). Read it before touching a set; if it is
wrong or lacks something you need, say so in your report rather than changing a file you do not own.

The story: one continuous zoom from the Earth's friendships to a city (Vienna), one person, the liver, a lobule, one
liver cell and its protein network, a mitochondrion, ATP synthase; back out across the cell into the nucleus, chromatin
and one gene, ATP5F1A; the way its protein goes back into the machine; then all the way out. Each stop shows its own
network with the thread's node lit; thread hops mean "contains" or "codes for".

## Files and who owns them

| File (`packages/zoom/`) | What | Owner |
| --- | --- | --- |
| `story.json`, `README.md`, `main.js` (built), `src/build.mjs`, `src/engine/*`, `src/sets/zoom.js`, `src/sets/thread.js`, `src/harness.html`, `src/shot.mjs`, this file | the package, the zoom, the thread, the tools | foundation, then the integrator |
| `src/sets/facts.js` | every number (`FACTS`), the exon table (`ATP5F1A_EXONS`) | the gene builder (puts in the checked table) |
| `src/sets/earth.js`, `city.js` | the Earth, the city | earth-city builder |
| `src/sets/person.js` | the person and organs | person builder |
| `src/sets/liver.js`, `tissue.js` | the liver, one lobule | liver-tissue builder |
| `src/sets/cell.js` | the cell (zoom's wrapper of ppicell's) | cell builder |
| `src/sets/mito.js`, `atp.js` | the mitochondrion, the machine (wrapper of lbi's) | mito-atp builder |
| `src/sets/nucleus.js`, `chromatin.js` | the nucleus, chromatin | nucleus-chromatin builder |
| `src/sets/gene.js`, `trip.js` | the gene, the way back | gene-trip builder |

A set builder touches only its own `src/sets/<name>.js` (and may add `src/sets/<name>.md`). Never edit another story's
files: they are pasted unchanged (Reuse). Only the integrator commits `main.js` and `packages/index.json`.

## Build and check

```
node packages/zoom/src/build.mjs            # writes main.js (--check: is it current?)
node --check packages/zoom/main.js
node tools/packages/scan.mjs                 # packages/index.json (the integrator)
node tools/packages/check.mjs packages/zoom --load
```
`SET_FILES` in `build.mjs` is the paste order: `facts`, `zoom` (helpers), `thread`, then the stops. Playwright: link
`node_modules` (`ln -s /opt/node22/lib/node_modules node_modules`, git-ignored). `main.js` is about 2.1 MB, mostly
ppicell's data.

## Reuse (pasted unchanged, by path)

`build.mjs` pastes each file whole inside a function of its own with a local `SETS`, run once when first called, so no
name meets this story's and nothing runs until a set asks. Call it inside your set function, never at the top level.

| Call | Gives | From | Measured (headless, one build) |
| --- | --- | --- | --- |
| `ZUSE_LBI_WEB()` | `{ web }` | `packages/lbi/src/sets/web.js` | 83 ms; 41,938 points, 13,536 triangles |
| `ZUSE_LBI_BODY()` | `{ body }` | `packages/lbi/src/sets/body.js` | 99 ms; 52,418 points, 12,160 triangles |
| `ZUSE_LBI_ATP()` | `{ atp }` | `packages/lbi/src/sets/atp.js` | 85 ms; 7,669 points, 75,956 triangles (over: thin it) |
| `ZUSE_MICRO_ORGANS()` | `ORGAN3D` | `packages/micro/src/sets/organs.js` without its gallery | its organs as pet uses them |
| `ZUSE_PPICELL()` | `{ SETS (cell), PPI_DATA, PDATA, PSIDES, PNET, PATHWAYS, PATHWAY_MIN }` | ppicell's `data`, `pdata`, `sides`, `psides`, `pnet`, `pathways`, `cell` | 70 ms to load, 61 ms to build: 108,096 triangles of skins; dots and links come in slices (`idle`); ATP5F1A is `PDATA.sym[323]` |

Too heavy or dragging in too much: ppicell's chain is 1.6 MB of the 2.1 (its sides data comes because `PNET` needs
`PSIDES`); its cell assumes it sits at the world's origin at scale 1 (point sizes from `GL.camera`). The cell builder may
keep it, or use only `PDATA` (and `CELL`'s numbers) with its own dots and links: then say in the report which files the
build may stop pasting (the integrator changes `REUSE`). Data: `docs/data-and-permissions.md` says nothing against
reuse inside the app; credit as ppicell does (Menche et al. 2015, used with Jörg Menche's permission; the Human
Protein Atlas, CC BY-SA as far as we know, to confirm; NCBI Gene; UniProt CC BY 4.0 and the Complex Portal, terms to
confirm before `main`, if sides are shown).

Two ways to use a reused set. **Adopt**: `const set = ZUSE_LBI_ATP().atp(K); set.key = 'atp';` then add your params,
anchors and labels to its own (its params keep their names, `atp_build` ...; any name is allowed). **Wrap**: make your
own `K.newSet('earth')`, add `inner.group` to `set.group`, push `inner.mats` into `set.mats`, and in your `update` call
`inner.update(S, t, dt)`; chain alpha: `const sa = set.setAlpha; set.setAlpha = a => { sa(a); inner.setAlpha(a); };`.
Either way list every param the inner set reads in your `params` (they become the story's).

## The zoom (`src/sets/zoom.js`, `src/engine/e2_scene.js`)

- **Units.** Each stop is built about unit-sized in its own frame (radius about 1, centred on the origin, y up). Its real
  size is its `L`: its radius-1 ball is 10^L metres across, L = log10 of a FACTS size (`LADDER`). A child drawn inside its
  parent at its anchor has radius 10^(L_child - L_parent) in the parent's units: where a parent draws the child as an
  object (the cell's nucleus, r 0.34 in ppicell's cell; a lobule on the liver), draw it at that size so the hand-over meets.
- **The way.** The story keys one param, `zway`: the way travelled along `ROUTE`, in decades of zoom (a hand-over
  between two stops of one size counts 0.6, `ZLAT`). The zoom, `S.zoom` (log10 of the size filling the view, metres:
  7.1 for the Earth to -8.4 at the helix), follows from it each frame; it is never keyed. (One log-size number could not
  say where you are: the route visits the cell three times and hands over at one size twice.) `zway` is eased between
  its keys as any param and the zoom is linear in it, so seeking works and the speed is the track's.
- **Comfort.** At most `ZOOM_MAX` = **1.0 decade a second**, page and headset. The story keys it with `zoomGo(t, id)`
  (duration 1.5 x decades, the eased track's peak); `zoomCheck()` warns at load of any faster stretch. Explore walks at
  most 1.0 a second, easing in and out.
- **Two at most.** Between two waypoints the zoom draws one stop (a move within it) or a hand-over's two; a stop's
  `with` (the way back over the cell, at 0.35) only while the other is gone. Zooming in, the smaller grows out of the
  joint (fade in over 10 to 35 % of the hop) while the bigger grows past and fades (gone by 10^0.8 times its size on a
  page, 10^0.5 in a headset, and by 90 % of the hop); zooming out is the same backwards; one size: a cross-fade.
- **Placing.** The engine owns each stop's `group` position, scale and rotation (scale s, position o: a point p shows
  at s p + o; s stays near 1 for what is drawn). Put your things in children of `set.group`. Point sizes scale with s:
  every material in `set.mats` with the kit's `uPx` gets the set's own (`zPx`). No set is ever turned (`setYaw` 0).

| Stop (`LADDER`) | L (now) | Grows from (parent: anchor) | Its anchor there | Node (thread) |
| --- | --- | --- | --- | --- |
| `earth` | 7.11 | | centre | `vienna` (16.37 E, 48.21 N) |
| `city` | 4.48 | earth: `vienna` | centre | `person` |
| `person` | 0.23 | city: `person` | centre | `liver` |
| `liver` | -0.70 | person: `liver` | centre | `lobule` |
| `tissue` | -3.00 | liver: `lobule` | centre | `cell` |
| `cell` | -4.60 | tissue: `cell` | centre | `protein` (ATP5F1A's dot, at the mitochondria) |
| `mito` | -6.00 | cell: `mito` | centre | `atp` (one synthase on a ridge) |
| `atp` | -7.70 | mito: `atp` | centre | `alpha` (the alpha chain) |
| `nucleus` | -5.07 | cell: `nucleus` | centre | `chr18` |
| `chromatin` | -6.00 | nucleus: `chr18` | centre | `helix` |
| `gene` | -6.30 | chromatin: `helix` | `start` | `exon1` |
| `trip` | -4.60 | cell: centre (same frame as the cell; the cell drawn behind) | centre | `ribosome` |

`ROUTE` (ids for `zoomGo`): `earth city person liver tissue cell mito atp mito-out cell-out nucleus chromatin string`
(chromatin at -6.9, about 120 nm, looking at `helix`: beads on a string, added by the integrator) `helix` (chromatin at
-8.4, looking at `helix`) `gene-helix` (the gene at -8.4, at `start`) `gene trip` (joint: the gene's
centre on the trip's `gene`) `machine` (joint: the trip's `machine` on the machine's centre) `mito-back cell-back
tissue-back liver-back person-back city-back earth-back`.

## The set contract (`packages/lbi/src/SPEC.md`, "What a set exports", plus this)

```js
SETS.cell = function (K) {
  const set = K.newSet('cell');            // or adopt a reused set (Reuse)
  // ... build into children of set.group, about unit-sized ...
  return Object.assign(set, {
    params: { cell_a: 1, cell_in: 1, cell_out: 0, cell_web: 0 },   // _a, _in, _out are required; any others yours
    update(S, t, dt) { },                  // a function of S and t alone (seeking); S.zoom and ZOOM.now are there too
    anchors: { protein: () => [...], mito: [...], nucleus: [...], pore: [...], ribosome: [...], tom: [...] },
    labels: [...], cam: { default: [az, el, dist, tx, ty, tz] }, controls: [...], explore(c) { return {...}; },
  });
};
```

- `<key>_a` the fade (the zoom's: never key it). `<key>_in` 0 to 1 as you arrive (its hand-over's progress: 0 a speck at
  the joint, or still growing past; 1 arrived), `<key>_out` 0 to 1 as you leave. `S.zoom - L` says which way: below 0
  you are smaller than at rest (seen from above), above 0 the view is inside you. Use them to add detail as you come
  close (the cell: outline, then places, then the network) and to thin out as you pass through (points: a fill cost).
  Every set is entered from each neighbour on the route (the cell three times): `ZOOM.now` names the waypoints (`j`,
  `u`, `ROUTE_WAY.W[j]`) if a set must know from where.
- Anchors (local units, arrays or functions giving arrays): every name in the table's columns for your stop, and the
  ones the stub has (below). The thread's node lights by the thread set; light it in your own look too.
- `cam` views hold only at your rest (z = L, looking at your centre); hand-overs use the thread's views.
- Nothing keeps clear of your head (v280 (the owner, 4 December 2026: "all the things should be freely explorable"); until v279 the zoom capped the headset's scale itself, `ZXR`),
  no `keepOut`, never move `GL.rig`, never call `getWorld*`
  or `updateWorldMatrix` on a camera, no `Math.random()` (`K.rng`).

## Numbers (`FACTS`, `src/sets/facts.js`)

`FACTS[key] = { n, text, say, src, illustrative, unchecked }`: `n` the number (metres, counts), `text` as shown, `say`
as spoken. Read `FACTS[key].text` for words and `ZF(key)` for `n` (1 if missing). Never type a number of the world into
a set; counts of data are computed at load. A number you need that is not there: name the key in your report (only the
gene builder edits `facts.js`). All entries are placeholders (`unchecked`) until the checked table comes.

## Links

Measured links (protein binding, ppicell's data; the machine's subunit contacts, lbi's `atp.js`): solid, the story's warm
`ZCOL.measured` (#ffc46b). Illustrative ones (friendships, city ties, vessels, cell neighbours, chromatin loops): fainter,
cooler `ZCOL.illustrative` (#7fb0d8) at `ZCOL.aIllus` (0.45), dashed where cheap: `zLinkMat(K, set, 'illustrative')` and
`zDashL(geometry)` after writing positions. The thread: `ZCOL.thread`, its nodes `ZCOL.node`. The panel says which is
which ("drawn, not data").

## Budget per stop (a headset at 120 Hz: `docs/agents/stories.md`, "Frame time in a headset")

At full view: under 150,000 points, 60,000 triangles, 30 draws; one Points and one LineSegments per network, instancing
for repeats; no per-frame allocation, picks or walks; upload only what changed (`K.upload`); blended see-through layers
small; nothing written to depth while fading (the kit's `setAlpha` does it for `K.fade` materials; ShaderMaterials:
`depthWrite` false or the kit's `solid`). A build step under about 100 ms headless; longer: `idle(dt, ms)` slices.

## The thread and the read-out

`SETS.thread` (drawn always, never scaled): the drawn stops' nodes, the line through the nodes of the waypoints around
you (pulled in to radius 8), and the ladder at the view's right (a mark per stop by size, the bead at the zoom now, facing
you: `ZOOM.az`). Its label is the read-out; the page shows it above the panel (`#zscale`, held flush with the panel's top edge while it scrolls; the story's own
`updateStoryDOM` and `slideDOM` take its foot, `zoomClearTop`, as the panel's top, so a chapter's heading is shown whole
below it or scrolled out of sight under it, never cut, also when it wraps to another line), the headset at the panel's foot
(`xrHint`). Text from `zoomReadout(stop)`: the stop's name, its size and count (`LADDER` size and count keys).

## Pictures (the set harness)

`node packages/zoom/src/shot.mjs "set=cell|set=cell&p=cell_in:0.3|way=cell|d=12.3" cell --out <dir> [--size 640x400]`
builds `src/shots/bundle.js` (`build.mjs --harness`), serves the app on a free port and prints draws, triangles, points
and errors. `set=` one set alone, unscaled; `way=<route id>` or `d=<decades>` the zoom there with the thread, placed as the
story places it; `&cam=az,el,dist,tx,ty,tz`, `&t=`, `&anim=1`. At most about 12 pictures at 640x400, once at the end.

## Stubs (the anchors each stop has now)

`zStub(K, key, anchors)`: a ring, a point at each anchor (the node lit) and a label. `earth`: vienna. `city`: person.
`person`: liver. `liver`: lobule. `tissue`: cell. `cell`: protein, mito, nucleus, pore, ribosome, tom. `mito`: atp,
mtdna, tom. `atp`: alpha. `nucleus`: chr18, pore. `chromatin`: helix. `gene`: start, exon1, message. `trip`: ribosome,
pore, tom, machine, gene (the trip's are in the cell's frame: match the cell's places).

## The story and explore (the integrator's)

`src/engine/e3_story.js`: 13 chapters on a provisional clock (426 s, from the words at about 2.4 a second, each line's
start after the one before has been said), each line's `data-say` the main conversation's narration verbatim but for
the number corrections from `FACTS` listed in the package's `README.md`. The zoom keyed with `zoomGo` (the route's
`string` waypoint added in chapter 10; the pull-back of chapter 13 rests a moment at the mitochondrion, the cell and the
person as the words name them; `zoomCheck` 1.00 decade a second at most). Each set's params keyed as its notes ask
(`sets/*.md`): `earth_thread`, `earth_face` (32 for chapter 1, turned unseen in chapter 6 to 310, the camera's turn where
chapter 13 arrives back), `city_home`/`_work`/`_friends` in turn, `person_show`, `liver_inside`, `tissue_web`, `cell_net`,
`cell_thread`, `mito_web`, `atp_net` (on for the chains, off again for the alpha chain), `nucleus_x`, `trip_t`. The camera:
the thread's views turning 24 degrees a chapter; 20 degrees higher for the liver and the lobule; the mitochondrion's own
view (the nearer of its two ends) and the way back's `way` view only while those stops are at rest.

Explore (`e4_explore.js`): the stops as scenes (Out, In, all of them), each with its set's controls; the walk follows the
tree. `collab.state()` is the tab, the stop and the controls (`COLLAB_V` 1); the walk and the camera are each person's
own. A stop's `with` (the cell behind the way back) is drawn also when the hand-over's partner is that same stop, faded out
(explore arrives at the way back from the cell).
