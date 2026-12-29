"""What the organs' model scripts share (organs.py and its parts): the atlas read into the figure's frame, solids as grids of
distances, a quick look by rays. Everything here is in millimetres of the figure's frame: x the person's left, y up from the
soles, z to the front.

Sources: Human Reference Atlas, united female and male v1.10 (CC BY 4.0, HuBMAP; f.glb, m.glb in $INSIDE_HRA); BodyParts3D 4.0
(CC BY 4.0, (c) The Database Center for Life Science; the folders isa_BP3D_4.0_obj_99 and partof_BP3D_4.0_obj_99 in $INSIDE_BP3D);
the heart: packages/muscle/data/heart.bin (after Rodero et al. 2021, CC BY 4.0); the brain's folds: packages/cdk5live/data/brain.bin.
What was made here and measured nowhere is said in src/notes/organs.md."""
import os, sys, json, struct
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(HERE)
from kit import *
from scipy import ndimage as ndi
RAW_ = os.path.expanduser('~/insideraw')   # (raw files, what is kept between runs, pictures to look at: outside the repository; each folder by its own name in the environment)
HRA = os.environ.get('INSIDE_HRA', RAW_ + '/hra'); BP3D = os.environ.get('INSIDE_BP3D', RAW_ + '/bp3d'); WORK = os.environ.get('INSIDE_WORK', RAW_ + '/work'); LOOK = os.environ.get('INSIDE_LOOK', RAW_ + '/look')
PK = os.path.join(HERE, '../../..')
[os.makedirs(q, exist_ok=True) for q in (WORK, LOOK)]

# ------------------------------------------------------- the figure's frame --
_f = os.environ.get('INSIDE_FIT') or os.path.join(HERE, 'fit.json'); FIT = json.load(open(_f))   # (the shell builder's: its first lines say the rule)
REF = json.load(open(os.path.join(HERE, 'organs_frame.json')))   # (the frame all is made in: the first fit, so that the numbers here keep their meaning when the figures' stance moves; the last step takes everything into fit.json's)
def bent(k, q, fit=None):
    """The body's bend: metres in, metres out."""
    b = (fit or REF)[k]['bend']; h = np.arange(len(b['x'])) * b['step']; q = np.array(q, float); x = q[..., 0].copy(); y = q[..., 1].copy(); q[..., 0] += np.interp(y, h, b['x']); q[..., 1] += x * np.interp(y, h, b['roll']); return q
def straight(k, q, fit):
    """The other way round."""
    b = fit[k]['bend']; h = np.arange(len(b['x'])) * b['step']; q = np.array(q, float); X, Y = q[..., 0].copy(), q[..., 1].copy(); x, y = X.copy(), Y.copy()
    for _ in range(8): x, y = X - np.interp(y, h, b['x']), Y - x * np.interp(y, h, b['roll'])
    q[..., 0] = x; q[..., 1] = y; return q
def fitted(k, P, fit=None):
    """A place of the atlas (metres, from its own origin) as millimetres of our frame (fit=FIT: of the figure)."""
    a = (fit or REF)[k]['atlas']; return bent(k, (np.asarray(P, float) - a['from']) * a['scale'] + a['shift'], fit) * 1000
def unfitted(k, P, fit): a = fit[k]['atlas']; return (straight(k, np.asarray(P, float) / 1000, fit) - a['shift']) / a['scale'] + a['from']
def home(k, P): """From our frame into the figure's (mm).""" ; return fitted(k, unfitted(k, P, REF), FIT)
def back(k, P): """From the figure's into ours.""" ; return fitted(k, unfitted(k, P, FIT), REF)
def boned(k, P):
    """A place of BodyParts3D (its millimetres, turned to x left, y up, z front) as millimetres of our frame."""
    b = REF[k]['bones']; m = 2 / 1719.16; p = (np.asarray(P, float) - [0, -78.31, 100]) * m - [0, 1.45, 0]; q = p * b['scale'] + b['shift']; q[..., 2] += b['lean'] * p[..., 1] * b['scale'][1]; return bent(k, q) * 1000

# ------------------------------------------------------------- the atlas --
class Atlas:
    """The united body's file: its meshes by the path of their names, in metres, y up, z to the front."""
    def __init__(s, k):
        s.k = k; s.f = open(f"{HRA}/{'f' if k == 'w' else 'm'}.glb", 'rb'); s.f.read(12); n, t = struct.unpack('<II', s.f.read(8)); s.J = json.loads(s.f.read(n)); s.at = 20 + n + 8; s.W = {}; s.P = {}
        for r in s.J['scenes'][0]['nodes']: s._walk(r, np.eye(4), '')
    def _m(s, n):
        if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
        m = np.eye(4)
        if 'rotation' in n: x, y, z, w = n['rotation']; m[:3, :3] = [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]
        if 'scale' in n: m[:3, :3] = m[:3, :3] * np.array(n['scale'])
        if 'translation' in n: m[:3, 3] = n['translation']
        return m
    def _walk(s, i, M, p):
        n = s.J['nodes'][i]; M = M @ s._m(n); q = p + '/' + n.get('name', '?'); s.W[i] = M; s.P[i] = q
        for c in n.get('children', []): s._walk(c, M, q)
    def acc(s, k):
        a = s.J['accessors'][k]; b = s.J['bufferViews'][a['bufferView']]; dt = np.dtype({5126: 'f4', 5125: 'u4', 5123: 'u2', 5121: 'u1'}[a['componentType']]); w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; st = b.get('byteStride', 0) or dt.itemsize * w
        s.f.seek(s.at + b.get('byteOffset', 0) + a.get('byteOffset', 0)); raw = s.f.read(st * (a['count'] - 1) + dt.itemsize * w)
        if st == dt.itemsize * w: return np.frombuffer(raw, dt).reshape(-1, w)
        u = np.frombuffer(raw + b'\0' * (st - dt.itemsize * w), 'u1').reshape(-1, st)[:, :dt.itemsize * w]; return np.frombuffer(u.tobytes(), dt).reshape(-1, w)
    def parts(s, rx, no=None):
        """[(name, corners in mm of the figure, triangles)] of every mesh whose path fits rx."""
        rx = re.compile(rx); no = re.compile(no) if no else None; out = []
        for i, p in s.P.items():
            n = s.J['nodes'][i]
            if 'mesh' not in n or not rx.search(p) or 'landmark' in p or 'extraction' in p or (no and no.search(p)): continue
            for q in s.J['meshes'][n['mesh']]['primitives']:
                v = s.acc(q['attributes']['POSITION']).astype(float); f = s.acc(q['indices']).reshape(-1, 3).astype(np.int64)
                out.append((p.split('/')[-1], fitted(s.k, v @ s.W[i][:3, :3].T + s.W[i][:3, 3]), f))
        return out

def soup(L):
    """Parts as one: corners, triangles."""
    o = np.cumsum([0] + [len(p[1]) for p in L]); return np.concatenate([p[1] for p in L]), np.concatenate([p[2] + o[i] for i, p in enumerate(L)])

def dots(V, T, d=.6, cap=4_000_000):
    """Points strewn evenly over triangles, about d apart."""
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; A = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; n = np.minimum(A / (d * d) + np.random.default_rng(1).random(len(A)), 1e6).astype(int); n = (n * min(1, cap / max(n.sum(), 1))).astype(int) if n.sum() > cap else n
    i = np.repeat(np.arange(len(T)), n); r = np.random.default_rng(2).random((len(i), 2)); q = np.sqrt(r[:, 0]); u, v, w = 1 - q, q * (1 - r[:, 1]), q * r[:, 1]
    return np.concatenate([V[np.unique(T)], a[i] * u[:, None] + b[i] * v[:, None] + c[i] * w[:, None]]).astype(F)

# ------------------------------------------------- solids as grids of distances --
@numba.njit(cache=True, fastmath=True, parallel=True)
def _bs(G, X, lo, h, out):
    """A smooth (cubic) reading of a grid at any place; its rim's value outside."""
    nx, ny, nz = G.shape; r = np.empty(len(X), np.float32)
    for m in numba.prange(len(X)):
        x = (X[m, 0] - lo[0]) / h; y = (X[m, 1] - lo[1]) / h; z = (X[m, 2] - lo[2]) / h
        if x < 1 or y < 1 or z < 1 or x > nx - 3 or y > ny - 3 or z > nz - 3:
            cx = min(max(x, 0), nx - 1); cy = min(max(y, 0), ny - 1); cz = min(max(z, 0), nz - 1)
            e = np.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) * h
            r[m] = max(G[int(cx + .5), int(cy + .5), int(cz + .5)], 0 if e > 0 else -1e9) + e
            continue
        i = int(x); j = int(y); k = int(z); x -= i; y -= j; z -= k
        wx = ((1 - x) ** 3 / 6, (3 * x ** 3 - 6 * x * x + 4) / 6, (-3 * x ** 3 + 3 * x * x + 3 * x + 1) / 6, x ** 3 / 6); wy = ((1 - y) ** 3 / 6, (3 * y ** 3 - 6 * y * y + 4) / 6, (-3 * y ** 3 + 3 * y * y + 3 * y + 1) / 6, y ** 3 / 6); wz = ((1 - z) ** 3 / 6, (3 * z ** 3 - 6 * z * z + 4) / 6, (-3 * z ** 3 + 3 * z * z + 3 * z + 1) / 6, z ** 3 / 6)
        t = 0.0
        for a in range(4):
            for b in range(4):
                w = wx[a] * wy[b]; q = 0.0
                for c in range(4): q += wz[c] * G[i + a - 1, j + b - 1, k + c - 1]
                t += w * q
        r[m] = t
    return r

class Grid:
    """A solid as distances on a lattice (mm, negative inside), about its own box."""
    def __init__(s, lo, g, h): s.lo = np.asarray(lo, float); s.g = np.asarray(g, F); s.h = float(h)
    @property
    def hi(s): return s.lo + (np.array(s.g.shape) - 1) * s.h
    def __call__(s, X): X = np.asarray(X, F); return _bs(s.g, np.ascontiguousarray(X.reshape(-1, 3)), s.lo, s.h, 0.0).reshape(X.shape[:-1])
    def xyz(s): return np.stack(np.meshgrid(*[s.lo[i] + np.arange(s.g.shape[i]) * s.h for i in range(3)], indexing='ij'), -1).astype(F)
    def on(s, lo, n, h):
        """The same on another lattice."""
        X = [np.arange(n[i]) * h + lo[i] for i in range(3)]; o = np.empty(n, F)
        for i in range(n[0]): Y = np.stack(np.meshgrid(X[1], X[2], indexing='ij'), -1).reshape(-1, 2); o[i] = s(np.column_stack([np.full(len(Y), X[0][i]), Y]).astype(F)).reshape(n[1], n[2])
        return o

def signed(o, h):
    """Distances from filled cells (true inside), its outline halfway between."""
    d = ndi.distance_transform_edt(~o) - ndi.distance_transform_edt(o); return (d - np.sign(d) * .5).astype(F) * h

def filled(L, h=1.0, pad=8, close=0, each=False):
    """Which cells a mesh holds: what cannot be reached from outside through its faces. L: parts; each: a part at a time, then together."""
    V, _ = soup(L); lo = V.min(0) - pad - close; n = np.ceil((V.max(0) + pad + close - lo) / h).astype(int) + 1; o = np.zeros(n, bool)
    for G in ([[p] for p in L] if each else [L]):
        P = dots(*soup(G), d=h * .45); q = np.round((P - lo) / h).astype(int); w = np.zeros(n, bool); w[q[:, 0], q[:, 1], q[:, 2]] = True
        a, b = np.maximum(q.min(0) - 2 - int(close / h), 0), np.minimum(q.max(0) + 3 + int(close / h), n); s = tuple(slice(i, j) for i, j in zip(a, b)); e = w[s]
        if close: e = ndi.distance_transform_edt(~e) * h <= close
        lab, _ = ndi.label(~np.pad(e, 1)); f = (lab != lab[0, 0, 0])[1:-1, 1:-1, 1:-1]
        if close: f = ndi.distance_transform_edt(f) * h > close
        else: f = f & ~(w[s] & (ndi.uniform_filter(f.astype(F), 3) < .999)) | ndi.binary_erosion(f)
        o[s] |= f
    return lo, o

def grid(L, h=1.0, pad=8, close=0, each=False, blur=1.0):
    """Parts as one solid of distances."""
    lo, o = filled(L, h, pad, close, each); g = signed(o, h); return Grid(lo, ndi.gaussian_filter(g, blur) - (.0 if close else .25 * h), h)

# ------------------------------------------------------------------ a look --
def look(ms, name, cam=(0, 0, 1), at=None, size=(900, 900), high=None, up=(0, 1, 0), key=(-.62, .66, .58), ao=0, back=(.05, .05, .06)):
    """A quick picture of meshes by rays, flat and honest: ms [(mesh, colour or None: its own)]. cam: from where; high: mm the picture is high."""
    from PIL import Image
    t = [m.pos[m.idx] for m, _ in ms]; V = np.concatenate(t).astype(F); own = np.repeat(np.arange(len(ms)), [len(q) for q in t]); s = rtcs.EmbreeScene(); TriangleMesh(s, V)
    lo, hi = V.reshape(-1, 3).min(0), V.reshape(-1, 3).max(0); at = (lo + hi) / 2 if at is None else np.asarray(at, float); f = norm(np.asarray(cam, float)); r = norm(np.cross(np.asarray(up, float), f)); u = np.cross(f, r); W, H = size; high = high or np.ptp(V.reshape(-1, 3) @ u) * 1.05
    y, x = np.mgrid[0:H, 0:W]; O = at + r * ((x.ravel() + .5 - W / 2) * high / H)[:, None] + u * (-(y.ravel() + .5 - H / 2) * high / H)[:, None] + f * 800; D = np.broadcast_to(-f, O.shape).astype(F)
    q = s.run(O.astype(F), D.copy(), output=1); hit = q['primID'] >= 0; p = q['primID'][hit]; bu, bv = q['u'][hit], q['v'][hit]; I = np.concatenate([m.nrm[m.idx] for m, _ in ms]); N = norm(I[p, 0] * (1 - bu - bv)[:, None] + I[p, 1] * bu[:, None] + I[p, 2] * bv[:, None])
    C = np.concatenate([(m.at['col'] if c is None else np.broadcast_to(lin(c), (len(m.pos), 3)))[m.idx] for m, c in ms]).astype(F); col = C[p, 0] * (1 - bu - bv)[:, None] + C[p, 1] * bu[:, None] + C[p, 2] * bv[:, None]
    k = norm(np.asarray(key, float)); pt = O[hit] + D[hit] * q['tfar'][hit][:, None]; sh = s.run((pt + N * .5).astype(F), np.broadcast_to(k, pt.shape).astype(F).copy(), query='OCCLUDED') < 0
    l = np.clip(N @ k, 0, 1) * sh * 1.0 + .28 + .18 * N[:, 1]; h = np.clip(norm(k + f) @ N.T, 0, 1) ** 60 * .35 * sh
    if ao:
        T, B = onb(N); a = np.zeros(len(N), F)
        for v in hemi(ao, 0): d = s.run((pt + N * .3).astype(F), (T * v[0] + B * v[1] + N * v[2]).astype(F), query='DISTANCE'); a += np.clip(np.where(d > 1e30, 1, d / 40), 0, 1) ** .6
        l = l * (.25 + .75 * a / ao)
    o = np.empty((W * H, 3)); o[:] = back; o[hit] = col * l[:, None] + h[:, None]; o = np.clip(o, 0, 1) ** (1 / 2.2); fn = name if name.startswith('/') else f'{LOOK}/{name}'; Image.fromarray((o.reshape(H, W, 3) * 255).astype(np.uint8)).save(fn); return fn

# ------------------------------------------------------------ BodyParts3D --
def wall_of(k):
    """The wall round the opened trunk as the figures' skin has it (data/shell.bin, its last ring): the skin's edge C and the wall's inner edge I, 192 places each, mm."""
    d = gzip.decompress(open(os.path.join(HERE, '../../data/shell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); o, c, _ = h['arrays'][k + '_ring']; a = np.frombuffer(d, np.int16, c, (8 + n + 3) // 4 * 4 + o).reshape(4, 17, 192, 12)[0, 16] / 32767 * 1000; C = a[:, :3] * .5 + np.array(h['meta'][k]['mid']).reshape(-1, 3)[0] * 1000; I = C + a[:, 3:6] * .1; return back(k, C), back(k, I)

def shell_of(k, form=''):
    """The figure's own closed skin (data/shell.bin, its finest mesh; form '_clear': as glass, without the clothes), points in our frame and triangles."""
    d = gzip.decompress(open(os.path.join(HERE, '../../data/shell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); b = (8 + n + 3) // 4 * 4; m = h['meshes'][k + form][0]; o, c, t = m['arrays']['position']; lo, e = np.array(m['box'][0]), np.array(m['box'][1]); hi = e if (e > lo).all() and k and 0 else lo + e
    P = np.frombuffer(d, np.uint16, c, b + o).reshape(-1, 3) / 65535 * (hi - lo) + lo; o, c, t = m['arrays']['index']; return back(k, P * 1000), np.frombuffer(d, np.uint16 if t == 'u16' else np.uint32, c, b + o).reshape(-1, 3)

class Parts3D:
    """BodyParts3D's body: parts by the name of what they are, in its own millimetres turned to our axes (x left, y up, z front)."""
    def __init__(s):
        s.l = {}
        for t in ('isa', 'partof'):
            for l in open(f'{BP3D}/{t}_element_parts.txt', encoding='latin1').read().split('\n')[1:]:
                a = l.split('\t')
                if len(a) > 2: s.l.setdefault((t, a[1].strip()), []).append(a[2].strip())
        s.k = {}
    def one(s, i):
        if i not in s.k:
            f = next(p for p in (f'{BP3D}/{t}_BP3D_4.0_obj_99/{i}.obj' for t in ('isa', 'partof')) if os.path.exists(p)); V, T, n = [], [], i
            for l in open(f, encoding='latin1'):
                if l[:2] == 'v ': a = l.split(); V.append((float(a[1]), float(a[3]), -float(a[2])))
                elif l[:2] == 'f ': a = [int(q.split('/')[0]) - 1 for q in l.split()[1:]]; T += [(a[0], a[j - 1], a[j]) for j in range(2, len(a))]
                elif l.startswith('# English name'): n = l.split(':')[1].strip()
            s.k[i] = (n, np.array(V, float), np.array(T, np.int64))
        return s.k[i]
    def parts(s, name, t=None):
        i = s.l.get((t or 'isa', name)) or s.l.get(('partof', name)); assert i, name; return [s.one(q) for q in dict.fromkeys(i)]
