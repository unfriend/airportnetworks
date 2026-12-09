// netGen for the Node tools and a network story's own test (F8, 9 December 2026): the very text of the part netGen
// (tools/engine/e1_head.js, tools/engine/parts.mjs) run with NETK (./netk.mjs), as tools/nets/test.mjs runs it, so a test
// makes the very network a story makes from its recipe (tools/nets/SPEC.md, "netGen"), and counts its links as the story
// counts them (tools/engine/e2_scene.js, netPrep and netPrepRead: NET.deg and NET.hub).
//   import { netGen, made } from '<the app>/tools/nets/netgen.mjs';
//   const M = made(YOURKEY_DATA.gen);   // { n, m, deg, hub, P }
import { parts } from '../engine/parts.mjs';
import { NETK } from './netk.mjs';
export const netGen = new Function('NETK', parts('e1_head').get('netGen') + '\nreturn netGen;')(NETK);
// the network made from a recipe (netGen's options, a story's NET.gen), packed and read as a story's netPrep packs and its
// viewer reads it: { n (nodes), m (links), deg (Uint32Array: each node's links, in the pack's order: NET.deg), hub (the node
// with the most links, the first such: NET.hub), P (the pack read, NETK.load's) }
export function made(gen) {
  const P = NETK.load(netGen.pack(gen || {}));
  const deg = new Uint32Array(P.n);
  for (let e = 0; e < 2 * P.m; e++) deg[P.e[e]]++;
  let hub = 0;
  for (let i = 1; i < P.n; i++) if (deg[i] > deg[hub]) hub = i;
  return { n: P.n, m: P.m, deg, hub, P };
}
