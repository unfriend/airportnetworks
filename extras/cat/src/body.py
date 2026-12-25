# The cat's body as a sculpture in numbers: a skeleton (cm, standing; +x its left, +y up, +z forward) and round shapes
# hung on it, blended into one surface (a signed distance field). model.py turns it into the mesh, coat.py into the coat.
# Proportions measured on openly licensed photographs of standing cats (README.md, "What it was made from").
import numpy as np
from numba import njit, prange

# ---------------------------------------------------------------- the skeleton: bone -> (parent, joint)
J = {}
def bone(name, parent, x, y, z): J[name] = (parent, np.array([x, y, z], float))
bone('hips', '', 0, 21.6, -11.5)
bone('loin', 'hips', 0, 22.4, -6.8)
bone('back', 'loin', 0, 22.4, -1.6)
bone('chest', 'back', 0, 21.4, 4.0)
bone('neck', 'chest', 0, 21.4, 11.2)
bone('neck2', 'neck', 0, 23.1, 14.0)
bone('head', 'neck2', 0, 24.5, 15.9)
HEAD, HS = np.array([0, 25.15, 18.4]), 1.07   # the middle of the skull at eye height; how much larger than its numbers it is
def H(x, y, z): return HEAD + HS * np.array([x, y, z], float)
bone('jaw', 'head', *H(0, -1.7, -0.4))
for s, S in ((1, 'L'), (-1, 'R')):
    bone('eye' + S, 'head', *H(2.06 * s, 0, 2.28))
    bone('lidU' + S, 'head', *H(2.06 * s, 0, 2.28))
    bone('lidD' + S, 'head', *H(2.06 * s, 0, 2.28))
    bone('ear' + S, 'head', *H(3.1 * s, 2.9, -0.7))
    bone('blade' + S, 'chest', 2.3 * s, 24.2, 7.4)     # the shoulder blade, from its top edge
    bone('arm' + S, 'blade' + S, 3.7 * s, 17.4, 12.6)  # shoulder
    bone('fore' + S, 'arm' + S, 3.8 * s, 11.6, 7.2)    # elbow
    bone('hand' + S, 'fore' + S, 3.3 * s, 3.5, 8.8)    # wrist
    bone('toesF' + S, 'hand' + S, 3.35 * s, 1.35, 10.4)
    bone('thigh' + S, 'hips', 3.0 * s, 20.0, -12.6)
    bone('shin' + S, 'thigh' + S, 4.4 * s, 12.8, -8.0)  # knee
    bone('foot' + S, 'shin' + S, 3.5 * s, 7.6, -16.6)   # hock
    bone('toesH' + S, 'foot' + S, 3.5 * s, 1.4, -13.6)
NT = 9
TAIL = [np.array([0, 23.4 - 0.25 * i - 0.035 * i * i, -15.2 - 3.05 * i]) for i in range(NT + 1)]
for i in range(NT): bone('tail%d' % i, 'hips' if i == 0 else 'tail%d' % (i - 1), *TAIL[i])
BONES = list(J)
def jt(n): return J[n][1]

# ---------------------------------------------------------------- the shapes
SC = [1.0]   # (the head's shapes are given at the size of a small cat's and grown by HS)
P = []   # each: dict(t type, c centre, R rotation (columns the axes), r radii / (ra, rb, len), k blend, op, b bones)
def rot(ax=0, ay=0, az=0):
    a, b, c = np.radians([ax, ay, az])
    X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return Y @ X @ Z
MIR = np.diag([-1.0, 1, 1])
def put(d, both):
    if SC[0] != 1: d['r'] = d['r'] * np.array([[SC[0]] * 3, [SC[0], SC[0], 1.0], [SC[0], 1.0, 1.0]][d['t']]); d['k'] = d['k'] * SC[0]
    P.append(d)
    if both:
        e = dict(d); e['c'] = MIR @ d['c']; e['R'] = MIR @ d['R'] @ MIR
        e['b'] = {n[:-1] + 'R' if n.endswith('L') else n: w for n, w in d['b'].items()}; e['n'] = d['n'] + '~'
        P.append(e)
def ell(n, c, r, k, b, both=False, R=None, op=0):
    put(dict(n=n, t=0, c=np.array(c, float), R=np.eye(3) if R is None else R, r=np.array(r, float), k=k, op=op, b=b), both)
def cone(n, a, b_, ra, rb, k, b, both=False, flat=1.0, side=(1, 0, 0), op=0):
    # a round cone from a (ra) to b (rb), its cross-section flattened along `side` by `flat`
    a, b_ = np.array(a, float), np.array(b_, float); v = b_ - a; L = np.linalg.norm(v); y = v / L
    x = np.array(side, float); x -= y * (x @ y); x /= np.linalg.norm(x); z = np.cross(x, y)
    put(dict(n=n, t=1, c=a, R=np.stack([x, y, z], 1), r=np.array([ra, rb, L]), f=flat, k=k, op=op, b=b), both)

# -- the trunk: ribs, belly, pelvis, the long back
ell('ribs', (0, 18.4, 6.2), (4.55, 6.0, 8.6), 0, {'chest': 1}, R=rot(4))
ell('belly', (0, 19.3, -3.4), (4.75, 6.05, 9.2), 3.0, {'back': .6, 'loin': .4}, R=rot(1))
ell('pouch', (0, 16.4, -7.4), (3.3, 2.9, 5.2), 2.6, {'back': .2, 'loin': .8}, R=rot(-4))   # (the loose skin under the loins: a cat's belly runs nearly straight, it is no greyhound)
ell('rump', (0, 21.4, -11.4), (4.2, 5.2, 5.9), 3.0, {'hips': 1})
cone('spineA', (0, 22.7, 10.5), (0, 24.0, -1), 1.7, 2.2, 2.4, {'chest': .5, 'back': .5})
cone('spineB', (0, 24.0, -1), (0, 24.4, -11), 2.2, 2.3, 2.4, {'back': .3, 'loin': .5, 'hips': .2})
ell('brisket', (0, 17.5, 11.5), (3.35, 3.9, 3.9), 2.6, {'chest': 1})
cone('neck', (0, 20.4, 10.4), (0, 23.9, 16.2), 4.35, 3.55, 2.6, {'neck': .6, 'neck2': .4})
ell('nape', (0, 23.5, 11.4), (2.5, 2.7, 4.2), 2.4, {'neck': .5, 'chest': .3, 'neck2': .2}, R=rot(-10))
cone('throat', (0, 18.4, 12.4), (0, 22.0, 17.4), 3.2, 2.7, 2.4, {'neck': .7, 'neck2': .3})
# -- the hind leg
T_, K_, A_, M_ = jt('thighL'), jt('shinL'), jt('footL'), jt('toesHL')
cone('thigh', T_ + (0.1, 0.2, 0.6), K_ + (-0.1, 0.4, -0.6), 4.1, 2.35, 2.2, {'thighL': 1}, True, .72)
cone('ham', (2.7, 20.6, -15.0), (3.9, 12.6, -12.6), 2.3, 1.55, 2.0, {'thighL': .85, 'hips': .15}, True, .85)
cone('shin', K_ + (0, -.1, 0), A_ + (0, .3, .4), 2.1, 1.1, 1.4, {'shinL': 1}, True, .84)
ell('calf', (4.15, 11.6, -11.4), (1.35, 1.75, 2.9), 1.4, {'shinL': 1}, True, R=rot(-30))
cone('heel', A_ + (0, .5, -.35), A_ + (0, -1.3, 0.2), .95, 1.02, .8, {'footL': 1}, True)
cone('instep', A_ + (0, -.4, .1), M_ + (0, .5, -.2), 1.08, 1.15, .8, {'footL': 1}, True)
ell('pawH', M_ + (0, -.08, .8), (1.5, 1.06, 1.85), .7, {'toesHL': .7, 'footL': .3}, True)
for i, (dx, dz) in enumerate(((-1.14, 1.75), (-.42, 2.42), (.42, 2.47), (1.14, 1.85))):
    ell('toeH%d' % i, M_ + (dx, -.55, dz), (.54, .72, .96), .2, {'toesHL': 1}, True, R=rot(14))
# -- the foreleg: the blade, the arm, the wrist and paw
S_, E_, W_, F_ = jt('armL'), jt('foreL'), jt('handL'), jt('toesFL')
cone('blade', (2.5, 23.6, 7.6), S_ + (-.2, .6, -.6), 1.5, 2.5, 2.2, {'bladeL': 1}, True, .7)
cone('arm', S_ + (0, -.1, -.3), E_ + (0, .4, .5), 2.6, 1.75, 1.8, {'armL': 1}, True, .78)
ell('triceps', (3.6, 15.6, 7.7), (1.6, 3.6, 2.7), 1.8, {'armL': .7, 'bladeL': .3}, True, R=rot(-24))
cone('elbow', E_ + (0, .5, -.7), E_ + (0, -1.4, .3), 1.15, 1.62, 1.0, {'foreL': .8, 'armL': .2}, True)
cone('fore', E_ + (0, -.4, .3), W_ + (0, .2, 0), 1.82, 1.2, 1.2, {'foreL': 1}, True, .92)
cone('wrist', W_ + (0, .3, 0), F_ + (0, .35, -.3), 1.22, 1.26, .8, {'handL': 1}, True)
ell('pawF', F_ + (0, -.06, .55), (1.64, 1.1, 1.75), .7, {'toesFL': .7, 'handL': .3}, True)
for i, (dx, dz) in enumerate(((-1.22, 1.45), (-.44, 2.1), (.44, 2.15), (1.22, 1.5))):
    ell('toeF%d' % i, F_ + (dx, -.5, dz), (.58, .74, .96), .2, {'toesFL': 1}, True, R=rot(14))
# -- the tail
for i in range(NT):
    f0, f1 = i / NT, (i + 1) / NT
    r = lambda f: 1.28 - .28 * f - .22 * f ** 4 + .35 * max(0, 1 - f * 6) ** 2
    cone('tail%d' % i, TAIL[i], TAIL[i + 1], r(f0), r(f1), .02 if i else 1.6, {'tail%d' % i: 1})
# -- the head (from the middle of the skull at eye height; the jaw stands OPEN degrees open and is closed by its bone)
OPEN = 13.0
def jaw(p):
    o = jt('jaw'); return o + rot(OPEN) @ (np.array(p, float) - o)
SC[0] = HS; hd = {'head': 1}; jw = {'jaw': 1}
ell('skull', H(0, .95, -.5), (3.80, 3.30, 4.1), 1.6, hd)
ell('brow', H(0, 1.35, 1.5), (2.75, 2.05, 1.75), 1.0, hd)
ell('cheek', H(2.72, -.50, .35), (1.78, 1.95, 2.45), 1.2, hd, True)   # (widest at the eyes, as measured, not at the jaw)
ell('jowl', H(1.90, -2.05, .55), (1.62, 1.60, 2.4), 1.2, {'head': .6, 'jaw': .4}, True)
cone('bridge', H(0, .95, 2.75), H(0, -1.62, 4.72), 1.15, .72, .8, hd, flat=1.0)
cone('sidenose', H(1.05, -1.0, 2.8), H(.85, -2.3, 4.1), 1.15, .92, .8, hd, True)
ell('pad', H(.74, -2.72, 4.34), (.95, .74, .90), .4, hd, True, R=rot(0, 20, 0))
ell('nose', H(0, -2.02, 5.16), (.42, .32, .34), .25, hd)
ell('wing', H(.32, -2.00, 5.02), (.25, .22, .32), .2, hd, True)
cone('jawbar', jaw(H(1.7, -2.7, .6)), jaw(H(.45, -3.42, 3.2)), 1.2, .74, .8, jw, True)
ell('chin', jaw(H(0, -3.58, 3.62)), (1.0, .62, .92), .5, jw)

EYE = jt('eyeL') ; ER = 1.2 * HS
# (types: 0 ellipsoid, 1 round cone, 2 ear, 3 eye: the lids put on and the opening cut, 4 mouth)
def ear_frame():
    base, tip = H(3.02, 2.80, -.7), H(4.35, 7.0, -.45)
    v = tip - base; Lh = np.linalg.norm(v); v /= Lh
    u = np.array([2.9, -1.6, -.62]); u -= v * (u @ v); u /= np.linalg.norm(u)
    w = np.cross(u, v)          # its opening looks forward and a little outward
    return base, np.stack([u, v, w], 1), Lh
b_, R_, Lh_ = ear_frame()
put(dict(n='ear', t=2, c=b_, R=R_, r=np.array([2.15, Lh_, .115]), k=.55, op=0, b={'earL': 1}), True)

def pack():
    n = len(P); t = np.zeros(n, np.int64); c = np.zeros((n, 3)); R = np.zeros((n, 3, 3)); r = np.zeros((n, 4)); k = np.zeros(n); bs = np.zeros((n, 4)); m = np.ones(n)
    for i, p in enumerate(P):
        t[i] = p['t']; c[i] = p['c']; R[i] = p['R']; r[i, :3] = p['r']; r[i, 3] = p.get('f', 1.0); k[i] = p['k']
        if p['t'] == 0: bs[i] = (*p['c'], max(p['r']))
        elif p['t'] == 1:
            y = p['R'][:, 1]; L = p['r'][2]; bs[i] = (*(p['c'] + y * L / 2), L / 2 + max(p['r'][:2]))
        else: bs[i] = (*(p['c'] + p['R'][:, 1] * 2), 3.6)
        if p['n'].endswith('~'): m[i] = -1
    return t, c, R, r, k, bs, m
PACK = pack()
EYES = np.array([jt('eyeL'), jt('eyeR')])
MOUTH = np.array([*jt('jaw'), np.radians(OPEN)])
DROP = .075   # (the mouth's line runs down a little toward its corners, as a cat's does: it is not a smile. An angle at the hinge, by m = |x| in head units; model.py and coat.py follow it)
drop = lambda m: DROP * np.minimum(np.asarray(m) / 1.18, 1.15) ** 2

@njit(cache=True, fastmath=True)
def prim(t, c, R, r, m, x, y, z):
    dx, dy, dz = x - c[0], y - c[1], z - c[2]
    u = R[0, 0] * dx + R[1, 0] * dy + R[2, 0] * dz
    v = R[0, 1] * dx + R[1, 1] * dy + R[2, 1] * dz
    w = R[0, 2] * dx + R[1, 2] * dy + R[2, 2] * dz
    if t == 0:
        a = np.sqrt((u / r[0]) ** 2 + (v / r[1]) ** 2 + (w / r[2]) ** 2); b = np.sqrt((u / r[0] ** 2) ** 2 + (v / r[1] ** 2) ** 2 + (w / r[2] ** 2) ** 2)
        return a * (a - 1.0) / b if b > 1e-9 else -min(r[0], r[1], r[2])
    if t == 1:
        f = r[3]; u = u / f; q = np.sqrt(u * u + w * w); ra, rb, L = r[0], r[1], r[2]
        b = (ra - rb) / L; a = np.sqrt(max(1e-9, 1.0 - b * b)); s = -b * q + a * v
        if s < 0: d = np.sqrt(q * q + v * v) - ra
        elif s > a * L: d = np.sqrt(q * q + (v - L) ** 2) - rb
        else: d = q * a + v * b - ra
        return d * (f if d > 0 else 1.0) if f < 1 else d
    # the ear: a leaf curled forward at its edges, thin at the rim
    W, Lh, th = r[0], r[1], r[2]
    g = min(max(v / Lh, -.35), 1.0)
    lo = max(0.0, .34 - g) / .69; hw = W * (1.0 - max(g, 0.0) ** 1.95) * (1.0 - (.62 if u > 0 else .42) * lo * lo) + .02   # (widest a third of the way up, and rounded in towards the cheek)
    e = u / max(hw, .05); ec = min(max(e, -1.25), 1.25)
    curl = 1.05 * (1.0 - .55 * max(g, 0.0)) * hw / W * 1.0
    w0 = curl * (ec * ec) - .75 * (1.0 - max(g, 0.0)) ** 1.0 + .25 * max(g, 0.0) ** 2
    tt = th * (1.0 + 1.6 * max(0.0, .35 - g))
    d1 = abs(w - w0) * .75 - tt; d2 = (abs(u) - hw) * .8; d3 = max(v - Lh, -v - 1.2)
    a = max(d1 + .06, 0.0); b = max(d2 + .06, 0.0)
    return max(max(d1, d2, d3), np.sqrt(a * a + b * b) - .06)

@njit(cache=True, fastmath=True)
def smin(a, b, k):
    if k <= 0: return min(a, b)
    h = max(k - abs(a - b), 0.0) / k
    return min(a, b) - h * h * h * k * (1.0 / 6.0)

TILT = .34   # (how the eyes slant: about 20 degrees, the inner corner low; model.py and cat.js draw the lids by the same)
@njit(cache=True, fastmath=True)
def lens(px, py, m):
    # the eye's opening seen from in front (cm from the eye's middle, m its side): a round almond, its inner corner low
    ca, sa = np.cos(TILT), np.sin(TILT); a = px * m; u = ca * a + sa * py; v = -sa * a + ca * py
    w, hu, hd = .96, .66, .60
    Ru = (w * w + hu * hu) / (2 * hu); Rd = (w * w + hd * hd) / (2 * hd)
    return max(np.sqrt(u * u + (v + Ru - hu) ** 2) - Ru, np.sqrt(u * u + (v - Rd + hd) ** 2) - Rd)

@njit(cache=True, fastmath=True)
def sdf(x, y, z, t, c, R, r, k, bs, m, eyes, mouth, face):
    d = 1e9
    for i in range(t.shape[0]):
        lo = np.sqrt((x - bs[i, 0]) ** 2 + (y - bs[i, 1]) ** 2 + (z - bs[i, 2]) ** 2) - bs[i, 3]
        if lo > d + k[i]: continue
        d = smin(d, prim(t[i], c[i], R[i], r[i], m[i], x, y, z), k[i])
    if face and z > eyes[0, 2] - 3.0 and y > eyes[0, 1] - 6.0:
        for j in range(2):
            s = 1.0 if j == 0 else -1.0
            ex, ey, ez = x - eyes[j, 0], y - eyes[j, 1], z - eyes[j, 2]; q = np.sqrt(ex * ex + ey * ey + ez * ez)
            if q < 3.5:
                d = smin(d, q - 1.36 * HS, .5)                        # the lids over the ball
                hole = max(lens((ex - .16 * s * ez) / HS, ey / HS, s) * HS, -ez)                 # the opening, in front only
                d = -smin(-d, hole, .1)
                d = max(d, -(q - 1.215 * HS)) if ez > -.2 else d       # the ball's room
        # the mouth: a flat slit from the lips back, open by the jaw's angle
        a = mouth[3]; mx, my, mz = abs(x) / HS, (y - mouth[1]) / HS, (z - mouth[2]) / HS
        ang = np.arctan2(-my, mz); rr = np.sqrt(my * my + mz * mz)
        dr = .075 * min(mx / 1.18, 1.15) ** 2; lo_, hi_ = .325 - .01 * mx + dr, .325 + a * .93 + dr
        slit = max((lo_ - ang) * rr, (ang - hi_) * rr); slit = max(slit, mx - 1.18 + .08 * max(0.0, rr - 3.2) ** 2); slit = max(slit, 2.2 - rr) * HS
        d = -smin(-d, slit, .12)
    return d
def f(p, face=True):
    t, c, R, r, k, bs, m = PACK
    return many(np.ascontiguousarray(np.asarray(p, float)), t, c, R, r, k, bs, m, EYES, MOUTH, face)
@njit(parallel=True, cache=True, fastmath=True)
def many(p, t, c, R, r, k, bs, m, eyes, mouth, face):
    o = np.empty(len(p))
    for i in prange(len(p)): o[i] = sdf(p[i, 0], p[i, 1], p[i, 2], t, c, R, r, k, bs, m, eyes, mouth, face)
    return o
@njit(parallel=True, cache=True, fastmath=True)
def each(p, t, c, R, r, m):
    o = np.empty((len(p), len(t)))
    for i in prange(len(p)):
        for j in range(len(t)): o[i, j] = prim(t[j], c[j], R[j], r[j], m[j], p[i, 0], p[i, 1], p[i, 2])
    return o
@njit(parallel=True, cache=True)
def lensm(a, b):
    o = np.empty(len(a))
    for i in prange(len(a)): o[i] = lens(a[i], b[i], 1.0)
    return o
