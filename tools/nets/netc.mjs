// The conversion's shared maths for the Node tools: the very text of tools/studio/engine/netconv.js (the module the studio
// pastes for its Upload pane: the layout, the page drawing, the encoder's call, the bundles, the ZIP reader, inspect and
// convert) run as a function, with NETK (netk.mjs) and Node's zlib for a ZIP's entries, so a tool and the studio's page
// convert with the same code (tools/nets/SPEC.md, "The conversion (slice N3)").
//   import { NETC } from './netc.mjs';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { NETK } from './netk.mjs';
export const NETC_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'studio', 'engine', 'netconv.js');
export const NETC_TEXT = fs.readFileSync(NETC_FILE, 'utf8');
export const makeNETC = new Function(NETC_TEXT + '\nreturn makeNETC;')();
export const NETC = makeNETC(NETK, { inflate: (b, size) => new Uint8Array(zlib.inflateRawSync(b, size ? { maxOutputLength: Math.max(1, size) } : {})) });
