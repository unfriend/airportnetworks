// The real Earth close up (a page's, never a headset's): the land as finely as it was measured, fetched only when a viewer
// comes near (data/near/, a tile of 15 degrees a file: src/data/bake_near.py) and laid into the ground as it arrives.
//   NEAR.make(W) -> { u, its uniforms; mesh(material); look(renderer, camera), once a drawn frame; settled() }
//   NEAR.VERT, NEAR.FRAG: what the ground's two programs read of it
// The tiles round the place looked at are drawn into one picture, 1792 x 1792, flat at that place and finest there: a texel
// is 1.6 km in its middle, as the tiles' own, and grows outwards as the way to the eye does (sinh), so one picture serves from 0.6 radii down to
// the ground. When the view has moved on a new one is drawn round the new place, unseen, and the first fades into it; a
// tile that comes in late grows into the picture that is there. Beside its colours (rgb, a: how much of a tile is there) the
// picture holds the ground's fall east and north, the way to the water's edge and the night's lights; two smaller ones the
// height of the coarse mesh and what the fine height adds to it (none under an airfield, which stands on the coarse one),
// and a third the light: how far the sun is hidden behind other mountains, and how much of the sky.
// The near mesh, a disc finest in its middle too, stands where the coarse one is cut out, and at its rim is as high.
const NEAR = (() => {
  const REACH = 0.50, BEND = 0.10, SIZE = 1792, FINE = 1024, LIGHT = 768, DISC = 0.30, DBEND = 0.045, RINGS = 400, IN = 0.62, OUT = 0.75, TILES = 6, KEEP = 25;
  const ash = x => Math.log(x + Math.sqrt(x * x + 1)), K = ash(REACH / BEND), DK = ash(DISC / DBEND), G = v => v.toFixed(6), soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // the picture's own flat place: p by the rows of its frame (east, north, up at its middle) and back
  const FLAT = `
const float BEND = ${G(BEND)}, KB = ${G(K)};
vec2 flatAt(vec3 q) { float r = length(q.xy); return q.xy * (r > 1e-5 ? asinh(r / BEND) / r : 1.0 / BEND) / KB; }      // -1 to 1 across the picture
vec3 roundAt(vec2 u) { float l = length(u), r = BEND * sinh(l * KB); return vec3(u * (l > 1e-5 ? r / l : BEND * KB), sqrt(max(1.0 - r * r, 0.0))); }
`;
  const VERT = FLAT + `
uniform mat3 uN0, uN1; uniform vec4 uNear; uniform float uDisc; uniform sampler2D tC0, tC1, tH0, tH1;
// the near mesh's points: xy, a place in its disc. Its height: the coarse mesh's there, and what the tiles add
vec3 nearPoint(vec2 u, out float h) {
  float l = length(u), r = ${G(DBEND)} * sinh(l * ${G(DK)}); vec3 q = vec3(u * (l > 1e-5 ? r / l : 0.0), sqrt(1.0 - r * r)), p = q * uN0;
  vec2 a = flatAt(q) * 0.5 + 0.5, c = textureLod(tC0, a, 0.0).rg; float d = textureLod(tH0, a, 0.0).r;
  if (uNear.x > 0.0) { vec2 b = flatAt(uN1 * p) * 0.5 + 0.5; c = mix(c, textureLod(tC1, b, 0.0).rg, uNear.x); d = mix(d, textureLod(tH1, b, 0.0).r, uNear.x); }
  h = max(c.r + d * c.g * uNear.y * (1.0 - smoothstep(0.80, 0.95, l)), 0.0); return p;
}
`;
  const FRAG = FLAT + `
#define NEAR_CUT ${G(Math.pow(DBEND * Math.sinh(0.97 * DK), 2))}
uniform mat3 uN0, uN1; uniform vec4 uNear; uniform float uDisc; uniform sampler2D tN0, tN1, tD0, tD1, tL0, tL1;
// what the near pictures say at p: how much of them is there, 0 to 1; colour, fall (as the coarse map's), water, lights, light
float nearAt(vec3 p, out vec3 col, out vec4 dat, out vec2 lit) {
  vec3 q = uN0 * p; vec2 u = flatAt(q), a = u * 0.5 + 0.5; float m = q.z > 0.3 ? 1.0 - smoothstep(0.80, 0.98, length(u)) : 0.0;
  vec4 c = texture(tN0, a) * m; dat = texture(tD0, a) * m; lit = texture(tL0, a).rg;
  if (uNear.x > 0.0) { q = uN1 * p; u = flatAt(q); a = u * 0.5 + 0.5; m = q.z > 0.3 ? 1.0 - smoothstep(0.80, 0.98, length(u)) : 0.0; c = mix(c, texture(tN1, a) * m, uNear.x); dat = mix(dat, texture(tD1, a) * m, uNear.x); lit = mix(lit, texture(tL1, a).rg, uNear.x); }
  float w = max(c.a, 1e-3); col = c.rgb / w; dat /= w; vec2 g = (dat.rg * 255.0 - 128.0) / 127.0; dat.rg = 1.5 * g / sqrt(max(1.0 - g * g, 0.05)); dat.b = (dat.b * 255.0 - 128.0) / 127.0; return c.a;
}
`;
  const SAME = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', AXES = [[2, -1, 1, -1, 0, 1], [2, 1, 1, -1, 0, -1], [0, 1, 2, 1, 1, 1], [0, 1, 2, -1, 1, -1], [0, 1, 1, -1, 2, 1], [0, -1, 1, -1, 2, -1]];
  // a cube face's rows: across, down, out of it (as the maps' faces are read)
  const face = f => { const a = AXES[f], m = new THREE.Matrix3(), e = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let k = 0; k < 3; k++) e[3 * k + a[2 * k]] = a[2 * k + 1]; return m.set(...e); };

  function make(W, SURF) {
    const { U, L } = W, _d = new THREE.Vector3(), _e = new THREE.Vector3(), _m = new THREE.Matrix4(), _m3 = new THREE.Matrix3(), _sun = new THREE.Vector3(2, 0, 0);
    const black = new THREE.DataTexture(new Uint8Array(4), 1, 1); black.needsUpdate = true;
    const u = { uN0: { value: new THREE.Matrix3() }, uN1: { value: new THREE.Matrix3() }, uNear: { value: new THREE.Vector4(0, 0, 0, 0) } };      // x: how far the second picture has come in, y: how much of the fine height stands, z: 1 the near mesh is there, w: 1 a picture is
    for (const k of ['tN', 'tD', 'tL', 'tC', 'tH']) for (const i of [0, 1]) u[k + i] = { value: black };
    const U0 = [u.tN0, u.tD0, u.tL0, u.tC0, u.tH0], U1 = [u.tN1, u.tD1, u.tL1, u.tC1, u.tH1], hang = (a, q) => { a[0].value = q.pic.textures[0]; a[1].value = q.pic.textures[1]; a[2].value = q.light.texture; a[3].value = q.mesh.texture; a[4].value = q.high.texture; };
    let P = null, J = null, list = null, asked = false, away = 0, was = 0, disc = null, tiles = new Map(), open = 0, sick = 0;

    // ---- what draws into the pictures: a triangle over all of one, a tile's texels, the coarse mesh, the airfields, the light
    const cam = new THREE.Camera(), sc = new THREE.Scene(), tri = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const tex = (w, h, f) => { const t = new THREE.Texture(); t.format = f; t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.unpackAlignment = 1; return t; };
    const pass = (fs, un, o = {}) => new THREE.ShaderMaterial(Object.assign({ vertexShader: SAME, fragmentShader: 'precision highp float;\n' + FLAT + fs, uniforms: un, depthTest: false, depthWrite: false, side: THREE.DoubleSide }, o));
    // (a tile comes in by degrees: each time it is drawn a share of what is there gives way, the share the blend's own number)
    const grown = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendAlpha: 1 };
    const IN_TILE = n => `
uniform mat3 uAt, uFace; uniform vec2 uTile;
bool inTile(out vec2 x) {
  vec2 u = gl_FragCoord.xy / ${n.toFixed(1)} * 2.0 - 1.0; vec3 m = uFace * (roundAt(u) * uAt); x = (atan(m.xy / max(m.z, 1e-4)) * 1.27323954 + 1.0) * ${(TILES / 2).toFixed(1)} - uTile;
  return dot(u, u) < 1.0 && m.z > 0.2 && x.x >= 0.0 && x.y >= 0.0 && x.x <= 1.0 && x.y <= 1.0;
}
`;
    const uAt = { value: null }, uFace = { value: null }, uTile = { value: new THREE.Vector2() };
    function build(r) {
      const rt = (n, o) => new THREE.WebGLRenderTarget(n, n, Object.assign({ depthBuffer: false, stencilBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false }, o));
      const one = () => {
        const pic = rt(SIZE, { count: 2, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }), mesh = rt(FINE, { type: THREE.HalfFloatType, format: THREE.RGFormat }), high = rt(FINE, { type: THREE.HalfFloatType, format: THREE.RGFormat }), light = rt(LIGHT, { format: THREE.RGFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
        return { pic, mesh, high, light, at: new THREE.Matrix3(), c: new THREE.Vector3(), has: new Map(), all: [pic, mesh, high, light], full: false };
      };
      J = { col: tex(1024, 1024, THREE.RGBAFormat), fall: tex(2048, 1024, THREE.RedFormat), misc: tex(2048, 1024, THREE.RedFormat), high: tex(512, 512, THREE.RedFormat) };
      const jt = { tCol: { value: J.col }, tFall: { value: J.fall }, tMisc: { value: J.misc }, tHigh: { value: J.high }, uAt, uFace, uTile };
      J.tile = pass(IN_TILE(SIZE) + `
uniform sampler2D tCol, tFall, tMisc; layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oD;
vec4 four(vec2 x, float l) { vec2 y = x * vec2(0.5, 1.0), z = y + vec2(0.5, 0.0); return vec4(textureLod(tFall, y, l).r, textureLod(tFall, z, l).r, textureLod(tMisc, y, l).r, textureLod(tMisc, z, l).r); }
void main() {
  vec2 x; bool here = inTile(x); x = (x * 1020.0 + 2.0) / 1024.0; vec2 dx = dFdx(x), dy = dFdy(x); if (!here) discard;
  float lod = clamp(log2(max(length(dx), length(dy)) * 1024.0), 0.0, 1.5);
  // (each a little sharper than it was kept, by what sets it off from its neighbours: twice drawn over, it has lost some)
  float k = 0.6 * (1.0 - smoothstep(0.3, 1.2, lod)); vec2 q = vec2(1.0 / 1024.0, 0.0);
  vec3 c = textureGrad(tCol, x, dx, dy).rgb, cs = (textureGrad(tCol, x + q.xy, dx, dy).rgb + textureGrad(tCol, x - q.xy, dx, dy).rgb + textureGrad(tCol, x + q.yx, dx, dy).rgb + textureGrad(tCol, x - q.yx, dx, dy).rgb) * 0.25;
  vec4 d = four(x, lod), ds = (four(x + q.xy, lod) + four(x - q.xy, lod) + four(x + q.yx, lod) + four(x - q.yx, lod)) * 0.25;
  oC = vec4(clamp(c + (c - cs) * k * 1.5, 0.0, 1.0), 1.0); oD = clamp(d + (d - ds) * vec4(k, k, 0.0, k * 0.7), 0.0, 1.0);
}`, jt, Object.assign({ glslVersion: THREE.GLSL3 }, grown));
      J.rise = pass(IN_TILE(FINE) + `
uniform sampler2D tHigh;
void main() { vec2 x; if (!inTile(x)) discard; float d = (texture(tHigh, (x * 510.0 + 1.0) / 512.0).r * 255.0 - 128.0) / 127.0; gl_FragColor = vec4(d * abs(d) * 0.008, 1.0, 0.0, 1.0); }`, jt, grown);
      J.coarse = pass(`
varying float vB; varying vec3 vQ;
void main() { if (vB > 0.0) discard; gl_FragColor = vec4(length(vQ) - 1.0, 1.0, 0.0, 1.0); }`, { uAt }, { vertexShader: FLAT + `
attribute float aH; uniform mat3 uAt; varying float vB; varying vec3 vQ;
void main() { vec3 q = uAt * position; vB = step(q.z, 0.5); vQ = position * (1.0 + aH); gl_Position = vec4(flatAt(q), 0.0, 1.0); }` });
      // (an airfield lies on the coarse mesh, and everything that flies starts there: round it the fine height gives way)
      J.pads = pass(`
varying vec2 vX;
void main() { gl_FragColor = vec4(1.0, smoothstep(0.42, 1.0, length(vX)), 1.0, 1.0); }`, { uAt }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vertexShader: FLAT + `
attribute vec4 aP, aS; uniform mat3 uAt; varying vec2 vX;
void main() {
  vec3 e = normalize(vec3(aP.z, 0.0, -aP.x) + vec3(1e-5, 0.0, 0.0)), q = uAt * normalize(aP.xyz + (e * position.x + cross(aP.xyz, e) * position.y) * (0.0022 + 1.1 * aS.z)); vX = position.xy;
  gl_Position = q.z < 0.6 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(flatAt(q), 0.0, 1.0);
}` });
      // the light: from each place a way is followed towards the sun, and shorter ones all round, over the ground as it is drawn
      J.light = pass(`
uniform mat3 uAt; uniform vec3 uSun; uniform sampler2D tC, tH;
float high(vec3 p) { vec2 a = flatAt(uAt * p) * 0.5 + 0.5, c = texture(tC, a).rg; return c.r + texture(tH, a).r * c.g; }
void main() {
  vec2 u = gl_FragCoord.xy / ${LIGHT.toFixed(1)} * 2.0 - 1.0; if (dot(u, u) > 1.0) discard;
  vec3 p = roundAt(u) * uAt, e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)), n = cross(p, e); float h = high(p), mu = dot(p, uSun), sky = 0.0, sun = 1.0, step0 = 0.00035 * (1.0 + length(roundAt(u).xy) / BEND);
  vec3 t = normalize(uSun - p * mu + vec3(1e-5)); float up = max(mu, 0.015) / sqrt(max(1.0 - mu * mu, 0.01)), s = step0;
  for (int i = 0; i < 26; i++) { float d = high(normalize(p + t * s)) - h - s * up - s * s * 0.5; sun = min(sun, 1.0 - clamp(d / (s * 0.085 + 0.00012) + 0.5, 0.0, 1.0)); s *= 1.19; s += step0 * 0.35; }
  for (int k = 0; k < 8; k++) { float a = float(k) * 0.7854 + 0.3, m = 0.0; vec3 d = e * cos(a) + n * sin(a); s = step0 * 1.6; for (int i = 0; i < 5; i++) { m = max(m, (high(normalize(p + d * s)) - h) / s); s *= 1.9; } sky += 1.0 - m / sqrt(1.0 + m * m); }
  gl_FragColor = vec4(sun, sky / 8.0, 0.0, 1.0);
}`, { uAt, uSun: U.uSun, tC: { value: null }, tH: { value: null } }, grown);
      const sq = new THREE.InstancedBufferGeometry(), D = PORTS.D; sq.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); sq.setIndex([0, 1, 2, 2, 1, 3]);
      sq.setAttribute('aP', new THREE.InstancedBufferAttribute(D.P, 4)); sq.setAttribute('aS', new THREE.InstancedBufferAttribute(D.S, 4)); sq.instanceCount = D.P.length / 4;
      const add = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; sc.add(o); return o; };
      J.o = { all: add(tri, J.tile), mesh: add(L.mesh, J.coarse), pads: add(sq, J.pads) }; J.sq = sq;
      P = [one(), one()];
      // (their programs, made beside the page's work: it goes on drawing meanwhile)
      const w = r.getRenderTarget(), all = new THREE.Scene(), j = J, ok = () => { j.ready = true; }; for (const k of ['tile', 'rise', 'coarse', 'light']) all.add(new THREE.Mesh(tri, J[k])); all.add(new THREE.Mesh(sq, J.pads));
      r.setRenderTarget(P[0].high); if (r.extensions.has('KHR_parallel_shader_compile')) r.compileAsync(all, cam).then(ok, ok); else { r.compile(all, cam); ok(); } r.setRenderTarget(w);
    }
    // one thing drawn into one picture (only: [x, y, width, height] of it, 0 to 1)
    function wipe(r, t, v) { const w = r.getRenderTarget(), a = r.getClearAlpha(); r.getClearColor(_c); t.scissorTest = false; r.setRenderTarget(t); r.setClearColor(v ? 0xffffff : 0, v); r.clear(true, false, false); r.setClearColor(_c, a); r.setRenderTarget(w); }
    function draw(r, o, m, t, only) {
      const w = r.getRenderTarget(), ac = r.autoClear; for (const k in J.o) J.o[k].visible = false; o.visible = true; o.material = m; r.autoClear = false;
      if (only) { t.scissorTest = true; t.scissor.set(Math.floor(only[0] * t.width), Math.floor(only[1] * t.height), Math.ceil(only[2] * t.width) + 1, Math.ceil(only[3] * t.height) + 1); } else t.scissorTest = false;
      r.setRenderTarget(t); r.render(sc, cam); r.setRenderTarget(w); r.autoClear = ac;
    }
    const at = (q, c) => { _e.set(c.z, 0, -c.x); if (_e.lengthSq() < 1e-6) _e.set(1, 0, 0); _e.normalize(); const n = _d2.crossVectors(c, _e); q.at.set(_e.x, _e.y, _e.z, n.x, n.y, n.z, c.x, c.y, c.z); q.c.copy(c); }, _d2 = new THREE.Vector3(), _d3 = new THREE.Vector3(), _c = new THREE.Color();

    // ---- the tiles: { f, i, j, c its middle, rows, buf (its file), pic (its four pictures, read), state 0 not here, 1 asked, 2 here, -1 none }
    function tile(name) {
      const f = +name[0], i = +name[1], j = +name[2], rows = face(f), m = rows.elements, s = Math.tan(((i + 0.5) / TILES * 2 - 1) * Math.PI / 4), t = Math.tan(((j + 0.5) / TILES * 2 - 1) * Math.PI / 4);
      const c = new THREE.Vector3(m[0] * s + m[1] * t + m[2], m[3] * s + m[4] * t + m[5], m[6] * s + m[7] * t + m[8]).normalize(); return { name, f, i, j, c, rows, buf: null, pic: null, busy: false, state: 0 };
    }
    const get = f => fetch(pkgUrl('data/near/' + f)).then(r => { if (!r.ok) throw new Error(f + ': HTTP ' + r.status); return r; });
    function ask() {
      if (!asked) { asked = true; get('tiles.json').then(r => r.json()).then(a => { list = a.map(tile); for (const t of list) tiles.set(t.name, t); }).catch(e => { asked = false; sick = performance.now(); }); }
      if (!list) return;
      while (open < 3) {
        let b = null, d = Math.cos(REACH + 0.10); for (const t of list) if (!t.state) { const x = t.c.dot(_d); if (x > d) { d = x; b = t; } }
        if (!b) return; b.state = 1; open++;
        get(b.name + '.bin').then(r => r.arrayBuffer()).then(x => { b.buf = x; b.state = 2; open--; }, e => { open--; b.state = 0; sick = performance.now(); console.warn('the near ground: ' + (e.message || e)); });
      }
    }
    // (its pictures read, off the page's own thread; let go once they are on the card)
    function read(t) {
      if (t.busy || t.pic || t.state < 0) return; t.busy = true; const a = [];      // (state -1: a tile that cannot be read; the ground does without it)
      const lost = e => { t.busy = false; t.state = -1; t.buf = null; console.warn('the near ground: ' + (e.message || e)); };
      try {
        const n = new Uint32Array(t.buf, 0, 4); let o = 16;
        for (let k = 0; k < 4; k++) { a.push(createImageBitmap(new Blob([new Uint8Array(t.buf, o, n[k])], { type: 'image/avif' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); o += n[k]; }
      } catch (e) { for (const p of a) p.catch(() => {}); lost(e); return; }
      Promise.all(a).then(p => { t.pic = gone ? null : p; t.busy = false; }, lost);
    }
    let held = null;      // (the tile whose texels are on the card)
    function load(t) {
      if (held === t) return; const v = [J.col, J.fall, J.misc, J.high];
      v.forEach((x, k) => { const b = t.pic[k]; x.image = b; x.needsUpdate = true; x.onUpdate = () => { if (b.close) b.close(); }; }); t.pic = null; held = t;
    }
    // which part of a picture a tile covers, or null
    const bx = [0, 0, 1, 1];
    function box(t, q) {
      const m = t.rows.elements, a = q.at.elements; let x0 = 2, y0 = 2, x1 = -2, y1 = -2;
      for (let k = 0; k < 32; k++) {
        const s = k % 8 / 8, e = k >> 3, i = t.i + (e === 0 ? s : e === 1 ? 1 : e === 2 ? 1 - s : 0), j = t.j + (e === 0 ? 0 : e === 1 ? s : e === 2 ? 1 : 1 - s), S = Math.tan((i / TILES * 2 - 1) * Math.PI / 4), T = Math.tan((j / TILES * 2 - 1) * Math.PI / 4);
        const px = m[0] * S + m[1] * T + m[2], py = m[3] * S + m[4] * T + m[5], pz = m[6] * S + m[7] * T + m[8], l = 1 / Math.hypot(px, py, pz), qx = (a[0] * px + a[3] * py + a[6] * pz) * l, qy = (a[1] * px + a[4] * py + a[7] * pz) * l, qz = (a[2] * px + a[5] * py + a[8] * pz) * l;
        const r = Math.hypot(qx, qy), w = (r > 1e-6 ? ash(r / BEND) / r / K : 1 / BEND / K) * (qz < 0 ? 3 : 1); x0 = Math.min(x0, qx * w); x1 = Math.max(x1, qx * w); y0 = Math.min(y0, qy * w); y1 = Math.max(y1, qy * w);
      }
      const lo = v => Math.max(0, v * 0.5 + 0.5 - 0.006), hi = v => Math.min(1, v * 0.5 + 0.5 + 0.006); bx[0] = lo(x0); bx[1] = lo(y0); bx[2] = hi(x1) - bx[0]; bx[3] = hi(y1) - bx[1]; return bx[2] > 0 && bx[3] > 0 ? bx : null;
    }
    function put(r, t, q, share) {
      load(t); const b = box(t, q); q.has.set(t, share >= 1 ? 1 : 0.5); if (!b) return;
      uAt.value = q.at; uFace.value = t.rows; uTile.value.set(t.i, t.j); J.tile.blendAlpha = J.rise.blendAlpha = share; draw(r, J.o.all, J.tile, q.pic, b); draw(r, J.o.all, J.rise, q.high, b);
    }
    function start(r, q, c) {
      at(q, c); q.has.clear(); q.full = false; uAt.value = q.at; wipe(r, q.pic, 0); wipe(r, q.high, 0); wipe(r, q.light, 1);
      draw(r, J.o.mesh, J.coarse, q.mesh); draw(r, J.o.pads, J.pads, q.mesh);
    }
    // (the light is worked out a quarter of the picture a frame)
    const strip = [0, 0, 1, 0.25]; let quarter = 0;
    function shine(r, q, share) { strip[1] = (quarter = (quarter + 1) % 4) / 4; uAt.value = q.at; J.light.uniforms.tC.value = q.mesh.texture; J.light.uniforms.tH.value = q.high.texture; J.light.blendAlpha = share; draw(r, J.o.all, J.light, q.light, strip); }
    // the nearest tile that is here and not yet in this picture
    function next(q) { let b = null, d = Math.cos(REACH + 0.18); if (list) for (const t of list) if (t.state === 2 && q.has.get(t) !== 1) { const x = t.c.dot(q.c); if (x > d) { d = x; b = t; } } return b; }

    // ---- once a drawn frame
    let gone = false, A = 0, back = false, mixing = 0, lit = 0, last = 0, coming = null, came = 0, ease = 0, near = 0;
    function look(r, cam2) {
      if (gone) return;
      const now = performance.now(), dt = Math.min((now - was) / 1000, 0.35), seen = disc && disc.visible; was = now;      // (what is made visible here is drawn from the next frame on)
      const e = W.eye, E = cam2.matrixWorld.elements; _d.set(-E[8], -E[9], -E[10]).applyMatrix3(_m3.setFromMatrix4(_m.copy(W.set.group.matrixWorld).invert())).normalize();
      const b = e.dot(_d), q2 = b * b - (e.lengthSq() - 1), far = q2 > 0 ? -b - Math.sqrt(q2) : Math.max(-b, 0), n = W.xr || W.dist < 1 ? 9 : Math.min(far, 3 * (W.dist - 1) + 0.02);
      _d.multiplyScalar(n < 9 ? n : 0).add(e).normalize(); near = n;
      // (the picture's middle: the place looked at, or for a view that leans, some way from it towards the ground below the eye)
      if (n < 9) { _d3.copy(e).normalize().sub(_d); _d.addScaledVector(_d3, 0.42 * (1 - 0.6 * soft(0.12, 0.6, n)) * Math.min(1, 0.45 / Math.max(_d3.length(), 0.01))).normalize(); } u.uNear.value.y = 1 - soft(0.24, 0.58, n);
      if (n > OUT) { away += dt; u.uNear.value.z = u.uNear.value.w = 0; if (disc) disc.visible = false; if (P && away > KEEP) free(); return; }
      if (P && P[A].c.lengthSq() && !r.properties.get(P[A].pic).__webglFramebuffer) free();      // (the card lost everything, a laptop's sleep: drawn anew)
      if (!P && n > IN) return;
      away = 0; if (!P) { if (sick && now - sick < 10000) return; build(r); }
      if (!sick || now - sick > 10000) ask();
      if (!list || !J.ready) return;
      const f = P[A], g = P[1 - A]; ease = Math.max(0, ease - dt);
      if (!f.c.lengthSq()) { if (!next({ has: f.has, c: _d })) return; start(r, f, _d); }
      const far2 = 1 - f.c.dot(_d), lim = Math.min(Math.max(0.30 * n, 0.018), 0.16), moved = far2 > lim * lim / 2;
      if (mixing > 0) {      // the second picture comes in over the first
        mixing = Math.min(1, mixing + dt / 0.5); if (mixing >= 1) { A = 1 - A; mixing = 0; back = false; f.has.clear(); }
      } else if (back || (moved && !coming)) {      // it is drawn, unseen: what the first has at once, a tile a frame
        if (!back) { back = true; start(r, g, _d); }
        let t = null; for (const [x, k] of f.has) if (k === 1 && x.state === 2 && !g.has.get(x) && x.c.dot(g.c) > Math.cos(REACH + 0.18)) { t = x; break; }
        if (t) { if (held === t || t.pic) put(r, t, g, 1); else read(t); } else { shine(r, g, 1); if (++lit > 3) { lit = 0; mixing = 1e-3; } }
      } else {      // a tile that is here and not yet in the picture grows into it
        if (coming && coming.state < 0) coming = null;
        if (!coming) { coming = next(f); came = 0; }
        if (coming) {
          const t = coming; if (!(held === t || t.pic)) read(t); else { const d = Math.min(1, dt / 0.35), left = 1 - came; came = Math.min(1, came + d); put(r, t, f, left > d ? d / left : 1); if (came >= 1) coming = null; ease = 0.8; }
          const t2 = next(f); if (t2 && t2 !== t) read(t2);
        }
        if (_sun.distanceToSquared(U.uSun.value) > 1e-6) { ease = Math.max(ease, 0.35); _sun.copy(U.uSun.value); }
        if (ease > 0) { shine(r, f, Math.min(1, dt * 20)); last = 4; } else if (last > 0) { last--; shine(r, f, 1); }
      }
      const o = P[A], w = P[1 - A], v = u.uNear.value; v.x = mixing > 0 ? soft(0, 1, mixing) : 0; v.z = seen && o.has.size && v.y > 0 ? 1 : 0; v.w = o.has.size ? 1 - soft(0.56, OUT, n) : 0; disc.visible = o.has.size > 0 && v.y > 0;
      u.uN0.value.copy(o.at); u.uN1.value.copy(w.at); hang(U0, o); hang(U1, w);
    }
    // the near mesh: a square of rings laid on a disc, finest in its middle
    function mesh(mat) {
      const N = RINGS, p = new Float32Array((N + 1) * (N + 1) * 3), ix = new Uint32Array(N * N * 6); let k = 0;
      for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const a = x / N * 2 - 1, b = y / N * 2 - 1, l = Math.hypot(a, b) || 1, m = Math.max(Math.abs(a), Math.abs(b)) / l; p[k++] = a * m; p[k++] = b * m; p[k++] = 0; }
      k = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x, b = a + N + 1, f = (x < N / 2) === (y < N / 2); ix[k++] = a; ix[k++] = a + 1; ix[k++] = f ? b + 1 : b; ix[k++] = f ? a : a + 1; ix[k++] = b + 1; ix[k++] = b; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array((N + 1) * (N + 1)), 1)); g.setIndex(new THREE.BufferAttribute(ix, 1));
      disc = new THREE.Mesh(g, mat); disc.name = 'near ground'; disc.renderOrder = 0; disc.frustumCulled = false; disc.visible = false;
      g.addEventListener('dispose', () => { free(); black.dispose(); tri.dispose(); tiles.clear(); list = []; gone = true; }); return disc;      // (the story is closed: its scene's shapes are let go, and with this one everything here)
    }
    function free() {
      if (!P) return; for (const q of P) for (const t of q.all) t.dispose(); for (const k of ['col', 'fall', 'misc', 'high', 'tile', 'rise', 'coarse', 'pads', 'light', 'sq']) J[k].dispose(); J.o.mesh.geometry = tri; sc.clear();
      for (const k in u) if (k[0] === 't') u[k].value = black; u.uNear.value.set(0, 0, 0, 0); if (disc) disc.visible = false; for (const t of tiles.values()) { if (t.pic) for (const b of t.pic) if (b.close) b.close(); t.pic = null; }
      P = J = held = coming = null; back = false; mixing = came = lit = last = A = 0;
    }
    return { u, look, mesh,
      // (for a tool that takes pictures: true once nothing more is on its way for the place looked at)
      settled: () => near > IN || (!!P && !!list && !open && !next(P[A]) && !coming && !back && !mixing && !ease && !last && !list.some(t => !t.state && t.c.dot(_d) > Math.cos(REACH + 0.10))) };
  }
  return { make, VERT, FRAG };
})();
