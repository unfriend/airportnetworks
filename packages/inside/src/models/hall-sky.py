# The hall's windows look out on the outdoors' own sky: lays a newly drawn farthest sheet (hall-park.py far: sky, far trees, small houses) and the sky overhead into data/hall.bin, all else in it as it was
# (the two pictures they lie in are packed once more; the other blobs byte for byte). For when only the sky has changed (vienna/sky.py), so that the nearer trees' rays need not run again.
#   node packages/inside/src/models/hall-shots.mjs <folder>/cap;  node packages/inside/src/models/hall-park.mjs <folder>/tmp;  HALL_TMP=<folder>/tmp node tools/forms/python.mjs packages/inside/src/models/hall-park.py far
#   HALL_TMP=<folder>/tmp node tools/forms/python.mjs packages/inside/src/models/hall-sky.py
import os, io, sys, json, gzip, struct, importlib.util; import numpy as np; from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ['HALL_TMP']+'/'; F = os.path.join(HERE, '../../data/hall.bin'); d = gzip.decompress(open(F, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; J = json.loads(d[8:8+n]); at = 8+n; at += -at % 4
enc = lambda c: np.clip(np.sqrt(np.clip(c, 0, None)/1.5)*255+.5, 0, 255).astype(np.uint8)   # (1.5: hall-place.py, SCALE)
def fit(im, h): H = im.shape[0]; e = np.linspace(0, H, h+1); cum = np.concatenate([np.zeros((1,)+im.shape[1:]), np.cumsum(im, 0)]); i = np.minimum(e.astype(int), H-1); f = (e-i).reshape(-1, 1, 1); q = cum[i]*(1-f)+cum[i+1]*f; return np.diff(q, axis=0)/(H/h)
def read(k): a, l, _ = J['images'][k]; return np.array(Image.open(io.BytesIO(d[at+a:at+a+l])).convert('RGBA'))
def webp(a, q, aq): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6, alpha_quality=aq, exact=True); return b.getvalue()
far = np.load(TMP+'far.npz')['c']; out = read('out'); W = 3072; old = out[..., :3].astype(float)
for k, s in (('farF', slice(0, W)), ('farB', slice(W, 2*W))): y, h = (round(v*out.shape[0]) for v in J['meta']['out'][k]); out[y:y+h, :, :3] = enc(fit(far[:, s], h)/2.5); print(k, 'mean was', old[y:y+h].mean((0, 1)).round(1), 'is', out[y:y+h, :, :3].mean((0, 1)).round(1))
sys.argv = sys.argv[:1]; sp = importlib.util.spec_from_file_location('park', os.path.join(HERE, 'hall-park.py')); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
u, v = np.meshgrid(*[(np.arange(384)+.5)/384*2-1]*2); q = K.unit(np.stack([u/1.2, 0*u+1, v/1.2], -1).reshape(-1, 3)); bits = read('bits'); x, y, w, h = J['meta']['bits']['cap']; x, y = round(x*bits.shape[1]), round(y*bits.shape[0]); bits[y:y+384, x:x+384, :3] = enc(K.sky(q).reshape(384, 384, 3)/2.5)
new = {'out': webp(out, 84, 82), 'bits': webp(bits, 90, 92)}; spans = {}
for k, v in J['images'].items(): spans[v[0]] = (v[1], k)
def walk(o):
    if isinstance(o, dict): [walk(v) for v in o.values()]
for k, v in J['arrays'].items(): spans[v['at'] if isinstance(v, dict) else v[0]] = (None, k)
S = sorted(spans); body = d[at:]; blobs, end, moved = [], 0, {}
for i, a in enumerate(S):
    k = spans[a][1]; b = body[a:(S[i+1] if i+1 < len(S) else len(body))]
    if k in new and spans[a][0] is not None: b = new[k]
    b += b'\0'*(-len(b) % 4); moved[a] = end; blobs.append(b); end += len(b)
for k, v in J['images'].items(): v[0] = moved[v[0]]; v[1] = len(new[k]) if k in new else v[1]
for v in J['arrays'].values():
    if isinstance(v, dict): v['at'] = moved[v['at']]
    else: v[0] = moved[v[0]]
js = json.dumps(J, separators=(',', ':')).encode(); head = d[:4]+struct.pack('<I', len(js))+js; head += b'\0'*(-len(head) % 4); z = gzip.compress(head+b''.join(blobs), 9, mtime=0); open(F, 'wb').write(z); print('hall.bin', len(z)//1024, 'KB')
