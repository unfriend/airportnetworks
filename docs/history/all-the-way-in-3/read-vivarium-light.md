# How the vivarium lights, shades and photographs, and what our render path allows

Source: vivarium clone at commit 659442f (MIT, "Copyright (c) 2026 Robin Witzner"), read, not run. Every number below is from the code (sourced, file named) unless marked **estimated** or **unverified**. Paths are under `src/` there, or under `/home/user/airportnetworks/` for ours.

## 0. The five things that matter for dive3
1. Their look = filmic tone mapping + sRGB output + a small linear HDR environment map with narrow bright strips + one strong warm key with soft shadow + per-material "wet" roughness and extra light terms. Only the last part (the lens) needs a post pass. **All the rest works in the headset.**
2. Our app renders with colour management off, linear output and no tone mapping (`three-compat.js` 66, 188). Their colour values cannot be copied as they are.
3. Their lens is scale-free where it counts: the circle of confusion uses (focus - z)/z, so it fits a zoom. Haze, contact occlusion, vignette-pane and glass are tied to their box and must be re-bounded or dropped.
4. A page-only post chain is allowed: a dive3-own `frame` function, targets the story owns, no shell change. No story does this today; drawlab is the precedent for own targets.
5. Shadows, pool mirror and probe are separate renders; only the probe (once) is free in the headset.

## 1. Renderer and light rig (`main.ts`, `render/lighting.ts`)
- `WebGLRenderer({antialias:false, alpha:false})`, ACESFilmic, exposure **1.1**; MSAA 4 lives on the main target (`?samples=0` turns it off).
- Shadows: PCFShadowMap, **2048²**, ortho ±7.65 x ±6.7, near 1, far 23, bias -0.000115, normalBias 0.007, radius 2.8 (leaves clamp it to 1.3). `autoUpdate=false`; refreshed when story time advances >0.076 s (about 13 Hz).
- Environment: a procedural 256x128 half-float equirect, run through `PMREMGenerator` once. Base `soft=.08+.21*up+.05*noise` tinted (.62,.78,.49); one window pane ×4/4.4/4.6, one rim strip ×3/2.7/2.2, a key blob (9 ± 4, warm), a ceiling strip ×3.4/3/2, a small sky lobe. The long thin bright shapes are what make eyes, beetles and water read as glossy.
- Lights (constructor values are overwritten every frame by `update`). Values at noon, dry (day=1, gold=0, rain=0, azimuth 0):

| Light | Colour | Intensity | Where | Night end |
|---|---|---|---|---|
| sun (Directional, casts) | 0xffdfa1 | 6.97 (mix 2.06→6.97; +2.17 dawn, +1.01 dusk; ×(1-.724 rain)) | 13.65 from target (.54,2.1,1.3), direction (-0.048, 1, -0.536): about 62° up, from behind (computed) | moon 0x8bcaff, 2.06 |
| Hemisphere | sky 0xfffddc, ground 0xa27b56 | 0.456 (mix .27→.456; +.09 rain) | | 0x75b5fb |
| fill (Directional) | 0xd0e4fa | 0.325 (mix .205→.325) | from (3.1,4,8), front | blue |
| glint (Point, decay 2) | 0xffdea6 | 5.15 (mix 2.66→5.15), distance 7.8 | (-2.2,5.25,2.1), low side | moon |
| environment | | `environmentIntensity` 0.34 (mix .131→.34) | | 0.131 |

Weather tints: dawn 0xffae5f, dusk 0xff8a66, rain haze 0xd2e6fb, evening 0xb5b3ff. So the key is about 20 times the fill: high contrast, warm key, cool fill, cool night.

Animals also get **analytic** lights in shader, not scene lights: five burrow lamps as `power*(.105+NdotL)/(.036+d²)` (`strata/patina.ts`), and contact shadows painted into textures (`strata/shadows.ts`: a 1080x900 R8 map stamped with soft ellipses under each body and limb segment; radial-gradient blobs elsewhere). Cheap, headset-usable.

## 2. Material recipes
All are `MeshStandardMaterial` + `onBeforeCompile`, or raw shaders for water and soil. No MeshPhysicalMaterial, transmission, clearcoat or iridescence lobe anywhere (grep).

**Procedural maps instead of pictures.** `craft.reliefMap(n, sample)` returns albedo plus a normal map derived from a height channel (512² or 768², anisotropy 4). Leaves: a pigment atlas (lightness, vein, chlorosis, vein thickness) plus relief atlas (gradient, smoothness), 8 tiles of 256x512 (`botany/surface.ts`). Skin, chitin, stone: 256² noise/pore maps and a 64³ spot volume.

**Gloss and wetness.** Roughness is the main control. Dry→wet (`world/material.ts`): timber .69→.42, stone .50→.31, soil .83→.61, moss .87→.64, tendril .57→.33. Wetness also darkens albedo (rock ×(1-.65 wet), roughness .81→.346) and flattens fine normals (×(1-.425 wet)). Frog skin ~.34 with per-pixel .136 to .58; frog eye .076; ant chitin .089 to .64; wing .73 with metalness .09; leaf .48; gills .59; cap .336. Dew on leaves: a 512² tile of spherical caps; a drop replaces the leaf normal with the cap normal, sets roughness .135, and darkens albedo with a bright centre (excerpt A). This one trick gives most of the "wet" close-up.

**Translucency and wrap.** Leaves override `RE_Direct`: light from behind adds `albedo*(1.38,1.10,.54)` (excerpt B). Fungi: `wrap=max(0,.24-NdotL)`, colour (.39,.256,.14). Ant cuticle and brood: a rim and back-scatter term in warm orange, plus `scatter` for soft larvae. Emissive is used for night glow (fungi .008 to .39) and wing flash.

**Glints ("studio softboxes" in the shader).** Instead of more lights, the reflected ray R is tested against fixed bright shapes: two cool slits and a broad warm lobe (excerpt C, ants). Frog eye: two `smoothstep` catchlights on the reflected direction ×1.6. Water sun sparkle `pow(dot(ray,R),318)`. These are exposure-proof, very cheap, and are what a headset viewer notices most.

**Iridescence** is only a view-angle tint (wings, excerpt D): no thin-film maths.

**Micro-relief without tangents:** screen-space derivative bump (excerpt E, frog skin and ant cuticle). `dFdx` costs little but shimmers at headset resolution; their own comment says derivatives are attenuated with distance.

**Water** (`water/pool.ts`, `field.ts`): a 384² periodic noise texture drives ripple normals; Fresnel `.037+.896*(1-cos)^4.27`; reflection = procedural canopy plus the mirror target; tannin colour by path length `depth/|V.y|`; `alpha=1-exp(-2.78*column)...`; raindrop rings and foam in the same shader. Falls are ribbon sheets plus instanced billboard droplets stretched along velocity.

## 3. The camera chain (`render/optics.ts`), pass by pass
`render()` order: scene → haze → combine → (if aperture) front + background → finish to screen. All targets half float when `EXT_color_buffer_float`. Full size = canvas W×H.

| # | Target | Size | What | Texture reads per output pixel (counted from code) |
|---|---|---|---|---|
| 1 | `main` (MSAA 4, UnsignedInt depth texture) | W×H | the scene, linear HDR | the scene's own |
| 2 | `haze` | W/3×H/3 | volumetric air: ray from depth, clipped to the glass box, 22 jittered steps; each step 1 shadow read + 3 reads of a 32³ noise for the density + 2 more for the light shafts; output in-scatter rgb, transmittance a | about 130 |
| 3 | `color` (mips) | W×H | contact occlusion (6 depth pairs on a spiral, radius `clamp(.17*scale/z,3,54)` px, off beyond z 43, floor .51) × 5-tap haze upsample; alpha = foreground blur radius /.032 | 1 + 13 depth + 5 |
| 4 | `front` (only when aperture > .225) | W/2×H/2 | gather of near-field discs, 32 spiral taps with mip = radius | 32 |
| 5 | `background` (mips, same condition) | W/2×H/2 | only the pixels behind focus, weighted, so sharp foreground does not bleed into the blur | 4 + 4 depth |
| 6 | screen | W×H | defocus (16 taps, both colour and depth, with highlight boost `spark=1+min(1.35,lum*.7)`), foreground over, glass pane (condensation 1024², rivulets, reflections), glow, vignette, night lift, ACES + sRGB, lift/grain | up to about 40 |

**Focus.** `coc = clamp(aperture*.034*(focus-z)/max(.093,z), -.016, .032)` in units of image height. Positive (front) is allowed twice as large as negative (back). Blur below .58 px is skipped. Aperture 0.2 for the whole case, up to 1 close up: `mix(1,.16,clamp((r-3)/16))` (`camera.ts` 236); portraits .5 to .74; `spread=clamp((aperture-.225)*5)`. Focus distance follows the target, with a ray "meter" that pulls focus to a nearer obstacle (`director.ts` refocus). Lens: fov 22 to 35, near `clamp(.004r,.009,.1)`, flights shrink the aperture by `1-.59*lift` while moving (worth copying: deep focus while travelling, shallow at rest).

**Glow** is not a bloom chain: two mip levels of `color` (3.8 and 6), `col += .059*max(soft-.089,0) + .019*soft`. Nearly free once mips exist.

**Haze colour:** night (.04,.137,.165), day (.155,.209,.154); light day (1,.801,.428), night (.131,.395,.625); `volume=fog*ds*(.015+.021 rain)`, `beam=...*(.033)*(1-.83 rain)`.

**Grade and grain** (after tone mapping and sRGB): `vignette col*=1.037-.84*d²`; `graded = c*(.99,.993,.971)+(.009,.013,.018)` (lifted, slightly blue blacks); grain ±0.0065 changing at 5 Hz (`floor(t*5)`), not per frame.

**Mirror** (`reflection.ts`): fixed 544x296 half float with mips; mirrored camera, oblique near plane, cropped to the pool's box; only layer-1 objects; redrawn only if the pool is visible and the camera moved or 41 ms passed (78 ms when far). Skipped underground.

**Cost drivers, for a laptop (estimated, not measured):** fill in passes 3 and 6 (about 60 depth/colour reads a full pixel), then haze (130 reads × 1/9 area ≈ 14 per full pixel), then MSAA-4 half float plus two mip generations a frame. Memory and bandwidth matter more than maths. They also stop rendering when paused and the camera is still; our page does the same already (`pageIdle`, `tools/engine/e7_app.js` 327 to 356), so grain simply freezes.

## 4. How resolution adapts (`render/resolution.ts`, `main.ts` pixels())
Pixel ratio = `scale * min(1.68, devicePixelRatio, sqrt(2,350,000/(w*h)))`: a hard cap of 2.35 MP. `scale` steps [1, .85, .7, .58]. Every 0.72 s: fps < 42 (and not locked at 30) accumulates; over 2.12 s → one step down. fps > 56 for 6.36 s → one step up; a step down within 6 s of a step up blocks further raising for 42 s. Window resize restarts the count. Only the optics targets and canvas change size.

## 5. Our render path: may a story post-process on the page?
**Yes, on the page only, inside the story's own files.** Facts:
- One shared renderer from `HOST.makeRenderer` (`tools/shell/index/03-host-and-renderer.js`); the engine asks for `antialias:true, alpha:true` (`tools/engine/e2_scene.js` 12), pixel ratio `min(dpr,2)`, `setSize` and `setViewOffset` in `resize`.
- The only scene render in a story frame is `GL.renderer.render(GL.scene, GL.camera)` in part `frame` of `tools/engine/e7_app.js` (lines 414 to about 470; `dive` takes it by `//#use frame`, `packages/dive/src/engine/e7_app.js` 88). `xrIdle` (`e5_xr.js`) has a second one, headset only.
- **Hook:** there is no render hook. `dive3/src/engine/e7_app.js` defines its own `frame` (drop `frame` from the `//#use` line), or the engine gets a new part such as `frameDraw()` next to `frameFloor` (that is a shared-engine change: rebuild all, VERSION). Do not monkeypatch `renderer.render` or use `onBeforeRender`.
- **Branch:** `if (!GL.renderer.xr.isPresenting && post) {target chain} else render()` — test `isPresenting`, not only `XR.on`.
- **Precedents:** no story, engine part or studio part does a full-screen post pass (grep of RenderTarget: priming 1x1 in `e2_scene.js` 136, picking in globe/crowds, studio thumbnails, shot tool). `packages/drawlab/src/sets/hidden.js` renders into its own targets, in XR too, and restores `xr.enabled`, `autoClear`, render target: copy that pattern.
- **Must put back every frame:** render target `null`, `autoClear`, any `toneMapping`/`outputColorSpace`/`shadowMap.*` it sets, viewport/scissor. The shell's `settle` mends only after XR frames (`if (fr) settle()`), never on the page. `docs/agents/shell.md` 316 to 334: stories that draw into a texture "put both back themselves"; renderer state is "each story's own", so reset it in `dispose()` too and dispose every target, depth texture and full-screen material (the engine's `dispose` walks only `GL.scene`).
- **Sizes:** targets follow `getDrawingBufferSize()` each time it differs (resize, DPR change, focus mode). Put the 2.35 MP cap on the targets, not on `setPixelRatio`.
- **Alpha:** the canvas is premultiplied over CSS `--scene`; the finish pass writes alpha 1 (the page clear is opaque, `applyTheme`).
- **Antialiasing:** the canvas MSAA no longer helps; the scene target needs `samples: 4`.
- **Programs:** rendering to a non-XR target uses the same programs as to our canvas (both linear, no tone mapping), so `PRIME` priming and `compile` stay valid (inferred from three's program key in `three.min.js`; not run).
- **Labels and panels:** page labels and the panel are HTML over the canvas (`#labels`, `.lbl`; `placeLabels` projects with `GL.camera`), so they stay sharp and are untouched. In-scene sprites, rings and canvas-textured planes would be blurred, hazed and graded: draw them after the finish pass (no scene depth on the canvas then: depthTest off, or compare against the depth texture) or keep none on the page. The loading card is drawn after the story frame onto the canvas, unaffected.
- **Depth:** focus and haze read depth, so points, `depthWrite:false` layers and self-written shaders need thought (their waterfall adds a colour-less depth mesh). Our page camera: fov 32, focus 3.5 units, near .05, far 50 (`packages/dive/src/engine/e2_scene.js` 15): a fixed focus distance suits `coc` well.
- **Off in XR:** the whole chain, its targets (do not even allocate in a headset-only run), grain, vignette, DoF, haze pass, contact occlusion, mirror. Keep: materials, lights, probe, painted contact shadows, glints.
- **Also off:** r128 devices (`THREE.COMPAT.rev < 150`), and probably `HOST.handheld` phones (estimated: fill).
- **Rules:** nothing in `AGENTS.md` forbids it. The ones that bind it: the renderer only from `HOST.makeRenderer` (so shared, so restore); story code uses only `HOST`'s story group; a set's `update` depends only on params and time; headset code stays common across stories (so keep the XR path the engine's). The shell rule above on restoring is the real limit.

## 6. Colour: the trap when porting
Ours: `ColorManagement.enabled=false`, `LinearSRGBColorSpace` output, no tone mapping. So: (a) `new Color(0xffe6af)` stays sRGB numbers, theirs is converted to linear: call `convertSRGBToLinear()` on ported light and material colours; (b) nothing encodes linear to sRGB at the end; (c) `#include <tonemapping_fragment>` and `<colorspace_fragment>` are no-ops to the canvas. **Recommended:** one shared chunk `d3Out(c)` (exposure, ACES, sRGB) appended to every dive3 material, switched by one uniform: headset writes finished colour; the page chain writes linear HDR and applies it in the finish pass. No renderer state, no recompile, shell panels unaffected. sRGB-tagged data textures should still decode in hardware (**unverified**; check one swatch). Their light intensities apply as they are on r187 (physical lights; our `LIT=π` factor is for the engine's two lights, which dive3 should replace).

## 7. Headset notes (estimated unless marked)
- Measured (`docs/headset-runs.md` 129): `dive` on q3x holds 90 Hz at about 82 % GPU, city and skin-to-liver about 90 %. There is little room for heavier fragment shaders.
- Likely affordable: env probe, better roughness/normal maps, softbox glints, wrap/back-light, painted contact shadows, drops on a few hero surfaces. Costly: a 2048 PCF shadow (use baked or painted), derivative bumps everywhere, multi-read pigment shaders like the frog's (about 12 reads) on large screen areas, any mirror.

## Shader excerpts worth porting (MIT: keep the notice at the top of the file)

A. Dew drop on a leaf (`botany/surface.ts`; `dew` = tile of caps: rg slope, b height, a radius)
```glsl
float drop = smoothstep(.23,.41,bead.b)*condensation;
diffuseColor.rgb = pigment * (1. - .095*wet - .37*condensation + .29*drop*bead.b);
float roughnessFactor = mix(roughness + (relief.b-.5)*.24 - .12*wet, .135, drop);
vec2 sg = grad * (1. - .89*drop) + (bead.rg*2.-1.) * drop;
normal = normalize(tbn * vec3(sg, sqrt(max(.01, 1.-dot(sg,sg)))));
```
B. Light through a thin blade
```glsl
RE_Direct_Physical(light,point,n,eye,nc,m,lit);
float lambert = saturate(.12 - dot(n,light.direction));
float scatter = saturate(.22 - dot(light.direction,eye));
lit.directDiffuse += light.color * m.diffuseColor * vec3(1.38,1.10,.54)
  * (lambert*(.32+.55*scatter*scatter)*thickness*thin * RECIPROCAL_PI);
#undef RE_Direct
#define RE_Direct leafDirect
```
C. Softbox highlights (`ants/imago/cuticle.ts`; R = reflected view ray, world)
```glsl
float soft=pow(max(0.,dot(R,lamp)),3.6/(.073+gloss*gloss));
float x=R.x+.46-.12*R.y;
float pane=(1.-smoothstep(.014,.059+.31*gloss,abs(x)))*smoothstep(.39,.73,R.z)
   *smoothstep(-.302,.137,R.y)*(1.-smoothstep(.591,.856,R.y));
float wet=(1.-smoothstep(.094,.613,gloss))*(1.+.62*grazing);
outgoingLight+=(vec3(1.,.803,.519)*soft*.506+vec3(.823,.927,1.)*pane*.374)*wet*ao*strength;
```
D. Angle-shift colour (`morpho/wings.ts`)
```glsl
float incidence = abs(dot(normal,normalize(vViewPosition)));
float flash = smoothstep(.18,.94,incidence);
diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.65,.22,.71),vec3(.62,.95,1.1),flash), blue);
totalEmissiveRadiance += diffuseColor.rgb*(blue*(.07+.36*flash)+.052)*(.045+.955*sun);
```
E. Bump from a scalar field without tangents (`frog/materials.ts`)
```glsl
vec3 fx=dFdx(-vViewPosition), fy=dFdy(-vViewPosition);
vec3 rA=cross(fy,normal), rB=cross(normal,fx); float fg=dot(fx,rA);
vec3 g=dFdx(height)*rA + dFdy(height)*rB;
normal=normalize(normal - g*(sign(fg)/max(abs(fg),1.e-10)));
```
F. Depth helpers and circle of confusion (`optics.ts`)
```glsl
float linearZ(float z){return pnear*pfar/(pfar+(pnear-pfar)*z);}
float coc(float z){return clamp(aperture*.034*(focus-z)/max(.093,z),-.016,.032);}
float rand(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
```
G. Main blur (16 golden-angle taps, `inverseSize` = 1/px)
```glsl
float blur=abs(coc(z))/inverseSize.y; if(blur<.58) return center;
mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
float lod=clamp(log2(blur*.346),0.,4.); float w=1.; vec3 sum=textureLod(picture,uv,lod).rgb;
for(int i=0;i<16;i++){ float r=sqrt((float(i)+.5)/16.); vec2 q=uv+dir*inverseSize*blur*r;
  float d=depth(q);
  float k=d<z-.035*min(z,1.4)?smoothstep(blur*r*.34-.1,blur*r*.75+.1,radius(d)):1.;
  vec3 s=textureLod(picture,q,lod).rgb; float spark=1.+min(1.35,dot(s,vec3(.3,.55,.15))*.7);
  sum+=s*k*spark; w+=k*spark; dir=spin*dir; }
return mix(center,sum/w,smoothstep(.55,1.6,blur));
```
The mip chain must exist (their `color` target: `generateMipmaps`, LinearMipmapLinear).

H. Glow, vignette, grade, grain (ACES and sRGB go between, written by hand in our app)
```glsl
vec3 soft=textureLod(picture,coord,3.8).rgb*.42+textureLod(picture,coord,6.).rgb*.58;
col+=.059*max(soft-.089,vec3(0.))+.019*soft;
col*=1.037-.84*dot(coord-.5,coord-.5);
// tone map + sRGB here
g=g*vec3(.99,.993,.971)+vec3(.009,.013,.018);
g+=vec3((rand(gl_FragCoord.xy+floor(t*5.))-.5)*.013);
```
For haze, port the loop of pass 2 (`scatter`, `optics.ts` 66 to 130) with dive3's own bounds in place of `hitGlass`, and without the shadow read if there is no shadow map.

## Not read or not checked
`render/antview.ts`, `ui/`, most of `life/` beyond the named files, isopod and brood materials beyond a few lines. Nothing was run: no screenshot, timing or headset job. "The vignette/glass pane" effect is their display case; leave it out of dive3.
