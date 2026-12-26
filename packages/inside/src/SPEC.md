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
  (*w* or *Z*, log10 of the picture's width, is lw + .30, on every device.)
- **An organ's own frame** (a *branch*): the origin is its SITE, a point on the organ; **+z out of the body**, towards you as
  you come; **+y** the person's up as far as it can be; metres. Everything below the organ's surface hangs in it at its true size
  and place. The branch builder writes against this frame alone; the figure gives the mount: the place on its *present* root (its
  base may be turned and raised) and, for the arm, on the pose of the limb; the turn; a size within 8 %. A fit that differs by axis is baked into our
  own model files. The figure stays upright: a level turns to face you, never the person.

| Branch | SITE (atlas metres, soles at 0; the build writes the final one) | Hands over from the figure at lw | Ends |
| --- | --- | --- | --- |
| liver | front of the right lobe: woman (-.063, 1.12, front), man (-.063, 1.28, front) | -1.5 | the helix, 4 nm wide |
| nose | the soft palate, seen from the person's left side (profile) | -.6 (the cut head itself is the flu story's) | virus at the door; the nucleus |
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
  `S x min(1, .2 + 2 x what is left)`; the same limit for wheel, pinch, stick, button and ride. A touch stops the view within .25 s.
- On a zoom, how far a figure is open is a pure function of lw (from 1.4 m to .56 m of picture width), so it runs back exactly; only the switch *Closed / Opened /
  Glass* moves it by time (2.4 s open, 1.8 s closed).
- The world stands at one summer evening in Vienna, from the globe to the meadow: the sun never races across the planet while one zooms. The ball turns
  first (at most 30 degrees a second), then the picture narrows.
- The flu's nose is entered with a line that says what it is; the healthy lining is a stop of its own before the virus comes. Movement that is life (hairs,
  blood, the heart) goes on at every stop.
- **A wing** is a file `wings/<name>.js` our build writes: the giver's sets in a scope of their own, fetched when its organ is chosen or has
  been the aim for .4 s; its data comes from the giver's own folder (`HOST.pkgUrl(giver, file)`), never copied; built in slices beside the
  running picture (2 ms a frame in a headset, 4 while one waits); the view never passes a level that is not there: it eases to a
  halt above it, says what is coming, and goes on by itself. Wings are let go oldest first when the card holds too much.
- **No change to the shell** (`index.html`, `shared.js`, `sw.js`, `engine.js`, `film-layer.js`): a package alone can be tried on a headset
  without a release. What is needed is written in the package, or in `tools/engine/` as build code only.

## 6. The headset

- One to one first: the start in a headset is the hall at life size (lw -.35), the focus .74 m before the figures and at the height
  that puts the hall's floor on the real floor; a second stop, *As figurines*, has the two some 80 cm tall with their bases risen until their heads are at eye height; on a page the start is both figures whole (lw .02).
- Seat rule: nothing nearer than 0.35 m to the seat (`near: 1` cuts). Never by the live head.
- **Budget**: 90 pictures a second in every place, never under 72: at most 140,000 triangles and 22 draws on show, 180,000 while two levels
  hand over; one see-through layer before the subject. A figure closed 14,000 triangles; one figure opened with its organs up to 80,000 while the other is closed,
  50,000 each when both are; glass 55,000; the hall 17,000 (a coarse form of 4,500 below lw -.5, gone by -1.35); one organ looked at closely 45,000. The second
  figure leaves between lw -.5 and -.65.
- Over a real room (AR) there is no hall: the figures stand on their plinths on your own floor.

## 7. Networks

One switch, *Network*, which stays as you set it. At each size it lights the network that truly belongs there, on the real place, or says in
one line why there is none: globe (airline routes), Vienna (its 139 direct routes, then off), hall (off), body (the published organ network of 658 scans,
11 organs, 25 links, 8 of them opposite), organ (its own links: liver 4, heart 9; off for the nose, the brain and the arm), liver tissue (110 real cells, 210 neighbour links), muscle (one nerve cell and its fibres), a cell
(9,905 proteins, 900 links drawn), a machine in it (a small named network), a molecule (off). Never an organ-specific protein network: there is
none. The body figure turns to glass while the switch is on.

## 8. Rules of the work

- True sizes, true places; what is drawn after nothing measured is said on the panel. No patient or variant data, with one
  exception the owner allowed here too (26 December 2026: "we can use it here too"): the published H01 nerve cell (Shapson-Coe et al., Science
  2024, CC BY 4.0), credited, said to be of another person's temporal cortex, its tissue removed in an operation; the cells round it are
  grown by us and said to be. No placenta, no GTEx.
- British English on the panel; one card a size: a title of at most four words, two sentences, up to three numbers, one line on what is
  measured and what is drawn.
- Look, name the worst thing, mend it, look again: at least three rounds a part, at full size and zoomed in; then frames one after the other
  over every hand-over; then a headset's view (`--headset`).
- Pictures and downloads stay outside the repository.
