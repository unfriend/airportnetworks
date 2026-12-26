# The future, remade (`future`): the contract its files keep

*The future* (`packages/lbi`, the tour of the Ludwig Boltzmann Institute for Network Medicine) told again: the same fourteen
chapters and the same argument, every picture new. `lbi` is never changed. The bar is the owner's (23 December 2026): "at the
level of quality where someone who does this for a living would be impressed"; "I'll notice small details like if one tree or the
water in the background looks fake".

## 1. The idea

**Objects are matter; networks are light.** Every chapter shows a real thing, modelled, lit in one studio, that you could pick
up. When the words turn to how its parts belong together, threads of light come out of that same thing. By the end the viewer
has seen one idea in a computer, a planet, a machine of proteins, a city, a crowd, a body and a tissue.

**One studio.** A deep, soft, coloured dark (never black, never flat navy): a backdrop with a wide pool of light behind the
subject. One warm key softbox from the upper left behind the viewer, one long cool strip from the right rear that draws edges, a
low fill. The same rig in every chapter; each set has its own backdrop colours (its *mood*), so that chapters differ at a glance.

**One thread colour.** Threads of light are warm (amber to ivory) at rest. A second colour appears only where it means
something: magenta disease, green treatment, cyan a named part.

**No set fades like a slide.** Solid things are never see-through. They come and go by what they are: built, unscrewed, grown,
poured, folded, lit up or let go into the dark (`uA` turns the light on a thing down into the backdrop; in AR it lets the room
through). Where two chapters meet, the last picture of one becomes the first of the next (section 5).

**Real where it can be.** Structures, anatomy, chromosome bands and the interactome are data (section 6). What is drawn is said
to be drawn, in the panel's small print.

What makes a picture look cheap here, and is refused: flat neon on navy; additive lines burnt out to white; every object equally
shiny; perfectly even spacing, copies turned alike; spheres and cylinders standing in for things; hard facets on a round outline;
z-fighting, popping, crawling edges; labels that hide what they name; anything floating that should rest on something; a fade.

## 2. Files

```
src/SPEC.md            this
src/timeline.json      chapters, start values, every timed change (tools/packages/AUTHORING.md, section 4)
src/text.json          every word (section 15 there)
src/engine/e1..e7      //#extend files over the engine's defaults (e1 and e7 with parts of the story's own: the opening, section 7)
src/sets/data.js       FUTURE_DATA: the numbers the story quotes (facts)
src/sets/look.js       FX (section 4), in a few lines: what this story states of its own over the shared light
(shared)               the light and the makers of FX, MODELS, the loader of data/*.bin and the Workers of the opening (section 7), LENS and the opening itself: tools/engine/SPEC.md, "The film layer"
(shared)               tools/engine/slices.mjs, what the build does to SETS.<name> = function (K): cut so that a turn of the load can stop in it (section 7)
src/tools.json         what the shared story tools must know of this story (tools/story/README.md): the planet's prices, the opening's place in the push tier
src/sets/<set>.js      one set each (crowd.js defines crowd and team, from data/crowd.bin and data/team.bin); place.js, what city and crowd share
(shared)               tools/forms/models.mjs: the writer of data/*.bin, readers for PDB, mmCIF and GLB; the setup and the raw files: tools/forms/README.md
src/models/<set>.mjs   makes data/<set>.bin offline (node packages/future/src/models/<set>.mjs)
src/notes/<set>.md     sources, licences, what is illustrative, what is weak
data/<set>.bin         committed; at most the size in section 7
```

Raw downloads never go into the repository: they lie in `$FUTURE_SRC` (default: the session's scratchpad `src-data/`), and the
note says where each came from, so the generator can be run again.

## 3. The sets and their params

The set contract is the engine's (`tools/packages/AUTHORING.md`, section 3): `SETS.<name> = K => ({ params, update, anchors, labels,
cam, controls, explore, api })`, `update(S, t)` a pure function of the params and the time, nothing allocated in it, fits a ball
of radius 1.1. All params 0 to 1 unless said. Every value between must look right.

| set | chapters | params (besides `<set>_a`) |
| --- | --- | --- |
| `net` | title, end of complex, start of map, rare, iei, treat, mission | `net_reveal`, `net_path0` to `9`, `net_atp`, `net_flat`, `net_rare`, `net_iei`, `net_drugs`, `net_heat`, `net_cand` |
| `mac` | whole | `mac_crt` (1: the camera is in the screen, which shows the network), `mac_explode`, `mac_wire`, `mac_net` |
| `web` | everywhere | `web_net` (cables), `web_ties` (friendships), `web_spin`, `web_twist` (threads leave the globe) |
| `dna` | blocks | `dna_helix`, `dna_chrom`, `dna_fold`, `dna_field`, `dna_pick` (13 of the field come forward) |
| `atp` | complex | `atp_parts`, `atp_colour`, `atp_build`, `atp_turns` (turns, unbounded), `atp_flow`, `atp_net`, `atp_shrink` |
| `city` | map | `city_rise`, `city_hub`, `city_pins`, `city_hood`, `city_route`, `city_dis`, `city_dive` (down to a square) |
| `crowd` | rare | `crowd_red` (the one patient), `crowd_grow` (one in 27 lit, to the horizon) |
| `loom` | iei | `loom_left`, `loom_right`, `loom_flow`, `loom_hi` (0 none, 1 to 9 a category), `loom_pull` (how far it acts) |
| `tower` | scales, lbi | `tower_len`, `tower_time`, `tower_net`, `tower_med`, `tower_rg`, `tower_syn`, `tower_lone` (the others on the top floor go, one person stays) |
| `body` | body | `body_pet`, `body_net`, `body_state` (0 health, 1 disease), `body_zoom` (into the stomach) |
| `tissue` | tissue | `tissue_block` (the thin section rises to a block), `tissue_graph`, `tissue_mark`, `tissue_embed` |
| `team` | mission | `team_form` |

Each set also exports `mood` (section 4) and, where it needs one, `keepClear`.

## 4. The look (`FX`, `sets/look.js`)

(Since 25 December 2026 `FX` is shared by the six film stories: `fxLight`, `fxMakers` in `tools/engine/e1_head.js`, a mend goes there. This story
states three things: the object `front` and `behind`, sets drawn before others, and `focus`, threads that say how near they are.)

Light is worked out linear, in the set's own frame (x right, y up, z towards your seat; units: the set's, a ball of radius 1.1), and
finished by one line (`fxFin`): a film curve and the screen's gamma. No three.js lights, no `toneMapping`, no shadow maps, no render
targets in a headset. Shade is baked into the model (`tools/forms`: `ao`, `sun`), towards the one key light (`FX.KEY`, upper left behind
you). A small picture of the studio (softboxes, a dark room) is what shiny things mirror.

```js
SETS.thing = K => {
  const set = K.newSet('thing'), f = FX.of(set);                       // the set's own light: f.gain(key, fill, shine, exposure), f.fog(near, per unit)
  const g = MODELS.geo('thing', 'body');                               // from data/thing.bin (src/models/thing.mjs)
  const body = new THREE.Mesh(g, FX.solid(set, { geo: g, grain: { tile: 0, scale: 8, bump: .25, rough: .4 } }));
  set.group.add(body);
  return Object.assign(set, { params: { thing_open: 0 }, mood: { top: '#0e121b', low: '#090a0f', pool: '#2b3448', size: .8, up: .1 },
    update(S, t) { body.rotation.y = S.thing_open; }, anchors: {}, labels: [], cam: { default: [20, 8, 4.2, 0, 0, 0] } });
};
SETS.thing.prep = ms => MODELS.prep('thing', ms);
```

- `FX.solid(set, o)`: every solid thing. `o`: `geo` (always give it), `col` (over the model's own), `rough`, `metal`, `coat` (lacquer, wet),
  `thin` (light through it, by the model's baked thickness), `wrap` (light reaches round soft things: 0.2 to 0.5), `emi` (its own light,
  linear), `map` (a texture on `aUv`, colours stored as square roots), `grain: { tile, scale, bump, col, rough }` (fine surface: 0 moulded plastic,
  1 brushed metal, 2 pores and stone, 3 wet tissue, 4 membrane, 5 protein, 6 weave, 7 paper; `scale` is tiles a unit of the model), `side`,
  `head`, `move` (GLSL in the vertex shader: may change `p`, `n`, `at`, `q`, `tint`, `on`), `last` (after `vP`, `vN`, `vOn`), `body` (GLSL before the light: may
  change `m`: `col rough metal coat open sun thin wrap emi n`), `uniforms`, `defines`. Geometries: a model's file; a plain one with `position`, `normal`,
  optional `color` (linear) and `aMat` (rough, metal, open, sun); copies by `FX.inst(geo, n)` (`iPos` xyz and size, `iQuat`, `iTint`) or an `InstancedMesh`.
- `FX.glass(set, o)`: clear shells: `col`, `cover` (tint face on, 0.04), `edge` (at the rim, 0.35), `shine`. At most one layer over the subject.
- `FX.floor(set, o)`: the studio's floor, lost in the backdrop at its edge: `r`, `y`, `col`, `rough`, `gloss`, `shade: (x, z) => [open, sun]` (bake what
  stands on it: a thing on a floor without its shade floats), `pool`. In AR only its shade is drawn, on your own floor.
- `FX.beads(set, n, o)`: round beads, two triangles each, lit as solids: `b.at.iPos` (xyz, radius), `b.at.iCol` (bytes: square-root colour, own light), `b.at.iAux`
  (bytes: shade, three free), then `b.sent()`. `o`: `rough metal coat minPx move body`. Hundreds to 30,000.
  A bead under four pixels is lit at its corners by a second draw of the same mesh (a third of the cost), which only works without `body` and
  `deep`: put what you need into `move`.
- `FX.links(set, n, o)`: straight threads of light: `iA`, `iB` (xyz, half width), `iCol` (colour, light), `iAux` (0, 255, chance, free). `FX.threads(set, curves, o)`: bent ones from
  lists of points. `o`: `light`, `minPx` (never thinner; its light is thinned instead), `hot`, `pulse: [turns a second, pulses a thread, how short, how
  bright]`, `move`. `mesh.material.uniforms.uGrow` (0 to 1) grows them along their length.
- `FX.glow(set, n, o)`: soft points of light; keep them clear of floors and walls (they are flat).
- `FX.lin('#hex')`: linear light; `FX.back('#hex')`: the linear light that shows as this colour.
- `mood` of a set: its backdrop's colours as they show. The engine mixes the moods of the sets on show by their `_a`.
- `scene` of a set (optional): two sets with the same word show one place (`city` and `crowd`: `town`), so the lens keeps its shade between
  them while they change over; between any others it draws none.

Rules. A fade (`_a`) of a solid takes its light down into the backdrop and never makes it see-through, and it still hides what lies behind: so
two sets that share a place hand over by their params, not by fading. A hot white core only on the few things that matter; glow is small
and falls off; threads crossing the subject stay darker than its lit side; colour lives in the mid tones. On a page the lens
(the shared part `LENS`) adds glow, soft focus and grade: the picture must be right without it (`&lens=0`), since a headset has none.

## 5. The chapters: what is seen, and how each hands over

Story seconds as in `lbi`. *In* and *out* are the joins: both sets are on show for about two seconds and what is named stands in the
same place, size and colour in both.

1. **title** (0 to 22, `net`). One bead of light in the dark, a thread from it to the next: the map grows outwards from there until
   the whole interactome hangs in the room. Four groups light up as they are named. *Out*: the map shrinks to the picture on an old
   computer's screen.
2. **whole** (22 to 54, `mac`). *In*: we are at the glass of the screen; pull back: a compact computer of 1984 (no maker's name or
   logo). It comes apart in the air, every piece hanging where it left (after McLellan's photographs), then threads of light join
   piece to piece along the real wiring; the pieces let go and the network stays. *Out*: its nodes spread onto a sphere.
3. **everywhere** (54 to 78, `web`). *In*: the nodes are cities on the night Earth. First the cables of the internet, along the sea
   floor and the land, running into a few giant hubs; then friendships, arcs over the surface. *Out*: two bright arcs leave the globe
   and wind round each other.
4. **blocks** (78 to 114, `dna`). *In*: the two threads are the backbones of a double helix, atom by atom. The helix winds up into a
   chromosome, one of the 23. From one gene a chain folds into a protein; 25 real predicted shapes; then a hall of 20,000 to the
   horizon. *Out*: thirteen of them light up and come forward.
5. **complex** (114 to 162, `atp`). *In*: the thirteen. They assemble into the measured human ATP synthase in a real membrane; it
   runs; threads join its parts; it shrinks to one knot of light. *Out*: that knot is a place in the interactome (`net_atp`).
6. **map** (162 to 222, `net` then `city`). The network sinks onto a plane and becomes a city at blue hour: streets are links,
   districts are neighbourhoods, the tower in the middle is TP53. *Out*: down into a lit square with people.
7. **rare** (222 to 248, `crowd` then `net`). *In*: the square. One person lit; then one in every 27, out to the horizon: 300 million.
   *Out*: the light in the one person is a gene in the map (`net_rare`), with a drug's neighbourhood reaching over it.
8. **iei** (248 to 290, `net` then `loom`). Clusters gather and take their colours. *Out/in*: their genes run out as 173 threads onto
   a loom, from nine spools (what doctors see) to nineteen (what the molecules say).
9. **treat** (290 to 322, `net`). *In*: the threads slacken back into the clusters. Capsules dock; a signal spreads as heat; one gene
   glows on top. *Out*: the map settles as one lit disc.
10. **scales** (322 to 356, `tower`). *In*: that disc is a floor of a tower of glass, each floor holding a real small thing from DNA to a
    person. Time winds round it; networks light on the floors; medicine reaches in.
11. **lbi** (356 to 384, `tower`). Four research groups take their floors as four bands of coloured light; threads join them. *Out*: the
    person on the top floor grows.
12. **body** (384 to 410, `body`). *In*: that person, as a whole-body PET scan: real organs glowing inside a glass skin; threads join
    organ to organ; disease rewires them. *Out*: the stomach comes near and opens.
13. **tissue** (410 to 440, `tissue`). *In*: a thin stained section of stomach wall on glass; it rises into the block it was cut from:
    glands, vessels with red cells, muscle. Cells join into a network; markers light cell types; each cell or sample leaves as a point.
    *Out*: the points become people.
14. **mission** (440 to 468, `team` then `net`). The 42 people of the institute, small figures standing in one network; the camera
    draws back until they are lights in the interactome, every pathway lit.

**The planet of the scene `web` is the living globe's** (23 December 2026): ground, sea, clouds and air come from `packages/airports3d` (on `dev` since the same day),
brought over as `sets/planet.js` with its maps in `data/planet/`; `web` draws its cables, friendships and cities on it. Its cube maps take
about 100 MB of graphics memory, the one exception to the 20 MB a set may take (section 7).

## 6. Data

| what | source | terms |
| --- | --- | --- |
| the interactome: 13,460 proteins, 141,296 links | Menche et al., Science 347, 1257601 (2015), as derived in `packages/ppicell/src/sets/data.js` (`PPI_DATA`) | the authors' permission, as `ppicell` |
| named groups in it | the proteins story's curated modules, by gene symbol (`packages/lbi/src/data/`) | the app's own |
| ATP synthase | PDB 8H9S and its other states (Lai et al., Molecular Cell 2023) | CC0 |
| protein shapes, the two assembly factors | AlphaFold DB (v6) | CC BY 4.0 |
| chromosome bands and lengths | UCSC hg38 `cytoBand` | public |
| organs, skin | Human Reference Atlas 3D reference organs (HuBMAP; Visible Human) | CC BY 4.0 |
| Earth | NASA pictures (public domain), Natural Earth (public domain), the airports story's cities | |
| immunity's clusters and counts | Guthrie et al., Science Advances 2023: the totals in `packages/lbi/src/SPEC.md`, "Shared facts" | as `lbi`; the flows counted from table S4 |

No patient data, no variants, nobody's likeness, no maker's logo. No numbers in the text that are not computed or sourced.

## 7. Budgets

A Quest 3 at 90 Hz (11.1 ms), never under 72, each eye, a chapter standing: 140,000 triangles, 16 draws, 1.6 shaded layers, one
see-through layer over the subject, 20 texture megabytes a set. From `docs/headset-runs.md` part 133: 0.006 ms an operation and
layer, 1.5 ms for 100,000 triangles, about 6 ms free. During a join the two sets together stay under 200,000 triangles.
`update` under 0.4 ms, nothing allocated.

A set's data: at most 1.6 MB zipped (`web` with the planet 4.2, `body` 2.2), 20 MB for the package. A set's build: no piece over 1.3 ms on
the cloud machine between two cuts (a Quest 3 takes about three times as long; "The opening", below).

### The opening (23 December 2026)

In a headset you move your head while the loading card stands there: 12 to 43 frames a second for ten seconds, 159 turns of the load over 8 ms, the longest 86
(q3u, AR, 120 Hz). Now a turn of the load is 3.5 to 4.5 ms (`PACE.ms`) after each frame of the session, and nothing else of the story runs then. A page without
a session keeps no frames and works 40 ms at a time, as every story does. The code is shared (`tools/engine/SPEC.md`, "The film layer": `TURN`, `loadTurns`, `loadSend`, `loadFilm`); this story's own are `loadAlso` in `engine/e7_app.js` (its Earth, its map's names) and `TWIN_JOBS` and `DATA_FILES` in `engine/e2_scene.js`.

- **Twins.** What a set's `prep` works out (most of the load's work; on the headset set 4, `dna`, alone 1.9 s: five generators of its own and the atoms' picture and geometries
  of `atp`) is worked out in up to three Workers. A twin runs this very program up to `const SETS_END` (`engine/e1_head.js`), with three.js; `TWIN_JOBS` says which
  sets, the most wanted first. In a set only the generator is wrapped: `MODELS.away('dna/hall', make)` is `make` itself but for the page of a
  session, where it waits for the twin's result. A result is plain numbers, lists, typed arrays, three.js's geometries, textures, vectors and boxes; **a function or a
  picture from a file cannot be sent**: then the page makes the thing itself, slowly, and `MODELS.refused` says why. Where there is no Worker, or a twin fails, the
  page does all of it, a turn at a time. A twin has no graphics card: what a set draws into a target (the globe's map of the friendships, `chart` in `web.js`)
  stays the page's work, one drawing a turn. On a page without a session there are no twins: they save its thread 1.5 s, cost the processor 2, and it was open no sooner.
- **Files** are fetched, inflated, read and their pictures decoded in one Worker (`MODELS.open`).
- **Slices.** The build turns each `SETS.<name> = function (K) { ... }` into a generator that stops, once its turn is over, between two statements of its own, between two of
  a `const`'s names, at the head of a loop's round, in an own `forEach`, in `FX.floor` and `FX.threads`, and between the two things a `new THREE.Mesh(..)` takes. The
  sources stay as they are, and the tools build a set in one go. What a function called there does is one piece: over 1.3 ms here it wants
  to be a loop of the set's own, or go into the `prep`.
- **To the card.** As a set is made, its numbers and pictures go to the card, at most a megabyte and a quarter of the turn at a time, a picture in strips
  of 250 KB (`sendTurn`, `sendPicture`). Programs are asked for one a turn and never waited for; at the end each has its numbers' places and is drawn once,
  unseen, in a turn of its own (`sendFirst`; not on a page). After that the whole story, gone through every 6 s, links no program and sends no set's numbers but
  0.5 MB at 151 s; before, up to 6 MB went in the frame in which a set first showed.
- `MODELS.send(texture, renderer)` and `MODELS.ask(object, material)` do the same for a `prep` that draws (the planet's).
- `FX.links(set, n, { own: { iA, iB, iCol, iAux } })` takes arrays that are there already instead of copying them; `FX.threads(set, n)` leaves n pieces to the set.

`node tools/story/opening.mjs future` opens the story in a pretend headset in a browser slowed six times and fails when a turn grows long. It counts a turn's
processor time (about three times the headset's), which changes little with the machine's load. `--parts` says what the longest did, `--main <file>` tries another build:

| ms of the slowed processor | before | after (5 runs) |
| --- | ---: | ---: |
| all turns together | 15,283 | 5,856 to 7,480 |
| the longest | 255 | 52 to 101 |
| turns over 15 | 430 | 31 to 50 |
| turns over 30 | 141 | 7 to 11 |
| the page's thread on a page, not slowed, s | 3.1 to 3.8 | 3.1 to 3.6 |

What is left over 15 are things of the engine that cannot be cut, once each: `buildScene`, `buildStory`, `buildSetLabels`, `buildExplore`, `xrSetup`, `initEnd`, the two panels'
paint; the start of the program itself; and in the sets the ground's normals in `city` (4.3 ms here, unslowed).
A first opening ever, when the browser has kept none of the programs, may still halt where the driver links them (`docs/headset-runs.md`, part 138). The headset
itself has not been asked since.

### Measured on the Quest 3 (23 December 2026, now `tools/story/gate.mjs future plan`, 90 Hz: 11.1 ms a frame, 3.5 of them gone before anything is drawn, at most 9.4 in all)

| what | ms |
| --- | ---: |
| one layer over the whole eye: plain solid | 0.9 |
| the same with a coat, or thin | 1.05 |
| with grain | 1.15 |
| glass | 0.5 |
| the backdrop | 0.35 |
| 140,000 triangles in 8 draws, solid copies | 1.3 |
| 280,000 | 2.2 |
| 13,460 small beads | 0.8 (2.3 lit in every pixel) |
| 21,700 threads, each 0.15 long, 1.6 pixels wide, the ball of radius 1 seen from 3.6 | 2.8 |
| half as many | 1.3 |
| the same 21,700 with the eye among them | 5.5 |
| corners alone of either (turned off in `move`) | 0.1 to 0.2 |

So a scene has about 5 ms at rest. Threads cost by the pixels they cover: at most some 2,200 units of length in a ball of radius 1 at rest, the faintest turned
off in `move` (`light = 0.0` is free), `maxPx` 2.5 to 3 for the many. All glows together cover at most half an eye. Each scene's notes say what every state draws.

**The estimate before the headset**: `node tools/story/cost.mjs future --at 3,17,60` (or `--every 4 --top 12`) counts, in the built story and from the
headset's own view, how many layers of each kind an eye draws at a story second, and turns them into milliseconds with the prices above. On
the gate's own scenes it is within 0.5 ms of the headset, and 1.5 ms too dear for a network seen from close by. A second over 85 % (9.4 ms) is
made cheaper; the headset has the last word. It counts sets, not the panel or the script's own time, and needs a built story.

## 8. Looking

`node tools/engine/shot.mjs future <set> [--p a:0.5,b:1] [--sweep param:0:1:8] [--cam view|az,el,dist,x,y,z] [--t 3] [--size 900x600] [--lens 0.4] [--ar] [--out file.png]`
draws one set by itself: one picture, a contact sheet of a sweep, with the page's lens or as a headset shows it.
`node tools/story/shot.mjs future` draws the built story at given story seconds; `film.mjs` beside it draws consecutive frames and says where
the picture jumps or flickers. Every set is judged from its default view, from close by (as a head leans in), from behind, and halfway
through every param. Pictures go outside the repository.

**Before a headset job**: `node tools/perf.mjs --only story:future --frames 10` plays the story in a pretend headset in a quarter of a minute. A line that only
runs in a headset (`xrPlace`, `xrSize`, `xrStand` with a real frame time) and throws leaves the headset black, and its run looks splendid: 119 fps at 30 % of
the graphics chip (23 December 2026). A whole run with no pictures, or with the same load from end to end, has drawn nothing. `tools/story/seat.mjs` says how near
anything comes to your face.
