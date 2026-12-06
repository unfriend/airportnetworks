// NETK for the Node tools: the very text of the part in tools/engine/e1_head.js (tools/engine/parts.mjs), run as a
// function, so a tool and a story's page use the same code (tools/nets/SPEC.md).
//   import { NETK } from './netk.mjs';
import { parts } from '../engine/parts.mjs';
export const NETK_TEXT = parts('e1_head').get('NETK');
export const NETK = new Function(NETK_TEXT + '\nreturn NETK;')();
