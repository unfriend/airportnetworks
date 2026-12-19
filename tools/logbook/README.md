# The developer logbook

A blog-like page of what was decided, released, found, measured and fixed while the app was built, with the screenshots
from the headset bench and the headless checks: one long scroll, newest first, a heading a day, filters by kind and by
where it was seen. It is for the team only, so it may hold anything (the owner's words, numbers, pictures of the owner's
data); for that reason its content is never in this repository. It is internal only: no public page names or links it,
the architecture page included (the owner, 8 December 2026: "logbook is internal only, so leave as is, add architecture to
the regular page").

The owner asked for it on 7 December 2026:

> can we start something like a developer logbook where we store all our screenshots and decisions in a blog like
> webpage format? for now we can just use what we have currently and start with that to see if i like it

> its for internal use only so could include anything and just put it on the relay?

> i meant on the r2 via the relay of course

## Where it lives

- **The content**: one folder in the relay's scene store, named `logbook` (on the test relay the store is Cloudflare R2,
  `--scenes r2`; `relay/r2.mjs`). Every file there is behind the relay's password, as every scene file is (`sceneFile`
  and `/api/scenes` in `relay/api/scenes.mjs`).
- **The page**: `logbook.html`, `logbook.js` and `logbook.css` at the repository's root, served by the relay (`APP_FILES`
  in `relay/api/files.mjs`); not in `sw.js` (not part of the app, nothing kept offline). Open
  `https://<the relay>/logbook.html`, or the page from any other host with `?relay=<the relay's address>`. The relay
  sends the page with a policy of its own (`LOGBOOK_HEAD`: connections only to the relay and its R2 bucket, never in a
  frame); the page's meta policy, for a copy on another host, allows connections to any https address.
  It finds the relay (the address in `?relay=`, else the server it came from, else the relay the app last used on this
  device, `localStorage` `collabRelay`), takes the password the app keeps for that relay (`localStorage` `relayTokens`,
  per relay origin, as `shared.js` keeps it) or asks once in a field and keeps it there (asked only for the page's own
  server or a relay this device already uses: a link's `?relay=` to another address never gets a password field), lists the folder
  (`GET /api/scenes/logbook`: in R2 each file with its own signed link) and reads `originals/data.json` and the
  pictures. The password goes only into the Authorization header. On a host with no relay, with no password or a wrong
  one, or on a relay without the folder, it says so. It never writes anything.
- **Two looks** (the owner, 7 December 2026: "i like the logbook but i wonder if we can have a more cyberpunk like style
  for the logbook with a switch for this one", and then "i like the cyberpunk look but it is not wild enough yet, make the
  posts look like some futuristic windowing system X cyberpunk messageboard and offset each a bit and things like that,
  go wild with the corners etc"): the plain one (light or dark, as the system says) and a cyber one, the desktop of a
  night-city windowing system. A system bar on top (the logbook's title as the OS's name, a readout from the data: posts,
  days, pictures, the newest release, the `updated` date; the switch as its tray toggle), the days and filters as a dock
  of glowing keys, each day a workspace (`WORKSPACE 09 // 2026-12-07 // MON`), each post a window on a message board: a
  title bar with an id from a hash of the post's id (`MSG://6CA0`) and its kind as a class (`DECISION.EXE`,
  `RELEASE.PKG`, `FINDING.LOG`, `MEASURE.DAT`, `FIX.PATCH`, `PLAN.TXT`; hazard stripes for findings and fixes), window
  controls (a working collapse button: keyboard reachable, one label `Window: <title>` and `aria-expanded`, not kept, so every load shows the windows
  open; a double click on the bar does the same; the other two decorative), a sender line (`FROM @session > #<topic>`),
  the owner's words as a pinned reply window, a status line (time, release, where, size, `HASH` a hash of the text,
  no integrity check, made-up signal bars), a data strip down the side, corners cut differently for each kind, neon brackets and a hard shadow. Each window
  stands off sideways and overlaps the one before by a few pixels, by its id's hash (CSS custom properties set from
  `logbook.js` with `style.setProperty`, which the policy allows), less on phones and not at all below 420 px. Pictures
  are small viewer windows, the large picture a big one whose title-bar Close is the overlay's own. Windows boot (a
  flicker under 300 ms) as they come into view; with `prefers-reduced-motion` nothing moves and none waits to boot.
  The button (*Cyber look: on/off*, `aria-pressed`) switches the looks; the choice is kept on the device
  (`localStorage` `logbookLook`, `plain` or `cyber`; the plain one by default) and set as `data-look` on `<html>` by the
  first lines of `logbook.js`, which the page loads in its head without `defer` so the look is there before the first
  paint (the policy allows no inline script). The cyber look is `logbook.css`'s `[data-look="cyber"]` rules and the
  `.cy` parts `logbook.js` adds (hidden in the plain look, every one but the collapse button `aria-hidden`); the plain
  look's rules are untouched by it. The system's monospace for the terminal parts, B612 for reading, body text without
  glow or shadow at 9 to 17 to 1 on its panel, every other text at 5.4 to 1 or more.
- The studio leaves the name `logbook` out of every list of scenes (`listedScene` in `tools/studio/engine/e4_files.js`:
  the scene picker, Upload's and From another scene's lists, Add here) and refuses it as a new scene's name.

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
| `pics` | `[{ file: "img/<name>", caption: "<what it shows>", where: "headset" / "headless" / "page" }]` (`[]` for none; the name letters, digits, `.`, `_` and `-`, ending `.jpg`, `.jpeg` or `.png`: the page shows no other) |
| `refs` | `["docs/... part 3", "whatsnew/networks-v312.json", ...]`, plain text (`[]` for none) |

Every text is shown as text, never as HTML. Never put into it a password, a token, a signed link or an address with a
key, or an email address (`check.mjs` looks for them, and warns at every https address, which a person reads once more).

## Adding a day

1. Start from the logbook as the relay has it, in a folder outside the repository (`<folder>/originals/data.json` and
   `<folder>/img/`). In a cloud session (the relay's password in the environment as `NOTES_TOKEN`, no bucket keys):
   `COLLAB_TOKEN="$NOTES_TOKEN" NODE_USE_ENV_PROXY=1 node tools/logbook/pull.mjs https://stories.lab.lbi-netmed.com <folder>`
   (`--dry` says what it would fetch). It lists the relay's `logbook` folder and fetches only the files a logbook holds
   (`originals/data.json`, `img/<picture>`), each by its signed link where the listing gives one, else through the
   relay; a file already there with the same bytes is kept, and it refuses a folder inside the repository. The password
   goes only into the Authorization header (asked for, hidden, when `COLLAB_TOKEN` is not set), and only over https
   (plain http only to this computer, for a local test). A listed picture over 2 MB or a `data.json` over 8 MB is refused,
   and each file is written beside its place and renamed into it, so a cut-off run leaves no half file. On a laptop with the
   bucket's keys in the environment, `node tools/studio/r2sync.mjs pull logbook <folder>` does the same straight from R2.
2. Put the day's pictures into `img/` (JPEG or PNG, under 2 MB; a contact sheet of several shots is one picture; about
   1,200 px wide is plenty) and add its posts at the top of `posts` (newest first), with `updated` set to the day.
3. Check it: `node tools/logbook/check.mjs <folder>` (the fields, the pictures there and used, the relay's path rules,
   nothing secret).
4. Send it: `node tools/studio/push.mjs <folder> <relay> --as logbook --replace` (the password asked, or
   `COLLAB_TOKEN` in the environment). In a cloud session, with the same prefix as step 1 (`push.mjs` sends with
   Node's fetch, so `NODE_USE_ENV_PROXY=1` takes it through the proxy):
   `COLLAB_TOKEN="$NOTES_TOKEN" NODE_USE_ENV_PROXY=1 node tools/studio/push.mjs <folder> https://stories.lab.lbi-netmed.com --as logbook --replace`.
   It sends only files that are new or changed; a picture taken out of the folder
   stays on the relay unused until it is removed there (`push.mjs` only sends, with `--replace` over a changed file; it
   never deletes).
5. Open `https://<the relay>/logbook.html`.

## After each release

Every session adds to the logbook as it goes (the owner, 7 December 2026: "yes keep adding to the logbook after each
release"): a day's posts for each release (kind `release`, the release's number in `tags.release`) and for each headset
run written up (`measurement`, `finding`, `fix`, with the release it ran on), and the owner's decisions (kind
`decision`, with the owner's own words in `quote`). A post says in a few plain sentences what happened and why, with
the numbers; `refs` names the docs that hold the rest.

Always pull first (step 1), into a fresh folder or over the last one, even when a folder from an earlier day is at hand:
another session may have added posts on the relay since, and a stale `data.json` sent with `--replace` would lose them.
Pictures come from the bench (`node tools/bench/bench.mjs pic`) or headless screenshots; no tool of ours makes the sheet,
ImageMagick does (`montage a.jpg b.jpg c.jpg -tile 3x -geometry 400x+4+4 -quality 82 <folder>/img/<name>.jpg`, about
1,200 px wide; under 2 MB). Then: pull (step 1), add, `check.mjs`, `push.mjs ... --as logbook --replace` (step 4).

## Charts

Frame-time charts for a measurement post, one command a picture and no tokens (the owner, 8 December 2026: "The developer
blog could do with some cool graphs for frametimes comparisons etc but only if its cheap to create them", "by cheap i mean
we should use some terminal tool or something so no tokens are wasted"). `tools/logbook/chart.mjs` reads headset bench
jobs (an id at the test relay, read through `tools/bench/cmd/lib.mjs`'s `call` with `NOTES_TOKEN` as `bench.mjs` reads it,
or a file `bench.mjs show <id> --json` wrote), draws the chart as SVG and takes a PNG of it with Playwright's Chromium,
1,200 px wide, the SVG beside it. It only reads: it never posts, cancels or runs a job. It prints the figures as a table
too (the picture's table view, for the post's text).

- `steps`: two to four jobs (one works too) compared step by step: a row a measured step (the words every step name starts
  with are left out and said in the foot), a bar a job for the mean ms, a tick for the 95th percentile, a dot for the
  worst frame (one past four budgets at the edge with its value), the frame budget dashed red (1000 / the job's Hz, or
  `--hz`), and beside it on the same rows the missed frames. The mean is written on the slowest row when it is 5 % over
  the budget, the missed frames on the row with the most.
- `gpu`: the same with a third chart, the headset's GPU busy (%) over each step (the adb helper's VrApi rows).
- `whole`: one or two `bench.mjs whole <key>` jobs: the mean ms of each 5 s slice over story time, the chapter starts as
  faint lines with their numbers, the budget; under it the missed frames of each slice.

Jobs are blue, orange, aqua and yellow in the order given (at most four, never cycled); the legend names them by
`--labels` (default: each job's release). In a cloud session, with the same prefix as the bench (`NOTES_TOKEN` set):

```
NODE_USE_ENV_PROXY=1 node tools/logbook/chart.mjs steps 20261208-201155-m70l 20261208-210336-htmx 20261208-212235-yt5b \
  --labels "v336,v337,v337 again" --title "The meme set on the shared viewer, step by step" --out <scratch>/charts/memes-steps.png
NODE_USE_ENV_PROXY=1 node tools/logbook/chart.mjs gpu 20261208-201155-m70l 20261208-210336-htmx --steps "/near|top/" \
  --labels "v336,v337" --out <scratch>/charts/memes-gpu.png
NODE_USE_ENV_PROXY=1 node tools/logbook/chart.mjs whole 20261208-220400-xsxx --title "Network theory played whole on q3x" \
  --out <scratch>/charts/whole-airports.png
```

`--steps "a,b"` takes step names (with or without the shared words), `--steps "/re/"` a regular expression; `--help` prints
the rest. `--out` ends in `.png` and lies outside the repository (refused inside it, as `pull.mjs` refuses its folder).
Write charts into a scratch folder of their own, not into the logbook's `img/` (`check.mjs` takes no SVG there), then copy
the PNG into the pulled folder's `img/` and name it in the post's `pics` like any picture (`{ file: "img/memes-steps.png",
caption: "...", where: "headset" }`). `node tools/logbook/test-chart.mjs` is its test (made-up records, no relay, no
browser; `tools/test-own.mjs` runs it).
