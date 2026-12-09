// BODYK and ORGANK for the Node tools and a body story's own test (S3, 9 December 2026): the very text of the parts BODYK
// and ORGANK (tools/engine/e1_head.js, tools/engine/parts.mjs) run here, so a test reads a story's organs and builds their
// models as the story does (tools/engine/SPEC.md, "The body (S3)").
//   import { BODYK, ORGANK } from '<the app>/tools/engine/bodyk.mjs';
//   const L = BODYK.parse(YOURKEY_DATA.organs), g = ORGANK.geo(L[0].model), b = BODYK.blobs(g.pos);
import { parts } from './parts.mjs';
const P = parts('e1_head');
export const { BODYK, ORGANK } = new Function(P.get('BODYK') + '\n' + P.get('ORGANK') + '\nreturn { BODYK, ORGANK };')();
