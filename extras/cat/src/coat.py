# The cat's coat, painted on the flattened mesh: for every spot of the picture its place on the body, which way the hair
# lies there, the hairs themselves (noise drawn out along the lie of the coat), how deep the spot is shaded by the body,
# and the colour: ginger tabby and white. coat.py <work folder> [pixels]: writes work/coat.png (colour), work/fur.png
# (r: how far up a hair reaches, g: the shade of the body, b: how long the coat is), work/comb.npy (the lie at each corner)
import sys, os, time
import numpy as np, body as B
from numba import njit, prange
from PIL import Image
work = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; t0 = time.time()
def say(*a): print('%5.1f s' % (time.time() - t0), *a, flush=True)
M = np.load(os.path.join(work, 'mesh.npz')); v, n, uv, f = M['v'], M['n'], M['uv'], M['f'].astype(np.int64)

@njit(cache=True)
def raster(uv, f, N):
    ti = -np.ones((N, N), np.int32); bc = np.zeros((N, N, 3), np.float32)
    for k in range(len(f)):
        a, b, c = uv[f[k, 0]] * N, uv[f[k, 1]] * N, uv[f[k, 2]] * N
        A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(A) < 1e-9: continue
        x0, x1 = int(max(0, np.floor(min(a[0], b[0], c[0]) - 1))), int(min(N - 1, np.ceil(max(a[0], b[0], c[0]) + 1)))
        y0, y1 = int(max(0, np.floor(min(a[1], b[1], c[1]) - 1))), int(min(N - 1, np.ceil(max(a[1], b[1], c[1]) + 1)))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + .5, y + .5
                w1 = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / A
                w2 = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / A
                w0 = 1 - w1 - w2
                if min(w0, w1, w2) > -1e-4: ti[y, x] = k; bc[y, x, 0] = w0; bc[y, x, 1] = w1; bc[y, x, 2] = w2
    return ti, bc
ti, bc = raster(uv, f, N)
on = ti >= 0; tri = f[ti[on]]; w = bc[on][..., None]
P = (v[tri] * w).sum(1); Nn = (n[tri] * w).sum(1); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True) + 1e-9
Ng = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]]); Ng /= np.linalg.norm(Ng, axis=1, keepdims=True) + 1e-9; Ng *= np.sign((Ng * Nn).sum(1).mean())   # (each triangle's own direction)
say('spots', len(P))

# ---- the lie of the coat: each shape has a direction (a leg down, the trunk back, the tail to its tip), blended; the
# head's hair runs back from the nose
CB = np.zeros((len(B.P), 3))
for i, p in enumerate(B.P):
    nm = p['n'].rstrip('~'); s = -1 if p['n'].endswith('~') else 1
    if p['t'] == 1 and nm[:5] not in ('spine', 'neck', 'throa', 'bridg', 'siden'): CB[i] = p['R'][:, 1]
    elif nm.startswith(('paw', 'toe')): CB[i] = (0, -.35, 1)
    elif nm == 'calf': CB[i] = (0, -.5, -.8)
    elif nm == 'triceps': CB[i] = (.1 * s, -.9, -.3)
    elif nm in ('neck', 'throat', 'nape'): CB[i] = (0, -.45, -.9)
    elif nm == 'brisket': CB[i] = (0, -1, -.25)
    elif nm == 'ear': CB[i] = p['R'][:, 1]
    elif nm == 'belly': CB[i] = (0, -.25, -1)
    else: CB[i] = (0, -.12, -1)
CB /= np.linalg.norm(CB, axis=1, keepdims=True)
HEADP = np.array([p['b'].get('head', 0) + p['b'].get('jaw', 0) > .5 for p in B.P])
NOSE = B.H(0, -1.7, 5.0)
@njit(parallel=True, cache=True, fastmath=True)
def comb(p, t, c, R, r, m, CB, HEADP, NOSE):
    o = np.empty((len(p), 3))
    for i in prange(len(p)):
        a0 = a1 = a2 = 0.0; ds = np.empty(len(t)); mn = 1e9
        for j in range(len(t)):
            ds[j] = prim(t[j], c[j], R[j], r[j], m[j], p[i, 0], p[i, 1], p[i, 2]); mn = min(mn, ds[j])
        h0, h1, h2 = p[i, 0] - NOSE[0], p[i, 1] - NOSE[1], p[i, 2] - NOSE[2]; hl = np.sqrt(h0 * h0 + h1 * h1 + h2 * h2) + 1e-6
        for j in range(len(t)):
            e = np.exp(-(ds[j] - mn) / .8)
            if HEADP[j]: a0 += e * h0 / hl; a1 += e * h1 / hl; a2 += e * (h2 / hl - .25)
            else: a0 += e * CB[j, 0]; a1 += e * CB[j, 1]; a2 += e * CB[j, 2]
        l = np.sqrt(a0 * a0 + a1 * a1 + a2 * a2) + 1e-9; o[i, 0] = a0 / l; o[i, 1] = a1 / l; o[i, 2] = a2 / l
    return o
from body import prim
t, c, R, r, k, bs, mm = B.PACK
flat = lambda T, Q: (lambda X: X / (np.linalg.norm(X, axis=1, keepdims=True) + 1e-9))(T - Q * (T * Q).sum(1, keepdims=True))
cv = flat(comb(v, t, c, R, r, mm, CB, HEADP, NOSE), n); np.save(os.path.join(work, 'comb.npy'), cv)
T = flat(comb(P, t, c, R, r, mm, CB, HEADP, NOSE), Nn); say('combed')

# ---- the hairs: noise in space, drawn out along the lie (a hair's length to each side), at two grains
@njit(cache=True)
def hsh(i, j, l, s):
    x = np.uint32(i * 374761393 + j * 668265263 + l * 2147483647 + s * 1274126177); x = np.uint32((x ^ (x >> np.uint32(13))) * np.uint32(1274126177))
    x = np.uint32((x ^ (x >> np.uint32(16))) * np.uint32(2246822519)); return float((x ^ (x >> np.uint32(15))) & np.uint32(0xffff)) / 65535.0
@njit(cache=True, fastmath=True)
def vn(x, y, z, s):
    i, j, l = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); a, b, c = x - i, y - j, z - l
    a, b, c = a * a * (3 - 2 * a), b * b * (3 - 2 * b), c * c * (3 - 2 * c); o = 0.0
    for q in range(8):
        u, v, w = q & 1, (q >> 1) & 1, q >> 2
        o += hsh(i + u, j + v, l + w, s) * (a if u else 1 - a) * (b if v else 1 - b) * (c if w else 1 - c)
    return o
@njit(parallel=True, cache=True, fastmath=True)
def hairs(P, T, cell, L, steps, s, wob):
    o = np.empty(len(P), np.float32)
    for i in prange(len(P)):
        a = 0.0; ww = 0.0
        for q in range(-steps, steps + 1):
            e = q / steps; w = 1 - abs(e) * .85; d = e * L
            # (a slow wander, so neighbouring hairs do not run ruler-straight)
            j0 = (vn(P[i, 0] * 1.1, P[i, 1] * 1.1, P[i, 2] * 1.1, 91) - .5) * wob * d; j1 = (vn(P[i, 0] * 1.1 + 40, P[i, 1] * 1.1, P[i, 2] * 1.1, 92) - .5) * wob * d
            a += w * vn((P[i, 0] + T[i, 0] * d + j0) / cell, (P[i, 1] + T[i, 1] * d + j1) / cell, (P[i, 2] + T[i, 2] * d) / cell, s); ww += w
        o[i] = a / ww
    return o
@njit(parallel=True, cache=True, fastmath=True)
def fbm(P, f, s, oc):
    o = np.empty(len(P), np.float32)
    for i in prange(len(P)):
        a = 0.0; w = .5; g = f; z = 0.0
        for q in range(oc): a += w * vn(P[i, 0] * g, P[i, 1] * g, P[i, 2] * g, s + q); z += w; w *= .5; g *= 2.03
        o[i] = a / z
    return o
def rank(x):   # spread evenly over 0..1
    q = np.argsort(np.argsort(x[::1])); return (q / (len(x) - 1)).astype(np.float32)
def even(x):
    s = np.sort(x[:: max(1, len(x) // 200000)]); return np.interp(x, s, np.linspace(0, 1, len(s))).astype(np.float32)
fine = even(hairs(P, T, .034, .62, 12, 1, .5)); clump = even(hairs(P, T, .095, .95, 8, 2, .5)); big = even(hairs(P, T, .5, 1.6, 6, 3, .3))
say('hairs')

# ---- how the body shades itself: the sculpture asked at some distances along the surface's own direction
ao = np.ones(len(P))
for d, g in ((.4, .5), (.9, .35), (1.9, .28), (3.8, .2)): ao -= g * np.clip(d - B.f(P + Nn * d), 0, d) / d
ao = np.clip(ao, 0, 1); say('shade')

# ---- the colours. Head coordinates: q from the middle of the skull at eye height
sm = lambda a, b, x: (lambda y: y * y * (3 - 2 * y))(np.clip((x - a) / (b - a), 0, 1))
mixc = lambda a, b, x: a * (1 - x[:, None]) + b * x[:, None]
lin = lambda h: ((np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255) ** 2.2)
# (a hair keeps its root's colour to its tip: every edge of a stripe or patch runs out in strands along the lie)
hdn = np.linalg.norm((P - B.HEAD) / B.HS, axis=1); lay = .85 * np.clip((hdn - 3.2) / 3.0, .28, 1)
P0 = P; P = P - T * ((1.5 * (fine - .5) + 1.1 * (clump - .5)) * lay)[:, None]
x, y, z = P.T; q = (P - B.HEAD) / B.HS; ax = np.abs(x); qx = np.abs(q[:, 0]); qy, qz = q[:, 1], q[:, 2]
n1 = fbm(P + (np.sign(x) * 7)[:, None] * 0, .16, 11, 3) - .5; n2 = fbm(P, .45, 21, 3) - .5; n3 = fbm(P, 1.4, 31, 2) - .5
W = M['bi'], M['bw']; bn = list(M['bones'])
def bw(names):
    col = np.zeros(len(v))
    for a in range(4): col += np.isin(W[0][:, a], [bn.index(b) for b in names]) * W[1][:, a]
    return (col[tri] * bc[on]).sum(1)
wh = bw(['head', 'jaw', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR']); we = bw(['earL', 'earR']); wt = bw(['tail%d' % i for i in range(B.NT)])
wfl = bw(['foreL', 'foreR', 'handL', 'handR', 'toesFL', 'toesFR']); whl = bw(['shinL', 'shinR', 'footL', 'footR', 'toesHL', 'toesHR']); wth = bw(['thighL', 'thighR']); war = bw(['armL', 'armR'])
GD, GM, GL, WH = lin('a65320'), lin('c9803f'), lin('e2ad70'), lin('f3ede4')
# the tabby: broad soft bands down the flanks, running into a dark line along the back; rings round the tail and legs
zz = z + 9 * n1 + 1.6 * n2 + .35 * (y - 20) * np.sin(z * .22)
band = .5 + .5 * np.sin(zz * 1.45 + 1.2 * np.sin(y * .35 + z * .1)); band = sm(.36, .74, band + .5 * n2)
swirl = sm(.50, .72, fbm(P * (1, 1.0, .55), .23, 41, 3) + .10 * band); body = np.clip(.55 * band + .55 * swirl, 0, 1)
back = sm(2.4, .9, ax + 1.3 * n2) * sm(21.5, 23.5, y); body = np.clip(body + back * .75, 0, 1)
tl = np.clip((-15.2 - z) / 27.5, 0, 1); rings = sm(.35, .75, .5 + .5 * np.sin((tl + .012 * n2 * 3) * 2 * np.pi * 8.5)); rings = rings * sm(.25, .6, tl) + body * (1 - sm(.1, .45, tl))
body = body * (1 - wt) + rings * wt
legr = sm(.45, .8, .5 + .5 * np.sin(y * 2.3 + 5 * n2)); body = body * (1 - np.clip(wfl + war * .6 + whl, 0, 1)) + legr * np.clip(wfl + war * .6 + whl, 0, 1)
# the face: the M on the brow, lines back from the eyes' corners and over the cheeks
ex, ey = qx - 2.06, qy
br = sm(.35, .75, .5 + .5 * np.cos(q[:, 0] * 4.6 + .9 * np.sin(qy * 1.2))) * sm(1.0, 2.0, qy) * sm(2.6, 1.2, qx - .25 * qy + 1.0 * 0)
ln = lambda a, b, wd: (lambda d: sm(wd, wd * .35, d))(seg(np.stack([qx, qy, qz], 1), np.array(a, float), np.array(b, float)) + .10 * n3)
def seg(p, a, b):
    ab = b - a; h = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - h[:, None] * ab, axis=1)
masc = np.maximum.reduce([ln((2.95, .0, 2.6), (4.2, -.9, .4), .34), ln((4.2, -.9, .4), (4.3, -1.6, -1.8), .4), ln((2.6, -1.25, 3.0), (4.1, -2.2, .8), .3), ln((4.1, -2.2, .8), (3.8, -2.6, -1.0), .34), ln((1.35, 1.25, 3.3), (1.0, 3.2, 1.9), .26), ln((.36, 1.9, 3.1), (.45, 4.1, .2), .22), ln((1.9, 2.0, 2.7), (1.9, 3.9, .3), .24)])
facet = np.clip(np.maximum(.75 * masc, .8 * br * sm(3.9, 2.6, qx)) + .15 * swirl, 0, 1)
hd = np.clip(wh + we, 0, 1) * sm(-4.5, -2.5, qz); body = body * (1 - hd) + facet * hd
g = mixc(mixc(np.tile(GL, (len(P), 1)), np.tile(GM, (len(P), 1)), np.clip(body * 1.5 + .22, 0, 1)), np.tile(GD, (len(P), 1)), np.clip(body * 1.35 - .5, 0, 1))
# (hair by hair: tips pale, the lower layers warmer and darker)
# white: below a wandering line on the flanks, the bib, the legs but for a cap over the elbow and thigh, the muzzle and blaze
edge = 17.4 + 5.5 * n1 + 3.0 * n2 + 1.7 * np.sin(z * .38 + 1.0) + sm(4, 12, z) * -.6
white = sm(.5, -.5, y - edge)
bib = sm(-.6, .6, (z - 13.6) - .45 * (y - 21) * 1 - ax * .55 + 3 * n2 + 2 * n1) * sm(26.5, 23.0, y); white = np.maximum(white, bib * (1 - hd))
cap = sm(.6, -.4, np.linalg.norm((P - (0, 14.2, 9.6)) * (0, .34, .42), axis=1) - 1 + 1.1 * n2) * sm(1.8, 3.0, ax); white *= 1 - cap * (1 - hd)
hip = sm(.5, -.5, (np.linalg.norm((P - (0, 15.2, -9.8)) * (0, .150, .148), axis=1) - 1) * 1.6 + 1.6 * n2) * sm(1.2, 2.2, ax); white *= 1 - hip
knee = sm(.25, .65, wth) * sm(10.2, 12.0, y + 1.6 * n2) * sm(.8, 2.0, ax); white *= 1 - knee   # (the front of the thigh too: a pale edge there would stand out like a fin when it lies)
hock = sm(.4, -.2, np.linalg.norm(P - np.array([0, 7.8, -17.2]) * 1.0 - np.stack([x * 0 + x, 0 * y, 0 * z], 1), axis=1) - 1.0 + 1.2 * n2) * (whl > .3); white *= 1 - 0 * hock
white = np.maximum(white * (1 - wt), wt * sm(.88, .925, tl + .02 * n2))
blaze = sm(.10, -.10, qx - (.30 + .16 * np.clip(-qy + .5, -2.2, 9) + .10 * np.clip(-qy - 1.2, 0, 9) ** 2 * 2.2 + .55 * (n2 + n3 * .3) ))
muzz = sm(.25, -.25, qy + 1.75 + .55 * np.clip(qx - 1.1, 0, 9) ** 1.4 * .7 - .5 * n2 - 1.2 * n3 * .5); under = sm(-2.3, -3.1, qy + n2)
fw = np.clip(np.maximum.reduce([blaze * sm(2.9, 1.8, qy), muzz * sm(4.4, 3.4, qx + n2), under]), 0, 1) * sm(-3.5, -1.5, qz)
white = white * (1 - hd) + fw * hd * (1 - we)
col = mixc(g, np.tile(WH, (len(P), 1)), white)
# the bare parts: the nose, the eyes' rims, the lips, the ears' insides, the toes' pads under
P = P0; x, y, z = P.T; q = (P - B.HEAD) / B.HS; ax = np.abs(x); qx = np.abs(q[:, 0]); qy, qz = q[:, 1], q[:, 2]
def on_(name): i = [a for a, p in enumerate(B.P) if p['n'].rstrip('~') == name]; return np.min(np.stack([Da[:, a] for a in i], 1), 1)
Da = B.each(P, t, c, R, r, mm)
bare = np.zeros(len(P)); PK = lin('d98a80')
# (a small three-cornered nose, its groove down to the lips)
nw = .50 * np.clip((qy + 2.52) / .62, 0, 1) ** .62; nose = sm(.05, -.05, qx - nw) * sm(-1.62, -1.76, qy + .10 * qx) * (qz > 4.5); col = mixc(col, np.tile(lin('c98478'), (len(P), 1)), nose); bare = np.maximum(bare, nose)
nost = sm(.12, .04, np.hypot((qx - .27) * .8, qy + 2.12)) * (qz > 4.6); col = mixc(col, np.tile(lin('4a211c'), (len(P), 1)), nost * .8)
groove = sm(.07, .02, qx) * sm(-2.30, -2.45, qy) * sm(-3.35, -3.1, qy) * (qz > 4.2); col = mixc(col, np.tile(lin('8a5448'), (len(P), 1)), groove * .75); bare = np.maximum(bare, groove * .8)
e3 = np.stack([qx - 2.06, qy, qz - 2.28], 1); er = np.linalg.norm(e3, axis=1)
le = np.array(lensv := B.lensm(e3[:, 0] - .16 * e3[:, 2], e3[:, 1])); rim = sm(.17, .05, le) * (e3[:, 2] > .1) * (er < 1.75)
col = mixc(col, np.tile(lin('3a1d14'), (len(P), 1)), rim * .92); bare = np.maximum(bare, rim)
# (and the dark line from the inner corner down beside the nose)
tear = ln((1.18, -.52, 3.7), (.86, -1.05, 4.05), .16); col = mixc(col, np.tile(lin('5a2f20'), (len(P), 1)), np.clip(tear, 0, 1) * .75)
ring = sm(.46, .22, le) * (1 - rim) * (e3[:, 2] > 0) * (er < 2.1); col = mixc(col, np.tile(lin('f0dcc0'), (len(P), 1)), ring * .38)
# inside the mouth: what no light reaches from in front
hj = B.jt('jaw'); ma = np.arctan2(-(y - hj[1]), z - hj[2]) - B.drop(qx); mr = np.hypot(y - hj[1], z - hj[2]) / B.HS
ins = sm(.05, -.03, np.maximum((.325 - ma) * mr, (ma - .325 - np.radians(B.OPEN) * .93) * mr) - .06) * (hd > .5) * (mr > 1.8) * (qx < 1.55); lip = sm(.16, .06, np.maximum((.325 - ma) * mr, (ma - .325 - np.radians(B.OPEN) * .93) * mr)) * (hd > .5) * (mr > 1.8) * (qx < 1.7) * (1 - ins)
edge_ = sm(1.10, .72, qx); ins = ins * edge_; lip = lip * (.30 + .70 * edge_)   # (the fold at the mouth's corners is cheek, not mouth)
col = mixc(col, mixc(np.tile(lin('2c0c0e'), (len(P), 1)), np.tile(lin('b8625c'), (len(P), 1)), sm(2.2, 3.6, mr) * sm(4.6, 3.9, mr) * sm(1.0, .6, qx)), np.clip(ins, 0, 1)); col = mixc(col, np.tile(lin('4a2a24'), (len(P), 1)), lip * .85); bare = np.maximum(bare, np.maximum(ins, lip * .8))
b_, R_, Lh = B.ear_frame(); pe = np.stack([ax, y, z], 1) - b_; eu, ev, ew = (pe @ R_).T
inside = we * (np.einsum('ij,j->i', Ng * np.stack([np.sign(x), 0 * x + 1, 0 * x + 1], 1), R_[:, 2]) > .0) ; lo_ = np.clip(.34 - ev / Lh, 0, .69) / .69; hw_ = 2.15 * B.HS * (1 - np.clip(ev / Lh, 0, 1) ** 1.95) * (1 - np.where(eu > 0, .62, .42) * lo_ ** 2); er_ = np.abs(eu) / (hw_ + .05)
# (their backs: the coat's own warm ginger, darker to the rim and the tip)
rimd = np.clip(sm(.35, 1.0, er_) * .5 + sm(.45, 1.0, ev / Lh) * .7, 0, 1); col = mixc(col, mixc(np.tile(GM, (len(P), 1)), np.tile(GD, (len(P), 1)), np.clip(.02 + .55 * rimd + .3 * n2, 0, 1)), np.clip(we * (1 - np.clip(inside * 2, 0, 1)) * sm(-.1, .25, ev / Lh), 0, 1) * .85)
tuft = np.clip(sm(.25, -.55, eu / (hw_ + .05) + .55 * (clump - .5)) * sm(1.0, .72, ev / Lh) + sm(1.2, .0, ev) * sm(.7, .3, eu / (hw_ + .05)), 0, 1)
col = mixc(col, mixc(np.tile(lin('d9938a'), (len(P), 1)), np.tile(lin('f2ddd0'), (len(P), 1)), np.clip(tuft * .9 + .3 * (clump - .5), 0, 1)), inside * sm(1.0, .86, er_)); bare = np.maximum(bare, inside * (1 - tuft) * .9)
pads = np.clip(wfl + whl, 0, 1) * (Nn[:, 1] < -.72) * (y < 1.0); col = mixc(col, np.tile(lin('c77f78'), (len(P), 1)), pads); bare = np.maximum(bare, pads)
# the hairs' own light and dark
tip = .72 * fine + .14 * clump + .14 * big
sh = (.74 + .13 * white) + (.46 - .24 * white) * tip;   # (white hair hides its own shadows)
warm = np.stack([sh ** .80, sh, sh ** 1.22], 1)
col = col * (warm * (1 - bare[:, None]) + bare[:, None]); col *= (1 + .10 * n3[:, None])
# ---- how long the coat is (0..1 of the shells' reach): short on the face and legs, long on the breast, belly and tail
length = np.full(len(P), .72); length = np.where(z > 8, .72 + .28 * sm(20, 15, y), length); length += .15 * sm(15, 12, y) * (np.clip(wfl + whl + war + wth, 0, 1) < .4)
length = length * (1 - .55 * np.clip(wfl + whl, 0, 1)); length = length * (1 - wt) + .9 * wt * sm(1.0, .93, tl * .98)+ .0
fl = .16 + .55 * sm(1.0, 4.4, np.sqrt(qx ** 2 * .8 + (qz - 5.4) ** 2 * .55 + (qy * .5) ** 2)); length = length * (1 - hd) + fl * hd; length = np.where(we > .3, (.24 + .62 * inside * tuft) * (.62 + .38 * sm(.98, .74, er_)), length)
length *= 1 - bare; toes = np.clip((2.6 - y) / 1.5, 0, 1) * np.clip(wfl + whl, 0, 1); length *= 1 - .45 * toes
hair = np.clip(.80 * fine + .20 * clump, 0, 1); hair = even(hair)
say('painted')

def save(name, arr):
    # (the charts grown outwards, so a smaller mip never takes the black between them)
    im = np.zeros((N, N, arr.shape[1]), np.float32); im[on] = np.nan_to_num(arr); im = im[NEAR[0], NEAR[1]]
    Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(work, name), compress_level=1)
from scipy.ndimage import distance_transform_edt
NEAR = distance_transform_edt(~on, return_distances=False, return_indices=True)
save('coat.png', np.clip(col, 0, 1) ** (1 / 2.2)); save('fur.png', np.stack([hair, ao, np.clip(length, 0, 1)], 1)); say('saved')
