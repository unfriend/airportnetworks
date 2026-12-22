# All the way in 3: the body (person, wall, liver, lobules)

22 December 2026, for the builders of S4 (person), S5 (wall, organs, liver) and S6 (lobules). `01-look-and-base.md` is the specification:
names, limits, light, budget and panel lines are there and only cited here. Nothing is built or worn.
Marks: **[M]** measured by me today from dive's running code (bundle run in Node) or from the runs named; **[A]** the mean of real people:
175 members of the US Army's open ANSUR II survey, 1.685 to 1.715 m tall, body mass index 20 to 24.5 (67 women, 108 men, half weight each; my
calculation); **[S]** sourced, listed in section 9; **[E]** my estimate. t = recording seconds, as in `&t=`. px = pixels an eye in the headset at 25 a degree.

## 0. The decisions

1. **The body is opened, not sliced.** A carved window in the wall over the liver, standing on the far side like a small cliff of skin,
   fat and muscle, open towards you. The cutting plane does not cut the person. Reason [C]: when the voice says "Skin, fat, muscle, and then the
   liver itself" (t 103), the plane is already 15 mm under the skin, in the muscle, so skin and fat would have been cut away.
2. **We go in under the ribs, as the words say**, not between two of them: the arch of rib cartilage lies in the far wall of the
   window, and the liver passes beneath it with the diaphragm on it.
3. **Face and right hand first.** The face stays in the middle of the wearer's view from t 79 to 96 and grows from 120 px (t 84) to 230 (t 90) and 380 (t 96). The right hand is the largest skin of all (300 px at t 90, 410 at t 92),
   in full view until t 88, then sinking under the seat. On a page of 720 lines the head is about 200 px tall at t 87, then leaves to the left.
4. **A real person's measures** [A], not today's mannequin.
5. **A pose that reads from above**: asleep on the back, left hand behind the head, right hand loose on the wool. The raised arm pulls the
   shirt up, which bares the belly where we enter.
6. **The liver ground is a real tissue.** Lobules of five to eight sides round our own six-sided one, larger vessels here and there,
   corners without vessels. No wallpaper.
7. **Clean as a wax model.** No blood, no torn edges, no drips. The owner sees the window early (section 8).
8. **S4 owns the blanket too**, in `blanket.js`: a body and the wool it dents belong to one hand.
9. **The wall is 27 mm thick, as in a lean adult, not dive's 54** (by ultrasound skin to liver is about 15 mm at a body mass index under 24 [S, read as a search summary only]; ours is a little thicker so that each layer can be told apart). The liver lies nearer the skin; no word changes.

## 1. Where everything is

All in `PL.body` and `PL.lob` (B1b). In dive's body frame P (x to the person's left, y to the crown, z up; m): focus (-0.0330, 0.2450, **0.0857**); dome of the liver: radius 0.070 about C
(-0.0330, 0.2450, **0.0217**), its top 6 mm over the focus as in dive. Both bold heights lie 24.7 mm higher than dive's: that is the thinner wall. Kept to the digit [M]: blanket top z -0.125; head to the
north-west (315); the 1 mm lattice with one cell centred on the focus's lobule axis, flat sides to +x and -x; our cell 340 µm out along +x.

**The new figure moves inside P**: `P = (a + 0.030, h - 0.877, z)`, a = left of the midline, h = height above the soles if standing. The crown
comes 42 mm nearer the feet than today, the midline 30 mm to the left. So the way in lies 63 mm right of the midline at h 1.122, about 18 mm under
the edge of the rib arch, where the liver really touches the front wall. Today it lies 33 mm from the midline.

**Trunk stations** for the loft (m; half breadth, front z, back z). `PL.body.skin(x, y)` is this surface as a formula. Breadths and depths [A]: chest 0.268 x 0.229, waist 0.286 x 0.198, hips
0.333 x 0.219; how the depth lies on the wool is [E]. Section = superellipse, exponent 2.6 at the ribs, 2.2 elsewhere.

| h | what | half breadth | front | back |
|--|--|--|--|--|
| 1.46 | neck root | .056 | -.015 | -.112 |
| 1.386 | notch over the breastbone | .120 | .052 | -.120 |
| 1.33 | armpits | .134 | .085 | -.125 |
| 1.238 | nipples | .134 | .104 | -.125 |
| 1.20 | end of the breastbone | .137 | .113 | -.118 |
| **1.122** | **the way in** (skin **.1187** straight over the focus [C], 33 mm over it) | .143 | .124 | -.100 (the back's hollow) |
| 1.029 | navel | .143 | .095 | -.102 |
| .985 | waistband | .150 | .088 | -.112 |
| .90 | hips | .166 | .078 | -.125 |
| .83 | crotch | .160 | .050 | -.120 |

**Joints** (a, h, z). Bone lengths [A]: upper arm .324, forearm .255, hand .187 x .082, thigh .407, shank .40, foot .258 x .096.

| | right | left |
|--|--|--|
| shoulder | -.172, 1.370, -.045 | .165, 1.385, -.040 |
| elbow | -.240, 1.053, -.070 | .400, 1.605, -.075 |
| wrist | -.275, .800, -.085 | .165, 1.700, -.085 (hand under the back of the head) |
| hip | -.088, .877, -.030 | .088, .877, -.030 |
| knee | -.115, .470, -.045 | .235, .500, -.070 (fallen outwards) |
| ankle | -.135, .070, -.075 (foot out 35 degrees, toes down 30) | .175, .107, -.085 (foot on its outer edge) |

Head: midpoint of the ear openings at h 1.572, z .030, turned 35 degrees to the person's right and the chin 18 degrees towards the chest
(it lies on the left hand and a rolled jumper). So the face is within about 32 degrees of the wearer's eyes at Z 0 (computed); flat on its back it would be 66 off, seen up the nostrils.

**Seat and page look the same way**: the seat stands south of the focus, the page's camera at bearing 238 to 248 (dive's turn: computed). Both face the person's right flank (225), so one opening serves both.

## 2. The fall through these chapters

All from dive's clock [M]. "x" = how much larger than life the headset shows it.

| t | Z | x | what is said | what the wearer sees |
|--|--|--|--|--|
| 77 to 81 | .75 to .25 | .13 to .4 | | the person 22 to 70 cm long on the blanket, crown away to the left, feet near right |
| 82 | .23 | .42 | "One person, about one metre seventy long" | the whole figure within one glance; head 90 px, foot 130, hand 90 |
| 85 to 89 | .02 to -.20 | .7 to 1.1 | | the trunk turns to glass; ribs, lungs, heart, liver, stomach, gut |
| 90 | -.25 | 1.3 | "The skin is the largest organ" | glass at its fullest; liver 260 px, the brightest thing in it |
| 91 to 94 | -.34 to -.50 | 1.6 to 2.3 | | the lid over the window clears away |
| 92.5 to 95 | -.42 to -.56 | 1.9 to 2.6 | "We go straight through, under the ribs" | the trunk is skin again; the open window is 29 cm wide |
| 96 | -.63 | 3.1 | | skin lip, fat, muscle with the pale cartilage in it, the red gloss below |
| 103 | -1.05 | 8.1 | "Skin, fat, muscle, and then the liver itself" | a cliff 27 cm high that steps back 20 cm, 1.7 m from you: skin 1.6 cm, fat 10, muscle 8, deep fat and lining 2.4; fat lobules like plums |
| 112 | -1.53 | 24 | "Its surface is smooth and glossy" | the liver's dome fills the ground; the wall is far hills in haze; the plane touches the dome |
| 113 to 119 | -1.6 to -1.9 | 29 to 57 | "a honeycomb begins to show" | the shaved hilltop grows: it reaches 0.9 units each way at Z -1.6, 3 at -1.86, 4.7 at -2.0 (computed) |
| 121 | -2.06 | 83 | "Each cell of the honeycomb is a lobule" | lobules 8 cm wide; veins as holes; vessel groups at corners |
| 132 | -2.80 | 454 | "the real thing is rougher" | our lobule 45 cm wide; its vein 15 cm to the left of the focus, its corners round you |
| 142 | -3.45 | 2,000 | "single cells, and red blood cells squeeze past" | cells 5 cm, channels 2 cm, red cells 16 mm (17 px) |
| 153 | -4.07 | 8,500 | "We choose one liver cell" | our cell 21 cm, red cells 7 cm |

Where things stand for the wearer, degrees right / down at metres [C, new pose and focus; the gaze rests 30 down]:

| t | face | right hand | right foot | book | basket | turned corner |
|--|--|--|--|--|--|--|
| 79 | -3 / 29 at 1.5 | 1 / 34 at 1.3 | 10 / 36 at 1.3 | -4 / 33 | 7 / 30 | 5 / 41 at 1.1 |
| 84 | -7 / 27 at 1.6 | 4 / 40 at 1.3 | 30 / 43 at 1.1 | -10 / 37 | 16 / 29 | 28 / 63 at 0.9 |
| 90 | -13 / 23 at 1.9 | 12 / 54 at 1.2 | 82 / 43 at 1.3 | -25 / 44 | 29 / 26 | behind you |
| 94 | -18 / 20 at 2.3 | 44 / 72 at 1.2 | behind you | -48 / 50 | 41 / 23 | behind you |

## 3. The hero models

Kit names are the base's. Colours are sRGB in the vertices; gloss is `rough` / `wet`. Units: person 0.85 m, organs 0.1 m, tissue 0.5 mm.
Section tables with placed landmarks, folds shaded by the function that makes them, and blended joint normals follow Cloud Forest's frog and brood generators (credit line). Levels and acceptance: 3.15.

### 3.1 The body (S4)

1. **Torso**: `loft` over the ten stations with `profile`, 72 x 72, sides packed on the flanks. `at` adds named bumps, Gaussians of given place, width and height (mm): collarbones (11 high, 14 wide),
   the notch between them (-9), breast muscles (8), the rib arch (a ridge of 4 along the arch of 3.9, fading outwards), a midline groove (-3, down to the navel), the navel (9 deep, 14 wide, a hooded upper lip), hip points (7, at a = ±.125, h .955).
2. **Weight**: `smax` with the plane z -0.117, blend 18 mm, under shoulder blades, buttocks, calves, heels and arms.
3. **Limbs**: `limb` tables run 12 % past both ends and close to a point; `joinNormals` at shoulder (radius 60 mm), hip 80, elbow 38, knee 50, wrist and ankle 25. Girths [A]: upper arm .30,
   forearm .27, wrist .162, thigh .57, above the knee .38, calf .363, ankle .216. Calf widest 30 % below the knee, set 8 mm inwards; forearm widest at 22 %, wrist 57 x 42 mm; the kneecap a flat shield 46 wide; the shin a soft edge.
4. **The raised left arm**: an armpit hollow 25 mm deep, the breast muscle's edge pulled up to the arm; its own `cage` patch of about 120 faces. The hardest join: first.
5. **Cloth hides nothing**: skin more than 30 mm inside a hem is thrown away. So the outer shirt and the bare skin are one closed surface, and the glass is one layer, never two.

**Material**: `wet`, rough .52 (.38 on nose, lips, shins), wet .12; skin `#d9a07c`, folds `#a8604a`; the skin material overrides `uWrapA`, `uWrapB` (`D3.mat`'s `uniforms`) with w = .30, .14, .09; ears, fingers and nostrils thin in the bake, so the low sun
glows through them; sun baked. **Detail**: pores; bluish veins on hands and feet (0.6 mm); a few moles; paler where the shirt has ridden up; knees, knuckles and heels redder.

### 3.2 The right hand (S4): the largest skin in the story

Palm down on the wool, half a wrist from the hip. [A]: length 187 mm, breadth 82, palm 112. Other fingers by measured ratios [S1]; widths and bends [E].

| mm, degrees | knuckle, across | length | width at middle / end joint | bend at knuckle, middle, end | turned out |
|--|--|--|--|--|--|
| index | 0 | 68 | 18 / 15.5 | 16, 24, 10 | -7 |
| middle | 20 | 75 | 18 / 15.5 | 20, 28, 12 | 0 |
| ring | 40 | 69 | 17 / 15 | 24, 32, 14 | 6 |
| little | 59 | 56 | 15 / 13 | 26, 36, 16 | 14 |
| thumb | from the wrist's side | 52 | 20 (its joint) | 12, 20 | 38, rolled 50 |

Thickness is 0.86 of width. (The picnic's knuckles stood 15 to 16 mm apart with fingers up to 19 thick, so they webbed [S: read-our-picnic, 4].)

1. Each digit: a `sweep` along three straight bones with rounded bends, 20 sides, 34 rows packed at the joints; a flat pad below, a round back; joints swell 0.6; three creases 0.5 deep on the middle joint's back; the tip's pad swells 1.
2. Nail: its own `sheet`, 11 x 13 on the middle finger, 0.5 thick, free edge lifted 0.4, set in a fold of skin 0.9 high on three sides; a paler half moon. `#e6b7a2`, rough .22, wet .5: one glint each.
3. Palm: a `cage` of 90 faces, subdivided twice: thumb ball, outer edge, four knuckle domes with hollows between, three tendons fanning over the back (1 mm).
4. Digits join by a stitched ring; the web is a small saddle in the cage. **No blend between digits**; `gaps` fails under 2.5 mm of air (toes 1.5).

The left hand: same maker, palm up; only fingertips and heel show beside the hair.

### 3.3 The feet (S4)

[A]: length 258 mm, breadth 96, heel 68, ankle bones 70 apart, the outer 67 up, heel to ball 190. Toes, length x width [E]: 40 x 26, 30 x 16, 25 x 15, 21 x 14, 17 x 15, centres at 0, 24, 41, 57, 72.
**Build**: one `loft` from heel to ball (30 rows), inner arch raised 19 mm, heel pad flattened; five toes as `sweep`s with nails, the small ones bent down at the first joint and up at the tip; two tendons;
ankle bones as 6 mm bumps, the inner higher and further forward; the heel cord a 12 mm ridge with a hollow each side. Soles `#d8a68c`, rough .62.

### 3.4 Head and face (S4)

A made-up adult: medium skin, dark wavy hair to the ears, straight nose, relaxed mouth. No photograph is used; if a reviewer says "that looks like ...", nose, brow and jaw change.

Millimetres from the midpoint of the ear openings (x left, y crown, z face). [A]: breadth 149, length 194, cheekbones 135, chin to nose bridge 117, pupils 62 apart, ear opening to crown 128, ear 61 x 34 standing out 22, neck girth 347. The rest [E], fitted to them.

| point | x, y, z | point | x, y, z |
|--|--|--|--|
| crown | 0, 128, -5 | mouth corner | 25, -57, 82 |
| brow, middle | 0, 27, 94 | upper lip | 0, -50, 99 |
| nose bridge | 0, 15, 90 | line of the lips | 0, -57, 95 |
| nose tip | 0, -28, 112 | lower lip | 0, -66, 96 |
| nose base | 0, -38, 96 | fold under the lip | 0, -76, 88 |
| nostril wing | 17, -33, 92 | chin, front and lowest | 0, -90, 91 and 0, -102, 80 |
| closed lid, middle | 31, 9, 82 | jaw corner | 53, -65, 10 |
| eye corners | 16, 9, 76 and 45, 9, 70 | cheekbone | 67, -2, 40 |
| back of the head | 0, 30, -100 | widest skull | 74.5, 60, -10 |

1. A `cage` of about 560 faces, rows running round the eyes (3 rings), the mouth (3), down the nose and along the jaw; placed by the table, mirrored, then made slightly uneven (nose tip 1.2 mm aside, one mouth corner 1 lower, one brow 1.5 higher). `subdivide` once with creases on lids, lip line and nostrils; the rings once more.
2. Closed lids: the upper overlaps the lower by an edge 1.8 thick; the eyeball (radius 12) bulges through both; lashes one dark strip. Nostrils 9 deep. Lips parted by 1.5.
3. Ears: `sheet` from three curves (rim, inner fold, bowl), rim rolled 3.5, bowl 12 deep, a joined lobe; 600 triangles each. Brows: 90 short flat hairs each.

Lips `#b9685a`, rough .34; cheeks and nose tip redder; sockets cooler. The right ear, lit from behind, is the glow to look for.

**Sunglasses**: frame 142 wide, lenses 50 x 42 on a curve of radius 88, bridge 20, arms 142 hooked over the ears [E]; frame a 4 mm `sweep` with hinge blocks and nose pads that touch. Lenses opaque `lacquer` `#1d2024` with sky, strip and sun in them.
They sit 13 mm off the lids, so a sliver of lid shows beneath: keep it.

**Hair**: a dark under-shell 9 mm off the skull, drawn in at the hairline. On it 620 locks, `sweep`s of 3 sides, 35 to 65 mm long, 5 to 9 wide, pointed, laid by a flow field (whorl back left, parting left, falling with gravity towards the jumper);
roots buried, tips lifted 3 to 10, tint .8 to 1.25. 140 thin short ones end the hairline in points; some cross the ear and the glasses' arm. `dry`, gloss along the lock from the tangent in the bake.

### 3.5 Clothes (S4)

- **Shirt**: cream linen `#e9e1cf`, short sleeves, open collar. One `sheet`, 110 x 64, 3 to 9 mm off the skin, 1.3 thick, hem rolled to 4. Drawn folds: seven fan from the left armpit to the right ribs (5 to 9 high, 14 to 30 wide), three crumpled rolls over the hem.
  Hem from P y .335 on the right to .300 on the left: skin is bare from there to the shorts.
- **Shorts**: indigo `#3d4c66`, waistband at h .985, fly, pocket edges, folds in the groin, leg ends open 9 mm off the thigh, dark inside. **Rolled jumper** under the head: mustard wool `#b98532`, 90 mm thick, pressed to 30 under skull and hand, a ribbed cuff showing.

### 3.6 Blanket and basket (S4)

**Blanket**, 2.0 m along the body x 1.6, top at z -0.125: deep red tartan `#8f2b26` with cream and navy lines, a 512-pixel picture of one 250 mm repeat. **One function gives everything**: `at(u, v)` places wool, turned corner, hem, underside, fringe roots
and directions, so the picnic's fault (fringe left where the corner was) cannot come back.

1. `sheet` 140 x 112, 6 mm thick, rolled hem 9. The person's field presses it 8 mm deep with 40 mm shoulders; five long folds up to 18 high run from hips and heels to the edges; the rim rides 10 to 25 mm up and down on the grass.
2. The corner nearest the seat (P -.80, -1.00) is turned over on a roll of radius 22 mm, 300 mm along each side; the reverse is lighter.
3. Fringe on both short sides: 133 twisted tassels each, 60 long, leaning at random, following the turn.

**Basket** at P (.58, -.05), behind the person: 380 x 280 x 200 mm; 26 uprights, 11 rows of willow as wave-shaped `sweep`s passing in and out by 4 mm, a plaited rim, a hooped handle, a cloth hanging over one side. **Also**: an open paperback face down (P -.42, .30), canvas shoes, one on its side (P -.36, -.80), two apples.

### 3.7 The window in the wall (S5)

A carved opening about 13 cm wide over the liver, fixed in the body. It stands from bearing 290 through north and east to 155; the rest, the right flank towards seat and page, is cut low. Nearest to the wearer's eyes, at any moment: the standing part 0.51 m, the low part 0.52 [C; limit 0.35].
It may not stand past bearing 160: at 165 it would come to 0.31 m [C].

Layers over the focus, **27 mm** in all. Every share but skin is [E] and varies widely in people:

| layer | mm | form | colour, rough / wet |
|--|--|--|--|
| skin | 2 (outermost 0.1 a paler line) | a clean rolled lip, 1 mm radius | `#d98f78`, .45 / .3 |
| fat, upper storey | 7 | many-sided rounded lobules 5 to 7 wide, 1.2 to 2 proud of the threads between | `#e5b45a`, threads `#f0dcc0`, .34 / .5 |
| a thin sheet in the fat | 0.5 [S2: 0.85] | a pale line | `#e9dccb` |
| fat, lower storey | 4.5 | larger, flatter lobules [S2] | `#dba44e` |
| sheath | 0.8 | white, silky, fibres crossing | `#efe6d8`, .25 / .7 |
| muscle | 9.2 | step 3 | `#8e2f2a`, threads `#c98a7c`, .36 / .6 |
| deep fat | 2.5 | a thin sheet with small lobules; two pairs of cut vessels 1 to 2 wide, red and blue-violet | `#d9a765` |
| lining | 0.5 | a glassy skin that lies on the liver, its edge curled 2 mm inwards | `#e8c9bd`, .15 / 1 |

Away from the axis the wall thickens to 30 to 40 mm on the head and left side, as the belly rises over the liver [C]; muscle and deep fat take up the difference.
Rim curves round the focus axis (`PL.body.rim`; S4 cuts the lid along the first), radius in mm by bearing:

| bearing | 315 (head) | 0 | 45 (left side) | 90 | 135 (feet) | 180 to 270 (low) |
|--|--|--|--|--|--|--|
| skin | 56 | 60 | 64 | 67 | 70 | cut at focus height + 5 mm + 0.15 x (r - 38), out to where the flank itself falls below that (r 52 to 58) |
| fat | 49 | 52 | 55 | 58 | 61 | |
| muscle | 41 | 43 | 46 | 48 | 49 | |
| lining | 34 | 35 | 38 | 37 | 36 | 38 |

1. The standing part steps back like a small amphitheatre: each layer shows its face and 7 to 10 mm of its top. On the low part the same layers are bands in plan.
2. **Fat**: `cells(points, { gap: 0.4, round: 1.6 })`, points by `golden` with 25 % jitter, `surface` at 0.4 mm, decimated. Each lobule is a lump to pick out, 45 to 65 px at t 103 to 108.
3. **Muscle** runs head to feet. Faces towards 315 and 135 show cut ends: long `cells`, bundles 2.5 to 4 mm, 0.6 proud. Faces towards 0 to 90 show strands lengthwise: `sweep`s of 2 to 3 mm, side by side, slightly wavy. The low part shows three flat muscles, fibres 45 degrees apart. The cartilage of 3.8 runs in the standing part from bearing 290 through 0 to 45.
4. `light` bake, reach 25 mm, darker under every lip. Baked sun to Z -1.2, gone by -1.5.

### 3.8 Rib arch, diaphragm and cage (S5)

Cartilages 7 to 10 join into the arch, from the breastbone's end (h 1.205) to the tenth rib (h 1.091 [A]) at a = 120 mm. That true line passes 17 mm from the window's axis on its low side and would hang bare across the opening. So **over the window numbers 8 and 9 are bent headward
into the standing wall**, joined into one arch: the centre line lies at the depth of the muscle, 5 to 8 mm outside the muscle's rim (`PL.body.arch`: 46 to 54 mm from the axis), from bearing 290 through 0 to 45, and rejoins the true arch outside the skin's rim. Its near edge is flush with the section to
3 mm proud of it, still held by it. S5's note says that the arch is drawn about 3 cm higher there.
Under it, as in a body, there is no air: the diaphragm and the lining lie on the liver below. The diaphragm is a sheet 2.5 mm thick, `#9a3a32`, fine fibres running down from the arch, a paler edge, then comes the glossy lining, both `pressed` on the liver (0.2 mm) and coming out 4 to 6 mm from under the arch before they are cut in a clean curve. A dark line of contact shade does what a gap would.
**Build**: cartilage by `sweep`, a flattened oval 15 x 8 mm that wavers by 1, a swelling at each join; pearl `#dfe4e2`, rough .3, wet .6, thin edges glowing. Bone begins at a = -105 (`#e2d2b0`, rough .55) with a step; at bearing 290 one rib is cut: a 1 mm shell round a dark red sponge.
The rest, 12 pairs at 13 x 7 mm [E], is seen only through the glass.

### 3.9 The liver, with the gallbladder (S5)

About 20 cm across (`size_liver`), 16 head to foot, 11 deep: a big right lobe under the ribs, a thin left lobe to a = +75 mm, one sharp lower edge. It lies 25 mm nearer the front than dive's.

1. `surface` over two ellipsoids, half axes (85, 88, 66) and (80, 60, 24) mm, `union` 34; a `smax` with a hollowed underside, blend 5, so the front edge is a knife; dents for stomach, bowel and kidney. The edge passes 45 mm footward of the axis, notched 9 where the gallbladder looks out.
2. The front lies on the lining, 1 to 3 mm inside the wall. **Within 32 mm of the axis it is exactly the dome** (the lobules never need more than 23 mm of it [C]), easing out by 50 to follow the wall. `child.r` for test D is this shape's own reach, not the unit ball. A finer patch there: rings 1.15 apart, 20 µm to 50 mm.
3. The ligament at the midline: a pale curved `sheet`, 0.6 thick, 15 high. Gallbladder: a `loft`, a pear 80 x 32 mm [E], only its round end 12 mm past the edge, `#4f7a55`, fine vessels.

**Material**: `wet`, cut `'plane'`, rough .17, wet 1: the wettest thing in the story. Three highlights must read: key, cool strip, thin edge. No grain near the strip. Swells of 0.3 mm over 12 to 20; five hair-thin vessels. Capsule about 70 µm [S3]; under it, from Z -1.2, the
lobule ground's own picture at 35 % contrast, `#7a2a22` on `#5e1a18`.

### 3.10 The other organs (S5), through the glass

| organ | how | size, mm [E] | triangles |
|--|--|--|--|
| lungs | two `surface` masses cut by the fissures, hollow for the heart; `#c9878a`, matt | base at h 1.22 | 3,000 |
| heart | `loft` turned left and forward, fat in its groove, two vessel stubs | 120 x 85 | 2,000 |
| diaphragm | a `sheet` dome, right side higher, joining 3.8's sheet at the arch | 2.5 thick | 600 |
| stomach | `loft` along a J | 250 long | 2,600 |
| large bowel | `sweep` with a creased girth every 30 and one band | 50 across | 5,000 |
| small bowel | one `sweep`, 26 loops packed in the generator, never crossing | 27 across | 7,000 |

Neighbours touch (`pressed`, 0.4 mm) and are a step greyer than the liver.

### 3.11 The lobule ground (S6)

**Real.** In human liver sections a lobule's mean area is 0.89 mm²; 34 % have seven sides, 32 % six [S4]. Sinusoids about 13 µm wide in one human liver [S5]; dive draws 10. No walls between lobules.

1. **Layout** (B1b's `layout.mjs`, read as `PL.lob`): dive's 1 mm lattice, then moved: our own centre exact, its six neighbours by 16 µm (standard deviation), the next ring 210, all others 280; `Voronoi`. Tried over six seeds [M]: ours always six-sided, no corner off by more than 37 µm; 47 % six-sided, 21 five, 22 seven.
   One corner in four is bare, one in nine carries a larger group; every 5 mm or so a vein 0.4 to 0.8 mm wide runs through.
2. **Channels** (`PL.lob.channels`, each vertex with its length along the flow from the border) are flow lines from corners and border to the vein, 38 µm apart: about 80 at the border join to 14 at the vein (dive's `N0`), with slanted cross links every 60 to 90 µm. In our own lobule the plate through the focus and its two channels (±19 µm, 38 µm apart) are set by hand, along x.
3. **Width is 10 µm or 8 px, whichever is more** [C]: 54 µm at Z -2.3, 30 at -2.55, 14 at -2.9, true from -3.05. So channels come in three orders: seven trunks from -2.3, tapering to a third at the vein; 28 branches from -2.55; all from -2.9. Each sinks out of the flat over 0.3 decades.
   **Depth**: a trunk is 0.06 units deep until that equals the true 8.5 µm (Z -3.55), so both eyes see it at the focus (01, section 5); branches 0.03 until -3.25, whose depth the baked shade and the normal carry; under your seat both read as deep.
4. **Mesh**: per wall a `sheet` with rows along the wall (middle, shoulder, foot, floor), welded, `'ride'`. Walls are rounded cushions, never flat tops.
5. **Cells**: from Z -2.9 cross grooves cut each wall into cells of 20 to 30 µm, about 900 a lobule, on the seeds `cells.block` uses.

**Blood, before there are cells to see.** The voice says "Blood comes in at the six corners and drains to the vein in the middle" while a red cell is still under 8 px (until Z -3.1, about 137 s). So from Z -2.0 the channels, in the far picture and as carved floors, are a luminous
blood-red `#a3141c`, with a slow pattern running from the corners to the central vein: `w = 0.5 + 0.5 * sin(52360.0 * (vFlow - 4.0e-5 * uT))`, colour `* (0.72 + 0.56 * w * w)`. `vFlow` is the length along the channel in metres (in the far picture its alpha), one wave 120 µm (9 px
at Z -2.05, 110 at -3.1), the speed 40 µm a second: a fixed wave and a fixed speed, so it is a function of story time and place alone, and the zoom never makes it run backwards. Real blood here runs some 180 µm a second [S: the panel's own "30 times faster"]. Over Z -3.05 to -3.4 the pattern sinks to
a dusky red floor `#3a1016` while the red cells are born on it, going the same way.

**Colour**: walls `#8e3b34`, going to `04-cell.md`'s `#a8505a` by Z -3.4; each lobule ±8 % in tone, its rim a step paler and its middle a step browner, so it reads as a lobule at 40 px. Rough .3, wet .7.

| level | from Z | lobule, px | carved out to, units | lobules | triangles each / all |
|--|--|--|--|--|--|
| picture, `lob.far12` and `lob.far3`, softly tinted so no repeat shows | -1.2, and beyond the carved field always | | 33 | | |
| 1: cushions with soft valleys between; the vein's hole from -1.9 | -1.52 | 25 to 105 | the whole cut, at most 2.2 | 700 | 65 / 45k |
| 2: corner islands, then trunks | -2.15 | 105 to 210 | 2.5 | 280 | 160 / 45k |
| 3: branches | -2.45 | 210 to 470 | 3 | 100 | 450 / 45k |
| 4: all channels, vessels with walls | -2.8 | 470 to 1,180 | 4 | 37 | 1,300 / 48k |
| 5: cells | -3.2 | 1,180 to 3,300 | 5 | 9 | 5,000 / 45k |
| 6: round `cells.block` only | -3.65 | | 5 | part of ours | 40k |

Counts are computed from the reach [M], triangles [E]. Clusters are stored in leaving order; levels morph. All six in 1.8 MB [E], 0.6 for the pictures (01, section 3): 18 bytes a vertex, no tangents, levels 1 and 2 share the plan's outlines.

### 3.12 The vessel group at a corner (S6)

An island of pale tissue 170 µm across, a triangle with hollowed sides between three lobules, `#e0c3b4`, wavy fibres (`sweep`, 1.5 µm). In it, all as real holes 150 µm deep:
- **portal vein**: oval, 72 µm, wall only 3, dusky floor `#5a2036`: the biggest and floppiest;
- **artery**: 30 µm across, round, wall 8 in two rings with a crimped inner line, `#b3262a`;
- **bile duct**: 30 µm, nine box-shaped cells round a small hole [S6], olive-gold `#8f8f3f`, a nucleus in each.

`lathe` for vein and artery, `cells` in a ring for the duct; six to eight small mouths where the channels begin. Each group is turned and scaled (.7 to 1.5); two arteries or two ducts in one of three.

### 3.13 The central vein (S6)
A well 130 µm wide, wall 3 µm, lip rounded by 6, 0.25 units deep at most, floor `#2a0a10`; the 14 channels that reach it open as notches in the lip; their red darkens as it drops in. `lathe`, then `diff`.

### 3.14 Cells and red cells
`04-cell.md`, section 2, has the plates, the red cell and the Kupffer cell. The seam: from Z -3.4 `cells.block` owns the ground within 110 µm of our cell; ours leaves that hole, with the same seeds, plan and colour. Every red cell glides along a curve given by
time alone, from a corner's mouth to the vein, where it sinks below the lip: none appears or vanishes in view.

### 3.15 Levels, and what decides acceptance

| model | triangles from Z | must be seen, on grey clay too | cheap when, and the answer |
|--|--|--|--|
| person | 300 from 1.8 (born from 2.1); 3,000 from 1.32; 14,000 from .62; **45,000** from .25 | two arms, two legs; rib arch, navel, hip points; collarbones in the open collar; weight on the wool; a bent left knee that lies | a tube mannequin (landmarks, off-centre muscle); hovering (flattened, pressed, contact baked); one colour (seven painted regions) |
| right hand | of these 7,000 | five separate fingers with wool between; four nails; knuckles; resting | mitten, sausages, a splayed glove (spacing, flat pads, unequal bends) |
| feet | 8,000 for both | five toes with gaps, the big nail, an arch, two ankle bones | a wedge with grooves |
| head and hair | 12,000 (hair 4,200, glasses 900) | glasses off: closed lids with thickness, lip line, nostrils, jaw apart from the neck, folded ear, hairline in points, separate locks. Glasses on: curved lens, arms under the hair, a moving sky in them | paint on an egg; an even doll; a helmet of hair; two black stickers |
| trunk, left hand, clothes | 8,000; 2,000; 8,000 | cloth edges with thickness, folds that start where cloth is pulled, shade under the hem | cloth painted on |
| blanket; basket and things | 800 from 1.5; 4,000 from .8; **8,500** and 5,500 from .4 | thick edge, a hem and fringe that turn with the corner, dents round the body, woven willow | a red tile; a box |
| window with the arch in it | 6,000 from -.05 (through the glass); **25,000** from -.35 | six layers told apart by form alone; lobules, not gravel; strands lengthwise and end-on; cartilage held by the wall, unlike bone; the diaphragm's sheet and the lining lying on the liver, no gap of air | stripes on a slope (today); yellow gravel; meat (clean edges, sheen, no drip) |
| rib cage | 1,800 from .1; 7,000 from -.1, gone by -.56 | twelve pairs that meet breastbone or arch | hoops |
| liver, gallbladder | 1,200 from .1; 9,000 from -.45; dome patch 5,000 from -.9 | two lobes, one knife edge, a gallbladder that belongs, a highlight that slides with the head | a red balloon; a flat ellipse (today) |
| other organs | 20,000 from -.05, gone by -.56 | gut as one folded tube; heart left of the middle; nothing floating | loose toys (pressed together) |
| lobule ground | 3.11 | cushions between branching channels; no two lobules alike; ours not singled out | wallpaper; a spoked wheel; flat tops |
| vessel group | 60 / 600 / 2,500 for the nearest three from -2.9 | three different tubes: thin wide, thick narrow, ring of cells | three coloured dots |
| central vein | 40 / 400 / 2,000 from -2.9 | a well with a lip and mouths | a dark disc |

## 4. The scenes from the seat

Left is west. The sun is in the west, 32 degrees up, until Z -1.2: it comes from your left.

| t | in front of you | round it | light | the eye lands on |
|--|--|--|--|--|
| 77 to 84 | the person across the blanket: head ahead left, feet near right | turned corner nearest you; shoes by the feet; book left; basket behind right; grass, then the tree's long shadow band (S3) | rakes from the left: warm right arm, cheek and shin, cool shade to the right | face at 79, hand and foot by 84 |
| 90 | glass trunk between solid head, arms and legs | blanket fills the ground | organs keep the key; glass only an edge veil | the liver |
| 96 | the open window, 39 cm across, the face behind it to the left | right hand far below you, half a metre long; feet behind you | the far right cliff in full sun; the cartilage, ahead left, against the light: its edge glows | cartilage, then the red under it |
| 103 to 108 | a half ring of cliff from left to far right, 27 to 49 cm high, in steps, open towards you | the low flank runs out under your seat | fat translucent, muscle silky | from skin down to the liver, as the words go |
| 112 | the dome alone, a red hill 3.4 m across | cliff as hazy hills behind | the cool strip bends over the hilltop | the highlight, then the first pale pattern in it |
| 118 | a carved hilltop 3 units each way, its glossy sides falling off | pale cut line of the capsule round it | the key swings to the front left and rises to 46 degrees by Z -2.5 | vein holes in their cushions |
| 125 | carved ground to 2.5 units, then its picture, then wine haze | one larger vein passing behind right | low enough to shade every channel | one lobule, ahead left: red channels running in to its vein between branching walls |
| 134 | our lobule 58 cm wide; its vein 20 cm left of the middle | two of its corners 10 cm to the right of the middle, one 17 cm behind it, one 17 cm nearer you, each 10 cm wide | wet edges on each wall | the vein, then the corner with three tubes |
| 140 | walls and channels run left to right through the middle | vein and nearest corners half a metre off | thin walls glow | cells appearing in the walls |

## 5. What must stay, and the hand-overs

**Stays to the digit** (in `PL.body` and `PL.lob`): the focus and the dome as section 1 gives them, its 70 mm, `lobule0`'s place relative to the dome (it moves with `Fo`) and its angle, `DLOB`'s vein, our cell and its two channels, the blanket's centre and top, `size_person`, `size_liver`, the clock. Tests C to F hold them; section 1's shift is inside the body's own mesh.

| Z | from, to | how |
|--|--|--|
| 2.1 to .62 | the meadow's picture of blanket and person, to S4 | born flat in the grass colour; the blanket's stamp in the grass from one curve both use; S3's triangles fall as 02, section 7 says |
| .02 to -.2 | skin to glass, trunk only | alpha of one layer falls; organs, cage and window are complete behind it before it starts; head and limbs stay solid |
| -.34 to -.50 | the lid over the window (its own mesh patch, cut along the skin's rim) | its alpha goes to 0 |
| -.42 to -.56 | glass back to skin, from the ends towards the window | never two layers: the lid is nearly gone before the skin closes |
| -.7 to -1.05 | head, limbs, blanket, meadow | `uClose` (01, section 4): haze complete beyond 0.55 m of real body at Z -.7, 0.22 m at -1.05; all let go by -1.2. Otherwise a sleeping face 1.9 m long would lie 5 m away at Z -1.05 |
| -1.2 to -1.55 | capsule to lobules | the ground's own picture under the capsule; carving is born where the plane has cut, S5's dome discarding above the plane, its cut edge a pale line |
| -1.7 to -2.1 | window and arch | `uShare` rises to 1; they are 2 units away and more |
| -3.0 to -3.4 | lobule ground to `cells.block` | 3.14 |

## 6. What the triangles are (thousands; draws, operations and ms: 01, section 6)

| t | in all | made of |
|--|--|--|
| 82 | 128 | person 45, blanket and things 14, S3 69 |
| 90 | 123 | person 45, organs 20, cage 7, window 6, liver 1, blanket 14, S3 30 |
| 93 | 140, in 24 draws, two scales | person 45, window 25, organs 20, cage 7, liver 9, blanket and things 14, S3 20 |
| 96 | 95 | person 45, window 25, liver 9, blanket 14, thin grass 2; organs and cage went under the closing skin |
| 103 | 56 | window 25, liver 14, bowel edge 5, trunk 12 |
| 112 | 44 | liver 14, window 25, first lobules 5 |
| 121 | 58 | ground 45, liver 9, vessels 4 |
| 134 | 60 | ground 48, vessels 12 |
| 142 | 105 | cells 45, ground 45, red cells 15 |

Tightest is t 85 to 95. The order at 93: organs and cage are let go as the closing skin covers them (from the limbs' ends inwards, so by Z -.56), S3's trees at -.35. If it misses: small bowel to 3,500, then basket and things; never hand, face or window.

## 7. First delivery, what waits, and what is illustrative

**In**: every row of 3.15 at its accepted quality except where rough is allowed; all hand-overs; breath (chest and shirt rise 4 mm in a slow cycle, a vertex move, still by Z -.3 so the window never swims).
**Rough at first**: basket contents, shoes, shirt buttons, left hand, lungs, heart, the diaphragm away from the window, the larger veins between lobules, ground level 6 beyond 60 µm.
**Waits**: wind in hair and fringe; kidneys, spleen, spine, bladder; nerves and lymph; a pulse in arteries; the liver's underside; cloth by simulation.
**Order for S4**: raised arm and torso, head, right hand, feet, clothes, blanket, basket. S5: window, liver, arch, gut, the rest. S6: levels 4 and 3, vessels, 5, 2, 1, pictures.

| drawn | in truth | who says it |
|--|--|--|
| glass skin; a clean window | bodies are neither | panel, kept: "See-through skin is our convention; ... typical, not one person's." |
| the rib arch over the window | about 3 cm lower, across the opening | README (S5's note) |
| layer thicknesses, colours, no blood | vary widely | panel, kept: "drawn at a typical thickness ..., not measured" |
| a honeycomb under the capsule | a healthy surface shows none | panel, kept |
| six corners each with vessels in ours | often three to five, unevenly | words, kept: "the textbook's drawing; the real thing is rougher"; panel, kept: "human lobules have no walls" |
| channels too wide until Z -3.05, too deep until -3.55; blood as a running red pattern; vessels in strong colours | 10 µm wide; single cells; pale | README (S6's note) |
| a wall of 27 mm, cartilage standing proud of the cut | 15 mm and more, flush | README (S5's note); panel, kept: "drawn at a typical thickness" |
| red cells drifting at 6 µm a second | about 30 times faster | panel, kept |

## 8. Risks, and what nobody has seen

- **Taste.** An opened body, clean as it is, may be too much for some visitors. Show the owner the clay and coloured picture of t 96 and 103 as soon as the window stands, with a choice: (1) as designed *(Recommended)*; (2) the same without cut muscle ends and cut rib; (3) glass all the way, no window.
- **The face** is the likeliest thing to look wrong. After two rounds: head turned 10 degrees further, brow under hair. Never a blur.
- **The raised arm's join** and the shirt round it: if it fails twice, the left arm goes down beside the body, a mirrored copy of the right pose with other finger bends.
- **Shimmer**: 8 px at the focus is about 4 px three units behind it; look at this on q3x first.
- Untested until worn: whether 0.06 units of relief reads as depth at the focus, the comfort of cliffs half a metre high round the near field, a standing wearer who leans over the rim, how the haze eats the blanket's edge in AR, every frame time here.

## 9. Sources

**[A]** ANSUR II public files, read through `tools.openlab.psu.edu/publicData/ANSUR_II_MALE_Public.csv` and `_FEMALE_` (soldiers, so leaner than most). **[S1]** finger lengths, Anat Cell Biol 57(2), `synapse.koreamed.org/articles/1516087497`, a small sample, scaled to our middle finger.
**[S2]** abdominal fat layers, Surg Radiol Anat, doi 10.1007/s00276-010-0772-8. **[S3]** capsule, about 70 µm, range 30 to 100, bioRxiv 10.1101/2022.08.28.505570 (a preprint). **[S4]** Lau et al. 2021, Sci Rep 11:9343, doi 10.1038/s41598-021-88699-2.
**[S5]** Debbaut et al. 2014, doi 10.1111/joa.12156, 13.2 ± 2.4 µm (from PubMed). **[S6]** a histology teaching atlas (thin wide vein, thick narrow artery, box-shaped duct cells). S1 to S3 and S6 were read as abstracts or search summaries only.
Dive's own numbers: `packages/dive/src/sets/facts.js`, `body.js`, `lobule.js`. Working scripts, outside the repository: `plan3/work03/` (`px.mjs`, `tz.mjs`, `vor.mjs`, `ansur.mjs`, `cost.py`).
