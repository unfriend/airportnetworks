// The person's parts made side by side: four of them at a time, each in a thread of its own (person.mjs asks). A part comes back
// already thinned to about twice what it will have in the finest level.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import * as F from '../../../../tools/forms/kit.mjs';
import { makeHead, makeGlasses, makeBrows, makeArm, makeLeg } from './person-parts.mjs';
import { thin } from './person-make.mjs';
import { makeHair } from './person-hair.mjs';
import { MK } from './person-cloth.mjs';
import { makeTee, makeShorts, hips } from './person-wear.mjs';

const C = MK(F, hips), MAKE = {
  head: () => makeHead(F), hair: () => { const h = makeHair(F); return F.merge([h.shell, h.locks]); }, brows: () => makeBrows(), glasses: () => makeGlasses(F),
  armR: () => makeArm(F, 'right'), armL: () => makeArm(F, 'left'), legR: () => makeLeg(F, 'right'), legL: () => makeLeg(F, 'left'), shirt: () => makeTee(F), shorts: () => makeShorts(F), ...C,
  // the others' shapes, coarse, for the light alone
  armR0: () => makeArm(F, 'right', 5), armL0: () => makeArm(F, 'left', 5), legR0: () => makeLeg(F, 'right', 6, 2.6), legL0: () => makeLeg(F, 'left', 6, 2.6), shirt0: () => makeTee(F, 11), shorts0: () => makeShorts(F, 12), head0: () => makeHead(F, 3.2), hair0: () => makeHair(F, { cols: 100, rows: 8, loose: false }).shell,
};
const plain = m => { const o = {}; for (const k in m) if (ArrayBuffer.isView(m[k])) o[k] = m[k]; return o; };
export function parts(list, jobs = 4) {
  const out = {}, todo = Object.entries(list); let next = 0;
  const one = async () => { while (next < todo.length) { const [name, tris] = todo[next++]; out[name] = await new Promise((yes, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { name, tris }, resourceLimits: { maxOldGenerationSizeMb: 3000 } }); w.on('message', yes); w.on('error', no); }); } };
  return Promise.all(Array.from({ length: jobs }, one)).then(() => out);
}
if (!isMainThread && workerData && workerData.name) { const m = MAKE[workerData.name](), o = plain(workerData.tris ? thin(m, workerData.tris) : m); parentPort.postMessage(o); }
