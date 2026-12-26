export default {
  key: 'europe', name: 'Europe', lead: 1.6, tail: 3.13, start: { europe_edge: 1, europe_sun: .34 },
  words: `
    title @ begin+.4 = Out into the world
    up = {0} countries, {1} to {2}.
      say = But a web isn't people. So let's go up. A long way up. This is Europe, on that same morning.
    report = Factories must report what they release into air and water.
      say = Factories here have to report what they let out, into the air and into the water. So for every country, we know what stands out.
    italy = <b>Italy</b>: endrin, among its releases to water. Close to it in the web: <b>bowel cancer</b>, {0} times western Europe's rate.
      say = Take Italy, as one example. Among the things that stand out in what it releases to water is endrin, an insect poison that was banned long ago. In the web, endrin sits close to bowel cancer. And in Italy, bowel cancer is a little more common than in western Europe as a whole.  [.4]
    proof = One case proves nothing.
      say = Now, one case proves nothing. Countries differ. In how old people get, in what they eat, in how often they're checked. So it was done for every country.
    most = In <b>{0} of {1}</b> countries (air) and <b>{2} of {3}</b> (water), what is close is also more common.
      say = And in about two out of three, the illnesses close to its chemicals are more common there than the ones far away.  [.4]
    where = A tendency, not a proof. <b>It says where to look.</b>
      say = That's a tendency. It's not a proof. The common illnesses are also the best studied ones, and that alone can pull them close. So it doesn't say what made anybody ill. It says where to look.
    credits @ report = Italy is an example, picked for its thread: other cancers are as much more common there. The thread is steps in the web, not a way from the water into anyone. Releases: the European Environment Agency's register, as the authors used it. How common an illness is: the Global Burden of Disease study. The height of a thread: the authors' score of a country's releases, weighted by how central their targets are. Earth: NASA Earth Observatory, NOAA.
  `,
  on: {
    begin: [
      [0, 'show', 'europe', 1.1],
      [0, 'view', 'europe.sun'],
      [.9, 'move', 'europe_edge', 4.2, 0],
      [1, 'move', 'europe_sun', 4.8, .84],
      [1.1, 'hide', 'airway', .6],
    ],
    up: [
      [-.2, 'view', 'europe.sun'],
      [.2, 'sound', 'whoosh', 'europe.core', { dur: 4, gain: .4 }],
    ],
    report: [
      [-2.2, 'view', 'europe.europe'],
      [1, 'move', 'europe_smoke', 4, 1],
      [1, 'sound', 'grow', 'europe.core', { dur: 4, gain: .5 }],
      [6.2, 'view', 'europe.breath', { ease: 'spin' }],
    ],
    italy: [
      [-.8, 'move', 'europe_sun', 6, 1],
      [.4, 'move', 'europe_smoke', 2.4, 0],
      [.6, 'move', 'europe_italy', 2.6, 1],
      [1.8, 'view', 'europe.italy'],
      [3.4, 'move', 'europe_endrin', 1.8, 1],
      [3.6, 'sound', 'bubble', 'europe.endrin', { gain: .6 }],
      [8, 'move', 'europe_near', 2.8, 1],
      [8.7, 'sound', 'step', 'europe.endrin', { gain: .6 }],
      [10.2, 'sound', 'pick', 'europe.illness', { gain: .6 }],
    ],
    proof: [
      [-.1, 'view', 'europe.italy2', { ease: 'spin' }],
      [.6, 'move', 'europe_near', 1.4, 0],
      [1.2, 'move', 'europe_endrin', 1.4, 0],
      [1.6, 'move', 'europe_italy', 2.4, 0],
      [2, 'move', 'europe_all', 5, 1],
      [2.2, 'sound', 'rise', 'europe.core', { dur: 4, gain: .5 }],
      [4.4, 'view', 'europe.low'],
    ],
    most: [
      [2.4, 'label', 'europe.top', 6, '{lbl.europe.gold}', 'amb'],
    ],
    end: [
      [-5.6, 'move', 'europe_all', 2.4, 0],
      [-5.4, 'view', 'europe.low2', { ease: 'spin' }],
      [-5.3, 'move', 'europe_edge', 3.4, 1],
      [-1.9, 'view', 'europe.sun'],
      [-1.7, 'move', 'europe_go', 1.7, 1],
      [-1.7, 'sound', 'whoosh', 'europe.core', { dur: 1.8, gain: .25 }],
    ],
  },
};
