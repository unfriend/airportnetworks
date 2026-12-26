export default {
  key: 'entry', name: 'One molecule', lead: 1, tail: 3.03,
  words: `
    title @ begin+.4 = One molecule from the toast
    follow = <b>Benzo[a]pyrene</b>: five flat rings of carbon, at home in fat.
      say = So let's follow one. The one from the toast. Say it has made its way into your body. Five flat rings of carbon, and greasy. That's how it slips straight through the skin of a cell.  [.3]
    catch = Caught by the <b>AH receptor</b>, in a pocket deep inside.
      say = Inside, a protein is waiting for visitors like this one. It's called the A-H receptor. This is its real shape, measured atom by atom. And deep inside it there's a pocket that fits.  [1]
    go = It moves to the nucleus, trades its minders for a partner, and grips the <b>DNA</b>.
      say = Now that it's holding something, it moves to the nucleus, minders and all. There it lets go of them, takes a new partner, and grips the D-N-A.  [1.5]
    on = A gene is switched on.
      say = And a gene is switched on. One small molecule, and your genes have heard about it.
    credits @ catch = Shapes from the Protein Data Bank: the receptor with benzo[a]pyrene and its minders, 8QMO; on DNA with its partner ARNT, 8XS8; the gate into the nucleus, 7R5J. The cell's skin: a computed sheet of real fats by Suman Samantray (Zenodo 8331752, CC BY 4.0). The gene: CYP1A1. Its enzyme starts to take the molecule apart, and some of the pieces are more reactive than the whole. Sizes to scale with each other, distances not.
  `,
  on: {
    begin: [
      [0, 'show', 'entry', .5],
      [0, 'view', 'entry.bap'],
      [.5, 'hide', 'hall', 1.1],
      [1.2, 'move', 'entry_slip', 'catch:2+.2', 1],
    ],
    follow: [
      [':2', 'view', 'entry.bap'],
      [':5-.4', 'sound', 'bubble', 'entry.bap', { gain: .5 }],
      [':5', 'view', 'entry.skin'],
      ['>+.2', 'view', 'entry.skin', { spin: -7, ease: 'spin' }],
    ],
    catch: [
      [':2-.2', 'view', 'entry.receptor'],
      [':3-.2', 'view', 'entry.receptor', { spin: 8, ease: 'spin' }],
      [':4-1.4', 'move', 'entry_dock', 'go+1.3', 1],
      [':4-1.2', 'sound', 'grow', 'entry.pocket', { dur: 1.6, gain: .3 }],
      [':4-.9', 'view', 'entry.pocket'],
      ['>-.3', 'sound', 'snap', 'entry.pocket', { gain: .45 }],
      ['>', 'view', 'entry.pocket', { spin: 7, ease: 'spin' }],
    ],
    go: [
      [1, 'view', 'entry.gate'],
      [1, 'move', 'entry_go', ':2+.6', 1],
      [2, 'sound', 'rush', 'entry.pocket', { dur: 3, gain: .3 }],
      [3, 'view', 'entry.gate', { spin: 9, ease: 'spin' }],
      [':2+.1', 'view', 'entry.free'],
      [':2+.4', 'move', 'entry_free', 2.9, 1],
      [':2+2.3', 'view', 'entry.dna'],
      [':2+2.7', 'move', 'entry_grip', 1.6, 1],
      [':2+4', 'sound', 'knock', 'entry.dna', { gain: .3 }],
    ],
    on: [
      [-.2, 'move', 'entry_on', 'end-.1', 1],
      [0, 'view', 'entry.dna', { spin: -6, ease: 'spin' }],
      [.2, 'sound', 'spark', 'entry.dna', { dur: 2, gain: .5 }],
      [3, 'sound', 'ratchet', 'entry.pol', { dur: 3, gain: .25 }],
      [3.4, 'view', 'entry.gene'],
    ],
    end: [
      [-.4, 'view', 'entry.join'],
    ],
  },
};
