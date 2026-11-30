// The test list (tools/bench/SPEC.md 28.3): the release's test lines (whatsnew.json's test) and, under each, the notes the
// headsets sent for a failed line (a note tagged check: { version, id }). A line's id is its index from 0 and the first six
// hex digits of its fingerprint (HOST.fingerprint of the line's text): 2-a1b2c3, so a reworded line is a new line.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { call, die, clean, fingerprint, ROOT } from './lib.mjs';

export const lineId = (text, i) => i + '-' + fingerprint(String(text)).slice(0, 6);
// the release's lines: the checkout's whatsnew.json, or whatsnew/<version>.json for an earlier one
export function linesOf(version, root = ROOT) {
  let w = null;
  try { w = JSON.parse(readFileSync(join(root, 'whatsnew.json'), 'utf8')); } catch (e) { /* none */ }
  if (version && (!w || w.version !== version)) {
    const f = join(root, 'whatsnew', version + '.json');
    if (!existsSync(f)) die(`No test lines for ${version}: neither whatsnew.json nor whatsnew/${version}.json names it.`);
    try { w = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { die(f + ' is not JSON'); }
  }
  if (!w || !Array.isArray(w.test)) die('whatsnew.json has no test lines.');
  return { version: w.version, lines: w.test.map((t, i) => ({ i, id: lineId(t, i), text: String(t) })) };
}
export async function checksCmd(O) {
  if (O.version !== undefined && !/^networks-v\d{1,5}$/.test(O.version)) die('Usage: --version networks-vN');
  const { version, lines } = linesOf(O.version);
  const j = await call('/api/notes');
  const notes = ((j && j.notes) || []).filter(n => n && n.check && n.check.version === version);
  const by = {};
  for (const n of notes) (by[n.check.id] = by[n.check.id] || []).push(n);
  if (O.json) { console.log(JSON.stringify({ version, lines: lines.map(l => ({ ...l, notes: (by[l.id] || []).map(n => ({ id: n.id, device: clean(n.device || ''), at: n.at, transcript: n.transcript === null ? null : clean(n.transcript || '') })) })) }, null, 1)); return 0; }
  const L = [`# The test list of ${version}`, ''];
  for (const l of lines) {
    const t = clean(l.text);
    L.push(`${l.i + 1}. ${t.length > 60 ? t.slice(0, 59) + '…' : t} (${l.id})`);
    for (const n of (by[l.id] || []).sort((a, b) => (a.id < b.id ? -1 : 1))) {
      L.push(`   - FAILED: note ${clean(n.id)}, ${clean(n.device || 'a device')}, ${new Date(n.at || 0).toISOString().slice(0, 16).replace('T', ' ')} UTC` + (n.transcript ? `: "${clean(n.transcript)}"` : ' (no transcript yet: node tools/notes/notes.mjs transcribe ' + clean(n.id) + ')'));
    }
  }
  const odd = notes.filter(n => !lines.some(l => l.id === n.check.id));
  if (odd.length) L.push('', `Notes tagged with a line no longer in the list (reworded?): ${odd.map(n => clean(n.id) + ' (' + clean(n.check.id) + ')').join(', ')}.`);
  L.push('', `(Passes and skips stay on the headset; a fail is a note. ${notes.length} note${notes.length === 1 ? '' : 's'} for this release.)`);
  console.log(L.join('\n'));
  return 0;
}
