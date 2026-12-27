// The graphics programs of the wings, made ahead in the hall. A headset stops for 35 to 150 ms at each program the first time it is made, whatever a page does; the eye forgives that while the picture stands still and never while
// it moves. So each wing's programs are made one by one while one stands and looks, on stand-ins (three points of nothing under the very text, switches and kinds of numbers the wing's sets use later, which then find
// their program there), and a ride whose way has some still to make waits where it is till they are. The texts: data/links_<wing>.bin, written by src/programs.mjs from the wings as they stand. Headset only. A file of helpers, not a set.
//   LINKS.step(o)      a frame: o.now: [wing, fork, networks too, or one set], made at once, one after the other; else o.soft: one at a time with twenty quiet frames between, of o.order's wings in turn. True: it did something that takes the frame
//   LINKS.ready(wing, fork, net)   all of its way's are there;   LINKS.share(..) how many of them are, 0 to 1;   LINKS.has(wing, set) those of one set
//   'own'              in a wing's place: what the hall's own sets draw only in an opened or a clear figure
//   LINKS.on           false on a page and while pictures are taken: then all of them count as there
//   LINKS.missed       ['liver:cell d3-dry', ...]: what a set asked for that was not among them, for a file behind its wing (programs.mjs --check says so too);  LINKS.log: [what, ms from asking to there, ms of the page's own]
const LINKS = (() => {
  const files = new Map(), known = new Set(), QUIET = 20; let cur = null, calm = 0;
  function file(n) {
    let L = files.get(n); if (L) return L; files.set(n, L = { name: n, list: null, texts: null });
    fetch(HOST.pkgUrl(KEY, `data/links_${n}.bin`)).then(r => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json(); }).then(j => { L.texts = j.texts; L.list = j.list; }).catch(e => { L.list = []; console.warn(`${KEY}: the programs of ${n} are not made ahead (${e.message || e})`); });
    return L;
  }
  const wants = (n, p, fork, net) => p.s.some(k => { const s = WING_LIST[n].sets[k]; return !!s && (!s.net || net) && (!s.fork || !fork || s.fork === fork); });
  // a stand-in under the program p of the file L
  const KINDS = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
  function stand(L, p) {
    const m = new (p.raw ? THREE.RawShaderMaterial : THREE.ShaderMaterial)({ name: p.n, vertexShader: L.texts[p.v], fragmentShader: L.texts[p.f], defines: Object.assign({}, p.d), uniforms: {} }); Object.assign(m, p.m); if (p.x) m.extensions = p.x;
    const g = p.a.some(a => a[4]) ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); if (g.isInstancedBufferGeometry) g.instanceCount = 1;
    for (const [name, size, kind, norm, each] of p.a) { const l = new KINDS[kind](size * 3); g.setAttribute(name, each ? new THREE.InstancedBufferAttribute(l, size, norm, each) : new THREE.BufferAttribute(l, size, norm)); }
    g.setDrawRange(0, 3); const o = p.k === 'points' ? new THREE.Points(g, m) : p.k === 'lines' ? new THREE.LineSegments(g, m) : p.k === 'line' ? new THREE.Line(g, m) : p.k === 'many' ? new THREE.InstancedMesh(g, m, 1) : new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  }
  // (each kind of picture a program looks at has one point of its own: two kinds in one place, and the card draws nothing)
  const DOT = {}, dot = t => { if (DOT[t] !== undefined) return DOT[t]; const one = () => new THREE.DataTexture(new Uint8Array(4), 1, 1); const x = t === 0x8B5E ? one() : t === 0x8B5F ? new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1) : t === 0x8DC1 ? new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1) : t === 0x8B60 ? new THREE.CubeTexture([1, 2, 3, 4, 5, 6].map(one)) : null; if (x) { x.format = THREE.RGBAFormat; x.needsUpdate = true; } return DOT[t] = x; };
  const SAMPLER = t => (t >= 0x8B5D && t <= 0x8B64) || (t >= 0x8DC1 && t <= 0x8DC5) || (t >= 0x8DC9 && t <= 0x8DD8);
  function dots(m, q) { let all = true; for (const u of q.getUniforms().seq || []) if (SAMPLER(u.type)) { const x = dot(u.type); if (!x) all = false; m.uniforms[u.id] = { value: u.size > 1 ? new Array(u.size).fill(x) : x }; } return all; }
  // the next step of the one in hand: asked for; there, and where its numbers go; drawn once, unseen
  function on() {
    const { L, p, o } = cur, m = o.material, t0 = performance.now(), n = 'program ' + p.n + ' of ' + L.name;
    if (cur.at === 0) { sendAsk({ o, m }); cur.at = 1; cur.t = t0; }
    else if (cur.at === 1) { if (!sendReady(m) && t0 - cur.t < 8000) return false; const q = CARD.prog(GL.renderer, m); if (q) { if (known.has(q)) calm = QUIET; known.add(q); } if (q && q.getUniforms) sendPlaces(q); cur.at = 2; }
    else { const q = CARD.prog(GL.renderer, m); try { if (q && dots(m, q)) sendDraw(o); } catch (e) { console.warn(`${KEY}: ${n} not drawn ahead`, e); } p.o = o; API.log.push([L.name + ' ' + p.n, Math.round(performance.now() - cur.t), Math.round(cur.own * 10) / 10]); cur = null; }
    const d = performance.now() - t0; if (cur) cur.own += d; STALLS.did(n, t0); return true;
  }
  // ---- what the hall's own sets draw only once a figure opens or turns to glass (OWN). Most of it comes after the load, so nobody has sent it to the card yet: the things themselves here, no stand-ins. Their pictures and
  // numbers in strips, then the program, then drawn once, unseen. What the load itself has sent and drawn in a headset is done
  const OWN = ['shell', 'organs', 'organs_brain'], met = new Set(), left = []; let mine = null, loaded = null, counted = -1;
  const same = (o, m) => m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '');
  function rest() {   // (looked for anew only when a set has grown)
    let n = 0; for (const k of OWN) if (GL.sets[k]) GL.sets[k].group.traverse(() => { n++; }); if (n === counted) return left.length; counted = n; left.length = 0;
    if (loaded === null) { loaded = !!SEND.rt && SEND.rt.samples > 0; if (SEND.rt && !loaded) { SEND.rt.dispose(); SEND.rt = null; } }   // (a story begun on a page has its unseen target without a headset's samples)
    for (const k of OWN) if (GL.sets[k]) GL.sets[k].group.traverse(o => { if (o.geometry && o.material) for (const m of [].concat(o.material)) { const id = same(o, m); if (!m.isShaderMaterial || met.has(id)) continue; if (loaded && SEND.seen.has(id)) met.add(id); else left.push({ k, o, m, id, at: 0, t: 0, own: 0 }); } });
    return left.length;
  }
  function onMine() {
    const { o, m, k, id } = mine, t0 = performance.now(), n = (mine.at < 2 ? 'numbers of ' : 'program ') + (o.name || m.name) + ' of ' + k; let q;
    if (met.has(id)) { mine = null; return false; }
    if (mine.at === 0) { const a = SEND.ask.length, all = SEND.all; sendFind(o); SEND.ask.splice(a); SEND.all = all; mine.at = 1; }
    else if (mine.at === 1) { if (SEND.q.length) sendTurn(2.5e5); else { sendAsk({ o, m }); mine.at = 2; mine.t = t0; } }
    else if (mine.at === 2) { if (!sendReady(m) && t0 - mine.t < 8000) return false; q = CARD.prog(GL.renderer, m); mine.at = 3; if (q && known.has(q)) { met.add(id); mine = null; calm = QUIET; return true; } if (q) { known.add(q); if (q.getUniforms) sendPlaces(q); } }
    else {
      const g = o.geometry, C = o.isInstancedMesh ? null : o.isPoints ? THREE.Points : o.isLineSegments ? THREE.LineSegments : THREE.Mesh, st = C ? new C(g, m) : new THREE.InstancedMesh(g, m, 1), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount;
      st.frustumCulled = false; st.onBeforeRender = o.onBeforeRender; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
      try { sendDraw(st); } catch (e) { console.warn(`${KEY}: ${n} not drawn ahead`, e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; }
      met.add(id); API.log.push([k + ' ' + (o.name || m.name), Math.round(t0 - mine.t), Math.round(mine.own * 10) / 10]); mine = null;
    }
    const d = performance.now() - t0; if (mine) mine.own += d; STALLS.did(n, t0); return true;
  }
  const pickMine = () => { if (!rest()) return false; mine = left.shift(); return true; };
  const pick = (n, ok) => { const L = file(n), p = L.list && L.list.find(p => !p.o && ok(p)); if (p) { cur = { L, p, o: stand(L, p), at: 0, t: 0, own: 0 }; } return !!p; };
  const API = {
    on: false, force: false, missed: [], log: [], file, stand,
    step(o) {
      calm = STALLS.late ? 0 : calm + 1; if (!API.on) return false; if (cur) return on(); if (mine) return onMine();
      if (o.now && o.now[0] === 'own') return pickMine() && onMine();
      if (o.now) { const [n, fork, net, set] = o.now; if (!pick(n, p => (set ? p.s.includes(set) : wants(n, p, fork, net)))) return false; } else if (!o.soft || calm < QUIET) return false; else if (pickMine()) { calm = 0; return onMine(); } else if (!(o.order.some(n => pick(n, p => wants(n, p, '', false))) || o.order.some(n => pick(n, () => true)))) return false; calm = 0; return on();
    },
    ready(n, fork, net) { if (!API.on) return true; if (n === 'own') return !mine && !rest(); const L = file(n); return !!L.list && !L.list.some(p => !p.o && wants(n, p, fork, net)); },
    share(n, fork, net) { if (n === 'own') return met.size / Math.max(1, met.size + rest() + (mine ? 1 : 0)); const L = file(n); let a = 0, b = 0; if (L.list) for (const p of L.list) if (wants(n, p, fork, net)) { b++; if (p.o) a++; } return b ? a / b : L.list ? 1 : 0; },
    has(n, k) { if (!API.on) return true; const L = file(n); return !!L.list && !L.list.some(p => !p.o && p.s.includes(k)); },
    // a set's own thing as it comes: was its program among them
    met(id, m, q) { if (API.on && q && !known.has(q) && m.isShaderMaterial && m.name !== 'fx-threads-depth') { known.add(q); if (API.missed.length < 60) API.missed.push(id + ' ' + m.name); } },
    dispose() { cur = null; API.on = false; for (const L of files.values()) for (const p of L.list || []) if (p.o) { p.o.geometry.dispose(); p.o.material.dispose(); p.o = null; } for (const t in DOT) if (DOT[t]) DOT[t].dispose(); files.clear(); known.clear(); met.clear(); left.length = 0; mine = loaded = null; counted = -1; },
  };
  return API;
})();
