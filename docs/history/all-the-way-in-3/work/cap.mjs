// the cut drawn by back faces with the depth of the plane: checked pixel by pixel against rays worked out here
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const look = fs.readFileSync('look.glsl', 'utf8'), vert = fs.readFileSync('vert.glsl', 'utf8');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage();
const out = await pg.evaluate(({ look, vert }) => {
  const res = {}, W = 400, H = 400, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; };
  const n = .05, f = 50, E = [0, 1.944, 3.333], A = f / (f - n), F = 1 / Math.tan(.09);   // 10 degrees: the focus close up
  const l = Math.hypot(...E), z = E.map(v => v / l), x = [1, 0, 0], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, -l, 1], P = [F, 0, 0, 0, 0, F, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0];
  const vs = `#version 300 es\n#define varying out\nprecision highp float; in vec3 aP; in vec3 aN; uniform mat4 V, Pr; uniform vec3 eye; out vec3 vP,vV,vL,vLV,vN;\n${vert}\nvoid main(){ vP=aP; vV=eye-aP; vL=aP; vLV=vV; vN=aN; d3Haze(aP); gl_Position=Pr*V*vec4(aP,1.0);}`;
  const fams = { gloss: 'd3FinO(d3Light(s,normalize(vV)))', wet: 'd3FinO(d3Light(s,normalize(vV)))', lacquer: 'd3FinO(d3Light(s,normalize(vV)))', leaf: 'd3FinO(d3Leaf(s,normalize(vV)))', dry: 'd3FinO(d3Dry(s))', water: 'd3FinO(d3Water(s,normalize(vV)))', glass: 'd3Fin(d3Glass(s,normalize(vV)).rgb,.5)', haze: 'vec4(d3Curve(d3Back(vP)),1.0)' };
  const head = `#version 300 es\n#define varying in\nprecision highp float; out vec4 o; in vec3 vN; uniform vec3 col; uniform float R, T, Ri, Ro; uniform int mode;\n${look}\n`;
  res.compiled = []; for (const k in fams) { prog(vs, head.replace('precision','\n'+({wet:'#define D3_THIN\n#define D3_STRIP\n',lacquer:'#define D3_STRIP\n#define D3_TWO\n'}[k]||'')+'precision') + `void main(){ Surf s; s.alb=col; s.rough=.4; s.N=normalize(vN); s.ao=1.; s.thin=.5; s.sun=1.; s.wet=1.; s.glow=vec3(0.); o=${fams[k]}; gl_FragDepth=gl_FragCoord.z; }`); res.compiled.push(k); }
  const cap = prog(vs, head + `void main(){ vec3 N=normalize(vN), L=vL; float s; vec3 d; if(mode==0){ gl_FragDepth=gl_FragCoord.z; o=vec4(col,1.); return; }
    d3CapPre(s,d); float isIn=0.; if(!gl_FrontFacing) isIn = T>0. ? d3Slab(d,N,T) : d3Ball(d,N,R,vec2(Ri,Ro)); if(mode==2) isIn = gl_FrontFacing?0.:1.;
    vec3 N2=N; d3CapPost(s,isIn,L,N2); if(mode==3) gl_FragDepth=gl_FragCoord.z; o = isIn>.5 ? vec4(1.,1.,0.,1.) : gl_FrontFacing ? vec4(col,1.) : vec4(0.,0.,0.,1.); }`);
  const sphere = (r, inward) => { const p = [], N = [], S = 96, K = 64; const v = (i, j) => { const a = i / S * 2 * Math.PI, b = j / K * Math.PI, q = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; p.push(q[0] * r + C[0], q[1] * r + C[1], q[2] * r + C[2]); const s = inward ? -1 : 1; N.push(q[0] * s, q[1] * s, q[2] * s); };
    for (let i = 0; i < S; i++) for (let j = 0; j < K; j++) { const t = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]; if (inward) t.reverse(); t.forEach(q => v(...q)); } return { p, N }; };
  const C = [0, -.12, 0], R = .25, floorY = -.03; let Ri = .17;
  const draw = (m, o) => { gl.useProgram(cap); for (const [n, a] of [['aP', m.p], ['aN', m.N]]) { const L = gl.getAttribLocation(cap, n); if (L < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 3, gl.FLOAT, false, 0, 0); }
    const u = n => gl.getUniformLocation(cap, n); gl.uniformMatrix4fv(u('V'), false, V); gl.uniformMatrix4fv(u('Pr'), false, P); gl.uniform3fv(u('eye'), E); gl.uniform1f(u('uCut'), 0); gl.uniform1f(u('uFarD'), A); gl.uniform3fv(u('col'), o.col); gl.uniform1f(u('R'), o.R || 0); gl.uniform1f(u('T'), o.T || 0); gl.uniform1f(u('Ri'), o.hollow ? Ri : 0); gl.uniform1f(u('Ro'), R); gl.uniform1i(u('mode'), o.mode); gl.drawArrays(gl.TRIANGLES, 0, m.p.length / 3); };
  const Q = 3, fl = { p: [-Q, floorY, -Q, -Q, floorY, Q, Q, floorY, Q, -Q, floorY, -Q, Q, floorY, Q, Q, floorY, -Q], N: Array(6).fill([0, 1, 0]).flat() };
  const hit = (d, r) => { const o = E.map((v, i) => v - C[i]), b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], c = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - r * r, q = b * b - c; return q < 0 ? null : [-b - Math.sqrt(q), -b + Math.sqrt(q)]; };
  const want = (px, py, hollow) => { const dx = (px + .5) / W * 2 - 1, dy = (py + .5) / H * 2 - 1, d0 = [0, 1, 2].map(i => x[i] * dx / F + y[i] * dy / F - z[i]), L = Math.hypot(...d0), d = d0.map(v => v / L), ev = [];
    const tf = (floorY - E[1]) / d[1], tc = -E[1] / d[1]; ev.push([tf, 'floor']); const Hc = E.map((v, i) => v + d[i] * tc - C[i]), rr = Math.hypot(...Hc); if (rr < R && (!hollow || rr > Ri)) ev.push([tc, 'cap']);
    const a = hit(d, R); if (a && a[0] > tc) ev.push([a[0], 'out']); if (hollow) { const q = hit(d, Ri); if (q && q[1] > tc) ev.push([q[1], 'in']); } ev.sort((a, b) => a[0] - b[0]); return ev[0][1]; };
  const cls = (r, g, b) => r > 200 && g > 200 ? 'cap' : r > 200 ? 'out' : g > 200 ? 'floor' : b > 200 ? 'in' : 'edge';
  for (const [name, hollow, mode, ri, slab] of [['solid ball', 0, 1, .17, 0], ['hollow, signed radius', 1, 1, .17, 0], ['slab, wall a 3rd of the radius', 1, 1, .17, 1], ['slab, an 8th', 1, 1, .21875, 1], ['slab, a 16th', 1, 1, .234375, 1], ['slab, a 32nd', 1, 1, .2421875, 1], ['no inside test', 1, 2, .17, 0], ['no depth written', 1, 3, .17, 0]]) {
    Ri = ri; gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    draw(fl, { col: [0, 1, 0], mode: 0 }); draw(sphere(R, false), { col: [1, 0, 0], mode, R, hollow, T: slab ? R - Ri : 0 }); if (hollow) draw(sphere(Ri, true), { col: [0, 0, 1], mode, R: -Ri, hollow, T: slab ? R - Ri : 0 });
    const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); let bad = 0, edge = 0, n = {}; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, c = cls(px[k], px[k + 1], px[k + 2]), w = want(i, j, hollow); n[w] = (n[w] || 0) + 1; if (c === 'edge') edge++; else if (c !== w) bad++; }
    res[name] = { wrong: bad, mixed: edge, of: W * H, truth: n };
  }
  res.samples = gl.getParameter(gl.SAMPLES); return res;
}, { look, vert }).catch(e => String(e));
console.log(typeof out==='string'?out:Object.entries(out).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')); await b.close();
