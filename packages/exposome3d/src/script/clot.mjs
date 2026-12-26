export default {
  key: 'clot', name: 'Blood', lead: 1, tail: 3.33,
  words: `
    title @ begin+.4 = Twenty-one that belong together
    four = A chain of sugars, a hormone, an X-ray dye, a tranquilliser.
      say = Let's pull out one small group. Twenty-one substances. A blood thinner from the hospital, which is a long chain of sugars. A hormone from the contraceptive pill. A dye for X-ray pictures. And a tranquilliser. No chemist would ever put these on one shelf.  [.4]
    blood = What they share: <b>how blood clots</b>.
      say = What they share is this. Blood, as it clots. A net of fine threads that catches the red cells, and closes the wound.  [1.8]
    brake = Heparin ties a brake, <b>antithrombin</b>, to the enzyme that spins the threads.
      say = The blood thinner ties a brake onto the very enzyme that spins those threads. And the other three? Each of them has been seen to touch the gene for that same brake.  [1.2]
    point = Not which shelf it sits on: <b>which of your systems it disturbs</b>.
      say = That's the heart of it. It doesn't matter which shelf a molecule sits on. What matters is which of your systems it disturbs.  [.5]
    guess = A new neighbour, once tested: a first guess at what else it touches.
      say = And that's useful. Say a new substance gets its first few tests, and it lands in this group. Then we have a first guess at what else it might touch.
    credits @ blood = {0} of the {1} touch the gene for prothrombin (F2), {2} the one for antithrombin (SERPINC1). Shapes: antithrombin, heparin and thrombin, PDB 1TB6. The pill is shown by its oestrogen, ethinylestradiol. This says what was seen in experiments, not what a medicine does to a patient.
  `,
  on: {
    begin: [
      [0, 'move', 'hall_g0', 1, 0],
      [0, 'move', 'hall_g1', 1, 0],
      [0, 'move', 'hall_g2', 1, 0],
      [.4, 'view', 'hall.clot'],
    ],
    four: [
      [-.6, 'move', 'hall_clot', 2.2, 1],
      [3.4, 'move', 'hall_four', 3.2, 1],
      [3.6, 'sound', 'rise', 'hall.clot', { dur: 2 }],
      [4.6, 'view', 'hall.fournear'],
      [5.6, 'label', 'hall.heparin', 9, 'Heparin'],
      [9, 'label', 'hall.ee', 7, 'Ethinylestradiol'],
      [11.5, 'view', 'hall.fournear', { nudge: [18, 2, .12, 0, 0, 0], ease: 'spin' }],
      [11.6, 'label', 'hall.dye', 5, 'Ioxaglic acid'],
      [13.6, 'label', 'hall.clobazam', 5, 'Clobazam'],
    ],
    blood: [
      [-1.5, 'view', 'hall.four'],
      [-1.4, 'show', 'clot', 1.3],
      [-1.4, 'view', 'clot.join'],
      [-1.4, 'move', 'clot_net', 7.4, 1],
      [-1, 'sound', 'grow', 'clot.mesh', { dur: 6 }],
      [-.2, 'hide', 'hall', .9],
      [.2, 'view', 'clot.join'],
      [2.6, 'view', 'clot.mesh'],
      [3, 'move', 'clot_cells', 5.4, 1],
      [3, 'move', 'clot_row', 1.5, 1],
      [3.4, 'sound', 'heart', 'clot.mesh'],
      [4.2, 'view', 'clot.mesh'],
      [6.7, 'view', 'clot.close'],
    ],
    brake: [
      [-1.7, 'move', 'clot_deep', 2.6, 1],
      [-1.6, 'sound', 'whoosh', 'clot.brake'],
      [-1.5, 'view', 'clot.close'],
      [-.4, 'move', 'clot_brake', 4.8, 1],
      [.9, 'view', 'clot.brake'],
      [.9, 'label', 'clot.enzyme', 3.6, '{lbl.clot.enzyme}'],
      [1.5, 'label', 'clot.chain', 3.2, '{lbl.clot.heparin}'],
      [3.9, 'view', 'clot.brake', { spin: 6 }],
      [3.9, 'sound', 'snap', 'clot.brake'],
      [4.2, 'label', 'clot.brake', 5, '{lbl.clot.brake}'],
      [5.2, 'move', 'clot_touch', 3, 1],
      [5.7, 'view', 'clot.gene'],
      [6.6, 'label', 'clot.gene', 3.2, '{lbl.clot.gene}', 'amb'],
      [6.8, 'sound', 'link', 'clot.gene'],
    ],
    point: [
      [-.9, 'view', 'clot.gene', { spin: 4 }],
      [-.9, 'move', 'clot_deep', 2.4, 0],
      [.2, 'move', 'clot_row', 1.2, 0],
      [1.4, 'view', 'clot.mesh'],
      [2.6, 'move', 'clot_stir', 4, 1],
      [2.8, 'sound', 'flutter', 'clot.mesh'],
    ],
    guess: [
      [-1.2, 'view', 'clot.mesh', { spin: 14, ease: 'spin' }],
      [-.2, 'move', 'clot_new', 4.2, 1],
      [1.2, 'view', 'clot.new'],
      [1.8, 'label', 'clot.new', 3.6, '{lbl.clot.new}'],
      [2.8, 'sound', 'link', 'clot.new'],
    ],
    end: [
      [-3.4, 'view', 'clot.new', { spin: -5 }],
      [-3.4, 'move', 'clot_out', 3.2, 1],
      [-1.4, 'view', 'clot.out'],
    ],
  },
};
