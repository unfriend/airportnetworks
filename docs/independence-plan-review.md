# The plan for one folder per story and a relay's own stories: the two critiques

4 December 2026. Two readers went through the first draft of `docs/independence-plan.md` (read-only); the plan as it
stands took their findings (its sections 9 and 10 say which). Kept here for their file and line lists, which the later
slices (S2, S3a, S3b) need. The review of the earlier, set-aside plan is in git at 5ab8b0c6.

## Critique 1: conflicts and the owner's words

CRITIC "conflicts": findings on the plan, most serious first. Read-only. I ran nothing in the repo and no sim merges; everything below is read from code, or from the history in deep/full.git (branch dev). Working notes: /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/indep2/notes-conflicts.md

1. A headset-layer change is NOT "tools/engine/*.js only", so cases (ii) and the relay's "rebuilt at restart" fail.
- Evidence:
  - A story takes engine parts only by name. tools/engine/parts.mjs:28-33: `expand()` pastes only the names a story lists in `//#use` lines, and throws only for a name that no longer exists.
  - Those name lists live in each story's folder: packages/hello/src/engine/e5_xr.js (and the other six engine files, e5 and e6 above all).
  - Commit 899b720 (v270, 3 Dec) added a new `//#use XR_HOME xrHomeOK ...` line to e5_xr.js and e6_panels.js of all 26 packages (90 files in the commit). Three more commits (3e1bc8f, 085f3d2, 71db058) touched five or more stories' e5/e6 each. So four in about two weeks.
- What breaks:
  - (ii) Branch A adds a story copied from the template, with the old name list. Branch B adds engine parts and edits 26 story folders. The merge is clean and the build passes, but A's story silently lacks the new functions. This is the "clean merge is not a correct merge" problem again, now without a committed main.js to show it.
  - B's 26-folder edit conflicts with any branch that edits a story's e5/e6, and with any other engine change.
  - Relay: a host's story is a copy of an older template. A renamed or removed part fails the build ("has no part X"), so the story is left out. An added part builds fine and breaks at run time. "One standard, every story rebuilt" is not true for the relay's stories.
- Smallest fix: make the list default to all. Add `//#use *` (every part of that file, minus `//#skip name` and minus `name~2` variants). The template uses it, and a one-time pass moves the 26 folders over. A story's folder then keeps only its own overrides. Call this S0, before S3. Rewrite plan section 2 ("Changing the headset layer") to match. Until S0 is done, the claim is false.

2. S3 as written does not build what it says.
- Evidence: tools/engine/all.mjs:39-44 also runs tools/home/build.mjs, tools/studio/build.mjs and tools/lowpoly/build.mjs (home.js, stories/studio*.js, lowpoly.js are shell files).
- Problems:
  - `RUN node tools/engine/all.mjs` in the Dockerfile would rewrite the committed shell files at deploy. That is the very thing section 2 keeps them committed to avoid.
  - It needs tools/studio (5.8 MB) and tools/home in the image. The plan counts about 620 KB (engine, packages, lowpoly only).
  - The plan does not say what a failed git-story build does. all.mjs exits 1 when any build fails (:48-52, :70) and scan exits 1 when a folder is left out (scan.mjs:135), so one broken story blocks the Pages deploy. The relay rule is "left out and logged".
- Smallest fix:
  - Add `all.mjs --stories`: packages, minis and scan only. The Dockerfile, the Action and the relay use it.
  - Say it plainly: a failed git story stops the Pages deploy (my recommendation, because the owner wrote those stories). A relay story is left out and logged.

3. Goal 1 is not met by S2 and S3 alone. Shared, hand-written or generated files that two story branches would still both change:
- docs/narration.md. Committed and generated, with one table row and one section per story. Two story branches both append there, and git stops. S6 does not list it.
- AGENTS.md story table.
- README.txt (per-story lines at :101-107).
- docs/narration-timings.txt.
- docs/agents/stories.md (about 20 per-story sections) and layout.md.
- tools/voice/say.json.
- The plan's S6 fix `node tools/stories.mjs --table` does not exist. grep finds no "table" in tools/stories.mjs. S6 means writing a new tool.
- The rule "a story touches only its folder" is text only, and S6 comes last in the plan. Smallest fix: write that rule into AGENTS.md in the first slice, and stop committing docs/narration.md. Generate it on demand, or write one narration.md per story folder. The lists in README.txt and narration-timings.txt go in S2, not S6.
- docs/props.md: I read only its header ("generated"). Whether it has per-story sections: not checked.

4. S2 (`order` in story.json) leaves holes.
- Ties and gaps need a rule. scan.mjs:127-128 today sorts by rank, then key. Say that, and make scan refuse a non-integer `order`.
- The tutorial must stay last. packages/tutorial/story.json:21 has `intro: true`, and smoke.mjs:15534 asserts "the tutorial last". A new story numbered above the tutorial's lands after it. Make scan sort `intro` stories last whatever their number.
- Readers of packages/order.json that must change, none of them in the S2 proof:
  - release.mjs:61-70 and :114-118. Its guard at :70 fails when STORY_LIST is empty and no package is named. STORY_LIST has been empty since v187, so deleting order.json makes release.mjs fail.
  - all.mjs:25-27.
  - stories.mjs:29.
  - smoke.mjs:75 and :15536.
  - smoke.mjs:20773. It copies order.json into a temp folder and throws when the file is gone.
  - move.mjs:55 and :79.
  - scan.mjs:112-120.
- `app` today means "named in order.json" (index.html:3183). It sets the card style (:5357) and the smoke, sfx-cues and narration filters. After S2 define it as "has `order`". Then a relay story given an `order` joins that relay's smoke blocks.
- Reordering the screen means editing N story.json files. Git stops where another branch edited the next line of the same story.json (narrate.mjs writes `len` there). Use steps of 10 and put `order` on its own line.
- The proof ("smoke --blocks for two story ids") should add: smoke :15534, update.mjs, and `release.mjs --check` with no order.json.

5. `needs` as "the shell release the build was built with" (plan section 5, S4) is the wrong semantics.
- Evidence:
  - Today every story has the constant floor `needs: 270`.
  - The shell's n is the last release that changed the shell (release.mjs:85-90).
  - A story with needs > n is refused (index.html:3173, :3184), and HOST.live asks to update (:4936).
- Stamping the build's release would raise `needs` on every story at every shell release. Installed older shells would refuse stories that run fine on them, until the shell updates.
- Smallest fix: `needs` is one number kept in tools/engine, edited by hand only when a part needs a newer shell feature. The index carries it. Until S4, leave the hand-set value in story.json.

6. Goal 2: where a host gets stuck.
- a. Ownership. The image runs as `node` (relay/Dockerfile:19). operations.md:251-252 says a bind mount needs `chown 1000`. Files put there by scp or Coolify's terminal are usually root-owned. S1 writes main.js and minis.js into the story folder, so the write fails and the story is left out with a log line only.
  - Fix: build into a cache folder (`<stories>/.cache` or os tmp), and serve from there. The story folder stays source-only and read-only. This also stops a failed build from still serving the folder's old main.js.
- b. Timing. "Listen first, build in the background" means the index goes out without the relay's stories after every restart or deploy. The page waits 1.5 s, or 4 s when the address names a package (index.html:6410-6416). A `#mine` link fails. Without `--watch` the page notices later only through HOST.live's polling.
  - Fix: hold `packages/index.json` until the first build settles (cap about 20 s), and let /api/ping say `building`.
- c. Why was it left out? /api/ping only counts. The host must read container logs.
  - Fix: an authenticated `GET /api/stories` (key, status, first error line), and a `--stories-check` flag that builds, prints and exits.
  - The plan's "test in a checkout of the same release" needs Playwright and the same release as the relay. A host with only the image cannot do it.
- d. What the host is not told:
  - Only story folders built with the template's build.mjs work. 15 of the 26 git stories hard-code `../../..` (notes-folder), so most git stories cannot be copied to a relay folder.
  - Copying the template needs the `yourkey` rename in src/minis.js. The lowpoly build must run before scan, or the story is left out (Map 1). The plan's stories.mjs does that order, but a host is never told it.
  - The story.json fields and reserved keys are in tools/packages/SPEC.md and the template README, never in a relay document. The plan names no doc for hosts.
- e. The owner said "beside their studio scenes". The plan uses a separate `--stories` flag and a /data volume. The owner's own relays keep scenes in R2, so they have no scenes folder (operations.md:646); /data is the only volume.
  - For a folder-scenes relay, default to `<scenes>/.stories`. The precedent is `.notes` and `.nets` (server.mjs:2871, :2949, :3012). The flag stays for R2 relays.
- f. App update: every story's main.js changes bytes, so every device downloads it again. That is the same as git stories. The break on a part rename is finding 1.
- g. A relay story's build.mjs runs on the server with the relay's environment (COLLAB_TOKEN, R2 keys). The owner accepted code with page rights, not this. Run it with `env: { PATH }` only. It costs one line, in S1.
- h. The relay's own build does not run check.mjs's static code rules (check.mjs:201 and the others: no AudioContext, no `new WebGLRenderer`, no `getWorldDirection` in a draw hook). The last one resets the eye in a headset (v212). Run them and log warnings, not refusals.

7. Unasked things in the plan, and legacy left in it.
- No museum, generations, shims or refusal cards are left, and most stories stay in git. Both are confirmed.
- S5 is unasked, and it brings back a refusal for age ("Another version of this story: update").
  - Dev and main never build the same commit, so a room across them would refuse for days.
  - It also moves the FORMAT rule early. Section 5 drops the FORMAT bump for story state, and between S3 and S5 nothing protects a stale device. Keep the FORMAT rule as it is until S5 exists, or drop S5.
- S6, S7 and S8 are unasked. Map 1 and Map 3 found no table a story must be in. Only the docs lists in finding 3 collide.
- S4 (one builder, 26 build.mjs gone, `src/build.json`) is large. It is needed only for a relay story that pastes git stories' sets, and for the server-side exec in 6g. Section 5's AGENTS text reads as if it were a must. Mark it optional.
- `needs`, `refused` and `api` stay as today. That is fine, but S5 would add a second age check.

8. The slices.
- S1 gives the owner something to try: a copy of hello as `mine` on a laptop relay. But section 3.4's "on the Stories screen at their `order`" is false before S2. Without S2 a relay story with list `stories` is a plain `pkg` card (index.html:3183, :5357) sorted after the app's. The merged index must also say what happens to the `order` array.
- "Medium" understates it. S1 includes: scan `--dir/--print`, lowpoly `--dir`, relay/stories.mjs, the merged index, .dockerignore, tests and docs. Add findings 6a-c and 6g.
- The dev-relay step needs the owner to change Coolify (volume plus `RELAY_ARGS`). Whether Coolify honours `.dockerignore` re-includes is not checked, as the plan says.
- Proof for S3 (live.mjs, update.mjs, smoke, the bench plan) has no headset round and fits the owner's rule.
- Proof for S5 asks for a two-headset try for something not asked for.

9. AGENTS.md rules changed or broken without being named.
- AGENTS.md "Testing": the cheap checks on a push to `dev` (`scan --check`, the builds' `--check`, `release --check`). With built files git-ignored they prove nothing, or fail on a fresh checkout and in every worktree. Section 5 does not rewrite this line.
- "Never edit a built file by hand ... commit both" no longer applies once S3 lands. The plan says so only for three rows.
- "A change to one package alone needs no VERSION": fine, but the engine-part case (finding 1) breaks it.
- Build-time arbitrary code on the relay (6g) and no static story rules on the relay (6h) break the spirit of the "Rules every change must keep" list (the shell's eyes, sound, renderer). They need a stated exception for relay stories.
- A relay's stories folder inside the repo checkout (say `repo/my-stories`) is not refused (only `packages/` is) and is not git-ignored. Add a .gitignore line or an `--stories` check.

Case notes, quickly:
- (i) two story branches: no outside file conflicts after S2 and S3, except the docs in finding 3.
- (iii) change to X and to a set X pastes: no textual conflict; the result is verified only at deploy (and see the failed-build rule in finding 2). Today's main.js diff made a pasted-set change visible per story. That visibility goes. Name it as accepted.
- (iv) releases: unchanged, the same 6 files conflict, and a story-only change still needs no release (accepted).
- (v) card picture and narration: both in the folder. The conflict risk is narration.md (finding 3).
- (vi) add versus reorder: no git conflict unless the same story.json lines; ties and the tutorial are finding 4.

Option for goal 1 that shrinks S3: split it. S3a stops committing only packages/index.json (scan at the Action, Docker build and relay start, 0.4 s). main.js stays committed, and CI runs `all.mjs --check` to catch the stale-after-merge case. S3b, no committed main.js or minis.js, comes later. S3a alone removes the sole conflicting file for story adds (Map 1).

Verdict on S1:
1. It is worth building first and the owner can try it on a laptop. Change it before it starts: build into a cache folder (6a), hold the index until the first build settles (6b), add `/api/stories` and `--stories-check` (6c), scrub the build's environment (6g).
2. Fix the `order` sentence in section 3.4 or put S2 first. Drop the "same on Coolify" step from S1's try until the owner has chosen the volume.
3. Do S0 (finding 1) before any story is taken from a colleague. Without it S1 works on the day it is built and breaks silently on the next engine release.

## Critique 2: the code facts

CRITIC "CODE FACTS". Read-only. No file in the repo changed, no tool run against the headset or the test site, no smoke or collab run. Working notes: /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/indep2/notes-code-facts.md. "Not checked" is stated where it applies.

VERDICT ON THE PLAN'S CODE CLAIMS
- Right: sw.js has the same-origin `/packages/` rule (sw.js:272-300). index.html reads the index relatively with `no-store` (:3216). `base` is hard-coded relative (:3178). `app` comes only from `P.order` (:3183) and only changes the page's card style (:5357). `serve()` has no CORS and no password (server.mjs:1699-1732). The template build writes into its own folder and takes `--root` (template/build.mjs:19-24, :41). check.mjs `load()` serves any folder with an index of its own (:257-300). The relay's index and `version.json` go out `no-store` (server.mjs:1731). No shell code reads `version.json`'s `packages` block.
- Half right: "`all.mjs` ... which now runs scan last". Today all.mjs never runs scan (tools/engine/all.mjs:27-39 lists story builds, then home, studio, lowpoly). So this is a change to make, not a given.
- Half right: `order` in story.json "if it goes on the main Stories screen". See finding 4.
- Wrong: "the headset bench's plans of that relay". See finding 9.

FINDINGS, MOST SERIOUS FIRST

1. S3 breaks the checks and tools that read the committed index, order and `main.js`. The plan names only 3 of the readers. Verified by Grep:
   - tools/release.mjs:63-64 and :111-118. `pkgs` comes from order.json. With S2 it is empty and, because STORY_LIST is empty, line 64 fails with "gives no STORY_LIST, and no story has moved into a package". `release.mjs` stops working at S2, not only its `packages` block. Line 114 also fails when index.json is missing. `--check` (:~150) runs `scan --check`, which exits 1 when the committed file is absent (scan.mjs:130-133). The "cheap checks on a dev push" go red on every clean checkout after S3.
   - tools/stories.mjs:29 reads order.json. This one file feeds collab, live, update, narration and voice. The plan says "tools read the index", but after S3 the index is not committed. Fix: stories.mjs reads `order` from each story.json and does not need the index.
   - tools/smoke.mjs:75 (reads index and order), :15536-15537 and :20773 (copies both into a temp tree). Each throws on a missing file. Also bench.mjs:273-315 (reads the local index, `die('No packages/index.json')`), bench/test.mjs:153, :446, :1223, relay/test.mjs:2271, :2354, :2428, tools/update.mjs:187, :213, tools/engine/all.mjs:25-27, tools/packages/move.mjs, tools/bench/cmd/overlay.mjs:127 (`overlay put` reads the local index).
   - tools/update.mjs:43-44 (old and new tree) reads `packages/airports/main.js` from both trees. A post-S3 tree without a build throws. :213 reads new `order.json`; after S2 `moved` stays '' and the offline-package check is skipped without a word. :118-122 reads `v.packages.airports`, and :115 `story.json` `needs`. After S2 and S4 `r.needs` is 0 and `nd` is undefined, so the refusal check falls to the "not checked" note.
   - tools/live.mjs:44 copies `packages` from the checkout, so it needs a built tree.
   - tools/packages/check.mjs:210 (`fail 'no main.js'`) and :234-240 (minis must exist, `--check --only`). A source-only folder fails even with `--build`, which only runs `--check` (:214). check.mjs needs a "build first" step. Also `serviceWorkers: 'block'` (:296): `--load` never exercises the sw, caching or offline for a story.
   - `.claude/hooks/session-start.sh`, every `.claude/worktrees/*` and the "serve the folder with python3 -m http.server" rule in AGENTS.md: a fresh checkout has no `main.js`.
   Fix to the plan: S3 gets an explicit list of these files. Add one `tools/lib/ensure-built.mjs` (run `all.mjs`, scan and release when `packages/index.json` or any `main.js` is missing or stale) called first by smoke, live, update, collab, relay/test, bench and check. Add `node tools/engine/all.mjs` to the session-start hook. Make `release.mjs --check` skip the `scan --check` of a committed index, or run the build first. Remove the `pkgs` fail at release.mjs:64. In update.mjs, build both trees, and keep `order.json` as a fallback while its old side is pre-S2.
   - Not named in the plan: AGENTS.md says the app "is deployed by copying the folder to any HTTPS host" and has "no build step". After S3 a plain HTTPS host or a plain copy of the repo serves no stories until `node tools/engine/all.mjs` runs (Node needed). The plan's item 6 does not say this.

2. S2: `order` as one number per story.json reintroduces conflicts, and the plan misdescribes what order.json holds.
   - order.json has 20 keys. 5 of them are Experiments (cdk5, exposome, proteins, flock, robots; checked in story.json `list`). Order is also the `app` flag, and `experiments()` sorts by it (index.html:3212, `sort` :3189-3193). 6 packages are not in it (cellstress, crowds, dive, hello, zoom, landing).
   - Inserting a story between two others means renumbering neighbours. That edits other folders, so Goal 1 is lost. Two stories with the same number tie.
   - Fix: integer with gaps (10, 20, ...), ties broken by key, documented in SPEC.md. Add `order` to `FIELDS` (scan.mjs:64-69, otherwise "is not a field") and to check.mjs `FIELDS`. State that `order` means app's own and rank, in either set. `tutorial` gets a large number, since it must stay last.
   - The index entry copies story.json (`...sj`, scan.mjs:119), so `order` also lands in the entry. relay/overlay.mjs:109 compares entry with story.json, so it still agrees.

3. S1: relay stories and `app`. The plan has them "on the Stories screen at their `order`" (§3.4), but S1 never merges the `order` array.
   - If the merged index lists a relay key in `order`, it gets `app` = true. The card then takes the second branch (index.html:5357). That branch has no picture and puts `s.title`, `s.kick`, `s.desc` and `s.col` into innerHTML unescaped (:5359-5360). The `app` branch is the unescaped one. A relay story with `<` in its title would break the page.
   - If it is not in `order`, it sorts after the git stories (:3189-3193), by index position.
   - Fix: say that relay stories are never in `order`, so they are not `app`, and are sorted after by key. Drop "at their order" from §3.4.
   - Not asked, but a gain: the headset's Stories screen (tools/engine/e6_panels.js:247-270, drawLandCard :~280) draws only `s.title`, `kick`, `desc`, `col` and `len`, with no picture. A relay story gets all of its card from the merged entry.

4. S1 `serve()` exposes more than the index lists. server.mjs:1697 `appFile()` serves everything under `packages/<key>/` up to 7 segments, including `src/`, which scan leaves out of `files` (scan.mjs:77-88, :`r === 'src'`). In git that is public anyway. For a relay's own story the owner expects local data (generator inputs in `src/data`, `README.md`). Fix: serve a relay-story file only if its path is in that story's index entry `files` (or is `main.js`), never `src/`. The `--stories` key check must also run against `appKey` rules in the page (index.html:3167) and the reserved-word list. Say so in the S1 test list: a request for `packages/mine/src/x.js` gives 404.

5. S1 timing and the overlay.
   - "The relay starts listening first, then builds in the background" (§3.3). The page's boot waits 1.5 s for the index, or 4 s when the address names a package (index.html:6410-6416, not re-read this time; taken from Map 2). A `#mine` link opened just after a restart finds only git entries and shows `HOST.unknown`. The template build is about 0.1 s a story. Fix: build before `listen`, or hold the `packages/index.json` answer until the first build has finished (at most 5 s).
   - relay/overlay.mjs:133-141 `lookup()` answers `packages/index.json` for a page with the bench cookie from `deployed()`, which reads `packages/index.json` from disk (:37), not the merged index. On a relay with `--bench-overlay` and `--stories`, relay stories vanish during an overlay job. The overlay hook (server.mjs:1717) also runs before any merged-index code. Fix: S1 passes the merged index to `makeOverlay` (replace `deployed()`), or the overlay hook falls through for relay keys.
   - The plan's merge point after `s/<n>/` (:1708-1712) is right. The merged index and the file route must both sit before `appFile()` at :1715. `appFile()` allows any `packages/<key>/` key, so no change there.

6. S1 runs a folder's own `build.mjs` on the server with the relay's environment.
   - The plan notes this as a risk. The code shows what is exposed: server.mjs OPT parsing, R2 keys, `COLLAB_TOKEN`, the relay's log token. tools/lowpoly/build.mjs also runs the story's `src/minis.js` through `vm` (check.mjs:236-238 says "three.js in a sandbox"; vm is no isolation).
   - The owner accepted code trust, but a spawned child with no environment is cheap. Fix: `execFile(node, [...], { env: { PATH, HOME: tmp }, cwd })` for every child, in the S1 text.
   - Also: the relay never writes into app folders (tools/packages/SPEC.md:168-170). S1 writes into the `--stories` folder. Say that this is the one folder the relay writes besides scenes, and add its own refusal beside server.mjs:283-289 (not inside `packages/`, not the scenes folder).

7. S4 breaks things the plan does not list.
   - `needs` and an engine fingerprint stamped into the index but not story.json: relay/overlay.mjs:109 `same(rest, sj)` then refuses every `overlay put` ("story.json and the entry differ"). Overlay.mjs:111-114 reads `E.needs`. The overlay copy lives in the relay image and is compared by relay/test.mjs. Fix: keep the stamp in a field the overlay's `rest` strips (like `fp`, `bytes`, `files`), and change overlay.mjs and its test with it.
   - Deleting the 26 build.mjs: the relay's `--watch --build` finds a package's sources only by regex over `packages/<k>/src/build.mjs` (server.mjs:1870-1906: `pkgsOf`, `buildMap`, `pkgSourceChanged`). No build.mjs, no watch builds and no rebuild of readers when a source story changes. relay/test.mjs and live.mjs (:274-282) test that. Fix: move the map to `src/build.json`.
   - tools/engine/all.mjs:20-21 selects builds by text `uses(f)`. It needs the same change.
   - `needs` at the shell's `n` raises every story's `needs` at each shell change. A page on the older shell then marks all stories "Needs a newer version of the app" (index.html:3173, :3185) until reload. That is probably wanted, but say so. Order trap: scan needs `version.json`'s `shell.n`, `release.mjs` needs scan's index first.
   - S4 has no step for pass's extra engine part, exposome's c-cut and the endo `new Function` shim. Map 3 lists them. The `build.json` format needs `imports` with cut and wrap. Estimate "large" is fair.

8. S3: Docker and Pages details that break first.
   - relay/Dockerfile runs `COPY . .` then `USER node`. The `RUN node tools/engine/all.mjs` must come before `USER node`, with the tools in the context. The exceptions in `.dockerignore` (`!tools/engine`, `!tools/packages`, `!tools/lowpoly`) are not enough for the whole `all.mjs`. It also runs tools/home and tools/studio builds if they exist (all.mjs:31-33), and silently skips them when absent. Skipping is right (home.js and the studio stay committed). It also reads `three.min.js` and `tools/lowpoly/kit-a.js`, `kit-b.js` and `minis.mjs`, which are inside `tools/lowpoly`. Right. `tools/design/props.json` is optional (minis.mjs:~105). A multi-stage build avoids the `.dockerignore` question; Docker itself supports `!` exceptions, Coolify's builder not checked.
   - Pages: there is no `.github/` (confirmed) and `CNAME` is committed (setup-and-release.md:251, :365). With Actions the artifact must carry `CNAME` or the domain setting; the plan does not say.
   - "Byte-identical" test: `all.mjs --check` already does that against the committed files, so run it once before deleting them (the plan has this). Two deploys giving different bytes is the plan's own risk; parts.mjs sorts (:36) and the builds use explicit lists, so it is likely fine; not run on two machines.
   - `.gitignore` already has `packages/pass/src/gen/` (.gitignore:~30). Add `packages/*/main.js`, `packages/*/minis.js`, `packages/index.json`.

9. Every-story runs and the notebook, for a relay story.
   - perfrun.js:359 and :404 use `HOST.stories()`, so a relay story is in the performance run (minus hello). bench.js:468 and :572 read `packages.all()`, same.
   - The cloud side does not: `tools/bench/bench.mjs:311-315` reads the local checkout's `packages/index.json` and dies with "No such story" for a relay key; `bench/plans/dev.json` is a committed list. So a relay story cannot be measured from the cloud, and the plan's "bench plans of that relay" is wrong.
   - notes.js:376 records `packages.ran(key)`; `replay <note>` on another origin cannot open a relay story. Fix: say in §3.4 "in the page's performance run, not in the cloud bench".
   - tools/voice, `narration.mjs`, sfx tools: tools/stories.mjs:29-56 sees only `packages/`. A relay folder is invisible to them. Say so, or leave to later.

10. Loading paths, by path (index.html and sw.js as read):
   - Script element (`HOST.loadSrc`, index.html:3123 on): `main.js?v=<fp>`, relative. Works for relay stories, same origin.
   - Fresh inline path (swap, `HOST.live`, `--watch`; index.html:3090-3118): `fetch(url + '&fresh=...')`, fingerprints the text, runs it as inline script. Works. A relay story changes only on restart, so the one-minute `HOST.live` read of the index is how a swap arrives. Fine.
   - No service worker (first visit, `file:`, check.mjs): the index is read with `no-store` and files plain. Works.
   - Installed/offline: the sw (`PKG`, sw.js:18, :272-300) keeps one version per file, keeps a `main.js` only if its text equals the index's `files['main.js']` (pkgKeep :58-75), and takes every non-hidden listed `main.js` and minis at install (takeMains :96-130). If the relay's merged index fingerprint and the served bytes agree, relay stories work. Disagreement (a rebuild mid-request) means the file is used once and not kept, no harm. No change to sw.js needed (plan right).
   - Bench overlay: see finding 5.
   - check.mjs `--load`: see finding 1 (builds, no sw).
   - tools/update.mjs: see finding 1.

11. Rooms (S5).
   - FORMAT refusal is as stated: server.mjs:693 closes with 4006 when `hello.version !== room.version` and the room cannot be taken over (:708-730). A room's story is the key only (`st.<id>.story`, shared.js:2451); two devices with different builds of a story cannot be told apart by anything but a state shape that no longer fits.
   - Plan's S5 puts the fp in the station record. The station record is built in at least four places (shared.js:2451, :2604, :2823, :2974; normalised, so a new field is dropped unless added in each). "Medium" holds only if all four are named.
   - Danger the plan does not state: a device with another build must not publish for that station, not just show a card. `apply(state())` suppresses echoes by value; two shapes of one state would publish back and forth. S5 must gate publish and apply per station on fp equality.
   - Whole-package fp covers narration and data; any narration fix puts every device on "Another version". The plan's fallback (the story's own `v`) is the better first choice; only 9 of 26 stories have `COLLAB_V` (Map 3).
   - Two devices, one with a relay story and one whose page does not list it: that one shows the "Not on this device" stand-in (index.html:5331; shared.js:134) and runs no station. Same as the plan says.

12. Main site and plain hosts, slice by slice.
   - S1, S2: no change for Pages or a plain host. S1 adds nothing for them (no relay).
   - S3: Pages works only after the owner switches the source and the Action succeeds; a plain copy of `main` has no stories (finding 1). `dev` and `main` on Coolify keep working (the relay serves the built image).
   - S5: a page on Pages and a page on a relay in one room is an unsupported pair (different builds if the commit differs); the plan keeps cross-origin out of scope.

13. What the plan forgot (smaller):
   - `home.js`: tools/home/e5.js and e6.js paste engine parts. After S3 `all.mjs` runs `tools/home/build.mjs`, which rewrites `home.js` in the Docker build if it differs from the commit. Make the Docker step `all.mjs` fail if `home.js` or `stories/studio*.js` changes, so the shell fingerprint cannot move without a release.
   - `tools/packages/publish.mjs`: GEN list (:80), `release.mjs` re-run (:161-175), `build.mjs --check` (:~172). Needs a rewrite, not one line.
   - `tools/packages/template`: gets `order`, drops `needs`, and stays template-style.
   - sfx tables (`SFX_PICK` smoke.mjs:211, `FEW`/`MANY` sfx-cues.mjs:25, `LIVE` engine/same.mjs:21), `say.json` and collab `STORIES` (collab.mjs:244): S6 covers them. Hand-kept; none required for a new story.
   - Windows line endings: `.gitattributes` still matters for `story.json` and sources; not for built files after S3.
   - Hard-coded story keys in the shell (index.html: `landing` in 7 places; sw.js:101, :139; shared.js:4928, :5353 `curKey === 'pass'`; sfx.js:601; flight.js:54; perfrun.js:26, :359, :404): not needed for S1-S3, S7 stays optional. flight.js:54 reads `packages/ppicell/src/sets/data.js` at run time: on a relay it works (git folder), on a plain host `src/` is served too.
   - relay/test.mjs "every file SHELL names": SHELL names no package file (sw.js:8). Not affected.
   - `tutorial` calls `HOST.go('airports')` (e4_explore.js:177, e6_panels.js). Not checked whether it works without airports.

GO / NO GO FOR THE FIRST SLICE (S1)
Go with changes.
1. Make four edits first: the relay serves only files its index entry lists (never `src/`), children run with a stripped environment, the index is complete before the first request (build before listen, or hold the index), and the overlay's `deployed()` reads the merged index (findings 4, 5, 6).
2. Say that relay stories are never in `order`, so they are not `app` and sort after the git stories by key (finding 3).
3. S2 and S3 must not start from the plan's text: they break `release.mjs:64`, `tools/stories.mjs:29`, smoke, update, live, bench and relay/test readers, and the clean checkout (findings 1, 2, 7). Redo their file lists with the lists above before they are scheduled.
