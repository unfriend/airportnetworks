// NETK for the Node tools: the very text of the parts in tools/engine/e1_head.js (tools/engine/parts.mjs), NETG (the graph
// maths, which NETK is built on) and NETK, run as a function, so a tool and a story's page use the same code
// (tools/nets/SPEC.md).
//   import { NETK } from './netk.mjs';   (NETG, the graph maths alone, too; NETK_TEXT: both parts' text, NETG first)
import { parts } from '../engine/parts.mjs';
export const NETK_TEXT = parts('e1_head').get('NETG') + '\n' + parts('e1_head').get('NETK');
export const { NETG, NETK } = new Function(NETK_TEXT + '\nreturn { NETG, NETK };')();
