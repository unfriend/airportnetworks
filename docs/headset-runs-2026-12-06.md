# The headset runs of 6 December 2026
#### Frozen as of 14 December 2026 (plan row RP): nothing more is written here; new headset runs go to `docs/headset-runs.md` (from part 74).
What the Quest 3 on the bench measured on 6 December 2026, after the pages `docs/headset-runs-2026-12-03.md` (3 and 4
December) and the figures kept in `docs/handover-2026-12-06.md` ("The records of these days", v284 to v288): the first
run of the rooms plan on networks-v293 (part 1), the every-story runs on v291, v292 and v293 (part 2), the rooms plan on
v294 and v295 (part 3), the crowd on the Quest and the room that slows down by the minute, v296 and v297 (part 4), and
the same two runs on v299 (part 5). Parts 1 to 3 were not acted on after the runs: the owner asked for a hand-over
("please note everything down for someone else to take over"). v299 acted on part 4 (step 1b of
`docs/plan-2026-12-06.md`; part 5 is its re-run). "What the numbers point to" is the last part and stands as of the
hand-over; `docs/handover-2026-12-06.md` says what to do next.

How it was run: the Quest 3 (`qt3r5nuh`) lying still in bench mode, nobody wearing it, AR at 120 Hz (8.33 ms a frame),
the release named from the test place, jobs sent with `node tools/bench/bench.mjs`. Pictures are the left eye looking
where the headset lies, and passthrough is black in them. Not seen at all: a worn headset, a second real device,
controllers, comfort, sound. The job records stay on the test relay while it keeps them (`bench.mjs show <id>`,
`bench.mjs pic <id>`); the tables below are copied from them.

## 1. The rooms plan's first run (networks-v293, `node tools/bench/bench.mjs run rooms`)

`bench/plans/rooms.json` as shipped in v293 (`tools/bench/SPEC.md` section 32), cut at its reload into two jobs; the
second was sent by the cloud tool once the first was done and the reloaded headset asked again. The every-story jobs the
headset had posted after the update were cancelled first, at the owner's word ("can yiou do the rooms plan before the
every story run to speed things up?"). A `~` in the plan marks a soft step: its failure is recorded and the job goes on.

**In short.** Everything that needs no alignment worked on the real Quest, first time: a bench room from the relay
(201, its second member welcomed in 126 ms), the join from the shell's Stories screen, the cards hidden in the room with
no story loaded, leaving, joining again, the kept copy and the marker for the reload, the reload, the boot's own rejoin
held before `#benchEnter` (about 23 s from the reload to the welcome), the helper's press of Enter AR while joined and
welcomed, the second member back in the kept room, leaving, cleaning, a second bench room joined from inside a story.
After both jobs nothing of either room was on the device (`room clean` ok; `kept`, `listed`, `places`, `marker` all
empty in every state).

**What did not happen: the lone Quest does not align.** In a fresh relay room the headset stays in the room phase
*calibrate* for as long as it is joined (`rstate: 'calibrate'`, `src: ''`, `aligned: false` in every state of both jobs;
30 s waited three times). It has no shared space to line up by and nobody did the two-spot calibration. So its presence
carries no head (`peer at`: *no presence with a head from the headset in 10 s*), no circle could be written at it, and
every circle step failed softly: the hello circle and the hand-over to its story, walking out, both *All stories*
circles, the airports circle, the first headset's own arc. Picture 1 of job 1 shows the card *Calibrate the room*; in job
2's second room the guide read `open 1 on lined` with the menu open. This is the open point the design named
(`docs/handover-2026-12-06.md`, R1, "The open point"); it is now decided: **the bench cannot see a circle until a job
can calibrate the room by itself.**

**The record R2 will be compared with** (job 2, steps 1 to 3: Enter AR pressed on the start page by the helper while
the page was joined and welcomed): `story: 'airports'`, `home: 'hosted'`, `joinHow: 'auto'`, `pressJoined: true`,
`pressWelcomed: true`, `away: true`, `shown: false`. That is today's invisible carrier: the first story loaded behind
the room. After R2 the same three steps should read `story: ''`, `home: 'bare'`.

**The pictures** (three a job, 640 x 670, 5 to 8 KB each): black passthrough, the bench's ray as a thin line, an orange
strip low on the right, and in job 1's first picture the *Calibrate the room* card. Nothing of a story in any of them,
as the states say. `node tools/bench/bench.mjs pic 20261206-121917-45q8` and `pic 20261206-122234-2jep` fetch them.

### Job 1 of 2 (`20261206-121917-45q8`): the Stories screen, a join, the circles, keep and reload

- State: **done**; 28 steps; asked 2026-12-06 12:19:17 UTC, taken 0.6 s later by qt3r5nuh, ended after 172.7 s
- Expected packages: airports 6108f7e4
- headset, Quest 3, OculusBrowser/158.0.0.21.14.1127498738; release networks-v293 (served networks-v293); AR at 120 Hz, eye 1680 x 1760; battery 82+ %
- Settings: fps true, hz 120, auto false, rateStep first, sharp layer, walk true, scale auto, fov auto, body false, occl depth, bodies true, labels face, cards fixed, free true, subs false, occlSmooth true
- View: AS IS (asked) (the headset lay at -0.1 m, pitch -17, roll 1.6 degrees)
- VrApi over the whole job: 120.2 frames a second (lowest 109), 139 stale frames, CPU 33 %, GPU 37 %, 40 C

| # | cmd | ok | s | figures | error |
|---|---:|---:|---:|---:|---:|
| 1 | report | yes | 0.0 | networks-v293 AR 120 Hz airports story battery 82+ | - |
| 2 | room (the shell's Stories screen, no story) | yes | 0.0 | room home | - |
| 3 | room | yes | 0.0 | room wait, until idle, 0 ms; story -, home bare, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 4 | room (before: the Stories screen, outside a room) | yes | 0.0 | room state; story -, home bare, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 5 | peer (a bench room from the relay, its second member in the page) | yes | 0.3 | peer make, relay 201, welcomed in 126 ms, 1 members | - |
| 6 | room (join from the Stories screen) | yes | 0.0 | room join, relay connecting; story -, home bare, joined yes via relay, welcomed no, aligned no, at -, away yes, cards no, same session yes | - |
| 7 | room | yes | 0.0 | room wait, until welcomed, 0 ms; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 8 | room (in the room the cards hide, no story loaded) | yes | 0.0 | room check; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 9 | pic (the Stories screen in a room) | yes | 4.8 | picture 1: 640 x 670, 8 KB | - |
| 10 | room | yes | 0.0 | room leave; story -, home bare, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 11 | room (left: the cards come back at once) | yes | 0.0 | room check; story -, home bare, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 12 | room (join again from the Stories screen) | yes | 0.0 | room join, relay connecting; story -, home bare, joined yes via relay, welcomed no, aligned no, at -, away yes, cards no, same session yes | - |
| 13 | room | yes | 0.0 | room wait, until welcomed, 0 ms; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 14 | room (a lone Quest aligns in a fresh relay room) | NO | 30.1 | room wait, until aligned, 30068 ms; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait aligned: not so after 30 s |
| 15 | peer (a circle of hello written at the head) | NO | 10.0 | peer  | no presence with a head from the headset in 10 s |
| 16 | room | NO | 60.1 | room wait, until story, 60057 ms; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait story: not so after 60 s |
| 17 | room (the hand-over from the Stories screen keeps the session) | NO | 0.0 | room check; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes; DIFFERS: story: wanted "hello", saw ""; mine: wanted "b1", saw ""; home: wanted "hosted", saw "bare" | room check: story: wanted "hello", saw ""; mine: wanted "b1", saw ""; home: wanted "hosted", saw "bare" |
| 18 | pic (hello at its circle) | yes | 4.8 | picture 2: 640 x 670, 5 KB | - |
| 19 | peer (walking out: the circle moved 3 m away) | NO | 0.0 | peer  | no circle b1 in the room |
| 20 | wait | yes | 3.0 | 3 s | - |
| 21 | room (walking out keeps the story) | NO | 0.0 | room check; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes; DIFFERS: story: wanted "hello", saw ""; mine: wanted "b1", saw ""; away: wanted false, saw true | room check: story: wanted "hello", saw ""; mine: wanted "b1", saw ""; away: wanted false, saw true |
| 22 | peer (an All stories circle at the head) | NO | 10.0 | peer  | no presence with a head from the headset in 10 s |
| 23 | room | NO | 30.1 | room wait, until cards, 30066 ms; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait cards: not so after 30 s |
| 24 | pic (the All stories cards) | yes | 4.9 | picture 3: 640 x 670, 5 KB | - |
| 25 | peer | yes | 0.0 | peer clear | - |
| 26 | room (nothing of the bench room kept on the device while it is joined) | yes | 0.0 | room check; story -, home bare, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 27 | room (left as by a reload, kept for the rejoin, the Stories screen up) | yes | 0.0 | room keep, until welcomed | - |
| 28 | reload | yes | 0.0 | - | - |

### Job 2 of 2 (`20261206-122234-2jep`): after the reload, Enter AR in the room, a second room from inside a story

- State: **done**; 32 steps; asked 2026-12-06 12:22:34 UTC, taken 0.7 s later by qt3r5nuh, ended after 299.4 s
- Expected packages: airports 6108f7e4
- headset, Quest 3, OculusBrowser/158.0.0.21.14.1127498738; release networks-v293 (served networks-v293); AR at 120 Hz, eye 1680 x 1760; battery 82+ %
- Settings: fps true, hz 120, auto false, rateStep first, sharp layer, walk true, scale auto, fov auto, body false, occl depth, bodies true, labels face, cards fixed, free true, subs false, occlSmooth true
- View: AS IS (asked) (the headset lay at -0.1 m, pitch -17.1, roll 1.6 degrees; the scene 1.25 m away, bearing 14.2, elevation 7 degrees, scale 0.29; its frame 0 m away, bearing 0, elevation 0, turned -0.5 degrees)
- VrApi over the whole job: 120.3 frames a second (lowest 108), 265 stale frames, CPU 33 %, GPU 38 %, 40 C

| # | cmd | ok | s | figures | error |
|---|---:|---:|---:|---:|---:|
| 1 | room (the shell idle after Enter AR from the start page) | yes | 0.0 | room wait, until idle, 0 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 2 | room (Enter from the start page in the room (today: the first story, home hosted)) | yes | 0.0 | room state; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 3 | room (the boot rejoined, and Enter was pressed while joined) | yes | 0.0 | room check; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 4 | pic (after Enter from the start page in the room) | yes | 4.8 | picture 1: 640 x 670, 5 KB | - |
| 5 | peer (the second member back in the kept room) | yes | 0.1 | peer again, welcomed in 89 ms, 2 members, headset present | - |
| 6 | room (aligned after the reload) | NO | 30.1 | room wait, until aligned, 30083 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait aligned: not so after 30 s |
| 7 | room (away from every circle (no first-headset arc)) | yes | 0.0 | room check; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 8 | pic (away from every circle) | yes | 4.8 | picture 2: 640 x 670, 5 KB | - |
| 9 | peer (an All stories circle at the head) | NO | 10.0 | peer  | no presence with a head from the headset in 10 s |
| 10 | room | NO | 30.1 | room wait, until cards, 30087 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait cards: not so after 30 s |
| 11 | room (All stories in the session begun on the start page (today: home hosted)) | yes | 0.0 | room state; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 12 | pic (the All stories cards) | yes | 4.8 | picture 3: 640 x 670, 5 KB | - |
| 13 | peer (a circle of airports at the head) | NO | 10.0 | peer  | no presence with a head from the headset in 10 s |
| 14 | peer | NO | 0.0 | peer  | no circle a2 in the room |
| 15 | room (the first story's circle (today: loaded already)) | NO | 60.0 | room wait, until story, 60041 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait story: not so after 60 s |
| 16 | room | NO | 0.0 | room check; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes; DIFFERS: mine: wanted "c1", saw "" | room check: mine: wanted "c1", saw "" |
| 17 | room | yes | 0.0 | room leave; story airports, home hosted, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 18 | peer (the relay's members: the headset left) | yes | 0.0 | peer seen, headset gone | - |
| 19 | room | yes | 0.2 | room clean | - |
| 20 | open | yes | 0.3 | airports 6108f7e4: load - ms, build 354 ms (already open) | - |
| 21 | room | yes | 0.0 | room wait, until idle, 0 ms; story airports, home hosted, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 22 | peer (a second bench room) | yes | 0.2 | peer make, relay 201, welcomed in 86 ms, 1 members | - |
| 23 | room (join from inside a story) | yes | 0.0 | room join, relay connecting; story airports, home hosted, joined yes via relay, welcomed no, aligned no, at -, away yes, cards no, same session yes | - |
| 24 | room | yes | 0.0 | room wait, until welcomed, 0 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | - |
| 25 | room | NO | 30.1 | room wait, until aligned, 30078 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait aligned: not so after 30 s |
| 26 | room (the first headset's All arc, by itself (or its two-spot guide: see guide)) | NO | 30.1 | room wait, until cards, 30072 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait cards: not so after 30 s |
| 27 | room | NO | 0.0 | room check; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes; DIFFERS: allHere: wanted true, saw false | room check: allHere: wanted true, saw false |
| 28 | peer (the arc becomes a circle of hello) | NO | 10.0 | peer  | no presence with a head from the headset in 10 s |
| 29 | room | NO | 60.0 | room wait, until story, 60045 ms; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes | room wait story: not so after 60 s |
| 30 | room | NO | 0.0 | room check; story airports, home hosted, joined yes via relay, welcomed yes, aligned no, at -, away yes, cards no, same session yes; DIFFERS: story: wanted "hello", saw "airports" | room check: story: wanted "hello", saw "airports" |
| 31 | room | yes | 0.0 | room leave; story airports, home hosted, joined no, welcomed no, aligned no, at -, away no, cards no, same session yes | - |
| 32 | room | yes | 0.2 | room clean | - |

## 2. The every-story runs on v291, v292 and v293

The plan `bench/plans/dev.json`: every story opened, a chapter measured after 2 s and its start played through, 43
measuring steps. The headset posts it by itself after an update; `node tools/bench/bench.mjs run dev` sends the same from
the cloud. A step is past a threshold at script +0.3 ms, mean frame +0.5 ms or GPU busy +8 points against the release
before.

- **v291** (one panel-update code), two runs: 43 steps, none failed, mean frame times unchanged against v290. Script
  time read 0.05 ms higher in all 43 steps in both runs. Nothing in the changed code runs every frame, so it was taken as
  the headset's drift, unproven.
- **v292** (the landing package gone): 43 steps, none failed. Mean frame time within +0.09 and -0.12 ms of v291; script
  time mostly a little lower again (-0.14 to +0.06 ms), which settles v291's rise as drift; GPU busy within 2 points.
- **v293** (rooms on the bench), sent from the cloud after the rooms plan (jobs `20261206-122817-ylac`,
  `20261206-122818-dmae`, `20261206-122819-m8rb`): 43 steps, none failed, nothing past a threshold. Mean frame time
  within +0.05 and -0.10 ms of v292 (the largest rises: the robots into chapter 2 and the studio's example, +0.05 ms; the
  largest fall: airports' chapter 2, -0.10 ms); script time within +0.10 and -0.18 ms (ppicell into chapter 2 +0.10, the
  ovary's chapter 2 +0.09; airports into chapter 2 -0.18, the tour's chapter 2 -0.15); GPU busy within +1 and -2 points.
  v293 changed nothing a story runs in a frame, and the run agrees.

**Opening times** (ms, load / build as the bench reports them for the first opening of each story in a run). Two runs
of one version differ by about half a second in several stories, so one run against one run says little:

| story | v291, first run | v291, second run | v292 | v293 |
|---|---:|---:|---:|---:|
| cdk5 | 689 / 274 | 811 / 413 | 724 / 368 | 592 / 212 |
| airports | 527 / 313 | 531 / 314 | 699 / 432 | 517 / 270 |
| lbi | 2724 / 2386 | 2255 / 1902 | 3395 / 3003 | 2709 / 2366 |
| nmd | 1521 / 1190 | 2031 / 1610 | 2131 / 1695 | 1488 / 1152 |
| endo | 1971 / 1594 | 2685 / 2271 | 2637 / 2224 | 1991 / 1641 |
| pet | 1975 / 1581 | 2206 / 1896 | 2269 / 1860 | 1815 / 1476 |
| micro | 1791 / 1444 | 2366 / 1967 | 2285 / 1907 | 1727 / 1455 |
| ovary | 1259 / 953 | 1685 / 1347 | 1376 / 1137 | 1266 / 948 |
| qubits | 520 / 196 | 639 / 347 | 619 / 336 | 509 / 194 |
| mutation | 516 / 262 | 705 / 430 | 688 / 393 | 501 / 266 |
| topo | 1029 / 660 | 1279 / 920 | 1346 / 930 | 1042 / 660 |
| pass | 1131 / 829 | 1537 / 1235 | 1577 / 1272 | 1173 / 828 |
| soil | 1053 / 694 | 1341 / 1018 | 1431 / 1070 | 1005 / 710 |
| exposome | 1987 / 1345 | 2530 / 1774 | 2412 / 1740 | 2010 / 1310 |
| proteins | 295 / 117 | 428 / 207 | 433 / 212 | 300 / 118 |
| spatial | 460 / 212 | 425 / 184 | 456 / 214 | 484 / 183 |
| crowds | 517 / 241 | 515 / 262 | 521 / 241 | 513 / 237 |
| studio | 382 / - | 388 / - | 1034 / - | 1251 / - |
| ppicell | 2721 / 2015 | 2944 / 2192 | 2942 / 2214 | 2695 / 1997 |
| flock | 445 / 202 | 524 / 345 | 529 / 347 | 437 / 203 |
| robots | 600 / 331 | 912 / 670 | 987 / 701 | 603 / 351 |
| tutorial | 456 / 107 | 465 / 148 | 511 / 137 | 438 / 87 |

## 3. After the hand-over: the rooms plan on v294 (R2) and v295 (a bench job calibrates the room)

The same plan, sent from the cloud once the headset showed the new release three times in a row, the headset's own
automatic plan cancelled first. On v295 the plan was run from the pushed copy (`git show 8848120:bench/plans/rooms.json`
to a file, `bench.mjs run <file>`), because the working tree's copy was a builder's and the relay refused it.

**v294** (jobs `20261206-154011-hd2d`, `20261206-154323-jfud`): **R2 holds on the Quest.** Job 2's steps 1 to 3 (Enter AR
pressed on the start page while joined and welcomed) read `story: ''`, `home: 'bare'`, where v293 read `airports`,
`hosted`: no invisible carrier any more. Job 1's join, leave and second join from the Stories screen and the reload
passed as on v293. The headset still did not align (`calibrate` for 30 s, twice), so 21 circle steps failed softly
(8 in job 1, 13 in job 2), as on v293.

**v295** (jobs `20261206-164300-jlbz`, 33 steps, and `20261206-164404-yxca`, 37 steps): **68 of 70 steps passed, every
circle step among them.** `room calibrate` lined the room up through the pretend hand three times (the owner's two-spot
calibration: 14, 13 and 10 ms after the second spot, both spots 0 mm off, the third time inside airports through the
story's own pointer code); the `by: 'spots'` fallback was never needed (*already marks*). Every state after it read
`aligned yes (marks)`, `saved bench`, `new anchors 0`: a bench calibration in memory only, no place and no anchor
written. Then, for the first time on the Quest: a circle of hello written at the head, its story loaded from the Stories
screen in 815 ms in the same session (`home hosted`), walking out keeping the story, an *All stories* circle showing the
cards (302 and 813 ms), the first story's circle loading airports (1,093 ms; a load since R2), the first headset's own
*All stories* arc by itself once lined up. After both jobs nothing of either room was kept (`room clean` ok).

The two failures are job 2's steps 34 and 35, both soft: the peer wrote a circle of hello (`d1`) at the head, which
stands where the first headset's arc (`all01`) stands, and the headset stayed in the arc (`at all01`, story airports)
for 60 s. Headless runs had shown the same, and SPEC 32.7 left open whether a real head, never quite still, would walk
into `d1`: one that nobody wears does not. The plan step, not the app, is what is off: in the app the first other circle
turns the arc into an ordinary circle where it stands (`arcEnd()` in `shared.js`) and is placed where the person points,
so two circles never start on one spot. Not changed yet (`docs/handover-2026-12-06.md`, "What to do next").

The pictures (seven, `bench.mjs pic <id>`): the orange crosses of the two spots on the floor and the card *Room
calibrated*, hello's panel (*Six handshakes*) at its circle, the *All stories* cards twice, the *Getting around* card
away from every circle.

**The every-story runs on v294 and v295** (sent from the cloud after each rooms run; v294 jobs `20261206-154854-spnm`,
`-154855-1ff2`, `-154855-3jpj`; v295 jobs `20261206-164554-przy`, `-164554-jjvu`, `-164555-iaac`): no step failed in
either. v294 against v293 and v295 against v294, 66 measuring steps each: nothing past a threshold. v295 against v294:
mean frame time within -0.08 ms (pet, rays) and +0.08 ms (ppicell, rays), script time within -0.04 and +0.19 ms
(spatial, rays), GPU busy within -3 and +1 points. **The studio's example opened in 612 ms on v294 and 563 ms on v295**,
the fast mode again (v293: 1,030 to 1,251 ms). That is not yet the proof of v295's content tags: both runs came soon after
the rooms plan, and v295's own deploy changed every tag's form once. The proof is the first run after a later deploy.
**The proof came the same evening.** The docs push at 17:09 UTC re-stamped every file on the test place (`LICENSE` last
modified 16:30:40, then 17:09:46) and the tags stayed (`LICENSE` `"tt-a65ac9cc4a0f714a"`, `stories/studio.js`
`"yaaj-d94d44169da86220"` before and after). The next every-story run, the first after that deploy (jobs
`20261206-171952-loa9`, `-171953-g2l7`, `-171954-dt80`; no step failed), opened the studio's example in **396 ms**, where
v293's first runs after a deploy read 1,030 to 1,251 ms. Against the earlier v295 run: nothing past a threshold (mean
frame time -0.08 to +0.07 ms, script -0.17 to +0.12 ms, GPU busy -2 to +2 points).

## 4. The crowd on the Quest (v296), and a room that slows down by the minute (v297)

**The crowd plan** (`node tools/bench/bench.mjs run crowd`, job `20261206-200725-s8dh`, 56 steps, every one ok, about 8
minutes; the long automatic plan after v296 cancelled first). The relay played 0, 20, 40 and 60 pretend people into the
headset's bench room. Every person was drawn at 40 and at 60 (bodies 60 of 65, 60 signs, none unsigned); the relay used
under 4 % of a core and passed nothing by at any size; the page handled 600 messages a second at 40 (12.7 ms a second)
and 900 at 60 (15.7 ms). The pictures show 40 and 60 avatars with their name signs, and the 40 *here* (AR) as rays, dots
and signs only.

| stretch | frame mean (ms) | GPU busy % | the room tick (ms a frame) | its `soundZone` step | its people and bodies step |
|---|---:|---:|---:|---:|---:|
| 0 people (start) | 8.35 | 42 | - | - | - |
| 40 in front, bodies | 10.92 | 73 | 5.37 | 1.63 | 3.08 |
| 40, bodies off (heads and hands) | 8.75 | 46 | - | - | - |
| 40 round the circle | 12.04 | 60 | 6.72 | 3.62 | 2.52 |
| 40 *here* (AR, no bodies) | 10.90 | 41 | 5.85 | 4.87 | 0.43 |
| 20 in front, bodies | 13.35 | 59 | - | - | - |
| 60 in front, bodies | 17.18 | 62 | 11.74 | 6.60 | 4.50 |
| 60 round the circle | 16.65 | 57 | 11.30 | 7.28 | 3.39 |
| 0 people again (end) | 12.25 | 38 | - | - | - |

20 people cost more than 40 had, and the room stayed slow after everyone left: the tick's `soundZone` step grew through
the run whatever the count. **The drift plan** (job `20261206-201623-n1p6`: one pretend person standing still for 8
minutes, the tick read each minute; the plan is a scratch file, to be committed as `bench/plans/drift.json`) proved it:

| minute in the room | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | after |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| frame mean (ms) | 8.33 | 8.79 | 10.42 | 11.50 | 12.94 | 13.97 | 15.16 | 16.25 | 16.75 |
| `soundZone` (ms a frame) | 1.22 | 3.10 | 4.84 | 6.17 | 7.56 | 8.70 | 9.92 | 10.96 | - |

**A headset in a shared room at a circle slows down by about 1.5 ms a frame every minute** and does not recover while it
stays in the room: after 8 minutes it runs at 60 frames a second. `soundZone()` (`shared.js`) only calls
`HOST.audio.zone()` (`index.html`), which writes the narration's panner and the listener's AudioParams every headset
frame; the cause and its fix are step 1b of `docs/plan-2026-12-06.md`. The main site has the same code: an event of an
hour in one room would not be usable until the fix is on `main`. Bodies cost about 3 ms of script a frame for 40 and 4.5
ms for 60 on top, and the GPU's share rose from 42 to 73 % with 40 bodies in view (144k triangles).

## 5. The same two runs on v299 (step 1b's fix)

**The drift plan** (`bench/plans/drift.json`, job `20261206-221055-nbd4`, 45 steps, every one ok, 514 s): one pretend
person standing still at the circle for 8 minutes. The bench's case: the job is hushed and nobody wears or taps the
headset, so the shell's audio context does not render, the case that piled up on v297 (`tools/bench/SPEC.md` 33.10).

| minute in the room | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | after |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| frame mean (ms), v297 | 8.33 | 8.79 | 10.42 | 11.50 | 12.94 | 13.97 | 15.16 | 16.25 | 16.75 |
| frame mean (ms), v299 | 8.33 | 8.36 | 8.33 | 8.34 | 8.33 | 8.33 | 8.34 | 8.37 | 8.33 |
| the whole room tick (ms a frame), v299 | 0.94 | 0.79 | 0.80 | 0.75 | 0.73 | 0.73 | 0.72 | 0.72 | - |

**Flat: the room no longer slows down with time** (on v297 the tick's `soundZone` alone went from 1.22 to 10.96 ms).
A worn headset whose sound plays was never the case that grew, and is not shown here either.

**The crowd plan** (job `20261206-221057-9elp`, 56 steps, every one ok, 318 s; it ran before the short run's later parts,
which waited). Everyone was drawn at 40 and 60 (bodies 60 of 65); the relay used under 4 % of a core and passed nothing by.

| stretch | frame mean v296 | frame mean v299 | p95 v299 | missed a second v299 | GPU % v296 | GPU % v299 | room tick v296 | room tick v299 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 people (start) | 8.35 | 8.34 | 9.05 | 0.1 | 42 | 41 | - | - |
| 40 in front, bodies | 10.92 | 8.56 | 11.37 | 4.3 | 73 | 83 | 5.37 | 2.99 |
| 40, heads and hands | 8.75 | 8.37 | 9.35 | 0.5 | 46 | 46 | - | - |
| 40 round the circle | 12.04 | 8.35 | 9.40 | 0.4 | 60 | 72 | 6.72 | 2.37 |
| 40 *here* (AR, no bodies) | 10.90 | 8.33 | 9.22 | 0 | 41 | 43 | 5.85 | 1.04 |
| 20 in front, bodies | 13.35 | 8.34 | 9.27 | 0 | 59 | 75 | - | - |
| 60 in front, bodies | 17.18 | 9.05 | 10.58 | 0.8 | 62 | 83 | 11.74 | 3.92 |
| 60 round the circle | 16.65 | 8.61 | 11.06 | 4.3 | 57 | 79 | 11.30 | 3.03 |
| 0 people again (end) | 12.25 | 8.35 | 9.06 | 0.2 | 38 | 41 | - | - |

The GPU's share is higher on v299 because the headset now draws every frame of 120 instead of falling behind. **What
is left:** with 40 or 60 full bodies in view the graphics chip is at 79 to 83 % and a few frames a second are missed (4.3
at most, p95 about 11 ms); heads and hands only, or AR's rays, dots and signs, stay at 120 Hz with room to spare. The
script of 40 people is now about 3 ms a frame and 60 about 4 ms (the whole room tick, bodies included). Pictures: the
five match v296's (bodies at 40 and 60, heads and hands, and AR's rays and signs).

## What the numbers point to (not done)

- **A bench job must be able to calibrate the room.** Until then the rooms plan shows joins, leaves, the reload and the
  press of Enter AR, and no circle. `docs/handover-2026-12-06.md`, "What to do next", step 2, says where to start.
- **R2 can be built against the record above** (part 1, "The record R2 will be compared with"): its smallest proof on the
  Quest, the press of Enter AR in a room, needs no alignment.
- **The reload path is quick enough to test routinely:** about 23 s from the reload to the room's welcome, both jobs
  together under eight minutes.
- **Opening times need several runs before one is called slower.** The tour's 3,395 ms on v292 was one run's spread: on
  v293 it read 2,709 ms, and nearly every story opened as fast as in v291's first run again (the tour, the muscle
  story, the endotypes and the microanatomy about 0.6 s faster than on v292).
- **The studio's example opens more slowly since v292, in two runs in a row, and nobody has looked into why.** Opening
  `bliss-xp` read 382 and 388 ms on v291, then 1,034 ms on v292 and 1,251 ms on v293 (the whole step 3.7 and 3.1 s
  before, 5.6 and 5.7 s since). It is the one opening time that moved the same way twice. v292 took the landing package
  and `HOST.home.keep` out; whether that is the cause is not known. One more `node tools/bench/bench.mjs run dev`
  on v293 says whether it holds; if it does, compare the studio's opening step before and after v292 (1ae0c2a3).
  **Later the same day: it held (1,030 ms in a third run), and it is not v292's.** The relay's records since v270 show a
  slow and a fast mode, v291's two runs the fast exceptions; the slow mode is the first opening after a deploy, because the
  test relay's ETags change with every deploy and the studio is the one opening that goes to the network
  (`docs/handover-2026-12-06.md`, "Left open", has the evidence and the planned fix).
