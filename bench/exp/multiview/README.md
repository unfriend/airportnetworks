# The multiview experiment

Not part of the app. One small test page, `mv.html`, that draws a stand-in for the near-empty story hello's frame
(17 separately drawn objects, about 59,000 triangles, one directional and one ambient light, placed 1.2 m in front of
the head as the session's first frame finds it) with three.js r128 (the app's own `three.min.js`, from the site's root)
or with three.js r187 (vendored in `three-r187/`), and measures itself on the headset. The question: would a newer
three.js, above all WebXR multiview (both eyes drawn in one pass), make a headset frame cheaper? Since 14 December 2026 also:
would r187's `WebGPURenderer` on real WebGPU (`r=webgpu`, through the WebXR-WebGPU binding `XRGPUBinding`) draw it cheaper
than its `WebGLRenderer`? ("Real WebGPU (14 December 2026)" below.) And, for slice 0 of the three.js move (plan row TJ),
what only a headset answers before the app moves to r187 (`probe=`, "The probes (slice 0, 14 December 2026)" below).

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
| `gl` | `1` (default), `0` | count every GL call in one window (`0`: never; the WebGL rows' times are the same either way, since a `measure` never overlaps a counting window) |
| `n` | `0` to `5000` | extra small cubes, each its own draw (shared geometry and material) |
| `aa` | `1` (default), `0` | antialias |
| `mode` | `ar` (default), `vr` | the session |
| `layer` | `auto` (default), `base` | `base` hides WebXR projection layers, so r187 uses the `XRWebGLLayer` r128 uses (ignored with a note for `r=webgpu`) |
| `fov` | `0.5` (default) | fixed foveation, as the stories set it |
| `hz` | `120` (default), `0` | the frame rate asked for (`0` leaves it) |
| `win` | `5000` (default) | the window, in ms |
| `out` | `linear` (default), `srgb` | r187's output colour space. `linear` draws as r128 does (the default for every variant, `r=webgpu` too, for parity). With `srgb` (three.js's own default) `WebGPURenderer` draws the scene into a half-float target of its own and copies it to the headset's layer in an extra full-screen pass (on WebGL 2 its context then has no antialias; on WebGPU one such pass an eye, with no MSAA on the session's target); `WebGLRenderer` converts in its shaders |
| `probe` | `nolayers`, `baselayers`, `quad`, `quadfront`, `noquad`, `scale`, `depth`, `nodepth` | slice 0 of the three.js move: r187's `WebGLRenderer` only (`three=new`, `r=gl`; anything else runs the plain variant with a note); "The probes" below. `layer=base` is ignored with a note beside a probe |
| `vs` | `0.7` (default), `0.1` to `1` | `probe=scale` only: the view scale asked of every view each frame (`requestViewportScale`), as our automatic quality's lowest rung (0.9, 0.8, 0.7) |
| `fs` | `1` (default), `0.1` to `2` | `probe=scale` only: the framebuffer scale factor (`renderer.xr.setFramebufferScaleFactor`, which r187 gives `createProjectionLayer`), as our Resolution auto's 0.9 |

An unknown or misplaced option falls back to its default and says so in `notes` (`r=wbgpu unknown: r=gl used`; `r`, `mv`, `ts`
and `out` with `three=128`; `probe` with `three=128` or another renderer, an unknown `probe`, `vs` or `fs` without `probe=scale`), so a row's name never hides a typo; the variant's short name (`variant`, `status`'s *mode*) shows
what really ran.

What changes besides the renderer: r187's `WebGLRenderer` draws into a WebXR projection layer where the browser has
one (r128 an `XRWebGLLayer`), draws eye by eye (r128 object by object, both eyes for each), and manages colour
(sRGB output, physically based light units): its colours and brightness differ from r128's. That does not matter here.
`WebGPURenderer` turns every material into a node material; `ShaderMaterial` and `onBeforeCompile` do not work there,
and many of the stories use them. It also draws points 1 px on both backends (the scene's `Points` with `size` 0.006 too).

## What the page measures

Per window while in the session: frames, mean, p50, p95, p99 and longest ms between frames (the XR frame times),
missed frames (longer than 1.5 frames), the ms of the whole XR frame callback (three.js's own XR work and the page's
loop, which renders; `performance.now` steps 0.1 ms here, said as `timerStepMs`), the ms inside `renderer.render`, the
renderer's draw calls and triangles. The second window (or the first after it in which no `measure` collects), and every
twelfth after that, also counts every GL call (each method of the context wrapped for that window only, so its times are
flagged `gl: true`; `gl=0` turns it off). A `measure` never overlaps such a window: it waits for the window's end before it
starts collecting (none begins while it collects), and says so in `glCountedFrames` (always 0), so the wrapped calls never
slow a WebGL row's figures against a WebGPU row, which has no GL calls to wrap. Its settle before collecting is 1 s, 3 s for
`r=webgpu` (three.js makes its WebGPU pipelines synchronously on the first frames that need them). Multiview is never claimed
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
`errors`, `firstError` and `lost` (uncaptured WebGPU errors and a lost device, through three.js's own `renderer.onError` and
`renderer.onDeviceLost`, which its `device.onuncapturederror` and `device.lost` call), `drawn` (no error and no loss),
`active` (all of these true together, `drawn` included: three.js counts a draw whether or not its pipeline or pass was valid,
so a row with an error reads not active whatever its draws say) and `refused` (why nothing is measured, in words).
`session.layer` adds `binding`, `colorFormat`, `fovSupported` and `depth`; foveation is `session.layer.fov` (set by the page
on the session's projection layer after the session starts, for every r187 variant, only where the layer has
`fixedFoveation`: r187's WebGPU path sets none itself, and `XRManager.setFoveation` just assigns it, so on a layer without the
attribute it would read back as applied; there `fov` is `null`). Until 14 December 2026 the page did not do so for
`WebGPURenderer` on WebGL 2 (`r=gpu`, `mv=1`), which sets foveation before its layer exists: those rows of 1 December had the
layer's own default foveation, it seems, not 0.5 (the headless test's pretend layer then read 0; those jobs' `session.layer.fov` says which). The GL rows' `session.layer.asked` is what three.js asked of `XRWebGLBinding.createProjectionLayer` (texture type,
colour and depth formats, scale). The GL-call count, `mv` and `contextAA` do not apply there and read *not applicable ...*,
never 0 or false.

What the two layers differ in, besides the API (read them side by side in the write-up): r187's WebGPU layer is made with a
colour format only (`createProjectionLayer({ colorFormat })`, `XRManager.js` 759-761), three.js draws depth into an array of its
own and gives the compositor none (`session.layer.ignoreDepth`), while the GL layer is made with a depth format and three.js
uses the layer's depth (`XRManager.js` 1280-1285); the colour format may differ (`rgba8unorm` or `rgba8unorm-srgb` against GL's
`RGBA8`), and so may the layer's size (each binding's default scale). So `session.layer.w`, `h`, `ignoreDepth`, `colorFormat` or
`asked`, and MSAA (`webgpu.samples` and `session.target.samples`) go into the write-up for every row. MSAA can differ by itself:
in WebGPU's compatibility mode three.js draws with none (`WebGPUBackend.js` 205-232), against 4 on the WebGL rows; then only an
`aa=0` pair is compared. The script ms is still the whole XR frame callback and *render* the ms
inside `renderer.render`; on WebGPU that is three.js encoding the frame's passes into command buffers and submitting them to
the GPU's queue (with `ts=1` also asking for the last frames' timestamps), so the GPU's own work is not in it, as on WebGL
the driver's is not. With `ts=1` each window adds `gpu` (`samples`, `mean`, `p50`, `p95`, `max` in ms): the GPU's own time of
three.js's render passes in a frame, read with timestamp queries (`trackTimestamp`, `resolveTimestampsAsync`; one value a
resolve, the last frame's passes at the time, and a resolve is asked only when none is pending, so `samples` is a fraction of
the frames), which is not VrApi's *GPU busy* (the share of the headset's GPU in use, compositor and other apps included).
Chrome rounds timestamp queries (to 100 µs by default), so a mean or a p50 holds but a small difference between two rows does
not. A device without `timestamp-query` reads `webgpu.timestampQuery` false, `trackTimestamp` false and `webgpu.ts.err` says so;
read those first. Where a page preview was drawn before the session, the session's first resolve (which may still hold a
preview frame) is dropped. The timestamps add a write to every pass and a resolve (a copy and a buffer map) every few frames,
which can change the frame's pacing and the GPU's tiling as well as script: compare script ms, frame mean, p95 and missed frames
only between rows without `ts=1`; a `ts=1` row gives the GPU ms and nothing else.

The binding's `getViewSubImage` is wrapped only until its first sub-image is recorded, then put back, so the WebGPU rows carry
no wrapper a frame that the WebGL rows lack.

Every row (since 14 December 2026, slice 0 of the three.js move) also carries, in `report` and in each `measure` result:
`ext`, the WebGL 2 context's extensions as the browser offers them, read once at start before any session and never enabled
(`want`: `KHR_parallel_shader_compile`, `WEBGL_multi_draw`, `EXT_disjoint_timer_query_webgl2`, `OVR_multiview2`,
`OCULUS_multiview`, `EXT_color_buffer_float`, `EXT_color_buffer_half_float`, `WEBGL_compressed_texture_astc`,
`EXT_texture_filter_anisotropic`, each true or false; `all`, `getSupportedExtensions()`; `maxSamples`, `maxTexture`,
`renderer`, `version`, `glsl`; `attrs`, the context's attributes, read again each time); `programs`
(`renderer.info.programs.length`); and `glErr`, the GL error flags (`now`: drained by this read, at most 16; `reads`, `total`
and `codes`: since the page loaded). `getError` is read only in a `report` and once after a `measure`'s frames (and, with
`probe=quad`, around the first quad write), never each frame, since each read waits for the GPU process: a row's figures are
what they were before. A `three=128` row gives the extension list r128's context has. WebGPU rows say *not applicable*.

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
   run it says so in `status`'s *why* (phase *held*): that is the finding, nothing to press. The relay keeps only the first 80
   characters of *why*; the whole sentence is in a failed `measure`'s error and in `node tools/bench/bench.mjs send report
   --need any --hs mvtest01` (`webgpu.refused`). A request the browser refuses for want of a person's press (`NotAllowedError`)
   is not a refusal of WebGPU: the page stays at *enter* with the words in `press.err`, and the helper's next press tries again;
   only `NotSupportedError` (no session with the `webgpu` feature) or a failure of three.js's own set-up holds it.
3. Each variant: `node tools/bench/bench.mjs send measure sec=20 --need any --hs mvtest01 --label "<variant>"` (on a refused
   `r=webgpu` page it fails at once with the refusal's sentence), then
   `node tools/bench/bench.mjs show <id> --json` for every figure (the Markdown table has the frame times), and
   `node tools/bench/bench.mjs send vrapi sec=25 --to adb --hs <the Quest's id>` for the GPU's busy share.
4. The next variant: `node tools/bench/bench.mjs send set name=go value='three=new&n=0' --need any --hs mvtest01`
   (the page moves after its result has gone back; the helper presses Enter again).
5. Back to the app: `node tools/bench/bench.mjs send open --to adb --hs <the Quest's name or id>`. Always, on every Quest that
   was moved, also after a failure: while a Quest shows this page its own bench page is gone (its automatic plans do not run and
   other jobs for it wait or fail), and the helper does not bring the app back by itself, since this page counts as a bench page.
   `mvtest01` and `mvtest02` stay in `status` for up to ten minutes after.

The adb helper keeps the Quest's own page id from the app's bench page (the test page names none, so the helper's jobs still go
by the Quest's name); the test page asks as `mvtest01` (or its `id`), with its boot time and a heartbeat every 10 s as the app's
bench page does (`tools/bench/SPEC.md` 34.3), so a relay restart marks its job lost and `bench.mjs cancel` reaches it.

The helper's own jobs work on whatever the headset shows: `send trace sec=10 --to adb --hs <the Quest's id>`,
`send vrapi sec=30 --to adb --hs <the Quest's id>`, `send devshot n=1 --to adb --hs <the Quest's id>` (the scene's panels are
readable in a device screenshot). `send measure ... --trace` does not fit this page: it posts its trace job to the measuring
job's headset, `mvtest01`, which has no adb helper; and a trace slows what it traces, so the plan takes its traces apart from
the measured rows.

## Testing it here

`node tools/bench/multiview-test.mjs [--relay] [--only gl|webgpu|probe] [--grep <text>] [--verbose]`: every variant headless with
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

Every variant's report must carry `ext` and `glErr` in their shape. `--only probe` runs each `probe=` value on the plain pretend
headset (Chromium has no quad layers, no `requestViewportScale` and no depth: each probe must say so and run on) and on
pretend ones that have them: `quadfake` (`createQuadLayer`, `getSubImage`), `vscale` (`requestViewportScale`, honoured by the
pretend `getViewSubImage`), `depthfake` (gpu-optimized depth, a texture array of two 160 x 90 R8 layers), `depthThrow` (the
depth throws `InvalidStateError` from its 301st call on, as after a sleep) and `strict` (the Layers spec's refusals: a projection
layer without `layers`, a base layer with it; the page must hold with the sentence). The page errors a probe expects there: only
`depthThrow`'s *depth sensing is not running*, once a frame; the pretend depth's rows also show `INVALID_OPERATION` in `glErr`
(r187's occlusion mesh, "The probes" below), which the test prints and does not fail.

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
`three=new&r=webgpu&ts=1`, each at `n=0` and `n=200`, 20 s a row, VrApi beside each row (`vrapi sec=25`, with the battery's
level and temperature), a device screenshot after each WebGPU row and its `r=gl` twin (whether sprites, points, lines and
the panels drew), `aa=0` rows for `r=gl` and `r=webgpu` at `n=200` (the only pair compared if MSAA differs), the WebGL and
WebGPU rows taken in turns and the `n=200` pair taken again at the end (`r=gl`, `r=webgpu`, `r=gl`: the spread between the
`r=gl` runs is the noise floor, and heat falls on both renderers alike), and a trace (`trace sec=10`) at `n=200` for `r=gl`
and `r=webgpu`, apart from the measured rows. If immersive AR with the `webgpu` feature is refused, the comparison is made in
`mode=vr` on both renderers, never AR against VR. Read script ms and missed frames against `r=gl`, VrApi's CPU and GPU busy
against each other, and `ts=1`'s GPU ms as the GPU's own cost of three.js's passes (comparable between WebGPU rows only).
First look at `webgpu.active`, `backend`, `session.layer` and `samples` in the result: a row that is not active is not a
WebGPU measurement, whatever it says. Quest 3 numbers on q3x and on q3u each against their own baseline; a Quest 2 row is
noted only.

## The probes (slice 0, 14 December 2026)

Why: slice 0 of the three.js move (plan row TJ, `docs/plan.md`): before the app moves to r187, the questions only a Quest
answers, asked of r187's `WebGLRenderer` on this page, with no change to the app. The owner's word on occlusion: "Ours, plus one
test job showing r187's own", which is `probe=depth`. Each value adds what it needs to the plain `three=new` row and records
what it found under `probe` in `report` and in every `measure` result; none mends what it finds. The row plan the measuring
agents follow is kept with their brief, not here.

Every probe records: `asked` and `granted` (the session's features), `layersFeature`, `projectionLayerOffered`
(`createProjectionLayer` on the binding), `renderState` (its layers' kinds, or its base layer), `updateRenderState` (three.js's
first eight calls: after how many frames, the keys, the layers' kinds, a throw), `setSession` (`ok`, or the error and where),
`frames` (the XR frames that came) and `drawnFrames` (those that reached the page's loop), `lastFrameMsAgo`, and `uncaught` (the
first six uncaught errors; `uncaughtAll`, how many). A session three.js cannot set up, or one the headset refuses for what the
probe asked, holds the page: phase *held*, the sentence in `status`'s *why* (its first 80 characters), a `measure` fails at
once with it, `report` has the whole record, and the helper does not press again. The scene's panel shows one line of the probe
(readable in a device screenshot).

| `probe` | What it does | What it records | Here (software GL) |
| --- | --- | --- | --- |
| `nolayers` | asks the session without `layers`. r187 still makes a projection layer, since it checks only that `createProjectionLayer` exists (`three.module.js` 14172, 14229), never the feature | `createProjectionLayer`: called, what came back (kind, size, array length, `ignoreDepthValues`) or its throw; `subImages`: three.js's first four `getViewSubImage` and four after 480 calls (viewport, textures), or a throw; `updateRenderState`'s throw | the pretend headset takes it (`XRProjectionLayer`, drawn); `strict`: `NotSupportedError`, held |
| `baselayers` | the other direction: `layers` asked, the projection layer hidden (as `layer=base`), so r187 sets a `baseLayer` in a session with `layers` | `updateRenderState`'s keys and throw, `renderState` | taken; `strict`: refused, held |
| `quad` | our Sharp text's quads beside r187's projection layer, behind it (our default). `index.html` about 2836-3040 mirrored: a `local` space and the session's `updateRenderState` taken before three.js has the session; at three.js's call with `{ layers }` (r128 gives `{ baseLayer }`, which ours waits for) two quads (1024 x 1200 and 1024 x 176, RGBA8, mono) made from a second `XRWebGLBinding` of the same context and put in before its layer; placed each frame from their meshes (half extents on Quest Browser), written when empty, asked (`needsRedraw`) or changed (the foot shows each window's figures), the GL state put back; the mesh then cuts its hole. The same canvases as ordinary meshes on the left, for a device screenshot side by side: text from 36 down to 9 px, monospace, one-pixel lines and circles | `quad`: `made`, `err`, `list` (the layers as put in), `renderStateNow`, `secondBinding`, each quad's writes and `quality`, `writes`, `writeErrs`, `subFails`, `redraws`, `placed`, `placeErr`, `writeMsMean`, `glBefore` and `glAfter` (the GL flags around the first write) | Chromium has no `createQuadLayer`: `made` false, `err` says so, the row runs on; `quadfake`: `[quad, quad, projection]`, written, no GL error |
| `quadfront` | the same, in front of three.js's layer (our `front`); the mesh draws nothing | the same | `[projection, quad, quad]` |
| `noquad` | the twin for the quads' cost: the same four meshes and canvases, no quad layers | `quad.made` false, `err` names it | layers `[projection]` |
| `scale` | `requestViewportScale(vs)` on every view each frame, through the frame's `getViewerPose` dressed once a frame object (as our `aqView`; the Quest reuses one frame object); `fs` sets the framebuffer scale factor before the session. r187 itself never asks a view scale; it takes `getViewSubImage`'s viewport (14627) | `scale`: `api`, `recommended`, `requests`, `threw`, `err`, `dressedFrames`, `subImages`, `cameras` (three.js's eye viewports now), `eyeFull`, `ratio`, `shrunk`, `layerAsked` (the projection layer's init), `target` | no `requestViewportScale`: `api` false, `ratio` 1; `vscale` with `vs=0.5`: `ratio` 0.5, `shrunk`; `fs=0.5`: `scaleFactor` 0.5 asked |
| `depth` | asks `depth-sensing` (gpu-optimized only, r187 reads no other; formats and `matchDepthView` as the app's), so r187's own occlusion runs: it reads `getDepthInformation` each frame (14687) and draws a mesh that writes the room's depth first. Seven tall posts (0.08 x 4 m) from 0.3 to 4 m away, so the room cuts some wherever the headset lies (seven draws more) | `depth`: `granted`, `usage`, `format`, `type`, `active` (`hasDepthSensing`), `texture`, `renderStateNear` and `Far`, `info` (`getDepthInformation`: calls, nulls, not valid, valid, the first one's fields, throws, the first and last throw) | granted, no depth: inactive; `depthfake`: active, the depth mesh drawn once an eye, `INVALID_OPERATION` (below); `depthThrow`: frames go on, nothing drawn |
| `nodepth` | the same scene and posts without depth sensing: the twin for depth's cost | `depth.granted` false | |

What the test found already (software GL; the Quest decides):

- r187's animation loop asks for its next frame before it runs one (`WebGLAnimation`, `three.module.js` 9 to 32). A throw in its
  frame (`getDepthInformation` after a sleep, the throw the plan expects) does not end the loop: frames go on, each one throws
  before the page's loop runs, nothing is drawn (`drawnFrames` stops while `frames` climbs) and one uncaught error comes a frame.
  On a headset that would be a frozen or empty view in a live session. A `report` after a sleep shows which.
- r187's occlusion mesh's shader writes only `gl_FragDepth` and no colour (`_occlusion_fragment`, 13608), with its material's
  colour writes left on. Chromium refuses that draw (*GL_INVALID_OPERATION: glDrawElements: Active draw buffers with missing
  fragment shader outputs*), so in a Chromium browser r187's occlusion may write no depth at all. Whether Quest Browser
  refuses it too: the depth row's `glErr` (`INVALID_OPERATION` in `codes`) and its device screenshot (are the posts cut by the
  room?) say.

Reading a probe row: `probe.setSession` and `held` first (did the session start?), then `renderState` and `updateRenderState`
(what three.js gave and what the browser kept), then the probe's own fields, `glErr` and `frames` against `drawnFrames`. A
cost is read only between twins measured in turns on one headset: `quad` and `quadfront` against `noquad`, `depth` against
`nodepth`, `scale` against `three=new&n=0`.

## What the Quest 3 said (14 December 2026)

Quest Browser 158, immersive AR at 120 Hz, the same pixels an eye in every variant, antialias on, 20 s a row (about 2,400 frames), q3x (`mvtest01`, jobs `20261214-192528-bfyq` to `20261214-194638-r3hk`) and q3u (`mvtest02`, jobs `20261214-192528-n5vo` to `20261214-194656-d8cr`). Each cell is q3x / q3u. Script is the whole XR frame callback. The `r=gl` figures at 200 cubes are three runs (rows 3, 15 and 17); their spread is the noise floor: script 0.19 / 0.22 ms, missed 1 to 5. `r=webgpu` at 200 cubes is two runs (rows 4 and 16). Foveation: 0.5 on `r=gl`, 0 on `r=gpu` and r128, not set on `r=webgpu` (see "A fault of the page", headset runs part 75).

| Variant | script ms, 0 cubes | script ms, 200 cubes | missed in 20 s at 200 | frames in 20 s at 200 | VrApi GPU busy at 200 | VrApi CPU busy at 200 |
|---|---:|---:|---:|---:|---:|---:|
| r128 `WebGLRenderer` | 0.81 / 0.79 | 3.53 / 3.93 | 4 / 10 | 2398 / 2395 | 69 / 59 % | 41 / 39 % |
| r187 `WebGLRenderer` | 0.87 / 0.86 | 2.56 to 2.75 / 2.51 to 2.73 | 1 to 5 / 1 to 5 | 2395 to 2409 / 2406 to 2410 | 58 to 67 / 57 % | 32 to 35 / 34 to 36 % |
| r187 `WebGPURenderer` on WebGL 2 | 1.27 / 1.34 | 3.20 / 3.49 | 45 / 66 | 2346 / 2291 | 73 / 61 % | 39 / 36 % |
| the same with multiview | 1.20 / 1.32 | 2.72 / 2.94 | 3 / 3 | 2398 / 2397 | 69 / 61 % | 36 / 35 % |
| r187 `WebGPURenderer` on WebGPU | 1.93 / 1.53 | 3.10, 2.88 / 3.03, 3.13 | 71, 70 / 50, 27 | 2312, 2313 / 2290, 2287 | 77 / 71 % | 41 to 42 / 39 to 40 % |

On WebGPU:
- With antialias off (rows 5 and 6): missed 63 / 64 against `r=gl`'s 3 / 3; GPU busy 74 / 65 % against 56 / 48 %.
- GPU time of three.js's own passes (timestamp queries, `ts=1`): 1.86 / 1.52 ms at 0 cubes and 2.25 / 2.34 ms at 200 (p95 4.46 / 2.69 and 4.59 / 4.33).
- Points draw 1 px; sprites, lines and panels draw.

Traces at 200 cubes (10 s, traced times read higher), a frame:

| | r187 `WebGLRenderer` | r187 `WebGPURenderer` on WebGPU |
|---|---:|---:|
| frames in 10 s | 1203 / 1197 | 1100 / 1101 |
| script | 2.85 / 2.79 ms | 3.39 / 3.29 ms |
| main thread busy in all | 6.19 / 6.15 ms | 4.24 / 4.15 ms |
| main thread blocked in 10 s | 2993 / 3014 ms (mostly the GPU fence) | 186 / 180 ms |
| GPU process's main thread | 2.13 / 2.15 ms | 3.57 / 3.65 ms |

Read: real WebGPU runs in the headset session (`XRGPUBinding`, Adreno 7xx, no errors), but on both Quest 3s it is no cheaper than r187's ordinary renderer. The page's main thread no longer waits for the GPU fence, but the GPU process spends about 1.5 ms more a frame, the GPU is 10 to 14 points busier, and 4 to 5 % of the frames are lost at 200 cubes. The 1 December rows of `WebGPURenderer` on WebGL 2 repeat within about 0.3 ms; they ran at foveation 0, today as then.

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
