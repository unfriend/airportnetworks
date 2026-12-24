// The ovary in its place, closed or cut open; its store, fifty years over it, one follicle that ripens (src/README.md, "organ").
//   organ_open    0 closed .. 1 the front half lifted away: the cut face
//   organ_tube    0 .. 1  the tube with its fringe, the ligament, the vessels of the stalk, the sheet
//   organ_age     20 .. 70 (years): how many of each kind follow the study's lines (OVARY3D_DATA.level); smaller (.62 of its length at 70), paler, furrowed
//   organ_store   0 .. 1  the share of the resting follicles left (1 at birth, .23 at puberty, .0007 at 51), told at organ_age 20; with age the rest goes
//   organ_kind_vessel, _macrophage, _albicans, _follicle   0 .. 1  a kind lit, the others dimmed
//   organ_ripe    0 .. 1  the month's follicle: small .. ripe and bulging (the room's place: OVARY3D_DATA.place.ripe)
//   organ_deep    0 | 1   you are inside the ripe one's hollow, the hall coming in over it: only the cut face is drawn, not the back and the vessels nobody sees from there
//   organ_net     0 .. 1  threads between neighbors, seen through the closed ovary
//   organ_tags    0 .. 1  explore mode's count tags
//   organ_years   0 .. 1  fifty years as one ramp (over organ_age while it is over 0)      organ_number  0 .. 1  the age in figures beside it
//   organ_doubt   0 .. 1  the macrophages the first reader sees .. only as many as the second does
//   organ_lamps   0 .. 1  dusk, and the light goes through the scars of the cut, one after another      organ_one  0 .. 1  they sink back, all but one
//   organ_write   0 .. 1  in the fifty years: the light goes the same way and writes the scars that came with them
// Models: src/models/organ.mjs. The cut face is one mesh. Every follicle, scar and vessel in it is a patch with a size of its own (uFe); the tissue
// between is pushed aside by as much as they take up, and closes over them when they go, its picture moving with it. All parts of the organ make
// room for the ripening follicle by one rule (orgGrow) and shrink round the hilum by another (orgAge).
// Drawn for counted (at 20, both readers' lines averaged): a follicle for one in a slice (37), a macrophage for one (56), a scar for about 9 (5, of
// 45; in the end 17), a cut vessel for about 20 (52, of 1,050); a resting follicle for about 170 of the 1.5 million at birth (9,000).
// The light that reads and writes (sets organ and mark): one small warm light that goes low over the cut, the same in both. RUN: what it does to the tissue near it
// (uRun: where it is in the set's own frame, and how strong; k: how many of mark's units one of this set's is); of(set, n): the bright point itself with a tail of n - 1.
// lastMark(): the scar that stays in the last picture, as it lies now in the organ's own frame: { at, r, n } its middle, its radius, which way it looks (null: no ovary yet)
const ORGAN = {
  RUN: `
uniform vec4 uRun;
vec3 runs(vec3 c, vec3 n, float k) { vec3 d = (uRun.xyz - vP) * k; float q = dot(d, d); d *= inversesqrt(q); float l = clamp(dot(n, d), 0.0, 1.0); return c * vec3(1.0, 0.78, 0.52) * (uRun.w * ((0.12 + l) * 3.0 / (1.0 + 66.0 * q) + 0.42 * l * exp2(-3.6 * q))); }`,
  of(set, n) { const g = FX.glow(set, n, { light: 1, fall: 9, move: 'light = iCol.a; P += normalize(fxEye() - P) * 0.03;', body: 'c = c * 0.55 + vC * vec3(1.0, 0.92, 0.80) * (2.4 * exp2(-q * 260.0) + 0.5 * exp2(-q * 40.0));' }); g.frustumCulled = false; g.renderOrder = 49; set.group.add(g); for (let i = 0; i < n; i++) g.at.iCol.set([255, 205, 138, 255], 4 * i); return g; },
  // (a ramp's easing undone, so the light goes at one speed; a smooth curve through four places)
  lin: u => .5 - Math.sin(Math.asin(1 - 2 * Math.max(0, Math.min(1, u))) / 3), spline: (a, b, c, d, u) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))),
  lastMark: () => null,
};
SETS.organ = calmParts(function* (K) {
  const { THREE, clamp } = K, D = OVARY3D_DATA, set = K.newSet('organ'), fx = FX.of(set), lin = FX.lin, V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d), V3 = (a, b, c) => new THREE.Vector3(a, b, c), v = x => ({ value: x });
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, FE = MODELS.meta('organ').feats, NF = FE.length, RI = FE.findIndex(f => f[0] === 'ripe'), LI = FE.findIndex(f => f[0] === 'luteum'), RIPE_R = D.place.ripe[3], R0 = FE[RI][4], RP = FE[RI].slice(1, 4);
  fx.goes = true;
  yield;
  // ---- what the parts share. uRip: the ripe follicle's middle and radius now; uAgeK: the shape's age, the organ's size, its surroundings' size, 1 - age
  const own = { uRip: v(V4(FE[RI][1], FE[RI][2], FE[RI][3], R0)), uAgeK: v(V4(0, 1, 1, 1)), uLit: v(V4(0, 0, 0, 0)), uLit2: v(V4(0, 0, 0, 0)), uDim: v(0), uOld: v(V3(1, 1, 1)) }, uRun = v(V4(0, 0, 0, 0));
  const HEAD = `uniform vec4 uRip, uAgeK, uLit, uLit2; uniform vec3 uOld; uniform float uDim; centroid varying vec4 vKw;
const vec3 ORG_HIL = vec3(0.02, 0.50, -0.10); const float ORG_R0 = ${R0.toFixed(4)};
float orgGrow(float d) { float r = uRip.w; return r <= ORG_R0 ? d : pow(max(d * d * d + r * r * r - ORG_R0 * ORG_R0 * ORG_R0, 1e-9), 0.33333333); }
void orgPush(inout vec3 p, inout vec3 n, float k) { if (uRip.w > ORG_R0) { vec3 d = p - uRip.xyz; float l = max(length(d), 1e-4), g = orgGrow(l) / l; vec3 u = d / l; float a = dot(n, u); n = normalize(mix(n, (n - u * a) / g + u * (a * g * g), k)); p = mix(p, uRip.xyz + d * g, k); } }
vec3 orgAge(vec3 p, float bound) { return ORG_HIL - vec3(0.0, 0.15 * uAgeK.x, 0.0) + (p - ORG_HIL) * mix(uAgeK.z, uAgeK.y, bound); }   // (all of it sinks a little as it shrinks: the middle stays in the picture)
`;
  const BUMP = 'm.n = normalize(N - vec3(1.0 - N.x * N.x * a, -N.x * N.y * a, -N.x) * g.x - vec3(-N.x * N.y * a, 1.0 - N.y * N.y * a, -N.y) * g.y);';
  const lerp3 = (a, b, k) => a + (b - a) * k;
  const attr = (g, file, list) => { for (const [k, a, w, nz] of list) g.setAttribute(k, new THREE.BufferAttribute(MODELS.arr(file, a), w, !!nz)); return g; };
  const mesh = (g, m, up) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; (up || set.group).add(e); return e; };
  const more = (m, a) => { m.vertexShader = m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/, s => a + '\n' + s); return m; };

  yield;
  // ================================================================ the cut ==
  const uFe = v(new Float32Array(4 * 112)), face = attr(MODELS.geo('organ', 'face'), 'organ', [['aFe', 'faceFe', 4], ['aRe', 'faceRe', 2, 1], ['aAge', 'faceAge', 4, 1]]);
  const MO = MODELS.meta('organ'), SCS = MO.scars, SC0 = SCS[0][0], NSC = SCS.length, SCP = MO.scar.map(a => 'vec2(' + a.map(x => x.toFixed(6)).join(', ') + ')');   // (the scars and the yellow body: their first number, each one's size; where their pictures lie)
  const cob = MODELS.meta('organ').cob.map(a => 'vec2(' + a.map(x => x.toFixed(5)).join(', ') + ')');
  const faceU = { uFe, uRun, uSc: v(new Float32Array(NSC)), uHa: v(new Float32Array(4 * NSC)), uOne: v(0), uPic: v(MODELS.tex('organ', 'face')), uLo: v(V3(.50, .17, .17)), uHi: v(V3(1.24, 1.32, 1.38)), uTheca: v(V3(...lin('#a2443b'))), uPk: v(V4(2.0, .8, 1, 0)), uRipe: v(0), uPale: v(0), uBed: v(V3(...MO.bed)) };
  // (two programs over one mesh, each half the length for a headset's driver: T false the tissue with its scars, T true what lies in it: follicles, vessels, the yellow body)
  const faceMat = (g, T, mir, its) => more(FX.solid(set, { geo: g, uv: true, wrap: .5, thin: .55, coat: 1, side: mir ? THREE.BackSide : THREE.FrontSide, uniforms: Object.assign({ uMir: v(mir ? -1 : 1), uGone: mir ? lidU.uGone : v(0) }, own, faceU, its),
    head: HEAD + `uniform float uMir, uGone, uRipe, uPale; uniform vec3 uBed; uniform float uSc[${NSC}]; uniform vec4 uHa[${NSC}]; varying float vRp; varying vec3 vDm;`, last: 'vOn *= 1.0 - uGone;',
    move: `
  { vRp = 0.0; vDm = vec3(0.0); int id = int(aFe.x + 0.5); float s = 1.0, own = 0.0, red = aFe.z / 255.0, wet = aFe.w / 255.0, halo = 0.0;
    ${T ? `
    vec4 fe = uFe[id]; { float q = floor(fe.w / 8.0); s = fe.w - 8.0 * q; own = q / 63.0; } if (aFe.y > 0.5 && aFe.y < 1.5) { vRp = -3.0 - (floor(uSc[0] * 15.0 + 0.5) + 0.03 + 0.93 * own) / 16.0; vBake.xy = mix(vBake.xy, vec2(1.0), uPale * 0.9); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), uPale)); p.z = mix(p.z, fe.z, uPale); vCol.rgb = mix(vCol.rgb, uBed, uPale); }
    float rm = aRe.x * 0.65, g = s; vDm = vec3((p.xy - fe.xy) / rm, max(fe.z - p.z, 0.0) / rm); vec3 b = p - fe.xyz;
    if (id == ${RI}) { if (s > 1.0) { float D = length(vec2(rm, ${(.055 * R0 + .0012).toFixed(5)})); g = orgGrow(D) / D; } float h = length(b.xy) / rm, k = 1.0 - 0.62 * uRipe; b.xy *= h > 0.7 ? (1.0 - (1.0 - h) * k) / h : (1.0 - 0.3 * k) / 0.7; vRp = uRipe; } p = fe.xyz + b * g; if (s < 0.004) on = 0.0;` : `
    // a scar is painted into the tissue it lies in: where in its round frame this place is (vDm.xy), whose folds (vDm.z, and how far it has come), how old and how lit (vRp under -1)
    if (aFe.y > 5.5) { vec4 fe = uFe[id]; float q = floor(fe.w / 8.0), e = fe.w - 8.0 * q; vDm = vec3((aRe * 2.0 - 1.0) * ${MO.scarW.toFixed(1)} / max(e, 0.06), aFe.w + 0.9 * smoothstep(0.03, 0.40, e)); vRp = -1.0 - (floor(uSc[id - ${SC0}] * 15.0 + 0.5) + 0.03 + 0.93 * q / 63.0) / 16.0; red = wet = 0.0; p.z += aAge.w * (0.04 * smoothstep(0.5, 1.0, e)); }
    else if (id < 250) { vec4 fe = uFe[id]; s = mod(fe.w, 8.0); vec2 d = p.xy - fe.xy; float rm = aRe.x * 0.65, R = aRe.y * 0.65;
      if (R > 0.0) { if (id == ${RI}) s = min(s, 1.0); float B2 = dot(d, d), k = rm * rm, A2 = max(B2 - k * 1.002, 0.0) / (1.0 - k / (R * R)), w = clamp(1.0 - A2 / (R * R), 0.0, 1.0); p.xy = fe.xy + d * (sqrt(A2 + s * s * k * w) / max(sqrt(B2), 1e-5)); p.z = mix(p.z, fe.z + s * (p.z - fe.z), w); vDm.z = w * s; float o = w * max(1.0 - s, 0.0); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), o)); vBake.xy = mix(vBake.xy, vec2(1.0), o); red *= smoothstep(0.0, 0.7, s) * (id == ${LI} ? 1.0 - uPale : 1.0); if (id == ${RI} && uRip.w > ORG_R0) p.z = fe.z + (p.z - fe.z) * mix(1.0, uRip.w / ORG_R0, w); }
    }`}
    ${T ? `if (id != ${RI})` : ''} { vec2 d = p.xy - uRip.xy; float l = max(length(d), 1e-4); p.xy = uRip.xy + d / l * orgGrow(l); }
    // the light a lit scar throws into the tissue round it
    ${T ? `if (uLit.z > 0.0 && vRp < -2.5) { vec2 d = p.xy - uHa[0].xy; halo = uHa[0].w * exp(-dot(d, d) * uHa[0].z); }` : `if (uLit.z > 0.0) for (int i = 0; i < ${NSC}; i++) { vec2 d = p.xy - uHa[i].xy; halo += uHa[i].w * exp(-dot(d, d) * uHa[i].z); }`}
    p += aAge.xyz * (0.16 * uAgeK.x); p.z *= uMir; n.z *= uMir; p = orgAge(p, 1.0);
    ${T ? 'float lit = own, til = 0.0; if (vRp < -2.5) { til = uPale; lit = mix(own, min(halo, 1.0), uPale); }' : 'float lit = min(halo, 1.0), til = 1.0;'} vKw = vec4(wet, lit, red, til); vCol.rgb = mix(vCol.rgb, vec3(dot(vCol.rgb, vec3(0.34, 0.46, 0.20))) * vec3(1.74, 1.29, 1.14), mix(0.30, 0.70, til) * uAgeK.x); vCol.rgb = mix(vCol.rgb, uTheca, red * 0.85); vCol.rgb *= mix(vec3(1.0), vec3(1.10, 0.90, 0.87), uDim * uAgeK.x) * (1.0 - uDim * 0.64 * (1.0 - lit)); }`,
    fhead: 'uniform sampler2D uPic; uniform vec3 uLo, uHi; uniform vec4 uPk; uniform float uOne;' + ORGAN.RUN,
    body: `
  { vec3 t = texture2D(uPic, vUv).rgb; vec3 N = vec3(m.n.xy, m.n.z * uMir); ${T ? 'float d = vKw.x, w = smoothstep(0.0, 0.07, d);' : ''}
    // a scar in the tissue (models/organ-scar.mjs): sK how much of it shows here, sT its own tone, sA its age, sL how lit; the yellow body, once pale, is one too
    float sK = 0.0, sT = 0.0, sA = 0.0, sL = 0.0, sR = 9.0, sC = 0.0; vec3 sW = vec3(0.0); vec2 sG = vec2(0.0), qx = dFdx(vDm.xy), qy = dFdy(vDm.xy), ux = dFdx(vUv), uy = dFdy(vUv);
    if (vRp < -0.5) { ${T ? `float c = (-vRp - 3.0) * 16.0; vec2 q = vDm.xy * 1.03; sC = smoothstep(0.25, 0.95, uPale); { vec3 b = textureGrad(uPic, ${SCP[2]} + vDm.xy * ${SCP[3]}, qx * ${SCP[3]}, qy * ${SCP[3]}).rgb; b.b = max(b.b, 0.36); t = mix(t, b, smoothstep(0.1, 0.7, uPale)); }`
      : 'float c = (-vRp - 1.0) * 16.0, kin = floor(vDm.z); vec2 q = vDm.xy; sC = min(fract(vDm.z) / 0.9, 1.0);'} sA = floor(c) / 15.0; sL = clamp((fract(c) - 0.03) / 0.93, 0.0, 1.0); sR = length(q);
      if (sR < 1.09 && sC > 0.0) { vec2 pw = ${SCP[1]} * (0.5 / ${MO.scarE.toFixed(2)}), at = ${SCP[0]} + ${SCP[1]} * vec2(0.5) + ${T ? `vec2(0.0, 3.0) * ${SCP[4]};` : `vec2(mod(kin, 3.0), floor(kin / 3.0) + (kin > 5.5 ? 1.0 : 0.0)) * ${SCP[4]}; if (kin > 10.5) { pw = ${SCP[6]} * (0.5 / ${MO.scarE.toFixed(2)}); at = ${SCP[5]} + ${SCP[6]} * 0.5; }`} vec3 o = textureGrad(uPic, at + vec2(q.x, -q.y) * pw, vec2(qx.x, -qx.y) * pw, vec2(qy.x, -qy.y) * pw).rgb;
        float th = min(o.b / 0.30, 1.0), fb = clamp((t.b - 0.5) * 3.2, -1.0, 1.0); sK = smoothstep(0.02, 0.80 + 0.18 * sA, th * (1.0 + (0.55 + 0.65 * sA) * fb)) * (0.93 - 0.27 * sA) * sC; sT = clamp((o.b - 0.30) / 0.70, 0.0, 1.0); sG = o.rg - 0.498;
        // (its slopes lie in its own round frame: turned back by how that one lies on the tissue's)
        ${T ? '' : `{ vec2 a = vec2(ux.x, -ux.y * ${(MO.pic[1] / MO.pic[0]).toFixed(5)}), r = vec2(qx.x * a.x + qx.y * a.y, qx.y * a.x - qx.x * a.y); r /= max(length(r), 1e-9); sG = vec2(sG.x * r.x + sG.y * r.y, sG.y * r.x - sG.x * r.y); }`} } }
    ${T ? '' : 'float ves = smoothstep(0.33, 0.20, t.b) * (1.0 - sK), sq = vRp > -0.5 ? smoothstep(0.25, 0.80, vDm.z) : 0.0;'}   // (sq: how squeezed the tissue lies here, against a follicle: its picture is too fine there to carry a shine)
    ${T ? `if (vRp * w > 0.01) { vec2 c = (vUv - ${cob[0]}) / ${cob[1]}; t = mix(t, texture2D(uPic, ${cob[0]} + ${cob[1]} * (0.04 + 0.92 * abs(fract(c * 2.1 + 0.2) * 2.0 - 1.0))).rgb, 0.75 * w * smoothstep(0.0, 0.5, vRp)); } t.b = mix(t.b, 0.5 + (t.b - 0.5) * 0.55, w);` : 't.b = mix(t.b, 0.5, ves * uAgeK.x * 0.6);'}
    float a = 1.0 / (1.0 + max(N.z, -0.8)); vec2 g = (t.rg - 0.498) * (uPk.x * (1.0 - 0.30 * uAgeK.x) * ${T ? '(1.0 - 0.6 * w)' : '(1.0 - 0.7 * sq)'} * (1.0 - 0.85 * sK)) + sG * (1.5 * sK);
    ${BUMP} m.n.z *= uMir;
    m.col *= t.b < 0.5 ? mix(uLo, vec3(1.0), t.b * 2.0) : mix(vec3(1.0), uHi, t.b * 2.0 - 1.0); ${T ? '' : 'm.col *= 1.0 + 1.6 * uDim * uLit.w * ves;'}
    if (sK > 0.0) { vec3 c = mix(vec3(0.56, 0.28, 0.235), vec3(0.80, 0.625, 0.475), smoothstep(0.05, 0.80, sT)) * (0.80 + 0.28 * sT); c = mix(c, vec3(0.64, 0.475, 0.405) * (0.80 + 0.30 * sT), 0.62 * sA); c = mix(c, vec3(dot(c, vec3(0.34, 0.46, 0.20))) * vec3(1.12, 0.95, 0.89), 0.35 * uAgeK.x); sW = c; m.col = mix(m.col, mix(m.col * vec3(1.04, 0.98, 0.94), c * (1.0 - uDim * 0.64 * (1.0 - sL)), smoothstep(0.0, 0.26, sT)), sK); m.thin = mix(m.thin, 0.55, sK); }
    m.rough = mix(m.rough + (0.5 - t.b) * 0.22${T ? '' : ' * (1.0 - ves) - 0.12 * ves'}, 0.36, sK * 0.8); m.coat *= mix(${T ? 'smoothstep(0.36, 0.62, t.b)' : 'max(smoothstep(0.36, 0.62, t.b), ves)'}, 0.45, sK) * uPk.y;
    m.rough = mix(m.rough, 0.85, vKw.w * (1.0 - sK) * max(0.55 * uAgeK.x, uDim * (1.0 - vKw.y)));   // (old, or dim, the tissue has no wet light)
    m.coat *= ${T ? '(1.0 - w)' : '(1.0 - 0.95 * sq)'} * (1.0 - 0.95 * smoothstep(0.0, 0.5, vKw.z)) * smoothstep(0.15, 0.62, dot(m.n, V)) * (1.0 - 0.92 * uDim * (1.0 - vKw.y)) * (1.0 - 0.65 * uAgeK.x);
    { float l = ${T ? 'vKw.y' : 'max(vKw.y, uLit.w * ves)'}; m.col *= mix(vec3(1.0), vec3(1.0, 0.90, 0.76) * (0.42 + 0.58 * m.open * m.open), vKw.y * (1.0 - vKw.w)); m.emi += m.col * mix(vec3(1.0, 0.82, 0.62), vec3(1.0, 0.44, 0.22), vKw.w${T ? '' : ' * (1.0 - ves)'}) * (l * mix(0.62, ${T ? '0.85' : 'mix(0.85, 0.34, ves)'}, vKw.w) * m.open);
      // lit (0.6: read once; to 1: as the light comes by), a scar has a soft light of its own, cream where it is thick, none in its star and clefts, and a breath of warmth round it
      if (sL * sC > 0.0) { float fl = max(sL - 0.6, 0.0) * 2.5, on = min(sL / 0.6, 1.0); m.emi += (sW * vec3(1.0, 0.84, 0.66) * ((0.30 * on + 0.55 * fl) * smoothstep(0.02, 0.55, sT) * sK)); m.coat *= 1.0 - 0.3 * on * sK; } }
    if (uRun.w > 0.0) m.emi += runs(m.col / (1.0 - 0.64 * uDim), normalize(mix(normalize(vN), m.n, mix(0.55, 1.0, sK))), mix(1.9, 3.1, uOne)) * (1.0 - 0.45 * uOne * (1.0 - sK));
    // under the fluid: seen through straw, the deeper the warmer; over it one still skin, bent up at its edge, that carries the light
    ${T ? `if (w > 0.0) { m.col *= mix(vec3(1.0), exp(vec3(0.02, -0.30, -0.74) * d), w); m.rough = mix(m.rough, 0.95, w); vec2 q = vDm.xy + V.xy / max(V.z * uMir, 0.3) * vDm.z; float r2 = dot(q, q); vec3 pn = normalize(vec3(q * (0.20 + 0.75 * smoothstep(0.30, 0.72, r2)), uMir)); float e = 1.0 - clamp(dot(pn, V), 0.0, 1.0), e2 = e * e;
      m.emi += textureLod(uEnv, 2.0 * dot(pn, V) * pn - V, 0.6).rgb * (w * (0.045 + 0.9 * e2 * e2 * e) * (1.0 - smoothstep(0.80, 0.95, r2)) * (1.0 - uDim * 0.6 * (1.0 - vKw.y))); }` : ''} }` }), 'attribute vec4 aFe, aAge; attribute vec2 aRe; uniform highp vec4 uFe[112]; uniform vec3 uTheca;');
  const lidU = { uGone: v(0) }, lid = new THREE.Group(), capG = attr(MODELS.geo('organ', 'cap'), 'organ', [['aFe', 'capFe', 4], ['aRe', 'capRe', 2, 1], ['aAge', 'capAge', 4, 1]]); set.group.add(lid);
  const [tissueG, thingG] = (() => { const I = face.index.array, f = MODELS.arr('organ', 'faceFe'), L = [[], []]; for (let i = 0; i < I.length; i += 3) { const l = L[f[4 * I[i] + 1] > 4.5 && f[4 * I[i] + 1] < 6.5 ? 0 : 1]; l.push(I[i], I[i + 1], I[i + 2]); } return L.map(l => { const g = new THREE.BufferGeometry(); for (const k in face.attributes) g.setAttribute(k, face.attributes[k]); g.userData = face.userData; g.setIndex(l); return g; }); })();
  const cut = [mesh(tissueG, faceMat(face, false, false)), mesh(thingG, faceMat(face, true, false))], cut2 = mesh(capG, faceMat(capG, false, true), lid);
  // the ovary of twenty, kept beside the one that grows older: the same mesh and programs once more, small and dim, a still picture
  const twinU = { uGone: v(1), uFe: v(new Float32Array(4 * 112)), uSc: v(new Float32Array(NSC)), uRip: v(V4(...RP, .5 * R0)), uAgeK: v(V4(0, 1, 1, 1)), uLit: v(V4(0, 0, 0, 0)), uLit2: v(V4(0, 0, 0, 0)), uDim: v(.52), uOld: v(V3(1, 1, 1)), uRun: v(V4(0, 0, 0, 0)), uOne: v(0), uRipe: v(0), uPale: v(0) }, twin = new THREE.Group(); set.group.add(twin); mesh(tissueG, faceMat(face, false, false, twinU), twin); mesh(thingG, faceMat(face, true, false, twinU), twin);

  yield;
  // ============================================================ the outside ==
  const skinU = { uSkin: v(MODELS.tex('organskin', 'skin')), uCutOn: v(0) };
  // (its own light, the set's times set.skinLit: the room's set lets it out of the dark as you come out of the hall)
  const skinV = new THREE.Vector4(); set.skinLit = 1; const skinGain = { get value() { const g = fx.uGain.value, k = set.skinLit; return skinV.set(g.x * k, g.y * k, g.z * k, g.w); } };
  const skinMat = (g, gone) => more(FX.solid(set, { geo: g, uv: true, wrap: .55, thin: .5, coat: .5, uniforms: Object.assign({ uGone: gone, uGain: skinGain }, own, skinU),
    head: HEAD + `uniform float uGone, uCutOn; varying vec3 vL;`, last: 'vOn *= 1.0 - uGone;',
    move: `
  { float y = uAgeK.x; vec3 p0 = p; p += aAge.xyz * (0.16 * y); n = normalize(mix(n, fxOct(aNo), y)); vBake.xy = mix(vBake.xy, vec2(aAge.w, min(vBake.y, 0.4 + 0.6 * aAge.w)), y);
    float d = length(p - uRip.xyz); orgPush(p, n, 1.0); float near = uRip.w > ORG_R0 ? 1.0 - smoothstep(0.75, 1.45, length(p - uRip.xyz) / uRip.w * 1.0) : 0.0; 
    vL = p0; p = orgAge(p, 1.0); vKw = vec4(near * smoothstep(0.12, 0.40, uRip.w), 0.0, 0.0, 0.0); vCol.rgb *= 1.0 - 0.72 * uDim; }`,
    fhead: 'uniform sampler2D uSkin;',
    body: `
  { vec3 t = texture2D(uSkin, vUv).rgb; float s = vL.z < 0.0 ? -1.0 : 1.0, y = uAgeK.x; vec3 N = vec3(m.n.xy, m.n.z * s); float a = 1.0 / (1.0 + max(N.z, -0.8)); vec2 g = (t.rg - 0.498) * (1.7 - 0.6 * vKw.x + 1.5 * y); if (y > 0.0) g += (texture2D(uSkin, abs(fract(vUv * 1.35 + 0.13) * 2.0 - 1.0)).rg - 0.498) * vec2(2.2 * y); g *= mix(0.15, 1.0, smoothstep(0.20, 0.75, dot(normalize(vN), V)));   // (bent away at the edge, a wrinkle would break the reflected light into scribbles)
    ${BUMP} m.n.z *= s; float bl = clamp(1.0 - t.b * 2.0, 0.0, 1.0) * (1.0 - 0.45 * y), pa = clamp(t.b * 2.0 - 1.0, 0.0, 1.0);
    m.col = mix(m.col, mix(vec3(0.36, 0.15, 0.12), vec3(0.67, 0.54, 0.47), smoothstep(0.30, 0.95, m.open)), 0.74 * y); m.col = mix(m.col, vec3(0.74, 0.47, 0.33), vKw.x * 0.7); m.col = mix(m.col, m.col * vec3(0.52, 0.12, 0.13), bl * (1.0 + 0.2 * vKw.x)); m.col = mix(m.col, vec3(0.82, 0.74, 0.70), pa * 0.8);
    { vec3 b1 = (vL - vec3(-0.222, -0.172, 0.420)) / 0.165, b2 = (vL - vec3(0.412, -0.224, 0.353)) / 0.090; float q1 = length(b1), q2 = length(b2), q = min(q1, q2), gl = smoothstep(1.02, 0.80, q) * (1.0 - y);   // (two follicles so near the skin that it is thin as glass over them: dark and clear in the middle, the light that went in lies as a crescent on the far side, vessels run over them)
      if (gl > 0.0) { vec3 bn = normalize(q1 < q2 ? b1 : b2); float cr = smoothstep(-0.05, 0.75, -dot(bn, vec3(uKey.xy, 0.0))) * smoothstep(0.25, 0.80, q); vec3 am = mix(vec3(0.36, 0.175, 0.115), vec3(0.50, 0.24, 0.165), smoothstep(0.2, 0.95, q)); m.col = mix(m.col, am * (1.0 - 0.55 * bl), 0.86 * gl * (1.0 - 0.55 * uDim)); m.emi += vec3(0.86, 0.46, 0.20) * (gl * cr * 0.42 * (1.0 - uDim) * (1.0 - 0.6 * bl)); m.rough = mix(m.rough, 0.16, gl); m.coat = mix(m.coat, 2.2, gl); } }
    float ed = uCutOn * smoothstep(0.17, 0.03, abs(vL.z) + 0.03 * (t.b - 0.5)); m.col = mix(m.col, mix(vec3(0.74, 0.575, 0.485), vec3(0.67, 0.54, 0.47), y) * (1.0 - 0.72 * uDim), 0.92 * ed);   // (where the cut goes through it, the skin is seen as the pale firm coat it is)
    m.rough = mix(1.0, m.rough + 0.08 + 0.10 * y - 0.06 * vKw.x, smoothstep(0.42, 0.88, min(dot(normalize(vN), V), dot(m.n, V)))); m.coat *= (1.0 - 0.80 * y) * 1.7 * (0.45 + 0.55 * smoothstep(0.40, 0.56, t.b)) * smoothstep(0.45, 0.90, dot(m.n, V)); m.n = normalize(m.n + V * max(0.0, 0.42 - dot(m.n, V))); m.thin += 0.5 * vKw.x; { float sh = smoothstep(0.15, -0.45, dot(m.n, uKey)) * (1.0 - 0.70 * ed); m.coat *= 1.0 - ed; m.emi += m.col * vec3(0.10, 0.075, 0.065) * ed; m.col = mix(m.col, m.col * mix(vec3(1.45, 0.92, 0.76), vec3(1.12, 0.96, 0.86), y), sh); m.emi += m.col * mix(vec3(0.10, 0.055, 0.04), vec3(0.13, 0.085, 0.07), sh); } vec3 nb = normalize(mix(normalize(vN), m.n, 1.7)); m.emi += textureLod(uEnv, 2.0 * dot(nb, V) * nb - V, 1.0).rgb * (0.13 * (1.0 - ed) * (1.0 - 0.80 * y) * smoothstep(0.42, 0.62, t.b) * smoothstep(0.62, 0.95, min(dot(normalize(vN), V), dot(m.n, V)))); }` }), 'attribute vec4 aAge; attribute vec2 aNo;');
  const lidG = attr(MODELS.geo('organskin', 'lid'), 'organskin', [['aAge', 'lidAge', 4, 1], ['aNo', 'lidNo', 2, 1]]), backG = attr(MODELS.geo('organskin', 'back'), 'organskin', [['aAge', 'backAge', 4, 1], ['aNo', 'backNo', 2, 1]]);
  const lidMesh = mesh(lidG, skinMat(lidG, lidU.uGone), lid), back = mesh(backG, skinMat(backG, v(0)));

  // a place on a leaf of the fringe: t along it, s across (-1 .. 1); wave: which way the frill leans there
  const v3 = a => 'vec3(' + a.map(x => x.toFixed(5)).join(', ') + ')', LEAF = (() => { const f = MODELS.meta('organplace').fringe; return `attribute vec4 aLa, aLb, aLc, aLd;
const vec3 ORG_FU = ${v3(f.u)}, ORG_FV = ${v3(f.v)}, ORG_FA = ${v3(f.ax)};
vec3 orgLeaf(float t, float s, out float wave) {
  float L = aLa.w, W = aLb.w, sd = aLc.w, tw = aLd.x, ru = aLd.y, k = aLd.z, a = aLd.w; vec3 b0 = aLa.xyz, sw = L * vec3(0.16 * sin(uT * 0.62 + a - 1.0) + 0.05 * sin(uT * 1.13 + 3.0 * a), 0.05 * sin(uT * 0.53 + 2.0 * a), 0.15 * sin(uT * 0.47 + 2.0 * a));
  vec3 p1 = b0 + aLb.xyz * (L * 0.42) + 0.25 * sw, p2 = p1 + aLc.xyz * (L * 0.62) + sw, e0 = p1 - b0, e1 = p2 - p1, T = normalize(mix(e0, e1, t)), P = mix(mix(b0, p1, t), mix(p1, p2, t), t);
  vec3 S = cross(ORG_FA, b0 - ${v3(f.e.slice(0, 3))}); S = normalize(S - T * dot(S, T)); vec3 N = cross(T, S); float q = tw * t * t, c = cos(q), z = sin(q); vec3 S1 = S * c + N * z; N = N * c - S * z; S = S1;
  P += N * (L * 0.055 * t * sin(6.0 * t + sd * 40.0 - uT * 0.55)) + S * (L * 0.05 * t * sin(4.3 * t + sd * 71.0));
  float w = W * (0.45 + 0.75 * smoothstep(0.0, 0.55, t)) * sqrt(max(1.0 - pow(clamp((t - 0.88) / 0.12, 0.0, 1.0), 2.0), 0.0)) * (1.0 - 0.45 * smoothstep(0.50, 1.0, t)) * (1.0 + 0.20 * sin(t * 9.0 + sd * 50.0) + 0.10 * sin(t * 21.0 + sd * 31.0)), far = max(s * s, 0.35 * smoothstep(0.70, 1.0, t)), am = W * ru * smoothstep(0.12, 0.62, t) * far * (1.0 - 0.94 * smoothstep(0.62, 0.98, t));
  float ph = k * (t * L / 0.42 + 0.10 * sin(7.0 * t + sd * 20.0)) + sd * 60.0 + s * 2.4; wave = (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far) * far * smoothstep(0.05, 0.4, t); float lobe = cos(ph) * am * 0.28;
  return P + S * (s * (w + lobe)) + T * ((1.0 - s * s) * 0.10 * W * t * t) + N * (-0.45 * w * s * s + am * (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far));
}`; })();

  yield;
  // ======================================================= what holds it ==
  const place = new THREE.Group(); set.group.add(place); const placeU = { uTube: v(1) };
  const softG = attr(MODELS.geo('organplace', 'soft'), 'organplace', [['aSo', 'softSo', 4, 1], ['aVe', 'softVe', 4, 1]]), veilG = attr(MODELS.geo('organplace', 'veil'), 'organplace', [['aSo', 'veilSo', 4, 1]]);
  const softMesh = mesh(softG, more(FX.solid(set, { geo: softG, uv: true, side: THREE.DoubleSide, wrap: .6, thin: .6, coat: .18, uniforms: Object.assign({ uSkin: skinU.uSkin }, own, placeU), head: HEAD + 'uniform float uTube; varying float vShow;', last: 'vOn *= vShow; if (vOn < 0.004) on = 0.0;',
    move: `
  // (a vessel, aVe.w over 0: it thins to its middle line when it goes, with age or because the parts round the ovary are not shown)
  if (aVe.w > 0.05) { float go = aVe.w, inn = smoothstep(0.984, 0.9995, aSo.w), k = (go > 0.99 ? 1.0 : smoothstep(0.0, 0.16, go - uAgeK.x + 0.08)) * mix(smoothstep(0.0, 0.5, inn), smoothstep(0.0, 0.35, aSo.z), uTube); if (k < 0.02) on = 0.0; p += aVe.xyz * (0.08 * (1.0 - k));
    orgPush(p, n, aSo.w); p = orgAge(p, aSo.w); vShow = aSo.z * mix(uTube, 1.0, inn); vCol.rgb *= mix(vec3(1.0), vec3(0.92, 0.95, 0.9), uAgeK.x) * (1.0 - uDim * 0.78 * (1.0 - uLit.w)); vKw = vec4(1.0, uLit.w, 0.0, 0.0); vUv = vec2(0.0); }
  else { orgPush(p, n, aSo.w); p.y -= 0.045 * uAgeK.x * aSo.x; p = orgAge(p, aSo.w); vShow = aSo.z * max(uTube, aSo.x); vKw = vec4(0.0); float y = uAgeK.x; vCol.rgb = mix(vCol.rgb, vec3(dot(vCol.rgb, vec3(0.4, 0.4, 0.2))) * vec3(1.25, 1.05, 0.92), 0.45 * y); vCol.rgb *= 1.0 - 0.6 * uDim; vUv.x = vUv.y > 0.55 ? vUv.x * 4.4 : (vUv.x - 0.12) * 4.8; }`,
    fhead: 'uniform sampler2D uSkin;',
    body: `
  if (vKw.x > 0.5) { m.emi += m.col * vKw.y * 0.25; m.n = normalize(m.n + V * max(0.0, 0.55 - dot(m.n, V))); m.rough += 0.05; m.coat *= 0.7; }
  else { vec3 t = textureGrad(uSkin, abs(fract(vUv * 0.5 + 0.5) * 2.0 - 1.0), dFdx(vUv) * 0.5, dFdy(vUv) * 0.5).rgb; vec3 N = m.n; float s = N.z < 0.0 ? -1.0 : 1.0; N.z *= s; float a = 1.0 / (1.0 + N.z); vec2 g = (t.rg - 0.498) * (1.7 * mix(0.15, 1.0, smoothstep(0.20, 0.75, abs(dot(normalize(vN), V))))); ${BUMP} m.n.z *= s; float bl = clamp(1.0 - t.b * 2.0, 0.0, 1.0);
    m.col = mix(m.col, m.col * vec3(0.55, 0.14, 0.16), bl * 0.8); m.coat *= smoothstep(0.35, 0.60, t.b) * 0.8 * smoothstep(0.10, 0.50, dot(m.n, V)); m.n = normalize(m.n + V * max(0.0, 0.34 - dot(m.n, V))); m.rough = mix(1.0, m.rough + 0.06, smoothstep(0.35, 0.85, min(abs(dot(normalize(vN), V)), dot(m.n, V)))); }` }), 'attribute vec4 aSo, aVe;'), place), softAll = softG.index.count, softOnly = MODELS.meta('organplace').soft;
  yield;
  // ---- the fringe: thin soft leaves in three rows round the tube's mouth, each a strip bent along a line that leaves the mouth and falls, a channel
  // down its middle, more edge than it has room for (so it frills), folds along it; they sway slowly, as in water. One flat sheet, many copies.
  const FR = MODELS.meta('organplace').fringe, NL = 58, leafMesh = (() => {
    const nu = 28, nv = 14, P = [], N = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(1 - Math.pow(1 - i / nu, 1.45), Math.sin((2 * j / nv - 1) * 1.3) / Math.sin(1.3), 0); N.push(0, 0, 1); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.instanceCount = NL;
    const rn = K.rng ? K.rng(909) : (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(909), at = [0, 1, 2, 3].map(() => new Float32Array(4 * NL)), W3 = (a, k) => a.map(x => x * k), pl = (...L) => L.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]), un = a => W3(a, 1 / Math.hypot(...a)), row = [24, 20, 14];
    let q = 0; row.forEach((n, l) => { for (let i = 0; i < n; i++, q++) {
      const a = (i + .75 * rn() + .37 * l) / n * 2 * Math.PI, d = pl(W3(FR.u, Math.cos(a)), W3(FR.v, Math.sin(a))), own1 = q === 0;   // (the first: the long one that reaches the ovary)
      const big = rn(), L = own1 ? .78 : [.36, .42, .34][l] * (.55 + .75 * big), w = own1 ? .056 : [.054, .046, .035][l] * (.60 + .50 * big + .45 * rn()), b0 = pl(FR.e.slice(0, 3), W3(FR.ax, [.145, .150, .085][l]), W3(d, FR.e[3] * [1.44, 1.24, .92][l]));
      const D0 = own1 ? [-1, .1, .2] : d, up = pl(W3(FR.ax, [.10, .75, 1.7][l] + .5 * rn()), D0), fall = un(pl([-.10, -1, .08], W3(D0, own1 ? 1.4 : [.95, .55, .25][l] * (.4 + 1.1 * rn())), [.7 * (rn() - .5), .5 * (rn() - .5), .7 * (rn() - .5)]));
      if (own1) b0.splice(0, 3, ...pl(FR.e.slice(0, 3), W3(FR.ax, .14), W3(un([-1, -.1, .1]), FR.e[3] * 1.35)));
      at[0].set([...b0, L], 4 * q); at[1].set([...un(up), w], 4 * q); at[2].set([...fall, rn()], 4 * q); at[3].set([(rn() - .5) * (own1 ? .6 : 2.4), .30 + .26 * rn(), 12 + 10 * rn(), a], 4 * q); } });
    ['aLa', 'aLb', 'aLc', 'aLd'].forEach((k, i) => g.setAttribute(k, new THREE.InstancedBufferAttribute(at[i], 4)));
    return mesh(g, more(FX.solid(set, { geo: g, side: THREE.DoubleSide, rough: .62, wrap: .40, thin: 1, coat: .06, uniforms: Object.assign({}, own, placeU), head: HEAD + 'uniform float uTube; varying float vShow; varying vec3 vNn;', last: 'vOn *= vShow; if (vOn < 0.004) on = 0.0; vNn = vN;',
      move: `
  { float wv, w2; vec3 P0, P1, P2; for (int i = 0; i < uThree; i++) { vec3 q = orgLeaf(p.x + (i == 1 ? 0.016 : 0.0), p.y + (i == 2 ? 0.05 : 0.0), w2); if (i == 0) { P0 = q; wv = w2; } else if (i == 1) P1 = q; else P2 = q; } n = normalize(cross(P2 - P0, P1 - P0)); vKw = vec4(p.x, p.y, aLc.w, wv); p = P0;
    orgPush(p, n, 1.0); p = orgAge(p, 0.0); vShow = uTube; float y = uAgeK.x, t = vKw.x; vec3 D = cos(aLd.w) * ORG_FU + sin(aLd.w) * ORG_FV; float o = clamp(aLb.w * 14.0, 0.0, 1.0);
    vBake = vec4(mix(0.42, 1.0, smoothstep(0.02, 0.50, t)), mix(0.30, mix(0.70, 1.0, smoothstep(-0.5, 0.4, dot(D, vec3(-0.576, 0.613, 0.539)))), smoothstep(0.05, 0.65, t)), 0.35, 0.0); vCol = vec4(1.0, 1.0, 1.0, 0.66 + 0.06 * y); }`,
      fhead: '#define ORG_LEAF 1',
      body: `
  { float t = vKw.x, s = vKw.y, sd = vKw.z, face = gl_FrontFacing ? 1.0 : -1.0, y = uAgeK.x; vec3 nn = normalize(vNn);
    float w = s * (6.0 + 4.0 * sd) + 0.9 * sin(t * 4.0 + sd * 30.0) * (0.3 + s * s) + sd * 40.0, h = sin(w), k = smoothstep(0.0, 0.12, t) * (1.0 - 0.75 * smoothstep(0.72, 1.0, abs(s))) * (1.0 - 0.6 * smoothstep(0.8, 1.0, t));
    vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(w) * cos(w), hy = dFdy(w) * cos(w); vec3 r1 = cross(dy, m.n), r2 = cross(m.n, dx); float det = dot(dx, r1); m.n = normalize(abs(det) * m.n - face * sign(det) * (hx * r1 + hy * r2) * (0.0020 * k));
    float edge = max(smoothstep(0.72, 1.0, abs(s)), smoothstep(0.88, 1.0, t)), val = clamp(0.5 + 0.5 * face * (vKw.w + 0.35 * h * k), 0.0, 1.0);
    m.col = mix(vec3(0.46, 0.10, 0.11), vec3(0.62, 0.19, 0.18), smoothstep(0.0, 0.6, t)); m.col = mix(m.col, vec3(0.70, 0.31, 0.28), 0.65 * smoothstep(0.35, 0.9, val)); m.col = mix(m.col, vec3(0.93, 0.62, 0.54), 0.80 * edge); m.emi += vec3(0.30, 0.115, 0.095) * (edge * smoothstep(0.1, 0.6, t) * (1.0 - 0.6 * uDim)) * (0.45 + 0.55 * smoothstep(0.75, 0.15, abs(dot(m.n, V)))); { float r = vKw.z * 17.0 + s * 9.0, ve = abs(sin(r + 1.3 * sin(t * 7.0 + vKw.z * 9.0) + 0.6 * sin(t * 19.0 + s * 5.0))); m.col = mix(m.col, vec3(0.50, 0.07, 0.08), 0.42 * smoothstep(0.10, 0.02, ve) * smoothstep(0.05, 0.3, t) * (1.0 - edge)); } m.col = mix(m.col, vec3(dot(m.col, vec3(0.4, 0.4, 0.2))) * vec3(1.25, 1.02, 0.90), 0.45 * y) * (1.0 - 0.6 * uDim);
    m.open *= 0.80 + 0.20 * val; m.sun *= 0.84 + 0.16 * val; m.thin = 0.50 + 0.70 * edge; m.emi += m.col * vec3(0.14, 0.055, 0.05); m.coat *= 0.5 + 0.5 * val; m.n = normalize(m.n + V * max(0.0, 0.22 - dot(m.n, V))); }` }), LEAF), place);
  })();
  const veil = mesh(veilG, more(FX.glass(set, { geo: veilG, uv: true, side: THREE.DoubleSide, cover: .22, edge: .34, shine: .10, rough: .6, uniforms: Object.assign({ uVeil: v(MODELS.tex('organplace', 'veil')) }, own, placeU), head: HEAD + 'uniform float uTube; varying float vShow;', last: 'vOn *= vShow; if (vOn < 0.004) on = 0.0;',
    move: '{ p = orgAge(p, 0.35); vShow = aSo.x * 0.0 + aSo.z * uTube; vCol.rgb *= 1.0 - 0.6 * uDim; }', fhead: 'uniform sampler2D uVeil; float vA = 0.0;',
    body: '{ vec3 t = texture2D(uVeil, vUv).rgb; float th = 1.0 - 0.45 * uAgeK.x, ar = t.r * th, ve = t.g * th; m.col = mix(mix(m.col, vec3(0.30, 0.10, 0.20), ve), vec3(0.58, 0.07, 0.05), ar); vA = clamp(uMore.x * (0.35 + 1.3 * t.b) + 0.55 * max(ar, ve), 0.0, 0.85); }' }), 'attribute vec4 aSo;'), place);
  veil.material.fragmentShader = veil.material.fragmentShader.replace('mix(uMore.x, uMore.y, e2 * e)', 'mix(vA, max(vA, uMore.y), e2 * e)');
  veil.renderOrder = 45;

  yield;
  // ============================================================ the store ==
  const SP = MODELS.arr('organskin', 'storeP'), SM = MODELS.arr('organskin', 'storeM'), NS = SP.length / 3, NM = 56, storeU = { uStoreN: v(NS), uMac: v(NM) };
  const store = FX.beads(set, NM + NS, { minPx: .55, rough: .36, coat: .5, wrap: .4, thin: .3, uniforms: Object.assign({}, own, storeU), head: HEAD + 'uniform float uStoreN, uMac; varying float vMac;',
    move: `
  { float id = float(gl_InstanceID), mac = step(id, ${NM}.0 - 0.5); vMac = mac; float k = mac > 0.5 ? clamp(uMac - id, 0.0, 1.0) : clamp((uStoreN - (id - ${NM}.0)) / (0.05 * uStoreN + 1.0), 0.0, 1.0); r *= k * k * (3.0 - 2.0 * k); vec3 nn = vec3(0.0, 0.0, 1.0);
    P += iSh * (0.16 * uAgeK.x); if (iAux.w > 0.5) { vec2 dd = P.xy - uRip.xy; float l = max(length(dd), 1e-4); P.xy = uRip.xy + dd / l * orgGrow(l); } if (uRip.w > ORG_R0) r *= mix(1.0, smoothstep(1.0, 1.35, length(P - uRip.xyz) / uRip.w), smoothstep(1.2, 2.2, uRip.w / ORG_R0)); if (iAux.w < 0.5) orgPush(P, nn, 1.0); float lit0 = uLit2.y * mix(1.0, step(id, uLit2.w), uLit2.x); P = orgAge(P, 1.0); r *= uAgeK.y * (1.0 + 1.9 * mac * lit0); P.z += 0.0012 * uAgeK.y; float lit = mac > 0.5 ? lit0 : uLit2.z; col *= 1.0 - 0.56 * uDim * (1.0 - lit); vKw = vec4(0.0, lit, iAux.z, 0.0); shade = 1.0; }`, last: 'vP = P + vec3(position.xy * grow, 0.0) * big;',
    body: `
  { float R = sqrt(q), th = atan(vQ.y, vQ.x), sd = vKw.z; m.n = normalize(vec3(vQ.xy * 0.22, 1.0)); vec3 bed = vec3(0.60, 0.33, 0.25);   // (flat in the cut: a disc of the plane, half sunk ones the tissue's own color)
    if (vMac > 0.5) { float e = 0.74 + 0.13 * sin(th * 3.0 + sd * 30.0) + 0.10 * sin(th * 5.0 + sd * 71.0); if (R > e) discard; m.col = mix(vec3(0.50, 0.27, 0.13), vec3(0.20, 0.08, 0.07), 0.8 * smoothstep(0.34, 0.24, length(vQ - vec2(0.15, -0.1)))); m.col *= 0.92 + 0.16 * sin(vQ.x * 9.0 + sd * 20.0 + 2.0 * sin(vQ.y * 6.0)) + 0.12 * sin(vQ.y * 11.0 + sd * 50.0); m.col = mix(m.col, bed, 0.35 * smoothstep(e - 0.25, e, R)); m.coat = 0.2; }
    else { float c = 0.5 + 0.5 * cos(th * (9.0 + floor(sd * 4.0)) + sd * 40.0), ring = smoothstep(0.64, 0.72, R) * smoothstep(1.02, 0.90, R), deep = 0.62 * smoothstep(0.35, 1.0, sd); m.col = mix(vec3(0.93, 0.78, 0.60), vec3(0.52, 0.20, 0.17) * (0.70 + 0.5 * c), ring); m.col = mix(m.col, vec3(0.55, 0.27, 0.25), 0.75 * smoothstep(0.30, 0.22, length(vQ - vec2(0.14, 0.06) * (sd * 2.0 - 1.0)))); m.col = mix(m.col, bed, max(deep, smoothstep(0.86, 1.0, R))); a *= smoothstep(1.0, 0.90, R); m.coat = 0.35 * (1.0 - deep); }
    m.col *= 1.0 - 0.56 * uDim * (1.0 - vKw.y);
    if (vMac > 0.5) m.col = mix(m.col, vec3(0.78, 0.60, 0.30) * (0.7 + 0.5 * m.col.r), 0.8 * vKw.y); m.emi += m.col * vKw.y * 0.4; }` });
  { const A = store.at; let h = 7; const rn = () => (h = (h * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < NS; i++) { if (!(i & 511)) yield; const j = NM + i, t = SM[4 * i + 2] / 255; A.iPos[4 * j] = SP[3 * i] / 32000; A.iPos[4 * j + 1] = SP[3 * i + 1] / 32000; A.iPos[4 * j + 2] = SP[3 * i + 2] / 32000; A.iPos[4 * j + 3] = .0037 * SM[4 * i + 1] / 255 * 1.3; A.iCol[4 * j] = 235 - 20 * t; A.iCol[4 * j + 1] = 196 + 14 * t; A.iCol[4 * j + 2] = 178; A.iCol[4 * j + 3] = 12; A.iAux[4 * j] = 255; A.iAux[4 * j + 1] = SM[4 * i]; A.iAux[4 * j + 2] = SM[4 * i + 2]; A.iAux[4 * j + 3] = SM[4 * i + 3]; }
    for (let i = 0; i < NM;) { yield; const a = rn() * 6.2832, q = Math.sqrt(rn()) * .86, x = .90 * q * Math.cos(a), y = .53 * q * Math.sin(a); if (FE.some(f => Math.hypot(f[1] - x, f[2] - y) < f[4] * 1.25 + .012)) continue; A.iPos.set([x, y, MAC_Z(x, y), .0056 + .003 * rn()], 4 * i); A.iCol.set([196, 158, 118, 0], 4 * i); A.iAux.set([255, 128, Math.floor(255 * rn()), 255], 4 * i); i++; }
    // (each goes with the tissue it lies in as that levels out and draws in: the shift of the cut's points round it)
    const G = 48, cell = new Map(), P = face.attributes.position, b = face.userData.box, aF = MODELS.arr('organ', 'faceFe'), aA = MODELS.arr('organ', 'faceAge'), sh = new Int8Array(4 * (NM + NS)), key = (x, y) => Math.floor((x + 2) * G) * 512 + Math.floor((y + 2) * G);
    for (let i = 0; i < P.count; i++) { if (!(i & 2047)) yield; if (aF[4 * i + 1] !== 5) continue; const x = b[0][0] + P.getX(i) * b[1][0], y = b[0][1] + P.getY(i) * b[1][1], k = key(x, y); let L = cell.get(k); if (!L) cell.set(k, L = []); L.push(x, y, i); }
    for (let j = 0; j < NM + NS; j++) { if (!(j & 255)) yield; const x = A.iPos[4 * j], y = A.iPos[4 * j + 1]; let w = 0, X = 0, Y = 0, Z = 0; for (let q = 1; q < 5 && !w; q++) for (let u = -q; u <= q; u++) for (let t = -q; t <= q; t++) { const L = cell.get(key(x + u / G, y + t / G)); if (L) for (let e = 0; e < L.length; e += 3) { const d = (L[e] - x) ** 2 + (L[e + 1] - y) ** 2 + 1e-6, s = 1 / (d * d), i = 4 * L[e + 2]; w += s; X += s * aA[i]; Y += s * aA[i + 1]; Z += s * aA[i + 2]; } } if (w) { sh[4 * j] = Math.round(X / w); sh[4 * j + 1] = Math.round(Y / w); sh[4 * j + 2] = Math.round(Z / w); } }
    store.geometry.setAttribute('iSh', new THREE.InstancedBufferAttribute(sh, 4, true)); more(store.material, 'attribute vec3 iSh;');
    store.sent(); }
  function MAC_Z(x, y) { const P = face.attributes.position, b = face.userData.box, k = 1; let m = 9, z = 0; for (let i = 0; i < P.count; i++) { const X = b[0][0] + P.getX(i) * k * b[1][0], Y = b[0][1] + P.getY(i) * k * b[1][1], d = (X - x) * (X - x) + (Y - y) * (Y - y); if (d < m) { m = d; z = b[0][2] + P.getZ(i) * k * b[1][2]; } } return z + .001; }
  set.group.add(store);

  // the ripe follicle's egg in its cloud of cells: where, how large and in what light the hall's own stands (sets/room.js), so that it is one egg from here to there
  // (its cells are the hall's own, every other one of those that go with the egg, at the ovary's size)
  const HL = D.place.hill, RM = MODELS.meta('room'), CP = MODELS.arr('room', 'cp'), CS = MODELS.arr('room', 'cs'), CC = MODELS.arr('room', 'cc'), KO = D.place.ripe[3] / RM.RO, mine = [];
  for (let i = 0, n = 0; i < RM.n; i++) if (CS[4 * i + 3] > 2) { const p = [0, 1, 2].map(k => CP[4 * i + k] * RM.sp - RM.egg[k]); if (Math.hypot(...p) < .5 && n++ % 2) mine.push([i, p]); }
  const cloud = FX.beads(set, mine.length + 1, { rough: .42, coat: .35, wrap: .5, thin: .5, minPx: .4 }); cloud.renderOrder = 1; set.group.add(cloud);
  { const P = cloud.at.iPos, C = cloud.at.iCol, X = cloud.at.iAux; P.set([0, 0, 0, HL[3]], 0); C.set([246, 200, 118, 60], 0);
    mine.forEach(([i, p], j) => { j = 4 * (j + 1); P.set([p[0] * KO, p[1] * KO, p[2] * KO, CP[4 * i + 3] * RM.sw * KO * 1.25], j); C.set([CC[4 * i], CC[4 * i + 1] * 1.02, CC[4 * i + 2] * .82, 30], j); X.set([255 * (.60 + .40 * clamp(.5 + 1.2 * p[1] + 1.2 * p[2], 0, 1)), 0, 0, 0], j); }); cloud.sent(); }
  // and on the hill of each large follicle in which the cut meets one: a small clear ball among its cells, the side to you open (the unit: the hill's own cloud)
  const eggG = (() => { const g = FX.beads(set, 190, { rough: .42, coat: .35, wrap: .5, thin: .5, minPx: .4 }), P = g.at.iPos, C = g.at.iCol, X = g.at.iAux; let h = 11, n = 1; const rn = () => (h = (h * 16807) % 2147483647) / 2147483647; P.set([0, 0, 0, .43], 0); C.set([250, 230, 196, 60], 0); X.set([255, 0, 0, 0], 0); P.set([0, 0, .05, .395], 4); C.set([232, 178, 98, 70], 4); X.set([255, 0, 0, 0], 4); P.set([.09, .06, .33, .125], 8); C.set([246, 214, 150, 80], 8); X.set([255, 0, 0, 0], 8); n = 3;   // (its clear shell, itself, its nucleus)
    for (let t = 0; t < 20000 && n < 190; t++) { const z = 2 * rn() - 1, a = rn() * 6.2832, q = Math.sqrt(1 - z * z), R = .52 + .46 * rn() * rn(), r = .075 + .040 * rn(), p = [q * Math.cos(a) * R, q * Math.sin(a) * R, z * R]; if (p[2] > .05 && Math.hypot(p[0], p[1]) < .44 + .10 * rn() || p[2] > .45) continue; let ok = true; for (let i = 3; i < n && ok; i++) ok = Math.hypot(P[4 * i] - p[0], P[4 * i + 1] - p[1], P[4 * i + 2] - p[2]) > .72 * (r + P[4 * i + 3]); if (!ok) continue; const v = rn(); P.set([...p, r], 4 * n); C.set([226 + 18 * v, 180 + 24 * v, 128 + 26 * v, 24], 4 * n); X.set([255 * (.62 + .38 * clamp(.5 + .6 * p[1] + .7 * p[2], 0, 1)), 0, 0, 0], 4 * n); n++; }
    for (; n < 190; n++) P.set([0, 0, 0, 0], 4 * n); g.sent(); return g; })(), eggs = MO.hills.map((h, i) => { const e = i ? new THREE.Mesh(eggG.geometry, eggG.material) : eggG; e.frustumCulled = false; e.renderOrder = 1; set.group.add(e); e.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(.45 * h.up[0], .45 * h.up[1], 1).normalize()); return Object.assign(e, { h, k: h.r * 1.05 }); });

  // resting follicles still there at an age, of those at 20 (the voice's own numbers at 20 and 51; between them the loss is smooth)
  const left = a => Math.pow(.004, Math.pow(Math.max(0, a - 20) / 31, 1.55)) * (1 - sm(54, 64, a));
  // the network inside the closed ovary: each thing of the cut and its three nearest, spread through the depth
  // (the things of the cut, and as many again on other levels: of each kind its color), a point of light at each
  const kindOf = { antral: 'follicle', small: 'follicle', ripe: 'follicle', artery: 'vessel', vein: 'vessel', scar: 'albicans', luteum: 'albicans' }, byte = k => FX.lin(D.col[k]).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), pts = [], pair = [], seen = new Set();
  for (let l = 0, q = 7; l < 3; l++) for (const f of FE) { if (!kindOf[f[0]]) continue; q = (q * 16807) % 2147483647; const u = q / 2147483647, a = l * 2.1 + .5 * u, x = l ? .92 * (f[1] * Math.cos(a) - 1.5 * f[2] * Math.sin(a)) : f[1], y = l ? .92 * (f[1] * Math.sin(a) / 1.5 + f[2] * Math.cos(a)) : f[2], d = Math.sqrt(Math.max(0, 1 - (x / .92) ** 2 - (y / .53) ** 2)); if (d > .05 && y < .40 - .12 * x * x && (l < 2 || u > .4)) pts.push([x, y, .42 * d * Math.sin(pts.length * 2.4), byte(kindOf[f[0]]), .5 + .5 * u]); }
  for (const [i, p] of pts.entries()) { if (!(i & 7)) yield; pts.map((q, j) => [(p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2, j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { const k = Math.min(i, j) * 1000 + Math.max(i, j); if (!seen.has(k)) { seen.add(k); pair.push([i, j]); } }); }
  const net = FX.links(set, pair.length, { light: 0, minPx: .55, uniforms: own, head: HEAD, move: 'A.xy *= 1.0 - 0.13 * uAgeK.x; B.xy *= 1.0 - 0.13 * uAgeK.x; A = orgAge(A, 1.0); B = orgAge(B, 1.0); light *= 0.30 + 0.70 * smoothstep(-0.36, 0.36, 0.5 * (A.z + B.z));' }), dots = FX.glow(set, pts.length, { light: 0, fall: 22, uniforms: own, head: HEAD, order: 49, move: 'P.xy *= 1.0 - 0.13 * uAgeK.x; P = orgAge(P, 1.0); light *= 0.25 + 0.75 * smoothstep(-0.36, 0.36, P.z);' });
  pair.forEach(([i, j], k) => { const p = pts[i], q = pts[j]; net.at.iA.set([p[0], p[1], p[2], .0016], 4 * k); net.at.iB.set([q[0], q[1], q[2], .0016], 4 * k); net.at.iCol.set([0, 1, 2].map(c => Math.round(.5 * (p[3][c] + q[3][c]))).concat(255), 4 * k); }); pts.forEach((p, i) => { dots.at.iPos.set([p[0], p[1], p[2], .022 + .016 * p[4]], 4 * i); dots.at.iCol.set([...p[3], 255], 4 * i); }); net.sent(); dots.sent();
  for (const e of [net, dots]) { e.material.depthTest = false; set.group.add(e); } net.renderOrder = 48; const netLight = net.material.uniforms.uLine.value, dotLight = dots.material.uniforms.uLine.value;

  yield;
  // ---- the light that reads the scars, and writes them in the fifty years: its way through them (WAY: their ranks; its last is the one that stays), each where its tissue lies at an age (its own shift, then orgAge)
  const TAIL = 20, run = ORGAN.of(set, TAIL), WAY = [4, 5, 6, 0, 7, 3, 8, 9, 1, 10, 11, 12, 13, 14, 15, 2, 16], SCAR = WAY.map(k => { const id = FE.findIndex(f => (k === 11 ? f[0] === 'luteum' : f[0] === 'scar' && f[5] === k)), f = FE[id], fe = MODELS.arr('organ', 'faceFe'), ag = MODELS.arr('organ', 'faceAge'), P = face.attributes.position, b = face.userData.box; let m = 9, q = 0;
    for (let i = 0; i < P.count; i++) if (fe[4 * i] === id) { const d = Math.hypot(b[0][0] + P.getX(i) * b[1][0] - f[1], b[0][1] + P.getY(i) * b[1][1] - f[2]); if (d < m) { m = d; q = i; } }
    return { id, rank: k, r: f[4], p: [f[1], f[2], f[3]], a: [0, 1, 2].map(j => ag[4 * q + j] / 127 * .16), s: 0 }; }), LAST = SCAR[SCAR.length - 1];
  { let l = 0; SCAR.forEach((q, i) => { if (i) l += Math.hypot(q.p[0] - SCAR[i - 1].p[0], q.p[1] - SCAR[i - 1].p[1]); q.s = l; }); SCAR.forEach(q => { q.s /= l; }); }
  const SAT = {}; for (const q of SCAR) SAT[q.rank] = q.s;
  const lies = (q, y, o) => { const k = 1 - .38 * y; o[0] = .02 + (q.p[0] + q.a[0] * y - .02) * k; o[1] = .50 - .15 * y + (q.p[1] + q.a[1] * y - .50) * k; o[2] = -.10 + (q.p[2] + q.a[2] * y + .10) * k; return o; }, Q4 = [0, 1, 2, 3].map(() => [0, 0, 0]);
  const wayAt = (s, y, o) => { let i = 0; while (i < SCAR.length - 2 && s > SCAR[i + 1].s) i++; const u = clamp((s - SCAR[i].s) / (SCAR[i + 1].s - SCAR[i].s), 0, 1); for (let k = 0; k < 4; k++) lies(SCAR[clamp(i + k - 1, 0, SCAR.length - 1)], y, Q4[k]); for (let k = 0; k < 3; k++) o[k] = ORGAN.spline(Q4[0][k], Q4[1][k], Q4[2][k], Q4[3][k], u); o[2] += .040 + .024 * Math.sin(Math.PI * u); return o; };
  const lastO = { at: [0, 0, 0], r: .1, n: [0, 0, 1] }; ORGAN.lastMark = () => { const y = (cur.age - 20) / 50; lies(LAST, y, lastO.at); lastO.r = LAST.r * (1 - .38 * y); return lastO; };
  dots.frustumCulled = false;
  for (let i = 0; i < NF; i++) { const f = FE[i], k = f[0], n = f[5]; twinU.uFe.value.set([f[1], f[2], f[3], k === 'antral' || k === 'small' ? sm(n - .9, n + .7, 37) : k === 'ripe' ? .5 : k === 'scar' ? sm(n - .1, n + 1.4, 5) : k === 'artery' || k === 'vein' ? sm(n - 1, n + .6, 52) : 1], 4 * i); } for (const q of SCAR) twinU.uSc.value[q.id - SC0] = clamp((5 - q.rank) / 17 * .85 + .22 * ((q.id * .618) % 1) - .05, 0, 1);

  yield;
  // ---- the age, in thin figures beside the ovary: two places that turn like a counter's
  const [num, num20] = (() => {
    const cv = document.createElement('canvas'), W = 96, H = 160, x = cv.getContext('2d', { willReadFrequently: true }); cv.width = 1200; cv.height = H; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, H); x.strokeStyle = '#fff'; x.lineWidth = 6.5; x.lineCap = 'round'; x.lineJoin = 'round';
    ['M30 6C10 6 6 28 6 50C6 72 10 94 30 94C50 94 54 72 54 50C54 28 50 6 30 6Z', 'M15 20L33 6L33 94', 'M8 29C8 -1 52 -1 52 28C52 50 8 70 8 94L54 94', 'M9 17C16 2 50 0 50 27C50 43 36 48 25 48C40 48 54 54 54 71C54 98 14 101 7 80', 'M43 94L43 6L6 67L56 67', 'M50 6L16 6L12 45C24 33 54 36 54 64C54 98 16 101 7 82', 'M46 8C22 14 7 42 7 66C7 84 17 94 31 94C45 94 54 84 54 68C54 38 14 40 7 64', 'M7 6L54 6L24 94', 'M30 47C4 45 4 6 30 6C56 6 56 45 30 47C0 48 0 94 30 94C60 94 60 48 30 47Z', 'M14 92C38 86 53 58 53 34C53 16 43 6 29 6C15 6 6 16 6 32C6 62 46 60 53 36']
      .forEach((d, i) => { x.save(); x.translate(i * W + 14, 18); x.scale(1.12, 1.24); x.stroke(new Path2D(d)); x.restore(); });
    x.lineWidth = 9; for (const d of ['M70 66C56 52 30 58 28 82C27 104 44 110 56 102C66 95 70 80 70 64C70 80 69 98 79 104', 'M141 66C127 52 101 58 99 80C98 100 115 106 127 98C137 90 141 78 141 64L141 116C141 144 113 148 103 134', 'M166 84C180 82 204 78 202 66C200 54 172 54 168 80C165 104 188 112 208 98']) { x.save(); x.translate(960, 0); x.stroke(new Path2D(d)); x.restore(); }   // (the word, small, in the same hand)
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.52, -.5, 0, .52, -.5, 0, .52, .92, 0, -.52, .92, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 2, 1.42, 0, 1.42], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    return [0, 1].map(() => { const uNum = v(V4(2, 0, 0, 0)), e = mesh(g, FX.over(FX.solid(set, { geo: g, uv: true, side: THREE.DoubleSide, defines: { FX_UV: 1 }, uniforms: { uNumT: v(tex), uNum }, head: 'uniform vec4 uNum;\n', fhead: 'uniform sampler2D uNumT;',
      body: `
  float a, ed; vec2 at, gx = dFdx(vUv), gy = dFdy(vUv);   // (ed: in your own room a thin dark edge round each figure, so a light wall does not swallow it)
  if (vUv.y > 1.0) { if (vUv.x > 1.0) discard; at = vec2(0.8 + 0.2 * vUv.x, (vUv.y - 1.0) / 0.42); a = textureGrad(uNumT, at, gx * vec2(0.16, 1.9), gy * vec2(0.16, 1.9)).r; ed = 1.0; }
  else { float right = step(1.0, vUv.x), d = right > 0.5 ? uNum.y : uNum.x, lo = floor(d), y = vUv.y + d - lo, up = step(1.0, y), k = mod(lo + up, 10.0); vec2 c = vec2(mix(0.07, 0.93, fract(vUv.x)), y - up); at = vec2((k + c.x) * 0.08, c.y); ed = smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.90, vUv.y); a = textureGrad(uNumT, at, gx * vec2(0.064, 0.8), gy * vec2(0.064, 0.8)).r * ed; }
  ed *= smoothstep(0.02, 0.34, textureLod(uNumT, at, 3.0).r) * 0.62 * min(1.6 * uNum.z, 1.0) * vOn * step(0.5, uAR); a *= uNum.z * vOn; if (max(a, ed) < 0.03) discard; gl_FragColor = vec4(fxFin(vec3(0.60, 0.49, 0.39)) * a, max(a, ed)); return;` }))); e.material.depthWrite = true; e.renderOrder = 46; e.uNum = uNum.value; return e; }); })();
  // fifty years as one breath: organ_years 0 .. 1 (one long ramp) to the age; slow through the twenties, the sixties by the time they are spoken of, then slower and slower (a smooth way through these places, never back)
  const YEARS = [[0, 20], [.05, 22.6], [.1, 25.9], [.1667, 30.4], [.2167, 36.6], [.2667, 45], [.32, 54.2], [.3667, 60.4], [.395, 62.1], [.4467, 63.6], [.567, 65.2], [.667, 66.6], [.767, 68], [.9, 69.4], [1, 70]].map(([x, a]) => [x * x * (3 - 2 * x), a]), SL = (() => { const h = [], d = [], m = []; for (let i = 0; i + 1 < YEARS.length; i++) { h.push(YEARS[i + 1][0] - YEARS[i][0]); d.push((YEARS[i + 1][1] - YEARS[i][1]) / h[i]); } m.push(d[0]); for (let i = 1; i < d.length; i++) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m.push((a + b) / (a / d[i - 1] + b / d[i])); } m.push(d[d.length - 1]); return m; })();
  const yearsAt = u => { let i = 0; while (i < YEARS.length - 2 && u > YEARS[i + 1][0]) i++; const [x0, y0] = YEARS[i], [x1, y1] = YEARS[i + 1], h = x1 - x0, t = (u - x0) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * y0 + (b - 2 * a + t) * h * SL[i] + (3 * a - 2 * b) * y1 + (b - a) * h * SL[i + 1]; };

  const cur = { age: 20 }, tag = k => () => [T('kn.' + k), T('y.count', D.count(k, 'rf', Math.round(cur.age)), D.count(k, 'seg', Math.round(cur.age)))], base = k => D.level(k, 20), of = (k, r) => { const f = FE.find(f => f[0] === k && (r === undefined || f[5] === r)); return at(f[1], f[2]); };
  // a place in the ovary as it lies at this age (the shader's orgAge)
  const at = (x, y, z = .04) => { const o = [x, y, z]; return () => { const q = (cur.age - 20) / 50, k = 1 - .38 * q; o[0] = .02 + (x - .02) * k; o[1] = .50 - .15 * q + (y - .50) * k; o[2] = -.10 + (z + .10) * k; return o; }; };
  // how far each thing of the cut is lit: the scars one after another as they were written, the vessels in a ripple out of the hilum, the follicles all at once
  const litOf = (k, rk, a, b, c) => (k === 'antral' || k === 'small' || k === 'ripe' ? a : k === 'scar' || k === 'luteum' ? sm(.045 * (k === 'luteum' ? 11 : rk), .045 * (k === 'luteum' ? 11 : rk) + .24, b) : k === 'artery' || k === 'vein' ? sm(.012 * rk, .012 * rk + .4, c) : 0);
  const ageO = [0, 0, 0], W1 = [0, 0, 0], numAt = y => { ageO[0] = .86 - .41 * y; ageO[1] = -.54 + .17 * y; ageO[2] = .05; return ageO; }, MOOD = { top: '#1c1219', low: '#0d090b', pool: '#4a3036', size: 1, up: .05 }, LATE = { top: '#0c0a12', low: '#060509', pool: '#241a26', size: .85, up: .05 }, mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp3(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const DUSK = Array.from({ length: 25 }, (_, i) => (i ? { top: mixHex(MOOD.top, LATE.top, i / 24), low: mixHex(MOOD.low, LATE.low, i / 24), pool: mixHex(MOOD.pool, LATE.pool, i / 24), size: lerp3(MOOD.size, LATE.size, i / 24), up: .05 } : MOOD));
  // (in a headset no camera goes up to the old, small ovary: it comes up to you, in the same time as it does on the page)
  const LASTV = [-13, 17, .235, 0, 0, 0]; lies(LAST, 1, W1); LASTV[3] = W1[0]; LASTV[4] = W1[1]; LASTV[5] = W1[2];
  const XRO = { at: [.50, -.08, -1.62], big: 2.6, most: 1.45 };
  function update(S) {
    const age = S.organ_years > 0 ? yearsAt(Math.min(1, S.organ_years)) : clamp(S.organ_age, 20, 70), y = (age - 20) / 50, u = uFe.value, lv = k => D.level(k, age) / base(k), nF = 37 * lv('follicle'), nV = 52 * lv('vessel'), nS = 5 * lv('albicans');
    const ripe = clamp(S.organ_ripe, 0, 1), has = sm(9.1, 10.7, nF), rr = R0 * (.5 + 4.5 * ripe) * has, pale = sm(10.2, 12.4, nS), open = clamp(S.organ_open, 0, 1), tube = clamp(S.organ_tube, 0, 1), nt = clamp(S.organ_net, 0, 1);   // (the yellow body pales into the twelfth scar)
    cur.age = age; const wr = S.organ_years > 0 && !(S.organ_lamps > 0) ? clamp(S.organ_write, 0, 1) : 1, wgo = (ORGAN.lin(wr) - .04) / .90;   // (in the fifty years the scars that came with them lie faint in the tissue till the light goes through and writes them)
    { const q = S.organ_years > 0 ? sm(.62, .96, y) : 0, e = sm(.12, 1, S.organ_one || 0); XRO.big = lerp3(2.6, 3.9, q); XRO.most = lerp3(lerp3(1.45, 2.1, q), 4.8, e); XRO.at[0] = lerp3(lerp3(.50, .47, q), .30, e); XRO.at[1] = lerp3(lerp3(-.08, -.21, q), -.03, e); XRO.at[2] = lerp3(lerp3(-1.62, -1.72, q), -1.12, e); }
    const a = clamp(S.organ_kind_follicle, 0, 1), b = clamp(S.organ_kind_albicans, 0, 1), c = clamp(S.organ_kind_vessel, 0, 1), d = clamp(S.organ_kind_macrophage, 0, 1), nM = NM * lv('macrophage');
    for (let i = 0; i < NF; i++) { const f = FE[i], k = f[0], rk = f[5]; let s = 1; if (k === 'antral' || k === 'small') s = sm(rk - .9, rk + .7, nF); else if (k === 'ripe') s = rr / R0; else if (k === 'artery' || k === 'vein') s = sm(rk - 1, rk + .6, nV) * (1 + (k === 'artery' ? .18 : .05) * y); else if (k === 'scar') s = sm(rk - .1, rk + 1.4, nS) * (wr < 1 && rk > 4 ? .62 + .38 * sm(-.01, .07, wgo - SAT[rk]) : 1); else if (k === 'luteum') s = (1 - .56 * pale) * (1 - .36 * ripe * (1 - pale)); u[4 * i] = f[1]; u[4 * i + 1] = f[2]; u[4 * i + 2] = f[3]; u[4 * i + 3] = s + 8 * Math.round(63 * litOf(k, rk, a, b, c)); }
    { const q = rr / RIPE_R, k = rr < .02 ? 0 : Math.min(1, .3 + .75 * q) * Math.min(1, q * 2.6) * (S.organ_years > 0 ? 1 - sm(0, .4, 30 * ORGAN.lin(S.organ_years)) : 1), m = 1 - .38 * y; cloud.visible = k > .001 && S.organ_open > .001; const R0 = D.place.ripe; cloud.position.set(.02 + (RP[0] + (HL[0] - R0[0]) * q - .02) * m, .50 - .15 * y + (RP[1] + (HL[1] - R0[1]) * q - .50) * m, -.10 + (RP[2] + (HL[2] - R0[2]) * q + .10) * m); cloud.scale.setScalar(Math.max(1e-3, k * m)); }
    { const m = 1 - .38 * y; for (const e of eggs) { const s = u[4 * e.h.id + 3] % 8, p = e.h.at, f = FE[e.h.id]; e.visible = s > (S.organ_years > 0 ? .5 : .02) && S.organ_open > .001; e.position.set(.02 + (f[1] + (p[0] - f[1]) * s - .02) * m, .50 - .15 * y + (f[2] + (p[1] - f[2]) * s - .50) * m, -.10 + (f[3] + (p[2] - f[3]) * s + .10) * m); e.scale.setScalar(Math.max(1e-3, e.k * s * m)); } }
    own.uRip.value.w = rr; faceU.uRipe.value = ripe * has; faceU.uPale.value = Math.max(pale, .50 * ripe * (1 - pale)); own.uAgeK.value.set(sm(0, 1, y), 1 - .38 * y, 1 - .14 * y, 1 - y); own.uOld.value.set(1 - .05 * y, 1 - .01 * y, 1 + .06 * y);
    own.uLit.value.set(a, 0, b, c); own.uLit2.value.set(clamp(S.organ_doubt, 0, 1), d, 0, nM * D.count('macrophage', 'seg', age) / Math.max(1, .5 * (D.count('macrophage', 'seg', age) + D.count('macrophage', 'rf', age)))); own.uDim.value = Math.min(1, a * sm(0, 11, nF) + b + c + d);   // (when the last follicle has gone the whole is seen again, pale and empty)
    // the lid: forward, then aside and down, turning, and out into the dark
    const e = sm(0, .55, open), g = sm(.22, 1, open); lid.visible = open < .999; cut2.visible = open > .001; const inn = open > .001; cut[0].visible = cut[1].visible = store.visible = inn; lid.position.set(-1.75 * g, -.62 * g * g, .20 * e - .10 * g); lid.rotation.set(.10 * e, -.55 * g, .16 * g); lidU.uGone.value = sm(.55, .95, open);
    skinU.uCutOn.value = sm(0, .3, open); placeU.uTube.value = tube; const deep = inn && S.organ_deep > .5; back.visible = store.visible = !deep; place.visible = !deep; leafMesh.visible = veil.visible = tube > .004; softG.setDrawRange(0, tube > .004 ? softAll : softOnly);   // (the fold's root at the hilum stays)
    const st = clamp(S.organ_store, 0, 1) * left(age); storeU.uStoreN.value = NS * st; storeU.uMac.value = nM; store.geometry.instanceCount = Math.min(NM + NS, NM + Math.ceil(NS * st));
    net.visible = nt > .003; netLight.y = .85 * nt; dotLight.x = 1.5 * nt; 
    // dusk: the light goes down over the cut, and the light that reads goes from scar to scar; at the last it stays. Then the others sink back, and that one is left
    const gl = clamp(S.organ_lamps, 0, 1), one = clamp(S.organ_one, 0, 1), du = sm(0, .16, gl), gone0 = (ORGAN.lin(gl) - .05) / .86, sc = faceU.uSc.value;
    if (gl > 0) { own.uDim.value = Math.max(own.uDim.value, .94 * du); for (const [i, q] of SCAR.entries()) { const e = gone0 - q.s, on = sm(-.010, .030, e), fl = e > 0 ? Math.pow(2, -e * 20) * sm(0, .02, e) : 0, m = q === LAST, k = 4 * q.id + 3; u[k] = u[k] % 8 + 8 * Math.round(63 * Math.min(1, (.6 * on + .4 * fl) * (m ? 1 - .62 * one : 1 - sm(.028 * (SCAR.length - i), .028 * (SCAR.length - i) + .34, one)))); } }
    for (const q of SCAR) sc[q.id - SC0] = clamp((nS - q.rank) / 17 * .85 + .22 * ((q.id * .618) % 1) - .05 + (q === LAST ? -1 : .8) * one, 0, 1);
    if (wr < 1 || b > 0) for (const [i, q] of SCAR.entries()) { const e = wgo - q.s, on = sm(-.010, .030, e), fl = wr < 1 && e > 0 ? Math.pow(2, -e * 20) * sm(0, .02, e) : 0, k = 4 * q.id + 3; if (S.organ_years > 0 && !gl) { u[k] = u[k] % 8 + 8 * Math.round(63 * Math.min(1, .6 * on * b + .4 * fl)); if (q.rank > 4) sc[q.id - SC0] = Math.max(sc[q.id - SC0], 1 - .9 * on); } }
    // (come to the last, its bright point goes out in the scar, and its light lies low beside it: every fold of it throws a shadow)
    { const wi = !(gl > 0) && wr > 0 && wr < 1, go = wi ? wgo : gone0, w = gl > 0 ? sm(-.05, 0, go) : wi ? sm(-.04, 0, go) * sm(1.10, 1.02, go) : 0, h = 1 - sm(0, .30, one), e = sm(.05, .60, one), R = LAST.r * (1 - .38 * y); run.visible = w * h > .002; wayAt(clamp(go, 0, 1), y, W1); uRun.value.set(lerp3(W1[0], W1[0] - .80 * R, e), lerp3(W1[1], W1[1] + .78 * R, e), lerp3(W1[2], W1[2] - .040 + .50 * R, e), w * lerp3(1, .74, e)); faceU.uOne.value = e; if (run.visible) { for (let i = 0; i < TAIL; i++) { const b = i / TAIL, back = i * .0042; if (i) wayAt(clamp(go - back, 0, 1), y, W1); run.at.iPos.set([W1[0], W1[1], W1[2] - .035 * (1 - h), .066 * (i ? .62 - .42 * b : 1)], 4 * i); run.at.iCol[4 * i + 3] = Math.round(255 * .62 * w * h * (i ? (go - back > 0 && go < 1.02 ? .26 * (1 - b) ** 1.4 : 0) : 1)); } run.sent(); } }
    dots.visible = nt > .003;
    { const H = faceU.uHa.value; for (let i = 0; i < NSC; i++) { const k = 4 * (SC0 + i), w = u[k + 3], q = Math.floor(w / 8), e = (w - 8 * q) * SCS[i][1], on = q > .5 && w - 8 * q > .02; H[4 * i] = u[k]; H[4 * i + 1] = u[k + 1]; H[4 * i + 2] = on ? 1 / (1.9 * e * e) : 0; H[4 * i + 3] = on ? q / 63 * (i ? 1 : faceU.uPale.value) : 0; } }   // (each lit scar's light in the tissue round it: where, how wide, how strong)
    const N = num.uNum; N.z = clamp(S.organ_number, 0, 1); num.visible = N.z > .003;
    // (the one of twenty comes out from behind the living one in the first seconds, and is seen beside it as that draws in: on a page low at its left, in a headset over it)
    { const t = S.organ_years > 0 ? 30 * ORGAN.lin(S.organ_years) : 0, w = num.visible ? sm(.4, 3.6, t) : 0, k = .40, vr = (typeof XR !== 'undefined' && XR.on) || !!GL.seat, tall = !vr && (GL.aspect || 1) < 1; twin.visible = w > .001 && !tall; num20.visible = w > .5 && !tall; if (twin.visible) { twinU.uGone.value = 1 - Math.min(1, 4 * w) * N.z; const x = vr ? -.22 : -1.13, h = vr ? .96 : -.26;   // (a page taller than wide has no room beside it: a sliver at the edge, so it stays away; from the seat it stands above, its number beside it: clear of the old one and of the view's upper edge)
      twin.position.set(x * w, h * w, -.30 - .30 * w); twin.scale.setScalar(lerp3(.9, k, w)); num20.uNum.z = (vr ? .90 : .62) * sm(.5, 1, w) * N.z; num20.position.set(x + (vr ? .66 : .30), h - (vr ? .10 : .33), -.55); num20.scale.setScalar(vr ? .17 : .135); } }
    if (num.visible) { const w = Math.floor(age + 1e-4), f = sm(.74, 1, age - w), un = w % 10; N.y = un + f; N.x = Math.floor(w / 10) + (un === 9 ? f : 0); numAt(y); num.position.set(ageO[0], ageO[1], .05); num.scale.setScalar(.27 - .08 * y); }
    set.mood = DUSK[Math.round(24 * du)]; const q = (1 - .84 * nt) * (1 - .84 * du * (1 - .14 * FX.u.uAR.value)); fx.gain(q, q * (1 - .15 * du), 1 - .9 * Math.max(.67 * nt, du), 1); fx.fog(4 + 5 * one, .10 - .05 * one);   // (in the last picture it stands three times as far off as ever before, and is still seen)
  }
  fx.gain(1, 1, 1, 1).fog(4, .10);
  return Object.assign(set, {
    mood: MOOD,
    xr: XRO,
    params: { organ_open: 0, organ_tube: 1, organ_age: 20, organ_store: .23, organ_kind_vessel: 0, organ_kind_macrophage: 0, organ_kind_albicans: 0, organ_kind_follicle: 0, organ_ripe: 0, organ_deep: 0, organ_net: 0, organ_tags: 0, organ_years: 0, organ_number: 0, organ_doubt: 0, organ_lamps: 0, organ_one: 0, organ_write: 0 },
    update,
    anchors: { center: [0, 0, 0], tube: [.25, 1.62, -.30], fringe: [1.45, .02, .30], cortex: at(-.80, -.24), medulla: at(-.02, .02), follicle: of('antral', 21), resting: at(.02, -.52), tagFollicle: at(-.655, .015), tagScar: at(-.12, -.135), tagVessel: at(.03, .38), tagMacrophage: at(.22, -.33), ripe: [RP[0], RP[1], .06], lutein: of('luteum'), scar: of('scar', 0), vessel: of('vein'), egg: D.place.egg, age: () => numAt((cur.age - 20) / 50), one: () => ORGAN.lastMark().at },
    labels: [['tagFollicle', 'follicle', 'amb'], ['tagScar', 'albicans', ''], ['tagVessel', 'vessel', 'mag'], ['tagMacrophage', 'macrophage', 'grn']].map(([p, k, cls]) => ({ text: tag(k), at: p, cls, alpha: S => clamp(S.organ_tags, 0, 1) })),
    // (whole, ripe, fringe: where another scene hands over, OVARY3D_DATA.place.view; rim: along the edge where the resting ones lie)
    cam: { default: [-9, 9, 3.10, 0, .02, 0], whole: D.place.view.whole, face: [-4, 5, 2.75, 0, .01, 0], ripe: D.place.view.ripe, fringe: D.place.view.fringe, years: [-9, 9, 2.75, 0, -.05, 0], old: [-3, 8, 2.45, 0, -.04, 0], closed: [-16, 12, 3.2, 0, .03, 0], dusk: [-9, 8, 2.30, .02, .01, 0], read: [-4, 5, 1.78, .02, -.01, 0], last: LASTV, rim: [-18, -16, .80, -.14, -.42, -.02] },
    controls: [{ key: 'view', label: T('y.view'), options: [['open', T('y.open')], ['closed', T('y.closed')], ['whole', T('y.tube')]] }],
    explore: c => ({ organ_open: c.view === 'open' || !c.view ? 1 : 0, organ_tube: c.view === 'whole' ? 1 : 0 }),
    api: () => ({ level: k => D.level(k, cur.age), age: () => Math.round(cur.age) }),
  });
});
SETS.organ.prep = ms => MODELS.prep('organ', ms) && MODELS.prep('room', ms) && MODELS.prep('organskin', ms) && MODELS.prep('organplace', ms);
