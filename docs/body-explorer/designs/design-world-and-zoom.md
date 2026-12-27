**In short.** One world in metres. Its origin is the hall's floor. From it a trunk leads up to the Earth and one branch leads down each organ. A view is a place, a width and a turn. You move along rails at a limited speed. Each organ's program and models come as a *wing*, fetched when you go there and dropped later.

I ran three small checks in Node with the real `wayPath` and the atlas woman (`$FB/design/world/`: `study.mjs`, `journey.mjs`, `rail.mjs`). Nothing was drawn.

## 1. The world

- **Frame:** the flu story's (`packages/infection/src/sets/world.js`): x right, y up, z towards you, Earth's middle at (0, -6,371,000, 0). The hall stands at Vienna's airport.
- **Figures:** woman at x = -0.45, man at x = 0.45. The atlas puts her soles at y = -0.79 and his at -0.91, so their frames sit at y = 0.79 and 0.91.
- **Size:** `z` is log10 of the picture's width in metres, as in All the way in 3. -4.6 is 25 micrometres, one liver cell.

| Place | From z | Floor z (known today) | Forks off |
|---|---|---|---|
| body (the trunk; you move freely here) | 7.2 | -1.0 | |
| liver | 0.4 | -8.4 (DNA) | body |
| nose | 0.4 | -6.8 (virus on the cell) | body |
| airway cell | -4.3 | -5.4 (nucleus, protein map) | nose |
| brain, muscle, heart | 0.4 | set by their designers | body |

**A rail always narrows on the way down**, so place and `z` together name one view. The flu story's own way breaks this: it goes to the virus (z -6.8) and out again to the nucleus (-5.4). So it becomes two branches.

**Precision.** Places are 64-bit numbers. Near the hall that is 2e-16 m, or 3e-8 view units in a picture 13 nm wide. The Earth's middle is good to 0.7 nm, far more than it needs. The card works in 32 bits, so no level shows once its origin is over 4,000 view units from what you look at (error 0.0002 units; a pixel is 0.002).

## 2. How a giver's sets hang in it

`TRIP.own` (`tools/engine/e1_head.js:4649-4660`) already lets any view replace the story second. Each branch has a *mount* `{ at, pin, q, s }`: where in the figure, which point of the giver, its turn, its size. Each frame our view is said in the giver's frame and written into its own `TRIP.own`. The sets stay unchanged.

Checked on one 1-micrometre level at 299 moments of the flu way, turned 90 degrees and scaled 0.97: the place agrees to 7e-9 view units.

| Mount | For | New work |
|---|---|---|
| way | infection | none in the sets |
| dive | dive3 from the liver down | `diveApply` (`dive3/src/sets/dive.js:344`) rewritten to take a turn, about 50 lines; levels we skip are stood in for by their numbers |
| scene | muscle, cdk5live, airports3d | a table giving each set's unit in metres, its place, and widths in and out |

- `s` stays within 8 %.
- A *clock* per branch says which giver's second belongs to each `z`. The build bakes the sets' params along it.

## 3. The way: rails and bridges

- **A rail is a `wayPath` whose clock is length, not seconds.** One unit is a tenfold of zoom, or 2.3 view units of sideways movement, or 60 degrees of turn (30 in a headset).
- On the flu's nose keys this gives an even zoom, no step outwards, and at most 3 view units of pan a tenfold. That is 0.9 a second at normal speed; the flu hand reaches 150.
- **Between organs:** up the rail to where the seat is clear of the skin, across, down the other rail. The crossing is the zoom-and-pan curve of van Wijk and Nuij (2003), which widens only as far as the distance asks. Branches of one organ meet at their fork.

Checked on the atlas woman's skin: with a front view (nose from the side), the seat is 12 cm clear from a picture 10 to 16 cm wide on a page. In a headset that is 13 to 21 cm, since the seat is nearer. On all ten crossings it never enters the body and stays at least 19 cm away.

| Way | Calm / Normal / Quick |
|---|---|
| figures to an organ | 9 / 5 / 2.5 s |
| figures to a liver cell | 36 / 18 / 9 s |
| liver to heart, as organs | 7 / 4 / 2 s |
| liver cell to heart cell | 60 / 30 / 15 s |
| Earth to figures | 56 / 28 / 14 s |

Pressing the chosen organ again skips the flight with a short dark (0.22 s out, 0.5 s in, as in soil3d). In AR it simply appears there.

## 4. The hand

The speed is dive3's rule, scaled: at most `S x min(1, 0.2 + 2 x tenfolds left)`, gaining `2S` a second. **Calm 0.15, Normal 0.3 (the start), Quick 0.6** tenfolds a second. The choice is kept on each device.

| Input | Does |
|---|---|
| Wheel | 0.1 tenfold a notch; the goal runs at most 1.5 s ahead, so it soon rests |
| Pinch | the fingers set the goal, the view follows at the limit |
| Right stick | up and down zooms at the chosen speed, sideways turns |
| Footer Zoom | 0.3 tenfold a press |
| Press on an organ or its chip | goes there |
| Drag | turns, within what the place allows |
| Two fingers or right button | pans up to 0.6 view units off the rail; zooming in brings you back to it |
| Any touch, Esc, trigger on nothing | stops within 0.25 s |

On the trunk, the organ in the middle or under the pointer becomes the aim. With nothing deep there, the zoom ends at a 10 cm picture and says so. Where the owner agreed to it, it offers the general cell instead.

## 5. Wings

Pasted into one program, the givers' sets alone are over 2 MB of source, and `globe`, `cell`, `head`, `FX` and `LENS` clash. So our build writes `wings/<name>.js`: a giver's set files unchanged, inside a function of their own, with their own `SETS`, words and model reader. The names cannot meet.

- **Program:** a new shell call, `HOST.wing(key, name)`, fetches the file, puts it together as `HOST.loadLate` does and runs it. About 40 lines, one shell release.
- **Data:** nothing is copied. Files come from the giver's folder through `HOST.pkgUrl('infection', ...)`, which already takes a key.
- **Versions:** a wing carries the fingerprints of the giver's files. A mismatch refuses the wing with a sentence.
- **Light:** infection and muscle sets take our one `FX`. dive3 (`D3`) and cdk5live (`LK`) keep theirs inside their wings.

| Wing | Fetch, MB | On the card, MB (estimate) |
|---|---|---|
| nose / airway cell | 4.1 / 3.5 | 10 / 9 |
| liver | 7.0 | 45 |
| brain | 11.4 | 12, pictures not counted |
| muscle with nerve | 6.8 | 108 |
| heart | 2.1 | 59 |
| Vienna (region, city, park) | 10.8 | 90 |
| globe | up to 25 on a page | not known |

**Start.** A wing is asked for when its organ is chosen, or has been the aim for 0.4 s in a picture under 0.9 m. Outwards, Vienna starts at z 0.7 and the globe at z 3. Files come one level at a time, so a passer-by pays 1 to 4 MB.

**While it comes.** Work takes 2 ms a frame in a headset, 4 ms while you wait. The level above stays. The view eases to a stop at that level's lower edge, a thin ring fills, a line names what is coming, and the zoom goes on by itself.

**The conflict, plainly:** a first visit cannot always keep up. From the flu story's opening (18 to 20 s) I estimate about 3 s a set in a headset. The liver's six sets take about 19 s. That fits the 29 s way to DNA at Normal, but not the 15 s at Quick, which will pause once or twice.

**Drop** (`near.js`'s pattern, `KEEP = 25`). A wing goes 25 s after you leave it if the card holds more than its cap, oldest first. The caps are 240 MB in a headset, 160 on a phone and 640 on a page. These are my numbers, not measured. Figures and hall always stay, and one hidden object of each material stays so nothing compiles twice.

## 6. Key, files, sharing

**Key `wholebody`.** `body` is taken: `#body=on` is a headset setting (`05a-look-and-narration.js:73`).

```
packages/wholebody/
  main.js  wings/*.js      built
  data/                    our own only: figures, hall, joins
  src/sets/tree.js         places, rails, bridges: pure, tested in Node
  src/engine/              e4 the hand, e7 the wings
  src/wings/*.mjs          mount, clock and sets of each
```

`HOST.wing` goes into the shell and `wings:` into `tools/engine/story.mjs`. The tree, hand and loader stay in the package, written with no story names in them, until a second story wants them. That way tuning needs no app release.

**Link:** `#wholebody&at=liver&z=-4.6`, optionally `&who=m&look=glass&net`. It opens there, with its wing loaded behind the loading card.

**`collab.state()`:** `{ v: 1, who: 'f', at: 'liver', z: -4.6, look: 'closed', net: false, ts, h }`. It holds the goal only. Turn, pan, speed and loading are each device's own.

DECISIONS
1. The world is one frame in metres with its origin on the hall's floor at Vienna's airport, the flu story's own frame.
2. A view is a figure, a place, z (log10 of the picture's width in metres) and a turn; the place and z alone name it for links and rooms.
3. Every rail narrows all the way down; where a giver's way goes out and in again it becomes two branches, so the flu story's splits into nose (to the virus) and airway cell (to the nucleus).
4. A giver's sets are driven through the existing TRIP.own by a mount { at, pin, q, s }, with its sets unchanged and its size changed by at most 8 %.
5. A rail is a wayPath whose clock is length, where one tenfold of zoom equals 2.3 view units of pan or 60 degrees of turn (30 in a headset).
6. Between organs the view goes up to where the seat is clear of the skin, across on the curve of van Wijk and Nuij, and down again.
7. Speeds are Calm 0.15, Normal 0.3 (the start) and Quick 0.6 tenfolds a second, on dive3's own rule scaled, one limit for every input.
8. Any touch stops the view within 0.25 s, and the wheel's goal never runs more than 1.5 s ahead.
9. Pressing the chosen organ again skips the flight through a short dark, or at once in AR.
10. Givers' sets are pasted by our build into wing files of their own scope, fetched on demand; their data is fetched from the giver's folder and never copied.
11. Our story and the infection and muscle wings share one FX light; dive3 and cdk5live keep their own light inside their wings.
12. A wing starts when its organ is chosen or has been the aim for 0.4 s, and its files come one level at a time.
13. The zoom never passes a level that is not ready: it eases to a stop at the level above, says what is coming, and goes on by itself.
14. Wings are dropped oldest first, 25 s after leaving, once the card holds over 240 MB in a headset, 160 on a phone or 640 on a page.
15. The package key is wholebody, because #body is already a headset setting.
16. The shell gains HOST.wing and the build gains wings; the tree, the hand and the loader stay in the package until a second story wants them.
17. The shared state is { v: 1, who, at, z, look, net, ts, h }, the goal only, with no FORMAT change.

NEEDS
Figures: for each of the two bodies a table SEATS[who][organ] = { at: [x, y, z] in metres of the hall's frame, q: quaternion, s: 0.92 to 1.08, view: { az, el, z } }, for the five organs and every organ that can be picked.
Figures: FIGURE.hit(ray) giving { who, organ, point } in metres, and a param figure_open (0 to 1) that the rail drives between z 0 and the organ's exit width (10 to 21 cm), so no closed skin is ever passed. In glass mode the same rail works with figure_open at 0.
Organ branches (liver, nose, brain, muscle, heart): rail keys [[place in metres, metres a view unit, turn, giver's second], ...] with widths that only fall, plus the floor z, the turn limits and pan room by z, and the sentence at the floor.
Organ branches with a scene mount (muscle, heart, brain): for every set taken { unit: metres a unit, at, q, lw: [in start, in full, out start, out full] }. Known today: brain 0.088, neuron 4e-4, synapse 1e-6, growth cone 8e-6; muscle's units have to be restated in metres.
Nose: the lining at z -4.3 must look right with the giver's clock jumping from about second 172 to 190 (virus) and to about 273 (nucleus); the nucleus needs a cut wall, because the story's own way through the gate narrows and widens again.
Hall and Vienna: a ground patch at the airport. It lies 14.9 km east and 9.1 km south of the middle of dive3's 30 km city picture, so right at its edge. Also the trunk's rail keys from z 1 to 6.6 and the turn from looking down (90 degrees) to level.
Globe: airports3d's SETS.world as a scene level with unit 6,371,000 and at the Earth's middle, its params with the network off and on, and a headset version of its files with a size in MB.
Light: one FX (fxLight with FXMELT) handed to the wings, and the backdrop, key and exposure that D3 and LK must match where they meet it (figure to liver, figure to brain), over at most 0.5 tenfolds.
Networks: a function net(at, z) giving the network of that place and size or the reason there is none, and the wing its data comes in.
Screens: the organ chips, the speed switch, the ring and line while a wing comes, and buttons for one step out and for back to the figures. They call TREE.go(at, z), TREE.stop() and TREE.pose, which gives { f, lw, q, at, z }.
Frame budget from every part: at most 150,000 triangles and 22 draws on show, and 200,000 triangles while two levels overlap.

WORK
{"what":"The tree of places: rails, forks, bridges between organs, exit widths, link and state reading, with its own Node test (even speed, no step outwards, seat outside the skin of both figures)","size":"medium","reuse":"wayPath and TRIP.own in tools/engine/e1_head.js; the rest new"}
{"what":"The hand: three speeds, wheel, pinch, stick, press, pan limit, stop on touch, skip through the dark, following in a room","size":"medium","reuse":"packages/dive3/src/engine/e4_explore.js (diveWalk, ts and h) and packages/soil3d/src/engine/e4_explore.js (own pose, glide, veil)"}
{"what":"HOST.wing(key, name) in the shell: fetch, put together, run, refuse another version's file; its line in the story group, a smoke block, one release","size":"small","reuse":"tools/shell/index/09-story-loading.js (loadLate, loadSrc, loadAside)"}
{"what":"wings in the story build: scoped files, only the words they use, params baked along the clock, fingerprints of the giver's files, --check and --uses, check.mjs reading them","size":"medium","reuse":"tools/engine/story.mjs, slim.mjs, slices.mjs, uses.mjs"}
{"what":"The wing loader: building a set after the story has opened within 2 to 4 ms a frame, sending and drawing it once unseen, holding the zoom, counting memory, dropping and coming back without compiling again","size":"large","reuse":"loadSet, sendFind, sendTurn, sendAsk and sendDraw in tools/engine/e7_app.js; the pattern of packages/airports3d/src/sets/near.js"}
{"what":"The dive mount: diveApply for a given turn and pan, with stand-ins for the levels not taken","size":"small","reuse":"packages/dive3/src/sets/dive.js and packages/dive3/src/stubs/stand.js"}
{"what":"The scene mount and the way mount, each wing with its own params object, clock and labels in the shared label layer (one small opening in tools/engine/e3_story.js)","size":"medium","reuse":"TRIP.level and TRIP.names; the rest new"}
{"what":"The trunk's rail from the Earth to the two figures, and the ruler and ladder on it","size":"small","reuse":"wayRuler; keys from packages/infection/src/sets/way.js"}
{"what":"Headset runs: each hand-over, each wing loading while one moves, memory with two wings held, and a worn comfort try of the three speeds and of turning","size":"medium","reuse":"tools/bench/bench.mjs"}

RISKS
The 3 s a set and the megabytes on the card are estimates from file sizes and one story's opening; if loading beside a running scene costs frames in a headset, the waits get longer or the figures have to stand still while a wing comes.
No total graphics memory limit of the Quest 3 is known to us; the 240 MB cap is a guess to be tried early with the muscle and heart wings held together (about 170 MB before the figures and the hall).
The muscle sets were made for FX without its cuts and patch the makers' shader text; under the shared FX some patches may find nothing, so test-extend must be run on the wings too.
Three families of light meet at the figure, and a visible jump of colour at the liver or brain hand-over would break the flu story's look.
Turning the world by up to 18 degrees a second in a headset may be uncomfortable; dive3 turns nothing there. Only a worn try can tell.
A change in a giver's set or data reaches our wings: the build tools must list them as takers, or a wing is refused until it is built again.
On main, a wing whose giver is not there yet (muscle, cdk5live, until their authors agree) stays shut with a sentence, so two of the five organs would end at the organ's surface.
Checked only in numbers: the crossings use front views of the woman; the man, views from behind and the open body are not checked, and nothing was drawn.

QUESTIONS
