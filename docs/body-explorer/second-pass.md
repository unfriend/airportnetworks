# The second pass: what four fresh critics found on 30 December 2026, and what was decided

The joined story got 4.5 (stills), 5 (motion), 6 (truth) and 4.5 (use) of 10; the bar is 8. Seven areas were to be rebuilt, judged once and mended once. The run was paused the same day for tokens. Each part below: its branch on GitHub and how far it is, what to do (decided, in this order), then the findings. The pictures the findings name were in a scratch folder and are gone with the machine; the places (`lw`) say where to look. The words of the heart, arm and nose cards (sources, the fibre sentence) were mended at once.

## the heart, whole way

Branch: `inside-heart`, **done and joined on 30 December**: the wall carved in three rows, the bag as two flaps, the vessels' colours. Range: w.heart from -.95 to -8.2, open (m.heart at -1.05 and -1.5).

The heart, all of its way (w.heart -.95 to -8.2). Your files: sets/ht_*.js, models/ht_*.py, their data and notes, ways/heart.js, wings/heart.mjs, and the heart's bag wherever it is drawn (ht_skin.js, ht_chest.js; a line in organs.js if it must be); mu_motor.js together with ht_motor.js (you own the pose of the one motor for heart and arm).

Decided by the client's representative, in this order:

(1) THE WALL, -1.9 to -4.2, is thrown out and rebuilt: it is the worst stretch of the whole zoom. Not a painted picture on a floor: carved, lit form. Look first at scanning electron micrographs of heart muscle (Wellcome, PMC) and at dissected and fractured ventricle walls: the wall is made of sheets a few cells thick that part along clefts, branching, turning with depth. Three scales that hand over to each other by growing, never by a dissolve: at -1.9 to -2.6 a stepped window whose three floors each show broad rounded bundles running clearly another way (about +60 degrees, level, -60), with pale soft seams, a few cut vessels, one named bundle marked by light; at -2.6 to -3.2 that bundle fills the picture, one sees it is made of strands of cells with clefts between them, capillaries in the clefts; from -3.2 the cells themselves, few and fat (about 20 by 100 micrometres), forked, each with one pale oval nucleus, stepped dark seams between them, one whole cell picked out by brightness in the middle and the rest darker with distance. Broad soft light and shade; no dark speck finer than about four headset pixels, so that nothing boils when the heart beats; one subject in the clear part of the picture (right of the card) at every width. ht_pit.bin, ht_net.bin and ht_far.bin may all be replaced (ht_far.* is unused: remove it with git rm).

(2) The bag: two thin, moist, irregular flaps from one slit from top to bottom, lying back on the lungs, there from the moment the chest opens (it must not appear in one frame), no ruffled collar, no hoop or halo behind the heart from -1.4 to -1.9.

(3) The great vessels: the lung artery forks under the arch and is tinted apart from the aorta, the upper great vein on her right; ends that run off behind neighbours or show a true cut wall, no pipes.

(4) The capillary and its red cells at -4.5 to -5.3 as a half tube with a wall of some thickness, cells inside; the flat brown plate at -5.0 to -5.3 goes; no torn shards beside the opened cell.

(5) Power stations: an outer and an inner skin, many thin folds running in from the inner one, their sizes and shapes varied, seated against the rods. Rods: softer band edges and the grain of the threads, each rod a little out of step.

(6) The motor: the head's tip sits on two beads of the thin thread, the covering strand moved aside into the groove. No tiles with seams in the backdrop at -8.2 (the arm has the same backdrop: tell what you changed so the arm's builder takes it).

### Found

- **stills 1, breaks it.** w.heart, lw -1.9 to -2.9, open, the floor and sides of the window in the wall; stills/2/04.jpg, 2/05.jpg
  Seen: The muscle inside the cut is a flat sheet of streaks, black pinholes and zigzags, like wood grain or a torn video signal. At -2.9 it fills the whole view and no fibre, layer or depth can be read. The window's sides are stepped bands of pink stripes.
  Remedy proposed: Replace the flat picture with real relief: two or three layers of rounded fibre bundles crossing at different angles, pale thin seams and a few cut vessels between them, lit from one side. Filter or remove the high-contrast black speckle. It must grow straight into the cell net at -3.5.
- **motion 3, breaks it.** w.heart, lw -3.0 to -3.6, open, whole view; hs1/01.jpg and 02.jpg; still2/heart_-3.1 frames 6 to 19
  Seen: The heart wall is a high-contrast black-speckled wood-grain noise that reads as a corrupted texture; with each beat up to a quarter of the pixels change strongly from one frame to the next, so it boils.
  Remedy proposed: Redraw the wall with few, broad muscle bands and soft gaps, no near-black specks finer than a few headset pixels, with mipmaps and anisotropic filtering, and let detail fade in only as it gets large enough.
- **stills 9, noticed by most.** w.heart, lw -1.45 to -1.9, open; stills/2/02.jpg, 3/31.jpg
  Seen: The heart floats on black inside a thin brown hoop with a soft halo, like a picture frame or a porthole. The great vessels are smooth cream pipes with flat open ends and three plumbing stubs.
  Remedy proposed: Remove the hoop and halo: either let the bag leave the picture entirely or keep its back wall as a wrinkled sheet running out of frame. Taper and blend the vessel ends into the dark, with thicker walls, adventitia, fine vasa and a pink-to-fat transition at the root.
- **stills 10, noticed by most.** w.heart, lw -1.05 to -1.2, closed and open; stills/2/01.jpg, 3/21.jpg
  Seen: The opened bag is a regular pink ruffled collar round the heart, like a flower or a paper doily.
  Remedy proposed: Two irregular flaps from a single slit, thin and translucent with wet highlights, lying back against the lungs, with no evenly spaced scallops.
- **stills 16, noticed by most.** w.heart, lw -3.55 to -4.0, open; stills/2/06.jpg, 2/07.jpg
  Seen: The net of cells fills the view edge to edge as one even brick-and-rope pattern in one dark red, flat as a wallpaper; it reads as corrugated cardboard at -3.55.
  Remedy proposed: Add a few wide cleft seams with capillaries and pale connective tissue, group cells into bundles that turn slightly, lighten the near layer and let the far layer darken, so the eye has a focus and depth.
- **motion 4, noticed by most.** w.heart, lw -3.0 to -4.2 (about 55 steps of .02), open, whole view; motion/heart/f00150-f00205.jpg
  Seen: For more than a power of ten the view is one flat red-brown wallpaper with no subject, no depth and no sense of zooming; rectangular patches of another shade with straight edges show, and the pattern swaps from noise to bricks on the way.
  Remedy proposed: Cut a block out of the wall with a visible edge and layers in depth, keep one marked bundle then one cell in the centre all the way down, and change levels inside that cut piece.
- **motion 8, noticed by most.** w.heart, lw -1.02 to -1.04, open, around the heart; sheets/f_heart.jpg (motion/heart/f00052.jpg and f00053.jpg)
  Seen: A pale flat collar round the heart (its bag) appears whole in one frame.
  Remedy proposed: Have the bag present from the moment the chest opens, or slit it and fold its flaps back as a movement tied to the zoom.
- **truth 3, noticed by most.** w.heart, lw -3.12 to -3.8, open, whole view; truth/1/09.jpg, truth/4/01.jpg
  Seen: The card promises short, forked cells joined at dark, stepped seams. What is seen is an edge-to-edge weave of thin streaks, like wood grain or matting, with a regular grid of small ticks; no single cell, fork, nucleus or step can be made out, and 'one cell' points at a sliver.
  Remedy proposed: At the net's stop, show cells fewer and fatter (about 20 by 100 micrometres at true size) with pale gaps and capillaries between, clear forks, one central oval nucleus each, and thick dark stepped discs; lift one whole cell by brightness. Start the card only where a cell is readable. Reference: OpenStax A&P 2e 19.2, cardiac muscle histology.
- **truth 22, noticed by most.** w and m heart, lw -0.75 to -1.0, opened, round the heart; truth/1/06.jpg
  Seen: The heart's bag is a smooth pink frilled collar with a round hole, like a flower or a rubber gasket, standing in front of the lungs and liver.
  Remedy proposed: Two thin, moist, irregular flaps from one top-to-bottom slit, lying back against the lungs, with no round rim or even scallops.
- **use 9, noticed by most.** page, w.heart -8.2 open; h05-end.jpg, h05-crop.jpg
  Seen: Behind the motor runs a flat strip made of square tiles with visible seams, each printed with a blurred dimpled ball, like bathroom wallpaper.
  Remedy proposed: Replace the background cards with real low-detail filament meshes fading into the dark, or blend their edges so that no square or seam can be seen.
- **stills 19, noticed by experts.** w.muscle -5.3 to -6.05 and w.heart -5.3 to -6.12, open; stills/2/10.jpg, 2/21.jpg, 2/22.jpg
  Seen: Rods are candy canes with identical crisp stripes on a hard corrugated surface, and power stations are smooth brown potatoes or zebra-printed discs: it looks like moulded plastic.
  Remedy proposed: Soften the band edges, show the filament grain along each rod, stagger rods very slightly, and give the power stations packed folded inner membranes on their cut faces and a matte, mottled skin.
- **motion 22, noticed by experts.** w.heart, lw -5.0 to -5.3, over the red cells; motion/heart/f00256.jpg, sheets/c256.jpg
  Seen: A flat brown rectangular plate with straight edges lies across the red cells.
  Remedy proposed: Cut the small vessel with a curved wall that has thickness, following the tube.
- **truth 4, noticed by experts.** w.heart, lw -2.5, open, the cut window; truth/1/08.jpg (also 1/07.jpg)
  Seen: The card says the muscle lies 'layer on layer, each running another way', but the floor and the steps of the window are all streaked in the same direction.
  Remedy proposed: Turn the grain step by step through the three steps of the window: about +60 degrees to the circumference near the inner side, level in the middle, about -60 near the outer side (Streeter et al. 1969, Circ Res 24:339, which the model file already cites).
- **truth 6, noticed by experts.** w.heart, lw -8.1, open, centre; truth/1/14.jpg, truth/4/05.jpg (the same motor serves the arm)
  Seen: The orange motor head stops under a mauve rod and the gold strands; it does not touch the blue beads of the thin thread itself. It appears to grip the thread's cover.
  Remedy proposed: In the holding pose, move the gold strand and its mauve piece aside (round into the thread's groove) and seat the head's tip on two blue beads; tropomyosin must move off the binding sites before myosin can bind (Alberts, Molecular Biology of the Cell, ch. 16, muscle contraction).
- **truth 14, noticed by experts.** w.heart, lw -5.3 to -6.1, open, the power stations; truth/1/11.jpg, 1/12.jpg
  Seen: Cut power stations are either flat tan ovals or zebra stripes like wood grain. Neither shows a double skin with folds reaching in from it.
  Remedy proposed: One cut face for all: an outer rim, a narrow gap, an inner rim from which many thin, tightly packed folds run inward, as in the Wellcome Collection's electron micrographs of heart muscle.
- **truth 23, noticed by experts.** w.heart, lw -1.4, open, above the heart; truth/4/07.jpg
  Seen: Two pale pipes of the same colour rise side by side to the same height; one is just cut off, without forking to the two lungs. No large vein enters from above, so which pipe is which cannot be read.
  Remedy proposed: Fork the lung artery under the arch and tint it apart from the aorta, add the upper great vein on her right, and check that the arch runs back to her left (OpenStax A&P 2e, 19.1).
- **use 15, noticed by experts.** page, w.heart -4.5, open; h09-back4.jpg
  Seen: The opened capillary is a flat brown paper strip with red discs stuck on it and a loose flap at the tube's end. It reads as cardboard, next to a much better built cell.
  Remedy proposed: Cut the capillary as a half tube with a wall of some thickness, with red cells as solid bent discs sitting inside it, filling its bore.

## the ending of the nerve on the muscle

Branch: `inside-nerve`, **done and joined on 30 December**: one scene from the nerve's sheath to one channel. Range: w.muscle.nerve from -3.7 to -7.9, open.

The way from one muscle fibre to the ending of its nerve and one channel (w.muscle.nerve -3.7 to -7.9). Your files: sets/mu_gap.js and whatever draws the ending (Grep the wing's list), the nerve and its branches in mu_fibre.js and flesh*.js as far as only this way shows them, models/mu_gap or its like, data and notes, the nerve's keys and tags in ways/muscle.js and wings/muscle.mjs. Another builder has the rest of the arm in the worktree inside-fibres at the same time: touch nothing that the straight way (w.muscle) shows, or say so in your report. The networks' builder has just made the nerve cell's branches end on drawn fibres (sets/net_unit.js, inside-nets): not yours.

Decided: this stretch is thrown out and rebuilt as ONE scene, because it falls apart: at -4.9 pebbles on pegs in a ragged red hole, at -5.9 the ending vanishes in one step, at -6 a ball of loose grey spheres in the void with saw-toothed walls, at -6.6 to -7.2 bags drawn as a dot screen, at -7.75 near darkness with a name on the wrong thing. What stands there instead, after confocal pictures and electron micrographs of human or mouse end plates (Wellcome, PMC open access):

(1) -3.9 to -5.1: the nerve fibre with its white fatty sheath in segments, which ends just before the branches; a few short winding branches with oval swellings lying in shallow gutters on a slightly raised patch of the fibre, a thin clear cap of a support cell over them, a few pale nuclei gathered under the patch.

(2) -5.1 to -6.3: one swelling cut lengthways: its skin a clear closed outline, packed with bags thickest at the gap's side and at the release bars, a few power stations, threads; below it the narrow gap with its thin felt, and the fibre's folds, deep and regular as they are, their crests dense with receptors; the rods of the fibre begin under it. The cut runs across the whole picture: no edge of a box, no empty void beside it, nothing drawn outside the skin that belongs inside.

(3) -6.3 to -7.2: the gap itself across the middle of the clear picture: bags docked in rows at a release bar opposite the mouth of a fold, one of them pouring out; two membranes with their two leaves; receptors on the crest; all opaque, cut open rather than see-through.

(4) -7.2 to -7.9: one receptor, larger and lit in its own colour, in the MUSCLE's membrane, in the middle, its five parts around a pore, messenger landing, pore opening, sodium going in; its neighbours dim; the name on it. The bag's cycle runs only forwards (comes, docks, opens, flattens into the skin, is gone), slow, the next one starting out of view. Bright enough: as light as the brain's synapse (sets/br_syn.js on inside-synapse: look at its light and its way of cutting; you may take its parts).

The picture's axis may be turned if that puts the gap in the clear right part. The network at this stop (sets/net_end.js) hangs on places of the old scene: keep its anchors' names and give them their new places, and look at it with the network on.

### Found

- **stills 3, breaks it.** w.muscle.nerve, lw -6.0, open; stills/3/16.jpg
  Seen: The wall beside the nerve ending has large jagged black triangular holes. A ball of hundreds of identical grey spheres hangs in black space with loose fragments beside it, and the striped wall to the right looks like printed fabric.
  Remedy proposed: Close the wall mesh, then draw the ending as one swelling with a membrane outline, its bags packed inside it and the gap and folded muscle membrane below. No sphere may stand outside the membrane.
- **stills 4, breaks it.** w.muscle.nerve, lw -7.0 and -7.75, open; stills/3/17.jpg, 3/18.jpg
  Seen: Bags and membranes are rendered through a visible dot screen, over black, in a muddy blue-black. At -7.75 the frame is very dark, the named channel cannot be told from its neighbours, and an orange blur blob floats on the right.
  Remedy proposed: Make the bags and membranes opaque (cut them open rather than see-through), lift the exposure to match the other ways, put a warm mid-tone behind, give the one channel its own colour and size in the middle, and drop the glow blob.
- **motion 2, breaks it.** w.muscle.nerve, lw -5.90 to -5.92, open, whole left two thirds; headset pictures look/second/hs1/03.jpg and 04.jpg
  Seen: Between two neighbouring sizes the whole nerve ending and the tissue behind it vanish, leaving a cloud of dots against the empty room and a wall edge cut in saw teeth.
  Remedy proposed: Keep the nerve ending and its surroundings until they are outside the view, or fade them over at least 0.3 of a power of ten; give the cut wall a smooth rounded edge.
- **truth 1, breaks it.** w. and m.muscle.nerve, lw -7.75, open, just right of centre; truth/1/24.jpg, truth/4/03.jpg
  Seen: The name 'one channel' has its dot on the lip of the bursting bag in the nerve's membrane. The channels are the ringed lumps in the muscle's membrane to the right, and none of them carries the name.
  Remedy proposed: Anchor the label on the one opened receptor (the cut one with the glow) in the muscle membrane, tied to that molecule's position so it holds at every width of this card. Receptors sit in the muscle membrane, facing the gap (OpenStax A&P 2e, 10.2).
- **truth 2, noticed by most.** w.muscle.nerve, lw -6.6, open, whole view; truth/1/23.jpg
  Seen: The card says 'One channel: the messenger lands on it and the channel opens', but the view is a swarm of pale bags hanging in black, with rows of brown beads and no channel that can be picked out. The terminal that should hold the bags has no visible skin around them.
  Remedy proposed: Keep the nerve-end card until the channels are at least a few millimetres on screen (move the card start from -6.42 to about -7.2). At -6.6 draw the terminal's membrane round the bags and name 'bags of messenger', 'gap' and 'folds of the fibre'.
- **stills 17, noticed by experts.** w.muscle.nerve, lw -4.9, open; stills/3/15.jpg
  Seen: The nerve is a stiff beige stick and its ending a chain of pebbles on pegs in a ragged red hole.
  Remedy proposed: Draw a motor end plate as in micrographs: the axon losing its sheath, a few short curling branches with oval swellings lying in shallow gutters on a slightly raised patch of fibre, covered by one or two support cells.
- **motion 20, noticed by experts.** w.muscle.nerve, lw -7.9, One channel, standing still; still2/muscle.nerve_-7.9 frames 11 to 18, sheets/n79.jpg
  Seen: After holding half open, the messenger bag shuts and flies off to the upper left in about a quarter of a second, then everything is still again; it reads as a loop snapping back, not as a bag pouring out.
  Remedy proposed: Run the cycle forwards only (arrive slowly, fuse, flatten into the membrane, fade) over 2 s or more, and start the next one out of view.
- **motion 23, noticed by experts.** w.muscle.nerve, lw -5.58 to -5.66, top right; motion/nerve/f00281.jpg
  Seen: Striped mirrored flag shapes flash up as broken geometry for a few steps.
  Remedy proposed: Keep the banded surfaces clipped or hidden while this level changes.
- **truth 12, noticed by experts.** w.muscle.nerve, lw -4.9, open, centre; truth/1/22.jpg
  Seen: A bare tan stick runs up to a cluster of blobs on thin rods that looks like a ball-and-stick molecule. There is no fatty sheath on the nerve fibre and no cell capping its endings.
  Remedy proposed: Draw the fibre with a white myelin sheath in segments ending just before the branches; make the branches continuous, winding beaded ribbons lying in grooves, with a thin see-through Schwann cell over them; call it 'the nerve fibre'. Sanes and Lichtman 1999, Annu Rev Neurosci 22:389.

## the brain from the opened head to one nerve cell

Branch: `inside-brain`, half done: lit cells (br_lit), folds, the brain seated in the skull. Range: w.brain from -.9 to -4.6, open.

The brain from the opened head to one measured nerve cell (w.brain -.9 to -4.6). Below -4.6 another builder works (inside-synapse; what stands from -4.4 on is shared: agree with it by leaving the last step's camera and the gold cell's branch where they are, or read its ways/brain.js). Your files: sets/br.js, br_block.js, br_fold.js, br_rim.js, br_grove.js, br_cell.js above -4.6, organs_brain.js near, the head round the brain while this way is on, their models, data and notes, ways/brain.js and wings/brain.mjs above -4.6.

Decided: (1) -.95 to -1.7: the brain stays seated in the open skull, never floats above an empty bowl and never drifts behind the panel; the view goes to the spot that will be cut while the head still stands round it, and the skull leaves by growing out of the picture. The cut is a wedge taken out of the brain itself: its outline is the folds' own edge, the grey ribbon runs over into the outer surface; no pasted slab, no pale flap that pops up. (2) The folds: narrow furrows with soft shade in place of thick black-red piping, a fine net of red and blue vessels across them as in photographs of a fresh brain. (3) The cut face: relief, a silky grain that fans into each fold, a few cut vessel mouths, one mapping without a seam, a rounded outer edge; never half the view empty cream, never a ruler-flat edge against the void. (4) At -2.6 to -2.9 three to five lit cells at different depths, each with its trunk going up to the surface; layers told apart by tone and size of cells. (5) -3.56 to -3.64: no picture lies on another: the cells stand in the slice from earlier, at the same places, and the face recedes behind them. (6) The support cell and the small vessel at -3.5 to -3.95: things one recognises at once, well apart, or no names. (7) -4.36 to -4.6: the marked cell stays in the middle third of the clear part. (8) In VR: the hall's ceiling stripes must be gone by -1.6 (a plain dark ground, as on the ways of nose and heart). (9) No building step over 5 ms (br_grove and br_cell were 55 to 84 ms at once): read sets/stalls.js and how ht_net.js now makes itself in short steps. The ride of the brain past the hall (a bare brain with a cut rim in the air) is yours too: the head stays round the brain until it has left the picture.

### Found

- **stills 2, breaks it.** w.brain, lw -1.2 and -1.55, open; stills/3/01.jpg, 3/02.jpg
  Seen: At -1.2 the brain hangs in mid-air well above an empty skull bowl with brown flaps inside. At -1.55 a flat cream-and-pink cut slab stands on top of the folds like a pasted sticker, joined to nothing.
  Remedy proposed: Keep the brain seated in the skull until the skull has left the picture. Make the cut face by removing a wedge from the brain itself, so the slab's outline is the edge of the folds round it, with grey ribbon running over into the outer surface.
- **motion 5, noticed by most.** w.brain, lw -1.14 to -1.6, open, head then brain; ride/r1/f00140-f00176.jpg, ride/r3/f00035-f00050.jpg
  Seen: The brain floats up out of the head, the head drops away below, and the brain drifts to the lower right, partly behind the scale board and close to the panel, with a small pale flap popping onto its top.
  Remedy proposed: Keep the brain at the view's centre while the head fades around it (move the zoom target to the point that will be cut before the head leaves), and grow the cut face from the surface there.
- **motion 9, noticed by most.** w.brain, lw -1.5 to -3.6, VR surround as the page's headset look draws it, behind the brain and slice; motion/brain/f00095.jpg, ride/r3/f00010.jpg
  Seen: The blurred hall ceiling stripes become a huge sunburst of light rays behind the cortex that stays down to the microscopic scale and grows and shrinks with the zoom. The headset stills were taken in the see-through room mode, so this was not seen on a headset.
  Remedy proposed: Fade the hall surround to a plain dark gradient by -1.6, as the nose and heart ways do.
- **motion 10, noticed by most.** w.brain, lw -4.36 to -4.6, open, the gold nerve cell; motion/brain/f00219-f00231.jpg
  Seen: The marked nerve cell slides to the upper left until it is half out of the picture.
  Remedy proposed: Aim the last part of this stretch at the cell body so it stays within the middle third.
- **truth 19, noticed by most.** w.brain, lw -2.6 to -2.9, open, top of the cut; truth/2/10.jpg, truth/4/08.jpg
  Seen: The card speaks of nerve cells in layers that send long branches to the surface and of a few lit cells. One tiny gold tuft is lit; the layers are only faint bands of grain.
  Remedy proposed: Light three to five cells at different depths, each with its trunk reaching the surface, and part the layers with slightly clearer changes of tone and cell size.
- **truth 20, noticed by most.** w.brain, lw -3.5 to -3.95, open, right of the gold cell; truth/2/11.jpg
  Seen: 'a support cell' and 'small blood vessel' point a few millimetres apart into the tangle, one at a faint smudge and one at a thin strand that looks like any other branch.
  Remedy proposed: Move the names to a star-shaped cell and a capillary that stand out in colour and size, well apart, or drop them.
- **use 13, noticed by most.** page, m.brain 5 of 6 > Options > Hers; s03-switch-hers.jpg, s05-closed-opts.jpg
  Seen: Pressing Hers leaves the Options panel unchanged while a long ride out to the hall and back runs behind it. There is no 'On the way', no Jump there, no Stop until Options is closed. On the way a bare brain with a hard cut rim floats in the hall with no head or body.
  Remedy proposed: Switch between her and him at the same stop by a short dark cut, or close Options and show the ride card. Keep the head round the brain until the brain has left the view.
- **stills 23, noticed by experts.** w.brain, lw -2.25 to -2.6, open; stills/3/04.jpg, 3/05.jpg
  Seen: The white matter is half the view of featureless cream on a flat plane with black above, and the vessels in the rim are identical dark painted twigs.
  Remedy proposed: A faint silky fibre grain fanning into each fold, a few cut vessel mouths, slight relief in the face, and a soft rather than ruler-flat cut.
- **stills 24, noticed by experts.** w.brain first visit, lw -0.75 to -1.9 (timing, from the run's report)
  Seen: The picture stops while the deeper brain sets are built: single frames of 55 to 84 ms, 18 of 74 missed in the worst place. Separately the chip is at .92 at w.heart -1.2 open, over the .88 limit.
  Remedy proposed: Split the building of br_grove and br_cell into steps of a few milliseconds under the build budget; trim what is drawn behind the organs at w.heart -1.2.
- **motion 16, noticed by experts.** w.brain, lw -2.2, headset, the white matter below the folds; hs1/07.jpg
  Seen: A straight horizontal seam runs across the white matter where the texture changes, and the slab ends in hard flat edges against the empty room.
  Remedy proposed: Make the cut face one mesh with one mapping, and round or bevel its outer edge.
- **motion 17, noticed by experts.** w.brain, lw -3.56 to -3.64, whole view; motion/brain/f00181.jpg
  Seen: The slice cross-dissolves into the forest of nerve cells, two pictures lying on each other with a ghost scale bar.
  Remedy proposed: Let the nerve cells stand inside the slice from earlier, at the same places, and let the flat face recede behind them.
- **truth 21, noticed by experts.** w.brain, lw -1.05, open, the brain above the cut skull; truth/2/08.jpg
  Seen: The folds are parted by thick, even, black-red grooves like piping, and no surface vessels or membranes lie over them; it looks like a moulded toy.
  Remedy proposed: Narrow the furrows with soft shading instead of black fill, and lay a fine branching net of red and blue vessels across the folds, as in photographs of a fresh brain.

## the two figures and the other organs

Branch: `inside-shell`, half done: every other organ stands out and is named (committed 34252a355); the opening, clothes and diaphragm begun. Range: the hall closed, opened, glass; w.heart, w.liver, w.muscle, w.brain at -.4 to -1.05 opened and glass; every other organ of her and him at its own stop, opened and glass; and the handing over from hall to dark at -1.1 to -1.4.

The two figures, their opened bodies, and the other organs one can choose. Your files: sets/shell.js, organs.js, close.js, the figures' feet and light in hall.js (the flight's builder has the rest of hall.js: single lines only), models/shell*.py, organs*.py, their data and notes; how an organ of the list "more organs" is framed and shown (ways and tree.js: Grep the names).

Tools: the models need INSIDE_HRA=<scratch>/src/hra INSIDE_BP3D=<scratch>/src/bp3d and your own INSIDE_WORK, INSIDE_LOOK under <scratch>/src/figures2 (docs/body-explorer/README.md, "What the model scripts need"; notes/organs.md). organs_brain.py --seat places the brain again. The first pass's builder left a working folder in <scratch>/src/figures: copy, do not write into it.

Decided: (1) THE OTHER ORGANS come first: a visitor who presses "Spleen" must see her spleen. Each of them (spleen, lungs, stomach, kidneys, pancreas, bladder, womb, prostate, bowel and what else the list holds, hers and his) gets a frame of its own size in the clear part of the picture, stands out by light and colour while the rest goes quiet (greyer, darker or glass), is uncovered by what lies before it stepping aside or being cut, stays at its own height and place in the body, and carries its name with a leader; the names of the five ways are away meanwhile. The prostate apart from the bladder, the pancreas apart from the duodenum, the bladder in the pelvis. Check every one of them, hers and his, on a headset in a table of pictures. (2) A diaphragm: a thin domed sheet with red muscle rim and pale centre under heart and lungs, higher on the right, its cut edge plain in the opened chest. (3) The opening's rim: no even ring of piped cake: skin, fat and muscle in changing thickness, ribs unequal and oblique, cut only where the plane meets them, no pinstripes. Lungs smooth with fissures and a moist sheen; bowel of changing width with its fat apron and mesentery. The bag round the heart belongs to the heart's builder. (4) The two people stay calm museum figures of one pale warm material (no realistic skin, no portrait), but not shop mannequins: a warmer, softer body with light going a little into it, some life in brow, lips and hands, clothes of another material with folds and a hem, a soft contact shadow in place of the grey disc. (5) The other figure leaves by going out of the picture, never as a ghost; the clothes open with a moving edge, never by a cross-fade; body and hall never both half clear at -1.1 to -1.4: the light goes down first, slowly, then the body's edge passes out of the frame; the same backwards. (6) At w.heart -1.05 to -1.2 the chip stands at .92: under .88. (7) The left-overs in <scratch>/second.md that name figures, glass or lungs. Your data together may not grow by more than 300 kB.

### Found

- **stills 5, breaks it.** w.spleen, w.lungs, w.stomach, w.kidneys, w.pancreas, w.uterus, w.bladder, m.prostate, w.gut, open or glass, the two figures; stills/1/34.jpg to 38.jpg, 3/26.jpg to 29.jpg
  Seen: The card says Her stomach or Her kidneys but the picture is the same two small figures with the labels Brain, Nose, Heart, Arm muscle, Liver. The chosen organ is not lit, not named and often hidden behind the bowel.
  Remedy proposed: Bring the view to the chosen figure's trunk at about lw -0.75, show the chosen organ in full colour with the rest dimmed or glass, and give it one leader label. Hide the five way labels while another organ is chosen.
- **motion 1, breaks it.** ride nose to arm muscle (w.nose.virus@-3 to w.muscle@-3), hall at lw -0.78, open, the man's head, upper centre; look/second/sheets/r2face.jpg, ride/r2/f00080-f00116.jpg
  Seen: While the head closes it is a thin face with a flat vertical slab cut off one side, and purple-red patches of the nose lining stay floating over the mouth and lips after the face has closed, for some 35 frames.
  Remedy proposed: Hide every nose interior part (lining, spots) as soon as the head's opening starts to close, and close the head with both halves complete before the camera turns to the front.
- **use 4, breaks it.** headset q3x, w.spleen -1.2 and m.prostate -1.2, open; hs2/03.jpg, hs3/sheet.jpg (1 and 4)
  Seen: The card says 'Her spleen' or 'His prostate' and the view is the whole opened trunk with bowel, stomach and liver in front. The organ cannot be seen and nothing marks it. Pancreas and kidneys do step forward, and the page shows the spleen well.
  Remedy proposed: Lift or uncover the chosen organ in the headset as for pancreas and kidneys (bowel and stomach step aside or are cut), and give it a name line. Check every More organs stop in the headset.
- **stills 11, noticed by most.** w/m torso opened, lw -0.75 to -1.0; stills/1/08.jpg, 2/01.jpg, 3/20.jpg
  Seen: The opening is a uniform ring like piped cake: two white pinstripes run all round, ribs are identical pale sponge ovals at equal steps. The lungs are grey faceted stones, and the bowel is smooth sausages of one size with no apron of fat or mesentery.
  Remedy proposed: Vary the wall by level (muscle layers, ribs with cortex and marrow only where the plane crosses them, oblique and unequal), delete the pinstripes, smooth the lung normals and add a pleural sheen and lobe fissures, add omentum and mesentery with vessels between the loops.
- **stills 22, noticed by most.** hall and all organ stops, closed; stills/1/01.jpg, 1/05.jpg, 1/13.jpg
  Seen: Both figures are ivory shop mannequins with painted-on tan clothes and closed eyes, on plain grey discs; next to the coloured anatomy they read as plastic.
  Remedy proposed: A warmer matte skin tone with slight variation in face, lips and hands, clothes with a real hem edge and fold shading, and a soft contact shadow instead of the flat disc.
- **motion 6, noticed by most.** hall approach and leaving, w.nose.virus -0.56 and ride brain to m.liver -0.5 to -0.6, the other figure; sheets/p_r3.jpg, sheets/f_nose2.jpg (frame 30), ride/r3/f00066.jpg and f00135.jpg
  Seen: The other person turns into a see-through ghost and fades in or out in mid-view, and the liver man's vest and organs show through each other for a while.
  Remedy proposed: Let the other figure leave by going out of frame (or behind the camera) without fading; open the vest with a moving cut edge, not a cross-fade.
- **motion 7, noticed by most.** w.nose.virus -1.18 to -1.32 and w.heart -1.28 to -1.36, open, whole view; motion/nose/f00063.jpg, f00065.jpg; ride/r2/f00048.jpg
  Seen: Body and hall dissolve together into two see-through layers with giant grey arcs at the sides, and the light jumps from a bright hall to a dark field within about half a second (the reverse on the way out).
  Remedy proposed: Darken the hall first to an opaque surround, over at least 1.5 s of travel, then remove the body by a clipping edge that leaves the frame; never show both half transparent.
- **truth 5, noticed by most.** w and m, opened and glass, lw -0.35 to -1.2, between chest and belly; truth/1/05.jpg, 1/06.jpg, 2/14.jpg, 3/05.jpg
  Seen: There is no diaphragm. Heart and lungs sit straight on the liver and stomach, and chest and belly are one cavity.
  Remedy proposed: Add the diaphragm as a thin domed sheet (red muscle rim, pale central tendon), higher on the right, under lungs and heart, with the gullet and great vessels passing through; in the opened figure show its cut edge along the front. OpenStax A&P 2e, 11.4.
- **truth 7, noticed by most.** m.prostate, lw -1.0, open, lower belly; truth/3/09.jpg
  Seen: 'His prostate' shows a large rounded bag with a smaller knob under it, all in one colour with no name. A visitor will take the big bag, which is the bladder, for the prostate.
  Remedy proposed: Give the prostate its own stronger colour, make the bladder pale and see-through while this card is up, and name both ('prostate', 'bladder above it').
- **truth 9, noticed by most.** w.bladder, lw -1.0, glass, middle of the belly; truth/3/07.jpg
  Seen: The chosen bladder floats up in front of the bowels at about navel height, while the empty hip bones stand below. It reads as a bladder that lives in the middle of the belly.
  Remedy proposed: Lift it straight forward at its own height (no upward move), or leave it in the pelvis and fade the bowel in front of it.
- **truth 22, noticed by most.** w and m heart, lw -0.75 to -1.0, opened, round the heart; truth/1/06.jpg
  Seen: The heart's bag is a smooth pink frilled collar with a round hole, like a flower or a rubber gasket, standing in front of the lungs and liver.
  Remedy proposed: Two thin, moist, irregular flaps from one top-to-bottom slit, lying back against the lungs, with no round rim or even scallops.
- **truth 8, noticed by experts.** w.pancreas, lw -0.95, glass; truth/3/05.jpg (the stomach likewise, truth/3/03.jpg)
  Seen: The pancreas is lifted out together with the C-shaped first stretch of bowel in the same yellow, so the loop reads as part of the pancreas.
  Remedy proposed: Colour the duodenum like the small bowel and add the two names 'pancreas' and 'bowel'.

## the nose

Branch: `inside-nose`, half done: the cut head (ns_head) and the tissue (ns_tissue). Range: w.nose.virus from -.7 to -7.1, w.nose.nucleus at -5.3 (m.nose.virus at -1.6).

The way into the nose (w.nose.virus -.7 to -7.1). The nucleus and what lies under it belong to the liver's builder (inside-liver): leave mol_nuc.js alone. Your files: sets/ns_cut.js, mol_flu.js, ways/nose.js, wings/nose.mjs, models/ns_*.py, their data and notes, organs_brain.js's midline face as it is seen in the cut head, and single lines in shell.js for the head's closing.

Decided: (1) From -3.8 to -6 the lining is a flat-fronted block with a printed micrograph on its face under three-dimensional hairs, with a ruler-straight horizon and nothing above. Rebuild it as tissue broken open: cells as standing columns with their own rounded sides and tops, nuclei slightly proud and of varied height, size and tilt, goblet cells with their bulging tops, glands as hollows, the basement line wavy; the surface undulates and its far edge goes into the dim, warm, moist wall of the airway behind (in VR and in AR), which is there instead of black. (2) Inside the one opened cell the power stations vary in length and bend and sit in the cell with folded insides, no striped capsules with drop shadows; the nucleus sits half in the cut face with its own cut rim and pale pore rings all over (the liver's builder draws its inside). (3) The hairs of -4.3 to -4.5: the same tufts at both levels, growing, no swap into corduroy. (4) The film of slime: thin, clear, resting on the hairs' tips, with a glint and a few caught specks, or, where it cannot be made well, no word of it in the picture (tell which). (5) The ground under the virus at -6 to -7.1: a calm, dense, dim inside under a clear two-leaf skin, soft clear threads of slime instead of brown twigs; the virus is good, keep it. (6) The cut head: a true midline of the brain (the gyrus that follows the corpus callosum, central, parieto-occipital and calcarine furrows, a finely branched white tree in the cerebellum), no loose white pieces at the back of her head, the neck cut off at a clean edge (no dots, no floating bars). (7) When the head closes, everything of the nose's inside is gone before the face is whole: on the ride from the nose to the arm the lining stayed floating over his lips for 35 frames, and a slab was missing at one side of the head. (8) At -1.17 to -1.19 the two cut heads show double for a moment. Data must not grow by more than 200 kB.

### Found

- **motion 1, breaks it.** ride nose to arm muscle (w.nose.virus@-3 to w.muscle@-3), hall at lw -0.78, open, the man's head, upper centre; look/second/sheets/r2face.jpg, ride/r2/f00080-f00116.jpg
  Seen: While the head closes it is a thin face with a flat vertical slab cut off one side, and purple-red patches of the nose lining stay floating over the mouth and lips after the face has closed, for some 35 frames.
  Remedy proposed: Hide every nose interior part (lining, spots) as soon as the head's opening starts to close, and close the head with both halves complete before the camera turns to the front.
- **stills 7, noticed by most.** w.nose.virus, lw -3.8 to -5.2, open; stills/2/30.jpg, 2/31.jpg, 2/32.jpg
  Seen: The lining is a flat-fronted block with a printed microscope drawing on its face, a ruler-straight horizon and pure black above. At -3.8 the hairs are a pink carpet texture; it reads as a slice of cake or a card.
  Remedy proposed: Give the cut face relief (cells and glands standing out a little, shaded edges), let the top surface and back edge undulate, fade the far edge into a dim warm airway wall instead of black, and keep the face's lighting the same as the hairs'.
- **truth 16, noticed by most.** w.nose.virus, lw -7.1, open, lower half and the upper air; truth/2/05.jpg
  Seen: Under the cell's skin, hundreds of brown lumps and little blocks float like spilled gravel, and long bare brown twigs cross the air among the fingers. Neither has a name or a word on the card.
  Remedy proposed: Make the cell's inside a calm, dim, dense ground with a few larger recognisable things, under a clear two-leaf membrane; draw the mucus strands as soft see-through threads, or name them.
- **stills 8, noticed by experts.** w.nose.virus -5.9 and w.nose.nucleus -5.3, open, cell face; stills/2/33.jpg, 3/10.jpg
  Seen: Power stations are identical orange capsules with zebra stripes and drop shadows, scattered like clip art. The nucleus is a glossy egg with black measles spots set on the same printed wall.
  Remedy proposed: Vary length, bend and size of the power stations and sink them into the cytoplasm with soft folds instead of stripes; seat the nucleus half in the cut face with its own cut rim, and replace the black dots with small pale raised pore rings.
- **stills 12, noticed by experts.** w/m.nose, lw -0.75 to -2.0, the cut head; stills/1/05.jpg, 1/19.jpg, 2/26.jpg
  Seen: The brain's cut face is an even maze of worm shapes, not a medial surface, and the cerebellum is a white paper fern on fingerprint rings. White broken pieces stick out at the back of her head.
  Remedy proposed: Repaint the midline face after a real sagittal plate: cingulate gyrus following the corpus callosum, central, parieto-occipital and calcarine sulci, a finely branched arbor vitae with grey foliae. Remove or join the loose skin pieces at the back of the head.
- **stills 13, noticed by experts.** w.nose.virus, lw about -1.3 and -2.6, bottom right and left edge; stills/2/26.jpg, 2/28.jpg
  Seen: A regular grid of dots lies over the lower neck where the section fades into flat red, with two white bars floating in the flat colour. The same stipple runs down the left edge at -2.6.
  Remedy proposed: Cut the neck section off at a clean closed edge instead of dithering it out, and drop the detached bars below the cut.
- **motion 14, noticed by experts.** w.nose.virus, lw -4.36 to -4.44, the lining's surface; sheets/f_nose2.jpg (frames 216 and 224)
  Seen: The fine felt of hairs turns into regular rows of clumps like corduroy while dark speckled patches spread, as one level pops onto another.
  Remedy proposed: Use the same tuft positions at both levels with random jitter, and blend by growing each tuft, not by swapping the surface.
- **motion 15, noticed by experts.** w.nose.virus, lw -5.6 to -6.6, the cut face under the hairs; motion/nose/f00296.jpg, f00326.jpg
  Seen: A dead-straight horizontal line crosses the whole view and below it is a flat painted wall under three-dimensional hairs.
  Remedy proposed: Make the cut edge uneven with the cell domes as its outline and give the face a little relief, or tilt so it leaves the frame.
- **truth 15, noticed by experts.** w.nose.virus, lw -4.5, open, the top of the lining; truth/2/04.jpg
  Seen: The card says the hairs sweep the slime and all that sticks in it, but there is no slime to be seen over the hairs.
  Remedy proposed: A thin clear film resting on the hair tips, with a few caught specks and one glint line, named 'slime'.
- **use 16, noticed by experts.** page, w.nose -4.5, open; n06-go4.jpg
  Seen: Under a three-dimensional lawn of hairs the cut face is flat like a printed histology plate: same-sized purple ovals with a dot, on a pale crazed column.
  Remedy proposed: Give the cut face relief (cell membranes as grooves, nuclei slightly proud, shade under the hair line) and vary nuclear size, height and tilt. Compare with an SEM of fractured respiratory epithelium.
- **motion 24, polish.** w.nose.virus, lw -0.44 to -0.48, her head as it opens; motion/nose/f00024.jpg
  Seen: A dark purple-red blob passes through the head while it opens.
  Remedy proposed: Draw the cut face with the opening edge from the start and keep inner parts from poking through the skin.
- **motion 25, polish.** headset q3u, w.nose.virus -4.42 standing; hs1/rows.json
  Seen: 4 of 95 frames were missed on arrival, the worst 24.6 ms, while the nose's central part was being made (9 to 15 ms in one step).
  Remedy proposed: Split that build into steps under 3 ms or make it before arrival.

## the arm muscle, the straight way

Branch: `none`, not begun (start from fullbodyexplorer). Range: w.muscle from -.7 to -7.97, open and glass at -1.2 (m.muscle at -.9 and -6).

The way into the arm muscle (w.muscle -.7 to -7.97). Your files: sets/mu_*.js except mu_gap.js, flesh*.js, models/mu_*.py, data and notes, ways/muscle.js and wings/muscle.mjs except the nerve's branch (another builder has it in inside-nerve; if its log <scratch>/log/nerve2.md says it is committed, merge the branch inside-nerve first). The heart's builder has the pose of the motor and the backdrop at the end (inside-heart, <scratch>/log/heart2.md): take both when they are committed.

Decided: (1) -1.0 to -1.5: the arm is the subject and stands in the middle of the clear picture, not a strip beside a brown vest; the body leaves the frame first; no loose shards on the cloth. The window in the arm has thickness (skin, fat, the muscle's own white skin) and a shadow into it, tendon at the ends, no crease across the belly, less gloss. In glass: no square-edged block at the shoulder, no vessel stubs that join nothing. (2) -2.2 to -3.2: the cut face as histology shows it: large bundles parted by thick seams into unequal small ones, fibres as polygons of differing tone and height, a few vessels and a spindle; no giraffe skin; the upper piece leaves as a solid, never as a brown smudge. (3) -3.2 to -4.2: a bundle is round and packed: several rows deep, polygon fibres of differing thickness, broken tops at different heights, thin clinging wrapping, no palisade, no mirror image under it; the chosen fibre raised only a little and lit. (4) Capillaries: smooth thin walls, red cells inside in single file, pressed against the fibres, branching; nothing like strings of sweets. (5) The window in the fibre at -4 to -5.1: real rods with rounded surfaces, bands in register, depth between them; no checked cloth. (6) -5.3 to -6.1: softer band edges, the threads' grain along each rod, rods a little out of step; power stations in pairs beside the dark discs in the gaps between rods, touching their neighbours, two skins and packed folds on the cut ones; nothing hangs in the air. Limit: .88 at every place; -2.55 stood at .92 (mu_cut 130,000 triangles).

### Found

- **stills 14, noticed by most.** w.muscle, lw -1.2, glass, top of the arm; stills/3/23.jpg
  Seen: A square-edged block with a wood or bacon texture stands at the shoulder, and short blue sticks float free in front of the muscles.
  Remedy proposed: Find the bone or cut piece drawn there, give it a rounded bone shape with the bone material or leave it out, and remove the vessel stubs that join nothing.
- **stills 21, noticed by most.** w.muscle, lw -0.75 to -1.1, open; stills/1/11.jpg, 3/33.jpg
  Seen: The opening in the arm is a smooth-edged hole with red shiny muscle laid in it like a transfer, and a straight crease runs across the middle of the biceps.
  Remedy proposed: Remove the crease where the later cut piece meets, give the window a skin and fat thickness with a soft shadow into it, lower the gloss and show tendon and a fascia sheet at the ends.
- **motion 11, noticed by most.** w.muscle and w.muscle.nerve, lw -1.0 to -1.5, open; ride/r2/f00140-f00168.jpg, motion/nerve/f00074.jpg
  Seen: A blank grey-brown vest fills half to two thirds of the view while the arm, the subject, is a narrow strip at the left, with small pale flat shards on the cloth.
  Remedy proposed: Turn or pan so the arm comes to the centre before zooming in, and let the torso leave the frame; remove the loose shards.
- **motion 12, noticed by most.** w.muscle, lw -4.0 to -5.1, the window in the fibre; hs1/14.jpg
  Seen: The opened fibre shows a flat checked cloth, like gingham, behind a torn hole, not rods with cross bands.
  Remedy proposed: Model real rods running through the window, with rounded surfaces, bands in register and depth between them.
- **truth 10, noticed by most.** w.muscle, lw -3.6, open, whole view; truth/1/18.jpg
  Seen: The bundle is a flat palisade one fibre deep, like a picket fence, with its mirror image below, as if it stood on a polished floor. A bundle is round and packed.
  Remedy proposed: Give the bundle depth (several rows of fibres behind, round outline, broken top ends) and remove the reflection under it.
- **truth 11, noticed by most.** m.muscle and w.muscle, lw -4.6 to -4.9, the vessels beside the fibre; truth/1/19.jpg, 1/22.jpg
  Seen: The small blood vessels are rows of bright red domes standing proud of the tube, like strings of sweets.
  Remedy proposed: A smooth, thin, slightly see-through wall with the red cells inside it, single file, flattened discs bent to the tube; nothing bulging through the wall.
- **truth 13, noticed by most.** m.muscle, lw -6.05, open, upper left and bottom; truth/1/20.jpg
  Seen: Brown lumps (the power stations) hang loose in the air in front of the rods, one of them sliced with black wavy stripes.
  Remedy proposed: Seat them in the gaps between rods, in pairs beside the dark discs, touching their neighbours; drop any that have no seat.
- **use 9, noticed by most.** page, w.heart -8.2 open; h05-end.jpg, h05-crop.jpg
  Seen: Behind the motor runs a flat strip made of square tiles with visible seams, each printed with a blurred dimpled ball, like bathroom wallpaper.
  Remedy proposed: Replace the background cards with real low-detail filament meshes fading into the dark, or blend their edges so that no square or seam can be seen.
- **stills 15, noticed by experts.** w.muscle, lw -2.2 to -3.7, open; stills/2/16.jpg, 2/17.jpg, 2/18.jpg, 2/19.jpg
  Seen: The cut face is flat cobblestones with one identical dotted texture, like giraffe skin. The fibres beyond are a picket fence of equal glossy rods with evenly sprinkled purple dashes and loose beaded strings for vessels.
  Remedy proposed: Nest the hierarchy (large bundles split by thick seams into unequal small ones, then polygonal fibres of differing tone), vary fibre cross-section and height, press the capillaries against the fibres and branch them.
- **stills 19, noticed by experts.** w.muscle -5.3 to -6.05 and w.heart -5.3 to -6.12, open; stills/2/10.jpg, 2/21.jpg, 2/22.jpg
  Seen: Rods are candy canes with identical crisp stripes on a hard corrugated surface, and power stations are smooth brown potatoes or zebra-printed discs: it looks like moulded plastic.
  Remedy proposed: Soften the band edges, show the filament grain along each rod, stagger rods very slightly, and give the power stations packed folded inner membranes on their cut faces and a matte, mottled skin.
- **motion 18, noticed by experts.** w.muscle, lw -2.4 to -2.8, the muscle above the cut disc; ride/r2/f00232-f00248.jpg
  Seen: The upper muscle turns into a blurred brown smudge and melts away.
  Remedy proposed: Lift the upper part out of the top of the frame as a solid piece.
- **motion 19, noticed by experts.** w.muscle, lw -3.2 to -4.1, One fibre; hs1/08.jpg
  Seen: The bundle is a flat-topped fence of identical straight rods with one sticking far up alone, in a paper-collar wrapping; it looks manufactured.
  Remedy proposed: Vary thickness, outline and cut height, pack the rods as polygons, raise the chosen fibre only a little and make the wrapping thin and clinging.

## the panel, the page, the phone and what a visitor may press

Branch: `none`, not begun (start from fullbodyexplorer). Range: the page at 1280x800, 960x600 and 700x500, a phone 390x844 upright and turned, a pretend headset, and the two real ones for how the card stands beside the subject.

How the story is used. Your files: engine/e4_explore.js, e5_xr.js, e6_panels.js, e7_app.js, sets/way.js, trip.js, tree.js, ladder.js, hand.js, look.js, net_card.js, test-hand.mjs, test-tree.mjs, test-cards.mjs (if there). First merge the branch inside-nets if its log <scratch>/log/nets.md says it is mended and committed, else fullbodyexplorer. The story's words are written by the main conversation: propose a changed sentence in your report, change only buttons and short labels yourself.

Decided: (1) A ride cut short between two organs (Stop, wheel, touch, a key, a press on another organ) never leaves one organ's card over another organ's picture: until the view has passed the point both ways share, the card, the counter and the buttons belong to what is drawn. (2) An organ button always goes to that organ's first stop, network on or off; a second press does nothing. (3) The network switch lights the network where one stands and moves nobody; "See it closer" is a button of its own; the title says whose body it is, not an organ. (4) Go on is offered both ways where a way forks (the nerve's ending at One fibre, as the nose does), and the counter counts the way one is on, with an end that is reached. (5) Back always goes to a stop with another card (skip any nearer than .2). (6) During a ride: a card that says "On the way to the brain", with Stop, Jump there and the row of organs; the text comes on arrival. Options stays usable; Hers and His at the same stop change by a short dark blink instead of a ride through the hall. (7) The page: the card never taller than the room above the bar, its text scrolls, Go on and Back always in reach; the picture's centre moves into the free part beside the card, so that nothing the text points at lies behind it, at every stop; the ladder's number fits. (8) The phone: every button reachable upright and turned: two rows or a sheet that scrolls, five organ buttons on the body network's card, "tap" instead of "point". (9) The headset: measure where the card and the ruler stand against the subject (degrees); if a named part lies behind them at a stop, turn the card further out and lower or give the picture a shifted centre; during a ride the card shrinks to its title and Stop. (10) The ruler: a short bar in the picture with its length beside it says more than "the middle here is 89 cm wide": try it, keep the better. (11) Speed: in and out on one eased curve, no lurch, no standstill of seconds while a figure turns: the turn overlaps with the move. (12) From another organ's card the other organs are offered too, no doubled title. Every fault gets a check in test-hand or test-tree that fails before and passes after, played with real events.

### Found

- **use 1, breaks it.** page 1280x800, m.liver end then Brain; page 960x600, arm end then Heart; br02-wheel-in-flight.jpg, br03-after20s.jpg, x01-stopped.jpg
  Seen: A. Man: go to the liver's last stop (Copying a gene), press Brain, wait 6 s, roll the wheel three notches. The card says 'His brain: 6 of 6, Copying a gene, recipe for albumin' over the liver's DNA, and stays. Brain's next Back then shows a second '6 of 6' (Across the gap). B. Woman: at the arm's last stop press Heart, wait 6 s, press Stop. The card says 'Her heart: 7 of 7' with the arm's text ('Lift a cup... the heart uses almost the same one') and Closer.
  Remedy proposed: When a touch, wheel or Stop cuts a ride between organs while the old organ is still on show, keep the old organ's id (kicker, card, buttons) until the view has passed the shared point, or carry on to that point first. Add both sequences to test-hand/test-tree: after any stop, the card's organ and lw must belong to the wing that is drawn.
- **use 2, breaks it.** phone 390x844 touch, hall > Organ network On; p04-net.jpg, p05-readon.jpg
  Seen: The card says 'Point at an organ for its links, or go in:' and under it there are no organ buttons, only 'Back to the hall', also after Read on. There is no way in from here, and a phone cannot 'point'.
  Remedy proposed: Show the five organ buttons on the body network card in the phone sheet as on the desktop (or drop 'or go in'), and say 'tap' on touch.
- **use 3, breaks it.** phone turned to landscape 844x390; p08-landscape.jpg
  Seen: The sheet is a sliver showing only the organ name and 'Less' behind the bottom bar. Back to the hall, the organ buttons, Sources and Options are all below the screen edge.
  Remedy proposed: Under about 500 px high, use a side panel that scrolls, or a sheet with its own scroll that ends above the bar.
- **stills 6, noticed by most.** every way, all deep widths, lower left; stills/2/05.jpg, 2/28.jpg, 2/30.jpg, 2/33.jpg, 3/11.jpg
  Seen: The card and the scale ruler stand in front of the subject and cover the lower left third and the right edge of it. In the nose it hides the cell layer being talked about, and in the nucleus half of the nucleus.
  Remedy proposed: Once the view fills the field, swing the card about 30 degrees further left and lower, or shrink the subject's framing into the free space between card and ruler, so no named part ever lies behind either.
- **motion 13, noticed by most.** all ways, lower left and lower right; e.g. hs1/09.jpg, ride/r1/f00152.jpg
  Seen: The text panel and the scale board stand over the lower left and right of the subject and repeatedly cover the thing that is moving past.
  Remedy proposed: Lower and turn both outwards while a ride is running (the panel can shrink to its title and Stop button) and bring them back on arrival.
- **use 5, noticed by most.** page, hall with the network On, press Heart; h02-heart.jpg, h03-in.jpg
  Seen: With the network on, pressing Heart goes only to the body network at 35 cm: same card, no 'Go on', leader lines running to names off the screen. Pressing Heart a second time then flies all the way to the single molecule, past every stop.
  Remedy proposed: An organ button must always go to that organ's first stop (1 of 7), network on or off, and a second press must do nothing.
- **use 6, noticed by most.** page and phone, hall > Network On; d08-net.jpg, d09-after-ride.jpg
  Seen: A switch moves the visitor: the view leaves the hall and flies at the woman's body, the ladder says 'Heart', the card says 'On the way: The heart'. The man and his network drop out of view. On a phone, tapping the kidneys ball then titles the card 'Her heart: 1 of 7 / Kidneys'.
  Remedy proposed: Let the switch light the network where one stands. If a closer view is wanted, make it a button ('See it closer') with no organ name in ladder or kicker, and title a chosen ball 'Her body'.
- **use 7, noticed by most.** page, w.muscle all stops 1 to 8; sheet-arm.jpg, a08.jpg
  Seen: The kickers count 'of 9' but the way ends at '8 of 9', and no stop offers the nerve's end. The nose shows two Go on buttons for its fork; the arm never does. The ninth stop can apparently not be reached by any button.
  Remedy proposed: Offer 'Go on: where the nerve ends' beside 'Go on' at the One fibre stop, where the fork begins, and offer it again at the end card.
- **use 8, noticed by most.** page 1280x800, w.heart and w.muscle motor stop; h05-end.jpg, a08.jpg
  Seen: The card says 'the two marks show how far', but on the page no marks are in the picture (heart) or one bar end peeks from behind the card (arm). The motor head is half behind the card. The headset shows both marks well.
  Remedy proposed: On a page, frame the motor stop in the free area right of the card (shift the view centre), with both marks and the head inside it. Do the same for every stop whose text points at something.
- **use 11, noticed by most.** page 960x600 (end cards, nucleus network, chosen protein) and 700x500; a08.jpg, y03-ball.jpg, sheet-t.jpg
  Seen: Cards are taller than the space: Sources, Options, 'The whole network', Go on and Back sit under the bottom bar's fade and cannot be pressed. At 700x500 the bar wraps to two rows over the buttons. The ladder's number is cut off ('5.6 mm wid').
  Remedy proposed: Limit the card's height to the space above the bar and let it scroll, with Go on and Back pinned. Widen the ladder or shrink its number to fit.
- **use 12, noticed by most.** phone 390x844, bottom bar; p03-bar-swiped.jpg, p04-net.jpg
  Seen: The network switch and Zoom lie off screen in an unmarked sideways strip about 225 px wide. What shows is a half 'Glass', the words 'Organ network' and half a letter O.
  Remedy proposed: Two rows on a phone, or one row with Closed/Opened/Glass and one Network toggle, and Zoom left to the pinch.
- **use 13, noticed by most.** page, m.brain 5 of 6 > Options > Hers; s03-switch-hers.jpg, s05-closed-opts.jpg
  Seen: Pressing Hers leaves the Options panel unchanged while a long ride out to the hall and back runs behind it. There is no 'On the way', no Jump there, no Stop until Options is closed. On the way a bare brain with a hard cut rim floats in the hall with no head or body.
  Remedy proposed: Switch between her and him at the same stop by a short dark cut, or close Options and show the ride card. Keep the head round the brain until the brain has left the view.
- **use 14, noticed by most.** page, any ride; b01-flying-out.jpg, br01-flying.jpg
  Seen: During a ride the card offers only Jump there and Stop, and it already shows the destination's title and text over a picture of somewhere else (e.g. 'The brain' over DNA). Another organ cannot be chosen until one stops.
  Remedy proposed: Put the destination in the kicker ('On the way to the brain'), keep the organ row available in flight, and leave the description until arrival.
- **motion 21, noticed by experts.** rides r1 to r3, organ to organ through the hall, 15 frames a second; ride/r1-r3 report.txt
  Seen: Zooming out runs about twice as fast as zooming in (0.6 against 0.21 to 0.27 powers of ten a second), and between them the zoom all but stops for a few seconds while the figure spins on its stand.
  Remedy proposed: Use one eased speed curve for both directions, peak about 0.35, and overlap the figure's turn with the end of the outward and the start of the inward move.
- **use 18, noticed by experts.** page, any organ's last stop, e.g. heart 7 of 7; h06-back1.jpg
  Seen: The first Back after arriving moves by a hair (lw -8.2 to -8.12) and the card still says '7 of 7', so the button seems dead.
  Remedy proposed: Back should skip any stop closer than about 0.2 in lw and go to the stop with a different card.
- **truth 26, polish.** every level, the ruler on the right; truth/1/01.jpg, 2/01.jpg
  Seen: 'The middle here is 89 cm wide' does not say the middle of what; the figures or organ on screen span far more or less than a visitor would guess.
  Remedy proposed: Show a short scale bar in the picture at the focus with its length beside it, or say 'This much is 89 cm' with a bracket of that length.
- **use 20, polish.** page, an organ reached through More organs; o01-spleen.jpg
  Seen: The kicker and the title both say 'Her spleen'. From this card only the five deep organs are offered, not the other More organs. The splenic vein ends in a soft point in mid-air.
  Remedy proposed: Drop the repeated kicker, add 'More organs' to this card, and run the vessel ends out behind their neighbours.

## The liver and the nucleus (for its builder)

- **stills 20, noticed by most.** w.liver, lw -1.0 to -1.2, open, on the liver's face; stills/3/20.jpg
  Seen: The window is a small rounded square with a spiral relief in it, like a button or a stamp stuck on the liver.
  Remedy proposed: A wedge cut with an irregular outline and real depth, the capsule edge turned at the rim, and the cut face showing lobule grain and two or three vessel mouths.
- **truth 24, noticed by most.** w.liver, lw -1.1, open, on the front of the liver; truth/2/14.jpg
  Seen: A round textured patch sits on the liver like a sticker, before any card has spoken of a window.
  Remedy proposed: Let the window open from nothing with a bevelled rim and visible depth, starting nearer -1.7 where it can be read.
- **stills 18, noticed by experts.** w.nose.nucleus, lw -6.0 and -6.5, open; stills/3/11.jpg, 3/12.jpg
  Seen: The inside of the nucleus is a heap of equal cauliflower balls, like popcorn, with no dense rim at the wall and no nucleolus.
  Remedy proposed: Heterochromatin as irregular flattened clumps lining the inner wall with clear channels under each pore, fine fibrous chromatin in the middle, one or two dense nucleoli.
- **truth 17, noticed by experts.** w.nose.nucleus, lw -5.3, open, the nucleus; truth/2/06.jpg
  Seen: The gates show only as a dark patch of dots on the top cap of the nucleus; the rest of its surface is bare.
  Remedy proposed: Scatter the pore dots evenly over the whole visible surface; a human nucleus has a few thousand (Alberts, Molecular Biology of the Cell, ch. 12).
- **truth 18, noticed by experts.** w.nose.nucleus, lw -6.5 to -6.85, open, the wall and below; truth/4/06.jpg, truth/2/07.jpg
  Seen: The card says the nucleus has a double wall, but the wall reads as one thin pink sheet. Beneath it, pink cauliflower clouds hang apart from it in empty dark.
  Remedy proposed: Cut the wall so two membranes and the gap between them show, joined round each gate; put a thin mesh under the inner one and press the dense chromatin against it, leaving clear channels below the gates.
