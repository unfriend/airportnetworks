# The cat (an extra: `extras/cat/`)

A ginger and white cat for the room you are in, in a headset, over every story and on the Stories screen. The owner, 24
December 2026: "design a cat pet that can be controlled with the stick, a is jump, b is meow", "make sure that the
animations are really high level impressive", and "if the cat is not operated for some time it should start doing its own
thing and chill and play around the player who spawned it". It needs shell 405 (the chooser and the control `b`). The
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
| `loaf` | lies with its paws under it or before it, eyes half shut, sometimes kneading |
| `sleep` | turns round once and naps curled up (only after a while in peace) |
| `flop` | lies down on its side before you and rolls |
| `rub` | goes once round your legs, cheek first, purring |
| `play` | creeps up on its ball of wool, wiggles, pounces, bats it and runs after it |
| `explore` | walks here and there, nose down |
| `zoom` | a few seconds of running round you for no reason |
| `climb`, `down` | up on a real table or sofa, sits or lies there, looks over the edge and hops down |
| `stretch` | after lying down for some time |
| `hand`, `pet`, `led` | your hand is held low; you stroke it; you steer it |

The ball rolls, slows, bounces, turns back about 2.9 m from you, and can be pushed with a hand (`ballStep`).

## A real room

In AR, where the session lists its planes (`detectedPlanes`, read every 2.5 s: `planes`), horizontal ones between 0.12 and 1.4 m are
tops it can stand on. A table, desk or shelf it can walk under; anything else (a sofa, a bed) is solid and it goes round
(`solid`, `keepOut`). By itself it climbs tops between 0.25 and 1.15 m. Walls bound where it goes (`clear`) and turn the ball
back. Without planes, and in VR, there is only the floor. Nothing real hides it unless the shell's occlusion does.

## How it is built

- **The mesh**: one skin of 6,396 triangles and 43 bones, bent in the vertex shader (`SKIN`), not by three.js, so both copies
  of three.js draw it.
- **The fur**: the skin again as 5 to 11 layers outside it, more the nearer you are (`drawCat`; others' cats at most 6), one
  instanced draw. Each layer keeps only the spots where a hair reaches that far, moved along the lie of the coat (`FUR_V`,
  `FUR_F`). Six coats (`COATS`): the picture's ginger and five dyes, chosen so that no two cats in a room look alike.
- **Eyes, teeth, tongue, whiskers and shadow** are three small draws more: an iris behind a cornea with a slit that opens; ribbons
  never thinner than a pixel; a soft shadow worked out from 14 balls (`SH_F`). It has its own light (`LIGHT`), not the story's.
- **The rig** (`solve`): a pose is a few numbers (the hips, the bend of the back, each foot, the look, the tail). The feet are put where
  they stand and each leg is solved to its foot, the shoulder blade swinging first.
- **The gaits** (`GAIT`, `walkStep`): a clock a stride long; walk (hind, then the same side's fore), trot (diagonal pairs) and run, mixed by the
  speed. A standing paw stays where it is; a swinging one goes to where the body will need it. Strides and contact times are
  measured cats' (Galvez-Lopez and others, Zoology 114, 2011).
- **The jump** (`jumpStep`): it gathers, pushes, flies a true curve, reaches down with its forefeet and brings the hinds in behind.
  What a paw or the back was doing carries over into the next movement and dies away (`carry`, `flow`), so nothing jumps.
- **The poses** (`POSES`) and the small **acts** (`ACTS`: wash, stretch, yawn, scratch, wiggle, bat, knead, roll, bunt, shake)
  are springs towards numbers. Nothing is a recording.
- **Its plate** in the chooser (`card`): a cat of its own at 0.27 of the size, sitting; it washes or yawns as you come to it.

## Sounds

`sounds.js`, each named `cat-...` and played from where it happens through `HOST.sfx.play`: `meow1` to `meow5` and
`mew1` to `mew3` (a real cat's, cut from two CC0 recordings: `NOTICE.md`), `purr` and `purrOut` (made in the file, a breath at a time, only while it
is stroked or rubs along you), `hop`, `land`, `step` (running only) and `ball` (a pat and a small bell). No sound goes on by itself.

## In a shared room

Lined up, the cat stands in the room's coordinates, so everyone sees it at the same place; else on the session's own floor.
`out()` gives its part of the presence, `x.cat`, 15 times a second: when it was called (`lt`), its coat, place and
heading, where it wants to go, pose, act, look, jump, meows counted and ball. `presIn` moves the same body by it on the others' devices,
drawn along gently and put there when more than 1.2 m off. At most 6 cats of others; one whose part stops for 5 s fades. The ball of
someone else's cat is not drawn. The people list says *has a cat out*. Nothing of it is a room key or in a story's state.

## Making its files again

`src/make.sh <work folder> [triangles] [pixels]` runs, in order: `model.py` (the sculpture of `body.py`, a skeleton and round shapes blended
into one surface, turned into a mesh, thinned by Blender's decimation in `thin.py`, bound to its bones and laid flat), `coat.py` (the hairs, their lie
and the ginger tabby and white) and `pack.py` (`cat.bin`, `coat.webp`, `fur.webp`). `PY` names a Python with numpy, numba, scipy,
scikit-image, fast-simplification, xatlas and Pillow, `BPY` one with Blender's `bpy`. `src/voice.py <folder>` cuts the meows and
writes them into `sounds.js` between its two marks. Then `node tools/packages/scan.mjs`.

**What it was made from**: our own sculpture and paint. Its proportions were measured on openly licensed photographs of
standing cats; none of them is in the repository.

## Testing it

- `node tools/smoke-all.mjs --blocks "cat" -j 1 --logs <dir>` (`tools/smoke/25b-cat.mjs`, about 20 s; `CAT_SEED=7` another life) and
  `node tools/collab.mjs --cat` (`tools/collab/47-cat.mjs`, about 25 s); what they hold: `docs/agents/testing.md`.
- `node extras/cat/test/life.mjs [minutes, 20] [seed] [--list] [--room]`: minutes of its life without drawing: bones that jump, paws
  that slide or sink, and what it did. `node extras/cat/test/shots.mjs <out.png> <plan.json>`: film strips from
  `test/view.html`, the cat without the app (opened by a person: arrow keys walk, A jumps, B meows, S sits).
- `HOST.extras.get('cat')`: `state()` (out, what it does, act, pose, place, speed, jumps, meows, others), `line()` (the Debug tab), `debug`.

## Known limits

- It knows planes only: no stairs, no clutter, no people but you. Furniture the headset has not listed it walks through.
- By itself it judges only where it is going: how it gets there is steered as it walks.
- **Untested on a headset**: how it looks, its fur and its frame cost, its size and place on a real floor, stroking it, the buzz,
  climbing real furniture, others' cats over Wi-Fi. Its sounds are unheard.
