# The multiview experiment (1 December 2026): what the Quest 3 measured

A record. The experiment's page and its headless test (`bench/exp/multiview/`, `tools/bench/multiview-test.mjs`, with
three.js r187 vendored, about 4.6 MB) were deleted on 7 December 2026 at the owner's word; git history keeps them
(`git show c67518b:bench/exp/multiview/README.md` is the page's own description, its address options and how it ran on
the bench). This page keeps the numbers and the decision. Why it was run, the owner's words and the decision in brief:
`docs/history.md`, "Texture size, compressed textures and three.js r128".

## What it was

One small test page, `mv.html`, not part of the app, that drew a stand-in for the near-empty story hello's frame (17
separately drawn objects, about 59,000 triangles, one directional and one ambient light, placed 1.2 m in front of the
head as the session's first frame found it) with three.js r128 (the app's own `three.min.js`) or with three.js r187
(vendored from the npm package `three@0.187.0`, unchanged, MIT), and measured itself on the headset. The question:
would a newer three.js, above all WebXR multiview (both eyes drawn in one pass), make a headset frame cheaper? An
option `n` added up to 5,000 small cubes, each its own draw. Multiview exists only in r187's `WebGPURenderer` (since
r176), here on its WebGL 2 backend; that renderer turns every material into a node material, and `ShaderMaterial` and
`onBeforeCompile` do not work there (24 and 4 files of the app use them). The page took bench jobs itself as the
headset `mvtest01`; script was the whole XR frame callback (`performance.now` steps 0.1 ms on the Quest).

## What the Quest 3 said (1 December 2026)

Quest Browser 157 (Chrome 157), immersive AR at 120 Hz, 3360 x 1760, antialias on, 20 s a row (about 2400 frames), jobs
`20261201-144532-y8mu` to `20261201-145442-1ylm`. `OVR_multiview2` is offered without a flag, with the multisampled
call three.js needs; multiview engaged (a texture array of 2, one draw an object, 10 shaders with the declaration).

| Variant | script ms, 0 cubes | script ms, 200 cubes | an extra cube | draws at 200 | GL calls at 200 | missed in 20 s at 200 |
|---|---:|---:|---:|---:|---:|---:|
| r128 `WebGLRenderer` | 0.87 (again 0.85) | 3.65 | 14 µs | 434 | 2835 | 3 |
| r187 `WebGLRenderer` | 0.86 (base layer 0.85) | 2.51 | 8 µs | 434 | 1422 | 4 |
| r187 `WebGPURenderer` on WebGL 2 | 1.28 | 3.16 | 9 µs | 434 | 1836 | 74 |
| the same with multiview | 1.23 | 2.86 | 8 µs | 217 | 532 | 3 |

Traces at 200 cubes (10 s each, traced times read higher), a frame:

| | r128 | r187 `WebGLRenderer` | multiview |
|---|---:|---:|---:|
| script | 3.6 ms | 2.6 ms | 2.7 ms |
| main thread waiting for the GPU's fence | 1.35 ms | 2.1 ms | 1.9 ms |
| main thread busy in all | 5.9 ms | 5.8 ms | 5.7 ms |
| GPU process's main thread | 1.8 ms | 2.05 ms | 1.6 ms |
| the headset's CPU busy (VrApi) | 41 % | 35 % | 32 % |
| the headset's GPU busy (VrApi) | 58 % | 58 % | 60 % |

Read: at hello's size (17 objects) no version is cheaper, and the new renderer costs 0.4 ms more before it draws
anything. With many objects r187's ordinary renderer needs about 40 % less script an object than r128; multiview on the
new renderer is no better than that in script, and saves about a fifth of the GPU process's CPU. The GPU's own load does
not change. The main thread is not free sooner in any of them: the time script saves is spent waiting for the fence.
Not measured: transparency sorting, the sharp layer, occlusion and post-processing with multiview; a real story's
shaders (they would have to be rewritten as node materials first).

## The decision

No multiview, no upgrade for speed: three.js r128 stays until a story is bound by the script of hundreds of objects or
needs a newer feature (`docs/history.md`; `docs/handover-bench-and-frame-time.md`, "three.js").
