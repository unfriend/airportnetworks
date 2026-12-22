# All the way in 3: the cells, one cell, the nucleus, chromatin, the helix (group "cell")

22 December 2026. For S6 (its cells half), S7, S8, S9. `01-look-and-base.md` is the specification: names, limits, light, slab, budget and panel lines are there and only cited here.
Nothing here is built. **[M]** measured by me from the named file, **[S]** sourced, **[T]** textbook number I did not fetch, **[E]** estimated.
Seconds are recording seconds (`&t=`). "Unit" is a view unit. Places are µm or nm **from the focus**: x right, y up, z towards you (the page also turns
the content 8 degrees a decade). px are an eye's, at the focus. A hero's sheet is its text here plus its rows in section 7's three tables (levels, look, judging).

## 0. The idea of these five chapters

A crowd, four times, each looser than the last: walls of cells; loaves in a room; clouds in a shell; beads on a thread. Then one ladder. From 207 s every second
takes something away, until one lit helix is left on dark blue.

| s | Z | a unit is | what the words name | the picture must be |
|--|--|--|--|--|
| 142 | -3.45 | 177 µm | walls are single cells | plates one cell thick, a groove between any two cells |
| 153 | -4.07 | 43 µm | "one liver cell" | red cells in single file, before and behind one plate |
| 161 | -4.54 | 14 µm | "inside, it is crowded" | our cell a full tub, 200 loaves cut open |
| 173 | -5.01 | 4.9 µm | "the nucleus, dotted with pores" | a violet dome left, stacked sheets right, two loaves in front |
| 181 | -5.34 | 2.3 µm | two metres of DNA | the dome opened: soft separate clouds |
| 193 | -5.92 | 0.60 µm | chromosome 4, near the edge | a gold cloud between the cut envelope and grey neighbours |
| 200 | -6.26 | 0.28 µm | "a model" | gold rope turning to grain; a pore being cut |
| 208 | -6.64 | 0.11 µm | loose tangle, beads | spools and thread; half a pore to the right |
| 223 | -7.35 | 22 nm | "a stretch lies bare" | a bare thread between two spools; a pale reader behind |
| 230 | -7.63 | 12 nm | "the double helix" | grooves; the letters just told apart |
| 237 | -7.87 | 6.7 nm | start of the albumin gene | slabs in four colours, stacked |
| 255 | -8.40 | 2.0 nm | the last words | twelve letters, a jewel |

Z and sizes computed from `diveZ` and `NARRATION_SYNC` [M].

## 1. Devices all five scenes share

The slab, its cut, lid and floor (`uCut`, `uLid`, `uTide`), leaving order, `iWin`, the haze from 8 to 14 units and the cut itself are 01's (sections 2 to 5). What they do here:

**The way into the cell** (nothing is raised, nothing fades). Until Z -4.1 (153 s) every cell is a tub with a lid in the cutting plane: the far picture of its inside, `cell.lid`, the `tile()` of the real model cut 2.27 µm over the focus.
1. **Z -4.1 to -4.4 (153 to 158 s): our lid sinks** to where it was painted, 2.27 µm over the focus, 0.34 units under the plane at 153 s, 0.28 at 158, 0.21 at 163, 0 from 171 s [C]. Our cell's front and back rims, on the two channels, are cut with it, so nothing of ours stands between you and the
   lid; only the next plate does, and by 160 s it hides nothing [C: 01]. Left and right the neighbours' walls stand, with the groove and the half of the bile channel they share.
2. **S6 draws those walls**: the hole in `cells.block` has the outline of our cell; its left and right faces are real walls, `thick` 0.3 µm, 0.05 µm outside S7's wall (`PL.cell.walls`), whose foot `cells.js`'s `move` pins at `min(2.0 µm, plane - 0.6 µm)` over the focus: it is a height, not a depth under the plane, and later it goes down with the plane, with villi on the channel sides and the open half of the bile channel; its bottom edge is hidden behind S7's own cut wall, which begins at 2.27 (from 171 s at the plane) and
   has the outline `PL.lob.own` and the same colour; 0.05 µm apart, the two never share a face. Neighbours keep their lids in the plane.
3. **Z -4.35 to -4.65 (157 to 163 s): the floor sinks** from the lid to 1.6 µm under the cut, between the loaves the lid showed, which stand where they were painted.
4. **From Z -4.95 (171 s)** the true plane cuts, 0.4 units over the focus, and floor and plane close on it together.

Things leave the slab once and never come back. Where the plan says a thing "leaves", the model file works out that Z and `crowd()` or `clusters()` store it.

**Cut edges**: 01, section 4. The inside tests: loaf shell its own and folds `slab`, 3; the ER `mixed` (its sheets are bent no tighter than 45 times their thickness: `slab`; ramps, rolled rims and tubes: `tube`); rope `tube`; membranes at a pore the set's own (section 4); lobes of a spool `ball`, DNA `tube`.

## 2. Among the cells (142 to 160 s; owner S6)

`sets/cells.js` and `models/cells.mjs`, called from `lobule.js` by `D3_CELLS(set, K, F)`. It takes over the near field at Z -3.4.

**Path that stays** [M: `DLOB`]: plates run along x, ours 28.1 µm thick, a 10 µm sinusoid on each side (z -19 and +19); a cell every 25 µm; our cell's middle at (-2.9, -7.7, 0);
the central vein far left, blood drifting left at 6 µm a second.

### The plates (`cells.block`)

**Real.** Many-sided cells about 25 µm wide in plates one cell thick; 19,000 µm³ in a lean mouse [S: Parlakgül 2022], our box 17,600 [M]. Bile channels between two cells, about 1 µm wide;
sinusoids 4.0 ± 1.1 µm in radius [S: Morales-Navarrete 2015, mouse]. On the blood side a gap of up to 1 µm full of microvilli, and a thin lining with holes [T].

**Build.**
1. Seeds: `PL.lob.cells` (B1b's `layout.mjs`: the plate lattice, jittered 12 % along x and 6 % across; our cell's seed exact).
2. `cells(points, { gap: 0.35, round: 2.2 })` gives each cell's plan. Cut it with the sinusoid tubes by `smax(cell, -tube, 1.2)`: the blood side becomes a soft scallop.
3. Make a `'ride'` landscape of it: `sheet()` rings that follow each outline: lid 0.6 µm under the plane, a rounded shoulder of 1.4 µm, a groove 6 µm deep, the sinusoid a U 8.5 deep. Five rows on the shoulder, two on the flats.
4. The walls round our cell go deeper, to a foot at a fixed height: section 1, step 2. Half way down each contact face a bile channel: a 1.1 µm tube carved by `diff`, lip raised 0.15, `collar()` where two meet.
5. Lining: `sheet(.., { thick: 0.25 })` 0.8 µm off the cells, with gaps of 1 to 3 µm where the villi show, and a flat bulge (9 x 4 x 2 µm) over a nucleus at one cell in four.

**Make or break.** Shoulder radius at least 1.2 µm; groove at most 0.5 µm wide at the top, dark; no two neighbours with the same number of sides.

**Detail.** 900 villi near our cell, drawn twice life size (0.18 x 0.8 µm, 3-sided, dark root, light tip, up to 25 degrees askew); short ones in the bile channel. Two nuclei in one cell of four [S: the panel]. Holes of the lining: dots in the grain tile, never geometry.

### The red cell (`cells.red`)

**Real.** 7.8 µm wide, 2.6 at the rim, 0.8 in the middle. **Build.** `lathe(profile, 40)` with thickness `sqrt(1 - q²) * (0.81 + 7.83 q² - 4.39 q⁴)` µm, `q = r / 3.91` (Evans and Fung 1972; I have the
numbers from memory [T], but they give 94 µm³ and 2.57 µm, both right [M]). Rows dense from q 0.55 out. Then `warp`: bent by 25 to 50 degrees over an axis across the flow, three kinds, one nearly flat.

**Place.** One every 9 to 16 µm, 4.6 µm deep, each with its own tilt and slow roll (a function of `t`). One stands still beside our cell at (+7, z +19), tilted 40 degrees to the seat: the size mark.

### The Kupffer cell (`cells.kupffer`)

**Real.** A macrophage that lives on the lining, star-shaped, arms across the channel [S: NCBI Bookshelf NBK493226], 10 to 15 µm [T]. **Build.** `field`: body `ellipsoid(6, 3.5, 4)` and six `roundCone` arms of 3 to 9 µm that end
as flat fans on the wall (`union(k: 1.6)`, `pressed(m, lining, 0.1)`), a bean-shaped nucleus bulge, ridges by `displace` 0.25; `surface()` at 0.22. **Place.** Back sinusoid, (+21, z -17); two more beyond 60 µm.

### The scene from the seat

Our plate crosses left to right at the focus. In front of it the near sinusoid, red cells going left in single file; behind it the back sinusoid with the Kupffer cell right of the middle; then plates and channels into
wine-dark haze. At 153 s our cell's lid is 12 % lighter than any other. The red pattern of `03-body.md`, 3.11 has given way to the cells. **In**: the lobule's picture is this model's `tile()`, the block is born flat at Z -3.0. **Out**: the lid sinks.

## 3. Inside one cell (160 to 180 s; owner S7)

**Path that stays** [M]: the cell's box and place; the nucleus, 4 µm in radius, middle at (-2.9, -2.5, 0), so its skin passes 0.26 µm right of the focus and its top is 1.5 µm over it.

### The mitochondrion (`cell.loaf.a/b/c`)

**Real.** About 0.5 by 1 to 2 µm (`facts.js`), longer ones too [T]; two membranes about 20 nm apart, folds joined to the inner one by narrow necks [S: PMC4219563]; 16 % of a cell of 19,000 µm³ in a lean mouse [S: Parlakgül 2022].

**Build.** Three kinds, width x length in µm: short 0.75 x 1.1 (30 %), bean 0.80 x 1.8 bent 20 degrees (45 %), long 0.70 x 2.5 bent twice (25 %); mean volume 0.68 µm³ [C].
1. Shell: `loft({ rows, sides: 24 })` on the bent centreline `y = (k2 + k3 * x) * x * x` (k2 bends it, k3 gives the second bend; x along it, half length h without the ends), round ends, a 6 % waist off centre, two shallow dents; a second loft 0.07 µm inside, turned inwards. One closed double wall. Inside test, the set's own `d3In`: **unbend, then one capsule** (`work/loaf.glsl`): `q = vL + vLV * (d.y / vV.y); q.y -= (k2 + k3 * q.x) * q.x * q.x; q.x = max(abs(q.x) - h, 0);` and `dot(q, q)` against the squares of the two radii `(D/2 - .07, D/2)`, taken from `aCut` so that they follow the waist: 25 operations [M: `work/ops.mjs`], limit 31.
2. Folds: closed `sheet()` slabs 0.05 µm thick, one every 0.22 µm (four, seven and ten), from a hand-drawn table a kind of `[x, side, reach, lean, bow]`:
   `at(u, v) = wall(x + lean*v + bow*v*v, side + 150*(u - .5)) * (1 - reach*v)`, v 0 at the wall and 1 at the free edge; edge rounded, foot flared by `collar()`. Inside test: `slab`.

**Make or break.** No fold crosses the whole body (reach 0.55 to 0.85); every third comes from the opposite side; the foot is 60 % as wide as the fold. The inside is *empty*, so folds stand free over a deep sea-green wall (`d0` 0.25 µm).
Folds are drawn twice too thick and too far apart, or they would be a grey hatch.

**How many.** Placed long ones first, never touching, the nucleus and the room of the sheets left free, until they fill 17 % of the cell: that would be about 5,000 in the whole cell, and the slab holds what is drawn [M: `final/work/loaves4.py`]. The number is ours, chosen so that the room looks as crowded as it is:
never call it 1,700. The panel keeps its hedged "about 1,000 to 2,000" and "about a fifth"; S7's note says why ours are more and smaller (the textbook's count belongs to a smaller cell).

### The rough and smooth ER (`cell.er`)

**Real.** Parallel sheets 55 to 225 nm apart; the ER is about 12 % of the cell, a third of it sheets [S: Parlakgül 2022]. Stacked sheets are one surface, joined by helical ramps like a parking garage [S: Terasaki 2013]. It runs into the
nucleus's outer membrane; ribosomes are 25 to 30 nm [T].

**Build.**
1. One cage: six curved walls round the nucleus like onion skins, pitch 0.24 µm, 0.085 thick, the first 0.2 µm off its skin, over its right and far side (bearing -70 to +15 degrees), 5 µm tall. The plane cuts them as parallel lines with depth between.
2. Two ramps, one left- and one right-handed, radius 0.35 µm, `[r cos a, pitch*a/2π, r sin a]`, spliced into the walls.
3. `subdivide(cage, 2)`, offset both ways, outline rolled to 1.4 times the thickness, 6 to 10 round windows. Two necks to the envelope by `collar()`.
4. Outer edges break up into tubes: `sweep` 0.09 µm, three-way joints by `union(k: 0.05)`, a net of 5 x 4 µm towards the sugar.

**Detail.** Ribosomes: the 700 nearest the focus as two-part beads (28 and 20 nm, 24 triangles), sunk by a third, in curved rows of 5 to 9, on sheets and outer membrane, from Z -5.6; before that, dots in the grain.

### The rest of the room (rough at first)

| thing | how | place |
|--|--|--|
| Golgi | 5 curved `sheet`s, 2.4 x 1.2 µm, rims swollen, 14 vesicles of 80 nm; rose `#d98ba0`; 5,000 triangles | (+7.0, -0.2, -3.5), near a bile channel [T] |
| sugar (glycogen) | 500 rosettes of 12 lumps, 0.2 µm [S: up to 0.2 to 0.3], 80 then 30 triangles, normals bent up, on two low mounds; cream `#efe3c4` | (-2.5, +0.6, +6.5) and right front |
| fat drops | 4 `sphere`s, radius 0.5 to 1.1 µm, roughness 0.12, cap even gold; under 1 % of the cell [S: lean mouse] | (-8, +1.2, +4), (+6.5, +0.9, +5.5) |
| cell wall | a closed double wall 0.3 µm thick along `PL.lob.own`, from 2.27 µm over the focus down, cut cream-rose; above it, 0.05 µm outside it, stand S6's walls | round the tub |
| floor | dim sea green `#2c5a55`, protein grain at 0.05 µm: the "proteins we cannot see yet" | `uTide` |

### The scene from the seat

At 173 s the violet dome is left of the middle, its shoulder 0.3 units from the focus; sheets hug its right and far side, a dark gap between. Three loaves are placed by hand so that one is being opened at every moment:

| loaf (`PL.cell.loaves`) | middle | direction | first cut | halved | gone |
|--|--|--|--|--|--|
| bean, right front | (+2.6, +1.7, +2.6) | (-.9, .1, .4) | 172 s | 174 s | 177 s |
| long, front | (-0.8, +1.0, +3.0) | (.95, 0, -.3) | 177 s | 180 s | 184 s |
| short, right | (+2.4, +0.4, +1.6) | (.3, .2, .9) | 182 s | 188 s | 192 s |

In the slab stand about 480 loaves at 163 s (200 of them cut open), 450 at 177 s, 330 at 185 s, 50 at 192 s [M: the same script]. Each trembles slowly by 0.02 µm. **In**: section 1.
**Out**: plane and floor close on the nucleus; the last loaves are gone by about 195 s.

## 4. The nucleus (180 to 207 s; owner S8)

**Path that stays** [M: `DNUC`]: focus at (0.72, 0.62, 0) of the radius; territory centres, radii and walks from `dnucTerr`; chromosome 4's walk through the focus; the big nucleolus at (-0.36, 0.60, 0.12), radius 0.2.

### Envelope and pore (`nuc.shell`, `nuc.pore`)

**Real.** Two membranes of about 7 nm [T], 40 nm apart (`facts.js`), that run into one another at each pore. The pore in living cells: 105 nm across at the membrane, channel 57 nm, 37 nm tall to the outside and 29 to the inside [S: Schuller 2021];
three rings of eight spokes [S: Mosalaganti 2022]; eight inner threads joined in a small ring [S: bioRxiv 2022.10.20.513091], about 60 nm deep [T]. 3,000 pores is one every 0.28 µm. A weave of 3.5 nm threads lines the inside [S: Turgay 2017].

**Build, membrane.** One formula gives both membranes and every rim (n: height over the middle surface, q: distance along it from the pore's axis, nm):

`d = q > 76 ? abs(n) : hypot(n, 76 - q)`; the two membranes are where `|d - 20| < 3.5`; the bore comes out 105 wide.

Loft it: each pore owns its Voronoi cell on the sphere, rows run from the rim to the outline and share its corners with the neighbour. 48 sides and 2,300 triangles for the 14 pores nearest the focus, 10 sides for the rest; from 0.9 µm out a plain closed
double shell whose cap paints the two lines. The radius waves by 1.5 %.

**Build, pore.** One spoke, eight times. Inner ring: two `loft` lobes side by side on the bore. Outer and inner face rings: two Y-shaped pieces a spoke, each a bent `roundCone` chain (28 + 14 + 12 nm), laid head to tail so the ring looks woven, `union(k: 2.5)`,
`surface()` at 1.6 nm, `displace` 0.8. Outside, eight threads of 35 nm, each bent its own way; inside, eight that lean in to a ring 45 nm wide.

**Make or break.** Eight, countable, with gaps; the ring stands 12 nm proud; the bore is dark, never closed. Spacing is a relaxed random one, three pairs touch.

**The hero pore** stands on the skin right of the focus, at (+0.22, +0.045, -0.04) µm. The plane meets it at 201 s and halves it at 208 s: membranes turning into one another, bore and basket in section, two units right of the focus.

### The territories (`nuc.terr`)

**Real.** 46 chromosomes, each in its own region. Within them chains of domains 200 to 300 nm wide, with channels between [S: Miron 2020]. So: a loose knot of lumpy rope.

**Build.**
1. Dive's own walk (steps of about 90 nm), smoothed; `sweep(path, { sides: 12, section })` with radius `0.105 * (1 + 0.32*bump(s/0.33)) * (1 + 0.12*noise)` µm.
2. Eight relaxation steps push the rope off itself (0.17 µm between middles at least) and off other territories by 0.25 µm: the clear gap. Chromosome 4 is held within 0.4 µm of the focus.
3. `bake.light`, reach 0.6 µm, 96 rays: occlusion from 0.25 deep inside to 1. Clusters in leaving order, all 46 in one draw.

**Make or break.** The gap; the dark inside; every third territory presses on the envelope and spreads there to a dense mat. The nucleolus: three merged lumps, `displace` 0.02, dusky rose-violet, 2,000 triangles.

### The scene from the seat

181 s: the dome's top is off, clouds fill the bowl, two pores deep in the rim. 187 s: nucleolus far left, gold cloud under the focus, a grey one behind, the cut envelope passing right as a double line, sheets and sea green beyond it. 200 s: one gold rope, its beads coming. **In**: pores and membranes are born on the dome from 170 s; the plane reaches its top at 175 s. **Out**: *the rope sinks inside its own beads.* From Z -6.0 the spools near the focus are born on its skin in its colour, flat; its radius falls to
0.55 by -6.35 and to nothing by -6.6, always behind them. Opaque throughout.

## 5. Chromatin (207 to 229 s; owner S9)

**Path that stays**: the bare stretch, letters -120 to +50, on its arc of 60 nm radius through the focus; a spool at each end; chromosome 4's walk. **Moved**: the spools' true shape and turn, and what follows them (`PL.dna`, which replaces dive's `dnucPath`).

### The nucleosome (`dna.spool`)

**Real** [M: PDB 1KX5]. Eight histones, 147 letters; the DNA's middle runs 4.2 nm from the axis, 2.5 nm a turn, left-handed. The central 129 letters make 1.62 turns, all 147 make 1.82, for the last nine at each end leave straight. The two free ends stand 7 nm apart
and diverge by 60 degrees; tails reach 9.4 nm from the axis.

**Build.**
1. Each histone by itself: `atoms(list, { sigma: 0.28, iso })` in nm, `surface` at 0.14, `decimate` to 700, so eight closed lobes meet in creases.
2. The ten tails (residues outside the disc): `sweep`, radius 0.35 to 0.2, on the crystal's path, two re-bent outwards.
3. DNA: section 6's generator on the crystal's 147 middles. `bake.light` over all of it, reach 3 nm.

**Make or break.** The core bulges over the DNA's edge above and below; tails break the outline.

**Pose.** Seen three-quarters from above, never flat like dive's pucks. Right spool: middle (+20.2, -4.4, -3.9) nm, its core turned 75 degrees from straight below to behind the thread. Left: (-39.2, -17.7, +3.2), 45 degrees to the front [M: the crystal's ends joined to the arc].

### The thread and the tangle (`dna.chain`)

**Real.** A disordered chain 5 to 24 nm thick, not a coil [S: Ou 2017]; about 53 letters, 18 nm, of thread between spools (dive's 200-letter repeat).

**Build.** 1,400 spools inside 280 nm along chromosome 4's walk. For each next one 60 tries of place and turn: keep the least-bent cubic from the last spool's exit to this one's entry, 40 to 65 letters long, spools at least 11.5 nm apart, three in ten allowed to press face to face.
So thread always joins, tangent to tangent. Keep a glade of 22 nm round the bare stretch, and nothing above it. The first three spools after each end are set by hand.

**Make or break.** At Z -6.6 the thread is 6 px wide: lit brighter than the spools, or the picture is a heap of coins.

### The reader (`dna.reader`)

**Is it right?** Yes, with a hedge. A gene read as hard as albumin's carries working RNA polymerase II, and the voice says "the cell is reading it". But on the bare stretch its body, 12 x 13 x 15 nm [M: PDB 5FLM], would hide the focus and run into the right spool. So it stands
*further along the thread*: past the right spool 108 letters curve back (no bend tighter than 17 nm, 9 nm clear of the focus [M: computed]) to a reader at (-12, -9, -30) nm. That is about letter +330; at 1,000 to 6,000 letters a minute [S: Jonkers and Lis 2015] it began 3 to 20 seconds ago.

**Build.** 5FLM's chains by `atoms(sigma: 0.45)`, `surface` 0.4; keep cleft and jaws at every level. The thread enters behind and leaves along the structure's own DNA; the open letters stay hidden. RNA: a slack `sweep`, radius 0.4, 25 nm long, with small tabs. **Partners** (Mediator, factors) are
not drawn: the stretch must look bare.

### The scene from the seat

208 s: a thicket of small spools, half a pore to the right. 217 s: the glade opens, one bright thread across it. 223 s, on "just ahead, a stretch lies bare": the thread runs left to right between two spools; the reader, 0.6 units wide, stands 1.4 behind, a little left; all else in blue shade.
Tangle and thread sway under 0.5 nm; the bare stretch and its two spools stand still. **In**: the sinking rope. **Out**: spools go into the haze one by one: about 700 drawn at 223 s, 150 at 230 s, 20 at 240 s, one at the end [E].

## 6. The double helix (229 to 256 s; owner S9)

### The double helix (`dna.helix`)

**Real.** Right-handed, 0.34 nm and 34.3 degrees a letter, 10.5 a turn (`facts.js`). From PDB 1BNA [M]: phosphorus 0.93 nm from the axis; a pair's two sugar ends 1.06 nm apart and 133 degrees round, not 180: that makes one groove wide and one narrow; farthest atoms 1.14 nm out.
Pairs twist like a propeller by about 16 degrees [S: PMC3232126].

**Build.**
1. One inner pair of each sort from 1BNA, as a template in its own frame.
2. Placed by `P(s) + R(2π s / 10.5) * (ax, ay) + T(s) * az`, frames carried along `PL.dna.path`.
3. Backbone: `union(k: 0.06)` of a phosphate `sphere(0.21)`, capsules through O5', C5', C4', C3', O3' (0.13) and a flat five-sided sugar (0.2, 0.16 thick); `surface` at 0.045. Links you can count.
4. Bases: `extrude(outline, 0.22, 0.05)`: one six-ring (C, T), or six and five joined (A, G), each ring dished by 0.03. Real slabs, 0.12 nm of dark air between neighbours. Two or three small pills where the bonds are.
5. `bake.light`, reach 0.9 nm, one turn as the period: narrow groove dark, wide one half lit.

**Which way it turns.** Lying across your view, the strands in *front* fall to the right (`\`). Test it by sign.

**Letters.** `ALB_EXONS.seq` covers -40 to +119, the bare stretch starts at -120. I fetched 640 letters (chromosome 4, 73404047 to 73404686, GRCh38, Ensembl); our 160 sit in them exactly [M]. S9 stores that window as a constant with a test against `ALB_EXONS`, so no letter in view is grey.

### The scene from the seat

230 s: the thread between two spools, a turn of it 11 cm long; at 255 s a turn is 65 cm. From 240 s only thread, haze and light: key from the left on the near strand, the cool strip down the backbone, the far strand in blue shade. At 255 s the first copied letter faces you: the C in the middle of
`TTTGTCCTAGCTT`, six letters each side. The reader is gone into the haze; the right spool is the last soft shape, over 3 m away. Nothing moves, and the plane does not cut the helix. On a page the last frame is 4 nm high and holds the helix alone.

## 7. Three tables: levels, look, judging

**Levels** (triangles from which Z; "most" is how many at once). All [E]; px from the zoom [M].

| model | nearest | then | then | far |
|--|--|--|--|--|
| cells.block | 38,000 for 15 cells, -3.65 (83 px a cell) | | | 5,000 for 60 cells, -3.0 |
| cells.red | 1,200, -4.7 (300 px) | 300, -4.0 | 96, -3.3 | in the lobule's picture |
| cells.kupffer | 4,000, -4.45 | 900, -3.75 | 120, -3.1 | |
| cell.loaf | 3,600 with real folds, -4.85 (130 px long), most 4 | 700, the same folds drawn on the cap, -4.75, most 24 | 180, -4.5, most 130 | 72; before that the lid |
| cell.er | 25,000, -4.95 | | 6,000, -4.45 | the lid |
| nuc.pore | 6,000, -6.5 (280 px), most 3 | 900, -5.83, most 25 | 48, -5.13, most 700 | 16, a painted octagon, -4.95 |
| nuc.terr | 45,000 for those in the slab, -5.75 (rope 88 px) | | 50,000 for all 46, -4.9 | |
| dna.spool | 9,000, -7.50 (260 px), most 4 | 900, DNA as a rope with two ridges, -6.87, most 32 | 200, a soft drum with two raised rounds, -6.49, most 300 | 36, a rounded puck, -5.99 |
| dna.chain | the helix, -7.61 (60 px wide) | 6-sided `sweep`, twist in the normal map, -7.13 (20 px) | a ribbon that faces you, round normal, 8 a link, -6.31 (3 px) | |
| dna.reader | 8,000, -7.46 (300 px) | 1,800, -6.76 | 200, -6.06 | |
| dna.helix | 900 a pair for 45 pairs, -7.90 (20 px a letter) | 160 a pair for letters -120 to +50, -7.50 (8 px) | the thread | |

The letters' colours grow from their average at 3 px a letter to full at 8, so there is never a zebra.

**Look** (roughness r; `thick` lets light through).

| model | family, cut | colours | what makes it |
|--|--|--|--|
| cells.block | wet, ride | walls `#a8505a`, shoulder a fifth lighter, groove `#3a141c`, bile channel `#9a8a3c`, lining `#d9a39a` | the lid's far picture in 4 turned or mirrored versions; `thick` 0.2 on the lining, so its edge glows |
| cells.red | wet | rim `#b3121a`, middle `#d8564c` | `thick` 0.25 in the dimple, r .28, no grain, the cool strip on the shoulder |
| cells.kupffer | wet | grey-mauve `#b98fa8` | r .5; thin lit rims |
| cell.loaf | wet, cap | outside `DPAL.mito`; cut wall two lines `DPAL.mitoIn`, a dark hair between; inside `DPAL.mitoSea` x 0.5; folds apricot, free edges lightest | grain membrane; the lines worked out from the distance to the surface |
| cell.er | wet, cap | periwinkle `#8fa3c8`, violet at the necks, tubes `#7fb0a8`, ribosomes `#4a3560` | `thick` 0.35: lower sheets glow at their edges; `ao` 0.45 under each |
| nuc.shell, pore | lacquer, cap | membrane `#8f7ccf`, cut lines pale lilac, pore `#d9cdf0`, threads rose-grey | r .42; the lamina's weave in the inner grain |
| nuc.terr | dry, `gloss: true`, cap; wet 0.25 | chromosome 4 `#ffb25e`, its other copy at 0.55, the others cream, sand, mauve, slate: one lightness, no two neighbours alike | r .8, high wrap; far level's normals bent out from the knot's middle (the vivarium's moss rule, credited); cap: 11 nm beads, denser at the rim |
| dna.spool | lacquer, cap | H3 `#b7a8dc`, H4 `#a3b4e8`, H2A `#d6accf`, H2B `#8d83c6`, DNA `DPAL.dna` | r .35, protein grain; cap a step lighter |
| dna.reader | wet | celadon `#9fcabb` in three close tones, RNA coral `#f29b80` | r .6; the only green here; no outline, no label |
| dna.helix | lacquer | backbone `DPAL.dna`, phosphates lighter, sugars warmer; bases `DPAL.let` at four fifths chroma | r .3, two strips; bases `thick` 0.3; no glass blending |

**Judging** (the turntable in colour and in clay, by someone who did not build it).

| model | must be seen | looks cheap when |
|--|--|--|
| cells.block | one cell thick; round shoulders, dark grooves; the bile channel a clear small hole; a fringe on the blood side; the lining a separate sheet with an edge | a honeycomb with even walls; flat lids; the channel a painted dot |
| cells.red | a dimple on both sides, light through it; no two at one angle | a capsule, or a doughnut with a hole |
| cells.kupffer | arms that hold the wall; folds; red cells bend round it | a ball with spikes: arms must leave with a wide foot and end wide |
| cell.loaf | two lines round the cut; four to ten folds that stop short, with depth; a fold's shadow on the green; three lengths in one view | a brown brick; a striped sausage; all lying flat (tilt 0 to 35 degrees, neighbours loosely agree) |
| cell.er | thickness, rolled edge; one ramp; windows; a neck into the violet dome; tubes that branch | ribbons or lasagne: vary the gap 0.7 to 1.4, let two sheets touch, end one early |
| nuc.shell, pore | two membranes and the turn between them; eight; the basket; ribosomes outside | cups; rings of one tube; pores in rows |
| nuc.terr | one rope to follow for a whole turn; gaps to look down; number 4 at once; some pressed to the shell | balls, marbles, noodles of one width |
| dna.spool | eight lobes in four tones; nearly two turns, a slit between; both grooves; ends apart; six tails | a coin with stripes; a cotton reel |
| dna.chain | from any spool the thread leads to the next; deep gaps; no two spools alike | a heap of coins |
| dna.reader | a deep cleft, thread in and out, RNA trailing | a potato |
| dna.helix | a wide and a narrow groove at once; linked backbones; slabs with rings, air between; two against three bonds; the right turn | a twisted ladder with rods; strands opposite each other; shouting colours |

Close sizes for `--turn` (px at the seat's nearest) [E]: block 600, red cell 520, Kupffer cell 500, loaf 900, ER 900, pore 600, territory 1,000, spool 900, reader 500, helix 1,100. `close.Z` is the Z where the first table starts the model's finest level.

## 8. What the triangles are (thousands; draws, operations and ms: 01, section 6)

| s | in all | made of |
|--|--|--|
| 153 | 100 | block 50 with the walls round our cell, red cells 36, lobules 10, the lid, Kupffer cells 4 |
| 163 | 134, two scales | loaves 49, block 38, red cells 14, sugar 8, ER 16, dome 5, Kupffer cells 4 |
| 173 | 146 | loaves 77, ER 25, dome and pores 21, block 12, sugar 6, Golgi 5 |
| 181 | 152, two scales | loaves 76, shell and pores 28, ER 23, clouds 25 |
| 193 | 120 | clouds 42, shell 20, pores 18, ER 10, ribosomes 10 (the nearest 400), loaves 20 (2 heroes, 10 middle, the rest at 180) |
| 208 | 120, two scales | spools 80, pore and shell 16, thread 14, clouds 10 |
| 223 | 128 | spools 114, thread 12, reader 2 |
| 230 | 139, two scales | spools 94, helix 27, thread 10, reader 8 |
| 255 | 70 | helix 60, spool 9 |

No glass anywhere here. The heaviest risk is 163 to 181 s, where loaves, sheets and walls overlap and all of them are `'cap'`: no early depth test. Loaves go nearest first. If it misses: 14 middle loaves, not 24; then the floor up to 1.2 µm; then loaves that no longer touch the cut drawn as plain `dry`. Never the folds.
At 181 s the 72-triangle loaves leave first as the plane comes down.

Files: 01, section 3 (cells 0.7 MB, cell 1.4, nucleus 1.4, dna 1.1). To hold them: rope and tubes without tangents, one spool level's lobes shared by all eight-fold copies, no uv.

## 9. What is illustrative, and the hedges

The panel's small print stays: colours ours; one nucleus drawn; chromosome places are tendencies; the tangle a sketch, no 30 nm coil; the letters the reference genome's. One line is added, for the reader (01, section 8).

Illustrative too, for the owners' notes (then the README) and `credits`: tidy rows of cells; folds and sheets too thick and too few; matrix and cytosol left empty; villi twice life size; where loaves, Golgi and sugar lie; a rope as the form of a chromosome; which pore stands by the focus; the spools' places, the thread's bends
(tighter than bare DNA likes) and the two spools beside this gene's start; the reader's place. 1KX5 holds frog histones, 5FLM is the cattle enzyme, both close to ours [T].

Also ours: how many mitochondria, their exact sizes, and that the cell is cut lower than the plane until 171 s.

Sources (DOIs found through PubMed): [Parlakgül 2022](https://doi.org/10.1038/s41586-022-04488-5), [Morales-Navarrete 2015](https://doi.org/10.7554/eLife.11214), [Terasaki 2013](https://doi.org/10.1016/j.cell.2013.06.031), [Schuller 2021](https://doi.org/10.1038/s41586-021-03985-3), [Mosalaganti 2022](https://doi.org/10.1126/science.abm9506), [Turgay 2017](https://doi.org/10.1038/nature21382), [Miron 2020](https://doi.org/10.1126/sciadv.aba8811), [Ou 2017](https://doi.org/10.1126/science.aag0025), [Jonkers and Lis 2015](https://doi.org/10.1038/nrm3953);
PDB 1KX5, 1BNA, 5FLM; Ensembl. Fetch every [T] number, or mark it `unchecked`, before it enters a text people read.

## 10. First delivery, and what waits

**In**: every hero above, accepted from its turntable; all hand-overs; the crowds; the hero pore; the reader with its RNA; the three placed loaves; the hand-set spools.
**Rough allowed**: Golgi, sugar, smooth tubes, fat drops, lining and villi away from our cell, territories other than number 4 and its five neighbours, the tangle beyond 60 nm.
**Waits**: peroxisomes, lysosomes, stellate cell, a second polymerase, Mediator, the open letters inside the reader.

**Order.** S9: helix, spool, path and hand-set spools, thread, tangle, reader. S8: rope and number 4 (it must meet S9's spools), pore, shell, the rest. S7: loaf, sheets, the room. S6: block and red cell, before the lobule's picture is baked. Then `--band` in both views: the page has turned
the scene by 86 degrees at 142 s and 126 at the end, and what is placed by hand must read from both.

**Unproven**: the sinking lid and the sinking rope under the pop test; the seam of our cell with its neighbours (pictures at 153, 156, 161 and 172 s, page and seat); shimmer on cut edges in a headset; whether real folds beat drawn ones there (one loaf at the gate); whether the empty cytosol reads as a cell, not a bowl.
