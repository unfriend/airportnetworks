# Networks as data: NETK, DRAW, NETD and tools/nets/ (slice N1)

The shared network parts and their tools (the owner, 6 December 2026: "for the rest i say just go"; "30k images enough for
now, but can be more points in some cases up to 100k"; "3 in and out is perfectly fine / we only need this in specific
places and i will let you know where and when"). The plan and its decisions: `docs/details-to-agree-2026-12-06.md`, "2,
3 and 4. Networks in the studio, wwiznet in and out, 100,000 pictures" and "DRAW"; `docs/seven-questions-2026-12-06.md`,
points 2 and 3. Slice N1 built the parts and the tools; slice N2 (December 2026) gave the studio its *Data network* item,
its card and its room state (below, "In the studio"; `docs/agents/studio.md`, "Data networks"); slice N3 (December 2026)
the laptop's converter and the Upload pane's row (below, "The conversion (slice N3)"); wwiznet out where the owner names it
N4. No story takes the parts yet.

## The parts

All three are parts of `tools/engine/` (`//#part`), so `engine.js` carries them (`node tools/engine/pack.mjs`) and a story
or the studio takes them with a `//#use` line; the studio takes them through `tools/studio/taken.txt` (`e1_head NETK`,
`e2_scene DRAW`, `e2_scene NETD`, slice N2), no story yet. They go into existing parts files, so the engine's `API` does
not change.

| Part | File | Holds | Why there |
| --- | --- | --- | --- |
| `NETK` | `tools/engine/e1_head.js`, after the kit | wwiznet's tables read and written, the pack, the graph maths, the storage limits, the pick grid | no three.js and no page: the Node tools (`tools/nets/netk.mjs`) run the very text of the part |
| `DRAW` | `tools/engine/e2_scene.js`, after `MOLS` | the drawing budget: points, pictures, links, a selection's links, draws an eye | with the drawing parts; plain numbers, for any story |
| `NETD` | `tools/engine/e2_scene.js`, after `DRAW` | a pack drawn: pictures, discs or glow, links, a selection, hover, picking, layouts gliding | with the drawing parts (`MOLS` beside it); reads story globals only with `typeof` (`GL`, `DRAW`), so the studio can take it |

A story that takes `NETD` takes `NETK` (e1_head) and `DRAW` (e2_scene) with it. `NETD` throws nothing at load; it reads
`GL.renderer` only when no `o.renderer` is given.

### NETK

`NETK.LIMITS` `{ nets: 4, nodes: 100000, links: 1000000, layouts: 8 }` (below, "The limits"); `NETK.NONE` (0xffffffff: no
picture). Tables: `tsv(text, edges)`, `tables(files, o)`, `write(T)`, `layouts(T, o)`, `f32(v)`. The graph (any `{ n, ro, rn,
re }`, a loaded pack among them): `csr(n, e, m)`, `degree(G, i)`, `bfs(G, s, { max, par })`, `path(G, a, b)`,
`components(G)`, `order(w, m)`, `keep(w, k, idx, m)` (links kept within a budget, for any story: the k strongest without
sorting them all), `strongest(G, i, k, w)` (a node's), `top(G, k, w)` (the graph's), `selLinks(G, nodes, k, w)` (a
selection's). Pictures: `slots(pos, n, has, { cols, rows })`. The pack: `pack(T, o)`, `load(bytes, { verify })`,
`hash(u8)`, `hashing(u8)` (the same hash a part at a time: `.step(words)` -> `''` while it goes on, then the hash),
`verifier(bytes)` (a pack's fingerprint checked a part at a time: `.step(words)` -> `undefined`, then `true` or `false`;
what is no pack at all `true` at once, left to `load`). Picking: `grid(pos, n, { leaf })` -> `{ near(x, y, z, r), ray(ox, oy, oz, dx, dy, dz, r), lo, hi, leaf, boxes,
depth, bytes }` (a tree of boxes; below, "The pick grid").
A loaded pack is a graph whose links and rows come strongest first (`sorted: true`): its `strongest` and `top` are slices.

### DRAW

`{ points: 100000, pictures: 100000, links: 20000, linksMax: 60000, sel: 4000, draws: 20 }` (draws 18 until 7 December 2026: "The bundles"). Advice only: nothing
refuses a count. `NETD.make(P, { budget: { ... } })` overrides any field for that call; `net.over()` names what is past it
(points, pictures, links drawn, draws). A story may set its own.

### NETD

`NETD.make(P, o)` -> `net`. `o`: `renderer` (default `GL.renderer`), `size` (the layout box's longest side after the fit,
1), `node` (`[least, most]` diameter in the group's units, `[0.006, 0.02]`; a node's `size` 0..1 between), `color` (nodes
without one), `look` (`'pictures'`, `'discs'` or `'glow'`), `pages` (an array or a function `i ->` the page's address, an
`ArrayBuffer` or a `Uint8Array`), `basis` (the transcoder's folder, `'basis/'`), `layout`, `links` (drawn, `DRAW.links`),
`linkA` (0.08), `budget`, `order` (the first page's `renderOrder`), `name`.

`net`: `group` (add it to a scene; `net.inner` inside it is the layout fitted, centred and scaled), `update(now, camera)`
(each frame: the glide, the page order, at most one page handed to the chip, the hover mark), `layout(l, now, secs)`
(glide to another layout, on the chip: `position` to `aTo` by `uMix`; its pick grid built then), `links(k)` (drawn, at most
`DRAW.linksMax`), `select(nodes)` (`[]` clears; -> `{ nodes lit, links }`), `pick(origin, dir, r)` (a world ray -> a node
or -1; `r` in world units, three quarters of the largest node by default), `hover(origin, dir, now, r)` (a pick at most
every 100 ms), `hoverAt(i)` (the hover mark on node i, -1 none, from the caller's own pick: the studio's pointer and two
hands, N2), `stats()` (counts, draws, `held`: bytes of page levels not yet on the chip), `over()`, `mode()`
(`'pictures'`, or `'discs'` where the chip takes no picture format or every page failed), `ready` (a promise: every page
read or failed; the reading starts at the first `update`), `dispose()`, `layoutNow()`, `gliding()`, `at(i)` (a node's
place in the draw order).

`P` is a loaded pack (`NETK.load`); NETD never fetches one. A pack fetched from elsewhere is loaded with `{ verify: true }`
(`view.html` does; N2's item will). The pick's default ball is in the world, not in pixels: a far node drawn at 1 px is
as small a target as it looks; a caller that wants a tolerance in pixels passes its own `r`.

How it draws (one eye; 100,000 nodes on 13 pages):

| Draw | What | How |
| --- | --- | --- |
| 13 | the picture pages, nearest first (each page's `renderOrder` from its nodes' middle, each frame) | `THREE.Points`, opaque, depth written, no `discard`; a page not yet read draws its nodes as discs |
| 0 or 1 | the nodes without a picture | discs (or, with `look: 'discs'` or `'glow'`, every node in this one draw) |
| 1 | the links, strongest first: the first `links` of the pack's | `LineSegments` indexed into the nodes' own positions (so they follow a glide), additive, no depth written |
| 1 | the selection's links, at most `DRAW.sel` | the same, brighter |
| 1 | the selection's neighbours | glow points indexed into the nodes' positions |
| 1 | the selected nodes and the hover mark (16 at most) | glow points of their own |

That is 18 with a selection and a hover, 15 without. Every node shares one set of attributes in draw order (`position`,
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
| 4 to 7 | the format's version, uint32: 1 (`load` refuses a newer one in words) |
| 8 to 15 | the fingerprint, two uint32 (16 hex digits): `NETK.hash` of bytes 16 to the end |
| 16 to 19 | J, the header's length in bytes, uint32 |
| 20 to 20 + J | the header, JSON in UTF-8, padded with spaces so the arrays start 8-byte aligned (20 + J a multiple of 8) |
| 20 + J on | the arrays, each where the header's `a` says (its offset from 20 + J, its length in items, its type), each 8-byte aligned |

The header: `v` (1), `n` nodes, `m` links, `layouts` (`[{ name, lo, hi }]`: each layout's box, as stored), `fields` (the
text fields in the strings block: `id`, `name`, `image`, `url`, then every other text column), `cols` (every other node
column: `{ name, a }` a number array, `{ name, f }` a text field), `weight` (the strength column, or null), `w` (its least
and most finite strength, or null when there is none), `size` (the size column, or `degree`), `pics` (`{ w, h, px, per,
pages }`, or null), `big` (`{ px, type, files }`, only where bundles were made: "The bundles" below), `skipped`, `dup`, `warn`
(what reading and packing left out or read as empty), `a` (`{ <array>: [offset, length, 'f32' | 'u32' | 'u8'] }`).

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
| `c0`, `c1` ... | f32 | n | the other number columns, as `cols` names them |
| `so` | u32 | fields x n + 1 | where each string starts in `txt`: field f of node i is `txt[so[f n + i]]` to `txt[so[f n + i + 1]]` |
| `txt` | u8 | | the strings, UTF-8, one block |

Every index is 32-bit, so a network past 100,000 nodes or 65,535 needs no new format. The fingerprint is two 32-bit
multiply-xor hashes over the bytes taken four at a time (a pack's are a multiple of 8; any 1 to 3 bytes left over count
as one more word), each finished with murmur3's mix: a content check (a relay's copy, a room naming the pack it selected
in, N2), not a defence. `load(.., { verify: true })` checks it first (11 to 35 ms for 24 MB here); a pack fetched from
elsewhere is loaded with it, or checked first a part at a time (`verifier`, as the studio does: about 3 ms a frame) and
then loaded without it. A change to the layout of the bytes raises the version; a new array or header field read
only where present does not.

`load` always checks what it reads, so a damaged or lying pack is refused in words (`a network pack with a damaged
header (...)`, `... with damaged arrays (...)`, `... cut short`) and never sends the graph maths or NETD into a long loop:
the header is JSON with whole counts `n` and `m`, at least one layout with finite boxes, at least the four text fields,
`pics` whose cells fill the page and no more pages than its nodes fill (`pages` at most `ceil(n / per)`: NETD keeps a
count and an object a page); every array has a known type, a whole offset on its type's bytes and lies within the
file, a name no member of the loaded network takes, and the length the counts say (`pos` layouts x n x 3, `col` 4 n,
`e` 2 m, `w` m, `ro` n + 1, `size` and `pic` n, `so` fields x n + 1, `rn` and `re` `ro[n]`, each `c<k>` n); `pic` is there
exactly when `pics` is; each column names its array or field. Then each array once (3 ms for 100,000 nodes and 300,000
links here, 8 ms the first time): `ro` starts at 0 and only rises, every neighbour and link end names a node, every entry
a link, `so` starts at 0, only rises and ends within `txt`, every slot lies on a page. An array the format does not know
(a later writer's) is loaded as it is.

The pack keeps no `data_description.txt`: it stays in the tables (`NETK.tables(...).description`) and in the wwiznet
folder beside the pack (the plan shows it on the card: N2).

## The bundles

(Slice N2.) A selected node's picture at 512 px comes from a bundle by one byte-range request: `big/big-00.bin`,
`big-01.bin` ... beside the pack, each the pictures' own files (JPEG, WebP or PNG, one type a pack) one after another
in node order, under 256 MB a bundle (`NETK.bundles(n, get, { max })`), at most 16 MB a picture and 1,024 bundles. The
pack holds the index: the header's `big` (`px`, the pictures' size; `type`, their MIME type; `files`, each bundle's length
in bytes) and the array `big` (bundle, offset, length a node). `load` checks that every entry lies inside its bundle and
`P.bigOf(i)` gives `{ b, off, len, type }` or null. A bundle is named `.bin` so the relay takes it as data on upload, and
the relay answers one byte range for scene files (`relay/server.mjs`, `sendFile`). `gen.mjs` draws its 512-pixel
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
1.3 MB, built in 24 to 36 ms here (61 ms the first time, while the code warms). `near` and `ray` walk it nearest box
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
| 20 draws an eye | `DRAW.draws` | the plan's 18 (13 pages, the nodes without a picture, the links, the selection's links, its glow, the mark), 20 since 7 December 2026: 15 pages for 30,000 nodes at 64 px |
| 32 px thumbnails, 4,096 x 2,048 pages, 8,192 a page | the pack's `pics`, `NETK.slots` | the plan ("To agree" 4 and 5: 26 MB to download, 73 MB of headset memory for 100,000) |
| 64 px thumbnails on 4,096 x 2,048 pages up to 30,000 nodes (2,048 a page), 32 px above | `NETK.pageFor`, `NETK.SHARP` | N2's brief (the owner's "up close"); the page's size the encoder's limit ("The bundles" above) |
| 12,582,912 texels a page at most | `pages.mjs`, `ENC_MAX` | the shipped encoder's own limit ("The bundles" above) |
| 256 MB a bundle, 16 MB a picture | `NETK.bundles` | N2's brief |
| level 3 the smallest drawn | NETD's `uLodMax` | the bleeding check above |
| a hover pick every 100 ms at most | `net.hover` | the plan ("Picking"), as the screens do |

The numbers the links drawn are kept in `DRAW` alone (what is drawn), the stored ones in `NETK.LIMITS` (what is kept), so
none is written twice. Nothing refuses a count: `NETK.tables` and `NETK.pack` say what is over in their `warn` list (also
in the pack's header), `net.over()` what is past `DRAW`.

## The tools

- `netk.mjs` - NETK for Node: the part's text from `tools/engine/e1_head.js` (through `tools/engine/parts.mjs`) run as a
  function.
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
- `gen.mjs --dataset <dir> [--n 600] [--deg 6] [--seed 1] [--no-layout] [--missing k] [--broken k] [--bad-links k]` - a
  dataset as a person brings one to the converter (`makeDataset`): the wwiznet folder with each node's picture as a file
  (`img/<id>.png`, four shapes, `photoPixels` gives each one's pixels), optionally without `x y z`, with pictures missing,
  files that are no picture and links naming unknown ids.
- `convert.mjs <wwiznet folder | ZIP> --out <dir> [--seed 1] [--webp] [--quality 0.85] [--workers N] [--plan]` - a dataset
  made a set in Node (below, N3; `convertPath`, `sourceFrom`, `describe` for other tools); `--plan` only says what it
  would make. Files already in `--out` are replaced, none removed.
- `netc.mjs` - the conversion's module for Node: the text of `tools/studio/engine/netconv.js` run as a function with NETK
  and `zlib` (`NETC`).
- `test.mjs [--set <dir>] [--no-browser]` - the tests (below); `test-convert.mjs [--keep <dir>] [--time] [--no-browser]`,
  the conversion's.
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
against brute force on 40 random graphs (self-links, repeats, ties, links without weight) and as the pack has them; the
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
page 0, and all of it drawn in Chromium). Also `node tools/engine/pack.mjs --check` and `node tools/engine/all.mjs --check`
(every `main.js`, `home.js` and the studio unchanged).

`node tools/nets/test-convert.mjs` (about a minute; `--time` about two more): the bundles laid as `NETK.bundles` lays
them, the ZIP reader (stored, deflated, a folder inside, ZIP64's fields) and writer (read back, its CRC, ZIP64's end
records past 65,535 entries, `unzip -t` where there is one), `nodes.tsv` given a layout, the seeded layout (repeatable,
another seed another, linked nodes nearer), refusals, the rows past the limits; then a 600-node dataset with real picture
files (no layout, 3 missing, 2 files that are no picture, 4 unknown links) converted by `convert.mjs` from its folder and
a ZIP and in headless Chromium by the studio's module from the folder's files and the ZIP: every file the same byte for
byte, the counts named, each thumbnail within RMS 14 (18 for the worst) of its picture's middle square, every bundle's
picture read back at 512 px at most, Cancel. `tools/studio/test-ktx2.mjs` checks ETC1S from the page's worker against
Node's, read back by the shipped transcoder. The smoke block `studio dnetconv` drives the Upload pane (below, and
`docs/agents/testing.md`).

## In the studio (slice N2)

The studio's *Data network* item (kind `w`, `tools/studio/engine/e6zp_dnet.js`; `docs/agents/studio.md`, "Data networks")
is the parts' first user. What it does with each:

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

## The conversion (slice N3)

The owner's words (6 December 2026): "for the 30k pictures something like a picture atlas might also be good but whatever
works best, for the rest i say just go"; the meme set is "about 25000 for now". A dataset (a wwiznet folder or a ZIP of
one: `nodes.tsv`, `edges.tsv`, `config.json` at version 1, `data_description.txt`, our columns `image`, a picture's path in
the folder, and `url`) becomes exactly what a headset loads: the tables and config as given (`nodes.tsv` with `x y z`
added where it had no layout), the thumbnails on KTX2 ETC1S picture pages (`NETK.pageFor`, `NETK.slots`, `pageLists`: pages
nearest first, the settings and box-filtered mips of "Picture pages"), the pictures at 512 px in bundles of at most 256 MB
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

## Untested

Everything only a headset shows: frame time with 100,000 picture points and 20,000 additive links (the bench's job, N2's
plan), the Quest's largest point and its formats (ETC2 expected), 73 MB of pages in its memory, the page uploads (one a
frame, 5.6 MB each), how 32 px thumbnails look from 2 m and nearer, the shimmer of nodes under 8 px, points vanishing at the
view's edge close up, the hover and the selection in a headset's hands, the hitch of building a layout's pick grid when
it is chosen (24 to 36 ms here). A lost graphics context (the pictures then draw black). Chips with only ASTC or only
BC1 (the transcoding to both is tested, the drawing only on ETC2). Safari and Firefox.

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
