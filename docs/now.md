# Where things stand now

The running record, rewritten in place (plan row RP, the paperwork split; the owner, 10 December 2026: "Shrink the daily
paperwork. One running handover file and one plan, rewritten in place, instead of new dated pages each day"). It replaces
the dated handover pages, which are frozen as of 14 December 2026 (`docs/handover-2026-12-08-late.md` was the last; each
dated page says so in its second line). The plan is `docs/plan.md`, the headset measurements `docs/headset-runs.md`, and
`HANDOVER.md` stays the page for colleagues who take the project over.

How it is kept: the top part ("What stands") is rewritten whenever it changes, never added to. Below it, one line a
step, newest first, each stamped in UTC; a step stays 24 hours, then `node tools/docs/now.mjs` moves it to
`docs/history/steps-<YYYY-MM>.md` (`--check` exits 1 while a step is older than 24 hours; `--dry` says what would move).
The detail of a step goes where it belongs (the plan's row, a headset-runs part, a detail file, the logbook), and its
line says where.

## What stands

Rewritten on 26 December 2026, on the branch `fullbodyexplorer`. What stood here before, word for word:
`docs/history/what-stood-2026-12-26.md`.

- **`dev`** is **networks-v409** since 26 December 2026 (commit `c157b37a`), by another session: v408 the haemoglobin film
  smooth and balls clear of the text panel, v409 no half balls in the panel. v407 before it: the film stories on one
  shared layer, the story tools (`tools/story/`), the model kit (`tools/forms/`), the film starter. Since v404 there are
  three sets of cards and the narration is off by default. Earlier releases: `whatsnew/`, `docs/history/steps-2026-12.md`.
- **`main`** is **networks-v362** since 11 December, the release the event of 14 December ran on. It stays there until the
  owner says (14 December: "Leave main at v362 for now"; 18 December: *Leave it for now*) and is not raised again before.
- **The headsets**: all four are the bench's since 14 December (the owner: "you can use all 4 headsets for benchs from
  now, will let you know when i need one"): **q3x** and **q3u** (Quest 3), **q2s** and **q2c** (Quest 2, not officially
  supported: noted, never fixed). Every job names its headset (`--hs`). **q3u** has its helper
  back since 26 December but waits for somebody to press *Enter AR* on it (its status says *held*): measure on q3x.
- **three.js** (plan row TJ): r187 is the default since v370 (16 December). Left, on the owner's word: step 11 (r128
  removed) and stage 2.
- **The guard hook** is in **log** mode (`.claude/hooks/guard-mode`; the owner, 14 December: *Keep logging*).
- **The logbook** is up to date (read on 26 December 2026, 15:25 UTC): every release from networks-v402 to v407 has its
  post (v403's and v404's do not carry the number in their titles or tags), and the full body explorer's decision is in.

**In flight**

- **The full body explorer** (plan row FB; branch `fullbodyexplorer`, cut from `dev` at networks-v407; the owner, 26
  December 2026: "lets do this on our own branch based off current dev call it fullbodyexplorer"): a woman and a man in a
  white hall, and one zoom from the globe through them down to the molecules, five organs deep. It is the package `inside`
  (*Inside us*, hidden: `#inside`); the contract is `packages/inside/src/SPEC.md`. The owner ended the last pass on 27
  December ("start nothing new and try to wrap up soonish"): everything finished is joined, nobody is building.
  Next: the headset's list when it is back (`packages/inside/src/notes/headset-list.md`, about 28 December, evening UTC),
  then what is weak (`open.md` there). Unfinished and only on this machine: the figures' new clothes (`inside-shell`), the
  nose's cut and its hairs (`inside-tissue`). Not on `dev`: that waits for the owner's word. Not checked by anybody: worn
  comfort, the sounds, two real headsets in one room, any headset number of the last pass.
  Found at the very end and not mended: each opening of the story leaves some 20 MB in the page's memory (`test-again.mjs`:
  41.9 MB from the second opening to the fourth; the graphics card gives everything back). It was 1.4 MB over six openings this
  morning, so it came with the last pass; look there first (`--who`, `--snap`), before the story goes to `dev`.
- **The 3D stories measured on v407 on q3x** (plan row MR3's next step, against headset runs part 157), by another session:
  no bench job of ours meanwhile. Its branch `claude/pensive-albattani-fhxyj7` holds two commits `dev` lacks (`72b0c388`,
  `515f60ab`: the soil's load limit in the smoke test, the bench's line on two eye sizes).
- Paused on the owner's word: the modularity reviews (rows MR and MR2's row 6) and the picnic's fix round (row CF).

**Waiting for the owner**

To decide:

- **The branch rule on `main`** (the owner's *Add it, required*, then *Both*), not set yet (read on 26 December): on GitHub,
  Settings, Branches, a rule for `main` that requires the check `push tier` and lets nobody bypass it, force pushes and
  deletion off (`docs/agents/releases.md`, "Git steps").
- **From the review of the newest stories** (row MR3): three places nearer than 0.35 m to the face (*The living neuron*
  4:12, *The living tissue* 5:02, *The coldest map* 4:28; headset runs part 157), *The stowaway* at the limit: keep or move
  back? May the school of fish in *Faster than the shark* count as a live simulation, as Pass it on's does? What to do with
  the unused AR code of *The future, remade*? A scientist to read *Why a leaf is green*.
- **Before the remakes go to `main`** (the owner, 24 December): their authors are asked first (ten messages are written for
  the owner to send; each yes goes into `docs/data-and-permissions.md`); for *One ordinary morning* DisGeNET's and IHME's
  terms too, for *The one that got away* whether the unpublished field trial may be public. Who has read *Faster than the
  shark*'s German text?
- **The picnic's fix round** (row CF): four faults (the extra arm, fingers and toes, the blanket's corner); *All the way in
  3* replaced the rest of that row's plan.
- **The review** (rows MR, MR2): the word to go on; then the twelve older stories in one batch, by the owner's order (row 6,
  the older stories onto the template's rules, stays open beside it). Two studio oddities, three improvements to the bench
  and the relay's error answers were noted and not chosen: not to be built unasked
  (`docs/history/what-stood-2026-12-26.md`).
- **three.js** (row TJ): step 11 and stage 2's start.
- **The Draw lab's hidden balls** (row HB): the verdict on the cuts in the scene; whether the seven Experiments cards go into
  *Take all stories*, the performance run and `bench.mjs whole all`.
- **The guard hook's enforce mode**: asked again once an Agent-tool agent has been seen in its log.

To try in a headset (nobody has worn these, or only in part):

- *All the way in 3* (row A3: comfort, stereo, letters, a fine shimmer at 1:53 to 2:05), *The living ovary* (LO), *One
  ordinary morning* (EX; its very first opening falls under 72), *The stowaway* (FL), *The one that got away* (SL): a worn
  look, controllers in explore mode, two people in a room, an ear for the voice and the sounds. *The living muscle*: how its
  new line sounds (1:12).
- The cat and the chooser (row CT; `extras/cat/README.md`) and the extras' slot (row XM: A, the Spaceship row, the goggles
  starting an extra, the ships in a shared room, the sounds).
- The flip to r187 worn (`docs/spec/worn.md`), and occlusion after it (row OL: "i will check with r187 first and then we
  discuss again").
- In a real room: v378's reset of everyone's settings (row MR, row 9), the Circles tab's Narration row and people list, Talk
  on another device, trackers from a PC, camera mode on a real phone and a phone's AR, the studio's grips with two hands and
  Undo of a screen's play, an area-paired place across a reload (v386).
- The QR range test with the print page (row QR).

On the owner's laptop or server:

- Pull and start `fleet watch` again (the corrected heat reading and v382's password question, headset runs part 103); q3u's
  helper with it.
- The event kit on a Mac (row EK), once `main` holds it.
- If wanted: the relay's copy of a headset's log, readable only on its server (headset runs parts 100 and 102: the update
  order's lines, mended in v383).

Small, for a session: the pass story's hint in "panels only" mode says "Sticks: size and spin"
(`packages/pass/src/engine/e2_text.js`, `xr.hint`, and its German twin) and should match what that mode offers; row RP's
checks 4 to 8 and `proofs.mjs` (later); the aging ovary's early 45 to 76 ms frames (row M5).

**Left to clean up** (nothing is deleted without the owner's word): no worktree but the checkout is on this machine. On
GitHub these branches are whole in `dev` and could go: `airports-3d`, `catpet`, `endotypes`, `exposomenew`, `muscle-and-heart`,
`one-scan-one-system`, `pass-it-on`, `soilnew`, `the-aging-ovary`, `the-mutation-machine`, `the-shape-of-tissue`,
`three-qubits`, `tissue-and-time`, `ui-fixes` and six `claude/*` (`elegant-planck-b3b436`, `gifted-albattani-gslxs7`,
`laughing-brahmagupta-f4bi7z`, `optimistic-thompson-l9bw52`, `vibrant-goodall-0k05oa`, `vigilant-wozniak-q46ruu`). Not in
`dev`, to keep: `relay-stories`, `unity-importer`, `claude/pensive-albattani-fhxyj7`, `claude/trusting-hypatia-ca5qv0`,
`ccr-8a3939c6-jo4hr1`, `copilot/assess-code-quality-security`.

## Steps

One line a step, newest first, times in UTC (the commit that wrote each step down; the late handover's own clock on
14 December ran up to 2.5 hours ahead after 15:00). Older than 24 hours: `docs/history/steps-<YYYY-MM>.md`; before
14 December, 14:45: `docs/handover-2026-12-08-late.md`, "Done since 21:35, as it happened".

- **2026-12-27 16:47 UTC** **The body explorer is on GitHub** (branch `fullbodyexplorer`, 01e87b88): the whole push tier passed (56 packages opened, 108 own tests). By hand: the shared room with three pages, all wings there and back, the long visit pass; the triangle lists of an opened cut are given back now (3 MB an opening before). Three small things are open, two in `packages/inside/src/notes/open.md`, one in the paragraph above.
- **2026-12-27 15:36 UTC** **The body explorer is wrapped up on the owner's word** (plan row FB). Joined since 14:42: the organs' small mends, heart and arm (one whole pulling piece, one motor with its ghost and two marks), the nucleus as one solid body, the flight (matte blocks with yards, a dark even Danube, no trails), the brain (one flat cut from the crown to the touch of two cells, through one measured thorn). The graphics programs are written down anew for all seven parts; `test-wings` and the long visit pass. The first push tier of the day stopped at one sentence that was changed in `text.json` and not in `script.mjs`. The package holds 63.3 of 64 MB.
- **2026-12-27 14:42 UTC** **The body explorer's last pass: five parts are in** (plan row FB). Joined since 11:00: the nose's wall opened cell by cell, the organs along an anatomist's line (the fat folded up, lungs, kidneys, spleen, womb and pancreas new), the first ten seconds of a visit (one button, *Start*; a real phone had shown no card at all, because our pictures ran without the shell's focus view), the networks (the body's 25 links compare many people, with no change over time; one message followed through the cell), and her liver's way in (a stepped window whose floor is whole six-sided blocks, instead of the orange disc). The 14 quick checks pass after each. Two fresh critics more, for the brain and the nose: 5 of 10 each. Still to come: heart and arm, the brain's wall, the nucleus, the flight, the figures' clothes, the nose's last two points; then the lists of the graphics programs once for all wings, the long tests, a critic for the liver. No headset number for any of it: the headset is travelling until about 28 December.
- **2026-12-27 10:29 UTC** **The body explorer's second pass is judged by seven fresh critics, and the last pass has begun** (plan row FB). Joined since 08:00: the whole organs, the heart's wall and net of cells made lighter (a shader that may drop a pixel makes the chip work out every hidden layer; only the triangles at a cut edge may hold it now), the brain, the arm's four networks (31 proteins with 43 links at the nerve's end, 28 with 50 in the threads), the memory's mends: six openings in one page end within .2 MB of the first (`packages/inside/src/test-again.mjs`), and a graphics card lost and given back brings the same picture again. All quick checks pass on the joined state; the long tests, the push tier and every headset number are still to come for it. The seven critics are agents of ours in the part of experts, not experts: 5, 5, 5, 5, 5, 5 and 6 of 10. One of their heaviest points, the panel in front of the woman in a headset, was a fault of our own pictures: `look.mjs --headset` hung the panel at the engine's default place; the real headset's pictures show her free. The tool is mended (0efde772).
- **2026-12-27 08:00 UTC** **The body explorer's fifth way is in, its figures and hall are finished, and the headset's dropped frames are explained** (plan row FB). Joined since the push (GitHub still has e03f207b): the arm's muscle down to one motor and one channel, the DNA and the flu virus from their measured shapes, a choice of organs at every end, the figures in porcelain and blue-grey cloth, the hall's last pass, a three-page test of a shared room (47 checks). On q3x at 90 Hz nearly every place stands without a missed frame. From 06:54 to 07:22 everything missed frames: not heat but memory, 70 to 90 MB left behind at each opening of the story (`docs/headset-runs.md` part 160; how to see it: `docs/agents/bench.md`, "Reading a measurement"); mended on the page, to be proved on the headset. The owner asks for at least 72 frames on a hot headset: some ten places use more of the graphics chip than that allows and are being made lighter. The owner travels with the headset from 07:50 UTC for about 36 hours: until then no headset runs, what must be measured is listed. Found on the side, in a story of its own: `dive3` leaves 131 MB behind at every opening (plan row A3).
- **2026-12-27 05:30 UTC** **The full body explorer's second pass is on GitHub: tissue, brain and organs joined, a second leak closed** (plan row FB). `fullbodyexplorer` is e03f207b. The nose and the liver are cut open after microscope sections, the brain is one surface from the folds to the white matter, the organs fit the new figures at a third of the triangles. The push tier passed at its second try with the machine quiet. The leak: the liver's waiting second look was never let go and held 48 MB at every visit; 86 MB after one to four visits now. A usage limit stopped all builders from 04:17 to 05:32. Both bench headsets still need a hand.
- **2026-12-27 03:55 UTC** **The full body explorer's hall, its way down from orbit and a sounder engine are joined** (plan row FB). The hall is one glass house in one low evening sun, the same from outside and inside, and in AR it gives way to one's own room. The leak is out, a level that fails is put away whole instead of failing in every picture, all 130 graphics programs are made behind the first loading card, a ride ends where it was sent (three out of four had ended up to .18 of a view unit beside it). Quick checks pass; nothing of it has been on a headset, both still need a hand. A new rule for builders: a copy goes to a headset only after a minute in a pretend session here without an error or a long halt.
- **2026-12-27 03:01 UTC** **The full body explorer's figures are made anew, its panel and networks are joined; both bench headsets are out** (plan row FB; `docs/agents/bench.md`, "a headset whose own system hangs"). The woman and the man stand with their weight on one leg, the head is cut cleanly through its middle, the arm's window shows its muscles. On a phone and on a computer one gets from the hall to a molecule by pressing one button seven times, without an error. The q3x hangs in its own system since 02:08 and needs a hand, the q3u waits for *Enter AR*: nothing newer than 02:04 is measured. A leak was found on the way (the story kept the numbers of every organ it had put away) and is mended in its builder's branch.
- **2026-12-27 02:05 UTC** **The full body explorer's heart is made anew and its organs are whole** (plan row FB; headset runs part 160). The heart: a window cut in steps, forked cells, one pulling piece opened, rows of motors, 17 graphics programs in place of 39. The organs: lungs of five lobes, stomach, womb, bowel; the first load is 1.4 MB of them in place of 4.8. Builders photograph their own versions in the q3x now. Open: the lifted organs draw up to 420,000 triangles an eye, first arrivals halt once.
- **2026-12-27 01:05 UTC** **The full body explorer's outdoors and its new panel are joined; the push waits for a machine that can pass the opening test** (plan row FB; headset runs part 160). One evening from orbit to the hall, 90 frames a
  second at eleven of twelve stops; a panel with one next step, Closed, Opened and Glass at its foot. Found: only linking a graphics program costs on the Quest 3, 91 to 366 ms in one block, mostly by its vertex text. Seen in AR for the first time.
- **2026-12-26 22:45 UTC** **Six fresh critics judge the full body explorer's first draft: 5 of 10 each; the second pass has begun** (plan row FB: what they praise and fault). Their worst fault outdoors, Vienna as a brown stain from 20 km, is
  mended and seen in the Quest 3. First rides run nearly clean on the way itself; the graphics programs are made one by one while one stands
  in the hall, where the picture still sticks for up to 0.22 s (a fresh copy, all parts joined, 23:16 UTC: brain 12 of 976 missed, liver 86 of 890, heart 64 of 890, nose 26 of 969). The push checks ran out of time twice: two of our tests
  open a browser and were not listed as such (they are now), and nine builders share the processors.
- **2026-12-26 22:35 UTC** **Every way of the full body explorer photographed step by step in a Quest 3; a fault only the headset has is mended** (plan row FB; headset runs part 160). The smaller copies of array pictures were empty on
  the headset: the nucleus was a black hole, far walls were flat. Mended, and the rule is in `docs/agents/stories.md`. Joined: the finished arrivals hall, both opened bodies made anew, the opened head, the evening sky over Vienna, the networks'
  names, the brain's own cards. 71 of 75 places hold 90; first rides into liver, heart and brain still halt (up to 206 ms).
- **2026-12-26 20:25 UTC** **The full body explorer joined with networks-v409, its glass seen on a Quest 3 for the first time** (plan row FB; headset runs part 160). The work of all eight builders is in one branch: whole brain, his new organs, glass, the evening outside, the networks of four places. The rides hold 90 frames a second; under it are the first three seconds of a first ride and both figures in glass. Glass had been an empty picture (a data file never built stopped every frame): mended. The sources and licences of everything it shows are read and named (`packages/inside/NOTICE.txt`, `docs/data-and-permissions.md`). Found on the way: *The living neuron* (`cdk5live`) ships neither the FreeSurfer nor the MNI licence text yet, which both ask for.
- **2026-12-26 18:05 UTC** **The full body explorer runs from the globe to a molecule on a Quest 3** (plan row FB; headset runs part 160). One unbroken zoom: the globe, Austria, Vienna, the Prater meadow, through the roof window to the two figures, and down into heart, liver and nose. The triangle budget is doubled as the owner guessed (300,000 an eye). Parts that stopped arriving after a few visits come back now; the hall with both figures opened went from 13.74 to 8.81 ms. Open: black ground for the first ten seconds, a grey band above the roof, a stutter as the hall first opens. Nobody has worn it yet. Next: join the rebuilt figures and organs, push, a fresh critic.
- **2026-12-26 17:00 UTC** **networks-v408 is on `dev`** since 16:41 UTC (9e42dcb3) **and measured on q3x**: *Four seats for oxygen* 119 pictures a second from start to end (107 before; 84 at its haemoglobin). The pictures showed half balls standing out of the text panel, which the pretend headset had not: mended and tried on q3x by a script first, **networks-v409**. GitHub's push check of 9e42dcb3 was red in one timing (*The future, remade*'s longest loading turn over 160 ms twice); here it is 82 to 85 ms, as before the change (80 to 84), so it was that machine.
