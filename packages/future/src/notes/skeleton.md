# The stand-in sets: what each answers to

What `src/timeline.json`, explore mode and the joins ask of each set, read from the built story (a set that replaces a stand-in keeps every name
here, or the timeline and `src/engine` change with it). Times are story seconds. The places where two chapters meet are `FUTURE_DATA.join` in
`src/sets/data.js`; the stand-ins' layout of the map is `FUTURE_DATA.place`. `STAND` (`sets/stand.js`) goes with the last stand-in.

Asked of every set: `update(S, t)` a function of its params and the time alone; `mood`; views no more than 40 degrees apart in azimuth at a join (else
`buildCamera` turns the set, and the hand-over breaks); a view shared by two sets has the same six numbers and the same `FIT` shift (`engine/e3_story.js`).
A fade (`_a`) darkens a solid and leaves it standing: what must not hide its neighbour grows or sinks by a param (or reads `S.<set>_a`, as city, dna and team do).

## net

On show: in 0 (0.8 s), out 21.7 (1.1 s), in 152 (1.6 s), out 169.6 (1.6 s), in 234.6 (1.2 s), out 268.8 (1.6 s), in 290 (1.2 s), out 321.8 (1.2 s), in 451.8 (1.6 s). Joins: into mac at 21.2 (view screen, both), out of atp at 152 (the machine lands on `atp`), into city at 167.8 (view flat, the plane y -0.3), out of crowd at 234.6 (the patient is `rare`), into loom at 268 and back at 290 (net_iei 1 is loom_left 0), into tower at 321 (view flat, floor 0), out of team at 451.8.

| param | at rest | the timeline |
| --- | --- | --- |
| `net_reveal` | 1 | 0.3 to 7: 0 to 1 |
| `net_atp` | 0 | 150.5: jumps 0 to 1; 162 to 164: 1 to 0 |
| `net_flat` | 0 | 164 to 168: 0 to 1; 172 to 172.4: 1 to 0; 318.4 to 321.2: 0 to 1; 324 to 324.4: 1 to 0 |
| `net_rare` | 0 | 234.8 to 238.5: 0 to 1; 248 to 250: 1 to 0 |
| `net_iei` | 0 | 249 to 253.5: 0 to 1; 302 to 304: 1 to 0 |
| `net_drugs` | 0 | 292 to 300: 0 to 1; 301 to 303: 1 to 0 |
| `net_heat` | 0 | 301 to 311: 0 to 1; 318 to 319.6: 1 to 0 |
| `net_cand` | 0 | 310 to 314: 0 to 1; 318 to 319.6: 1 to 0 |
| `net_path0` to `net_path9` | 0 | 5: 7 to 8.5; 3: 10 to 11.5; 8: 13 to 14.5; 1: 16 to 17.5; all out 19.6 to 21; one by one from 454 to 461 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 15, 10, 3.6, 0, 0, 0 | 163.5, 456, 468 |
| `bead` | -25, 8, 0.75, 0, 0, 0 | 0, 1.4 |
| `paths` | -10, 8, 3.7, 0, 0, 0 | 7.5, 18.5 |
| `screen` | 0, 3, 3.9, 0, 0, 0 | 21.3 |
| `atp` | 15, 8, 1.25, 0.5, 0.12, 0.36 | 154.5, 158 |
| `flat` | 8, 30, 3.3, 0, -0.2, 0 | 168.3, 321.3 |
| `rare` | 6, 8, 1.35, 0.04, 0, 0.45 | 238, 246 |
| `iei` | -10, 6, 3.3, 0, 0, 0 | 252.5, 267.5, 291.2, 301 |
| `heat` | 4, 10, 2.5, 0, 0.08, 0.3 | 304.5, 317.5 |
| `core` | 20, 8, 2.2, 0, 0, 0 | - |

Anchors: `core` (sound 0.5, sound 164, sound 249, sound 452.5, sound 454, sound 460.5), `bead`, `atp` (sound 150, label 155.2), `rare` (sound 235, label 238.5), `treat` (label 239.5), `seed` (sound 301, label 305.5), `causal` (label 312, sound 312), `pick`, `mod0`, `mod1` (sound 16), `mod2`, `mod3` (sound 10), `mod4`, `mod5` (sound 7), `mod6`, `mod7`, `mod8` (sound 13), `mod9`, `iei0`, `iei1`, `iei2`, `iei3`, `iei4` (sound 293, sound 295.5, sound 298), `iei5`, `iei6`, `iei7`, `iei8`, `iei9`, `iei10`, `iei11`, `iei12`, `iei13`, `iei14`, `iei15`, `iei16`, `iei17`, `iei18`.

Controls: `view` (default, atp, rare, heat, flat); `colour` (paths, none, iei); `drugs` (off, on). Labels of its own: 11. api(): show, pos, sel, pick.

## mac

On show: in 21.2 (1.1 s), out 53.7 (1 s). mac_crt 1: the computer so large that the picture on its screen lies over the net, a little behind it (z -1.12). mac_net 0.6: the pieces gone; 1: the nodes on a ball of 0.95, where web begins.

| param | at rest | the timeline |
| --- | --- | --- |
| `mac_crt` | 0 | 22.3 to 27.5: 1 to 0 |
| `mac_explode` | 0 | 29 to 34.5: 0 to 1 |
| `mac_wire` | 0 | 38 to 45: 0 to 1 |
| `mac_net` | 0 | 47 to 51.2: 0 to 0.6; 51.2 to 53.4: 0.6 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 32, 13, 2.6, 0.02, -0.05, 0.12 | - |
| `screen` | 0, 3, 3.9, 0, 0, 0 | 22.3 |
| `computer` | 32, 13, 2.6, 0.02, -0.05, 0.12 | 27.5, 29.2 |
| `apart` | 14, 14, 4.7, 0, -0.08, 0.1 | 34.8, 38.4 |
| `wiring` | -8, 10, 4.4, 0, -0.08, 0.1 | 44, 47 |
| `network` | -12, 10, 4.1, 0, 0, 0 | 52 |

Anchors: `screen` (sound 22.4), `board` (sound 29), `screws` (sound 33.5), `wires` (sound 38, sound 47), `chip`, `tube`, `net`.

Controls: `view` (computer, apart, wiring, network); `crt` (off, on). Labels of its own: 0. api(): nodes, ball.

## web

On show: in 53 (1 s), out 78 (0.8 s). Starts from mac_net 1. web_twist 1: the ball gone, two threads are dna's two backbones (join.helix, turning from 78 s).

| param | at rest | the timeline |
| --- | --- | --- |
| `web_net` | 0 | 54.2 to 62: 0 to 1 |
| `web_ties` | 0 | 66 to 74: 0 to 1 |
| `web_spin` | 0 | 56 to 77: 0 to 0.05 |
| `web_twist` | 0 | 74.4 to 77.8: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | -12, 10, 4.1, 0, 0, 0 | - |
| `net` | -12, 10, 4.1, 0, 0, 0 | 54.6, 64 |
| `globe` | 0, 22, 4.2, 0, 0, 0 | 67, 74.4 |
| `europe` | 0, 38, 2.3, 0, 0.3, 0 | - |
| `twist` | 4, 7, 2.9, 0, 0, 0 | 77.7 |

Anchors: `hub` (sound 54.5, label 58), `europe`, `globe`, `tuft` (sound 66), `asia`, `twist` (sound 74.6).

Controls: `view` (net, globe, europe); `show` (cables, ties, both). Labels of its own: 0. api(): cities.

## dna

On show: in 77.3 (0.7 s), out 114 (0.9 s). dna_pick 1: the thirteen at join.part(k), where atp_parts 1 stands; they shrink as dna_a falls.

| param | at rest | the timeline |
| --- | --- | --- |
| `dna_helix` | 1 | 78 to 81.5: 0 to 1 |
| `dna_chrom` | 0 | 86 to 91: 0 to 1 |
| `dna_fold` | 0 | 94 to 99.5: 0 to 1 |
| `dna_field` | 0 | 103 to 109.5: 0 to 1 |
| `dna_pick` | 0 | 111 to 113.5: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 4, 7, 2.9, 0, 0, 0 | - |
| `helix` | 4, 7, 2.9, 0, 0, 0 | 78.3, 86 |
| `chrom` | 0, 5, 3.6, 0, -0.05, 0 | 91, 94 |
| `fold` | 0, 4, 3.9, 0, 0, 0 | 99, 103 |
| `field` | 9, 9, 5.2, 0, -0.1, -0.8 | 109, 111 |
| `pick` | 0, 4, 3.6, 0, 0, 0 | 113.6 |

Anchors: `helix` (sound 78.3), `bp`, `chrom1` (sound 86), `gene`, `field`, `hall` (sound 103), `fold0`, `fold1`, `fold2`, `fold3`, `fold4`, `fold5`, `fold6`, `fold7`, `fold8`, `fold9`, `fold10`, `fold11`, `fold12` (sound 94), `fold13`, `fold14`, `fold15`, `fold16`, `fold17`, `fold18`, `fold19`, `fold20`, `fold21`, `fold22`, `fold23`, `fold24`.

Controls: `view` (helix, chrom, fold, field); `pick` (off, on). Labels of its own: 0. api(): hall, picks.

## atp

On show: in 113.3 (0.7 s), out 154.3 (1 s). Starts from atp_parts 1. atp_shrink 1: the network as small as net's knot, at join.atp.

| param | at rest | the timeline |
| --- | --- | --- |
| `atp_parts` | 1 | explore mode only |
| `atp_colour` | 1 | 119 to 121: 0 to 1 |
| `atp_build` | 1 | 123 to 130.5: 0 to 1 |
| `atp_turns` | 0 | 132 to 144: 0 to 4.5 |
| `atp_flow` | 0 | 132 to 134: 0 to 1; 143 to 145: 1 to 0 |
| `atp_net` | 0 | 144 to 147: 0 to 1 |
| `atp_shrink` | 0 | 150 to 154.4: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | -10, 6, 3.1, 0, 0.05, 0 | - |
| `parts` | 0, 4, 3.6, 0, 0, 0 | 114.4, 121.5 |
| `complex` | -10, 6, 3.1, 0, 0.05, 0 | 130 |
| `running` | -20, 8, 2.8, 0, 0.16, 0 | 136, 143.5 |
| `network` | 10, 8, 3, 0, 0.05, 0 | 147.5, 150 |
| `top` | -10, 48, 2.8, 0, 0, 0 | - |

Anchors: `matrix` (sound 114.3), `head` (sound 124, sound 144), `stalk` (sound 126.5), `ring` (sound 129), `helper`, `helper2`, `a`, `membrane`, `knot`, `part0`, `part1`, `part2`, `part3`, `part4`, `part5`, `part6`, `part7`, `part8`, `part9`, `part10`, `part11`, `part12`.

Controls: `view` (complex, parts, running, network); `colour` (parts, plain). Labels of its own: 0. api(): parts.

## city

On show: in 167.8 (0.9 s), out 221.7 (1 s). Starts as net_flat 1. city_dive 1: the square 17 times larger, its middle where crowd stands; the buildings sink as city_a falls.

| param | at rest | the timeline |
| --- | --- | --- |
| `city_rise` | 1 | 168.4 to 173.5: 0 to 1 |
| `city_hub` | 0 | 176 to 178: 0 to 1; 188.5 to 190.5: 1 to 0 |
| `city_pins` | 0 | 178 to 180: 0 to 1; 215.8 to 217.2: 1 to 0 |
| `city_hood` | 0 | 190 to 193: 0 to 1; 202.5 to 204.5: 1 to 0 |
| `city_route` | 0 | 204 to 209: 0 to 1; 215.8 to 217.2: 1 to 0 |
| `city_dis` | 0 | 208.5 to 212: 0 to 1; 215.8 to 217.2: 1 to 0 |
| `city_dive` | 0 | 217 to 221.4: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 8, 30, 3.3, 0, -0.2, 0 | - |
| `city` | 8, 30, 3.3, 0, -0.2, 0 | 173.5, 207, 216.5 |
| `hub` | 16, 20, 2, 0, 0, 0 | 179.5, 188 |
| `hoods` | 24, 42, 3.3, 0, -0.25, 0 | 193, 202 |
| `low` | 30, 14, 2.6, 0, -0.1, 0 | - |
| `square` | 18, 20, 2.7, -0.12, -0.05, 0.2 | 221.4 |

Anchors: `pinRed`, `pinBlue`, `hub` (sound 176), `core`, `route` (sound 204), `square` (sound 217), `dis0`, `dis1`, `dis2`, `hood0` (sound 190), `hood1`, `hood2`, `hood3`, `hood4`, `hood5`, `hood6`, `hood7`, `hood8`, `hood9`.

Controls: `view` (city, hub, low, square); `show` (none, hood, route, dis). Labels of its own: 9. api(): buildings, streets, blue, hub, steps.

## crowd

On show: in 220.8 (0.9 s), out 235.2 (1.2 s). The red person's light is net's `rare` (join.rare): the camera goes close, the people fade, the light stays.

| param | at rest | the timeline |
| --- | --- | --- |
| `crowd_red` | 0 | 225 to 227: 0 to 1 |
| `crowd_grow` | 0 | 227 to 232.4: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 18, 20, 2.7, -0.12, -0.05, 0.2 | - |
| `square` | 18, 20, 2.7, -0.12, -0.05, 0.2 | 222.4 |
| `close` | 10, 10, 1.05, -0.12, -0.06, 0.5 | 226.6, 235.6 |
| `wide` | 14, 17, 4.6, -0.12, 0.15, -0.6 | 231.5, 233 |

Anchors: `red` (sound 225, label 226), `light`, `far` (sound 227), `square`.

Controls: `view` (square, close, wide); `lit` (one, all, none). Labels of its own: 0. api(): near, far.

## team

On show: in 438.8 (0.8 s), out 452.6 (2.2 s). team_form 0: 42 lights at join.embed(i) (tissue_embed 1). As team_a falls the people shrink back to lights and rise into net.

| param | at rest | the timeline |
| --- | --- | --- |
| `team_form` | 1 | 440 to 445: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 4, 10, 3.4, 0, -0.08, 0 | - |
| `team` | 4, 10, 3.4, 0, -0.08, 0 | 440.4, 451.5 |
| `close` | -12, 8, 2.1, 0, -0.1, 0.1 | - |

Anchors: `team` (sound 440.2), `left`, `right`, `core`.

Controls: `view` (team, close); `form` (people, points). Labels of its own: 0. api(): people, ties.

## loom

On show: in 268 (0.9 s), out 291 (1 s). loom_left 0: a thread each at net's place of that gene (place.iei). Highlight by loom_hi: 0 none, 1 to 9 the categories.

| param | at rest | the timeline |
| --- | --- | --- |
| `loom_left` | 1 | 269 to 272.6: 0 to 1; 288.4 to 291.2: 1 to 0 |
| `loom_right` | 1 | 272 to 275: 0 to 1; 288 to 289.4: 1 to 0 |
| `loom_flow` | 1 | 274 to 281: 0 to 1; 287.4 to 289.2: 1 to 0 |
| `loom_hi` | 0 | 282: jumps 0 to 9; 285: jumps 9 to 1; 287.4: jumps 1 to 0 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | -8, 5, 4, 0, 0, 0 | - |
| `wide` | -8, 5, 4, 0, 0, 0 | 271.5, 287.4 |
| `left` | -26, 6, 2.6, -0.4, 0, 0 | - |
| `right` | 24, 6, 2.6, 0.4, 0, 0 | - |

Anchors: `left` (sound 269), `right`, `middle` (sound 274), `left0`, `left1`, `left2`, `left3`, `left4`, `left5`, `left6`, `left7`, `left8`, `right0`, `right1`, `right2`, `right3`, `right4`, `right5`, `right6`, `right7`, `right8`, `right9`, `right10`, `right11`, `right12`, `right13`, `right14`, `right15`, `right16`, `right17`, `right18`.

Controls: `view` (wide, left, right); `hi` (0, 1, 2, 3, 4, 5, 6, 7, 8, 9). Labels of its own: 19. api(): threads.

## tower

On show: in 321 (0.9 s), out 383.6 (1.6 s). tower_len 0: floor 0 alone, the net's plane. The person on top: join.top, join.topH; body begins there.

| param | at rest | the timeline |
| --- | --- | --- |
| `tower_len` | 1 | 322.4 to 331: 0 to 1 |
| `tower_time` | 0 | 331 to 337: 0 to 1; 356 to 358: 1 to 0 |
| `tower_net` | 0 | 337 to 344: 0 to 1; 356 to 358: 1 to 0 |
| `tower_med` | 0 | 346 to 351: 0 to 1; 356 to 358: 1 to 0 |
| `tower_rg` | 0 | 358 to 366: 0 to 1; 380.5 to 382.6: 1 to 0 |
| `tower_syn` | 0 | 369 to 377: 0 to 1; 380 to 382: 1 to 0 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 15, 12, 4.5, 0, 0.06, 0 | - |
| `disc` | 8, 28, 3.4, 0, -0.2, 0 | 322.3 |
| `tower` | 15, 12, 4.5, 0, 0.06, 0 | 330, 337, 355.5 |
| `low` | 6, 8, 2.6, 0.1, -0.55, 0 | - |
| `high` | 10, 14, 2.4, 0.1, 0.65, 0 | - |
| `groups` | 12, 10, 4.7, 0, 0.05, 0 | 358.5, 380 |
| `person` | 2, 6, 3.9, 0, 0.14, 0 | 383 |

Anchors: `top`, `person`, `disc`, `floor0` (sound 322.3), `floor1`, `floor2`, `floor3`, `floor4` (sound 337), `floor5`, `floor6`, `floor7`, `time0`, `time1`, `time2`, `time3`, `time4`, `time5`, `time6`, `time7`, `time8`, `rg1`, `rg2` (sound 358), `rg3`, `rg4`, `med0`, `med1`, `med2`.

Controls: `view` (tower, low, high); `show` (none, time, net, med, rg). Labels of its own: 28. api(): floors, man.

## body

On show: in 383 (0.5 s), out 409.7 (0.5 s). body_pet 0: the tower's person; 0 to 0.35 it grows to the middle; then the organs light. body_zoom 1: the stomach at the origin, 26 times larger, its wall open (from 0.8) on the tissue.

| param | at rest | the timeline |
| --- | --- | --- |
| `body_pet` | 1 | 383.8 to 391: 0 to 1 |
| `body_net` | 0 | 394 to 397: 0 to 1 |
| `body_state` | 0 | 401 to 404: 0 to 1 |
| `body_zoom` | 0 | 406.2 to 409.6: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | 2, 6, 3.6, 0, 0.1, 0 | - |
| `front` | 0, 5, 4, 0, 0, 0 | 388, 394 |
| `person` | 2, 6, 3.9, 0, 0.14, 0 | 383.8 |
| `net` | 14, 7, 2.6, 0, 0.3, 0 | 397, 406 |
| `stomach` | -6, 6, 3.4, 0, 0, 0 | 409.4 |
| `side` | 70, 6, 4, 0, 0, 0 | - |

Anchors: `head`, `feet`, `brain`, `thyroid`, `lungs`, `heart` (sound 384.5, sound 394), `liver`, `stomach` (sound 406.2), `spleen`, `pancreas`, `kidneys`, `intestine`, `marrow`, `bladder`.

Controls: `view` (front, net, side); `state` (health, disease). Labels of its own: 7. api(): organs.

## tissue

On show: in 408.3 (0.7 s), out 439.2 (1.2 s). Starts behind the stomach's wall. tissue_embed 1: the 42 larger points at join.embed(i), team's start.

| param | at rest | the timeline |
| --- | --- | --- |
| `tissue_block` | 0 | 412 to 416.5: 0 to 1 |
| `tissue_graph` | 0 | 421 to 426: 0 to 1 |
| `tissue_mark` | 0 | 426 to 429: 0 to 1 |
| `tissue_embed` | 0 | 432 to 437: 0 to 1 |

| view | az, el, distance, x, y, z | the timeline |
| --- | --- | --- |
| `default` | -14, 10, 3.6, 0, 0, 0 | - |
| `section` | -6, 6, 3.4, 0, 0, 0 | 410.2, 412 |
| `block` | -26, 20, 3.9, 0, -0.05, -0.2 | 416, 418 |
| `zoom` | -4, 6, 1.35, 0.1, 0.05, 0 | 421.5, 426 |
| `mark` | 8, 5, 2.4, 0, 0, 0 | 429.5, 432 |
| `embed` | 4, 10, 3.4, 0, -0.08, 0 | 437 |

Anchors: `mucosa` (label 411.4), `submucosa` (label 412), `muscle` (sound 412, label 412.6), `zoom` (sound 421), `vessel`, `embed` (sound 432), `gland`.

Controls: `view` (section, block, zoom, embed); `cells` (stain, graph, mark). Labels of its own: 0. api(): cells, links.
