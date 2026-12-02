// Small World's layout.json, the words of its signs and the keepers' walks (tools/studio/smallworld/README.md).
// A room, life size, where the people become a network. You start at the scene's origin facing -z, inside the welcome's cube
// (each person's own: the spoken welcome plays once; a stay cube over the whole floor switches it off once you have walked
// in). Ahead the arch (walk through it to become a node), its sign at its right; beyond it the floor, a disc 6 m across
// (its middle CZ m ahead, shown in VR only) with a faint ring at its edge (in AR too), the stone in its middle (press it to
// play), the board on its stand at the far side, the bench outside the ring on the left (watch from there: not a node) and
// eight lantern-keepers (the network's stand-ins): three walk looping paths on the room's clock and meet so that within any
// 45 s their threads make one chain (keeper 1, walker 1, walker 2, walker 3, keeper 2), never more; keeper 3 stands alone
// by the bench (an island to bring in), the shy one keeps away from you (a game of tag) and one follows you about.
// Everything is the studio's own records; the engine's norm reads them back.
// makeLayout(parts, files) -> { layout, errors, partOf, notes }. SIGNS: every sign's words and size (parts.js, SW.signs).
// BOARD_IDLE: the board's idle words (its picture in the file). The walks are checked here (walkCheck) by the referee's own
// rule (e6zn_net.js netReferee1: within near for hold, forgotten past near + 0.15 m); a failure is a layout error.
const r4 = v => Math.round(v * 1e4) / 1e4 || 0, r3 = v => Math.round(v * 1e3) / 1e3 || 0;
const D2R = Math.PI / 180;
const yawQ = a => [0, r4(Math.sin(a / 2)), 0, r4(Math.cos(a / 2))];
export const CZ = -4.6;   // (the floor's middle: the arch 3 m nearer, at its edge)
const G = (u, v, y = 0) => [r3(u), r3(y), r3(CZ + v)];   // (a point of the floor's own frame, u across, v towards you, in the scene's)
const faceTo = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);   // (the yaw that turns a thing's front, +z, from one floor point to another)
export const NET = { near: 1.1, hold: 1.5, fill: 8, beat: 1.2, weave: 45, shortcut: 25 };
const GAP = 0.15;   // (the referee forgets a pair apart by near + GAP: e6zn_net.js NET_GAP)

// ------------------------------------------------------------------ the words --
// the main conversation's words, verbatim (the engine's NET_SIGNS: arch, bench, start; the board's idle lines: netWords)
export const BOARD_IDLE = ['SMALL WORLD', 'Stand close to someone and a thread joins you.', 'Press the stone to play.'];
export const SIGNS = [
  { part: 'sign-arch', file: 'signs/arch.glb', w: 1.0, h: 0.62, px: 640, mid: 1.45, big: 40, size: 32,
    lines: ['Walk through to become a node.', 'Who is in, and who you stand close to, is shared with this room until the next game or Forget.', 'The bench is for watching.'] },
  { part: 'sign-bench', file: 'signs/bench.glb', w: 0.62, h: 0.2, px: 512, mid: 1.1, big: 50, size: 30, middle: true, lines: ['Watch from here'] },
  { part: 'sign-stone', file: 'signs/stone.glb', w: 0.5, h: 0.22, px: 512, mid: 0.8, big: 56, size: 30, middle: true, lines: ['Press to play', 'Please walk.'] },
];

// ------------------------------------------------------------------ the keepers --
// where things stand on the floor (u, v: m from its middle, v towards the entrance)
const SPOT = { K1: [-2.1, -0.9], K2: [2.1, -0.9], K3: [-1.75, 1.55], SHY: [1.85, 1.2], FOL: [0.75, 2.2],
  A1: [-1.7, -1.6], B1: [-0.8, -2.05], B2: [-0.15, -2.1], D2: [0.15, -2.1] };
const WALK = 0.45, TURN = 0.35, P = 30;   // (m/s; a turn on the spot, s; every walk's loop, s: alike, so they keep their meetings)
// a looping walk from steps: ['go', [u, v]] walks there (turning first to face the way), ['wait', s, [u, v]?] stands (turned
// to face that point first), ['fill', [u, v]?] stands for whatever the loop's P seconds leave. -> keys [t, u, v, yaw] in the
// floor's frame, from 0 to P, the last back where the first was, turned as it was
function walkLoop(start, steps) {
  const run = (fill, yaw0) => {
    const K = []; let t = 0, [u, v] = start, yaw = yaw0;
    const key = () => K.push([r3(t), u, v, yaw]);
    key();
    const turn = y => { if (Math.abs(Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw))) > 0.01) { t += TURN; yaw = y; key(); } };
    for (const s of steps) {
      if (s[0] === 'go') { const [x, z] = s[1], d = Math.hypot(x - u, z - v); turn(Math.atan2(x - u, z - v)); t += d / WALK; u = x; v = z; key(); }
      else { if (s[s.length - 1] && Array.isArray(s[s.length - 1])) turn(faceTo([u, v], s[s.length - 1])); t += s[0] === 'fill' ? fill : s[1]; key(); }
    }
    return { K, t, yaw };
  };
  const a = run(0, 0), b = run(0, a.yaw), fill = P - b.t;
  if (fill < 0.5) throw new Error(`a walk takes ${b.t.toFixed(1)} s of its ${P}`);
  const { K } = run(fill, a.yaw);
  K[K.length - 1][0] = P;
  return K;
}
// a walk mirrored left to right and started dt s later on the same clock (its keys from 0 again: the place at its new 0 put in)
function mirrorShift(K, dt) {
  const at = t => { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i], f = (t - a[0]) / (b[0] - a[0] || 1); return [t, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, f < 1 ? a[3] : b[3]]; } return K[K.length - 1]; };
  const s = ((P - dt) % P + P) % P, out = [[0, ...at(s).slice(1)]];
  for (const k of K.slice(0, -1)) { const t = ((k[0] - s) % P + P) % P; if (t > 1e-6 && t < P - 1e-6) out.push([t, ...k.slice(1)]); }
  out.sort((a, b) => a[0] - b[0]);
  out.push([P, ...out[0].slice(1)]);
  return out.map(([t, u, v, y]) => [r3(t), -u, v, -y]);
}
// walker 1: stands by keeper 1, walks in to meet walker 2 (at about 10 to 15.5 s of each loop), back round; walker 3 its
// mirror on the right, 9.5 s later (meeting walker 2 at about 19.5 to 25 s); walker 2 waits at the left, goes round behind
// to the right, waits, and round behind again
const W1 = walkLoop(SPOT.A1, [['wait', 4.8, SPOT.K1], ['go', [-1.05, -0.95]], ['go', SPOT.B1], ['wait', 5.5, SPOT.B2], ['go', [-1.35, -2.35]], ['go', SPOT.A1], ['fill', SPOT.K1]]);
const W3 = mirrorShift(W1, 9.5);
const W2 = walkLoop(SPOT.B2, [['fill', SPOT.B1], ['go', [0.05, -2.7]], ['go', SPOT.D2], ['wait', 4.35, [0.8, -2.05]], ['go', [0.55, -2.6]], ['go', [-0.55, -2.6]], ['go', SPOT.B2]]);
// the keepers in the network's order (the first fill - people of them are nodes; the last go first as people join):
// id, name, robe, how it moves, where
export const KEEPERS = [
  ['kpw001', 'Keeper: walker 1', 'teal', { walk: W1 }],
  ['kpw002', 'Keeper: walker 2', 'ochre', { walk: W2 }],
  ['kpw003', 'Keeper: walker 3', 'plum', { walk: W3 }],
  ['kpf001', 'Keeper: follows you', 'moss', { at: SPOT.FOL, behaviour: { kind: 'follow', who: 'nearest', range: 3, dist: 0.8, speed: 0.6, side: 'left' } }],
  ['kps001', 'Keeper 1 (stands)', 'plum', { at: SPOT.K1 }],
  ['kps002', 'Keeper 2 (stands)', 'teal', { at: SPOT.K2 }],
  ['kpy001', 'Keeper: shy (keeps away)', 'ochre', { at: SPOT.SHY, behaviour: { kind: 'avoid', who: 'nearest', range: 2.5, dist: 1.4, speed: 0.7, area: 0.9 } }],
  ['kps003', 'Keeper 3 (stands alone)', 'moss', { at: SPOT.K3 }],
];
export const CHAIN = [['kps001', 'kpw001'], ['kpw001', 'kpw002'], ['kpw002', 'kpw003'], ['kpw003', 'kps002']];

// ------------------------------------------------------------------ the walks' check --
// where each keeper stands at moment t (s on the room's clock): a walk's place between its keys, the others where placed
const placeAt = (o, t) => {
  if (!o.walk) return o.at;
  const K = o.walk, s = ((t % P) + P) % P;
  for (let i = 1; i < K.length; i++) if (s <= K[i][0]) { const a = K[i - 1], b = K[i], f = (s - a[0]) / (b[0] - a[0] || 1); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  return [K[0][1], K[0][2]];
};
// the threads the referee would make among the keepers alone (nobody else here) from moment s for len seconds (lingering
// counted from s, as from a phase's start), sampled every 50 ms: { links: Set of 'a b' (ids in order), at: when each formed }
function linger(s, len) {
  const ks = KEEPERS.map(([id, , , o]) => ({ id, o })), tm = new Map(), links = new Set(), at = new Map();
  for (let t = s; t <= s + len + 1e-9; t += 0.05) {
    const p = ks.map(k => placeAt(k.o, t));
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const key = [ks[i].id, ks[j].id].sort().join(' '), d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
      if (d <= NET.near) { if (!tm.has(key)) tm.set(key, t); } else if (d > NET.near + GAP) tm.delete(key);
      if (tm.has(key) && t - tm.get(key) >= NET.hold && !links.has(key)) { links.add(key); at.set(key, t - s); }
    }
  }
  return { links, at };
}
// every start of a weave in one loop (each 0.5 s) makes exactly the chain within the weave; over ten minutes no other thread
// forms; two keepers that must not meet keep 1.3 m apart (near + 0.2) at least; every walk stays inside the ring (2.75 m)
export function walkCheck() {
  const errors = [], want = new Set(CHAIN.map(p => p.slice().sort().join(' '))), notes = [];
  let worst = 0;
  for (let s = 0; s < P; s += 0.5) {
    const { links, at } = linger(s, NET.weave);
    const extra = [...links].filter(k => !want.has(k)), miss = [...want].filter(k => !links.has(k));
    if (extra.length || miss.length) { errors.push(`a weave from ${s} s: ${extra.length ? 'extra threads ' + extra.join(', ') : ''}${miss.length ? ' missing ' + miss.join(', ') : ''}`); break; }
    worst = Math.max(worst, ...at.values());
  }
  const long = linger(0, 600).links;
  for (const k of long) if (!want.has(k)) errors.push(`in ten minutes an extra thread ${k}`);
  const ks = KEEPERS.map(([id, , , o]) => ({ id, o }));
  let close = Infinity, pair = '';
  for (let t = 0; t < P; t += 0.05) {
    const p = ks.map(k => placeAt(k.o, t));
    for (let i = 0; i < ks.length; i++) {
      if (Math.hypot(...p[i]) > 2.75 && !errors.some(e => e.startsWith(ks[i].id + ' walks'))) errors.push(`${ks[i].id} walks outside the ring at ${t.toFixed(2)} s`);
      for (let j = i + 1; j < ks.length; j++) {
        if (want.has([ks[i].id, ks[j].id].sort().join(' '))) continue;
        const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        if (d < close) { close = d; pair = ks[i].id + ' ' + ks[j].id; }
      }
    }
  }
  if (close < NET.near + 0.2) errors.push(`${pair} come within ${close.toFixed(2)} m (at least ${NET.near + 0.2})`);
  notes.push(`the walks: the chain ${CHAIN.map(p => p.join('-')).join(', ')} within ${worst.toFixed(1)} s of any weave's start (of ${NET.weave}); keepers that must not meet keep ${close.toFixed(2)} m apart at least (${pair})`);
  return { errors: [...new Set(errors)].slice(0, 12), notes };
}

// ------------------------------------------------------------------ the layout --
export function makeLayout(parts, files) {
  const errors = [], have = new Set(files), partOf = {};
  for (const [n, p] of Object.entries(parts)) partOf[p.file] = n;
  const objects = [], cubes = [], sounds = [], networks = [], groups = [];
  const clipsOf = n => (parts[n] ? parts[n].clips.map(c => c.name) : []);
  const obj = (id, name, part, p, yaw, o = {}) => {
    const Pt = parts[part];
    if (!Pt) { errors.push(`${id}: no part ${part}`); return null; }
    if (!have.has(Pt.file)) errors.push(`${id}: ${Pt.file} is not in the scene`);
    const clip = o.clip || '';
    for (const c of [clip, o.idle].filter(Boolean)) if (!clipsOf(part).includes(c)) errors.push(`${id}: ${part} has no clip ${c}`);
    const r = { id, name, file: Pt.file, p: p.map(r3), q: yawQ(yaw || 0), s: 1, light: 'lit', clip, anim: o.anim || 'loop', start: 'always' };
    for (const k of ['idle', 'behaviour', 'motion', 'path', 'press', 'shows']) if (o[k] !== undefined) r[k] = o[k];
    objects.push(r);
    return r;
  };
  const cube = (id, name, p, size, o = {}) => {
    const r = { id, name, p: p.map(r3), yaw: 0, size: size.map(r3), mode: o.mode || 'while', show: o.show || [], hide: o.hide || [] };
    if (o.plays) r.plays = o.plays;
    cubes.push(r);
    return r;
  };
  const sound = (id, name, file, p, o = {}) => {
    if (!have.has(file)) errors.push(`${id}: ${file} is not in the scene`);
    sounds.push({ id, name, file, p: p.map(r3), vol: o.vol || 1, r: o.r || 3, loop: false, start: 'always' });
    return id;
  };

  // ---- the room: the dusk floor (VR only), its ring, the arch and its sign, the bench and its sign, the stone and its
  // plaque, the board
  obj('flr001', 'Dusk floor (VR only)', 'floor', G(0, 0), 0, { shows: 'vr' });
  obj('rng001', 'Ring (where the game is played)', 'ring', G(0, 0), 0);
  obj('arc001', 'Arch', 'arch', G(0, 3.0), 0);
  obj('sga001', 'Sign: the arch', 'sign-arch', G(1.5, 3.45), faceTo([1.5, 3.45], [0, -CZ]));
  obj('bnc001', 'Bench', 'bench', G(-3.6, 0.4), 90 * D2R);
  obj('sgb001', 'Sign: the bench', 'sign-bench', G(-3.5, 1.5), faceTo([-3.5, 1.5], [0, -CZ]));
  const stone = obj('stn001', 'Stone (press to play)', 'stone', G(0, 0), 0, {
    motion: { kind: 'pulse', speed: 60, amount: 0.06, axis: 'y', start: 'always' },
    press: { do: [{ on: 'stn001', what: 'motion', how: 'once' }], hover: [{ on: 'stn001', what: 'motion', how: 'loop' }] } });
  obj('sgs001', 'Sign: the stone', 'sign-stone', G(0, 0.75), 0);
  obj('brd001', 'Board', 'board', G(0, -3.45), 0);

  // ---- the keepers: the walkers on their paths (placed where their walk starts, unturned: the keys in the scene's frame),
  // the followers and standers where they stand, turned to the stone
  for (const [id, name, robe, o] of KEEPERS) {
    if (o.walk) {
      const [, u0, v0] = o.walk[0];
      const k = o.walk.map(([t, u, v, y]) => [r3(t), r3(u - u0), 0, r3(v - v0), 0, r4(Math.sin(y / 2)), 0, r4(Math.cos(y / 2))]);
      if (k.length < 2 || k.length > 600 || k[0][0] !== 0 || k[k.length - 1][0] > 120 || k.some((x, i) => i && !(x[0] > k[i - 1][0]))) errors.push(`${id}: its path's keys (${k.length}; times from 0, rising, at most 120 s)`);
      obj(id, name, 'keeper-' + robe, G(u0, v0), 0, { clip: 'Walk', anim: 'move', idle: 'Idle', path: { k, play: 'loop', start: 'always', speed: 1 } });
    } else if (o.behaviour) obj(id, name, 'keeper-' + robe, G(...o.at), faceTo(o.at, [0, 0]), { clip: 'Walk', anim: 'move', idle: 'Idle', behaviour: o.behaviour });
    else obj(id, name, 'keeper-' + robe, G(...o.at), faceTo(o.at, [0, 0]), { clip: 'Idle' });
  }

  // ---- the cubes: the arch (a head inside it joins: 2.4 m tall, the opening's width), the bench (a head inside it, sitting
  // or standing by it, is out), the welcome (each person's own: plays the voice as you start in it) and the floor's stay
  // cube that switches the welcome off once you have walked in, so it plays once
  cube('cba001', 'Arch: walk through to become a node', G(0, 3.0, 1.2), [1.4, 2.4, 0.5]);
  cube('cbb001', 'Bench: watch from here (not a node)', G(-3.6, 0.4, 1.3), [1.2, 1.4, 2.0]);
  const voice = have.has('sounds/voice-00.mp3') ? sound('snvoc0', 'Voice: the welcome', 'sounds/voice-00.mp3', G(0, 3.0, 2.2), { r: 4 }) : null;
  if (voice) {
    cube('cbw001', 'Welcome: plays the voice once', [0, 1.1, 0.2], [2.0, 2.2, 1.6], { plays: [{ on: voice, what: 'sound', how: 'once' }] });
    cube('cbx001', 'Walked in: the welcome is off', G(0, -0.3, 1.2), [6.4, 2.4, 6.0], { mode: 'stay', hide: ['cbw001'] });
  }

  // ---- the event sounds (at the stone, heard across the floor), and the network wired to everything
  const at = G(0, 0, 1.4);
  const S = { merge: sound('snmrg1', 'Sound: islands join (swell)', 'sounds/merge-swell.wav', at, { vol: 0.7, r: 3.5 }),
    one: sound('snone1', 'Sound: one world (shimmer)', 'sounds/one-world.wav', at, { vol: 0.8, r: 3.5 }),
    spark: sound('snspk1', 'Sound: the spark sets off (crackle)', 'sounds/spark-crackle.wav', at, { vol: 0.8, r: 3.5 }),
    far: sound('snfar1', 'Sound: the shortcuts begin (far call)', 'sounds/far-call.wav', at, { vol: 0.7, r: 3.5 }),
    end: sound('snend1', 'Sound: the end (chord)', 'sounds/end-chord.wav', at, { vol: 0.8, r: 3.5 }) };
  const on = [{ ev: 'count', on: stone.id, what: 'motion', how: 'once' }];
  for (const ev of ['merge', 'one', 'spark', 'far', 'end']) on.push({ ev, on: S[ev], what: 'sound', how: 'once' });
  for (const [id] of KEEPERS) on.push({ ev: 'one', on: id, what: 'clip', clip: 'Cheer', how: 'once' });
  networks.push(Object.assign({ id: 'net001', name: 'Small World' }, NET, { nodes: KEEPERS.map(k => k[0]), start: stone.id, board: 'brd001', arch: 'cba001', bench: 'cbb001', on }));

  // ---- one group of everything placed, so the whole room moves as one to fit a real room
  groups.push({ id: 'gsmall', name: 'Small World (everything)', items: [...objects, ...cubes, ...sounds].map(x => x.id) });

  // ---- checks: ids, names, what the cubes, the network and the group name, the limits
  const ids = new Set(), all = [objects, cubes, sounds, networks, groups].flat();
  for (const x of all) { if (!/^[a-z0-9]{6}$/.test(x.id)) errors.push(`${x.id}: not six letters and digits`); if (ids.has(x.id)) errors.push(`${x.id}: used twice`); ids.add(x.id); if (!x.name || x.name.length > 60) errors.push(`${x.id}: its name (${x.name.length} characters, at most 60)`); }
  for (const c of cubes) for (const k of [...c.show, ...c.hide, ...(c.plays || []).map(e => e.on)]) if (!ids.has(k)) errors.push(`${c.id}: names ${k}, not in the scene`);
  for (const g of groups) for (const k of g.items) if (!ids.has(k)) errors.push(`${g.id}: names ${k}, not in the scene`);
  const kindOf = id => (objects.some(o => o.id === id) ? 'o' : cubes.some(c => c.id === id) ? 'c' : sounds.some(s => s.id === id) ? 's' : '');
  for (const n of networks) {
    if (n.nodes.length > 12 || n.on.length > 16) errors.push(`${n.id}: ${n.nodes.length} nodes (at most 12), ${n.on.length} entries (at most 16)`);
    for (const k of n.nodes) if (kindOf(k) !== 'o') errors.push(`${n.id}: node ${k} is not an object here`);
    if (kindOf(n.start) !== 'o' || kindOf(n.board) !== 'o' || kindOf(n.arch) !== 'c' || kindOf(n.bench) !== 'c') errors.push(`${n.id}: its stone, board, arch or bench is not the right kind`);
    for (const e of n.on) { const t = objects.find(o => o.id === e.on); if (e.what === 'sound' ? kindOf(e.on) !== 's' : !t) errors.push(`${n.id}: ${e.ev} names ${e.on}, not one`); if (e.what === 'clip' && t && !clipsOf(partOf[t.file]).includes(e.clip)) errors.push(`${n.id}: ${e.ev} plays ${e.clip} on ${e.on}, which has no such clip`); }
  }
  if (!stone.press.do.length) errors.push('the stone has no press');
  const W = walkCheck();
  errors.push(...W.errors);
  const layout = { studio: 1, scene: 'small-world', saved: '2026-12-02T12:00:00.000Z', objects, cubes, sounds, cuts: [], groups, shapes: [], empties: [], sequences: [], screens: [], paintings: [], networks,
    settings: { others: 'shown', real: 'device', grid: 'hidden' } };
  return { layout, errors, partOf, notes: W.notes };
}
