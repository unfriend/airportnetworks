export default {
  key: 'web', name: 'The web', lead: 1.4, tail: 2.13,
  words: `
    title @ begin+.4 = Where it hits
    hang = Your proteins: <b>{0}</b> drops, <b>{1}</b> contacts.
      say = So which disturbances matter most? Picture all your proteins, hanging in a web. Nearly nineteen thousand drops.
    order = In the middle, the best connected.
      say = In the middle hang the ones with the most partners. At the rim, the loners.  [.4]
    rim = Touch the rim: a few drops move.
      say = Touch one at the rim, and hardly anything moves.  [1.6]
    mid = Touch the middle: <b>the whole web shakes</b>.
      say = Touch one in the middle. And the whole web shakes.  [2.6]
    where = Where substances hit:
      say = Nearly every substance touches this web somewhere. Many hit a tight group, right in the middle. Some hit only the big hubs. A few, one small corner at the rim. And about a third are scattered all over.  [1]
    p0 @ where:2 = a group in the middle: <b>crocin</b>, the colour of saffron
    p1 @ where:3 = only the hubs: <b>potassium nitrate</b>, a curing salt
    p2 @ where:4 = a corner at the rim: <b>gabapentin</b>, a medicine for nerves
    p3 @ where:5 = scattered: <b>2,3-pentanedione</b>, in coffee's aroma
    harm = A weak trend: more hazard, <b>nearer the middle</b>.
      say = And there's a trend, though a weak one. The higher a substance's hazard score, the nearer the middle it tends to hit.
    credits @ hang = The authors' interactome, its shape our drawing. Hazard: {0} substances, r = {1}.
  `,
  on: {
    begin: [
      [0, 'show', 'web', 1.3],
      [0, 'view', 'web.drop'],
      [.6, 'move', 'web_in', 4.8, 1],
      [1.2, 'hide', 'clot', .7],
    ],
    hang: [
      [1, 'sound', 'grow', 'web.hub', { dur: 5 }],
      [1.6, 'view', 'web.hedge'],
      [4.6, 'view', 'web.hedge', { nudge: [6, -1, -.25, 0, 0, 0], ease: 'spin' }],
    ],
    order: [
      [.5, 'view', 'web.hub'],
      [1.8, 'view', 'web.hub', { nudge: [-4, 1, .01, -.02, 0, 0], ease: 'spin' }],
      [4.2, 'view', 'web.rim'],
    ],
    rim: [
      [.3, 'move', 'web_rim', 5, 1],
      [.7, 'view', 'web.touchrim'],
      [1.2, 'sound', 'pulse', 'web.lone', { gain: .4 }],
      [3.6, 'view', 'web.touchrim', { nudge: [-5, 0, .04, 0, 0, 0], ease: 'spin' }],
    ],
    mid: [
      [.4, 'view', 'web.touchmid'],
      [.4, 'move', 'web_mid', 7, 1],
      [1.3, 'sound', 'pulse', 'web.hub'],
      [4.4, 'view', 'web.touchmid', { nudge: [7, 1, .12, 0, 0, 0], ease: 'spin' }],
    ],
    where: [
      [1, 'view', 'web.face'],
      [':2-.5', 'move', 'web_p0', .8, 1],
      [':2', 'sound', 'pick', 'web.hub'],
      [':2+.2', 'label', 'web.sub', 1.9, '{lbl.crocin}'],
      [':3-.5', 'move', 'web_p0', .8, 0],
      [':3-.5', 'move', 'web_p1', .8, 1],
      [':3', 'sound', 'pick', 'web.hub'],
      [':3+.2', 'label', 'web.sub', 1.5, '{lbl.nitrate}'],
      [':4-.5', 'move', 'web_p1', .8, 0],
      [':4-.5', 'move', 'web_p2', .8, 1],
      [':4', 'sound', 'pick', 'web.hub'],
      [':4+.2', 'label', 'web.sub', 1.9, '{lbl.gaba}'],
      [':5-.5', 'move', 'web_p2', .8, 0],
      [':5-.5', 'move', 'web_p3', .8, 1],
      [':5', 'sound', 'pick', 'web.hub'],
      [':5+.2', 'label', 'web.sub', 2, '{lbl.pent}'],
      [':5+1.2', 'view', 'web.face', { spin: 14, ease: 'spin' }],
    ],
    harm: [
      [-.4, 'move', 'web_p3', .8, 0],
      [0, 'move', 'web_harm', 3, 1],
      [2.2, 'view', 'web.hedge', { nudge: [12, -4, -.75, 0, .02, 0] }],
    ],
    end: [
      [-.6, 'view', 'web.hedge', { nudge: [20, -5, -1, 0, .04, 0], ease: 'spin' }],
    ],
  },
};
