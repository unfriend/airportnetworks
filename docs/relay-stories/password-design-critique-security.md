LOCKSMITH REPORT on S1b (relay stories behind the password, dynamic list)

Read: worktree relay-stories (its tracked files at ba445345, plus the uncommitted edits in relay/server.mjs, relay/stories.mjs, relay/test.mjs), relay/overlay.mjs, sw.js, index.html HOST.packages, shared.js tokenKeep/authSaw. Not checked: home.js, the bench client, the Quest.
Tried: relay A (step one code, made-up password, --stories) against relay B (same, no --stories), unproved GET of 17 addresses. Scratch files, no password in them or here: .../scratchpad/relay-stories-pw/ (probe.mjs, relayA.log).
Result of the try:
- Today the index and every listed file are open (expected: that is what S1b gates).
- These answer byte for byte the same on A and B, so the gate has a clean target: /api/stories, /api/ping and /api/stories/leave (all 401 {"error":"missing or wrong token"}), /api/health, and 404 "Not found\n" with no-store for packages/mine/ and packages/mine (no slash), /packages/MINE/, packages/mine/src/build.mjs, a link inside a story, a dot-file, and a file that is not listed.
- A non-src file in a story folder, notes.txt in my try, IS listed and served. Everything outside src/, dot-names and links is published to proved devices. Say so in the README.

FINDINGS, most serious first

1. A garbage cookie can tell a stranger that the relay has stories (implementation trap in 1.2).
How: send `Cookie: relayStories=x` (any length other than 43) to packages/index.json.
Why it leaks: the design says "crypto.timingSafeEqual on the MAC". Node throws ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH when the lengths differ (I ran it). serve()'s .catch(fail) (server.mjs, request(), near :3796) turns that into 500 "Internal error" plus a log line. A relay without --stories answers the normal file or 404.
What is got: one request shows "stories relay", and each request writes a log line, so an unauthenticated visitor can fill the log. NaN from parsing a bad `issued` is the same family.
Change: compare lengths first, as overlay.mjs cookieOk does. Wrap the whole of storiesProof in try/catch that returns false. Accept at most one Cookie header of at most 4 KB. Add these cookies to the pin-a test, A against B: wrong length, non-base64url, `rs1.` alone, huge, duplicated name, name without value.

2. After Forget or a changed password, the keys to drop may already be gone, so the offline copies stay (section 2.1 and 3).
How: the relay restarts with a new password. Every cookie fails at once. The next index read (minute timer) is plain, so P.all has no `relay` entries. The next API call gets 401, authSaw calls tokenKeep(o,'') and then forget(). forget() takes its keys from P.all.filter(m => m.relay), which is now empty. The worker drops nothing. PKG still holds the relay stories' main.js, models and narration (sw.js: kept by ?v= address, answered from cache with no network trip, :290-300), and the cached index. With plain Forget the order is right; with a stale password it is not.
What is got: someone using that browser profile afterwards, with no password, can read the story code and data from Cache Storage or the devtools. The story itself runs offline if its address is known.
Also left behind after Forget:
- localStorage `pkgMains` (index.html :3238) holds "key fp" for every relay story until the next page load rewrites it.
- The story on show keeps its card and keeps running until another story starts (:3225-3226). On a headset handed to the next person, the card, title and story are still there.
- Per-story settings (`slideshowStories`, `storyRepeat`, notebook and perf-run records that name the key): not checked.
Change:
- Keep the relay keys, not secrets, in localStorage `relayKeys` whenever a `relay` entry is seen. forget() drops that list plus the current one.
- Or let the worker work it out. Add `{type:'drop', except:[git keys]}`, deleting every /packages/<key>/ entry whose key the plain index does not name.
- forget() also clears `pkgMains` and calls HOST.go to the Stories screen when the story on show is a relay one.
- Optional for the HTTP cache: `Clear-Site-Data: "cache"` on the leave answer, https only (not tried).
- A story removed by the host is never dropped from device caches either. Clearing on removal needs the same `except` rule at each index read.

3. The cookie is a MAC under a key made from the password, so the cookie becomes an offline password test (1, "Flag (rule b)").
How: scrypt N=2^15 took 85 ms here, about 12 guesses a second a core. Anyone who gets one cookie value can try dictionary words offline. The key is fixed (salt 'networks relay stories v1'). The online limit is 20 a minute.
What is got: the owner's passwords are "one word". 10^6 words is about 23 core-hours, so a single GPU or a few cores crack it in minutes to hours. A random key would give nothing back.
Where the cookie goes that the password does not: Cloudflare or any proxy that logs Cookie (README names a CDN), browser cookie jars and backups, and every request including the audio and image loads. The claim "anyone who sees the cookie already sees the password" holds only for the profile and for TLS-terminating proxies. It does not hold for a cookie copied alone.
Same cause, a second hole: two relays with the same password (the lab relay and the main relay is plausible) accept each other's cookies, as the salt and MAC input carry no relay identity. A cookie from one replays on the other.
Change: K = HMAC-SHA256(R, TOKEN), with R 32 random bytes kept in a file in the relay's writable state (beside .notes, or the scenes folder) or, with no writable folder, made fresh at each start. No scrypt then. The password change still kills every cookie. A deploy keeps cookies where R is kept. R is a relay-made random, which the owner's rule b allows. This changes choice 3, and with R kept the cost vanishes. At least add the relay's Host and a random per-install salt to the MAC input.

4. The cookie never dies while it is used, and Forget cannot revoke it (1.2 sliding renewal, 1.5).
How: a cookie older than a day is renewed on cookie proof. A copied cookie can be replayed daily for ever. Forget only clears the browser's copy. A thief keeps access until the password changes.
Also unnecessary: the page sends the Bearer on every index read (each minute, each load) while the password is kept, so a long Max-Age buys nothing.
Change:
- Renew on Bearer proof only, never on cookie proof.
- Max-Age and server-side age limit 24 h (or 6 h).
- Keep the short Set-Cookie on every Bearer read, but keep the cookie if the one sent is younger than an hour, to avoid churn.
Then a copied cookie dies within a day and Forget is worth something.

5. SameSite is site-wide, not origin-wide (pin e, cookie attributes).
How: the app is at stories.lbi-netmed.com and the test relay at stories.lab.lbi-netmed.com. Both are one registrable domain, so they are same-site. Any page on any sibling subdomain (another app on the owner's domain, a subdomain takeover, XSS) loaded in a visitor's browser can do `<script src="https://stories.lab.../packages/mine/main.js">`. The SameSite=Strict cookie is sent, and the code arrives in the attacker's page, with its embedded data. The relay's static answers carry no CORS headers, so fetch() reads are blocked, but script src does not need CORS. <audio> and <img> loads of the files work the same.
What is got: relay story code and data, from a visitor who holds the cookie.
Change: accept the cookie only when `Sec-Fetch-Site` is absent, `same-origin` or `none`. Browsers (Chromium, so the Quest Browser too, not tried there) always send it. Curl has no cookie to copy unless it stole one. Add the test: a good cookie with `Sec-Fetch-Site: same-site` gets the plain answer.

6. Cookie flags: tossing and downgrade (1, attributes).
- Cookie tossing: a sibling subdomain can set `relayStories=junk; Domain=lbi-netmed.com`. The browser then sends two cookies of that name. If the relay checks only the first, the stories vanish for that visitor and the relay never clears it. Accept if ANY value of that name verifies. On https use the name `__Host-relayStories`, which the browser keeps host-only, Path=/, Secure.
- Secure follows uploadPage's rule (server.mjs:2792): X-Forwarded-Proto only with --proxy. Without --proxy behind Traefik the cookie is not Secure, and the first plain http:// request, before the redirect, sends it in clear. Use Secure whenever the request is https or the proxy says so, and tell hosts to set HSTS.

7. SFAILS can hold back every Bearer proof from one stranger (1.2).
How: on a relay behind a proxy without --proxy, addrOf is the proxy's address for everyone. Send 21 wrong Bearers to packages/index.json. Everyone's Bearer is then ignored for the rest of the minute. Cookie holders are unaffected, and FAILS (rooms, scenes) is untouched. The same holds for one stranger on the same router or IPv6 /64.
What is got: a nuisance only, no way in. Devices that have the password but no cookie yet (first load after the upgrade, or after a restart with a new password) see no stories for a minute.
Change: README: with a proxy, --proxy N is needed for these limits. Fine as designed otherwise. A device with a stale password also never finds out, because a wrong Bearer on the index gets a plain 200 (pin a), so it sends the wrong Bearer for ever, one count a minute. It learns only at its next API call. Optional: one /api/ping after a read that listed no relay entry while a password is kept.

8. A relay with no password: as open as scenes, but nothing tells the host (1.1, 1.6).
- The design's `--public` refusal covers Coolify's recommended RELAY_ARGS. The Dockerfile's default CMD has neither --public nor a password (Dockerfile last line).
- A missing or mistyped COLLAB_TOKEN secret on a hosted relay with --proxy but no --public makes the stories world-readable, silently. Scenes have the same risk.
- Change: refuse --stories with --proxy and no password (a proxy means public), or print a start line that begins "WARNING: no password: these stories are open to everyone who can reach this address". The planned "open: this relay has no password" is easy to miss in a Coolify log.
- Also log that line again at each rebuild while open.

9. The password goes on the wire more often (2.1, rule 4).
- The page now sends the Bearer on every page load (parse time) and every minute, even for people who never use rooms or scenes. On a plain-http LAN relay the password is then in clear on every page load of every device that ever entered it. Today it flies only on a call that uses it.
- Existing, not new: `?token=` is already on /api/ws (shared.js:669) and /api/watch (index.html:5160), so the password already reaches proxy access logs on a hosted relay that uses rooms. That weakens the argument against `?token=` for packages (it is still right: the new one would be on every file) and means rule 4 is already broken. The relay's scrub() covers its own log only.
- Change: nothing for the design. Say so in the README and the whatsnew "untested". Consider moving the existing two to a header or a one-time ticket later.
- Paths where the password itself reaches an address, cookie, cache key or file in the new design: none found. The cookie value, the SW cache keys and the log lines carry none.

10. Dynamic list: it widens who can run code on the relay (5).
- Before, a story's build.mjs ran at deploy. Now any file landing in the folder runs as the relay user within about 20 s: no sandbox, and a child of the relay's uid can read /proc/<pid>/environ, so "environment of PATH only" does not hide COLLAB_TOKEN or R2 keys.
- Anything with write access to that volume becomes code execution: a sync tool, a backup restore, a shared bind mount, S8 uploads later.
- The default `<scenes>/.stories` is safe from the scenes API: SCENE_NAME (scenes.mjs:10) cannot start with a dot, and sceneFile refuses dot segments (server.mjs:2153). Checked.
- Change: README says so in one sentence. Do not auto-take a folder for which the relay itself wrote. Keep "rebuilt only when the signature is stable for two looks".

11. Dynamic list: resource faults that can stop the relay serving rooms (5).
- Signature walk: 5000 files × up to 200 folders every 10 s, done synchronously, blocks the event loop for tens of ms to seconds and so lags rooms. Use fs.promises with a yield every few hundred stats, and stagger the folders. Cap bytes (say 200 MB a story, 1 GB the cache), not only 5000 files. A story folder that is a link to a big tree is only caught by the cap if the walk runs before the copy, as designed. Step one has no cap at all (stories.mjs `cp`).
- `fs.watch(dir, {recursive:true})` on Linux in Node 22 takes one inotify watch per subfolder. A story with node_modules can exhaust the host's fs.inotify.max_user_watches, which --watch and other containers share. Watch only the top folder, non-recursive, and let the poll decide.
- BR and GZ maps (server.mjs:1725-1734) are keyed by file path and never evicted. Each generation folder is a new path, so every rebuild of a served story leaves its packed copies in memory. Evict by the file's `cache/<key>/<n>` when its generation goes.
- A failed new generation's folder must be removed too (the design names only the earlier generation).
- Folder names go into log lines raw before the key check (stories.mjs `left`), so a name with a newline or an escape forges log lines. Host-only. Strip control characters.
- A stranger cannot start any of this. No request starts a look or a build.

12. `Vary` is overwritten (1.3).
sendFile's head is `...(SQUEEZE ? {Vary:'Accept-Encoding'} : {}), ...extra`, so `extra: { Vary: 'Cookie' }` replaces it. Proved js and json files then lose Accept-Encoding in Vary. Use `Vary: 'Cookie, Accept-Encoding'` (sendBuf already does).

13. Smaller points
- Key shadowing: serve() asks STORIES.has(key) before the app's folder. A git package added by a live checkout (laptop with git pull) shares a key with a relay story for up to one look, and proved devices get the relay's files. Check that packages/<key> is not an app folder before answering from the cache.
- /api/stories errors can carry the relay's absolute paths (build failure text). Only password holders see them. Strip paths.
- Rooms: in peer-to-peer and on-device rooms, a member without the password sees a station with key `mine` and the "Not on this device" card, so the key (not the title) is known to anyone with the room link. Design 4 argues only for relay rooms with a password. Say so. Also index.html `missing()` (:5028-5041) asks the update question when L.v or L.v.stories is not loaded, which could name the key.
- Overlay: today (step one) storiesObj is given to the overlay with no check, so a benchOv cookie holder sees relay entries. The design's `index(req)` fix is right. Test it.
- Grace after removal: a story taken away because a secret was put in it by mistake stays served for 10 minutes to proved devices and for ever in their caches (finding 2). A relay restart clears the grace. Say so.
- `/api/stories/leave` before authOk is fine (the cross-site Set-Cookie of a Strict cookie is refused by browsers; a stranger cannot clear anyone's cookie).
- HTTP cache: relay files are `private, no-cache` and so may sit on disk after Forget (revalidation gets 404, the bytes stay until then). `no-store` would cost the second load a whole fetch; the Clear-Site-Data answer above is cheaper.

WHAT HOLDS
- Unproved requests fall through to exactly the code of a relay without stories, for the index (sendFile, no-store), a relay key's file (fs 404 "Not found\n", no-store) and `s/<n>/` (the prefix is cut at server.mjs:1765-1768 before the hook). My A/B probe confirms the 404 side today for the 404-class addresses, HEAD and slash variants (`packages//mine/main.js` normalises to the same route, and so would the gated one).
- /api/ping, /api/stories, /api/watch (so tell('list')) and the log store are behind authOk, giving 401 on both relays. /api/health says nothing about stories. The watch `hello` carries only git fingerprints.
- Never served: src/, dot-names, links, unlisted files (tried). A story key cannot become a path (regex ^[a-z][a-z0-9-]{1,30}$, `packages` refused, the cache folder is 0700 under the temp dir). Served files are checked with realpath inside the build folder.
- Static answers carry no CORS headers, so no cross-origin read by fetch.
- 404 and index answers for strangers are no-store, so a CDN or the SW cannot learn a plain answer for a proved address (SW keeps only ok 200 packages answers).
- SW cache keys are addresses. fetch() hides Set-Cookie, so no cookie value reaches Cache Storage. The cookie is HttpOnly, so no page script, git story or relay story reads it (any page script can still fetch the files with it, and can read relayTokens anyway).
- SFAILS separate from FAILS, no 429 and no different answer when held back, so no oracle on the password. Online guesses stay at 20 a minute.
- Passwords: no path found in the design where the password itself reaches an address, cookie, cache key, log line or file beyond relayTokens. notes.js:715 and perfrun.js:146 already scrub it from uploads.
- Build and folder: nobody without the password or write access to the stories folder can trigger a rebuild, fill the disk or stop the listen (the 8 s wait is bounded). A half-copied folder cannot fail the served build under the two-look rule plus the re-check after copying, though a pause of more than two looks in a slow copy can build a story missing its later files and then rebuild.

Tests to add on top of section 7: the cookie shapes in 1; `Sec-Fetch-Site: same-site` with a good cookie; a cookie made by a second relay with the same password; a cookie older than the new Max-Age; drop after a stale password (offline index read first, then forget); log line count after 20 garbage cookies.