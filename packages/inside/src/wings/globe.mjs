// The living Earth of the airports in 3D (packages/airports3d) with its small life, its airports and routes by the network switch, and Vienna's own flights over the region below it. It comes as a whole
// (SPEC 9.3): what is taken and what is changed: outer.mjs; what drives it: globe.js, routes.js; the way there: outside.js.
import { globeProgram } from './outer.mjs';
import { pick, names } from '../../../../tools/engine/slim.mjs';
export default {
  place: 'globe', giver: 'airports3d', light: 'own', gives: 'LIVING', data: ['ports', 'relief'],
  allow: ['x', 'g', 'r', 'p', 'require'],
  widths: { flights: { lw: [6.15, 6.05, 4.65, 4.3], net: true }, world: { lw: [9, 8.9, 5.9, 5.84] } },
  program: ({ slim }) => globeProgram(slim, Object.assign(pick, { names })),
};
