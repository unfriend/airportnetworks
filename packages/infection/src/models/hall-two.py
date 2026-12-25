# The two friends of the arrivals hall: heads, eyes, lips that move, hair, hands, clothes with their folds, and all the light that lies on them. Writes data/halltwo.bin and
# models/you-profile.json (your outline in the plane z = 0, which the head's model maker reads). First hall-two.mjs (the bodies as they stand, dressed), then
#   HALL_SRC=<downloads>/crowd/makehuman HALL_TMP=<folder> python -I hall-two.py       (numpy, scipy, numba, embreex, meshoptimizer, pillow; about a minute)
# What it is made from and under which terms: src/notes/hall.md. World metres (sets/world.js); no photograph of a person is used but MakeHuman's own CC0 skins.
import sys, os, json, gzip, struct, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, hall_mh as M, hall_cloth as C, hall_coat as K, meshoptimizer as mo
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
             rest={'soft': .3, 'slit': .25}, skin=[('young_asian_female/young_lightskinned_female_diffuse3.png', .55), ('young_caucasian_female/young_lightskinned_female_diffuse.png', .45)], eye='brownlight_eye', brow='eyebrow001', hair='ponytail01',
             col=dict(legs='#2c3140', top='#e2d8c6', coat='#a88a68', shoes='#3a2a20')),
    friend=dict(side=1, yaw=8, more={'nose/nose-width3-incr': .25, 'chin/chin-prominent-incr': .12, 'cheek/*-cheek-volume-incr': .25, 'mouth/mouth-lowerlip-volume-incr': .1, 'nose/nose-hump-decr': .15, 'head/head-rectangular': .12, 'eyes/*-eye-bag-incr': .2},
                rest={'soft': .3, 'slit': .2}, skin=[('young_african_male/young_darkskinned_male_diffuse.png', .66), ('middleage_caucasian_male/middleage_lightskinned_male_diffuse.png', .34)], eye='brown_eye', brow='eyebrow006', hair=None,
                col=dict(legs='#3b3f49', top='#8d8a84', coat='#2e3744', shoes='#4b3a2c', accent='#6c7466', hat='#b8873c')))
UNITS = dict(smile={'mouth-corner-puller': 1.0, 'mouth-part-later': .4, 'mouth-retraction': .25, 'mouth-upward-retraction': .22, 'eyebrows-left-up': .75, 'eyebrows-right-up': .75, 'eyebrows-left-extern-up': .35, 'eyebrows-right-extern-up': .35, 'eye-left-slit': .5, 'eye-right-slit': .5},
             soft={'mouth-corner-puller': .8, 'mouth-part-later': .25, 'mouth-retraction': .12, 'eyebrows-left-up': .1, 'eyebrows-right-up': .1}, slit={'eye-left-slit': 1., 'eye-right-slit': 1.},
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
    at, ws = np.concatenate([m['n'], np.minimum(m['rim'], .012)[:, None] / .012], 1), [w, w, w, .10]
    if 'open' in m: at = np.concatenate([at, m['open'][:, None], m['sun'][:, None]], 1); ws += [.10, .05]   # (points stay where the light changes too)
    d = np.zeros(f.size, np.uint32); c = mo.simplify_with_attributes(d, f.ravel().astype(np.uint32), v.astype(np.float32), at.astype(np.float32), np.array(ws, np.float32), target_index_count=n, target_error=.02, options=0); g = d[:c].reshape(-1, 3).astype(int)
    return picked(m, g)
def calmed(m, ks, k):   # these values evened out between neighbours (points in one place taken as one)
    _, i = np.unique(np.round(m['v'], 6), axis=0, return_inverse=True); i = i.ravel(); f = i[m['f']]; e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); q = i.max() + 1; c = np.bincount(i, minlength=q); nb = np.bincount(e[:, 0], minlength=q); out = []
    for n in ks:
        x = np.bincount(i, m[n], q) / c
        for _ in range(k): x = .4 * x + .6 * np.bincount(e[:, 0], x[e[:, 1]], q) / np.maximum(nb, 1)
        out.append(x[i])
    return out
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


def fingers(X, side, P):   # each finger bent a little differently: a hand at ease. Fingers: how far each joint is bent (degrees), and how far it stands off the middle one; the thumb: turned from where it is
    h = lambda k: X[RIG['head'][IX[k + '.' + side]]].mean(0); w0, i0, l0, m0 = h('wrist'), h('finger2-1'), h('finger5-1'), h('finger3-1'); g = 1 if side == 'L' else -1; fwd = unit(m0 - w0); palm = unit(np.cross(i0 - w0, l0 - w0)) * g; palm = unit(palm - fwd * (palm @ fwd)); out = unit(np.cross(fwd, palm)); out *= np.sign(out @ (l0 - i0)); X = X.copy()
    if P.pop('flip', 0): palm = -palm
    for k, (a, b, c, away) in P.items():
        for j, q in ((1, a), (2, a + b), (3, a + b + c)):
            o = h(f'finger{k}-{j}'); T_ = X[RIG['w'][:, IX[f'finger{k}-3.{side}']] > .5]; nx = h(f'finger{k}-{j + 1}') if j < 3 else T_[np.argmax(np.linalg.norm(T_ - o, axis=1))]; d = unit(nx - o); t = d
            if k == 1: t = Ro.from_rotvec(out * np.radians(a if j == 1 else b if j == 2 else c) + palm * np.radians(away if j == 1 else 0)).apply(d)
            else: r_, s_ = np.radians(q), np.radians(away); t = unit((fwd * np.cos(s_) + out * np.sin(s_)) * np.cos(r_) - palm * np.sin(r_))
            ax = np.cross(d, t); n_ = np.linalg.norm(ax); r = Ro.from_rotvec(ax / max(n_, 1e-9) * np.arctan2(n_, d @ t)); w = RIG['w'][:, [IX[n] for n in under(f'finger{k}-{j}.{side}')]].sum(1); i = np.flatnonzero(w > 0); X[i] += w[i, None] * (r.apply(X[i] - o) + o - X[i])
    return X
HAND = dict(friend=dict(L={2: (8, 22, 14, -5), 3: (20, 28, 18, 0), 4: (28, 32, 20, 4), 5: (24, 26, 18, 14)}, R={1: (0, 0, 0, -24), 2: (16, 26, 14, -3), 3: (24, 30, 16, 0), 4: (30, 34, 18, 2), 5: (32, 36, 20, 5)}))
PLAY = dict(open={1: (0, 0, 0, 10), 2: (22, 30, 18, -2), 3: (30, 36, 22, 0)}, oo={4: (15, 22, 14, 6), 5: (8, 14, 10, 18)})   # (what his talking hand's fingers can do besides: their share of the morphs)


# the posed body with its face, its head brought level; d(x): how an expression moves each point; put(x, w): takes places (with their share of the head) along
class Body:
    def __init__(b, n):
        b.n, b.W = n, WHO[n]; b.meta, b.a = read(n); who = b.meta['who']; X = b.a['body'].reshape(-1, 3).copy()
        for s_, P_ in HAND.get(n, {}).items(): X = fingers(X, s_, dict(P_))
        b.s = b.meta['k'] / 10; R = np.array(b.meta['R'][IX['head']]).reshape(3, 3); d = np.zeros_like(X)
        for k, q in b.W['more'].items():
            for s in ('lr' if '*' in k else ' '): M.off(d, k.replace('*', s), q)
        for k, q in b.W['rest'].items(): d += q * express(who, k)
        X += b.s * d @ R.T; b.J = X[RIG['head'][IX['neck02']]].mean(0); lvl = Ro.from_matrix(R.T if n == 'you' else (Ro.from_euler('z', -np.degrees(np.arctan2(R[0, 1], R[1, 1])) * .6, degrees=True) * Ro.identity()).as_matrix()).as_rotvec(); b.lvl = lvl
        b.shift = np.zeros(3); b.turn = b.W['side'] * 90 - b.W['side'] * b.W['yaw']; b.Y = Ro.from_euler('y', b.turn, degrees=True); g = np.unique(TF); hd = g[HEADW[g] > .95]; X1 = b.level(X, HEADW)
        tip = hd[np.argmax(X1[hd][:, 2])]
        if n == 'you': b.shift = np.array([-X1[tip][0], 0, 0]); X1 = b.level(X, HEADW)
        b.R = R if n != 'you' else np.eye(3); b.Rw = b.Y.as_matrix() @ (Ro.from_rotvec(lvl).as_matrix() @ R); q = b.Y.apply(X1); lips = q[BASE['f'][np.isin(BASE['g'], ['helper-upper-teeth', 'helper-lower-teeth'])].ravel()].mean(0)
        b.at = (np.array([.162, 1.542, 0]) - q[tip]) if n == 'you' else np.array([-.23, 0, 0]) - np.array([q[tip][0] - .012, 0, lips[2]]); b.dy = b.at[1]; b.X = q + b.at; b.tip = b.X[tip]; b.D = {k: b.s * express(who, k) @ b.Rw.T for k in MORPH}
        for k, P_ in (PLAY.items() if n == 'friend' else ()): b.D[k] = b.D[k] + fingers(b.X, 'L', dict(P_)) - b.X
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
# the atlas (1120 x 1400): your head as MakeHuman's own chart has it (u .640 to 1, v .148 to .82: 737 x 1376), beside it the friend's at half that, and an iris each
AW, AH, CU, CV, CW, CH, EZ = 1120, 1400, .640, .148, 737, 1376, 256
def headuv(uv, i=1): k = 1 if i else .5; return np.stack([(uv[:, 0] - CU) * 2048 * k + (0 if i else CW + 10), (1 - uv[:, 1] - (1 - .148 - CH / 2048)) * 2048 * k], 1)
eyeat = lambda i: (CW + 10 + 64, 704 + i * (EZ + 16))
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
    loc = np.stack([x[:, 2] * -b.W['side'], x[:, 1], x[:, 0] * b.W['side']], 1) if b.n == 'you' else (b.Y.inv().apply(x)); P, got = rastered(TF, TT, loc, headuv(BASE['vt']), CW, CH); X, Y, Z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; noise = np.random.default_rng(5).random((CH, CW)).astype(np.float32); n1 = blur(noise, 1.1); n1 = (n1 - n1.mean()) / n1.std(); n2 = blur(noise, 9); n2 = (n2 - n2.mean()) / n2.std(); n3 = blur(noise, 30); n3 = (n3 - n3.mean()) / n3.std()
    lum = L.mean(2); hp = lum / np.maximum(blur(lum, 3.5), 1e-3) - 1; ear = sm(.066, .072, X) * sm(-.045, -.03, Y) * sm(.055, .04, Y)
    red = .8 * np.exp(-(X / .014) ** 2 - ((Y - .002) / .016) ** 2 - ((Z + .004) / .02) ** 2) + .55 * np.exp(-((X - .038) / .02) ** 2 - ((Y - .008) / .02) ** 2) * sm(-.07, -.03, Z) + .7 * ear + .15 * np.clip(n3, -1, 1) * sm(-.09, -.04, Z); red = np.clip(red, 0, 1)[..., None]
    if b.n == 'you':
        L *= np.array([1.0, .93, .88]); L = L * (1 - red * np.array([.02, .24, .22])); face = sm(-.09, -.05, Z) * sm(-.09, -.05, Y); spots = blur((noise > .9988).astype(np.float32), 1.0) * 5; L *= 1 - (np.clip(spots, 0, 1) * np.exp(-((X - .025) / .035) ** 2 - ((Y - .012) / .022) ** 2) * .28 * face)[..., None] * np.array([.5, .8, 1.]); L *= (1 + .025 * n2 * face)[..., None]
        # (where the hair begins: skin shows through; short fine hairs, thinner and fewer towards the face, all combed back to the tie)
        hv, he, tie = haircap(b); at = lambda v: (lambda q: np.stack([q[:, 2], q[:, 1], -q[:, 0]], 1))(v - b.tip); te = at(tie[None])[0]; d, j = cKDTree(at(hv)).query(P[got]); far = np.full((CH, CW), 1., np.float32); far[got] = np.maximum(0, d - .004); ang = np.arctan2(P[..., 1] - te[1], np.abs(P[..., 0]) + .004); r = np.random.default_rng(9); tab = r.random(4096); tb2 = r.random(4096); st = lambda k, T_: np.interp((ang * k) % 4096, np.arange(4096), T_)
        a1 = .6 * st(150, tab) + .4 * st(310, tab[::-1]); k = np.clip(.90 * np.exp(-(far / .0035) ** 2) * (.75 + .4 * a1) + .62 * np.exp(-(far / .010) ** 1.5) * sm(.25, .75, a1), 0, .95) * got * (.35 + .65 * sm(-.05, -.02, P[..., 1])); L *= (1 - k[..., None] * np.array([.80, .84, .86]))
    else:
        L *= np.array([1.02, .98, .95]); L = L * (1 - red * np.array([-.05, .14, .16])); jaw = sm(.012, .03, np.hypot(X * .8, (Y + .035)) * 0 + .03) * sm(-.024, -.034, Y - .25 * np.clip(-Z - .05, 0, .1)) * sm(-.125, -.105, Z) * sm(-.10, -.085, Y); lip = np.exp(-(X / .027) ** 4 - ((Y + .036) / .0115) ** 4) * sm(-.045, -.03, Z); stub = np.clip(jaw * (1 - lip), 0, 1); L *= (1 - stub * (.36 + .22 * np.clip(n1, -1, 1)))[..., None]; L *= (1 + .03 * n2)[..., None]
    h = .5 + 2.2 * np.clip(hp, -.12, .12) + .05 * n1 * sm(-.10, -.06, Z) * (1 - .6 * ear); b.pos = P
    return np.dstack([np.sqrt(np.clip(L, 0, 1)), np.clip(h, 0, 1)]), got


def haircap(b):   # points all over the hair that lies on the head (its picture says where there is hair), those along its edge, and where it is tied
    h = bound(b, 'hair/ponytail01/ponytail01.mhclo'); u, j = np.unique(np.round(h['v'], 6), axis=0, return_inverse=True); f = j.ravel()[h['f']]; P = [p for p in C.pieces(u, f) if (u[p][:, 0].max() - b.tip[0]) < .245]; k = np.isin(f[:, 0], np.concatenate(P)); w = np.random.default_rng(3).dirichlet((1, 1, 1), 120); al = tex('hair/ponytail01/ponytail01_diffuse.png')[..., 3]; al = blur(al, al.shape[0] / 400)
    x = np.einsum('kc,fcd->fkd', w, u[f[k]]).reshape(-1, 3); t = np.einsum('kc,fcd->fkd', w, h['uv'][h['f'][k]]).reshape(-1, 2); a = al[np.clip(((1 - t[:, 1]) * al.shape[0]).astype(int), 0, al.shape[0] - 1), np.clip((t[:, 0] * al.shape[1]).astype(int), 0, al.shape[1] - 1)]; on = x[a > .55]; T = cKDTree(on); c = b.X[b.g][HEADW[b.g] > .95]
    # (the edge: hair with bare skin beside it, on the head)
    nk = cKDTree(c); sk = b.N[b.g][HEADW[b.g] > .95]; r = np.random.default_rng(4); t1 = unit(np.cross(sk[nk.query(on)[1]], r.normal(size=on.shape))); bare = np.zeros(len(on)); n_ = sk[nk.query(on)[1]]
    for q in range(10): d = np.cos(q * .628) * t1 + np.sin(q * .628) * np.cross(n_, t1); bare += T.query(on + d * .006, distance_upper_bound=.0042)[0] > .0042
    return on, on[(bare >= 3) & (on[:, 0] - b.tip[0] < .20)], np.array([b.tip[0] + .236, b.tip[1] + .066, 0.])


def finer(m):   # every triangle cut in four, flat
    f = m['f']; e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, j = np.unique(e, axis=0, return_inverse=True); j = j.ravel().reshape(3, -1) + len(m['v']); o = {k: np.concatenate([a, (a[u[:, 0]] + a[u[:, 1]]) / 2]) for k, a in m.items() if k not in ('f', 'name')}; o['f'] = np.concatenate([np.stack([f[:, 0], j[0], j[2]], 1), np.stack([j[0], f[:, 1], j[1]], 1), np.stack([j[2], j[1], f[:, 2]], 1), np.stack([j[0], j[1], j[2]], 1)]); return o


def wisps(b):   # what never stays in the tie: fine locks at the forehead, before the ear and at the neck, and a few over the crown
    hv, he, tie = haircap(b); r = np.random.default_rng(21); c = b.X[b.g][HEADW[b.g] > .95].mean(0); T = cKDTree(b.X[b.g]); nn = b.N[b.g]; q = he - b.tip; V, F, N, U, S_ = [], [], [], [], []
    def lock(p, d, long, wide, sag, lift, curl):
        k = 9; P = [p]; d = unit(d); st = long / (k - 1)
        for i in range(k - 1):
            x = P[-1] + d * st; near, j = T.query(x); n = nn[j]; h = (x - b.X[b.g][j]) @ n; want = .0012 + lift * np.sin(np.pi * min(1, (i + 1) / (k - 1) * .75)); x = x + n * max(0, want - h) if h < want else x; d = unit(unit(x - P[-1]) + np.array([0, -sag * .22, 0]) + curl * .05 * np.cross(n, d)); P.append(x)
        P = np.array(P); t = unit(np.gradient(P, axis=0)); n = unit(P - c); s = unit(np.cross(t, n)); w = wide * np.linspace(1, .35, k)[:, None]; o = len(V) and sum(len(a) for a in V); V.append(np.concatenate([P - s * w, P + s * w])); N.append(np.concatenate([n, n])); y = np.linspace(0, 1, k); U.append(np.concatenate([np.stack([y * 0, y], 1), np.stack([y * 0 + 1, y], 1)])); S_.append(np.full(2 * k, r.random())); i = np.arange(k - 1); F.append(np.concatenate([np.stack([i, i + 1, i + k + 1], 1), np.stack([i, i + k + 1, i + k], 1)]) + o)
    fr = np.flatnonzero((q[:, 1] > .055) & (q[:, 0] < .11)); te = np.flatnonzero((q[:, 1] > .0) & (q[:, 1] < .055) & (q[:, 0] < .115)); ne = np.flatnonzero((q[:, 1] < .0) & (q[:, 0] > .11)); R = lambda a, b_: a + (b_ - a) * r.random()
    for i in r.choice(fr, 16): p = he[i]; back = unit(tie - p); lock(p + back * R(.004, .010), back + np.array([-.1, R(.1, .5), 0]), R(.022, .045), R(.0007, .0013), 0, R(.003, .007), R(-1, 1))
    for i in r.choice(te, 22): p = he[i]; lock(p + unit(tie - p) * .006, unit(np.array([R(-.7, .3), -1, 0])), R(.016, .050) if q[i, 1] < .03 else R(.012, .026), R(.0007, .0014), .3, R(.001, .003), R(1, 4) * np.sign(p[2]))
    for i in r.choice(ne, 22): p = he[i]; lock(p + unit(tie - p) * .008, unit(np.array([R(-.5, .5), -1, 0])), R(.02, .05), R(.0007, .0015), .5, R(.002, .007), R(-4, 4))
    top = np.flatnonzero((hv - b.tip)[:, 1] > .09)
    for i in r.choice(top, 20): p = hv[i]; lock(p, unit(tie - p) * .9 + unit(p - c) * R(.10, .30), R(.03, .07), R(.0006, .0011), .3, R(.002, .007), R(-2, 2))
    v = np.concatenate(V); m = part(b, v, np.concatenate(F), SKIN, lin('#3a2219'), .7, n=np.concatenate(N), uv=np.concatenate(U), rig=allhead(len(v)), rim=np.concatenate(S_) * K.FAR); sk = b.g[T.query(v)[1]]; m['D'] = np.stack([b.D[k][sk] for k in MORPH], 1); m['name'] = 'wisps'; return m


# ============================================================ the parts ==
def part(b, v, f, kind, col, rough=.6, n=None, uv=None, rig=None, D=None, thin=0., rim=K.FAR, **o):
    k = len(v); return dict(rim=np.broadcast_to(np.asarray(rim, float), (k,)).copy(), v=v, f=f, n=C.normals(v, f) if n is None else n, kind=np.full(k, kind), col=np.broadcast_to(np.asarray(col, float), (k, 3)).copy(), rough=np.broadcast_to(np.asarray(rough, float), (k,)).copy(), uv=np.zeros((k, 2)) if uv is None else uv, rig=b.rigof(v) if rig is None else rig, thin=np.broadcast_to(np.asarray(thin, float), (k,)).copy(), D=np.zeros((k, 4, 3)) if D is None else D)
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


FOLD = dict(slim=dict(ease=1.03, bend=.1), trousers=dict(ease=1.03, bend=.1), sweater=dict(ease=1.035, bend=.14))
def garments(b):
    out, P, N = [], [b.X[b.g]], [b.N[b.g]]; Xl = b.X
    for i, q in enumerate(b.meta['parts']):
        if not q['cloth'] or q['name'] == 'parka': continue
        v = b.put(b.a[f'p{i}.v'].reshape(-1, 3)); r = b.a[f'p{i}.rest'].reshape(-1, 3).astype(float); f = b.a[f'p{i}.f'].reshape(-1, 3).astype(int); st = np.zeros(len(v))
        if q['name'] == 'sweater': v, f, (r, st), _ = C.sliced(v, f, .215 - np.abs(r[:, 0]), [r, st])
        rim0 = rimof(r, f); v2, f2, (rim, st) = C.loop(v, f, [rim0, st]); st = np.maximum(st, sm(.04, .01, rim)); r2, _, _ = C.loop(r, f); top = np.percentile(v2[:, 1], 99); hold = .10 * np.clip((v2[:, 1] - (top - .15)) / .08, 0, 1) + .12 * sm(.03, .0, rim); O = FOLD[q['name']]
        knit = q['name'] == 'sweater'; thick = .003; at = np.arange(len(v2)).astype(float); H, HF, HR, HS, no, Pn, Nn = [], [], [], [], 0, None, None
        for j, ii in enumerate(C.pieces(v2, f2)):   # the largest piece is let fall in folds; collar and lapels go along with what they lie on and lie down on it, their underside under them
            f_ = f2[np.isin(f2[:, 0], ii)]; u_, i_ = np.unique(f_, return_inverse=True); g = i_.reshape(-1, 3); a = v2[u_]
            if not j: y = C.combed(C.folded(a, r2[u_], g, (np.concatenate(P), np.concatenate(N)), hold=hold[u_], stiff=st[u_], **O), g, 2); g = C.filled(y, g); Pn, Nn, at0, f0 = y, C.normals(y, g), a, g; y, g, (rm, src) = C.hemmed(y, g, [rim[u_], at[u_]], thick=thick)
            else:
                d_, k_ = cKDTree(at0).query(a); na = C.normals(a, g); a = a + (Pn - at0)[k_] * sm(.05, .02, d_)[:, None]; e_ = C.edges(g)[0]; side = (na * C.normals(at0, f0)[k_]).sum(1); D_ = np.maximum(np.bincount(e_.ravel(), minlength=len(a)), 1)
                for _ in range(8): q_ = np.zeros(len(a)); np.add.at(q_, e_[:, 0], side[e_[:, 1]]); np.add.at(q_, e_[:, 1], side[e_[:, 0]]); side = .5 * side + .5 * q_ / D_
                y = C.combed(a, g, 4); y = C.laid(y, g, Pn, Nn, .003 + .006 * sm(-.35, .35, side), 10, low=sm(.1, -.3, side)); y = C.combed(y, g, 3); rm, src = rim[u_], at[u_]
            H.append(y); HF.append(g + no); HR.append(rm); HS.append(src); no += len(y)
        P.append(Pn); N.append(Nn); H, HF, rim, src = np.concatenate(H), np.concatenate(HF), np.concatenate(HR), np.concatenate(HS).astype(int); R = r2[src]
        uv = np.stack([np.arctan2(R[:, 0], R[:, 2] - .02) * .17 / .0062, R[:, 1] / .0052], 1) if knit else np.stack([R[:, 0], R[:, 1] - .5], 1)
        if knit: arm = np.abs(R[:, 0]) > .2; uv[arm] = np.stack([np.arctan2(R[arm, 1] - 1.30, R[arm, 2]) * .055 / .0062, np.abs(R[arm, 0]) / .0052], 1)
        c = lin(b.W['col'][q['part']]); m = part(b, H, HF, KNIT if knit else CLOTH, c, .86 if not knit else .92, uv=uv, rim=rim); m['name'] = q['name']; out.append(m)
    org = np.array([b.at[0], 0, b.at[2]]); inv = lambda x: b.Y.inv().apply(x - org); W = RIG['w']; arms = W[:, [IX[k] for s_ in 'LR' for k in under('upperarm01.' + s_)]].sum(1); J = {k: inv(b.X[RIG['head'][IX[k]]].mean(0)) for k in RIG['names']}; co, pieces = K.coat(b.n, inv(b.X[b.g]), arms[b.g], HEADW[b.g], J)
    for i, m in enumerate(out): gone = K.covered(co, inv(m['v'])); out[i] = picked(m, m['f'][~gone[m['f']].all(1)])
    for nm, q, tris, along in pieces:
        v = b.Y.apply(q['v']) + org; k = len(v); rg = np.zeros((k, 4)); rg[:, 3] = b.breath(v); c = lin(b.W['col']['coat'])
        if along is not None and b.n == 'friend' and q['v'][:, 0].mean() > 0: rg[:, 1] = sm(-.055, .055, along)
        m = part(b, v, q['f'], HARD if nm == 'button' else CLOTH, c * .16 if nm == 'button' else c, .35 if nm == 'button' else .86, n=K.smooth(q['v'], q['f']) @ b.Y.as_matrix().T, uv=q['uv'], rig=rg, rim=q['rim']); m['name'] = 'coat.' + nm; m['tris'] = tris; out.append(m)
    b.coat = co; return out, np.concatenate(P + [np.concatenate([m['v'] for m in out if m['name'] == 'coat.body'])]), np.concatenate(N + [np.concatenate([m['n'] for m in out if m['name'] == 'coat.body'])])


def things(b, P, N):   # beanie, scarf, rucksack, shoes, hands
    out = []; tr = cKDTree(P)
    for i, q in enumerate(b.meta['parts']):
        if q['cloth'] or q['name'] in ('skin', 'head', 'hair', 'hand'): continue
        v = b.a[f'p{i}.v'].reshape(-1, 3).astype(float); f = b.a[f'p{i}.f'].reshape(-1, 3).astype(int)
        if q['name'] == 'shoes':
            x = b.put(v); lf = b.Y.apply([1., 0, 0]); sd = (x - np.array([b.at[0], 0, b.at[2]])) @ lf; b.feet = []
            for k_ in (sd > np.median(sd), sd <= np.median(sd)): h_ = x[k_][:, [0, 2]]; c_ = (h_.max(0) + h_.min(0)) / 2; d_ = np.linalg.svd(h_ - h_.mean(0), full_matrices=False)[2][0]; b.feet.append([round(float(t), 4) for t in (*(c_ - np.array([b.at[0], b.at[2]])), *d_)])
            out.append(dict(part(b, b.put(v), f, HARD, lin(b.W['col']['shoes']), .42), name='shoes'))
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
    out = np.stack([hull(H[:, j], rad[:, j]) for j in range(nu)], 1); out = np.maximum(rad, .75 * out + .25 * np.stack([hull(th, out[i]) for i in range(nv)])); g = gaussian_filter(out, (1.2, 1.1), mode='nearest'); out = np.maximum(g, rad); lie = np.maximum(sm(.50, .92, np.abs(U))[None], .75 * sm(.80, .97, Vv)[:, None]); near = np.maximum(gaussian_filter(np.maximum(rad, .75 * rad + .25 * out), (.7, .7), mode='nearest'), rad); out = out * (1 - lie) + near * lie + .0034 - .0020 * lie
    edge = np.minimum(1, np.minimum(Vv, 1 - Vv) / .16)[:, None]; pl = (Vv * 4.1 + .1) % 1; pleat = np.where(pl < .82, pl / .82, (1 - pl) / .18)[:, None] * edge * (1 - .55 * U[None] ** 2); out = out + .0042 * pleat + .0010 * np.sin(9 * U[None] + 5 * Vv[:, None]) * edge; out = out + .0016 * np.exp(-((Vv - .93) / .022) ** 2)[:, None] * sm(.36, .28, np.abs(U))[None]   # (a wire, bent over the nose)
    v = (C0 + H[..., None] * up + dr[None] * out[..., None]).reshape(-1, 3); i = (np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)).ravel(); f = np.concatenate([np.stack([i, i + 1, i + nu + 1], 1), np.stack([i, i + nu + 1, i + nu], 1)]); n = C.normals(v, f); f = f if (n * np.tile(dr, (nv, 1))).sum() > 0 else f[:, ::-1]
    rim = (np.minimum(np.minimum(Vv, 1 - Vv)[:, None] * .10, (1 - np.abs(U))[None] * .10) * np.ones((nv, nu))).ravel(); v2, f2, (rm, src) = C.hemmed(v, f, [rim, np.arange(len(v)).astype(float)], depth=.006, thick=.0018); parts = [(v2, f2, rm)]
    ear = lambda s: b.tip - fw * .1165 + up * .020 + le * s * .0745
    for s_ in (-1, 1):
        for a, e, z in (((nv - 4) * nu + (nu - 2 if s_ > 0 else 1), ear(s_) + up * .026 + fw * .012, -fw * .012 - up * .004), (3 * nu + (nu - 2 if s_ > 0 else 1), ear(s_) - up * .036 + fw * .010, -fw * .010 + up * .006)):
            A = v[a]; q = np.linspace(0, 1, 14)[:, None]; L = A * (1 - q) + e * q; rr = L - (C0 + (L - C0) @ up[:, None] * up); rr = rr / np.linalg.norm(rr, axis=1, keepdims=True); d = R.far(L + rr * (.2 - np.linalg.norm(L - (C0 + (L - C0) @ up[:, None] * up), axis=1))[:, None], -rr); base = C0 + (L - C0) @ up[:, None] * up; rs_ = np.where(d < .19, .2 - d, 0); L2 = base + rr * np.maximum(np.linalg.norm(L - base, axis=1), np.where(q[:, 0] < .86, rs_ + .0022, 0))[:, None]; L2 = np.concatenate([L2, L2[-1:] + z]); L2[1:-1] = .5 * L2[1:-1] + .25 * (L2[2:] + L2[:-2]); tv, tf = tube_(L2, .0014); parts.append((tv, tf, np.full(len(tv), .05)))
    o = 0; V_, F_, K_ = [], [], []
    for a, c, k in parts: V_.append(a); F_.append(c + o); K_.append(k); o += len(a)
    v, f, rim = np.concatenate(V_), np.concatenate(F_), np.concatenate(K_); sk = b.g[b.tree.query(v)[1]]; low_ = sm(.0, -.05, (v - b.tip)[:, 1])[:, None]; D = np.stack([b.D[k][sk] * w * low_ for k, w in zip(MORPH, (.62, .3, 0., .3))], 1)
    return part(b, v, f, MASK, lin('#dfe5e6'), .85, uv=np.stack([v[:, 2], v[:, 1] - 1.5], 1), rig=allhead(len(v)), D=D, thin=.35, rim=rim)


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


FORE = RIG['w'][:, [IX[k] for s_ in 'LR' for k in under('lowerarm01.' + s_)]].sum(1)
BUDGET = dict(you=dict(slim=900, sweater=700, shoes=420), friend=dict(trousers=1000, sweater=1000, shoes=420, hat=2000, scarf=2900))
def person(n, i):
    b = Body(n); t = time.time(); pic, got = headpicture(b); sk = skin(b, i); G, P, N = garments(b); L = G + things(b, P, N); L += ends(b, L) if n == 'friend' else []
    # what of the skin is under cloth goes
    R = Rays([(m['v'], m['f']) for m in L]); x, nn = sk['v'], sk['n']; T = unit(np.cross(nn, [.3, 1, .1])); cov = np.ones(len(x), bool)
    for d in (nn, unit(nn + .5 * T), unit(nn - .5 * T), unit(nn + .5 * np.cross(nn, T)), unit(nn - .5 * np.cross(nn, T))): cov &= R.far(x + nn * .0005, d) < .07
    keep = ~cov[sk['f']].all(1) & ((sk['v'][sk['f']][:, :, 1].min(1) > 1.2) | (FORE[b.g[b.tree.query(sk['v'])[1]]][sk['f']].min(1) > .5 if n == 'friend' else False)); 
    if n == 'you': keep |= (HEADW[0] * 0 + sk['rig'][sk['f']][:, :, 0].min(1) > .1)
    sk = picked(sk, sk['f'][keep]); chart = sk.pop('chart')
    y_ = b.Y.inv().apply(sk['v'] - np.array([b.at[0], 0, b.at[2]])); w_ = [b.X[RIG['head'][IX['wrist.' + s_]]].mean(0) for s_ in 'LR']; e_ = [b.X[RIG['head'][IX['lowerarm01.' + s_]]].mean(0) for s_ in 'LR']; hid = (sk['rig'][:, 0] < .02) & K.covered(b.coat, y_, .012)
    for w1, e1 in zip(w_, e_): t_ = (sk['v'] - w1) @ unit(e1 - w1); hid |= (t_ > .055) & (np.linalg.norm(sk['v'] - w1, axis=1) < .3) & (sk['rig'][:, 0] < .02) & (np.linalg.norm(sk['v'] - w1 - t_[:, None] * unit(e1 - w1), axis=1) < .08)
    hid |= (np.abs(y_[:, 0] - b.coat.x0) > .125) & (y_[:, 1] > 1.2) & (y_[:, 2] < .2);   # (the shoulders: a raised hand is further forward)
    sk = picked(sk, sk['f'][~hid[sk['f']].any(1)])
    if n == 'friend': sk = thinner(sk, 6700, .3)
    head = [sk]; e = eyes(b); k = len(e['v']); ez = EZ; ex, ey = eyeat(i); head.append(part(b, e['v'], e['f'], EYE, 1, .1, n=e['n'], uv=np.stack([ex + e['uv'][:, 0] * ez, ey + (1 - e['uv'][:, 1]) * ez], 1), rig=allhead(k), D=e['D']))
    e = bound(b, 'teeth/teeth_base/teeth_base.mhclo'); k = len(e['v']); head.append(thinner(part(b, e['v'], e['f'], TEETH, lin('#d9cdb8'), .22, n=e['n'], uv=np.full((k, 2), -1.), rig=allhead(k), D=e['D']), 620)); e = bound(b, 'tongue/tongue01/tongue01.mhclo'); k = len(e['v']); head.append(thinner(part(b, e['v'], e['f'], TEETH, lin('#b0524e'), .3, n=e['n'], uv=np.full((k, 2), -1.), rig=allhead(k), D=e['D']), 260))
    hair = []; W = b.W
    for p, box, budget in ((f'eyebrows/{W["brow"]}/{W["brow"]}.mhclo', (1024 + 256 * i * 0, 512 * 0 + 256 * (2 * i), 512, 256), None), ('eyelashes/eyelashes01/eyelashes01.mhclo', (1024, 1024 + 0, 512, 512), None)) + ((((f'hair/{W["hair"]}/{W["hair"]}.mhclo', (0, 0, 1024, 1024), None),) if W['hair'] else ())):
        e = bound(b, p); k = len(e['v']); m = part(b, e['v'], e['f'], SKIN, 1, .5, n=e['n'], uv=np.stack([e['uv'][:, 0], 1 - e['uv'][:, 1]], 1), rig=allhead(k), D=e['D']); m['name'] = p.split('/')[0]
        if m['name'] == 'eyebrows' and n == 'you': z_ = np.abs(m['v'][:, 2]); m['v'] = m['v'] + np.array([0, 1., 0]) * (.0034 - .0010 * sm(.018, .045, z_) + .0008 * np.exp(-((z_ - .038) / .010) ** 2))[:, None]   # (a brow at ease)
        if m['name'] == 'hair':
            hv, he, tie = haircap(b); near = m['v'][:, 0] - b.tip[0] < .215; side = lambda v: np.where(cKDTree(hv).query(v)[0] < .0025, cKDTree(he).query(v)[0], 0); m['rim'] = np.where(near, side(m['v']), K.FAR); cut = near[m['f']].all(1) & (cKDTree(he).query(m['v'][m['f']].mean(1))[0] < .024); m2 = finer(picked(m, m['f'][cut])); m2['rim'] = side(m2['v']); hair.append(dict(m2, name='hair')); hair.append(wisps(b)); m = dict(picked(m, m['f'][~cut]), name='hair')
        hair.append(m)
    print(n, round(time.time() - t, 1), 's; skin', len(sk['f']), {m['name']: len(m['f']) for m in L}); return b, pic, head, L, hair


# ============================================================ the file ==
FEW = dict(cards={}, friend={'trousers': 120, 'sweater': 200, 'shoes': 120, 'coat.body': 2000, 'coat.sleeve': 1750, 'coat.collar': 420, 'coat.lapel': 560, 'coat.button': 120, 'coat.welt': 20, 'scarf': 1200, 'ends': 1300},
           you={'slim': 100, 'sweater': 300, 'shoes': 120, 'coat.body': 2300, 'coat.sleeve': 1200, 'coat.lapel': 800, 'coat.button': 150, 'coat.welt': 60})
SEE = np.array([[x, y, z] for x in (-.15, .1, .4) for y in (1.3, 1.55, 1.8) for z in (.2, .6, 1.25)]); LATER = np.array([[x, y, z] for x in (-.7, .2, 1.1) for y in (1., 2.) for z in (2.6, 4.)])   # (where a head at the seat can be while yours stands open)
def face():   # the cut face the head fills, a little smaller than it is
    q = json.load(open(os.path.join(HERE, 'you-profile.json'))); P = np.array(q['front'] + q['nape'][::-1], float)[:, :2]; x, y = np.meshgrid(np.arange(-.02, .36, .006), np.arange(1.24, 1.82, .006)); c = np.stack([x.ravel(), y.ravel()], 1); A, B = P, np.roll(P, -1, 0); on = np.zeros(len(c), bool)
    for a, b in zip(A, B): on ^= ((a[1] > c[:, 1]) != (b[1] > c[:, 1])) & (c[:, 0] < (b[0] - a[0]) * (c[:, 1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])
    c = c[on & (cKDTree(P).query(c)[0] > .009) & (np.hypot(c[:, 0] - .162, .92 * (c[:, 1] - 1.542)) < .29)]; k = np.arange(len(c)) * 4; h = .0031
    return np.concatenate([np.stack([c[:, 0] + a * h, c[:, 1] + b * h, 0 * c[:, 0] - .004], 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 1).reshape(-1, 3), np.concatenate([np.stack([k, k + 1, k + 2], 1), np.stack([k, k + 2, k + 3], 1)])


def shown(v, f, more=(), own=True, eyes=SEE):   # (which of these faces a head there sees, from either side, with those beside them; the rest lies behind them or under them)
    R = Rays(([(v, f)] if own else []) + list(more)); w = v[f]; c = w.mean(1); on = np.zeros(len(f), bool)
    for q in [c] + [.8 * w[:, i] + .2 * c for i in range(3)]:
        for e in eyes: d = q - e; l = np.linalg.norm(d, axis=1); on |= R.far(np.repeat(e[None], len(q), 0), d / l[:, None]) > l - .0025
    u, at = np.unique(v.round(5), axis=0, return_inverse=True); g = at.ravel()[f]; p = np.zeros(len(u), bool); p[g[on].ravel()] = True; return p[g].any(1)
def pack(ms, name, arrays, meta, scale, tags=()):   # one mesh: position u16, aN s16 (octahedron), aCol u8 (square-root colour, roughness), aBake u8 (open, sun, 1 - thin), aUv u16, aKind u8, aRig u8, aMa aMb aMc s8 (the four morphs)
    m = joined(ms); v = m['v']; lo, hi = v.min(0), v.max(0); n = unit(m['n']); q = n[:, :2] / np.abs(n).sum(1, keepdims=True); neg = n[:, 2] < 0; q = np.where(neg[:, None], (1 - np.abs(q[:, ::-1])) * np.where(q >= 0, 1, -1), q); u8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8)
    f = m['f'].astype(np.uint32); g = np.zeros_like(f.ravel()); mo.optimize_vertex_cache(g, f.ravel(), len(f) * 3, len(v)); u, first = np.unique(g, return_index=True); order = u[np.argsort(first)]; no = np.zeros(len(v), np.uint32); no[order] = np.arange(len(order)); g = no[g]
    D = np.stack([m['D'][:, k] / scale[k] for k in range(4)], 1).reshape(-1, 12); D = np.clip(np.round(D * 127), -127, 127).astype(np.int8)
    few, fine, parts = np.zeros(0, np.uint32), len(g), []   # (after the fine index a coarse one over the same points, for when your head stands open; what the opening takes away is left out of it)
    for eyes in ([SEE, LATER] if name == 'friend' else [SEE] if name in FEW else []):   # (his, twice: he fades, later on, before a seat further off)
        w = v[f]; k = np.ones(len(f), bool)
        if name != 'friend': k &= ~((w[:, :, 2] > .004) & (np.linalg.norm((w - [.162, 1.542, 0]) * [1, .92, 1], axis=2) < .304) & (np.isin(m['kind'], (SKIN, EYE, TEETH, 6)) | (name == 'cards'))[f]).all(1)
        a = np.flatnonzero(k); k[a[~shown(v, f[a], [face()] if name != 'friend' else [], name != 'cards', eyes)]] = False
        if name != 'cards': low = (np.isin(m['kind'], (SKIN, 6))[f] & (w[:, :, 1] < 1.3)).all(1) & k; a = f[low]; d = np.zeros(max(a.size, 1), np.uint32); hands = d[:mo.simplify(d, a.ravel().astype(np.uint32), v.astype(np.float32), target_index_count=3 * 420, target_error=.1)].reshape(-1, 3); k &= ~low; print('   hands', len(a), len(hands), end=';')
        else: hands = f[:0]
        of = np.repeat(np.arange(len(ms)), [len(q['v']) for q in ms])[f[:, 0]]; L = []
        for i, (pt, tag) in enumerate(zip(ms, tags or [''] * len(ms))):   # (the face, the hat and the scarf stay as fine as they are; what hangs under them goes coarse)
            e = f[k & (of == i)]; t = FEW[name].get(tag, 0) * len(pt['f']) // max(1, sum(len(u['f']) for u, g_ in zip(ms, tags) if g_ == tag))
            if t and len(e) > t: at = np.concatenate([n, np.sqrt(np.clip(m['col'], 0, 1)), m['open'][:, None], np.minimum(m['rim'], .012)[:, None] / .012], 1).astype(np.float32); d = np.zeros(e.size, np.uint32); e = d[:mo.simplify_with_attributes(d, e.ravel().astype(np.uint32), v.astype(np.float32), at, np.array([.12] * 3 + [.1] * 3 + [.06, .05], np.float32), target_index_count=3 * t, target_error=.05, options=0)].reshape(-1, 3)
            L.append(e); print('  ', tag, len(pt['f']), (k & (of == i)).sum(), len(e), end=';')
        k = np.concatenate(L + [hands])
        few = no[k.ravel()]; parts.append([len(g), len(few)]); g = np.concatenate([g, few]); print('   in all', len(few) // 3)
    A = dict(index=g.astype(np.uint16) if len(order) < 65536 else g, position=np.round((v - lo) / (hi - lo) * 65535).astype(np.uint16)[order], aN=np.round(q * 32767).astype(np.int16)[order], aCol=np.concatenate([u8(np.sqrt(np.clip(m['col'], 0, 1))), u8(m['rough'][:, None])], 1)[order], aBake=np.stack([u8(np.clip(m['open'], 0, 1)), u8(m['sun']), u8(1 - m['thin']), u8(np.clip(m['rim'] / K.FAR, 0, 1))], 1)[order],
             aUv=np.clip(np.round(m['uvn'] * 65535), 0, 65535).astype(np.uint16)[order], aKind=np.stack([m['kind'], m['who'], m['kind'] * 0, m['kind'] * 0], 1).astype(np.uint8)[order], aRig=u8(m['rig'])[order], aMa=D[order][:, 0:4], aMb=D[order][:, 4:8], aMc=D[order][:, 8:12])
    for k, a in A.items(): arrays[f'{name}.{k}'] = a.reshape(-1)
    meta[name] = dict(box=[lo.tolist(), (hi - lo).tolist()], tris=len(f), fine=fine, few=parts, points=len(order)); print(name, len(f), 'triangles', len(order), 'points')


def write(name, arrays, images, meta):
    ty = {'uint8': 'u8', 'int8': 's8', 'uint16': 'u16', 'int16': 's16', 'uint32': 'u32', 'float32': 'f32'}; P, off = [], 0; H = dict(meshes={}, arrays={}, images={}, meta=meta)
    def put(b):
        nonlocal off
        o = off; P.append(b); off += len(b); pad = -off % 4; P.append(b'\0' * pad); off += pad; return o
    for k, a in arrays.items(): H['arrays'][k] = [put(a.tobytes()), a.size, ty[a.dtype.name]]
    for k, b in images.items(): H['images'][k] = [put(b), len(b), 'image/webp']; print(k, len(b) // 1024, 'kB')
    j = json.dumps(H, separators=(',', ':')).encode(); raw = b'FUT1' + struct.pack('<I', len(j)) + j + b'\0' * (-(8 + len(j)) % 4) + b''.join(P); z = gzip.compress(raw, 9, mtime=0); open(OUT + name + '.bin', 'wb').write(z); print(name, len(z) // 1024, 'kB zipped')
def webp(a, q, **k): import io; b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', quality=q, method=6, **k); return b.getvalue()


def shrunk(a, n): return np.stack([np.asarray(Image.fromarray(a[..., k].astype(np.float32)).resize((n, n), Image.LANCZOS)) for k in range(a.shape[2])], 2)


def main():
    A = np.zeros((AH, AW, 4), np.float32); A[..., 3] = .5; HA = np.zeros((1536, 1536, 4), np.float32); arrays, meta, cards = {}, dict(morphs=MORPH), []; S = [.03, .016, .012, .02]; got = [person(n, i) for i, n in enumerate(('friend', 'you'))]; floor = (np.array([[-6, 0, -6], [6, 0, -6], [6, 0, 6], [-6, 0, 6.]]), np.array([[0, 2, 1], [0, 3, 2]]))
    for i, (b, pic, head, L, hair) in enumerate(got):
        n = b.n; w, h = pic.shape[1], pic.shape[0]
        if i: A[:h, :w] = pic
        else: q = np.asarray(pic, np.float32)[:h // 2 * 2, :w // 2 * 2]; q = q.reshape(h // 2, 2, w // 2, 2, 4).mean((1, 3)); A[:h // 2, CW + 10:CW + 10 + w // 2] = q
        e = s2l(tex(f'eyes/materials/{b.W["eye"]}.png')[..., :3]); k = e.shape[0] // EZ; e = e[:EZ * k, :EZ * k].reshape(EZ, k, EZ, k, 3).mean((1, 3)); x, y = eyeat(i); e = e * .75 + .25 * e.mean(2, keepdims=True); A[y:y + EZ, x:x + EZ, :3] = np.sqrt(e)
        fine = [m for m in head + L]; count = {} if not i else count; R = Rays([(m['v'], m['f']) for m in fine] + [floor]); out, tags = [], []
        for m in fine:
            nm = m.pop('name', None); to = m.pop('tris', None)
            if to and nm != 'coat.button':   # a coat: lit while it is still fine; what lies wholly under something is left out
                m['open'], m['sun'] = light(R, m['v'], m['n'], 48, 12); g = m['f']; shut = m['open'] < .006; m['open'], m['sun'] = calmed(m, ('open', 'sun'), 4); m = picked(m, g[~shut[g].all(1)]); m = thinner(m, to, .25)
            else:
                if nm and nm != 'ends' and not to: m = thinner(m, BUDGET[n][nm], .15)
                m['open'], m['sun'] = light(R, m['v'], m['n'])
            count[f"{n}.{nm or 'k' + str(int(m['kind'][0]))}"] = count.get(f"{n}.{nm or 'k' + str(int(m['kind'][0]))}", 0) + len(m['f'])
            m['who'] = np.full(len(m['v']), i); k = m['kind'][0]; uv = m['uv']
            if k in (SKIN, EYE): bare = uv[:, 0] < 0; m['uvn'] = np.where(bare[:, None], 0, uv / np.array([AW, AH])); m['kind'] = np.where(bare, 6, m['kind'])
            elif k in (KNIT, ENDS): m['uvn'] = uv / 512 + .5
            elif k in (CLOTH, MASK): m['uvn'] = uv / 2.2 + .5
            else: m['uvn'] = uv * 0
            out.append(m); tags.append(nm or '')
        if n == 'friend': k = mask(b, head); k.pop('name', None); k['open'], k['sun'] = light(R, k['v'], k['n']); k['who'] = np.full(len(k['v']), 0); k['uvn'] = k['uv'] / 2.2 + .5; pack([k], 'mask', arrays, meta, S)
        pack(out, n, arrays, meta, S, tags); B = Rays([(m['v'], m['f']) for m in head + L])
        for m in hair:
            nm = m.pop('name'); c = b.X[b.g][HEADW[b.g] > .95].mean(0)
            if nm == 'wisps': m['uvn'] = m['uv']; m['open'], m['sun'] = light(B, m['v'], m['n'], off=.004); m['kind'] = np.full(len(m['v']), 4); m['who'] = np.full(len(m['v']), i); cards.append(m); continue
            im = tex({'eyebrows': f'eyebrows/{b.W["brow"]}/{b.W["brow"]}.png', 'eyelashes': 'eyelashes/eyelashes01/eyelashes01.png', 'hair': f'hair/{b.W["hair"]}/{b.W["hair"]}_diffuse.png'}[nm]); c = b.X[b.g][HEADW[b.g] > .95].mean(0)
            box, size = {'eyebrows': ((1024, 256 * i, 512, 256), (512, 512)), 'eyelashes': ((1024, 512, 512, 512), (512, 512)), 'hair': ((0, 0, 1024, 1536), (1024, 1536))}[nm]; q = np.asarray(Image.fromarray((im * 255).astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32) / 255; uv = m['uv']
            if nm == 'eyebrows': q = q[108:108 + 256 if False else 364]; uv = np.stack([uv[:, 0], (uv[:, 1] * 512 - 108) / 256], 1)
            q[..., :3] = np.sqrt(s2l(q[..., :3])); HA[box[1]:box[1] + box[3], box[0]:box[0] + box[2]] = q; m['uvn'] = (np.array(box[:2]) + uv * np.array(box[2:])) / 1536
            on = unit(m['v'] - c); m['n'] = unit(m['n'] * np.sign((m['n'] * on).sum(1, keepdims=True) + 1e-9) + .6 * on); m['open'], m['sun'] = light(B, m['v'], m['n'], off=.004); m['kind'] = np.full(len(m['v']), dict(eyebrows=1, eyelashes=2, hair=3)[nm]); m['who'] = np.full(len(m['v']), i); cards.append(m)
        meta[n + '.rig'] = dict(neck=b.put(b.J[None])[0].tolist(), elbow=b.put(b.X0(b, 'lowerarm01.L'))[0].tolist() if hasattr(b, 'X0') else (b.X[RIG['head'][IX['lowerarm01.L']]].mean(0)).tolist(), wrist=b.X[RIG['head'][IX['wrist.L']]].mean(0).tolist(), lips=(b.X[BASE['f'][np.isin(BASE['g'], ['helper-upper-teeth', 'helper-lower-teeth'])].ravel()].mean(0)).tolist(), tip=b.tip.tolist(), forward=b.Y.apply([0, 0, 1]).tolist(), left=b.Y.apply([1, 0, 0]).tolist())
    print(count); meta['feet'] = [q for b, *_ in got for q in b.feet]; pack(cards, 'cards', arrays, meta, S); meta['morph'] = S; q = json.load(open(os.path.join(HERE, 'you-profile.json'))); meta['profile'] = [[round(float(c), 4) for c in p] for p in q['front'][::2] + q['nape'][::-1][::2]]; write('halltwo', arrays, dict(skin=webp(A, 72, exact=False, alpha_quality=35), hair=webp(shrunk(HA, 1024), 72, exact=False, alpha_quality=66)), meta)


if __name__ == '__main__': t = time.time(); main(); print(round(time.time() - t), 's')
