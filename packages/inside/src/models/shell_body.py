# The two figures of "Inside us" as bodies: MakeHuman's CC0 base mesh and morphs (github.com/makehumancommunity/makehuman, data/, CC0 1.0), mixed by our own
# numbers, stood in a quiet contrapposto by its own skeleton. Offline only; HALL_SRC: the folder with makehuman-master/ (packages/infection/src/models/hall_mh.py reads it).
# Metres; a figure faces +z, its left is +x, its soles stand on y = 0.
import os, sys, functools, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../infection/src/models'))
import hall_mh as M
from scipy.spatial.transform import Rotation as Ro
nz = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

YOU = {'nose/nose-hump-incr': .25, 'nose/nose-scale-vert-incr': .12, 'chin/chin-prominent-decr': .15, 'mouth/mouth-lowerlip-volume-incr': .15, 'cheek/*-cheek-volume-incr': .45, 'head/head-fat-incr': .08, 'chin/chin-bones-decr': .35, 'head/head-oval': .5, 'forehead/forehead-nubian-incr': .15, 'eyes/*-eye-bag-incr': .15, 'mouth/mouth-trans-down': .45, 'chin/chin-height-incr': .25, 'mouth/mouth-angles-up': .3, 'mouth/mouth-scale-horiz-incr': .30}
# who they are. skin: which of the atlas's two bodies the organs are of; body: the MakeHuman mixture; hipz: where the hip joints stand; midx, set: the atlas's own middle, its scale (never over 5 % closer) and its
# place in the figure; cover: how much skin and flesh there is at least over organs, ribs and spine (metres); head: the face's mixture (hers is "you" of the flu story, so its section fits)
WHO = dict(
    w=dict(skin='f', tall=1.658, body=dict(sex=0, age=38, muscle=.56, weight=.70, height=.5, prop=.55, kin=[.05, .1, .85], more={'measure/measure-shoulder-dist-decr': .35, 'armslegs/*-upperarm-shoulder-muscle-decr': .3, 'stomach/stomach-navel-in': .3, 'armslegs/*-foot-scale-decr': .45, 'armslegs/*-hand-fingers-distance-decr': .6, 'armslegs/*-hand-fingers-length-incr': .35, 'armslegs/*-hand-fingers-diameter-decr': .3}), hipz=-.015, midx=-.006,
           scale=[.97, 1, .95], shift=[0, 0, .094], cover=(.013, .009, .007), head_at=[0, .014, -.010], head=dict(size=1., who=dict(sex=.12, age=31, muscle=.5, weight=.47, kin=[.08, .3, .62], more=YOU), tall=1.670, mood={})),
    m=dict(skin='m', tall=1.824, body=dict(sex=1, age=38, muscle=.74, weight=.62, height=.5, prop=.62, kin=[.05, .1, .85], more={'measure/measure-shoulder-dist-incr': .10, 'armslegs/*-upperarm-shoulder-muscle-decr': .15, 'measure/measure-neck-circ-incr': .45, 'torso/torso-muscle-pectoral-incr': .12, 'torso/torso-vshape-incr': .25, 'hip/hip-scale-horiz-decr': .30, 'armslegs/*-hand-scale-incr': .22, 'armslegs/*-lowerarm-muscle-incr': .25, 'armslegs/*-hand-fingers-distance-decr': .6, 'armslegs/*-hand-fingers-length-incr': .15}), hipz=-.015, midx=.002,
           scale=[1, 1, .95], shift=[0, 0, .020], cover=(.013, .009, .007), head_at=[0, .006, -.006], head=dict(size=1.035, who=dict(sex=1, age=36, muscle=.7, weight=.5, kin=[.12, .16, .72], more={'forehead/forehead-trans-backward': .25, 'eyebrows/eyebrows-trans-forward': .24, 'eyebrows/eyebrows-trans-down': .15, 'eyes/*-eye-push1-in': .35, 'eyes/*-eye-bag-decr': .4, 'nose/nose-scale-vert-incr': .22, 'nose/nose-scale-horiz-incr': .16, 'nose/nose-hump-incr': .28, 'nose/nose-width1-incr': .25, 'nose/nose-point-down': .12, 'mouth/mouth-scale-horiz-incr': .28, 'mouth/mouth-lowerlip-volume-incr': .15, 'mouth/mouth-angles-up': .25, 'chin/chin-bones-incr': .42, 'chin/chin-width-incr': .20, 'chin/chin-prominent-incr': .30, 'chin/chin-height-incr': .18, 'head/head-square': .12, 'head/head-oval': .2, 'head/head-back-scale-depth-incr': .2, 'cheek/*-cheek-volume-decr': .15, 'cheek/*-cheek-bones-incr': .25}), tall=1.80, mood={})))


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
RIBS = dict(w=[.9200, .8310, .7488, .1054, .0016, 1.2253, .0121], m=[.9715, .8561, .9089, .0507, .0015, 1.3543, .0135])   # BodyParts3D's cage in the straight figure (scale, lean, shift): laid round lungs, heart, liver and spleen
def straight(k, p, raw=True): a = WHO[k]; return (np.asarray(p, float) - ([a['midx'], sole(k), 0] if raw else 0)) * a['scale'] + a['shift']   # a place of the atlas in the figure before it bends
def cage3(k, p): sx, sy, sz, sh, tx, ty, tz = RIBS[k]; q = (np.asarray(p, float) - [0, .45, 0]) * [sx, sy, sz]; return q + np.stack([0 * q[..., 0] + tx, 0 * q[..., 0] + ty, sh * q[..., 1] + tz], -1)
def bones3():   # the rib cage of packages/future/data/body.bin, its own units
    import gzip, struct, json
    d = gzip.decompress(open(os.path.join(HERE, '../../../future/data/body.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; TY = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32, 'f32': np.float32}; m = h['meshes']['ribs'][0]; at = lambda q, w: np.frombuffer(d, TY[q[2]], q[1], base + q[0]).reshape(-1, w)
    P = at(m['arrays']['position'], 3).astype(float); lo, size = np.array(m['box'][0]), np.array(m['box'][1]); v = lo + P / 65535 * size; K = at(m['arrays']['aKind'], len(at(m['arrays']['aKind'], 1)) // len(v))[:, 0]; return v[K == 3]
@functools.lru_cache(None)
def room(k, cell=.004):   # what the skin has to go round: a field of how far outside its least cover a place lies (metres, under 0: too near), in the straight figure
    from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as g
    a = WHO[k]; o = atlas(a['skin']); lo = np.array([-.26, .74 if k == 'w' else .82, -.22]); hi = np.array([.26, 1.46 if k == 'w' else 1.62, .30]); n = np.ceil((hi - lo) / cell).astype(int); out = np.full(n, 9.)
    def field(q, close, cover):
        i = np.floor((q - lo) / cell).astype(int); i = i[((i >= 0) & (i < n)).all(1)]; m = np.zeros(n, bool); m[tuple(i.T)] = 1
        if close: m = edt(edt(~m) * cell < close) * cell > close - cell
        return (edt(~m) - edt(m)) * cell - cover
    mid = lambda p, f: np.concatenate([p, p[f].mean(1)]); og = np.concatenate([mid(*o[q]) for q in ('heart', 'lungs', 'liver', 'spleen', 'kidneys', 'pancreas', 'gut', 'colon', 'bladder', 'airway')]); og = straight(k, og); og = og[(og[:, 1] < (1.36 if k == 'w' else 1.51)) & (og[:, 1] > (.83 if k == 'w' else .915))]
    F = np.minimum(np.minimum(field(og, .035, a['cover'][0]), field(cage3(k, bones3()), .035, a['cover'][1])), field(straight(k, o['spine'][0]), 0, a['cover'][2])); return g(F, 1.2), lo, cell
def held(k, v, f, most=8):   # the skin eased outwards, softly, until everything has room
    from scipy.ndimage import map_coordinates as mc
    F, lo, cell = room(k); T = M.tris(f); n = len(v); c = np.zeros(n, bool); c[np.unique(f)] = 1; arm = share('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); on = c & (arm < .5) & (share(*HEAD) < .3); L = laplace(f, n); BB = (L.T @ L).tocsc(); limb = sm(.05, .6, share('upperleg02', 'lowerleg', 'foot', 'toe')) + sm(.2, .6, arm); d = np.zeros_like(v); act = np.zeros(n, bool); at = lambda x: mc(F, ((x - lo) / cell - .5).T, order=1, mode='constant', cval=9.)
    N0 = normals(v, T); 
    for _ in range(6): N0 = nz(N0 - .6 * (L @ N0))
    s = np.zeros(n); u = lambda q: v + N0 * q[:, None]
    for i in range(most):
        r = at(u(s)); act |= on & (r < 0); t = np.maximum(s - r, 0); w = act * 1. + ~act * (1.2e-3 + limb) + ~c * 1.; t = np.where(act, t, 0); s = splu((diags(w) + 26 * BB).tocsc()).solve(w * t); s = np.where(c, s, 0)
        if i > 1: s = np.maximum(s, 0)
    q = u(s); r = np.where(on, at(q), 9); i = np.argsort(r)[:6]; print(k, 'the skin gave way: most %.0f mm, at %d points; still short: %.1f mm' % (1000 * s.max(), act.sum(), 1000 * min(r.min(), 0)), np.c_[q[i], r[i]].round(3).tolist()); return u(s), s
LEG = dict(w=1.016, m=1.013)   # (long enough that the leg that carries reaches the floor and its knee is not quite straight)
@functools.lru_cache(None)
def own(k):   # MakeHuman's mixture, arms out as it has them, straight; its skin round the organs
    a = WHO[k]; v = grown(a['body'], a['tall']); v[:, 2] += a['hipz'] - bone(v, 'upperleg01.L')[2]; f, _ = cage(); x, s = held(k, v, f); return x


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
    return bent(k, straight(k, p, raw))


ARM = dict(up=[.09, -1, -.07], fore=[.10, -1, .11], hand=[.05, -1, .13], palm=[1, .0, .22], curl=[0, 9, 12, 14, 14], clav=[0, 0, 4], thumb=26, spread=-11, **{'in': -13})
POSE = dict(
    w=dict(hip=[0, 0, 0], roll=0, spine={}, neck={'neck02': [2, 3, 1.6], 'head': [6.5, 6, 2.2]}, foot={'R': (-.055, -.050, 8), 'L': (.132, .066, 29)}, arm={'R': dict(ARM), 'L': dict(ARM, fore=[.02, -1, .36], hand=[-.06, -1, .34])}),
    m=dict(hip=[0, 0, 0], roll=0, spine={}, neck={'neck02': [2, 4, -1.4], 'head': [6.5, 8, -2.0]}, foot={'L': (.072, -.052, 9), 'R': (-.140, .044, 26)}, arm={'L': dict(ARM), 'R': dict(ARM, fore=[.10, -1, .19], hand=[.03, -1, .24])}))
def quiet(k):   # the head: its own mixture, eyes closed, the mouth at rest
    h = WHO[k]['head']; v = grown(h['who'], h['tall'] * h['size']); s = h['tall'] * h['size'] / np.ptp(M.morph(h['who'])[np.unique(cage()[0])][:, 1])
    for n, q in {'eye-left-closure': 1., 'eye-right-closure': 1., **h.get('mood', {})}.items(): v = v + q * M.unit(h['who'], n) * s
    return v
def swung(k, p, w):   # the bend for a whole body with its arms out: what is not trunk goes along with the place it hangs on
    q = np.array(p, float); y = q[:, 1]; X, R = bend(k); t = np.arange(0, 41) * STEP; yy = np.maximum(y, w * SH[k]); xx = np.clip(q[:, 0], -.17, .17); d = np.stack([np.interp(yy, t, X), xx * np.interp(yy, t, R)], 1); q[:, :2] += d; return q
SH = dict(w=1.30, m=1.45)
@functools.lru_cache(None)
def rest(k):   # the body in the figure's measure, its own head joined on, bent, the arms still out; the legs as long as standing asks
    a = WHO[k]; R = M.rig(); x = own(k); H = quiet(k); f, _ = cage(); c = np.zeros(len(x), bool); c[np.unique(f)] = 1; H = H + (np.mean([bone(x, 'neck01'), bone(x, 'head')], 0) - np.mean([bone(H, 'neck01'), bone(H, 'head')], 0)) + a.get('head_at', [0, 0, 0])
    head = share('head', *HEAD[1:2], *HEAD[3:]) > .55; trunk = share('neck01', 'neck02', 'neck03', *HEAD) < .12; y = poisson(np.where(head[:, None], H, x), H, f, (head | trunk) & c | ~c); y[~c] = x[~c]
    for q in ('neck01', 'neck02', 'neck03', 'head', 'jaw', 'eye.L', 'eye.R'):   # (the head's own joints go with it, the neck's between)
        for e in ('head', 'tail'): i = R[e][R['ix'][q]]; w = {'neck01': .0, 'neck02': .6}.get(q, 1) if e == 'head' else {'neck01': .6}.get(q, 1); y[i] = x[i] * (1 - w) + H[i] * w
    arm = share('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); J = M.rig(); lim = np.where(c, arm, 0)
    for n, i in J['ix'].items():
        if any(b in n for b in ('upperarm02', 'lowerarm', 'wrist', 'finger', 'metacarpal')): lim[J['head'][i]] = 1; lim[J['tail'][i]] = 1
    hp = bone(y, 'upperleg01.L')[1]; an = bone(y, 'foot.L')[1]; leg = lim < .5; y[:, 1] += np.where(leg, (LEG[k] - 1) * (np.clip(y[:, 1], an, hp) - hp), 0); return swung(k, y, lim)
def toes(k, o, J, say=False):
    """The toes laid side by side, as those of people who wear shoes are: MakeHuman's stand apart like fingers. The third stays; the others turn towards it about their own roots, then each grows sideways until it meets the next all along. And each comes down to the floor."""
    from scipy.ndimage import gaussian_filter1d as g1; import shell_fine as F
    fq = cage()[0]; mid = (J['foot.L'][2][0] + J['foot.R'][2][0]) / 2; o = o.copy(); J = dict(J); W = np.stack([share(f'toe{i}-') for i in range(1, 6)], 1); near = (W.sum(1)[fq] > .02).any(1); q = F.Quads(o, fq, np.zeros((len(o), 2)), fq, W).only(near); of = q.of; x = q.finer().finer(); P, PW = x.v, x.W; st = np.linspace(0, 1.1, 45); wide = dict(w=1.13, m=1.16)[k]
    for s, g in (('L', 1), ('R', -1)):
        T = []
        for i in range(5):
            m = of[(W[of, i] > .02) & ((o[of][:, 0] - mid) * g > 0)]; last = f'toe{i + 1}-{2 if i == 0 else 3}.{s}'; a = J[f'toe{i + 1}-1.{s}'][2]; b = J[last][0].apply(bone(rest(k), last, 'tail')) + J[last][1]; ax = nz((b - a) * [1, 0, 1]); lat = np.array([ax[2], 0, -ax[0]]) * g; L = (b - a) @ ax; z = (PW[:, i] > .5) & ((P[:, 0] - mid) * g > 0); t, y = (P[z] - a) @ ax / L, (P[z] - a) @ lat
            hw = np.array([[max(np.max(y[abs(t - u) < .035] * d, initial=.002), .002) for u in st] for d in (1, -1)]); T.append(dict(m=m, a=a, ax=ax, lat=lat, L=L, hw=g1(hw, 1.2, axis=1, mode='nearest'), down=max(0, P[z][t > .5][:, 1].min() - .0003)))
        turn = [0.] * 5; at = lambda A, th: (A['ax'] * np.cos(th) + A['lat'] * np.sin(th), A['lat'] * np.cos(th) - A['ax'] * np.sin(th)); half = lambda A, d, u: np.interp(u, st, A['hw'][0 if d > 0 else 1])
        for i, n in ((1, 2), (0, 1), (3, 2), (4, 3)):   # each against its neighbour, already in place
            A, N = T[i], T[n]; d = 1 if i < n else -1; nax, nlat = at(N, turn[n]); best = (9, 0)
            for th in np.radians(np.linspace(-14, 14, 113)):
                ax, _ = at(A, th); gap = 9
                for u in (.55, .7, .85):
                    p = A['a'] + ax * A['L'] * u; un = ((p - N['a']) @ nax) / N['L']
                    if .3 < un < 1.05: gap = min(gap, ((N['a'] - p) @ nlat) * d - wide * (half(A, d, u) + half(N, -d, un)))
                if gap < 9 and abs(gap) < best[0]: best = (abs(gap), th)
            turn[i] = best[1]
        for i, A in enumerate(T):
            ax, lat = at(A, turn[i]); v = o[A['m']]; r = v - A['a']; t = r @ A['ax'] / A['L']; y = r @ A['lat']; h = r - np.outer(r @ A['ax'], A['ax']) - np.outer(y, A['lat']); f_ = np.ones((2, len(st)))
            for z, d, n in ((0, 1, i + 1), (1, -1, i - 1)):   # how much broader on this side, station by station
                if not 0 <= n < 5: f_[z] = 1.04; continue
                N = T[n]; nax, nlat = at(N, turn[n]); p = A['a'] + np.outer(st * A['L'], ax); un = ((p - N['a']) @ nax) / N['L']; far = ((N['a'] - p) @ nlat) * d; mine, its = half(A, d, st), half(N, -d, un); its = np.where(un > 1.0, its * np.clip((1.25 - un) / .25, 0, 1), its); f_[z] = np.clip((far + .0006) / np.maximum(mine + its, 1e-4), .9, 2.3)
                f_[z] = np.where(un > 1.02, 1.05, f_[z])
            f_ = 1 + (g1(f_, 1.2, axis=1, mode='nearest') - 1) * sm(.02, .22, st); e = np.where(y > 0, np.interp(t, st, f_[0]), np.interp(t, st, f_[1])); r2 = h + np.outer(r @ A['ax'], ax) + np.outer(y * e, lat) - np.outer(A['down'] * sm(.05, .70, t), [0, 1., 0]); w = W[A['m'], i][:, None]; o[A['m']] = A['a'] + r * (1 - w) + r2 * w; R = Ro.from_matrix(np.stack([ax, np.cross(lat, ax), lat], 1) @ np.stack([A['ax'], np.cross(A['lat'], A['ax']), A['lat']], 1).T)
            if say: print(k, s, 'toe', i + 1, 'turned', round(np.degrees(turn[i]), 1), 'broader', f_.max(1).round(2), 'down mm', round(A['down'] * 1e3, 1))
            for j_ in (1, 2, 3):
                n = f'toe{i + 1}-{j_}.{s}'
                if n in J: Q, t_, p = J[n]; J[n] = (R * Q, R.apply(t_ - A['a']) + A['a'], R.apply(p - A['a']) + A['a'])
    return o, J
def figure(k, pose=None):   # both soles flat on the plinth
    v = rest(k); P = pose or POSE[k]; f = np.unique(cage()[0]); lift = {s: 0. for s in 'LR'}
    for i in range(6):
        o, J = stand(v, dict(P, lift=lift)); 
        for s in 'LR':   # (no hand sinks into a thigh: the forearm goes outwards until the fingers hang free of it, cloth and all)
            g_ = o[f][:, 0] > (J['foot.L'][2][0] + J['foot.R'][2][0]) / 2; hd = f[(share('finger', 'metacarpal', 'wrist')[f] > .6) & (g_ == (s == 'L'))]; bd = f[(share('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal', 'clavicle', 'shoulder')[f] < .02) & (o[f][:, 1] < o[hd][:, 1].max() + .05)]; N_ = normals(o, M.tris(cage()[0])); from scipy.spatial import cKDTree; i_ = cKDTree(o[bd]).query(o[hd], k=3)[1]; q_ = np.median(((o[hd][:, None] - o[bd][i_]) * N_[bd][i_]).sum(2), axis=1); near = float(np.quantile(q_, .01)); A_ = P['arm'][s]; go = max(0, .009 - near)
            if go > .0005: P = dict(P, arm=dict(P['arm'], **{s: dict(A_, fore=[A_['fore'][0] + go / .27, *A_['fore'][1:]], hand=[A_['hand'][0] + .35 * go / .27, *A_['hand'][1:]])}))
            if i == 5: print(k, s, 'hand free of the thigh by mm', round(1e3 * near, 1), 'forearm', np.round(P['arm'][s]['fore'], 3).tolist())
        for s in 'LR': lift[s] -= o[f][share('foot.' + s, 'toe')[f] * ((o[f][:, 0] > (J['foot.L'][2][0] + J['foot.R'][2][0]) / 2) == (s == 'L')) > .5][:, 1].min() + .0012
    return toes(k, o, J)
