# The cut through the biceps (`sets/mu_cut.js`, `models/mu_cut.py`, `data/mu_cut.bin`)

Widths lw -0.86 to -3.65. The face and the bundle were made anew on 31 December 2026. Its frame is the branch's own: millimetres here, x across the arm, y up along the muscle, z out of it, the muscle's skin at the origin. Our own shape, grown from numbers: no scan, nobody's picture.

## Real

| What | Number here | Where from |
| --- | --- | --- |
| The muscle's belly | 44 by 29 mm | the rebuilt figure's arm (`models/fit.json`): what fits under her skin |
| A fibre's thickness | .053 mm from middle to middle | 4400 to 5900 square um in grown-ups' thigh muscle is 75 to 87 um; women's arms are thinner. So ours is at the thin end of the true range |
| Bundles in bundles, each in its own wrapping | epimysium, perimysium, endomysium | anatomy |
| The cut ends draw back | 12 mm here | known to every surgeon; no measured number was found for this muscle |
| A sarcomere at rest | 2.6 um | 2.6 to 2.8 um is best for human muscle (Walker and Schrodt 1974, as cited in later papers) |

Not found, and so made up: how thick a biceps's smallest bundles are and how many make a larger one. Here they are of very unequal size, 682 in 27 larger ones. The card says so ("the order is made up"). The one bundle that stands out is 1.75 mm wide and holds 977 fibres (the card: "some nine hundred").

Looked at for look alone, nothing traced or shipped: micrographs of the Wellcome Collection (V0008628, B0006125), scanning electron micrographs and sections of cut skeletal muscle, and photographs of raw meat, on Wikimedia Commons and in open-access papers (26 December 2026).

## Drawn

- Everything's place. Bundles, larger bundles and fibres are cells of crowded points (Voronoi), rounded, set apart by the tissue between them and drawn along the muscle as prisms.
- The cut is one face with continuous pale walls. The seams between the larger bundles are wide, with clefts in them where the tissue has shrunk, as in a stained section; the bundles stand up a little between them. Fat lies in the seams in lobules, close by in single cells.
- In a seam near the fall lies a **muscle spindle** (`SPINDLE`), the muscle's own feeler for stretch: some seven very thin fibres in a round coat with fluid. Textbook; where it lies is ours, and it has no name in the picture.
- Its rim is round (`EDGE`, `ROUND`, `SINK`: 1.9 mm deep over the outer fifth): soft as it is, a cut muscle has no edge like a table's. The sheath round it is drawn .1 mm thin. `sets/mu_cut.js` (`muWound`) and `sets/mu_arm.js` (`MU.OPEN`) keep the same three numbers.
- **Nerves and vessels** (`SITES`): at six places where larger bundles meet, a bundle or two is left out, and in loose pale tissue and fat lie a nerve, an artery and one or two veins side by side, cut flush with the face. A nerve is 1 to 1.8 mm thick and holds three to six round cords, each in its pale ring; an artery has a thick pale wall and a round opening, a vein a thin bluish one and lies flatter. That they run together in the larger seams is textbook; how many there are here, how thick and where is ours. (For the size of a cord: a fascicle of the median nerve in the upper arm measured .8 mm, PubMed 34741973; those inside a muscle are finer, ours .4 to .5.)
- One bundle and its neighbours stand out of the cut, several rows deep, torn at unequal heights, the wrapping of the one let down: so that one can go down its flank to one fibre. No surgeon leaves one so.
- **The page makes the ends of the single fibres and the torn threads itself** (`MU.fields`, sets/mu_cut.js), some 4,300 of them, a few at a time between frames, from places in the file (`field_p`, `field_r`, `wool_p`, `wool_r`): written out they would have been a megabyte. Those that are long but not of the nearest rows have five sides.
- Our muscle is broader than the slimmer figure's flesh there: from the middle outwards it is drawn in to what her skin covers (`edge_w`, `edge_m`; `aside` in the set), so nothing of it stands past her arm.
- The cut's triangles are written in rings round the fall (`upto` in the meta): close by only the near ones are drawn.
- The corners are written with the wound shut; the shader opens it as one comes nearer, and shuts it. The arm's own mantle is opened first and drawn together after, in the same order as the cut: the other way round the lifted half and its face came apart by a millimetre with each pull.
- The chance numbers of the fibres (`R.bit_generator.state`) are set where the one bundle begins: what is changed above that line leaves the fibres, and all that is laid on them further down, where they stood.
- Further off the ends of fibres on the bundles are a pattern in the pixel (`FLESH.meat`, a tile of 24 by 24 cells, many-sided); near the fall they are shapes that grow out of it at lw -2.06 to -2.40.
- **What stands before the rest is drawn first** (`slabs` in the model): what it hides is not worked out. And there is one mirror, not two (`coat` with a second look into the surroundings took a seventh of the headset's chip on a face that fills the view).
- The leaning of the corners is kept in steps of half a degree and the shade in steps of a fiftieth (`light`): 260 kB less, and no difference to be seen.
- Colours: wet red meat, cream tissue, yellow fat, arteries paler than veins.

## The pull

Every 3.2 s the muscle draws together: 3 % seen whole, 14 % (2.6 to 2.24 um a sarcomere) close by (`MU.beat`): a real cut muscle would hardly do so, and a real pull is not so even.

- **Fibres let go of wave.** Out of their wrapping the fibres of the bundle that stands out are no straight rods: they wave by up to .085 mm, neighbours together (one slow noise by height and place, the same in both files, so that nothing jumps where `mu_fibre` takes over) and each a little by itself. Near the fall's end (.05 mm and less) they are straight. How far a fibre let go of waves is our guess from photographs of teased muscle, not a measured number.
- **What is seen from its side mirrors no sky.** The coat of bundles, fibres and skin goes out and their roughness goes up as they turn away from the eye; before that every edge had a lavender line. The upper half of the cut looks down: it is lit by what the lower half gives back.
- The fibres' baked shadow is laid on them at an eighth of its strength (as in `mu_fibre`): it is worked out at the corners of long triangles and stood on them in sharp dark patches.
