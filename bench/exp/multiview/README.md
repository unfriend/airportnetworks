# The multiview experiment

Not part of the app. One small test page, `mv.html`, that draws a stand-in for the near-empty story hello's frame
(17 separately drawn objects, about 59,000 triangles, one directional and one ambient light, placed 1.2 m in front of
the head as the session's first frame finds it) with three.js r128 (the app's own `three.min.js`, from the site's root)
or with three.js r187 (vendored in `three-r187/`), and measures itself on the headset. The question: would a newer
three.js, above all WebXR multiview (both eyes drawn in one pass), make a headset frame cheaper? Since 14 December 2026 also:
would r187's `WebGPURenderer` on real WebGPU (`r=webgpu`, through the WebXR-WebGPU binding `XRGPUBinding`) draw it cheaper
than its `WebGLRenderer`? ("Real WebGPU (14 December 2026)" below.)

The page stays until the owner says otherwise: it was deleted on 7 December 2026 at the owner's word and brought back on 14
December 2026 by the owner's choice (the WebGPU measurement beside the three.js trial).

Nothing in `index.html`, `sw.js`'s `SHELL`, `packages/` or `stories/` loads it. The relay serves it as it serves every
file under `bench/` (`relay/server.mjs`, `APP_DEEP`). The service worker leaves the page itself to the browser (it
handles only the app's own pages), but it does keep a copy of each script the page loads in the release's cache (its
network-first rule for the app's files), about 4.6 MB for r187; the next release's cache drops them.

## The variants (address options)

| Option | Values | Meaning |
| --- | --- | --- |
| `three` | `128` (default), `new` | the app's r128, or r187 |
| `r` | `gl` (default), `gpu`, `webgpu` | with `new`: `WebGLRenderer`; `WebGPURenderer` on its WebGL 2 backend (`forceWebGL`); or `WebGPURenderer` on real WebGPU, drawing the session through `XRGPUBinding` (refused in words where it cannot) |
| `mv` | `0` (default), `1` | multiview; only `WebGPURenderer` on WebGL 2 has it (since r176), so `mv=1` means `three=new&r=gpu`; with `r=webgpu` it is ignored with a note (r187: "WebGPU XR does not support multiview yet", `XRManager.js` 787-793) |
| `ts` | `0` (default), `1` | `r=webgpu` only: three.js's timestamp queries (`trackTimestamp`), the GPU's own ms of its render passes a frame |
| `id` | `mvtest01` (default) | the page's bench id, eight letters and digits: a second headset on the page at the same time takes another (`mvtest02`); kept across `set name=go` |
| `n` | `0` to `5000` | extra small cubes, each its own draw (shared geometry and material) |
| `aa` | `1` (default), `0` | antialias |
| `mode` | `ar` (default), `vr` | the session |
| `layer` | `auto` (default), `base` | `base` hides WebXR projection layers, so r187 uses the `XRWebGLLayer` r128 uses (ignored with a note for `r=webgpu`) |
| `fov` | `0.5` (default) | fixed foveation, as the stories set it |
| `hz` | `120` (default), `0` | the frame rate asked for (`0` leaves it) |
| `win` | `5000` (default) | the window, in ms |
| `out` | `linear` (default), `srgb` | r187's output colour space. `linear` draws as r128 does (the default for every variant, `r=webgpu` too, for parity). With `srgb` (three.js's own default) `WebGPURenderer` draws the scene into a half-float target of its own and copies it to the headset's layer in an extra full-screen pass (on WebGL 2 its context then has no antialias); `WebGLRenderer` converts in its shaders |

What changes besides the renderer: r187's `WebGLRenderer` draws into a WebXR projection layer where the browser has
one (r128 an `XRWebGLLayer`), draws eye by eye (r128 object by object, both eyes for each), and manages colour
(sRGB output, physically based light units): its colours and brightness differ from r128's. That does not matter here.
`WebGPURenderer` turns every material into a node material; `ShaderMaterial` and `onBeforeCompile` do not work there,
and many of the stories use them. It also draws points 1 px on both backends (the scene's `Points` with `size` 0.006 too).

## What the page measures

Per window while in the session: frames, mean, p50, p95, p99 and longest ms between frames (the XR frame times),
missed frames (longer than 1.5 frames), the ms of the whole XR frame callback (three.js's own XR work and the page's
loop, which renders; `performance.now` steps 0.1 ms here, said as `timerStepMs`), the ms inside `renderer.render`, the
renderer's draw calls and triangles. The second window, and every twelfth after it, also counts every GL call (each
method of the context wrapped for that window only, so its times are flagged `gl: true`). Multiview is never claimed
from the option: `mv.active` needs the renderer to say so, the views attached with the multiview call, and shaders
compiled with the multiview declaration; `drawsPerObject` is about 1 with it and 2 without. The session's features, frame
rate, layer type and size, and the render target's samples are in `session`.

The latest window is also drawn on the panel at the top left of the scene, readable in a device screenshot.

With `r=webgpu` the record has a `webgpu` part, read from what three.js and the binding really did, never from the option:
`backend` (`WebGPU`, or `WebGL 2` if three.js fell back), `adapter`, `compatibilityMode` (three.js draws no MSAA in WebGPU's
compatibility mode), `samples` (the renderer's MSAA samples; the session's render target's are in `session.target`),
`sessionFeature` (the session's `webgpu` feature), `bindingUsed` (a projection layer made through `XRGPUBinding`),
`preferredFormat` and `layerAsked` (the colour format), `texture` (the first view's texture as a frame hands it over: format,
size, array layers, samples), `viewport`, `viewDescriptor`, `timestampQuery`, `active` (all of these true together) and
`refused` (why nothing is measured, in words). `session.layer` adds `binding` and `colorFormat`; foveation is `session.layer.fov`
(set by the page after the session starts: r187's WebGPU path sets none itself). The GL-call count does not apply there and
reads *not applicable (WebGPU: no GL calls)*, never 0. The script ms is still the whole XR frame callback and *render* the ms
inside `renderer.render`; on WebGPU that is three.js encoding the frame's passes into command buffers and submitting them to
the GPU's queue (with `ts=1` also asking for the last frames' timestamps), so the GPU's own work is not in it, as on WebGL
the driver's is not. With `ts=1` each window adds `gpu` (`samples`, `mean`, `p50`, `p95`, `max` in ms): the GPU's own time of
three.js's render passes in a frame, read with timestamp queries (`trackTimestamp`, `resolveTimestampsAsync`; one value a
resolve, about every other frame), which is not VrApi's *GPU busy* (the share of the headset's GPU in use, compositor and
other apps included). The timestamps cost a little script themselves: compare script ms only between rows without `ts=1`.

## Running it on the Quest

The adb helper on the owner's computer finds the page by `bench=on` in its address, reads `HOST.bench.state()` and
presses `#benchEnter` (the button that starts the session) with a real input event when the phase is `enter`. The page
then takes bench jobs itself as the headset `mvtest01`, with the relay's password kept on the device for this site
(as the app's bench page does): `report`, `measure sec=<s>`, `wait sec=<s>` and `set name=go value=<address options>`
(another variant; the page moves after its result has gone back).

1. From the app's bench page to the test page: `node tools/bench/bench.mjs script bench/exp/multiview/go.js --args
   '{"q":"three=128&n=0"}' --need any --hs <the Quest's name or id>` (a relay with `--bench-scripts`). A second headset at the
   same time names its own page id in the options: `{"q":"three=128&n=0&id=mvtest02"}`, and its jobs go to `--hs mvtest02`.
2. Wait until `node tools/bench/bench.mjs status` lists `mvtest01` in a session (`ar`). With `r=webgpu` a page that cannot
   run it says so in `status`'s *why* (phase *held*): that is the finding, nothing to press.
3. Each variant: `node tools/bench/bench.mjs send measure sec=20 --need any --hs mvtest01 --label "<variant>"` (on a refused
   `r=webgpu` page it fails at once with the refusal's sentence), then
   `node tools/bench/bench.mjs show <id> --json` for every figure (the Markdown table has the frame times), and
   `node tools/bench/bench.mjs send vrapi sec=25 --to adb --hs <the Quest's id>` for the GPU's busy share.
4. The next variant: `node tools/bench/bench.mjs send set name=go value='three=new&n=0' --need any --hs mvtest01`
   (the page moves after its result has gone back; the helper presses Enter again).
5. Back to the app: `node tools/bench/bench.mjs send open --to adb --hs <the Quest's name or id>`.

The adb helper keeps the Quest's own page id from the app's bench page (the test page names none, so the helper's jobs still go
by the Quest's name); the test page asks as `mvtest01` (or its `id`), with its boot time and a heartbeat every 10 s as the app's
bench page does (`tools/bench/SPEC.md` 34.3), so a relay restart marks its job lost and `bench.mjs cancel` reaches it.

The helper's own jobs work on whatever the headset shows: `send trace sec=10 --to adb --hs <the Quest's id>`,
`send vrapi sec=30 --to adb --hs <the Quest's id>`, `send devshot --to adb --hs <the Quest's id>`.

## Testing it here

`node tools/bench/multiview-test.mjs [--relay] [--only gl|webgpu] [--grep <text>] [--verbose]`: every variant headless with
a pretend headset (and, with `--relay`, the bench channel end to end on a loopback relay, with a refused `r=webgpu` page as
`mvtest02`). SwiftShader's `OVR_multiview2` lacks the multisampled call r187 always uses for multiview, so the test adds a
single-sample stand-in; whether Quest Browser has the real one, and whether multiview works in immersive AR there, only the
Quest can say.

For `r=webgpu` Chromium runs with `--enable-unsafe-webgpu` (SwiftShader's WebGPU adapter, with `timestamp-query`). Headless
has no `XRGPUBinding`: the test checks the refusal in words (and two more: no WebGPU at all, so three.js falls back to WebGL
2; a headset that refuses the `webgpu` feature), then a pretend `XRGPUBinding` (a texture array of 2 on three.js's own
device, a view descriptor an eye) runs the WebGPU XR path: the backend, the binding used, both eyes drawn, timestamps with
`ts=1`. Headless Chromium's WebGPU canvas cannot always make its swap chain's image and loses the device with it (now and then
for the same page, 14 December 2026), so the test's `r=webgpu` pages draw no page preview, through a hook only the test sets
(`window.MV_TEST`); the XR frames never draw to the canvas. Whether the Quest's real binding behaves as the pretend one, only
the Quest can say.

## three-r187

`three.core.js`, `three.module.js`, `three.webgpu.js`, `three.tsl.js` and `LICENSE.txt` (MIT) from the npm package
`three@0.187.0` (`https://registry.npmjs.org/three/-/three-0.187.0.tgz`, integrity
`sha512-Qiu7R+Cmh8CstZsY1uJOSWnVlfo7ZtNLV7mF8Jltk3LB3AtDu9cRZlcnRKkAk8Y4z6KKw35z7Y7Urd7jWY8etA==`), unchanged. SHA-256:

- `three.core.js` 613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578
- `three.module.js` 104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341
- `three.webgpu.js` eafead3154ec06093f3108bddceab360f048a6fcebd7c085d5aae0ab5404bd25
- `three.tsl.js` d8f3cdb8b85b799a5631bd9a8d77e185d88ce1eb1bb051f48b332728a5423e3f
- `LICENSE.txt` 8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc

## Real WebGPU (14 December 2026)

Why: the owner asked "ok, about the three js move, why not use the new webgpu renderer?", and on 14 December the Quest
Browser 158 offered `XRGPUBinding` on q3x (Quest 3) and q2s (Quest 2), with a WebGPU adapter (Qualcomm Adreno) and
`timestamp-query` (`docs/headset-runs-2026-12-08.md`, part 73). The owner chose to measure whether three.js r187's
`WebGPURenderer` on real WebGPU draws a headset frame cheaper than its `WebGLRenderer`, on this page, on q3x and q3u. The
app's own move stays r187's ordinary `WebGLRenderer` (the owner's choice); this page is only a measurement.

How `r=webgpu` starts (r187's `src/renderers/common/`): `WebGPURenderer` without `forceWebGL`; `renderer.xr.enabled` before
`await renderer.init()`, because the backend asks for an `xrCompatible` adapter only then (`webgpu/WebGPUBackend.js`
215-219); three.js falls back to WebGL 2 by itself when WebGPU does not start (`common/Renderer.js` 905-930), which the page
reads and refuses. The session is asked with `requiredFeatures: ['webgpu']` (r187 throws without it, `XRManager.js` 739-746)
and the same optional features as the other variants (`local-floor`, `hand-tracking`, `anchors`, `layers`), the same mode
(`ar` by default); then `renderer.xr.setSession`, which makes the projection layer through `XRGPUBinding` in the binding's
preferred colour format (`XRManager.js` 759-795; the binding is made at 708-718 only where `XRGPUBinding` exists, 184), and
the same `setAnimationLoop`. No multiview there (787-793).

What to measure: the same scene (17 objects, about 59,000 triangles, two lights, `n` extra cubes) and the same windows as the
other rows: `three=128`, `three=new&r=gl`, `three=new&r=gpu`, `three=new&r=gpu&mv=1`, `three=new&r=webgpu`,
`three=new&r=webgpu&ts=1`, each at `n=0` and `n=200`, 20 s a row, VrApi beside each row (`vrapi sec=25`), and a trace
(`trace sec=10`) at `n=200` for `r=gl` and `r=webgpu`. Read script ms and missed frames against `r=gl`, VrApi's CPU and GPU busy
against each other, and `ts=1`'s GPU ms as the GPU's own cost of three.js's passes (comparable between WebGPU rows only).
First look at `webgpu.active`, `backend`, `session.layer` and `samples` in the result: a row that is not active is not a
WebGPU measurement, whatever it says. Quest 3 numbers on q3x and on q3u each against their own baseline; a Quest 2 row is
noted only.

## What the Quest 3 said (1 December 2026)

Quest Browser 157 (Chrome 157), immersive AR at 120 Hz, 3360 x 1760, antialias on, 20 s a row (about 2400 frames), jobs
`20261201-144532-y8mu` to `20261201-145442-1ylm`. Script is the whole XR frame callback (the timer steps by 0.1 ms).
`OVR_multiview2` is offered without a flag, with the multisampled call three.js needs; multiview engaged (a texture
array of 2, one draw an object, 10 shaders with the declaration).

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
