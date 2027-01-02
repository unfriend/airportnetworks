// The story's light and materials (FX): the film layer's studio, its things cut and melted from scale to scale (tools/engine/SPEC.md, "The film layer"). A file of helpers, not a set.
const FX = fxLight({ cuts: FXMELT, tone(W, sets) { hallLight(sets.hall); const g = sets['globe:world']; if (g && g.group.visible) for (let i = 0; i < 9; i++) W[i] *= .1; } });   // (round the globe it is as dark as space is)
function lookMore(o, xr) { if (!xr) o.back *= GL.fit; }   // (a small page stands further off: the haze steps back with it, or it would swallow the picture)
// The light on the two figures while they stand in the hall (notes/hall.md): not the dark studio's but the evening's. The sun low on the left, warm, a little further round and higher than it lies on the
// floor, so that it grazes a body and models it across; the lit ceiling, strongest before them on the left; the floor's warm light from below; the shaded side cool and clear, about a third as bright. It
// belongs to the hall: it turns with the view, goes down with the lamps (hall_glass), and gives way to the studio's as the view goes into a body (set.lit, sets/hall.js).
const hallLight = (() => {
  // key, keyC: where the sun stands and its light; r, g, b: the soft light all round, how it leans (x right, y up, z to you) and its middle
  const HL = { key: [-.87, .36, .33], keyC: [2.25, 1.52, .94], r: [-.14, .08, .01, .200], g: [-.11, .11, -.01, .210], b: [-.07, .15, -.03, .240] };
  const u = FX.u, base = { key: u.uKey.value.clone(), keyC: u.uKeyC.value.clone(), r: u.uShR.value.clone(), g: u.uShG.value.clone(), b: u.uShB.value.clone() }, v = [0, 0, 0], mix = (a, b, k) => a + (b - a) * k; let was = 0;
  const round = (to, from, l, q, k) => { wayPath.turn(q, l, v); to.set(mix(from.x, v[0], k), mix(from.y, v[1], k), mix(from.z, v[2], k), mix(from.w, l[3], k)); };
  return Object.assign(hall => {
    const k = hallLight.now = hall && hall.group.visible ? hall.lit || 0 : 0; if (!k && !was) return; was = k; const q = TRIP.last.q;
    wayPath.turn(q, HL.key, v); u.uKey.value.set(mix(base.key.x, v[0], k), mix(base.key.y, v[1], k), mix(base.key.z, v[2], k)).normalize(); u.uKeyC.value.set(mix(base.keyC.x, HL.keyC[0], k), mix(base.keyC.y, HL.keyC[1], k), mix(base.keyC.z, HL.keyC[2], k));
    round(u.uShR.value, base.r, HL.r, q, k); round(u.uShG.value, base.g, HL.g, q, k); round(u.uShB.value, base.b, HL.b, q, k);
  }, { of: HL });
})();
// A solid's pixel half in half precision: on a headset's chip that is .05 to .13 of a frame where a long shader fills the view (measured in the Quest 3, 2 January 2027), and light, colours and directions need no more: a step is a thousandth of what they are. What does: a place, in
// thousandths of a millimetre, the phase of a pattern worked out from it, a number that a hash is made of. Those are named (keep: 'vRest ph q ...', wherever the texts declare them) and stay as they were. A computer's card takes no notice, so what this does to a picture is seen on
// a headset or a phone only
FX.half = (() => {
  const LIT = 'vec3 fxLight(Mat m, vec3 V) {', END = 'return (c + m.emi) * uGain.w;\n}\n', OWN = [['uShR', 'hR'], ['uShG', 'hG'], ['uShB', 'hB'], ['uGain', 'hK'], ['uKeyC', 'hC'], ['uKey', 'hD']];
  // (each declaration with a name of them in it, whole: a statement, or one thing a function is given)
  const wide = (t, keep) => { const R = /\b(float|vec2|vec3|vec4)\s+(?=[A-Za-z_]\w*\s*(?:[=;,)(\[]))/g; let o = '', from = 0, m; while ((m = R.exec(t))) { if (/\b(highp|mediump|lowp)\s+$/.test(t.slice(Math.max(0, m.index - 9), m.index))) continue; let i = m.index + m[0].length, deep = 0; const names = [], name = j => { const w = /^\s*([A-Za-z_]\w*)/.exec(t.slice(j, j + 60)); if (w) names.push(w[1]); }, given = /[(,][ \t]*(?:(?:in|out|inout|const)\s+)?$/.test(t.slice(Math.max(0, m.index - 12), m.index)); name(i);
    for (; i < t.length; i++) { const c = t[i]; if (c === '(' && i === m.index + m[0].length + names[0].length) break; if (c === '(' || c === '[') deep++; else if (c === ')' || c === ']') { if (--deep < 0) break; } else if (c === ';' && !deep) break; else if (c === ',' && !deep) { if (given) break; name(i + 1); } } if (names.some(n => keep.has(n))) { o += t.slice(from, m.index) + 'highp '; from = m.index; } } return o + t.slice(from); };
  return (m, keep) => {
    let t = m.fragmentShader; const v = m.vertexShader, a = t.indexOf(LIT), e = a < 0 ? -1 : t.indexOf(END, a); if (e > 0) { let f = t.slice(a + LIT.length, e + END.length); for (const [n, h] of OWN) f = f.replace(new RegExp(`\\b${n}\\b`, 'g'), h); t = t.slice(0, a) + LIT + `\nvec4 ${OWN.slice(0, 4).map(([n, h]) => h + ' = ' + n).join(', ')}; vec3 hC = uKeyC, hD = uKey;` + f + t.slice(e + END.length); } t = t.replace('uniform highp samplerCube uEnv', 'uniform mediump samplerCube uEnv');
    // (a number both halves know must be of one precision in both)
    t = t.replace(/\buniform (?!highp |mediump |lowp )(\w+) ([^;]+);/g, (s, k, n) => (n.split(',').some(w => new RegExp(`\\buniform [^;]*\\b${w.trim().split('[')[0]}\\b`).test(v)) ? `uniform highp ${k} ${n};` : s));
    m.fragmentShader = 'precision mediump float;\nprecision mediump sampler2D;\nprecision mediump samplerCube;\n' + wide(t, new Set(('vUv ' + keep).split(' '))); m.needsUpdate = true; return m;
  };
})();
// a file wanted only later (glass, a level near an organ): in, or not yet; one that cannot be fetched is said once and left out, and the picture goes on without it (MODELS.prep throws, and a throw in a frame is
// an empty picture: seen on q3x, 26 December 2026). Read and unpacked in a Worker (MODELS.open): on the page a file of 9 MB was one step of 50 ms
const LATE_BAD = new Set(), LATE_ASKED = new Set(), lateFile = (name, ms) => { if (LATE_BAD.has(name)) return false; if (!LATE_ASKED.has(name)) { LATE_ASKED.add(name); MODELS.open([name]); } try { return MODELS.prep(name, ms); } catch (e) { LATE_BAD.add(name); console.error(e); return false; } };
