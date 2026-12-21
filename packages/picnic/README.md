# On the blanket

One person asleep on a tartan picnic blanket in a park in the evening sun, life size at your feet: a test of how real a
scene can look in a headset (the Cloud Forest study's test scene, plan row CF). A held moment of 48 seconds with panel
lines only (no narration, no sound): the park, coming closer (four labels: the sky in the sunglasses, sunlight through an
ear, the grass pressed flat at the blanket's edge, the tree line in the bottle), how it is made, then explore mode.

- **Made by**: the app's authors.
- **Data**: none. The person, the blanket, the picnic things and the park are modelled by our own generator
  (`src/data/gen_scene.mjs`, written to `data/scene.bin`); the grass and the flowers are placed at load from a seed.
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
instance count, the ground's draw range and the park's and sky's visibility), so each takes effect within a job; none
rebuilds anything. The defaults are the shipped explore values (this device's Look tab may change four of them).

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

Outside a bench job that set it (and so always outside developer and bench mode) `HOST.bench.ab('picnic.<k>', X)` gives
this device's value. Example: `node tools/bench/bench.mjs ab picnic picnic.look full plain --t 8 --hs q3x`.

## Budgets

| Item | Planned | Cap | Measured headless (software graphics, standing view) |
| --- | --- | --- | --- |
| Triangles a frame (an eye) | about 150k (stage B) | 160k at 90 Hz, the whole scene | 158,415 (person and things 81,081: the skin 40,000, of it the head 14,200, the hands 9,100, the feet 4,600; the hair 6,000; the clothes 15,000; the blanket 8,500; grass 48,000; the park 18,550: near trees 10,590, tree line 7,960). Stage B fixes: 153,622 (the sets builder's checkout, the person's as above): grass 28,800 (three triangles a blade), flowers 4,160, ground 6,096, sky 528, the park 32,957 (near trees 24,677, the clumps facing the seat cut to 320 triangles; tree line 8,280 with the gap's slope); the ground, grass, flowers, park and sky 72,541 against their 76,000 |
| Draws | 11 | 14 | 11 |
| Programs | 11, all warmed at load | 12 | 11 |
| Blended layers | 0 | 1 | 0 (see-through only while a set fades in) |
| Texture memory (with mips) | about 2 MB | 8 MB | 7 textures, about 2.8 MB |
| `data/scene.bin` | 3 to 3.8 MB | 4 MB | 3.54 MB |
| Build | about 15 steps, each at most 60 ms | whole build at most 1.0 s on a Quest 3 | 0.29 to 0.37 s of load steps over 53 to 59 steps, the longest a scene build (14 to 43 ms), the shell's panels (15 to 36 ms) and setting up the scene (21 to 28 ms); every call of our own jobs (PLOOK.jobMs: the near trees three calls each, the tree line at most 1,500 vertices a call, the ground two, the noise and pore tiles 10 ms slices) at most about 15 ms on a laptop (11 to 16 over four loads; test C holds 18), so under 60 ms at a headset's three to four times; untested on a headset |
| Frame, the story's own part | about 2 ms standing, 3 ms near | 7.5 ms at 90 Hz, 10.3 ms at 72 Hz | untested on a headset |

`src/test-picnic.mjs` holds the caps (triangles, draws, programs, each load job's call at most 18 ms) and the free head:
every vertex at least 0.35 m from the seat's head, standing (1.6 m) and seated (1.0 m), less what moves it (the park's
sway 25 cm, the rest 6 cm).
