# The two friends of the arrivals hall: heads, eyes, lips that move, hair, hands, clothes with their folds, and all the light that lies on them. Writes data/halltwo.bin and
# models/you-profile.json (your outline in the plane z = 0, which the head's model maker reads). First hall-two.mjs (the bodies as they stand, dressed), then
#   HALL_SRC=<downloads>/crowd/makehuman HALL_TMP=<folder> python -I hall-two.py       (numpy, scipy, numba, embreex, meshoptimizer, pillow; about a minute)
# What it is made from and under which terms: src/notes/hall.md. World metres (sets/world.js); no photograph of a person is used but MakeHuman's own CC0 skins.
import sys, os, json, gzip, struct, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, hall_mh as M, hall_cloth as C, meshoptimizer as mo
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
from embreex import rtcore_scene as rs, mesh_construction as mc
from PIL import Image, ImageFilter
TMP = os.environ['HALL_TMP'] + '/'; OUT = os.environ.get('HALL_DATA', os.path.join(HERE, '..', '..', 'data')) + '/'
KEY = np.array([-.62, .66, .58]); KEY /= np.linalg.norm(KEY)
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); lin = lambda h: np.array([(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
CLOTH, SKIN, EYE, KNIT, HARD, TEETH = range(6)

# ============================================================ who they are ==
WHO = dict(
    you=dict(side=-1, yaw=0, more={'nose/nose-hump-incr': .25, 'nose/nose-scale-vert-incr': .12, 'chin/chin-prominent-decr': .15, 'mouth/mouth-lowerlip-volume-incr': .15, 'cheek/*-cheek-volume-incr': .35, 'head/head-oval': .3, 'forehead/forehead-nubian-incr': .15, 'eyes/*-eye-bag-incr': .15, 'mouth/mouth-trans-down': .45, 'chin/chin-height-incr': .25},
             rest={'smile': .3, 'slit': .25}, skin=[('young_asian_female/young_lightskinned_female_diffuse3.png', .55), ('young_caucasian_female/young_lightskinned_female_diffuse.png', .45)], eye='brownlight_eye', brow='eyebrow001', hair='ponytail01',
             col=dict(legs='#2c3140', top='#e2d8c6', coat='#a88a68', shoes='#3a2a20')),
    friend=dict(side=1, yaw=8, more={'nose/nose-width3-incr': .25, 'chin/chin-prominent-incr': .12, 'cheek/*-cheek-volume-incr': .25, 'mouth/mouth-lowerlip-volume-incr': .1, 'nose/nose-hump-decr': .15, 'head/head-rectangular': .12, 'eyes/*-eye-bag-incr': .2},
                rest={'smile': .3, 'slit': .2}, skin=[('young_african_male/young_darkskinned_male_diffuse.png', .66), ('middleage_caucasian_male/middleage_lightskinned_male_diffuse.png', .34)], eye='brown_eye', brow='eyebrow006', hair=None,
                col=dict(legs='#3b3f49', top='#8d8a84', coat='#2e3744', shoes='#4b3a2c', accent='#6c7466', hat='#b8873c')))
UNITS = dict(smile={'mouth-corner-puller': .8, 'mouth-part-later': .25, 'mouth-retraction': .12, 'eyebrows-left-up': .1, 'eyebrows-right-up': .1}, slit={'eye-left-slit': 1., 'eye-right-slit': 1.},
             open={'mouth-open': .62, 'mouth-depression': .2}, oo={'mouth-pursing': .55, 'mouth-protusion': .75, 'mouth-open': .16}, blink={'eye-left-closure': 1., 'eye-right-closure': 1.})
MORPH = ['open', 'smile', 'blink', 'oo']
def express(who, n): return sum(q * M.unit(who, k) for k, q in UNITS[n].items())
tex = lambda p: np.asarray(Image.open(M.A + p).convert('RGBA')).astype(np.float32) / 255
s2l = lambda x: np.where(x <= .04045, x / 12.92, ((np.maximum(x, .04045) + .055) / 1.055) ** 2.4)


class Rays:
    def __init__(self, parts): v = [p[0] for p in parts]; o = np.cumsum([0] + [len(x) for x in v]); self.s = rs.EmbreeScene(); self.v = np.concatenate(v); self.f = np.concatenate([p[1] + o[i] for i, p in enumerate(parts)]); self.m = mc.TriangleMesh(self.s, self.v[self.f].astype(np.float32))
    def far(self, o, d): return self.s.run(o.astype(np.float32), d.astype(np.float32), query='DISTANCE')
    def seen(self, o, d, far=30): return self.far(o, d) > far


# how open each point is (cosine-weighted, near things count more than far) and how much of the key reaches it
def light(R, p, n, k=96, sun=24, reach=.9, off=.0012, cone=.16, seed=2):
    r = np.random.default_rng(seed); u = (np.arange(k) + .5) / k; a = np.arange(k) * 2.399963; h = np.stack([np.sqrt(u) * np.cos(a), np.sqrt(u) * np.sin(a), np.sqrt(1 - u)], 1); t = unit(np.cross(n, np.where(np.abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); b = np.cross(n, t); op = np.zeros(len(p)); sn = np.zeros(len(p)); w = r.random(len(p)) * 6.283; o = p + n * off
    for q in h: c, s = np.cos(w), np.sin(w); x, y = q[0] * c - q[1] * s, q[0] * s + q[1] * c; d = t * x[:, None] + b * y[:, None] + n * q[2]; f = R.far(o, d); op += np.where(d[:, 1] < 0, .55, 1) * np.clip(f / reach, 0, 1) ** .6
    T = unit(np.cross(KEY, [0, 1, 0])); B = np.cross(KEY, T); e = np.maximum(0, (n @ KEY))
    for i in range(sun): q = cone * np.sqrt((i + .5) / sun); d = unit(KEY + T * q * np.cos(i * 2.4) + B * q * np.sin(i * 2.4)); sn += R.seen(o + n * .001, np.repeat(d[None], len(p), 0), 3)
    return op / k / .86, sn / sun


import ctypes as ct; _u, _f, _z = ct.POINTER(ct.c_uint), ct.POINTER(ct.c_float), ct.c_size_t; mo.simplifier.lib.meshopt_simplifyWithAttributes.argtypes = [_u, _u, _z, _f, _z, _z, _f, _z, _f, _z, ct.POINTER(ct.c_ubyte), _z, ct.c_float, ct.c_uint, _f]; mo.simplifier.lib.meshopt_simplifyWithAttributes.restype = _z
def thinner(m, target, w=.35):   # m: dict(v, f, n); keeps the points that stay
    v, f = m['v'], m['f']; n = 3 * target
    if len(f) <= target: return m
    d = np.zeros(f.size, np.uint32); at = m['n'].astype(np.float32); c = mo.simplify_with_attributes(d, f.ravel().astype(np.uint32), v.astype(np.float32), at, np.full(3, w, np.float32), target_index_count=n, target_error=.02, options=0); g = d[:c].reshape(-1, 3).astype(int)
    return picked(m, g)
def picked(m, f): u, i = np.unique(f, return_inverse=True); return {k: (i.reshape(-1, 3) if k == 'f' else x[u] if isinstance(x, np.ndarray) and len(x) == len(m['v']) else x) for k, x in m.items()}
def joined(L):
    o = 0; F = []
    for m in L: F.append(m['f'] + o); o += len(m['v'])
    return {k: (np.concatenate(F) if k == 'f' else np.concatenate([m[k] for m in L])) for k in L[0]}


def read(n): m = json.load(open(TMP + n + '.json')); b = open(TMP + n + '.bin', 'rb').read(); ty = dict(Float64Array='f8', Float32Array='f4', Uint32Array='u4'); return m, {k: np.frombuffer(b, ty[t], c, o) for k, t, o, c in m['arrays']}


# ============================================================ a body, upright ==
BASE = M.base(); BODY = BASE['g'] == 'body'; BF, BT = BASE['f'][BODY], BASE['ft'][BODY]; TF, TT = M.tris(BF), M.tris(BT); RIG = M.rig(); IX = RIG['ix']
def under(b): return [b] + [k for i, p in enumerate(RIG['parent']) if p == IX[b] for k in under(RIG['names'][i])]
HEADS = np.zeros(len(RIG['names'])); HEADS[[IX[b] for b in under('head')]] = 1; HEADS[[IX['neck01'], IX['neck02'], IX['neck03']]] = [.2, .5, .8]; HEADW = RIG['w'] @ HEADS


# the posed body with its face, its head brought level; d(x): how an expression moves each point; put(x, w): takes places (with their share of the head) along
class Body:
    def __init__(b, n):
        b.n, b.W = n, WHO[n]; b.meta, b.a = read(n); who = b.meta['who']; X = b.a['body'].reshape(-1, 3).copy(); b.s = b.meta['k'] / 10; R = np.array(b.meta['R'][IX['head']]).reshape(3, 3); d = np.zeros_like(X)
        for k, q in b.W['more'].items():
            for s in ('lr' if '*' in k else ' '): M.off(d, k.replace('*', s), q)
        for k, q in b.W['rest'].items(): d += q * express(who, k)
        X += b.s * d @ R.T; b.J = X[RIG['head'][IX['neck02']]].mean(0); lvl = Ro.from_matrix(R.T if n == 'you' else (Ro.from_euler('z', -np.degrees(np.arctan2(R[0, 1], R[1, 1])) * .6, degrees=True) * Ro.identity()).as_matrix()).as_rotvec(); b.lvl = lvl
        b.shift = np.zeros(3); b.turn = b.W['side'] * 90 - b.W['side'] * b.W['yaw']; b.Y = Ro.from_euler('y', b.turn, degrees=True); g = np.unique(TF); hd = g[HEADW[g] > .95]; X1 = b.level(X, HEADW)
        tip = hd[np.argmax(X1[hd][:, 2])]
        if n == 'you': b.shift = np.array([-X1[tip][0], 0, 0]); X1 = b.level(X, HEADW)
        b.R = R if n != 'you' else np.eye(3); b.Rw = b.Y.as_matrix() @ (Ro.from_rotvec(lvl).as_matrix() @ R); q = b.Y.apply(X1); lips = q[BASE['f'][np.isin(BASE['g'], ['helper-upper-teeth', 'helper-lower-teeth'])].ravel()].mean(0)
        b.at = (np.array([.162, 1.542, 0]) - q[tip]) if n == 'you' else np.array([-.20, 0, 0]) - np.array([q[tip][0] - .012, 0, lips[2]]); b.dy = b.at[1]; b.X = q + b.at; b.tip = b.X[tip]; b.D = {k: b.s * express(who, k) @ b.Rw.T for k in MORPH}
        print(n, 'nose', b.X[tip].round(4), 'crown', b.X[g][:, 1].max().round(3), 'lift', round(float(b.dy), 4), 'lips', (lips + b.at).round(3)); b.N = C.normals(b.X, TF); b.tree = cKDTree(b.X[g]); b.g = g
    def level(b, X, w):
        w = np.broadcast_to(np.asarray(w, float), len(X)); o = X.copy(); r = np.round(w, 3)
        for q in np.unique(r):
            if q > 0: i = r == q; o[i] = Ro.from_rotvec(b.lvl * q).apply(X[i] - b.J) + b.J
        return o + np.outer(np.clip(w, 0, 1), b.shift)
    def put(b, x, w=None):
        if w is None: w = np.zeros(len(x))
        return b.Y.apply(b.level(np.asarray(x, float), w)) + b.at
    def rigof(b, x):   # head, fore, hand, breath of any place: as the skin next to it has them
        W = RIG['w'][b.g[b.tree.query(x)[1]]]; s = '.L'; h = W[:, [IX[k] for k in under('wrist' + s)]].sum(1); a = W[:, [IX[k] for k in under('lowerarm01' + s)]].sum(1); return np.stack([np.zeros(len(x)), a, h, b.breath(x)], 1)
    def breath(b, x): c = b.X[TF].mean((0, 1)) * 0 + np.array([b.at[0], 1.24, b.at[2]]); q = (x - c) @ b.Y.as_matrix(); return np.exp(-(q[:, 1] / .17) ** 2 - (q[:, 0] / .2) ** 2) * sm(-.02, .09, q[:, 2])


# ============================================================ the pictures ==
# the atlas (2048 x 1360): both heads side by side as MakeHuman's own chart has them (u .640 to 1, v .145 to .822: 737 x 1387), an iris each
AW, AH, CU, CV, CW, CH = 2048, 1400, .640, .148, 737, 1376
def headuv(uv, i): return np.stack([(uv[:, 0] - CU) * 2048 + i * (CW + 8), (1 - uv[:, 1] - (1 - .148 - CH / 2048)) * 2048], 1)
def rastered(f, t, val, uvpx, W, H):   # a value a point, laid out over the chart
    out = np.zeros((H, W, val.shape[1]), np.float32); got = np.zeros((H, W), bool)
    for a, b in zip(f, t):
        p = uvpx[b]; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
        if x1 < 0 or y1 < 0 or x0 >= W or y0 >= H: continue
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W - 1), min(y1, H - 1); X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-9: continue
        u = ((p[1, 1] - p[2, 1]) * (X - p[2, 0]) + (p[2, 0] - p[1, 0]) * (Y - p[2, 1])) / d; v = ((p[2, 1] - p[0, 1]) * (X - p[2, 0]) + (p[0, 0] - p[2, 0]) * (Y - p[2, 1])) / d; w = 1 - u - v; k = (u > -.02) & (v > -.02) & (w > -.02)
        out[y0:y1 + 1, x0:x1 + 1][k] = (val[a[0]] * u[..., None] + val[a[1]] * v[..., None] + val[a[2]] * w[..., None])[k]; got[y0:y1 + 1, x0:x1 + 1] |= k
    return out, got
from scipy.ndimage import gaussian_filter
blur = lambda a, r: gaussian_filter(a.astype(np.float32), r)


def headpicture(b):
    T = sum(q * tex('skins/' + k)[..., :3] for k, q in b.W['skin']); L = s2l(T); b.fullskin = L; x0 = round(CU * 2048); y0 = round((1 - .148) * 2048 - CH); L = L[y0:y0 + CH, x0:x0 + CW].copy(); x = b.X - b.tip
    loc = np.stack([x[:, 2] * -b.W['side'], x[:, 1], x[:, 0] * b.W['side']], 1) if b.n == 'you' else (b.Y.inv().apply(x)); P, got = rastered(TF, TT, loc, headuv(BASE['vt'], 0), CW, CH); X, Y, Z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; noise = np.random.default_rng(5).random((CH, CW)).astype(np.float32); n1 = blur(noise, 1.1); n1 = (n1 - n1.mean()) / n1.std(); n2 = blur(noise, 9); n2 = (n2 - n2.mean()) / n2.std(); n3 = blur(noise, 30); n3 = (n3 - n3.mean()) / n3.std()
    lum = L.mean(2); hp = lum / np.maximum(blur(lum, 3.5), 1e-3) - 1; ear = sm(.066, .072, X) * sm(-.045, -.03, Y) * sm(.055, .04, Y)
    red = .8 * np.exp(-(X / .014) ** 2 - ((Y - .002) / .016) ** 2 - ((Z + .004) / .02) ** 2) + .55 * np.exp(-((X - .038) / .02) ** 2 - ((Y - .008) / .02) ** 2) * sm(-.07, -.03, Z) + .7 * ear + .15 * np.clip(n3, -1, 1) * sm(-.09, -.04, Z); red = np.clip(red, 0, 1)[..., None]
    if b.n == 'you':
        L *= np.array([1.0, .93, .88]); L = L * (1 - red * np.array([.02, .24, .22])); face = sm(-.09, -.05, Z) * sm(-.09, -.05, Y); spots = blur((noise > .9988).astype(np.float32), 1.0) * 5; L *= 1 - (np.clip(spots, 0, 1) * np.exp(-((X - .025) / .035) ** 2 - ((Y - .012) / .022) ** 2) * .28 * face)[..., None] * np.array([.5, .8, 1.]); L *= (1 + .025 * n2 * face)[..., None]
        a = M.asset('hair/ponytail01/ponytail01.mhclo'); hv = M.bound('hair/ponytail01/ponytail01.mhclo', (b.X @ np.linalg.inv(b.Rw).T) / b.s) * b.s @ b.Rw.T - b.tip; hv = np.stack([hv[:, 2], hv[:, 1], -hv[:, 0]], 1); hv = hv[C.pieces(hv, M.tris(a['f']))[0]]; d = cKDTree(hv).query(P[got])[0]; k = np.zeros((CH, CW), np.float32); k[got] = d
        k = sm(.013, .003, k + .0022 * n1 * .6 + .0015 * n2) * sm(.02, .035, Y + .4 * np.clip(-Z - .06, 0, .1)) * got; L *= (1 - k[..., None] * np.array([.62, .74, .80]))   # (the roots under the hair's edge)
    else:
        L *= np.array([1.02, .98, .95]); L = L * (1 - red * np.array([-.05, .14, .16])); jaw = sm(.012, .03, np.hypot(X * .8, (Y + .035)) * 0 + .03) * sm(-.024, -.034, Y - .25 * np.clip(-Z - .05, 0, .1)) * sm(-.125, -.105, Z) * sm(-.10, -.085, Y); lip = np.exp(-(X / .027) ** 4 - ((Y + .036) / .0115) ** 4) * sm(-.045, -.03, Z); stub = np.clip(jaw * (1 - lip), 0, 1); L *= (1 - stub * (.36 + .22 * np.clip(n1, -1, 1)))[..., None]; L *= (1 + .03 * n2)[..., None]
    h = .5 + 2.2 * np.clip(hp, -.12, .12) + .05 * n1 * sm(-.10, -.06, Z) * (1 - .6 * ear); b.pos = P
    return np.dstack([np.sqrt(np.clip(L, 0, 1)), np.clip(h, 0, 1)]), got


# ============================================================ the parts ==
def part(b, v, f, kind, col, rough=.6, n=None, uv=None, rig=None, D=None, thin=0., **o):
    k = len(v); return dict(v=v, f=f, n=C.normals(v, f) if n is None else n, kind=np.full(k, kind), col=np.broadcast_to(np.asarray(col, float), (k, 3)).copy(), rough=np.broadcast_to(np.asarray(rough, float), (k,)).copy(), uv=np.zeros((k, 2)) if uv is None else uv, rig=b.rigof(v) if rig is None else rig, thin=np.broadcast_to(np.asarray(thin, float), (k,)).copy(), D=np.zeros((k, 4, 3)) if D is None else D)
allhead = lambda k: np.tile([1., 0, 0, 0], (k, 1))
def split(f, t, *vals):   # one point for each pair of place and picture place
    k = np.stack([f.ravel(), t.ravel()], 1); u, i = np.unique(k, axis=0, return_inverse=True); return i.reshape(f.shape), u[:, 0], u[:, 1]


def bound(b, p, budget=None, only=None):   # a thing bound to the base, on the posed head, with its morphs; the corners of its picture kept
    a = M.asset(p); X = b.X @ np.linalg.inv(b.Rw).T; v = M.bound(p, X / b.s) * b.s @ b.Rw.T; D = np.stack([(b.D[k][a['I']] * a['W'][:, :, None]).sum(1) for k in MORPH], 1); f, i, j = split(M.tris(a['f']), M.tris(a['ft'])); n = C.normals(v, M.tris(a['f']))[i]
    return dict(v=v[i], f=f, n=n, uv=a['vt'][j], D=D[i])


def eyes(b):   # the two eyeballs (the clear shell over them left out), smooth as wet glass is
    e = bound(b, 'eyes/high-poly/high-poly.mhclo'); f = np.concatenate([e['f'][np.isin(e['f'][:, 0], p)] for p in C.pieces(e['v'], e['f'])[:2]]); f = f[e['uv'][f].mean(1)[:, 0] * 0 + (e['uv'][f][:, :, 1].mean(1) > .13) + (e['uv'][f][:, :, 0].mean(1) < .87) > 0]; e = picked(e, f)
    for p in C.pieces(e['v'], e['f']): c = (e['v'][p].max(0) + e['v'][p].min(0)) / 2; e['n'][p] = unit(e['v'][p] - c)
    return e


def skin(b, i):
    col = b.fullskin; uv = BASE['vt']; hide = np.zeros(len(b.X), bool)
    f, p, q = split(TF, TT); T = uv[q]; up = np.linalg.norm(b.X[p] - b.tip, axis=1) < .33; head = up & (T[:, 0] > .640) & (T[:, 1] > .148) & (T[:, 1] < .822); fh = head[f].all(1); px = headuv(T, i); w = HEADW[p]
    c = blur3(col)[np.clip(((1 - T[:, 1]) * 2048).astype(int), 0, 2047), np.clip((T[:, 0] * 2048).astype(int), 0, 2047)]
    if b.n == 'you': c = c * np.array([1.0, .93, .88])
    else: c = c * np.array([1.02, .98, .95])
    c[head] = 1; r = b.rigof(b.X[p]); r[:, 0] = w; X = b.X[p]; inmouth = up & (T[:, 0] > .7645) & (T[:, 0] < .93) & (T[:, 1] < .14); c[inmouth] = lin('#8a3a38')
    m = part(b, X, f, SKIN, c, .46, n=b.N[p], uv=np.where(head[:, None], px, -1), rig=r, D=np.stack([b.D[k][p] for k in MORPH], 1), thin=np.clip(sm(.064, .072, np.abs((b.Y.inv().apply(X - b.tip))[:, 0])) * w, 0, 1)); m['chart'] = head.astype(float); return m
def blur3(L):
    from PIL import ImageDraw; from scipy.ndimage import distance_transform_edt; k = Image.new('L', (2048, 2048)); d = ImageDraw.Draw(k)   # (what lies between the charts takes the nearest skin, so that no seam picks up the ground)
    for t in TT: d.polygon([(float(x) * 2048, (1 - float(y)) * 2048) for x, y in BASE['vt'][t][:, :2]], fill=255)
    m = np.asarray(k) > 0; m = np.asarray(k.filter(ImageFilter.MinFilter(5))) > 0; i = distance_transform_edt(~m, return_distances=False, return_indices=True); L = L[i[0], i[1]]; im = Image.fromarray((np.clip(np.sqrt(L), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)); return (np.asarray(im) / 255.) ** 2


def rimof(v, f, far=.125):   # how far along the cloth from an open edge
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
    u, _, cnt = C.edges(f); l = np.linalg.norm(v[u[:, 0]] - v[u[:, 1]], axis=1); G = coo_matrix((np.concatenate([l, l]), (np.concatenate([u[:, 0], u[:, 1]]), np.concatenate([u[:, 1], u[:, 0]]))), (len(v), len(v))).tocsr(); s = np.unique(u[cnt == 1]); return np.minimum(dijkstra(G, indices=s, min_only=True, limit=far), far)


FOLD = dict(slim=dict(ease=1.03, bend=.1), trousers=dict(ease=1.03, bend=.1), sweater=dict(ease=1.035, bend=.14), parka=dict(ease=1.05, bend=.2, gap=.006))
def cuffs(b, v, X, rest):   # sleeves drawn in towards the wrist; how stiff they are there
    st = np.zeros(len(v)); cut = np.ones(len(v))
    for s in 'LR':
        a, c = (X[RIG['head'][IX['lowerarm01.' + s]]].mean(0), X[RIG['head'][IX['wrist.' + s]]].mean(0)); d = c - a; l = np.linalg.norm(d); d /= l; t = (v - a) @ d; q = v - a - t[:, None] * d; r = np.linalg.norm(q, axis=1); near = (rest[:, 0] * (1 if s == 'L' else -1) > .24) & (r < .2) & (t > .02) & (t < l + .09); k = np.where(near, 1 - (.46 if b.n == 'you' or s == 'R' else .36) * sm(.10, l - .02, t), 1); v = np.where(near[:, None], a + t[:, None] * d + q * k[:, None], v); st = np.where(near, np.maximum(st, sm(l - .13, l - .03, t)), st)
        cut = np.where(near, np.minimum(cut, l - (.045 if b.n == 'you' or s == 'R' else .015) - t), cut)
        if b.n == 'you' or s == 'R': m = np.array([b.at[0] + .0, 0, b.at[2]]) - c; m[1] = -.02; m = m / np.linalg.norm(m); v = v + np.where(near, .062 * sm(l - .10, l - .01, t), 0)[:, None] * m   # (in the pocket: through the coat's side)
    return v, rest, st, cut


def eased(b, y, g, r):   # at the elbows, in the armpits and at the sleeves' seams the cloth is crushed to spikes: ironed there, without shrinking
    c = [b.X[RIG['head'][IX['lowerarm01.' + s]]].mean(0) for s in 'LR']; d = np.min([np.linalg.norm(y - q, axis=1) for q in c], 0); x = np.abs(r[:, 0]); w = np.maximum(sm(.15, .08, d), sm(.15, .19, x) * sm(.42, .34, x))[:, None]; print('   ironed', round(float(w.mean()), 2)); return y + w * (C.combed(y, g, 70, .6, -.625) - y)


def waisted(y, g, a, u, r2, y0, on, end, flare):   # where the coat was made longer the old hem hangs turned up with its lining behind it: the coat is cut clean above it and its lower part hung on again from that very edge, as a tailor would
    r = r2[u]; body = np.abs(r[:, 0]) < .24; s = np.where(body, r[:, 1] - y0, 1.); Y, G, (A, R, ub), new = C.sliced(y, g, s, [a, r, u.astype(float)]); L = C.runs(G, new); print('   the cut', [(len(q), c) for q, c in L][:6]); q, closed = L[0]; T = Y[q]; ax = (T.min(0) + T.max(0)) / 2; n = len(q); K = 11
    w = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(T, axis=0), axis=1))]); sm_ = T.copy()   # (lower down the cloth forgets the small creases above it and falls in a few long soft folds)
    for _ in range(60): sm_[1:-1] = .5 * sm_[1:-1] + .25 * (sm_[2:] + sm_[:-2])
    out = sm_ - ax; out[:, 1] = 0; rad = np.linalg.norm(out, axis=1, keepdims=True); out = out / rad; B = []; ph = np.cumsum(.7 + .6 * np.abs(np.sin(np.linspace(0, 9, n)))) ; ph = ph / ph[-1]
    for k in range(1, K + 1):
        t = k / K; m = sm(0, .45, t); fold = .010 * np.sin(ph * 2 * np.pi * 7 + .6) * sm(.15, 1, t) * np.minimum(1, 6 * np.minimum(ph, 1 - ph)); p = T * (1 - m) + sm_ * m + out * (flare * t + fold[:, None]); p[:, 1] = T[:, 1] * (1 - t) + (end + .006 * np.sin(ph * 11)) * t; B.append(p)
    from scipy.ndimage import maximum_filter, gaussian_filter; B = np.array(B); need = np.zeros(B.shape[:2]); on = on[(on[:, 1] < y0 + .1) & (on[:, 1] > end - .05)]   # (outside the legs everywhere)
    for k in range(K):
        for j in range(n): q_ = on - ax; q_ = q_[np.abs(on[:, 1] - B[k, j, 1]) < .02]; al = q_ @ out[j]; ac = np.abs(q_[:, 0] * out[j, 2] - q_[:, 2] * out[j, 0]); ok = (ac < .012) & (al > 0); need[k, j] = max(0, al[ok].max() + .017 - (B[k, j] - ax) @ out[j]) if ok.any() else 0
    need = gaussian_filter(maximum_filter(need, (5, 25)), (1.2, 7)) * np.minimum(1, np.arange(1, K + 1) / 3)[:, None]; B = list(B + out[None] * need[..., None])
    o = len(Y); i = np.arange(n - 1); at = lambda k, i: q[i] if k == 0 else o + (k - 1) * n + i; F = [G]
    for k in range(K): c, d, e, h = at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i); F += [np.stack([d, c, h], 1), np.stack([d, h, e], 1)]
    B = np.concatenate(B); return np.concatenate([Y, B]), np.concatenate(F), np.concatenate([A, B]), np.concatenate([ub.round().astype(int), np.tile(ub[q].round().astype(int), K)])


def garments(b):
    out, P, N = [], [b.X[b.g]], [b.N[b.g]]; Xl = b.X
    for i, q in enumerate(b.meta['parts']):
        if not q['cloth']: continue
        v = b.put(b.a[f'p{i}.v'].reshape(-1, 3)); r = b.a[f'p{i}.rest'].reshape(-1, 3).astype(float); f = b.a[f'p{i}.f'].reshape(-1, 3).astype(int)
        st = np.zeros(len(v))
        if q['name'] in ('parka', 'sweater'): v, r, st, cut = cuffs(b, v, Xl, r); cut = np.minimum(cut, .215 - np.abs(r[:, 0])) if q['name'] == 'sweater' else cut; v, f, (r, st), _ = C.sliced(v, f, cut, [r, st])
        y0 = r[:, 1].min() + dict(you=.30, friend=.12)[b.n] * b.meta['k'] if q['name'] == 'parka' else None
        rim0 = rimof(r, f); v2, f2, (rim, st) = C.loop(v, f, [rim0, st]); st = np.maximum(st, sm(.04, .01, rim)); r2, _, _ = C.loop(r, f); top = np.percentile(v2[:, 1], 99); hold = .10 * np.clip((v2[:, 1] - (top - .15)) / .08, 0, 1) + .12 * sm(.03, .0, rim); O = FOLD[q['name']]
        knit = q['name'] == 'sweater'; thick = .0035 if q['name'] == 'parka' else .003; at = np.arange(len(v2)).astype(float); H, HF, HR, HS, no, Pn, Nn = [], [], [], [], 0, None, None
        for j, ii in enumerate(C.pieces(v2, f2)):   # the largest piece is let fall in folds; collar and lapels go along with what they lie on and lie down on it, their underside under them
            f_ = f2[np.isin(f2[:, 0], ii)]; u_, i_ = np.unique(f_, return_inverse=True); g = i_.reshape(-1, 3); a = v2[u_]
            if not j: y = C.combed(C.folded(a, r2[u_], g, (np.concatenate(P), np.concatenate(N)), hold=hold[u_], stiff=st[u_], **O), g, 2); y = y if y0 is None else eased(b, y, g, r2[u_]); y, g, a, u_ = (y, g, a, u_) if y0 is None else waisted(y, g, a, u_, r2, y0 + (.17 if b.n == 'you' else .12), np.concatenate(P[1:]), .55 if b.n == 'you' else .72, .045 if b.n == 'you' else .02); g = C.filled(y, g); Pn, Nn, at0, f0 = y, C.normals(y, g), a, g; y, g, (rm, src) = C.hemmed(y, g, [rim[u_], at[u_]], thick=thick)
            else:
                d_, k_ = cKDTree(at0).query(a); na = C.normals(a, g); a = a + (Pn - at0)[k_] * sm(.05, .02, d_)[:, None]; e_ = C.edges(g)[0]; side = (na * C.normals(at0, f0)[k_]).sum(1); D_ = np.maximum(np.bincount(e_.ravel(), minlength=len(a)), 1)
                for _ in range(8): q_ = np.zeros(len(a)); np.add.at(q_, e_[:, 0], side[e_[:, 1]]); np.add.at(q_, e_[:, 1], side[e_[:, 0]]); side = .5 * side + .5 * q_ / D_
                y = C.combed(a, g, 4); y = C.laid(y, g, Pn, Nn, .003 + .006 * sm(-.35, .35, side), 10, low=sm(.1, -.3, side)); y = C.combed(y, g, 3); rm, src = rim[u_], at[u_]
            H.append(y); HF.append(g + no); HR.append(rm); HS.append(src); no += len(y)
        P.append(Pn); N.append(Nn); H, HF, rim, src = np.concatenate(H), np.concatenate(HF), np.concatenate(HR), np.concatenate(HS).astype(int); R = r2[src]
        uv = np.stack([np.arctan2(R[:, 0], R[:, 2] - .02) * .17 / .0062, R[:, 1] / .0052], 1) if knit else np.stack([rim, rim * 0], 1)
        if knit: arm = np.abs(R[:, 0]) > .2; uv[arm] = np.stack([np.arctan2(R[arm, 1] - 1.30, R[arm, 2]) * .055 / .0062, np.abs(R[arm, 0]) / .0052], 1)
        c = lin(b.W['col'][q['part']]); m = part(b, H, HF, KNIT if knit else CLOTH, c, .86 if not knit else .92, uv=uv); m['name'] = q['name']; out.append(m)
    co = next(m for m in out if m['name'] == 'parka'); T = cKDTree(co['v'])
    for i, m in enumerate(out):
        if m is co: continue
        d, h = T.query(m['v']); r = m['v'] - co['v'][h]; gone = (d < .05) & ((co['n'][h] * m['n']).sum(1) > .2) & (np.linalg.norm(r - (r * co['n'][h]).sum(1, keepdims=True) * co['n'][h], axis=1) < .012)
        if b.n == 'friend': gone &= ~((np.abs(m['v'][:, 1] - b.X[RIG['head'][IX['wrist.L']]].mean(0)[1]) < .08) & (np.linalg.norm(m['v'] - b.X[RIG['head'][IX['wrist.L']]].mean(0), axis=1) < .09))
        y_, fx = m['v'][:, 1], (m['v'][:, 0] - b.at[0]) * (1 if b.n == 'friend' else -1)   # (what would come through at the hips and the waist)
        if m['name'] == 'sweater': gone |= (y_ < (.925 if b.n == 'friend' else .90)) | ((y_ < 1.04) & ((fx < .05) | (np.abs(m['v'][:, 2] - b.at[2]) > .13)))
        elif m['name'] in ('slim', 'trousers'): gone |= y_ > (.945 if b.n == 'friend' else .97)
        out[i] = picked(m, m['f'][~gone[m['f']].any(1)] if m['name'] == 'sweater' else m['f'][~gone[m['f']].all(1)])
    return out, np.concatenate(P), np.concatenate(N)


def things(b, P, N):   # beanie, scarf, rucksack, shoes, hands
    out = []; tr = cKDTree(P)
    for i, q in enumerate(b.meta['parts']):
        if q['cloth'] or q['name'] in ('skin', 'head', 'hair', 'hand'): continue
        v = b.a[f'p{i}.v'].reshape(-1, 3).astype(float); f = b.a[f'p{i}.f'].reshape(-1, 3).astype(int)
        if q['name'] == 'shoes': out.append(dict(part(b, b.put(v), f, HARD, lin(b.W['col']['shoes']), .42), name='shoes'))
        if q['name'] == 'hat': out.append(beanie(b, b.put(v, np.ones(len(v))), f))
        if q['name'] == 'scarf' and len(f) > 3000: out.append(scarf(b, b.put(v, np.full(len(v), .35)), f))
        if q['name'] == 'backpack' and len(f) > 3000: pass
    return out


def beanie(b, v, f):
    v = C.combed(v, f, 2); n = C.normals(v, f); q = b.Y.inv().apply(v - b.X[b.g][HEADW[b.g] > .95].mean(0)); a = np.arctan2(q[:, 0], q[:, 2]); uv = np.stack([a * .098 / .0075, q[:, 1] / .0058], 1); m = part(b, v, f, KNIT, lin(b.W['col']['hat']), .95, uv=uv, rig=allhead(len(v))); m['name'] = 'hat'; return m


def scarf(b, v, f):   # the loop round the neck: laid in pleats that run along with it
    v, f, _ = C.loop(v, f); v = C.combed(v, f, 3); n = C.normals(v, f); c = (v.max(0) + v.min(0)) / 2; q = b.Y.inv().apply(v - c); a = np.arctan2(q[:, 0], q[:, 2]); r = np.hypot(q[:, 0], q[:, 2]); r0 = np.array([np.median(r[np.abs(((a - t + np.pi) % (2 * np.pi)) - np.pi) < .15]) for t in np.linspace(-np.pi, np.pi, 49)]); rm = np.interp(a, np.linspace(-np.pi, np.pi, 49), r0); y0 = np.interp(a, np.linspace(-np.pi, np.pi, 49), [np.median(q[:, 1][np.abs(((a - t + np.pi) % (2 * np.pi)) - np.pi) < .15]) for t in np.linspace(-np.pi, np.pi, 49)])
    s = np.arctan2(q[:, 1] - y0, r - rm); w = 3.2 * s + 1.1 * np.sin(a * 2 + .6) + .8 * np.sin(a * 5 + 2 * np.sin(a)) ; rid = np.abs(np.sin(w * .8)) ** .7; v = v + n * (.0065 * (rid - .62) + .002 * np.sin(3 * a + 5 * s))[:, None]
    uv = np.stack([s * .042 / .0075, a * .085 / .0058], 1); m = part(b, v, f, KNIT, lin(b.W['col']['accent']), .95, uv=uv, rig=np.tile([.22, 0, 0, 0], (len(v), 1))); m['name'] = 'scarf'; return m


MASK, ENDS = 7, 8
def tube_(P, r, m=5):   # a round cord through these points
    P = np.array(P); T = unit(np.gradient(P, axis=0)); a = unit(np.cross(T, [0.2, .9, .3])); c = np.cross(T, a); k = np.arange(m) / m * 2 * np.pi; v = (P[:, None] + r * (np.cos(k)[None, :, None] * a[:, None] + np.sin(k)[None, :, None] * c[:, None])).reshape(-1, 3); i = np.arange(len(P) - 1)[:, None] * m + np.arange(m); j = np.arange(len(P) - 1)[:, None] * m + (np.arange(m) + 1) % m; i, j = i.ravel(), j.ravel(); return v, np.concatenate([np.stack([i, i + m, j + m], 1), np.stack([i, j + m, j], 1)])


def mask(b, head):   # a pleated cloth mask, laid over nose and chin as cloth lies (it spans what is hollow), held by two cords round each ear
    fw, le = b.Y.apply([0, 0, 1.]), b.Y.apply([1., 0, 0]); up = np.array([0, 1., 0]); R = Rays([(m['v'], m['f']) for m in head]); C0 = b.tip - fw * .098; nu, nv = 31, 41; U = np.linspace(-1, 1, nu); Vv = np.linspace(0, 1, nv); th = U * 1.10
    top = .026 - .030 * np.abs(U) ** 1.6 + .010 * np.exp(-(U / .16) ** 2); low = -.083 + .034 * np.abs(U) ** 1.8; H = low[None] + (top - low)[None] * Vv[:, None]; dr = np.sin(th)[:, None] * le + np.cos(th)[:, None] * fw
    o = C0 + H[..., None] * up + dr[None] * .30; d = R.far(o.reshape(-1, 3), np.tile(-dr, (nv, 1))).reshape(nv, nu); rad = np.where(d < .28, .30 - d, .05)
    # stretched: the least surface that stays outside, bending little (up and down first, then across)
    def hull(x, y):
        h = []
        for q in zip(x, y):
            while len(h) > 1 and (h[-1][0] - h[-2][0]) * (q[1] - h[-2][1]) >= (h[-1][1] - h[-2][1]) * (q[0] - h[-2][0]): h.pop()
            h.append(q)
        h = np.array(h); return np.interp(x, h[:, 0], h[:, 1])
    out = np.stack([hull(H[:, j], rad[:, j]) for j in range(nu)], 1); out = np.maximum(rad, .75 * out + .25 * np.stack([hull(th, out[i]) for i in range(nv)])); g = gaussian_filter(out, (1.2, 1.1), mode='nearest'); out = np.maximum(g, rad) + .0035
    edge = np.minimum(1, np.minimum(Vv, 1 - Vv) / .16)[:, None]; pl = (Vv * 4.1 + .1) % 1; pleat = np.where(pl < .82, pl / .82, (1 - pl) / .18)[:, None] * edge * (1 - .55 * U[None] ** 2); out = out + .0042 * pleat + .0010 * np.sin(9 * U[None] + 5 * Vv[:, None]) * edge
    v = (C0 + H[..., None] * up + dr[None] * out[..., None]).reshape(-1, 3); i = (np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)).ravel(); f = np.concatenate([np.stack([i, i + 1, i + nu + 1], 1), np.stack([i, i + nu + 1, i + nu], 1)]); n = C.normals(v, f); f = f if (n * np.tile(dr, (nv, 1))).sum() > 0 else f[:, ::-1]
    rim = (np.minimum(np.minimum(Vv, 1 - Vv)[:, None] * .10, (1 - np.abs(U))[None] * .10) * np.ones((nv, nu))).ravel(); v2, f2, (rm, src) = C.hemmed(v, f, [rim, np.arange(len(v)).astype(float)], depth=.006, thick=.0018); parts = [(v2, f2, rm)]
    ear = lambda s: b.tip - fw * .1165 + up * .020 + le * s * .0745
    for s_ in (-1, 1):
        for a, e, z in (((nv - 4) * nu + (nu - 2 if s_ > 0 else 1), ear(s_) + up * .026 + fw * .012, -fw * .012 - up * .004), (3 * nu + (nu - 2 if s_ > 0 else 1), ear(s_) - up * .036 + fw * .010, -fw * .010 + up * .006)):
            A = v[a]; q = np.linspace(0, 1, 14)[:, None]; L = A * (1 - q) + e * q; rr = L - (C0 + (L - C0) @ up[:, None] * up); rr = rr / np.linalg.norm(rr, axis=1, keepdims=True); d = R.far(L + rr * (.2 - np.linalg.norm(L - (C0 + (L - C0) @ up[:, None] * up), axis=1))[:, None], -rr); base = C0 + (L - C0) @ up[:, None] * up; rs_ = np.where(d < .19, .2 - d, 0); L2 = base + rr * np.maximum(np.linalg.norm(L - base, axis=1), np.where(q[:, 0] < .86, rs_ + .0022, 0))[:, None]; L2 = np.concatenate([L2, L2[-1:] + z]); L2[1:-1] = .5 * L2[1:-1] + .25 * (L2[2:] + L2[:-2]); tv, tf = tube_(L2, .0011); parts.append((tv, tf, np.full(len(tv), .05)))
    o = 0; V_, F_, K_ = [], [], []
    for a, c, k in parts: V_.append(a); F_.append(c + o); K_.append(k); o += len(a)
    v, f, rim = np.concatenate(V_), np.concatenate(F_), np.concatenate(K_); sk = b.g[b.tree.query(v)[1]]; low_ = sm(.0, -.05, (v - b.tip)[:, 1])[:, None]; D = np.stack([b.D[k][sk] * w * low_ for k, w in zip(MORPH, (.62, .3, 0., .3))], 1)
    return part(b, v, f, MASK, lin('#dfe5e6'), .85, uv=np.stack([rim, rim * 0], 1), rig=allhead(len(v)), D=D, thin=.35)


def ends(b, on):   # the scarf's two ends, over the coat
    fw, le = b.Y.apply([0, 0, 1.]), b.Y.apply([1., 0, 0]); up = np.array([0, 1., 0]); R = Rays([(m['v'], m['f']) for m in on]); out = []
    for s_, x0, top, long in ((-1, -.058, 1.405, .34), (1, .050, 1.40, .27)):
        nu, nv = 11, 25; U, T = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv)); wide = .036 + .018 * sm(0, .5, T); fold = .0065 * np.cos(U * 5.2 + s_) * (1 - .5 * T) + .004 * np.cos(U * 2.1 + T * 4); x = x0 + U * wide * (1 + .1 * np.sin(5 * T + s_)) + s_ * .018 * T + .010 * np.sin(4 * T + s_); y = top - long * T - .006 * U * s_; base = np.array([b.at[0], 0, b.at[2]]); p = base + x[..., None] * le + y[..., None] * up; d = R.far((p + fw * .6).reshape(-1, 3), np.tile(-fw, (nu * nv, 1))).reshape(nv, nu); z = np.where(d < .8, .6 - d, 0)
        # cloth hangs down from where it last lay
        z = gaussian_filter(np.maximum.accumulate(np.where(z > 0, z, -1), 0) * .5 + np.where(z > 0, z, np.maximum.accumulate(np.where(z > 0, z, -1), 0)) * .5, (2, 2), mode='nearest'); z = np.maximum(z, np.where(d < .8, .6 - d, -1)) + .012 + fold; v = (p + z[..., None] * fw).reshape(-1, 3); i = (np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)).ravel(); f = np.concatenate([np.stack([i, i + 1, i + nu + 1], 1), np.stack([i, i + nu + 1, i + nu], 1)]); n = C.normals(v, f); f = f if (n @ fw).sum() > 0 else f[:, ::-1]
        uv = np.stack([(U * .042 / .0075).ravel(), (T * long / .0058).ravel()], 1); v2, f2, (a, c, t) = C.hemmed(v, f, [uv[:, 0], uv[:, 1], T.ravel()], depth=.008, thick=.005); m = part(b, v2, f2, ENDS, lin(b.W['col']['accent']), .95, uv=np.stack([a, c], 1), rig=np.stack([0 * t, t, 0 * t, 0 * t], 1)); m['name'] = 'ends'; out.append(m)
        # the fringe
        for u in np.linspace(-1, 1, 9): j = int((u + 1) / 2 * (nu - 1)); q = v[(nv - 1) * nu + j]; tv, tf = tube_([q, q - up * .014 + fw * .001, q - up * .030 + le * .003 * np.sin(9 * u), q - up * .044], .0021, 4); m = part(b, tv, tf, ENDS, lin(b.W['col']['accent']), .95, uv=np.tile([0.25, .1], (len(tv), 1)), rig=np.tile([0, 1., 0, 0], (len(tv), 1))); m['name'] = 'ends'; out.append(m)
    return out


FORE = RIG['w'][:, [IX[k] for k in under('lowerarm01.L')]].sum(1)
BUDGET = dict(you=dict(slim=1000, sweater=1800, parka=8600, shoes=600), friend=dict(trousers=1200, sweater=2000, parka=7600, shoes=600, hat=2400, scarf=3400))
def person(n, i):
    b = Body(n); t = time.time(); pic, got = headpicture(b); sk = skin(b, i); G, P, N = garments(b); L = G + things(b, P, N); L += ends(b, L) if n == 'friend' else []
    # what of the skin is under cloth goes
    R = Rays([(m['v'], m['f']) for m in L]); x, nn = sk['v'], sk['n']; T = unit(np.cross(nn, [.3, 1, .1])); cov = np.ones(len(x), bool)
    for d in (nn, unit(nn + .5 * T), unit(nn - .5 * T), unit(nn + .5 * np.cross(nn, T)), unit(nn - .5 * np.cross(nn, T))): cov &= R.far(x + nn * .0005, d) < .07
    keep = ~cov[sk['f']].all(1) & ((sk['v'][sk['f']][:, :, 1].min(1) > 1.2) | (FORE[b.g[b.tree.query(sk['v'])[1]]][sk['f']].min(1) > .5 if n == 'friend' else False)); 
    if n == 'you': keep |= (HEADW[0] * 0 + sk['rig'][sk['f']][:, :, 0].min(1) > .1)
    sk = picked(sk, sk['f'][keep]); chart = sk.pop('chart')
    head = [sk]; e = eyes(b); k = len(e['v']); ez = 512; head.append(part(b, e['v'], e['f'], EYE, 1, .1, n=e['n'], uv=np.stack([2 * (CW + 8) + 8 + e['uv'][:, 0] * ez, 8 + i * (ez + 16) + (1 - e['uv'][:, 1]) * ez], 1), rig=allhead(k), D=e['D']))
    e = bound(b, 'teeth/teeth_base/teeth_base.mhclo'); k = len(e['v']); head.append(thinner(part(b, e['v'], e['f'], TEETH, lin('#d9cdb8'), .22, n=e['n'], uv=np.full((k, 2), -1.), rig=allhead(k), D=e['D']), 900)); e = bound(b, 'tongue/tongue01/tongue01.mhclo'); k = len(e['v']); head.append(part(b, e['v'], e['f'], TEETH, lin('#b0524e'), .3, n=e['n'], uv=np.full((k, 2), -1.), rig=allhead(k), D=e['D']))
    hair = []; W = b.W
    for p, box, budget in ((f'eyebrows/{W["brow"]}/{W["brow"]}.mhclo', (1024 + 256 * i * 0, 512 * 0 + 256 * (2 * i), 512, 256), None), ('eyelashes/eyelashes01/eyelashes01.mhclo', (1024, 1024 + 0, 512, 512), None)) + ((((f'hair/{W["hair"]}/{W["hair"]}.mhclo', (0, 0, 1024, 1024), None),) if W['hair'] else ())):
        e = bound(b, p); k = len(e['v']); m = part(b, e['v'], e['f'], SKIN, 1, .5, n=e['n'], uv=np.stack([e['uv'][:, 0], 1 - e['uv'][:, 1]], 1), rig=allhead(k), D=e['D']); m['name'] = p.split('/')[0]; hair.append(m)
    print(n, round(time.time() - t, 1), 's; skin', len(sk['f']), {m['name']: len(m['f']) for m in L}); return b, pic, head, L, hair


# ============================================================ the file ==
def pack(ms, name, arrays, meta, scale):   # one mesh: position u16, aN s16 (octahedron), aCol u8 (square-root colour, roughness), aBake u8 (open, sun, 1 - thin), aUv u16, aKind u8, aRig u8, aMa aMb aMc s8 (the four morphs)
    m = joined(ms); v = m['v']; lo, hi = v.min(0), v.max(0); n = unit(m['n']); q = n[:, :2] / np.abs(n).sum(1, keepdims=True); neg = n[:, 2] < 0; q = np.where(neg[:, None], (1 - np.abs(q[:, ::-1])) * np.where(q >= 0, 1, -1), q); u8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8)
    f = m['f'].astype(np.uint32); g = np.zeros_like(f.ravel()); mo.optimize_vertex_cache(g, f.ravel(), len(f) * 3, len(v)); u, first = np.unique(g, return_index=True); order = u[np.argsort(first)]; no = np.zeros(len(v), np.uint32); no[order] = np.arange(len(order)); g = no[g]
    D = np.stack([m['D'][:, k] / scale[k] for k in range(4)], 1).reshape(-1, 12); D = np.clip(np.round(D * 127), -127, 127).astype(np.int8)
    A = dict(index=g.astype(np.uint16) if len(order) < 65536 else g, position=np.round((v - lo) / (hi - lo) * 65535).astype(np.uint16)[order], aN=np.round(q * 32767).astype(np.int16)[order], aCol=np.concatenate([u8(np.sqrt(np.clip(m['col'], 0, 1))), u8(m['rough'][:, None])], 1)[order], aBake=np.stack([u8(np.clip(m['open'], 0, 1)), u8(m['sun']), u8(1 - m['thin']), u8(m['open'] * 0)], 1)[order],
             aUv=np.clip(np.round(m['uvn'] * 65535), 0, 65535).astype(np.uint16)[order], aKind=np.stack([m['kind'], m['who'], m['kind'] * 0, m['kind'] * 0], 1).astype(np.uint8)[order], aRig=u8(m['rig'])[order], aMa=D[order][:, 0:4], aMb=D[order][:, 4:8], aMc=D[order][:, 8:12])
    for k, a in A.items(): arrays[f'{name}.{k}'] = a.reshape(-1)
    meta[name] = dict(box=[lo.tolist(), (hi - lo).tolist()], tris=len(f), points=len(order)); print(name, len(f), 'triangles', len(order), 'points')


def write(name, arrays, images, meta):
    ty = {'uint8': 'u8', 'int8': 's8', 'uint16': 'u16', 'int16': 's16', 'uint32': 'u32', 'float32': 'f32'}; P, off = [], 0; H = dict(meshes={}, arrays={}, images={}, meta=meta)
    def put(b):
        nonlocal off
        o = off; P.append(b); off += len(b); pad = -off % 4; P.append(b'\0' * pad); off += pad; return o
    for k, a in arrays.items(): H['arrays'][k] = [put(a.tobytes()), a.size, ty[a.dtype.name]]
    for k, b in images.items(): H['images'][k] = [put(b), len(b), 'image/webp']; print(k, len(b) // 1024, 'kB')
    j = json.dumps(H, separators=(',', ':')).encode(); raw = b'FUT1' + struct.pack('<I', len(j)) + j + b'\0' * (-(8 + len(j)) % 4) + b''.join(P); z = gzip.compress(raw, 9, mtime=0); open(OUT + name + '.bin', 'wb').write(z); print(name, len(z) // 1024, 'kB zipped')
def webp(a, q, **k): import io; b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, **k); return b.getvalue()


def main():
    A = np.zeros((AH, AW, 4), np.float32); A[..., 3] = .5; HA = np.zeros((1536, 1536, 4), np.float32); arrays, meta, cards = {}, dict(morphs=MORPH), []; S = [.03, .016, .012, .02]; got = [person(n, i) for i, n in enumerate(('friend', 'you'))]; floor = (np.array([[-6, 0, -6], [6, 0, -6], [6, 0, 6], [-6, 0, 6.]]), np.array([[0, 2, 1], [0, 3, 2]]))
    for i, (b, pic, head, L, hair) in enumerate(got):
        n = b.n; A[:CH, i * (CW + 8):i * (CW + 8) + CW] = pic; e = tex(f'eyes/materials/{b.W["eye"]}.png')[::2, ::2, :3]; x = 2 * (CW + 8) + 8; y = 8 + i * 528; e = s2l(e); e = e * .75 + .25 * e.mean(2, keepdims=True); A[y:y + 512, x:x + 512, :3] = np.sqrt(e)
        fine = [m for m in head + L]; R = Rays([(m['v'], m['f']) for m in fine] + [floor]); out = []
        for m in fine:
            nm = m.pop('name', None)
            if nm and nm != 'ends': m = thinner(m, BUDGET[n][nm], .25 if nm == 'parka' else .15)
            m['open'], m['sun'] = light(R, m['v'], m['n']); m['who'] = np.full(len(m['v']), i); k = m['kind'][0]; uv = m['uv']
            if k in (SKIN, EYE): bare = uv[:, 0] < 0; m['uvn'] = np.where(bare[:, None], 0, uv / np.array([AW, AH])); m['kind'] = np.where(bare, 6, m['kind'])
            elif k in (KNIT, ENDS): m['uvn'] = uv / 512 + .5
            elif k in (CLOTH, MASK): m['uvn'] = uv * 8
            else: m['uvn'] = uv * 0
            out.append(m)
        if n == 'friend': k = mask(b, head); k.pop('name', None); k['open'], k['sun'] = light(R, k['v'], k['n']); k['who'] = np.full(len(k['v']), 0); k['uvn'] = k['uv'] * 8; pack([k], 'mask', arrays, meta, S)
        pack(out, n, arrays, meta, S); B = Rays([(m['v'], m['f']) for m in head + L])
        for m in hair:
            nm = m.pop('name'); im = tex({'eyebrows': f'eyebrows/{b.W["brow"]}/{b.W["brow"]}.png', 'eyelashes': 'eyelashes/eyelashes01/eyelashes01.png', 'hair': f'hair/{b.W["hair"]}/{b.W["hair"]}_diffuse.png'}[nm]); c = b.X[b.g][HEADW[b.g] > .95].mean(0)
            box, size = {'eyebrows': ((1024, 256 * i, 512, 256), (512, 512)), 'eyelashes': ((1024, 512, 512, 512), (512, 512)), 'hair': ((0, 0, 1024, 1536), (1024, 1536))}[nm]; q = np.asarray(Image.fromarray((im * 255).astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32) / 255; uv = m['uv']
            if nm == 'eyebrows': q = q[108:108 + 256 if False else 364]; uv = np.stack([uv[:, 0], (uv[:, 1] * 512 - 108) / 256], 1)
            q[..., :3] = np.sqrt(s2l(q[..., :3])); HA[box[1]:box[1] + box[3], box[0]:box[0] + box[2]] = q; m['uvn'] = (np.array(box[:2]) + uv * np.array(box[2:])) / 1536
            on = unit(m['v'] - c); m['n'] = unit(m['n'] * np.sign((m['n'] * on).sum(1, keepdims=True) + 1e-9) + .6 * on); m['open'], m['sun'] = light(B, m['v'], m['n'], off=.004); m['kind'] = np.full(len(m['v']), dict(eyebrows=1, eyelashes=2, hair=3)[nm]); m['who'] = np.full(len(m['v']), i); cards.append(m)
        meta[n + '.rig'] = dict(neck=b.put(b.J[None])[0].tolist(), elbow=b.put(b.X0(b, 'lowerarm01.L'))[0].tolist() if hasattr(b, 'X0') else (b.X[RIG['head'][IX['lowerarm01.L']]].mean(0)).tolist(), wrist=b.X[RIG['head'][IX['wrist.L']]].mean(0).tolist(), lips=(b.X[BASE['f'][np.isin(BASE['g'], ['helper-upper-teeth', 'helper-lower-teeth'])].ravel()].mean(0)).tolist(), tip=b.tip.tolist(), forward=b.Y.apply([0, 0, 1]).tolist(), left=b.Y.apply([1, 0, 0]).tolist())
    pack(cards, 'cards', arrays, meta, S); meta['morph'] = S; q = json.load(open(os.path.join(HERE, 'you-profile.json'))); meta['profile'] = [[round(float(c), 4) for c in p] for p in q['front'][::2] + q['nape'][::-1][::2]]; write('halltwo', arrays, dict(skin=webp(A, 72, exact=False, alpha_quality=35), hair=webp(HA, 66, exact=False, alpha_quality=60)), meta)


if __name__ == '__main__': t = time.time(); main(); print(round(time.time() - t), 's')
