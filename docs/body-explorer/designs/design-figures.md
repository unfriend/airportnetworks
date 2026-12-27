## In one line
Two people from the flu story stand still on low round bases. Their insides come from the atlas woman and man. Their skin is wrapped over those insides, and one opening mechanism serves every organ.

## Who they are
| | Woman | Man |
|---|---|---|
| Height | 1.67 m (atlas 1.66) | 1.82 m (atlas 1.82) |
| Outside | MakeHuman, the face of "you" (`infection/src/models/hall-two.py:20`) | MakeHuman, the friend's face without hat; hair is new |
| Inside | `f.glb` | `m.glb` |

**Clothes (decided).** Both wear a fitted pale grey sleeveless top and shorts to mid thigh, with bare arms, lower legs and feet.
- A bare matt figurine would fall below the flu story's people and read as a shop dummy.
- A nude pair is wrong for schools.
- Under the cloth the body is one smooth form without nipples or genitals. Glass shows that same form.
- They breathe, blink and stand calm; that and the bases make them the owner's "figurines".

**Making the outside fit (measured today).** A plain MakeHuman body does not hold the atlas's organs.

| | Woman | Man |
|---|---|---|
| Low chest, MakeHuman at average weight | 238 x 169 mm | 298 x 213 mm |
| Low chest, atlas | 294 x 271 mm | 339 x 274 mm |
| Points outside, or with under 12 mm of cover | spleen 51 %, colon 47 % | colon 20 %, spine 14 % |

So three steps:
1. MakeHuman at weight .70 (woman) and .60 (man).
2. Organs set closer: depth x .88 and width x .94 for her, depth x .95 for him.
3. The trunk's skin pushed out until every organ has 14 mm of cover, at most about 26 mm. She ends about 21 cm deep at the waist.

Step 3 is worked out, not built. The card says "set a little closer together". Head, hands and feet stay MakeHuman's.

## Opened
**One mechanism.** The skin lets go inside a growing front, as "your" head does (`infection/src/sets/hall.js:26-35`). Behind the front stands a real wall with real thickness, made like dive3's belly wall (`dive3/src/notes/S5.md`), so the hole is a true hole at every moment. New: each skin point stores when it goes. The wall is nine nested rings that the shader blends.

| Place | Cut | What the edge shows |
|---|---|---|
| Trunk (liver, heart, all other organs) | Keyhole window, breastbone notch to just above the pubic bone, 53 cm high; 14 cm wide between the breasts, 24 cm below them | cloth, skin, yellow fat in lobules, sheath, muscle, cut rib ends, lining; 12 to 35 mm thick |
| Nose | Midline, seen in profile; the left half goes | infection's section unchanged (`sets/head.js`) |
| Brain | Skull cap off, brow to nape | scalp, spongy bone, brain skin |
| Muscle and nerve | Right arm lifts its forearm, then opens from shoulder to mid forearm, and at the side of the neck | skin, fat, muscle sheath |

- *Open* on the whole figure opens trunk and skull cap. The nose cut and the arm open only when picked, since one takes half the face and the other needs a pose.
- Zooming in on a closed figure opens the right place by itself, between a view 1.5 m and 0.8 m high.
- Opening takes 2.4 s, closing 1.8 s, scaled by the speed setting.
- Neighbours step aside for the picked organ (`BODY.out`, `pet3d/src/sets/body.js:12`): the lungs draw back about 3 cm for the heart.
- Bladder, womb and prostate get a lower window edge when picked.
- The apron of fat over the bowels is left out, and the card says so.

## From plastic to wet
All of it uses the flu story's light, `fxLight({ cuts: FXMELT })`. Four layers:
1. **Shape.** Atlas meshes are welded, remade through a field at 1.5 mm and given sculpted relief: bowel pouches, lung clefts, fat lobules.
2. **Baked at the points.** Three scales of colour mottling; openness and lamp light, once for the window and once alone for glass; thinness; wetness.
3. **Shared organ skins.** Eight tiles of 512 px in true millimetres: liver honeycomb, lung polygons, bowel skin with vessels, fat, kidney capsule, muscle fibre, heart fat, membrane. One set for both bodies, about 11 MB on the card.
4. **Wet coat** broken by fine grain, never evenly shiny.

| Organ | Shape | Surface | Fit |
|---|---|---|---|
| Heart | `muscle` (Rodero), beating | its own two pictures | on tip and valve rings; about x .85 her, .92 him (estimate) |
| Brain | `cdk5live`, 144 x 159 x 179 mm | `pial` look moved to the shared light | x .90 her, .95 him |
| Liver | **the atlas's**, whole | dive3's wet skin and honeycomb | within 3 cm of the door sculpted to dive3's 29.5 mm dome, so the hand-over is one surface |
| Nose, throat | `infection` head section | unchanged | hers exact; his by a flat warp of the same section, fixed at the palate |
| Arm, nerve | `muscle` | unchanged | by joints; about x .90 length, .85 girth for her |
| Stomach, gullet | `future` (BodyParts3D, 5,200 triangles) | bowel tile | on inlet, outlet and dome; neighbours give way |
| All others | atlas | tiles | as placed |

dive3's liver cannot be the whole organ: it only models what is seen from under the wall.

## Glass
pet3d's glass adds light, so in a bright clinic hall it would vanish. The fix: the back half of the skin is drawn solid, near-black navy, so the figure carries its own dark. Before it stand vessels and organs, then pet3d's bright rim (`body.js:14-19`). The hall's light also drops by about half. This should also work over a real room.
- The picked organ is solid and lit; the others are outlines (`ghost`, line 21).
- The atlas's vessels stop at trunk and neck. pet3d's `flow.py` drew his limb vessels and is run again for her.
- Bones shown: spine, pelvis, breastbone. The atlas has leg bones but no arm bones or ribs, so half a skeleton is not shown.

## Picking
- **Opened and glass:** a dozen balls an organ (`BODY.balls`, line 79).
- **Closed:** regions on the skin for nose, head, chest, right ribs, belly and right upper arm. Hover warms the skin and names it.
- First press picks; a second press, or zooming, goes in. The starter page uses the same names.

## Budget
Triangles in thousands, headset version:

| | Two in view, each | One close |
|---|---|---|
| Skin and cloth | 12 | 20 |
| Hair | 2.5 | 5 |
| Wall | 3 | 3 |
| Atlas organs | 18 | 18 (45 when several are looked at) |
| Heart | 4.7 (`heartlet`) | 35 to 42 |
| Brain | 8 | 70 |
| Liver | 4 | 16 |
| Arm | closed | 45 |
| Glass shell, drawn twice | 12 | 18 |
| Vessels | 10 | 24 |

| State, both figures | Triangles | Draws |
|---|---|---|
| Closed | 29,000 | 4 |
| Opened | 104,000 | 12 |
| Glass | 114,000 | 12 |
| One close, one organ fine | 90,000 to 125,000 | 9 |

- With both in glass the hall may use only about 25,000 triangles. Only the picked organ is ever fine. All counts are targets.
- cdk5live's light brain is 141,659 triangles, so a 70,000 version is needed.
- A page takes about three times as many.
- First load about 6 MB: people 2.4, organs of both 2.6, tiles 0.9. Heart, brain, arm and nose come when picked.

## Shown honestly
- **Different in the bodies:** height, build, every atlas organ's size and place, pelvis, milk glands, womb, tubes and ovaries, prostate and ducts.
- **The same model in both, scaled, and said so:** nose, brain, heart, arm, stomach. All but the brain's average and the heart come from a man.
- **Left out and said:** testes (not in the atlas) and the outer genitals. The atlas woman also carries a placenta; it is removed.
- The card reads: "One woman and one man, not an average."

## Credits that travel
Human Reference Atlas united female and male v1.10 (CC BY 4.0); BodyParts3D (CC BY 4.0); Rodero et al. heart (CC BY 4.0); MakeHuman (CC0); FreeSurfer fsaverage and MNI average (terms still "TO FILL" in `NOTICE.md:65`). The shapes of heart, arm and brain come from open sources, not from our authors' data; only the networks wait for the authors.

DECISIONS
1. The closed figures are the flu story's own two people (MakeHuman, CC0): the woman at 1.67 m with the face of "you", the man at 1.82 m with the friend's face.
2. They wear a plain fitted sleeveless top and shorts in pale grey; under the cloth the body is one smooth form without nipples or genitals, and glass shows that same form.
3. The atlas gives the insides, and the trunk's skin is wrapped over them with at least 14 mm of cover, because a plain MakeHuman trunk is too shallow (measured: 169 mm against the atlas woman's 271 mm at the low chest).
4. The organs are set a little closer (woman depth x .88 and width x .94, man depth x .95) and the card says so.
5. One opening mechanism serves all places: a growing front in the skin as in the flu head, with a real wall of cloth, skin, fat, muscle and rib ends behind it as in dive3's belly.
6. There are four openings: a keyhole window in the trunk, a midline cut of the head for the nose, the skull cap off for the brain, and the right arm for muscle and nerve.
7. Open on the whole figure opens trunk and skull cap; the nose cut and the arm open only when picked; zooming in on a closed figure opens the right place by itself.
8. Heart, brain, nose and arm are replaced by our better models; the liver keeps the atlas's whole shape and takes dive3's surface, with dive3's own dome within 3 cm of the point where the zoom goes in.
9. Stomach and gullet come from packages/future (BodyParts3D), fitted into both bodies.
10. Atlas organs reach the flu story's look by four layers: sculpted relief, colour and light baked at the points, eight shared organ-skin tiles in true millimetres, and a wet coat broken by grain.
11. Glass is drawn as a solid near-black back half of the skin with organs, vessels and a bright rim in front, so it works in a bright hall.
12. Glass shows spine, pelvis and breastbone only, since the atlas has no ribs or arm bones.
13. Both figures share one light: the flu story's fxLight with cuts; brain, liver and glass looks are moved to it.
14. Headset targets are 29,000 triangles closed, 104,000 opened and 114,000 in glass for both figures, in 4 to 12 draws; only the picked organ is ever drawn fine.
15. Differences are the atlas's own; parts that are the same model in both are named as such, the atlas woman's placenta is removed, and missing parts are said.

NEEDS
From the hall: metres, floor at y = 0, woman's base centred at (-0.55, 0, 0) and man's at (0.55, 0, 0), both facing +z (towards you), 1.2 m clear all round, base 6 cm high; key light from the upper left behind you.
From the hall: a light level `hall_dim` 0 to 1 that takes the hall to about half while a figure is glass, and a light version of the hall of at most 25,000 triangles and 6 draws while both figures are opened or glass.
From the zoom: it reads `FIG.door(who, organ)` = { at: [x, y, z] metres, q: turn, width: view height in metres at which the next level takes over }. I give nose, brain, heart, liver, biceps, neck nerve; every other organ gives a `stop` with its line of text.
Door places worked out from the atlas boxes, height above the soles, +x the person's left (the build writes the final ones): liver (-0.06, 1.11) woman and (-0.06, 1.21) man; heart (0.04, 1.24) and (0.02, 1.39); brain middle (0, 1.58) and (0, 1.74); soft palate (0, 1.50) and about (0, 1.66).
From the nose branch: the infection levels hung from the figure's palate instead of the fixed `WORLD.SITE`; that point is 1.523 m up in the flu story because she wears shoes about 23 mm thick, so 1.50 m barefoot; the view must turn to her left profile before the head level comes in (log10 width -0.45 to -0.7).
From the liver branch: dive3's levels turned so that its up axis is the figure's front (+z), taking over from a view about 10 cm wide on the shared 29.5 mm dome.
From the brain and heart branches: entry points in the giver's own units, brain [.42, .52, .52] x 88 mm and the heart's `focus.at` [-12.4, 26.4, 21.8] mm, taken through my fit matrix `FIG.fit(who, organ)`.
From the frame and shared rooms: params `fig_w` and `fig_m` (0 closed, 1 opened, 2 glass, eased by each device), `fig_who`, `fig_part`; only these four targets go into the room's state, never hover or how far a cut has got.
From the networks part: the organ keys used here (brain, eyes, nose, thyroid if drawn, lungs, airway, heart, vessels, liver, gall, stomach, spleen, pancreas, kidneys, adrenals, gut, colon, bladder, uterus, ovaries, prostate, marrow, muscle, nerve, skin) and `FIG.at(who, organ)` in metres to hang threads on.
From the loader: heart, brain, arm and head files fetched when their organ is picked, with their shaders made before first use, and let go again after leaving.

WORK
{"what":"Wrap MakeHuman's surface over the atlas trunk for both sexes: morph, push-out with 14 mm of cover, smooth form without detail, and checks that no organ comes through","size":"large","reuse":"packages/infection/src/models/hall_mh.py (body and morphs); the wrap is new"}
{"what":"Heads, skin pictures, eyes, hair for both (the man's hair new), skeleton for neck and right forearm, breath and blink","size":"medium","reuse":"packages/infection/src/models/hall-two.py, sets/hall.js"}
{"what":"Fitted top and shorts with hems, seams and cloth surface, in far, close and page levels","size":"medium","reuse":"packages/infection/src/models/hall_cloth.py"}
{"what":"The openings: time-to-go at every skin point, nine-ring wall with a painted section picture (cloth, skin, fat, sheath, muscle, rib ends), trunk and low window, skull cap, arm and neck","size":"large","reuse":"packages/dive3/src/models/organs-wall.mjs, packages/infection/src/sets/hall.js (front and rim)"}
{"what":"Atlas organs for both bodies: read, weld, remake, sculpt relief, bake light twice, thin to far, close and page levels, leave out the placenta","size":"large","reuse":"packages/pet3d/src/models/hra.py, body.py; tools/forms/kit.py"}
{"what":"Eight organ-skin tiles in true millimetres and the wet organ material on the shared light","size":"medium","reuse":"new; dive3 organs.comb and muscle heart pictures as the measure"}
{"what":"Fit heart, liver dome, arm, stomach and gullet into both bodies by landmarks, with neighbours giving way, and write the door table","size":"medium","reuse":"packages/muscle/src/models/heart.py, arm.py; packages/future/src/models/body.mjs"}
{"what":"Brain: thin to 70,000 and 8,000 triangles with its surface vessels kept, change file format, move the pial look to the shared light","size":"medium","reuse":"packages/cdk5live/src/models/brain.py, sets/look.js"}
{"what":"The man's nose section: a flat warp of the woman's section to his profile, his skin tone at the edge","size":"small","reuse":"packages/infection/data/head.bin, src/models/head_bp.py"}
{"what":"Glass state on the shared light: dark back half, rim, outlines, limb vessels for the woman","size":"medium","reuse":"packages/pet3d/src/sets/body.js, models/flow.py"}
{"what":"Picking balls, skin regions, labels, step-aside of neighbours, state changes and shared-room values","size":"medium","reuse":"packages/pet3d/src/sets/body.js (BODY.balls, BODY.out)"}
{"what":"Side-by-side pictures against six flu story frames, cost count, seat check and one headset measurement of each state","size":"small","reuse":"tools/story/shot.mjs, cost.mjs, seat.mjs"}

RISKS
The wrap is the hardest step and is only worked out so far: if the woman's trunk looks boxy after the push-out, the organs must be set closer still or a fuller figure accepted.
Faces and hair at one metre in a bright hall: the flu story's own notes call its hair cards weak from very near, and its people have never been judged in a headset.
Both figures in glass plus the hall is the tightest moment; if it is over budget the hall must thin or the figure not picked drops to an outline.
The atlas has no ribs, chest muscles, diaphragm or skull, so the wall's rib ends, muscles and skull edge are drawn, not measured, and must be labelled so.
The heart and arm scales for each body are estimates until fitted; the heart may still press on the lungs and need them moved.
FreeSurfer's and the MNI average's terms are still open in NOTICE.md; until settled the brain keeps the whole thing on dev.
The keyhole window hides much of the lungs and of the heart's left edge until they are picked.
Repainting the brain, liver and glass looks for one light will change them slightly from their own stories.

QUESTIONS
What should the closed woman and man wear? Options: a plain fitted top and shorts in pale grey (Recommended); no clothes but a smooth matt figurine skin without detail; everyday clothes that open with the body.
Should they be the two people of the flu story, so that whoever comes from there meets them again? Options: yes, the same two faces (Recommended); two new faces.