# Vendored libraries: one record, the checks, the cross-checks

Plan row VL (the owner, 16 December 2026, *Three tiers*; why: `docs/history.md`, "Vendoring: the three tiers"; the rule:
`AGENTS.md`, Conventions; how to add or update one: `docs/agents/releases.md`, "Vendoring: the three tiers").

- **Run time**: a third-party library reaches the app only as a vendored file recorded in `manifest.json`, loaded only
  where it is used. No framework, bundler, package.json or CDN.
- **Build tools**: pinned npm packages installed outside the tree against a committed lock (`esbuild-lock.json`:
  esbuild 0.25.12 and its platform packages, each with its sha512 integrity, `npm ci --ignore-scripts` into the run's
  temporary folder), never a dependency.
- **Tests**: pinned libraries fetched into the system's temporary folder against `cross-lock.json` (`cross.mjs`), and
  since 20 December 2026 Playwright for the push tier on GitHub against `playwright-lock.json` (`playwright.mjs`).

## The files

| File | What |
| --- | --- |
| `manifest.json` | every vendored library: `id`, `name`, `package` and `version` (or `git` and a commit), `fromPackage` when another package carried the bytes (fflate in three.js r128), `integrity` (npm's sha512), `source`, `licence`, `licenceFile` or `licenceNote`, `how` it was made, `made` (a build's inputs), `usedBy`, `readme` (a README whose hash rows must agree), `load` (how `--check` runs it), and `files` (`path`, `sha256`, `from` inside the package or a URL, `change`: `bundled`, or `no-source-map` for PeerJS, whose last line is left out). A library with no npm package or git commit names its `origin` (the fonts: Google Fonts, Debian's packages). `roots`: the vendored folders, every file under them recorded. `packs`: npm packs a build reads (ktx-parse, zstddec and fflate for the add-ons' licence texts), recorded at their first run. |
| `manifest.mjs` | reads and writes the manifest (`recorded`, `record`, `fileOf`, `specOf`, `save`: one file record a line); `writeLock` and `installLock`, the npm locks the tools install from (`npm ci --ignore-scripts`, every integrity checked). |
| `vendor.mjs` | `--check`, `--sources`, `--outdated`, `record <file>`, `--list` (below). |
| `three.mjs` | three.js r187's builds and checks (`core <version>`, `addons <version>`, `--check`), moved here from `tools/three/vendor.mjs`, which still runs it (`tools/three/README.md`). Its values are the manifest's. `--esbuild-lock` writes `esbuild-lock.json` again after `ESBUILD` changes. |
| `esbuild-lock.json` | npm's lock of `ESBUILD` (27 packages: esbuild and its platform packages, every sha512); a build installs it into its own temporary folder and runs `esbuild/bin/esbuild` from there. 17 December 2026: `core 0.187.0` from it gave `three-r187.min.js` byte for byte, and `addons 0.187.0 --out <tmp>` the 14 add-ons (apart from the tool's path in their header line, `tools/three/vendor.mjs` in the committed copies). |
| `cross.mjs`, `cross-lock.json` | the cross-checks of our science maths with pinned libraries (`docs/agents/testing.md`, "Cross-checks with pinned libraries"). The lock is npm's own, written by `cross.mjs --lock` from `PINS`; it is named so no tool takes the repository for an npm project. |
| `playwright.mjs`, `playwright-lock.json` | Playwright for the push tier on GitHub (20 December 2026; `.github/workflows/push-tier.yml`, `docs/agents/testing.md`, "When the suites run"): `--install <dir>` runs `npm ci` on the lock (2 packages, playwright and playwright-core, each with its sha512) in a folder outside the tree; `--lock` writes it from `PLAYWRIGHT`. The cloud machine's tools use its own copy of the same version. |

## The commands

- `node tools/vendor/vendor.mjs --check` - offline, under a second, in `tools/test-own.mjs`: every recorded file there
  with its sha256; a README that lists a file's sha256 on its line says the same; every file under the manifest's
  `roots` (the vendored folders, their subfolders too; a `README.md` excepted) recorded, and each root holding a
  recorded file, so a removed record or a folder no record names is noticed; each licence file there; the three npm locks
  (every package with a version, an address and a sha512 integrity; esbuild's the version `three.mjs` names, Playwright's
  the one `playwright.mjs` names); the plain
  scripts run in a Node `vm` (`load.how: 'script'`: `load.after` first, `load.globals` set, `load.strip` taken out once,
  then `load.expect` must be true); `three.mjs --check` for `load.how: 'three'` (r187's core and add-ons). Exit 1 on a
  failure.
- `node tools/vendor/vendor.mjs --sources` - network: each copied file against its source, the npm package packed into a
  temporary folder (its integrity the manifest's) or the git file fetched; the 16 bundled files are left to
  `three.mjs`, the 13 font files (copied from an `origin` with no fixed address) are *n/a*. 16 December 2026: all 30
  copied files the same. Offline: skipped, exit 3.
- `node tools/vendor/vendor.mjs --outdated` - network (`npm view`; for a git library `git ls-remote` and a fetch of the
  two commits without their files): each library's newest version, how many releases behind, how old ours is; then the
  packs, esbuild and the cross-checks' pins; a library with only an `origin` (the fonts) is *n/a*, looked at by hand.
  Updates nothing. 16 December 2026: three.js r128 96 releases behind (5.6 years), r133 (KTX2Loader, WorkerPool, the
  Basis transcoder) 85 (5.2 years), fflate 0.6.9 13 (newest 0.8.4), Basis Universal's encoder about 5 commits (38
  days), ktx-parse 1.1.0 one major (2.0.0), zstddec 0.2.0 two (0.3.4), esbuild 0.25.12 eleven (0.28.2); three.js r187,
  PeerJS 1.5.5, meshoptimizer 1.3.0 and the cross-checks' six the newest.
- `node tools/vendor/vendor.mjs record <file>...` - after copying a file in: its sha256 written into its record (the
  record, with `from` and the library's version, source and licence, is added by hand first).
- `node tools/vendor/vendor.mjs --list` - one line a library.
- `node tools/vendor/cross.mjs [--only airports,mutation,qubits] [--cache <dir>]`, `--lock` - the cross-checks.
- `node tools/vendor/playwright.mjs --install <dir>`, `--lock` - Playwright for the push tier on GitHub
  (`.github/workflows/push-tier.yml`): the lock installed by `npm ci` into a folder outside the tree, the one line it
  prints the path `PLAYWRIGHT_MODULE` takes; `--lock` writes the lock again from `PLAYWRIGHT` (keep it the cloud
  machine's own copy's version, `node -p "require('playwright/package.json').version"`).

## What is recorded (16 December 2026)

three.js r187 (`three.min.js`, `three-r187.min.js`; built), r128 (`three-r128.min.js`, `three.LICENSE.txt`), r187's 14
studio add-ons (`tools/studio/vendor-r187/`; built), r128's 12 (`tools/studio/vendor/`), r133's KTX2Loader and
WorkerPool, fflate 0.6.9 (three.js r128's copy), meshoptimizer 1.3.0's simplifier, PeerJS 1.5.5 (`peerjs.min.js`,
`PEERJS-LICENSE.txt`), Basis Universal's encoder (commit `073eb6a`) and r133's copy of its transcoder (`basis/`), and the
multiview experiment's three.js r187 ES modules (`bench/exp/multiview/three-r187/`, not the app); since 17 December the
fonts by `origin` (no npm package or git commit): B612 (`fonts/`, Google Fonts v13, the app's) and the Bliss XP room's
Liberation 2.1.5 and DejaVu 2.37 (`tools/studio/xp/fonts/`, Debian's packages; the generator's only).
