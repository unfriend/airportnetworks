# core: the close-up at the map's centre

(v191) Nine scenes (`core_scene` 0..8); the partners' star has only CDK5 at the centre, and its 205 partners are the
scene's `moved` proteins, which the core draws too (since 30 November 2026; the net steps their points aside with
`net_core` as it does a centre's). **Every protein as balls of its residues** (30 November 2026, below: "The proteins
as balls"); the nine PDB surface models (`molLoad`) are gone. The structure params stay, as names and moves:
`core_mP35` (p35 brought to CDK5 and named: its part from 1H4L, at the same scale as CDK5, with a plain ball for the
rest of p35, which the cut breaks off: the label turns from p35 to p25), `core_dock` (0 at p35's own place, 1 docked as
in the crystal), `core_mCdk5`, `core_p39`, `core_mCapn`, `core_mBdnf`, `core_mTrkb`, `core_mSema`, `core_mNpas4` (a
name each, with its role), `core_tau` (Tau beside the centre, `tauAt`: a plain ball, its name and its line to CDK5),
`core_mTau` (its filament, 5O3L, in place of the plain ball), `core_phos` (phosphate tags gathering on Tau, pulses
down the line). `core_names`: 1 every name (explore, but a crowded centre), 0 only the ones the params show (the star's
partners have none: the net names a pick). Labels: p35/p25 over its balls, Tau, the key proteins with roles; "Drawn by
the authors" on the CDK5 - calpain and CDK5 - NPAS4 lines only with every name on. Views: `default`, `low`, and the
close-ups `dock`, `trk`, `sema`, `npas`, `cut`, `tau` (from the data's places; `trk` 0.8, `sema` 1.0 and `tau` 0.9
away since the proteins are drawn to scale). Draw calls: four (balls, tubes, glows, the proteins' balls).

Each scene's proteins (`CDATA.scene(k).centre` and `moved`, at their places in `CDATA.layout(k)`: the authors' spring
layouts scaled up about CDK5's middle place to radius `CDATA.CENTRE_R`, 0.42) as balls of their residues with their
names, and the scene's links among them as lit tubes in the links' colours (CDATA's, the authors'
exactly). **A tube ends where its proteins are drawn** (30 November 2026, the owner: "the link should go with the
protein ... it should just shrink when they move close together"): p35 coming in to CDK5 (`core_mP35`, `core_dock`: the
activators, NTRK2 and the Alzheimer's pathway, in the story and explore) takes its links (CDK5 - p35; in the
Alzheimer's pathway also APP, CAPN1 and CAPN2 - p35) with it, so they shorten as it docks and
lie inside the two once it is docked; the signal's pulses run along them the same way. Tau's thread and its phosphate
pulses already end at Tau beside the centre (`tauAt`); p35's rest, which the cut takes away, has no link. Only the tubes' ends follow: every node's place stays the authors'. Drawn in the net set's frame (`FRAME = { core: 'net' }`). Ours: the drawing itself (balls, tubes, names), the
scale, the pulses and the cut's tags; the places and colours are the authors'.

## Params

| Param | Range | What |
| --- | --- | --- |
| `core_a` | 0..1 | fade (the engine's) |
| `core_scene` | 0..5, eased | the scene; the engine keys it with `net_scene`. Between two scenes the balls move from one place to the next and a protein leaving or joining the centre fades with the move; scenes 0 and 5 have no centre |
| `core_names` | 0..1 | 1 every name, 0.5 the key ones only (BDNF, NTRK2, p35, p39, calpain, APP, LMNB1, FOXO3, GOLGA2, PRDX1, with short roles) |
| `core_hyper` | 0..1 | CDK5's ball green to red, its halo brighter and pulsing faster (two oscillators mixed, a function of `t`) |
| `core_cut` | 0..1 | the CDK5 - calpain link the authors drew comes in and flashes once (a function of the param alone); tags "p35 cut into p25 · CDK5 stays on" and "Drawn by the authors · calpain acts on p35" while the calpain scene shows |
| `core_flow` | 0..1 | pulses run along the pathway's links level by level (breadth-first): NTRK2's from BDNF and NTF4 in cyan (scene 2), the Alzheimer's from CDK5 in orange (scene 4); each protein brightens as the wave reaches it; a function of `t` |

Defaults: `core_scene` 1 (the activators), every other 0, names 1.

Colours: the proteins' balls as in "The proteins as balls" below (CDK5 `CLOOK.C.cdk5` to `hyper`). A protein that the
scene does not colour (p39 in scenes 2 and 4) is darker and has no name. The lit balls of a card without the drawer keep
the old palette and sizes (CDK5 0.045, named 0.028, faint 0.016).

## Anchors, labels, views

Anchors: `centre`, `cdk5`, `capn1`, `bdnf`, `ntrk2`, `sema`, `npas4`, `app` (each its protein's middle now), `p35` (over
p35's balls), `tail`, `tau` (over Tau's filament), `tauAt`, `top`, `cutTag` (under CDK5), `cutMid`, `npasMid` (the
drawn links' middles). Labels: every centre protein but CDK5 (the net names it), the key ones with roles; the rest
are `minor` (they give way on narrow screens). Views: `default` (the centre close-up, 1.9 away), `low` (from below).

## api()

`pick(rc)` (a THREE.Raycaster in world coordinates: the nearest protein whose balls it passes through, by its reach, a
protein index, or -1), `pos(i, out)` (a protein's middle now, in the net's frame, or null when the core does not draw
it; Tau beside the centre: `tauAt`), `drawnAt(i, S, out)` (where the core draws protein i away from its node's place,
from the params alone, or null: p35 as it docks; the engine hands it to the net, `drawnFrom`, so a picked p35's ring,
glow and name sit on its balls), `posFrom(fn)` (the engine hands the net's
places over, `fn(i, out)`, so a ball follows its point and the net's stagger; without it, the harness, the balls move
straight between the two layouts), `proteins()` (every protein the core draws in some scene), `balls()` (`{ on,
slots, balls, scale: { <scene>: units an angstrom }, smax, pick }`, for the About pane).

## The proteins as balls (30 November 2026)

- **Data**: `CDK5_BALLS` (`sets/balls.js`, written by `data/gen_balls.py`; `node packages/cdk5/src/test-balls.mjs`):
  per gene symbol its balls (Int16 x, y, z, r in tenths of an angstrom about the kept part's middle), source, counts;
  the 1H4L and 3OL2 pairs their middles in the entry's frame (`at`).
- **Slots**: one per protein of `CDK5_BALLS` (325), and three more: Tau's filament beside the centre, Tau's plain ball
  before it (3.2 x 758^(1/3) angstroms: a compact chain of its length, the generator's rule for a single ball) and p35's
  rest (residues 1 to 98, the piece calpain's cut takes away: 3.2 x 98^(1/3), half grey as no measured shape; 99 to
  146 go with p25 and are not drawn). A predicted protein is turned by a seeded turn of its own (its file's frame
  means nothing); the two crystal pairs and Tau keep their entry's frame, so p25 docks on CDK5 as in 1H4L
  (CDK5's place plus the difference of their `at`, times the scale).
- **Drawn** (`sets/pballs.js`, `PBALLS`): every ball of every slot one point in one buffer (26,825), one draw. A point is
  a lit sphere with its true depth (`gl_FragDepth`), a deliberate fork of ppicell's `BALLS.mat` (same lighting and depth;
  a slot's place, scale, colour and fade from the texture, dithered fades) with ppicell's `BALLS.half` pasted by path. Each slot's place, scale (0 hides it),
  colour and fade sit in a float texture of two rows (a column a slot) that the core fills once a frame and sends only
  when it changed: nothing walks the balls on the CPU. Fades are dithered (screen-door): every ball stays opaque and
  writes its depth, so there is nothing to sort. No point is bigger than the card's `ALIASED_POINT_SIZE_RANGE` (read
  once; a ball past it is drawn at the limit, smaller: only with the eye a few millimetres from a ball at the story's
  scale, a few centimetres in explore's closest views). Nothing of the core fades, hides or shrinks as the eye or a head
  comes near: a head may go into and through the proteins (until 14 December 2026 `eyeFade` took a protein, tube or
  glow out within 0.35 m of a headset's eyes; the owner's note of 11 December: "the small networks vanish when I move in
  with my head ... That shouldn't happen"). One limit of points remains: a point is clipped by its middle, so a ball
  whose middle passes behind the eye (or nearer than the camera's near plane) is gone whole, while the rest of the ball
  would still be in front; a head that goes into a ball sees it until its middle. Untested in a headset: how that looks,
  and the frame time with the head inside a crowd of balls in explore's closest views (every ball opaque and writing its
  depth, many of them filling the eye: measure on the bench Quest 3 before a release). A card without WebGL 2 (or WebGL
  1's float textures in the vertex shader and `EXT_frag_depth`) gets a lit ball a protein instead.
- **Colours**: the centre's ten keep the colours their structures had (CDK5 its state's green to red, p35 `#b6ec98`, p39
  the activators' green, calpain `#f2e25a`, BDNF `#8ff7ef`, NTRK2 `#3fd6e8`, SEMA4D `#5fe6d6`, PLXNB1 `#9ad7ff`, NPAS4
  `#6ff0ff`, Tau `#ffb347`, one of its filament's two strands a little darker); every other protein its node's RGB in the
  authors' scene (`CDATA.colours(k)`), brightened in the same hue to a largest channel of 0.6 where darker (the star's
  olive partners), and at 55 % where the scene does not colour it. A protein picked in explore that the scene does not
  pull in is drawn at its point in the pick's cyan.
- **The scale** (scene units an angstrom), measured at load: for each scene the smallest, over every pair of its
  proteins, of their distance over the sum of their bodies (a body: the balls' root-mean-square distance from the middle
  plus their mean radius), at most `SMAX` 1.8e-3; scenes without proteins at the centre take the partners'. Measured
  (30 November 2026): activators 1.8e-3 (cap; 8.8e-3 would fit), partners 6.85e-4, NTRK2 4.83e-4, Semaphorins 3.21e-4,
  NPAS4 5.16e-4, calpain 1.8e-3 (cap; 6.7e-3 would fit), the Alzheimer's pathway 6.08e-4. Nearest neighbours in the
  layouts (scene units, smallest / median): partners 0.032 / 0.099, NTRK2 0.036 / 0.074, Semaphorins 0.035 / 0.050, NPAS4
  0.038 / 0.058, the Alzheimer's pathway 0.032 / 0.113, activators and calpain 0.42. Between scenes the scale moves with
  `core_scene` (geometrically). Tubes thin with it (down to 45 %); Tau's phosphate tags spread as far as its filament
  reaches.

## Cost

Four draw calls (lit balls, tubes, halos, the proteins' balls). 26,825 points in the one buffer, of which a scene shows
118 (activators) to 14,104 (the star); a hidden slot's points are dropped in the vertex shader. Up to 420 tubes and 340
glows; lit balls only on a card without the drawer (then up to 336). Build about 40 to 55 ms headless (decoding the
balls and measuring the scales; about 15 ms before); `update` 0.07 ms (a scene with a few proteins) to 0.29 ms (the
star: 206 places from the net, 205 tubes) headless; nothing allocated per frame.
