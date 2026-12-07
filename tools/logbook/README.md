# The developer logbook

A blog-like page of what was decided, released, found, measured and fixed while the app was built, with the screenshots
from the headset bench and the headless checks: one long scroll, newest first, a heading a day, filters by kind and by
where it was seen. It is for the team only, so it may hold anything (the owner's words, numbers, pictures of the owner's
data); for that reason its content is never in this repository.

The owner asked for it on 7 December 2026:

> can we start something like a developer logbook where we store all our screenshots and decisions in a blog like
> webpage format? for now we can just use what we have currently and start with that to see if i like it

> its for internal use only so could include anything and just put it on the relay?

> i meant on the r2 via the relay of course

## Where it lives

- **The content**: one folder in the relay's scene store, named `logbook` (on the test relay the store is Cloudflare R2,
  `--scenes r2`; `relay/r2.mjs`). Every file there is behind the relay's password, as every scene file is (`sceneFile`
  and `/api/scenes` in `relay/server.mjs`).
- **The page**: `logbook.html` and `logbook.js` at the repository's root, served by the relay (`APP_FILES` in
  `relay/server.mjs`); not in `sw.js` (not part of the app, nothing kept offline). Open
  `https://<the relay>/logbook.html`, or the page from any other host with `?relay=<the relay's address>`.
  It finds the relay (the address in `?relay=`, else the server it came from, else the relay the app last used on this
  device, `localStorage` `collabRelay`), takes the password the app keeps for that relay (`localStorage` `relayTokens`,
  per relay origin, as `shared.js` keeps it) or asks once in a field and keeps it there, lists the folder
  (`GET /api/scenes/logbook`: in R2 each file with its own signed link) and reads `originals/data.json` and the
  pictures. The password goes only into the Authorization header. On a host with no relay, with no password or a wrong
  one, or on a relay without the folder, it says so. It never writes anything.
- The studio's scene list leaves the name `logbook` out (`plainScenes` in `tools/studio/engine/e4_files.js`).

## The folder

```
logbook/
  originals/data.json    the posts
  img/<name>.jpg|.png    the pictures, each under 2 MB, each shown by a post
```

The posts are in `originals/` because the relay takes a scene's files only by its upload rules
(`relay/scenes.mjs` `uploadPath`): outside `originals/` only models, sounds, videos, pictures and data (`.bin`), so a
`data.json` at the folder's top would be refused by `tools/studio/push.mjs`. No `layout.json` (the studio would take the
folder for a scene).

`data.json`:

```
{ "logbook": 1, "title": "Developer logbook", "about": "<one line>", "updated": "YYYY-MM-DD", "posts": [ <post>, ... ] }
```

Each post (newest first; a day's posts newest first too):

| Field | |
| --- | --- |
| `id` | unique, lower-case letters, digits and `-` (the page's address for it is `#p-<id>`; by habit `<date>-<title's words>`) |
| `date` | `YYYY-MM-DD` (the day's address is `#d-<date>`); `time`, optional, `HH:MM` |
| `title` | a short line |
| `kind` | `decision`, `release`, `finding`, `measurement`, `fix` or `plan` |
| `tags` | `{ release: "networks-v<n>", story: "<key or keys>", where: "headset" / "headless" / "both", topic: "<word>" }`, each optional (`{}` for none) |
| `text` | plain text; a blank line starts a new paragraph |
| `quote` | optional: the owner's own words, as they wrote them |
| `pics` | `[{ file: "img/<name>", caption: "<what it shows>", where: "headset" / "headless" / "page" }]` (`[]` for none) |
| `refs` | `["docs/... part 3", "whatsnew/networks-v312.json", ...]`, plain text (`[]` for none) |

Every text is shown as text, never as HTML. Never put into it a password, a token, a signed link or an address with a
key, or an email address (`check.mjs` looks for them).

## Adding a day

1. Start from the folder last sent, kept outside the repository (`logbook/originals/data.json` and `logbook/img/`).
   If it is not at hand, `node tools/studio/r2sync.mjs pull logbook <folder>` brings it down from R2 (the bucket's
   keys from the environment, as for the relay).
2. Put the day's pictures into `img/` (JPEG or PNG, under 2 MB; a contact sheet of several shots is one picture; about
   1,200 px wide is plenty) and add its posts at the top of `posts` (newest first), with `updated` set to the day.
3. Check it: `node tools/logbook/check.mjs <folder>` (the fields, the pictures there and used, the relay's path rules,
   nothing secret).
4. Send it: `node tools/studio/push.mjs <folder> <relay> --as logbook --replace` (the password asked, or
   `COLLAB_TOKEN` in the environment). It sends only files that are new or changed; a picture taken out of the folder
   stays on the relay unused until it is removed there.
5. Open `https://<the relay>/logbook.html`.
