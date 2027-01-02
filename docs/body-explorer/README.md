# The full body explorer: how to go on with it

Written on 27 December 2026 for whoever takes this over, a person or an agent. The story is the package `packages/inside` (*Inside us*).
It is on `dev` since networks-v410 (30 December 2026, the owner's word), the first card under *Experiments*; `#inside` opens it too. Built on the branch `fullbodyexplorer`.
Not on `main`: that waits for the owner's word and for the permissions named in `docs/data-and-permissions.md`.

## Read first

1. This page.
2. `packages/inside/src/README.md` (the files), then `packages/inside/src/SPEC.md` (the contract between the parts; binding).
3. `owners-round.md` beside this page: what the owner said on wearing it, how notes come in, and where more networks could stand; then `packages/inside/src/notes/open.md` (what is weak or unchecked) and `notes/headset-list.md` (what to measure).
4. For the part you touch: its page in `packages/inside/src/notes/` (`organs.md`, `shell.md`, `ns_cut.md` ...), then its diary here.

## What the owner asked for

- A woman and a man, closed at first, to be opened like the flu story's head, or switched to glass. Five organs, each deep: liver, nose, brain, heart, arm muscle.
- In from the globe through Vienna to a clean arrivals hall; a network switch at every size; slower, smoother zooms with a speed setting.
- The look of the flu story (`packages/infection`), good enough that "someone who does this for a living would be impressed".
- "at least 72fps at all times with our target being 90", and "it has to work on a hot headset too, at least 72 fps". More triangles are welcome where they fit.
- The published H01 nerve cell may be used here too.
- On 27 December: "we are running low on tokens so please start nothing new and try to wrap up soonish". So ask for a budget before large work.

## Where it stands

**1 January 2027, the third pass is joined.** Six new networks (Vienna's lines, the brain's bundles, the heart's beat, the seam of two heart cells, a muscle fibre's skin, the flu virus's own proteins), the two people, the panel with page and phone, the brain,
the nose and the arm, each made anew, judged by a fresh expert and mended; then a last look over the whole by four fresh experts and one round of mending (`third-pass/last.md`). On 2 January 2027 the fourth pass mended the weak spots (`fourth-pass.md`); next is a spoken tour (`tour.md`: first words, nothing built). What is weak, over our measure or unchecked is
`packages/inside/src/notes/open.md`, the worst first. Both Quest 3 are the measure: every part was photographed and timed there. The owner wore the version of 30 December once, for a quick look; nobody has worn anything since.

## What to do next, in this order

1. **The memory an opening leaves behind: mended on 29 December 2026** (0c35311f). It was no join of 27 December: it was there at c367549f and 1ac23985 too, and with no
   organ visited at all; the note "six openings end within .2 MB" was wrong. Cause: the shell never takes away listeners for `webglcontext*` when a story closes, so ours
   (`engine/e4_explore.js`) held every past opening with all its arrays. It is taken away now as the story goes (`BODY.deaf`, called by `loadAlso('gone')`). Four openings: arrays 6.1 MB
   each time, the page 13.0, 13.7, 14.1, 14.4 MB. Test: `node packages/inside/src/test-again.mjs --only openings` and `--only card`, side by side.
2. **Measure on the Quest 3**: `notes/headset-list.md`, places and what each should hold. Quickest: `tools/headset/shoot.mjs` here (pictures and numbers of up to 38 places from two
   headsets at once, in two or three minutes; its first lines say how). How else: `docs/agents/bench.md`. Name the headset
   (`--hs q3x`), and never cancel its own automatic jobs.
   **A headset leaves bench mode by itself twelve hours after it was put there** and then answers nothing: `node tools/bench/bench.mjs send open --to adb --hs q3x --wait 120` brought both back at the first try. (31 December: every picture run from 21:50 on said *did not start within 90 s* for this reason alone, and three builders took it for a fault of the story. If `status` names no headset while the helpers are alive, open first, then measure. q3x did not come back that time: its system hangs, a hand has to restart it.)
3. **Nothing waits to be joined** (1 January 2027). How a branch is joined: merge, take either side of the generated files (`packages/index.json`, `main.js`, `wings/*.js`, `src/program.json`), `build.mjs`, `scan.mjs`, the story's own tests,
   some forty places on both headsets **after** the join (two parts that are each under the limit can be over it together: part 165), the architecture page (`node tools/docs/arch.mjs`), then the push check. After the **last** join run `programs.mjs --only <wing>` for every wing that changed, two at a time.
4. **Take the over-full places down** to 250,000 triangles an eye and a chip share of .88: the list is in `notes/open.md`.
5. **The one stop left while other organs load**: the city coming onto the card (`notes/open.md`, with what was seen and what was not tried).
6. The rest of `notes/open.md`, and the owner's own notes first (`owners-round.md`).
7. **For the shell, on the owner's word** (no shell file is changed on this branch): a story or a bench script that calls a bare `addEventListener(...)` on the page is recorded with no
   target, and leaving the story then throws in `HOST.teardown` (`tools/shell/index/14-starting-and-swapping-stories.js`, `t.removeEventListener`) and leaves `HOST.busy` on for good: no story
   opens after it until the page is loaded again. Our own picture script did it until 3ee795add. Always write `window.addEventListener`; the lasting cure is one guard in the shell.

## The two unfinished pieces of 27 December (history: both were taken up and finished on 29 December, by other ways)

Both are here as patches because neither runs as it is: the push checks rightly refuse them as branches. They hold sources only; what a build writes was left out.
`notes/open.md` names them by their branches, `inside-tissue` and `inside-shell`: those were only on the old machine, the patches are all of them. `--3way` needs the whole history (no shallow clone).

- `unfinished/nose.patch`: the nose cut with one plane through both folds, and hairs that beat from about -3.6 on. Applies cleanly to 01e87b88. Never seen in a
  browser; the nose does not open until its data file is made. With `NS_WORK=<folder>`: `node tools/forms/python.mjs packages/inside/src/models/ns_cut.py`
  with `field`, `section`, `cut` (plates 0 and 7 with `NS_PX=1536`), `paint`, `pack`; build; look at -1.2 to -4.6; bring the lining's colour to the flu
  story's walls; set the names at the stop `lining` in `ways/nose.js` anew (they still name places of the old cut).
- `unfinished/figures.patch`: clothes that hang and have a hem, toes side by side, a clear line of the lids, calmer hair at his cut, a glass body without clothes, shade
  under the feet. Code only, the full models have never run. Use `git apply --3way`: it clashes in two places of `sets/hall.js`. There keep today's
  side without `uCut` and `HOLE` (the hole in the roof is gone on purpose) and take over only the patch's light: `uSils` and what goes with it, and the ceiling's
  `0.42 * aUv.y * uDim.z`. Then, in this order: `shell.py w`, `m`, `pack`; look; `organs.py`; `organs_glass.py`; `hall-figures.py`; `hall-place.py`; build.

After either: `programs.mjs --only <wing>`, since a changed material makes the list of graphics programs old.

## Building and testing

```bash
node packages/inside/src/build.mjs && node tools/packages/scan.mjs
```

- Quick, together about a minute: `build.mjs --check`, `test-tree`, `-data`, `-order`, `-hand`, `-net`, `-words`, `-outside`, `tools/packages/check.mjs packages/inside`,
  `tools/engine/uses.mjs --check` (`tools/quick.sh` here runs most of them side by side).
- Long, one at a time or two: `test-wings --headset`, `test-links`, `test-long --only <wings>`, `test-room`, `test-again`, `test-ride`. The push tier leaves these out, so run them by hand after a change to a wing.
- `test-room` needs a quiet machine: it failed three lines beside other browsers and passed alone.
- Before a push: `node tools/prepush.mjs --all -j 4 --deadline 3000` (22 min, alone on the machine).
- The words: the one chapter's lines and `hall.credits` come from `script.mjs`, never from `text.json` by hand.
- A new script that reads another story's file is named in `src/ties.json`; a new field of `state()` needs a new `COLLAB_V` and `state-shape.json`.
- The package may hold 64 MB and holds 63.3, counting ignored files that lie in its folder: a new picture replaces an old one.

## What the model scripts need

The app needs none of this: `data/` is in the repository. It is for making a model anew. Python: `node tools/forms/python.mjs --setup`. Every script says its own steps in its first lines.

| What | Where from | For |
| --- | --- | --- |
| The atlas's two bodies (375 and 242 MB), as `f.glb` and `m.glb` | `https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.10/assets/3d-vh-f-united.glb` and `.../united-male/v1.10/assets/3d-vh-m-united.glb` (HuBMAP, CC BY 4.0) | `INSIDE_HRA` (`organs*.py`) |
| The same made light: `f2`, `m2` `.json` and `.bin` | `node <repo>/docs/body-explorer/tools/atlas-thin.mjs f`, then `m`, in the folder of the two | `HRA` (`shell*.py`, `net_body.py`) |
| MakeHuman's body and its shapes (CC0) | `python3 docs/body-explorer/tools/makehuman-get.py <folder>` | `HALL_SRC=<folder>` (`shell*.py`) |
| BodyParts3D 4.0, two archives, unpacked | `https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip` and `partof_BP3D_4.0_obj_99.zip` (CC BY 4.0) | `INSIDE_BP3D` (`organs*.py`) |
| The brain's folds, `skin.npz` | `br_skin.py`, from `packages/cdk5live` | `INSIDE_FOLDS` (`organs_brain.py`) |
| Molecules | fetched by `mol_base.py` from the Protein Data Bank (CC0) | `MOL_WORK` |
| The Prater from the air | `air-fetch.mjs` (basemap.at, CC BY 4.0) | `meadow.mjs` |

Working folders outside the repository, one a part: `SHELL_TMP`, `INSIDE_WORK`, `INSIDE_LOOK`, `HALL_TMP`, `BR_WORK`, `LV_WORK`, `NS_WORK`, `MOL_WORK`, `WORK` (the heart).
After new skins of the figures the order is `organs.py`, `organs_glass.py`, `hall-figures.py`, `hall-place.py`. The atlas and MakeHuman steps were tried from here on 27
December and gave the same bytes; the other addresses are those we used, not tried again. The half-made files of those working folders (some 20 GB) are not kept, so
a first full run of a part takes its whole time.

## What cost us the most time

- On the Quest 3 only the linking of a graphics program halts the picture (91 to 366 ms each). All are made behind the loading card from `data/links_<wing>.bin`: write the lists once, after the last join, not at every change.
- A shader that may drop a pixel (`discard`) makes the chip work out every hidden layer. Only triangles at a cut's edge may have it.
- Smaller copies (mipmaps) of array pictures were empty on the headset only: black nucleus, flat walls. The rule is in `docs/agents/stories.md`.
- Several openings in one page used up the headset's memory, and that looked like a slow graphics chip. Look at free memory before blaming a shader.
- A hot headset drops one graphics level (456 to 350 MHz). Our measure for it: at 90 pictures a second the chip is busy 88 % at most.
- With a network switched on, the view moves for 2.2 s to fit it in; on a machine without a graphics card that takes ten. A script that presses a node measures its place only once the view rests.
- More than three browsers or model scripts at once on four processors made everything five times slower. `tools/heavy.sh` queues them.
- Pictures from the headset itself were quicker and truer than those of a browser without a graphics card.

## Waiting for the owner

- Notes, place by place, if they want to leave some (`owners-round.md`); then whether and when `inside` goes to `main`.
- `docs/data-and-permissions.md`, "TO FILL": the yes to FreeSurfer's and the MNI's terms. Their text ships with `inside`, not yet with *The living neuron* (`cdk5live`).
- Whether the authors' permissions for `ppicell`, `topo` and `pet` cover this story too: nothing is written down.
- *All the way in 3* (`dive3`) leaves 131 MB at every opening (`test-again.mjs --story dive3 --times 8`): found on the side, not mended.

## What lies in this folder

- `unfinished/`: the two patches.
- `diaries/`: what each builder noted while working, step by step, with what was tried and thrown out. Raw notes, never edited since: Grep them. A line may be overtaken by a later one, and the pictures they name are gone.
- `designs/`: the designs from before the building. Where they and `SPEC.md` differ, `SPEC.md` holds.
- `critics-1.md`: the first critics' words (the second round: `packages/inside/src/notes/critics-2.md`).
- `builders-rules.md`: the working rules all builders had, with the day's messages below them.
- `tools/`: `spot.mjs` (one picture of one place, about 30 s: `node docs/body-explorer/tools/spot.mjs w.liver -1.2 open out.jpg`), `heavy.sh`, `usher.sh`, `quick.sh`, `mats.mjs`
  (materials a wing would leave behind), `line.mjs` (a bench job read second by second), `atlas-thin.mjs`, `makehuman-get.py`, and `headset/` (`shoot.sh`: up to 16 places photographed and
  measured in the Quest 3). Only `spot.mjs`, `atlas-thin.mjs` and `makehuman-get.py` were tried from here. The shell scripts want `FB` (a working folder), `REPO` (the checkout) and `TREES` (the folder of
  the worktrees, for `headset/`), and are to be read before the first use.

In diaries and designs `$FB` and `$S` stand for the old machine's working folders, `$REPO` for the checkout, `$TREES` for its worktrees.
