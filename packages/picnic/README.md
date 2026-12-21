# On the blanket

One person asleep on a tartan picnic blanket in a park in the evening sun, life size at your feet: a test of how real a
scene can look in a headset (the Cloud Forest study's test scene, plan row CF). A held moment of 48 seconds with panel
lines only (no narration, no sound): the park, coming closer (four labels: the sky in the sunglasses, sunlight through an
ear, the grass pressed flat at the blanket's edge, the tree line in the bottle), how it is made, then explore mode.

- **Made by**: the app's authors.
- **Data**: none. The person, the blanket, the picnic things and the park are modelled by our own generator
  (`src/data/gen_scene.mjs`, written to `data/scene.bin`); the grass and the flowers are placed at load from a seed. The
  glass test's organs (`src/glass/gen_glass.mjs`, written to `data/glass.bin`) are ours too: illustrative shapes placed
  where they lie (the liver under the right ribs), no anatomy data, no patient data, no images.
- **Permission**: none needed: nothing here is anyone else's.
- **Credit**: the look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code
  of theirs is copied. The same line is on the story's last panel and in explore mode's Scene tab.

Its sources are `src/` (`src/README.md` says what each file is for, and how to run the generator).

## Explore mode

- **Scene**: the page's views (Standing at the seat, Kneeling beside the face, In the grass; a headset has none: you
  stand where you stand), what is in the scene and the credit. The shared state is the template's (the tab, the scene,
  the view): the picnic has no outcome of its own to share.
- **Look**, this device only and never in `collab.state()`: Look full or plain (plain: lit like dive, the glints, the
  tone curve, the baked shadows, the light through skin and the pores off together), Grass full, half or none, Skin
  detail on or off, Far park on or off. Each writes `PLOOK.X` (`src/sets/look.js`), the switches' defaults below.

## Switches for the bench

The headset bench's A/B step (`tools/bench/SPEC.md` 23) compares a change behind a switch in one job. Every switch is
**read every frame** (`PLOOK.tick`, at most once in 2 ms, written into the shared uniforms `uSw`, `uSw2`, the grass's
instance count, the ground's draw range and the park's and sky's visibility; `glass` and `size` as below), so each
takes effect within a job; none rebuilds anything. The defaults are the shipped explore values (this device's Look tab
may change four of them).

| Switch | Values | Default | What it turns |
| --- | --- | --- | --- |
| `picnic.look` | `full`, `plain` | `full` | plain sets glint, tone, ao, sss and detail off together (the park keeps its sun, its sky and its haze) |
| `picnic.glint` | 1, 0 | 1 | the world-space glints (sky and sun in the lenses, the glass, the buttons, the skin's sheen) |
| `picnic.tone` | 1, 0 | 1 | the tone curve and the grade (off: clamped, still written as sRGB) |
| `picnic.ao` | 1, 0 | 1 | the baked occlusion, sun visibility and shade maps (off: flat), the park's occlusion and its trees' shade |
| `picnic.detail` | 1, 0 | 1 | the skin's pore lookup, the park's leaf and bark noise |
| `picnic.sss` | 1, 0 | 1 | the skin's wrap and light through thin parts (ears, fingers), the blades' back light, the park's light wrapped through and coming through the leaves and its rim |
| `picnic.grass` | 0 to 2 | 1 | the tufts drawn, as a share of 2,400 (stored shuffled, so thinning is even; 2: 4,800) |
| `picnic.far` | 1, 0 | 1 | the trees, the ground beyond the near rings and the sky |
| `picnic.order` | 1, 0 | 1 | the person's draw order: 1 the clothes and the hair before the skin (the skin then fails the depth test under them), 0 the skin first (as at stage B); the picture the same |
| `picnic.glass` | 0, 1, 2, 3 | 0 | the glass test: 1 the skin as glass with a rim, the organs inside (a baked liver under the right ribs, the ribs, their cartilages, the breastbone and the spine, and a carved slab of the wall at the window just below the right ribs), the shirt as it is (the organs mostly behind it: neither the skin alone's cost nor a picture to judge, below); 2 the same and the shirt turned to glass with the skin (the owner's choice, 21 December 2026); 3 the skin alone: the shirt left out (the shorts and the jumper as they are), the organs in view through one layer. From 1 to 3 the skin under the shirt is a glass layer of its own. 0 is the picnic as it is: nothing of the glass made, fetched or drawn, unless a bench job sets the switch (below) |
| `picnic.size` | 0.05 to 1 | 1 | the size sweep: the whole scene scaled about a point 1.2 m ahead of and 0.7 m below the seat's eyes (the person 0.6 m long at 0.35, 0.2 m at 0.1); GL.world and GL.rig never moved, the grip moves only the panel; below about 0.25 the near tree behind the seat is left out (its crown would reach within the free head's 0.35 m of the seat's head). 1 is the picnic as it is |

The two last are stage 2b's exit tests in the plan for *All the way in* at the Cloud Forest fidelity (the Cloud Forest
test scene, plan row CF; `docs/history/cloud-forest-dive-plan-2026-12-21.md`): with q3x the reference headset, the
glass adds at most 1.5 ms to the picnic at the near view, the GPU stays at or under 90 % at 90 Hz, no frame takes over
25 ms, and neither end of the size sweep shows faceting or blobbing. Read on the headset only (untested there so far).
Each is read every frame. The owner's *skin alone and skin with the shirt* (21 December 2026) are three A/B rounds:
glass 0 against 3 the skin alone, 3 against 2 the shirt's layer over it, 0 against 2 the two together. Glass 1 is
cheaper than the skin alone: its opaque shirt hides most of the organs, whose fragments the depth test drops before they
are shaded, so 0 against 1 says little of their cost. A bench job that sets `picnic.glass`, to any value (0 too), has the
glass made, `data/glass.bin` (0.43 MB) fetched, its one program linked and its meshes sent to the card (PRIME's queue,
which the A/B step's build wait reads) while it is still hidden: in `ab ... 0 3` all of that falls in the first
stretch's settle, and the first glass stretch only turns it on. The layers change only once glass.bin has come, all at
once. The build wait cannot see the fetch itself: keep `--settle 4`. For example:
`node tools/bench/bench.mjs ab picnic picnic.glass 0 3 --t 8 --view near --settle 4 --hs q3x`, then the same with
`picnic.glass 3 2` and `picnic.glass 0 2`.
The size sweep is read from the fixed view (`--view fixed`): the scale point is set from the seat's eyes, where the
fixed view puts the head, so the person lies about 1.4 m ahead and 30 degrees down at every size, and both arms are seen
from one place. The near view moves the head towards the middle of the bench's ball round the scene: at 0.1 the ground
and the park (balls of 6 and 7 m then; at life size wider than the bench's 20 m, left out) count in it, and the head
rises to about 1.9 m and looks over the miniature (headless, with the bench's own sums: none of the person in the view;
at 0.35 all of it). For example: `... ab picnic picnic.size 1 0.35 --t 8 --view fixed --hs q3x`, and
`... picnic.size 1 0.1 --t 8 --view fixed --hs q3x`.

How the glass is drawn (`src/sets/glass.js`): one program, `picnic.glass`, for every layer and the organs (the hero
meshes' vertex stage, breathing included, and its own fragment stage). The organs are solid: drawn after everything
opaque (renderOrder 19), writing depth. Then the see-through layers, each premultiplied (one, one minus the source's
alpha), writing no depth, in this order: the skin under the shirt (20), the shirt and its buttons (21, glass 2 only),
the skin (22). Each is its own colour as a veil, 0.08 to 0.14 face on and up to about 0.45 at the rim, the sky's and
the sun's glint added; each layer's own triangles are not sorted. Where the skin is bare there is one see-through layer;
over the torso at glass 2 two (the shirt over the skin under it), the second the owner's choice, to be measured; at
glass 3 one. The window's column (its middle and axes in `glass.bin`'s header) is cut out of every layer, so the slab's
cut faces show as they are. Glass 1 is not for pictures to judge: the opaque shirt covers the torso (the skin under it
shows only at the sleeves' and the collar's openings), and where the left hand lies on the shirt neither scene.bin nor
glass.bin has cloth or skin (no view saw it), so the glass hand shows dark into the body there; at glass 2 and 3 that
is only a gap in a faint veil. Judge the look at glass 3 and 2.
Outside a bench job that set it (and so always outside developer and bench mode) `HOST.bench.ab('picnic.<k>', X)` gives
this device's value. Example: `node tools/bench/bench.mjs ab picnic picnic.look full plain --t 8 --hs q3x`.

## Budgets

| Item | Planned | Cap | Measured headless (software graphics, standing view) |
| --- | --- | --- | --- |
| Triangles a frame (an eye) | about 150k (stage B) | 160k at 90 Hz, the whole scene | glass 1 and 2: 175,672 (the organs 16,115: the liver 3,600, the bones 6,916, the slab 5,599; the skin under the shirt 4,599), glass 3: 166,682 (the shirt's 8,990 left out), all three over the cap (the glass test's own to measure); 154,958 with stage B's fixes (stage B: 158,415): the person and things 82,417 (the skin 40,300, of it the head 12,650, the hands 9,350, the feet 5,300; the hair 6,400; the clothes 15,750, of it the jumper 2,750; the blanket 9,300; the picnic things 10,700) and the ground, grass, flowers, park and sky 72,541 against their 76,000 (grass 28,800, three triangles a blade; flowers 4,160; ground 6,096; sky 528; the park 32,957: near trees 24,677, the clumps facing the seat cut to 320 triangles, tree line 8,280 with the gap's slope) |
| Draws | 11 | 14 | 11; glass 1 and 3: 13, glass 2: 14 |
| Programs | 11, all warmed at load | 12 | 11; with the glass 12 (picnic.glass, linked when glass.bin comes: when first on, or when a bench job sets the switch) |
| Blended layers | 0 | 1 | 0 (see-through only while a set fades in); glass 1 and 3: 1, glass 2: 2 over the torso (the owner's choice) |
| Texture memory (with mips) | about 2 MB | 8 MB | 7 textures, about 2.8 MB |
| `data/scene.bin` | 3 to 3.8 MB | 4 MB | 3.57 MB (and `data/glass.bin`, 0.43 MB, fetched only for the glass test) |
| Build | about 15 steps, each at most 60 ms | whole build at most 1.0 s on a Quest 3 | 0.29 to 0.42 s of load steps over 53 to 59 steps, the longest a scene build (14 to 43 ms), the shell's panels (15 to 40 ms) and setting up the scene (21 to 31 ms); every call of our own jobs (PLOOK.jobMs: the near trees three calls each, the tree line at most 1,500 vertices a call, the ground two, the noise and pore tiles 10 ms slices) at most about 15 ms on a laptop (11 to 16 over four loads; test C holds 18), so under 60 ms at a headset's three to four times; untested on a headset |
| Frame, the story's own part | about 2 ms standing, 3 ms near | 7.5 ms at 90 Hz, 10.3 ms at 72 Hz | untested on a headset |

`src/test-picnic.mjs` holds the caps (triangles, draws, programs, each load job's call at most 18 ms) and the free head:
every vertex at least 0.35 m from the seat's head, standing (1.6 m) and seated (1.0 m), less what moves it (the park's
sway 25 cm, the rest 6 cm). For the glass and size tests it holds glass.bin's hash and the organs where they lie (I),
that both off change nothing (J: no glass made at the load; armed at 0 by a bench job, the glass made and linked but
nothing drawn differently; after them every array, uniform and the picture as before) and that glass 1, 2 and 3 and
sizes 0.35 and 0.1 compile and draw, with the free head kept at both sizes (K).
