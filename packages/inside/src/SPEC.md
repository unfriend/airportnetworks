# Inside us: what is being built, and what every part agrees on

One unbroken world, from the living globe to a molecule, through the body of a woman or a man. This page is the contract
between the parts. A number here is binding; a part that must change one says so in its notes and in this file.

The owner's words (26 December 2026): "one or two (male and female) standard humans [...] where we can continuously
interactively zoom like in the flu story into all parts that we already have and also show the networks where applicable";
"closed at first but can be opened like the flu head and also be switched to glass mode"; "Five organs deep"; "we use the
zoom into vienna from B and then we are in an arrivals hall that is clean like a clinique and there we examine the
figurines"; "we want to reach the visual fidelity of the flu story"; "someone who does this for a living would be
impressed"; "I'll notice small details like if one tree or the water in the background looks fake"; at least 72 pictures a
second at all times, 90 as the aim.

## 1. The idea

**Colour exists only inside us.** Outside, everything is calm and pale: a white hall, two sculpted figures of fine unglazed
porcelain with their eyes closed. Open one, and the inside is wet, red, warm and alive. Turn one to glass, and it is the
Glass Man and the Glass Woman of 1930, with the hall gone dark around them. Reference for the figures: Jaume Plensa's calm
heads, Sevres biscuit porcelain, the wax anatomical figures of Florence; for the glass: the Deutsches Hygiene-Museum's
glass people. For the inside: photographs from surgery, not illustrations. For the small: electron micrographs.

**Three states of a figure**: closed, opened, glass. Both stay closed until somebody chooses. A closed one opens by itself round the organ you go
to. The whole plan, for people: `PLAN.md` beside this file; where the two differ, this page wins.

## 2. The world

- One frame in **metres**: the origin is the hall's floor, midway between the figures; **x right** (as you see it), **y up**,
  **z towards you**. The woman's axis is at x = -0.55, the man's at x = +0.55; their feet stand at y = 0.06 (the plinth's top),
  z = 0; both **face you (+z)**, so a person's left is at +x.
- The hall stands on the Prater meadow in Vienna where *All the way in 3* lands: 48.2155 N, 16.3946 E, looking to bearing 47
  (the Ferris wheel, 149 m off, stands behind the glass, 12 degrees left of the middle). The Earth's middle is (0, -6371000, 0).
- **lw** is the film layer's measure: log10 of the metres a view unit is. The picture is 2.2 view units high. In a headset a
  view unit is 0.45 m and your seat is 2.8 of them before what you look at; a page's camera stands 3.6 before it.
  (*w* or *Z*, log10 of the picture's width, is lw + .30, on every device.) Outdoors a headset has all of it further off
  and larger by as much (`OUTSIDE.stands`, 1 in the hall and up to its roof, about 3 above the park): the same angles, behind the panel.
- **An organ's own frame** (a *branch*): the origin is its SITE, a point on the organ; **+z out of the body**, towards you as
  you come; **+y** the person's up as far as it can be; metres. Everything below the organ's surface hangs in it at its true size
  and place. The branch builder writes against this frame alone; the figure gives the mount: the place on its *present* root (its
  base may be turned and raised) and, for the arm, on the pose of the limb; the turn; a size within 8 %. A fit that differs by axis is baked into our
  own model files. The figure stays upright: a level turns to face you, never the person.

| Branch | SITE (atlas metres, soles at 0; the build writes the final one) | Hands over from the figure at lw | Ends |
| --- | --- | --- | --- |
| liver | front of the right lobe: woman (-.063, 1.12, front), man (-.063, 1.28, front) | -1.5 | the helix, 4 nm wide |
| nose | the upper side of the lower fold (its rear third), seen from the person's left side (profile) | -.6 (the cut head itself is the flu story's) | virus at the door; the nucleus |
| heart | front wall of the left ventricle | -1.2 | the motor protein |
| muscle | right biceps (forearm lifted, the arm opened) | -1.0 | nerve ending; the motor protein |
| brain | the hand and arm area of the left motor cortex | -1.0 | the synapse's receptors |

## 3. Sets, params, files

Our own package `packages/inside/`. The newest format: the film layer (`//#extend film`), `const FX = fxLight({ cuts: FXMELT })`,
levels by `TRIP.level`. Sets of our own, each a file `src/sets/<name>.js` with its model files `src/models/<name>*.{mjs,py}`, data
`data/<name>*.bin`, notes `src/notes/<name>.md`:

| Set | What | Params it reads (0 to 1 unless said) |
| --- | --- | --- |
| `hall` | the clinic: floor, walls, roof light, glass front, seats, board, plinths, contact shadows, the picture outside | `hall_glass` (0 the bright clinic, 1 the dark reading room), `hall_roof` (1 open), `plinth_w`, `plinth_m` (turn, degrees) |
| `shell` | both figures' porcelain skins, closed, opened and as glass, with the wall of the opening | `w_open`, `m_open`, `w_glass`, `m_glass`, `w_head`, `m_head` (the cut head), `w_skull`, `m_skull`, `w_arm`, `m_arm`; the turn of each plinth |
| `organs` | everything inside both figures at body size | the same `*_open`, `*_glass`; `org_pick` (index, 0 none), `org_lift` (how far the picked one's neighbours have stepped aside) |
| `organs_brain` | the whole brain in the opened skull and in glass, one shape for both, from the cap's first movement down to lw -2.5 (its file is fetched after the first picture) | `w_skull`, `m_skull`, `w_glass`, `m_glass` |

Branches (their own programs, *wings*: section 5): `nose`, `liver`, `heart`, `muscle`, `brain`, and outwards `vienna` and `globe`.
A wing of a giver's sets takes them unchanged where it can; a new level is a set of ours in `src/sets/` that the wing names.

`src/models/fit.json` holds what the figures share: for each of `w` and `m` the scale and shift that takes a point of the atlas (Human
Reference Atlas, metres, `+x` left, `y` up, `z` front) into the figure's frame (feet at 0), and the SITEs. **The scale is 1**: the body's surface is
fitted to the atlas's own skin (VH_F_skin, VH_M_skin), which was shaped round these very organs, not the organs to a slimmer body; where beauty asks
for it the whole trunk with all its organs may be set up to 5 % closer, and the card says so. Woman's soles at atlas y -.79, man's at -.91. The shell's
builder owns it.

## 4. The look: the flu story is the bar

- Light: one key, warm, from the upper left behind you; a cool rim from the right; shade baked into the models; a page's lens
  (soft focus, glow, film curve). Never flat white: the brightest porcelain shows at some 88 % of the screen's white.
- The hall behind the figures is a step darker than they are, so that they stand out: an evening park behind glass, low warm sun.
- Porcelain: matt, very fine grain, light goes into it (ears, fingers glow a little warm at their edges), a clean soft shade in every fold.
  Hair, brows and the clothes' edges are sculpted, as a sculptor would: masses and grooves, no cards.
- **The opened trunk is one filled section, like the flu story's cut head, not organs in a dark box**: the whole front is open from the collarbones to the
  pubic bone; the back wall and its lining, the diaphragm, fat and mesentery fill every gap, the apron of fat is folded aside. Ribs with their cartilage,
  breastbone, spine, skull, limb bones and the diaphragm come from `packages/future` (BodyParts3D, CC BY 4.0; `src/models/body.mjs`), fitted to both; the
  pelvis is each body's own. The skeleton is there in glass too, as a quiet outline.
- Inside: wet, uneven, many colours in each organ (never one flat red); fat is yellow and lobed; vessels lie on things and sink into
  them; no organ floats: each touches its neighbours.
- What makes it look cheap, by name: evenly shiny plastic; one hue an organ; balls and cylinders for things; even spacing; a
  hole's black edge; a fade like a slide; facets on an outline; noise that looks like noise; things that float.
- Every level is judged beside a photograph or micrograph of the real thing (kept outside the repository), and beside the flu
  story's own frame of that size. A part that stays below is thrown out and built again.

## 5. The way, the wings

- A **place** (`globe`, `vienna`, `hall`, then `w` or `m` with an organ and its branch) and **lw** name a view. A tree of places: the trunk
  from the globe to the figures, a rail down each branch; a rail always narrows on the way down. Between organs the view goes up until the
  seat is clear of the skin, across, and down.
- `TRIP.own` holds the pose (`{ u: 1, n, f, lw, q }`); a wing's own `TRIP.own` gets the same pose said in the giver's frame.
- Speeds: Calm .15, Normal .3 (the first), Quick .6 powers of ten a second; gaining at 2 x the speed a second, easing out by
  `S x min(1, .2 + 2 x what is left)`; the same limit for wheel, pinch, stick, button and ride. A long ride (from 6 lengths on, whole at 13) goes up to `LONG` times as fast on its way, as far as what it shows allows: from the virus to the whole Earth 22 s on a page and 27 in a headset, where it was 32 and 41. A touch stops the view within .25 s.
- On a zoom, how far a figure is open is a pure function of lw (from 1.4 m to .56 m of picture width), so it runs back exactly; only the switch *Closed / Opened /
  Glass* moves it by time (2.4 s open, 1.8 s closed).
- The world stands at one summer evening in Vienna, from the globe to the meadow: the sun never races across the planet while one zooms. The ball turns
  first (at most 30 degrees a second), then the picture narrows.
- The flu's nose is entered with a line that says what it is; the healthy lining is a stop of its own before the virus comes. Movement that is life (hairs,
  blood, the heart) goes on at every stop.
- **A wing** is a file `wings/<name>.js` our build writes: the giver's sets in a scope of their own, fetched when its organ is chosen or has
  been the aim for .4 s; its data comes from the giver's own folder (`HOST.pkgUrl(giver, file)`), never copied; built in slices beside the
  running picture (1 to 4 ms a frame in a headset, by what the picture leaves); the view never passes a level that is not there: it eases to a
  halt above it, says what is coming, and goes on by itself. Wings are let go oldest first when the card holds too much.
- **No change to the shell** (`index.html`, `shared.js`, `sw.js`, `engine.js`, `film-layer.js`): a package alone can be tried on a headset
  without a release. What is needed is written in the package, or in `tools/engine/` as build code only.

## 6. The headset

- One to one first: the start in a headset is the hall at life size (lw -.35), the focus 1.45 m before the figures (`NEAR`, sets/tree.js), so that one stands 2.70 m
  from them, and at the height that puts the hall's floor on the real floor. From there the panel and the scale of sizes leave both figures and their names free; a second stop, *As figurines*, has the two some 80 cm tall with their bases risen until their heads are at eye height; on a page the start is both figures whole (lw .02).
- **The two boards beside the subject** (`LEAN`, `xrLifeHome` in engine/e5_xr.js; `side`, `low` in sets/ladder.js): the panel's middle 28 degrees left (from 43 to 13), its lowest edge 32.5 under the eyes, 1.02 m off, leaning back so that it is square to the eyes; the scale 29 right and 29 under,
  1.07 m off. The card is drawn from below upwards and only as tall as its words (`drawMain`, `exploreFit`, `panelCut` in engine/e6_panels.js; a ray goes through where there is no card): a round of 14 degrees about the middle stays free. A card too long for it is cut after two sentences, then after one and without its fact, with *Read on* in its head (`FITS_AT`, `LAID.cut`), before its words get smaller. What one presses next is the lowest row of every card, so it stands in one place. At the scale's head stands a bar with its length, true for what is looked at. Both follow the anchor and the grip as ever, never the head. **A network's names keep off both** (sets/net_say.js, `reach`; `test-page.mjs` asks it at ten places in a pretend headset): one too long for the room between a figure and the card stands on the figure's other side.
- Seat rule: nothing nearer than 0.35 m to the seat (`near: 1` cuts). Never by the live head.
- **Budget, measured on a Quest 3 on 26 December 2026** (q3x, at 90 Hz, eye 1680 x 1760, nothing over the room; the owner: "i think we can do more triangles"): 90 pictures
  a second in every place, never under 72. Triangles cost .75 ms for 100,000 an eye; the pixels cost more. With the hall as it was (10 ms with two closed figures of 40,000), 250,000
  triangles an eye held 90 and 500,000 held 72. **Now: up to 300,000 triangles an eye on show, 400,000 while two levels hand over, 30 draws.** A figure closed 40,000 to 60,000; the opened
  one that is looked at 150,000 with its organs, the other 80,000; glass 80,000 each; one organ looked at closely 120,000; a deep level 250,000 with its network's 25,000 in it.
- **Pixels are the scarce thing** (at 120 Hz, both opened: the hall takes 5.1 ms of 13.7 with 12,000 triangles, both shells 2.0, both insides 2.1): model a form rather than shade it, bake
  light into the corners or a texture rather than reckon it a pixel, never two big see-through layers over each other, cheap materials on whatever fills the view (floor, ceiling, park). **The hall
  may cost 2.5 ms.** A new material that covers more than a fifth of the view is measured on the headset before it is kept.
- The second figure leaves between lw -.5 and -.65; the hall goes coarse below lw -.5 and is gone by -1.35.
- Over a real room (AR) there is no hall: the figures stand on their plinths on your own floor.

## 6a. The first ten seconds

- **On a page** the first card (the story's one chapter) has one button, *Start*, and waits for it: its clock stops at 2.4 s, and the shell's player, slideshow and second way in are not shown until then (the style in `sets/ladder.js`).
  A phone is in the shell's focus view, which shows the picture alone: `bodyFrame` opens the card there (`HOST.focus.text`) and, once begun, the panel (`.drawer`). In a headset there is no first card: one stands in the hall.
- **The page's two forms** (sets/page.js, `LEAF`; `body[data-inside]`): *side*, the card at the left with the strip beside it, wherever the window is 900 wide or 1.15 times as wide as high (a phone held sideways too); *sheet*, the same card from below, in upright ones.
  The card is two parts: `.in-mid`, the words, which scroll, and `.in-foot`, the buttons, which stay: what comes next always over the last line of small ones. The picture's middle moves into the part that is free (`LEAF.free`), and a short bar in it says how long it is; the ladder of sizes stands only where there is room.
- **What does not fit** (`LEAF.fit`): first the small print goes, then the line that says why there is no network, then the words end after a whole word with ` …`, then keys and fact, then the rows of small buttons; *Read on* at the card's head opens all of it, and stands there only where more of the words is hidden, or what the colours mean, never for the line of small print alone. A sheet takes no more than half of the window (350 pixels in a low one).
- **One bright button a card**: what comes next. The organs are quiet, the one whose way one is on has a bright edge.
- **The network switch stands only where there is a network**, and is named by what it shows: *Organ network*, *Regions and bundles*, *Cell network*, *Protein network*, *Lines and stops*, *Airline routes*. The count (*3 of 6*) is the place's, with the network on too.
- **A body pressed in the hall** is the one one chooses from (`bodyFace`). *Start again* forgets everything a visitor chose. A wheel let go between the hall and an organ goes on to the nearer of the two. The named places on the ladder are buttons; Right and Left go on and back.
- **What a press does.** An organ always leads to its first place, and a second press changes nothing. The network switch moves nobody (but from the spleen and the pancreas, seen from too near for any link of theirs: back to the trunk with theirs bright); *See it closer* goes to where the network fills the view. **The body's network belongs to whole bodies**: an organ chosen or arrived at shows its own card first and the network is put away (`arrives`, `BODY.netAt`, engine/e4_explore.js); switched on again there it is that organ's own links alone, the organ staying among its neighbours, with the partners that stand in the picture named in it and all of them on the card, and *The whole network* leads back to the trunk. An organ with no part in it (stomach, bladder, uterus, prostate, brain, nose) has no switch and no word of it. On the way the card says where to, how much of the way is behind one (`goneRow`: on a headset a small mesh, so no panel is drawn for it), *Stop*, *Jump there* and the organs; the words come on arrival.
  Escape does one thing a press: shuts what is open, else stops, else lets go of what is chosen. *Back* leads to a place with another card, never one nearer than .19. A side way is offered at one place of its trunk; a count along a way reaches its end.
- **Places that differ on a page** (`ROOMY`, engine/e4_explore.js): the motor stands .3 wider, so that both its marks and its head lie beside the card.
- `test-page.mjs` walks every place at seven windows, plays what a visitor once met with real events and presses the headset's panel with a ray (about a minute; `--only <size>` asks the names in the picture too, `--only headset` the panel alone).
- **One step out** (`ABOVE`, lw .28, to 1; the organ chosen is let go of) the two are too small to choose an organ on: no names, no pointing, no Closed, Opened, Glass, no network; the card `above`, *Into the hall* and *To the Earth*.
- **Names in the picture** are 15 pixels high at least on a page (`NETKIT.pixels`), 1.5 degrees in a headset (a network's 1.6), on a dark ground of their own (`ground: true`). On a page a name that finds no room waits.
- **In a headset** how to press (`aimRow`) stands first and large until the first press.

## 7. Networks

One switch, *Network*, which stays as you set it. At each size it lights the network that truly belongs there, on the real place, or says in
one line why there is none: globe (airline routes), Vienna (its 139 direct routes, then its underground and trams: 451 stations, 34 lines, the way from each to our hall), streets and hall (off), body (the published organ network of 658 scans,
11 organs, 25 links, 8 of them opposite), organ (its own links: liver 4, heart 9; off for the nose and the arm), the brain (63 regions and 124 bundles between them, the mean of seventy people, ten short ones drawn by us, in a head and a brain of glass), liver tissue (110 real cells, 210 neighbour links), the heart's flesh (657 drawn cells, 953 joints, the beat running over them), muscle (one nerve cell and its fibres), a cell
(9,905 proteins, 900 links drawn), a machine in it (a small named network: the gate, the gene, the synapse, the threads of heart and arm, the nerve's end, the seam between two heart cells, a fibre's skin, the flu virus's own nine), a molecule (off).
Each with its rule, its widths and its sources: `notes/net.md`; `test-net.mjs` holds them: a UniProt sentence that is only "By similarity" is no source for a link of the seam, the fibre's skin or the virus, and at the closest width every ball with a name is seen from the seat, behind neither the panel nor the scale. Never an organ-specific protein network: there is
none. The body figure turns to glass while the switch is on.

## 8. Rules of the work

- True sizes, true places; what is drawn after nothing measured is said on the panel. No patient or variant data, with one
  exception the owner allowed here too (26 December 2026: "we can use it here too"): the published H01 nerve cell (Shapson-Coe et al., Science
  2024, CC BY 4.0), credited, said to be of another person's temporal cortex, its tissue removed in an operation; the cells round it are
  grown by us and said to be. No placenta, no GTEx.
- British English on the panel; one card a size: a title of at most four words, at most three short sentences (175 letters), one fact in one line, one line on what is
  measured and what is drawn (66 letters); who measured it stands behind *Sources*. How wide the view is the ladder alone says, so there are never two numbers called *across*.
- The panel says one thing at a time and what comes next: one large button (*Go on: the nucleus*), *Back* beside it; what means nothing where one stands is not there; the rest waits behind *Options*,
  *Sources* and *More organs*, which take the words' place while they are open. On a ride it stands still (it says where one is going), so nothing of it is painted while the view moves; moved by hand, only its title follows.
- Look, name the worst thing, mend it, look again: at least three rounds a part, at full size and zoomed in; then frames one after the other
  over every hand-over; then a headset's view (`--headset`).
- Pictures and downloads stay outside the repository.

## 9. How a part hangs in

*(The zoom's builder keeps this section. What stands here runs; `sets/world.js`, `sets/tree.js`, `ways/*.js` and `wings/*.mjs` say the rest in their first lines.)*

**Build and look.** `node packages/inside/src/build.mjs && node tools/packages/scan.mjs`, then pictures, outside the repository:

```
node packages/inside/src/look.mjs --at w.liver --lw=-.9,-1.6 --out <folder>            pictures of a place (--look open|glass, --net, --headset, --ar, --panel, --turn 40 --tilt 10, --size 1280x800)
node packages/inside/src/look.mjs --way w.liver --back --out <folder>                  a whole way in steps of lw .02, down and up: every frame, sheet.jpg, report.txt (what leaps), worst.jpg
node packages/inside/src/look.mjs --way m.heart --from=-.4 --to=-2 --twist 120 --out <folder>   the same with the base turned by 120 degrees and the view with it: the organ must look the same
node packages/inside/src/look.mjs --ride hall,w.nose.virus --mp4 --out <folder>        a ride as the hand rides it
```

In the app: `#inside&at=w.liver&lw=-4&look=open&turn=20&pace=quick`. A place is `hall`, or `w` or `m`, a dot and an organ, and a dot and a fork: `m.nose.virus`. Without `lw`: the organ's own size.

**9.1 A set at body size** (`hall`, `shell`, `organs`; ours: `src/sets/<name>.js`, named in `build.mjs`)

- `SETS.<name> = function (K) { const set = K.newSet('<name>'), L = TRIP.level(set, SETS.<name>.world); ... return Object.assign(set, { mood, params, update(S) { if (!L.put(S)) return; ... } }); }` and
  `SETS.<name>.world = { unit: 1, at: [0, 0, 0], lw: [a, b, c, d] }`: it comes in as lw falls from a to b and goes from c to d. Hang things in `L.g`, in metres of the hall. `L.win(a, b, c, d)`: a part's own share, for `FX.solid({ part: { value } })`.
  Its model files: `SETS.<name>.prep = ms => MODELS.prep('<file>', ms)`, `MODELS.geo('<file>', '<mesh>')` (`data/<file>.bin`). `near: 1` in every maker's options.
- The params of section 3 are written **every frame** into `S`; do not ease them again. `w_open`, `m_open` and the rest are 0 to 1; the openings run evenly in time (a moving edge: `notes/shell.md`).
- **Where a figure stands now: `ROOT.w`, `ROOT.m`**: `{ x, y, z, turn, q, on }`: the middle under its feet, its base's turn (degrees, and as a quaternion), and `on`, 1 to 0: how much of it is there (one figure leaves as you go
  into the other: draw it with `part`, and `visible = on > 0`). `figureAt('w', group)` puts a group whose children stand in the figure's own frame (feet at 0, metres, +x its left, +z its front) there. The base's top is at `ROOT.w.y`: it rises in a headset's *As figurines*.
- **`TRIP.view`**: `{ P, end, who, organ, fork, lw, xr, look, net, root }`: what the view goes to now (`who` and `organ` empty in the hall). `lent`: a set of functions, each run once at the start of the next frame: what a wing takes of our own things for a frame (the heart: the light of the figure round it) it writes, and adds the function that gives it back; so nothing stays taken after a jump, or when the wing is put away.
- `FITS.w`, `FITS.m`: `{ x, tall, site: { liver: [x, y, z], ... } }`, from `models/fit.json`.
- Names in the picture: `const N = tagsOf(TRIP)(L, [[key, [x, y, z], from, to], ...])`, shown between two lw (from the wider), words `lbl.<key>` and `lbl.<key>.is` in `text.json`; give the set `anchors: N.anchors, labels: N.labels`.

**9.2 A way** (`src/ways/<organ>.js`: `WAYS.<organ> = { ... }`; the builder of the branch owns it)

| Field | What |
| --- | --- |
| `hand` | the lw at which the branch's own first level takes over from the figure |
| `keys` | `[[lw, [x, y, z], pitch, yaw], ...]`, narrowing: what is looked at in the branch's frame (metres from SITE, +z out of the body, +y up), how steeply down (degrees), how far to the right. The view goes evenly between them on a log scale and is evened out over a quarter of a tenfold; the last key is where the way ends |
| `turn` | how far the figure's base has turned when the organ takes over (degrees); it turns between the hall and `hand` + .04 and then stands still |
| `face` | which way the branch's +z points in the figure: degrees from its front towards its left (the nose: 90) |
| `opens` | which param opens the figure on the way there: `open` (as it is), `head`, `skull`, `arm` |
| `rest` | the lw at which a first press on the organ rests (else `hand` + .22) |
| `forks` | `{ <name>: { from: lw, keys } }`: another end, leaving the way at `from`. Where the way itself goes on past there, the fork is a side way, offered as a second button from a stop above it to its first (the muscle's `nerve` and `skin`, the heart's `seam`): `notes/net.md` says what stands on the last two |
| `stops` | `{ <name>: lw }`, `'<fork>/<name>'` for one on a fork: places to rest at, where *Go on* leads and the ladder has its dots: `stop.<organ>.<name>` in `text.json` its short name on the ladder (12 letters), `to.<organ>.<name>` as it is said on the button |
| `cards` | `[[from lw, key, fork], ...]`: which card the panel shows from there down: `card.<key>.title`, `card.<key>.text`, `card.<key>.fact` (*One cell: about 25 µm across*), `card.<key>.is` (what is measured, what is drawn), `card.<key>.src` (who measured it, a line each). It begins where its thing fills a fifth of the picture, never before; Above the first of them the organ's own: `card.<organ>.*` |
| `building` | `true` while the way ends at the organ: the panel then lists it under *See it close*. Take it out when the first level below stands |
| `look` | `[round, down, up]`: how far one may turn by hand deep inside (degrees; else 32, 20, 20) |
| `size` | `{ w, m }`: the branch's size in each figure, within 8 % |
| `leave` | `[from, to]`: over which lw the hall goes on this way (else -1.15 to -1.35): before the figure does, where that goes early |
| `melt` | `[from, to]`: over which lw the figure and its organs give way to the branch's first level (else -1.35 to -1.6). That level is there and whole before `from`; two of the same organ are never seen side by side |
| `aside` | `[[lw, right, up], ...]`, in a headset only, view units: how far to the right and up the thing looked at stands from the middle there, where the card and the scale would lie on it. 0 at both ends; a tenfold of room for it to come in, or the way has a corner (`test-tree.mjs`) |
| `on` | `'arm'`: it hangs on the limb's pose, not on the trunk (then SITE and `face` are the resting arm's; the pose comes from `ROOT.<w>.arm`) |
| `tags` | `{ <stop>: [[set, place, word, side, dy], ...] }`: up to four names on the things themselves at a stop (four only where a figure must be named whole; else three) (`sets/tags.js`). *set*: the set of the way's wing it belongs to and its *place* `[x, y, z]` in that set's own frame; `''` and the place in the picture as it stands at the stop, view units (for a way whose levels do not turn: not the liver's); or a set and a function of it that gives the place in the world (what drifts). `tag.<word>` in `text.json` (22 letters), the side its name stands on (-1 left, 1 right), how much higher it stands (view units, .14) |

`node packages/inside/src/test-words.mjs` holds the words to these lengths, and every card to its place. `node packages/inside/src/test-tree.mjs -v` walks every rail and 240 ways between places, and rides them: it fails on a corner, a leap, a rail that widens, and a speed above AUTHORING 21.4's.

**9.3 A wing** (`src/wings/<name>.mjs`; the build writes `wings/<name>.js`). A wing is a small program of its own: the sets of one branch, another story's or ours, in a scope of their own.

```js
export default {
  organ: 'heart',                       // the way it belongs to; or place: 'vienna', 'globe' (hung on the world itself)
  giver: 'muscle',                      // whose src/sets/ the names in files are, and whose data/ MODELS reads ('' or left out: ours)
  files: ['world', 'own:heartcell', 'soil3d/forms'],   // pasted in this order: the giver's, 'own:<name>' ours (src/sets/), '<key>/<name>' another story's
  edits: [['world', 'text that stands there once', 'text in its place']],      // the giver's file itself stays as it is; a text that is not there, or is there twice, stops the build
  sets: {                               // which of the sets, in the order they are drawn
    heartcell: { lw: [-3.2, -3.5, -5, -5.3] },                    // its widths, in place of its own world.lw (near, far too, where given)
    synapse: { lw: [-5, -5.2, -12, -12], fork: 'synapse' },       // fork: on the way to that end alone (neither built nor shown on the others)
    head: { lw: [...], at: [[-.6, 141], [-1.3, 150]] },            // at: which second of the giver's story it shows at which lw (a number: always that one)
  },
  site: [0, 0, 0],                      // where the giver's world has our SITE (its metres), a list or an expression in its own words: 'WORLD.SITE'
  turn: [0, 0, 0, 1], unit: 1,          // from the giver's frame into the branch's, and metres of the body a metre of the giver's is
  params(S, V, k) { if (k === 'heartcell') S.heartcell_pull = V.t % 1; },   // every frame, for each set on show: S is that set's own, with the giver's params as they are at its second (at); runs in the wing's scope
};
```

- In a wing `TRIP` is its own: **metres of the branch's frame** (or the giver's own, by `site`, `turn`, `unit`). A level is `TRIP.level(set, { unit, at, lw })` as in every film story; the machinery says where the view stands.
- A wing's program is given `K`, `FX`, `THREE`, `HOST` (`pkgUrl`, `session`, `bench` alone), `GL`, `XR`, `APP`, `late`, `T` and `TEXT` (**our** words, `text.json`), `FITS`, `ROOT`, `VIEW` (= `TRIP.view`), `tagsOf`, and copies of its own of any part of the engine's head it names (`MODELS`: the giver's data files; `wayPath`; `NETK` ...). Nothing else of the story: the build says which name nothing gives (`src/wings.mjs`, `GIVES`). In the running program a wing's set is `GL.sets['<wing>:<set>']`.
- A set's labels show where `text.json` has their words (a giver's `lbl.virus.hook`: put it there), and are left out where not. By lw instead of story seconds: `const N = tagsOf(TRIP)(L, [[key, [x, y, z], from, to], ...])`, then `anchors: N.anchors, labels: N.labels`.
- A giver that is no film story, or has a light of its own, comes as a whole: `program({ root, read, slim })` gives its text, `gives` the name of the object in it that the story drives (`src/wings/liver.mjs` is the example).
- `V` in `params`: `{ lw, who, organ, fork, look, net, netOn, xr, t, dt }`; `netOn`: the network switch, eased, 0 to 1; `t`: seconds since the wing was hung, which goes on at every stop: life (hairs, blood, beat) runs by `t` or by the light's clock `uT`, **never** by the giver's story second, which stands still where the view does.
- **Every set asks for every file it uses** (`prep`, `files`), also one that another level fetches too: a visitor may come straight to it, by a skip or an address, and never see the level above.
- **A level made of what another holds** says so (`after: '<set>'`): that one is made first, wherever the view is.
- **Which level comes first** is `sets/order.js` (pure; `test-order.mjs` plays visits with it): what shows where the view stands, then what lies on its way, the nearest first, then the rest of that organ, then an organ pointed at, then, while
  somebody stands and looks, the first levels of the others. A wing is let go only for room (420 MB on a page, 260 in a headset), never while it shows, is wanted, or was in the last six seconds. A level that fails is tried once
  more by itself, then the panel says so and offers *Try again*. What the loading was spent on: `WINGS.log = []`, a visit, `WINGS.sum()` (turns, milliseconds and the longest turn, by level and stage).
- **A level that throws** as it is made, as it goes to the card or as it moves (its `update`, its wing's `drive`) takes its whole wing with it: put away, said on the console, tried once more after two and a half seconds, and then left alone until
  a person presses *Try again*. A uniform with nothing in it (`{ uX: undefined }`) is said by name and left out. `node packages/inside/src/test-long.mjs --faults` spoils a level four ways and counts what stays behind; without `--faults` it makes
  the long visit (all ways down and back, both bodies, opened and of glass, with the networks) and fails where the card's pictures, numbers or programs grow, or pass 700 MB. What a level makes outside its set and its files (a texture of its
  prep's, a render target) is let go only if it hangs in the set, stands in `o.userData.pics`, or went through `MODELS.send`: else let it go in the wing's `dispose()`.
- **Nothing of a level may stay behind** when it is put away or the story is left. What hangs in the scene goes by itself; what waits beside it has to be named: a second material in the thing's `userData.alt`, a
  shape that a thing takes in turn in the set's `prime` (a list; they are sent ahead with the rest), a picture that a uniform gets later in the thing's `userData.pics`, a render target and its painter's material and square in
  the set's own `dispose`. A decoded picture is let go of in the page as soon as it is on the card: its `image.width` and `image.height` can still be read, its points not (draw it into a canvas while the set is built). Test:
  `node packages/inside/src/test-again.mjs` opens the story six times with another between, goes into two wings each time, and names every shape, material, buffer and picture that is still there afterwards (`--who`: who made it).
  A picture kept by a module that outlives the wing (`sets/net_cells.js`) listens for its own `dispose` and is fetched again
  with the next one: its bytes went when it got to the card, so it cannot be sent twice (it would be black).
- **The view waits**: it never goes narrower than a set's `lw[0]` before that set is built and sent to the card. So give each set its own true `lw`, and keep neighbours' `lw` overlapping by .2 to .3.
- **Building**: a set function is cut into slices at its loops by the build. A function inside it that takes long is cut too where the description names it (`cuts: { cell: ['copies', 'tube'] }`, or the mark `/*cut*/` before it in a file of ours; `/*cut*/ SETS.heart(K)` makes a whole set of a giver in slices, `/*cut*/ FLESH.rods(K, ..)` or `/*cut*/ HT.pit(..)` a maker of ours that stands in another file of the wing and carries the mark itself), but
  only where the set calls it itself, not from inside a `map(..)`. Work that cannot be cut and takes over 5 ms on a page (a big sort, one long array function) is written as a `prep(ms)` that gives up when its milliseconds are over, done in a
  Worker (`MODELS.away`, `FORMS.away`), or taken into the model file. A wing's program itself rests before each thing it works out for good, so nothing long belongs into one `const X = (() => ...)()`, nor into one `HT.x = (() => ...)()`. A sort by a distance is quick where the distance and the number go into one `Float64Array` that sorts itself; `/*cut*/ FLESH.order(numbers)` gives the places in order a turn at a time.
  A set's last piece of prep and its first statement never fall into one turn. `eager: true` has the browser read every function of the wing's program through while it loads, beside the page; without it each is read at its first call, 4 to 5 ms of a Quest 3 for a set of a
  hundred lines, before its first statement (the heart's and the arm's wing have it).
- **How much a frame**: in a headset what is left of half a frame when the picture's own script is done, 1 to 4 ms, and less for a while after a frame that came late (`turn`, `sets/wings.js`); nothing while the view moves fast, but what it needs next.
  What nobody has asked for yet (the organs brought ahead while one stands) takes every second frame, one thing at a time. No piece may be long, since one that is over 5 ms costs a frame: a `yield` at least every few thousand rounds of a loop.
- **Files are read beside the page** (`sets/porter.js`, PORTER): one Worker of ours fetches, unpacks and reads every file and decodes its pictures, and hands all of it over without a copy; one file and one picture at a time while nobody
  waits (`PORTER.pace`), two while the view is on its way there, all at once behind the dark and on a page. Fetching, unpacking and decoding are three queues: a file that hangs on the network holds up only its own kind (four are fetched at
  a time). Each wing asks in its own name (`PORTER.of`): the one the view is on its way to goes before all others (`PORTER.first`), and what a wing put away had asked for is dropped, its fetch broken off, its pictures closed
  (`PORTER.drop`). On the page's own thread the unpacking of one large file held a Quest 3 up for 40 ms, and sixteen pictures decoded at once for
  5 to 7 frames, without a line of ours running. So read a file only by `FLESH.file`, `MOL.file`, `PORTER.read` or, in a wing's program, by the plain names `fetch` and `createImageBitmap`, which are PORTER's in every wing: never by
  `DecompressionStream` on the page. Where there is no Worker the page does the same by itself.
- **What is let go of** goes a little each frame too (`shutSent`, `BIN` in `sets/wings.js`): the decoded pictures once they are on the card, and all that a wing leaves behind. Every shape a set's group holds as it goes to the card goes
  with the wing, also where the set swaps it for another later (`hang`). Test: `node packages/inside/src/test-long.mjs --faults` (`--only none --how moves` for one kind of fault; it names the shapes that stayed).
- **What was left behind** goes on standing while the body closes over it, but only for the head, the skull and the arm, which shut by themselves. The heart and the liver are let go of as soon as the view is on another organ's own way
  (`past`, in `drive`): that way begins wider than any level of theirs reaches, which `test-tree.mjs` checks.
- **Long work beside the page**: `twin: ['<file>', ...]` runs the wing's program once more in a Worker and goes through those sets' preps there: what `MODELS.away('<name>', function* () { ... return what; })` makes (numbers, geometries, data textures, plain lists;
  no pictures, no functions) comes back to the page, whose own prep only hands it over. A pattern of ours takes the same way by `FLESH.beside('<name>', make)`.
- **Its graphics programs come first** (a headset alone; `sets/links.js`): the very first time a headset's browser meets one, the link stops the picture for 35 to 200 ms (a Quest 3; in one block, whatever a page does, a Worker's as well), later
  about three, from the browser's store. So **all** of them, the figures' late ones, the ways' and the outside's, are made on stand-ins behind the loading card: one a frame at a first visit, some six seconds, and the card says why
  (`load.first`); many a frame at a later one, well under a second. After that nothing is linked in the hall or on a ride. What failed there comes softly while one stands in the hall, and a view that still misses some waits three seconds
  at most (`WINGS.gate`): a net, not the way. The lists are `data/links_<wing>.bin` and `links_own.bin`. **After anything that changes a material** (a shader's text, a switch, a side, a set more):
  `node packages/inside/src/programs.mjs --only <wing>` (`own`: the figures' late things, the names, the body's network); it goes every way itself and keeps what some way shows, and names what never does; `--check` says whether the file is
  right, `--list` what is in it. On the device: `LINKS.missed` (what a set asked for that was not among them: must be empty), `LINKS.took` (how many the card made, ms), `LINKS.first` (whether it was a first visit).
  `node packages/inside/src/test-links.mjs` rides every way first thing and fails where a program is made, or a picture sent whole, outside the card. Each program is 50 ms of everybody's first visit: parts that differ by numbers share one
  text (a uniform, not a word pasted in; the same switches on all).
- **Pictures a set swaps** (a finer one as the view narrows): name them all in `userData.pics` of one of its things (`br_block.js`), or each goes to the card whole at its first use, a halt of a quarter of a second.
- **What a set at body size makes late** (when a file comes, or a switch is first used): `WINGS.send('<name>', group)` once it is made, and show it only when `WINGS.sent('<name>')`: it goes to the card in pieces and is drawn once unseen, not in
  the middle of a ride (the brain in the skull, the organs in glass).
- **What held the picture up**: `WINGS.slow`, the ten longest frames of each wing with what ran in them, on any device (`sets/stalls.js`; `STALLS.clear()` before a ride); every step from 2 ms on is a `performance.measure`, *inside: ...*. On this machine:
  `node packages/inside/src/test-ride.mjs --to w.heart@-6` rides there on a processor four times slower and lists our steps by their longest.
- Data stays in the giver's folder. Ours: `packages/inside/data/<name>*.bin`.

**9.4 What is shared** (`state()`): `{ v: 2, who, at, lw, look, net, sel, tw, tm, ts, h }` (`tw`, `tm`: how far each base is turned by hand, degrees). A part keeps nothing of its own in it; speed and looking round are each device's own.
