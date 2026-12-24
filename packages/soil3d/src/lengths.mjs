// How long the voice takes over each line: speaks the lines src/score.mjs holds (tools/voice/kokoro.py, cached outside the repository) and writes src/lengths.json,
// { words: seconds }, which score.mjs lays the story out by. Run it after a changed line, then score.mjs, build.mjs and tools/voice/narrate.mjs soil3d.
//   VOICE_PYTHON=~/kokoro/venv/bin/python KOKORO_DIR=~/kokoro node packages/soil3d/src/lengths.mjs
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..'), src = fs.readFileSync(path.join(here, 'score.mjs'), 'utf8');
const a = src.indexOf('export const LINES = ['), b = src.indexOf('\n];', a), LINES = new Function('return ' + src.slice(a + 21, b + 2))(), words = LINES.map(l => l[2]).filter(Boolean);
const r = spawnSync(process.env.VOICE_PYTHON || 'python3', [path.join(root, 'tools', 'voice', 'kokoro.py'), 'render', '--voice', 'af_heart', '--speed', '1', '--lang', 'en-us'], { input: JSON.stringify(words), encoding: 'utf8', maxBuffer: 1 << 26 });
if (r.status !== 0) { console.log(r.stderr || r.error); process.exit(1); }
const out = {}; for (const o of JSON.parse(r.stdout)) out[o.text] = Math.round(o.dur * 100) / 100;
fs.writeFileSync(path.join(here, 'lengths.json'), JSON.stringify(out, null, 1) + '\n'); console.log(`${words.length} lines, ${Object.values(out).reduce((x, y) => x + y, 0).toFixed(1)} s of voice`);
