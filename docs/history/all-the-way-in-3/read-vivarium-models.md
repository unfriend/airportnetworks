# How the vivarium models things: recipes for All the way in 3

Source: `the vivarium's src/ (https://github.com/RWitzner/cloud-forest-vivarium, commit 659442f)` (MIT, (c) 2026 Robin Witzner). Paths below are relative to `src/`. Nothing was run; Counts are "code" (a constant in the source), "computed" (arithmetic from constants) or "est." (mine). no frame time was measured.

## The short answer: why it looks good

1. **Everything is opaque real geometry with its own silhouette.** Leaves, fronds, wings, hairs and grit are triangles, not alpha cards. The only transparent model read is rain beads (`life/frog/rain.ts:72`).
2. **Small parametric generators, not noise on primitives.** A table of cross-sections, or a curve plus a radius rule, with a few named Gaussian bumps at anatomical places.
3. **Painted into vertex colour, at build time:** gradient along the part, darker folds and undersides, brighter worn edges, random value per instance.
4. **Four layers of detail:** silhouette (vertices), form creases (vertices), grain (procedural DataTexture: height, then normal by central differences), sheen (roughness that varies with the height).
5. **Contact shade is baked or painted**, not left to the shadow map.
6. **Irregularity everywhere:** golden-angle placement (`botany/mesh.ts:10`), per-item length, tilt, roll, age, damage.

No tangent attributes (frames come from screen derivatives or `tbn`) and no subdivision surfaces: density goes where needed through sample spacing and extra profile stations.

## By kind of form

### Organic body
Three methods.
- **Section table + Hermite interpolation** (frog): 25 stations of `[z, width, top, lip, keel]` (`life/frog.ts:40-53`), monotone-style cubic between them (`:55-65`), each ring shaped by `contour` (`:67-90`), which adds Gaussian ridges (brow, gland, spine furrow) and a cut for the mouth line. Torso 97 rows x 96 slices = 9,312 vertices (computed). The angle is warped, `t + .318*sin(2t)` (`:106`), to put samples on the flanks.
- **Profile + function** (ant): `profile(stations,t,col)` (`life/ants/imago/surface.ts:12`) is shape-preserving, so thin overlapping edges do not overshoot. Head is `capsule(a,t)` (`imago/exoskeleton.ts:14-35`): width and height profiles plus local rises and grooves.
- **Loft callback** returning `[x,y,z,ao,pigment]` (brood): `life/ants/brood/sculpt.ts:33`; larva creases `pow(.5+.5cos(2 pi t n),3)` change girth and darken the fold in the same expression (`brood/anatomy.ts:22-36`).

Shape and shading come from one function, so creases, pigment and normals agree.

Normals: grid central differences with wrap (`frog/skin.ts:96-126`, `imago/surface.ts:56-67`), so no seam. `brood/sculpt.ts:122-135` averages normals across a duplicated meridian.

### Limbs and joints
- **Swept muscle** (`frog/limbs.ts:10-93`): each segment has its own `[t, width, depth, ao]` table running **past both ends** (t from about -0.2 to 1.23) and closing to a point, so segments interpenetrate like capsules. Centreline bows as `4t(1-t)*bow`. 16 to 24 slices.
- **Join hiding** (`frog/skin.ts:64-92`): within a radius of the joint centre, normals of both parts are blended towards the sphere normal. Cheap, and works for any overlap of two meshes.
- Two-bone solve with a pole vector (`limbs.ts:236-264`). Pigment is stored in rest-pose coordinates so spots do not swim (`skin.ts:69`, `freezePigment`).
- **Arthropod legs**: a profile with swellings at each joint and dark narrow "membrane" rings between hard parts (`life/morpho/body.ts:113-127`, 45 sections; `imago/appendages.ts:79-154`). Spurs and hairs grow from the actual surface.
- **Crowd legs**: one unit segment along +Z, scaled between two joints (`life/isopod/shell.ts:156-185`; 9 sides near, 5 far).

### Leaf / thin sheet
`Shoot.blade` (`world/botany/mesh.ts:285-357`): midrib is a circular arc of true length (`arc`, `:24`), tips curl by rise and fall angles; outline is a width law per species; cross-section is `fold*|u| - curve*u*u`; margin waves, one random nick, asymmetry. Outline gets twice the rows of the interior (`rim`, `:231`). Rows 7/10/13 and columns 4 to 8 by detail level. Single sheet, DoubleSide; underside recoloured with `gl_FrontFacing` (`botany/surface.ts:262-276`).
- Venation is one shared 2-wide x 4-tall-tile atlas, 1024 x 1024, two textures: lightness, vein, yellowing, thickness; and gradient + gloss (`botany/surface.ts:44-152`). Vertex colour supplies the hue.
- Translucency: an added back-lit term in the light function (`surface.ts:207-222`).

### Thin wing / membrane with painted pattern
`life/morpho/wings.ts`: outline from cubic arcs (`:15`); mesh is 11 concentric rings shrinking to one centre point (`:300-339`), about 1,160 and 1,220 vertices per wing (computed), with corrugation and camber in height and a morph target for bend. Pattern is painted on a 1024 canvas (`:266-297`): base gradient, shapes, ragged spots (`:101`), veins as shadow + highlight + line (`:229-237`), edge fringe strokes, then a per-pixel jitter pass that breaks flat fills into "scales" (`:276-293`). Angle-dependent blue in the shader (`:356-366`).

### Shell plates
`life/isopod/shell.ts:51-145`: one generator per plate, 36 x 12 quads near (about 560 vertices, computed), 16 x 6 far. Each plate runs **past its own segment** (`f` from -0.079 to 1.196) so it overlaps the next; trailing lip darkened `1 - smooth(.75,1,v)*.59`; a separate dark rim ring (`seal`, `:35`) keeps the edge hard; curled state is a morph target.
Same trick on one continuous shell: ant abdomen rings insert stations at each seam: dip, bright edge, raised lip (`imago/exoskeleton.ts:222-240`).

### Egg / grain / vesicle
- Egg: a 68 x 36 loft, pear-shaped by `(1 - .164z - .084z^2)`, slightly bent (`brood/anatomy.ts:7-16`). Its inside is **faked in the shader**: refract the view ray, measure distance to ellipsoid "yolk/embryo" bodies (`brood/cuticle.ts` `core`/`egg`, `:217-260`). No transparency.
- Clay grain: one pole plus 1 to 3 jittered rings of 5 to 11 points, lighter crown, dark base (`strata/pellets.ts:102-129`); 3,826 around the nest entrance (`:136`), 17,100 flakes tried on gallery floors (`:13`).

### Soil and cut earth
`world/strata.ts`: the cut face is one indexed wall mesh (447 x 56 front, `:271`; a patch 4x denser each way where chambers are carved, computed about 59k vertices). Depth per vertex: two noise octaves plus grit; chambers are **ellipses and capsule chains joined by smooth-max** (`strata/nest.ts:40-79`), pushed back into the mesh with per-chamber sloping floors (`:138-195`). Stones and bark (`strata.ts:105-168`) and branching roots (`:193-262`) are appended into the **same index buffer**, seated on a `surface(x,y)` sampler that matches the wall triangles exactly (`:81-93`), so nothing floats. 3,730 buried fragments plus 232 per unit of half-width on the front face (code, `:153`, `:161`).
Contact shade: each stone and root stamps a soft offset disc into a 4096 x 320 RG texture; the G channel holds hair-fine rootlets (`strata/grain.ts:94-134`). Grain: 512 tileable cellular "crumbs" with pores and gradients (`grain.ts:12-91`), triplanar (`strata/patina.ts`), with horizontal banding by height for the soil horizons. Fungal threads: a random-walk branching raster, 3072 x 216 (`strata/hyphae.ts:12-60`).

### Rock
`world/water/basalt.ts:152-282`: cube-sphere grid (3 to 22 divisions per edge by size); radius = superellipsoid (exponent 3 to 5, 7 for ledges) **max-ed with 8 random fracture planes**, then sine fracture relief. Baked per vertex `[occlusion against every neighbour rock, moss, wetness, tone]` (`:246-266`). Shader: triplanar fields, crack lines, lichen where peat is high. Then `populateCrags` (`:284-317`) scatters real moss shoots by triangle area (810 per unit area x strength).

### Wood, roots, stems (any tube network)
`stem()` (`world/craft.ts:76-115`): Catmull-Rom path, parallel-transported ring, radius from knots, three twisted sine "folds" + noise chips, painted light from ring direction, UV scale from trunk girth. 14 or 26 sides for wood (`forest.ts:131`).
**Forks**: `world/collar.ts` intersects the child limb's triangles with the parent's and grows small curled lobes along the intersection line (`:40-55`, `:70-135`). Seams become a feature. `forest.ts:84-126` also repaints bark vertices with a moss film (3D noise + up-facing) and roots moss shoots in real triangles.

### Crowds of small things
- **Moss** (`world/moss.ts`): three blade meshes (distant 3 blades, middle 5, macro 8 plus stem, `:93-139`); `InstancedMesh` per 2-unit cell, dense cells split further; level chosen by distance x lens with hysteresis (`:247-266`). Vertex normals bent upwards (`|n.y| + .34`, `:134`) so a mat lights as one soft surface. This single line matters most.
- **Mounds**: a low noisy cushion (`:33-91`) under about 2,870 shoots per unit area placed by triangle area (`:73`): no bald patches.
- **Young growth**: instanced rosettes that shrink to nothing with distance in the vertex shader (`world/underfelt.ts` `underfelt`).
- **Animals**: per species 4 geometry detail levels, one `InstancedMesh` each, one material, poses in a float texture of bone matrices (`life/ants/imago.ts:25-99`, `imago/cuticle.ts:260-306`; LOD by on-screen length 23/94/255 px). Brood: 4 forms x 3 levels (`life/ants/brood.ts:14-35`).
- **Fur and bristles**: 3-vertex tufts, dark root (.51-.58), bright tip (1.4): `morpho/body.ts:86-93`, about 15,000 on one butterfly (computed). Ant hairs are 3-sided tapered tubes, skipped at far levels (`imago/surface.ts:121-175`).

## Exact maths worth copying

Transported tube frame (`craft.ts:95-110`):
```ts
up.crossVectors(t,side).normalize(); side.crossVectors(up,t).normalize()
const fold=.48*sin(3*angle+h*.92+phase)+.51*sin(7*angle-h*1.3)+.19*sin(13*angle+phase+h*2.7)
const r=radius*(1+relief*(fold+chip))           // chip = grain3 noise, large limbs only
const light=.76+.14*(side.y*cs+up.y*sn)+.34*noise(..)+.25*(fold+chip)
```
Smooth union of hollows or lobes (`strata/nest.ts:58-61`):
```ts
function seam(a,b,k){ const d=k-Math.abs(a-b); return Math.max(a,b)+(d>0?d*d/(4*k):0) }
```
Fractured block (`basalt.ts:222-227`):
```ts
let h = pow(pow(abs(u),hard)+pow(abs(v),hard)+pow(abs(w),hard),1/hard)
for (const [a,b,d,f] of planes) h = max(h,(a*u+b*w+d*v)/f)     // 8 planes, f in .97..1.19
u /= (1+fracture*.033)/h  // same for v, w
```
Canopy occlusion (`botany/mesh.ts:75-119`): splat triangle area into a 128x80x64 grid, blur 1-2-1 on each axis, then `ao = 1/(1+1.64*max(0,density-.37))`, applied to indirect light and half to specular (`surface.ts:311-315`).
Part-on-part occlusion (`brood/sculpt.ts:140-185`): each cross-section ring is a disc (centre, mean r^2); every vertex of other parts keeps the largest `cover*horizon*(1-11 d^2)`; `ao *= 1-.67*that`.
Height to normal texture (`craft.ts:150-163`): normal x,y = `127.5 + .32*(left-right) + .09*(diagonals)`, height kept in alpha.
Wet film (`basalt.ts` / `material.ts:117-134`): pits of the height map get darker albedo, lower roughness and flatter normal.

## Recipes to reuse

| # | Recipe | file:line | Use in All the way in 3 |
|---|---|---|---|
| 1 | Section table + cubic + Gaussian landmarks | `life/frog.ts:40-90` | person torso and head; liver outline and lobes; kidney, heart, stomach; mitochondrion outline |
| 2 | Shape-preserving `profile()` + `shell(a,t)` builder with analytic-grid normals | `imago/surface.ts:12-92` | one builder for every closed hero form; nuclear pore rings; histone octamer lobes |
| 3 | Over-run swept limbs + joint normal blend | `frog/limbs.ts:10-93`, `frog/skin.ts:64-92` | the person (arms, legs, fingers); blood vessel and bile duct forks |
| 4 | Loft callback returning `[x,y,z,ao,pigment]`; creases that shade themselves | `brood/sculpt.ts:33`, `brood/anatomy.ts:22-36` | cristae, ER folds, Golgi stacks, intestine-like folds, chromosome coils |
| 5 | Plates that overrun + dark lip + rim ring; seam stations | `isopod/shell.ts:35-145`, `exoskeleton.ts:222-240` | city roofs and tiles, stadium-like structures; nuclear pore subunits; vessel wall cells |
| 6 | `stem()` transported tube with twisted folds | `craft.ts:76-115` | DNA backbones, chromatin fibre, axon-like and filament networks, vessels, tree trunks, river banks' roots |
| 7 | Intersection-line collar growth | `collar.ts:10-135` | tree forks; where membrane tubes (ER) meet the nuclear envelope; vessel branches |
| 8 | Blade with arc midrib, outline law, fold, rim; shared vein atlas | `botany/mesh.ts:285`, `botany/surface.ts:44-152` | tree crowns and park plants (crown kind `botany.ts:44-65`); river reeds |
| 9 | Density-grid occlusion | `botany/mesh.ts:75-119` | city blocks, tree canopy, packed hepatocyte organelles, chromatin territories |
| 10 | Ring-disc occlusion between parts | `brood/sculpt.ts:140-185` | person, cell organelles, nucleosome (DNA on histones) |
| 11 | Smooth-union hollows carved into one surface + per-chamber floors | `strata/nest.ts:40-195` | liver sinusoids and bile canaliculi in a cut tissue block; cell cut-away; lobule |
| 12 | Cut face: displaced wall + embedded items on a shared sampler, one draw | `strata.ts:27-269` | cut earth at the river bank; cut liver face; cut skin and body wall |
| 13 | Painted contact-shade texture + second channel for hair-fine lines | `strata/grain.ts:94-134` | city ground under buildings and trees; cells on their matrix |
| 14 | Superellipsoid + fracture planes + baked neighbour AO | `water/basalt.ts:152-282` | river stones, terrain outcrops; irregular protein blobs (lower exponent, few planes) |
| 15 | Surface scatter by triangle area over a low base mound | `moss.ts:66-90`, `basalt.ts:284-317` | forests and fields on terrain; microvilli on hepatocytes; ribosomes on ER |
| 16 | Three meshes, cell batches, hysteresis LOD, bent-up normals | `moss.ts:93-139, 190-266` | city trees, houses, cars, people; red cells; vesicles |
| 17 | Instanced detail levels + one material + float-texture bones | `imago.ts:25-99` | walking people in the city and park; kinesin/polymerases if any move |
| 18 | Refracted inner bodies in an opaque shell | `brood/cuticle.ts` `core`, `egg` | cells, nuclei and vesicles that read as translucent without blending (headset) |
| 19 | 3-vertex tufts dark root to bright tip | `morpho/body.ts:86-93` | grass, glycocalyx, cilia; near field only |
| 20 | Canvas-painted pattern on a ring mesh | `morpho/wings.ts:266-339` | globe land detail overlays, leaf-like membranes, signs and roofs |
| 21 | Morph targets for folded/open states | `isopod/shell.ts:147`, `morpho/body.ts:104` | chromatin unpacking, membrane opening at the hand-over |
| 22 | Anatomical surface shader: warped UV, fan of grooves, anti-alias by `fwidth` | `imago/cuticle.ts` colour chunk, (`imago/cuticle.ts:110`) | any fine ridges in the headset: always fade a groove when `fwidth` passes about 0.6 |

### By scale (which numbers above)
- **Globe**: no recipe in the vivarium. Borrow only the method: height to normal + gloss texture (craft.ts:143), wet-film roughness for sea, 20.
- **Terrain and river**: 12, 14, 15, 13; reliefMap grains (`material.ts:24-108`; bark 768, stone 512, peat 768).
- **City**: 9, 13, 16, 5. Buildings themselves have no recipe.
- **Trees**: 6, 7, 8, 16.
- **Person**: 1, 2, 3, 10 (the vivarium has no human; the frog is the closest).
- **Organs**: 1, 2, 4. **Tissue**: 11, 12, 15. **Cells**: 1, 4, 18, 10.
- **Mitochondria**: 2 for the outer shell, 4 for cristae (creases shade themselves), 11 for the cut window.
- **Nuclear envelope**: 2, 5 (pores), 7, 15.
- **Nucleosomes**: 2 or 14 (soft) for histones, 6 for the wrapped DNA, 10.
- **DNA**: 6 for backbones (smooth, relief near 0), profile capsules for base pairs, 10 for baked groove shade, 17-style instancing per base pair.

## Not to copy for the headset (est.)
- Heavy per-pixel shaders: the frog skin takes about 7 2D and 6 3D texture reads plus many branches (`frog/materials.ts:95-235`); strata and ant cuticle run several lamps and reflections per pixel. At Quest 3 close range bake colour to texture or vertex, keep 2 to 3 reads.
- Sub-pixel geometry (tufts, ant hairs, rootlets) will shimmer in the eyes without a post pass; use only near, fade by distance.
- `discard` edges (`bedding.ts`, shred) cost on the Quest GPU.
- Their meshes are sized for a lens on one macro subject (hero models of 5k to 30k vertices; soil and butterfly far more). Vertex budgets for a stereo 90 Hz view must be set on q3x, not taken from here.
- CPU-skinned frog (`skin.ts` `update`) rewrites all vertices each frame: fine for one hero, not for several. JS texture build cost is unmeasured; slice it across load steps.
- Their random is seeded (`terrain.ts` `random`): keep that, our sets must depend only on params and time.

## Licence
Reimplemented recipes: a credit line. Closely ported files (likely `craft.ts`, `imago/surface.ts`, `frog/skin.ts`): keep the MIT notice at the top and put the licence text in `packages/dive3/`. Do not take name, plate, pictures, film or sound.
