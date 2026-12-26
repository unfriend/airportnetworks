# The stowaway (`infection`): the contract its files keep

How an infection finds its way to you, from the world's airline network to a cell's nucleus and out again, **in one shot without a cut**. The bar is the owner's (24 December 2026): "at the level
of quality where someone who does this for a living would be impressed"; "I'll notice small details like if one tree or the water in the background looks fake"; "all oneshot with continous zoom"; in the
headset "at least 72 fps at all times with our target being 90".

## 1. The idea

**A stowaway.** A flu virus cannot take a single step. At every scale somebody else carries it: a plane, a breath, a cell's own door, its motors, its copying machines. The story goes along with one. Then it goes the
way again and cuts one link of it at each scale.

**One world, in metres.** Nothing is a "scene": there is one place on the Earth, the arrivals hall of Vienna's airport, and everything lies in it where it really would. The globe is under the hall's floor; the nose is in the
head of the person who stands on it; the cell is on that person's soft palate; the virus is on the cell. `sets/world.js` holds it (`WORLD`, `TRIP`), `sets/way.js` the way of the view through it, a pure function of one number (`trip_at`, story
seconds). **You look level along the hall, and one plane, z = 0, cuts everything**: head, tissue, cell, skin of the cell. What is cut is seen in section, its depth behind the cut (z < 0) stands there whole. So
nothing has to turn round between two scales.

**The picture rhymes.** The outbreak on the unfolded map is a ring running outwards at an even pace; the infection in your throat is a ring running outwards from cell to cell. Airports with many routes, proteins with many partners: whoever holds the hubs holds the net.

**Two colours mean something, and nothing else uses them** (`INF_DATA.colours`): **carry** `#ff4d6d`, the stowaway and whatever carries it or is caught (never on clothes, signs, lips, vessels); **shut** `#46d9ff`, a link that is cut (antibodies, alarm, mask): seen
only from the chapter "Cut one link" on.

**The colour script.** Blue night with warm lamps (globe, fog) -> warm hall -> moist living pink (head, lawn) -> dark plum outside the cell, deep teal inside, many soft-coloured machines (door, ride) -> indigo nucleus,
lights of the net -> up again -> sunrise over the Earth, the first daylight of the story, at the very end.

**What makes a picture look cheap, and is refused**: flat neon on navy; additive lines burnt out to white; everything equally shiny; even spacing, copies turned alike; spheres and cylinders standing in for things; hard facets on a round outline; smooth plastic where
something is wet, woven or dusty; z-fighting, popping, crawling edges, shimmer of things under two pixels; things that float and should rest on something; empty ground to a bare horizon; a fade like a slide. Solid things are never see-through.

## 2. Files, and who owns what

`sets/<set>.js` a scale each, with `models/<set>*.mjs` (offline, makes `../data/<set>.bin` with the shared kit; its Python is one command: `tools/forms/README.md`, "Setup"; a trial's own folder is `$INFECTION_DATA`, the downloads' `$INFECTION_SRC`: until 26 December 2026 they were `$MUSCLE_DATA` and `$MUSCLE_SRC`, and with only the old name set a script refuses), `notes/<set>.md` (sources, licences, what is illustrative, what is weak, how to rebuild). Shared: `sets/world.js` (the world and the way), `sets/epi.js` (the outbreak), `sets/data.js`
(`INF_DATA`: every number quoted), `sets/look.js` (FX: one line, the shared light with cuts and melting: `fxLight({ cuts: FXMELT })`), `sets/planet.js` (from `packages/future`). The light and the materials, the reader of the model files, the page's lens and the paced opening are shared parts (`tools/engine/SPEC.md`, "The film layer").
`script.mjs` holds every word, the way's keys and every param's moves, said by line, in the recording's seconds (`clock`); `node tools/story/score.mjs infection` writes `timeline.json`, `text.json` (the story's part) and `sets/way.js` from it and from the voice's lengths (`voice.json`). Never edit those by hand. How the script is written: `tools/story/README.md`, "The script".
Raw downloads never go into the repository; third-party data only under a licence that allows it, named in the note with its credit line.

## 3. A scale's set

```js
SETS.x = function (K) {
  const { THREE } = K, set = K.newSet('x'), f = FX.of(set), L = TRIP.level(set, SETS.x.world), G = L.g;   // hang things in G, in the level's own units
  ...
  return Object.assign(set, { params: { x_a_thing: 0, trip_at: 0 }, mood: {...}, update(S, t) { if (!L.put(S)) return; ... }, anchors, labels, cam: { default: [0, 0, 3.6, 0, 0, 0] } });
};
SETS.x.prep = () => FX.prep();   // and MODELS.prep('x')
SETS.x.world = { unit: 1e-6, at: WORLD.SITE, lw: [a, b, c, d], near: 1e-3 };
```

- `L.put(S)` lays the level for this moment (computed in float64 about the focus, so nothing shakes) and says whether it shows. `L.lw`: log10 of the metres a view unit is now; `L.k`: view units a unit of yours. The picture is about 2.2 view units high; the seat is
  3.6 view units before the focus (in a headset 2.785 before it, 1.25 m: **a view unit is 0.45 m there**, and 0.35 m is .78 view units; `seat.mjs` counts it).
- `lw: [a, b, c, d]`: going down the level **melts in** as a view unit falls from 10^a to 10^b metres and out from 10^c to 10^d (`FX`'s `uMelt`: solids are laid over by their share and still write depth, for about 0.3 decades and no longer). **The finer level comes in over the coarser, whole, before the coarser goes.** `L.win(a, b, c, d)` gives a part its own
  share: `part: { value }` in a material's options.
- `update` is a pure function of its params and the time: seeking gives the picture playing gives. Nothing allocated in it, nothing built in it (everything at the load, in steps under 4 ms: `tools/engine/slices.mjs` cuts the maker at its `// --` comments, `prep` waits for files).
- Precision: your own units about your own origin; a vertex further than about 1e4 of your units from the focus shakes. Large grounds are log-polar rings about the focus.
- Every texture has mipmaps or is a grain tile of `FX.prep`; nothing repeats visibly; nothing under two pixels is drawn (it shimmers): it ends, merges or becomes a ground's texture before.

## 4. How one scale hands over to the next (the hard part, and the point of the story)

A zoom shows a fake at once: a patch that appears, a colour that jumps, a disc's edge. So:

1. **The finer thing is there before it is seen.** It melts in while it is still small in the picture (under a tenth of its height) or while it looks the same as what it lies on: same colour, same light, same texture at that distance, no edge.
2. **The view goes through openings that exist**: a pane of the hall's roof, a nostril's opened side, between two hairs of the cell, a pit in its skin, a gate of the nucleus. What would still pass nearer than 1.05 view units to the seat is cut there cleanly (`near` in FX's options), and that is the exception.
3. **Grounds run on.** At every width something fills the picture to its edges and beyond (a headset looks round): each ground reaches at least 60 view units, or to a haze of its own colour (`f.fog(near, per)` in view units).
4. **Light goes over, not off.** The moods of the levels on show are averaged by their shares; keep the key light from the upper left and behind you.
5. The view never stops for a change of scale: at each hand-over the picture must also stand still frame by frame (no pop from one to the next at 1/30 s). `film.mjs` across it, and look at the difference pictures.

What both sides agree on:

| hand-over | widths (log10 m a view unit) | agreed |
| --- | --- | --- |
| Earth to fog | 5.6 to 4.9 | night. The set `fog` lays a sheet of low winter fog, 300 m deep, over the plain; the towns under it glow through where the globe's lamps are (the same data). An airliner sinks into it (`fog_plane`), the view goes down after it. |
| fog to hall | 1.5 to .8 | in the fog there are only soft lamps and the hall's own warm light; from 60 m over the ground down to 15 m it thins out and the hall stands there, lit, in the last of it. The eye comes down through a roof pane that stands open. |
| hall to head | -.3 to -1.35 | the hall draws both people, you with your skin and hair and a hole that opens (`hall_you`); the head draws what is inside it, from the cut plane on. Skin's edge, nose, lips and chin in the midline plane are one curve, `models/you-profile.json` (metres, the midline of your skin from the crown over face and chin to the breastbone, and from the crown down the nape; written by the hall's model maker, read by the head's). |
| head to lawn | -2.2 to -3.3 | round `SITE` (3 mm) the soft palate's upper face is the plane y = SITE.y, its cut face z = 0. Lining: a band .05 mm thick, colour `#d98f86` lit, wet; under it loose pale tissue with glands and small vessels, then muscle. The lawn brings its own of all that to 4 mm, and the head's leaves inside that. |
| lawn to door | -5.2 to -6 | the cell at SITE has its upper skin at y = 0 between its hairs. The lawn draws hairs (250 nm thick, 6.5 um long) and the small stubs between them (microvilli, 100 nm, 1 um) down to the smallest scale; the door draws the skin itself within 450 nm, its sugars and the virus. Skin's colour: `#d9a08c` lit. No hair stands within 260 nm of SITE, nor between SITE and the seat within a cone of the picture. |
| door to ride | -6.3 to -6.9 | the bubble hangs from the skin at 210.7 s: centre (0, -80 nm), radius 68 nm. From then on the ride draws bubble and stowaway along its rail; the door draws them until then. Same model file (`data/virus.bin`), same colours, same turn at that moment. |
| ride to gate and nucleus | -5.9 to -6.9 | nucleus: an ellipsoid about (1.3, -17, -4) um, half axes 2.9 x 4.0 x 2.9 um, drawn from outside by the ride (envelope, gates 120 nm wide, about 100 nm apart at the least), the gate at (1.5, -13.2, -2.6) um in detail by the core, with all that is inside. |

## 5. The places (metres; x right, y up, z towards you; the origin on the hall's floor between the two people)

- **Friend** at x = -0.34, faces right (+x), 1.72 m tall, mouth at (-0.20, 1.55, 0). **You** at x = 0.34, face left (-x), 1.68 m tall, nose tip at (0.162, 1.542, 0), mouth at y 1.50. Both a little turned towards the seat would break the cut plane: you stand exactly in profile, your midline in z = 0; the friend may turn up to 12 degrees.
- **`WORLD.SITE`** = (0.2500, 1.5230, 0): the top of your soft palate at its middle, 9 cm behind the nose's tip.
- **`TERMINAL`** (the hall's own): the hall is 84 m wide (x -42 to 42), 60 m deep (z -34 to 26), its roof at y 15 to 17 on slim trusses, glazed, one pane of 6 x 6 m open round (x 2, z 21); its far wall (z -34) is all glass towards the apron, the runway and the sunset; exits left and right. The real terminal is a curved white hall; ours is simplified and says so.
- **The cell at SITE**: about 9 um wide, 32 um deep, its middle at (1, -16, -3.5) um, cut open by z = 0. Units in cells: um from SITE.

## 6. The chapters: what is seen

Story seconds; `node tools/story/score.mjs infection --times` prints the present ones. What moves is in `script.mjs`, beside what is said.

| chapter | width | picture |
| --- | --- | --- |
| title | 8.4e6 | the Earth at night, Africa and Europe, city lights, a thin blue rim; then the routes light up and planes run along them |
| wave | 7.9e6 | Chicago lights in the carry colour; the Earth unrolls into a flat map, true in kilometres from Chicago: it turns up here and there. The airports move along their rays to a disc where near = many people fly: the mess becomes a clean ring that runs outwards at an even pace. Vienna one step off. |
| arrive | 6.6e6 to 6 | back onto the globe, down one route with one plane, over Europe's lights, onto a sea of fog lit from below; the plane sinks into it, we after it; the hall's light comes up, through its roof |
| breath | 1.15 to .25 | people in winter clothes, luggage; two friends laugh; with each word a cloud, against the dark window; you breathe in |
| inside | .1 to .004 | your head opened along the middle: hairs, three folded shelves, wet walls; droplets stream through, whirl, stick; one on top of the soft palate |
| carpet | 1.2e-4 to 1.2e-6 | a lawn of beating hairs in waves, goblet cells, a sheet of slime moving over it with dust and soot in it; the stowaway down through it |
| door | 1e-7 | the virus, its hooks and scissors, the sugars; held; wrapped; pulled in |
| ride | 5e-7, 1.3e-7 | a motor walks along a rail through a crowded cell with the bubble; it turns sour; hooks spring; skins merge; eight threads |
| copy | 9e-7 to 1.75e-6 | a gate; inside, the copying; then the net of proteins as lights, the well-connected ones caught |
| out | 6e-7 to 4e-4, .33 to 1.3 | new ones bud from the cell's skin; the ring runs out over the lining; two days later you, by day, with a suitcase, breathe out |
| cut | all | antibodies on the hooks; the alarm runs ahead of the ring; mask, window, distance; fewer flights buys time; sunrise |

## 7. Budgets (Quest 3; `tools/story/cost.mjs`, `packages/future/src/SPEC.md` section 7 for prices)

What is on show at once, both levels of a hand-over together: **140,000 triangles, 16 draws, 1.6 shaded layers over the view, one see-through layer over the subject**; in a hand-over up to 200,000 for half a second. `update` under .4 ms. A set's data at most 1.6 MB zipped (the hall 2.6), textures 20 MB on the card. Fewer, larger draws; what lies behind is drawn last (`renderOrder`). Programs: at most five a set.

What the headset taught (Quest 3, December 2026; a frame has 11.1 ms at 90, 13.9 at 72):

- About 2.4 ms for each 100,000 triangles, whatever they show. Count what lies outside the picture too: the cell's rails are sorted from the skin downwards and only the stretch in view is drawn (`rgBand`).
- **A solid with a soft edge is shaded even where it is hidden** (`soft`, `near`, `gone`, `hole`, `f.panel`: a discard, so the card cannot sort it away early). `flat: true` with `near: 0` costs nothing where hidden. Where nothing can come near, use it; where a set needs both, hang a twin mesh with the plain material (`PLAIN` in `cell.js`): both are compiled at the load, and the change of mesh is no hitch.
- The nearest solids first (`renderOrder` -2), then what stands behind them.
- Every program is made at the load, none in the middle of the story. Two things made them late: three.js r187 keys a program by `!!alphaToCoverage`, so a set that melts needed a second one (`melts` in `FXMELT`, `tools/engine/e1_head.js`, gives `1`, which the key takes for on and the card for off); and a material that is only swapped in must be named in its mesh's `userData.alt`.
- What is small in the picture is drawn coarsely (hairs, sugars, side hooks, rails); a page keeps the fine ones (`FX.u.uAR`).
- A headset sees further down and up than a page: look at every ground through a headset's wide view before calling it whole.

## 8. Looking

`node tools/engine/shot.mjs infection <set> ...` one set alone; the built story with the shared story tools (`tools/story/README.md`): `node tools/story/shot.mjs infection --at 10,22.5` at moments; `film.mjs infection --from <s> --to <s>` frames in a row; `cost.mjs` counts; `seat.mjs` what comes too near; `all.mjs infection` all of them. Pictures beside real references (micrographs, photographs, the best films of the
trade), at full size, cropped in, at 1280 x 720. Three rounds of "what looks worst now?" at the least; something that still looks off after a few tweaks is thrown out and built anew.
