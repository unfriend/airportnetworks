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
- C1 taken (4 December 2026, later): `proof.mjs` gained `PAIRS` (the first config beside `REF`'s build, saved as
  `s<rec>-<config>.png` and `-deployed.png`); `c1ab.json` with `c1ab-guard.js` the A/B of the new default against
  `dive.mitoin` 1 (made by `mk.mjs c1ab 6f2f3bf0 134,136,139,141,145 dive.mitoin 1 2.5 1`); `bands-c1.js` reads the
  whole run by band against the morning's two "after" runs (`bench.mjs show <id> --json` saved as `rv-*.json` first);
  `latemat.mjs <root> <bundle>`: a material made after a text switch is on takes it after the next build step
  (`DX_NEW`; the bundle before it: `after` false).
