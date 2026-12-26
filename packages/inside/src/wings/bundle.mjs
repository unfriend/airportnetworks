// The two outer wings as the story's build writes them (src/wings.mjs), the kit they are handed and the way there, in one file: for the driver page (outside.html) and its pictures (shoot.mjs).
//   node packages/inside/src/wings/bundle.mjs [<folder>]     -> <folder>/outside-wings.txt (packages/inside/src/shots, git-ignored) (a script, but named .txt: the checks read every .js of a story's folder as its source)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wingsOf } from '../wings.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..', '..'), read = f => fs.readFileSync(f, 'utf8');
export async function bundle(out = path.join(here, '..', 'shots')) {
  fs.mkdirSync(out, { recursive: true }); const W = await wingsOf({ here: path.join(here, '..'), root, only: ['vienna', 'globe'] }), f = path.join(out, 'outside-wings.txt');
  fs.writeFileSync(f, `// written by packages/inside/src/wings/bundle.mjs for its driver page: never committed\n${read(path.join(root, 'tools', 'engine', 'kit.js'))}\n${read(path.join(here, 'outside.js'))}\n${[...W.files.values()].join('\n')}`); return f;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const f = await bundle(process.argv[2] ? path.resolve(process.argv[2]) : undefined); console.log(`wrote ${f} (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`); }
