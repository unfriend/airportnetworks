**Measure.** Z = log10 of the picture's width in metres, as in dive3. The flu story's lw is Z - .30. Anything marked "new" does not exist today.

## The start: the hall is the page

The card opens on both figures in the bright hall, 1.15 m apart, 1.66 and 1.82 m tall. There is no menu before them.

| Seconds | What happens |
|---|---|
| 0 to 2 | Both stand closed, breathing slightly |
| 2 to 5 | The woman opens from the navel outwards (the growing cut front of `packages/infection/src/sets/hall.js:26`) |
| 5 to 8 | The man turns to glass from the feet up; the hall's lights go down |
| 8 to 10 | Both close, the lights return, five names stand beside them: nose, brain, heart, liver, muscle and nerve |
| 10 | "Press a place, or pick one from the list." |

Any press, wheel or stick ends the opening at once. It is a one-chapter timeline that falls into explore mode by itself (`tools/engine/e7_app.js:383`).

**Choosing**
- **On the figure.** Pointing at a closed body lights the organ softly through the skin and names it. One press glides to organ size (Z -.7) and stops there. A closed figure opens by itself around that organ and closes again behind you.
- **In the list.** Five cards with pictures under *All the way down*, then chips under *A close look*. Resting on a name lights the organ on the figure.
- **By zooming alone.** The zoom goes to what the pointer or ray is on. With nothing under it, it stops at the whole trunk (Z 0): "Point at a place to go further in."

**A close look** covers what the atlas holds: lungs, airway, kidneys, spleen, pancreas, gallbladder, small and large bowel, bladder, eyes, spinal cord, spine and bones, lymph nodes; her womb and ovaries; his prostate. These have a hollow dot (the five have a full one) and end at organ size with "So far we can show the whole organ only." Stomach and gullet are not listed; one note says the atlas lacks them.

## What each device shows

| | Start | Panel | Zoom | Turn |
|---|---|---|---|---|
| Computer | both, Z .6 | left; ladder right, ruler below | wheel (.1 a notch), + and -, bead | drag |
| Phone upright | both, about 2.3 m across, upper 58 % | lower part, cards in two columns | pinch | drag |
| Headset VR | life size, 2.0 m ahead, feet on your floor, hall round you | left, as in every story | right stick up and down, bead, In and Out | trigger drag, stick sideways |
| Headset AR | the same two on your own floor with a soft shade; no hall | left | the same | the same |

## Controls

A strip that is always in view (on a page over the scene, in a headset in the panel's foot) holds *Closed / Opened / Glass*, *Network*, *Out*, *In*. The panel holds *Her / Him / Both*, the speed and *All the way down*.

**Speed.** The walk is dive3's (`packages/dive3/src/engine/e4_explore.js:26`) with top speed V: at most min(V, .2V + 2V times the distance left), gaining 2V a second. V = .6 is dive3's own rule.

| | Powers of ten a second | Growth in a second | Hall to organ | Body to liver cell | Earth to DNA |
|---|---|---|---|---|---|
| Slow | .15 | 1.4 times | 12 s | 35 s | 108 s |
| Medium (first) | .3 | twice | 6 s | 18 s | 54 s |
| Quick | .6 | 4 times | 3 s | 9 s | 27 s |

Going out runs at twice the chosen speed, never above .6: from a cell to another organ takes about 12 s at Medium. Any press on the scene stops a ride.

**Where you are.** One line on top of the panel: a small outline of the figure with a dot, then *The Earth > Vienna > The hall > Her liver > Lobule > Cell*. Each word is a way back. *In* and *Out* go to the next named size; key 0 is the hall.

**Ruler and ladder.** The flu story's (`wayRuler`, `tools/engine/e1_head.js:4709`), with two additions: the names change with the branch, and the spine is grey below the point where this way ends, so one sees beforehand how deep it goes. dive3's hit test (`e4_explore.js:157`) makes its bead a handle.

**Network.** The switch keeps your wish. Where nothing honest exists it stays on, draws nothing and says why; at the next size that has one, it returns. At body size it shows a closed figure as glass while it is on.

**The end.** The zoom eases to a halt, never bumps. Pushing on brings one line, for example "This is as far as our pictures of the heart go", with *Go on in a general human cell (not a heart cell)* where that exists, and *Back to her heart*.

**Glass against the bright hall is a real conflict.** Glowing vessels cannot show on white. So the hall's light falls to 15 % within 1.2 s while glass is on, like a room for viewing X-rays. In AR we cannot darken your room: the figure gets a dark blue filling (cover about .55) and will still look weaker than in VR.

## The panel's words

One card a size: a title of at most four words, two sentences (35 words at most), up to three numbers, one line on what is measured and what is drawn. About 40 cards for the way and the five organs, 15 short ones for the others: roughly 2,100 words. The matter comes from the stories' own panels (infection, dive3, muscle, cdk5live) and the organ lines of `BODYK`; the wording is new, in one voice. Lengths are computed from the models.

> **Her liver.** It cleans the blood that comes from the gut and makes most of the proteins that travel in it. *25 cm across in this body.* Shape: Human Reference Atlas. Colour and wetness: drawn.

## In a headset

- **One to one first.** A view unit is .45 m, as in the flu story, so Z -.05 is life size. From Z .9 to -.05 a headset stands at life size and the walk skips that stretch, since nothing would change.
- **What zooming means there.** The thing in front of you grows; the place you stand in never does. As you go in, the hall fades standing still, before the figure is 1.6 times its size (Z -.25). The chosen figure steps from 2.0 m to the usual spot (1.2 m ahead, .2 m under your eyes) at no more than .5 m/s. A thin ring on your real floor stays at every size, something that never moves.
- **Turns.** A figure turns on its spot before the way in, at most 30 degrees a second; below life size the way turns the view by at most 8.
- **The .35 m rule.** Parts are cut cleanly at 1.05 view units (.47 m) from where your head was when the scene was placed, never from the live head. You may walk up and look into the open chest; nothing gives way.
- **Hands.** Trigger: press or turn. Grip: the panel only (`life: true`), the rule for life-size stories. The stick waits while the shell's walking uses it. No A, B, X, Y and no double click.
- **Seated.** The figures stand on the real floor at full height; you look up a little.

## Shared rooms

Common: `{ v: 1, place, on, who, look, net, pace, z, ts, h }`. The figure's turn travels as the shell's shared view, so headsets in one room see one standing person.

The speed is common too: two people looking at the same spot must see the same size. Each person's own: panel tab, what they point at, camera effects, a page's camera.

The last hand leads, as in dive3; in presenter mode only the presenter's. A device still loading an organ waits at organ size, then follows.

## Story or explore

Explore only at first, plus the 10 s opening. *All the way down* on each deep organ is a silent ride with the panel's cards. Later: a narrated tour of about 3 minutes and seven stops over the same places. The mode button then reads *Opening again*.

**Card:** Experiments, on `dev`, kick *Explore a woman and a man*, length *Explore from the Earth to a molecule*.

**Names:** *Inside us* (recommended), *The open body*, *One body, every size*. *The living body* is taken by `pet3d`.

## Sound

Only effects that exist in `sfx.js`: `pick` for a choice, `whoosh` for a ride in, `rise` for the way out, `clink` for glass, `link` for the network, `step` for the rest, and `heart` once when the heart fills the view. No hum in the hall, no lasting heartbeat, no voice. All unheard so far.

DECISIONS
1. The hall with both closed figures, 1.15 m apart, is the start page; a 10 s opening shows opened and glass once, ends closed, and any press skips it.
2. One press on an organ or its name glides to organ size (Z -.7, 6 s at Medium) and stops; going deeper is by hand or by the button All the way down.
3. A closed figure opens by itself around the chosen organ on the way in and closes on the way out; Closed, Opened and Glass is one switch for both figures.
4. Five organs carry a full dot (all the way down); about 15 others carry a hollow dot and end at organ size with a line saying so.
5. Three speeds, .15, .3 and .6 powers of ten a second, use dive3's eased walk; Medium is first on every device, and the way out runs at twice the speed, never above .6.
6. The walk is measured in powers of ten a second on a tree of places (globe, Vienna, hall, then one branch an organ), replacing the flu story's hand, which is limited in story seconds.
7. The you-are-here line has a figure outline with a dot and up to 6 pressable steps; it replaces the flu story's row of 10 stop chips.
8. The ruler and ladder are the flu story's, with names per branch, dive3's draggable bead and a grey spine below the point where the way ends.
9. The network switch keeps the wish across sizes, says its reason where nothing is drawn, and shows a closed figure as glass at body size while it is on.
10. While glass is on, the bright hall dims to 15 % within 1.2 s; in AR the figure gets a dark filling of about .55 cover instead.
11. In a headset the figures stand life size, 2.0 m ahead on the real floor, and Z .9 to -.05 is one shelf at 1 to 1 that the walk skips.
12. In a headset only the thing in front of you grows: the hall fades standing still by Z -.25 and a still ring on the floor remains at every size.
13. The package is a life-size one (life: true): the grip carries the panel only, the trigger and the right stick turn and zoom.
14. In a shared room place, figure, look, network, speed and target size are common (COLLAB_V 1), the figure's turn is the shell's shared view, and the last hand leads.
15. The first version is explore only, with no recording; a narrated tour of about 3 minutes and 7 stops can follow over the same places.
16. It stands on the Experiments screen, on dev only until the authors agree; suggested name Inside us.
17. The panel's text is about 55 cards and 2,100 words, one card a size, rewritten in one voice from the stories' own panels.
18. Seven existing sound effects, nothing continuous, no voice.

NEEDS
From the zoom part: one number Z (log10 of the picture's width in metres, lw + .30) with places as a tree; PLACE(place, on) returning { path, stops: [[key, Z]], end: { z, why, next }, focus } and HAND.go(place, z), HAND.at, HAND.stop(), HAND.pace (.15, .3, .6). The walk drives Z, never story seconds.
From the zoom part: turns of the view kept to 30 degrees a second at life size and 8 below it in a headset, and a shown Z that may skip the shelf .9 to -.05 there.
From the figures part: sets human_f and human_m in metres, soles on y 0, facing +z, with params look_open (0 to 1, the cut front from the navel), look_glass (0 to 1), window (organ, radius in metres) and lit (organ, 0 to 1, glow through closed skin).
From the figures part: 3 to 6 pick balls an organ, [x, y, z, r] in metres in the figure's frame, written with the model file, and an anchor for each name on the skin.
From the figures part: a decision on what the closed figures wear; an offline picture of each organ in the opened look, 160 x 160 px WebP, about 8 KB each, 150 KB in all.
From the hall part: params hall_a (0 to 1, fades without scaling), hall_light (1 to .15) and a clean floor plane at y 0; in AR only a contact shade under the feet is drawn.
From the hall part: a stretch above Z .9 in a headset in which the hall never scales round the wearer; it leaves first and comes back as a model seen from outside.
From the organs part: the named sizes of each of the five branches with real widths in metres, so that ladder, steps and cards share one list, and each branch's true end with its reason in one sentence.
From the networks part: net(place, z) returning { key, name, a } or { why } (at most 15 words), and the wording limit for the panel's small print.
From the loading part: at the start only figures, hall and ruler (target 12 MB, 12 s on a Quest 3); states 'not here', 'coming 0 to 1' and 'ready' for each organ, so the ride can wait at organ size; Earth and Vienna fetched from Z 1.2 outwards.
From the general cell (ppicell3d) as an end level: a place 'cell' reachable from any organ's end, with its label 'a general human cell'.

WORK
{"what":"Hand on a tree of places: walk with three speeds, target, stop, ride, faster way out, zoom towards the pointer or ray","size":"medium","reuse":"packages/dive3/src/engine/e4_explore.js (diveWalk 26, diveTarget 36, bindCanvas 181) and e2_scene.js (diveSticks 92)"}
{"what":"Picking organs on the figure: hover glow, name, press, dots with names","size":"medium","reuse":"packages/pet3d/src/engine/e4_explore.js (PICK 74, pickWith 75, choosePick 87, updateExtraLabels 90)"}
{"what":"Start list with pictures as a new kind of panel row, drawn twice (HTML and canvas)","size":"medium","reuse":"new, inside the PANES rows of tools/engine/e4_explore.js and e6_panels.js"}
{"what":"The you-are-here line with outline, dot and steps, both twins","size":"small","reuse":"new"}
{"what":"Strip with look, network, In and Out on the page and in the panel's foot","size":"small","reuse":"chips and drawFoot of tools/engine/e6_panels.js, xrModeBtn hook (e6_panels.js:825)"}
{"what":"Ladder with names per branch, grey spine below the end, draggable bead","size":"medium","reuse":"wayRuler in tools/engine/e1_head.js:4709; scaleHit in packages/dive3/src/sets/scale.js:110; ladder presses in packages/dive3/src/engine/e5_xr.js:22-37"}
{"what":"Headset placing: life size on the floor, step to the usual spot, shelf at 1 to 1, still floor ring","size":"large","reuse":"packages/picnic/src/engine/e5_xr.js (xrPlaceLife 9), xrFloor and xrFloorRead in tools/engine/e5_xr.js, the usual spot from xrPlace"}
{"what":"Opening of 10 s that falls into explore mode, address links (at, z, who, look, net)","size":"small","reuse":"packages/infection/src/engine and tools/engine/defaults/film/*, defaults/e7_app.js initEnd"}
{"what":"Shared state with COLLAB_V 1 and the figure's turn as the shared view","size":"medium","reuse":"packages/dive3/src/engine/e4_explore.js:86-103, collabState and collabApply parts, XDEF"}
{"what":"About 55 panel cards, 2,100 words, checked against the stories' sources","size":"large","reuse":"texts of infection, dive3, muscle, cdk5live; BODYK organ lines; new wording"}
{"what":"Smoke block: choose, zoom, end notice, network off with a reason, state there and back, 0.35 m from the seat","size":"medium","reuse":"tools/smoke blocks for the free head and dive3; new cases"}
{"what":"Narrated tour, about 3 minutes (after the first version)","size":"large","reuse":"tools/story/score.mjs, tools/voice; new script"}

RISKS
Comfort of zooming in a headset is untested: Medium doubles what is in front of you every second, and no story has a measured comfort limit; Slow may have to become the first setting there.
Two life-size figures with a hall round them, seen from close by, may cost more than a Quest 3 has; the fill of skin at 2 m has not been measured.
Glass in AR will look weaker than on a page or in VR, because a passthrough picture cannot be darkened behind the figure.
The glow through closed skin and the window that opens by itself are two extra looks of the skin shader; if they cost too much, the glow goes first and only the name shows.
The ladder's letters fill one picture of 1024 px painted during the load; names for five branches need a second picture or a paced repaint when a branch loads.
Loading an organ after the start has no working example for whole sets; a slow network means waiting at organ size, and in a shared room people arrive at different times.
Below organ size the scene is the same for the woman and the man (the head's inside is male, the muscle's arm is male); the panel must say so or it misleads.
A life-size story leaves the grip to the panel, so nobody can take the heart into the hand; that may be missed and would need an exception to a rule.
The figure's height above the wearer when seated, the reach of the ray to small organs (eyes, prostate) and the sounds can only be judged on a headset.

QUESTIONS
How should the closed woman and man look? (a) Smooth like a figurine, no private details on the skin, the inner organs shown truly once opened or in glass (Recommended); (b) in plain close-fitting shorts and top, which go together with the skin; (c) the skin exactly as in the anatomical atlas.
What should it be called? (a) Inside us (Recommended); (b) The open body; (c) One body, every size.