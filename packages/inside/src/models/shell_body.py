# The two figures of "Inside us" as bodies: MakeHuman's CC0 base mesh and morphs (github.com/makehumancommunity/makehuman, data/, CC0 1.0), mixed by our own
# numbers, stood in a quiet contrapposto by its own skeleton. Offline only; HALL_SRC: the folder with makehuman-master/ (packages/infection/src/models/hall_mh.py reads it).
# Metres; a figure faces +z, its left is +x, its soles stand on y = 0.
import os, sys, functools, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../infection/src/models'))
import hall_mh as M
from scipy.spatial.transform import Rotation as Ro
nz = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

YOU = {'nose/nose-hump-incr': .25, 'nose/nose-scale-vert-incr': .12, 'chin/chin-prominent-decr': .15, 'mouth/mouth-lowerlip-volume-incr': .15, 'cheek/*-cheek-volume-incr': .75, 'head/head-fat-incr': .25, 'chin/chin-bones-decr': .35, 'head/head-oval': .3, 'forehead/forehead-nubian-incr': .15, 'eyes/*-eye-bag-incr': .15, 'mouth/mouth-trans-down': .45, 'chin/chin-height-incr': .25, 'mouth/mouth-angles-up': .3}
# who they are. skin: which of the atlas's two bodies; body: the MakeHuman mixture that comes nearest to it; up, fore, hand, ankle, hipz, midx: how the atlas's body stands (metres, read off its
# slices); set: the trunk's own scale (never over 5 % closer) and place in the figure; head: the face's mixture (hers is "you" of the flu story, so its section fits), nudge: MakeHuman's own shapes
# laid on after the wrap, where there is room over the organs
WHO = dict(
    w=dict(skin='f', tall=1.658, body=dict(sex=0, age=38, muscle=.55, weight=.80, height=.5, prop=.5, kin=[.05, .1, .85]), limb=dict(sex=0, age=36, muscle=.52, weight=.66, height=.5, prop=.6, kin=[.05, .1, .85]), slim=[(.52, .66, .05, 1, .030), (.60, .66, .05, 0, .014), (.76, .84, .05, -1, .022)], head_at=[0, .012, -.022], up=[.125, -.30, .04], fore=[.10, -.19, .045], hand=[.03, -.075, .02], ankle=(.128, -.085, 8), hipz=-.075, midx=-.006,
           scale=[.97, 1, .95], shift=[0, 0, .067], head=dict(who=dict(sex=.12, age=31, muscle=.5, weight=.47, kin=[.08, .3, .62], more=YOU), tall=1.670, mood={}), nudge={}),
    m=dict(skin='m', tall=1.824, body=dict(sex=1, age=34, muscle=.72, weight=.60, height=.5, prop=.5, kin=[.05, .1, .85]), limb=dict(sex=1, age=34, muscle=.66, weight=.60, height=.5, prop=.6, kin=[.05, .1, .85]), slim=[(.52, .68, .05, 0, .012), (.76, .85, .05, -1, .022)], head_at=[0, .010, -.024], up=[.115, -.29, .02], fore=[.105, -.20, .04], hand=[.05, -.07, .03], ankle=(.195, -.09, 14), hipz=0., midx=.002,
           scale=[1, 1, 1], shift=[0, 0, -.006], head=dict(who=dict(sex=1, age=32, muscle=.6, weight=.5, kin=[.12, .16, .72], more={'nose/nose-scale-horiz-decr': .35, 'nose/nose-point-width-decr': .3, 'nose/nose-hump-incr': .1, 'nose/nose-volume-decr': .15, 'nose/nose-point-up': .2, 'mouth/mouth-angles-up': .35, 'chin/chin-prominent-incr': .3, 'chin/chin-height-incr': .2, 'head/head-oval': .55, 'head/head-back-scale-depth-incr': .2, 'mouth/mouth-scale-horiz-decr': .25, 'mouth/mouth-upperlip-height-incr': .25, 'eyes/*-eye-bag-decr': .6, 'eyes/*-eye-push1-in': .3, 'cheek/*-cheek-inner-incr': .25}), tall=1.80, mood={}), nudge={}))


@functools.lru_cache(None)
def cage():   # the body's own faces (no helpers), and each point's number among them
    b = M.base(); k = b['g'] == 'body'; f = b['f'][k]; ft = b['ft'][k]; return f, ft


def turned(v, turns, glob=None, p=None, w=None):
    """v moved by the skeleton: turns {bone: axis-angle in degrees, in the rest pose's axes}, each about its bone's head, children with it; glob {bone: the whole turn it ends with}, a Rotation or
    f(where its head has come to, its parent's turn). p, w: other points than v's own, with their weights. Dual quaternions, so a joint keeps its girth."""
    R = M.rig(); H = np.array([v[i].mean(0) for i in R['head']]); Q, T = [], []; glob = glob or {}
    for i, nm in enumerate(R['names']):
        u = R['parent'][i]; q0, t0 = (Q[u], T[u]) if u >= 0 else (Ro.identity(), np.zeros(3)); r = Ro.from_rotvec(np.radians(turns[nm])) if nm in turns else Ro.identity(); g = q0 * r; at = q0.apply(H[i]) + t0
        if nm in glob: g = glob[nm](at, q0) if callable(glob[nm]) else glob[nm]
        Q.append(g); T.append(at - g.apply(H[i]))
    A = np.array([q.as_quat() for q in Q]); t = np.array(T)
    for i, u in enumerate(R['parent']):   # (each in the same half as its parent, or two that are mixed cancel out)
        if u >= 0 and A[i] @ A[u] < 0: A[i] *= -1
    x, y, z, w_ = A.T; tx, ty, tz = t.T
    B = .5 * np.stack([tx * w_ + ty * z - tz * y, -tx * z + ty * w_ + tz * x, tx * y - ty * x + tz * w_, -tx * x - ty * y - tz * z], 1)
    W = R['w'] if w is None else w; v = v if p is None else p; a = W @ A; b = W @ B; l = np.linalg.norm(a, axis=1, keepdims=True); a /= l; b /= l
    u, s = a[:, :3], a[:, 3:]; p = v + 2 * np.cross(u, np.cross(u, v) + s * v); d, e = b[:, :3], b[:, 3:]
    return p + 2 * (s * d - e * u + np.cross(u, d)), {n: (Q[i], T[i], Q[i].apply(H[i]) + T[i]) for n, i in R['ix'].items()}


def frame(d, pole):   # a turn's matrix whose y goes along d and whose z leans to the pole
    y = nz(np.asarray(d, float)); x = nz(np.cross(y, pole)); return np.stack([x, y, np.cross(x, y)], 1)
def onto(d0, p0, d1, p1): return Ro.from_matrix(frame(d1, p1) @ frame(d0, p0).T)


# a joint's place on a body: the middle of its small cube among the helpers
def joint(v, n): b = M.base(); return v[np.unique(b['f'][b['g'] == 'joint-' + n])].mean(0)
def bone(v, n, end='head'): R = M.rig(); return v[R[end][R['ix'][n]]].mean(0)


def stand(v, P, p=None, w=None):
    """v (metres, arms out as MakeHuman has them) standing: P: hip (x, y, z the pelvis goes), roll (the free hip falls, degrees), foot {side: (x, z, turn out)}, spine, neck, arm {side: ..}."""
    g = {'L': 1, 'R': -1}; T, G = {}, {}; R = M.rig(); b = lambda n, e='head': bone(v, n, e)
    T['root'] = [P.get('tip', 0), P.get('turn', 0), P['roll']]
    for n, q in P['spine'].items(): T[n] = q
    for n, q in P.get('neck', {}).items(): T[n] = q
    rootQ = Ro.from_rotvec(np.radians(T['root'])); H0 = b('spine05'); hipAt = lambda s: rootQ.apply(b('upperleg01.' + s) - H0) + H0 + P['hip']
    # legs: thigh and shin reach the ankle's place, the knee looks where the foot does
    for s, k in g.items():
        hip, kn, an = b('upperleg01.' + s), b('lowerleg01.' + s), b('foot.' + s); fx, fz, out = P['foot'][s]; F = Ro.from_rotvec([0, np.radians(out * k), 0]) ; toe = b('foot.' + s, 'tail') - an; own = np.arctan2(toe[0], toe[2]); F0 = Ro.from_rotvec([0, np.radians(out * k) - own, 0])
        h = hipAt(s); a = np.array([fx, an[1] + P.get('lift', {}).get(s, 0), fz]); L1, L2 = np.linalg.norm(kn - hip), np.linalg.norm(an - kn); d = a - h; D = min(np.linalg.norm(d), .9995 * (L1 + L2)); d = nz(d); pole = np.array([np.sin(np.radians(out * k * P.get('knee', .8))), 0, np.cos(np.radians(out * k * P.get('knee', .8)))]); pole = nz(pole - d * (pole @ d))
        c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D); k1 = h + d * L1 * c + pole * L1 * np.sqrt(max(0, 1 - c * c)); rest = np.array([np.sin(own), 0, np.cos(own)]) * 1.; r1 = nz(np.cross(kn - hip, an - kn)); 
        G['upperleg01.' + s] = onto(kn - hip, rest, k1 - h, pole); G['lowerleg01.' + s] = onto(an - kn, rest, a - k1, pole); G['foot.' + s] = F0
    # arms: the way of the upper arm and of the forearm, then the hand: its fingers' way and where its palm looks
    for s, k in g.items():
        A = P['arm'][s]; m = np.array([k, 1, 1]); sh, el, wr = b('upperarm01.' + s), b('lowerarm01.' + s), b('wrist.' + s); f3, f2, f5 = b('finger3-1.' + s), b('finger2-1.' + s), b('finger5-1.' + s); palm = nz(np.cross(f2 - wr, f5 - wr)) * k
        T['clavicle.' + s] = np.array(A.get('clav', [0, 0, -4])) * [1, k, k]; hinge = nz(np.cross(el - sh, wr - el)); u1, u2 = nz(np.array(A['up']) * m), nz(np.array(A['fore']) * m); h1 = nz(np.cross(u1, u2))
        q1 = Ro.from_matrix(np.stack([nz(el - sh), hinge, np.cross(nz(el - sh), hinge)], 1)); q2 = Ro.from_matrix(np.stack([u1, h1, np.cross(u1, h1)], 1)); G1 = q2 * q1.inv()
        e0 = nz(wr - el); q3 = Ro.from_matrix(np.stack([e0, hinge, np.cross(e0, hinge)], 1)); q4 = Ro.from_matrix(np.stack([u2, h1, np.cross(u2, h1)], 1)); G2 = q4 * q3.inv(); GH = onto(f3 - wr, palm, np.array(A['hand']) * m, np.array(A['palm']) * m)
        share = lambda q, t: Ro.from_rotvec((q).as_rotvec() * t)
        G['shoulder01.' + s] = (lambda at, q0, G1=G1: share(G1 * q0.inv(), .30) * q0); G['upperarm01.' + s] = (lambda at, q0, G1=G1: share(G1 * q0.inv(), .75) * q0); G['upperarm02.' + s] = G1
        tw = GH * G2.inv(); r = tw.as_rotvec(); ax = u2; t1 = r @ ax   # (the turn of the hand against the elbow, along the forearm: the bones share it)
        G['lowerarm01.' + s] = Ro.from_rotvec(ax * t1 * .25) * G2; G['lowerarm02.' + s] = Ro.from_rotvec(ax * t1 * .68) * G2; G['wrist.' + s] = GH
        across = nz(f5 - f2) * k
        for i in range(1, 6):
            for j in range(1, 4):
                c = A['curl'][i - 1] * (1, 1.25, .8)[j - 1]; 
                if i > 1: T[f'finger{i}-{j}.{s}'] = across * c + (palm * A.get('spread', 0) * (i - 3) * k if j == 1 else 0)
                elif j == 1: t = nz(b(f'finger1-3.{s}') - b(f'finger1-1.{s}')); T[f'finger1-1.{s}'] = nz(np.cross(t, nz(f2 - wr))) * A.get('thumb', 0) + nz(np.cross(t, palm)) * A.get('in', 0)
    G['root'] = rootQ
    o, J = turned(v, T, G, p, w); H = np.asarray(P['hip'], float); return o + H, {n: (q, t + H, p + H) for n, (q, t, p) in J.items()}


# ============================================================ laid onto the atlas's skin ==
from scipy.sparse import coo_matrix, diags, identity
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
def normals(v, f):
    n = np.zeros_like(v); c = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): n += np.stack([np.bincount(f[:, k], c[:, j], len(v)) for j in range(3)], 1)
    return nz(n)
def edges(f): e = np.concatenate([f[:, [i, (i + 1) % f.shape[1]]] for i in range(f.shape[1])]); e = np.unique(np.sort(e, 1), axis=0); return e[e[:, 0] != e[:, 1]]
def laplace(f, n): e = edges(f); A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); d = np.asarray(A.sum(1)).ravel(); return identity(n) - diags(1 / np.maximum(d, 1)) @ A
def wrap(v, f, tv, tf, w, stiff=(400, 120, 40, 15), hold=1e-3, tris=None):
    """v drawn onto the target surface (tv, tf) where w is over nought, by a field of moves that stays smooth (its bending is what stiff weighs); where w is nought it only follows its neighbours."""
    tris = M.tris(f) if tris is None else tris; n = len(v); L = laplace(f, n); BB = (L.T @ L).tocsc(); tn = normals(tv, tf); tree = cKDTree(tv); d = np.zeros_like(v)
    for s in stiff:
        x = v + d; nn = normals(x, tris); D, i = tree.query(x, k=6); ok = (tn[i] * nn[:, None]).sum(2) > .35; D = np.where(ok, D, 9.); j = D.argmin(1); q = i[np.arange(n), j]; good = (D[np.arange(n), j] < .12) * w
        to = x + tn[q] * ((tv[q] - x) * tn[q]).sum(1, keepdims=True) * .85 + (tv[q] - x) * .15   # (along the target's normal mostly: a point may slide)
        W = diags(good + hold * (w <= 0) + 1e-5); d = splu((W + s * BB).tocsc()).solve(W @ (to - v) * (good[:, None] > 0))
    return v + d, good


# ============================================================ a body, from the atlas's to the figure's ==
@functools.lru_cache(None)
def share(*q): R = M.rig(); return R['w'][:, [i for n, i in R['ix'].items() if any(x in n for x in q)]].sum(1)
HANDS, FEET, HEAD = ('wrist', 'finger', 'metacarpal'), ('foot', 'toe'), ('head', 'jaw', 'neck03', 'special', 'oris', 'levator', 'oculi', 'orbic', 'tempor', 'risor', 'tongue', 'eye')
def grown(w, tall): f, _ = cage(); v = M.morph(w); u = v[np.unique(f)]; s = tall / np.ptp(u[:, 1]); v = v * s; v[:, 1] -= u[:, 1].min() * s; return v
def atlas(s):   # the organs' meshes, {name: (points, triangles)}, metres
    import json; D = os.environ.get('HRA', '') + '/'; H = json.load(open(D + s + '2.json')); b = open(D + s + '2.bin', 'rb').read(); return {h['name']: (np.frombuffer(b, np.float32, h['v'] * 3, h['off']).reshape(-1, 3).astype(float), np.frombuffer(b, np.uint32, h['t'] * 3, h['off'] + h['v'] * 12).reshape(-1, 3)) for h in H}
def poisson(v, ref, f, hold):   # the points that are not held take ref's own way of bending between those that are
    n = len(v); L = laplace(f, n); BB = (L.T @ L).tocsc(); fr = np.where(~hold)[0]; hd = np.where(hold)[0]; d = v - ref; o = d.copy(); A = BB[fr][:, fr] + 1e-9 * identity(len(fr)); o[fr] = splu(A.tocsc()).solve(-(BB[fr][:, hd] @ d[hd])); return ref + o
def spare(k, x, f):   # how far the skin may go in at each point: never nearer to an organ than 17 mm, to spine and ribs than 11, and only as far as it is wished: belly and waist, upper back
    a = WHO[k]; o = atlas(a['skin']); T = M.tris(f); N = normals(x, T); h = a['tall']; at = np.array([a['midx'], sole(k), 0]); d = np.full(len(x), 9.)
    for n, (p, q) in o.items():
        if n in ('skin', 'eyes', 'brain', 'cord', 'nodes', 'bones', 'mouth'): continue
        t, i = cKDTree(p - at).query(x); d = np.minimum(d, t - (.011 if n == 'spine' else .017))
    y, z = x[:, 1] / h, N[:, 2]; arms = share('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); m = np.zeros(len(x))
    for y0, y1, soft, way, deep in a['slim']: m = np.maximum(m, sm(y0 - soft, y0, y) * (1 - sm(y1, y1 + soft, y)) * (sm(-.2, .5, z) if way > 0 else sm(-.2, .5, -z) if way < 0 else 1) * deep)
    c = np.zeros(len(x), bool); c[np.unique(f)] = 1; m[~c] = 0; m *= 1 - sm(.1, .4, arms); lim = np.minimum(np.maximum(d, 0), m); L = laplace(f, len(x)); g = lim.copy()
    for i in range(60): g = np.minimum(lim, g - .6 * (L @ g)) if i < 45 else g - .5 * (L @ g)
    return g[:, None] * N
@functools.lru_cache(None)
def like_atlas(k):   # MakeHuman's mesh with the atlas's skin for its trunk, as the atlas's body stands (x from its middle, y from its soles, z the atlas's); limbs of its own
    a = WHO[k]; z = np.load(os.path.join(os.environ['SHELL_TMP'], f"skin-{a['skin']}.npz")); tv = z['v']; tv = tv - [a['midx'], tv[:, 1].min(), 0]; f, _ = cage(); arm = dict(up=a['up'], fore=a['fore'], hand=a['hand'], palm=[.25, 0, 1], curl=[0, 3, 3, 3, 3], clav=[0, 0, 0]); X, Y, o = a['ankle']
    def posed(mix): v = grown(mix, np.ptp(tv[:, 1])); v[:, 2] += a['hipz'] - bone(v, 'upperleg01.L')[2]; return stand(v, dict(hip=[0, -.004, 0], roll=0, spine={}, foot={'L': (X, Y, o), 'R': (-X, Y, o)}, arm={'L': arm, 'R': arm}))[0]
    v = posed(a['body']); lv = posed(a['limb']); w = np.clip(1 - 3 * share(*HANDS), 0, 1) * np.clip(1 - 3 * share(*FEET), 0, 1) * np.clip(1 - 2.5 * share(*HEAD), 0, 1); w[np.linalg.norm((v - [0, .485 * a['tall'], v[:, 2].mean()]) * [1, 1, .3], axis=1) < .075] = 0
    c = np.zeros(len(v), bool); c[np.unique(f)] = 1; w[~c] = 0; x = wrap(v, f, tv, z['f'], w, (3000, 600, 150, 60))[0]; x += spare(k, x, f) * -1
    for s, lo, hi in [(s, q, r) for s in ('.L', '.R') for q, r in ((('upperarm02' + s, 'lowerarm', 'wrist', 'finger', 'metacarpal'), ('upperarm01', 'shoulder01')), (('upperleg02' + s, 'lowerleg', 'foot', 'toe'), ('upperleg01',)))]:   # each limb its own from the middle of its upper half on
        g = 1 if s == '.L' else -1; one = (v[:, 0] * g > 0) & c; far = share(*[q if q.endswith(s) else q for q in lo]) * one; near = share(*[q + s for q in hi]); ring = one & (abs(far - .5) < .3); mv = (x - lv)[ring].mean(0); hold = ~((far > .02) & (far < .97) & one) ; y = np.where((far >= .97)[:, None], lv + mv, x); x = np.where(one[:, None], poisson(y, lv, f, hold), x)
    return x


# the quiet shift of weight that a standing body has: the pelvis and the shoulders lean against each other a little, and the trunk follows in one soft bend. The organs take the same bend (fit.json), so
# it is kept to two numbers for each height: x += X(y), y += x R(y). [share of the height, X in mm, R in degrees]
BEND = dict(w=[(0, -28, -3.6), (.50, -28, -3.6), (.58, -23, -2.1), (.66, -13, .3), (.75, -7, 2.3), (.83, -7, 2.6), (.88, -8, 1.2), (1.02, -9, 0)], m=[(0, 26, 3.0), (.51, 26, 3.0), (.59, 21, 1.7), (.67, 11, -.3), (.76, 6, -1.9), (.84, 6, -2.1), (.89, 6, -.9), (1.02, 7, 0)])
STEP = .05
@functools.lru_cache(None)
def bend(k):   # as tables, a value every 5 cm of height
    from scipy.interpolate import PchipInterpolator as P
    q = np.array(BEND[k], float); y = np.arange(0, 41) * STEP; h = WHO[k]['tall']; c = np.clip(y / h, 0, 1.02); return np.round(P(q[:, 0], q[:, 1])(c) / 1000, 5), np.round(np.tan(np.radians(P(q[:, 0], q[:, 2])(c))), 5)
def bent(k, p): X, R = bend(k); y = np.arange(0, 41) * STEP; p = np.array(p, float); a, b = np.interp(p[..., 1], y, X), np.interp(p[..., 1], y, R); return np.stack([p[..., 0] + a, p[..., 1] + p[..., 0] * b, p[..., 2]], -1)
def sole(k): return dict(w=-.79314, m=-.91297)[k]   # (the soles' height in the atlas)
def placed(k, p, raw=True):
    """A place of the atlas (metres) in the figure (fit.json's rule); raw False: one whose x and y already go from its middle and its soles."""
    a = WHO[k]; p = np.asarray(p, float) - ([a['midx'], sole(k), 0] if raw else 0); return bent(k, p * a['scale'] + a['shift'])


ARM = dict(up=[.21, -1, -.03], fore=[.13, -1, .21], hand=[.07, -1, .20], palm=[1, .03, -.22], curl=[0, 1, 3, 6, 8], clav=[0, 0, -5], thumb=15, spread=-2.5)
POSE = dict(
    w=dict(hip=[0, 0, 0], roll=0, spine={}, neck={'neck02': [1, 3, 1.6], 'head': [5, 6, 2.2]}, foot={'R': (-.060, -.034, 10), 'L': (.122, .052, 28)}, arm={'R': dict(ARM), 'L': dict(ARM, up=[.23, -1, -.04], fore=[.08, -1, .36], hand=[.0, -1, .34], palm=[1, .10, -.10], curl=[0, -3, 0, 2, 4])}),
    m=dict(hip=[0, 0, 0], roll=0, spine={}, neck={'neck02': [1, 4, -1.4], 'head': [3, 8, -2.0]}, foot={'L': (.074, -.046, 12), 'R': (-.150, .046, 27)}, arm={'L': dict(ARM, up=[.20, -1, -.02], fore=[.10, -1, .16], hand=[.05, -1, .14], palm=[1, .03, -.10], clav=[0, 0, -2]), 'R': dict(ARM, up=[.23, -1, -.09], fore=[.15, -1, .24], hand=[.08, -1, .30], curl=[0, 4, 7, 10, 12], clav=[0, 0, -2])}))
def quiet(k):   # the head: its own mixture, eyes closed, the mouth at rest
    h = WHO[k]['head']; v = grown(h['who'], h['tall']); s = h['tall'] / np.ptp(M.morph(h['who'])[np.unique(cage()[0])][:, 1])
    for n, q in {'eye-left-closure': 1., 'eye-right-closure': 1., **h.get('mood', {})}.items(): v = v + q * M.unit(h['who'], n) * s
    return v
@functools.lru_cache(None)
def rest(k):   # the body in the atlas's stand, in the figure's measure, bent; its own head joined on
    a = WHO[k]; R = M.rig(); x = like_atlas(k); H = quiet(k); f, _ = cage(); x = x * a['scale'] + a['shift']; c = np.zeros(len(x), bool); c[np.unique(f)] = 1; sk = (share('head') > .9) & c; b0 = lambda v: v[sk].mean(0)
    H = H + (b0(x) - b0(H)) + a.get('head_at', [0, 0, 0]); hd = share('neck02', 'neck03', *HEAD[:2], *HEAD[3:]) ; jaw = share('head', *HEAD[1:2], *HEAD[3:]); y0, y1 = (bone(H, n)[1] for n in ('neck01', 'head'))
    head = jaw > .55; trunk = share('neck01', 'neck02', 'neck03', *HEAD) < .12; y = poisson(np.where(head[:, None], H, x), H, f, (head | trunk) & c | ~c); J = np.zeros(len(x), bool)
    y[~c] = x[~c]
    for q in ('neck01', 'neck02', 'neck03', 'head', 'jaw', 'eye.L', 'eye.R'):   # (the head's own joints go with it, the neck's between)
        for e in ('head', 'tail'):
            i = R[e][R['ix'][q]]; w = {'neck01': .35, 'neck02': .7}.get(q, 1) if e == 'head' else {'neck01': .7}.get(q, 1); y[i] = x[i] * (1 - w) + H[i] * w
    return bent(k, y)
def figure(k, pose=None):   # both soles flat on the plinth
    v = rest(k); P = pose or POSE[k]; f = np.unique(cage()[0]); lift = {s: 0. for s in 'LR'}
    for i in range(3):
        o, J = stand(v, dict(P, lift=lift)); 
        for s in 'LR': lift[s] -= o[f][share('foot.' + s, 'toe')[f] * ((o[f][:, 0] > (J['foot.L'][2][0] + J['foot.R'][2][0]) / 2) == (s == 'L')) > .5][:, 1].min()
    return o, J
