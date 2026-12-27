// The graphics programs of the wings, made ahead in the hall. A headset stops for 35 to 150 ms at each program the first time it is made, whatever a page does; the eye forgives that while the picture stands still and never while
// it moves. So they are made ahead, on stand-ins (three points of nothing under the very text, switches and kinds of numbers the wing's sets use later, which then find their program there): the ways' first levels behind the
// loading card, the rest one a second at most while one stands in the hall and holds one's head still, and a ride whose way has some still to make waits where it is till they are. The texts: data/links_<wing>.bin, written by src/programs.mjs from the wings as they stand. Headset only. A file of helpers, not a set.
//   LINKS.early(wings, s)    a step of the load (a generator): of these wings the levels met first, as many as s seconds hold
//   LINKS.step(o)      a frame: o.now: [wing, fork, networks too, or one set], made at once, one after the other; else o.soft: one a second, of o.order's wings in turn, while the head is still (o.head: degrees a second). True: it did something that takes the frame
//   LINKS.ready(wing, fork, net)   all of its way's are there;   LINKS.share(..) how many of them are, 0 to 1;   LINKS.has(wing, set) those of one set
//   LINKS.spare(wing, material)    nothing that shows on our ways has it
//   LINKS.on           false on a page and while pictures are taken: then all of them count as there
//   LINKS.missed       ['liver:cell d3-dry', ...]: what a set asked for that was not among them, for a file behind its wing (programs.mjs --check says so too);  LINKS.log: [what, ms from asking to there, ms of the page's own]
const LINKS = (() => {
  const files = new Map(), known = new Set(); let cur = null, last = 1, ses = null, side = 0;
  function file(n) {
    let L = files.get(n); if (L) return L; files.set(n, L = { name: n, list: null, texts: null });
    fetch(HOST.pkgUrl(KEY, `data/links_${n}.bin`)).then(r => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json(); }).then(j => { L.texts = j.texts; const D = WING_LIST[n], S = D.sets, first = p => Math.min(...p.s.map(k => (S[k] ? (D.place ? S[k].lw[3] : -S[k].lw[0]) + (S[k].net ? 20 : 0) : 99))); L.list = j.list.sort((a, b) => first(a) - first(b)); }).catch(e => { L.list = []; console.warn(`${KEY}: the programs of ${n} are not made ahead (${e.message || e})`); });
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
    else if (cur.at === 1) { if (!sendReady(m) && t0 - cur.t < 8000) return false; const q = CARD.prog(GL.renderer, m); if (q) { cur.had = known.has(q); known.add(q); } if (q && q.getUniforms) sendPlaces(q); cur.at = 2; }
    else { const q = CARD.prog(GL.renderer, m); try { if (q && dots(m, q)) sendDraw(o); } catch (e) { console.warn(`${KEY}: ${n} not drawn ahead`, e); } p.o = o; API.log.push([L.name + ' ' + p.n, Math.round(performance.now() - cur.t), Math.round(cur.own * 10) / 10]); last = cur.had ? 1 : performance.now(); cur = null; }
    const d = performance.now() - t0; if (cur) cur.own += d; STALLS.did(n, t0); return true;
  }
  const pick = (n, ok) => { const L = file(n), p = L.list && L.list.find(p => !p.o && ok(p)); if (p) { cur = { L, p, o: stand(L, p), at: 0, t: 0, own: 0 }; } return !!p; };
  // (a session begins or ends: are they still the ones a set would find? If not, all are made anew)
  function again() { let p = null; for (const L of files.values()) p = p || (L.list || []).find(q => q.o); if (!p) return; const m = p.o.material, q = CARD.prog(GL.renderer, m); sendAsk({ o: p.o, m }); if (CARD.prog(GL.renderer, m) !== q) free(); }
  function free() { for (const L of files.values()) for (const p of L.list || []) if (p.o) { p.o.geometry.dispose(); p.o.material.dispose(); p.o = null; } known.clear(); }
  const API = {
    on: false, force: false, missed: [], log: [], file, stand, get busy() { return !!cur; },
    step(o) {
      const now = performance.now(); if (STALLS.late) last = now; if (!API.on) return false; if (HOST.session !== ses) { ses = HOST.session; again(); } if (cur) return on();
      if (o.now) { const [n, fork, net, set] = o.now; if (!pick(n, p => (set ? p.s.includes(set) : wants(n, p, fork, net)))) return false; } else if (!o.soft || now - last < 1000 || (o.head > 4 && now - last < 6000) || !(o.order.some(n => pick(n, p => wants(n, p, '', false))) || o.order.some(n => pick(n, () => true)))) return false; last = now; return on();
    },
    *early(names, s) {
      const t0 = performance.now(), over = () => performance.now() - t0 > 1000 * s, todo = []; names.forEach(file); while (names.some(n => !file(n).list)) { if (over()) return; yield LOAD_WAIT; }
      for (const n of names) { const S = WING_LIST[n].sets, order = Object.keys(S).filter(k => !S[k].net).sort((a, b) => S[b].lw[0] - S[a].lw[0]); for (const p of file(n).list) { const r = Math.min(...p.s.map(k => (order.includes(k) ? order.indexOf(k) : 99))); if (r < 99 && !p.o) todo.push({ L: file(n), p, r }); } }
      // (where the driver makes them side by side, four are asked for at a time; else one alone, so that the card moves on between two)
      if (!side) side = GL.renderer.getContext().getExtension('KHR_parallel_shader_compile') ? 4 : 1; todo.sort((a, b) => a.r - b.r); const all = todo.length; while (todo.length && !over()) {
        const some = todo.splice(0, side).map(q => ({ L: q.L, p: q.p, o: stand(q.L, q.p), at: 0, t: 0, own: 0 })); for (const c of some) { cur = c; on(); yield LOAD_REST; } for (const c of some) { cur = c; while (cur) yield on() ? LOAD_REST : LOAD_WAIT; } PACE.part = Math.max(1 - todo.length / all, (performance.now() - t0) / 1000 / s);
      }
    },
    ready(n, fork, net) { if (!API.on) return true; const L = file(n); return !!L.list && !L.list.some(p => !p.o && wants(n, p, fork, net)); },
    share(n, fork, net) { const L = file(n); let a = 0, b = 0; if (L.list) for (const p of L.list) if (wants(n, p, fork, net)) { b++; if (p.o) a++; } return b ? a / b : L.list ? 1 : 0; },
    has(n, k) { if (!API.on) return true; const L = file(n); return !!L.list && !L.list.some(p => !p.o && p.s.includes(k)); },
    // a thing that never shows on our ways (programs.mjs found none that does with this text): its program is not asked for
    spare(n, m) { const L = file(n); return !!L.list && L.list.length > 0 && m.isShaderMaterial && !L.list.some(p => L.texts[p.v] === m.vertexShader && L.texts[p.f] === m.fragmentShader); },
    // a set's own thing as it comes: was its program among them
    met(id, m, q) { if (API.on && q && !known.has(q) && m.isShaderMaterial && m.name !== 'fx-threads-depth') { known.add(q); if (API.missed.length < 60) API.missed.push(id + ' ' + m.name); } },
    dispose() { cur = null; API.on = false; free(); for (const t in DOT) if (DOT[t]) DOT[t].dispose(); files.clear(); known.clear(); },
  };
  return API;
})();
