# The fourth pass: the weak spots (2 January 2027)

The owner looked at the third pass in a headset on the morning of 2 January: "looks pretty good". By dialog: *Weak spots first*, then a spoken tour. What was promised: his hair, the corners of the liver's first opening, the torn
edge at the armpit in AR, the places between stops over our own limit; about 2 to 3 million tokens in all, and a word to the owner if it grows past that. So each order below is narrow, and its builder works lean.

**The baseline** (q3x, 2 January, 11:45 UTC, nobody wearing it, a real room behind; `docs/body-explorer/tools/headset/shoot.mjs --sec 1.5`): the seam -4.9 **.93** (232k triangles an eye), -5.45 **.94** (114k); brain -3.97 **.92** (207k), -5.2 **.94** (204k), his
-1.75 **.89**; inside the fibre -5.0 **.92**, -5.1 **.92**, -5.2 **.91** (104k); within the limit: heart -1.42 .82, -3.55 .81; arm -1.16 .82, -1.19 .82 (his .84); arm -4.3 .81; the nerve's end -4.3 .81; liver -1.3 .84.
The chip's share wavers by .02 to .03 from run to run: a change under .03 is not a change, measure it twice.

## For all three
- `builders-rules.md` beside this page holds: no deleting, no stash, no kill, no push, commit by explicit paths on your branch, heavy commands through `tools/heavy.sh`, foreground commands under 590 s (most should end within a minute or two: several widths in one `look.mjs` call, independent things side by side), never end your turn while something of yours runs.
- **Lean**: some sixty tool calls, at most twenty-five pictures looked at (as small sheets, and crops at full size where it counts). Read by Grep and line ranges; the files are large. Work out the look of a picture in Python or on one page first, then carry it over.
- The bar is unchanged: someone who does this for a living is impressed. Look, name the worst, mend, look again; if it still looks off after a few tweaks, build it another way.
- Page and headset both, her and him both. No new stop, no changed word, no changed width (`lw`) of a stop, nothing in `state()`.
- Note what you learnt in the part's page in `packages/inside/src/notes/`, in place, short; take your line out of `notes/open.md` only when it is really gone.
- Do not write the lists of graphics programs (`programs.mjs`) and do not commit built files of other wings: the join does both. Say in the report which wings' materials changed.

## A. The two people: his hair, and the arm in one's own room
Worktree `inside-shell`. Files: `src/sets/shell.js`, `src/models/shell_hair.py` and what packs it, `notes/shell.md`.
1. **His hair from outside reads as one smooth mass**, painted brown clay with a jagged hairline of straight polygon steps at the temple (seen at `m.brain` -.72 and -.9, and in the hall). It should be short cropped hair: strands with a direction, fine tone differences from lock to lock, a soft hairline that
   thins out in single hairs at forehead, temple and nape, a scalp that shows through a little at the edge. The cut hair (`HAIRCUT`, in the same file) shows how strands were drawn in the shader and faded by pixel size so they never flicker; `faces` and the head's own measures are there already. Hers must not get worse; if the same change makes hers better, take it.
   It must cost next to nothing: the head's program is already long (.89 at `m.brain` -1.75).
2. **On the way into the arm, in AR, the trunk goes into a dark that is not there.** On a page the background is a dark studio; in one's own room the trunk turns into a black-grey cut-out that stands beside the arm from -1.12 to about -1.3, with a torn edge at the armpit and grey scraps (headset pictures 13 to 15 in `$FB/look/w0h/`). What a person should see there: the trunk goes
   away cleanly and early, without a dark ghost, without an arm that hangs by itself before it fills the picture, and with a clean closed edge at the armpit. How is yours to choose (for instance: in AR the trunk leaves by a moving clean edge as the opening does, or dissolves in a fine even grain, before it darkens; see-through blending of a whole body costs the chip and shows its inside). On a page it may stay as it is, if that looks right.
3. If calls are left: the shirt's cut edge has steps of 1.7 mm; a straight fold on his flank.

## B. The liver's first opening
Worktree `inside-liver`. Files: `src/sets/organs.js` (`SLAB`, `slab9`, `FACE`), `src/sets/lv_cut.js`, `src/models/lv_cut.py`, `cut_light.py`, `lv_light.py`, `notes/lv_cut.md`, `notes/organs.md`.
1. **Its outline has corners** (-1.06 to -1.74, worst at -1.3): the cut's edge is the coarse net of the organ's skin. It should be one clean, slightly living curve, with a real edge: the thin glossy capsule, its thickness, the wet lip where a knife went through.
2. **The face is a flat red sheet with a few dark holes scattered evenly**, a little like cork. Look at real cut liver (photographs of the cut surface of a fresh, healthy human or pig liver; open licences only for anything kept): one or two large hepatic vein openings with thin walls, portal tracts with their pale sheath in threes, branching that runs out, a fine-grained surface with faint lobules, wet highlights that follow its relief. Composition: a few large things, a middle range, fine grain; not evenly spread.
3. **The second opening goes too fast** (-1.69 to -1.74) and the blocks are alike from -2.1 to -2.7, with one lonely triad floating at -2.3. Give the hand-over more way, and the blocks some difference in size, shape and tone, as real ones have.
Stay within .86 of the chip and the download size (the package has some 7 MB left under its limit of 64; use at most 1).

## C. The places over the limit
Worktree `inside-fibres`. Files: the sets and wings of heart (`ht_cell.js`, `ht_seam.js`, `ht_wall.js`), brain (`br_grove.js`, `br_cell.js`, `br_fold.js`), fibre (`mu_cell.js`, `mu_fibre.js`, `flesh_cell.js`), their notes.
1. Bring the seam at -4.9 and -5.45, the brain at -3.97, -5.2 and his -1.75, the fibre at -5.0 to -5.2 to **.86 or less**, without anything a visitor could see: compare the picture before and after at every place. First find out what costs: on the headset, hide one mesh at a time (`shoot.mjs` takes a place; the sets have their own switches), and tell corners from pixels: 114,000 triangles at .94 is pixels, not corners.
   Known cures in this story: nearest first within a list; what lies behind is not sent; no `discard` and no `gl_FragDepth`-like tests on large surfaces; long programs split by what a pixel can see (the far, the dark and the blurred need not work out a relief); pictures looked up once; what the card or the picture's edge hides is not drawn.
2. **The white sheath of the nerve ends in corners** at `w.muscle.nerve` -4.9 (a faceted stump): round its end, as a cut or tapering sheath looks.
3. If calls are left: the dark slab at the left of the one post at `w.muscle.skin` -7.98.
q3x is free for you (`--hs q3x` only; one run at a time, the tool holds a lock). It is the only builder who measures often; A and B measure once at the end.
