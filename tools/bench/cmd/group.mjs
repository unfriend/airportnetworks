// Several headsets in one bench room together (L4, tools/bench/SPEC.md 37): a plan with a group cut into one job a headset,
// the first headset the one that acts, posted at once (POST /api/bench/groups) for the relay to tie; and the group's report:
// one table a sync point (a row a headset) and the frame time each measured while together. Node 22, no packages.
import { MAX_JOB, GROUP_MIN, GROUP_MAX, parseGroup } from '../../../relay/bench.mjs';
import { cell, clean, table, r2 } from './lib.mjs';

export { GROUP_MIN, GROUP_MAX };
const ROLE = k => (k === 0 ? 'act' : 'see');
// the group's body for a plan with "group": { min, max } and the headsets given (each { id, name }, the first acts): a step
// with "who": "act" or "see" goes to that role alone (the field taken out), every other step to each member. { body } or { error }
export function groupBody(plan, heads) {
  const g = plan.group && typeof plan.group === 'object' ? plan.group : {}, min = Math.max(GROUP_MIN, +g.min || GROUP_MIN), max = Math.min(GROUP_MAX, +g.max || GROUP_MAX);
  if (heads.length < min || heads.length > max) return { error: `this plan takes ${min} to ${max} headsets, ${heads.length} given` };
  if (new Set(heads.map(h => h.id)).size !== heads.length) return { error: 'a headset is named twice' };
  for (const [i, s] of (plan.steps || []).entries()) if (s && s.who !== undefined && s.who !== 'act' && s.who !== 'see') return { error: `steps[${i}].who: act or see (or none: every member)` };
  const base = Object.assign({}, plan);
  for (const k of ['group', 'page', 'steps', 'hs', 'label']) delete base[k];
  const label = String(plan.label || 'together').slice(0, 60);
  const members = heads.map((h, k) => {
    const steps = (plan.steps || []).filter(s => s && (s.who === undefined || s.who === ROLE(k))).map(s => { const c = Object.assign({}, s); delete c.who; return c; });
    return { role: ROLE(k), name: h.name || '', job: Object.assign({}, base, { label: `${label} (${h.name || h.id}, ${k ? 'sees' : 'acts'})`.slice(0, 80), hs: h.id, steps }) };
  });
  return { body: { v: 1, label: String(plan.label || 'together').slice(0, 80), members } };
}
// what the relay would answer the group's body: '' (taken) or its words (relay/bench.mjs parseGroup on the very JSON sent)
export function groupRefusal(body) {
  const text = JSON.stringify(body);
  for (const [k, m] of (body.members || []).entries()) { const n = Buffer.byteLength(JSON.stringify(m.job)); if (n > MAX_JOB) return `members[${k}]: a job is at most ${MAX_JOB >> 10} KB (this one is ${Math.ceil(n / 1024)} KB)`; }
  return parseGroup(JSON.parse(text)).error || '';
}
// (L4's fix, SPEC 37.8) the scenes a plan's group picks open for the studio's circle: a circle in a room reads only the relay's
// own scenes (never an example), so run asks the relay's listing before posting
export const pickScenes = plan => [...new Set((plan.steps || []).filter(s => s && s.cmd === 'group' && s.do === 'pick' && s.story === 'studio' && s.scene).map(s => String(s.scene)))];
// what run says before posting when the relay's listing (call's soft answer to /api/scenes) lacks one of them: '' when it has
// them all (the studio part is soft: the rest of the plan runs, so a note, not a refusal)
export function sceneNote(want, a) {
  if (!want.length) return '';
  const have = a && a.status === 200 && a.j && Array.isArray(a.j.scenes) ? new Set(a.j.scenes.map(x => String((x && x.name) || x))) : null;
  const gone = have ? want.filter(n => !have.has(n)) : want;
  if (!gone.length) return '';
  return `Note: ${have ? 'the relay has no scene ' + gone.map(n => JSON.stringify(n)).join(', ') : 'the relay lists no scenes (it answered ' + ((a && a.status) || 'nothing') + ' for its listing)'}: the plan's studio part (soft) will fail at its room wait, saying so; the rest of the plan runs.`;
}
// a group step's figures in show's step table
export function groupLine(o) {
  if (!o) return '';
  const who = (o.members || []).map(m => `${clean(m.name || m.hs)} ${m.role}${m.missing ? ' MISSING (' + clean(m.state) + ')' : m.ms != null ? ' +' + m.ms + ' ms' : ''}`).join(', ');
  if (o.do === 'room') return `the group's room: ${cell(o.n)} members met in ${cell(o.wait)} ms (this one waited ${cell(o.ms)} ms)${who ? '; ' + who : ''}`;
  if (o.do === 'sync') {
    const L = o.look;
    return `sync ${clean(o.name)}: ${cell(o.n)} met in ${cell(o.wait)} ms, this one +${cell(o.at)} ms, waited ${cell(o.ms)} ms` + (L ? `; ${cell(L.story)} ${cell(L.mode)} t ${cell(L.t)}${L.playing ? ' playing' : ''}, circle ${cell(L.st)}, lists ${(L.members || []).length}, hears ${(L.heard || []).length}, drew ${cell(L.shown)}, state ${cell(L.state && L.state.fp)}` + (L.item ? `, item ${clean(L.item.id)} ${cell(L.item.fp)}` : '') : '') +
      (o.checks ? '; ' + Object.entries(o.checks).map(([k, v]) => k + (v ? ' ok' : ' NO')).join(', ') : '') + (o.diff && o.diff.length ? '; DIFFERS: ' + o.diff.map(clean).join('; ') : '');
  }
  if (o.do === 'same') return o.off ? 'Everyone into one story released' : `Everyone into one story: ${cell(o.story)} at circle ${cell(o.st)}`;
  if (o.do === 'pick') return `picked ${cell(o.story)}${o.scene ? ' (scene ' + clean(o.scene) + ')' : ''} at circle ${cell(o.st)}`;
  return '';
}
const nm = r => (r.group && r.group.name) || r.hs || '?';
const stepsOf = r => (r.result && r.result.steps) || [];
// the refresh rate a job ran at (L4's fix, 9 December 2026): its report step's (every step runs after the plan's with has
// borrowed its settings, bench.js's borrows before step 1; hz 120 in every plan), else its measured stretches' (the most
// common), else the report the page made before the
// job borrowed them (result.report: q3x's own settings, 90 Hz with the automatic quality on, had idled at 72 Hz, and the
// report's device column said 72 Hz beside stretches measured at 8.34 ms)
export function jobHz(r) {
  const S = stepsOf(r), rep = S.find(x => x && x.cmd === 'report' && x.ok && x.out && +x.out.hz > 0);
  if (rep) return +rep.out.hz;
  const n = new Map();
  for (const x of S) if (x && x.cmd === 'measure' && x.out && +x.out.hz > 0) n.set(+x.out.hz, (n.get(+x.out.hz) || 0) + 1);
  if (n.size) return [...n].sort((a, b) => b[1] - a[1])[0][0];
  const R = (r.result && r.result.report) || {};
  return +R.hz > 0 ? +R.hz : null;
}
// the group's report: its members, a table a sync point (a row a headset: when it came, what it saw, its checks), the frame
// time each headset measured while together (each measure step by its name), and how each member's job ended
export function groupMd(view, recs) {
  const L = [`# Bench group ${view.id}: ${clean(view.label || '')}`, ''];
  const byK = [...recs].sort((a, b) => a.group.k - b.group.k);
  L.push(`- Members: ${byK.map(r => `${nm(r)} (${r.hs}, ${r.group.role === 'act' ? 'acts' : 'sees'}, job ${r.id}: ${r.lost ? 'lost' : r.state}${r.why && r.why !== r.state ? ' - ' + clean(r.why).slice(0, 120) : ''})`).join('; ')}`);
  // (a member's device and the rate it ran at in the job; hz: a measured stretch's own rate, for its row)
  const dev = (r, hz) => { const R = (r.result && r.result.report) || {}, h = +hz > 0 ? +hz : jobHz(r); return [R.model || R.device, h ? h + ' Hz' : ''].filter(Boolean).map(clean).join(', '); };
  const before = r => { const R = (r.result && r.result.report) || {}, h = jobHz(r); return +R.hz > 0 && h && +R.hz !== h ? ` (${clean(R.hz)} Hz before the job borrowed its settings)` : ''; };
  L.push(`- Devices: ${byK.map(r => `${nm(r)}: ${dev(r) ? dev(r) + before(r) : 'no report'}`).join('; ')}`);
  if (view.broken) L.push(`- **The group broke: ${clean(view.broken)}**`);
  // the sync points in the actor's order (every member holds the same ones), each a table
  const act = byK.find(r => r.group.role === 'act') || byK[0];
  const names = (act.steps || []).filter(s => s && s.cmd === 'group' && s.do === 'sync').map(s => s.name);
  const room = byK.map(r => { const i = (r.steps || []).findIndex(s => s && s.cmd === 'group' && s.do === 'room'); return [r, stepsOf(r).find(x => x && x.i === i)]; });
  L.push('', '## The group\'s room', '', table(['headset', 'role', 'ok', 'waited ms', 'all met ms', 'error'], room.map(([r, s]) => [nm(r), r.group.role, s ? (s.ok ? 'yes' : 'NO') : 'not reached', s && s.out ? s.out.ms : null, s && s.out ? s.out.wait : null, s ? s.err : ''])));
  for (const name of names) {
    const rows = byK.map(r => {
      const i = (r.steps || []).findIndex(s => s && s.cmd === 'group' && s.do === 'sync' && s.name === name), s = stepsOf(r).find(x => x && x.i === i), o = (s && s.out) || {}, Lk = o.look || null;
      if (!s) return [nm(r), r.group.role, 'not reached', null, null, null, null, null, null, null, null, null, null, null, null, ''];
      return [nm(r), r.group.role, s.ok ? 'yes' : 'NO', o.at, o.ms, Lk ? Lk.story : null, Lk ? Lk.mode : null, Lk ? Lk.t : null, Lk ? (Lk.playing ? 'yes' : 'no') : null, Lk ? Lk.st : null,
        Lk ? `${(Lk.members || []).length}/${(Lk.heard || []).length}/${cell(Lk.shown)}` : null, Lk && Lk.state ? Lk.state.fp : null, Lk && Lk.item ? `${Lk.item.id} ${Lk.item.fp || '-'}` : null,
        o.checks ? Object.entries(o.checks).map(([k, v]) => k + (v ? '' : ' NO')).join(', ') : null, hands(o.hands), (o.diff && o.diff.length ? o.diff.join('; ') : s.err || '')];
    });
    L.push('', `## Sync point ${clean(name)}`, '', table(['headset', 'role', 'ok', 'came ms', 'waited ms', 'story', 'mode', 't', 'playing', 'circle', 'lists/hears/drew', 'state', 'item', 'checks', 'hands sent', 'differs or error'], rows));
  }
  // the frame time while together: each measure step of each member, by its name
  const ms = [];
  for (const r of byK) for (const s of stepsOf(r)) if (s && s.cmd === 'measure' && s.out && s.out.n !== undefined) ms.push([((r.steps || [])[s.i] || {}).name || s.out.key || 'measure', nm(r), r.group.role, dev(r, s.out.hz), s.out.n, s.out.mean, s.out.p95, s.out.max, s.out.miss, s.out.dur ? r2(s.out.miss / s.out.dur) : null, s.out.calls, s.out.tri != null ? Math.round(s.out.tri / 1000) : null, s.out.js]);
  ms.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  if (ms.length) L.push('', '## Frame time while together', '', table(['stretch', 'headset', 'role', 'device', 'frames', 'mean', 'p95', 'worst', 'missed', 'missed/s', 'calls', 'tris k', 'js'], ms));
  L.push('', '(came: ms after the first member reached the sync point, at the relay; waited: this member\'s own wait there. lists/hears/drew: the other members its room lists, those it heard a head from in the last 2 s, the people it drew. state: collab.state()\'s fingerprint, ts and h left out; item: the studio item the actor moved, its record\'s fingerprint. hands sent: v330\'s hand line since the last look (pn presences, rate a second, worn). A Quest 2\'s frame times are noted, not judged: the app is made for the Quest 3.)');
  L.push('', `Each member's own steps: ${byK.map(r => 'node tools/bench/bench.mjs show ' + r.id).join('; ')}`);
  return L.join('\n') + '\n';
}
const hands = H => (H && H.sent ? `pn ${cell(H.sent.pn)}, ${cell(H.sent.rate)}/s${H.sent.worn ? ', worn' : ''}` : '-');
// one line for a member's own show: its group
export function groupOf(r) {
  const g = r && r.group;
  return g ? `- Group: ${g.id}, member ${g.k + 1} of ${g.n}, ${g.role === 'act' ? 'acts' : 'sees'}${g.name ? ' (' + clean(g.name) + ')' : ''}: node tools/bench/bench.mjs show ${g.id}` : '';
}
