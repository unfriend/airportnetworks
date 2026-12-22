# All the way in 3: the world (the Earth, the river, the city, the park)

22 December 2026. For the builders of S1 (`globe.js`, `region.js`, `earth.mjs`), S2 (`city.js`, `city.mjs`) and S3 (`park.js`, the
meadow in `picnic.js`, `park.mjs`); the blanket and its person are S4's (`03-body.md`). `01-look-and-base.md` is the specification: names, limits, light, budget and panel lines are there and only cited here.
Nothing is built or worn. Marks: **[M]** measured, **[S]** sourced, **[C]** computed today from the code's own numbers,
**[E]** estimated. "u" is one view unit in metres. All times are recording seconds.

## 0. The six decisions

1. **Real ground.** Colour from NASA's Blue Marble, clouds from one real June day, heights from open elevation tiles. All three
   answered from here today [M]. Raw they come out black: we regrade and light them.
2. **The Earth opens in late afternoon light and evening falls while we fall** (01's mood rows 7.3 to 6.0). A dusk sun from the first second would show the wearer two thirds of a black planet (1.1).
3. **One ground, one map stack.** Square pictures about the focus, each four times finer than the last. One mesh of
   relief on rings that grow with distance, so it needs no levels.
4. **Every city block is its own.** A city stands still, so nothing is instanced: 3,000 different blocks in four draws.
5. **One tree is the hero**, an old horse chestnut 24 m north-west of the blanket. All other trees stay under 180 pixels.
6. **Outdoors nothing is cut by the plane.** The lane you fall down is kept empty instead (`PL.lane`).

### Where you are (all [C]; an eye has 370 pixels a view unit at the focus, 25 a degree)

| s | Z | u | a pixel at the focus | your seat: south, up | far sphere | page view | words that start here |
|--|--|--|--|--|--|--|--|
| 0.9 | 7.30 | 10,000 km | 27 km | 33,000, 19,000 km | all | 35,000 x 20,000 km | "This is home, seen whole" |
| 9.0 | 6.83 | 3,380 km | 9 km | 11,300, 6,600 km | all | 12,000 x 6,800 km | "fall towards one of them" |
| 22.9 | 5.93 | 426 km | 1.2 km | 1,420, 830 km | 14,000 km | 1,500 x 850 km | "Europe, at dusk. ... the Alps ... the Danube" |
| 32.7 | 4.99 | 49 km | 132 m | 163, 95 km | 1,600 km | 174 x 98 km | "one patch of light" |
| 37.7 | 4.52 | 16.6 km | 45 m | 55, 32 km | 550 km | 59 x 33 km | "The light is a city" |
| 45.9 | 3.85 | 3.5 km | 9.6 m | 11.8, 6.9 km | 118 km | 12.6 x 7.1 km | "The river, the canal, the ring road" |
| 57.0 | 2.91 | 406 m | 1.1 m | 1,350, 790 m | 13.5 km | 1,440 x 810 m | "A park. Trees, a meadow, the old Ferris wheel ... people" |
| 64.0 | 2.14 | 69 m | 19 cm | 230, 134 m | 2.3 km | 245 x 138 m | "We pick one, lying on a blanket in the sun" |
| 72.0 | 1.25 | 8.9 m | 2.4 cm | 30, 17 m | 296 m | 32 x 18 m | "Everything so far was bigger than you" |

In a headset you look **north**, level, 30 degrees down. The sun is on your **left**. From the seat the Earth's middle is
the Congo, Europe its crown; then you come in over Libya, the Adriatic and the eastern Alps.
The page looks straight down until Z 6, turns 8 degrees a decade, and its panel hides the left two fifths.

## 1. Model sheets: the Earth and the land (S1)

### 1.1 The Earth

**The real thing.** 12,742 km (FACTS). The visible air is about 100 km [E]: 7 pixels at 6 s, 30 at 16 s [C], so no
exaggeration. Clouds reach about 12 km [E], under a pixel of depth: painted, not raised.

**The light.** A June sun over Vienna [C: solar geometry, 21 June], as 01's mood table has it:

| s | sun at Vienna: bearing, up | lit share of the disc from the seat, from the page | the night line crosses (sun 0) | already dark |
|--|--|--|--|--|
| 1 | 276, 27 | 62 %, 73 % | Mecca, east of the Urals | east of the Gulf |
| 9 | 283, 20 | between | Aswan, Baghdad, the Urals | Arabia, Khartoum |
| 16 | 295, 10 | about 41 %, 58 % (between two computed rows) | Kharkiv, the Aegean, Libya | the Volga, Istanbul just, Egypt, the Libyan desert |
| 22 | 302, 4 | 32 %, 52 % | Lviv, the Adriatic, west of Tripoli | Kyiv, Greece, Egypt |

At 16 s the sun still stands 3 degrees over Kyiv, 6 over Tripoli and 10 over Rome: Italy lies in evening light, not in the last red.
Sketches from the real data: `work/globe.jpg` (left a sun already low, middle ours at 6 s, right 16 s; top the seat, bottom the page).

**How it is made**
1. The ball: `loft` on rings about Vienna (`GEO.ref`), 160 sides, each ring 1.06 times the last, from 0.2 degrees to the far side: about
   37,000 triangles. 138 sides keep the outline within half a pixel at Z 6.39 [C].
2. The colour map `E0`, 2048 x 1024: Blue Marble regraded `1.5 * c^1.6 + 0.015` (on the picture's own values); sea `#24507f` at 0.75, lighter on the shelves;
   ice under 0.9. Clouds are painted **into** it, their shadow 2 texels to the east.
   Alpha: 1 sea, 0 land and cloud.
3. The clouds: VIIRS true colour of **19 June 2021** (Atlantic swirls, central Europe mostly clear; best of six June days). Cover
   = brightness 0.34 to 0.72 times one minus saturation 0.10 to 0.26. Soften by a texel, thin to
   0.8, paint out by hand over the Alps, Italy and the Danube.
4. The air: one `glass` shell, 1.02 radii, `thin` = `1 - exp(-3 * path)` along the look; blue `#6fa8ff` by day, gold then rose
   within 8 degrees of the day-night line, nothing at night. On the ground a veil `(1 - nv)^3`, daylight only.
5. The lights: the 3,214 airports [M: counted in lbi's `web.js`] as dive ranks them, but each as one soft glow and 2 to 9 sparks, golden angle, crowded
   to the middle; about 16,000 points. A place lights up as its own sun goes from 0 to 6 degrees under its horizon. `#ffc27a` to `#ffe2b0`.
6. The ball is `dry` with `gloss`, wet only where the map says sea; roughness 0.35, no ripple read. Stars: 900 points, in VR only, Z over 5.9.

**Accepted when seen** (at 6 and 16 s): Africa, the Mediterranean and Italy's boot without a label; day, a red-gold band, night, the band where the table puts it; two
storm swirls with shade under their edge; sun on the sea, left only; a thin air line that ends at the night side; lights at night only, in clusters of
different size.

### 1.2 The land: the Alps, the basin, the Vienna Woods

**The real thing.** The arc is 1,200 km (FACTS); the Schneeberg stands 66 km south-west of the blanket, Bratislava 54 km east, the Kahlenberg (484 m) 8.1 km
north-west [C from coordinates].

I drew the recipe below from the real data, in plan and from the seat:
`work/relief3.jpg`
(scripts beside it: `tiles.py`, `t4.py`). **It works.** Raw colours with a true 4 degree sun
gave a black smear: only 48 % of the ground over 800 m then has light [M, 250 m grid].

**How it is made**
1. Heights `H(e, n)`: elevation tiles (Terrarium) at zoom 8 to 128 km, zoom 6 to 1,000 km, zoom 5 beyond. 28 tiles, 2 MB, under a second [M].
2. Drawn height: `ex * (H - 160 m)` on the true sphere (`dgeoRegion`); `ex` 1 up to 12 km from Vienna, smoothly 2 from 60 km out. (At true height the Alps show about
   one pixel of depth at Z 5.4.) `uRise` takes it from 0 to 1 over Z 6.1 to 5.7.
3. The mesh: `heightfield` on rings, each cell `r / 60` wide, `r / 100` in the sector you fly over (bearings 120 to 240), from 4 to 3,000 km: about 300,000 triangles;
   `qem.decimate` to 90,000 with weight curvature over r, ring edges kept. Only the rings from u/3 to 33 u are drawn, about 80,000: **no levels, no
   swaps.** `position` is `f32` here: 16 bits over 6,000 km step 90 m. A 129 x 129 grid of the same heights over 128 km goes into `earth.bin` for `PL.ground`.
4. Colour by rule, mixed in this order:

| ground | colour | where |
|--|--|--|
| plain | `#8d8a5c`, bright fields `#a79a72` | Blue Marble's brightness 0.14 to 0.30 |
| green lowland | `#5e7346` | its green over red |
| forest | `#34523a` | green, 260 to 520 m and up |
| high pasture | `#77824f` | 1,500 to 1,900 m |
| rock | `#8f8580` | over 2,000 to 2,500 m, or slope over 0.35 to 0.6 above 1,200 m |
| snow | `#f6efe9` | over 2,300 to 2,800 m, moved by Blue Marble's own white |

   The sketch's plain is too orange: `#5e7346` 0.3 stronger, and a patchwork of fields (300 to 900 m, three greens, two straws) within 128 km.
5. Dusk light, **baked** into alpha: a sun at 305 degrees raised to 12, on doubled heights, soft over 5 degrees. With `q = n.l / sin(12)`:
   `k = shadow * clamp(0.24 * q + 0.18 * max(q - 1, 0), 0, 1.35)`. Flat ground gets 0.24, slopes facing the sun over five times that: this ratio is the picture.
6. Shade light `#6a80bd` times `1 - (mean height within 12 km - H) / 700 m`, held to 0.35 to 1.15: valleys dark, crests bright.
7. Valley mist, painted: `exp(-(H - 350) / 450 m)` where the 24 km mean is over 150 to 900 m, half strength, `#56648f`.
8. Grain tiles from Z 5.2: stone on rock, leaf on forest.

**Accepted when seen** (24 and 33 s, seat first): snow, then rock, then forest; six or more ridges behind one another; valleys as violet troughs with bright
crests; the plain patterned; Adriatic, Balaton, Neusiedl; the mountains ending just before Vienna.

### 1.3 The Danube and the lakes

Main stream 300 to 350 m, New Danube about 200 m, the island between them 100 to 300 m [S: Austria-Forum]; dive draws 350 m. Centre line: `PL.danube()`:
Natural Earth's points (22 within 45 km, up to 12 km apart [C]), Catmull-Rom, seeded meanders of at most 300 m beyond 12 km from Vienna, none within. City and region share it.
A flat strip, about 5,000 triangles, `water` family, laid on the relief with a polygon offset in `region`, 2 m under its banks in `city`; half width the true 175 m or 1.25 pixels if that is more (true from
about Z 4.9). Gravel edge and dark flood wood are painted in the maps. Lakes: `geodata.js` outlines.
**Seen**: water, not a wire: bright with afterglow in the north-west, dark in the south-east; two banks, an island and a fork by Z 4.4.

### 1.4 Evening clouds

Five small fair-weather clouds: 9 to 14 spheres on a flat base joined by `union`, `surface`, `decimate` to 420 and 90 triangles; 1 to 2 km wide, base 1.5 km up
[E]. 70 of them in three broken rows over the Alps' north edge and the Vienna Woods, none within 10 km of the focus nor in your lane. `leaf` family: apricot on the sun's side, slate
under, bright rims. Born at Z 5.2, gone past the far sphere by Z 2.8.

## 2. Model sheets: the city (S2)

### 2.1 The town plan

dive's `dgrMap` numbers stay (river, canal, Prater, meadow, edge, woods) with four corrections, all in `PL` (B1b takes them from here):
- **The ring** is a circle today. It becomes the horseshoe it is, closed by the canal's quay. Its points are in the table; with the quay 5.42 km against
  FACTS' 5.3 [C; points from memory, unchecked]. Width 57 m [E], a double row of trees each side.
- **The old town** inside it: 160 crooked cells (`poisson` 62 m, relaxed once), lanes 6 to 10 m, one square by the cathedral.
- **The avenue** runs through the wheel's foot today (the wheel stands 6 m off its line [C]). Its trees begin 150 m along it.
- **North of the river**: Natural Earth's Danube lies about 0.5 km east of the real one, so the towers move 0.75 km east or stand in water [C, from the main bridge's place].

Ground: flat within 4.5 km, real heights from 7 km: the Vienna Woods rise ahead on your left.

| ring points, metres east, north of the spot |
|--|
| [-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423] |

### 2.2 The block kit

**The real thing.** The old building code: streets 8 fathoms, 15.2 m; eaves at most 13 fathoms, 24.6 m; storeys at least 2.8 to 3.2 m [S: *Gründerzeit* annex,
nachhaltigwirtschaften.at]. A block is 60 to 110 m of closed houses round a court [E].

**How it is made**, one function `block(polygon, kind, rng)`, run 3,000 times:
1. Shrink the plot by half a street; cut its edge into houses 12 to 20 m wide, 12 to 14 deep.
2. Each house: eaves 17 to 24.6 m (neighbours differ by 0 to 3 m), a pitched roof of 38 to 45 degrees along the street, ridge in the middle, its own wall and tile tint.
   Where heights differ the bare fire wall shows.
3. Two chimney stacks a house on the fire walls, 1.2 to 2 m high, a dormer on every second roof, a cornice band 0.5 m proud, a corner turret on one block in six.
4. The court: walls down to the ground, one low wing or a shed, one tree. Court floors at 0.35 occlusion.
5. Paint: roofs tile `#8a4a35`, dark tile `#5f3b30`, slate `#5a5a5e`, copper `#5f7d6c` (6 %); walls `#c9b48f`, `#b8a98c`, `#d5ccb8`, `#a98f73`; ground floors times 0.8.
   Vertex channels: occlusion (`bake.light`, reach 25 m), the open width in front of each wall, and the lamp light on it.

| kind | where | differs by |
|--|--|--|
| closed block | most of it | as above |
| old town | in the ring | crooked plots, steeper roofs, eaves 14 to 20 m, small courts |
| rows | over the river | slabs 60 x 12 m, flat roofs, lawns |
| villas | the western edge | 12 m houses in gardens, trees |

**Material** (`dry`, at most 130 operations: 69 shared, 61 for this): windows are drawn, not modelled: 3.6 m storeys, 2.7 m axes, a reveal 0.15 m deep shifted by the view, their mean under 3 pixels.
One read of the noise tile says which are lit (28 % at full lamps, in twos and threes), `#ffc27a`, times the mood's *lamps*.
**The shadow line needs no shadow map and about six operations [E]**: a wall across a street of width w is lit above `22 m - w * tan(sun height) / max(cos(turn), 0.2)`. So streets
and courts lie in shade by themselves (15 m of street, 32 degrees of sun: lit above 13 m [C]) while roofs and riverfronts are gold.

**Levels** (a block is about 80 m)

| level | triangles | pixels | Z at the nearest | drawn at most |
|--|--|--|--|--|
| `B3`, walls, a ring roof, a dark court | 18 | 8 to 40 | born 3.87 to 3.57 | 3,000 |
| `B2`, both roof slopes, court walls | 48 | 40 to 110 | 3.25 | 450 |
| `B1`, houses, chimneys, fire walls | 260 | 110 to 300 | 2.9 | 50 |
| `B0`, all of step 1 to 4 | 700 | over 300 | 2.65 | 14 |

The nearest pass 370 m under you at 60 s, up to 370 pixels wide [C]: the best blocks go 500 to 900 m south and south-west of the spot. The fall never changes, so only what it brings close is made fine: `B3` for all 3,000, `B2`
for 600, `B1` for 90, `B0` for 20, about 120,000 triangles in the file, 1.2 MB [E]. 16-bit places over 11 km step 17 cm: keep `B0` to `B2` in boxes of 500 m.

**Seen** (52 s, and a turntable of six blocks at 60 s size): closed courts you look down into; ridges and chimneys; no neighbours alike; windows lit unevenly;
warm light at the foot of the walls, blue dusk on the roofs.

### 2.3 Landmarks, bridges, lamps

Generic forms, no portraits.

| form | east, north km | size | triangles |
|--|--|--|--|
| cathedral: steep patterned roof, one tall openwork spire, one stump tower | -1.60, -0.78 | nave 107 x 34 m, roof 38 m over its walls, spire 136 m, stump 68 m [S: Austria-Forum] | 1,200 |
| town hall with a spire | -2.77, -0.52 | 98 m [E] | 500 |
| domed church with two columns | -1.68, -1.91 | 70 m [E] | 700 |
| two domed museums, a palace in a garden | -2.45, -1.30; -1.02, -2.67 | 60 m; 150 m long [E] | 1,000 |
| slim tower with a pod | 1.90, 3.10 | 252 m [E] | 300 |
| four glass towers | 2.1 to 2.5, 1.9 to 2.5 | 120 to 250 m [E] | 500 |
| stadium, an oval ring | 1.93, -0.92 | 250 m long [E] | 900 |

None is ever taller than about 120 pixels [C], so outline is all: check them in black.
Bridges: 6 over the Danube, 8 over the canal, `sweep` decks with arches or a pylon, 60 to 300 triangles; the canal in stone walls 6 m high [E].
Lamps: 9,000 points along ring, roads, quays and bridges, 30 to 40 m apart, at least 1.5 pixels with their light kept true, a slow shimmer. Their light on the ground is baked.

## 3. Model sheets: the park (S3)

### 3.1 The Giant Ferris Wheel

200 pixels high at 63 s, 330 at 66, 520 at 72, 600 at the end [C]. **The real thing** [S: Austria-Forum]: 64.75 m to the top; **a polygon of 30 sides**; 60.96 m
between opposite cabin pins; outer rim 55.78 m, inner rim 49.68 m; axle 10.78 m long, 0.5 m thick; 15 cabins where 30 hung; 0.75 m/s at the rim, 255 s a turn.
The axle is therefore 34.3 m up [C]. (dive puts the rim where the cabins hang.)

**How it is made** (metres, about its foot; axle bearing 215 as in dive; all `sweep`; `dry, gloss: true`)
1. Two planes 5.2 m apart [E]. In each: outer and inner rim as 30 straight chords, box section 0.35 x 0.5 m; a post at every corner; one diagonal in every bay, alternating.
2. Across the planes: a tie at every corner of both rims, crossed rods in every bay of the outer rim.
3. At each corner an arm from the outer rim out to radius 30.48 m, carrying a pin across; cabins on **every second** pin, the others empty: the mark of the old wheel.
4. Cables: 60 a plane [E], from hub flange to inner rim, crossing slightly, 5 cm [E].
5. Hub: axle, two flanges 3 m across, bearing blocks. Towers: each side two lattice legs, 26 m apart at the foot, leaning in to the bearing, four corner tubes and lacing.
6. Cabins, 480 triangles: 5.5 long (along the axle) x 2.6 x 2.9 m [E], barrel roof with an overhang, six windows a side with real reveals, corner posts, door, a floor skirt; red `#a8281e`, cream window
   frames. They hang from the roof, always upright, swinging 1.5 degrees.
7. A low round station at the foot. The turn is `2 pi t / 255`: the true speed.

**Material.** Iron `#5d5a58`, rust-warm in the joints, occlusion inside the rims. Thin members never go under 1.2 pixels: the vertex shader widens them and hazes them by the share they
really cover. All opaque; `pull: true`.
**Levels**: 300 triangles (8 to 60 pixels, born Z 3.8), 2,600 (from 2.9), 13,000 (from 2.15).
**Seen**: thirty straight sides; 15 level cabins outside the rim, with gaps; two planes with depth; sky through the cables; leaning legs.

### 3.2 Trees

**The real thing.** Horse chestnut: 15 to 23 m high and 12 to 15 wide in the open (University of Florida), up to 30 x 25 (KPU) [S]; leaves of 5 to 9 leaflets.
Ours: **chestnut** 18 x 14 m, a broad dome low to the ground; **lime** 20 x 11, a tall egg; **white poplar** 24 x 12, open, three or four separate heads [E].

**How it is made**
1. Skeleton: trunk (`sweep`, root flare of five lobes, a slight lean), 5 to 7 main limbs by golden angle, two more orders; thickness by `r^2.3` summed at every fork; `collar` at the first two forks.
2. An envelope per kind (`profile`), with one side 10 to 20 % shorter.
3. Clumps at the twig ends: 34 (poplar) to 60 (chestnut), each `union` of three flattened balls displaced twice, radius 0.11 to 0.20 of the crown. Then **open it**: take clumps out until 15 to 25 % of the crown shows sky or
   dark, from the seat. A dark core, 0.55 of the crown.
4. The solitary only: 1,400 leaf hands, one folded star of eight triangles each, 45 cm, on the outer clumps, tips hanging: they break every outline.
5. Shade: `bake.density` over the crown, sun baked at 270, 32. Colour: three greens a kind, each clump its own, dark at the root, yellower at the tips, undersides blue-green. Normals 0.6 crown,
   0.4 clump, tilted up by 0.34 (after the vivarium's moss). Thin at the rim: `leaf` lets the low sun through.
6. Wind: sway by height and clump, a gust front, from time only.

| level | triangles | pixels | who, at most |
|--|--|--|--|
| `T0` | 14,000 | 250 to 930 | the solitary, from Z 1.65 |
| `T1` | 900 | 60 to 250 | 26 along the meadow's west, north and east edge, each its own, one draw; from Z 2.3 |
| `T2` | 100 | 25 to 60 | 250, three kinds |
| `T3`, a lumpy cap on a post | 18 | 8 to 25 | 1,900 within 900 m, born Z 3.05 to 2.75 |

Each tree's changes of level follow from its distance to the seat's fixed path, worked out in node and stored as `iWin`; a level starts on the coarser one's surface (`lod.onto`). Wood, wheel and solitary are `pull: true`.

**The solitary** stands at 16 m west, 18 m north of the blanket's middle. The sun is due west, so its shadow runs 29 m east, 11 to 25 m north of the blanket [C]: a long blue band **behind** the sunlit
person, never on them. Tree left, wheel right, the band between.

**Seen**: three outlines told apart in black at 60 pixels; forks; sky through the crown; dark inside, glowing edge; light spots in the shadow.

### 3.3 People

S4's three poses (standing, sitting, lying), clothes in vertex colour: 1,200 triangles over 60 pixels, 120 for 12 to 60, 40 for 5 to 12. 60 people: 14 within 15 to 40 m, the others to 460 m;
two thirds in groups of two to four on 18 small blankets (60 triangles each). Backs or profiles to the seat: one at 14 m ends 150 pixels high [C].
Shadows are flat opaque shapes in the ground's own shader, sun off: at 61 s, "at last, people", a person is 5 pixels and the long shadow is what you see.
**Seen**: weight on the ground, bent knees, groups.

### 3.4 The meadow

A soft edge, not a disc (today's stripes and hard rim go): shrubs and longer grass where wood meets lawn, two worn paths, clover, thin grass under the solitary.
1. Ground: maps `P1` (512 m, 0.5 m a texel) and `P2` (64 m, 12 cm), alpha the baked sun with every tree's dappled shadow; the leaf grain on top.
2. Tufts: four folded blades, 12 triangles (the picnic's: 28,800 triangles cost 0.25 ms on q3x at 120 Hz [M: part 122]). 800 for every 2.7-fold of distance from 0.9 to 40 m, height `0.07 * r^0.6` m held to 0.08 to 0.35: about 3,000 made, at most
   2,000 drawn. They are born in the ground's colour; dark roots, bright tips, normals mostly up.
3. 300 daisies and dandelions, 12 triangles, within 8 m.
S3 leaves the blanket's place free and presses the grass round it, along the outline S4's `person.bin` gives (`FORMS.anchor('blanket')`; a rounded rectangle until then).

### 3.5 How each model looks cheap, and what stops it

| model | the cheap look | the cure |
|--|--|--|
| Earth | a plastic marble; a thick blue halo; white noise for weather; a black night side; lights as an even rash; a sharper square over Europe | only the sea has gloss; true 100 km of air; one real day; `#2a4a86` fill at 0.35; glow and sparks by rank; `E0` made from `E1` |
| land | grey speckle (today's); all one brown; puffy relief; stair steps on far ridges | real heights and baked light; six grounds and blue shade; `ex` never over 2; `facets` on the skyline from the seat at Z 5.35 and 4.96 |
| city | shoe boxes; a waffle; a model railway; orange mottle from above (today's) | roofs and courts even at 18 triangles; turned districts, squares, the old town; true street widths and haze; lamps along streets |
| wheel | round hoops, cabins on the rim, fat spokes | the sourced polygon, arms outside the rim, thin members by share |
| trees | broccoli; lollipops; twins | gaps and separate heads; crowns that nearly touch the ground; 26 unique, the rest turned, stretched, tinted |
| people | pegs, even spacing, toy colours | S4's poses, groups, the picnic's cloth colours |
| meadow | a striped disc with a hard rim (today's); a carpet of equal blades | a soft wood edge; tufts by distance; worn paths and clover |

## 4. The ground maps: one stack

| map | square | a texel | second inner map from Z | baked by | alpha |
|--|--|--|--|--|--|
| `E0` | the Earth | 19.5 km | - | S1 | sea |
| `E1` | 4,096 km | 4 km | 6.7 | S1 | below 0.4 water; above, dusk light |
| `E2` | 1,024 km | 1 km | 6.1 | S1 | the same |
| `E3` | 256 km | 250 m | 5.5 | S1 | the same |
| `E4` | 64 km | 62 m | 4.9 | S1 | the same |
| `C1` | 16 km | 16 m | 4.3 | S2, from the blocks | lamp light |
| `C2` | 4 km | 4 m | 3.7 | S2, S3's park pasted in | lamp light |
| `P1` | 512 m | 0.5 m | 2.8 | S3 | baked sun |
| `P2` | 64 m | 12 cm | 2.2 | S3 | baked sun |

All 1024 x 1024 but `E0` (2048 x 1024) and `P2` (512). Each coarse map is the average of the finer one where they overlap, so a map joins unseen, its texels under 0.6 pixels, blended over
the outer 12 % of its square. Two are bound at a time. Memory and file sizes: 01, section 3 (52 MB with mipmaps [C]; `E` 3.2 MB in `earth.bin`, `C` 1.1 in `city.bin`, `P` 0.7 in `park.bin` [E]). The dusk light in `E1` to `E4` is the only second baked light in the story.

## 5. The scenes

### 5.1 The Earth (0 to 22 s)
**Seat.** 1 s: a ball 46 cm across hangs before and below you, lit from the left, Africa towards you, Europe on the crown. 9 s: 1.4 m across, the red band on the upper Nile and the Urals. 16 s: a
curved horizon; night over the Volga, Egypt and the Libyan desert, the band from Kharkiv over the Aegean into Libya, Italy in evening light, lights coming on behind. AR: only the ball, in your room. **Page**: the same from above Vienna.
**In**: complete at Z 7.3. **Out**: from Z 6.15 `region` draws the ground within 2,500 km, flat, same maps and light, and rises (6.1 to 5.7); the ball leaves a round hole there and stops at 5.85; air goes 6.3 to 6.0.

### 5.2 The river (22 to 37 s)
**Seat.** 23 s, "that arc of mountains": the Alps lie to your left, snow alight, the Adriatic below, Vienna's glow ahead; the Danube comes out of the light in the north-west and darkens to the
right. 33 s, "one patch of light": 95 km up over Styria, ridges under your feet, clouds between, one gold place ahead. **Page**: Vienna and the river right of the panel, the Alps leave below left.
**Out**: `city` draws the ground within 8 km from Z 4.7, same maps; region keeps what lies outside until Z 2.7; Vienna's one glow breaks into its lamps over Z 4.8 to 4.2.

### 5.3 The city (37 to 56 s)
**Seat.** 38 s: a carpet of lamps, the ring as a bright horseshoe, two dark rivers. 46 s, "the river, the canal, the ring road": the river ahead from left to right, the canal nearer, the ring 4 to 14 degrees left, blocks just born; the Vienna Woods and their clouds on the
left horizon, towers beyond the water. 52 s: roofs with depth, gold on their western slopes, streets lit from below; the Prater's green wedge holds the focus. **Page**: the ring is clear of the panel until about 43 s, a third behind it at 46 [C]; the path fixes that.
**Out**: the park's ground (`C2`, then `P1`) within 800 m from Z 3.1; the sun climbs back from 10 to 32 degrees over Z 3.6 to 2.6; lamps go out; tree shadows fade in with it. Blocks stay until the wood hides them (about Z 1.6).

### 5.4 The park (56 to 81 s), as far as the ground
**Seat.** 57 s: crowns with long blue shadows, the avenue's double line, the wheel turning ahead on the right. 61 s: people, by their shadows. 64 s: a red dot on the lawn. 66 to 72 s: you sink past the tree tops, the wheel rises over your horizon, the solitary grows on the left. 79 s:
blanket and person in the sun, the shadow band behind, wood and wheel in warm haze. **Page**: after 63 s only lawn, people, the solitary's shadow, the blanket.
**The lane**: bearings 145 to 215, 60 m out from the spot: grass only, nothing taller than 0.35 m. So test K holds without a plane. (The page's camera comes in 55 degrees up from bearing 220 to 238 [C]: nothing stands in its way.) Beyond 0.86 of the far sphere the park is pulled in (01, section 4): without it wood and wheel vanish at Z 0.95 and the person lies in empty grey haze.
**Out** (to S4 and S5): wood edge, wheel, solitary and people sink into the haze over Z 0 to -0.6; the meadow stays until the body's cut fills the view.

## 6. What must not move

| kept | value | who shares it |
|--|--|--|
| Vienna, the frames | `GEO.ref` 48.202, 16.3647; `dgeoAxes`, `dgeoRegion`, `dgeoCity`; ground 0.8 units over each level's origin (`DGEO.gy`, `cityGy`, `DGR.gy`) | all four sets, tests D and F |
| the spot | `DGR.spot` 48.21550, 16.39464 | city, park, picnic, body |
| the blanket | centred on the spot, head 315, top at `DGR.bodyGy` | S3, S4 |
| the wheel's foot, its axle | 86 m east, 122 m north; bearing 215 | park, ruler mark |
| the meadow | 200 m round 12 m east, 55 m south, edge roughened | maps, trees, people |
| sizes `L` | globe 1.2742e7, region 1.26e6, city 3e4, park 1e3, picnic 10 m | tests |
| flat ground | within 4.5 km of the spot | blocks, park |

`contains` and `cover` stay dive's: the unit ball, and 1 while the ground draws.

## 7. What the triangles are (thousands; draws, operations and ms: 01, section 6)

| moment | in all | made of |
|--|--|--|
| 16 s, Earth | 52 | ball 37, lights, air |
| 24 s, river | 112 | relief 80, clouds 22, river 5, lights |
| 49 s, city | 142 | blocks 76, outer land 20, clouds 20, ground 8, landmarks 6, bridges, wheel |
| 56 s, city to park | 150, in 22 draws | blocks 65, trees 40, outer land 12, clouds 10, landmarks and bridges in one draw, wheel |
| 62 to 64 s, park | 146 | trees 82, blocks 30, ground 8, people 7, landmarks 6, wheel 13 (3 before Z 2.15) |
| 72 s, meadow | 122 | trees 52, grass 24, people 23, wheel 13, ground 5, blanket and person 4 (S4) |

From Z 0.8 the world takes 69,000 (trees 37, grass 13, wheel 13, people 6), from -0.1 30,000 (trees 12, grass 8, wheel 5, people 5), from -0.35 20,000, from -0.6 nothing: S4 and S5 need the rest. Draw blocks and trees before the ground, the haze last. If the city misses, drop the
window read beyond 3 units, then `B3` past 4 km, then clouds; never the shadow line or the courts.

## 8. First delivery, what waits, what is ours to admit

| | in the first delivery | waits |
|--|--|--|
| Earth | all of 1.1 | clouds that drift |
| river | relief, colours, dusk light, mist, Danube, lakes, clouds | fields beyond 128 km, small rivers, Bratislava as more than its light |
| city | plan, all four levels, windows, shadow line, lamps, cathedral, tower, domed church, bridges as decks | other landmarks past outline quality, cars and trams as moving lights, boats, squares' furniture |
| park | wheel, three trees, solitary, meadow, people at rest | walkers, the fair's rides (first only low coloured pavilions), birds, a dog, benches |

**Illustrative**: the lights are the airports of the network story; the city is "drawn after Vienna, not a map"; the people are made up; the wheel's cabins and gap, the tree kinds and the block sizes are ours; mountains twice as high; the evening faster than a real one. The panel's lines: 01, section 8.
**S1 to S3 write their sources** (section 10) with licence, date and credit line into their own notes (`src/notes/S1.md` ..) as they fetch.

## 9. Risks

- **Test I at Z 3.9 to 3.5** (3,000 blocks rise) and 3.05 to 2.75 (2,000 trees). Sweep these two first.
- **The moving sun over Z 7.3 to 6.0** turns 26 degrees and sinks 23 in 22 s; nobody has seen that in a headset.
- **The river's dusk light meets the live light** at Z 4.6 to 4.3: `k` is laid over the mood's key there; tune once, page and seat.
- **My sketches are Python, not the shaders**: keep the ratios; the colours will move.
- Not checked: the ring's points, the wheel's cable count, cabin size and gap, 57 m for the ring road.

## 10. Sources

| for | from |
|--|--|
| ground colour, clouds (not Natural Earth II, a map's palette) | NASA GIBS, WMS at gibs.earthdata.nasa.gov: `BlueMarble_NextGeneration`; `VIIRS_SNPP_CorrectedReflectance_TrueColor`, 2021-06-19 |
| heights (NOAA's ETOPO gave no answer in 25 s [M]) | Terrain Tiles, Terrarium format, s3.amazonaws.com/elevation-tiles-prod; its full attribution text goes into S1's note |
| Danube, Neusiedl | Natural Earth, in dive's `geodata.js`; the coast is where the ground passes 1 m and Blue Marble is dark |
| wheel, rivers, cathedral | austria-forum.org: Wiener Riesenrad, Neue Donau, Donaukanal, Stephansdom |
| building code | nachhaltigwirtschaften.at, FFG 873475, annex I |
| horse chestnut | ask.ifas.ufl.edu ST061; plantdatabase.kpu.ca |
| places, sizes, sun, plan | dive's `facts.js`, `geodata.js`, `city.js`, `park.js`, `picnic.js` |
| methods | Cloud Forest (MIT, Robin Witzner): density shade, collars, tilted normals |
