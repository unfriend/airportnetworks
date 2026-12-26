export default {
  key: 'airway', name: 'Ozone', lead: 1, tail: 3.33,
  words: `
    title @ begin+.4 = Two neighbours
    place = An illness has a place in the web: <b>asthma</b>, {0} proteins.
      say = An illness has its place in this web, too. These drops belong to asthma.
    next = <b>Ozone</b> hits right next door: on average <b>{0} steps</b> away.
      say = And these are the ones that ozone touches, the gas in summer smog. Right next door. On average, it's less than two steps from one to the other.  [.8]
    tube = In asthma, a small airway narrows, and <b>ozone makes it worse</b>.
      say = And doctors know what that means. This is one of the small airways in your lungs. In somebody with asthma, ozone makes the wall swell, and the muscle around it tighten. And there's less and less room for air.  [.6]
    count = There are no lungs in this web. <b>It only counted steps.</b>
      say = There are no lungs in this web. It only counted steps.
    pairs = <b>{0}</b> pairs of substance and illness measured; <b>{1}</b> are close.
      say = So you can do that for every substance, and every illness. Sixty million pairs. More than one and a half million of them came out close.
    credits @ next = Close: closer than chance allows, with allowance for so many tests (ozone and asthma: z = {0}; {1} papers in PubMed name both). The airway is drawn after microscope pictures; it is a model, not a patient.
  `,
  on: {
    begin: [
      [0, 'move', 'web_harm', 1.2, 0],
    ],
    place: [
      [1.6, 'view', 'web.asthma'],
      [2.4, 'move', 'web_asthma', 2, 1],
      [2.6, 'sound', 'ping', 'web.asthma'],
      [3.4, 'label', 'web.asthma', 8, '<b>Asthma</b>'],
    ],
    next: [
      [0, 'move', 'web_ozone', 3, 1],
      [1.6, 'label', 'web.ozone', 6, '<b>Ozone</b>', 'amb'],
      [5, 'move', 'web_steps', 3, 1],
      [5, 'sound', 'step', 'web.asthma'],
    ],
    tube: [
      [-3, 'view', 'web.ozone'],
      [-.6, 'show', 'airway', 1.1],
      [-.6, 'view', 'airway.join'],
      [.5, 'hide', 'web', .6],
      [1, 'move', 'airway_in', 4, 1],
      [1.2, 'view', 'airway.join'],
      [1.4, 'sound', 'whoosh', 'airway.ozone', { dur: 3.6, gain: .4 }],
      [3.8, 'move', 'airway_ozone', 2.4, 1],
      [4.3, 'view', 'airway.inside'],
      [6.6, 'move', 'airway_tight', 5.2, 1],
      [6.8, 'sound', 'rush', 'airway.ring', { dur: 5, gain: .5 }],
      [6.8, 'view', 'airway.ring'],
    ],
    count: [
      [.6, 'view', 'airway.ring'],
      [1.6, 'move', 'airway_ozone', 2.2, 0],
    ],
    pairs: [
      [.2, 'move', 'airway_pairs', 7.4, 1],
      [.8, 'sound', 'whoosh', 'airway.ring', { dur: 3, gain: .3 }],
      [2.4, 'view', 'airway.out'],
      [5.4, 'sound', 'patter', 'airway.home', { dur: 1.8, gain: .4 }],
    ],
    end: [
      [-2.1, 'move', 'airway_out', 2.1, 1],
      [-.6, 'view', 'airway.out'],
    ],
  },
};
