# `person`: one person and their organs (sets/person.js)

Chapter 3 and the start of chapter 4. A plain standing figure (our own mannequin, in the pose and outline of lbi's
`body.js` figure: arms raised, hands crossed above the head) turns see-through into `body.js`'s point figure (pasted
unchanged, `ZUSE_LBI_BODY`: its steady PET-style scan only, never its organ network). Then micro's organ models
(`ZUSE_MICRO_ORGANS`, `ORGAN3D.merged`) grow one by one at `body.js`'s own organ places, and a drawn wiring of the main
vessels joins them: the body-scale network, organ nodes linked by vessels. The liver is the thread's node.

Size: the figure stands 2 units tall (sole to crown), the person stop's ball being a person's height across
(`FACTS.size_person`). Faces +z; the person's left is +x.

## Params

| param | default | meaning |
| --- | --- | --- |
| `person_a`, `person_in`, `person_out` | 1, 1, 0 | the zoom's |
| `person_show` | 1 | 0: the plain figure, solid. 0.04 to 0.3: it turns see-through (a faint cool rim stays) as the scan comes in. 0.42 to 0.82: the organs grow in, one after another; the scan cools and dims. 0.55 to 0.86: the vessels draw on (aorta first, the liver's last). 0.86 to 1: the liver lit (glow, warm tint, its node) and its label. |

The story should key it (src/engine/e3_story.js, the integrator's): `start({ person_show: 0 })`, then for example
`ramp('person_show', C.person.a + 4, C.person.a + 9, 0, 0.35)` ("Inside, about thirty trillion cells"),
`ramp('person_show', C.person.a + 16, C.person.a + 21, 0.35, 0.86)` ("some eighty organs, wired together by blood
vessels"), `ramp('person_show', C.person.a + 23, C.person.a + 25, 0.86, 1)` ("the liver"). Left at 1 afterwards (the
way back passes the person with its organs). Unkeyed, the default 1 shows everything at once.

Passing in towards the liver (`S.zoom` below the stop's L): the scan's points thin out (up to 90 % dropped, a random
number per point: they are max-blended sprites, a fill cost close up), the figure's rim, the vessels and the other nodes
leave, and the liver grows from its drawn size to the liver stop's radius (10^(L_liver - L_person)), so the hand-over
meets. Zooming back out undoes it (a function of the zoom, not of the direction).

## Anchors

`liver` (the node: the liver model's centre), `heart`, `aorta`, `portal` (label places on the vessels), `head`, `feet`.

## Controls (explore)

Show: Organs and vessels (1) / Inside (0.4: the scan alone) / Figure (0).

## Honest notes (for the panel)

- The vessels are drawn after textbook anatomy, not data: illustrative links (dashed, cool, `zLinkMat`). Those of the
  liver (hepatic artery, portal vein, hepatic veins) are brighter.
- Organ sizes are drawn at about life size in this figure (micro's models are schematic, not anatomy); the scan is
  lbi's illustrative steady FDG picture.

## Budget (harness, headless)

Full view: 5 draws (figure, scan, organs, vessels, nodes), 31,160 triangles (figure 9,676, organs 21,484), 52,406 points
(the scan; 12 nodes), 279 line segments. Load: the organ models in `prep` slices, then `body.js`'s scan in a step of its
own (about 100 ms), then the set's own step.
