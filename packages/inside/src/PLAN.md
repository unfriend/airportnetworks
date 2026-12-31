# Inside us: the plan of the full body explorer

26 December 2026, branch `fullbodyexplorer`, package `packages/inside`. Numbers marked *est.* are estimates; nothing here has been measured on a headset yet.

**How sizes are written.** *w* is the power of ten of the picture's width in metres: 0 is one metre, -3 a millimetre, -6 a micrometre. One step of w is "ten times closer".

## 1. What it is

You stand in a bright, quiet hall. On two low round bases stand a woman and a man, closed, calm, eyes shut, made like fine unglazed porcelain. Behind them a wall of glass shows an evening park in Vienna, where the big Ferris wheel turns slowly. On an arrivals board, in place of flights, stand organs, their real sizes and how deep each one goes: *Liver, 25 cm, all the way down*.

Colour exists only inside the two. You point at her belly and *Liver* lights up beside it. You press. She opens like the head in the flu story: a front grows over the skin, and behind it lies a wet, warm, crowded inside, with a real cut edge of skin, fat, muscle and rib. The view glides to the liver and rests. You zoom on, as slowly as you like: the liver's skin, its small six-sided districts, plates of cells with blood between them, one cell, its nucleus, the thread of DNA. No cut, no story change.

Then you zoom out. The liver closes behind you, the hall is there again, the roof slides open and you rise over the meadow, the city, the Danube and the whole living globe with its ships, planes and northern lights.

Back in the hall you press *Glass*. The hall goes dark and the two become glass people with glowing vessels and one solid organ. You press *Network*, and lit cords join the organs whose sugar use goes together from person to person. The switch stays on: at every size it shows the network that belongs there, or says why there is none.

## 2. Your words, and where each is met

| You said | Met by |
|---|---|
| "one or two (male and female) standard humans" | Two figures over the Human Reference Atlas woman and man (section 5) |
| "continuously interactively zoom ... into all parts that we already have" | One world in metres. Five ways to the bottom, five shorter ones, the rest seen close (3, 6) |
| "smoother and slower or with a speed setting" | *Calm, Normal, Quick*; never faster than ten times in 1.7 s (7) |
| "a starter page where you can select ... an organ" | The hall is that page: press the body or the board (9) |
| "select the nose and you can zoom into the infection scene" | The flu story's own levels (6) |
| "the globe that the new airports uses with all its nice little additions" | It is the top of the world (4) |
| "closed at first but can be opened like the flu head and also be switched to glass mode" | Nothing opens until you choose (5) |
| Five organs deep: liver, nose, brain, muscle with nerve, heart | Section 6 |
| "the zoom into vienna from B and then ... an arrivals hall that is clean like a clinique and there we examine the figurines" | Sections 4 and 5 |
| One network switch at every size | Section 8 |
| "the visual fidelity of the flu story" | Every level must pass a look gate beside the flu story's frame of the same size; one that fails is rebuilt or left out (12) |

## 3. The world

One frame in metres; its origin is the hall's floor between the two figures.

| Place | w | Set, from | State |
|---|---|---|---|
| The living globe | 7.2 to 6.15 | `world`, `airports3d` | fit |
| Alps, Danube, clouds | 6.3 to 4.6 | `globe`, `region`, `dive3` | fit |
| Vienna | 4.6 to 3.0 | `city`, `dive3` | fit |
| Park with the Ferris wheel | 3.0 to .7 | `park`, `dive3` | fit |
| The hall | roof seen from 3.4, inside from .8 | `hall` | new |
| The figures and their organs | 1.9 to about -1 | `shell`, `organs` | new |
| **Liver:** skin, lobules, cells, one cell, nucleus, DNA | -1.2 to -8.4 | `liver` to `helix`, `dive3` | exists; hand-over new |
| **Nose:** cut head, lining, hairs and slime | -.3 to -5.5 | `head`, `carpet`, `gel`, `cell`, `infection` | exists; straight way new |
| end A: the virus at the cell's door | to -6.7 | `virus` | thin |
| end B: the nucleus | to -5.7 | `core` | thin |
| **Heart:** beating heart, wall, net of cells | -.9 to -3.7 | `heart`, `muscle` | fit |
| inside one heart cell | -3.7 to -5.2 | ours | new |
| the engine (sarcomere), the motor protein | -5.2 to -7.9 | `sarco`, `head`, `muscle` | fit |
| **Muscle:** opened right arm | -.3 to -.7 | `arm`, `muscle` | fit |
| cut through the biceps, bundles, fibres | -.7 to -3.5 | ours | new |
| end A: nerve ending, one channel | to -7.3 | `gap` | relight |
| end B: engine, motor protein | to -7.9 | `sarco`, `head` | relight |
| **Brain:** skull cap off, folds and vessels | -.3 to -2.2 | `brain`, `cdk5live` | redress |
| block of cortex | -2.2 to -3.8 | ours | new |
| one nerve cell, one thorn | -3.8 to -5 | measured cell, `cdk5live`; its neighbours ours | redress, new |
| synapse, its receptors | -5 to -7.4 | `synapse`, `cdk5live` | redress |

DNA (`dive3`) can also be reached under every other cell with a nucleus, without the liver's gene label. The cell's power station and its turbine (`future`) come under liver, heart and muscle later.

## 4. From the globe to the hall

**The globe** keeps relief, clouds of one real day, ships, smoke, lightning, northern lights, spacecraft, wind turbines, balloons, icebergs, whales, squid-boat lamps and planes. With *Network* on you can press an airport, see its routes and towers, and find a path between two airports. Communities, closures and the approach to other places stay in *The living network*; a line says so. In a headset it is lighter: 46,000 ground triangles instead of 90,000, and 250 planes.

**One time of day.** The world stands at one summer evening in Vienna. So the sun never races across the planet while you zoom.

**Heading in.** First the ball turns until Vienna faces you, at no more than 30 degrees a second (6 s from the far side), then the picture narrows. Between w 6.30 and 6.15 it gives way to *All the way in 3*'s Earth, which was made from the same maps and the same day's clouds.

**Down.** Region, city and park are those of *All the way in 3*, without the picnic. The hall's white roof shows from w 3.4. An 8 x 8 m roof window slides open between 1.5 and 1.1, you pass it at .80, and it is shut above you at .45. This arrival plays in a headset too; no stretch is skipped.

**The hall** stands on the Prater meadow where that map lands (48.2155 N, 16.3946 E), 30 x 30 m and 7.2 m high: one pale seamless floor with a soft mirror, a glass front, a frosted wall with moving leaf shadows, white panels, a lit ceiling. The arrivals board, one row of seats, one suitcase and a sliding door keep it an arrivals hall. No beds, no instruments, no crowd. A line says: *The meadow is real. The hall is ours.* Why not the airport: it lies 16.5 km away, where the ground is a blur today. Section 13 has the price of the other choice.

## 5. The figures and their three states

**Closed.** The atlas gives the trunk, arms and legs, because its skin was shaped round these very organs. (A plain model body is 10 cm too shallow for hers; inside the atlas's own skin nothing sticks out, so no organ has to be squeezed.) Heads, hands and feet are modelled anew over MakeHuman, our open body model, and joined on. Everything is then sculpted as porcelain: eyes closed, hair in masses, a thin fitted top and shorts whose edges are modelled, one smooth form beneath. She is 1.66 m tall, he 1.82 m; they stand 1.1 m apart, facing you. They do not move; a drag turns the base, never the hall.

**Opened.** Chest and belly open across the whole front, from the collarbones to the pubic bone. What lies there is one filled section, like the flu head, not organs in a dark box: diaphragm, back wall, lining, fat in every gap, the fat apron folded aside. Ribs, breastbone, skull, arm bones and diaphragm come from the skeleton we already have in `future` (from one man, fitted to each body); the pelvis is each body's own. Four openings: trunk, skull cap, midline of the head (nose), right arm.

- When you zoom, how far a figure is open depends only on the picture's width (from 1.4 m to 56 cm), so it runs back exactly and you never pass through closed skin.
- When you press *Opened*, it takes 2.4 s; *Closed* takes 1.8 s.
- Before the first opening one line says that it shows the inside of a body.

**Glass.** Glowing vessels cannot show on white: that is physics. So the hall falls to about 15 % of its light, like a room for reading X-rays, and the back half of each figure is dark glass that carries its own night. The skeleton is an outline, the chosen organ solid and lit. In AR we cannot darken your room, so glass will look weaker there.

**Fitting.** Our better heart, brain and arm replace the atlas's. They are resized to each body (heart about .85 of its size for her and .92 for him, brain .90 and .95, *est.*). Below the organ's surface everything has its true size. The liver keeps the atlas's shape and takes *All the way in 3*'s surface within 3 cm of where you go in.

**Said on the panel.** The nose section, heart, brain and arm are the same model in both bodies. The atlas woman's placenta is removed. Outer sex organs and testes are not shown.

## 6. The ways down

| Way | Enters at | Best thing on it | Hardest work |
|---|---|---|---|
| Nose | the soft palate, in profile | the moving lawn of hairs | a way that only narrows; two views thinned from about 225,000 triangles to 140,000 |
| Liver | front of the right lobe | no gap down to DNA, 4 nm wide | *All the way in 3* turned to face you, with its own light |
| Heart | front wall of the left chamber | it beats in the chest | the inside of a heart cell |
| Muscle and nerve | right biceps | the nerve ending, and the engine that pulls | a true-size cut through the biceps |
| Brain | the area that moves that right arm | a real, measured nerve cell | five of six levels new or redressed |

- The figure stays upright; the liver's levels turn to face you.
- The healthy nose lining is a stop of its own. The ladder then says *A flu virus arrives (The stowaway)*, so nobody takes it for normal.
- The measured nerve cell may be shown here since your word of today, "we can use it here too". The panel says it comes from another person's temporal lobe, taken out in an operation.
- Ambient movement (hairs, blood, heartbeat) goes on at every stop.
- **Every level fills the picture.** Muscle engine, nerve cell and synapse float in empty dark rooms today; they get their neighbours.

**Shorter ways, after the five:** ovary to the egg (`ovary3d`), bowel to its wall (`micro3d`), lung to a small airway (`exposome3d`), blood to the red cell and haemoglobin (`starter-film`), skin to its cells (`pass3d`). **Seen close only:** kidneys, pancreas, spleen, gallbladder, stomach, bladder, womb, prostate, eyes. There a line says *We have the shape of this organ, nothing deeper yet*, and offers *a general human cell (not a kidney cell)*, which is *The living cell*.

## 7. The zoom and its speeds

| | Tenfold in | Figure to organ | Figure to a liver cell | Figure to DNA | Earth to figures |
|---|---|---|---|---|---|
| Calm | 6.7 s | 9 s | 36 s | 58 s | 56 s |
| **Normal** (first) | 3.3 s | 5 s | 18 s | 29 s | 28 s |
| Quick | 1.7 s | 2.5 s | 9 s | 15 s | 14 s |

The flu story's hand peaks at 7 to 14 powers of ten a second; here .15, .3 and .6 are the limits for wheel, fingers, stick, buttons and rides alike, in and out. It gathers speed and eases out. A touch stops it within a quarter of a second. The wheel's goal runs at most 1.5 s ahead. Sideways movement and turning count as distance too, so nothing rushes past.

From one organ to another the view rises until it is clear of the skin, crosses, and goes down again (4 s at Normal). Pressing the chosen organ again skips the flight through a short dark.

## 8. The networks

| Size | What the switch shows |
|---|---|
| Globe | 3,214 airports; all 18,858 routes on a page, the busiest in a headset (the card says so) |
| Over Austria | Vienna's 139 direct routes, laid over *All the way in 3*'s map |
| City | five underground lines and 29 trams, 451 stations; the way from each to the hall |
| Park, hall | off: "From here on it is streets and people." |
| Body (turns to glass) | 11 organs, 25 links, one network for both figures |
| One organ | its own links: liver 4, heart 9; the brain has a network of its own, 63 regions and 124 bundles. **Off** for nose ("not measured"), arm ("the scans measured the buttock muscle"; nerves and muscles instead) |
| Tissue | liver: 110 real cells, 210 neighbour links. Muscle: one nerve cell and its fibres. Brain: 900 of the measured cell's 10,893 touch points. Heart: 657 drawn cells and the beat that runs over them. Nose: off |
| Cell | 9,905 proteins at their address, 900 of 98,292 links; in the nose also the 1,184 flu is known to hold |
| Machine | nine small named networks, 9 to 44 proteins: nucleus gate, albumin gene, synapse, nerve ending, both engines, the seam of two heart cells, a muscle fibre's skin, the flu virus |
| Molecule | off: "Here you see the meeting itself." |

**Three corrections.** The liver's "real contacts" are neighbours by distance. The body network has 8 negative links among its 25. The "healthy volunteers" network is only the leaner part of them and was read off a figure, so we do not use it.

**The body's line:** *Across 658 scans, 417 of them of people with cancer: where one organ takes up more sugar, a linked one tends to take up more (blue) or less (red, dashed), the other organs allowed for. Not wires, not signals.* We know of no measured protein network of one organ alone; the panel says the protein map is the same for every cell. From the organ inwards nothing turns to glass; the place dims to 45 %. Where it is off, the switch stays on, greyed, with its reason and a button to the nearest network.

## 9. What one does

**The hall is the start page.** Five names stand beside the figures, visible without pointing. The board has three groups: *all the way down*, *part of the way*, *seen close*. One press goes to organ size and rests; *All the way down* rides on by itself.

| | Sees first | Zoom | Turn |
|---|---|---|---|
| Page | both figures, panel left, ladder right | wheel, + and -, ladder | drag |
| Phone | figures above, panel below | pinch | drag |
| VR | the hall at life size, figures 2 m ahead | right stick, ladder | trigger drag, stick sideways |
| AR | the same two on your own floor, no hall | the same | the same |

- **Always in reach:** *Closed / Opened / Glass*, *Network*, *Out*, *In*. The panel holds the speed, one card a size and the line *Earth > Vienna > The hall > Her liver > One cell*; each word is a way back.
- **In a headset** the hall has a second stop one step out, *As figurines*: the two 75 and 82 cm tall, bases risen until their heads are at your eye height. Nothing ever comes nearer than 35 cm to your seat, and nothing gives way to your head.
- **Shared room:** place, size, look, network, chosen node and the turn of each base are common, and the last hand leads. Speed is each person's own.
- **Later:** a spoken tour of about three minutes.

## 10. Loading, memory, frame time

**Aim:** 90 pictures a second on a Quest 3 (11.1 ms each), never under 72. At most 140,000 triangles and 22 draw calls (separate things sent to the graphics chip); 180,000 for the moment two levels change places.

| On show in a headset | Triangles | Draws |
|---|---:|---:|
| Globe, network off | 70,000 | 13 |
| City | as in *All the way in 3*, at 90 Hz | |
| Hall, both closed | 45,000 | 11 |
| Hall, both opened | 117,000 | 19 |
| Hall, both glass, body network (5,000) | 132,000 | 21 |
| One figure open, one organ fine, hall coarse | 130,000 | 18 |
| Cut head, hall coarse, rest of the figure coarse | 139,000 | 18 |
| Any deep level, with its network (25,000) taken out of it | 140,000 | 22 |

What makes it fit: the second figure leaves between w -.2 and -.35, before that the hall drops to its 4,500-triangle form, and by -1.05 it is gone. A page may draw three to four times as much.

**Data** (*est.* where new): start 8 MB. Then, when you go there: nose 7.6, liver 7.0, heart 4.6, muscle 7.7 (1.5 of it the heart's too), brain 14, Vienna 10.8, globe 4.8 (page 11.8), protein map 1. About 65 MB in all for a headset, more on a page, fetched from the other stories' folders, never copied. A button *Keep everything on this device* serves schools and events.

**While it comes** the view eases to a halt above the missing level, a ring fills, a line names what is coming, and the zoom goes on by itself. **The plain conflict:** the liver's six levels need about 19 s on a first visit (*est.*); that fits Normal, not Quick, which will pause once or twice.

**Memory:** parts are let go, oldest first, above about 240 MB in a headset (a guess, tried early).

## 11. Data, credits, permissions

- **Open, credit travels with it:** Human Reference Atlas woman and man, BodyParts3D, Rodero heart, H01 nerve cell (all CC BY 4.0); OpenFlights; NASA, NOAA, JAXA; Sentinel-2 cloudless, basemap.at, Stadt Wien; Protein Data Bank and MakeHuman (free).
- **Missing in `NOTICE.md`:** the atlas *woman*, and thanks to the Visible Human Project, whose donors the atlas bodies come from (wording not checked).
- **Open before `main`:** terms of the two averaged brains (FreeSurfer, MNI) and of the Human Protein Atlas; five groups' word: protein map, liver cells, organ network, ovary, bowel wall.
- **`main` waits for more than that:** none of the 3D stories we take from is on `main` yet. Until they are, the explorer lives on the test site.
- Not used: tissue pictures or ids of donors, the tour's invented protein map, the muscle authors' disease layers, the endotype module, the CDK5 map.

## 12. The work, in steps

Seven builders have been at work side by side since 15:35 UTC today. The steps are the order in which their parts are judged and joined; **nothing is joined before step 1 has passed.** Every level passes one gate: a still and ten seconds of movement beside a photograph or micrograph and the flu story's frame, judged by a fresh pair of eyes.

| Step | You can look at | Size | Test |
|---|---|---|---|
| 1. Look study | Six full-size pictures: both closed in the hall; her trunk open; both as glass; one close crop of each | large | Beside the flu frames at 116 and 141.5 s. Fails: rebuilt, not tweaked |
| 2. First whole way | Hall, woman, nose, virus and back, with speeds, panel and loading | large | Pictures at every .02 of w, in and out, base turned 120 degrees and raised; a Quest 3 run with no picture over 13.9 ms, also while the nose loads |
| 3. Top of the world | Globe to hall without a cut | large | The change of the two Earths and the roof, picture by picture; page, VR, AR |
| 4. The liver, and the man | Both bodies down to DNA | large | Colour across the hand-over; the man's nose; both on a headset |
| 5. Heart, then muscle and nerve | Two more ways | large | The gate for each new level; a level that fails ends its way there, and says so |
| 6. Brain | The fifth way | large | The same; the cortex block first |
| 7. Networks | The switch at every size | large | Every link looked up in the source; the cost with it on and off |
| 8. The shorter ways, words, sounds, shared room, keep on device | Everything pressable | medium | `check.mjs`, a smoke block, a two-device round |
| 9. Second pass | What fresh critics found worst, mended; then the whole way on the Quest 3 | large | At least 72 at all times, 90 in general; a list of what is still weak |

## 13. Risks

1. **The opened trunk** is the hardest picture. If it looks like a plastic teaching model, the bar is missed whatever comes below.
2. **Loading beside a running picture** has no example here: the stories we take from build each level in one piece. Step 2 measures this first. The way out is a short dimmed hold at the organ.
3. **Two kinds of light** meet at the liver and in Vienna; a jump of colour there would show at once.
4. **The brain way** is mostly new.
5. **Comfort in a headset** (Normal doubles things every second, the ball turning, the passage through the roof) can only be judged worn.
6. **The hall at the airport instead** would need new land, runway and terminal round it, a 16 km sideways glide, and the hall's light and window made again.
7. **The six small networks** rest on lists from general knowledge; a scientist must read them.
8. Vienna was measured at 90 pictures a second facing north; ours looks north-east and may show coarse blocks.

## 14. For the builders

**The contract** is `packages/inside/src/SPEC.md`. This plan changes it in these points; they go into it before anything is joined:

1. w = lw + .30 on every device, not on a page only.
2. An organ's levels hang on the figure's current root (place, turn, base height) and, for the arm, on its pose. Fits on three axes are baked into our own model files; the 8 % limit holds only below the surface.
3. `fit.json` starts at size 1 inside the atlas's own skins; .88 and .94 go.
4. `*_open` is a pure function of lw on a zoom (from .15 to -.25 in w), of time only from the switch.
5. Section 6 takes the budget table above; opened, a figure alone may have 80,000 triangles.
6. A wing (a giver's sets as a file of their own) receives `{ K, FX, MODELS, WORLD, MARK, TEXT, GL, XR, APP }`, keys its sets `<wing>:<set>` and prepares on the main thread at first. A set that builds for over 20 ms gets sliced building (`SETS.x.bits`) in its own story.
7. The liver's wing gets seat, unit (.45 m, not .36) and turn passed in, one backdrop at a time, and stand-ins for `bodyOpen` and `BODY_HOLD`.
8. Brain sets move to our `FX`; only the `dive3` levels keep their own light.
9. Rails are built with `soft` .1 or less; the ball's turn has its own limit of 30 degrees a second.
10. One state: `{ v: 1, who, at, lw, look, net, sel, tw, tm, ts, h }`, `COLLAB_V` 1, no new `FORMAT`.

**Where things are:** the way and levels `tools/engine/e1_head.js` (`wayPath`, `TRIP.own`, `wayRuler`), the hand `packages/dive3/src/engine/e4_explore.js`, `diveApply` `packages/dive3/src/sets/dive.js:344`, set building `tools/engine/e7_app.js:1239`, the flu head `packages/infection/src/sets/head.js` and `hall.js`, the skeleton `packages/future/src/models/body.mjs:357`, brain fit `packages/pet3d/src/models/body.py:84`, organ network `packages/pet/src/sets/data.js` (`full`). Tools: `tools/story/shot.mjs`, `film.mjs`, `cost.mjs`, `seat.mjs`; headset: `bench.mjs whole inside`.

**Branches:** `inside-hall`, `-shell`, `-organs`, `-flesh`, `-brain`, `-outside`, `-zoom`. GitHub has `fullbodyexplorer` up to `bec6fa77`; the four commits after it and these seven branches are on this machine only, until the main conversation pushes.