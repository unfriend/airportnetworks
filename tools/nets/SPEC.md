# Networks as data: NETG, NETK, DRAW, NETD and tools/nets/ (slice N1)

The shared network parts and their tools (the owner, 6 December 2026: "for the rest i say just go"; "30k images enough for
now, but can be more points in some cases up to 100k"; "3 in and out is perfectly fine / we only need this in specific
places and i will let you know where and when"). The plan and its decisions: `docs/details-to-agree-2026-12-06.md`, "2,
3 and 4. Networks in the studio, wwiznet in and out, 100,000 pictures" and "DRAW"; `docs/seven-questions-2026-12-06.md`,
points 2 and 3. Slice N1 built the parts and the tools; slice N2 (December 2026) gave the studio its *Data network* item,
its card and its room state (below, "In the studio"; `docs/agents/studio.md`, "Data networks"); slice N3 (December 2026)
the laptop's converter and the Upload pane's row (below, "The conversion (slice N3)"); wwiznet out where the owner names it
N4. The meme set's tables from a scrape of Know Your Meme (step 17, part 1, `tools/nets/memes/`): below, "The meme set". One
story takes one of them: airports takes `NETG`, the graph maths (7 December 2026, the framework's pilot).

The network viewer (the shared viewer, V1, 8 December 2026; its use with editing off, with its gates and its card, V2, 8 December 2026): the layer above these parts, written for the studio's Data network until then,
is two more shared parts, `NETVS` (`e1_head`: the view state, the hints, the card's fields and the controls as data) and
`NETV` (`e2_scene`: the live viewer on a pack, its loading stages, the map's labels, the card, its picture, the tip,
picking and pressing), in `tools/engine/SPEC.md`, "The network viewer"; the groups `@netview-data` (`NETG NETK NETVS`) and
`@netview` (`DRAW LABELD NETD NETV`). The studio takes them by the groups (`//#use @netview-data`, `//#use @netview`); a
network story takes them too since V3 (v347, below; the starter `tools/packages/template-net/`), no existing story does. What this spec says of the studio's
viewer below ("In the studio", "Step 17", the hints) is NETV's and NETVS's now, the same as it was; NETD is unchanged.

Network stories (V3, 9 December 2026; `tools/engine/SPEC.md`, "Network stories (V3)"): NETD draws a small network's nodes
as real spheres (below, "The balls"), holds two layouts blended at a fixed mix for a story's seekable set (below,
"layoutAt, place and fade"), and a part of `e1_head`, `netGen`, makes a network from a seed (below, "netGen"). The owner,
9 December 2026: small networks as "Real spheres"; the studio's Data network gets them through NETV too (up to 2,000 nodes
in the discs look).

## The parts

All four are parts of `tools/engine/` (`//#part`), so `engine.js` carries them (`node tools/engine/pack.mjs`) and a story
or the studio takes them with a `//#use` line; the studio takes them through `tools/studio/taken.txt` (`e1_head NETG`,
`e1_head NETK`, `e2_scene DRAW`, `e2_scene NETD`, slice N2; `NETG` since 7 December 2026), airports `NETG` alone. They go into existing parts files, so the engine's `API` does
not change.

| Part | File | Holds | Why there |
| --- | --- | --- | --- |
| `NETG` | `tools/engine/e1_head.js`, after the kit | the graph maths: CSR, the search from a node, shortest paths, parts, what stays joined (7 December 2026: split from `NETK`) | about 7 KB of program, so a story that needs only these does not take `NETK`'s 53 |
| `NETK` | `tools/engine/e1_head.js`, after `NETG` | wwiznet's tables read and written, the pack, `NETG`'s graph maths handed on, the storage limits, the pick grid | no three.js and no page: the Node tools (`tools/nets/netk.mjs`) run the very text of both parts |
| `DRAW` | `tools/engine/e2_scene.js`, after `MOLS` | the drawing budget: points, pictures, links, a selection's links, draws an eye | with the drawing parts; plain numbers, for any story |
| `NETD` | `tools/engine/e2_scene.js`, after `DRAW` | a pack drawn: pictures, discs, spheres (V3) or glow, links, a selection, hover, picking, layouts gliding or blended (V3) | with the drawing parts (`MOLS` beside it); reads story globals only with `typeof` (`GL`, `DRAW`), so the studio can take it |
| `netGen` | `tools/engine/e1_head.js`, after `NETVS` (V3) | a network made from a seed: wwiznet's tables as texts, the same bytes on every device | no three.js and no page, as `NETK`, which it needs; `tools/nets/test.mjs` runs its very text in Node |

A story that takes `NETK` takes `NETG` before it (`//#use NETG NETK`: `NETK` reads it as it is made; the build refuses
`NETK` without `NETG` before it, `NEEDS_DECL` and `PART_BEFORE` in `tools/engine/story.mjs`). A story that takes `NETD`
takes `NETG` and `NETK` (e1_head) and `DRAW` (e2_scene) with it. `NETD` throws nothing at load; it reads
`GL.renderer` only when no `o.renderer` is given.

### NETG

The graph maths, a part of their own since 7 December 2026 (the airports pilot's fix round: airports took all of `NETK`,
63 KB more program, for four of them). `NETG.NONE` (0xffffffff), and the graph functions below, from `csr` to `joined`:
`NETK` hands each on under the same name (`NETK.csr === NETG.csr`), so whatever calls them on `NETK` is unchanged.
`joined` is a search of its own over bytes (not `components`), as fast as the airports story's own union of parts or
faster (headless Chromium: 186 calls on its 3,214 airports about 29 ms the first time, 23 warm, against 34 to 41 and 27).

### NETK

`NETK.LIMITS` `{ nets: 4, nodes: 100000, links: 1000000, layouts: 8, kinds: 32 }` (below, "The limits"; `kinds`, step 17); `NETK.NONE` (0xffffffff: no
picture). Tables: `tsv(text, edges)`, `tables(files, o)`, `write(T)`, `layouts(T, o)`, `f32(v)`. The graph (`NETG`'s, handed on;
any `{ n, ro, rn, re }`, a loaded pack among them): `csr(n, e, m)`, `degree(G, i)`, `bfs(G, s, { max, par, skip })`, `path(G, a, b)`,
`components(G, { skip })`, and (7 December 2026, the airports story's graph maths, which take them: `tools/engine/SPEC.md`,
"The drawing parts") `reach(G, s, o)` (bfs's search with its order: `{ dist, order, n }`), `best(G, a, b, { skip, weight })`
(a shortest path that, of the equally short, goes through the heaviest nodes, `weight(i)` summed over those between, a
tie to the neighbour met first in the row; and how many shortest paths there are: `{ path, count }` or null) and
`joined(G, skip)` (what stays joined with those nodes out, all n counted: `{ pairs, lcc, lost, parts }`, the share of
ordered pairs a path still joins, the largest part's share, the links with an end out, each once in a graph `csr` made);
`skip` names nodes taken out (`skip[i]` truthy: never entered), `order(w, m)`, `keep(w, k, idx, m)` (links kept within a budget, for any story: the k strongest without
sorting them all), `strongest(G, i, k, w)` (a node's), `top(G, k, w)` (the graph's), `selLinks(G, nodes, k, w, ok)` (a
selection's; `ok(e)`, step 17, keeps only the links it says yes to; of a pack, V5, its rows merged by `ringSteps`: a hub of
18,751 links gives its first 4,000 in about 0.1 to 0.3 ms here once warm (1 to 1.4 ms the first call), not the 2 to 3 ms of
every one gathered and sorted),
`ringSteps(G, from, nf, k, ok, w, o)` (V5: the strongest k links of the nf nodes listed, each once, strongest first, a step at a
time: `step(most)` takes at most `most` links off the rows and says whether it is done; `ok(e, a, b)` with a the listed node
whose row holds the link and b its other end, read beside it in the row; "The neighbours' links" below). Pictures: `slots(pos, n, has, { cols, rows })`. The pack: `pack(T, o)`, `load(bytes, { verify })`,
`hash(u8)`, `hashing(u8)` (the same hash a part at a time: `.step(words)` -> `''` while it goes on, then the hash),
`verifier(bytes)` (a pack's fingerprint checked a part at a time: `.step(words)` -> `undefined`, then `true` or `false`;
what is no pack at all `true` at once, left to `load`). Picking: `grid(pos, n, { leaf })` (or a slice a call, `gridSteps`) -> `{ near(x, y, z, r, skip), ray(ox, oy, oz, dx, dy, dz, r, skip), nearest(x, y, z, k, r, out, d2, skip), lo, hi, leaf, boxes,
depth, bytes }` (a tree of boxes; below, "The pick grid"; step 17: `skip`, a byte a node, leaves out the nodes whose byte is
set, and `nearest` puts the k nearest within r into `out`, nearest first, ties to the lower index, their squared distances
into `d2`, and says how many: 11 us a query for k up to 64 on 100,000 nodes here).
A loaded pack is a graph whose links and rows come strongest first (`sorted: true`): its `strongest` and `top` are slices.
Step 17: a loaded pack's `kinds` (the links' kind names, or null: one kind) and `codes(field)` (a text field as codes:
`{ names, of }`, each value once in the order the nodes first give it and each node's, read once and kept; null for no
such field).

### DRAW

`{ points: 100000, pictures: 100000, links: 20000, linksMax: 60000, sel: 4000, sel2: 2000, draws: 23, sharp: 32, sharpPx: 256, names: 24 }`
(draws 18 until 7 December 2026: "The bundles"; 20 until step 17, which adds the sharp pictures near the eye and two pages
of labels; `sharp`, the sharp pictures kept on the chip at once, `sharpPx` their side, `names` the nodes near the eye named
at once: guesses until the bench measures them, `tools/packages/DRAWING.md`; `sharp` 32, not 64, because they draw over
their thumbnails and the meme set's near view already kept the Quest 3's GPU 96 to 97 % busy without them, bench job 20261207-125528-muzo). Advice only: nothing
refuses a count. `NETD.make(P, { budget: { ... } })` overrides any field for that call; `net.over()` names what is past it
(points, pictures, links drawn, draws). A story may set its own.

V3 (9 December 2026) adds two: `netBalls` (2,000), the most nodes NETV draws as spheres by itself (the discs look; 80
triangles a sphere past 500 nodes, so 160,000 at the cap, where drawlab's `spheres80` held 10,000 such spheres on a Quest 3,
`tools/packages/DRAWING.md`), and `netBallsMax` (10,000), the most a host or a pack's hint (`nodeBalls`) may ask for;
`over()` names a count of spheres past it. Both guesses until the bench measures them (`bench/plans/netballs.json`).

V5 (9 December 2026) adds `sel2` (4,000 at first, 2,000 since networks-v356: measured on both Quest 3s (9 December 2026, bench jobs 20261209-160744-e6af on q3x and 20261209-160753-fra1 on q3u, a hub of 9,007 links near the eye): 4,000 cost about 1.1 ms a frame and 22 missed frames a second there, 2,000 half of it, nothing away from the head): the most of a selection's neighbours' own links drawn with it ("The neighbours'
links", below), in the selection's own draw, so no draw more; 4,000 so a hub's 4,000 ribbons and its neighbours' 4,000 stay
under the 10,000 ribbons drawlab held at 120 Hz away from the head (`tools/packages/DRAWING.md`); a guess until the bench
measures a selection. 0: none.

### NETD

`NETD.make(P, o)` -> `net`. `o`: `renderer` (default `GL.renderer`), `size` (the layout box's longest side after the fit,
1), `node` (`[least, most]` diameter in the group's units, `[0.006, 0.02]`; a node's `size` 0..1 between), `color` (nodes
without one), `look` (`'pictures'`, `'discs'` or `'glow'`), `pages` (an array or a function `i ->` the page's address, an
`ArrayBuffer` or a `Uint8Array`), `basis` (the transcoder's folder, `'basis/'`), `layout`, `links` (drawn, `DRAW.links`),
`linkA` (0.08), `budget`, `order` (the first page's `renderOrder`), `name`; step 17: `kindColors` (a `'#rrggbb'` a link
kind, for the ribbons; else a palette of its own), `ribbon` (`[width, least pixels]`, `[0.004, 1.5]`: the width in the
world's units, so metres in a headset), `sharp` (`{ get: i -> a Promise of node i's picture as a Blob, or null; n
(DRAW.sharp), px (DRAW.sharpPx), min (48: the drawn pixels from which a near node asks for it), retry (10,000: ms after
which one that could not be read is asked again) }`: only with the look
`'pictures'`), `names` (`i ->` node i's name: the names near the eye, with `LABELD`), `labels` (`{ h, near }` in the group's
units: a label's height, 0.012, and the distance past which it grows, 0.35).

`net`: `group` (add it to a scene; `net.inner` inside it is the layout fitted, centred and scaled), `update(now, camera)`
(each frame: the glide, the page order, at most one page handed to the chip, the hover mark), `layout(l, now, secs)`
(glide to another layout, on the chip: `position` to `aTo` by `uMix`; its pick grid built then, unless `prep` built it),
`prep(warm)` (made ready ahead, one piece a call, true while pieces are left: below, "What a switch costs"), `links(k)` (drawn, at most
`DRAW.linksMax`), `select(nodes)` (`[]` clears; -> `{ nodes lit, links }`), `pick(origin, dir, r)` (a world ray -> a node
or -1; `r` in world units, three quarters of the largest node by default), `hover(origin, dir, now, r)` (a pick at most
every 100 ms), `hoverAt(i)` (the hover mark on node i, -1 none, from the caller's own pick: the studio's pointer and two
hands, N2), `stats()` (counts, draws, `held`: bytes of page levels not yet on the chip), `over()`, `mode()`
(`'pictures'`, or `'discs'` where the chip takes no picture format or every page failed), `ready` (a promise: every page
read or failed; the reading starts at the first `update`), `dispose()`, `layoutNow()`, `gliding()`, `moved()` (V1b: a count that grows whenever `update` or a call moves or adds
something under the group: the fit's place each frame of a glide and its last, thick links made or dropped, a labels' page;
not `prep`'s stand-in band, made and let go in one call; a host whose walk of the scene must be told compares it each frame, as `NETV` does), `at(i)` (a node's
place in the draw order). Step 17: `filter({ on, sel, hide })` (what is drawn: `on` a flag a link kind in `P.kinds`' order,
null all; `sel` the kinds a selection's ribbons show, null as `on`; `hide` a byte a node whose nodes are hidden with their
links, null none; the links drawn chosen again, the selection lit again, the sizes sent once -> the links drawn),
`sharp(on)` and `names(on)` (per device), `axes(list)` (the caller's own labels: `[{ pic (words, `[bold, rest, style]` or a
canvas), l (its layout, -1 any), p (`[x, y, z]` in that layout's units, or null: over its box at its front left) }]`, at most
128, shown on their layout once it stands), `axesOn(on)`, `labelSize(h, near)`, `hidden(i)`, `kinds()`, `brief()` (for a
signature read each frame: `{ loaded, failed, pages, mode, hidden, links, sharpFailed }`, one object kept and filled from
fields, nothing walked or made; `stats()` walks and makes, for tests, the bench and `over()`); `stats()` adds
`hidden` (counted once a `filter`), `kinds` (`[{ on, sel, drawn }]`), `near` (the nodes near the eye counted), `nearPx`
(the largest of them drawn, in pixels) and `p11` (the projection's vertical scale the last query used: in the studio's
headset the eye's own, `DN_XR_P11` until one is known; the bench's `near` step says both), `sharp` (`{ on, n, px, want,
resident, shown, asking, uploads, bytes, failed, atlas }`), `names` (`{ on, n, named, drawn }`), `axes` (`{ n, shown, drawn
}`: `shown` those asked for on this layout, `drawn` those LABELD draws now) and `labels` (LABELD's). NA (8 December
2026): `look(l)` (below, "The look") and `size(i)` (node i's diameter as drawn now, in the layout's units before the fit,
0 out of range); `stats()` adds `look` (as `look()` returns it) and `thick` (the bands drawn). V3 (9 December 2026): `o.balls`
(below, "The balls"), `layoutAt(a, b, x)`, `blending()`, `place(i, out)` and `fade(a)` (below, "layoutAt, place and fade");
`mode()` says `'balls'` where the discs are spheres; `stats()` adds `balls` (`{ n, tris, detail }` or null), `fade` and
`blend` (`{ a, b, x }` or null); `gliding()` is true while a blend is held too.

What step 17 draws (NETD, `tools/engine/e2_scene.js`):

- **The links' kinds.** A pack with kinds (`P.k`) has each kind's links in its own list, strongest first (a counting
  sort of the pack's order, made once). The links drawn (`links(k)`, `DRAW.links` by default) are shared among the kinds
  switched on: each its even part, the kinds with fewest first, so what one kind lacks goes to the others; within a kind
  the strongest; never a link with a hidden end. One draw, as before (its index buffer sent again only where it changed).
  Each kind's shown links (at most the count drawn) are kept once found, with the hidden nodes and the count they were
  found for, so a switch of the kinds alone only copies them; a kind is walked again only once the hidden nodes or the
  count changed (step 17's follow-up). What is left (accepted on `dev`): the first time a kind is on it is walked once (up
  to 7.3 ms headless on the meme set) and gets an array of up to the count drawn (20,000 entries, once); after a `filter`
  (hubs or layers) every kind on is walked again in that frame (the hubs flip 4.9 to 6.4 ms of script headless, from 16);
  the panel's repaint a frame after a switch is not measured.
- **Hidden nodes.** A hidden node's size is sent as -1, so its point is put out of the view in the vertex shader (no
  discard); its links are not drawn, it is never picked or hovered (the grid's `skip`), and no selection's ribbon reaches
  it (a selected node hidden since keeps its own).
- **Ribbons.** A selection's links (at most `DRAW.sel`, of the kinds `sel` keeps) are flat bands facing the eye, one
  instanced draw (a quad an instance: each end where it is and where it glides to, the kind's colour), at least
  `ribbon[1]` pixels wide; they glide with their ends. V5: its lit neighbours' own links in the same draw, beneath them
  ("The neighbours' links", below); the lit neighbours' glow and the marks are drawn after the ribbons since (over them).
- **Sharp pictures near the eye.** Every 0.2 s (and at once after a glide or a filter; never while gliding) the nodes
  nearest the eye come from the pick grid (`nearest`: no walk of every node), 16 times as many as are named or sharp (512 nearest: about 0.1 ms here), those
  within a cone the eye looks along kept (tan 1.3 / p11 of the projection: about 55 degrees in a headset, 31 on a page; the
  nearest are often beside or behind the eye, and would take a name or a sharp picture nobody sees), each one's drawn pixels worked out as the
  shaders do; the largest drawn (at least `sharp.min` px, at most `sharp.n`) ask the caller for their picture (at most 3
  under way), which is cut to its middle square at `sharpPx` off the page's thread (`createImageBitmap`), its own smaller
  levels made there too (each half the one before, down to 8 texels), and sent to its cell of an atlas of their own, each
  level to the cell's place in that level (`copyTextureToTexture` at levels 0 to 5: about 350 KB; at most one picture a
  frame; shown at once; the atlas made empty with its levels on the chip in a frame of its own, never made again: a whole
  2,048 x 1,024 chain each time a picture came, up to 60 times a second while walking, was the review's finding; in
  WebGL 2 `TEXTURE_MAX_LEVEL` 5, so the levels below 8 texels, never written, are never read). A browser that ignores the
  resize gives a picture of another size: refused, as one that could not be read. A cell goes to the one wanted now from
  the one least lately wanted; one drawn under `sharp.min` px shows the thumbnail (the shader hides it). One that could
  not be read gives its place among the wanted to the next and is asked again after `sharp.retry` ms. One draw over the thumbnails, the same points (so their pixels are drawn twice). 32 of 256 px: an atlas of
  2,048 x 1,024, about 11 MB with its levels (64: 2,048 x 2,048, 22 MB).
- **Names and labels.** One LABELD batch (`page` 2,048 x 1,024): the names of the largest drawn nodes near the eye (at
  most `DRAW.names`, from at least 16 px; a name keeps its place while its node stays among them; each name's place on
  the page 1,008 px wide, two a row, and a name painted wider (the meme set's longest, 1,027 px) scaled down to it, as
  large and a little less sharp (LABELD's `mx`), so a name painted again for another node always fits its place: the 24
  places take 12 of the page's 16 rows, the caller's labels the rest) a little over each node,
  and the caller's own labels (`axes`). None while gliding; placed again at its end. Each name place and each of the
  caller's labels keeps the label number LABELD's `add` gave it, whichever was wanted first (the studio asks for its map's
  labels before any name; `test.mjs` checks both orders).
- **The look** (NA, 8 December 2026; the studio's data network, `docs/agents/studio.md`, "Data networks (NA)"). `look(l)`
  sets any of six factors, each 1 as made and anything that is not a number taken as 1, in place: uniforms and
  materials only, no geometry, texture or program made again (`test.mjs` checks the geometries, programs, attribute
  versions and draws the same). `node` (0.05 to 16): every node's diameter (`uNode`), and with it the pick's default
  radius, the near query's sizes (the sharp pictures and the names) and the names' place over their nodes. `nodeB` (0 to
  8): the nodes' colour (`uB` in the discs', pictures' and glow's shaders; the hover and selection marks keep 1).
  `pics` (0.05 to 16): the pictured nodes' size on top of `node` (the pages' and the sharp pictures' `uK`; the hover and
  selection marks grow with it, set in `update` by the mode then, so a network whose every page failed marks its discs at
  their own size), their pick radius too (the pick's default takes the larger of 1 and `pics` while some nodes are discs:
  without a picture, or on a page not yet come or failed). Each point is still capped at the chip's largest (`uMaxPt`;
  `look()` says `maxPt`), and the pick's default ball with it (NA's review): a node nearer the eye (the last `update`'s
  camera) than its size is drawn capped has a ball no larger than three quarters of `maxPt` pixels at its distance; a ray
  meeting its larger ball outside that is tried again with the smaller ball (every node beyond is drawn at least as
  large), at most three nodes, nothing made.
  `linkA` (0 to 16): the links' strength (the lines and the bands; the ribbons keep theirs). `linkW` (1 to 16): past 1
  pixel every drawn link is a band that many pixels wide facing the eye (`THICK_V`: a quad an instance, its ends where they
  are and where they glide to, its colour or the links' colour; one draw, additive as the lines); its geometry made the
  first time (as large as the links drawn, made again only when more are drawn), its ends written only when the links
  are chosen again (`links`, `filter`, a layout) and copied at a glide's end, never each frame; the lines then hidden;
  back to 1 pixel the bands are freed and the lines shown. The selection's ribbons are never thinner than the links
  (`uPx` the larger of `ribbon[1]` and `linkW`). `names` (0.1 to 10): the label batch's height (`labelSize`'s `h` times
  it: the names and the caller's labels). `look()` with nothing returns `{ node, nodeB, pics, linkW, linkA, names, thick,
  maxPt }`. `prep` compiles the bands' program ahead whether they exist or not (a stand-in band of one link compiled and
  let go, its material kept), so the frame a width past 1 pixel is first chosen makes no program; it still fills and sends
  their arrays (about 56 bytes a link: 1.1 MB for 20,000).

`P` is a loaded pack (`NETK.load`); NETD never fetches one. A pack fetched from elsewhere is loaded with `{ verify: true }`
(`view.html` does; N2's item will). The pick's default ball is in the world, not in pixels: a far node drawn at 1 px is
as small a target as it looks; a caller that wants a tolerance in pixels passes its own `r`.

### What a switch costs, and what is made ahead (step 17's follow-up, 7 December 2026)

The meme set on the Quest 3 (bench job 20261207-150612-oqpk, networks-v314, `bench/plans/memes.json`; its report is
`docs/headset-runs-2026-12-07.md` part 16) held 8.33 ms almost everywhere (GPU 55 to 80 %) but had single long frames at a
few switches and in the first walk near. Each was looked for headless first (the studio with the meme scene served from
scratch, a Chromium trace and the script's own times around the code a switch runs; 4 cloud cores, software graphics, so
the graphics card's own work is not seen), then moved out of the frame that switches, without changing what is drawn:

Every number in the middle columns is headless (Chromium with software graphics on 4 cloud cores, the script's time in
the frame); the first column is the Quest 3's. Only A, the switch frames and F are fixed; B, C and D are not (below).

| On the Quest 3 (bench) | Found headless (before: the switch's frame of script) | Now (headless) | What changed |
| --- | --- | --- | --- |
| A. the first walk near with the sharp pictures on: one frame of 117 ms (its twins 16.4 and 16.7) | the walk made the sharp pictures' shader program (programs 30 to 31 on the headset in that walk, none in its twins), their atlas (2,048 x 1,024 with its levels) and a second labels' page (the names' places outgrown); headless the program's frame 105 ms; programs 13, then 15 at the first selection, 16 in the walk | 16 programs from load on, none made in a walk; one labels' page after two walks (was two); about 37 MB sent a walk (was 52) | `prep`: the shaders of what is drawn later compiled at load with the scene's lights, the atlas made there; the names' places 1,008 px wide. Fixed headless; the Quest's load and walk are measured again after the release |
| first selection (fixed view, not measured by the plan) | 47.2 ms: the ribbons' and glows' programs, the card's first paint (its canvases' contexts, its fonts) | 8.3 to 10.8 ms | `prep` and the studio's `dnCardWarm` at load |
| B. the tags layout after its glide: 62.1 ms, 12 missed | the switch's frame 13.2 ms (`lay1` 23.2 ms): the tags layout's pick grid built in it (8 to 16 ms) and every link walked twice; nothing after the glide | the switch's frame under 4 ms | every layout's grid built at load (`prep`), the kinds' links kept. The 62.1 ms frame after the glide: **not found, not fixed** |
| C. the time layout, its labels hidden: 45.6 ms, 6 missed | the switch's frame 10.6 ms; nothing in a 6 s trace after it | the switch's frame under 4 ms | the same as B. The 45.6 ms frame: **not found, not fixed** |
| D. a selection's ribbons near: 22.2 ms, 6 missed | **not reproduced headless** | (none to compare) | a guess, unverified: the card's picture arriving during the near step painted the whole card again (its words measured, both textures sent); now only the picture's face is painted and sent, the picture decoded off the page's thread first. The bench says whether it helped |
| E. flips every 2 s: hubs 16.4, layers 17.2, kinds 20.1 | hubs 16 ms (the filter, a walk of up to every link twice, and the glide), kinds 5 to 7 ms | hubs 4.9 to 6.4 ms; a kinds switch under 1 ms once each kind has been on, up to 7.3 ms the first time a kind is on | each kind's links kept (only the switch's frame; the one to two long frames a switch on the Quest may be more); `flip lays` added to the plan for the layouts |
| F. the eye's projection: 0.835 on the Quest 3, the studio's guess 0.9 | | read from the eye | `dnEyeP11`: the eye camera's projection (`HOST.xrEyes`, found again when the shell's set no longer holds it), 0.835 until one is known |
| G. load: the map's labels' longest part 17.1 ms (`marksMost`) | the legend in one part, 9 ms | its stretches and its picture a part each (2 to 3 ms) | `dnLegendOf`, `dnLegend` (since V1 NETV's `legendOf`, `legend`) |

`prep(warm)`: what a first use would otherwise do in its own frame, one piece a call, so the caller gives each a frame of its
own while it loads: each layout's pick grid not built yet, built about 4 ms a call (`NETK.gridSteps`: the same boxes as
`NETK.grid`, a box at least a call: the arrays and bounds a call of their own, then the first box, a quickselect of every
node that cannot be cut, 7.4 ms in Node for 100,000 (once 46 ms, on a busy machine), then calls of 4 ms; the meme set's 35,000 nodes 7 to 11 ms whole,
100,000 nodes about 30 to 48 ms whole, so several calls each), the sharp pictures' atlas (where this device has them on and
the look is pictures; when they are off at load, made in the frame that switches them on, after `prep`), and the shaders
of the selection's ribbons, its lit neighbours and marks, the sharp pictures and the labels' pages, each through
`warm(obj)` (the caller's compile with its scene's lights: the studio's `warmModel`; else a stand-in scene with
`GL.scene`'s lights). A piece with nothing to do takes no call. A compile is one piece and cannot be cut: on a headset each
is expected to be long (the Quest made the sharp pictures' program in a frame of about 117 ms), so the hitch moves to the
loading card (where nothing moves) rather than going away. The studio calls it in a stage of its own (`prep`, *getting it
ready*, after `marks`), then makes its card ready (`dnCardWarm`, since V1 NETV's `cardWarm`); `stages.prep` and `prepMost` say their sum and longest
frame (headless before the grids were sliced: about 64 to 97 ms in 10 to 12 frames, the longest 17 to 27 ms, a shader
compiled in software). Unmeasured on a Quest: the bench's `load` step says them, and A is called fixed on the headset only
once that and the plan's walk are read.

Not found headless: what made C's 45.6 ms and most of B's 62.1 ms frame some seconds after the switch (no script frame
over 4 ms in traces of 6 to 9 s there, no garbage collection over 3 ms); the headset's heap fell from 501 to 468 MB in B's
step against 78 MB live here, so a major collection on the headset (or the graphics card's own work) is a guess. The
switch's frame itself was not measured by the plan's `set` steps; `flip` measures it (`lays`, `hubs`, `layers`, `kinds`,
`marks`). After the release, `bench/plans/memes.json` again: steps 52, 57 and 83 and the new `flip lays` against job
20261207-150612-oqpk.

How it draws (one eye; 100,000 nodes on 13 pages):

| Draw | What | How |
| --- | --- | --- |
| 13 | the picture pages, nearest first (each page's `renderOrder` from its nodes' middle, each frame) | `THREE.Points`, opaque, depth written, no `discard`; a page not yet read draws its nodes as discs |
| 0 or 1 | the nodes without a picture | discs (or, with `look: 'discs'` or `'glow'`, every node in this one draw) |
| 1 | the links, strongest first: the first `links` of the pack's | `LineSegments` indexed into the nodes' own positions (so they follow a glide), additive, no depth written |
| 1 | the selection's links, at most `DRAW.sel`, and (V5) its neighbours' own links, at most `DRAW.sel2` | ribbons (step 17): flat bands facing the eye in their kind's colour, one instanced draw; the neighbours' thinner and dimmer, beneath |
| 1 | the selection's neighbours | glow points indexed into the nodes' positions |
| 1 | the selected nodes and the hover mark (16 at most) | glow points of their own |
| 0 or 1 | the sharp pictures near the eye (step 17) | points over the thumbnails, from an atlas of their own |
| 0 to 2 | the names near the eye and the caller's labels (step 17) | one LABELD batch, a draw a page |

That is 18 with a selection and a hover, 15 without; 21 with the sharp pictures and a page of labels (23 with two). Every node shares one set of attributes in draw order (`position`,
`aTo`, `aCol`, `aSize`, `aPic`; 3.6 MB for 100,000), each draw a range or an index of them.

Sizes: a node's diameter in pixels is its diameter (`o.node`, after the fit) through the model-view's own scale, the eye's
height and its distance, at least 1 px and at most the chip's largest point (`ALIASED_POINT_SIZE_RANGE`, read at
`make`: 1,023 in this machine's Chromium; untested on a Quest). Nothing is thinned out, faded or hidden as a head comes
near (the owner: "i want to see the networks up close"): a node grows to the chip's limit, and only its thumbnail's
detail drops (32 px stretched). Two things points cannot do: past the chip's largest point a node stops growing, so very
close it draws smaller than its size; and a point whose middle leaves the view is not drawn (WebGL's points), so a node
right at the edge of the view goes at once.

The chip's formats (`NETD.caps`): ETC2 (`WEBGL_compressed_texture_etc`) or ETC1, then ASTC 4 x 4, then BC1 (S3TC, a
laptop's chip); a chip with none draws discs and fetches no page. ETC first: a page takes 4 bits a texel there, 5.6 MB
with its mips (73 MB for 13 pages), 8 bits in ASTC (146 MB). BC1 is beyond the plan's two: a laptop's chip takes neither
ETC2 nor ASTC (Chrome on Windows), and the studio is used on laptops; ETC1S transcodes to it as cheaply.

Pages are fetched one at a time (`cache: 'no-cache'`, so a relay answers 304 when nothing changed), the nearest unread
first (from the first `update`, which knows where the eye is, so the first page too), transcoded in a worker of the
page's own (`basis/basis_transcoder.js`, the app's, three.js r133's; closed when the last page is read or on `dispose`,
and never started when `dispose` comes during the transcoder's fetch), and handed to the chip one a frame (`update`), so
no frame uploads two (5.6 MB each). Once a page is on the chip its levels are let go (`onUpdate`), so 73 MB of pages are
not kept a second time in the page's memory; after a lost graphics context the pictures draw black until the network
is made again. A transcoder that cannot start (or a worker that stops) fails every page left at once, with one warning,
and every node is drawn as a disc.

### The balls (V3, 9 December 2026)

`NETD.make(P, { balls: true })`: the nodes that would be discs (the look `'discs'`, or `'pictures'` with no picture target)
are real spheres: one instanced draw of an indexed icosphere, 320 triangles a sphere up to 500 nodes and 80 past them (a
sphere of radius 1, its normals its corners: BALLD's), in the discs' place in the draw order. Each instance reads the
points' own arrays (place, next place, colour, size: twins of the same typed arrays, each sent to the chip with its twin),
so a glide, a filter's hidden node (size below 0: drawn outside the view) and a layout change move the spheres exactly as
the discs. A sphere's diameter is its node's as a disc's (`o.node`'s `[least, most]` by its size, through the fit, times
the look's node size), drawn as large as it is however near: never capped at the chip's largest point as a disc is, so
the pick's capped ball (a ray beside a capped point does not pick it) is left out for spheres. Far away it is drawn no
smaller than 0.8 px in radius (its outline, 80 or 320 triangles, still holds a pixel's centre wherever it falls), as a disc
is drawn no smaller than 1 px; the pick's ball stays the node's own (a far node is as small a target as it is). Lit as BALLD's balls (the
same light in the eye's frame, rim and highlight), opaque, written to depth, no discard; its colour the node's, times the
brightness (`look({ nodeB })`). While `fade(a)` is under 1 a dithered twin of its material is drawn instead (both compiled
by `prep`). The glow look and the picture look never draw spheres; whether they are drawn is decided at `make` (no
picture target), so a pictures look whose every page failed falls back to discs as points, not spheres (`mode()`
`'discs'`), until the network is made again in the discs look.

Hit, hover and select are the points': the same pick grid and the same ball a node (`pick`, `hover`, `hoverAt`), the same
marks, lit neighbours and ribbons. `tools/nets/test.mjs` proves it on one pack drawn twice, as discs and as spheres: every
37th node's ray picks and hovers the same node on both, a miss misses both, a selection lights the same; the renderer's
own count of draws is the same for both (one draw for the nodes).

Who asks for them: `NETV` (`tools/engine/SPEC.md`, "Network stories (V3)") draws a pack of at most `DRAW.netBalls`
(2,000) nodes as spheres, of at most `DRAW.netBallsMax` (10,000) where the host says `balls: true` or the pack's hint
`nodeBalls` is true (`NETVS.hints(P).balls`), never where the host says `balls: false`. The studio's Data network, which
makes its viewer with no `balls`, so gets spheres for every pack of 2,000 nodes or fewer in the discs look (the test
scene's tables of 300 nodes too); its pane's look button then says *Spheres* and a note *A small network: its N nodes
drawn as spheres.* (`NETVS.controls`' `c.balls` or `st.mode`). `view.html?balls=1` draws a set's discs as spheres.
On the headset (q3x, job `20261209-035743-wn0f`, v348, `bench/plans/netballs.json`): the 2,000-node set as spheres cost nothing in frame
time, 8.33 to 8.37 ms in every row (`docs/headset-runs-2026-12-08.md`, part 41).

### layoutAt, place and fade (V3, 9 December 2026)

- `layoutAt(a, b, x)`: layouts `a` and `b` held blended at `x` (0 to 1), with no glide: the nodes drawn at the mix on the
  chip (`uMix`), b's places brought into a's fit (so each node stands at the mix of where each layout's own fit draws it, and the network keeps its size half way). What a story's seekable network set asks for at its time
  (`netSet`): the same arguments give the same places whatever came before (a glide cut short, another blend), so seeking
  works. Only a layout not already in the point arrays is sent again; a scrub that moves `x` alone changes a uniform. At
  `x` 0 it stands as `layout(a)` leaves it once its glide ends (picked, hovered, named, its labels shown), at `x` 1 (or
  `a === b`) as `layout(b)` does; between, it is moving as a glide is: nothing picked or hovered, no names near the eye or
  caller's labels (`gliding()` and `blending()` true). `layout(l)` after a blend glides from where it stands.
- `place(i, out)`: node i where it is drawn now (a glide's or a blend's mix), in the layout's units (`out` a
  `THREE.Vector3`); NETV's `nodeAt` reads it while a blend is held (a label or a sound anchored on a node follows it).
- `fade(a)`: the whole network faded by `a` (0 to 1: a story's set coming and going): the see-through parts by their
  alpha (links, thick links, lit neighbours, marks and the glow look, additive; the selection's ribbons, blended), the
  spheres by a 4 x 4 dither, the parts that cut (picture and disc points, the sharp pictures) and the caller's labels
  hidden below a half; nothing made. A story's set is also hidden whole under 0.003 (the kit's `setAlpha`).

### The neighbours' links (V5, 9 December 2026)

The owner (9 December 2026): "For networks viewer add if a node is selected show its links and its neighbours links, for
use with networks where we cannot show all links all the time for performance reasons"; and, of when: *When selected
only* (nothing new while only pointing). A selection (`net.select(nodes)`) draws, besides its own links and its lit
neighbours, the lit neighbours' own links: the second-degree links.

- **Which.** The links of the lit neighbours (the other ends of the selection's own drawn links, at most `DRAW.sel`), each
  once, strongest first (in a pack, the lowest link indices), at most `DRAW.sel2` (2,000 since networks-v356), leaving out a loop, a link with
  a selected end (the selection's own), a link with a hidden other end (`filter`'s `hide`: never a hidden node, as the own
  links) and a kind the selection's switches leave out (`filter`'s `sel`, as the own links). A link between two lit
  neighbours is one of them (a triangle closed). The far ends are not lit: they are drawn as every node is.
- **How they are chosen.** `NETK.ringSteps` merges the neighbours' rows (each strongest first in a pack) through a heap of
  their places, keyed by link index, so the k strongest are found in about k log(neighbours) steps, never by walking every
  row whole (a hub's 4,000 neighbours may hold most of a network's links); the filter reads the other end beside the link
  in the row (`rn`), not the links' ends array (a read across the whole network each). The heap's three arrays, the chosen
  links and a byte a node (the selected ones) are NETD's own, made once at `make`: a selection makes only the stepper.
- **When.** Once a selection, never in a frame of pointing. A selection of at most 512 own links takes the first 2,048
  links off the rows in `select`'s own call (all a node of tens of links needs) and `update` 2,048 a frame after that;
  past 512 own links (a hub) `select`'s call leaves all of it to `update` (V5's review: so the selecting frame holds only
  the own links' choice, the lit neighbours and the own ribbons), which makes the heap in one frame and takes 2,048 a frame
  in the next ones. The ribbons are filled once all are chosen (the own ones, already drawn, moved up behind the
  neighbours' by one copy an attribute, so that frame writes only the neighbours'); meanwhile `select`'s answer says `more`, `selMore()` is true, and `stats()` has `sel2` (0) and `sel2More`. A
  story's network set (`netSet`) counts as busy meanwhile (its `idle`), so a paused page at rest draws on until they are
  in. `o.ringStep`: another count a call (the test's 3, to see the steps); `o.ringNow`: another count of own links past
  which `select` leaves the choice to `update` (the test's 0, a hub's way on a small pack). A new selection, a filter or
  `dispose` drops a choice under way.
- **The bench's switch** (V5's review): `net.sel2` (`tools/bench/SPEC.md` 23.2), a job's count of neighbours' links, 0 to
  `DRAW.sel2`, read at each selection and each frame while one is shown (a Map lookup); a change chooses the selection's
  links again, so one `ab` job compares none with the budget on a selection held still. Outside a job that set it (and so
  outside bench mode) always `DRAW.sel2`. Per device, never in a room. The measurement V5 still owes before `main` moves
  (8,000 ribbons near the eye, which drawlab's 10,000 away from the head do not cover: `tools/packages/DRAWING.md`):
  `node tools/bench/bench.mjs ab <a network story> net.sel2 0 4000 --t <s with its hub selected> --hs q3x`, the hub close to
  the eye (`--view`); over the budget, `DRAW.sel2` 2,000. Done on 9 December 2026 on both Quest 3s at once (`bighub-test`, a
  relay scene with a hub of 9,007 links; the plan in the session's scratch, the jobs e6af on q3x and fra1 on q3u): away from
  the head 0 against 4,000 showed no difference in missed frames or script (GPU 2.8 to 4.5 % busier); near the eye, where the
  headset was already GPU bound at 80 to 88 fps with no ribbons, 0 to 2,000 to 4,000 was 11.2, 11.8 and 12.3 ms a frame and
  9, 21 and 32 missed frames a second on q3x (q3u within 0.07 ms), script flat at 1.35 ms: about 0.15 ms a 1,000 ribbons, all
  GPU. So `DRAW.sel2` is 2,000 since networks-v356; a rule that draws fewer when the head is close is the next step if 2,000
  near the eye is still too much (its 0.6 ms is under the 1 ms line, not free).
- **How they draw.** In the selection's own instanced draw, so no draw more (`DRAW.draws` stays 23): the neighbours' first
  and the selection's own after them, over them; each instance says whose it is in its colour's fourth byte (255 own, 0 a
  neighbour's), and the ribbon shader takes `ribbon2` for those (`[width, least pixels, alpha]`, `[half the ribbon's width,
  1, 0.35]`; the own 0.9). Their ends glide with the nodes and blend with `layoutAt`, as the own ribbons'; `fade` dims
  them with the rest; `look`'s `linkW` keeps them no thinner than the links round them. The instances are sent by ranges,
  only those in use (at most 8,000 a selection, about 0.4 MB). The lit neighbours' glow and the marks are drawn after the
  ribbons since V5 (`renderOrder` past the ribbons', under the labels): a hub's neighbour has its hundred second-degree
  ribbons starting at it, which drawn over its glow hid it in the headless pictures. Their depth test stays on (the
  materials' default; only depth writes are off), so a node in front still hides them: what changed is only their order
  among the see-through draws, and with the links (additive too) the order changes nothing.
- **A room.** Nothing new is shared: the selection is already in the room (NETVS's `sel`), and the neighbours' links follow
  from it, the filter and the pack on every device, the same everywhere. No `FORMAT`, `COLLAB_V` or `shape.json` change.
- **Measured** (this machine, Node 22, busy with other work; median of ten after four warm-ups; a 100,000-node scale-free
  pack, 499,779 links): its biggest hub (1,161 links, all lit): the own links with the lit neighbours gathered 0.22 to
  0.36 ms, the neighbours' 4,000 (from 26,216 candidates) 0.4 to 0.75 ms in all, at most 0.2 to 0.3 ms a call of 2,048, in
  3 calls. With a hub of 18,751 links added (its 4,000 strongest drawn and lit): `selLinks` alone 0.1 to 0.3 ms for its
  first 4,000 (1 to 1.4 ms its first call, not yet compiled; 2 to 3 ms before `selLinks` merged the rows), the
  neighbours' 4,000 (from 42,649) 0.9 to 1.3 ms in all, at most 0.4 ms a call (the first, with the heap made, 0.6), in 3
  to 5 calls. After V5's review (`select` whole, NETD itself run in Node on three.js with no renderer, a hub of 26,556
  links in a 525,616-link pack, its 4,000 own links and 4,000 lit neighbours; medians of nine after three, which vary with
  the machine's load): `select`'s own call 0.25 to 1 ms (optimised, the own links about 0.1, the lit neighbours, marked in a
  byte a node and no `Set`, about 0.07 to 0.4, the own ribbons about 0.1), 1.2 to 2.8 ms the first three, before the JIT
  has compiled it (as a page runs it: a selection is rare); then 5 frames of `update`, 0.3 to 0.45 ms each (the heap, three
  steps of 2,048, the last with the neighbours' ribbons written in front of the own ones, moved up by a copy), at most
  about 1.5 ms the first ones. Before the review, the same harness: `select`'s own call 1.6 to 2.7 ms, 4 to 12.5 ms the
  first ones (the lit neighbours in a `Set`, the heap and the first 2,048 in it). On a Quest 3 not measured (a guess: two
  to three times these).

### netGen (V3, 9 December 2026)

A network made from a seed (`tools/engine/e1_head.js`, part `netGen`, after `@netview-data`), for stories without data and
for the network template: wwiznet's tables as texts (`nodes.tsv`, `edges.tsv` and `config.json`'s object), which
`NETK.tables` reads and `NETK.pack` packs, so its pack's bytes and fingerprint are the same on every device and every run (a
selection carries the fingerprint: `NETVS.sel`). It does only what every JavaScript engine does exactly alike: an integer
generator (mulberry32 on `Math.imul`), `+ - * /`, `Math.sqrt` (correctly rounded by the standard), `floor`, `ceil` and
`round`; never `Math.sin`, `cos`, `pow`, `exp` or `cbrt` (each engine's own to the last bit): its sine and cosine are a
series of its own (within 1e-9 of Math's). Each place is written as `NETK.f32` writes a 32-bit float.

- `netGen(o)` -> `{ nodes, edges, config, n, m }`; `netGen.pack(o)` -> the pack's bytes (no picture pages);
  `netGen.job(o)` -> `{ step(ms) (true once made), out (the texts then), part() (0 to 1, never back) }`: the same made a
  slice at a time (the force layout's rounds, every 1,024 nodes pushed apart a slice; the rows 256 at a time), for a load's
  steps (`netPrep`); `netGen.opts(o)` (the options as used), `netGen.sc(t, out)` (its sine and cosine), `KINDS`, `LAYS`.
- `o`: `kind` (`'smallworld'` (the default), `'scalefree'`, `'communities'`, `'ring'`, `'grid'`), `n` (nodes, 4 to 10,000:
  300), `k` (links a node, about: 4, 1 to 32), `p` (smallworld: the share of its ring's links moved elsewhere: 0.1), `groups`
  (communities: 1 to 12, 5), `out` (communities: the share of a node's links to anyone: 0.1), `seed` (a whole number: 1),
  `layouts` (their names in order, among `force`, `ring`, `sphere`, `grid` and `groups`; by kind when unsaid: smallworld and
  ring `ring, force`; scalefree `force, sphere`; communities `force, groups`; grid `grid, force`), `labels` (`{ <layout>: the
  name a pane shows }`: else Springs, Ring, Sphere, Grid, Groups), `name` (`i ->` node i's name: *Node 1* ...), `group` (`g ->`
  group g's name: *Group A* ...), `rounds` (the force layout's: 150, 60 past 2,000 nodes), `balls` (true: the hint
  `nodeBalls`, spheres up to `DRAW.netBallsMax`). Each held within its range.
- The kinds: a small world (a ring, each node linked to its k / 2 nearest on each side, each such link's far end moved at
  the share p to a node at random it does not reach yet), scale-free (growth with preference: each new node linked to k /
  2 of those before it, drawn from every link's two ends), communities (groups in order, each node linked to about k (1 -
  out) / 2 of its own group and k out / 2 of anyone), a ring and a grid (rows of ceil(sqrt n), right and lower
  neighbours). Each link once, no loops.
- Each node: its id (`n1` ...), name, group (communities), colour (its group's from a palette of 12; else cyan to amber by
  its links) and its place in each layout (`x_<name>`, `y_<name>`, `z_<name>`). The layouts: `force` (springs along the
  links, every two nodes nearer than 1.5 pushed apart through a grid of cells, a pull to the middle, cooling over its
  rounds), `ring` (in order round a circle facing you), `sphere` (a golden spiral), `grid` (rows), `groups` (each group's
  force places two thirds as large about its own middle, the middles round a circle).
- Its cost (this machine, Node): 300 nodes 30 to 100 ms whole; 10,000 nodes (scale-free) about 2.7 s in slices asked for
  6 ms, the longest slice about 16 ms (`tools/nets/test.mjs` fails one past 30 ms). A story keeps it small: the template's
  300 nodes are made in the load's steps in a few frames.

## wwiznet's tables

As wwiznet's data-folder guide (v0.14.0) has them: `nodes.tsv` with `id` (or `_id`) first; `x y z` the default layout and
`x_<name> y_<name> z_<name>` up to 8 named ones (a name with a kind suffix is an attribute: `x_count_n`); `color`
(`#rrggbb`), `name`; a column's suffix its kind (`_n`, `_norm`, `_c`, `_a`, `_kv`, none: text); our two columns of our
own, `image` (a picture's key, a path in the folder) and `url`, with no suffix, so wwiznet still reads the folder.
`edges.tsv` by `source` and `target`; a link naming an id the nodes lack is left out and counted (`skipped`); `weight` is
the links' strength (`o.weight` names another column). `config.json` is read only at `version: 1` (else left out, and
said); `data_description.txt` is kept as text.

Reading keeps every column whole: the layouts' coordinates as 32-bit floats (a cell that is no number read as empty, and
said), `_n`, `_norm` and `weight` as 32-bit floats when every cell is a number or a missing value (`NA`, `n/a`, `NaN`,
`null`, `inf`, `-inf`, any case: read as empty, and said, so one `NA` does not turn a column of strengths into text),
every other cell as its text exactly. A number past a 32-bit float (`1e39`, `1e999`) is read as empty too, and said, so
no box or pick grid is ever infinite. A strength or size column named (`o.weight`, `o.size`, config.json's preset) but
missing or not all numbers is said in `warn` (every link then weighs 1, sizes come from the degree).
Blank lines and a BOM are skipped, CR LF read as LF, a row short of cells reads them empty, a row repeating an id is left
out (`dup`, the first kept). Writing (`NETK.write`) gives the columns in their header's order, numbers as the shortest
decimal that reads back as the same 32-bit float (`f32`: at most 9 digits; `-0` as `-0`), text as read, LF line ends. So what the
writer wrote reads back and writes again to the same bytes, and a value written matches its 32-bit float. A cell holding
a tab or a line end cannot be written (a story's own tables, N4, must not have one).

## The pack, byte by byte

One `.bin` file, little-endian, that loads without parsing: views on its own bytes (`NETK.load`), nothing copied unless
the bytes sit unaligned. The same tables give the same bytes.

| Bytes | What |
| --- | --- |
| 0 to 3 | `NETP` (0x5054454e as a uint32) |
| 4 to 7 | the format's version, uint32: 2 for a pack whose links carry kinds (step 17), else 1 (`load` reads both and refuses a newer one in words) |
| 8 to 15 | the fingerprint, two uint32 (16 hex digits): `NETK.hash` of bytes 16 to the end |
| 16 to 19 | J, the header's length in bytes, uint32 |
| 20 to 20 + J | the header, JSON in UTF-8, padded with spaces so the arrays start 8-byte aligned (20 + J a multiple of 8) |
| 20 + J on | the arrays, each where the header's `a` says (its offset from 20 + J, its length in items, its type), each 8-byte aligned |

The header: `v` (1, or 2 with kinds), `n` nodes, `m` links, `layouts` (`[{ name, lo, hi }]`: each layout's box, as stored), `fields` (the
text fields in the strings block: `id`, `name`, `image`, `url`, then every other text column), `cols` (every other node
column: `{ name, a }` a number array, `{ name, f }` a text field), `weight` (the strength column, or null), `w` (its least
and most finite strength, or null when there is none), `size` (the size column, or `degree`), `pics` (`{ w, h, px, per,
pages }`, or null), `big` (`{ px, type, files }`, only where bundles were made: "The bundles" below), `skipped`, `dup`, `warn`
(what reading and packing left out or read as empty), `a` (`{ <array>: [offset, length, 'f32' | 'u32' | 'u8'] }`). Step 17,
only where there are any: `kinds` (the links' kind names, 1 to 255, none twice, in the order the edges table first gives
them; an empty cell the kind `-`; past `LIMITS.kinds` the commonest keep their names and the rest are one kind, `other`,
said in `warn`) with `kind` (the edges' column they came from: config.json's preset's `edgeKindAttribute`, or `o.kind`),
and `show` (the studio's hints, copied from the preset as they are: "The studio's hints" below).

| Array | Type | Length | What |
| --- | --- | --- | --- |
| `pos` | f32 | layouts x n x 3 | every layout's positions, one after another (no layout: a seeded scatter in a 2-unit cube, and said: a stand-in for any number of nodes, not N3's seeded layout, which the converter makes for up to 50,000) |
| `col` | u8 | n x 4 | each node's colour; the fourth byte 255 where the table gives one, 0 where not (NETD's own colour) |
| `e` | u32 | m x 2 | each link's two nodes, the links strongest first (ties and links without weight in the tables' order, those last) |
| `w` | f32 | m | each link's strength (1 without a weight column) |
| `ro` | u32 | n + 1 | adjacency (CSR): node i's entries are `ro[i]` to `ro[i + 1]` |
| `rn`, `re` | u32 | 2 m less the links to themselves | each entry's neighbour and link; each row in link order, so strongest first |
| `size` | f32 | n | each node's size, 0 to 1: the size column (config.json's preset's `nodeSizeAttribute`, or `o.size`) from its least to its most, else log(1 + degree) so |
| `pic` | u32 | n | each node's thumbnail slot (`page * per + row * cols + col`), `NONE` for none; only with pictures |
| `big` | u32 | n x 3 | each node's 512-pixel picture: its bundle, offset and length in bytes (`NONE`, 0, 0 for none); only with `big` (slice N2) |
| `k` | u8 | m | each link's kind, an index into `kinds`, in `e`'s order (so each kind's links stay strongest first); only with `kinds` (step 17, version 2), written last so every other array lies where a pack without kinds has it |
| `c0`, `c1` ... | f32 | n | the other number columns, as `cols` names them |
| `so` | u32 | fields x n + 1 | where each string starts in `txt`: field f of node i is `txt[so[f n + i]]` to `txt[so[f n + i + 1]]` |
| `txt` | u8 | | the strings, UTF-8, one block |

Every index is 32-bit, so a network past 100,000 nodes or 65,535 needs no new format. The fingerprint is two 32-bit
multiply-xor hashes over the bytes taken four at a time (a pack's are a multiple of 8; any 1 to 3 bytes left over count
as one more word), each finished with murmur3's mix: a content check (a relay's copy, a room naming the pack it selected
in, N2), not a defence. `load(.., { verify: true })` checks it first (11 to 35 ms for 24 MB here); a pack fetched from
elsewhere is loaded with it, or checked first a part at a time (`verifier`, as the studio does: about 3 ms a frame) and
then loaded without it. A change to the layout of the bytes raises the version; a new array or header field read
only where present does not. Version 2 (step 17) is such a raise all the same, and only for a pack with kinds: a reader
of version 1 would load one and draw every link as one kind, so it refuses it in words instead (*a newer network pack*);
a pack without kinds stays version 1 with every array where it was, and one with neither kinds nor hints byte for byte as
before (the test scene's, every pack made before; hints alone add the header's `show`), and every reader since step 17
reads both (version 1: `kinds` null, one kind).

`load` always checks what it reads, so a damaged or lying pack is refused in words (`a network pack with a damaged
header (...)`, `... with damaged arrays (...)`, `... cut short`) and never sends the graph maths or NETD into a long loop:
the header is JSON with whole counts `n` and `m`, at least one layout with finite boxes, at least the four text fields,
`pics` whose cells fill the page and no more pages than its nodes fill (`pages` at most `ceil(n / per)`: NETD keeps a
count and an object a page); every array has a known type, a whole offset on its type's bytes and lies within the
file, a name no member of the loaded network takes, and the length the counts say (`pos` layouts x n x 3, `col` 4 n,
`e` 2 m, `w` m, `ro` n + 1, `size` and `pic` n, `so` fields x n + 1, `rn` and `re` `ro[n]`, each `c<k>` n, `k` m); `pic` is there
exactly when `pics` is, `k` exactly when `kinds` is (1 to 255 strings of at most 200 characters, none twice) and every
`k` names one of them, with `kind` (the column's name, at most 200 characters); `show`, when there, is an object of at most
65,536 characters as JSON (`pack` leaves out larger hints and says so in `warn`), trusted no further: each hint is checked
where it is used (the studio's `dnHints`, since V1 `NETVS.hints`); each column names its array or field. Then each array once (3 ms for 100,000 nodes and 300,000
links here, 8 ms the first time): `ro` starts at 0 and only rises, every neighbour and link end names a node, every entry
a link, `so` starts at 0, only rises and ends within `txt`, every slot lies on a page. An array the format does not know
(a later writer's) is loaded as it is.

The pack keeps no `data_description.txt`: it stays in the tables (`NETK.tables(...).description`) and in the wwiznet
folder beside the pack (the plan shows it on the card: N2).

## The bundles

(Slice N2.) A selected node's picture at 512 px comes from a bundle by one byte-range request: `big/big-00.bin`,
`big-01.bin` ... beside the pack, each the pictures' own files (JPEG, WebP or PNG, one type a pack) one after another
in node order, under 256 MiB a bundle (268,435,456 bytes; `NETK.bundles(n, get, { max })`), at most 16 MiB a picture and 1,024 bundles. The
pack holds the index: the header's `big` (`px`, the pictures' size; `type`, their MIME type; `files`, each bundle's length
in bytes) and the array `big` (bundle, offset, length a node). `load` checks that every entry lies inside its bundle and
`P.bigOf(i)` gives `{ b, off, len, type }` or null. A bundle is named `.bin` so the relay takes it as data on upload, and
the relay answers one byte range for scene files (`relay/api/files.mjs`, `sendFile`). `gen.mjs` draws its 512-pixel
pictures as small indexed PNGs (`pages.mjs`, `bigPicture`: Node has no JPEG or WebP encoder and no package may be
added): 3,000 of them make 1.2 MB. The laptop's converter (N3) writes JPEG or WebP.

Which picture page (`NETK.pageFor(n)`, the brief of N2, changed on 7 December 2026): up to 30,000 nodes (`NETK.SHARP`) 64 px
thumbnails on 4,096 x 2,048 pages (2,048 a page in a 64 x 32 grid: 15 pages for 30,000, a draw each, and at most 5 other draws, 20 in all, within
`DRAW.draws`; about 84 MB with mips in ETC2), above that 32 px on 4,096 x 2,048 (8,192 a page: 13 pages for 100,000, about
73 MB). Every page is 4,096 x 2,048, so a page's upload in its frame is the same (5.59 MB with mips) whatever the count.
`pack()`'s own default stays 4,096 x 2,048 at 32 px; `gen.mjs` takes `--px 64|32` and `--page WxH`.
No 4,096 x 4,096 page: the encoder the app ships refuses more than 12,582,912 texels (4,096 x 3,072) in one encode
(`pages.mjs`, `ENC_MAX`: `BASISU_ENCODER_MAX_SOURCE_IMAGE_PIXELS` in Basis Universal's `basis_wrappers.cpp`, a number
built into `basis_encoder.wasm`, not a setting; it answers 0 bytes at once and prints nothing). The mips it makes itself do
not count (a 4,096 x 3,072 page with them is taken), mips handed to it as levels would, and ETC1S cannot be cut into strips
as the studio's UASTC is (one codebook a page), so no setting of the shipped build takes 4,096 x 4,096 (16,777,216 texels;
a probe of 7 December 2026: refused flat or busy, with or without mips). Until then `pageFor` gave 4,096 x 4,096 pages to
30,000 nodes (8 pages, 4,096 a page), which no test encoded. 4,096 x 3,072 (10 pages for 30,000, so 15 draws at most in all) was weighed
and left: it sits on the encoder's limit (938 MB of WebAssembly heap and 32 s for a page, against 21 s for 4,096 x
2,048), its side is no power of two (mip levels 3 texels high, which BC1 on a laptop's WebGL may refuse), and a page
uploads half as much again in its frame; the 5 draws it saves are about 0.25 ms of script (about 50 us a draw, both
eyes: `tools/packages/DRAWING.md`), so `DRAW.draws` went from 18 to 20 instead. `test.mjs` encodes a full page of the
size `pageFor` gives at 30,000 and at 100,000 nodes, so this cannot come back.
`pack(T, { pics: false })` gives no slots and no `pics` at all (the image column kept): the studio packs a small tables
folder itself so, since nobody makes its pages there; its nodes are discs, a card's picture the image column's own file.

## Picture pages

KTX2, Basis Universal ETC1S (BasisLZ), sRGB, 4,096 x 2,048 px holding 8,192 thumbnails of 32 px in a 128 x 64 grid, with
the whole mip chain (13 levels to 1 x 1: a WebGL texture needs every level). Files `pages/page-00.bin`, `page-01.bin` ...
beside the pack (`.bin`, a kind the relay already takes). Made with the encoder the app ships (`basis/basis_encoder.*`;
`tools/nets/pages.mjs`, `ENC`): quality 128 of 255, effort 1, perceptual, mips made by the encoder with a box filter
(`setMipFilter(0)`), clamped at the page's edges, no alpha.

Thumbnails grouped by where their nodes sit (`NETK.slots`): the nodes with a picture in the order of a 3D Morton curve
through the first layout's box, cut into pages of 8,192, so each page is one part of the network; in a page, each next
node in the next cell of a 2D Morton curve, so cells near each other hold nodes near each other (in the test set,
neighbouring cells hold nodes about a fourteenth as far apart as two nodes taken at random), which also lets the encoder share its
codebook. NETD draws each page's nodes in one draw and the pages nearest first, so the pictures in front hide the rest
early.

**Bleeding (the check the plan asked for).** A page's level is read back with the transcoder and compared, texel by
texel, with the same thumbnails' own mip made here by a box filter in linear light (`pages.mjs`, `bleed`):

| Level | A thumbnail | Flat tiles (gen.mjs): RMS, on the cells' edges, a cell's colour 99% | Photo-like tiles (`--busy`) |
| --- | --- | --- | --- |
| 0 | 32 texels | 6.6, 1.8, 5.5 | 11.8, 7.7, 6.7 |
| 1 | 16 | 11.0, 10.7, 4.3 | 12.7, 11.6, 6.7 |
| 2 | 8 | 13.6, 13.9, 7.3 | 17.2, 17.1, 18.1 |
| 3 | 4 (one 4 x 4 block) | 12.8, 10.1, 8.9 | 17.7, 16.6, 27.3 |
| 4 | 2 | 25.7, 25.7, 87.8 | 32.5, 32.5, 87.6 |
| 5 | 1 | 28.1, 28.1, 94.5 | 36.1, 36.1, 98.1 |

(0 to 255, RGB.) Through level 3 a cell's edge is no worse than its middle: no thumbnail bleeds into its neighbour; the
differences are the codec's own. From level 4 a 4 x 4 block of the compressed format holds parts of 4 or more thumbnails
with two base colours between them, and a thumbnail takes its neighbours' colour (a cell's mean off by 88 to 98 at the
99th percentile). The encoder's default mip filter (Kaiser) bled at levels 1 to 3 too (random-colour tiles, 1,024 x 512:
on the cells' edges 6.8, 8.5, 11.3 at levels 1 to 3, the tent filter 12.1 to 20.1, the box filter 1.7 at each), so the
pages use the box filter. What was done: **the
pages keep their full chain, and NETD never samples past level 3** (the shader's bias, `uLodMax`: the level where a
thumbnail is one block, `log2(px / 4)`), and keeps each lookup half a texel of the level it reads inside the cell. No edge
was given to the thumbnails: through level 3 none is needed, and from level 4 none would help (the block, not the
filter, mixes them). Levels 4 to 12 cost 0.4 % of a page's bytes and are never read. A node drawn under 8 px reads level
3 (4 x 4 texels) and may shimmer a little as it moves; untested in a headset.

## The pick grid

`NETK.grid(pos, n, { leaf })`: a tree of boxes over one layout (the name kept from the plan). Each box holds a run of the
nodes and their tight bounds; a box of more than `leaf` (16) nodes is split at their median along its longest side (a
quickselect), so a crowded core is split as finely as an empty edge. For the 100,000 test set: 16,383 boxes, 13 deep,
1.3 MB, built in 24 to 36 ms here (61 ms the first time, while the code warms). `NETK.gridSteps(pos, n, { leaf })` -> `{ step(ms) }` builds
the same boxes in the same order a slice a call (`step` works about `ms` milliseconds, a box at least, and gives the grid
once built, else null; `grid` is `step(Infinity)`): NETD's `prep` builds a layout's grid at load in calls of about 4 ms
(`test.mjs` checks the boxes and 300 rays against the grid built whole). `near` and `ray` walk it nearest box
first and leave every box that cannot hold a nearer answer (`ray`: where the ray enters the box grown by r, a hair more
so rounding never leaves out a ball met on a box's face; `near`: the point's distance from the box), with a stack made
once, so a query makes no garbage. A node is a ball of radius r; the ray picks the one it meets first, ties to the lower
index; a ball wholly behind the ray's start is not met, one round it is met at 0. NETD builds a layout's grid at `make`
and when that layout is chosen, never in a frame of pointing, and picks nothing while positions glide.

Why a tree: the first version was a grid of even cells over the layout's box (about 2 nodes a cell), fine on the evenly
spread test set (10 us a ray) but slow where a layout crowds, as force and UMAP layouts do: with 99 % of 100,000 nodes in
a ball of 0.3 inside a 100-unit box, the core fell into about one cell, and a ray through it took 0.4 ms on average and
up to 10 ms (the review, 6 December 2026). The tree takes 4 to 5 us on average there, 13 to 17 us for 99 rays in 100.
It is built in about three times the grid's time (9 ms), once a layout.

## The limits

| Number | Where | Where it comes from |
| --- | --- | --- |
| 4 data networks a scene | `NETK.LIMITS.nets` | the owner's starting limits, 6 December 2026 (details doc, 2 to 4, "To agree" 6): a guess until the bench measures |
| 100,000 nodes each | `NETK.LIMITS.nodes`, `DRAW.points`, `DRAW.pictures` | the same ("can be more points in some cases up to 100k") |
| 1,000,000 links stored | `NETK.LIMITS.links` | the same |
| 8 named layouts | `NETK.LIMITS.layouts` | wwiznet's guide ("up to 8 named layouts") |
| 20,000 links drawn by default, 60,000 at most | `DRAW.links`, `DRAW.linksMax` | the owner's starting limits; the cost is in pixels of blended lines, not in the count (seven questions, 2) |
| 4,000 links of a selection | `DRAW.sel` | the plan (details doc, "Drawing") |
| 4,000 of a selection's neighbours' links | `DRAW.sel2` | V5's guess: with `sel` under the 10,000 ribbons drawlab held away from the head (bench job `bdht`); near the eye unmeasured, the A/B on `net.sel2` owed before `main` moves ("The neighbours' links") |
| 23 draws an eye | `DRAW.draws` | the plan's 18 (13 pages, the nodes without a picture, the links, the selection's links, its glow, the mark), 20 since 7 December 2026: 15 pages for 30,000 nodes at 64 px; 23 since step 17: the sharp pictures and two pages of labels (a guess) |
| 32 sharp pictures at 256 px, 24 names | `DRAW.sharp`, `DRAW.sharpPx`, `DRAW.names` | step 17's guesses; 32 rather than 64 from bench job 20261207-125528-muzo (the meme set before step 17: the near view at GPU 96 to 97 %, the sharp pictures drawn over their thumbnails; `tools/packages/DRAWING.md`) |
| 32 px thumbnails, 4,096 x 2,048 pages, 8,192 a page | the pack's `pics`, `NETK.slots` | the plan ("To agree" 4 and 5: 26 MB to download, 73 MB of headset memory for 100,000) |
| 64 px thumbnails on 4,096 x 2,048 pages up to 30,000 nodes (2,048 a page), 32 px above | `NETK.pageFor`, `NETK.SHARP` | N2's brief (the owner's "up close"); the page's size the encoder's limit ("The bundles" above) |
| 12,582,912 texels a page at most | `pages.mjs`, `ENC_MAX` | the shipped encoder's own limit ("The bundles" above) |
| 256 MiB (268,435,456 bytes) a bundle, 16 MiB a picture | `NETK.bundles` | N2's brief |
| level 3 the smallest drawn | NETD's `uLodMax` | the bleeding check above |
| a hover pick every 100 ms at most | `net.hover` | the plan ("Picking"), as the screens do |
| 32 link kinds kept by name (the rest one kind, `other`); 255 in the format | `NETK.LIMITS.kinds`; the `k` array's byte | step 17's brief: the meme set has 6, a format byte holds 255; 32 so a switch row stays readable (a guess) |
| 16 layers at most for a layer switch; 32 values a list in a record | the studio's hints (`dnHints`), `DN_LIST` (since V1 `NETVS.hints`, `NETVS.LIST`) | step 17 (guesses: rows a card can hold) |

The numbers the links drawn are kept in `DRAW` alone (what is drawn), the stored ones in `NETK.LIMITS` (what is kept), so
none is written twice. Nothing refuses a count: `NETK.tables` and `NETK.pack` say what is over in their `warn` list (also
in the pack's header), `net.over()` what is past `DRAW`.

## The tools

- `netk.mjs` - NETK for Node: the parts' text from `tools/engine/e1_head.js` (through `tools/engine/parts.mjs`), `NETG`
  and then `NETK`, run as a function (`NETG` and `NETK`; `NETK_TEXT` both parts' text, which `test-convert.mjs`'s page
  loads).
- `pack.mjs <wwiznet folder> [--out <file.bin>] [--size <column>] [--weight <column>] [--check]` - a folder packed
  (`packFolder` for other tools); `--check` says whether the file is what the folder makes now. An existing pack's page
  size and bundle index are kept when packed again.
- `gen.mjs --out <dir> [--n 100000] [--deg 6] [--seed 1] [--no-pages] [--no-big] [--px 64|32] [--page 4096x2048]
  [--workers 3] [--quality 128] [--busy] [--bleed]` - the seeded test set (below), its pack, its bundles (`big/`) and its
  picture pages (worker threads, one encoder each; the page by `NETK.pageFor` unless `--px` or `--page`, a page over
  `ENC_MAX` refused before anything is made, a page the encoder refuses named with its size; `makeSet(out, o)`
  for other tools, the studio's test scene among them); `--busy` draws the
  thumbnails as photographs would be, `--bleed` reads page 0 back level by level (the table above). Write it outside the
  repository: 50 MB and more.
- `pages.mjs` - pages in Node: `encode`, `transcode` (to ETC1, BC1, ASTC or RGBA), `drawPage`, `tile`, `bleed`, `ENC`,
  `ENC_MAX`.
- `gen.mjs --dataset <dir> [--n 600] [--deg 6] [--seed 1] [--no-layout] [--missing k] [--broken k] [--bad-links k]
  [--kinds]` - a dataset as a person brings one to the converter (`makeDataset`): the wwiznet folder with each node's
  picture as a file (`img/<id>.png`, four shapes, `photoPixels` gives each one's pixels), optionally without `x y z`, with
  pictures missing, files that are no picture and links naming unknown ids; `--kinds` gives the edges a `kind` column
  (mention, series, looks in turn) and the preset hints (`edgeKindAttribute`, `edgeKindsOff`, `layoutLabels`).
- `convert.mjs <wwiznet folder | ZIP> --out <dir> [--seed 1] [--webp] [--quality 0.85] [--workers N] [--plan] [--cache <dir>
  [--seconds N]]` - a dataset made a set in Node (below, N3; `convertPath`, `sourceFrom`, `describe`, `cached` for other
  tools); `--plan` only says what it would make. Files already in `--out` are replaced, none removed. `--cache` keeps each
  picture read (by its path, size and the options) and each page encoded (by a hash of its pixels) in a folder of its own,
  so a run stopped by `--seconds` (exit 3, said) or cut short goes on where it stopped when run again with the same cache;
  the set so made is the one a single run makes, byte for byte (tried on 400 of the meme set's pictures, and the whole
  meme set made in steps of 540 s).
- `netgen.mjs` - netGen for Node and a network story's own test (F8, v349, the network starter's second trial): the very text of the
  part `netGen` run with NETK; `made(gen)` makes the network a story's recipe (`NET.gen`) makes and gives `{ n, m, deg, hub, P }`:
  the links each node has (`NET.deg`) and the node with the most (`NET.hub`, the first such), so a story's test counts the
  numbers its words quote (`madeFacts(deg, hub)`, `tools/packages/AUTHORING.md` 14) without a browser.
- `netc.mjs` - the conversion's module for Node: the text of `tools/studio/engine/netconv.js` run as a function with NETK
  and `zlib` (`NETC`).
- `test.mjs [--set <dir>] [--no-browser]` - the tests (below); `test-convert.mjs [--keep <dir>] [--time] [--no-browser]`,
  the conversion's.
- `memes/` - the meme set from a scrape of Know Your Meme: its tables, fingerprints, layouts and set (`README.md`,
  `build.mjs`, `page.mjs`, `tags.mjs`, `looks.mjs`, `embed.py`, `layouts.mjs`, `test.mjs`; below, "The meme set").
- `view.html` - not part of the app: a pack drawn through NETD as `engine.js` carries it (serve the repository's folder,
  open `tools/nets/view.html?set=<folder>/`; options `look`, `layout`, `sel`, `links`, `size`, `spin=0`, `cam=x,y,z`,
  `basis`). Point to see a node's name, click to select, keys 1 to 9 a layout.

The test set (`gen.mjs`): n nodes in about sqrt(n) / 5 clusters (63 for 100,000) of skewed sizes, each a Gaussian ball in
a 20-unit box; three layouts (`default`; `ring`, the clusters round a circle; `flat`, the default's x and y, z 0); about
`deg` links a node, 85 % within its cluster, weights skewed towards 0 (`r^3`, three decimals); columns `id` (`n000123`),
`name`, `group_c`, the layouts, `color` (its cluster's hue), `score_n` (the sizes, through config.json's preset),
`tags_a`, `image` (`img/<id>.png`: keys only, no such files; the thumbnails are drawn straight onto the pages), `url`
(`https://example.org/n/<id>`). Each thumbnail is a tile of its node's colour with its number and a darker band at its
bottom (which way up it is drawn). Nothing in it is real data.

## Measured (this machine: 4 cloud cores, Node 22, headless Chromium with software graphics)

| What | 100,000 nodes, 300,000 links |
| --- | --- |
| the tables | nodes.tsv 18.4 MB, edges.tsv 6.5 MB; made 1.3 to 1.5 s, read 0.43 to 0.53 s |
| the pack | 24.09 MB (made 0.26 to 0.30 s; from the folder on disk 0.76 to 0.85 s): positions 3.60 (3 layouts), links 2.40, weights 1.20, adjacency 5.20 (`ro`, `rn`, `re`), colours, sizes, slots and one number column 0.40 each, string starts 2.40, strings 7.69 |
| loading it | views and the checks of every array: 3 ms in Node (7 to 9 ms the first time); 34 to 46 ms with the fingerprint checked too, the first time; in Chromium 23 ms with both (`view.html`), fetched from a local server in 69 to 78 ms (before the checks: 0.1 to 0.4 ms in Node, 0.3 to 0.6 ms in Chromium) |
| `NETD.make` in Chromium | 63 ms (its attributes in draw order, the links' index, the pick grid's tree; 24 to 32 ms with the grid of even cells) |
| the pick grid | the tree: built in 24 to 36 ms (61 ms the first time); a ray 3 to 15 us on average (at most 0.8 ms, the first rays), a point 2 us; 2,000 rays and 2,000 points the same as brute force; a crowded layout 4 to 5 us a ray on average, 13 to 17 us for 99 in 100 |
| a page, flat tiles | 0.47 to 0.51 MB (13 pages 6.05 MB), 14.1 s to encode on one thread (13 pages in 63 s on 3) |
| a page, photo-like tiles | 1.82 MB (13 pages would be about 24 MB), 31.9 s on one thread (13 pages about 7 minutes on one, 2.5 on 3) |
| a page read back | to ETC1, every level, 15 to 75 ms in Node (111 ms the first, photo-like); 5.59 MB on the chip; 13 pages fetched, transcoded and drawn in Chromium in 5.1 to 5.8 s (one worker) |
| `engine.js` | 297,510 to 364,178 bytes: NETK 38.8 KB, DRAW 0.9 KB, NETD 27.0 KB as JSON strings |

The plan's figures (1.99 MB a page, 31.6 s, 35 ms to unpack) were on made-up tiles like the photo-like ones here.

## Tests

`node tools/nets/test.mjs` (about two minutes; nothing written): the tables (a generated set and the awkward cases, missing
values such as `NA` and `-inf`, numbers past a 32-bit float, a strength or size column that is text or missing, `-0`)
round trip to the same bytes; 100,000 floats read back as the same 32-bit floats in at most 9 digits; the graph maths
against brute force on 40 random graphs (self-links, repeats, ties, links without weight) and as the pack has them (V5:
with a pack's selection's links and its neighbours' links, `ringSteps` at once and two links a step), and
(7 December 2026) with nodes taken out on 60 more (`skip` in `bfs`, `reach` and its order and `components`; `best`'s
path, weight and count against the heaviest of the shortest paths and their number worked out by hops; `joined` against
union-find), the airports story's `src/test-globe.mjs` the same maths against its old copies on its real network; the
pack (the same bytes twice, every array as the tables say, colours, strings, sizes from the preset, slots grouped by
place, the fingerprint against one bit changed from the header's length to the last byte, an unaligned copy, cut short
inside its arrays, refusals in words, 26 damaged or lying packs refused at once, an unknown array loaded); the pick grid
against brute force on 100,000 nodes with its times, on a flat layout, with r from 0.05 to 6, for rays and points
passing a node at r less or more 2 parts in 100,000, and on a crowded layout with a time bound; three 1,024 x 512 pages
made with the app's encoder and read back with its transcoder (the whole chain, ETC1, BC1 and ASTC sizes, each node's
thumbnail on its slot, the bleeding table), the test set made again from its seed byte for byte; `NETK.pageFor`'s pages
within `ENC_MAX`, a power of two each side, within `DRAW.draws` at 30,000 and 100,000, a 4,096 x 4,096 page refused at once
in words, the shipped encoder itself refusing a 4,096 x 3,073 page (one row over `ENC_MAX`, `encode`'s `raw`, with mips
or without: if it ever takes it, a later encoder takes more and `ENC_MAX` may rise), and a full busy page of the size `pageFor` gives at 30,000 and at 100,000 encoded whole (about 30 s each); and in headless
Chromium (`view.html` with `engine.js`'s parts) the pack the same as in Node (every array summed, strings, BFS,
components, a pick), NETD reading every page in its worker, drawing within `DRAW` (the renderer's own draw count) and
holding no page's levels once they are on the chip, its pick through the fitted group the grid's, a selection, links
within the budget, a layout at once and a glide (nothing picked or hovered while it glides; a hover mark gone with the
new layout), a budget of the call's own, no transcoder (every page failed at once, one warning, discs), the first page
read the nearest to the eye, the discs and glow looks in one draw. `--set <dir>` also checks a set `gen.mjs` wrote (its 4,096 x 2,048
page 0, and all of it drawn in Chromium). Step 17 adds: a pack with kinds (version 2, the kinds in the edges' order, `k` in
`e`'s order, the hints copied, past `LIMITS.kinds` the rest one kind `other`, a damaged `k` or `kinds` refused, a pack
without kinds byte for byte as before), `P.codes`, the grid's k nearest against brute force with and without a skip mask;
in Chromium the links' shares among the kinds on (each kind's strongest first, two kinds off, the budget kept), hidden nodes
neither drawn nor picked and their links gone, the selection's ribbons in the selection's kinds (V5: its neighbours'
links with them in the one draw, beneath, against brute force with all kinds and with one; none with `sel2` 0, as many
draws; three links a step chosen over frames, the same; a hub's way (`ringNow` 0) the same ribbons byte for byte; the
bench's `net.sel2` 5, 0, past the budget and none; a hover alone draws none), the names near the eye
(`DRAW.names` at most, one batch), the map's labels, and the sharp pictures (a NETD given a `sharp.get` from a canvas'
pictures: asked, cut to their middle square, sent one a frame with their levels, the bytes those levels' exactly, no
WebGL warning, shown in one draw, at most `n` on the chip, two that failed their first read asked again after `retry`,
gone when switched off; dropping them as the eye moves away is not tested). The review's fix round adds: a pack whose
kinds' column is missing or not words, and hints over 64 KB, refused; hints without kinds a version-1 pack with every
array in place, and hints over 64 KB left out by `pack` with a warning. NA (8 December 2026) adds, in Chromium: the pick
through the fitted group still finding the node at node size ×0.25, ×1 and ×4 (and a ray passing half the ×4 ball off its
middle), `look` changing no geometry, program, attribute version or draw (names off around it, which would bring a
label page), its uniforms as asked, `size(i)` eight times larger at ×4 with pictures ×2, the near pixels grown, the
brightness read back darker and brighter, the bands on (one instance a drawn link, the lines hidden, the same draws, one
geometry more), following `links`, a filter, a layout at once and a glide's end, and off again (freed, the ribbons' width
back, values that are not numbers taken as 1); NA's review: the hover at ×4 with pictures ×2 (view.html's pointer held
off, the network's own `hover`: the node the pick meets, its mark a draw more, the marks' size ×2), the pick near the eye
(every node hidden but the outermost, the eye within the distance where the ×16 node is drawn capped: a ray beside it
inside its ×16 ball but outside the drawn one picks nothing, one within the drawn one picks it; the grid's own ray at the
×16 ball meets it, so the uncapped ball would have), and `prep` making the bands' program (a first width of 4 pixels draws
with no program more). V1 (8 December 2026) adds the network viewer: `NETVS` run in Node with the `DRAW` it reads (the
view's clamps, field order and `mid`, a selection's checks, the ladders and the links' steps, the hints of the pack with
kinds and of one without, `show` with the hubs' layout and the layers' mask kept, `view`, the card's fields, the controls'
rows and words as the studio's pane says them, every control's press as the controls say it); `NETV` in Chromium through
stub hooks on the pack with kinds (its stages one a call, a node met from the eye and selected at the host's clock, the
card drawn once and not again for a move or a turn, its cross, link and words met where it draws them, the link opened at
once from a page and asked first from a hand, then opened on the trigger's release, shift in and out, the tip's name set
once, a hand's pick kept 100 ms, nothing met while not usable, a layout glide and a remake, `dispose`). Also
`node tools/engine/pack.mjs --check` and `node tools/engine/all.mjs --check` (every `main.js`, `home.js` and the studio
unchanged). V3 (9 December 2026) adds, in Node: `NETVS.controls`' *Spheres* button and note (and none of the point-size
note for spheres; the button without the note while pictures are drawn); `netGen` (each kind's pack the same bytes twice
and the fingerprint written in the test for n 300, seed 7, the same on every device; another seed another; its layouts by
kind; each link once and no loops; made a slice at a time (0.2 ms a call) the same texts as at once, `part()` never back;
its options held within their ranges; the layouts asked for, in order and named; `balls` the hint `nodeBalls`, which
`NETVS.hints` reads; its sine and cosine within 1e-9 of Math's; 10,000 nodes in slices, none past 30 ms). In Chromium:
the spheres picked, hovered and selected the same as the discs on the same pack, a miss missed by both; one draw each by
the renderer's own count, 80 triangles a sphere past 500 nodes; `layoutAt` half way (each node half way, nothing picked
or hovered), seekable (the same places for the same arguments whatever came before), x 1 the second layout itself (picked
as `layout()` leaves it), a layout with itself and back to one not blending; `fade`'s value said, the draws the same;
NETV's choice by the node count (spheres at 2,000 nodes, discs at 2,001, the hint up to 10,000, `balls: false` never,
320 triangles a sphere at 400 nodes); `view.html?balls=1` drawn as spheres, the renderer's count NETD's.

`node tools/nets/test-convert.mjs` (about a minute; `--time` about two more): the bundles laid as `NETK.bundles` lays
them, the ZIP reader (stored, deflated, a folder inside, ZIP64's fields) and writer (read back, its CRC, ZIP64's end
records past 65,535 entries, `unzip -t` where there is one), `nodes.tsv` given a layout, the seeded layout (repeatable,
another seed another, linked nodes nearer), refusals, the rows past the limits; then a 600-node dataset with real picture
files (no layout, 3 missing, 2 files that are no picture, 4 unknown links) converted by `convert.mjs` from its folder and
a ZIP and in headless Chromium by the studio's module from the folder's files and the ZIP: every file the same byte for
byte, the counts named, each thumbnail within RMS 14 (18 for the worst) of its picture's middle square, every bundle's
picture read back at 512 px at most, Cancel; since the review of step 17 the dataset has an edges' `kind` column and
hints (`gen.mjs --kinds`): its pack is version 2 with its three kinds, each link's kind its row's, and the hints in
the header. `tools/studio/test-ktx2.mjs` checks ETC1S from the page's worker against
Node's, read back by the shipped transcoder. The smoke block `studio dnetconv` drives the Upload pane (below, and
`docs/agents/testing.md`).

## In the studio (slice N2)

The studio's *Data network* item (kind `w`, `tools/studio/engine/e6zp_dnet.js`; `docs/agents/studio.md`, "Data networks")
is the parts' first user, since V1 through the shared viewer (`NETV`, `NETVS`: the stages after the studio's own fetch and
tables, the pick, the card and its picture below are the viewer's; the folder, the relay and the 20,000-node packing in
the page stay the studio's). What it does with each:

- **The folder.** A data folder of the scene's own files (`src`), found in the scene's listing: `net.bin` (a pack made on a
  laptop by `pack.mjs` or `gen.mjs`) with `pages/page-NN.bin` and `big/big-NN.bin` beside it, or wwiznet's `nodes.tsv` and
  `edges.tsv` (with `config.json` when there). Every file is fetched with `cache: 'no-cache'` through the studio's own
  `call` (the relay's password in a header, never in an address).
- **NETK.** A pack's fingerprint is checked about 3 ms a frame (`NETK.verifier`), then it is read with `NETK.load(bytes)`
  in a frame of its own. Tables are packed in the
  page with `NETK.tables` and `NETK.pack(T, { pics: false })` only up to 20,000 nodes (`DN_TAB`) with x, y, z columns and
  32 MB (`DN_TAB_MB`); more nodes, no coordinates or larger tables say *Convert on a laptop* (`pack.mjs`). One stage a
  frame across every network (fetch, tables, verify, read, make), so no frame does two long things; the long stages'
  times are kept for the bench (`STUDIO.dnet(id).stages`). `NETK.LIMITS.nets` (4) data networks a scene. The
  pack's fingerprint (`P.fp`) is what the room's selection carries (`wr.<id>`), so a device with another pack ignores it.
- **NETD.** `NETD.make(P, { renderer: GL.renderer, look, size: 1, layout, links, basis: 'basis/', pages })`, its pages
  fetched as the scene's files (pictures only where the chip takes a texture of the page's size, else discs). Its `group`
  hangs in the item's holder, fitted so the layout's longest side is the item's width `w`. Every frame `update(now, eye)`
  with the head (a headset) or the page's camera, so the nearest pages load first. The look, size or colour column
  changed: made again from the same pack; another layout: `layout(l, now, 1.5)` (a glide; nothing picked meanwhile);
  links: `links(k)` (the record's `links`, else `DRAW.links`).
- **Picking.** The page's pointer (its own 100 ms pick) and each hand's ray (every 100 ms at most a hand, its last pick
  kept between) call `net.pick(origin, dir)` through `dnetHit`, nearest of every network and the cards; the hit node's
  mark through `hoverAt(i)` and its name in the tip over it. `select(nodes)` lights the selection's neighbours and links.
- **The card's picture.** `P.bigOf(i)` gives the bundle, offset and length of node i's 512-pixel picture: one byte-range
  request (`Range: bytes=a-b`); a server that sends the whole file (200) is read as a stream only up to the picture's end
  and only within the first 32 MB (`DN_BIG_MB`), else the card shows no picture; a part (206) whose `Content-Range` names
  another range, or of another length, is refused. Without bundles (tables packed in the
  page) the image column's own file in the folder, when it is there and at most 32 MB.
- **What it never does.** No layout is computed and no picture page is encoded in the studio (both on a laptop: N3).

### Step 17: kinds, hubs, layers, layouts by name, sharp pictures, names, the map's labels

The owner's decisions (7 December 2026, the meme set): the main links are *mention*, *series* and *origin*; tags and looks
are layers; the looks map is the first view; hubs are on but can be filtered; the `set_c` extra layer is off by default;
the time layout is in 3D (the owner, 7 December 2026, 08:55 UTC: "timeline i would prefer it to be 3d so maybe add another dimension if possible"; years across, lanes in depth). The seven famous entries without a scraped page (the owner, 09:03 UTC: "for the 7 famous one without a page we could quickly look at them at kym i guess?") were fetched from KYM on 7 December (the seven are named under "What came", above) and taken into the set as `--later` pages, which `build.mjs` reads in place of the scrape's ("Later pages", part 2). What the item does with a pack's kinds and hints (`e6zp_dnet.js`, `dnHints`, `dnShow`, `dnApply`):

- **Its record** (`w.<id>` and `layout.json`'s `datanets`; every field optional, a field the hints already say left out):
  `kinds` (the link kinds drawn, by name; an empty list: none), `hide` (the hub kinds hidden, by name), `layers` (the
  layers on, by name; an empty list: none), `marks: false` (the map's labels hidden). Each is a list of at most 32 short
  names (`DN_LIST`, since V1 `NETVS.LIST`), names the pack lacks ignored when drawn. Each change is one Undo step, refused for a locked item's
  move only as before (a locked item still switches a kind, as it still changes its look), and with editing off or with
  `&visit` never offered and refused. These change the room's record shape, so `FORMAT` was `networks-67` (networks-73 with the look, NA, and networks-75 with V2's gates and card since).
- **Per device, never in a record or the room:** *Sharp pictures* (NETD's `sharp`) and *Names* (NETD's `names`), each on
  unless switched off on this device (`localStorage` `studioDnetPics`, `studioDnetNames` = `'0'`), on the card's row
  *Near you, on this device*, shown with editing off too (a visitor's own choice). A headset's sharp pictures follow its
  head; a page's its camera.
- **The kinds drawn.** With the record naming none: the chosen layout's own kinds where the hints give them
  (`layoutEdgeKinds`: the looks map shows only the looks links, the tag map only the tag links), with a selection's ribbons in the kinds that start on as
  well, so a selected node's own links show; else every kind but those the hints start off (`edgeKindsOff`). With the
  record naming them: those alone, drawn and in a selection alike. The `DRAW.links` drawn are shared among the kinds on,
  each kind's strongest first (`NETD`'s `filter`), so switching a kind off gives its share to the rest.
- **Hubs.** A switch a hub kind (`hubKinds` of `nodeKindAttribute`) and *All on*, *All off*. A hidden node is not drawn,
  not picked and its links go too. When every kind a layout's `layoutWithoutHubs` names is hidden, the layout drawn is the
  one made without them (the meme set: `net` glides to `net_memes` once the six hub kinds but `type` are hidden; the types stay in it), and back when one is shown again; the card says so.
- **Layers.** A switch a layer (the values of `nodeLayerAttribute`, up to 16), those in `layersOff` off until switched on.
  Switching one moves nothing: the layouts already place every layer.
- **Layouts by name.** The layout row names each layout by `layoutLabels` (the meme set's default reads *looks alike*);
  each change glides 1.5 s (`layout(l, now, 1.5)`), nothing picked meanwhile.
- **The map's labels** (`marks`, a stage of its own, *labelling its map*, after the network is made): for the time layout
  (`timeAxes`), a year tick at the median `x` of the nodes of each year (the first, the last and every fifth, none within
  a tenth of the box of the one before, the last kept in place of the one before it), a lane's name beyond the box's left
  edge at the median `z` of its nodes (the 24 commonest values with 5 nodes or more, a lane only where 40% of its nodes
  lie within a 60th of the box of it, none within a twelfth of the box of another), and a colour legend over the box while the colours
  follow `colorLegend` (up to 8 stretches of its column, in the colours as drawn). One `LABELD` batch with the names;
  *Labels on the map: Shown / Hidden* on the card (the record's `marks`).
- **Sharp pictures near the eye** (NETD's `sharp`): the item hands NETD `get(i)`, one byte-range request into the
  node's bundle (`dnBigBlob`, the card's own path; since V1 NETV's `v.bigBlob`); NETD takes the nearest nodes from its pick grid, decodes them with
  `createImageBitmap` at `DRAW.sharpPx` with its smaller levels, copies one into its atlas a frame (`copyTextureToTexture`,
  each level to its place; the atlas's levels never made again), at most `DRAW.sharp` resident, dropped as you move away,
  one that could not be read asked again after 10 s. The eye's projection on a page is the camera's; in a
  headset the eye's own (`dnEyeP11`: the projection matrix of the first eye camera the shell has locked, `HOST.xrEyes`,
  read, never a pose asked of it), `DN_XR_P11` (0.835, the Quest 3's eye on the bench, 7 December 2026) until one is known.
- **Names near the eye** (NETD's `names`): up to `DRAW.names` of the nearest nodes' names, `DN_LABEL_H` (1.2 cm; since V1 `NETV.LABEL_H`) high up to
  `DN_LABEL_NEAR` (0.35 m), growing past it so they stay about 2 degrees high (NETD's own defaults).
- **Ribbons.** The selected node's links as flat ribbons facing the eye, in their kind's colour (`edgeKindColors`, else the
  card's palette), one instanced draw.
- **The bench.** `STUDIO.dnetBench(op, k, id)` (ops `kind`, `kinds`, `hubs`, `layers`, `lay`, `marks`, `pics`, `names`,
  `reset`) for `bench/probes/datanet.js`'s `set` (a fixed list of steps, no text a job sends is run) and `near` (the sharp
  pictures settled, the names, labels and draws); `bench/plans/memes.json` runs each kind alone, the layouts' glides, the
  hubs off and on, the extra layer, the time layout's labels, and the near steps (sharp pictures and names off and on).

## The studio's hints

The studio reads these from config.json's `preset` (copied into the pack's header `show` as they are; a table packed in
the page reads them the same way). Each is optional; a hint that names a kind, a column, a layout or a value the pack lacks
is ignored. Not wwiznet's: wwiznet ignores keys it does not know.

| Key | What |
| --- | --- |
| `edgeKindsOff` | link kinds that start off (the meme set: `family`, `tags`, `looks`) |
| `layoutEdgeKinds` | `{ <layout>: [kinds] }`: a layout's own kinds, drawn while it is chosen and the record names none (the meme set: `default` shows `looks`, `tags` shows `tags`) |
| `edgeKindColors` | `{ <kind>: '#rrggbb' }`; else the card's palette in kind order |
| `nodeKindAttribute` | the text column whose values are hub kinds (the meme set: `kind_c`) |
| `hubKinds` | the values of that column that get a switch each (the meme set: site, culture, subculture, event, person, origin, type) |
| `layoutWithoutHubs` | `{ <layout>: { layout, without: [hub kinds] } }`: once every kind in `without` is hidden, `layout` is drawn instead |
| `nodeLayerAttribute` | the text column whose values are layers (up to 16; the meme set: `set_c`) |
| `layersOff` | layers that start off (the meme set: `extra`) |
| `layerLabels` | `{ <value>: 'words' }` for the layer switches |
| `layoutLabels` | `{ <layout>: 'words' }` for the layout row (the meme set: `default` is *looks alike*) |
| `timeAxes` | `{ layout, x, z }`: the layout whose years (`x`, a number column) and lanes (`z`, a text column) get labels |
| `colorLegend` | the number column a legend is drawn for while the colours follow it |

The meme set's are written by `tools/nets/memes/layouts.mjs` (`CONFIG`); the test scene's small tables have their own
(`tools/studio/test/make.mjs`).

## The conversion (slice N3)

The owner's words (6 December 2026): "for the 30k pictures something like a picture atlas might also be good but whatever
works best, for the rest i say just go"; the meme set is "about 25000 for now". A dataset (a wwiznet folder or a ZIP of
one: `nodes.tsv`, `edges.tsv`, `config.json` at version 1, `data_description.txt`, our columns `image`, a picture's path in
the folder, and `url`) becomes exactly what a headset loads: the tables and config as given (`nodes.tsv` with `x y z`
added where it had no layout), the thumbnails on KTX2 ETC1S picture pages (`NETK.pageFor`, `NETK.slots`, `pageLists`: pages
nearest first, the settings and box-filtered mips of "Picture pages"), the pictures at 512 px in bundles of at most 256 MiB
(JPEG at 0.85, or WebP), and the pack (`net.bin`) last. The originals are not copied (no `originals/` copy of the
pictures).

- **One module, three places.** `tools/studio/engine/netconv.js` (`makeNETC(NETK, hooks)`), as `ktx2.js` is: the studio
  pastes it (`tools/studio/build.mjs`, `ENGINE`; `dnConv()` in `e6zp_dnet.js`), `netc.mjs` runs its text in Node, and
  `pages.mjs`'s `encode` calls its `etc1s` (the encoder's one call: the same bytes as before). It holds the layout, the
  page drawing (`blank`, `place`, `pageLists`, moved from `gen.mjs`, which re-exports it), `bundler` (bundles laid as the
  pictures come, by `NETK.bundles`'s rule), a ZIP read a part at a time (`zipIndex`, `zipSource`: the central directory
  first, ZIP64's fields; a stored entry handed over as the File's own slice in the page) and written (`crc32`,
  `zipParts`: stored entries, ZIP64 where a size, offset or the count needs it), `inspect` (the plan) and `convert` (the
  flow, given its engines), and in the page `inspectDataset`, `convertDataset`, `can`, `stop` with three workers made from
  the module's own text: pictures (`createImageBitmap` and `OffscreenCanvas`: the thumbnail the middle square at the
  page's px, the big picture the whole at 512 px at most on its longer side, never larger, both over the pages' grey),
  pages (the shipped `basis/basis_encoder.js`, its WebAssembly compiled once in the page and given to each worker) and the
  layout.
- **The plan** (`inspect`): the shallowest `nodes.tsv` is the set's folder; rows past `NETK.LIMITS` cut and counted;
  `n`, `m`, `skipped` (links naming an unknown id), `dup`, `over`, `layout` (`given`, `seeded`, or `refused` above 50,000
  nodes without one: then `ok` is false and `why` says a layout is needed), the pictures found, `missing` and the first 20
  named with why (not in the folder, a web address, outside the folder), the page, pages, bundles and MB about (a picture
  at 512 px taken as 60 KB, or as its own file's size where that is less, 2 KB at least: a flat 4 KB tile comes out at 4
  to 5 KB), `est.most` (the largest table or the pack, about: checked against a relay's `--max-upload` before converting),
  the files it writes, and `more` (other `nodes.tsv` given beside it: only the shallowest is converted, the row says so).
  A layout given whose x, y, z are all blank or all one value counts as none (`drop`: its columns, left out of
  `nodes.tsv` when the seeded x, y, z are added); a warning says so.
- **The flow** (`convert`): the layout where needed, written into `nodes.tsv` (each value the shortest decimal that reads
  back as its 32-bit float) and the tables read again from it; then page by page each node's picture
  read once (at most `conc` under way, their answers taken in order so the bundles are laid alike every time), its
  thumbnail on the page, its big picture into the open bundle; a page encoded while the next one's pictures are read
  (`encoders` at once); a picture that cannot be read is counted with why (`failed`), its node drawn as a disc, never
  fatal, unless 20 or more have failed, on more than a fifth of those read, once 200 are read (or all of a smaller set:
  unreadable files often sit together on the pages) (a locked ZIP, a folder of a kind the browser cannot read): then it
  stops, naming the first; the pack last. Files are handed on one at a time in order (`put`); while more than 300 MB waits
  to be handed on, the pictures wait too. The tables are handed on just before the first page or bundle (or with the pack
  where there is none), so a cancel or a fault while the first page's pictures are read leaves a set converted again as it
  was. With `packFirst` (a set converted again under its name) the pack without pictures goes after the tables, also just
  before the first page or bundle, so a set read meanwhile, or one left by a cancel or a fault, is the new tables with
  discs, never new pages or bundles read through the old pack (the same pack lays the pages out: built twice in all).
  Cancel (`stop`, or `signal`) fails it with `cancelled` within 200 ms, also while it waits for an encoder, a picture or an
  upload; on a cancel or a fault nothing more is handed on, `abort()` is called (the page's upload under way, or its wait
  to try again, aborted), and it returns only once the file being handed on has gone or failed.
- **The seeded layout** (the owner, 6 December 2026: up to 50,000 nodes; made on the laptop, stored, never computed on a
  device that only shows it): multilevel and force-directed in 3D: the graph coarsened by matching each node with a
  neighbour (heaviest link first), down to a few hundred, laid out from a seeded scatter, then each level placed at its
  coarse node and moved again; each step Barnes-Hut repulsion over an octree (theta 0.8), each link's pull, a weak pull
  to the middle, a falling temperature. Only `+ - * /`, `sqrt` and a seeded xorshift, so the same input and seed give the
  same positions in Node and in the page's worker (the tests compare the packs byte for byte). A link's length comes out
  at about 0.31 of the distance between two random nodes.
- **In the page** (the studio's Upload pane, `e7b_upload.js`; `docs/agents/studio.md`, "The upload page"): pictures read by
  `min(8, cores - 1)` workers (twice that under way), pages by `min(2, cores - 1, deviceMemory / 1.5 GB)` encoders, at
  least one (each holds about 690 MB of WebAssembly memory for a 4,096 x 2,048 page; `ENC_MOST`: the pictures take most of
  the run, so more encoders only risk the tab's memory). A picture over 64 MB, over 50 megapixels by its header (PNG,
  GIF, BMP, JPEG, WebP, AVIF, HEIF: refused before it is decoded; 200 MB decoded, so eight workers at once stay near 1.6 GB
  even then; the header looked for in the first 256 KB, then in the first 4 MB) or not read in 120 s is counted as failed;
  a worker that stops fails only its own job and is started again (three times in a row with no job answered between,
  then the pool fails); a page whose encoder stopped is sent once more to the one started in its place, and an encoder
  pool still starting when a conversion ends is never started. WebP asked of a browser that cannot
  write it (Safari's canvas) gives JPEG for every picture. The set goes into the scene's
  `data/<name>/` (`net.bin`, `pages/page-NN.bin`, `big/big-NN.bin`) and its tables into `originals/data/<name>/` (the relay
  takes `.tsv`, `.json` and `.txt` only under `originals/`; the studio reads the description from there and never offers
  `originals/data/` as a network of its own), each file replacing one of that name, the pack last (and, converted again,
  first without pictures: `packFirst`). An upload that fails for a gateway's 502, 503 or 504, or for a lost connection
  once a file of the run has gone (before that a relay that cannot be reached is said at once), is sent again after 2, 4,
  8 and 16 s, the row saying so; a 429 waits as a sound's; a cancel ends any of those waits at once (as does the studio's
  dispose). Before converting, the scene's file count (2,000 at most,
  counting what a set there already leaves: pages or bundles past the new counts stay) and the largest table or pack
  against `--max-upload`. Without a relay that takes uploads: one ZIP of the same files at the same paths (`zipParts` over
  the kept Blobs, nothing copied, each file's CRC-32 taken as it is made; a ZIP over 2 GB is said to be one some browsers
  will not download). A headset (its tables never read), a phone or tablet, or a browser without workers,
  `OffscreenCanvas` and WebAssembly: *Convert on a laptop*. A ZIP entry locked with a password is refused in words.
- **In Node** (`convert.mjs`): pictures read in headless Chromium by the module's own picture worker (the same pictures as
  the page's; so the tests' "the same bytes in Node and in the page" proves the shared module, the pages and the pack,
  not two independent picture decoders: a change in Chromium's decoding or scaling would change both alike, and the
  thumbnails' tolerance against each picture's middle square, computed in Node, is the independent check), pages encoded in worker threads, the layout in Node; a folder `--out` with the tables beside the pack, as
  `pack.mjs` reads it. `node tools/studio/push.mjs` sends a scene folder holding it (for instance as `data/<name>/`); the
  relay refuses the tables outside `originals/` (push says so and sends the rest: the network still loads, without its
  description), so move them to `originals/data/<name>/` first to keep them.

Measured (this machine: 4 cloud cores, Node 22, headless Chromium with software graphics; builder 1 of step 9):

| What | Node | The page |
| --- | --- | --- |
| the layout, 50,000 nodes and 150,000 links | 28.0 s | 25.3 s (its worker), the same positions |
| a 4,096 x 2,048 page of 2,048 photo-like 64-pixel thumbnails | 31.6 s, 1.66 MB | 27.8 s (its worker), the same bytes |
| a 600-node dataset end to end (layout, pictures, a page, a bundle, the pack) | 7.2 to 7.3 s | 5.6 to 6.0 s |
| 5,000 pictures (small PNG tiles) | 28.7 s, about 5.7 ms a picture with 3 pages encoded alongside | - |

A 25,000-picture set end to end, estimated from these: the pictures about 2.5 minutes for small PNG tiles and perhaps 4 to
6 minutes for real JPEG memes, 13 pages of about 30 s each encoded alongside them, so about 5 to 8 minutes in all on a
4-core laptop with two encoders, plus the upload (about 1.5 GB of bundles at 60 KB a picture). No real meme set has been
converted.
`bench/plans/memes.json` (written, not run) measures the set on the headset once the owner has converted it into the
relay's scene `memes`.

## The meme set (tools/nets/memes/, step 17, parts 1 to 3)

The owner gave the data for the Data network's 30,000-picture set on 7 December 2026 (`docs/plan-2026-12-06.md`, steps 9
and 17): a scrape of Know Your Meme (KYM). Their words: "forget about the work that was already done in there, just use the
raw data and the images to create a new network"; hubs "yes but filterable"; filtering of content "no filtering at all"; how
many "all"; the main link kind: "explain in detail" (still open with the owner, so every kind is built and marked). Part 1
made the two tables with every link kind, tried on 50 sample pages; part 2 (the same day) ran them on the whole dump with
the pages fetched again for the 7 entries the scrape lacked, the pictures' fingerprints, five layouts and the pack (below,
"Part 2: the whole dump"); part 3 (the same day) carried out the owner's answer on the types, "Merge, and topics are not
types" (below, "Part 3: the owner's type decision"). The commands, in order, and the setup once: `tools/nets/memes/README.md`.

**No data in the repository.** Not the list, a page, a picture, a fingerprint, a layout nor a table made from them:
`build.mjs` refuses an `--out` inside the repository (`layouts.mjs` a `--work` or `--out`), the test reads a sample folder named on its command line and writes nothing (its broken pages and
its ZIP are made in memory), and no committed file holds more than counts and a few entries' public names.

**The dump.** The scraper's list `nodesALL.json`: 29,610 entries, each `id` (KYM's number), `link` (`/memes/<slug>`, or
`/memes/<kind>/<slug>` for the 7,485 hub entries: 639 sites, 229 cultures, 2,236 subcultures, 2,454 events, 1,927 people),
`name`, `views`, `year` (0: none), `tags`, `cat` (KYM's types, 112 in all) and `links` (always empty). Its raw pages,
`<id>.html` (BeautifulSoup's `str(soup)`, UTF-8, about 150 KB each; about 4.4 GB for all, about 1 GB deflated), and two
sizes of picture, `images/<id>.jpg` (800 to 1,440 px, about 70 KB) and `imagesSmall/<id>.jpg` (200 x 200, about 8 KB),
come as ZIPs (`rawHtml.zip`, `images.zip`, `imagesSmall.zip`) from the owner's Drive folder; some ids may lack a picture.
Every page is untrusted text: it is searched with string scans and simple patterns, never parsed by a browser or run.

### The tools

Node, no packages; each finds its folder with `fileURLToPath(import.meta.url)`.

- `page.mjs` - one page: `parsePage(html)` -> the entry (below) or `{ ok: false, why }`; `normLink(href)` -> the entry an
  address names; `HUB_KINDS`, `LIST_PAGES`, `SKIP`, `FAMILY`.
- `build.mjs --list <nodesALL.json> --pages <folder | ZIP> [--pages ...] [--later <folder | ZIP> ...] [--images <folder
  | ZIP> ...] --out <dir> [--copy-images] [--looks <embeddings file>] [--drop-tags shape|users|lonely]
  [--not-types <id,id> | none] [--quiet]` - the tables (`--later`: pages fetched after the scrape, below, part 2;
  `--not-types`: by default the owner's five topics, `NOT_TYPES`, part 3). Pages are any
  `<id>.html` at any depth of each source (Drive's split ZIPs: give each with its own `--pages`), read one at a time and
  sorted by id, so the output does not depend on the ZIPs' order; folders and ZIPs through `convert.mjs`'s `sourceFrom`
  (`netconv.js`'s ZIP reader: the central directory first, ZIP64, each entry inflated when read, nothing unpacked).
  Pictures are listed, not read (`<id>.jpg`, `images-<id>.jpg`, `imagesSmall_<id>.jpg`, `<id>_small.jpg`,
  `<id>-large.jpg`; paths with `/` or `\`; the small size by the name's own word, else a folder or the source named
  `small`, `thumbs` or `imagesSmall`, else large), unless `--copy-images` writes each entry's picture (the large one where
  both are given) as `img/<id>.<ext>`, which makes the folder a dataset `convert.mjs` takes. Files that look like a page or
  a picture but match no name are counted and named in the report. Writes `nodes.tsv`, `edges.tsv`,
  `data_description.txt`, `report.txt`, `report.json`, and a line of progress while it runs (every 2,000 pages; none with
  `--quiet`). A wrong `--drop-tags` and an `--out` inside the repository are refused before any page is read; the guard
  compares real paths (links followed, without case on Windows and macOS) and, run from a git worktree, refuses the main
  checkout that holds it too. `build(o)` returns the same without writing.
- `tags.mjs` - `tagLinks(T, o)`, `shared`, `userTagRules`, `compareLinks` (below).
- `looks.mjs` - the place for the `looks` links: `readEmbeddings(file)` (raw little-endian float32 in `.f32` or `.bin` with
  the keys in `<name>.ids.txt`, the form to prefer for 30,000 pictures; or text, one picture a line: its key, then its
  numbers split by tabs, commas or spaces, a header line skipped, read a line at a time into one `Float32Array`), a key
  being the KYM id or a file name that is the id (`7`, `img/7.jpg`, `images-7.jpg`; any other, such as `2023-05-07.jpg`,
  names no entry and is counted and named in the report), `nearest(E, 5, -1, progress)` (cosine, brute force: about
  4.6e11 multiply-adds for 30,000 pictures of 512 numbers, minutes in Node; four rows at a time),
  `nearestThreads(E, 5, -1, threads, progress)` (the same answer, the rows shared out to worker threads, the numbers in a
  `SharedArrayBuffer`: what `build.mjs --looks` runs, with two), `keyId`.
- `embed.py` (Python 3 in a virtual environment outside the repository, run with `-I -B`; `README.md`, "Setup (once)",
  the versions in `requirements.txt`) - `embed` (the pictures' fingerprints: CLIP ViT-B/32 on the CPU at a pinned
  revision; resumable, `--seconds`; the model, its revision and its width written beside the rows in `<base>.model.txt`,
  and a run with another model refused), `umap` (rows in 3D by UMAP: fingerprints, or sparse rows such as the tag
  vectors), `near` (each row of one set's k nearest of another's by cosine; `--main` and `--extra` are `.f32` files, a
  name without its `.f32` taken as one; an empty set gives an empty answer).
- `layouts.mjs --tables <build.mjs's folder> --fp <fingerprints> --work <dir> --out <set folder> [--python <path>] [--seed 1]
  [--redo looks,near,net,net_memes,tags,time,all]` - the five layouts (below, part 2) and the set's folder for
  `convert.mjs`: the tables with the layouts' columns, the size column, the year's colour, `config.json`, `edges.tsv` and
  `img/` as hard links (a file another run left there replaced, never kept stale; the count said). Resumable: each step's
  result is kept in `--work` and skipped when there. A set too small for UMAP (under 20 rows) or without extra pictures
  skips those steps and is placed by its links.
- `README.md` - the setup once, the whole run's commands in order, the way to the relay.
- `test.mjs <sample folder> [<today's pages>]` - below.

### Reading a page

What a page holds and where (the 50 sample pages of 7 December 2026 all have this form):

| Part | Where | What is taken |
| --- | --- | --- |
| the entry's own header | `<section class="info wide">` in `<article class="entry" id="entry_<id>">` | the name (its `<h1>`), the category (`<a class="category" href="/categories/meme">`), *Part of a series on <a>* (the parent), the details (`<div class="detail"><span>Status:</span>...`: Status, Origin as text, Year, Type as `/types/<slug>` links), the views (`<div class="views" title="1,586,792 Views">`; else the page's `UserPageVisits`, a slightly different count) |
| the floating bar | `<section class="info wide floafbar">` | a `<dl>` of Status, Year and Origin (`<dt>`/`<dd>`), where the origin is a link when KYM has an entry for it (`/memes/sites/4chan`): the origin's link comes from here |
| the article | `<section class="bodycopy">`, to its own closing tag | first the boxes the site inserts cut out whole (`<div class="entry-insert ...">`: *Top entries this week*, the site's trending list, and *Latest Editorial And News*; the `aside` adverts), then the rest cut at its headings: the parts under *External References*, *Search Interest*, *Search Trends*, *Recent Videos*, *Recent Images* left out (`SKIP`), with every part under their sub-headings (to the next heading of the same level or higher); every other link to an entry (*About*, *Origin*, *Spread*, *Various Examples*, *Notable Examples* and an entry's own headings such as *Usage on 4chan*) is a mention, with the headings it stands under. The examples' galleries link their pictures to `/photos/`, never an entry, so only the links in their text count (on the 50: 39.html's table of Downfall parodies, 8.html's list) |
| the family | `<details class="related_memes">` below the article (and any *Related Entries* or *Sub-entries* heading in it) | *Related Entries (N)*: the parent's children, the entry's siblings; *Sub-entries (N)*: its own children. Only a link to an entry itself counts (not *View All Related Entries*, `/memes/<parent>/children`, the parent); a page shows at most 16 of N |
| the tags | `<div class="tags">` | each link's text |
| the users | every `/users/<slug>` link (author, editors, commenters) | for the username measurement only |

Scripts, styles and comments are taken out before anything is searched. Addresses (`normLink`): `https://`, `//` and
`:443` forms of knowyourmeme.com read as the path; `?` and `#` parts dropped; percent escapes decoded and ASCII letters in
lower case (the list's links and the pages' meet); `/memes/<kind>/<slug>` for the five hub kinds, `/memes/<slug>` for an
entry; a longer path is that entry's own page (`/photos`, `/videos`, `/children`, `/editorships` ...) and read as the entry
(dropped where it is the page itself; another entry's own page, `/memes/<other>/photos`, is a mention of that entry);
`/memes/sites` and the other kinds' lists and KYM's list pages (`/memes/all`, `/search`, `/popular`, `/page/2` ...) are no
entry, unless the list holds an entry of that name (`LIST_PAGES`, counted in the report as links to list pages). An anchor
inside another (KYM's auto-link inside an internal link: *Yahoo* inside *Yahoo! Answers* on 45.html) is a link of its own,
and the outer one's text holds the inner's. A page fails (reported with why, never fatal; the entry keeps the list's
values) when it is empty, too short, not text, not HTML, an error page by its title (*Page Not Found* ...) or has neither
header nor article. A page without `</html>` is cut short: read with a warning (*cut short*, or *cut short inside its
article*: its mentions, family and tags partial; its header, before the cut, kept) and named in the report, as is a page
without its article. A second page of an entry already read (the same KYM id, or an address that is another entry's) is
left out and said; the first is kept.

**Older addresses** (`build.mjs`, step 2b). KYM still answers addresses it no longer uses, and the pages link to them: a
hub's address from before the hubs had folders (`/memes/twitter` for `sites/twitter`), a hub moved to another kind
(`sites/barack-obama` for `people/barack-obama`) or spelt otherwise (`sites/boingboing` for `sites/boing-boing`), an
entry's slug from when an apostrophe was a dash (`arthur-s-fist` for `arthurs-fist`), and a title's second entry
(`abridged-series--2`, KYM's `--N` ending, where the list holds `abridged-series`). A link to an address that is no entry
is read as the entry it names where exactly one fits, in this order: a hub's address, the one hub entry (in the list or
read from a page) whose address after its kind has the same letters and digits; a meme's address, the one list entry of
the same letters, digits and `--N` ending, else the one hub of the same letters (the one hub entry where several hubs
fit), else the one list entry of the same name whose address differs only by its `--N` ending. Where none or several fit,
the address stays a node of its own (`page_c` `link`). The report counts each way with examples. On the 50 pages: 53 (46
memes' addresses to hubs, *Catchphrases* to the culture `cultures/catchphrases` among them, 6 hubs' to a hub of another
kind, 1 of the same name: `get--2`); on the whole dump 3,267 (below).

The main conversation's first count (`parse2.py`, 7 December) read the article from `bodycopy` to the page's last
`</section>`, so it counted the editors' list, *The latest from KYM* and the comments' links as mentions; this reader stops
at the article's own end.

### The nodes (`nodes.tsv`)

One row a node; the id is the address after `/memes/` (`rickroll`, `sites/4chan`), or `origin/<text as a slug>` for an
origin of its own (letters and digits of any script, Latin accents dropped: `origin/ニコニコ動画`; where another origin's
text gives the same slug, a short hash of the text after it: *C++* and *C#*). Every entry of the list and of the pages is a node (no content left out), then every hub, type and
entry a link names that is no entry of the dump.

| Column | What |
| --- | --- |
| `id`, `name` | the address after `/memes/`; the page's name (its header's `<h1>`), else the list's, else a series, family or origin link's text, else a mention's text that spells the address and is written with a capital (*Know Your Meme* for `sites/knowyourmeme`, *Japan* for `cultures/japan--2`; the most used), else the address in words without KYM's `--N` ending |
| `kind_c` | `meme`; `type` (KYM's own kinds of meme, below); the hubs `site`, `culture`, `subculture`, `event`, `person` (by the address); `origin` (an origin text that names no entry). The studio filters hubs by it (the owner: "yes but filterable") |
| `page_c` | `page` (its page read), `list` (in the list only: no page in the dump, or its page failed), `link` (named by a link only: an address no entry of the list or the pages holds, once the older addresses are read as their entries; KYM's entries the list lacks), `text` (an origin of its own) |
| `url` | `https://knowyourmeme.com/memes/<id>` (none for an origin of its own) |
| `image` | `img/<KYM id>.<ext>`: with `--images`, only for an entry whose picture is there; without, `img/<id>.jpg` for every entry with a KYM id, unchecked |
| `kym` | KYM's number (text) |
| `year_n`, `views_n` | the page's, else the list's (a year 0 is none) |
| `status_c`, `origin`, `type` | the page's details: status (`confirmed` ...), the origin as the page writes it, the types' slugs (comma and space between; the list's `cat` where no page was read, or where the page has no Type line, which is said) |
| `tags` | the tags as text, ` \| ` between (the page's, else the list's), so the cell splits back: no tag in the list holds it (one holds a comma, ten a semicolon, three a bar without spaces), and one that does is named in the report; a tag a list entry names twice (13 entries) is kept once |
| `aka` | the names of the nodes merged into this one: a type's singular or plural (part 3: *Image Macro* in *Image Macros*' row; ` \| ` between); empty for every other node |
| `color` | one colour a kind, so a node without a picture is told apart |

On the list and the 50 pages: 29,631 nodes (meme 22,114, event 2,454, subculture 2,237, person 1,927, site 640, culture
230, type 17, origin 12; `page_c`: list 29,560, page 50, link 9, text 12; 62 named by a link only before the older
addresses were read as their entries; since part 3 Music and Sports are memes by default, the type rule alone gives 19
types and 22,112 memes); the 3 sample pictures found, each in both sizes.

**The type rule.** An entry that is no hub is a `type` when its name, in lower case with dashes for spaces, is one of
KYM's types (the list's `cat` values and the pages' `Type:` links) in its singular or plural (`image-macro` -> *Image
Macros*), with *internet* before it (*Internet Slang*), or *images*, *videos* or *sites* after its stem (*Reaction
Images*, *Shock Sites* for `shock-media`), or the entry *Memes* itself. By name, not by slug: *D.A.N.C.E.*
(`/memes/dance`, a song) and *character:* stay memes. On the list and the 50 pages it gives 19 (17 with part 3's default,
below; 20 before the older addresses: *Catchphrases*, `/memes/catchphrases`, is the culture `cultures/catchphrases`'s
older address, so a culture): Copypasta, Creepypasta, Emoticons, Exploitables, Flash Mob, Hashtag, Image Macros, Internet
Food, Internet Slang, Lip Dub, Memes, Music, Promotions, Reaction Images, Reaction Videos, Shock Sites, Snowclone,
Sports, Viral Videos (Music and Sports are KYM's topic pages, tagged `kymirl`). The parents of many series children were
the other way to decide: on the 50 pages the two largest, Viral Videos
(7 children) and Internet Slang (4), are types by the rule; the others there (Advice Animals, Bait-and-switch Media,
LOLcats, LOLspeak, One Take, Combo, Engrish, LOL ASCII) are families of memes, and a count alone would also take a meme
with many sub-entries (Pepe the Frog), so the report lists the largest parents for a look on the whole dump instead.
The rule takes KYM's own vocabulary, but some types are also entries with a page like any meme's (Lip Dub, read on the 50:
its own origin, status, 53,059 views and 4 sub-entries; Snowclone, Hashtag, Emoticons and Flash Mob are concepts as much
as categories). So the report gives each type's evidence for the owner to confirm the list: how many entries KYM types
with it (Lip Dub 61, Flash Mob 13, Snowclone 535, Image Macros 2,123), its series children on the pages read and the
sub-entries its page counts; `--not-types <id,id>` keeps the ones it names as memes, and `kind_c` lets the studio
show or hide them all. The owner's answer (part 3): two types whose names are one word's singular and plural are one
node, and the five topics (Anime, Music, Parody, Sports, Photoshops) are memes by default (`NOT_TYPES`; `--not-types
none` keeps every type the rule finds).

### The links (`edges.tsv`)

`source`, `target`, `weight`, `kind`, `dir` (`one`: source to target; `both`; `none`: no direction), `note`. Every kind in
one table, marked; the main kind is still being agreed with the owner, so nothing is left out or merged across kinds (a
pair can have a link of several kinds). The rows come kind by kind in the order below. Counts on the list and the 50 pages:

| Kind | What it says | Direction, weight | Note | On the 50 |
| --- | --- | --- | --- | --- |
| `mention` | the source's article names the target: a link in its text (*About*, *Origin*, *Spread*, the examples, its own headings), the site's boxes, references, search charts and video strips and the family lists never counted | source the page; weight 1, or one row of weight 2 and `dir` `both` where each page names the other | the headings it stands under (`About; Spread`; both sides for `both`, ` / ` between) | 587 (median 10 a page, 1 to 56; to sites 209, memes 104, cultures 99, subcultures 62, types 46, events 34, people 33; 590 before the older addresses, where three pages name one entry by two addresses); 211 links in the boxes and the parts the site adds left out; no pair names each other among 50 pages |
| `series` | *Part of a series on X*: the source is one of X's children (X a meme, a type or a hub: Viral Videos, Pokemon, YTMND, George W. Bush) | child to parent; 1 | | 35 children to 26 parents |
| `family` | the page's *Related Entries* (siblings: the parent's other children) and *Sub-entries* (its own children), each pair once, only where series does not already say it (a child's own page names this parent; two siblings' pages name the same parent) | siblings `none`, a sub-entry parent to child; 1 | `sibling` or `sub-entry` | 448 pairs (454 shown of the 2,622 the pages count: the lists are cut at 16), 20 already said by series, 428 new |
| `origin` | where the entry began: the floating bar's link; else the origin text matched by name to a hub (letters and digits compared, a part in brackets left out at the second try; sites first, then subcultures, cultures, people, events, the most viewed); else a hub of its own (kind `origin`); none for *Unknown*, *N/A*, *Various*, a year and the like | entry to origin; 1 | `link`, `name` or `own` | 43: 29 by link, 2 by name (*300 (film)* -> `subcultures/300`, *Slashdot* -> `sites/slashdot`), 12 of their own (*Star Fox 64*, *Gawker*, *Dragon Ball Z* ...), 7 none (*Unknown* 6, *2006* 1) |
| `tags` | the two entries' tags alike: each tag weighed by its rarity (idf, ln(entries / entries carrying it)), the cosine of the two weighted sets (every tag in the length, only tags on 2 or more entries in the overlap), each entry's 5 strongest at 0.15 or more, a pair kept from either side once at the higher score; over every entry (hub entries too) | `none`; the cosine (4 decimals) | the three rarest tags shared (` \| ` between) | 97,810 links over 26,104 of 29,610 entries (median 5, most 194; 3,506 share no tag): the main conversation's run exactly |
| `looks` | the pictures look alike: each picture's 5 nearest in an embeddings file (cosine), a pair once | `none`; the cosine | | none yet (no embeddings) |

The tag links are computed on the list's tags where no page was read; the pages' tags are the list's on all 50 pages.

**Tags that are usernames.** Some tags are the names of the accounts that tagged (a word of letters and digits, at times
with a dot; no account's name is written here or in the test). A tag on one entry makes no link (the two the brief named
are on one entry each); it only lengthens that entry's tag set a little. Three rules, measured by every run and applied
only with `--drop-tags` (none by default):

| Rule | Leaves out | On the list | Tag links without them |
| --- | --- | --- | --- |
| `shape` | one word with a letter and a digit that is no node's name | 3,268 tags (213 on 2 or more entries): covid-19, e3, tf2, 80s, 90s, 2chan, 8chan, 3d, ps4 ... | 99,009 (2,879 lost, 4,078 new, 5,162 entries' five changed): removes real topics |
| `users` | a user's address on the pages (`/users/<slug>`, or its dashes as spaces; KYM's `--N` endings kept) that is no node's name | 4 tags from the 72 users of 50 pages: dreamworks, talo, yatta and one account's name | 97,816 (19 lost, 25 new): too few users yet, and real words among them |
| `lonely` | a `shape` tag (no decade) on 2 or more entries of which 80 % of the pairs share no other tag: a name put on unrelated entries | 104 tags: accounts' names, each on 4 to 11 unrelated entries, but also 3d, mst3k, 2pac, blink-182, dota2 | 97,885 (213 lost, 288 new, 435 entries' five changed) |

Recommended: `lonely`, once the owner agrees (it removes the names that tie unrelated entries together, at a cost of 0.2 %
of the tag links and a few real names that tie unrelated entries as loosely); `users` measured again on the whole dump,
where every page's editors and commenters give the accounts; never `shape`.

### The pages against the list

On the 50 pages the pages and the list agree on every field compared (name, year, views, tags, types, address): the list
was made from these very pages by the same scraper (`kym_entries.py`: views from the header's view count, year from the
Year link, types from the `/types/` links, tags from the tags box). The pages are the source all the same: where they
differ the page's value is written and the report counts each field with examples; an entry whose address the list has
differently keeps the page's, and the list's is read as the same node. Two things only the pages have: the origin and the
status (the list has neither), and the series, family and mentions (its `links` are empty). `UserPageVisits` in the page's
data differs a little from the view count (1,587,325 against 1,586,792 for Rickroll): the view count is taken.

### The report

`report.txt` (and `report.json`): the pages found, read and failed (each with why) and the time a page; nodes by kind and
by source; the older addresses read as their entries (each way counted, with examples) and the memes named only by a link;
links by kind (and any from a node to itself: none), with each kind's numbers as in the tables above; the origins matched by name and of their own;
the three tag rules measured; the type rule, its list and each type's evidence; the top 20 hubs by links in (mention + series + origin: on the
50 pages YouTube 40, The Internet 31, 4chan 28, Urban Dictionary 18, YTMND 16, Catchphrases 15, Viral Videos 15, Image
Macros 14); the largest series parents; the entries without a picture (count, the first 20); the pages cut short (named),
left out as a second page of an entry, and files that look like a page, a picture or an embedding's key but match no
name; the pages against the list;
the tables read back as `NETK.tables` reads them (every link's ends found, no id twice). No layout: `NETK.tables` needs
none, `NETK.pack` seeds a stand-in scatter (and says so), `convert.mjs` makes a layout up to 50,000 nodes (the tables
of the list and the 50 pages are 29,631 nodes, and `convert.mjs --plan` takes them).

### The whole dump: what it will need

Measured on a stand-in on this machine (4 cloud cores, Node 22): the 50 pages copied to 29,610, each with an id, address
and the list's tags of its own, in memory. Pages parsed in 1.1 ms each (32 s), the tag links with the three rules measured
16 s, 77 to 81 s in all; at most 0.9 to 1.1 GB of memory (mostly V8's uncollected garbage of 150 KB page texts: 325 MB
kept after a collection, the tables' 739,000 links among it). Reading the real ZIP adds the inflate: 0.39 ms a page
(about 12 s). So about 1.5 to 2 minutes and about 1 GB on a laptop. Every kept text is copied once into a string of its own
(`own`): a piece cut from a page's text keeps the whole page alive in V8, which held 1.6 GB before the copy. The stand-in
gave about 352,000 mentions, 21,000 series and 25,000 origin links; the real counts will differ. With `--copy-images`,
about 2 GB of pictures written.

### Tests

`node tools/nets/memes/test.mjs <sample folder>` (about 20 s; the folder holds `nodesALL.json`, `html/` and optionally
`img/`; without it the test says so and passes): addresses (absolute, `:443`, percent escapes, an entry's own pages, lists,
no entry); Rickroll's page (id, address, name, series `bait-and-switch-media`, origin 4chan linked to `sites/4chan`,
status, year, views, types, 16 tags, the family kept apart with 16 of 23 related and its sub-entry, no family link counted
as a mention, the mentions under *Usage on 4chan*, 37 in all); the trending box (none of its entries a mention; a link put
into it left out while the same link in *About* is counted; the same for the news box); a link in the text under *Various
Examples* counted, one under *External References* and under its sub-heading left out; an anchor inside another (both
links); KYM's list pages (no mention, unless the list holds such an entry); a page cut short inside its article (read,
its header kept, said); four broken pages beside six good ones (not text, an error page, empty: failed and named in the
report; one cut short before its article: read with warnings, named); a second page of one entry (left out, said, the
first kept); a page without its Type line (the list's types kept, said); a list whose entries differ from their pages
(each field counted, the page's value written, an address the list has differently read as one node); every page with the
list (none cut short, none twice, NETK reads the tables with every link's ends found and no id twice, the columns' kinds,
the tables pack, every node kind and link kind present, the tags column split back, Rickroll's series and origin links,
no link to itself or a list page, no family link series already says, the type rule and its evidence, origins, the
examples' mentions and the auto-link on 45.html, hubs' names); two pages that name each other (one link of weight 2, dir
both); origins in Japanese and Russian and two texts with one slug (four hubs); picture names (either separator, the two
sizes, names that match nothing counted); the `--out` guard (the repository, the main checkout from a worktree, a link
into it; `writeOut` refuses); a wrong `--drop-tags` refused before any page is read; six pages from a ZIP of deflated
entries made in memory give the same tables as from the folder; the tag links (97,810 over 26,104, median 5) and the
three rules measured, none applied; the looks reader (keys, the text read a line at a time). On the 50 pages of 7
December 2026 it also checks their counts (mentions 587, series 35, family 448 and 428, origin 43, the node kinds, the
older addresses, no link from a node to itself).

### Part 2: the whole dump (7 December 2026)

(The numbers in this part are part 2's run. Part 3's run, below, changed only what the type decision touches: 6 nodes
and 22 links fewer, 19 types, 5 more memes.)

**What came.** `rawHtml.zip` (15,572 pages, 1,984 MB of text), `images.zip` (15,571 full pictures), `imagesSmall.zip`
(29,612 pictures of 200 x 200; three of them, 38909 to 38911, of no entry in the list), each with a Mac's `__MACOSX`
entries (skipped); and the pages of the 7 most viewed entries, which the scrape lacks, fetched from KYM that day with their
full pictures (Slender Man, Navy Seal Copypasta, Doge, Lenny Face, Forever Alone, Zerg Rush, Trollface). The commands, in
order: `tools/nets/memes/README.md`. The build on this machine: 220 to 261 s (the looks links 160 to 192 s of it), at most
850 MB.

**Today's markup** (`page.mjs` reads both). KYM's pages of December 2026 differ from the scrape's: attributes in single
quotes as well as double; the details (status, year, origin, type) also in a `<dl>` in the article's left `<aside>`; the
trending box in a sidebar (`id='top-entries-sidebar'`) outside the article; the family in `<div class="related_memes">`
with *N total*; the tags in `<dl id="entry_tags">`, of which only the *Tags* part is taken (the *Additional References*
beside it are no tags); the canonical address under `/sensitive/memes/` for some entries (read as `/memes/`). The entry's
article is found by its id (`<article ... id="entry_<id>">`), not by the first `entry` class (a news feed's articles carry
it too), and a title that starts with a number (*420 Blaze It*, *404*) makes no error page while that article is there
(16 of the scrape's pages failed so before). A year of three digits counts (*Mona Lisa*, 1503).

**Later pages** (`build.mjs --later <folder | ZIP>`, any number): pages fetched after the scrape. An entry's later page is
read in place of the scrape's (that one left out and named in the report as replaced); a later page that fails leaves the
scrape's to be read. Their pictures come first among the `--images`, so they win too. In this run none of the 7 had a
scrape page: 15,579 pages read (15,572 and 7), none failed, 1.83 ms a page.

**The pictures copied** (`--copy-images`): the large one where both are given, but the small one where the large one is
a JPEG no browser draws whole (`jpegTrouble`: cut short, no end marker after its first scan's start, searched from the
file's end, so bytes after a whole picture's end marker do no harm; or over the converter's 50 megapixels): 3 of 15,578
(two cut short, one of 11,123 x 6,257), said in the report. Chromium's `createImageBitmap` refuses a JPEG cut short
whether it is progressive or baseline (tried in headless Chromium on both, made with Pillow, 7 December 2026), so the
rule holds for both; it draws a whole JPEG with bytes after its end. 29,609 entries have a picture (15,578 large); one
has none (33819).

**The two sets** (`set_c`). `main`: every entry whose page was read and every hub, type or origin a main page links to
(mention, series, origin, family), 22,442; `extra`: the list's memes without a page (10,446, even where a main page names
one: 2,172 are named) and the list's hubs no main page names (2,085), 12,531. The studio shows the extra set as a layer of
its own, off by default (the brief: "the entries the scraper never fetched a page for go on a switchable layer").

| Kind | main | extra | all |
| --- | --- | --- | --- |
| meme | 12,372 | 10,446 | 22,818 |
| origin (of its own) | 4,200 | 0 | 4,200 |
| event | 1,874 | 676 | 2,550 |
| subculture | 1,874 | 531 | 2,405 |
| person | 1,318 | 674 | 1,992 |
| site | 564 | 164 | 728 |
| culture | 211 | 39 | 250 |
| type | 29 | 1 | 30 |
| all | 22,442 | 12,531 | 34,973 |

By source (`page_c`): page 15,579, list 14,031, link 1,163, text 4,200. The main memes count 712 named only by a link
(`page_c` `link`: KYM's entries neither the list nor the pages hold; no picture, fingerprint, tags, year or views, so in
`looks`, `tags` and `time` each sits at the middle of its links). Before the older addresses were read as their entries
(above, "Reading a page") there were 3,740 such memes, and 38,240 nodes: 3,267 addresses now name an entry (144 a list
entry's other spelling, 2,862 a meme's address to a hub, 27 a title's other `--N`, 234 a hub's to the one hub entry of
another kind or spelling), so *Twitter* is one node, not `twitter` beside `sites/twitter`. What stays: addresses that fit
no entry or several (1,163 link-only nodes in all: 712 memes, 11 types, 440 hubs), and 96 link-only nodes whose name another node also
has (11 memes, such as *Avengers* beside the origin of its own of that text; 85 hubs, such as `sites/discord` beside the
entry `sites/discord--2`, or `sites/me-irl` beside the meme `me-irl`), which the rules above leave apart on purpose (no
match by name alone, and no hub read as a meme).

**The links**, 397,382 (418,814 before the older addresses; no link from a node to itself):

| Kind | Count | On the whole dump |
| --- | --- | --- |
| `mention` | 132,259 | 4,027 pairs that name each other (one link of weight 2); 8 a page (median), at most 97; to sites 48,705, memes 24,765, subcultures 19,215, cultures 16,584, types 11,611, people 7,976, events 3,403; 62,719 links in the site's boxes and the parts it adds left out |
| `looks` | 130,992 | each picture's 5 nearest by its fingerprint (below), a pair once |
| `tags` | 97,886 | over 26,105 of 29,610 entries (median 5, most 194); the `lonely` rule applied (100 tags) |
| `family` | 11,659 | of 85,935 pairs the pages list (116,384 shown of the 448,308 they count), 74,276 already said by series (more than before the older addresses: a child's parent and its sibling's are now one node) |
| `origin` | 13,922 | 6,779 by the page's link, 2,146 by name, 4,997 to 4,200 origins of their own; 1,636 none (*Unknown* 1,592); 21 hubs whose origin names the hub itself (*Omegle*'s "Omegle") make none (18 such links before) |
| `series` | 10,664 | children to 2,479 parents (the most: Internet Slang 216, Donald Trump 144, TikTok 138, Advice Animals 114) |

**The top hubs** (links in: mention + series + origin): Twitter 7,808; YouTube 7,166; Reddit 6,073; Facebook 3,969; Memes
(a type) 3,796; Tumblr 3,732; The Internet (a culture) 3,368; 4chan 3,130; Image Macros (a type) 2,345; Instagram 2,257;
Photoshop (the site) 1,509; Gaming 1,338; Anime / Manga 1,267; Urban Dictionary 1,237; BuzzFeed 1,198; Hashtag 1,187;
Catchphrases (a culture) 1,082; DeviantArt 1,080; Reaction Images 1,075; GIF 1,014.

**The types** (part 2's), 30 by the rule, for the owner to confirm (each one's evidence is in the report): the rule takes
a type's singular and plural, and for six types both spellings are nodes (Emoticon, Exploitable, Hashtag, Image Macro,
Snowclone, Viral Video): the list holds one of each pair as an entry, the other is an address no entry has that pages
still link to (`page_c` link), two nodes of one type, of which mostly only one has series children; Catchphrase and
Photoshops are types beside the culture *Catchphrases* and the site *Photoshop*, and some are KYM's types that are also
topics (Anime, Parody, Music, Sports). Five of the 35 before the older addresses were hubs' older addresses
(Catchphrases, Conspiracy Theories, Fan Art, Photoshop, Webcomics) and are now those hubs. The ones with many children:
Internet Slang 216, Viral Videos 88, Reaction Images 73, Exploitables 55, Copypasta 54, Snowclone 50, Creepypasta 46.
`--not-types` keeps any of them a meme. The owner's answer: part 3, below.

**Tags that are usernames**, on the whole dump: the `users` rule (4,418 accounts seen on the pages) would take 159 tags,
mostly real words (*hat*, *milk*, *retro*, *tesla*): never to be applied; `lonely` takes 100 (accounts' names and a few
real names that tie unrelated entries: 3d, mst3k, 2pac, blink-182), applied in this run (`--drop-tags lonely`).

**The pages against the list**: views differ on 389 entries (the 7 fetched that day among them: Trollface 11,056,445 in
the list, 11,773,716 on its page), tags on 8, types on 1 (Doge); the page's value is written.

### The fingerprints (`embed.py embed`)

CLIP ViT-B/32 (`openai/clip-vit-base-patch32` at revision `3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268`, the one this run
used, pinned in `embed.py`; open weights from Hugging Face, about 600 MB), its image tower's 512 numbers made length 1, run
on the CPU through PyTorch in a virtual environment outside the repository (`README.md`, "Setup (once)"; the versions
tried in `requirements.txt`, PyTorch 2.15.0 for the CPU beside it). The width is the model's own (`projection_dim`), and
`<base>.model.txt` beside the rows records the model, its revision and the width: a resumed run with another model or
revision stops before it writes, so a file never mixes two models' rows. Another version of PyTorch, transformers or
umap-learn may give other numbers: the "same bytes" below hold for these versions. Each entry's small picture (200 x 200): it exists for all 29,612 (the full one for 15,578), so the main and the
extra sets are measured alike; it is KYM's crop of the full picture's middle square (measured on a few: against the full
picture's middle square scaled down, a difference of 8 to 41 of 255 (root mean square); against the whole picture squashed,
42 to 113), and CLIP's input is the middle 224 x 224 square anyway, so the full picture adds only the time to decode it.
CLIP's own preparation (the shorter side to 224, bicubic; the middle square; its mean and spread) is written out in numpy,
so no version of the image processor changes it. 29,612 pictures in about 1,242 s (four runs of at most 560 s, resumable),
40 to 44 ms a picture on 2 threads in batches of 32, the model loaded in 1 to 4 s; one small picture cut short (6708) read as
far as it goes. The file: 29,612 x 512 float32 (60.6 MB) and the ids.

**The looks links** (`looks.mjs`): each picture's 5 nearest by cosine, brute force (29,612 x 29,612 x 512, 4.5e11
multiply-adds): 642 s a row at a time, 323 s four rows at a time (each vector read once for four), 192 s on two worker
threads (`nearestThreads`; the same answer as one row at a time, checked).

### The layouts (`layouts.mjs`)

Five, each written as wwiznet's columns (`x y z`, the default; `x_<name> y_<name> z_<name>`), each computed from the main
set only, with the extra set then placed into it without moving the main set:

| Layout | Made from | How | The extra set placed by | Time |
| --- | --- | --- | --- | --- |
| `looks` (the default) | the main set's 17,078 fingerprints | UMAP in 3D (umap-learn: cosine, 15 neighbours, min_dist 0.25, seed 1) | its 5 nearest main pictures (`embed.py near`), else its 5 nearest main tag sets | 28 s (UMAP 13.1 s; the extra set's nearest 14.0 s) |
| `net` | the network people wrote (mention, series, origin) among the main set | the converter's own layout (`netconv.js`: multilevel, force-directed, Barnes-Hut, seeded) on its largest connected part: 21,683 of 22,442 nodes, 155,380 links | its links from main pages, its 5 nearest pictures and its 5 nearest tag sets together | 13 s (the force layout 12.2 s) |
| `net_memes` | the same without the hubs (site, culture, subculture, event, person, origin): memes and types | the same: 10,244 of 12,401 nodes, 29,173 links; each hub then at the middle of the memes it links with | as `net` | 5 s |
| `tags` | the main entries' tag vectors (idf as the tag links' weights, the dropped rule's tags left out): 16,666 rows with a tag on 2 or more entries, 60,232 tags | UMAP in 3D, cosine on the sparse rows | its 5 nearest main tag sets (the tag links' cosine), else its 5 nearest pictures | 23 s (UMAP 21.8 s) |
| `time` | each entry's year, KYM id, views and origin | no learning (below) | its own year, id, views and origin | 0.05 s |

A main node a map has no place for (a hub without a picture in `looks`, an entry with no shared tag in `tags`, a node
outside the largest part in `net`, a hub without a year in `time`) goes to the weighted middle of its placed neighbours by
the network's links, round after round (at most 20), then by any kind of link; the few left over to a small cloud beside
the box. Every placed node is spread round its spot in a ball of a quarter of its neighbours' mean distance (at least 0.2 %
of the box), seeded by its row.

**The box.** NETD fits each layout's whole box, so a few far nodes would leave the body small in it (before this, `net`'s
median node sat at 4.2 of a box 40 long, 0.4 of `looks`'). In the four maps (not `time`, whose axes are years, views and
lanes) the far nodes are first pulled in (`scaled()`): past R, the main set's 95th-percentile distance from its middle (the
median on each axis), a node at r goes to R (1 + ln(r / R) / 4), its direction and order kept (twice R lands at 1.17 R,
ten times at 1.58 R). Each layout is then centred and scaled so its box's longest side is 40 units (the converter's own
layout of this network is about that size: its nodes' mean distance from the middle 10). Last, no two nodes are left
nearer than 0.08 units (`SEP`, 0.002 of the box, a third of the smallest node NETD draws, so two nodes that near still
show as two; `separate()`): the main set first, among itself, then the extra set, a node too near moved away from its
nearest along their line, else to the first free spot round its place (seeded); nodes moved: `looks` 3,410, `net` 585,
`net_memes` 2,200, `tags` 4,179, `time` 13,109 (its entries of one year, lane and views lie close), each by at most a few
times 0.08. Before, 2 pairs in `time` lay under 0.002 apart and 54 under 0.01 (17 in `looks`, 73 in `net_memes`); now
none under 0.08.

**The time layout.** Across, a unit a year from 1990 to the last year (1990 at 0; the last year 2022 at 32), each year's
entries spread over 0.9 of its unit by KYM id (KYM's ids grow as entries are added, so a year reads from its first entries
to its last); the years before 1990 (787 main entries: memes about paintings, history and old films) squeezed into 3 units
before, in year order; the memes and types of unknown or impossible years (none, 0, after the last year: 609 main entries)
in a block of 4 units before that, 1.5 apart. The last year (`lastYearOf`): counted up from the main entries' median year,
the last before two years without one after which at most one in a thousand comes; here 2022, so one entry of 2025 (KYM
numbered it in 2011: a typing error) is an impossible year and no longer stretches the axis over three empty years. A hub
entry without a year (a site, a person: 303 before, in the unknown block among the memes) goes to the middle of its linked
entries, as a hub without a page does. An extra entry goes into the gap at its id's place among the main entries of its
year, the extra entries of one gap spread evenly across it, so none shares another's place. Up,
log10(1 + views) x 1.6. In depth, 1.6 apart, a lane for each of the 12 origins the most main entries began at, in the order
of their median year: YTMND (83, 2005), Niconico (117, 2009), 4chan (731, 2010), DeviantArt (89, 2010), YouTube (1,414,
2012), Tumblr (564, 2014), Vine (111, 2014), Reddit (763, 2016), Facebook (372, 2016), Twitter (1,527, 2017), Instagram
(281, 2018), TikTok (201, 2020); then every other origin in one lane behind. A node without a KYM id (a hub known only by a
link, an origin of its own) goes to the middle of its linked entries.

**How they spread** (each main node's distance from the main set's middle, of a box 40 long; median, 90th and 99th
percentile, most): `looks` 11.8, 18.0, 20.7, 22.2; `net` 6.7, 16.6, 19.0, 21.1; `net_memes` 6.7, 14.6, 18.3, 21.2; `tags`
13.2, 18.4, 20.0, 20.7; `time` 8.0, 16.4, 26.7, 30.5. Before the pull-in `net` and `net_memes` had a median of 4.2 (0.4 of
`looks`' 10.6); now 0.57 of `looks`': the rest is the network's own dense core of hubs and their memes, not outliers. Before
`net` was made on the largest part alone, its unlinked nodes drifted to the box's edge and the network sat in the middle at
a median of 0.46.

**Colour and size.** `color` by the year: deep blue (1990 and before) through pale blue and pale yellow to orange and dark
red (2026); grey for none or an impossible year. The size column `views_log_n` (log10(1 + views), 3 decimals), named in
`config.json`'s preset.

All five from nothing in 70 s (this machine; UMAP runs on one thread with its seed), the tables and the fingerprints
read in about 1 s. Made twice from nothing, they come out the same, byte for byte (every layout and work file, the times in
`layouts.json` aside, and `nodes.tsv`).

### The pack

`tools/nets/convert.mjs <set> --out <pack> --workers 2 --cache <dir> --seconds 540` (README, step 4): 34,973 nodes, 397,382
links, 29,609 pictures: 709.7 MB in all:
`net.bin` 25.4 MB (the nodes' columns, `kind_c` and `set_c` among them, the five layouts, the links' ends and weights: every
link kind in it, but not which kind each is), `pages/` 15 picture pages of 64 px thumbnails (4096 x 2048, 2,048 a page,
KTX2; 1.0 to 2.1 MB each, 28.2 MB), `big/` 3 bundles of the 512 px pictures (268,419,854, 268,431,958 and 76,320,204
bytes: 255.98, 255.99 and 72.78 MiB, 613.2 MB; each under the 256 MiB limit, 268,435,456 bytes, which the first two fill
to within 16 KB: the converter fills a bundle up to the limit, so more pictures make a fourth), and the tables beside them
(42.8 MB). 64 px thumbnails because the set has 29,609 pictures, 391 under `NETK.SHARP` (30,000 pictures, "The bundles"
above): 392 more pictures and the pack would take 32 px thumbnails (8,192 a page: 4 pages). Made from nothing in
289.7 s on 2 workers (the set of 35,361 nodes before the older addresses; the pictures read and drawn at both sizes 289.3
s, the pages encoded meanwhile, 467.0 s of the encoders' time, the pack 0.3 s); made again after the tables changed in
235.5 s (every picture from the cache, the 15 pages encoded again: the nodes' order, and so the pages, changed), and after
3 pictures changed in 97.6 s (12 pages from the cache). The cache (`--cache`, 1.2 GB) keys a picture by its bytes, the
options and the conversion code's text (`NETC`), and a page by its pixels and the encoder's files, so a picture changed under its own
name (or in a ZIP) is read again and a newer encoder makes its pages again; a file is written under a name of its own
and renamed into place. `convert.mjs` refuses an `--out` or `--cache` inside the repository when the dataset lies outside
it (the guard of `build.mjs`). The thumbnails and the 512 px pictures come from the full picture where there is one, else
the small one; every one of the 29,609 is read (the three full ones no browser draws whole gave way to their small ones,
above). Colour by the year and size by `views_log_n`, as the set says. The pack loads back (`NETK.load` with its
fingerprint checked): 34,973 nodes, 397,382 links, five layouts, 29,609 pictures in the bundles, no warning. How it
reaches the relay: `README.md`, "To the relay".

### Tests (part 2)

`node tools/nets/memes/test.mjs <sample folder> [<today's pages>]` (119 checks, about 25 s): besides part 1's, today's markup on a page
made in the test (single quotes, the details in the aside, the tags' list without its references, *N total*, the sidebar's
trending box left out, a title that starts with a number, an address under `/sensitive/`), an error page of today's
(*404*), Rickroll's page with single quotes read the same, a later page read in place of the scrape's and a failing one
leaving it, `set_c` (main and extra by the rule), `jpegTrouble` (JPEG headers made in the test: a progressive and a
baseline one cut short, the baseline one with an EXIF thumbnail whose own end marker is not taken for the picture's, both
refused; the same whole, and one with 9 KB after its end marker, kept; one that ends before its scan refused; over 50
megapixels refused) and the small picture copied in place of a
large one cut short or too large, older addresses on made-up pages (a hub's address before its folder, an apostrophe's
other slug, a title's other `--N`, a hub under another kind, a meme's address that fits two hubs: each read as its entry,
one mention for two addresses of one entry), a hub whose origin names itself (no link, said), no link from a node to itself
on the 50 pages, and the layouts' parts on made-up nodes (a box scaled to 40 and centred, the far nodes pulled in past the
95th percentile with their order kept, no two nodes nearer than `SEP` after `separate()` while the main set's places do not
hang on the extra set's, the year's colour, the timeline's order within a year, its last year before a gap (a lone 2025
left out), its old and unknown blocks with no hub entry among them, extra entries of one gap on places of their own, views
and lanes, the extra set placed by its nearest without moving the main set, a node with nothing beside the box), and the
five layouts run end to end on a set of a few nodes (no UMAP, no extra pictures: the steps skipped, the set written) and
again into the same folder (every file replaced or kept as the count says, nothing stale); with today's pages given, each one read and checked against the list (name, year, views, types,
status, origin, series, mentions, family, the list's tags) and its sidebar never counted. The run's own checks: the
tables read back by NETK (every link's ends found, no id twice), the layouts' columns read by the converter (`layout
given: default, net, net_memes, tags, time`), the layouts made twice to the same bytes, the pack loaded back with its
fingerprint checked, and the pack drawn by `tools/nets/view.html` in headless Chromium (every page read, no error) for
seven pictures of the five layouts. The conversion's cache is in `tools/nets/test-convert.mjs` (48 checks with
`--no-browser`): the 600-node dataset converted with `--cache` stopped at once by `--seconds` (said), then from nothing,
from half the cache and from all of it, each the same files as one plain run, byte for byte, the cache's answers counted;
a picture changed under its own name read again; `--cache` inside the repository refused for a dataset outside it,
nothing made there.

### Part 3: the owner's type decision (7 December 2026)

On part 2's 30 types (the report's evidence, above) the owner decided: "Merge, and topics are not types".

**A type's singular and plural are one node** (`build.mjs`, step 5b; `pluralGroups`, `mergeRows`). A general rule, not a
list: two type nodes whose names, in lower case with dashes for spaces, are one word's singular and plural (an *s*, an
*es*, or *y* to *ies* at the end) are one group. In each group one id is kept: the entry (its page read, else in the
list), else the one with more links in (mention + series + origin; a link both ways counts at both ends), else the first
id. Every link of the others is moved onto it: each end renamed; a link that then joins the node to itself left out;
links of one kind between the same two nodes, one of them moved, made one as step 5 makes them, so a weight means what it
did before the merge: a mention one a pair, weight 1 a way (a page that names both spellings gives one mention of weight
1, its headings once, as one entry's two addresses do; a mention each way gives `both`, weight 2, so weight 2 still means
two pages that name each other), a series or origin link one a way (weight 1), a family link one a pair (a sub-entry before
a sibling), a tag or looks link one a pair with the weights added (two entries' measures), each note kept once (a tag
link's tags split and joined again); a family link the merge puts beside a series link that says it is left out, as
before. The other's name goes into the kept row's `aka` column, and the report lists each merge with its links in and why.
An entry merged into another keeps no row: its KYM id, picture, views and year are not in the tables (its links are
moved, its name is in `aka`); the report names each such entry with its KYM id (on the whole dump none: each of the six
merged is an address only). On the whole dump all six pairs
are an entry whose page was read beside an address no entry has (an older or other spelling that the pages still link
to and KYM still answers): the entry is KYM's own address for the type and has the more links in, so both ways of
choosing agree.

| Kept (its page read) | Merged into it (an address only) | Links in, kept / merged |
| --- | --- | --- |
| Image Macros (`image-macros`) | Image Macro (`image-macro`) | 2,349 / 65 |
| Hashtag (`hashtag`) | Hashtags (`hashtags`) | 1,188 / 6 |
| Exploitables (`exploitables`) | Exploitable (`exploitable`) | 977 / 48 |
| Viral Videos (`viral-videos`) | Viral Video (`viral-video`) | 643 / 1 |
| Snowclone (`snowclone`) | Snowclones (`snowclones`) | 526 / 34 |
| Emoticons (`emoticons`) | Emoticon (`emoticon`) | 97 / 1 |

155 links moved (all mentions), 22 of them folded into a page's mention of the kept node (one mention of weight 1, one way,
where a page named both spellings: no one-way mention has weight 2), none to itself, no family link left out.

**Topics are not types.** Anime, Music, Parody, Sports and Photoshops (ids `anime`, `music`, `parody`, `sports`,
`photoshops`, as part 2's report gave them) are ordinary entries (`kind_c` meme): `NOT_TYPES` is `--not-types`' default,
so the README's whole run keeps the owner's decision with no flag; `--not-types <id,id>` names others in its place,
`--not-types none` keeps every type the rule finds, and the report says which ids were kept as memes, whether by default,
and any id named that the rule did not make a type. Music and Sports are list entries without a page: as memes they go to
the extra set by the sets' rule (a list meme without a page is extra even where a main page names it); Anime, Parody and
Photoshops are addresses only, so main.

**The 19 types**: Catchphrase, Conspiracy Theory, Copypasta, Creepypasta, Emoticons, Exploitables, Flash Mob, Hashtag,
Image Macros, Internet Food, Internet Slang, Lip Dub, Memes, Promotions, Reaction Images, Reaction Videos, Shock Sites,
Snowclone, Viral Videos (18 main; Internet Food, a list entry no main page names, extra).

**The run** (the README's steps 2 to 4 again; the fingerprints unchanged): the tables 219 s (at most 823 MB), the layouts
70 s, the pack 230 s (every picture from part 2's cache, the 15 pages encoded again: the nodes' order changed). Run again
after the review's fix (22 mentions' weights 2 to 1): the tables 224 s (at most 838 MB), the layouts 75 s (each layout the
same bytes), the pack 7 s (every picture and page from the cache; only `net.bin` and `edges.tsv` changed).

| Kind | main | extra | all |
| --- | --- | --- | --- |
| meme | 12,375 | 10,448 | 22,823 |
| origin (of its own) | 4,200 | 0 | 4,200 |
| event | 1,874 | 676 | 2,550 |
| subculture | 1,874 | 531 | 2,405 |
| person | 1,318 | 674 | 1,992 |
| site | 564 | 164 | 728 |
| culture | 211 | 39 | 250 |
| type | 18 | 1 | 19 |
| all | 22,434 | 12,533 | 34,967 |

By source (`page_c`): page 15,579, list 14,031, link 1,157, text 4,200. The links, 397,360: mention 132,237 (to types
11,565, memes 24,789), looks 130,992, tags 97,886, origin 13,922, family 11,659, series 10,664; none from a node to itself.
The top hubs as in part 2 but Image Macros 2,401 and Hashtag 1,188. The layouts: `looks` UMAP of the main set's 17,076
fingerprints; `net` 21,675 of 22,434 nodes and 155,337 links; `net_memes` 10,232 of 12,393 nodes and 29,137 links; `tags`
16,664 rows. The pack: 709.9 MB (`net.bin` 25.6 MB, the `aka` column in it; 15 pages, 28.2 MB; 3 bundles of 268,431,595,
268,428,729 and 76,311,692 bytes, 255.996, 255.994 and 72.777 MiB, each under 268,435,456; the tables 42.9 MB), read back
with its fingerprint checked: 34,967 nodes, 397,360 links, five layouts, 29,609 pictures in the bundles, no warning; its
seven pictures through `view.html` in headless Chromium as part 2's (every page read, no error).

Tests: `test.mjs` 131 checks (part 2's, the 50 pages' counts now with 17 types and 22,114 memes, as Music and Sports are
memes by default; and part 3's: `pluralGroups` on made-up names, `mergeRows` on made-up links of every kind, and made-up
pages where a type's entry and an address of its singular are merged, two addresses only merged by their links in, a page
naming both spellings one mention of weight 1, two pages naming each other one of weight 2, no link twice, none to itself,
`aka`, the report's lines, a list entry merged into another named with its KYM id, the topics memes by default and types
with `notTypes: []`, the `--not-types` values); `test-convert.mjs --no-browser` 48.

## Untested

Since the lists below were written (7 and 8 December 2026) headsets have measured much of them: the studio's Data network and the meme set
on the bench Quest 3 (`docs/headset-runs-2026-12-07.md` parts 2, 14, 16, 18), the look's rows (NA: 8.33 to 8.34 ms for every rung
but link brightness x8, `docs/headset-runs-2026-12-08.md` part 25), the shared viewer (V1, V2: parts 26, 28, 31, 40, 44) and the
spheres (V3: part 41). What stays unsettled is what each list below still names that those parts did not show; read a list as
of when it was written, and the headset-runs pages for what was measured since.

Everything only a headset shows: frame time with 100,000 picture points and 20,000 additive links (the bench's job, N2's
plan), the Quest's largest point and its formats (ETC2 expected), 73 MB of pages in its memory, the page uploads (one a
frame, 5.6 MB each), how 32 px thumbnails look from 2 m and nearer, the shimmer of nodes under 8 px, points vanishing at the
view's edge close up, the hover and the selection in a headset's hands, the hitch of building a layout's pick grid when
it is chosen (24 to 36 ms here). A lost graphics context (the pictures then draw black). Chips with only ASTC or only
BC1 (the transcoding to both is tested, the drawing only on ETC2). Safari and Firefox.

The look (NA): the frame time of 20,000 bands at 2 to 6 px (their fill near the eye), of nodes and pictures at ×4 (each
point capped at the chip's largest), how the bands and the brightness read in a headset, the hitch of making the bands
the first time (the bench's `flip` `thick` in `bench/plans/memes.json`).

The conversion (N3), tested only on this machine in headless Chromium and Node: a real laptop's Chrome or Edge (the
memory of two encoders at about 690 MB each beside the picture workers, a tab kept in the background), a real
25,000-picture folder end to end (its time, its uploads, a dropped folder of 25,000 files read through the browser's
entries), real JPEG, WebP and HEIC pictures (HEIC is counted as unreadable where the browser cannot decode it), large
EXIF-turned photographs, a ZIP over 4 GB (only ZIP64's fields and the count past 65,535 are tested), the ZIP download of a
large set (every file a Blob the browser keeps), an upload to R2 (the test relay's store is never touched by tests), a
set converted again while a headset shows it (a headset that read the old pack before the pack without pictures came may
still fetch a new page against it), two people converting the same name at once, the retry after a lost connection
(only the code path; no test drops one), a worker stopped mid-picture, and the meme set on the headset
(`bench/plans/memes.json`).

The meme set (parts 1 and 2), made and tested only on this machine (4 cloud cores, Node 22, Python 3.13 on the CPU,
headless Chromium with software graphics): the set on a headset (its frame time with 34,973 picture points and 20,000
links, 15 pages and 613 MB of bundles in its memory, gliding between the five layouts, the extra layer), the set on the
relay (710 MB, not sent from here: the password is the owner's), the way there from a cloud session (`push.mjs` through
the session's proxy with the password as its network secret, `NODE_USE_ENV_PROXY=1`: never run; a 268 MB upload through
the proxy may meet a size or time limit, so `push.mjs --dry` first), the studio's Upload pane converting this set on a
laptop (the same conversion, run here in Node only), the time and memory on a laptop, and how the five maps read in 3D
(seen here only in seven pictures). *Since then:* the set's frame time with 34,973 picture points and 20,000 links, its loading and its glides between the layouts were measured on the Quest 3 (`docs/headset-runs-2026-12-07.md` part 14, job not kept there, 84 to 97 % GPU before step 17; part 16, job `20261207-150612-oqpk`; part 18, job `20261207-162117-bqb4`); the relay copy, the push from a cloud session, the laptop conversion and how the five maps read in 3D are still as said. The dropped tags wait for the owner (the type list is decided: part 3).

V3 (9 December 2026), only a headset shows: the frame time of 2,000 spheres at 80 triangles (160,000 triangles in one
draw) fixed, near and at x4 (their fill: a sphere is never capped as a point is), a glide of 2,000 spheres, how the lit
spheres and the dithered fade read in 3D, the pick on spheres in a headset's hands (`bench/plans/netballs.json`: run since on q3x
for 2,000 spheres, 8.33 to 8.37 ms, part 41 of the headset runs; the glide's and the lit spheres' look in 3D, and the
larger `nodeBalls` packs, stay unseen). A 10,000-node `netGen` network made in a headset's load steps (16 ms slices here; the template makes
300).

Step 17, only a headset shows: the frame time with the sharp pictures (32 resident at 256 px, one upload a frame), the
names and the ribbons on top of 34,967 picture points (the budget's 23 draws an eye, a guess); whether 32 sharp pictures
are enough near you and 256 px sharp enough; the eye's projection (read from the eye since step 17's follow-up; `DN_XR_P11`
0.835 until then) choosing the right nodes at the view's edge; the 1.5 s glides between the five layouts and to `net_memes` with the hubs off; how the names (1.2 cm up to 0.35 m)
and the time layout's years, lanes and legend read in 3D; the selected node's ribbons in a headset's eyes. Every one of
these is in `bench/plans/memes.json` (not run from here: no bench command in this step). *Since then run on the bench Quest 3:* the sharp pictures, names, ribbons, glides and the near views in `docs/headset-runs-2026-12-07.md` part 16 (job `20261207-150612-oqpk`, v314: 8.33 ms in most stretches, GPU 55 to 80 %, left: single long frames at a few switches and one 117 ms frame on the first walk with sharp pictures) and part 18 (job `20261207-162117-bqb4`, v319: the walk's 117 ms and the tags and time layouts' long frames gone, ribbons near the eye 19.6 ms and flips of 16 to 21 ms left); the eye's projection read on the Quest, 0.835. Still unseen: whether 32 sharp pictures at 256 px are enough, how the names and the time layout read in 3D.
