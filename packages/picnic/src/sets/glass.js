// The glass test (bench switch picnic.glass, read in look.js's tick; stage 2b of the plan for All the way in at the Cloud
// Forest fidelity, the Cloud Forest test scene, plan row CF): a helpers file, not a set (after the look in build.mjs's
// list); the person's update calls PGLASS.frame each frame. Until the switch is first on nothing here is made, fetched or
// drawn: the picnic is as it was. 1: the skin as glass with a rim, and inside it the organs of data/glass.bin
// (src/glass/gen_glass.mjs: the liver under the right ribs, the ribs with their cartilages, the breastbone and the spine,
// and the carved slab of wall round the window just below the right costal margin, its cut faces the skin, the fat's
// lobules, a fascia, the muscle's fascicles and the peritoneum, the liver at its floor); the shirt stays as it is (over
// the window and most of the organs), the skin under it (glass.bin's second mesh, which scene.bin never meshes) a glass
// layer of its own, seen there only at the sleeves' and the collar's openings (under the left hand neither file has
// cloth or skin: no view saw it, so glass 1 shows into the body there and is no picture to judge). 2: the same, and
// the shirt (with its buttons) turned to glass with the skin; the shorts and the jumper as they are. 3: the skin alone,
// the shirt left out (the shorts and the jumper as they are): one see-through layer everywhere, the organs in view (2
// against 3 is the shirt's layer, 0 against 3 the skin's; the owner's "skin alone and skin with the shirt", 21 December
// 2026). Back to 0: everything put back as it was. A bench job that sets picnic.glass, to any value (0 too: sw.arm,
// look.js), has it all made, fetched and sent to the card hidden, so a job's first glass stretch only turns it on; the
// layers change only once glass.bin has come (all of the glass at once, never the skin without its organs).
// One program for all of it (picnic.glass): the hero meshes' vertex stage as it is (breathing, PL_BREATH) and a fragment
// stage of its own, a glass layer or (uGMode 1) the organs, solid. Every material of it is see-through to three.js
// (transparent, premultiplied: one, one minus the source's alpha), so they share one program; the organs write depth and
// cover what is behind them (alpha 1 at full fade). Drawn after everything opaque, in this order (renderOrder): the organs
// (19), the skin under the shirt (20), the shirt (21), the skin (22): each layer over what lies under it, the layers
// writing no depth, each one's own triangles unsorted (one see-through layer where the skin is bare; under the shirt at
// glass 2 the shirt's and the skin's, the owner's choice, 21 December 2026; at glass 3 the skin's alone). Each layer:
// its own colour (the skin's paint, the shirt's linen) as a thin veil face on, thicker to the rim (alpha 0.10 to 0.45 for
// the skin), the world's glint on top, added; the window's column cut out of every layer, so the carved slab shows as it
// is. No fade by a head's nearness.
const PGLASS = (() => {
  const G = { made: false, on: 0, err: null, fetching: false, buf: null, head: null, vis: null, mats: [], U: null, skin: null, shirt: null, rest: null, under: null, organs: null };
  const GFS = `
uniform float uGMode;
uniform vec2 uGVeil;
uniform vec3 uWinC, uWinU, uWinR;
uniform vec2 uWinH;
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  float rough = max(vMisc.g, 0.05), nl = dot(N, uSunDir), nv = clamp(dot(N, V), 0.0, 1.0);
  vec3 alb = vTint.rgb * vTint.rgb;
  float ao = mix(1.0, vBake.r, uSw.z), sun = mix(1.0, vBake.g, uSw.z);
  vec3 gl = plGlint(N, V, rough, 0.04, ao, sun);
  if (uGMode > 0.5) {
    // the organs: solid and wet, the sun wrapped a little round the terminator (flesh), the hemisphere, the glint
    vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.30, 0.12, 0.08)) * sun + plHemi(N, ao)) + gl;
    gl_FragColor = vec4(plTone(col) * uA, uA);
  } else {
    // a glass layer: the window's column cut out (above its floor), a veil of the layer's colour thickening to the rim
    // (its occlusion halved: glass is not dark where the skin was), the glint (the sky and the sun, brightest at the rim)
    // added over it
    vec3 d = vP - uWinC;
    vec2 w = abs(vec2(dot(d, uWinU), dot(d, uWinR))) - uWinH;
    float cut = max(smoothstep(-0.0004, 0.0004, max(w.x, w.y)), step(d.y, -0.05)) * uA;
    float a = (uGVeil.x + uGVeil.y * pow(1.0 - nv, 3.0)) * cut;
    vec3 lit = alb * (uSunCol * max(nl, 0.0) * sun + plHemi(N, mix(1.0, ao, 0.5))), base = plTone(lit);
    gl_FragColor = vec4(base * a + max(plTone(lit + gl) - base, vec3(0.0)) * cut, a);
  }
}`;
  // a material of the glass program: the look's shared uniforms (by reference), the set's fade, the window's, its own
  function mat(set, o) {
    const P = PLOOK, m = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, P.U, { uA: set.uA, uUvBox: { value: new THREE.Vector4(0, 0, 1, 1) } }, G.U, { uGMode: { value: o.mode || 0 }, uGVeil: { value: new THREE.Vector2(o.veil[0], o.veil[1]) } }),
      defines: { PL_BREATH: 1 },
      vertexShader: P.VS + P.HERO_VS,
      fragmentShader: P.FS + P.HERO_IN + GFS,
      transparent: true, depthWrite: !!o.mode,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    m.name = 'picnic.glass';
    set.mats.push(m); G.mats.push(m);
    return m;
  }
  const mesh = (set, g, m, order) => { const o = new THREE.Mesh(g, m); o.name = 'glass.' + order; o.renderOrder = order; o.visible = false; set.group.add(o); return o; };
  // the cloth's triangles in two: the shirt and its buttons (each triangle's region its last vertex's, as the program reads
  // it), the shorts and the jumper; each a geometry of its own over the cloth's own attributes (sent to the card once)
  function split(g) {
    const idx = g.index.array, misc = g.attributes.aMisc.array, a = [], b = [];
    for (let q = 0; q < idx.length; q += 3) { const r = misc[4 * idx[q + 2]]; (r === 10 || r === 13 ? a : b).push(idx[q], idx[q + 1], idx[q + 2]); }
    const part = list => {
      const s = new THREE.BufferGeometry();
      for (const k in g.attributes) s.setAttribute(k, g.attributes[k]);
      s.setIndex(new THREE.BufferAttribute(Uint16Array.from(list), 1)); s.boundingSphere = g.boundingSphere; s.userData = g.userData;
      return s;
    };
    return { shirt: part(a), rest: part(b) };
  }
  // first on: the skin's and the shirt's glass over scene.bin's own geometries, the shorts and jumper with the cloth's own
  // material; glass.bin asked for (its meshes added when it comes)
  function make(set, M) {
    G.made = true;
    if (!M.skin.geometry.index || !M.cloth.geometry.index) { G.err = new Error('no scene'); return; }
    G.vis = { skin: M.skin.visible, cloth: M.cloth.visible };
    G.U = { uWinC: { value: new THREE.Vector3(0, -9, 0) }, uWinU: { value: new THREE.Vector3(1, 0, 0) }, uWinR: { value: new THREE.Vector3(0, 0, 1) }, uWinH: { value: new THREE.Vector2(-1, -1) } };   // (no window until glass.bin comes)
    const parts = split(M.cloth.geometry);
    G.skin = mesh(set, M.skin.geometry, mat(set, { veil: [0.10, 0.35] }), 22);
    G.shirt = mesh(set, parts.shirt, mat(set, { veil: [0.14, 0.35] }), 21);
    G.rest = mesh(set, parts.rest, M.cloth.material, M.cloth.renderOrder);
    G.fetching = true;
    fetch(pkgUrl('data/glass.bin')).then(r => { if (!r.ok) throw new Error('glass.bin: ' + r.status); return r.arrayBuffer(); })
      .then(b => { G.buf = b; }, e => { G.err = e; console.warn('picnic: no glass', e); });
  }
  // glass.bin come: the organs (solid) and the skin under the shirt, and the window
  function add(set) {
    const P = PLOOK, head = P.parse(G.buf), w = head.header.window;
    G.head = head.header;
    G.U.uWinC.value.fromArray(w.c); G.U.uWinU.value.fromArray(w.u); G.U.uWinR.value.fromArray(w.r); G.U.uWinH.value.fromArray(w.h);
    G.organs = mesh(set, P.geoFrom(G.buf, head, 'organs'), mat(set, { mode: 1, veil: [1, 0] }), 19);
    G.under = mesh(set, P.geoFrom(G.buf, head, 'under'), mat(set, { veil: [0.08, 0.30] }), 20);
    G.buf = null;
    // the one program linked now, with the scene's lights (compileLate), not in the frame that first shows it; the new
    // meshes sent to the card one a frame (PRIME's queue, which the bench's build wait reads) while they are still hidden
    // when a job armed the glass at 0
    if (typeof compileLate === 'function') for (const o of [G.skin, G.shirt, G.rest, G.organs, G.under]) compileLate(o);
    if (typeof PRIME !== 'undefined' && !PRIME.off) PRIME.q.push(G.shirt, G.rest, G.organs, G.under);
  }
  // each frame (the person's update): which layers show; nothing at all until picnic.glass is first on or a job arms it
  // (sw.arm); the layers as at 0 until glass.bin has come (or failed: then the skin's and the shirt's glass alone)
  function frame(set, sw, M) {
    const g = sw.glass;
    if (!G.made) { if (!g && !sw.arm) return; make(set, M); }
    if (!G.vis) return;
    if (G.buf) add(set);
    const one = g >= 1 && !!(G.organs || G.err), cloth = one && g >= 2;
    M.skin.visible = one ? false : G.vis.skin;
    M.cloth.visible = cloth ? false : G.vis.cloth;
    G.skin.visible = one; G.shirt.visible = cloth && g === 2; G.rest.visible = cloth;
    G.rest.renderOrder = M.cloth.renderOrder;
    if (G.organs) G.organs.visible = G.under.visible = one;
    G.on = g;
  }
  return { G, frame };
})();
if (typeof module !== 'undefined') module.exports = PGLASS;
