# three.js: the two copies, the compat file and the tools

Three.js stage 1 (plan row TJ) moves the app from r128 to r187 keeping today's look and behaviour. Until the flip r128
stays the default everywhere; r187 runs only where a tool is told so (`--three 187`, `THREE_REV=187`, a harness page's
`?three=187`).

## What is where

- `three.min.js` (root): r128, the vendored copy the app has always run; untouched.
- `three-r187.min.js` (root): r187 as a plain script that sets the global `THREE` with plain, writable properties (a
  getter-only namespace broke exposome's `halfSpheres`), and returns it to Node's `require` (its footer). Written by
  `node tools/three/vendor.mjs core 0.187.0`, never by hand; `--check` says whether the committed file is the one
  recorded below.
- `three-compat.js` (root): a plain script loaded right after either copy, on a page or in a Node `vm` (or, through
  `require`, a function given `THREE`). It sets `THREE.COMPAT = { rev, LIGHT, repairs, ownDepth, r128Only,
  projectionLayer }` and acts by revision. On r128 it teaches r128 r187's names (`addUpdateRange` and
  `clearUpdateRanges`, `colorSpace`, `outputColorSpace`, `copyTextureToTexture` in r187's order, `DataArrayTexture`), so
  our code can be written in r187's names only; r128's own names keep working. On r187 it keeps today's look and the
  session seam: colour management off and linear output, r128's additive alpha, depth sensing and the projection layer
  off, one pass for double-sided see-through materials, no forced opaque alpha, r128's culling, see-through order and
  rotation, and the program linked where r128 linked it; `COMPAT.LIGHT` (1 or pi) scales the lights a page sets itself.
  Its temporary repairs of r128 names our code still uses are each listed in `COMPAT.repairs` with the step that ends
  them.
- `tools/three/test-compat.mjs`: the compat file's test (in `tools/test-own.mjs`): loud probes of the r187 internals it
  leans on, the r128 half against `K.upload`, both copies giving equal results (Node `vm` and headless Chromium), a
  source guard; `--repairs` prints the repairs left, `--final` fails while any is left.
- `tools/three/count.mjs`: each story opened at load, mid-story and in explore mode, its draws, triangles, programs, GL
  errors and page errors, on either copy (`--three 187`), written as JSON lines (`--out`) and compared (`--against`).
- `tools/three/pick.js`: the harness pages' one script tag: it writes the tag of `three.min.js` or, with `?three=187` in
  the page's address, `three-r187.min.js`, then `three-compat.js`, from the folder its own address says.
- `tools/lib/three.mjs`: the Node side's one place: `threeRev()` (`THREE_REV`, 128 by default), `threeFile(rev)`,
  `threeFiles(rev)` (with the compat file), `loadThree(ctx, rev)` (into a `vm` context, or `require` with compat
  applied) and `routeThree(ctx, rev, root)` (a Playwright context's `/three.min.js` answered with that copy and the
  compat file, for the tools' `--three <rev>`). At the flip only its map of files changes.
- The tools' `--three <rev>`: `tools/smoke.mjs` (passed on by `smoke-all.mjs`), `tools/collab.mjs`,
  `tools/bench/test.mjs`, `tools/three/count.mjs` and `tools/spec/contract.mjs` (a file) answer the page's
  `/three.min.js` with that copy followed by the compat file (until step 2 the app's page loads no compat file of its
  own; the compat file runs once however often it is loaded); `tools/engine/same.mjs`, `xrsame.mjs` and `panelsame.mjs`
  take `--three <rev>` for both copies and `--b-three <rev>` for the second only; `tools/engine/shot.mjs --three <rev>`
  opens the harness with `?three=<rev>`. `--three 128` is the default: no route.

## Known on r187 with compat (step 1's findings, for step 3)

- lbi: four shader errors (a `MeshStandardMaterial` whose `vColor` is a vec4 in r187's colour chunks: the emissive line
  and the DNA's vertex `mix`); smoke `home --three 187` fails on them.
- `tools/engine/test-draw.mjs`: three LABELD checks (r187 makes a page `DataTexture(null)` with `texStorage2D` and sends
  whole pages; its look and its context restore differ).
- Programs: r187 keys a program by whether its material is see-through (`OPAQUE`), so a story has one to seven more.
- GL error 1281 at starter-net's explore and drawlab's load; drawlab's console `computeBoundingSphere` NaN (r187 computes
  a geometry's sphere for its sort even with `frustumCulled` false); mutation's cones 64 triangles fewer (r187 drops a
  cone tip's degenerate triangles).
- Not decidable by `count.mjs`: starter-protein's draws at mid and in explore vary on r128 alone (9 to 18 in explore,
  a fixed clock too).

## Recorded values

`vendor.mjs` reads and writes these rows; edit them only by running it.

| What | Value |
| --- | --- |
| `three@0.187.0 integrity` | `sha512-Qiu7R+Cmh8CstZsY1uJOSWnVlfo7ZtNLV7mF8Jltk3LB3AtDu9cRZlcnRKkAk8Y4z6KKw35z7Y7Urd7jWY8etA==` |
| `three-r187.min.js sha256` | `59cb383bd16b3d562bc7f0adf9a88f8abcc6c87d670a75754c1cdf0c28b6a6f1` |
| `three-r187.min.js from` | `three@0.187.0, esbuild@0.25.12` |
<!-- recorded:end -->
