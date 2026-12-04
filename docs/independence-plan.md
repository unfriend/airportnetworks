# Stories that do not need the shell's build: the plan

Proposed on 4 December 2026 (the owner: "we start doing the full independence thing so that i can paste stories from
others just in if i wanted"). **Not decided yet**: the six decisions in section 8 are the owner's, and the review
(`docs/independence-plan-review.md`) cuts the first slice down and holds slice 2 back until its load paths are proved.
Written by a planning run from three designs and four maps of the code; nothing in the app has changed for it yet.


## 1. THE END STATE, IN FIVE LINES
- A story is a folder that you copy into packages/ and that runs on the page, a phone, the Quest and in a room. Nobody rebuilds it here.
- The shell serves the headset layer (engine parts e1 to e7 and kit.js) as its own files. A story names the generation it was written for, and the shell links them when the story loads. A fix to the layer then reaches every story at the next shell release.
- An old or foreign story keeps running for as long as the shell still serves its generation and its HOST surface. A story the shell cannot serve gets a greyed card that says why. It never runs half-broken.
- What "independent" does not mean: no sandbox (a pasted story runs with the page's full rights), no automatic check of science or wording, and no layer fix for a story that wrote its own copy of the part being fixed.
- The slow second frame (v273) ships first. This plan starts after it.

## 2. THE CONTRACT
Four things are versioned:
- `api`: the HOST surface, meaning the members a story calls and what they do. Every story.json says `"api": 1` today, and HOST.storyApi is 1 (index.html l.3162). It stays 1. It goes up only when a member is removed or changes meaning. The shell serves a range, HOST.storyApis = {min, max}.
- `needs`: the oldest shell release the story works with, as today (all say 270).
- `engine` (new): the generation of parts the story links. A missing field or 0 means "pasted", which is every package today.
- The story's own state version: `v` inside its `collab.state()`. FORMAT in shared.js comes to cover only the shell's room keys.
The build also writes a stamp, `"built": {"shell": n, "engine": "<hash of the parts>"}`, so we can always tell what a fossil carries. check.mjs and scan.mjs learn both new fields (today check.mjs refuses an unknown field).

Where it is written down:
- tools/packages/CONTRACT.md: one table per api level and per generation. It is generated from a new tools/packages/surface.mjs, which lists every HOST member that the engine parts and the museum copies call. Meaning changes are added by hand, for example v270 reversing the stick on a carried scene.
- In the shell: HOST.storyApis, HOST.engines = {1: {fp, from, frozen}} and HOST.shell.format.

The handshake happens in HOST.packages.entry (index.html l.3174, today `o.api > HOST.storyApi || needs > me.n`). A story is refused when its api is outside the range, its `needs` is above the shell, or its generation is not served. Each refusal has its own card text: "Needs a newer version of the app" or "Made for an older version of the app; ask its author to rebuild it". HOST.load rejects a refused story as it does today. A served story that throws repeatedly in its frame or hooks is stopped by an error boundary, and the person is taken back to the Stories screen with a bar note.

## 3. THE SLICES
| Slice | What changes | What the owner can try | Proof | Rebuilt | Cost |
|---|---|---|---|---|---|
| 0 | v273, the slow second frame | as planned | as planned | as planned | in hand |
| 1 Museum and handshake | real old builds kept and tested, surface list, refusal reasons, check.mjs warnings | old hello and old flock on the Quest | museum smoke block, one collab round, one bench round | nothing (shell VERSION bump) | one builder, one review |
| 2 Linked hello | the shell serves engine/1/ and links in the service worker; build `--linked` | hello on every device, also offline | link check byte-identical to the pasted build; Quest load time | hello | one builder, one review |
| 3 All linked, then one layer fix with no rebuild | every build `--linked`, engine 1, needs 274; then one real stick or placement fix released alone | the fix in several stories, with no package changed | 25 byte-identical link checks, full smoke before main, `whole` on two stories | all once, the last time for a layer change | medium, mostly mechanical |
| 4 Generations | tools/engine/contract.mjs, HOST.engines, frozen sources in tools/engine/gen1/ | nothing visible | a staged rename forces engine 2, and engine 1 stories keep running, offline too | nothing | medium |
| 5 Intake and guards | tools/packages/intake.mjs, error boundary, listener and timer audit after dispose() | paste a museum copy under a fresh key | intake on that copy, a story built to throw shows its card | nothing | medium |
| 6 Room honesty | FORMAT only for room keys, per-story `v`, package fp compared on join, then a HOST.live "Reload now" ask | two devices on different builds of one story | relay/test.mjs, one new collab round, full collab before main | nothing | medium |
| 7 Thinner layer (later, optional) | session, rays, carrying and placement move behind HOST piece by piece as engine 2 | pilots: hello, an orbit story, airports, flock | bench A/B per move | per story, when touched | large |

### THE FIRST SLICE IN DETAIL
Why it comes first: "a story from before v270 runs on v272" is design intent only. No test has ever loaded a real old build. Before we promise anything, real old files must answer.

Files and steps:
1. tools/packages/museum/. Taken from git, never rebuilt:
   - hello-pre270 and flock-pre270, from f2973252. That is the last build before 899b7206, which removed the stories' own Stories screen.
   - pass-270, from d9b8ba48: two languages and two pasted models.
   Each copy is the whole folder: story.json, main.js and its files.
2. tools/packages/surface.mjs. It writes tools/packages/api1.json, the HOST members (and their types) that today's engine parts and the museum copies call. MAP 3 counts about 75.
3. index.html:
   - HOST.storyApis = {min: 1, max: 1}. Behaviour is unchanged.
   - Separate refusal texts for "newer" and "older".
   - The api1.json members get a fixed home that a smoke check can read.
   - VERSION bump and release.mjs.
4. check.mjs gets new warnings, not failures:
   - writes to window or self;
   - addEventListener on window, document or navigator.xr;
   - window.open and `location =` in every form;
   - fetch outside the package, Worker and importScripts;
   - localStorage keys outside `<key>.`, with relayTokens named;
   - OfflineAudioContext.
5. A new smoke block, *museum*. It builds a scratch serve root, a copy of the tree with packages/hello (then flock, then pass) replaced by the museum copy. For each copy it:
   - loads on the page, plays and opens explore;
   - in a pretend headset (XR_SEATS), enters VR from the start page into the old story. This is the useHome bare path at index.html l.6192, which has never been tested with an old story.
   - presses a card, opens and leaves the Stories screen, swaps to a current story and back, and disposes;
   - asserts that every api1.json member exists with the right type.
6. One collab round with HEADSET_STORY pointed at museum flock.

The Quest measurement (one round): the bench overlay puts the museum copy in as hello's files, and then as flock's. overlay put may need a small `--from <folder>` switch. Then:
- `whole hello` and `whole flock`;
- one picture job of the Stories screen opened from inside the old story.
Read the frame time, LOAD.ms through peek, and the second frame against today's builds. Frame time should not change. The round exists to catch a broken hand-over.

What it deliberately leaves alone: no package is rebuilt, nothing is linked, FORMAT does not change, there is no intake and no error boundary.

If a museum copy fails, that is the slice's answer. Either we add a shim to the shell (decision 2), or that level of old story is refused with a card.

## 4. THE EXISTING PACKAGES AND THE SPECIAL CASES
- Today's 25 packages are "engine 0" (pasted) and keep running unchanged until slice 3 links them. The linked text is byte for byte today's build, so frame time cannot move. The Quest needs only load-time checks and spot `whole` jobs, not a sweep.
- Overrides: 17 of 26 stories write their own copy of some e5 name, for example xrOnEnter 10, xrMinD 7, xrPlace 5. A fix to a part a story has replaced does not reach that story. parts.mjs already knows who replaces what, so each layer fix lists the stories it misses, and those get a rebuild or their own fix.
- Life-size stories (flock, robots, pass): xrPlaceLife and frameLife are parts like any other. flock is in the museum.
- The pass story's language stays per device in its own storage key and is never in state. The contract allows a story's own `<key>.` storage, and passLang is grandfathered.
- The live simulations stay the story's own code.
- Sets pasted between stories (zoom, dive, pass, exposome and the rest) stay pasted at build time. They are content, and a foreign folder carries its own copies. A fix to lbi's body.js still reaches pet only when pet is rebuilt, as today.
- The studio and home.js ship with the shell and keep their build-time pastes. all.mjs keeps proving the shared text equal.
- The landing package stays hidden as the fallback.

## 5. SHARED ROOMS
- Linked stories of one generation get the ray, press and grip lines and the collab helpers from one served text. "Identical in every story" then holds by construction for them. Pasted and older stories still bring their own copies, and the museum's collab round proves that such a copy still talks to the current relay.
- Every device in a room loads the same package and shell from one site. Slice 6 compares the package fingerprint on join and turns a mismatch into the existing "Reload now" ask instead of a quiet disagreement.
- Room keys keep the shell's FORMAT. One story's new state shape bumps that story's `v`, not the whole app's format.
- A pasted story must keep the round trip (apply(state()) gives the same state), carry `v` and ignore unknown fields. check.mjs --load tests all three, and slice 6 adds one generic collab round for an unknown key.
- What may differ: an old story's ray look and carrying feel next to a new story in the same session. Two devices in a room never differ, because they run the same build.

## 6. A STORY FROM SOMEONE ELSE
The intake: `node tools/packages/intake.mjs <folder or zip>`. It never rebuilds. Step by step:
1. story.json, the stamp and the key. The key is baked into HOST.register, so a clash is refused, not renamed.
2. The api range, `needs` and the generation, and that every `//#use` line expands.
3. The static scan, plus the warnings from slice 1.
4. A headless load on the page and in a pretend headset: play, explore, a swap in and out, the state round trip, and the dispose audit.
5. Scan, plus a line in order.json on Experiments.
6. A bench `budget <key>` if a headset is idle.
7. It prints a checklist for a person.

Only a person can judge:
- science and wording (hedges, spelling, no 2D chart chapters);
- data and permissions (no patient data, no authors' raw files);
- how sound and voices sound, and comfort;
- the keepClear 0.35 m;
- frame time beyond the budget.

The plain truth about trust: a pasted story runs in the page with full rights. It can read the relay password (localStorage relayTokens, shared.js l.323), call any HOST member, send data anywhere and break the headset session. index.html has no Content-Security-Policy. A single renderer and XR session rule out an iframe sandbox. The plan protects against accidents, version drift and silent breakage. It does not protect against malice. That keeps your rule of 18 November: people you trust; others host their own copy.

## 7. RISKS, AND THE SIGNS TO CHANGE COURSE
- Linking costs load time. Since v219 a story loads as `<script src>` (HOST.loadSrc, index.html l.3123), which is compiled off the main thread with its compiled code kept. Linking with an inline script in the page would lose that. So the service worker links and caches the result under the package fp plus the engine fp, with inline linking only as a fallback when there is no service worker. Stop if a cold load on the Quest grows by more than about 300 ms, or offline breaks.
- An engine change breaks linked stories silently. The parts share free names and nothing compiles them. contract.mjs refuses renames inside an open generation, and every engine change loads every linked package and the museum in the smoke suite. Stop if this misses real breakage twice.
- Overrides blunt the gain. Change course (towards slice 7, the thinner layer) if slice 3 and the next few layer fixes still need most stories rebuilt.
- The old HOST surface hardens. Rethink if keeping api 1 blocks a needed shell change twice, or the shims grow past about 15.
- three.js: two versions cannot share one renderer. An upgrade from r128 retires every generation at once, and old stories would then be refused with a card.

## 8. DECISIONS FOR THE OWNER
1. How the shell links the layer: (a) in the service worker, with an inline fallback; (b) inline in the page; (c) keep pasting and only freeze the contract. Recommendation: (a), abandoned if cold load grows by more than 300 ms.
2. When an old story breaks on a newer shell: (a) the shell adds a shim; (b) the story is refused with a card; (c) shim for a while, then refuse. Recommendation: (c), never more than about 15 shims.
3. How long a generation or api level is served: (a) until you retire it; (b) six months; (c) the last two. Recommendation: (a), with a refusal card announced one release ahead in whatsnew.
4. May old stories look and behave as built (their own cards, older sticks) beside new ones? (a) yes; (b) no, refuse them. Recommendation: (a).
5. Who may be pasted in, and the relay password: (a) trusted colleagues on Experiments, and accept that they can read it; (b) the same, and move the password out of a story's reach later (an HttpOnly cookie from the relay). Recommendation: (a) now, (b) when a first outside story arrives.
6. Is three.js r128 frozen for the life of engine 1? (a) yes; (b) no. Recommendation: (a).

## 9. WHOSE PARTS I TOOK
- The runtime design is the backbone: linking at load time, generations, freezing, byte-identical proof, contract.mjs and engine 0 kept alive. I changed its mechanism, because HOST.load's usual path is `<script src>`, not inline. That is why the service worker links.
- From the contract design: the museum seeded from git, the `built` stamp, refusal reasons, the error boundary, the dispose audit and intake's key rule. I did not take its "all 25 are level 2 today". Every story.json says api 1, and `needs` 270 already marks the hosted Stories screen.
- From the shell-layer design: the frozen HOST surface list with a smoke check, per-story `v` and the fingerprint compare in rooms, and its port as the optional later slice 7.
- Left out: the shell-layer design as the main road. It means porting 25 stories, with frame-time risk on the heavy ones and an API that is not narrow (pass overrides 11 names). I also left out its CSP guard: inline scripts and image loads leave it a speed bump, not a lock.
- Left out: a developer-mode museum toggle. The bench overlay does the same job without new shell code.

Facts checked: index.html l.3162 and l.3174 (storyApi, refusal), l.3084-3149 (HOST.load and HOST.loadSrc), l.6192 (useHome); docs/agents/packages.md l.85-88 (why v219 used a script element); shared.js l.323 (relayTokens); no CSP in index.html; `git log` of packages/hello/main.js (f2973252 is the last build before 899b7206); all 26 story.json have "api": 1; tools/bench/SPEC.md (an overlay carries package files only). No repository file was changed.