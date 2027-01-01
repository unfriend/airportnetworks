# The opened upper arm (`sets/mu_arm.js`, `models/mu_arm.py`, `data/mu_arm.bin`)

Widths lw -0.6 to -2.8. Frame: the branch's own, millimetres, the front of the biceps at the origin, x across the right arm (under nought: away from the body), y up along it, z out of it. The cut face itself is `mu_cut.md`. Made anew on 31 December 2026.

## Real

| What | Here | Where from |
| --- | --- | --- |
| The muscles from the shoulder to the forearm, the three bones, the artery, the veins under the skin | the right arm of BodyParts3D 4.0, its own parts (`PART` in the model: which file is what) | BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0. It goes back to pictures of one volunteer's body, published by its makers |
| How long the arm is, where the shoulder, elbow and wrist stand, where its skin lies | our two figures' own (`models/fit.json`, `data/shell.bin`) | `shell.md` |
| The cut's section, 44 by 29 mm | the biceps is `mu_cut`'s own body at the cut and a finger's breadth to each side | `mu_cut.md` |

Looked at for look alone, nothing traced or shipped: Ford's plate of the opened arm in Ellis, *Illustrations of Dissections* (1863 to 1867), and pictures of the Wellcome Collection.

## Drawn

- **Bent and drawn out**: each muscle of the atlas is laid along our figure's own arm, the elbow turned as the figure holds it, and brought right under the figure's own skin. One mesh, two sets of places: hers, and his (`arm_m`), corner for corner.
- Where flesh goes over into sinew, the fine white skin over the muscles, and the nerve beside the artery are ours (the atlas has no nerve there).
- **The window has thickness**: skin, yellow fat in lobules, the muscles' white skin, flesh. The fat is 4.6 mm for both (`FAT`): thinner than in life, so that the window shows the muscle and not its cushion.
- The window is drawn wider as one comes closer, as with hooks: its two edges go round to the arm's back and the skin behind them with them (`uDraw`, sets/shell.js, for the right arm only; `MU.wide`). The person leaves the picture first. From -1.8 the skin is drawn back out of the picture; it does not fade over the cut. From lw -1.40 to -1.74 the whole skin is drawn apart across the view (`apart`, the shell's group and the shoulder's piece alike), so its cut edge leaves the picture whole; then the figure is not drawn. (Before, a ball round the cut was meant to push it back; its place was never a number, and the skin was gone in one step.)
- The upper half of the biceps is lifted 60 mm away from the cut, between -1.27 and -1.59 (`MU.lift`, `MU.OPEN`): no surgeon does so; it is there so that one can look down on the cut.
- His biceps is a quarter broader than hers from afar and comes down to the cut's own size on the way in (`MU.broad`).

- **The shoulder is skin of its own** (`cape_w`, `cape_m` in the file, kind 9): where the window ends at the top, the figure's skin goes on over the shoulder's inner side and top as one round piece with the same pores, its leaning and shade blended into the figure's own near the edge. The figure's skin ends where nine tenths of a corner are the arm's (`KEEPAT` in sets/shell.js), and over the joint; the piece goes two rows on under that edge (`near9`), or there are grey slits. Before it, the shoulder's muscles stood through the skin in flaps. Until the figure's own skin goes it lies sunk under that (`uSink`), or it shows as a patch.
- **The vessels end with the skin's edge, not in the air**: the vein across the elbow (`mcv`) is left out, and no vessel or nerve is hidden within 62 mm of the window's end (`near_`).
- In the glass look only the arm stands there from a hand's breadth on (`g9` in the set; the trunk, its bones and organs are not drawn by -1.0): with the whole trunk beside it the arm was the smallest thing in the picture.

## Thrown out

- Until 31 December 2026 every muscle was a spindle along a line of ours: right in its place, and like sausages. Before that a slot with ribbons of flesh from the figure's relief.
- A cross-fade between the arm's skin and the cut: two half-clear things in one place.

## To know

- The model needs the atlas's files: `INSIDE_BP3D` (`organs.md`). When the arms in `data/shell.bin` change it runs again.
- `site.muscle.at` in `fit.json` (hers and his) lies where the new biceps has its front.
- What the closed biceps hides is worked out without the biceps: once its upper half is lifted, one sees all that lies behind.
- The branches into the biceps go up with the half they run into.
- **The person stays while the arm is an arm** (1 January 2027): the trunk beside it is dimmed by a third at most until -1.28, when the arm fills the picture, then goes over into the backdrop evenly, all of it by -1.52 (`keep`, `KEEP` in sets/shell.js: into the backdrop's own colour, or what was left of it was gone from one picture to the next at -1.54); before, she was gone at -1.1 and a severed arm hung in the dark. `SWAY` takes the trunk four centimetres aside as the arm is drawn, or her chest stood before the cut. The limb darkens late (`melt` -1.84).
