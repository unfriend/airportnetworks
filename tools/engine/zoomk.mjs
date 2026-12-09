// ZOOMK for the Node tools and a zoom story's own test (S4, 9 December 2026): the very text of the part ZOOMK
// (tools/engine/e1_head.js, tools/engine/parts.mjs) run here, so a test checks a story's levels (their chain, weights,
// frames and pace) as the story works them out (tools/engine/SPEC.md, "The zoom across scales (S4)").
//   import { ZOOMK } from '<the app>/tools/engine/zoomk.mjs';
//   const F = ZOOMK.chain(levels); F.err (what is wrong); ZOOMK.weights(Z, false, F); ZOOMK.frames(Z, F)
import { parts } from './parts.mjs';
export const { ZOOMK } = new Function(parts('e1_head').get('ZOOMK') + '\nreturn { ZOOMK };')();
