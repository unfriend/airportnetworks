# The cut through the biceps (`sets/mu_cut.js`, `models/mu_cut.py`, `data/mu_cut.bin`)

Widths lw -0.86 to -3.65. Its frame is the branch's own: millimetres here, x across the arm, y up along the muscle, z out of it, the muscle's skin at the origin. Our own shape, grown from numbers: no scan, nobody's picture.

## Real

| What | Number here | Where from |
| --- | --- | --- |
| The muscle's belly | 44 by 29 mm | the rebuilt figure's arm (`models/fit.json`): what fits under her skin |
| A fibre's thickness | .053 mm from middle to middle | 4400 to 5900 square um in grown-ups' thigh muscle is 75 to 87 um; women's arms are thinner. So ours is at the thin end of the true range |
| Bundles in bundles, each in its own wrapping | epimysium, perimysium, endomysium | anatomy |
| The cut ends draw back | 12 mm here | known to every surgeon; no measured number was found for this muscle |
| A sarcomere at rest | 2.6 um | 2.6 to 2.8 um is best for human muscle (Walker and Schrodt 1974, as cited in later papers) |

Not found, and so made up: how thick a biceps's smallest bundles are (here 1.6 to 2.6 mm) and how many make a larger one (some twelve). The cards say so ("their order is made up").

Looked at for look alone, nothing traced or shipped: scanning electron micrographs and sections of cut skeletal muscle, and photographs of raw meat, on Wikimedia Commons and in open-access papers (26 December 2026).

## Drawn

- Everything's place. Bundles, larger bundles and fibres are cells of crowded points (Voronoi), rounded, set apart by the tissue between them and drawn along the muscle as prisms.
- The cut is one clean face with continuous pale walls: every bundle and every wall ends in the same slightly domed plane, small soft lobules of fat in the seams (.2 to .5 mm, a fat cell's hundredfold: a lobule holds hundreds).
- One bundle stands out of the cut, its sleeve let down: so that one can go down its flank to one fibre. No surgeon leaves one so.
- Our muscle is broader than the slimmer figure's flesh there: from the middle outwards it is drawn in to what her skin covers (`edge_w`, `edge_m`; `aside` in the set), so nothing of it stands past her arm.
- The cut's triangles are written in rings round the fall (`upto` in the meta): close by only the near ones are drawn.
- Every corner keeps its way back (`cutGo` ..., in 16 mm / 32767): the wound opens as one comes nearer, and shuts.
- The small ends of fibres on the other bundles are a pattern in the pixel (`FLESH.meat`, a tile of 24 by 24 cells); on the one bundle they are shapes. The two change over at lw -2.15 to -2.45.
- Colours: wet red meat, cream tissue, yellow fat, arteries paler than veins.

## The pull

Every 3.2 s the muscle draws together: 3 % seen whole, 14 % (2.6 to 2.24 um a sarcomere) close by (`MU.beat`): a real cut muscle would hardly do so, and a real pull is not so even.

- **Fibres let go of wave.** Out of their wrapping the fibres of the bundle that stands out are no straight rods: they wave by up to .085 mm, neighbours together (one slow noise by height and place, the same in both files, so that nothing jumps where `mu_fibre` takes over) and each a little by itself. Near the fall's end (.05 mm and less) they are straight. How far a fibre let go of waves is our guess from photographs of teased muscle, not a measured number.
- **What is seen from its side mirrors no sky.** The coat of bundles, fibres and skin goes out and their roughness goes up as they turn away from the eye; before that every edge had a lavender line. The upper half of the cut looks down: it is lit by what the lower half gives back.
- The fibres' baked shadow is laid on them at an eighth of its strength (as in `mu_fibre`): it is worked out at the corners of long triangles and stood on them in sharp dark patches.
