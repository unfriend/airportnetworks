// CELLK for the Node tools and a cell story's own test (S1, 9 December 2026): the very text of the part CELLK
// (tools/engine/e1_head.js, tools/engine/parts.mjs) run here, so a test reads a story's proteins, places them and makes its
// cell as the story does (tools/engine/SPEC.md, "The cell (S1)").
//   import { CELLK } from '<the app>/tools/engine/cellk.mjs';
//   const C = CELLK.model(), P = CELLK.parse(YOURKEY_DATA.proteins), L = CELLK.layout(C, P, { per: 6 });
import { parts } from './parts.mjs';
export const CELLK = new Function(parts('e1_head').get('CELLK') + '\nreturn CELLK;')();
