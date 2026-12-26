export default {
  key: 'hall', name: 'Shelves', lead: 1, tail: 2.93,
  words: `
    title @ begin+.4 = Ten thousand strangers
    all = <b>{0}</b> substances seen to change something in human genes, most of them drawn as the molecule they are.
      say = This is its chemical part. Nearly ten thousand substances that have been seen to do something to our genes. And most of them are drawn here as the molecule they really are.
    kinds = Pesticides, medicines, metals, spices, hormones, soot.
      say = Weedkillers and medicines. Metals, spices, hormones, soot.  [.5]
    shelf = A chemist's order: one bay for each of {0} families.
      say = How would you put them in order? A chemist knows how. You sort them, mostly, by what they're made of. And every family gets its own shelf.  [1.2]
    near = Rings with rings, sugars with sugars.
      say = It looks wonderfully tidy. It looks like knowledge.
    ask = What a thing is made of. <b>Not what it does.</b>
      say = But it doesn't tell you the one thing you'd really like to know. What does any of them do to you?
    credits @ kinds = Substances and their genes: the Comparative Toxicogenomics Database, as the authors used it. {0} of the {1} have one structure of their own; mixtures, metals' many forms and proteins stand as a small clump. A substance can belong to several families; it stands in its first. The families are those of the medical library's index (MeSH): most by make, two by what they do or are used for.
  `,
  on: {
    begin: [
      [0, 'show', 'hall', 1.4],
      [0, 'view', 'hall.three'],
      [.4, 'move', 'hall_in', 7, 1],
      [.6, 'sound', 'grow', 'hall.core', { dur: 5 }],
      [1.2, 'hide', 'table', .7],
    ],
    all: [
      [3, 'view', 'hall.cloud'],
      [6.6, 'view', 'hall.deep'],
    ],
    kinds: [
      [-.3, 'move', 'hall_kinds', 4.6, 1],
      [.3, 'label', 'hall.kind0', 6.3, '{lbl.k0}'],
      [.4, 'view', 'hall.kinds'],
      [1.1, 'label', 'hall.kind1', 5.5, '{lbl.k1}'],
      [2.1, 'label', 'hall.kind2', 4.5, '{lbl.k2}'],
      [2.8, 'label', 'hall.kind3', 3.8, '{lbl.k3}'],
      [3.4, 'label', 'hall.kind4', 3.2, '{lbl.k4}'],
      [4, 'label', 'hall.kind5', 2.6, '{lbl.k5}'],
    ],
    shelf: [
      [.2, 'view', 'hall.kinds', { nudge: [-5, 0, .05, 0, 0, 0], ease: 'spin' }],
      [2.2, 'move', 'hall_shelf', 6.5, 1],
      [2.4, 'sound', 'rush', 'hall.core', { dur: 4 }],
      [3.2, 'view', 'hall.wall'],
      [6.2, 'label', 'hall.bay5', 6.5, '{lbl.sugars}'],
      [6.4, 'label', 'hall.bay4', 6.5, '{lbl.fats}'],
      [6.5, 'label', 'hall.bay3', 6.5, '{lbl.metals}'],
      [6.7, 'label', 'hall.bay2', 6.5, '{lbl.rings}'],
      [6.8, 'label', 'hall.bay1', 6.5, '{lbl.hetero}'],
    ],
    near: [
      [-.9, 'move', 'hall_close', 1.4, 1],
      [-.6, 'view', 'hall.close'],
      [1.8, 'view', 'hall.close', { spin: 7, ease: 'spin' }],
    ],
    ask: [
      [-1.3, 'move', 'hall_close', 1.3, 0],
      [1.6, 'view', 'hall.wall'],
    ],
    end: [
      [-3.6, 'move', 'hall_bap', 3.2, 1],
      [-3.4, 'sound', 'pick', 'hall.bap'],
      [-.6, 'view', 'hall.bap'],
    ],
  },
};
