// Vienna from 2,000 km up to the meadow round the hall: the Earth, the region, the city and the park of All the way in 3 (packages/dive3), with that story's own light, one summer evening. A giver like this
// comes as a whole (SPEC 9.3): what is taken and what is changed: outer.mjs; what drives it: vienna.js; the town's own network over it: lines.js, citynet.js; the way there: outside.js.
import { viennaProgram } from './outer.mjs';
import { pick, names } from '../../../../tools/engine/slim.mjs';
export default {
  place: 'vienna', giver: 'dive3', light: 'own', gives: 'VIENNA', data: ['places', 'earth', 'city', 'park'],
  allow: ['x', 'g', 'r', 'p', 'require'],
  // where each level is wanted, lw: [there from, whole, whole till, gone]
  widths: { globe: { lw: [6.0, 5.95, 3.1, 3.0] }, region: { lw: [6.0, 5.95, 1.4, 1.3] }, city: { lw: [4.85, 4.8, .5, .4] }, park: { lw: [4.85, 4.8, .35, .3] }, lines: { lw: [4.84, 4.79, 3.05, 3.0], net: true, after: 'city' } },
  program: ({ slim }) => viennaProgram(slim, Object.assign(pick, { names })),
};
