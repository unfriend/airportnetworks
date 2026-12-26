// The Earth this story stands on: measured relief, the land's real colours, the sea with the sun's sheen, one real day's clouds,
// the cities' lights and the air. A helpers file, not a set. It is the globe of The living network (packages/airports3d:
// sets/air.js, earth.js, world.js, by the same authors), less what only that story needs (its near ground, airports, routes, planes,
// ships, communities), turned into this story's frame and light. When the branch airports-3d is joined, the two copies
// become one: the maps are the same files already (packages/future/src/notes/planet.md).
//   PLANET.prep(ms)      the maps fetched and read, a piece a call; true when all is there: SETS.<name>.prep asks it beside MODELS.prep
//   PLANET.make(K, set, { face, radius, drift, web })   one planet, the longitude `face` towards you (+z), east to the right (+x), north up:
//     web                (if wanted) light of the caller's own on the ground, in the same draw: { uniforms, head: GLSL with vec3 webLight(place, flatness) };
//                        with lamp: true head has vec3 webLamp(place, light) too: what becomes of the cities' own light there (its colour, its strength)
//     group              add it to the set's group (or to a group of the set that turns or moves)
//     update(o, t)       o: { sun: [lat, lon] where the sun stands overhead, up 0 to 1 the planet comes up out of the dark (0: nothing is
//                        drawn), night 0 to 1 how bright the moon is over the dark side, dim 0 to 1 the Earth steps back for what is drawn
//                        on it, cloud 0 to 1 the clouds' share, lamps 0 to 1 the cities' lights, the great ones first, moon: [r, g, b] the moonlight's tint (1, 1, 1),
//                        flat 0 to 1 how far the Earth is unrolled into a flat map about Chicago, sheet: the bend's table (ROLL.table; both 0 and unread: a ball),
//                        eve 0 to 1 night falls all over it }; keep one o
//     dir(la, lo, o)     a place's direction in the group's parent frame; height(la, lo) how far the drawn ground stands over the sphere
//                        there, in radii (a hair under 0 on the open sea, whose triangles are wide, to about 0.019); place(la, lo, lift, o) the point itself, lift radii over the ground
//     under              GLSL for threads that lie under the clouds: { head, uniforms }, planetClear(n) (1 clear, 0 thick cloud over it)
//   PLANET.dispose()     lets go of the maps (it comes by itself when the ground's geometry is disposed of with the set)
// Two qualities, said once by the device: a headset, a phone and a computer without a graphics card draw the lean one, other pages
// the full one (more in the sea and the clouds). The maps are the same, cube faces of 1024. In the address plq=page or plq=lean says otherwise.
// Order: ground 0, air 5, clouds 6: lines, lamps and beads on it take a renderOrder over 6. Credits: packages/future/src/notes/planet.md.
// ---- the Earth unrolled (ROLL): a sheet that is a ball when it is rolled up and, laid flat, the map on which every distance and every direction from
// Chicago is true. A place on it is said by how far it lies from Chicago along the ground (an angle, 0 to pi) and which way: those two never change, only
// how the sheet is bent does. Its bend is a curve, from Chicago to the far side: how steeply the sheet leans at each distance, ROLL.lean; the table holds what
// that comes to at 33 distances (out from the middle, down, and the lean's cosine and sine), read smoothly in between
//   ROLL.table(u, out)   the table for u, 0 (rolled up) to 1 (flat);   ROLL.at(table, distance, out)   [out, down, cosine, sine] there, as the programs read it
//   ROLL.C, E, N(la, lo) to a program's own frame: ROLL.frame(dirOf)   Chicago's upright, its east and its north there
//   ROLL.glsl            for a program: uRoll, uFlat, uRU, uRE, uRN; rolled(place on the sheet, height, its upright), flatOf(direction)
const ROLL = (() => {
  const N = 32, PI = Math.PI, H = PI / N, LA = 41.98, LO = -87.90;
  // the far side opens first: up to an angle that shrinks the sheet is still the ball, beyond it it runs straight on; and its edge lags a little behind, then swings through
  let A = 0, W = 0, B = 0;
  // (it is a bell's mouth, 92 degrees, a fifth of the way: from there on it is seen; and it comes to lie softly)
  const set = u => { A = u < .2 ? 1.6 + (PI - .85) * Math.pow(1 - u / .2, 1.5) : 1.6 * Math.pow((1 - u) / .8, .7); W = Math.min(.75, A); const x = Math.max(0, (u - .1) / .72), y = Math.max(0, (u - .8) / .2); B = (x < 1 ? .62 * Math.pow(Math.sin(PI * x), 2) : 0) - .10 * Math.pow(Math.sin(PI * y), 2); };
  const lean = x => { const q = x / PI; if (W <= 1e-6) return B * q * q * q; const h = Math.max(0, Math.min(1, .5 + .5 * (A - x) / W)); return A * (1 - h) + x * h - W * h * (1 - h) + B * q * q * q; };
  function table(u, out) {
    if (u <= 0 || u >= 1) { for (let i = 0; i <= N; i++) { const x = i * H; out[4 * i] = u <= 0 ? Math.sin(x) : x; out[4 * i + 1] = u <= 0 ? Math.cos(x) - 1 : 0; out[4 * i + 2] = u <= 0 ? Math.cos(x) : 1; out[4 * i + 3] = u <= 0 ? Math.sin(x) : 0; } return out; }
    set(u); let r = 0, z = 0, a = lean(0), c0 = Math.cos(a), s0 = Math.sin(a);
    for (let i = 0; i <= N; i++) {
      out[4 * i] = r; out[4 * i + 1] = z; out[4 * i + 2] = c0; out[4 * i + 3] = s0; if (i === N) break;
      const b = lean((i + .5) * H), d = lean((i + 1) * H), c1 = Math.cos(b), s1 = Math.sin(b), c2 = Math.cos(d), s2 = Math.sin(d); r += H / 6 * (c0 + 4 * c1 + c2); z -= H / 6 * (s0 + 4 * s1 + s2); c0 = c2; s0 = s2;
    }
    return out;
  }
  function at(T, x, o) {
    const q = Math.max(0, Math.min(N, x / H)), i = Math.min(N - 1, Math.floor(q)), u = q - i, a = 4 * i, b = a + 4, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = (u3 - 2 * u2 + u) * H, h2 = 3 * u2 - 2 * u3, h3 = (u3 - u2) * H;
    o[0] = h0 * T[a] + h1 * T[a + 2] + h2 * T[b] + h3 * T[b + 2]; o[1] = h0 * T[a + 1] - h1 * T[a + 3] + h2 * T[b + 1] - h3 * T[b + 3];
    let c = T[a + 2] + (T[b + 2] - T[a + 2]) * u, s = T[a + 3] + (T[b + 3] - T[a + 3]) * u; const l = Math.hypot(c, s); c /= l; s /= l; const over = Math.max(0, x - PI); o[0] += over * c; o[1] -= over * s; o[2] = c; o[3] = s; return o;
  }
  const frame = dir => { const U = dir(LA, LO), n = dir(LA + 90, LO), e = [U[0], U[1], U[2]]; e[0] = n[1] * U[2] - n[2] * U[1]; e[1] = n[2] * U[0] - n[0] * U[2]; e[2] = n[0] * U[1] - n[1] * U[0]; return { U, N: n, E: e }; };
  const glsl = `
uniform highp vec4 uRoll[33]; uniform highp vec4 uFlat; uniform highp vec3 uRU, uRE, uRN;      // (uFlat: how flat; the air's share; night all over; 1 while it is not a ball)
highp vec4 rollAt(highp float th) {
  highp float x = clamp(th * ${(N / PI).toFixed(8)}, 0.0, ${N}.0); int i = int(min(x, ${N - 1}.0)); highp float u = x - float(i), u2 = u * u, u3 = u2 * u, over = max(th - ${PI.toFixed(8)}, 0.0); highp vec4 a = uRoll[i], b = uRoll[i + 1];
  highp vec2 p = (2.0 * u3 - 3.0 * u2 + 1.0) * a.xy + ((u3 - 2.0 * u2 + u) * ${H.toFixed(8)}) * vec2(a.z, -a.w) + (3.0 * u2 - 2.0 * u3) * b.xy + ((u3 - u2) * ${H.toFixed(8)}) * vec2(b.z, -b.w), d = normalize(mix(a.zw, b.zw, u));
  return vec4(p + over * vec2(d.x, -d.y), d);
}
// a direction's place on the sheet: so far east and so far north of Chicago along the ground
highp vec2 flatOf(highp vec3 g) { highp float c = dot(g, uRU); highp vec2 s = vec2(dot(g, uRE), dot(g, uRN)); highp float l = length(s); return l < 1e-6 ? s : s * (atan(l, c) / l); }
// a place on the sheet, h over it, as it is bent now; n: its upright there
highp vec3 rolled(highp vec2 X, highp float h, out highp vec3 n) {
  highp float th = length(X); highp vec3 e = th < 1e-6 ? uRE : (uRE * X.x + uRN * X.y) / th; highp vec4 r = rollAt(th); n = uRU * r.z + e * r.w; return uRU * (1.0 + r.y) + e * r.x + n * h;
}
`;
  return { table, at, frame, glsl, LA, LO };
})();
const PLANET = (() => {
  const Q = new URLSearchParams(location.search + '&' + location.hash.slice(1)), D2 = Math.PI / 180, TOP = 0.06 * 0.40, NIGHT = 2.2;      // (TOP: the height that 65535 stands for, here two fifths of the giver's: by night, from low over Europe, the Alps stood there like crumpled foil; NIGHT: how much brighter than the giver's the moon is at night 1)
  const L = { tex: {}, mesh: null, vol: null, job: 0, open: 0, page: false, small: false, F: 1024, grid: null, rts: [] };
  const gpu = () => (typeof GL !== 'undefined' && GL.renderer) || null;
  function quality() {
    const r = gpu(), g = r && r.getContext(), i = g && g.getExtension('WEBGL_debug_renderer_info'), soft = !!i && /swiftshader|llvmpipe|softpipe|basic render/i.test(String(g.getParameter(i.UNMASKED_RENDERER_WEBGL)));
    L.small = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) < 4;      // (a phone, a tablet, a small laptop: a quarter of the memory)
    L.page = Q.get('plq') ? Q.get('plq') === 'page' : !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent) && !soft;
    L.F = 1024;   // (a cube face's side: 2048 looks hardly better at the sizes this story shows and takes 400 MB of graphics memory, not 100)
  }

  // ---- the noise volume: 48 x 48 x 48, tiling. A: soft noise in three octaves, 0 to 1; RGB: its gradient's direction and
  // strength, -1 to 1. One read gives a ripple's slope or a cloud's crumb anywhere on the sphere, with no seam and no pole
  const N = 48, NP = [6, 12, 24], NA = [1, 0.55, 0.3], vol = { data: null, h: null, k: 0, G: null };
  function volStep(ms) {
    const t0 = performance.now();
    if (!vol.h) {
      vol.h = new Float32Array(N * N * N); vol.data = new Uint8Array(N * N * N * 4); vol.k = 0;
      let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      vol.G = NP.map(p => { const g = new Float32Array(p * p * p * 3); for (let i = 0; i < p * p * p; i++) { const z = 2 * r() - 1, a = 6.2831853 * r(), q = Math.sqrt(1 - z * z); g[3 * i] = q * Math.cos(a); g[3 * i + 1] = q * Math.sin(a); g[3 * i + 2] = z; } return g; });
    }
    const { h, data, G } = vol, f = t => t * t * t * (t * (t * 6 - 15) + 10), at = (a, b, c) => h[(a + N) % N + N * ((b + N) % N + N * ((c + N) % N))], b8 = v => Math.max(0, Math.min(255, Math.round(v)));
    while (vol.k < 2 * N * N && performance.now() - t0 < ms) {
      const y = vol.k % N, zz = (vol.k - y) / N, z = zz % N, first = zz < N; vol.k++;      // (a row at a time)
      for (let x = 0; x < N; x++) {
        const i = x + N * (y + N * z);
        if (first) {
          let v = 0;
          for (let o = 0; o < 3; o++) {
            const p = NP[o], g = G[o], X = x * p / N, Y = y * p / N, Z = z * p / N, xi = X | 0, yi = Y | 0, zi = Z | 0, fx = X - xi, fy = Y - yi, fz = Z - zi, u = f(fx), w = f(fy), q = f(fz);
            let a = 0;
            for (let c = 0; c < 8; c++) {
              const cx = c & 1, cy = c >> 1 & 1, cz = c >> 2, j = 3 * ((xi + cx) % p + p * ((yi + cy) % p + p * ((zi + cz) % p)));
              a += (cx ? u : 1 - u) * (cy ? w : 1 - w) * (cz ? q : 1 - q) * (g[j] * (fx - cx) + g[j + 1] * (fy - cy) + g[j + 2] * (fz - cz));
            }
            v += a * NA[o];
          }
          h[i] = v;
        } else {
          const k = 127 * 1.9;
          data[4 * i] = b8(128 + k * (at(x + 1, y, z) - at(x - 1, y, z))); data[4 * i + 1] = b8(128 + k * (at(x, y + 1, z) - at(x, y - 1, z)));
          data[4 * i + 2] = b8(128 + k * (at(x, y, z + 1) - at(x, y, z - 1))); data[4 * i + 3] = b8(128 + 127 * h[i] * 1.15);
        }
      }
    }
    if (vol.k < 2 * N * N) return false;
    const t = L.vol = new THREE.Data3DTexture(vol.data, N, N, N);
    t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.name = 'planet noise';
    vol.h = vol.G = vol.data = null; return true;
  }

  // ---- the maps, six faces each, looked up by direction
  //   col  the land's colour (square roots of linear light), the bottom's where the water is shallow, the ice's where it is frozen
  //   dat  slope east, slope north, signed way to the water ((b * 255 - 128) / 127: + over water, 1 = 1.6 degrees)
  //   sky  the square root of the night lights; the sea's tone (1 deep, 0.25 the open surface, below it how much of col's colour shows); clouds
  //   flow (the full quality only) currents east and north
  // (a file that fails is asked for twice more, 0.8 s apart; without colours, lie of the land or mesh there is no Earth, and the load
  // stops with a sentence; without the others it stands, plainer)
  const late = [];
  function take(f, use, need, left = 2) {
    L.open++;
    fetch(pkgUrl('data/planet/' + f)).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; }).then(use).then(() => { L.open--; }, e => {
      L.open--; if (left) { late.push({ at: performance.now() + 800, go: () => take(f, use, need, left - 1) }); return; }
      const m = `the planet's file ${f} could not be read: ${e.message || e}`; if (need) L.failed = new Error(m); console.warn(m);
    });
  }
  function cube(name, size, need) {
    const m = []; let n = 0;
    for (let f = 0; f < 6; f++) take(`${name}${size}-${f}.avif`, r => r.blob().then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(x => {
      m[f] = x; if (++n < 6) return;
      const t = new THREE.CubeTexture(m); t.name = 'planet ' + name; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
      L.tex[name] = t;
    }), need);
  }
  const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  function here() {
    if (L.failed) throw L.failed;
    const now = performance.now(); for (let i = late.length - 1; i >= 0; i--) if (now > late[i].at) late.splice(i, 1)[0].go();
    return !L.open && !late.length;
  }
  // the ground's mesh: directions folded onto an octahedron, heights, triangles (finer where the mountains are)
  function mesh() {
    const h = new Uint32Array(L.ground, 0, 2), n = h[0], m = h[1], a = new Int16Array(L.ground, 8, n * 3), u = new Uint16Array(L.ground, 8, n * 3), P = new Float32Array(n * 3), H = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let x = a[3 * i] / 32767, z = a[3 * i + 1] / 32767; const y = 1 - Math.abs(x) - Math.abs(z);
      if (y < 0) { const q = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = q; }
      const l = 1 / Math.hypot(x, y, z); H[i] = u[3 * i + 2] / 65535 * TOP; P[3 * i] = x * l; P[3 * i + 1] = y * l; P[3 * i + 2] = z * l;
    }
    const g = L.mesh = new THREE.BufferGeometry(), off = 8 + n * 6 + (n % 2 ? 2 : 0);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aH', new THREE.BufferAttribute(H, 1)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(L.ground, off, m * 3), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.06); g.name = 'planet ground'; L.ground = null; return true;
  }
  // which triangles lie in each of 64 x 64 squares of a cube's sides: a height is asked of the triangle that is drawn there
  const C = 64, face = (x, y, z) => { const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z); return a >= b && a >= c ? (x < 0 ? 1 : 0) : b >= c ? (y < 0 ? 3 : 2) : z < 0 ? 5 : 4; };
  const cellOf = v => Math.max(0, Math.min(C - 1, Math.floor((v + 1) * 0.5 * C)));
  function grid(ms) {
    const t0 = performance.now(), P = L.mesh.attributes.position.array, X = L.mesh.index.array, m = X.length / 3, G = L.grid || (L.grid = { n: new Uint32Array(6 * C * C + 1), list: null, pass: 0, i: 0, ready: false });
    while (!G.ready) {
      for (; G.i < m; G.i++) {
        if (!(G.i & 511) && performance.now() - t0 > ms) return false;
        const i = 3 * X[3 * G.i], j = 3 * X[3 * G.i + 1], k = 3 * X[3 * G.i + 2];
        for (let f = 0; f < 6; f++) {
          const ax = f >> 1, s = f & 1 ? -1 : 1, a = s * P[i + ax], b = s * P[j + ax], c = s * P[k + ax]; if (a < 0.4 || b < 0.4 || c < 0.4) continue;
          const u = (ax + 1) % 3, v = (ax + 2) % 3, u0 = P[i + u] / a, u1 = P[j + u] / b, u2 = P[k + u] / c, v0 = P[i + v] / a, v1 = P[j + v] / b, v2 = P[k + v] / c;
          const lu = Math.min(u0, u1, u2) - 1e-3, hu = Math.max(u0, u1, u2) + 1e-3, lv = Math.min(v0, v1, v2) - 1e-3, hv = Math.max(v0, v1, v2) + 1e-3; if (lu > 1 || hu < -1 || lv > 1 || hv < -1) continue;
          for (let y = cellOf(lv), y1 = cellOf(hv); y <= y1; y++) for (let x = cellOf(lu), x1 = cellOf(hu); x <= x1; x++) { const q = (f * C + y) * C + x; if (G.pass) G.list[--G.n[q]] = G.i; else G.n[q]++; }
        }
      }
      if (G.pass) { G.ready = true; break; }
      let sum = 0; for (let q = 0; q < G.n.length; q++) { sum += G.n[q]; G.n[q] = sum; } G.list = new Uint32Array(sum); G.pass = 1; G.i = 0;      // (each square's end; the second pass fills backwards to its beginning)
    }
    return true;
  }
  function heightAt(x, y, z) {      // (a direction in the globe's own frame)
    const G = L.grid; if (!G || !G.ready) return 0;
    const f = face(x, y, z), ax = f >> 1, d = [x, y, z], w = Math.abs(d[ax]), q = (f * C + cellOf(d[(ax + 2) % 3] / w)) * C + cellOf(d[(ax + 1) % 3] / w), P = L.mesh.attributes.position.array, H = L.mesh.attributes.aH.array, X = L.mesh.index.array;
    let best = -1e-4, h = 0;
    for (let e = G.n[q]; e < G.n[q + 1]; e++) {
      const t = 3 * G.list[e], i = X[t], j = X[t + 1], k = X[t + 2], ha = 1 + H[i], hb = 1 + H[j], hc = 1 + H[k];
      const ox = P[3 * i] * ha, oy = P[3 * i + 1] * ha, oz = P[3 * i + 2] * ha, ax1 = P[3 * j] * hb - ox, ay = P[3 * j + 1] * hb - oy, az = P[3 * j + 2] * hb - oz, bx = P[3 * k] * hc - ox, by = P[3 * k + 1] * hc - oy, bz = P[3 * k + 2] * hc - oz;
      const px = y * bz - z * by, py = z * bx - x * bz, pz = x * by - y * bx, det = ax1 * px + ay * py + az * pz; if (Math.abs(det) < 1e-14) continue;
      const u = -(ox * px + oy * py + oz * pz) / det, rx = -(oy * az - oz * ay), ry = -(oz * ax1 - ox * az), rz = -(ox * ay - oy * ax1), v = (x * rx + y * ry + z * rz) / det, in1 = Math.min(u, v, 1 - u - v);
      if (in1 > best) { best = in1; h = (bx * rx + by * ry + bz * rz) / det - 1; if (in1 >= 0) break; }      // (the triangle it lies in, or the one it only just misses)
    }
    return h;
  }
  const send = n => () => { const r = gpu(), t = n ? L.tex[n] : L.vol; return !r || !t || MODELS.send(t, r); };      // (to the graphics card now, not in the frame that first shows them)
  // the lean quality's noise: a read of the volume costs a Quest 3 as much as a dozen of the maps (0.9 ms for the clouds' one, over half the eye),
  // so it is written once into the fourth channel of each map, which nothing uses, and comes with the reads there are. dat: the land's, col: the
  // same turned (the two tilt the ground's light), sky: the clouds', which lie in their own turned frame and travel with them
  const DIRS = ['vec3(1.0, -q.y, -q.x)', 'vec3(-1.0, -q.y, q.x)', 'vec3(q.x, 1.0, q.y)', 'vec3(q.x, -1.0, -q.y)', 'vec3(q.x, -q.y, 1.0)', 'vec3(-q.x, -q.y, -1.0)'];
  const NOISE = { dat: 'texture(tV, d * 31.0).a', col: 'texture(tV, d.zxy * 31.0 + 0.37).a', sky: 'texture(tV, d * 24.0).a' }; let bk = null;
  const bake = n => () => {      // (a face a call)
    const r = gpu(), t = L.tex[n]; if (L.page || !r || !t || !L.vol) return true;
    if (!bk) {
      const rt = new THREE.WebGLCubeRenderTarget(L.F, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }), sc = new THREE.Scene();
      const m = new THREE.ShaderMaterial({ uniforms: { tC: { value: t }, tV: { value: L.vol }, uF: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false,
        vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `precision highp sampler3D; uniform samplerCube tC; uniform sampler3D tV; uniform int uF; varying vec2 vQ;
void main() { vec2 q = vQ; vec3 c = ${DIRS.slice(0, 5).map((d, i) => `uF == ${i} ? ${d} : `).join('')}${DIRS[5]}, d = normalize(c); gl_FragColor = vec4(textureLod(tC, c, 0.0).rgb, ${NOISE[n]}); }` });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); rt.texture.name = 'planet ' + n; bk = { rt, sc, q, m, f: 0, cam: new THREE.Camera() };
    }
    if (!bk.f && !MODELS.ask(bk.q, bk.m)) return false;
    const { rt, sc, q, m, cam } = bk, xr = r.xr.enabled, was = r.getRenderTarget(), wf = r.getActiveCubeFace(), wm = r.getActiveMipmapLevel();
    rt.texture.generateMipmaps = bk.f === 5; m.uniforms.uF.value = bk.f; r.xr.enabled = false; r.setRenderTarget(rt, bk.f); r.render(sc, cam); r.setRenderTarget(was, wf, wm); r.xr.enabled = xr;
    if (++bk.f < 6) return false;
    q.geometry.dispose(); m.dispose(); t.dispose(); for (const b of [].concat(t.image)) if (b && b.close) b.close(); L.tex[n] = rt.texture; L.rts.push(rt); bk = null; return true;
  };
  // the noise, the ground's mesh and its squares: numbers alone, so in the app a twin works them out (MODELS.away, the film layer; it has no graphics card)
  function* land() { let b = null; take('ground.bin', r => r.arrayBuffer().then(unzip).then(x => { b = x; }), true); while (!volStep(4)) yield; while (!here()) yield 'wait'; L.ground = b; mesh(); yield; while (!grid(4)) yield; return { vol: L.vol, mesh: L.mesh, grid: L.grid }; }
  let lander = null; const landed = ms => {
    if (MODELS.due('globe')) return false; lander = lander || MODELS.away('planet/land', land)(); const end = performance.now() + ms;
    do { const r = lander.next(); if (r.done) { Object.assign(L, r.value); lander = null; return true; } if (r.value === 'wait') return false; } while (performance.now() < end); return false;
  };
  // the air's and the clouds' balls: three.js's IcosahedronGeometry(1, detail), number for number (packages/future/src/test-data.mjs), a strip of a face at a time and without what
  // the planet's programs do not read (its places on a picture): three.js takes 70 ms over the two in one go
  function* ball(d) {
    const t = (1 + Math.sqrt(5)) / 2, V = [-1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, 0, 0, -1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, t, 0, -1, t, 0, 1, -t, 0, -1, -t, 0, 1], X = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    const c = d + 1, P = new Float32Array(9 * 20 * c * c); let n = 0;
    for (let f = 0; f < 60; f += 3) {
      const [A, B, C3] = [0, 1, 2].map(k => V.slice(3 * X[f + k], 3 * X[f + k] + 3)), rows = [], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], put = v => { const l = 1 / Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); P[n++] = v[0] * l; P[n++] = v[1] * l; P[n++] = v[2] * l; };
      for (let i = 0; i <= c; i++) { const a = mix(A, C3, i / c), b = mix(B, C3, i / c), m = c - i, r = rows[i] = []; for (let j = 0; j <= m; j++) r[j] = j === 0 && i === c ? a : mix(a, b, j / m); }
      yield;
      for (let i = 0; i < c; i++) for (let j = 0; j < 2 * (c - i) - 1; j++) { const k = Math.floor(j / 2); if (j % 2 === 0) { put(rows[i][k + 1]); put(rows[i + 1][k]); put(rows[i][k]); } else { put(rows[i][k + 1]); put(rows[i + 1][k + 1]); put(rows[i + 1][k]); } }
      yield;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); return g;
  }
  const sphere = (d, r) => { const it = ball(d); let g; while (!(g = it.next()).done); const P = g.value.attributes.position.array; for (let i = 0; i < P.length; i++) P[i] *= r; return g.value; };   // (a small one, in one go)
  let baller = null; const balls = ms => {
    const end = performance.now() + ms; baller = baller || (function* () { L.air = yield* ball(L.page ? 20 : 12); L.clouds = yield* ball(L.page ? 40 : 20); })();
    do if (baller.next().done) { baller = null; return true; } while (performance.now() < end); return false;
  };
  const JOBS = [
    () => { quality(); cube('col', L.F, true); cube('dat', L.F, true); cube('sky', L.F); if (L.page) cube('flow', 256); return true; },
    here, send('col'), send('dat'), send('sky'), send('flow'), balls, landed, send(''), bake('dat'), bake('col'), bake('sky'),
  ];
  function prep(ms) {
    if (MODELS.twin) return L.done || (L.done = landed(ms || 10));
    if (L.job < JOBS.length && JOBS[L.job](Math.min(ms || 10, 12))) L.job++;
    return L.job >= JOBS.length;
  }
  function dispose() {
    for (const k in L.tex) { const t = L.tex[k]; t.dispose(); for (const b of [].concat(t.image)) if (b && b.close) b.close(); }
    for (const t of L.rts) t.dispose(); L.rts = []; bk = null;
    if (L.vol) L.vol.dispose(); L.tex = {}; L.vol = L.mesh = L.grid = null; L.job = 0;
  }

  // ---- the light, as GLSL, in the globe's own frame: radius 1, y up, longitude 0 towards +x, 90 E towards -z. uSun: where the sun
  // stands. mu: how high it stands over a place
  const LIGHT = `
uniform vec3 uSun, uMoon, uMoonC; uniform vec2 uNight;
// how high the sun stands over a place (while the Earth is laid out flat it stands over none: night has fallen all over it)
highp float high(highp vec3 p) { return dot(p, uSun) - 1.3 * uFlat.z; }
// where the moon stands, seen from a place: over the flat map in the north west of every one, as a map's own light does
vec3 moonAt(vec3 p) { if (uFlat.z <= 0.0) return uMoon; vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-4, 0.0, 0.0)); return normalize(mix(uMoon, p + (cross(p, e) - e) * 0.62, uFlat.z)); }
// sunlight that has come through the air: white at noon, gold low, red at the edge of the day, then none
vec3 sunLight(float mu) {
  float m = 1.0 / (max(mu, 0.0) + 0.045) - 0.95; m *= m / (m + 2.2);      // (white till it is quite low: from above the gold is a narrow band)
  return vec3(1.0, 0.97, 0.92) * 3.1 * exp(-vec3(0.045, 0.105, 0.235) * m) * smoothstep(-0.05, 0.10, mu);
}
// the sky's own light on the ground, blue, still there a while after the sun has gone
vec3 skyLight(float mu) { return mix(vec3(0.010, 0.016, 0.034), vec3(0.20, 0.31, 0.50), smoothstep(-0.20, 0.45, mu)); }
// the moon's, over the dark side: night is how far it is night there
vec3 moonLight(float night) { return vec3(0.078, 0.128, 0.205) * uMoonC * (night * uNight.x); }
// the ground by night: a wood, a field and a snowfield lie close together there, all of them in the moon's slate, the snow barely paler
vec3 slate(vec3 alb) { float l = dot(alb, vec3(0.3, 0.6, 0.1)), t = 0.036 + 0.160 * l / (l + 0.20); return mix(mix(vec3(0.84, 0.97, 1.16), vec3(0.98, 1.0, 1.03), smoothstep(0.25, 0.65, l)) * t, alb * (t / max(l, 0.012)), 0.42); }
// the ground under the twilight's sky: it goes over into the night's slate, and an ice sheet is grey there, no blue slab
vec3 dusk(vec3 alb, vec3 sky, float mu) { float n = clamp(1.0 - mu * 4.0, 0.0, 1.0); return mix(alb, slate(alb) * 1.1, n) * mix(sky, vec3(dot(sky, vec3(0.35, 0.50, 0.15))), 0.6 * n); }
// the air between a point (radius about 1, direction p) and the eye (v, towards it): thicker towards the edge of the disc
vec3 haze(vec3 c, vec3 p, vec3 v, float mu, float h) {
  float path = 1.0 / (max(dot(p, v), 0.0) + 0.06), a = 1.0 - exp(-0.036 * path * exp(-h * 45.0));
  float s = max(dot(v, -uSun), 0.0);
  vec3 lit = mix(vec3(0.46, 0.28, 0.16), vec3(0.27, 0.47, 0.82), smoothstep(-0.02, 0.30, mu)) * smoothstep(-0.16, 0.22, mu) * (0.85 + 0.6 * s * s * s) + vec3(0.010, 0.018, 0.040) * (uNight.y * (1.0 - smoothstep(-0.16, 0.10, mu)));      // (and by moonlight a breath of blue)
  return c * (1.0 - a * vec3(0.62, 0.80, 1.0)) + lit * a * 1.05;
}
`;
  const CLOUDY = `
uniform vec2 uCl, uThin;
// the clouds' own frame: they drift slowly east over the ground
vec3 cloudAt(vec3 p) { return vec3(uCl.x * p.x - uCl.y * p.z, p.y, uCl.y * p.x + uCl.x * p.z); }
// how much cloud is drawn where the satellite saw raw (tSky's blue): the thin cloud goes first
float cloudy(float raw) { return clamp(pow(raw, uThin.x) * uThin.y, 0.0, 1.0); }
`;
  // the same for a program's points (the lean quality: light and air a point, not a pixel); air: what haze adds, and how much it takes
  const LIGHT_AT = LIGHT + `
vec4 air(vec3 p, vec3 v, float mu, float h) {
  float path = 1.0 / (max(dot(p, v), 0.0) + 0.06), a = 1.0 - exp(-0.036 * path * exp(-h * 45.0));
  return vec4(haze(vec3(0.0), p, v, mu, h), a);
}
`;
  // the vertex side: the way from a place to the eye in the globe's own frame and radii, however it is turned, scaled or held; and the
  // backdrop behind it (FX.stage's own lines, sets/look.js)
  const VHEAD = `
uniform highp vec3 uTop, uLow, uPool; uniform highp vec4 uPoolD;
vec3 toEye(vec3 wp) { return (cameraPosition - wp) * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }
${ROLL.glsl}// the ground at a direction p, h over the sea, on the sheet as it is bent now; to: what turns a way to the eye there into the same way as the ball's own place has it
// (so that light, air and clouds are worked out on the ball, and the flat map looks as each of its places does from right over it)
struct Sheet { highp vec3 at, n, t, tb, b, p; };
Sheet sheet(highp vec3 p, highp float h) {
  Sheet s; s.p = p; highp float c = dot(p, uRU); highp vec3 q = p - uRU * c; highp float l = length(q); highp vec3 e = l < 1e-6 ? uRE : q / l; highp vec4 r = rollAt(atan(l, c));
  s.n = uRU * r.z + e * r.w; s.t = e * r.z - uRU * r.w; s.tb = e * c - uRU * l; s.b = cross(uRU, e); s.at = uRU * (1.0 + r.y) + e * r.x + s.n * h; return s;
}
highp vec3 unrolled(Sheet s, highp vec3 v) { return s.p * dot(v, s.n) + s.tb * dot(v, s.t) + s.b * dot(v, s.b); }
vec3 behind(vec3 wp) { vec3 d = normalize(wp - cameraPosition); return mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); }
`;
  // The end of every program. finish: the giver's film curve and the screen's gamma, so its tones stay as they were made. Under the page's
  // lens (uFin 0) this story's own curve comes after it, on linear light: there what shows is turned back into the light that gives it.
  // whole: a solid thing. On its way up it is mixed with the backdrop, never see-through; over a real room it lets the room through
  const GLSL = `
precision highp float; precision highp sampler3D;
uniform float uTime, uOn, uDim, uFin, uAR, uLamps; uniform sampler3D tVol; uniform highp vec4 uFlat; uniform highp vec3 uRU;
${LIGHT}${CLOUDY}
vec3 finish(vec3 c) { c *= 0.82; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }
vec3 shown(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 back(vec3 v) { v = min(v, 0.955); vec3 a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }
vec4 whole(vec3 d, vec3 bk) {
  if (uOn < 0.999 && uAR < 0.5) d = mix(shown(bk), d, uOn);
  if (uFin < 0.5) return vec4(back(d), 1.0);
  d += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;      // (so dark and so smooth, it would show the screen's own steps)
  return uAR > 0.5 ? vec4(d * uOn, uOn) : vec4(d, 1.0);
}
// the cities as uLamps lets them in: the brightest first
float cities(float r) { return max(r - (1.0 - uLamps) * 0.9, 0.0) * min(uLamps * 8.0, 1.0); }
// how far the air at the Earth's edge is lit by the sun; and what the air there gives by night, on the edge itself: the same over the ground as over it, so
// that the ground ends in haze and not in a line
float late() { return smoothstep(0.40, 1.0, uOn); }      // (the light in the air comes once the ground is there, and goes before it does)
float dawn(float mu) { return smoothstep(-0.20, 0.18, mu); }
const vec3 NIGHTAIR = vec3(0.0160, 0.0285, 0.0530);
// with the sun behind the Earth the air before its very edge is lit as the air over it is: the glow comes a little way down over the ground
vec3 rim(float vz, float mu, vec3 v) {
  float s = max(dot(v, -uSun), 0.0); s *= s; s *= s * s;
  return late() * (mix(vec3(0.95, 0.34, 0.09), vec3(0.90, 0.90, 0.96), smoothstep(-0.06, 0.20, mu)) * (dawn(mu) * 1.5 * s * exp2(-150.0 * vz * vz)) + NIGHTAIR * ((1.0 - dawn(mu)) * uNight.y * exp2(-26.0 * vz * vz)));
}
// the Earth steps back for what is drawn on it: how far it has, and what that does to a colour: slate, a third as bright, its light and shade kept
float steps() { return smoothstep(0.0, 0.8, uDim); }
// on the flat map: the land a little clearer, no ice sheet the brightest thing on it, and darker towards its edge, where it is drawn far too wide
float mapped(vec3 p, float lum) { return mix(1.45, 0.62, smoothstep(0.20, 0.55, lum)) * mix(1.0, 0.45, smoothstep(-0.25, -0.80, dot(p, uRU))); }
vec3 dimmed(vec3 c) { float l = dot(c, vec3(0.30, 0.55, 0.15)); return mix(c, mix(vec3(0.60, 0.75, 1.02) * l, c, 0.20) * 0.50, steps()); }
`;
  // what lights a cloud's relief: the sun, by night the moon (the change is gradual); and how much moonlight a cloud takes
  const LAMP = `
vec3 lamp(vec3 p, float mu) { return mix(uSun, moonAt(p), 1.0 - smoothstep(-0.12, 0.02, mu)); }
vec3 cloudMoon(vec3 p, float mu) { return vec3(0.112, 0.130, 0.158) * uMoonC * ((1.0 - smoothstep(-0.10, 0.06, mu)) * uNight.x * (0.075 + 0.25 * max(dot(p, moonAt(p)), 0.0))); }      // (grey: a moonlit cloud is no bluer than the ground under it)
`;
  // clouds are laid over the finished picture. Under the lens the laying-over happens in linear light, where the same share would count for more:
  // so the share is worked out that gives the same picture over ground that shows as g
  const OVER = `
float back1(float v) { v = min(v, 0.955); float a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }
vec4 over(vec3 d, float a, float g) {
  if (uFin > 0.5) return vec4(d * a, a);
  float s = dot(d, vec3(0.3, 0.5, 0.2)), b = back1(g), q = back1(s) - b; a = abs(q) < 0.002 ? a : clamp((back1(mix(g, s, a)) - b) / q, 0.0, 1.0);
  return vec4(back(d) * a, a);
}
`;
  // the light and noise under the water and in the towns: turns that never bring two sizes of noise into step
  const TURNS = `
const highp mat3 SPIN = mat3(-0.23041, 0.83294, -0.50311, 0.30744, 0.55285, 0.77449, 0.92325, 0.02378, -0.38346), SPUN = mat3(0.41039, 0.70332, -0.58045, -0.87543, 0.48210, -0.03479, 0.25536, 0.52242, 0.81355);      // (turns that never bring two sizes of noise into step)
`;
  // ---- the sea's face, for a page. From up here no wave is a shape: what shows is how rough the wind has made it, and only
  // where the sun (or by night the moon) shines back from it: there a slick is a mirror, and all round it is dark
  const SEA = `
// soft noise about 0, worked out, not read: it has no tile, and no grid shows however near one looks
float soft(vec3 x) {
  vec3 i = floor(x), f = x - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float s = 0.0;
  for (int n = 0; n < 8; n++) { ivec3 c = ivec3(n & 1, (n >> 1) & 1, n >> 2); vec3 d = vec3(c), w = mix(1.0 - u, u, d); s += w.x * w.y * w.z * dot(cell(ivec3(i) + c) * 2.0 - 1.0, f - d); }
  return s * 1.6;
}
// which way the noise volume climbs at x (its coarse half, read smoothly: read as it is, a line bent by it would have corners)
vec3 climb(vec3 x) { x = x * 12.0 + 0.5; vec3 i = floor(x), f = x - i; return textureLod(tVol, (i + f * f * f * (f * (f * 6.0 - 15.0) + 10.0) - 0.5) / 12.0, 2.0).rgb - 0.5; }
// a line where x goes through 0: a hard edge below, a soft slope above; e: how much x changes in a pixel
float drawn(float x, float e) { return (x > 0.0 ? exp(-x) : exp(x * 7.0 / (1.0 + 7.0 * e))) / (1.0 + 0.6 * e); }
// glitter: a net of cells about a pixel and a half wide, each with a brightness of its own that comes and goes (about 1)
float glitter(vec3 x, float t) {
  vec3 i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); float s = 0.0;
  for (int n = 0; n < 8; n++) { ivec3 c = ivec3(n & 1, (n >> 1) & 1, n >> 2); vec3 w = mix(1.0 - f, f, vec3(c)), r = cell(ivec3(i) + c); float b = 0.5 + 0.5 * sin(r.x * 6.2832 + t * (0.7 + 1.3 * r.y)); s += w.x * w.y * w.z * b * b * b; }
  return s * 3.2;
}
// a light's shine from water that leans to n and is r2 rough (the mean square of its slopes): how bright, and how far from the mirror's own place (0 in it)
vec2 shine(vec3 n, vec3 to, vec3 v, float r2, float low) {
  vec3 h = normalize(to + v); float c = max(dot(n, h), 0.05), c2 = c * c, t = (1.0 - c2) / c2, f = 1.0 - max(dot(h, v), 0.0), f2 = f * f;
  return vec2(exp(-t / r2) / (3.14159 * r2 * c2 * c2) * (0.02 + 0.98 * f2 * f2 * f) * 0.25 / max(0.25, 0.35 * low), t / r2);
}
// what the face is like at p. wd: the wind's way; to: the way to the shore, its length how near that is; fl: the current;
// wide: a pixel's width; far: 1 from where the whole Earth is in view, and the patches run together. Out: how rough, and lean, which way the swell tilts it
float seaFace(vec3 p, vec3 wd, vec3 to, vec3 fl, float wide, float far, out vec3 lean) {
  // the eddies wind the water up: the place is carried back round a few large ones, then round small ones
  vec3 q = p; for (int i = 0; i <= SIZES; i++) q += cross(p, climb(SPIN * q * 6.3 + uTime * 0.0006) * SPIN) * 0.0170;
  vec3 q1 = q; for (int i = 0; i < SIZES; i++) q += cross(p, climb(SPUN * q * 23.7 - uTime * 0.0016) * SPUN) * 0.0030;
  // carried along by the currents: two turns that hand over to each other
  float ph = uTime * 0.05, f0 = fract(ph), f1 = fract(ph + 0.5), k = abs(f0 * 2.0 - 1.0); vec3 c0 = fl * f0 * 0.05, c1 = fl * f1 * 0.05;
  float big = mix(soft((q1 - c0) * SPIN * 13.0), soft((q1 - c1) * SPIN * 13.0), k), mid = mix(soft(SPUN * (q - c0) * 41.0), soft(SPUN * (q - c1) * 41.0), k), fine = soft(SPIN * q * 119.0);
  // the wind: broad patches of it, their edges frayed; none in the lee of the land
  float wl = log2(wide * 48.0), silk = ((textureLod(tVol, SPIN * q * 61.0, wl + 5.9).a - 0.5) * 0.9 + (textureLod(tVol, SPUN * q * 197.0 + uTime * 0.02, wl + 7.6).a - 0.5) * 0.7) * (0.35 + 0.65 * smoothstep(-0.25, 0.35, fine + big * 0.6));
  float along = dot(wd, to), lee = smoothstep(0.10, 0.55, -along), wind = smoothstep(-0.50, 0.55, big + mid * 0.45 + fine * 0.25 + silk * 0.35); wind = mix(wind, 0.36 + 0.46 * wind, far) * (1.0 - 0.60 * lee);
  // slicks: long threads of still water, drawn out and wound up
  float e1 = clamp(fwidth(mid) / 0.07, 0.0, 8.0), e2 = clamp(fwidth(fine) / 0.10, 0.0, 8.0);
  float slick = max(drawn((mid - 0.05) / 0.09, e1) * (1.0 - smoothstep(-0.45, 0.05, big)) * 0.8, drawn((fine + 0.08) / 0.12, e2) * 0.6 * smoothstep(-0.05, 0.40, mid)) * smoothstep(-0.45, 0.25, silk + fine * 0.3) * (1.0 - 0.5 * far);
  float r2 = mix(0.018, 0.046, wind) * (1.0 - 0.55 * slick) * (1.0 + 0.55 * silk * (1.0 - 0.4 * far));
  // the swell: three trains, each in groups, turning towards a shore; gone before a pixel is as wide as a third of a wave
  vec3 d0 = normalize(wd + to * 0.8), d1 = normalize(wd * 0.80 + cross(p, wd) * 0.60 + to * 0.8), d2 = normalize(wd * 0.92 - cross(p, wd) * 0.39 + to * 0.8);
  float b0 = 1.0 - smoothstep(0.10, 0.30, wide * 290.0), b1 = 1.0 - smoothstep(0.10, 0.30, wide * 640.0), b2 = 1.0 - smoothstep(0.10, 0.30, wide * 1500.0); lean = vec3(0.0);
  if (b0 > 0.0) {
    float g0 = textureLod(tVol, SPUN * p * 7.1, 1.0).a, g1 = textureLod(tVol, SPIN * p * 11.3, 1.0).a;
    lean += d0 * waves(SPIN * p * 41.0, SPIN * d0 * 44.0, -uTime * 1.1).y * 0.015 * b0 * smoothstep(0.50, 0.72, g0);
    lean += d1 * waves(SPUN * p * 88.0, SPUN * d1 * 45.0, -uTime * 1.6).y * 0.015 * b1 * smoothstep(0.48, 0.70, g1);
#if SIZES > 3
    lean += d2 * waves(SPIN * p * 215.0, SPIN * d2 * 43.0, -uTime * 2.4).y * 0.014 * b2 * (1.0 - smoothstep(0.36, 0.56, g0));
#endif
    lean *= (1.0 - 0.8 * lee) * (0.40 + 0.60 * wind);
  }
  return r2;
}
`;

  // ================= ground and sea: one mesh, one program, one layer of the picture =================
  const groundPage = () => ({
    defines: { MEAN: (Math.log2(L.F) - 7).toFixed(1), SIZES: L.small ? 3 : 4 },      // (gullies, streets and swells of so many sizes: a phone does without the finest)
    vs: `
attribute float aH; varying vec3 vP, vV, vBk; varying float vH;
void main() {
  vec3 at = position * (1.0 + aH); Sheet s; if (uFlat.w > 0.5) { s = sheet(position, aH); at = s.at; } vec4 w = modelMatrix * vec4(at, 1.0);
  vP = position; vH = aH; vV = toEye(w.xyz); if (uFlat.w > 0.5) vV = unrolled(s, vV); vBk = behind(w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fs: `
uniform samplerCube tCol, tDat, tSky, tFlow; varying vec3 vP, vV, vBk; varying float vH;
const mat3 TURN = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
float cover(vec3 q) { return cloudy(textureCube(tSky, q).b); }
// three numbers of a cell's own, 0 to 1
vec3 cell(ivec3 c) { uvec3 v = uvec3(c) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3(v >> 16u) / 65535.0; }
// waves across a direction (k, its length how close they stand), each cell's with a start of its own: their crests run on,
// fork and end, as gullies down a flank do, and swells on the sea. Their height and how it changes along k, 1 at most
vec2 waves(vec3 x, vec3 k, float run) {
  vec3 i = floor(x), f = x - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); vec2 s = vec2(0.0);
  for (int n = 0; n < 8; n++) {
    ivec3 c = ivec3(n & 1, (n >> 1) & 1, n >> 2); vec3 d = vec3(c), w = mix(1.0 - u, u, d);
    float a = dot(f - d, k) + cell(ivec3(i) + c).x * 6.2832 + run; s += w.x * w.y * w.z * vec2(cos(a), -sin(a));
  }
  return s;
}
${TURNS}${SEA}// a place on one of six flat sides, -1 to 1 across it (the lights' streets and the ice's plates are laid out there)
vec2 flat6(vec3 p, int f) { vec2 q = f < 2 ? p.zy / abs(p.x) : f < 4 ? p.xz / abs(p.y) : p.xy / abs(p.z); return atan(q) * 1.27324; }
// one size of a country's lights: knots, a few of them bright, and the lit roads from knot to knot. x: the place in cells,
// J: how it changes from pixel to pixel (so a lamp is a round point and a road a thin line from wherever they are seen),
// share: how many are lit. The roads' light and the lamps'
vec2 streets(vec2 x, mat2 J, int seed, float share) {
  ivec2 i = ivec2(floor(x)); vec2 f = fract(x), P[9]; float h[9]; vec2 l = vec2(0.0); mat2 K = inverse(J);
  for (int n = 0; n < 9; n++) { ivec2 c = ivec2(n % 3 - 1, n / 3 - 1); vec3 r = cell(ivec3(i + c, seed)); P[n] = K * (vec2(c) + 0.12 + 0.76 * r.xy - f); h[n] = r.z; float d = dot(P[n], P[n]); l.y += step(r.z, share) * (0.10 + 2.2 * pow(fract(r.z * 57.0), 5.0)) * (exp(-d * 0.9) + 0.10 * exp(-d * 0.10)); }
  for (int n = 0; n < 8; n++) {
    int a = n < 4 ? 4 : n < 6 ? 1 : 7, b = n < 4 ? n * 2 + 1 : (n & 1) == 0 ? 3 : 5; float r = fract((h[a] + h[b]) * 41.0);
    vec2 q = P[b] - P[a]; float d = length(P[a] - q * clamp(dot(P[a], q) / dot(q, q), 0.0, 1.0));
    l.x += step(r, share * 0.8) * step(max(h[a], h[b]), share * 1.3) * exp(-d * d * 0.8) * (0.4 + 0.6 * fract(r * 77.0));
  }
  return l;
}
// the ice's plates, the cells round points strewn over a flat side: how far to a plate's edge, the edge's own number, the plate's
vec3 plates(vec2 x, int seed) {
  ivec2 i = ivec2(floor(x)); vec2 f = fract(x), A = vec2(0.0), B = vec2(0.0); float a = 9.0, b = 9.0, ha = 0.0, hb = 0.0;
  for (int n = 0; n < 9; n++) { ivec2 c = ivec2(n % 3 - 1, n / 3 - 1); vec3 r = cell(ivec3(i + c, seed)); vec2 q = vec2(c) + 0.08 + 0.84 * r.xy - f; float d = dot(q, q); if (d < a) { b = a; B = A; hb = ha; a = d; A = q; ha = r.z; } else if (d < b) { b = d; B = q; hb = r.z; } }
  return vec3((b - a) / (2.0 * max(length(A - B), 1e-3)), fract((ha + hb) * 57.0), ha);
}
int sideOf(vec3 p) { vec3 a = abs(p); return a.x > a.y && a.x > a.z ? (p.x < 0.0 ? 1 : 0) : a.y > a.z ? (p.y < 0.0 ? 3 : 2) : p.z < 0.0 ? 5 : 4; }
void main() {
  vec3 p = normalize(vP), v = normalize(vV), up = p * (1.0 + vH);
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-5, 0.0, 0.0)), nn = cross(p, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p); s.r = cities(s.r);
  vec2 g = (d.rg * 255.0 - 128.0) / 127.0 * 1.6;
  float coast = (d.b * 255.0 - 128.0) / 127.0;                      // the way to the water's edge: + over water, 1 = 1.6 degrees
  float mu = high(p), vz = max(dot(p, v), 0.0), dist = length(vV), slope = min(length(g), 1.0);
  vec3 px3 = dFdx(p), py3 = dFdy(p), ux = dFdx(up), uy = dFdy(up); float wide = max(length(px3), length(py3));      // (a pixel's width there; at the rim of a mountain two neighbours lie far apart, and mean nothing)
  { float cap = min(1.0, 0.02 * dist / wide); px3 *= cap; py3 *= cap; ux *= cap; uy *= cap; wide *= cap; }
  // (the noise is asked at the raised ground, not at the sphere under it, or it would run down every steep face in streaks)
  vec4 n1 = texture(tVol, p * 9.0), n2 = texture(tVol, up * 31.0);
  float near = 1.0 - smoothstep(0.25, 1.3, dist), close = 1.0 - smoothstep(0.15, 0.75, dist), stepped = steps();
  // near by the map's own detail runs out (a texel is 0.0008 wide): finer noise takes over, each octave gone before a pixel
  // is as wide as it is (its mips say so); each is turned and gently bent, or the noise's own tiles would show side by side
  vec4 n3 = texture(tVol, up * 113.0 + n1.rgb * 0.3), n4 = vec4(0.5), n5 = vec4(0.5); vec3 off = vec3(0.0);
  if (close > 0.0) {
    n4 = textureGrad(tVol, TURN * up * 419.0 + n1.rgb * 0.8, TURN * ux * 419.0, TURN * uy * 419.0); n5 = textureGrad(tVol, up * TURN * 1613.0 + n2.rgb * 0.5, ux * TURN * 1613.0, uy * TURN * 1613.0);
    off = ((n3.rgb - 0.5) * 0.0020 + (n4.rgb - 0.5) * 0.0008) * close;                      // (ragged edges: woods, snow)
    // the shore: the map's straight pieces rounded off, then ragged, finer and finer
    vec3 ex = e * 0.0007, ny = nn * 0.0007; float c4 = (textureLod(tDat, p + ex + ny, 0.0).b + textureLod(tDat, p + ex - ny, 0.0).b + textureLod(tDat, p - ex + ny, 0.0).b + textureLod(tDat, p - ex - ny, 0.0).b) * 0.25;
    coast = mix(coast, (c4 * 255.0 - 128.0) / 127.0, close) + ((n3.a - 0.5) * 0.030 + ((n4.a - 0.5) * 0.020 + (n5.a - 0.5) * 0.008) * smoothstep(0.35, 0.62, n2.a + slope * 0.4)) * close;      // (some of it beaches, some rock)
  }
  vec3 raw = textureGrad(tCol, p + off, px3, py3).rgb, broad = textureLod(tCol, p + off, max(1.6, log2(wide / 0.0008))).rgb; raw = mix(raw, broad, close * 0.40); raw *= raw;
  float made = close;
  float px = fwidth(clamp(coast, -0.06, 0.06)) + 1e-4, sea = smoothstep(-1.0 * px, 1.0 * px, coast);

  // the clouds' shadow, cast along the sun's rays from their height (where they have opened for a near viewer, none falls in from beside)
  vec3 cs = normalize(p + (uSun - p * mu) * (0.0105 / max(mu, 0.16)));
  float shade = cover(cloudAt(cs)); shade = 1.0 - 0.62 * smoothstep(0.08, 0.85, shade) * smoothstep(0.0, 0.12, mu);

  // the towns: roads and lamps as the measured light of the night says how much of them there is; near by they come out one
  // size after another, the great roads between towns first, a town's own streets last. By day the same net is the town
  float li = s.r * s.r, mass = cities(textureLod(tSky, p, 3.0).r), v1 = 1.0 - smoothstep(0.10, 0.26, wide * 255.0), ashore = 1.0 - smoothstep(0.0, 0.02, coast), road = 0.0, lamp = 0.0;
  if (v1 * ashore > 0.0 && s.r + mass > 0.015) {
    int sd = sideOf(p); vec2 x = flat6(p, sd); mat2 J = mat2(flat6(p + px3, sd) - x, flat6(p + py3, sd) - x); x += sin(x.yx * 610.0) * 0.0004; float N = 200.0;
    for (int o = 0; o < SIZES; o++) {
      float see = 1.0 - smoothstep(0.16, 0.40, wide * N * 1.27); if (see <= 0.0) break;
      vec2 l = streets(x * N, J * N, sd + 7 * o, o == 0 ? smoothstep(0.0, 0.20, s.r + mass * 0.4) * 0.8 : o == 1 ? smoothstep(0.03, 0.50, s.r + mass * 0.15) : smoothstep(0.08, 0.75, s.r)) * see * ashore;
      road += l.x * (o == 0 ? 0.30 : o == 1 ? 0.16 : 0.06); lamp += l.y; N *= 2.9;
    }
  }
  vec3 sun = sunLight(mu), sky = skyLight(mu), c;
  // ---- the land
  float lum = dot(raw, vec3(0.3, 0.6, 0.1)), white = smoothstep(0.48, 0.80, broad.b);
  raw *= 1.0 - 0.34 * smoothstep(0.09, 0.24, lum) * smoothstep(0.10, 0.70, mu);                      // (a desert at noon keeps its shape, and so does snow)
  // the wind, over sea and snow: patches it works on and slicks it leaves alone, drawn out along it in streaks
  float wa = 0.6 + (texture(tVol, p * 1.7).a - 0.5) * 2.8, streak = 0.0; vec3 wd = e * cos(wa) + nn * sin(wa);
  if (near > 0.0) { float wl = log2(wide * 48.0) + 6.2; vec3 dw = wd * uTime * 0.004 * sea; for (int i = -3; i < 4; i++) streak += textureLod(tVol, p * 74.0 + wd * (float(i) * 0.034) - dw, wl).a; streak = (streak / 7.0 - 0.5) * 2.6 * near; }
  vec3 alb = raw * (1.0 + (n1.a - 0.5) * 0.16 + (n2.a - 0.5) * (0.30 * near - 0.18 * close)), dn = (n2.rgb - 0.5) * 0.4 * near * (0.10 + slope);
  if (made > 0.001 && sea < 1.0) {
    // gullies: three sizes, the smaller running down into the larger, as steep as the flank they cut
    vec2 gs = (textureLod(tDat, p, 1.7).rg * 255.0 - 128.0) / 127.0 * 1.6, G = gs; g = mix(g, gs, made * 0.4); float rise = 0.0, wear = smoothstep(0.03, 0.40, length(gs)), f = 170.0, amp = 0.58;      // (the fall of the land as a whole says which way they run)
    for (int o = 0; o < SIZES; o++) {
      vec2 a = vec2(-G.y, G.x) / max(length(G), 1e-3), w = waves(up * f, (e * a.x + nn * a.y) * 7.0, 0.0); w /= length(w) + 0.12;      // (sharp crests, straight flanks)
      w *= 1.0 - smoothstep(0.14, 0.40, wide * f); G += a * w.y / sqrt(w.y * w.y + 0.06) * amp * wear * (0.30 + 0.9 * slope); rise += w.x * amp; f *= 2.2; amp *= 0.56;
    }
    float steep = length(G); g += (G - gs) * made; alb = mix(alb, vec3(dot(alb, vec3(0.3, 0.6, 0.1))), 0.18 * made);
    // what grows and lies there, quietly: woods a soft dark grain, dry ground gravel and sand
    float fine1 = (n3.a - 0.5) * 0.28 + (n4.a - 0.5) * 0.36 + (n5.a - 0.5) * 0.40;
    alb *= 1.0 + made * (fine1 * (0.40 - 0.15 * wear) + rise * wear * 0.16);
    // farmland is a mosaic, too fine and too pale to be more than a texture
    vec3 q1 = TURN * up * 2300.0 + (n4.rgb - 0.5) * 0.9, q2 = up * TURN * 6100.0; float farm = smoothstep(0.03, 0.05, lum) * (1.0 - smoothstep(0.13, 0.22, lum)) * (1.0 - smoothstep(0.08, 0.35, slope)) * (1.0 - white) * made;
    alb *= 1.0 + farm * vec3(0.17, 0.16, 0.13) * ((cell(ivec3(floor(q1))).x - 0.5) * (1.0 - smoothstep(0.15, 0.5, wide * 2300.0)) + (cell(ivec3(floor(q2))).x - 0.5) * 0.7 * (1.0 - smoothstep(0.15, 0.5, wide * 6100.0)));
    // bare rock where it is steep, and snow over it: on ledges and crests, never on a wall, its lower edge broken
    float frost = smoothstep(0.62, 0.85, broad.b / (broad.r + 0.01)) * smoothstep(0.34, 0.50, broad.b);      // (the map's own snow, thinned by its blur: ground again)
    vec3 rock = vec3(0.115, 0.102, 0.092) * (0.90 + 0.7 * fine1 + 0.14 * rise);
    float bare = smoothstep(0.75, 1.75, length(vec2(slope, steep * 0.75)) + fine1 * 0.8 + white * 0.5), lies = smoothstep(-0.16, 0.22, white - 0.42 + rise * 0.34 * wear + fine1 * 0.30 - 0.30 * smoothstep(0.8, 1.9, steep)) * smoothstep(0.02, 0.20, white);
    alb = mix(alb, mix(alb, rock, max(bare * 0.7, max(frost, smoothstep(0.0, 0.25, white)))), made); alb = mix(alb, vec3(0.42, 0.455, 0.51) * mix(1.4, 1.0, smoothstep(0.10, 0.70, mu)) * (0.94 + 0.2 * fine1), lies * made);
    // an ice sheet is swept by one wind: long low drifts and hollows, and bare blue ice where it blows hardest
    float sheet = white * lies * (1.0 - smoothstep(0.10, 0.40, slope)) * made; alb *= mix(vec3(1.0), mix(vec3(0.74, 0.85, 0.96), vec3(1.06), smoothstep(-0.55, 0.25, streak + (n1.a - 0.5) * 1.2)), sheet);
    dn += cross(p, wd) * (streak * 0.10 + (n4.a - 0.5) * 0.10) * sheet;
    dn += ((n3.rgb - 0.5) * 0.22 * (0.14 + slope) + (n4.rgb - 0.5) * 0.18 * (0.14 + slope) + (n5.rgb - 0.5) * 0.14 * (0.14 + slope)) * made;
  }
  // a town by day: a pale stain without an edge, near by a broken grain of roofs and streets, parks left out
  float town = smoothstep(0.32, 1.10, s.r + ((n3.a - 0.5) * 0.7 + (n4.a - 0.5) * 0.9 + (n5.a - 0.5) * 0.4) * close) * (1.0 - 0.7 * smoothstep(0.15, 0.6, slope));
  vec3 q3 = TURN * up * 5200.0; float roofs = (cell(ivec3(floor(q3))).x - 0.5) * (1.0 - smoothstep(0.15, 0.5, wide * 5200.0)) + (n5.a - 0.5) * 0.6;
  alb = mix(alb, vec3(0.094, 0.091, 0.086) * (1.0 + 0.8 * roofs * close + min(road, 0.4) * 0.9 + min(lamp, 1.0) * 0.3), town * 0.60);
  // stepped back (world_dim): slate, its relief kept and drawn a little deeper, its colours nearly gone
  alb = mix(alb, vec3(0.050, 0.064, 0.090) * (0.55 + 1.5 * sqrt(dot(alb, vec3(0.3, 0.6, 0.1)))), stepped);
  vec3 n = normalize(p - (e * g.x + nn * g.y) * (1.25 + 1.3 * stepped) + dn);
  float nl = max(mix(dot(n, uSun), 0.08 + 0.92 * dot(n, uSun), close * smoothstep(0.0, 0.2, mu)), 0.0), night = 1.0 - smoothstep(-0.10, 0.06, mu);
  vec3 ml = moonLight(night);      // (the night is never quite black: a moon stands over the dark side)
  // (a slope that looks away from a low sun is in its own shade, softly)
  vec3 n0 = normalize(p - (e * g.x + nn * g.y) * (0.70 / (1.0 + slope)) + dn * 0.2);      // (by night a mountain is a breath of shade under the lights)
  vec3 moon = moonAt(p); float lit0 = 0.5 + 0.5 * dot(n0, moon); vec3 land = alb * (sun * nl * shade) + dusk(alb, sky, mu) * (0.75 + 0.25 * dot(n, p)) + slate(alb) * ml * (0.10 + lit0 * lit0 * lit0);

  // ---- the sea
  float shoal = clamp(1.0 - s.g * 4.0, 0.0, 1.0);      // (the sea's tone: src/data/bake_sky.py; the shallows' own colour is in tCol)
  float cold = smoothstep(0.74, 0.81, abs(p.y));      // (only there is a white shoal ice: elsewhere it is a coral bank, or a river's mud)
  if (close * shoal * cold > 0.0 && raw.r > 0.12) {
    // near by the plates of the pack break into smaller ones, their edges hairs of thin grey ice, some of them open
    int sd = sideOf(p); vec2 x = flat6(p, sd) + (n3.rg - 0.5) * 0.0010; vec3 a = plates(x * 300.0, 31), b = plates(x * 930.0, 47); float wa = wide * 382.0, wb = wide * 1184.0, torn = smoothstep(0.40, 0.62, n2.a + (n1.a - 0.5) * 0.6);
    float ka = (1.0 - smoothstep(0.0, 0.012 + 0.05 * pow(a.y, 6.0) + wa, a.x)) * mix(0.40, 1.0, smoothstep(0.30, 0.60, a.y)) * (1.0 - smoothstep(0.06, 0.22, wa)), kb = (1.0 - smoothstep(0.0, 0.02 + wb, b.x)) * mix(0.35, 1.0, smoothstep(0.35, 0.80, b.y)) * (1.0 - smoothstep(0.06, 0.22, wb));
    raw *= 1.0 + (((a.z - 0.5) * 0.22 + (b.z - 0.5) * 0.10 * (1.0 - smoothstep(0.10, 0.40, wb)) + (n4.a - 0.5) * 0.16 + streak * 0.08) - (ka * (0.16 + 0.40 * torn) + kb * 0.34 * torn)) * close;
  }
  float ice = shoal * cold * smoothstep(0.14, 0.32, raw.r), wet = 1.0 - ice;
  // (a bank, or a river's mud, reaches to the shore itself: right at it the map is half land, so its colour is fetched from a little way out)
  vec3 bed = raw; float edge = close * (1.0 - smoothstep(0.02, 0.09, coast)), silt = 0.5;
  if (edge * wet > 0.0) {
    vec4 at = vec4(raw, 1.0) * 0.004; float of = 0.0; for (int i = 0; i < 4; i++) { vec3 o = p + (e * float((i & 1) * 2 - 1) + nn * float((i & 2) - 1)) * 0.0013, k = textureLod(tCol, o, 1.0).rgb; float w = clamp(1.0 - textureLod(tSky, o, 0.0).g * 4.0, 0.0, 1.0); at += vec4(k * k, 1.0) * w; of += w * w; }
    bed = mix(raw, at.rgb / at.w, edge); shoal = mix(shoal, max(shoal, of / at.w), edge * wet);
  }
  // its own colour: nearly black blue over the deep, a little greener and lighter over the shelves, the banks' own milk and
  // turquoise; it changes slowly, over hundreds of miles, and shows no wave
  float slow = texture(tVol, SPIN * p * 2.3).a + texture(tVol, SPUN * p * 5.9).a - 1.0, shelf = 1.0 - smoothstep(0.27, 0.52, mix(s.g, textureLod(tSky, p, 3.0).g, 0.5));
  vec3 water = mix(vec3(0.0024, 0.0088, 0.0215), vec3(0.0044, 0.0205, 0.0300), shelf) * (1.0 + 0.30 * slow) * mix(0.72, 0.62, smoothstep(0.5, 1.6, dist));
  if (near * max(shelf, shoal) > 0.0) {      // what the coast's waters carry: a little milk, drawn out along the shore in threads
    vec3 q = p + cross(p, climb(SPIN * p * 17.0) * SPIN) * 0.0060; q += cross(p, climb(SPUN * q * 45.0) * SPUN) * 0.0022;
    silt = mix(0.5, smoothstep(0.34, 0.72, textureLod(tVol, SPIN * q * 31.0 + uTime * 0.0010, log2(wide * 48.0) + 5.0).a), near); water += vec3(0.0085, 0.0170, 0.0125) * silt * exp(-max(coast, 0.0) * 7.0) * shelf * near;
  }
  water = mix(water, bed * (0.92 + 0.35 * slow * wet), shoal * mix((0.90 - 0.30 * close) * (0.85 + 0.30 * silt), 1.0, ice));
  water = mix(water, water * vec3(0.16, 0.20, 0.26) + vec3(0.0006, 0.0016, 0.0040), stepped);
  // (a lake is as dark as the deep sea: much land lies round about it)
  float open = smoothstep(-0.16, -0.02, (textureLod(tDat, p, MEAN).b * 255.0 - 128.0) / 127.0); water = mix(vec3(0.0026, 0.0088, 0.0180) * (1.0 + 0.30 * slow), water, max(open, ice));
  // the sky in it: deep blue overhead, pale near the horizon, dulled by the waves
  float fz = max(1.0 - vz, 0.0), fr = 0.02 + 0.98 * pow(fz, 2.9) / 3.0; vec3 seaC = water * (sun * max(mu, 0.0) * shade * 1.15) + mix(water, slate(raw) * mix(0.65, 0.35, stepped), ice * clamp(1.0 - mu * 4.0, 0.0, 1.0)) * (sky * 1.4 + ml * 0.9) + sky * fr * mix(vec3(0.24, 0.44, 0.90), vec3(0.95, 1.05, 1.10), fz * fz) * 0.55 * wet * (1.0 - 0.72 * stepped);
  // the lights that shine back from it: the sun, and by night faintly the moon
  float low = max(mu, 0.0) + vz, some = max(shine(p, uSun, v, 0.09, low).x * smoothstep(-0.02, 0.10, mu), shine(p, moon, v, 0.12, low).x * night);
  if (sea * wet > 0.0 && some > 0.0004) {
    vec3 cur = textureCube(tFlow, p).rgb * 2.0 - 1.0, lean; float far0 = (textureLod(tDat, p + e * 0.004, 2.0).b - textureLod(tDat, p - e * 0.004, 2.0).b), far1 = (textureLod(tDat, p + nn * 0.004, 2.0).b - textureLod(tDat, p - nn * 0.004, 2.0).b);
    vec3 to = -(e * far0 + nn * far1); to *= (1.0 - smoothstep(0.02, 0.40, coast)) / max(length(to), 0.02);
    float r2 = seaFace(p, wd, to, e * cur.x + nn * cur.y, wide, smoothstep(0.3, 1.3, dist), lean); vec3 sn = normalize(p + lean);
    // (seen whole, the glint has no round edge: broad patches of wind spread it wide and dim, calms between them hold it small and bright)
    float afar = smoothstep(0.35, 1.4, dist); r2 *= mix(1.0, mix(0.62, 1.7, smoothstep(-0.34, 0.34, texture(tVol, SPIN * p * 2.7 + uTime * 0.0022).a + texture(tVol, SPUN * p * 6.7 - uTime * 0.0044).a - 1.0)), afar);
    vec2 a = shine(sn, uSun, v, r2, low), b = shine(sn, moon, v, r2 + 0.03, low);
    float l = -log2(wide * 1.1), l0 = floor(l), gl = mix(glitter(SPIN * p * exp2(l0), uTime * 1.7), glitter(SPUN * p * exp2(l0 + 1.0), uTime * 1.7), l - l0); gl = mix(1.0, gl, clamp(0.04 + 0.04 * a.y, 0.0, 0.10 + 0.06 * near));
    // (seen whole, the Earth's glint is a silver sheen with one small bright heart, not a lamp: weaker, and falling off all the way)
    float sheen = mix(0.88, 0.16 + 0.36 * exp(-1.6 * a.y), afar);
    seaC += (sun * mix(vec3(1.0, 0.95, 0.85), vec3(0.93, 0.96, 0.97), afar) * a.x / (1.0 + 2.0 * a.x) * sheen * gl * shade * 2.4 * smoothstep(-0.02, 0.10, mu) + ml * b.x * 2.0 * mix(1.0, 0.25, afar)) * wet * (1.0 - 0.88 * stepped);
  }
  // a harbour town's light on the water before it
  if (night * wet > 0.0) { float by = cities(textureLod(tSky, p, 4.5).r); seaC += vec3(1.0, 0.50, 0.19) * by * by * 0.060 * night * close; }
  // the surf: on an open shore a white hair along the water's edge, in pieces, and further out now and then a second one that comes in
  if (close * open * wet > 0.0 && coast < 0.03) {
    float x = coast / max(px * 1.1, 0.0025), y = fract(n3.a * 5.0 - uTime * 0.09), rough = smoothstep(0.42, 0.62, n3.a * 0.5 + n4.a * 0.5);      // (x: how many hairs' breadths out)
    float foam = rough * (exp(-x * x * 0.8) * (0.6 + 0.4 * sin(uTime * 0.8 + n4.a * 30.0)) + 0.35 * exp(-(x - 3.0 * (1.0 - y)) * (x - 3.0 * (1.0 - y)) * 2.0) * y * (1.0 - y) * 4.0 * smoothstep(0.50, 0.60, n4.a));
    seaC = mix(seaC, vec3(0.42, 0.46, 0.48) * (sun * max(mu, 0.0) * shade + sky), foam * 0.30 * close);
  }
  seaC *= 0.976 + 0.048 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));      // (so dark and so smooth, it would show the screen's own steps)
  if (uFlat.z > 0.0) land *= mix(1.0, mapped(p, lum), uFlat.z);
  c = mix(land, seaC, sea);

  // ---- the night: cities, seen through the clouds as a glow
  if (night > 0.0 && s.r + mass > 0.01) {
    // from far off a town is a web of light with dark gaps; nearer, the glow over it sinks and its roads and lamps come out,
    // white-gold in the heart of a large one, rust in its outskirts
    float web = 0.50 + 0.62 * (1.0 - smoothstep(0.0, 0.16, abs(n2.a - 0.5))), glow = li * web * min(1.0, 0.35 + vz), heart = mass * mass; glow = glow / (1.0 + 0.8 * glow);
    vec3 far1 = mix(mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, glow)), vec3(1.0, 0.86, 0.64), smoothstep(0.30, 0.60, glow)) * glow * 1.35, soft = vec3(1.0, 0.42, 0.13) * (li * 0.09 + heart * 0.06);
    vec3 lamps = (mix(vec3(1.0, 0.46, 0.15), vec3(1.0, 0.74, 0.44), heart) * road + mix(vec3(1.0, 0.54, 0.20), vec3(1.0, 0.88, 0.68), heart) * lamp) * (0.10 + li * (0.55 + 2.3 * heart));
    vec3 made1 = mix(far1, soft, v1) + lamps;
#ifdef WEBLAMP
    made1 = webLamp(p, made1);
#endif
    c += made1 * night * (1.0 - 0.75 * smoothstep(0.1, 0.8, cloudy(textureLod(tSky, cloudAt(p), max(log2(wide / 0.0008), 0.0)).b)));
  }
  c = dimmed(haze(c, p, v, mu, vH) + rim(vz, mu, v));
#ifdef WEB
  c += webLight(p, vz);
#endif
  gl_FragColor = whole(finish(c), vBk);
}` });
  // In a headset the graphics chip draws the globe twice, 90 times a second, and what it minds is work a pixel (measured on a
  // Quest 3): the light and the air are worked out at the mesh's points, land and sea read only what they need, by night
  // nothing of the day's, and no loop stands anywhere in a program, taken or not
  const groundLean = () => ({
    vs: LIGHT_AT + `
attribute float aH; varying highp vec3 vP, vV; varying vec3 vSu, vSk, vBk; varying vec4 vHz;
void main() {
  vec3 at = position * (1.0 + aH); Sheet s; if (uFlat.w > 0.5) { s = sheet(position, aH); at = s.at; } vec4 w = modelMatrix * vec4(at, 1.0);
  vP = position * (1.0 + aH); vV = toEye(w.xyz); if (uFlat.w > 0.5) vV = unrolled(s, vV); vBk = behind(w.xyz); float mu = high(position), d = length(vV);      // (the raised place: the noise asked there does not run down the slopes)
  vSu = sunLight(mu); vSk = skyLight(mu); vHz = air(position, vV / d, mu, aH);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fs: `
uniform samplerCube tCol, tDat, tSky; varying highp vec3 vP, vV;
precision mediump float;
varying vec3 vSu, vSk, vBk; varying vec4 vHz;
${TURNS}void main() {
  highp vec3 p = vP, hv = normalize(vV); vec3 v = hv, P = p, S = uSun;
  vec3 e = normalize(vec3(p.z, 0.0, -p.x) + vec3(1e-4, 0.0, 0.0)), nn = cross(P, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p), cc = textureCube(tCol, p); vec3 raw = cc.rgb;
  vec2 g = (d.rg * 255.0 - 128.0) * (1.6 / 127.0); float coast = (d.b * 255.0 - 128.0) / 127.0;
  highp float hmu = high(p); float mu = hmu, slope = min(length(g), 1.0), px = fwidth(coast) + 1e-3, sea = smoothstep(-px, px, coast), stepped = steps();
  highp vec3 dp = fwidth(p); float lod = log2(max(max(dp.x, dp.y), dp.z) * 48.0), night = 1.0 - smoothstep(-0.10, 0.06, mu);
  raw *= raw; raw *= 1.0 - 0.34 * clamp(dot(raw, vec3(2.0, 4.0, 0.7)) - 0.6, 0.0, 1.0) * clamp(mu * 1.7 - 0.15, 0.0, 1.0);      // (a desert at noon keeps its shape)
  float grit = d.a; vec3 ml = moonLight(night);
  float shade = 1.0;
  if (mu > 0.0) { highp vec3 cs = cloudAt(p + (uSun - p * hmu) * (0.0105 / max(hmu, 0.16))); shade = 1.0 - 0.62 * smoothstep(0.08, 0.85, cloudy(textureCubeLodEXT(tSky, cs, max(lod + 5.0, 0.0)).b)) * smoothstep(0.0, 0.12, mu); }
  vec3 land = vec3(0.0), seaC = vec3(0.0);
  if (sea < 1.0) {
    vec3 alb = mix(raw * (1.0 + (grit - 0.5) * 0.35), vec3(0.094, 0.091, 0.086), clamp(s.r * 0.75 - 0.24, 0.0, 0.5));      // (a town by day: a pale stain)
    alb = mix(alb, vec3(0.050, 0.064, 0.090) * (0.55 + 1.5 * sqrt(dot(alb, vec3(0.3, 0.6, 0.1)))), stepped);
    vec3 n = normalize(P - (e * g.x + nn * g.y) * (1.25 + 1.3 * stepped) + (e * (grit - 0.5) + nn * (cc.a - 0.5)) * 0.5 * (0.15 + slope));
    vec3 n0 = normalize(P - (e * g.x + nn * g.y) * (0.70 / (1.0 + slope)) + (e * (grit - 0.5) + nn * (cc.a - 0.5)) * 0.10);      // (by night a mountain is a breath of shade under the lights)
    float lit0 = 0.5 + 0.5 * dot(n0, moonAt(P)); land = alb * (vSu * (max(dot(n, S), 0.0) * shade)) + dusk(alb, vSk, mu) * (0.75 + 0.25 * dot(n, P)) + slate(alb) * ml * (0.10 + lit0 * lit0 * lit0);
  }
  if (sea > 0.0) {
    // the page's sea in three reads: a slow swirl, which bends the place the next two are read at, so wind and slicks lie in
    // drawn-out threads; how rough they make it shows in the light that shines back, and nowhere else
    float shoal = clamp(1.0 - s.g * 4.0, 0.0, 1.0), ice = shoal * smoothstep(0.74, 0.81, abs(P.y)) * smoothstep(0.14, 0.32, raw.r), wet = 1.0 - ice;
    bool day = mu > -0.02; float vz = max(dot(P, v), 0.0), fz = 1.0 - vz, glint, tone = 1.0;
    if (day) {
    highp float T = uTime * 0.0022; vec4 big = textureLod(tVol, SPIN * p * 2.7 + T, max(lod + 1.4, 0.9)); highp vec3 q = p + cross(P, big.rgb - 0.5) * 0.022;
    vec4 mid = textureLod(tVol, SPUN * q * 6.7 - T * 2.0, lod + 2.75), fine = textureLod(tVol, q * SPIN * (57.0 + 1.1 * sin(uTime * 0.13)) + T * 8.0, lod + 5.8);      // (it goes through the volume as much as along it: the pattern changes where it is, it does not slide)
    float wind = smoothstep(0.26, 0.70, big.a * 0.42 + mid.a * 0.43 + fine.a * 0.15), thread = 1.0 - smoothstep(0.0, 0.07, abs(mid.a - 0.42)), r2 = mix(0.025, 0.043, wind) * (1.0 - 0.20 * thread * big.a) * (0.82 + 0.36 * fine.a);
    r2 *= mix(0.55, 1.8, smoothstep(-0.32, 0.32, big.a + mid.a * 0.8 + fine.a * 0.2 - 1.0));      // (the glint has no round edge: wide and dim where the wind blows, small and bright in the calms)
    // the sun shines back from it, by night faintly the moon
    tone += (0.60 * big.a - 0.30) * smoothstep(-0.02, 0.08, mu); highp vec3 h = normalize(uSun + hv); vec3 lean = (fine.rgb - 0.5) * 0.024; highp float nh = max(dot(normalize(P + lean - P * dot(lean, P)), h), 0.05), c2 = nh * nh;
    float f2 = 1.0 - max(dot(vec3(h), v), 0.0), f4 = f2 * f2;
    float off = (1.0 - c2) / (c2 * r2);
    glint = exp(-off) / (3.14159 * r2 * c2 * c2) * (0.02 + 0.98 * f4 * f4 * f2) * 0.25 / max(0.25, 0.35 * (max(mu, 0.0) + vz)); glint = 1.25 * glint / (1.0 + 2.0 * glint) * (0.16 + 0.36 * exp(-1.6 * off));      // (a silver sheen with a small bright heart, never a lamp)
    } else {      // (by night the moon lies on it, wide and dim: what the wind does to it cannot be seen, and the volume is not read)
      highp float nh = max(dot(p, normalize(moonAt(P) + hv)) / length(p), 0.05), c2 = nh * nh; float r2 = 0.036, off = (1.0 - c2) / (c2 * r2);
      glint = exp(-off) / (3.14159 * r2 * c2 * c2) * 0.02 * 0.25 / max(0.25, 0.35 * vz); glint = 0.50 * glint / (1.0 + 2.0 * glint) * (0.16 + 0.36 * exp(-1.6 * off));
    }
    // its own colour: nearly black blue over the deep, greener over the shelves, the banks' own milk and turquoise
    vec3 water = mix(vec3(0.0024, 0.0088, 0.0215), vec3(0.0044, 0.0205, 0.0300), 1.0 - smoothstep(0.27, 0.52, s.g)) * tone * 0.66;
    water = mix(water, raw * mix(vec3(0.92, 0.80, 0.74), vec3(1.0), ice), shoal); water = mix(water, water * vec3(0.16, 0.20, 0.26) + vec3(0.0006, 0.0016, 0.0040), stepped);
    seaC = water * (vSu * (max(mu, 0.0) * shade * 1.15)) + mix(water, slate(raw) * mix(0.65, 0.35, stepped), ice * clamp(1.0 - mu * 4.0, 0.0, 1.0)) * (vSk * 1.4 + ml * 0.9) + (vSk * (0.02 + 0.33 * fz * fz * fz) * mix(vec3(0.24, 0.44, 0.90), vec3(0.95, 1.05, 1.10), fz * fz) * 0.55 + (day ? vSu * vec3(0.93, 0.96, 0.97) * (shade * 1.9 * smoothstep(-0.02, 0.10, mu)) : vec3(0.90, 1.0, 1.12) * (ml.g * 2.0 * smoothstep(0.02, 0.12, -mu))) * (glint * (1.0 - 0.55 * stepped))) * (wet * (1.0 - 0.72 * stepped));
  }
  if (uFlat.z > 0.0) land *= mix(1.0, mapped(p, dot(raw, vec3(0.3, 0.6, 0.1))), uFlat.z);
  vec3 c = mix(land, seaC, sea);
  float li = cities(s.r); li *= li * night;
  if (li > 0.0004) {
    li *= (0.50 + 0.62 * (1.0 - smoothstep(0.0, 0.16, abs(grit - 0.5)))) * min(1.0, 0.35 + max(dot(P, v), 0.0)); li = li / (1.0 + 0.8 * li);
    vec3 lamps = mix(mix(vec3(1.0, 0.47, 0.15), vec3(1.0, 0.68, 0.34), smoothstep(0.10, 0.60, li)), vec3(1.0, 0.86, 0.64), smoothstep(0.30, 0.60, li)) * (li * 1.35);
#ifdef WEBLAMP
    lamps = webLamp(p, lamps);
#endif
    c += lamps;
  }
  c = dimmed(c * (1.0 - vHz.a * vec3(0.62, 0.80, 1.0)) + vHz.rgb + rim(dot(P, v), mu, v));
#ifdef WEB
  c += webLight(p, max(dot(P, v), 0.0));
#endif
  gl_FragColor = whole(finish(c), vBk);
}` });

  // ================= the clouds: one shell round their tops. From far off they are the satellite's own picture, every tone
  // of it, with the light laid over its relief; near by a line of sight is followed down through them in short steps, so a
  // cloud has a body, a lit side and a shaded one, and is seen from its side when we look along the ground =================
  const C0 = 1.0068, CT = 0.0092;
  const cloudPage = () => ({
    defines: { FACE: L.F.toFixed(1), FAR: (Math.log2(L.F) - 5.6).toFixed(2), STEPS: L.small ? 10 : 24, C0: C0.toFixed(6), CT: CT.toFixed(6) },
    vs: `
varying vec3 vP, vV; varying float vEnd;
void main() { vP = position * (C0 + CT); vec3 at = vP; Sheet s; if (uFlat.w > 0.5) { s = sheet(position, C0 + CT - 1.0); at = s.at; } vec4 w = modelMatrix * vec4(at, 1.0); vV = toEye(w.xyz); if (uFlat.w > 0.5) vV = unrolled(s, vV); vEnd = mix(1.0, 0.75 * smoothstep(-0.92, 0.10, dot(position, uRU)), uFlat.z) * mix(1.0, smoothstep(-0.975, -0.90, dot(position, uRU)), uFlat.w); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: OVER + `
uniform samplerCube tSky, tCol, tDat; varying vec3 vP, vV; varying float vEnd;      // (vEnd: none at the flat map's very edge, where the clouds' wide triangles tear)
float cover(vec3 q, float l) { return cloudy(textureLod(tSky, q, l).b); }
void main() {
  vec3 v = normalize(vV), p0 = normalize(vP); float dist = length(vV), b = dot(vP, v), q = b * b - (dot(vP, vP) - C0 * C0);
  // the way through the layer: down to its floor, or, past the Earth's edge, to where it comes lowest (what lies behind that is
  // hidden or a pixel's worth: followed on, the steps would leap from pixel to pixel)
  float gr = max(q, 0.0) / sqrt(max(q, 0.0) + 0.0012), way = b - gr, st = way / float(STEPS), mu = high(p0);
  // how wide a pixel is there, and a step: nothing finer is read (inside the branch below the card could not tell); towards
  // the Earth's edge a pixel covers a long strip of cloud, and is read as wide
  float px = max(length(dFdx(v)), length(dFdy(v))) * dist, fine = max(px, st * 0.75), g1 = clamp(gr, 0.03, 1.0), lp = max(0.0, log2(px * FACE * 0.64 / (sqrt(g1) * min(1.0, g1 / 0.12)))), lc = max(0.0, log2(fine * FACE * 0.64)), lv = max(0.0, log2(max(px, st * 0.30) * 48.0 * 24.0));
  vec3 cv = cloudAt(v), cs = cloudAt(lamp(p0, mu)), x0 = cloudAt(vP); vec4 n1 = texture(tVol, x0 * 6.0 + uTime * 0.0012);
  float far = smoothstep(0.42, 0.85, dist), day = smoothstep(-0.04, 0.55, mu);

  // ---- the picture: how much cloud the satellite saw where the line of sight comes to mid height
  vec3 xm = normalize(x0 - cv * way * 0.45), ts = cs - xm * dot(cs, xm); ts /= max(length(ts), 0.05);
  // (past the Earth's edge it is seen from its side: as high as it is thick)
  float low0 = sqrt(max(dot(vP, vP) - b * b, 0.0)), side = clamp((low0 - C0) / CT, 0.0, 1.0); lp += 2.0 * smoothstep(0.0, 0.3, side);
  // (and for a near viewer the clouds behind the horizon sink into the haze there: standing over it, they would float in the sky)
  float sunk = smoothstep(0.9900, 1.0015, low0) * (1.0 - smoothstep(0.8, 1.7, dist)); lp += 2.0 * sunk;
  float c1 = cover(xm, lp), c0 = c1 * (1.0 - smoothstep(c1 * 0.9, c1 * 0.9 + 0.3, side)), t2 = c0 * c0, a2 = 1.0 - exp(-3.1 * t2 * clamp(way / CT * 0.7, 1.0, 4.0)), lit2 = 0.60 + 0.42 * smoothstep(0.35, 1.0, c0);
  // its relief: what is thicker than its neighbour on the sun's side catches the light, what is thinner lies in its shade
  float low = 1.0 - smoothstep(0.05, 0.75, mu), r1 = 0.0;
  if (c0 > 0.01) r1 = (c1 - cover(xm + ts * 0.0035, lp + 0.6)) * 0.65 + (c1 - cover(xm + ts * 0.0120, lp + 2.0)) * 0.55;
  lit2 *= clamp(1.0 + r1 * (0.55 + 1.25 * low) * smoothstep(0.02, 0.20, gr), 0.35, 1.35);
  float a = 0.0, lit = 0.0;
  float w0 = far < 1.0 ? textureLod(tSky, x0, FAR).b : 0.0, w1 = far < 1.0 ? textureLod(tSky, x0 - cv * way, FAR).b : 0.0;
  if (max(w0, w1) > 0.012) {
    float was = -1.0, low1 = 1.0 + 2.5 * (1.0 - smoothstep(0.0, 0.14, gr)) * (1.0 - smoothstep(0.25, 0.80, dist)), half1 = 0.13 - (n1.a - 0.5) * 0.25;
    for (int i = 0; i <= STEPS; i++) {
      vec3 x = x0 - cv * st * float(i); float r = length(x), hh = clamp((r - C0) / CT, 0.0, 1.0);
      float hk = low1 * mix(3.4, 0.85, smoothstep(0.10, 0.62, mix(w0, w1, float(i) / float(STEPS))));      // (a small cloud alone is a low one, not a post; and none stands up like a wall behind the horizon of a near viewer)
      vec4 n2 = textureLod(tVol, x * 24.0 - uTime * 0.0030, lv);
      vec3 wp = (n2.rgb - 0.5) * 0.0020;
      float cov = min(1.0, cover(x + wp, lc) * 1.25);
      // round at the top and at the floor; the billows eat into it, the finer the nearer
      float body = cov * 1.05 + (n2.a - 0.5) * 0.36 * smoothstep(0.0, 0.3, cov) - half1 - hk * hh * hh - 0.30 * (1.0 - smoothstep(0.0, 0.16, hh));
      if (body > -0.3 && cov > 0.02) { body += (textureLod(tVol, x * 83.0 + uTime * 0.0045, lv + 1.8).a - 0.52) * 0.62; if (dist < 0.9) body += (textureLod(tVol, x * 231.0 - uTime * 0.0060, lv + 3.3).a - 0.5) * 0.32 * (1.0 - smoothstep(0.3, 0.9, dist)); if (dist < 0.3) body += (textureLod(tVol, x * 617.0 + uTime * 0.0080, lv + 4.7).a - 0.5) * 0.26 * (1.0 - smoothstep(0.1, 0.3, dist)); }
      // the cloud between the last step and this one, its edge found on the line between the two
      float hi = max(was, body), lo = min(was, body), seg = lo > 0.0 ? 0.5 * (was + body) : hi > 0.0 ? 0.5 * hi * hi / max(hi - lo, 1e-4) : 0.0, len = st * (was < 0.0 && body > 0.0 ? body / (body - was) : 1.0); was = body;
      if (seg > 0.0005) {
        // the light is asked for where the line of sight ends in it, not where the step happened to fall, or long steps would show as shelves
        float dens = min(seg, 0.36); x += cv * (len - min(len, 0.0005 / max(dens, 0.02))); hh = clamp((length(x) - C0) / CT, 0.0, 1.0);
        // how much cloud stands between here and the sun
        vec3 xs = x + cs * 0.0042; float hs = clamp((length(xs) - C0) / CT, 0.0, 1.5);
        float ds = max(0.0, min(1.0, cover(xs + wp, lc + 0.7) * 1.25) * 1.05 + (textureLod(tVol, xs * 24.0 - uTime * 0.0030, lv).a - 0.5) * 0.36 - half1 - hk * hs * hs);
        float l = exp(-ds * 4.2) * 0.86 + 0.14 * hh, k = (1.0 - exp(-dens * st * 2800.0)) * (1.0 - a);
        lit += (l * (0.55 + 0.45 * hh) + 0.05) * k; a += k; if (a > 0.985) break;
      }
    }
    lit = lit / max(a, 1e-3) * (0.30 + 0.72 * lit2); a = min(a * 1.015, 1.0);      // (the satellite's tones on the bodies too)
  }
  // near by the picture's thin sheets lie under the bodies; further off there is only the picture
  float ve = a2 * mix(0.45, 1.0, far); a *= 1.0 - far; lit = mix(lit2, lit, a / max(a + ve * (1.0 - a), 1e-3)); a += ve * (1.0 - a);
  a *= uOn * vEnd * smoothstep(0.0, 0.10 + 0.12 * far, b) * mix(0.70, 1.0, smoothstep(-0.12, 0.05, mu)) * (1.0 - 0.93 * sunk);
  vec3 c = vec3(0.97, 0.98, 1.0) * (sunLight(mu) * (0.10 + 0.90 * day) * lit * mix(0.40, 0.56, far) + skyLight(mu) * (0.20 + 0.22 * lit) + cloudMoon(p0, mu) * lit);
  // (what lies under it, roughly, for the lens: over)
  vec3 gp = normalize(vP - v * b * 0.02), gc = vec3(0.0); if (uFin < 0.5) { gc = textureLod(tCol, gp, 4.0).rgb; gc = mix(gc * gc, vec3(0.010, 0.014, 0.022), smoothstep(0.45, 0.60, textureLod(tDat, gp, 3.0).b)); gc = finish(dimmed(gc * (sunLight(mu) * max(mu, 0.0) + skyLight(mu)) + vec3(0.010, 0.014, 0.022))); }
  gl_FragColor = over(finish(dimmed(haze(c, p0, v, mu, 0.014))), a, dot(gc, vec3(0.3, 0.5, 0.2)));
}` });
  // the headset's clouds: the satellite's picture where the line of sight comes to mid height, so they stand over their
  // shadows and shift against the ground as the head moves; the light over their relief; near by, billows from the noise
  const cloudLean = () => ({
    defines: { C0: C0.toFixed(6), CT: CT.toFixed(6) },
    vs: LIGHT_AT + CLOUDY + LAMP + `
varying highp vec3 vX, vW, vT, vG; varying vec3 vSu, vSk; varying vec4 vHz; varying vec3 vN;
void main() {
  vec3 q = position * (C0 + CT), at = q; Sheet s0; if (uFlat.w > 0.5) { s0 = sheet(position, C0 + CT - 1.0); at = s0.at; } vec4 w = modelMatrix * vec4(at, 1.0); vec3 V = toEye(w.xyz); if (uFlat.w > 0.5) V = unrolled(s0, V); float d = length(V), mu = high(position);
  vX = cloudAt(q); vW = cloudAt(V); vec3 s = cloudAt(lamp(position, mu)), n = cloudAt(position), t = s - n * dot(s, n); vT = t * (0.0035 / max(length(t), 0.05));
  vSu = sunLight(mu) * ((0.10 + 0.90 * smoothstep(-0.04, 0.55, mu)) * 0.56) + cloudMoon(position, mu); vSk = skyLight(mu); vHz = air(position, V / d, mu, 0.014);
  vN = vec3(1.0 - smoothstep(0.05, 0.75, mu), 1.0 - smoothstep(-0.10, 0.06, mu), mix(1.0, 0.75 * smoothstep(-0.92, 0.10, dot(position, uRU)), uFlat.z) * mix(1.0, smoothstep(-0.975, -0.90, dot(position, uRU)), uFlat.w)); vG = q - V * ((CT + 0.006) / max(dot(q, V), 0.02 * d));
  gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: OVER + `
uniform samplerCube tSky; varying highp vec3 vX, vW, vT, vG;
precision mediump float;
varying vec3 vSu, vSk; varying vec4 vHz; varying vec3 vN;      // (vN: how low the light stands, how far it is night, none at the flat map's very edge; vG: the place on the ground behind it)
void main() {
  highp vec3 v = normalize(vW); highp float b = dot(vX, v), rr = dot(vX, vX), q = b * b - (rr - C0 * C0), gr = max(q, 0.0) / sqrt(max(q, 0.0) + 0.0012), way = b - gr;
  highp vec3 xm = vX - v * (way * 0.45);
  highp float low0 = sqrt(max(rr - b * b, 0.0)); float side = clamp((low0 - C0) / CT, 0.0, 1.0), sunk = smoothstep(0.9900, 1.0015, low0), g = gr, thick = clamp(way * (0.7 / CT), 1.0, 4.0);
  float nt = vN.y; vec4 sk = textureCube(tSky, xm, 2.0 * side + 0.9 * nt); float c1 = cloudy(sk.b);      // (by night the eye sees no crumb of a cloud: softer, flatter, thinner)
  c1 = clamp(c1 + (sk.a - 0.5) * (0.85 - 0.55 * nt) * smoothstep(0.02, 0.35, c1) * (1.0 - 0.6 * c1), 0.0, 1.0);
  float c0 = c1 * (1.0 - smoothstep(c1 * 0.9, c1 * 0.9 + 0.3, side)), r1 = c1 - cloudy(textureCube(tSky, xm + vT * (1.0 + 1.6 * nt), 0.6 + 2.0 * side + 0.9 * nt).b);
  float a = 1.0 - exp(-(3.1 - 1.3 * nt) * c0 * c0 * thick), lit = (0.60 + 0.42 * smoothstep(0.35, 1.0, c0)) * clamp(1.0 + r1 * (0.80 + (1.45 - 0.9 * nt) * vN.x) * smoothstep(0.02, 0.20, g), 0.35, 1.35);
  a *= uOn * vN.z * smoothstep(0.0, 0.22, float(b)) * mix(0.70, 1.0, min(vSk.b * 8.0, 1.0)) * (1.0 - 0.93 * sunk);
  vec3 c = vec3(0.97, 0.98, 1.0) * (vSu * lit + vSk * (0.20 + 0.22 * lit));
  if (nt > 0.0) { float by = cities(textureCubeLodEXT(tSky, vG, 4.2).r); c += vec3(1.0, 0.62, 0.32) * (by * by * 0.16 * nt * c0); }      // (a town under it lights it from below, wide and soft)
  gl_FragColor = over(finish(dimmed(c * (1.0 - vHz.a * vec3(0.62, 0.80, 1.0)) + vHz.rgb)), a, 0.10 + 0.5 * vSk.g - 0.02 * nt);
}` });

  // ================= the air: the thin bright line round the disc, and by night the faint green one high over it =================
  const airRing = () => ({
    side: THREE.BackSide,
    vs: `
varying vec3 vP, vV, vBk;
void main() { vec4 w = modelMatrix * vec4(position * 1.09, 1.0); vP = position * 1.09; vV = toEye(w.xyz); vBk = behind(w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fs: `
varying vec3 vP, vV, vBk;
void main() {
  vec3 v = normalize(vV), c = vP - v * dot(vP, v);        // where the line of sight comes nearest the globe's middle
  float r = length(c), h = max(r - 1.0, 0.0); vec3 p = c / r; float mu = high(p), s = max(dot(v, -uSun), 0.0);
  float px = max(fwidth(r), 1e-5), rise = clamp((r - 1.0) / (1.6 * px), 0.0, 1.0);      // (the air starts softly at the ground's edge, over a pixel and a half: its brightest line is thinner than a pixel and stood there as a row of dots)
  float edge = max(1.0 - h / 0.085, 0.0), day = dawn(mu), a = (0.95 * exp(-h * 235.0) + 0.050 * exp(-h * 52.0)) * edge * edge * rise;
  vec3 col = mix(vec3(0.95, 0.34, 0.09), vec3(0.23, 0.50, 1.0), smoothstep(-0.06, 0.20, mu - h * 1.5));
  col = mix(col, vec3(0.92, 0.95, 1.0), 0.92 * exp(-h * 60.0) * smoothstep(-0.05, 0.12, mu));      // (its foot, by day, is white)
  // by night: a breath of blue on the ground's edge, and over a dark gap the air's own glow, some 95 km up: a thin line, the oxygen's green on top of
  // sodium's tan, a little of it below, where the line of sight runs through more of it, and a last trace of red above
  float o = (h - 0.0150) * (h > 0.0150 ? 520.0 : 300.0), below = smoothstep(0.0, 0.0150, h) * (1.0 - smoothstep(0.0140, 0.0160, h)), above = step(0.0150, h) * exp(-(h - 0.0150) * 95.0);
  vec3 glow = vec3(0.0260, 0.0340, 0.0150) * exp(-o * o) + vec3(0.0066, 0.0056, 0.0030) * below + vec3(0.0050, 0.0022, 0.0026) * above;
  vec3 light = col * day * a * (1.0 + 2.6 * pow(s, 6.0)) + ((1.0 - day) * rise * uNight.y) * (NIGHTAIR * exp(-h * 230.0) + glow * edge);
  light *= late() * uFlat.y; float al = clamp(a * day * 0.55, 0.0, 1.0) * late() * uFlat.y; vec3 d = finish(dimmed(light));
  if (uAR > 0.5) al = max(al, 0.75 * max(d.r, max(d.g, d.b)));      // (over a light room it covers as much as it shines, or it would burn out to white)
  gl_FragColor = (uFin > 0.5 ? vec4(d, al) : vec4(back(d + shown(vBk) * (1.0 - al)) - vBk * (1.0 - al), al)) * uOn;
}` });

  // ================================================================================================= one planet ==
  function make(K, set, o = {}) {
    if (L.job < JOBS.length) throw new Error('PLANET: its maps are not read yet (PLANET.prep)');
    const fo = o.face || 0, R = o.radius || 1, group = new THREE.Group(), turn = -(fo + 90) * D2, drift = (o.drift || 0) * D2, v1 = x => ({ value: x }), v3 = () => ({ value: new THREE.Vector3(1, 0, 0) }), F = FX.u;
    group.name = 'planet'; group.rotation.y = turn; group.scale.setScalar(R);
    const U = { uSun: v3(), uMoon: v3(), uMoonC: { value: new THREE.Vector3(1, 1, 1) }, uNight: v1(new THREE.Vector2(1, 0)), uTime: v1(0), uOn: v1(1), uDim: v1(0), uLamps: v1(1), uCl: v1(new THREE.Vector2(1, 0)), uThin: v1(new THREE.Vector2(1, 1)),
      uRoll: v1(new Float32Array(132)), uFlat: v1(new THREE.Vector4(0, 1, 0, 0)), uRU: v3(), uRE: v3(), uRN: v3(),
      uFin: F.uFin, uAR: F.uAR, uTop: F.uTop, uLow: F.uLow, uPool: F.uPool, uPoolD: F.uPoolD, tVol: v1(L.vol), tCol: v1(L.tex.col || null), tDat: v1(L.tex.dat || null), tSky: v1(L.tex.sky || null), tFlow: v1(L.tex.flow || null) };
    { const f = ROLL.frame((la, lo) => { const c = Math.cos(la * D2); return [c * Math.cos(lo * D2), Math.sin(la * D2), -c * Math.sin(lo * D2)]; }); U.uRU.value.set(...f.U); U.uRE.value.set(...f.E); U.uRN.value.set(...f.N); }
    // a program of the planet: solid ones lie on nothing (their alpha is 1, over a real room their share), the others are laid over what is there
    function mat(name, q, clear) {
      const m = new THREE.ShaderMaterial({ name: 'planet-' + name, uniforms: U, defines: q.defines || {}, vertexShader: VHEAD + q.vs, fragmentShader: GLSL + (clear ? LAMP : '') + q.fs, side: q.side === undefined ? THREE.FrontSide : q.side });
      m.toneMapped = false; if (clear) { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; } else m.blending = THREE.NoBlending;
      set.mats.push(m); return m;
    }
    const add = (n, g, m, order) => { const e = new THREE.Mesh(g, m); e.name = 'planet ' + n; e.renderOrder = order; e.frustumCulled = false; group.add(e); return e; };
    const gq = L.page ? groundPage() : groundLean(); if (o.web) { Object.assign(U, o.web.uniforms); gq.defines = Object.assign(o.web.lamp ? { WEB: 1, WEBLAMP: 1 } : { WEB: 1 }, gq.defines); gq.fs = gq.fs.replace('void main() {', () => o.web.head + 'void main() {'); }      // (light laid on the ground by who stands on it: web.head has vec3 webLight(place, how flat it is seen))
    const ground = add('ground', L.mesh, mat('ground', gq), 0);
    const air = add('air', L.air, mat('air', airRing(), true), 5);
    const clouds = add('clouds', L.clouds, mat('clouds', L.page ? cloudPage() : cloudLean(), true), 6);
    ground.geometry.addEventListener('dispose', dispose);      // (the story gone: the shared dispose frees what hangs in the scene, and the maps go with it)
    // places. The group's parent frame: x east of the meridian that faces you, y north, z towards you
    const dir = (la, lo, q = [0, 0, 0]) => { const c = Math.cos(la * D2), a = (lo - fo) * D2; q[0] = c * Math.sin(a); q[1] = Math.sin(la * D2); q[2] = c * Math.cos(a); return q; };
    const height = (la, lo) => { const c = Math.cos(la * D2); return heightAt(c * Math.cos(lo * D2), Math.sin(la * D2), -c * Math.sin(lo * D2)); };
    const place = (la, lo, lift = 0, q = [0, 0, 0]) => { const r = R * (1 + height(la, lo) + lift); dir(la, lo, q); q[0] *= r; q[1] *= r; q[2] *= r; return q; };
    const say = (x, d) => (x === undefined ? d : x < 0 ? 0 : x > 1 ? 1 : x), S0 = [12, 160];
    function update(p, t) {
      const on = set.uA.value * say(p.up, 1); group.visible = on > 0.003; if (!group.visible) return;
      const s = p.sun || S0, c = Math.cos(s[0] * D2), x = c * Math.cos(s[1] * D2), y = Math.sin(s[0] * D2), z = -c * Math.sin(s[1] * D2), a = t * 0.0012 + drift, dim = say(p.dim, 0), k = Math.min(1, dim / 0.8), cl = say(p.cloud, 1) * (1 - 0.85 * k * k * (3 - 2 * k));
      // (the moon: over the dark side, some forty degrees to the east of its middle, so that a coast and a ridge still show there)
      U.uSun.value.set(x, y, z); U.uMoon.value.set(-0.77 * x - 0.64 * z, 0.15 - 1.5 * y, 0.64 * x - 0.77 * z).normalize();
      U.uOn.value = on; if (p.moon) U.uMoonC.value.set(p.moon[0], p.moon[1], p.moon[2]); const n = say(p.night, 0.5); U.uNight.value.set(1 + NIGHT * n, Math.min(1, 2 * n)); U.uDim.value = dim; U.uLamps.value = say(p.lamps, 1); U.uTime.value = t; U.uCl.value.set(Math.cos(a), Math.sin(a));
      U.uThin.value.set(1 + 1.6 * (1 - cl), 0.35 + 0.65 * cl); clouds.visible = cl > 0.003;
      { const u = p.flat || 0, v = U.uFlat.value; v.set(u, 1 - Math.min(1, u * 4), p.eve || 0, u > 0 ? 1 : 0); if (u > 0) U.uRoll.value = p.sheet; air.visible = v.y > 0; }
    }
    return { group, update, dir, height, place, dispose, page: L.page, F: L.F,
      under: { uniforms: { tPlanetSky: U.tSky, uPlanetCl: U.uCl, uPlanetThin: U.uThin }, head: under(turn) } };
  }
  // for a thread's or a lamp's vertex program (the group's parent frame, a unit direction): what the clouds over it leave of its light
  const under = a => `
uniform samplerCube tPlanetSky; uniform vec2 uPlanetCl, uPlanetThin;
float planetClear(vec3 n) {
  n = vec3(${Math.cos(a).toFixed(6)} * n.x - ${Math.sin(a).toFixed(6)} * n.z, n.y, ${Math.sin(a).toFixed(6)} * n.x + ${Math.cos(a).toFixed(6)} * n.z); n = vec3(uPlanetCl.x * n.x - uPlanetCl.y * n.z, n.y, uPlanetCl.y * n.x + uPlanetCl.x * n.z);
  return 1.0 - 0.75 * smoothstep(0.1, 0.8, clamp(pow(textureLod(tPlanetSky, n, 1.0).b, uPlanetThin.x) * uPlanetThin.y, 0.0, 1.0));
}
`;
  return { prep, begin: () => { if (!L.job) prep(1); }, ball, sphere, make, dispose, L };
})();
if (typeof module !== 'undefined') module.exports = { PLANET };
