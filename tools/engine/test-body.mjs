// The body parts' test (S3, 9 December 2026; tools/engine/SPEC.md, "The body (S3)"): e1_head.js's BODYK and ORGANK
// (@body-data), e2_scene.js's bodyCloud, bodyPrep and bodySet (@body) and e4_explore.js's Body tab parts (@body-pane), in
// Node, the parts' text as the builds and engine.js paste it (parts.mjs), three.js and the kit as the stories have them:
// - the groups and tools/engine/bodyk.mjs (the same text in Node);
// - the figure: bodyCloud makes lbi's scan again to the last bit (packages/lbi/src/sets/body.js run here: its points,
//   intensities, uptake windows, blood transients, sizes and responses, byte for byte), at once or a slice at a time;
// - the models: ORGANK builds micro's thirty models again to the last bit (packages/micro/src/sets/organs.js's ORGAN3D: each
//   model and its lighter copy, byte for byte);
// - the organs: BODYK's table (every model ORGANK's, every system known, every organ inside lbi's figure: a point of the
//   scan near its middle and its mirror's), BODYK.parse reads the template's lines and refuses, naming the line, a line of
//   the wrong form, an empty field, a key it does not know, a key twice, no organs; BODYK.blobs (the same spheres each time,
//   each reaching most of its model);
// - the set: bodySet's params (the nine, with their rest values), update(S, t) seekable (the same params and time give the
//   same uniforms, places and anchors whatever came before), a pair's second copy its first's mirror image, one system
//   alone (the others ghosts), an organ selected and brought out (its copy drawn alone at the spot, its size focusR), the
//   pick (a ray through an organ meets it, the nearest first; none through empty space), its views, controls, keepClear (the
//   slots' meshes not sampled), explore(), bodyPrep without the scan;
// - the counts (tools/packages/DRAWING.md): the scan's points, the organs' triangles and draws for the template's organs;
// - the review's fixes: every pair's first copy on the person's left (a right model, the kidney, mirrored there, each hilum
//   towards the middle), the figure's anchors kept beside the organs' (aorta; organ:<key>), no ghost draw while no organ is
//   a ghost, a system without the story's organs and an organ past its list read as none by the set and the tab;
// - the Body tab's parts: bodyOk and bodyRows;
// - the template's data (tools/packages/template-body/sets/data.js): its facts are its organs'.
// usage: node tools/engine/test-body.mjs   (exits 1 on a failure)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const J = x => JSON.stringify(x);
const throws = (f, re, m) => { try { f(); ok(false, m, 'no throw'); } catch (e) { ok(re.test(e.message), m, e.message); } };
const bytes = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const same = (a, b) => !!a && !!b && a.constructor === b.constructor && a.length === b.length && bytes(a).equals(bytes(b));

// ---- the parts, as a story takes them: the groups' names in their order (@body-data, @body, @body-pane)
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const N1 = names('body-data', 'e1_head'), N2 = names('body', 'e2_scene'), N4 = names('body-pane', 'e4_explore');
ok(J(N1) === J(['BODYK', 'ORGANK']) && J(N2) === J(['bodyCloud', 'bodyPrep', 'bodySet'])
  && J(N4) === J(['bodyOk', 'bodyOf', 'bodyPress', 'bodyRows', 'bodySig', 'pickWith~5', 'pickPos~5', 'pickText~5', 'choosePick~5']),
'the groups: @body-data is BODYK and ORGANK; @body bodyCloud, bodyPrep and bodySet; @body-pane the tab, the pick\'s memo key and its four picks', J([N1, N2, N4]));
const text = take('e1_head', N1) + '\n' + take('e2_scene', N2) + '\n' + take('e4_explore', ['bodyOk']);
const X = new Function('THREE', 'K', text + '\nreturn { BODYK, ORGANK, bodyCloud, bodyPrep, bodySet, bodyOk };')(THREE, K);
const { BODYK, ORGANK } = X;
const NODE = await import('./bodyk.mjs');
ok(NODE.BODYK.parse.toString() === BODYK.parse.toString() && J(NODE.BODYK.ORGANS) === J(BODYK.ORGANS) && same(NODE.ORGANK.geo('heart').pos, ORGANK.geo('heart').pos),
  'tools/engine/bodyk.mjs runs the same text in Node');

// ---- the figure: lbi's scan again, to the last bit
const lbiSrc = fs.readFileSync(path.join(ROOT, 'packages', 'lbi', 'src', 'sets', 'body.js'), 'utf8');
const lbi = new Function('THREE', 'K', 'const SETS = {};\n' + lbiSrc + '\nreturn SETS.body(K);')(THREE, K);
let lscan = null;
lbi.group.traverse(o => { if (o.isPoints && o.geometry.attributes.aK) lscan = o.geometry.attributes; });
const C = (() => { const g = X.bodyCloud(K); for (;;) { const r = g.next(); if (r.done) return r.value; } })();
const pairs = [['pos', 'position'], ['aI', 'aI'], ['aU', 'aU'], ['aB', 'aB'], ['aSz', 'aSz'], ['aK', 'aK']];
ok(!!lscan && C.n === lscan.position.count && pairs.every(([a, b]) => same(C[a], lscan[b].array)),
  `bodyCloud makes lbi's scan again to the last bit (${C.n} points: places, intensities, windows, transients, sizes, responses)`, lscan ? `${C.n} against ${lscan.position.count}` : 'no scan in lbi');
let yields = 0;
const g2 = X.bodyCloud(K);
let C2 = null;
for (;;) { const r = g2.next(); if (r.done) { C2 = r.value; break; } yields++; }
ok(yields > 40 && pairs.every(([a]) => same(C[a], C2[a])), `the figure made a slice at a time (${yields} yields) is the same figure`, yields);

// ---- the models: micro's thirty again, to the last bit
const microSrc = fs.readFileSync(path.join(ROOT, 'packages', 'micro', 'src', 'sets', 'organs.js'), 'utf8').split('\n// the harness')[0];
const O3 = new Function(microSrc + '\nreturn ORGAN3D;')();
const all = ORGANK.ids.concat(ORGANK.extra), diff = [];
for (const id of all) {
  const a = ORGANK.geo(id), b = O3.geo(id), la = ORGANK.lite(id), lb = O3.lite(id);
  for (const k of ['pos', 'nrm', 'col', 'idx']) if (!same(a[k], b[k]) || !same(la[k], lb[k])) diff.push(id + '.' + k);
}
ok(all.length === 30 && !diff.length && J(ORGANK.ids) === J(O3.ids) && J(ORGANK.extra) === J(O3.extra), `ORGANK builds micro's ${all.length} models again to the last bit (each model and its lighter copy)`, diff.join(' '));
const mm = ORGANK.merged(['heart', 'kidney']), om = O3.merged(['heart', 'kidney']);
ok(['pos', 'nrm', 'col', 'slot', 'idx'].every(k => same(mm[k], om[k])) && mm.tris === om.tris && J(ORGANK.shader(3)) === J(O3.shader(3)) && J(ORGANK.shader(2, { tints: 1 })) === J(O3.shader(2, { tints: 1 })),
  'ORGANK.merged and shader are micro\'s');
ok(ORGANK.col('heart').length === 3 && ORGANK.col('heart').every(v => v >= 0 && v <= 1) && J(ORGANK.col('none')) === J([0.8, 0.8, 0.8]), 'ORGANK.col: a model\'s first colour (grey for none)');

// ---- the organs: the table
const SY = new Set(BODYK.SYSTEMS.map(s => s[0]));
const badRow = BODYK.ORGANS.filter(o => o.length !== 11 || !all.includes(o[2]) || !SY.has(o[3]) || !['', 'f', 'm'].includes(o[4]) || !(o[5] > 0 && o[5] < 0.2) || !Number.isFinite(o[6]) || ![0, 1, -1].includes(o[10]));
ok(BODYK.ORGANS.length === 30 && !badRow.length && new Set(BODYK.ORGANS.map(o => o[0])).size === 30 && new Set(BODYK.ORGANS.map(o => o[2])).size === 30,
  'BODYK.ORGANS: thirty organs, one a model of ORGANK\'s each, every system BODYK\'s, sizes and turns numbers, pairs 0, 1 or -1', J(badRow.map(o => o[0])));
// (every pair's first copy on the same side, the person's left, +x: the one a selection brings out, its anchor and label)
const pairRows = BODYK.ORGANS.filter(o => o[10]);
ok(pairRows.length === 7 && pairRows.every(o => o[7] > 0), 'every pair\'s first copy on the person\'s left (+x), the same side for all seven', J(pairRows.map(o => [o[0], o[7]])));
// (each organ inside lbi's figure: a point of the scan within 3 cm of its middle, and of its mirror's for a pair)
const near = (x, y, z) => { let b = Infinity; for (let i = 0; i < C.n; i++) { const dx = C.pos[3 * i] - x, dy = C.pos[3 * i + 1] - y, dz = C.pos[3 * i + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < b) b = d; } return Math.sqrt(b); };
const outside = BODYK.ORGANS.flatMap(o => [[o[7], o[8], o[9]]].concat(o[10] ? [[-o[7], o[8], o[9]]] : []).map(p => [o[0], near(...p)])).filter(q => q[1] > 0.03);
ok(!outside.length, 'every organ inside lbi\'s figure (a point of the scan within 0.03 of its middle, and of its mirror\'s)', J(outside));
ok(BODYK.sysIx('digestion') === 4 && BODYK.sysIx('none') === -1 && BODYK.sysIx('constructor') === -1 && BODYK.byKey('heart')[2] === 'heart' && BODYK.byKey('toString') === null, 'BODYK.sysIx and byKey (own keys only)');
// the template's lines
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'tools', 'packages', 'template-body', 'sets', 'data.js'), 'utf8') + '\nthis.D = YOURKEY_DATA;', ctx);
const D = ctx.D, L = BODYK.parse(D.organs);
ok(J(L.map(o => o.key)) === J(['brain', 'thyroid', 'lungs', 'heart', 'liver', 'stomach', 'spleen', 'pancreas', 'kidneys', 'intestine', 'marrow', 'bladder']) && L[3].name === 'Heart'
  && L[3].what === 'pumps blood round the body' && L[8].pair && L[8].model === 'kidney' && L[3].sys === 'circulation' && L[3].i === 3, "BODYK.parse reads the template's twelve lines (keys, names, what each does, models, systems, pairs)", J(L[8]));
ok(J(BODYK.parse('# a comment\n\nheart | Heart | beats ').map(o => [o.key, o.name, o.what])) === J([['heart', 'Heart', 'beats']]), 'BODYK.parse: comments and blank lines skipped, fields trimmed');
throws(() => BODYK.parse('heart|Heart'), /line 1 .*2 fields, not 3/, 'BODYK.parse refuses two fields, naming the line');
throws(() => BODYK.parse('heart|Heart|beats|x'), /4 fields, not 3/, 'BODYK.parse refuses four fields (a | inside a field)');
throws(() => BODYK.parse('heart||beats'), /a field is empty/, 'BODYK.parse refuses an empty field');
throws(() => BODYK.parse('hart|Heart|beats'), /no organ hart/, 'BODYK.parse refuses a key it does not know');
throws(() => BODYK.parse('heart|Heart|beats\n\nheart|H|b'), /line 3 .*heart twice/, 'BODYK.parse refuses a key twice, naming the second line');
throws(() => BODYK.parse('\n# none\n'), /none/, 'BODYK.parse refuses no organs');
const b1 = BODYK.blobs(ORGANK.geo('lungs').pos), b2 = BODYK.blobs(ORGANK.geo('lungs').pos);
const reach = (id, B) => { const p = ORGANK.geo(id).pos; let n = 0; for (let v = 0; v < p.length; v += 3) if (B.some(b => Math.hypot(p[v] - b[0], p[v + 1] - b[1], p[v + 2] - b[2]) <= b[3] + 1e-9)) n++; return n / (p.length / 3); };
const cover = all.map(id => [id, reach(id, BODYK.blobs(ORGANK.geo(id).pos))]).filter(q => q[1] < 0.88);
ok(J(b1) === J(b2) && b1.length === 6 && !cover.length, 'BODYK.blobs: six spheres a model, the same each time, together reaching nine in ten of its vertices', J(cover));

// ---- the set
const make = O => X.bodySet(K, Object.assign({ organs: D.organs }, O || {}), 'bod');
const s = make();
ok(J(s.params) === J({ bod_a: 0, bod_pet: 1, bod_scan: 1, bod_org: 0, bod_names: 0, bod_sys: -1, bod_sel: -1, bod_focus: 0, bod_turn: 0 }), 'bodySet: its nine params with their rest values, named after the set', J(s.params));
const solid = s.group.getObjectByName('bod:organs'), ghost = s.group.getObjectByName('bod:ghosts'), out = s.group.getObjectByName('bod:out'), scan = s.group.getObjectByName('bod:scan');
ok(!!solid && !!ghost && !!out && !!scan && solid.geometry === ghost.geometry && scan.geometry.attributes.position.count === C.n, 'the set: the scan (its points the figure\'s), the organs drawn solid and as ghosts from one geometry, the organ brought out');
// (a pair's second copy: its first's vertices with x negated, its triangles wound the other way)
const P = solid.geometry.attributes.position.array, I = solid.geometry.index.array, kv = ORGANK.geo('kidney').pos.length / 3, ki = ORGANK.geo('kidney').idx.length;
let v0 = 0, i0 = 0;
for (const o of L) { if (o.key === 'kidneys') break; v0 += ORGANK.geo(o.model).pos.length / 3; i0 += ORGANK.geo(o.model).idx.length; if (o.pair) { v0 += ORGANK.geo(o.model).pos.length / 3; i0 += ORGANK.geo(o.model).idx.length; } }
let mir = true;
for (let v = 0; v < kv && mir; v++) mir = P[3 * (v0 + kv + v)] === -P[3 * (v0 + v)] && P[3 * (v0 + kv + v) + 1] === P[3 * (v0 + v) + 1] && P[3 * (v0 + kv + v) + 2] === P[3 * (v0 + v) + 2];
for (let i = 0; i < ki && mir; i += 3) mir = I[i0 + ki + i] - kv === I[i0 + i] && I[i0 + ki + i + 1] - kv === I[i0 + i + 2] && I[i0 + ki + i + 2] - kv === I[i0 + i + 1];
ok(mir && L.filter(o => o.pair).length === 2, 'a pair\'s second copy is its first\'s mirror image (x negated, its triangles wound the other way)');
// (the kidney is a right model, BODYK's pair -1: its second copy, at -x, the model as it is; its first, at +x, the mirror
// image; so each kidney's hilum, where its vessels are, faces the middle of the body)
const KG = ORGANK.geo('kidney'), Cl = solid.geometry.attributes.aCol.array;
const asIs = KG.pos.every((v, j) => P[3 * (v0 + kv) + j] === v), hil = c0 => { let x = 0, n = 0; for (let v = c0; v < c0 + kv; v++) if (Cl[3 * v + 2] > Cl[3 * v] + 0.3) { x += P[3 * v]; n++; } return n ? x / n : NaN; };
ok(L[8].flip && asIs && hil(v0) < -0.2 && hil(v0 + kv) > 0.2, 'a right model (the kidney): its first copy (+x) the mirror image, its second (-x) the model as it is; each hilum (its vessels) towards the middle', J([L[8].flip, asIs, hil(v0), hil(v0 + kv)]));
// seekable: a fingerprint of the uniforms, the organ brought out, the scan, the anchors and each organ's place
const U = m => m.material.uniforms;
const fp = set => {
  const so = set.group.getObjectByName('bod:organs'), gh = set.group.getObjectByName('bod:ghosts'), ou = set.group.getObjectByName('bod:out'), sc = set.group.getObjectByName('bod:scan');
  const r = v => Math.round(v * 1e9) / 1e9, an = set.anchors;
  return J([U(so).uP.value.map(v => v.toArray().map(r)), U(so).uQ.value.map(v => v.toArray().map(r)), U(gh).uQ.value.map(v => v.toArray().map(r)), so.visible, gh.visible,
    ou.visible, ou.visible ? [ou.position.toArray().map(r), r(ou.scale.x), r(ou.rotation.y), U(ou).uQ.value[0].toArray().map(r)] : 0,
    ['uP', 'uK', 'uDim'].map(n => r(U(sc)[n].value)), sc.visible, Object.keys(an).map(k => (typeof an[k] === 'function' ? an[k]() : an[k]).map(r)), L.map((o, i) => set.bodyv.pos(i).map(r))]);
};
const S = o => Object.assign({}, s.params, { bod_a: 1 }, o);
const tg = S({ bod_pet: 0.7, bod_org: 7.4, bod_names: 1, bod_sys: 4, bod_sel: 3, bod_focus: 0.6, bod_turn: 70 });
for (const q of [S({ bod_org: 12 }), S({ bod_sel: 8, bod_focus: 1, bod_turn: 200 }), S({ bod_sys: 2, bod_org: 3 }), tg]) s.update(q, 5);
const fresh = make();
fresh.update(tg, 5);
ok(fp(s) === fp(fresh), 'update(S, t) is seekable: the same params give the same uniforms, organ brought out, scan, anchors and places whatever came before');
// one system alone: the others ghosts; the selected one lit whatever its system
s.update(S({ bod_org: 12, bod_sys: 4 }), 1);
const qS = U(solid).uQ.value, qG = U(ghost).uQ.value, slotOf = [];
L.forEach(o => { slotOf.push(o.i); if (o.pair) slotOf.push(o.i); });
const wrong = slotOf.map((oi, j) => [L[oi].key, L[oi].sys === 'digestion' ? qS[j].x > 0.99 && qG[j].x === 0 : qS[j].x === 0 && qG[j].x > 0.1]).filter(q => !q[1]);
ok(!wrong.length && solid.visible && ghost.visible, 'one system alone (digestion): its organs solid, every other a ghost', J(wrong));
s.update(S({ bod_org: 12, bod_sys: 4, bod_sel: 3 }), 1);
ok(U(solid).uQ.value[3].x === 0 && out.visible && U(out).uQ.value[0].x === 1 && out.position.distanceTo(new THREE.Vector3(...L[3].at)) < 1e-9 && Math.abs(out.scale.x - L[3].r) < 1e-9,
  'the selected organ (the heart, outside the system shown) drawn alone, lit, where it lies, at its size');
s.update(S({ bod_org: 12, bod_sel: 3, bod_focus: 1, bod_turn: 90 }), 1);
const sp = s.anchors.spot;
ok(out.position.distanceTo(new THREE.Vector3(...sp)) < 1e-9 && Math.abs(out.scale.x - 0.22) < 1e-9 && Math.abs(out.rotation.y - Math.PI / 2) < 1e-9 && J(s.anchors.sel()) === J(sp)
  && J(s.anchors.heart()) === J(sp) && U(scan).uDim.value < 0.25 && qS.every((q, j) => slotOf[j] === 3 || q.x === 0),
  'brought out (focus 1): the heart at the spot, its radius focusR, turned by bod_turn; anchors sel and heart there; the scan dimmed, every other organ a ghost');
// the pick: a ray from in front through an organ's middle meets it (the nearest first); none through empty space
s.setAlpha(1); s.group.updateMatrixWorld(true);
const rc = new THREE.Raycaster(), ray = (from, to) => { rc.ray.origin.set(...from); rc.ray.direction.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize(); return s.bodyv.hit(rc); };
s.update(S({ bod_org: 12 }), 1); s.group.updateMatrixWorld(true);
const hBrain = ray([0, 0.745, 2], [0, 0.745, 0]), hHeart = ray([0.0405, 0.29, 2], [0.0405, 0.29, 0.06]), hKid = ray([0.0648, 0.098, -2], [0.0648, 0.098, 0]), hKid2 = ray([-0.0648, 0.098, -2], [-0.0648, 0.098, 0]), hNone = ray([0.6, 0.3, 2], [0.6, 0.3, 0]);
ok(J(hBrain) === J({ i: 0, c: 0 }) && J(hHeart) === J({ i: 3, c: 0 }) && J(hKid) === J({ i: 8, c: 0 }) && J(hKid2) === J({ i: 8, c: 1 }) && hNone === null,
  'the pick: rays through the brain, the heart and (from behind) each kidney meet them (the left kidney the first copy, the right the second); a ray beside the body none', J([hBrain, hHeart, hKid, hKid2, hNone]));
// (a right model brought out: its first copy, the left kidney, drawn alone as the mirror image it is in the body)
s.update(S({ bod_org: 12, bod_sel: 8, bod_focus: 1 }), 1);
ok(out.visible && KG.pos.every((v, j) => out.geometry.attributes.position.array[j] === (j % 3 === 0 ? -v : v)), 'the kidneys brought out: the left kidney, the mirror image of the model as in the body');
s.update(S({ bod_org: 12, bod_sel: 0, bod_focus: 1 }), 1); s.group.updateMatrixWorld(true);
ok(J(ray([sp[0], sp[1], 2], sp)) === J({ i: 0, c: 0 }), 'the pick: the organ brought out (the brain) meets a ray at the spot');
s.update(S({ bod_org: 12, bod_sys: 2 }), 1); s.group.updateMatrixWorld(true);
ok(ray([0, 0.745, 2], [0, 0.745, 0]) === null && J(ray([0, 0.35, 2], [0, 0.35, 0])) === J({ i: 2, c: 0 }), 'the pick: a ghost is not met (the brain, outside breathing); the lungs are');
const sg = []; s.bodyv.sig(sg);
ok(sg.length === 6 && sg[0] === 1 && sg[2] === 2, 'bodyv.sig: what the pick reads beyond the ray and the matrix', J(sg));
// views, controls, keepClear, explore, systems
ok(J(Object.keys(s.cam)) === J(['default', 'side', 'torso', 'organ']) && s.controls[0].key === 'view' && J(s.cam.organ.slice(3)) === J(sp), 'the views default, side, torso and organ (at the spot); the view control');
ok(J(s.explore({ t: 2 })) === J({ bod_org: 12, bod_names: 0, bod_pet: 1, bod_turn: 30 }), 'explore(c): every organ, no names, the steady scan, the organ brought out turning', J(s.explore({ t: 2 })));
ok(s.keepClear(solid)() === false && s.keepClear(ghost)() === false && s.keepClear(scan) === null && s.keepClear(out) === null, 'keepClear: the slots\' meshes not sampled; the scan and the organ brought out kept clear');
ok(J(s.bodyv.systems().map(q => q.key)) === J(['nervous', 'endocrine', 'breathing', 'circulation', 'digestion', 'urinary', 'blood']) && s.bodyv.sysName(3) === 'Circulation' && s.bodyv.hex(3) === '#ff5a5a',
  'bodyv.systems: those the organs belong to, in BODYK\'s order; sysName and hex', J(s.bodyv.systems()));
const lab = s.labels.find(l => l.at === 'organ:heart');
ok(s.labels.length === 12 && lab.alpha(S({ bod_org: 12, bod_names: 1 })) === 1 && lab.alpha(S({ bod_org: 2, bod_names: 1 })) === 0 && lab.alpha(S({ bod_org: 12, bod_names: 1, bod_sys: 4 })) === 0.25,
  'the labels: each organ\'s name on its first copy, shown with it, dim outside the system shown');
// the counts (DRAWING.md): the template's organs
s.update(S({ bod_org: 12 }), 1);
const st0 = s.bodyv.stats(), g0 = ghost.visible;
s.update(S({ bod_org: 12, bod_sys: 4, bod_sel: 3, bod_focus: 0.5 }), 1);
const st1 = s.bodyv.stats();
ok(st0.points === 52394 && st0.tris === 26620 && st0.draws === 2 && !g0 && st1.draws === 4 && st1.tris === 2 * 26620 + 1836, `the counts: the scan ${st0.points} points; the organs ${st0.tris} triangles in one draw, at most two more draws (ghosts and the organ brought out, while it comes out)`, J([st0, st1]));
// (no ghost drawn while no slot is a ghost: ghost 0, a system alone, its other organs gone, not drawn as ghosts)
const gs = make({ scan: false, ghost: 0 }), gm = gs.group.getObjectByName('bod:ghosts');
gs.update(Object.assign({}, gs.params, { bod_a: 1, bod_org: 12, bod_sys: 4 }), 1);
ok(!gm.visible && gs.bodyv.stats().draws === 1, 'the ghost draw skipped while every ghost alpha is 0 (ghost: 0, a system alone): one draw, the organs of the system', J(gs.bodyv.stats()));
// without the scan
const ns = make({ scan: false });
ok(!ns.group.getObjectByName('bod:scan') && ns.bodyv.stats().points === 0, 'bodyPrep and bodySet with scan false: the organs alone');
// the anchors: an organ never takes a name the set has (the organ aorta beside lbi's point on the arch, aorta): each organ is
// organ:<key>, and its key where that is free; centre, spot and sel stay the set's
const as = X.bodySet(K, { organs: 'aorta|Aorta|carries blood from the heart\nheart|Heart|pumps blood', scan: false }, 'bod');
as.update(Object.assign({}, as.params, { bod_a: 1, bod_org: 2 }), 1);
ok(J(as.anchors.aorta) === J(BODYK.ANCHORS.aorta) && J(as.anchors['organ:aorta']()) === J(BODYK.byKey('aorta').slice(7, 10)) && as.anchors.heart === as.anchors['organ:heart']
  && J(as.anchors.heart()) === J(BODYK.byKey('heart').slice(7, 10)) && J(as.anchors.centre) === J([0, 0, 0]) && J(as.anchors.spot) === J([0, 0.25, 0.42]) && J(as.anchors.sel()) === J([0, 0, 0])
  && as.labels.every(l => typeof as.anchors[l.at] === 'function'),
  'the anchors: aorta stays lbi\'s arch with the organ aorta listed (organ:aorta its place), heart and organ:heart the organ, centre, spot and sel the set\'s; each label on its organ:<key>');
// a slice at a time: bodyPrep in 2 ms steps
const O2 = { organs: D.organs };
let steps = 0;
while (!X.bodyPrep(O2, 2)) steps++;
ok(steps > 5 && pairs.every(([a]) => same(O2.made.C[a], C[a])) && J(Object.keys(O2.made.blobs)) === J([...new Set(L.map(o => o.model))]), `bodyPrep a slice at a time (${steps + 1} steps of 2 ms): the same figure, every model's spheres`, steps);
// the Body tab's tests
ok(X.bodyOk.sys('') && X.bodyOk.sys('digestion') && !X.bodyOk.sys('Digestion') && !X.bodyOk.sys('constructor') && X.bodyOk.organ(-1) && X.bodyOk.organ(11) && !X.bodyOk.organ(-2) && !X.bodyOk.organ(256),
  'bodyOk: a system\'s key or none, an organ\'s number or -1');
// the Body tab's rows read the fields as the set does (bodyOk cannot know the story's list): a system none of the organs
// belongs to is none (All lit, no system chip lit), an organ's number past the list none (how to select one); a system
// of the list lit, an organ in the list said
const rowsOf = (XV, set) => new Function('BODYK', 'X', 'xOf', 'TOGGLE', 'SET_ORDER', 'GL', 'xSet', 'renderAll', take('e4_explore', ['bodyOf', 'bodyPress', 'bodyRows']) + '\nreturn bodyRows();')(
  BODYK, XV, f => f in XV, { bodyScan: 0, bodyFocus: 0 }, ['bod'], { sets: { bod: set } }, () => {}, () => {});
const r1 = rowsOf({ bodySys: 'reproductive', bodySel: 200, bodyScan: true, bodyFocus: false }, s), c1 = r1[0].chips;
const r2 = rowsOf({ bodySys: 'urinary', bodySel: 8, bodyScan: true, bodyFocus: false }, s), c2 = r2[0].chips;
ok(c1[0].on && !c1.slice(1).some(c => c.on) && c1.length === 8 && r1.some(r => r.field === 'bodyScan') && /^Point at an organ/.test(r1[r1.length - 1].sub)
  && !c2[0].on && c2.find(c => c.on).id === 'body:urinary' && r2.some(r => r.sub === 'Selected: Kidneys - filter the blood and make urine') && r2.some(r => r.sub === 'Urinary. Two of them, left and right.'),
  'bodyRows: a system without the story\'s organs is none (All lit), an organ number past the list none; a listed system lit, a listed organ said (a pair too)', J([c1.map(c => c.on), r1.map(r => r.sub || r.field || r.head)]));
s.update(S({ bod_org: 12, bod_sys: 6 }), 1);
ok(solid.visible && !ghost.visible && s.bodyv.stats().draws === 2, 'the set: a system none of the organs belongs to (reproductive) is none: every organ solid, no ghost draw');
// the template's facts
ok(D.facts.organs === L.length && L[D.facts.selIx].name.toLowerCase() === D.facts.selName && L[D.facts.selIx].what === D.facts.selWhat && BODYK.sysIx(D.facts.sys) >= 0 && L.some(o => o.sys === D.facts.sys),
  'the template\'s facts: its organs counted, the one brought out by number, name and what it does, its system BODYK\'s', J(D.facts));

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
