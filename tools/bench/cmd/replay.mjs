// Replay (tools/bench/SPEC.md 24.5): a note's snapshot (the story, its state and where the head was) reproduced by the bench.
import { table, stepOut, cell, r2 } from './lib.mjs';

const NOTE = /^\d{8}-\d{6}-[a-z0-9]{4}$/;
export function replayJob(note, O) {
  return { v: 1, label: ('replay ' + note).slice(0, 80), steps: [{ cmd: 'replay', note, ...(O['no-measure'] ? { measure: false } : {}) }], adb: true, limit: 600, ttl: 3600 };
}
export const noteOk = id => NOTE.test(id);
// the record as Markdown: { md, same } (same: the state after apply equals the snapshot's; null: no replay out)
export function replayMd(r) {
  const st = stepOut(r, 'replay'), o = st && st.out;
  if (!o || !o.story) return { md: `No replay out in job ${r.id || ''}: ${r.state || ''}${st && st.err ? ' (' + st.err + ')' : r.why ? ' (' + r.why + ')' : ''}\n`, same: null };
  const L = [`# Replay of note ${cell(o.note)}: ${cell(o.story)}`, ''];
  L.push(`- Story ${cell(o.story)}, fingerprint ${String(o.fp || '-').slice(0, 8)}: ${o.fpSame === false ? 'NOT the one recorded (the story changed since)' : 'same as recorded'}.`);
  L.push(`- ${cell(o.mode)}${o.chapter !== undefined && o.chapter !== null ? ', chapter ' + (o.chapter + 1) : ''}${o.t !== undefined ? ', t ' + cell(o.t) + ' s' : ''}.`);
  L.push(`- State: ${o.same ? 'same state' : 'DIFFERS in ' + ((o.diff || []).map(cell).join(', ') || 'its keys')}.`);
  if (o.err) L.push(`- The head is ${cell(r2(o.err.mm))} mm and ${cell(r2(o.err.deg))} degrees from where it was.`);
  const g = o.seg;
  if (g && g.n !== undefined) L.push('', table(['frames', 'mean ms', 'p95 ms', 'longest ms', 'missed', 'calls', 'tris k', 'script ms'], [[g.n, g.mean, g.p95, g.max, g.miss, g.calls, g.tri != null ? Math.round(g.tri / 1000) : null, g.js]]));
  const p = o.pic && (o.pic.n || o.pic);
  if (p || (r.pics && r.pics.length)) L.push('', `Picture: node tools/bench/bench.mjs pic ${r.id || '<id>'}${typeof p === 'number' ? ' ' + p : ''}`);
  L.push('', '(Not reproduced: the movement before Record, the hands, passthrough and occlusion\'s depth, sound, anything random in a story.)');
  return { md: L.join('\n') + '\n', same: !!o.same };
}
