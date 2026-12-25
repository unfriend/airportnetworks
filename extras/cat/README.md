# The cat (an extra: `extras/cat/`)

A ginger and white cat for the room you are in, in a headset, over every story and on the Stories screen. The owner, 24
December 2026: "design a cat pet that can be controlled with the stick, a is jump, b is meow", "make sure that the
animations are really high level impressive", and "if the cat is not operated for some time it should start doing its own
thing and chill and play around the player who spawned it"; and "when the cats meet they should interact naturally, two or
in groups". It needs shell 405 (the chooser and the control `b`). The
contract it keeps: `extras/README.md`; deleting this folder and running `node tools/packages/scan.mjs` takes it away.

- **The folder.** `extra.json`; `cat.js` (all of it: LOOK, RIG, BODY, MIND, the shell's side); `sounds.js` (its sounds, run
  before it); `cat.bin` (the mesh and the bones), `coat.webp` (the colour), `fur.webp` (the hairs), fetched when it is first
  called or shown (`load`); `src/` (what makes them) and `test/`, neither listed nor fetched. In a page its api is
  `HOST.extras.get('cat')`.

## Controls

- **Call it.** The right stick clicked twice, then its plate in the chooser (alone, without the spaceships, the double click
  calls it at once); or *Cat: call it* on the headset menu's Settings page. It appears 2.5 m away, before you and a little to
  the side, and comes to you. Only in VR or AR, never in camera mode or a phone's AR (`whyNot`).
- **The right stick** walks it the way you push, as you look: pushed ahead it goes away from you. Further is faster: 0.28
  to 2.4 m/s, so a walk, a trot, a run (`steer`).
- **A** jumps: about 0.34 m, held up to 0.62 m; with a table or a sofa ahead of it, it jumps up there (`hop`). **B** meows.
- **A hand**: held low and still near it, it comes, sniffs and rubs its cheek on it. Stroked (head, back, hips) it leans in,
  shuts its eyes and purrs, and the controller purrs with it; stroked for long it may roll over.
- **Send it home**: its plate again, *Cat: send it home* in the menu, or the session's end. It walks off and fades. Another
  extra chosen in the chooser takes its place at once (`stop('switch')`). The A that chose it is let go first (`S.arm`).
- It holds the right stick (`HOLD.steers`); the ray, the trigger and the grip stay the story's. A story change carries it over
  (`detach`, then the next frame hangs it in the new stage).

## Alone

`think` runs once a frame. With the stick and A left alone for 1.1 s it looks up at you, then takes up one thing at a time,
by chance among what fits (`choose`, `DOES`), within about 2.4 m of you (`REACH`):

| `does` | |
| --- | --- |
| `attend`, `come` | waits for you and sits down; comes after you, tail up, when you are more than 3 m away |
| `sit` | sits near you, looks about, washes, scratches, yawns, shakes itself |
| `loaf` | lies with its paws under it or before it, the back round, eyes half shut, sometimes kneading |
| `sleep` | turns round once and naps curled up (only after a while in peace) |
| `flop` | throws itself on its side before you (a shoulder dips, the rest falls after it), rolls, or stretches out full length |
| `rub` | goes once round your legs, cheek first, purring |
| `play` | creeps up on its ball of wool, wiggles, pounces, bats it and runs after it; now and then throws itself down beside it, hugs it and kicks it with both hind feet till it flies off |
| `explore` | walks here and there, nose down |
| `zoom` | a few seconds of running round you for no reason |
| `climb`, `down` | up on a real table or sofa, sits or lies there, looks over the edge and hops down |
| `stretch` | after lying down for some time |
| `hand`, `pet`, `led` | your hand is held low; you stroke it; you steer it |

The ball rolls, slows, bounces, turns back about 2.9 m from you, and can be pushed with a hand (`ballStep`).

## Cats that meet

In a shared room every cat is thought for on its owner's device; the others are known there by what they send, and each keeps
within 3.3 m of its owner (`LEASH`). A meeting is agreed, not calculated twice: whoever asks sends `w: [whom, what, phase, asked]`,
the other answers with the same, and the asker leads through the phases (`WK`, `go2`; both ask at once: the lower id leads). One
that does not answer (asleep, being walked) is still sniffed at, brushed past or lain down beside, on the other's own account.

| `WK` | |
| --- | --- |
| `greet` | tails up, nose to nose, a sniff; the first time one stops short and has a look |
| `brush` | past each other, leaning, cheek first, the tail laid over the other's back; round, and once more |
| `groom` | one lies down, the other washes its head: five or six strokes, then another place; the head gives way and leans in |
| `chase` | one runs, the other after it; they stop low, face each other, and it goes the other way round |
| `tussle` | one throws itself on its side, cuffs, holds on and kicks full length; the other stands over it, back arched, ears flat, tail lashing, pats, noses, hops back and in |
| `box` | both up, a paw's length apart, cuffing by turns; the one that is hit ducks |

What follows what is chance among what fits (`after`): how tired it is, how long since the last meeting. Alone one also joins in
(`DOES`): `nap` down beside one that lies, `tail` (stalks a tail that twitches), `keeper` (waits for another's ball and
bats it back), `after` (runs along with one that runs by), `tag` (walks along with one that is walked). So three or four fall into
heaps, chases and games without anyone directing them. What one does to another shows on every body alike, on each device by
itself (`felt`: washed, cuffed at, its tail hunted). They do not walk through each other (`apart`; whoever has further to where their ways cross waits, `gives`, and one that runs looks
for the gap, `dodge`), nor lie on each other: a
place is judged by how the cat will lie there, long and curled up (`crowded`); if somebody is quicker, the farther one gives
way and looks for another (`nap`, `lost`). When most of them sleep, one that is up rather stays up, so somebody is always about (`choose`).

## A real room

In AR, where the session lists its planes (`detectedPlanes`, read every 2.5 s: `planes`), horizontal ones between 0.12 and 1.4 m are
tops it can stand on. A table, desk or shelf it can walk under; anything else (a sofa, a bed) is solid and it goes round
(`solid`, `keepOut`). By itself it climbs tops between 0.25 and 1.15 m. Walls bound where it goes (`clear`) and turn the ball
back. Without planes, and in VR, there is only the floor. Nothing real hides it unless the shell's occlusion does.

## How it is built

- **The mesh**: one skin of 8,000 triangles (5,694 corners) and 43 bones, bent in the vertex shader (`SKIN`), not by three.js, so both copies
  of three.js draw it.
- **The fur**: the skin again as 4 to 11 layers outside it, more the nearer you are (`drawCat`; others' cats at most 5; the more cats within 1.3 m of the eyes, the fewer each, `FUR_N`, `FUR_O`, `closeBy`; as few as 3 when frames come late, `pace`; none on a cat behind you), one
  instanced draw. Each layer keeps only the spots where a hair reaches that far, moved along the lie of the coat (`FUR_V`,
  `FUR_F`). Six coats (`COATS`): the picture's ginger and five dyes, chosen so that no two cats in a room look alike.
- **Eyes, teeth, tongue, whiskers and shadow** are three small draws more: an iris behind a cornea with a slit that opens; ribbons
  never thinner than a pixel; a soft shadow worked out from 14 balls (`SH_F`). It has its own light (`LIGHT`), not the story's.
- **The rig** (`solve`): a pose is a few numbers (the hips, the bend of the back, each foot, the look, the tail). The feet are put where
  they stand and each leg is solved to its foot, the shoulder blade swinging first and standing up over the back as it bears the weight.
- **The gaits** (`GAIT`, `walkStep`): a clock a stride long; walk (hind, then the same side's fore), trot (diagonal pairs) and run, mixed by the
  speed. A standing paw stays where it is; a swinging one goes to where the body will need it. Strides and contact times are
  measured cats' (Galvez-Lopez and others, Zoology 114, 2011).
- **The jump** (`jumpStep`): it gathers, pushes, flies a true curve, reaches down with its forefeet and brings the hinds in behind.
  One asked of a cat still curled up waits until it has its legs under it (`folded`, `B.jumpQ`); so does walking off.
  What a paw or the back was doing carries over into the next movement and dies away (`carry`, `flow`), so nothing jumps.
- **The poses** (`POSES`) and the small **acts** (`ACTS`: wash, stretch, yawn, scratch, wiggle, bat, knead, roll, bunt, nose, lick, paddle,
  shake) are springs towards numbers. Nothing is a recording. Nobody lies down in one piece: `WAYS` says what a change of pose passes
  through. A spring swallows quick strokes, so licks, scratches, ducks and the rump before a pounce are added after it
  (`W.nu`, `nr`, `ny` the head; `W.bx`, `bz`, `bs`, `br`, `bh` the trunk).
- **The floor** holds what lies: the chest and the head are kept above it, the back and the neck give way (`rest`, `chin`).
  The curl's body and legs were found by a search (the whole trunk within a centimetre of the floor, no leg out of the ring).
- **Its plate** in the chooser (`card`): a cat of its own at 0.27 of the size, sitting; it washes or yawns as you come to it.

## Sounds

`sounds.js`, each named `cat-...` and played from where it happens through `HOST.sfx.play`: `meow1` to `meow5` and
`mew1` to `mew3` (a real cat's, cut from two CC0 recordings: `NOTICE.md`), `purr` and `purrOut` (made in the file, a breath at a time, only while it
is stroked or rubs along you), `hop`, `land`, `step` (running only) and `ball` (a pat and a small bell). No sound goes on by itself.

## In a shared room

Lined up, the cat stands in the room's coordinates, so everyone sees it at the same place; else on the session's own floor.
`out()` gives its part of the presence, `x.cat`, 15 times a second: when it was called (`lt`), its coat, place and
heading, where it wants to go, pose, act, look, jump (with how high, and how long until it leaves the floor), meows counted, ball and
meeting; at most about 220 bytes. `presIn` moves the same body by it on the others' devices,
drawn along gently and put there when more than 1.2 m off. At most 6 cats of others; one whose part stops for 5 s fades. The ball of
someone else's cat is drawn where that one has it. The people list says *has a cat out*. Nothing of it is a room key or in a story's state.

## Making its files again

`src/make.sh <work folder> [triangles] [pixels]` runs, in order: `model.py` (the sculpture of `body.py`, a skeleton and round shapes blended
into one surface, turned into a mesh, thinned by Blender's decimation in `thin.py`, bound to its bones and laid flat), `coat.py` (the hairs, their lie
and the ginger tabby and white) and `pack.py` (`cat.bin`, `coat.webp`, `fur.webp`). `PY` names a Python with numpy, numba, scipy,
scikit-image, fast-simplification, xatlas and Pillow, `BPY` one with Blender's `bpy`. `src/voice.py <folder>` cuts the meows and
writes them into `sounds.js` between its two marks. Then `node tools/packages/scan.mjs`.

**What it was made from**: our own sculpture and paint. Its proportions were measured on openly licensed photographs of
standing cats, its movements were compared with a film in the public domain (Alexander Hammid's *The Private Life of a Cat*, 1947); none of
that is in the repository. The head is the sculpture's times `HS` (1.07: `body.py`, and what `model.py` and `coat.py` give in the head's own
centimetres); `cat.js` follows it by the eye's size (`eyesGeo`, `whiskGeo`), and `NOSE`, `MOUTH` and `CROWN` are to be measured anew after a change.

## Testing it

- `node tools/smoke-all.mjs --blocks "cat" -j 1 --logs <dir>` (`tools/smoke/25b-cat.mjs`, about 20 s; `CAT_SEED=7` another life) and
  `node tools/collab.mjs --cat` (`tools/collab/47-cat.mjs`, about 25 s); what they hold: `docs/agents/testing.md`.
- `node extras/cat/test/life.mjs [minutes, 20] [seed] [--list] [--room]`: minutes of its life without drawing: bones that jump, paws
  that slide or sink, and what it did. `node extras/cat/test/shots.mjs <out.png> <plan.json>`: film strips from
  `test/view.html`, the cat without the app (opened by a person: arrow keys walk, A jumps, B meows, S sits).
- `node extras/cat/test/together.mjs [minutes] [seed] [cats] [--lag s] [--stick] [--list]`: two to five cats, each on a device of its own, with a slow
  network between them: how far apart two devices have the same cat, whether any walk through each other, have a head in another or hold each other up.
- `HOST.extras.get('cat')`: `state()` (out, what it does, act, pose, place, speed, jumps, meows, others), `line()` (the Debug tab), `debug`.

## Known limits

- Five cats in one small place: two that pass may overlap a few centimetres for a moment (0.1 to 1 s in seven minutes).
- **Five cats at 0.7 m, all in view over the heaviest story, are too much for a steady 90**: 83 frames a second on average, single seconds lower;
  at 1.3 m 104, one cat at half a metre 108 (`docs/headset-runs.md`, part 153).
- It knows planes only: no stairs, no clutter, no people but you. Furniture the headset has not listed it walks through.
- By itself it judges only where it is going: how it gets there is steered as it walks.
- **Measured on a headset**: the frame time, one to five cats over a heavy story (`docs/headset-runs.md`, parts 152 and 153).
  **Not tried worn**: its size and place on a real floor, stroking it, the buzz, the stick's feel, climbing real furniture,
  others' cats over Wi-Fi. Its sounds are unheard.
