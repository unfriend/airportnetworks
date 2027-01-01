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

- **Under way (1 January 2027)**: *Inside us*, third pass. On `dev` as package updates (still networks-v410): since 01:43 UTC panel, page and phone made anew and the brain down to one nerve cell (part 163 of `docs/headset-runs.md`); since 06:55 UTC the nose and the arm made anew (part 164; smoke block *inside* green, six networks opened and pressed on the published copy). Running: the last look over the whole story, four fresh pairs of eyes and one round of mending in `inside-nose` (outside), `inside-fibres` (organs), `inside-page` (use); the main conversation mends the words (`docs/body-explorer/third-pass/last.md`). Then sharp final pictures.
- **`dev`** is **networks-v410** since 30 December 2026: *Inside us* is the first card under *Experiments* (branch `fullbodyexplorer`), and an app story's card shows its photo. Before it v409, 26 December
  (commit `c157b37a`), by another session: v408 the haemoglobin film
  smooth and balls clear of the text panel, v409 no half balls in the panel. v407 before it: the film stories on one
  shared layer, the story tools (`tools/story/`), the model kit (`tools/forms/`), the film starter. Since v404 there are
  three sets of cards and the narration is off by default. Earlier releases: `whatsnew/`, `docs/history/steps-2026-12.md`.
- **`main`** is **networks-v362** since 11 December, the release the event of 14 December ran on. It stays there until the
  owner says (14 December: "Leave main at v362 for now"; 18 December: *Leave it for now*) and is not raised again before.
- **The headsets**: all four are the bench's since 14 December (the owner: "you can use all 4 headsets for benchs from
  now, will let you know when i need one"): **q3x** and **q3u** (Quest 3), **q2s** and **q2c** (Quest 2, not officially
  supported: noted, never fixed). Every job names its headset (`--hs`). Since 27 December
  **q3x** hangs in its own system (*Process system isn't responding*, seen again on 1 January): only a hand on it helps
  (*Close app*, or a restart); measure on **q3u**.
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
  then what is weak (`open.md` there). **To go on with it, start at `docs/body-explorer/README.md`**: the next steps in
  order, the two unfinished pieces as patches (the figures' new clothes, the nose's cut and its hairs), what the model scripts need. Not on `dev`: that waits for the owner's word. Not checked by anybody: worn
  comfort, the sounds, two real headsets in one room, any headset number of the last pass.
  **Work goes on since 29 December** (the owner: "please go on with the work", and later "q3x and q3u are online and ready for you, feel free to use both as you see fit"). Mended: what each
  opening left in the page's memory (a listener the shell never takes away; `docs/body-explorer/README.md`, step 1). Built, each in a checkout of its own (`.claude/worktrees/inside-*`,
  branches of the same names, joined into `fullbodyexplorer` as each stands): the nose with its cut folds and beating hairs, the heart, the muscle fibres and the arm, the brain, the two figures' clothes and
  organs; after them the liver and nucleus, the flight and hall, the synapse, the networks and words. Each is judged by a fresh critic and mended once. Both Quest 3 give the pictures and numbers.
  **Joined (30 December, 09:20 UTC), and with it wrapped up for tokens: the brain down to a thorn; the arm's muscle and the heart's rods down to one motor; the heart from its bag to its net of cells; loading ahead in one Worker, file by file (standing 4 s at fourteen places: 73 late frames before, 16 after; joined, 2 s at eighteen places: 4); the two figures (a real skull and jaw in glass, round ribs, lungs of one piece, clothes that hang, slimmer plinths); the nose from the cut head to the virus and to a gate of the nucleus (one cut that travels, hairs that grow out of their roots, a whole nucleus); the networks in five organs and the body, one message through the cell in nine steps, every name beside its thing, the words checked against the literature; the heart and the arm made in short steps (4 ms at most on a Quest 3, up to 32 before); every card of heart, arm and nose names its papers and molecules; the liver, its nucleus, spools and the copied gene, and the nose's nucleus with its measured gate; the way through a thorn into the synapse, in a real slice of cortex; the flight from the globe over Vienna into the hall, mended; the networks on the parts they name, at every size; the heart's wall carved in three rows of bundles down to its cells, and its bag; the nerve's ending on the muscle, one scene from its sheath down to one channel.** After joining it: a jump out of the heart left both figures dark; mended, with a check in `test-wings.mjs`. All eight long tests of the story pass on the joined version (one found 20 MB left behind by every opening: the second skin of the heart's bag, mended). Half done, not joined, on GitHub: `inside-brain`, `inside-shell`, `inside-nose`; not begun: the arm's upper half, the panel with the page and the phone. Numbers: headset runs part 161; what is weak: `packages/inside/src/notes/open.md`.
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

- **2026-12-29 19:05 UTC** **The body explorer: the arm's muscle and the heart's rods are mended and joined** (plan row FB; branch `inside-fibres`). Smooth banded rods in place of the brown bricks, motor heads in pairs in
  their measured rows, the arm cut with nerves, vessels and a round rim. After the join eight places on both Quest 3, networks on: .78 to .85 of the chip, 247,000 triangles at most, 2 late frames at most. Pushed
  before it: the brain, the memory leak, the sources of all claims (6dfe3f23a; the push tier 5 of 5).
- **2026-12-29 17:50 UTC** **The body explorer: the way into the brain is mended and joined** (plan row FB; branch `inside-brain`). The opened head slides away whole; the brain is opened slice by slice down to its
  grey rim and white core; the measured cell lies in packed tissue of real strands, with some 5,100 thorns. All 13 findings of the critic answered; the brain's data 10.6 MB (14.7 before). On both Quest 3 every
  place to -5.12 is at .86 of the chip or under; -5.25 is .96, in the synapse builder's range. Also today: every claim on the story's cards checked against its source
  (`packages/inside/src/notes/facts.md`: 142 right, 20 to correct, in the words builder's hands), and the cause of the late frames found (the next organ is made while one stands and looks).
