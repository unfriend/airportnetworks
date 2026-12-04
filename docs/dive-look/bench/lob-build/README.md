# The lobules' build, 4 December 2026: its scripts

Copies from the cloud session's scratchpad; paths inside them point there (the clock's `diveZ` came from
`dive-ft/clock.js`, a copy of `packages/dive/src/sets/dive.js`'s bands): change them before a script runs.

- `proof.mjs`: the pixel proof in the harness, one page a bundle (`node packages/dive/src/build.mjs --harness --out
  <file>`): the headset's view (fov 96, pitched down 17.7 degrees), a list of recording seconds and looks, configs of
  bench switches (`window.HOST.bench.ab` stubbed, `diveDx()` called), the first config the reference; `REF=<bundle>`
  compares a second build too; `SAVE` writes picture pairs. The adopted build was proved with
  `CONFIGS='[{"name":"adopted","ov":{}},{"name":"old","ov":{"dive.dx":"mito22,warp0,octbrk"}}]' REF=<HEAD's bundle>`.
- `mk.mjs`, `check-overlay.js`: the plans and their guard (the job fails unless the dive on show is the overlay's
  fingerprint with the switches); `sav.json`, `dec.json`, `conf.json`, `opts.json`: the four jobs' plans.
