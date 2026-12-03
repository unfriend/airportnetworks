# The dive's look: the six builders and the integrator

A record: the main conversation's summaries of each builder's report (2 December 2026): what each did, its switches, its seam values, its tests. H: the shared look and the scale; A: the Earth to the park; B: the skin and body wall; C: the liver, lobules and cells; D: the cell and nucleus; E: chromatin and the helix. Paths beginning `$D` were in the session's scratchpad and are gone. The state after the fix round: [README.md](README.md).

## Builder H (dive.js, scale.js, dnucLit) - branch dive-look, commits dce6e04 (shared look chunks), c4051db (ladder, sky)
Interface: packages/dive/src/README.md "Shared look chunks". DIVE_LIT diveLit/diveLitG (uDMed), DIVE_HAZE (uDHz), DIVE_BALL, DPAL (+dpalRGB, dpalV3),
DIVE.medKey (default false; true -> DIVE_MED_KEY deep wine Z -2.6..-6.45), diveClip(mat, { plane: false }), mat.userData.diveAdd, dnucLit(K, set, o) with o.self/rimK/rimC/gloss/shine/haze/frag/clip.
Switches: DX_PLATE_PAGE = true (scale.js), DX_PLATE_VR = false (scale.js), DX_SKY = false (dive.js), DIVE.medKey = false (sets turn it on).
Seams: sky changes the clear colour and uDFog around you down to Z -1.1 (DIVE_SKY: Z 3.5 [0.30,0.27,0.38]; Z 1.0..-0.5 [0.42,0.44,0.55]; red [0.16,0.04,0.04] at -1.1).
DIVE_MED_KEY rows: -2.6 [0.15,0.05,0.07], -4.3 [0.16,0.06,0.09], -4.8 [0.19,0.08,0.11], -6.45 [0.19,0.09,0.13]. DPAL.tissue: cyto [0.48,0.21,0.25], membrane [0.78,0.50,0.52], nucleus [0.60,0.48,0.86].
Plate (SCALE.plate): in Z 3.6..3.2, out -6.5..-6.8, back in -8.1..-8.25, peak alpha 0.55. Page calm SCALE.calmPage [0.9, 2.0]; headset unchanged.
S5 for builder A (only if AR shows a dark fringe): globe.js S.am line 424 CustomBlending One/One, alpha OneMinusSrcAlpha, userData.diveAdd = true before diveClip; fragment ends gl_FragColor = vec4(c, min(0.85, 1.4*max(c.r,max(c.g,c.b)))); same for globe.js 364, region.js 80.
Tests: test-dive 19/19; draw counts unchanged (14,13,8,13,16,8 at Z 2.0,-0.6,-3.8,-4.9,-6.2,-8.4). Pop sweep around you Z 0.4..-1.3 failed BEFORE (11 steps over, worst mean 0.0303) and fails the same after (0.0307 at Z -1.2).
"End on the helix, not beside it": only the names on the dark cloud below Z -8.1; no change to diveAz (the helix's builder may try az=).
Untested on a headset: the sky's colours in VR/around you, the VR plate and sky gradient (off), an AR dark fringe.

## Builder A (globe.js, region.js, city.js, park.js) - branch dive-a: 5296bdf (the look), 1c62484 (a step the city sweep found); dive-look merged first
Done: Alps as relief (mask edge broken by noise, valleys land colour, ridges rock, snow on the highest, each ridge lit one side from the noise's screen slope dFdx/dFdy, extensions.derivatives; alpenglow kept); limb glow inwards + sun glint on the sea (three new varyings: ground normal, eye, sun in world space; uniform uLimb follows the atmosphere's ramp, 1 above Z 6.6, 0 by Z 6.3, so the swap to the region at Z 5.95 is pixel-identical; atmosphere ring 0.9 -> 0.7; city.js's ground vertex shader declares the new varyings with neutral values, uLimb 0 there); night land slate vec3(0.05,0.065,0.095), dusk tint on land 0.18 -> 0.07 (+0.11 on lit peaks), lakes sheen; S5 done (atmosphere CustomBlending, alpha = min(0.85, 1.4 x brightest channel), userData.diveAdd); river as a ribbon of dusk sky, fading over Z 3.92..3.62 (own addition; without it test I failed at Z 3.6, tiles 0.177); city dusk water lifted; city lights hierarchy (built 0.85, roads 1.9, global dgrRoadW, lamps as pin-points once a 9 m cell spans 2 px, old town brightest 1.25 -> 0.45 at 12 km about uniform uRing; all only with uLs so region-to-city is unchanged); longer ramps (base [4.7,3.8], lightsMorph [4.65,3.95], blocksUp [3.95,3.35], day [4.1,2.5], blocks' own colours over uH 0..0.6); lights on the blocks before they rise (DX_BLOCKLIGHT: flat footprints keep the lights); blocks with a sunlit side, five roof tones, courts a garden colour; DRAW TRADE: the region's ground is not drawn once the city's ground covers the view (holed(Z), counts() updated); park shadows (DX_SHADOWS: one more dot per tree and person in the same Points draw, sorted first, soft ellipse along DGR_SUN 28 degrees, fade at dusk/under a cloud/past 320..500 px; wheel's shadow skipped); drifting cloud shadows (chunk DGR_CLOUD in DGR_UNI, uniforms uT and uCloud, dgrCloud(en): two-tap noise at 4.3 m/s, a function of place and story time only; darkens ground up to 25 %; only over Z 2.7->2.3 in and 0.8->0.5 out via DGR.cloud; dgrFrame(Z, t): city and park now pass t; uT held 0 where clouds are off so test E stays green); crowns with a softened limb (DIVE_BALL's edge line only, own lighting kept because DGR.crownLight 0.73 must match the far wood colour).
Skipped: Vienna's glow as the city's own lights seen coarse (a texture read per light-disc pixel); extra soft edge on park mask and riverbanks.
Switches: DX_SHADOWS (park.js), DX_BLOCKLIGHT (city.js). The earlier block start (Z 3.95, DGR.blocksUp) is a ramp value and is what adds triangles.
COSTS TO MEASURE ON THE HEADSET: points river-to-skin about 6,500 -> 12,950 (shadow dots; around you they also draw through the skin band: 6,415 -> 12,853 at skin); triangles at Z 3.84 10,472 -> 30,208 (blocks earlier). test-dive H budget peaks: page city draws 11 -> 10, city triangles 36,096 -> 30,208; around you city triangles 39,042 -> 39,812.
Draw calls unchanged at all 17 points (earth 8/8/8/7; river 9/9/10; city 10/10/11/9/10; park 10/12/15/14/15).
Tests: I earth ok (0.0036), river ok (0.0029), city ok (tiles 0.059), park ok (0.0194); J ok (worst 0.0094 at Z 3.6004); K ok; test-dive 19/19. Nothing was red before.
SEAM with B (picnic): the lawn under the blanket is the same meadow formula x (1 - 0.25 x dgrCloud(en)), fading out over Z 0.8->0.5, exactly 0 below Z 0.5 (byte-identical lawn below 0.5); base meadow about (0.30,0.39,0.14) x grain/stripes; the park's own things draw until Z 0.5 as before. THINGS picnic.js PICKS UP: (1) dgrPeople(...).dots now begins with shadowN shadow dots, so the picnic's people get shadows: in picnic counts() subtract S.people.dots.length - S.people.shadowN for the hidden people dots (INTEGRATOR: check picnic's counts and test-dive after the merge); (2) dgrCloud(en) available in DGR_UNI; (3) if picnic's update calls dgrFrame(Z, t) the integrator may move DGR.cloud's fade-out to about [0.45, 0.2]; without t it must stay [0.8, 0.5] or test E breaks.
Region to city unchanged at the glow hand-over; the river ribbon is 0 below Z 3.62.
Pictures: $D/work/a/before/b-N.png vs after1/a-N.png (N 0..16; after1 predates the shadow-size fix and the Alps/road retunes); final looks dbg/k-0..5.png (earth 12.7, city 34.5/36.5/43/44.3/46.5), dbg/h-0..3.png (park 60/52.7/56.4/66); sheets sheet-before.jpg, sheet-after1.jpg, cmp2.jpg, cmp3.jpg.
Untested on a headset: frame time with shadows, earlier blocks, limb arithmetic; cloud shadows' comfort around you; the Alps' screen-space ridge light matching between the eyes; S5 in passthrough; shadows from a low viewpoint.

## Builder B (body.js, picnic.js) - branch dive-b, commits 9e91e17, 582401d (on a merge of dive-look)
Done: uStage dims the blanket/things/grass blades as the body turns to glass (DBODY.glass = [-0.52,-0.02,0.73,1.03] shared by both files; DPIC.stage = 0.55, 0 = off); contact shadow on the blanket; weave on the tartan; skin-coloured hands; organs muted by uQ.w = 0.4 of uTint (0.48,0.36,0.38) so the liver is the lit one (liver's own glow is C's mk.lm); the cut as a veil (DX_BODY_VEIL: transparent, no depth write for 0.25 decades; one blended full-view quad for about 4.6 s; nothing traded); fat ochre (0.74,0.58,0.33) with lobules (DX_BODY_FAT); layer lips (dbodyLip), cone kT 2.6x over 0.6*uK (around you the old 1.6x over 0.021 m); muscle as flesh; the liver's dome through the last of the wall (DX_BODY_DOME: removes the pop at Z -1.56 / recording 112).
Skipped: string patch of micro's organ shader (keep list); wet sheen.
Frame luminance recording 78->114 before 0.34,0.36,0.41,0.58,0.70,0.52,0.29,0.29,0.29,0.30; after 0.20,0.22,0.28,0.36,0.50,0.47,0.43,0.37,0.35,0.32.
Draw calls identical everywhere (t 70.9: 15; 78.2, 81.8: 12; 85.5..89.1: 13; 92.7: 12; 96.4, 100: 13; 101.8: 8; 103.6: 10; around you Z -1.1/-1.4: 13/14). Triangles unchanged.
Tests: I park ok; I skin ok (worst tile 0.146 at Z -0.70; was red before, 18 steps over); I liver RED, 5 steps over at Z -1.67..-1.71, mean up to 0.036: liver.js's honeycomb and its diagonal seam (C's set) (before: 8 steps over incl. the dome pop 0.362 at Z -1.56); J skin+liver ok; K ok (315 Z); test-dive 19.
NOTE FOR C / the integrator: faint straight lines across the honeycomb come from liver.js's face (the wall is discarded inside the dome): the white diagonal seam in the liver band's worst pop-sweep pictures.
SEAM with C: the dome's colour comes into the wall where the plane is < 0.2*uK above the dome: about Z -1.22 to -1.52 (recording 105..111.5); at Z -1.42 the tint is about 0.65 mid-view; the hole and the dome's cut start at about Z -1.52. Expected beneath: C's capsule patch (0.56,0.22,0.16) lit by (0.24 + 0.24*hemi + 0.7*df), light (-0.45,0.6,0.65) in the P frame, plus highlight 0.12*(0.9,0.85,0.8) exponent 6: straight down about (0.52,0.24,0.19), luminance 0.31. If C changes mk.lm's light or highlight, the matching numbers are the `cap` line inside #ifdef DBODY_DOME in body.js.
SEAM with A/park: stage dimming from lf_body -0.52 (about Z 0.75) to -0.02 (about Z 0.25); tartan from afar and the speck (0.78,0.40,0.32) unchanged; band 4's pop sweep ok.
Pictures: $D/work/b/ before-0..10.png vs after-0..10.png (t = 70.9,78.2,81.8,85.5,87.3,89.1,92.7,96.4,100,101.8,103.6 harness seconds = recording/1.1), sheet-before.jpg, sheet-after.jpg, sheet-sur.jpg.
Untested on a headset: frame time of veil, dome tint and fat lobules in the liver band (GPU 97 % there): A/B with the three DX_ switches.

## Builder C (liver.js, lobule.js) - branch dive-c: d2a47c5 (re-key and look), merge of dive-look 7375eaf, 7369218 (DIVE.medKey, DPAL.tissue), a commit holding fine features calmer for the pop sweep, f9e97c5 (rim in B's dome colour)
Done: tissue re-keyed (cytoplasm DPAL.tissue.cyto (0.48,0.21,0.25); membrane a thin light line; nuclei brighter violet with chromatin clumps, nucleolus, envelope line, lit through GLSL global dlobL set by dlobTissue; sinusoids pale warm (0.94,0.76,0.68)); DIVE.medKey = true in both factories (rows of DIVE_MED_KEY suit, no change asked); honeycomb fill = the plates' mean DL_FILL_C '0.58, 0.32, 0.33' (frame luminance now 0.34 -> 0.37 -> 0.42; was 0.28 -> 0.51); one shared GLSL look for both faces in DLIVER_HEX (dlFill, dlFeat, dlStreak, dlHole, dlCornerH); S7 relief (veins as holes, tract raised, zonation 0.80..1.06, wet sheen; weighted by see*(1-diveLodW)*(1-fw)); one portal triad a corner (portal vein, artery, bile duct; layout from the corner's hash); soft opening (cut face blends from DL_CAPS to the honeycomb over 0.06 view units, pale capsule line and dark lip at the rim); FIXED the diagonal seam (the capsule mesh's chords showing through: mk.lm now discards under the cut disc, uniform uCutR); the capsule's own light; cells as pillows, sinusoids as grooves, red cells biconcave (Evans and Fung section); no plain tile before our cell opens (mitochondria fade near a cell's top/floor); mitochondria not in sheets (dlobMitoO: each column's layers shifted by dlobHash([x,0,z],5) in GLSL and in dlobMitoC, so cell.js instances match with no change on D's side: 30,342 triangles vs 30,038, +1 %); radial grain dlStreak (40 light lines, lobule 50..220 px); fine features held calmer while a few pixels (for the pop sweep).
Skipped: extra stipple octave (cost); red cells as ellipses (README calls the section drawn as meant); S1 diveLit on the capsule (rim and self by hand, craft rule "keep specular 0.55, exponent 40" holds).
No DX_ switch: all arithmetic in fragments that already run (dlStreak's atan and cos while a lobule is 50..220 px; about a dozen multiply-adds for the relief).
Draw calls unchanged at recording 106,111.5,112.5,114,122,126,130,134,142,150,154,158,160.6: 13,8,9,10,9,8,7,7,8,8,8,8,8. Triangles same apart from mitochondria (+300 in band cell).
Tests (branch alone): test-dive 19; I liver red before (8 steps, mean 0.037, tile 0.362) -> red (6 steps, 0.032, 0.345 at Z -1.56: the wall's cone, B's) ; I liver with B and C MERGED (scratch worktree $D/work/c/wt-bc): OK, mean 0.0289, tile 0.100; I lobules ok (0.026); I cells ok (0.028); I cell red before (18 steps from Z -5.13: the nucleus's opening, D and H) -> red (20 steps from Z -5.09, same place); J liver, lobules, cells ok. K not run (no geometry near the viewer).
SEAM with B: DL_CAPS = (0.53,0.22,0.17) beside B's dome tint (0.52,0.24,0.19); the cut disc opens from about Z -1.52..-1.56; mk.lm is now c*(0.31 + 0.24*hemi + 0.7*df) + (1.0,0.78,0.76)*fr*0.32 + (0.9,0.85,0.8)*(sp*0.55 + sb*0.10), sb = pow(max(dot(reflect(-l,n),v),0.0),8.0), sp exponent 40, fr exponent 2.4, c = (0.56,0.22,0.16) x grain: straight down about (0.54,0.21,0.16). FOR THE INTEGRATOR: in body.js's `cap` line inside #ifdef DBODY_DOME use ambient 0.31 (B has 0.24) and the broad highlight 0.10 with exponent 8 (B has 0.12, exponent 6); small; the merged sweep passes as it stands.
SEAM with D: tissue round our cell: cytoplasm (0.48,0.21,0.25) x 0.84..1.16 grain and x 0.84..1.02 to each cell's margin; membrane (0.78,0.50,0.52); plasma (0.94,0.76,0.68); nuclei (0.60,0.48,0.86); mitochondria unchanged (0.86,0.50,0.30); flat mean around you DL_FLAT = DL_FILL*0.93, about (0.54,0.30,0.31); cell.js's cap calls dlobCell (new look automatically, signature unchanged); the tile gives way to D's cell where dlobOpen says (unchanged, about Z -4.5, recording 160.6).
Pictures: $D/work/c/pics/b-N.png vs g-N.png (N 0..12), sheet-before-after.jpg (eight pairs), sheet-bc.jpg (B and C merged at the opening).
Left over: scratch worktree $D/work/c/wt-bc (detached merge of dive-b into dive-c): for the owner to remove.
Untested on a headset: frame time (lobules and cells were at 13.6 and 13.4 ms; a small rise expected from relief, grain and the triad's corner hash).

## Builder D (cell.js, nucleus.js except dnucLit) - branch dive-d: three commits plus a merge of dive-look. DIVE.medKey = true set in the cell factory.
Done: the cell opens onto a dark inside (glass ramp in st(): starts at 1 so the hand-over is unchanged, eases over 0.2 decades to 0.28, then over 0.5 decades to 0.14; cap keeps its membrane rim at alpha max(uGlass, 0.62) with a pale lit line (1.0,0.80,0.78); fog 8 um to uDMed*1.25; walls (0.68,0.46,0.47)); cap drawn after the nucleus (mk.cap.renderOrder = 12.5 + 3*(i+1)); mitochondria as blunt capsules, 6 sides, 24 triangles vs 20 (the 64-triangle capsule FAILED test H: 86k triangles vs the cell's 40,000 limit), smooth normals, lit DPAL.mito turning to a violet shade, apricot rim, cut with matrix, two membranes and curved cristae in DPAL.mitoIn; own lighting (this material does not go through diveClip); far mitochondria fade into the fog over 0.55..0.85 of the ring limit uMLim (page/ball only) so the swap at Z -5.5051 does not get worse; the envelope thins before it is cut as an opaque stipple (DNUC_THIN = [0.55, 0.15]); territories draw from 0.15 units before the cut; cut lines in DNUC_FACE brighter (0.80,0.72,1.0) (shared with E's cut face); territories as cool clouds (hue 0.5..0.8, two lightnesses), chromosome 4 = DNUC.lit with its own light (+0.16), its other copy a dim amber (0.62), diveBall haze 0.45 (none for chromosome 4) - NOTE: goes against the zoom review's keep line "keep the colours"; territories crumble into opaque grain between 35 and 90 px (alpha 1, was 0.85); pores as rings of eight (over 6..14 px) with a dim channel; inside pore tori sunk by half their tube's radius, eight corners lit, dnucLit self 0.12 rim 0.4.
Not done: painting this cell's cap with mitochondria (the plain tile at t 146.5..148 is lobule.js before the cell opens: C did its part). DNUC.LET left alone.
Draws / triangles before -> after: t 146.5 8/3146 -> 8/3150; t 150 13/30040 -> 13/35420; t 158 16/21800 -> 16/25532; t 165 15/21738 -> 15/25470; t 169 15/3858 -> 15/4014; t 177, 181 16/19278 -> 16/19286; around you Z -5.3 17/34074 -> 17/39454; Z -6.0 21/41994 -> 21/45726. Draws never rise; triangles +20 % (mitochondria), within test H's budget.
Tests: test-dive 19/19; I cell RED before and after (18 steps over, worst mean 0.0377 -> 19, 0.0383: from Z -5.12 the parallax of 3D mitochondria against the 2D prediction; cap order and envelope thinning did not cure it); I nucleus RED before and after (130 of 130 steps over, 0.0537 -> 118, 0.0562 at Z -6.58, the chromatin's dense beads); J cell ok; J nucleus RED before and after (blend "nucleus detail in" at Z -5.7469: 0.0279 -> 0.0214, limit 0.02; ring swap at -5.5051: 0.0113 -> 0.0107); K ok (315 Z).
SEAM with C: the cap at the opening is C's dlobCell exactly (glass 1); fog to uDMed*1.25 over 8 um; walls (0.68,0.46,0.47) x fog; glass clears from the opening (Z about -4.65) to 0.28 by +0.2 decades, 0.14 by +0.7. Suggestion: lobule.js's painted lozenges could take a rounder outline to match the capsules (optional).
SEAM with E: grain hands over at 35..90 px of the territory point (about recording 186..196); grains about a sixth of the point; chromosome 4's grain turns to 0.62*DPAL.dna + 0.38*DPAL.core (about (0.86,0.79,0.74)), matching E's grown beads; clouds gone by log f 1.75.
FOR THE INTEGRATOR (palette): DPAL.dnaWarm (#ffcf8a) reads khaki under diveBall's cool rim, so chromosome 4's territory uses DNUC.lit (#ffb25e): suggestion make dnaWarm #ffb25e.
Switches: DX_MITO_ROUND = 6 (cell.js; 0 = the old 20-triangle lozenge with the new shading; 8 goes over the H budget), DCELL_MEND = 0.75, DCELL_FOGD = 8, DCELL_FOGC, DNUC_THIN = [0.55, 0.15] ([0, ...] off).
Pictures: $D/work/d/ b-0..12.png vs f-0..12.png (t = 146.5,148,150,154,158,161,165,169,173,177,181, then Z -5.3 around you looking up, Z -6.0 around you), sheet-b.jpg, sheet-f.jpg.
Untested on a headset: frame time (denser triangles, stipple, territories 0.15 units earlier); the stipple and crumbling grain are fixed in screen space and may shimmer when worn.

## Builder E (chromatin.js, helix.js) - branch dive-e, commits 6c597ed, c618418 (H's chunks merged)
FAULT FOUND AND FIXED (own commit c618418): the helix's painted tube was wound inside out (you saw the inside of its far wall; the old see-through cross-fade hid it). Winding flipped: the near wall faces you and the painted twist is the right way round.
Done: one colour for DNA (DPAL.dna cream: linker hairlines, 3D links, nucleosome wrap, helix backbones; bead points tan far away turning cream on lilac from 6 to 20 px; chromosome 4's amber only in the territories); nucleosomes as wrapped spools (lobed lilac faces, dimple, bevelled rims, 1.65 turns as a raised cream cord, axis from its two links; bent normals from screen derivatives since dnucLit has no vertex hook; 14 sides kept); beads as lit balls (diveBall, haze 0.55 to the nucleoplasm; 3D beads rim 0.38 haze 0.4 self 0.06; links rim 0.30 haze 0.4); taper at the section plane (page and ball only, last 0.06 view units); beads-to-nucleosomes as a 0.12-decade opaque dissolve at Z -6.69..-6.81; the helix not cut ({ plane: false } on tube, 3D helix, cores); lit glowing helix (self 0.08, rim DPAL.rimWarm 0.30, gloss 0.26 shine 40, haze 0.45; letters DPAL.let; backbone darkened to 0.8); round backbones (10 sides, rings every 2/3 letter); rungs as base pairs with a gap and dots (2 for A-T, 3 for G-C); painted tube with relief (separate rungs, groove floors, raised cords, haze); tube-to-helix as a growth (tube sinks to 0.3 radius over 0.12 decades at log f -0.05, then dropped).
Skipped: turning dnucPath (D's file); the backbone's once-a-letter swell; neighbours fading near the room (needs a centre varying in dnucLit's vertex shader: an ask to H/the integrator, gain 1, headset only); plate/end on the helix (H's).
Switches: chromatin.js DX_SPOOL, DX_STIPPLE, DX_MW = 0.12; helix.js DX_GROW, DX_GROW_W = 0.12, DX_SHEATH = false (on: +1 draw, +4,032 triangles), DX_HBOND.
Draws before -> after: Z -6.9 11->11; -7.2 10->10; -7.5 10->10; -7.75 8->7 (14,844 -> 4,268 tris); -7.95..-8.4 8->8 (14,844 -> 15,840 tris, +6.7 %); around you -7.6 15->15, -8.3 12->12.
Tests: I chromatin RED before (35 steps over, worst mean 0.0539, tiles 0.313) and RED after (50 steps over, 0.0534, 0.285; dense-bead shimmer near Z -6.6, same worst step; more borderline steps probably from tan-to-cream and the ball edges); I helix ok (0.0104 / 0.144); J chromatin red -> ok (0.0064); J helix red -> ok (0.0031); K ok; test-dive 19.
SEAM for D: bead far colour tan about (0.89,0.68,0.56) x per-bead 0.88..1.10; near (0.86,0.79,0.74) as a bead grows 6 to 20 px; lit ball hazed to the nucleoplasm (0.20,0.16,0.30) at 0.55; 11 nm; bead tier in at Z -4.90, full by -5.20 (unchanged); 3D nucleosomes at Z -6.69..-6.81; 3D helix grows Z -7.79..-7.91.
Pictures: $D/work/e/ b-0..9.png vs af-0..9.png (Z -6.9,-7.2,-7.5,-7.75,-7.95,-8.1,-8.25,-8.4, then -7.6 and -8.3 around you), sheet-before.jpg, sheet-after.jpg, s-a4.jpg (growth), s-sh.jpg (sheath on).
Untested on a headset: frame time, spool shading and stipple dissolve when worn, the sheath.

## The integrator's report

The integration is committed on dive-look in /home/user/airportnetworks/.claude/worktrees/dive and was not pushed. Picture tests: no band went from green to red. The skin and the liver went from red to green. The cell and the chromatin were red before and are worse now; each has a switch that undoes most of it (DNUC_THIN for the cell, DX_CRUMBLE for the chromatin). Draw calls did not rise at any band's middle, on the page or around you. Nothing was checked on a headset.

**Merges.** dive-a, dive-b, dive-c, dive-d and dive-e merged in that order with no conflicts: 3c981ed, cba74ee, 7a4337b, 5fbc625, c5fce8b.

**Seams and integrator edits** (commit 3cd8f0c):
- **body.js dome (#ifdef DBODY_DOME):** now ambient 0.31 and broad highlight 0.10 with exponent 8. The highlight is taken about the reflected light, the same form as liver.js's mk.lm. The old half-vector `hv` is gone.
- **picnic.js counts():** points are now `(blanket?0:1) + dots.length - (meshes ? dots.length - shadowN : 0)`. Shadow dots have no hide size, so they stay drawn when the people become meshes. test-dive H now counts 40 points in skin and liver (was 20).
- **DPAL.dnaWarm:** changed from #ffcf8a to #ffb25e (the amber of DNUC.lit). Nothing reads it yet (nucleus.js and chromatin.js use DNUC.lit), so no picture changes. Comments updated.
- **Ladder and ruler plate (scale.js):** I removed the two large plate quads. Each label now draws a soft dark lozenge in its own quad's fragment, at strength uPlA × the label's alpha squared, so faint names get almost none.
  - Peak alpha is 0.3. The ramps are on from Z 3.6 to 3.2, off from -6.5 to -6.8, and on again from -8.1 to -8.25.
  - I tried switching it off from Z -2, but the liver's and lobules' honeycomb is still light pink, so I kept it through those. On the dark wine cells it barely shows, as main-notes asked.
  - No draw added; 4 fewer triangles; when uPlA is 0 the fragment discards exactly as before.
- **DIVE.medKey:** set true in the liver, lobule and cell factories. All set factories run at every load (e2_scene and the harness), so it is always on.
  - Around you at Z -2.6, -6.45 and every hand-over, I saw no step in colour or brightness: /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/around-seams.jpg (20 tiles, before and after).
  - On the page the hand-overs look continuous: park to picnic to body, wall to liver, lobule to cell, territories to beads, beads to spools, tube to helix.

**Two faults the pictures showed, both fixed:**
- **Helix bleached (helix.js):** the 3D helix's letters were pastel and its backbones near white. A front/back colour test showed every visible face was back-facing: this frame turns the winding over, so dnucLit's frag `if (!gl_FrontFacing) base = vC*1.35+0.12` (meant only for cut faces) applied to every face. It is now `if (dot(vN, vV) < 0.0)`. The helix now shows cream backbones and calmer coloured letters.
- **Extra draw call around you (city.js):** DGR.blocksUp [3.95, 3.35] added one draw call around you at Z 3.8 (11 → 12) and about 26,000 triangles. I set it back to [3.66, 3.35]. After that, I city and J city still pass, and Z 3.8 has 10 calls on the page and 11 around you.

**New switch I added:** nucleus.js `DX_CRUMBLE = true`. Set to false, the territories fade out see-through as before instead of crumbling into opaque grain.

**Picture tests.** Baselines are from the home copy at 8e55923, in /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/base/; current runs are in integ/now/. "Steps" is the number of steps over the limit.

| band | I before | I now | J before | J now | K |
|---|---|---|---|---|---|
| earth | ok 0.0045 | ok 0.0036 | ok | ok | ok |
| river | ok 0.0020 | ok 0.0029 | ok | ok | ok |
| city | ok 0.0257 | ok 0.0219 | ok | ok | ok |
| park | ok 0.0211 | ok 0.0194 | ok | ok | ok |
| skin | RED, 18 steps, tile 0.230 | ok, 0.0259 / tile 0.146 | ok | ok | ok |
| liver | RED, 8 steps, 0.037 / tile 0.362 | ok, 0.0296 / tile 0.100 | ok | ok | ok |
| lobules | ok 0.0273 | ok 0.0262 | ok | ok | ok |
| cells | ok 0.0294 | ok 0.0276 | ok | ok | ok |
| cell | RED, 18 steps, 0.0377 | RED, 23 steps, 0.0456 (worse) | ok | ok | ok |
| nucleus | RED, 130 steps, 0.0537 | RED, 105 steps, 0.0569 | RED, -5.747 at 0.0279 | RED, 0.0212 (better) | ok |
| chromatin | RED, 35 steps, 0.0539 | RED, 50 steps, 0.0747 (worse) | RED, -6.752 at 0.0318 | ok | ok |
| helix | ok 0.0112 | ok 0.0118 | RED, -7.850 at 0.0250 | ok | ok |

K is one run over all bands (315 Z): nothing nearer the eyes than 0.35 m, before and now.

- **Cell, worse:** the cause is D's envelope-thinning stipple combined with the merge. With `DNUC_THIN = [0, ...]` the cell band is 0.0383 with 17 steps, but its worst tile rises to 0.236 at Z -5.13. The I cell failure from Z -5.1 is not cured.
- **Chromatin, worse:** the cause is D's territory grain dropping out at Z -6.56 to -6.72. The nucleus level alone measures 0.039 before against 0.080 now. With `DX_CRUMBLE = false` the stretch is 0.052.
- I left both switches at their defaults, the builder's opaque, cheaper choice, since both bands were already red; flip them if you prefer the lower numbers.
- Also passing: test-dive 19/19, `check.mjs packages/dive --load`, build `--check`, `node --check` on main.js, `engine/all.mjs --check`, `scan --check`, `release --check`, `toc --check`.

**Counts** at each band's middle Z (harness, draws/triangles/points), before → now:

| band (Z) | page | around you |
|---|---|---|
| earth 6.65 | 8/15754/19 → same | 8/23472/19 → same |
| river 5.3 | 9/11200/6473 → 9/11200/12911 | 9/14976/6473 → 9/14976/12911 |
| city 3.8 | 11/10344/6494 → 10/4008 (after the blocks fix) | 11/13354/6494 → 11/13354 |
| park 1.65 | 14/45410/6495 → 14/45410/12953 | 15/47092/6495 → 15/47092/12953 |
| skin -0.35 | 12/46765/41 → 12/46765/61 | 16/65037/6495 → 16/65037/12953 |
| liver -1.5 | 12/47285/40 → 12/47285/60 | 13/51029/40 → 13/51029/60 |
| lobules -2.7 | 7/170/21 → same | 16/34239/21 → same |
| cells -3.95 | 8/3146/6020 → same | 10/7178/6020 → same |
| cell -4.9 | 13/30040 → 13/35776 | 15/34072 → 15/39808 |
| nucleus -5.95 | 18/20018 → 18/20242 | 21/41994 → 21/46058 |
| chromatin -7.1 | 11/22612 → same | 18/38582 → 17/38562 |
| helix -8.0 | 8/14844 → 8/15840 | 13/34148 → 13/35144 |

- **Points** roughly double from the river through the park, and around you in the skin band: the park's shadow dots, undone by `DX_SHADOWS = false`. The page skin/liver points go 40 → 60 on the counts runs and 20 → 40 in test-dive H — the picnic shadow dots, now counted after the counts() fix.
- **Triangles:**
  - cell +5,700 (`DX_MITO_ROUND = 6`; 0 gives the old 20-triangle lozenge);
  - nucleus around you +4,000 (D's grown mitochondria);
  - helix +1,000 (round backbones and bond dots; `DX_HBOND = false` removes the dots);
  - city: no rise left after the blocks fix. test-dive H's around-you peak for the city is 12 draws / 39,042 triangles, the same as before.

**Pair sheets** (before on top, after below; the after row is the final build):
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-01-earth.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-02-river.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-03-city.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-04-park.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-05-skin.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-06-liver.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-07-lobules.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-08-cells.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-09-cell.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-10-nucleus.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-11-chromatin.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-12-helix.jpg
- /tmp/claude-0/-home-user-airportnetworks/3da993d0-f905-54df-b957-036a5255dd47/scratchpad/dive-review/integ/pair-around.jpg (around you, looking forward, at Z 5.3, 1.65, -1.5, -3.95, -5.95, -8.0)

The pictures are in integ/before/ and integ/after/; integ/after-first/ is the sweep from before the helix and blocks fixes. I looked at every sheet; nothing else looked worse in the after row.

**Switches** (constant, file, default, what it undoes):
- `DX_SHADOWS`, park.js, true: the shadow dots, which double the points from the river to the skin.
- `DX_BLOCKLIGHT`, city.js, true: lights kept on the blocks' footprints.
- `DX_BODY_VEIL`, body.js, true: the cut as a blended veil for about 4.6 s.
- `DX_BODY_DOME`, body.js, true: the liver's dome seen through the wall.
- `DX_BODY_FAT`, body.js, true: the fat as lobules.
- `DPIC.stage`, picnic.js, 0.55: 0 means the stage is not dimmed.
- `DX_MITO_ROUND`, cell.js, 6: 0 gives the old 20-triangle lozenge; 8 is over test H's budget.
- `DCELL_MEND` 0.75, `DCELL_FOGD` 8 and `DCELL_FOGC` 'uDMed * 1.25', cell.js: values, not on/off switches.
- `DNUC_THIN`, nucleus.js, [0.55, 0.15]: [0, …] turns off the envelope's stipple.
- `DX_CRUMBLE`, nucleus.js, true (mine): false restores the see-through fade.
- `DX_SPOOL` true, `DX_STIPPLE` true, `DX_MW` 0.12, chromatin.js.
- `DX_GROW` true, `DX_GROW_W` 0.12, `DX_HBOND` true, helix.js.
- `DX_SHEATH`, helix.js, false: true adds 1 draw and about 4,000 triangles.
- `DX_SKY`, dive.js, false: the dusk sky around you.
- `DX_PLATE_PAGE` true and `DX_PLATE_VR` false, scale.js: the labels' shadow on the page and in a headset.
- `DIVE.medKey`, set true by the liver, lobule and cell factories.

**Open:**
- The pop-sweep reds above (cell from Z -5.08, nucleus, chromatin near -6.6) and J nucleus at -5.747 (0.021).
- Neighbours fading near the room in chromatin and helix: needs a centre varying in dnucLit's vertex shader; noted in the README, not done.
- The dusk sky is off.
- The skipped proposals are listed in the README.
- The scratch worktree $D/work/c/wt-bc ($D = the dive-review scratchpad folder above) is left for you to remove.
- Docs written as asked: the README entry dated 2 December 2026; SPEC sections 5 and 6; src/README (dgrFrame(Z, t), dnaWarm, medKey always on, the cut-inside rule, the labels' shadow); a paragraph in stories.md; toc.mjs re-run.
- Release: `release.mjs` ran with VERSION still networks-v267, but version.json did not change in git; the package's new fingerprint is in packages/index.json.

**Commits on dive-look:** five merges (3c981ed cba74ee 7a4337b 5fbc625 c5fce8b), 3cd8f0c (sources and docs), c034e90 (main.js and index.json).

**Only a headset can show:**
- Frame time of everything, especially the bands already over 8.33 ms: the liver band's veil, dome and fat; the lobules' relief and grain; the cell's capsules; the nucleus's stipple and grain; the park's shadow dots and cloud shadows.
- Whether the screen-fixed stipples and the crumbling grain shimmer when worn.
- The Alps' screen-slope ridge light in both eyes.
- Comfort of the cloud shadows around you.
- The atmosphere's additive glow in AR.
- The labels' shadow in VR (off).
- The helix fix as seen in stereo.

A/B them there with the switches above.
