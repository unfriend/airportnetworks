S1b DESIGN, corrected after the two critiques: a relay's own stories behind the password, and a list that follows the folder

I read the code at W = /home/user/airportnetworks/.claude/worktrees/relay-stories. Since the critiques, the branch has moved to 64cbd949, the fix round. That round added two builds at a time (AT_ONCE = 2), a 60 s limit on each child, a cache in a fresh temp folder per start, and a sweep of old caches (W/relay/stories.mjs:16-45). Treat line numbers as "near". D = /home/user/airportnetworks (dev, v273). I changed nothing. My working notes are in /tmp/claude-0/-home-user-airportnetworks/4aac1ac3-3322-564c-a6ef-42f870c735ab/scratchpad/relay-stories-pw/notes-s1b-designer.md.

Before the work starts:
- **Merge dev in first.** The branch lacks dev's v273: `git log 64cbd949..dev` shows b3068610, e119aba4, 0b91a89e and 9dec5469, and W/sw.js:5 still says networks-v272.
- **The release number.** This session's task list says v274 is planned for the slow-frame fix ("v274 narrows the cause"). Whichever of the two lands second takes v275. The builder takes the next free number when it gets there. Below I write "v274" for short.

(A) THE CORRECTED DESIGN

THE CHOICE: way (1), a same-origin cookie. The relay makes it from a random key of its own. The password goes as a header on the read of the packages index, and only at the times listed in 2.1.

- **Why not (2), ?token= in every address.** Rule b forbids the password in an address. The service worker keys its cache by the whole address, `?v=` included (W/sw.js:273, :290), so the password would also land in Cache Storage and in proxy logs. A random token in the address instead would have to be added by HOST.pkgUrl, HOST.loadSrc, sw.js's pkgAddr (:21) and every story's own asset paths. Each renewal would also change every address, so everything would be fetched again.
- **Why not (3), fetch with a header and inline the code.** HOST.load can fetch main.js that way. It cannot work for `<audio>` byte ranges (sw.js:279-281), `<img>`, three.js loaders or workers.
- **What (1) gives.** A cookie rides with every same-origin request of every kind: script src, fetch, audio ranges, images, three.js's XHR, miniatures (HOST.lowpolyUrl) and the service worker's own fetches. No story or engine file uses `credentials: 'omit'`. The only one is the studio-recording fetch (W/index.html:5525). The cookie also matches pin e (the relay's own address only).

The key:
- **R.** The relay makes 32 random bytes once and keeps them in `<stories dir>/.relay-key`, mode 0600. A dot-name is never a story: the folder scan skips dot-names (stories.mjs `build()`), and serve() refuses dot segments (W/relay/server.mjs:1763).
  - If the file cannot be written, R is made fresh at each start, with one log line: "the stories' cookies last until the relay restarts".
  - The stories folder becomes "read by the relay, plus that one file". Its comment (server.mjs:313) says so.
- **K = HMAC-SHA256(R, TOKEN).** There is no scrypt.
  - A new password changes K, so every cookie stops working the moment the relay starts with it.
  - A restart or deploy with the same password and the same R keeps every cookie good.
  - Two relays with the same password have different R, so neither accepts the other's cookies.
  - A cookie copied alone gives nothing to test passwords against offline, because R never leaves the relay.

The cookie:
- **Name.** `rs_<n>`, where `<n>` is the first 6 characters of base64url(HMAC(K, 'name')). Over https the name is `__Host-rs_<n>`; the browser then keeps it host-only, with Path=/ and Secure.
  - Two relays on one host (two ports) have different names, so they no longer overwrite each other's cookie.
  - The relay reads both names.
- **Value.** `rs1.<issued, seconds in base36>.<first 32 characters of base64url(HMAC-SHA256(K, "rs1."+issued))>`.
- **Attributes.** `HttpOnly; SameSite=Strict; Path=/; Max-Age=86400` (24 h), plus `Secure` over https.
  - The request counts as https when the relay has `--cert`, or when the last `X-Forwarded-Proto` value says https. That header is trusted even without `--proxy`, because it changes only the asker's own cookie.
  - uploadPage's rule (server.mjs:2792-2794) becomes a small `httpsOf(req)` helper that both use.
- **Nothing else is stored.** No sessions are kept, and nothing goes on disk but R.

1. THE RELAY

1.1 Which requests need the proof.
- `packages/index.json`, and the same under `s/<n>/`. serve() cuts the `s/<n>/` prefix before the hook (server.mjs:1766-1769), so one gate covers both.
- Every `packages/<key>/<file>` of a relay key, under `s/<n>/` too.
- `/api/stories` and `/api/ping` stay as they are, behind authOk (server.mjs:1261, :1278).
- `/api/health` says nothing about stories. Keep it so.
- With no password set (`!TOKEN`), everyone counts as proved and no cookie is ever set. That is pin a's laptop case, the same as scenes.

1.2 The check: a new `storiesProof(req)` beside authOk (near server.mjs:1176). It returns:
- `true` when there is no TOKEN;
- `'cookie'` when a cookie of this relay's name passes the cookie rules below;
- `'bearer'` when the Authorization header matches by `tokenMatches` (server.mjs:1159, constant time) and the address is not held back (see the guess window below);
- `false` otherwise.

The cookie rules:
- `Sec-Fetch-Site` must be absent, `same-origin` or `none`. A sibling subdomain such as stories.lbi-netmed.com is same-site to stories.lab.lbi-netmed.com. Its page can then load a relay file by `<script src>`, and this rule stops that.
- The relay looks at the Cookie header only when it is 4 KB or less. It tries every value carrying its name, and a cookie set by a sibling domain cannot hide the good one.
- Each value must match `/^rs1\.[0-9a-z]{1,8}\.[A-Za-z0-9_-]{32}$/`.
- `issued` must be a finite number, no more than 60 s in the future, and less than 86,400 s old.
- The MAC is compared with `crypto.timingSafeEqual` only after checking that the lengths are equal.
- The whole function sits in try/catch and returns `false` on any throw. Today a different length throws, and serve()'s `.catch` turns that into a 500 plus a log line, which would tell a stranger the relay has stories.
- Only the Authorization header counts, never `?token=`.

The guess window:
- A wrong Bearer on a `packages/` request is counted per `failId(req)` (server.mjs:1170) in a map of its own, `SFAILS`: 60 a minute.
- While an address is over the limit, its Bearers are ignored, the right one too, and it gets the plain answer. It never gets a 429.
- FAILS (rooms and scenes) is never touched. Cookies are never counted, because they cannot be guessed.

1.3 What a request with no proof gets (pin a). In serve(), the step-one hook (server.mjs:1781-1795) becomes:

```
if (STORIES && segs[0] === 'packages') { const pr = storiesProof(req); if (pr) { ...the index branch...; the file branch also needs !appHas(segs[1]) } }   // else fall through untouched
```

- `appHas(key)` asks whether `REAL/packages/<key>/` exists. A git package that appears on a live checkout then wins over a relay story of the same key. The next look leaves the relay story out (5).
- Without proof, the request takes the exact path of a relay without `--stories`:
  - the index comes from sendFile with `no-store` (server.mjs:1809);
  - a relay key's file gets the fs 404 `Not found\n`;
  - HEAD and 304 behave the same way;
  - no Set-Cookie is ever sent, and a stale cookie is never cleared.

Answers to proved requests:
- **Index.** sendBuf as now (server.mjs:1784). Its Vary is already `Cookie, Accept-Encoding` (:1882), and a 304 keeps the extra headers. Add `Set-Cookie` only when:
  - the proof was `'bearer'`, and
  - no valid cookie came, or the one that came is more than an hour old.
  - A cookie proof never renews the cookie. A copied cookie therefore dies within 24 h, and Forget is worth something.
- **Files.** sendFile with `cache: 'private, no-cache'` and a new `vary` option.
  - Today `...extra` is spread last (server.mjs:1829), so `extra: { Vary: 'Cookie' }` would replace `Vary: Accept-Encoding`.
  - With the option, sendFile writes `Vary: Cookie, Accept-Encoding` for packed types and `Vary: Cookie` otherwise.

The pin-a test compares relay A (`--static REPO --token P --stories SD`) with relay B (the same without `--stories`):
- **Addresses.**
  - GET and HEAD of `packages/index.json`;
  - `packages/mine/main.js`, `packages/mine/story.json`, `s/1/packages/mine/main.js`, `packages/mine/`, `packages/nope/x.js`;
  - `POST /api/stories/leave`;
  - `/api/stories` and `/api/ping` without the password (401 on both).
- **Variants.** No Authorization, a wrong Bearer, a cookie made under another password, and garbage cookies:
  - wrong length, not base64url, `rs1.` alone, NaN issued;
  - 5 KB long;
  - the name twice;
  - a name with no value;
  - the right name with a value from relay C, which has the same password but another R;
  - a good cookie sent with `Sec-Fetch-Site: same-site`;
  - a good cookie older than 24 h.
- **What is compared.** The status, the body's bytes, and every header except Date, Connection and Keep-Alive.
- **Encodings.** Use `Accept-Encoding: identity` and `gzip`, or ask twice: brotli packs in the background, so the first br answer differs by warm-up, not by stories.
- **The log.** Count A's log lines after 20 garbage cookies: there must be no new line.

1.4 Where the merged index is also made.
- `storiesObj()` (server.mjs:1855-1864) marks each relay entry `{ ...entry, relay: true }`, but only when TOKEN is set. The mark means "behind this relay's password". On an open relay the entries go out unmarked, and the shell treats them as packages with nothing to forget. A git entry never has the field.
- The overlay is given `index: req => storiesProof(req) ? storiesObj() : null` (server.mjs:3197), and overlay.mjs:138 calls `index(req)`. Today a page holding only the overlay's cookie would see relay entries. Test that it no longer does.

1.5 Forgetting the cookie.
- New `POST /api/stories/leave` in api(), after cors() and before authOk, on every relay with or without `--stories`. Any other method gets 405.
- It always answers `204`.
- It adds the clearing `Set-Cookie` (each name, `Max-Age=0`) only when the request carries a cookie that passes 1.2's rules.
- A stranger, or a device whose cookie is already dead, gets a bare 204 on A and on B alike, so nothing is revealed. A device that has just forgotten its password still has its valid cookie, so its leave clears it.
- A cross-site POST carries no Strict cookie, so it clears nothing.
- The cookie also dies after 24 h without a Bearer read, and at once when the password changes.

1.6 The log and the start.
- A line may name keys, fingerprints, times and counts. It never holds a cookie value, an Authorization header, R or K.
- Folder names go into lines with control characters stripped.
- One line a minute at most while the guess window holds an address back: `stories: an address held back for wrong passwords`. Never the address.
- The start line (server.mjs:3821) loses "as public as the app's files". It says "seen only with the relay's password", or, with no password, a line that starts `WARNING: no password: these stories are open to everyone who can reach this address`. That line is repeated after each rebuild while the relay is open.
- Refusals, worded as the existing ones (:353, :390):
  - `--public` with `--stories` and no password: `--public with --stories needs a password: ...`.
  - `--proxy` with `--stories` and no password: a reverse proxy means a public address, as `--bench` is already refused (:390).
  - The default `<scenes>/.stories` is skipped with a line instead, as `no()` does today (:327).

2. THE SHELL (W/index.html, W/shared.js, W/perfrun.js, W/sw.js; one release)

2.1 index.html, HOST.packages (W/index.html:3163-3259).
- **A helper at its top.** `relayTok()` reads `localStorage.relayTokens[location.origin]` inside try/catch. HOST.live's own `relayToken` (:5153) reuses it as `HOST.packages.tok`. The helper also copies HOST.live's one-line `root()` (:4869), because HOST.live is defined later. The leave POST goes to `root() + 'api/stories/leave'`. A relative address from a page under `s/<n>/` would miss: serve() strips that prefix for app files only.
- **read(again).** When `P.reading` exists (:3212) and `again` is set, it returns `P.reading.then(() => read())`. That way forget() and the tokenKeep hook never take an answer made with the old header.
- **When the Bearer goes.** The fetch (:3216) sends `Authorization: Bearer <t>` only when relayTok() gives a value and one of these holds:
  - it is the parse-time read;
  - the read was asked with `again` (after tokenKeep);
  - the list now holds no `relay` entry, at most once in 5 minutes;
  - more than 30 minutes have passed since the last Bearer read, which keeps the cookie renewed.
- **The effect.** A page with a good cookie then sends the password at most twice an hour. A device with a stale password sends it at most every 5 minutes, far under SFAILS's 60. The address stays relative.
- **entry().** Add `if (o.relay === true) { if (!relayTok()) return null; m.relay = true; }`. A page whose password was forgotten then shows no cookie-only story, even before its leave has reached the relay.
- **The keys seen.** Whenever a read lists `relay` entries, their keys are added to localStorage `relayKeys`. Keys are not secrets.
- **A story the host removed.** When a read lists at least one relay entry, the read was proved. Keys in `relayKeys` that are missing from it are then passed to `HOST.offline.drop(keys)` and taken out of `relayKeys`. When a read lists none, nothing is dropped: it may only lack proof.
- **A redraw for Experiments.** When the JSON changed but merge() returned false, do `HOST.listRev++`. Today an Experiments-only change calls HOST.cards() but never bumps listRev, so the headset's Stories screen in home.js does not redraw. home.js redraws only on listRev (W/tools/home/home.src.js:124, :290, :418, :519). home.js is not rebuilt.
- **New forget(), in order:**
  - keys = `relayKeys` ∪ the keys of `P.all.filter(m => m.relay)`;
  - write localStorage `relayForget` = JSON of those keys;
  - take them out of P.all and HOST.list at once and call HOST.cards(), so the cards go even offline;
  - remove their lines from `pkgMains` (:3238);
  - empty `relayKeys`;
  - when the story on show is one of them, leave it for the Stories screen the way the Stories button does (which call that is: not checked);
  - call `HOST.offline.drop(keys)` without awaiting it;
  - `fetch(root() + 'api/stories/leave', { method: 'POST', cache: 'no-store' })`;
  - then `read(true)`.
- **`relayForget` is cleared** once the leave answered 204 and the worker answered `{ type: 'dropped' }`.
  - At each start, while it is present and relayTok() is empty, the leave and the drop are sent again.
  - A password kept again deletes it, so it is never acted on while the device has the password.
  - A Forget made offline, or while the relay is down, therefore still ends with the cookie cleared and the copies gone.
- **New HOST.offline.drop(keys)** next to post() (:6509). It posts `{ type: 'drop', keys }` to `SW.controller` at once, and to `SW.ready`'s active worker when that comes. It never awaits SW.ready, which may never resolve without a worker.
- **Nothing else in HOST.packages changes.**

2.2 shared.js.
- `tokenKeep(o, t)` (W/shared.js:324): when `o === location.origin`, HOST.packages exists and the kept value really changed, add `setTimeout(() => (t ? HOST.packages.read(true) : HOST.packages.forget()), 0)`. That one hook covers:
  - a password accepted (:356, called only on a try);
  - a stale one dropped (:342);
  - Forget the password (:419);
  - homeTry (:402), which is for another origin, so nothing happens.
- The `storage` listener (:462) reacts to `relayTokens` changing in another tab:
  - this origin's entry gone: `HOST.packages.forget()`;
  - this origin's entry new or changed: `HOST.packages.read(true)`.
  - A read alone could see the merged index before the other tab's leave lands.

2.3 When the page gets the proof, case by case.
- **First load with a kept password.** The parse-time read (:3244) carries the Bearer and gets the merged index plus the cookie. Its main.js then loads by script with the cookie. A device that entered the password for rooms or scenes before this release gets this on its first load of it, with no extra step (pin c).
- **Password entered later.** Opening Shared runs detect() (shared.js:13053); entering the headset does too (:11568). On this relay, a page with no kept password then gets a 401, and the dialog's field and the menu's Relay password row show as today. Once the password is accepted, tokenKeep reads the index again with the Bearer. The cards appear on both Stories screens within a second, with no reload.
- **Wrong password.** Nothing is kept (authSaw 'wrong', :341), so nothing changes.
- **Forgotten.** The cards go at once, the story on show is left, the worker drops the files and rewrites its index copies, and the leave clears the cookie. Offline, all of that happens except the leave, which goes at the next start online.
- **Changed on the relay.** The relay restarts with the new password, so K and the cookie name change and every cookie fails at once. Reads become plain, and the 5-minute Bearer read with the old password gets the plain answer too.
  - The next API call gets a 401, then 'stale', then tokenKeep(o, ''), then forget(). forget() takes its keys from `relayKeys` as well, so it still finds them though P.all no longer holds them.
  - Once the person enters the new password, the cards come back.
- **A link #mine on a device without the password.** The boot waits up to 4 s for the index (:6413-6416). 'mine' is not among the keys, so the plain Stories screen opens (:6429-6437) and no request for mine's files is made.
- **A reload inside a headset session.** The parse-time read carries the Bearer. restoring() keeps the place only if the key is known (:5236).
- **HOST.live.**
  - `changed(key)` works for a relay story's new fingerprint as for git packages (:3228).
  - On a page with an open `--watch` stream, check() returns at once (:4906), so the minute and visibility reads do not happen there. The relay's `tell('list')` (5) is then the only path, and the test checks it.
  - A stream whose password went stale stays "watching" (EventSource does not retry a 401). tokenKeep's direct read is what frees the list then.

2.4 perfrun.js.
- At :359 and :404, take `HOST.stories().filter(m => !m.relay)`.
- The automatic "every story" plan on a bench headset, which has the password, then stays the app's own. Relay stories are unbudgeted and unknown to `notes.mjs perfrun`.
- perfrun.js is loaded on demand, so release.mjs restamps MODS_FP.
- bench.js's fingerprint maps (:468, :572) may hold relay keys. The cloud builds its expectations only for the keys a job opens (W/tools/bench/bench.mjs:273-281), so the extra keys are harmless. How the device compares them: not checked.

3. THE SERVICE WORKER AND OFFLINE (W/sw.js)

- **Copies on a device with the proof.** The worker's own fetches carry the cookie: pkgIndex (:33-41), takeMains (:96-121), takeAll (:131-169). Its index network-first path passes the page's request on with its Bearer (:274-278). So the merged index and the relay files go into `networks-packages` as git packages do. Take all stories includes them, and they open offline.
- **No secret in the cache.** Fetch hides Set-Cookie from scripts, and Cache Storage keys are addresses, so no cookie value or password is written there.
- **New message `{ type: 'drop', keys }`** in the handler (:170-176):
  - each key is checked against `/^[a-z][a-z0-9-]{1,30}$/`;
  - every PKG entry whose path matches `/(^|\/)packages\/<key>\//` is deleted, which also covers `s/<n>/`;
  - every cached copy whose path matches `/(^|\/)packages\/index\.json$/` is rewritten with all `relay: true` entries filtered out. It is never deleted: the offline start reads the git stories from that same copy;
  - the keys go into an in-memory `DROPPED` set, and pkgAdd, pkgPut and pkgKeep refuse any address under a dropped key. A takeMains or takeAll in flight, holding a merged index read earlier, therefore cannot put the files back;
  - a key leaves `DROPPED` only when a later pkgIndex read lists it with `relay: true` again, which means the device has the proof again;
  - at the end, the worker answers every client with `{ type: 'dropped', keys }`.
- **What stays on the device.** The HTTP disk cache may still hold relay files' bytes after Forget. They are `private, no-cache`, so the browser never uses them without asking the relay, which then answers 404.
- **VERSION** becomes the release's number (see the top).
- My recommendation is to keep relay stories offline and clear them on Forget. It is the owner's choice (choice 2).

4. SHARED ROOMS

- Nothing new goes into the room's keys, and FORMAT does not change.
- A station showing `mine`, seen from a device without the password:
  - tick (:5203) calls missing('mine') (:5031-5041);
  - check() reads the plain index, so mine stays unknown;
  - `L.v.stories.mine` is undefined, since version.json never lists relay stories, so nothing is asked;
  - the station's card reads "Not on this device" (HOST.unknown, :5331-5342), as today.
- A device that has the password but no cookie yet gets the merged index on that same read, knows the key and goes to the story (`HOST.go`, :5037).
- **Which rooms reveal nothing new.**
  - A relay room with a password: every member typed it, so the key reveals nothing new.
  - Peer-to-peer and on-device rooms: a member without the password sees the station's key (not its title) on the "Not on this device" card. That is said in the README.
- One existing path: missing() asks the update question when version.json was not read (`!L.v`, :5039). It would name the key in that case. The key already came from the room, so it is left as it is.

5. THE DYNAMIC LIST (W/relay/stories.mjs; today build() runs once, :118-138)

- **Look.** A `look()` every `POLL`. The default is 10 s; new `--stories-poll <s>`, where 0 means at the start only; tests use 1.
  - It reads the folder's names as build() does (:121) and the app's taken keys again (appKeys, :67).
  - A story whose key the app now has is left out with step one's reason.
  - For each story it makes a signature: sha1 over each file's relative path, size, `mtimeMs` and `ctimeMs`. Dot-names and links are skipped, as the copy skips them (:92). ctime is in because `scp -p` and `cp -p` keep an old mtime, and nothing can set ctime back.
  - The walk uses fs.promises and yields to the event loop every 200 stats. Folders are looked at one after another, so rooms do not lag.
  - Caps: 5000 files, depth 8, and 200 MB a story, measured before any copy. All built stories together are capped at 1 GB. A story over a cap is left out with the reason.
  - `fs.watch(dir)` watches the top folder only, not recursively, inside try/catch with an 'error' handler. It only brings the next look forward to 1 s. A recursive watch takes one inotify watch per subfolder, which the host shares with `--watch` and other containers. The poll decides, so a volume that sends no events still works.
- **Waiting for a slow copy.**
  - A folder is queued when its signature is the same at two looks in a row and differs from the build it serves. A folder still being copied keeps changing, so it waits.
  - After the copy into the cache, the source's signature is taken again. If it moved, the build is dropped with one log line ("changed while copying"), and the next steady look tries again.
  - A pause in a slow copy longer than two looks can still build a story missing its later files. It is rebuilt when the rest arrives.
- **Builds.** They go through step one's pool (AT_ONCE = 2, CHILD_MS 60 s), each into a fresh generation folder `cache/<key>/<n>/<key>`. In one() (:75-115), `top` becomes `cache/<key>/<n>`.
  - On success, `base` and `entry` are swapped and `gen++`. The earlier generation folder is removed, and its GZ and BR entries (server.mjs:1725) are evicted by path prefix: a callback `onGone(folder)` lets the server do it.
  - On failure, the new generation's folder is removed. With an earlier build, that build is still served, `failed: { error, at }` is kept, and the log says: `story mine: the change was not taken (its build failed: ...); the earlier build is served`. With none, the story is 'left' as now.
  - A 'left' folder is retried only when its signature changes.
  - Error and warning text has the cache path and the stories folder replaced by the key before it goes to `/api/stories` or the log, as warnings already are (:107).
- **Removal.**
  - A folder missing at two looks becomes 'gone': it is out of `entries()` at once, and `gen++`.
  - Its files stay answered to proved requests for 10 minutes, so whoever plays it can finish its lazy loads. Then its cache folder goes, with the same eviction.
  - A relay restart ends the grace at once. Device copies are dropped by the read rule in 2.1.
- **Telling pages.**
  - A new `onChange` callback runs on every `gen` change. With `--watch`, the server then sends `tell('list', { fp })` (server.mjs:1922), which pages follow with `reread()` (index.html:5181). On a page with an open stream that is the only path (2.3).
  - Without `--watch`, a page sees the change at its next minute check (:5200), or at once when the tab comes back after more than 5 s (:5224).
  - What a person sees: a new or changed folder shows up about 20 s after the copy ends, plus the build time, plus up to a minute (at once with `--watch` or on returning to the tab). A removed one goes in about 20 s plus up to a minute.
- **/api/stories reports** `{ building, every, lookedAt, stories: [{ key, status: waiting|settling|building|built|left|gone, error?, failed?, warnings, fp?, title?, builtAt?, ms? }] }`.
- **/api/ping** gives `stories: { built, left, building }`, where `building` is true while anything is queued or running. **/api/health** is unchanged.
- **Out on purpose.** Rebuilding every relay story when the app changes under a running relay: a deploy restarts it anyway, and on a laptop running `--watch` you restart it or touch the story's folder.

6. THE EVERY-STORY TOOLS

- **perfrun.js** leaves relay stories out (2.4).
- **bench.js** sees them on a bench page, which has the password. The cloud's bench.mjs reads the checkout's index, so relay stories are never in its plans.
- **notes.js** sees what the page sees. Notes go to `/api/notes`, which needs the password.

7. TESTS

relay/test.mjs, storiesSteps (W/relay/test.mjs, near 2464-2680 after the fix round). The relay there runs with `--token PASS`, so the existing index and file checks must now carry the Bearer or the cookie. New checks:
- **Pin a.** As in 1.3: relay A against relay B, with every address and variant listed there, and the log-line count.
- **The Bearer.**
  - The right Bearer gives the merged index with `relay: true` on mine's entry, and a `Set-Cookie` named `rs_<6>` with HttpOnly, SameSite=Strict, Path=/ and Max-Age=86400.
  - The value contains neither the password nor its hex or base64.
  - A Bearer read with a cookie less than an hour old sets no new cookie.
- **The cookie alone.**
  - It gives the merged index, and mine's files with `Cache-Control: private, no-cache` and `Vary: Cookie, Accept-Encoding` (gzip asked), under `s/1/` too.
  - It never renews the cookie.
  - At 24 h it gets the plain answer.
- **Restarts.**
  - With the same password and folder, the old cookie still works.
  - With another password, it gets the plain index and a 404.
  - With a read-only stories folder, the start line says cookies last until a restart.
- **Two relays, one password.** One relay's cookie gets the plain answer from the other.
- **The guess window.**
  - 61 wrong Bearers on the index from one address. The right Bearer then gets the plain index for the rest of the minute, while `/api/ping` with the right password still gets 200.
  - A valid cookie from that address still gets the merged index.
- **No `--token`.** Everyone gets the merged index without `relay` marks and no Set-Cookie. The log's start line begins `WARNING: no password`.
- **Refusals.** `--public --stories` and `--proxy 1 --stories` without a password are refused.
- **`POST /api/stories/leave`.**
  - On A with a valid cookie: 204 and Max-Age=0 for its name.
  - On A and B with no cookie or a dead one: a bare 204, the same bytes and headers on both.
  - GET gets 405.
- **The overlay.** A request with the overlay's cookie and no stories proof gets no relay entry.
- **Key shadowing.** A `packages/mine/` folder made in the app while running wins at once, and mine is 'left' at the next look.
- **The log.** It holds neither the password, nor a cookie value, nor R.
- **The dynamic list,** with `--stories-poll 1`:
  - a folder added while running is listed and served within a few seconds;
  - a changed line gives a new fp, and the old generation folder is gone;
  - a folder written in two halves (story.json first, the rest 2 s later) does not fail half-way;
  - a broken change keeps the old fp served, `/api/stories` shows `failed`, and the failed generation's folder is gone;
  - a removed folder leaves the index at once, and its main.js is still 200 during the grace;
  - a story over 200 MB is left out with the reason;
  - with `--watch`, a `list` event arrives.

tools/relay-stories.mjs (W). The relay starts with `COLLAB_TOKEN` set to a made-up word. The real service worker is registered, and the page waits for it to control. New cases:
- **0.** No password: mine is not listed. `#mine` opens the Stories screen. No request for `packages/mine/` is made.
- **1.** The password entered through `HOST.collab.authTry`: mine is listed without a reload, then plays.
- **1b.** A read in flight while the password is entered: mine is listed (read(again)).
- Today's checks 1 to 3, with the password seeded in relayTokens.
- **4.** A second folder copied in while the page is open: listed after `HOST.live.check('test')`, with no reload. Also, on a `--watch` relay with the stream open: listed by the `list` event alone.
- **5.** The relay restarted with the same password while mine is open: a file fetched afterwards loads.
- **6.** Forget the password:
  - mine leaves the list;
  - `caches` holds no `/packages/mine/` entry and the cached index still lists the git stories;
  - an offline reload lists the git stories and not mine.
- **7.** Forget while offline (the relay stopped), then online again: no relay story comes back, the leave is sent at the next start, and `relayForget` is gone after it.
- **8.** The relay restarted with a new password: after the next API call (a 401, so 'stale'), the copies are dropped although the list was already plain.
- **9.** A page under `s/1/` forgets through the root's `api/stories/leave`.

Smoke: a new step in the `packages order` block. The test server is static, so use `page.route` on `packages/index.json` to read the request's headers:
- with no relayTokens, there is no Authorization header and the git cards are as before;
- with relayTokens for the page's own origin, the parse-time index request carries `Bearer`, no other request does, no address contains the word, and a second read within 5 minutes with a relay entry listed sends none;
- with relayTokens for another origin only, there is no header;
- `HOST.collab.authForget()` posts `api/stories/leave` (route stub) and the worker message `drop`;
- an Experiments-only change in the routed index bumps `HOST.listRev`.

Run that block once with `--blocks <its id>` (the id smoke-all prints for "packages order"). Run the collab password round (tools/collab.mjs, near :6615) once with its flag, since shared.js changes; it must still pass with the leave POST on a relay without stories. Before main: update.mjs (sw.js changed) and the full smoke run.

Cheap checks for the dev push:
- `node --check` on every changed .js and .mjs file;
- `node tools/release.mjs --check`;
- `node tools/packages/scan.mjs --check`;
- `node tools/home/build.mjs --check`;
- `node tools/docs/toc.mjs --check`;
- `node relay/test.mjs --stories` once.

8. DOCS AND RULES

relay/README.md, "Your own stories":
- Replace "as public as the app's own files". The new text says:
  - the stories are seen only by devices that entered the relay's password;
  - everyone else sees the relay as if it had none;
  - a relay with no password shows them to all, says so loudly at start, and is refused with `--public` or `--proxy`.
- Everything in a story folder outside `src/` (other than dot-names and links) is served to those devices. A `notes.txt` is published.
- The relay keeps its random key in `<stories>/.relay-key`. Delete that file to sign every device out. A new password does the same.
- Anyone who can write into the stories folder can run code as the relay within about 20 s. A build can read the relay's own secrets (/proc), whatever its environment says.
- The dynamic list: copy a folder in, wait about 20 s, and pages show it within a minute; change or remove likewise. Add `--stories-poll` and the caps.
- Behind a proxy, `--proxy N` is needed, or every device shares one address for the guess window. Set HSTS.
- On a plain-http LAN relay, the password crosses the network on page loads (at most twice an hour per open page).
- Add a line to the table of options (:59-99). The HELP text at W/relay/server.mjs:169-178 likewise.

relay/docs/operations.md, "Your own stories on a hosted relay":
- Step 3 drops the restart: copy the folder in by hand (Coolify's terminal, or scp to the bind mount). The log and `GET /api/stories` say when it is built.
- Remove "the stories are public".
- In the `--watch` table, `list` is also sent when the relay's own stories change.

docs/agents/packages.md, "A relay's own stories":
- Replace "Nothing in the shell, sw.js or shared.js changed ..." with the proof:
  - the Bearer on the index and when it is sent;
  - the cookie `rs_<n>` and its key from R and the password;
  - `relay: true`, `relayKeys`, `relayForget`;
  - `HOST.packages.forget`, `HOST.offline.drop`, the worker's `drop` and `DROPPED`;
  - perfrun's filter;
  - the dynamic list.
- Run `node tools/docs/toc.mjs`.

Other docs:
- **docs/agents/shared-rooms.md, "The relay's password".** One paragraph: tokenKeep for the page's own origin reads the index again or forgets the relay's stories, and the storage listener does the same for another tab.
- **docs/agents/shell.md.** One line where the index is read: its Bearer and when it goes.

AGENTS.md:
- The stories line (W/AGENTS.md, near 136-138) becomes: "A relay's own stories (`--stories <dir>`, December 2026): story folders outside git that a relay builds as they appear or change (no restart) and serves after the app's own, on its own address only, to devices that have its password (`relay/stories.mjs`; relay/README.md, "Your own stories"; docs/agents/packages.md)."
- The password rule (near 221-222) becomes: "The relay's password never goes into a log line, link, address, cookie, cache key, room key or file; it is kept per relay origin in `localStorage` `relayTokens`. A relay's own stories are proved by a cookie the relay makes from a random key of its own; without it a relay answers exactly as one without stories."

whatsnew.json for the release, in the owner's style:

new:
- "A relay can now have stories of its own that only people with its password see. Copy a story's folder into the relay's stories folder: its card comes within a minute or so, with no restart. Change a file and it is rebuilt; take the folder away and the card goes."
- "A device that already has the relay's password, from rooms or the studio, sees these stories at once. Any other device sees the relay exactly as before."
- "Have the password but not on this device? Open Shared on the page, or Relay password in the headset menu, and enter it: the stories appear without a reload."
- "Forget the password also takes these stories off the device, including the copies kept for offline use, even when the relay cannot be reached at that moment."
- "Stories on the main site, and on a relay without stories of its own, load exactly as before."

test:
- "On the test site, once it has a stories folder: open Stories with the password entered: the relay's story is there; open it, also in the headset."
- "Copy a second story in while a page is open: its card should come within a minute or two, without a reload."
- "In a private window, without the password: no sign of the relay's stories, and #<key> opens the Stories screen."
- "Forget the password, then enter it again: the stories go, then come back."

untested:
- "Whether the Quest Browser keeps the relay's cookie in and out of the headset and after the browser restarts: tried only in headless Chromium."
- "A folder copied in slowly over a slow link on the hosted relay."
- "Whether a rebuild on the hosted relay slows a room running at that moment."
- "The headset's Stories screen redrawing when a relay story joins or leaves the Experiments set."

9. RISKS, EACH WITH THE SIGN TO CHANGE COURSE

- **The Quest Browser drops or refuses the cookie** (in a session, or after a restart).
  - Sign: on the Quest, a relay story's card shows but opening it fails with 404s for its files (a bench job, or a note's console).
  - Change: the shell sends the Bearer on HOST.load's fresh fetch of main.js, and reads the index again with the Bearer (which sets a new cookie) when a listed relay story's file fails.
- **The guess window holds back devices with an old password.** Stale devices send at most one Bearer in 5 minutes each. Devices with a cookie are untouched.
  - Sign: reports that the stories vanish at an event.
  - Change: count only Bearers that never once succeeded from that address.
- **Polling costs too much** with many or large story folders.
  - Sign: `/api/stories` `lookedAt` falling behind, or relay CPU in Coolify every 10 s.
  - Change: a 60 s poll, with the top-level watch to bring looks forward.
- **A rebuild hits rooms on a one-CPU host.**
  - Sign: rooms lag during a build.
  - Change: builds only while no room has members, or a `nice` child.
- **A cookie lives on after an offline Forget** until the next start online sends the leave, at most 24 h.
  - Sign: relay-stories case 7 fails.
  - Change: shorter Max-Age.
- **The stories folder is read-only on a host,** so R is fresh at each start.
  - Sign: the start line.
  - Cost: after each deploy, an open relay story's next files fail until the page's next Bearer read (up to 5 minutes, at once on reload).
  - Change: `--stories-key <file>`.
- **Timing.** The plain answer runs one HMAC more on a stories relay, a few microseconds, well under network jitter.

Left out on purpose: pages on another origin (Pages with a relay), uploading stories (S8), a same-build check in rooms, a password per story, a mark on relay cards, rebuilding relay stories when the app changes under a running relay, the cloud bench, the voice tools, the 15 old-style builds, and Clear-Site-Data.

FOR THE BUILDER: the order of work

1. Once the review round on relay-stories has committed, merge dev into the branch with `git fetch origin dev && git merge origin/dev` (no rebase). That brings in v273. Take the next free release number.
2. Make the list dynamic in relay/stories.mjs (section 5):
   - the look loop and `--stories-poll`, the async signature with ctime, the caps, the top-level watch;
   - the two-look wait and the re-check after copying;
   - generation folders through the AT_ONCE pool, the old build kept on failure, the failed folder removed;
   - 'gone' with its 10-minute grace;
   - `onChange`, `onGone` and the report fields, with paths stripped from errors and control characters from names.
   - Keep `build()` as the first look, so the 8 s wait at start (server.mjs:3817-3821) and `--stories-check` stay.
3. Add the password to relay/server.mjs (sections 1.1 to 1.6):
   - R in `.relay-key`, K and the cookie name;
   - `storiesProof` with every cookie rule, `SFAILS` (60);
   - the gate in serve() with `appHas`, and the Set-Cookie rules;
   - sendFile's `vary` option, and `httpsOf(req)`;
   - `/api/stories/leave` clearing only a valid cookie;
   - the overlay's `index(req)` and overlay.mjs:138, `relay: true` only with a password in storiesObj;
   - `tell('list')` from onChange, eviction of GZ and BR from onGone;
   - `--stories-poll` in OPT and HELP;
   - the `--public` and `--proxy` refusals, the start line and the warning.
4. Write the relay/test.mjs steps from section 7 and run `node relay/test.mjs --stories` once.
5. Change the shell (section 2):
   - index.html HOST.packages (relayTok, root, read(again), the Bearer schedule, `relay`, `relayKeys`, the drop on a proved read, the listRev bump, forget, `relayForget` at start), HOST.live's relayToken reusing it, and HOST.offline.drop;
   - shared.js tokenKeep and the storage listener;
   - perfrun.js's filter;
   - sw.js's `drop`, `DROPPED` and `dropped`, and VERSION.
   - Then run `node tools/release.mjs` and write whatsnew.json.
6. Add the new cases to tools/relay-stories.mjs and run it once. Add the smoke step in `packages order` and run that block once with `--blocks <its id>`. Run the collab password round once with its flag.
7. Write the docs (section 8), then `node tools/docs/toc.mjs`.
8. Run the cheap checks (section 7) and commit, ending the commit as your session's attribution says. Leave the push to the main conversation, after its review round. update.mjs and the full smoke run come before main.

THE OWNER'S CHOICES

1. **How a device that lacks the password gets the stories.** I recommend nothing new: the Shared dialog's field and the headset menu's Relay password row, which ask on that relay today. Once the password is entered, the cards appear. A hint such as "this relay has more stories" would tell visitors they exist, which pin a forbids.
2. **Offline copies of relay stories** on a device with the password. I recommend keeping them: they open offline and Take all stories includes them, and Forget (or a password changed on the relay) clears them, offline too. The alternative is never keeping them, as with scenes; then they need the network every time.
3. **Where the relay keeps its random key.** I recommend a dot-file in the stories folder. Deploys then keep everyone signed in, and a new password, or deleting the file, signs every device out at once. The alternative is a key made fresh at each start: nothing kept on disk, but after each deploy an open relay story's next files fail until the page proves again (up to 5 minutes, at once on reload).
4. **How quickly a new or changed story shows.** I recommend the relay looking every 10 s and building once a folder has stopped changing for one look, then the page within a minute (at once with `--watch` or on returning to the tab). Faster looks cost the relay more work.
5. **A story taken away while someone plays it.** I recommend its card going at once and its files being served for 10 more minutes, so the person can finish.
6. **Setting up.** To try this on the test place, its Coolify resource needs a volume at `/stories` and `--stories /stories` in `RELAY_ARGS`; stories are then copied in by hand. I recommend the test place only, and the main relay left as it is until you want it there.
7. **Marking relay stories on their cards.** I recommend not marking them: they already sort after the app's own.
8. **The headset's automatic every-story run.** I recommend leaving relay stories out of it, so it stays the app's own measured plan. The alternative is to include them on a headset that has the password, which lengthens the plan and may stall it on a broken story.

(B) WHAT CHANGED AFTER THE CRITIQUES

- **The key.** K = HMAC(R, password), with R random and kept in `<stories>/.relay-key`. No scrypt. A cookie alone gives no offline password test, and two relays with one password do not share cookies (L3, S11).
- **The cookie's name** comes from K, with the `__Host-` prefix over https. Ports no longer collide (S7), and a sibling domain cannot toss the cookie (L6).
- **Cookie parsing is hard against garbage:** a length check before timingSafeEqual, a strict pattern, try/catch, a 4 KB limit, any value of the name accepted. A garbage cookie no longer reveals stories by a 500 (L1).
- **The cookie is refused when `Sec-Fetch-Site` is same-site or cross-site** (L5).
- **Max-Age is 24 h.** The cookie is renewed only on a Bearer proof, and only when it is over an hour old (L4).
- **Secure** is set over TLS, or whenever X-Forwarded-Proto says https, even without `--proxy` (L6).
- **The Bearer goes only at parse time, after tokenKeep, when no relay entry is listed (once in 5 minutes), and every 30 minutes.** SFAILS was raised to 60 (S5, L7, L9).
- **Vary** is `Cookie, Accept-Encoding` through a new sendFile option (L12, S6).
- **The leave endpoint** clears the cookie only when a valid one came, so A and B answer a stranger alike. (Found while correcting: a name made from K would otherwise differ between A and B.)
- **Forget is durable.**
  - `relayKeys` keeps the keys seen, so a stale-password forget still finds them (L2).
  - `relayForget` retries the leave and the drop at each start (S2).
  - entry() hides `relay` entries while no password is kept (S2).
  - The other tab calls forget() (S2).
  - forget() clears `pkgMains` and leaves a relay story on show (L2).
- **read(again)** stops forget and tokenKeep from taking an answer made with the old header (S3).
- **forget's wiring:** its own copy of root(), and HOST.offline.drop, which never waits on SW.ready (S4).
- **The worker's drop** rewrites every cached index copy (with `s/<n>/`) instead of deleting it, matches key paths under any prefix, refuses re-adds through `DROPPED`, and answers `dropped` (S1).
- **Stories removed by the host** are dropped from device caches at the next proved read (L2).
- **`relay: true` only when the relay has a password.** On an open relay, nothing is hidden or forgotten. (Found while correcting: S2's entry() rule would otherwise hide stories on an open laptop relay.)
- **The listRev bump** for Experiments-only changes (S9).
- **perfrun.js leaves relay stories out**, now owner's choice 8 (S8).
- **`tell('list')` is required on a `--watch` page, and the minute-read claim is corrected** (S10).
- **`--proxy` with `--stories` and no password is refused, and a loud WARNING line goes at start and after each rebuild while open** (L8).
- **Dynamic list:**
  - an async walk with yields, folders looked at one after another;
  - caps of 200 MB a story and 1 GB in all;
  - a top-level watch only;
  - GZ and BR evicted when a generation goes;
  - a failed generation's folder removed;
  - control characters stripped from names, paths stripped from errors (L11, L13).
- **Key shadowing:** the app's folder wins at once (L13).
- **Documented:**
  - the README now says what a folder publishes (everything outside src/);
  - that writing into the folder means running code on the relay (L10);
  - the `--proxy` need, HSTS, the plain-http exposure (L7, L9);
  - the p2p room key (L13).
- **Builds** go through step one's new AT_ONCE pool instead of a serial queue (the fix round 64cbd949).
- **More tests** for all the above. relay-stories.mjs runs with the real service worker (S tests).
- **The release number** is flagged, since v274 is planned for the slow-frame work.

(C) NOT TAKEN

- **Raising scrypt N** (S11): replaced by the random R, which removes the offline test altogether.
- **Clear-Site-Data on the leave answer** (L2, L13): "cache" may also clear the app's own offline caches (not checked), and the relay files are `no-cache`, so a stale copy is never used without the relay's 404.
- **An /api/ping after a read with no relay entry, to find a stale password** (L7): a wrong password there counts in FAILS and could lock rooms at an event, which the design avoids.
- **Counting only Bearers that never once succeeded** (L7): kept as a risk with its sign; 60 a minute and the 5-minute Bearer schedule should be enough.
- **Moving the existing `?token=` on /api/ws and /api/watch to a header** (L9): an existing fault outside this slice; noted for later.
- **Changing missing()'s update question when version.json was not read** (L13): the key already came from the room, so nothing new is revealed.
- **Clearing per-story settings (slideshowStories, storyRepeat, notebook records) on Forget** (L2): not checked what they hold. They name keys only, which the device saw while it had the password.
- **Refusing a folder the relay itself wrote** (L10): the relay writes no story folders, only `.relay-key`, which is never a story.