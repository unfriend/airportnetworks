// Camera check, part B2 (a bench script, read-only): what the session that asked for the camera got, and whether a frame
// gives a camera picture. Only numbers leave the page: sizes, and the mean colour of the picture shrunk to 8 x 8 on two
// frames (so "is it live" can be told), never a picture.
const out = { probe: window.__camProbe || null, permission: null }, S = HOST.session, r = HOST.renderer;
try { out.permission = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { out.permission = 'err ' + e.name; }
out.session = S ? { features: Array.from(S.enabledFeatures || []), visibility: S.visibilityState } : null;
if (!S || !r) return out;
const gl = r.getContext(), ref = r.xr.getReferenceSpace();
let binding = null; try { binding = new XRWebGLBinding(S, gl); } catch (e) { out.binding = e.name + ': ' + e.message; return out; }
// a tiny reader: the camera's texture drawn into 8 x 8 and read back (GL state put back after)
let prog = null, fb = null, tex8 = null, vao = null;
const mk = () => {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 v;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));v=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float;uniform sampler2D t;in vec2 v;out vec4 o;void main(){o=texture(t,v);}'));
  gl.linkProgram(prog);
  tex8 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex8); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 8, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex8, 0);
  vao = gl.createVertexArray();
};
const read = camTex => {
  const keep = { fb: gl.getParameter(gl.FRAMEBUFFER_BINDING), prog: gl.getParameter(gl.CURRENT_PROGRAM), vp: gl.getParameter(gl.VIEWPORT), at: gl.getParameter(gl.ACTIVE_TEXTURE), vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING) };
  gl.activeTexture(gl.TEXTURE0); const t2 = gl.getParameter(gl.TEXTURE_BINDING_2D);
  let res = null;
  try {
    if (!prog) mk();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 8, 8); gl.useProgram(prog); gl.bindVertexArray(vao);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE);
    gl.bindTexture(gl.TEXTURE_2D, camTex); gl.uniform1i(gl.getUniformLocation(prog, 't'), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const px = new Uint8Array(8 * 8 * 4); gl.readPixels(0, 0, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let m = [0, 0, 0], lo = 255, hi = 0;
    for (let i = 0; i < 64; i++) { for (let c = 0; c < 3; c++) m[c] += px[i * 4 + c]; const l = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 3; lo = Math.min(lo, l); hi = Math.max(hi, l); }
    res = { mean: m.map(v => Math.round(v / 64)), darkest: Math.round(lo), lightest: Math.round(hi), glError: gl.getError() };
  } catch (e) { res = { err: e.name + ': ' + e.message }; }
  gl.bindTexture(gl.TEXTURE_2D, t2); gl.bindVertexArray(keep.vao); gl.useProgram(keep.prog); gl.bindFramebuffer(gl.FRAMEBUFFER, keep.fb);
  gl.viewport(keep.vp[0], keep.vp[1], keep.vp[2], keep.vp[3]); gl.activeTexture(keep.at);
  if (r.resetState) r.resetState();
  return res;
};
const once = () => new Promise(res => {
  const to = setTimeout(() => res({ err: 'no frame in 1.5 s' }), 1500);
  S.requestAnimationFrame((t, fr) => {
    clearTimeout(to);
    try {
      const pose = fr.getViewerPose(ref);
      if (!pose) return res({ err: 'no pose' });
      res(pose.views.map(v => {
        const c = v.camera;
        if (!c) return { eye: v.eye, camera: null };
        let tex = null, e = null;
        try { tex = binding.getCameraImage(c); } catch (x) { e = x.name + ': ' + x.message; }
        return { eye: v.eye, camera: { w: c.width, h: c.height }, texture: tex ? (gl.isTexture(tex) ? 'a texture' : typeof tex) : null, err: e, read: tex ? read(tex) : null };
      }));
    } catch (x) { res({ err: x.name + ': ' + x.message }); }
  });
});
out.frames = [];
for (let k = 0; k < 3; k++) { out.frames.push(await once()); await new Promise(q => setTimeout(q, 400)); }
return out;
