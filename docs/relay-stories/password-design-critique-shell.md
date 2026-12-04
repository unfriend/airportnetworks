S1b DESIGN, critic "shell". Read-only. I read W = .claude/worktrees/relay-stories (ba445345). Line numbers are near. Not checked: relay/stories.mjs internals (section 5's scan and queue), the Quest's cookie handling, home.js beyond how it redraws, bench.js beyond where it reads the list.

The cookie route holds up on every load path I traced. A cookie rides with <script src>, HOST.load's fetch, the audio element and the Web Audio fetch (index.html:1130, 1332), HOST.pkgUrl and relative addresses, miniatures (HOST.lowpolyUrl, index.html:3374, a script element), and the service worker's own fetches. No story code or engine file uses credentials:'omit'; the only one is the studio-recording fetch at index.html:5525. Git stories, Pages and a plain host change only by an empty headers object and a localStorage read.

The design needs the changes below.

FINDINGS, most serious first

1. The worker's `drop` would break offline start for the whole app. The design deletes the cached index (section 3).
 - The offline start reads the page's package list from the cached packages/index.json (sw.js:274-278: on a network failure it answers cached() or Response.error()).
 - That index lists every git story too, since every story is a package.
 - After Forget and a restart offline, read() fails, the list is empty, and nothing opens.
 - Smallest change: drop rewrites the cached index with `relay: true` entries filtered out and does not delete it.
 - Do it for every cached copy matching /packages\/index\.json$/, which includes `s/<n>/packages/index.json`. Pages under `s/<n>/` cache under that prefix; the design's "under the scope" test misses it.
 - Test the key path as /(^|\/)packages\/<key>\//, not /packages/<key>/ from the root.
 - Also stop takeMains (sw.js:96) and takeAll (sw.js:131) re-adding files after a drop. Both hold a merged index read earlier. Either drop waits for `MAINS` and `TAKE.run`, or it records the dropped keys and pkgAdd refuses them until the next index read.

2. Forget is not durable, because the cookie renews itself.
 - The relay renews the cookie on any index read once it is a day old (1.2), and the leave POST is the only thing that kills it.
 - Forget while offline, or while the relay is down, leaves the cookie alive. After going online again the relay answers the merged index and the stories come back.
 - The worker's own fetches, takeMains and takeAll, carry that cookie too, so they download the relay's files again without any password.
 - The proposed mitigation (send the leave again at the next start if the last index had relay entries) cannot work, because drop has already removed those entries.
 - Smallest change: forget() writes a localStorage flag `relayLeave` (no secret in it) before the POST. read() retries the POST while the flag is set and `relayTokens` has no entry for the origin, and clears the flag on a 204.
 - Also let entry() drop `relay: true` entries while relayTok() is empty. This stops the page showing cookie-only stories and costs one line.
 - Related: the `storage` listener (shared.js:462) calls read() when another tab forgets, and the other tab may read before the first tab's leave POST lands. The relay then still answers the merged index through the cookie. On a removed `relayTokens` entry the other tab must call forget() (which re-reads after the POST), not read().

3. read() returns the read already in flight (index.html:3212, `if (P.reading) return P.reading`).
 - forget() and tokenKeep's read() can therefore get an earlier read made with the old Bearer, and its answer is applied.
 - After Forget, the old merged index is applied and the cards stay.
 - After the password is entered, an in-flight plain read leaves the cards out for up to a minute.
 - Smallest change: `read(again)`. When `P.reading` exists and `again` is set, return `P.reading.then(() => read())`. tokenKeep's hook and forget() pass it.

4. forget() cannot be written as the design places it, because the pieces it needs are defined later.
 - HOST.packages is an IIFE at index.html:3163. HOST.live's root() (:4869) and HOST.offline's post() (:6509, private, waits on SW.ready, which may never resolve without a worker) come later.
 - Smallest change: assign `HOST.packages.forget` after HOST.live and HOST.offline exist, or copy the one-line root().
 - Add `HOST.offline.drop(keys)`, which does not await SW.ready. forget() must reach read() whatever the worker does.
 - Do not use a relative `api/stories/leave` from a page under `s/<n>/`. serve() strips `s/<n>/` for app files only, not for /api.

5. The proposed Bearer rule feeds the guess window. The design sends it on every index read, and that is 1 to 3 requests a minute from each stale device.
 - A stale password never gets a 401 on the index (the plain answer is a 200), so the page cannot know and keeps sending.
 - The sources are read() from check('minute') (index.html:4906, every minute), the visibility check, and missing() (:5031, every 30 s per unknown station story).
 - A venue router with a handful of stale devices and tabs reaches SFAILS's 20 a minute. Right Bearers from that address are then ignored, so new devices cannot prove themselves and the stories vanish.
 - Smallest change: the page sends the Bearer only (a) at the parse-time read, (b) after tokenKeep, (c) when its list holds no relay entry, at most once per 5 minutes, and (d) after forget's re-read it sends none. A page with a valid cookie then sends none.
 - Also raise SFAILS to about 60 a minute. It guards one word against online guessing, and FAILS' 20 stays for the API.

6. A second bug in sendFile for relay files (relay/server.mjs:1829).
 - `...extra` is spread last, so `extra: { Vary: 'Cookie' }` replaces `Vary: 'Accept-Encoding'` on text files. Gzip and brotli bodies would then be cached without that key.
 - Smallest change: give relay files `Vary: 'Cookie, Accept-Encoding'`, as sendBuf does at :1883, or add a `vary` option to sendFile.
 - Add a test that a gzip answer for mine's main.js carries both.

7. The cookie name collides across ports.
 - Cookies ignore the port, so two relays on one host (127.0.0.1 in relay/test.mjs and tools/relay-stories.mjs, or two on a laptop) overwrite each other's `relayStories`.
 - Each then sees a bad MAC and answers plain until the next Bearer read. This also makes the tests flaky on a shared browser context.
 - Smallest change: name the cookie from K, for example `rs_<first 6 characters of base64url(HMAC(K,'name'))>`. Relays with the same password then share it harmlessly. The leave endpoint clears its own name.

8. The perf run and bench would run the relay's stories.
 - perfrun.js:359 and :404 take HOST.stories(). The headset in bench mode has the password, so its automatic "dev: every story" plan, which starts after each reload onto a new release, now includes relay stories.
 - Those stories are unbudgeted and may be custom code, which the owner allows. They lengthen the roughly 25-minute plan, and their keys are unknown to budgets and `notes.mjs perfrun`. A broken one could stall the plan that gates every headset job.
 - bench.js:468 and :572 also put relay keys into the fingerprints they report. Whether the cloud side ignores extra keys: not checked.
 - Smallest change: filter `!m.relay` in perfrun.js at those two lines (perfrun.js is loaded on demand, so run release.mjs for MODS_FP). Or the owner accepts it. Either way, say which in section 6.

9. home.js does not redraw for a relay story with `list: "experiments"`.
 - The design says home.js redraws on HOST.listRev (home.src.js:124, 290, 418). read() bumps listRev only when merge() changes the main list (index.html:3203-3206).
 - An Experiments-only change calls HOST.cards() but not a redraw. The headset's Stories screen shows the old Experiments cards until something else bumps listRev. Git Experiments packages have the same gap today.
 - Smallest change: in read(), when the packages JSON changed but merge() returned false, do `HOST.listRev++`.
 - I did not check how Experiments cards reach home.js (home.src.js:519, HOST.menu.cards()), so confirm that when you build.

10. The statement that HOST.live "already reads the index every minute" is false on a --watch page with an open stream.
 - check() returns at once while L.watching (index.html:4906), and so does the visibility trigger. The only paths are the `list` and `hello` events (:5178-5181) and missing() via reread().
 - So `onChange -> tell('list')` is required on a --watch relay, not optional. Test it as such: a page on a --watch relay with a stream open sees a new folder with no reload.
 - A stream whose token went stale (the relay restarted with a new password) gets a 401 and EventSource does not retry. L.watching stays true, so the page never reads the index again. Only tokenKeep's direct read (shared.js:342) frees it. That is why the tokenKeep hook matters here.

11. Rule b, the cookie made from the password. The design is honest, but add the one fact that matters.
 - The owner calls the password "one word" (shared.js:313), and scryptSync at N=2^15 took 89 ms. That is about 11 guesses a second per core, so a one-word password falls to a dictionary offline from any cookie copy (a HAR export, a devtools screenshot).
 - The Bearer in the same HAR gives the password outright, so there is no new exposure, as the design says. It only changes what a leaked cookie alone gives.
 - Raise N to 2^17 (about 350 ms, 128 MB, set maxmem), or take choice 3's alternative of a random key.
 - Keep the proposed AGENTS wording: "the password never goes into a cookie" stays true because the value is only a MAC.

12. Merge dev (v273) first. As the designer says, the branch has sw.js at v272. index.html, sw.js and whatsnew.json conflicts are likely, and every line number here will shift. VERSION becomes v274 after the merge. A new file is not needed, so SHELL and APP_FILES stay.

CHECKED AND FINE

- Parse-time read: `relayTokens[location.origin]` is only present when that relay served the page. Pages and plain hosts send the same fetch with an empty headers object.
- The Authorization header passes the service worker: fetch(req, ...) keeps it. Set-Cookie is processed by the network stack, and the Cache API keys are strings, so no Vary or cookie value reaches the cache.
- `Vary: Cookie` in Cache.put is fine, because the keys are strings (the same applies to the existing Vary: Accept-Encoding).
- The `?v=` hit from the worker's cache is served with no network check (sw.js:290). That is why drop on Forget is needed, and it is covered once findings 1 and 2 are fixed.
- #key at boot: `mine` is unknown on a device without proof, so the Stories screen opens and no request for mine's files is made (index.html:6416-6437). Rooms: missing() throttles each story to once per 30 s and the card says "Not on this device". Room keys and FORMAT are untouched.
- A story added, changed or removed while the page is open goes through read() and HOST.live's changed(key) as git packages do. A removed story on show keeps its card (`cur`, index.html:3203, 3227). Its lazy files stop after the 10-minute grace.
- Listeners: the new setTimeout in tokenKeep and the storage listener's call add no story listener. The storage listener already exists unquoted in shared.js:462, a shell file.
- Overlay: `index(req)` and overlay.mjs:138 are as the design says.

TESTS

- Pin a (relay A against relay B) fails on step one, where an anonymous request gets mine. Good.
- The log check and the "cookie contains no password" check are vacuous on step one. Keep them, but they do not guard anything yet.
- The existing collab password round (tools/collab.mjs:6615) is the only cover for tokenKeep and authForget. Run it once with its flag after shared.js changes. Make it assert that `POST api/stories/leave` on a relay with no stories answers 204 and does not break Forget.
- No smoke block seeds relayTokens, so the new step in "packages order" is the only cover for the index Bearer.
- Missing tests:
 - offline Forget, then online again, shows no stories;
 - Forget while a read is in flight;
 - a page under `s/1/` forgets through the right root;
 - an offline reload after Forget still lists the git stories;
 - the gzip Vary header;
 - the same cookie jar against two ports;
 - a stale password sending the Bearer no more than once per 5 minutes;
 - a --watch page with a stream open picks up a new folder;
 - a worker with the real service worker registered in tools/relay-stories.mjs case 6.
- update.mjs before main, as the design says.

Report as untested: the Quest keeping or dropping the cookie, in and out of immersive mode and after a restart; the headset redraw of cards; and a copy of a story folder arriving over a slow link.

VERDICT: ready with changes
- Findings 1 to 5 break a path (the offline start, Forget, an in-flight read, the forget wiring, the guess window). Each fix is a few lines.
- The cookie choice and the gate in serve() otherwise hold: git stories and the Pages and plain-host paths are unchanged, and a relay with no proof answers as one without stories.
- Findings 6 to 8 also need to go into the builder's brief; 9 to 12 can be left to the builder.