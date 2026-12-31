"""The inside of one fibre of the arm's muscle, laid bare by a window torn into its skin: data/mu_cell.bin (sets/mu_cell.js; where every number comes from: notes/mu_cell.md).
usage: node tools/forms/python.mjs packages/inside/src/models/mu_cell.py        (a minute)
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the heart cell's (ht_cell.py), so that both ways share one maker: thousandths of a millimetre, x along the fibre, z out of it, the fall's end at FALL.
How it is made: rods (myofibrils) of unequal width stand side by side as crowded things do (cell_parts.py, Rods): each the cell of one of many points, its corners rounded. All of them sway a little together, so none is ruled; each is a
little out of step with the next, as in the electron microscope. The outer layer is broken away in the middle, in a round, ragged hole, and here and there a rod of the next layer too: each broken end is a brush of its threads. The power
plants of such a muscle are thin and lie ACROSS the rods, a pair at each disc, one on either side of it, bent over the rods like fingers (Ogata and Yamasaki, notes/mu_cell.md); a few run along a furrow; some are broken open. Under the skin one nucleus, bedded in."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
MLINE = -20.; FALL = np.array([MLINE - .28, -2.9, 5.6], F); WIN = (-21.0, -2.6, 27.0, 11.0, .05); SAR = 2.6; NOTCH = .10; R = rng(23); KEY = np.array([.62, .60, .60])     # (as in ht_cell.py and sets/flesh.js; KEY: the lamp's side, as the fibre stands in the picture)
low = lambda y: (np.asarray(y) - FALL[1]) ** 2 / 56.; skin = lambda x, y: 7.35 - low(y); tear = Tear(WIN, skin); ZL = lambda k: MLINE + SAR / 2 + SAR * k     # (low: how far the fibre's round lets a place down; ZL: the discs; a rod's own are off by OFF)
NUC, NSIZE = np.array([-6.4, -3.9, 6.22]), np.array([4.9, 1.75, .62])
def place(x, y, z):     # (from flat to the fibre's round, and the sway all share, none at the fall; and the bed the nucleus lies in)
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)); g = 1 - np.exp(-((x - FALL[0]) / 8.) ** 2 - ((y - FALL[1]) / 5.) ** 2); u = y - FALL[1]
    dy = .17 * np.sin(.21 * x + .33 * u + 1.1) + .075 * np.sin(.55 * x - .8 * u + .4); dz = .07 * np.sin(.17 * x + .5 * u + 2.) + .05 * np.sin(.43 * x + 1.2 * u)
    bed = .34 * np.exp(-(((x - NUC[0]) / 5.0) ** 2 + ((y - NUC[1]) / 1.9) ** 2) ** 1.5); return np.stack([x, y + g * dy, z - low(y) + g * dz - bed], -1)
# layers that follow the skin: 0 the one we end on, 1 over it at the window's ends and sides, -1 under it. (y, z) as if the fibre were flat
WIDE, DEEP = 1.10, .93; P, LAY, SZ = [], [], []
for l in (2, 1, 0, -1, -2):
    s = np.clip(R.normal(1, .16, 31), .70, 1.30); m = 15
    if l == 0: s[m - 1:m + 2] = (1.0, 1.0, 1.04); s[m - 2], s[m + 2] = .86, 1.12
    y = np.r_[0, np.cumsum((s[1:] + s[:-1]) / 2)] * WIDE; y = y - y[m] + (0 if l == 0 else (l % 2) * .5 * WIDE + R.normal(0, .08))
    for i in range(31): P.append((FALL[1] + y[i], 5.6 + NOTCH - .54 + l * DEEP)); LAY.append(l); SZ.append(s[i])
P, LAY, SZ = np.array(P), np.array(LAY), np.array(SZ); n = len(P); own = int(np.argmin(np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16))); far = np.clip((np.hypot(*(P - P[own]).T) - 1.3) / 1.2, 0, 1); P[:, 1] += R.normal(0, .065, n) * far
near = np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16) < 1.75; RAD = np.clip(R.normal(.655, .02, n) * SZ, .46, .84); RAD[own] = .600; CH = np.round(R.random(n) * 200 + 20); CH[near] = 243. + np.arange(near.sum()) % 7; CH[own] = 250.     # (243 to 249: those round the one that opens stay bare there, sets/flesh_cell.js)
OFF = R.normal(0, .060, n) + np.where(R.random(n) < .30, R.choice([-1, 1], n) * R.uniform(.13, .26, n), 0); OFF = np.where(near, np.clip(OFF, -.09, .09), OFF); OFF[own] = 0
S = Rods(P, SZ, RAD, place, ZL, SAR, MLINE); out = []; W1 = Noise(77)
def rod(i, a, b, ends=(0, 0), step=15.5, relief=False):
    """One rod from a to b. relief: near by it is a trace thinner in its pale bands. ends: 1 where it broke: a ragged rim, a sunk face, and on it a brush of its threads, torn at different lengths."""
    if i == own: return [S.rod(i, a, b, CH[i], OFF[i], ends, own=True, fine=lambda x: 2 if abs(x - FALL[0]) < 7 else 1 if abs(x - FALL[0]) < 14 else 0)]
    th = np.radians(np.arange(-16, 197, step)); m = len(th); r = S.outline(i, th); x = [a, b]; o = OFF[i]; T = []
    for q in range(-14, 13):
        v = ZL(q) + o; x += [v, v + SAR / 2] if abs(v - FALL[0]) < 9 else [v]
        if relief: x += [v - .56, v - .44, v - .08, v + .08, v + .44, v + .56]
    x = np.unique(np.round([v for v in x if v in (a, b) or a + .34 < v < b - .34], 4)); e0 = [(b, -1)] * ends[1] + [(a, 1)] * ends[0]; x = np.unique(np.r_[x, [v + g * d for v, g in e0 for d in (.05, .28)]])
    f = np.abs(((x - o - ZL(0)) / SAR + .5) % 1 - .5) * SAR; k = np.where(relief & (f > .07) & (f < .5), .955, 1.) if relief else np.ones(len(x)); dr = np.gradient(r, th); ny, nz = r * np.cos(th) + dr * np.sin(th), r * np.sin(th) - dr * np.cos(th); l = np.hypot(ny, nz); V, N = [], []
    for v, kk in zip(x, k):
        dx = np.zeros(m); s = kk
        for w, g in e0:
            t = np.clip(1 - np.abs(v - w) / .30, 0, 1); jag = .11 * W1(np.stack([np.cos(th) * 3.1 + i, np.sin(th) * 3.1, 0 * th + w], 1).astype(F)) + .05 * W1(np.stack([np.cos(th) * 9. + i, np.sin(th) * 9., 0 * th + w], 1).astype(F)); dx += t * jag; s = s * (1 - .05 * t * t)
        V.append(place(v + dx, P[i][0] + s * r * np.cos(th), P[i][1] + s * r * np.sin(th))); N.append(np.stack([0 * th, ny / l, nz / l], 1))
    q = np.arange(len(x) - 1)[:, None] * m; j = np.arange(m - 1)[None]; I = np.concatenate([np.stack([q + j, q + m + j, q + j + 1], -1).reshape(-1, 3), np.stack([q + j + 1, q + m + j, q + m + j + 1], -1).reshape(-1, 3)]); V, N = np.concatenate(V), np.concatenate(N); X = np.repeat(x, m); TH = np.tile(th, len(x))
    uv = lambda X, th: np.stack([((X - ZL(0) - o) / SAR + 32) / 64, np.clip(((th - np.pi / 2) * RAD[i] * .92) / 8 + .5, 0, 1)], 1); put = lambda V, I, N, X, th, side, w: Mesh(V, faced(V, I, N), N).set(kind=np.stack([np.zeros(len(V)), np.broadcast_to(side, len(V)) * 1., np.full(len(V), CH[i]), np.full(len(V), float(w))], 1), uv=uv(X, th)); out = [put(V, I, N, X, TH, 0., 0.)]
    for v, g in e0:
        g = -g; t2 = np.linspace(0, 2 * np.pi, 18, endpoint=False); r2 = S.outline(i, t2) * .97; c, s = np.cos(t2), np.sin(t2); C = np.concatenate([place([v - g * .10], [P[i][0]], [P[i][1]])] + [place(np.full(18, v - g * h), P[i][0] + f * r2 * c, P[i][1] + f * r2 * s) for f, h in ((.55, .09), (.93, .10))]); j = np.arange(18); k = (j + 1) % 18
        out.append(put(C, np.concatenate([np.stack([0 * j, 1 + j, 1 + k], 1), np.stack([1 + j, 19 + j, 1 + k], 1), np.stack([1 + k, 19 + j, 19 + k], 1)]), np.tile([float(g), 0, 0], (37, 1)), np.full(37, v), np.full(37, np.pi / 2), 255., 160.))
        d = .100 if abs(P[i][0] - FALL[1]) < 3.6 else .125 if abs(P[i][0] - FALL[1]) < 6 else .160; gy, gz = np.meshgrid(np.arange(-9, 10) * d, np.arange(-9, 10) * d * .87); gy = gy + (np.arange(19)[:, None] % 2) * d / 2; Y = np.stack([gy.ravel(), gz.ravel()], 1) + R.normal(0, .018, (361, 2)); rr = np.hypot(*Y.T); Y = Y[rr < S.outline(i, np.arctan2(Y[:, 1], Y[:, 0])) * .95 - .01]; nt = len(Y)     # (the brush: bundles of threads)
        clump = W1(np.c_[Y * 3.4 + i * 1.7, np.full(nt, v)].astype(F)); h = np.clip(.05 + .17 * clump + .11 * R.exponential(1., nt), .015, .46); lean = Y * .10 + R.normal(0, .10, (nt, 2)); w = R.uniform(.028, .043, nt) * d / .100; ph = R.random(nt) * 6.28; a3 = ph[:, None] + np.arange(3)[None] * 2.0944
        rings = [np.stack([np.broadcast_to((v + g * z)[:, None] if np.ndim(z) else v + g * z, (nt, 3)), P[i][0] + Y[:, :1] + lean[:, :1] * np.reshape(z, (-1, 1)) + (w * f)[:, None] * np.cos(a3), P[i][1] + Y[:, 1:] + lean[:, 1:] * np.reshape(z, (-1, 1)) + (w * f)[:, None] * np.sin(a3)], -1) for z, f in ((-.14, 1.), (h, .72))]
        tip = np.stack([v + g * (h + .02), P[i][0] + Y[:, 0] + lean[:, 0] * h, P[i][1] + Y[:, 1] + lean[:, 1] * h], -1)[:, None]; Q = np.concatenate(rings + [tip], 1); nn = np.stack([0 * a3, np.cos(a3), np.sin(a3)], -1); NN = np.concatenate([nn, norm(nn + [g * .5, 0, 0]), np.broadcast_to([float(g), 0, 0], (nt, 1, 3))], 1)
        J = np.array([[0, 3, 1], [1, 3, 4], [1, 4, 2], [2, 4, 5], [2, 5, 0], [0, 5, 3], [3, 6, 4], [4, 6, 5], [5, 6, 3]]); I2 = (np.arange(nt)[:, None, None] * 7 + J[None]).reshape(-1, 3); Q = Q.reshape(-1, 3); out.append(put(place(*Q.T), I2, NN.reshape(-1, 3), Q[:, 0], np.pi / 2 + (Q[:, 1] - P[i][0]) / RAD[i], 0., 160.))
    return out
END = {}; ragged = lambda s: float(np.clip(R.normal(0, 1.0), -1.6, 1.6)); at9 = lambda k: ZL(k) + float(R.choice([.30, .42, .55, 1.0, 1.25]))     # (a rod breaks in its pale band as a rule, or at the dark one's edge)
for i in range(n):
    l, dy = LAY[i], P[i][0] - FALL[1]
    if abs(dy) > 13.2 or l in (2, -2): continue
    step = 13.5 if abs(dy) < 3.4 else 15.5 if abs(dy) < 7 else 19.; go = lambda a, b, ends=(0, 0): out.extend(rod(i, a, b, ends, step, abs(dy) < 3.0 and l == 0)); END.setdefault(i, [])
    if l == -1:
        if min(abs(dy - 5.6), abs(dy + 6.4)) < 1.7: go(-34., 2.); END[i].append((-34., 2.))
        continue
    if l == 0 and (4.7 < dy < 6.3 or -6.9 < dy < -5.9): a, b = at9(-3 if dy > 0 else -1), at9(3 if dy > 0 else 5); go(-52, a, (0, 1)); go(b, 11., (1, 0)); END[i] += [(-52, a), (b, 11.)]; continue     # (two holes one looks a layer deeper through)
    if l == 0 or abs(dy) > 9.0: go(-52, 11.); END[i].append((-52, 11.)); continue     # (the layer over it: at the sides whole; in the middle it stops, in a round, ragged hole)
    e = (dy / 9.4) ** 2; a, b = at9(int(round(-5.4 + 3.2 * e + 1.1 * R.normal() - (abs(dy) < 2.2)))), at9(int(round(5.2 - 3.0 * e + 1.1 * R.normal()))); b = max(b, ZL(3) + .4); go(-52, a, (0, 1)); go(b, 11., (1, 0)); END[i] += [(-52, a), (b, 11.)]
say(len(END), 'rods', sum(m.tris for m in out), 'triangles'); o0 = len(out)
# ---- the power plants
def over(l, r):     # (how high a thing of half thickness r lies on this layer, across it: over each rod's crest, down into each furrow, the corners taken off)
    y = np.linspace(FALL[1] - 14, FALL[1] + 14, 1400); h = np.full(1400, -9.); t = np.radians(np.arange(4, 177, 3.))
    for i in np.where(LAY == l)[0]: q = S.outline(i, t) + r; a = P[i][0] + q * np.cos(t); o = np.argsort(a); h = np.maximum(h, np.interp(y, a[o], (P[i][1] + q * np.sin(t))[o], -9., -9.))
    k = np.exp(-.5 * (np.arange(-14, 15) * .02 / .12) ** 2); h = np.convolve(np.pad(h, 14, 'edge'), k / k.sum(), 'valid'); return lambda v: np.interp(v, y, h)
HIGH = {l: over(l, .055) for l in (0, 1)}
def plant(C, rx, rz, chance, cut=None, nv=8):
    """One of them: a soft tube along C (flat places), half as wide as rx along the fibre and rz out of it, its ends round. cut: opened at this height: a flat face; what its corners carry says how far in from its rim (sets/flesh_cell.js: two skins and a slit)."""
    C = np.asarray(C, float); k = len(C); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L = l[-1]; T = norm(np.gradient(C, axis=0)); up = np.array([0, 0, 1.]) - T * T[:, 2:3]; up = norm(up); side = np.cross(T, up); e = np.minimum(l, L - l) / rx; w = np.sqrt(np.clip(1 - np.clip(1 - e, 0, 1) ** 2.2, 0, 1)); w = w * (1 + .13 * np.sin(l * 5. + chance)); K, V, N = [], [], []
    for q in range(k):
        a = np.linspace(0, 2 * np.pi, nv, endpoint=False) + .0; c, s = np.cos(a), np.sin(a); v = C[q] + side[q] * (rx * w[q] * c)[:, None] + up[q] * (rz * w[q] * s)[:, None]; g = norm(side[q] * (c / rx)[:, None] + up[q] * (s / rz)[:, None]); en = np.clip(1 - e[q], 0, 1) ** 2 * (1 if q > k / 2 else -1); V.append(v); N.append(norm(g * np.sqrt(1 - .96 * en * en) + T[q] * en)); K.append(np.zeros(nv))
    V, N = np.concatenate(V), np.concatenate(N); q = np.arange(k - 1)[:, None] * nv; j = np.arange(nv)[None]; j2 = (j + 1) % nv; I = np.concatenate([np.stack([q + j, q + nv + j, q + j2], -1).reshape(-1, 3), np.stack([q + j2, q + nv + j, q + nv + j2], -1).reshape(-1, 3)]); K = np.zeros(len(V)); m = [(V, I, N, K)]
    if cut is not None:     # (its face: a net of its own across each ring's opening)
        A = []; f = np.linspace(-1, 1, 7)
        for q in range(k):
            h = (cut - C[q][2]) / max(up[q][2], .4); z = rz * w[q]; b = rx * w[q] * np.sqrt(max(1 - (h / z) ** 2, 0)) if z > 1e-4 and h < z else 0
            if h < -.5 * z: b = 0
            A.append((q, h, b))
        A = [x for x in A if x[2] > .02]
        if len(A) > 2:
            V[:, 2] = np.minimum(V[:, 2], cut - .004); FV = np.concatenate([C[q] + up[q] * h + side[q] * (b * f)[:, None] for q, h, b in A]); FV[:, 2] = cut; na = len(A); edge = np.array([[min(b * (1 - abs(x)), abs(l[q] - l[A[0][0]]), abs(l[A[-1][0]] - l[q])) for x in f] for q, h, b in A]).ravel(); FK = 255 * (.44 + .56 * np.clip(edge / .055, 0, 1)); q = np.arange(na - 1)[:, None] * 7; j = np.arange(6)[None]
            m.append((FV, np.concatenate([np.stack([q + j, q + 7 + j, q + j + 1], -1).reshape(-1, 3), np.stack([q + j + 1, q + 7 + j, q + 8 + j], -1).reshape(-1, 3)]), np.tile([0, 0, 1.], (len(FV), 1)), FK))
    out = []
    for V, I, N, K in m: I = faced(V, I, N); I = I[(N[I][:, :, 2] > -.45).any(1)]; W = place(*V.T); out.append(tidy(Mesh(W, I, N, k=K)))
    m = join(out); return m.set(kind=np.stack([np.ones(len(m.pos)), m.at.pop('k'), np.full(len(m.pos), float(chance)), np.zeros(len(m.pos))], 1), uv=np.zeros((len(m.pos), 2)))
ends9 = lambda a, b, n, r: np.unique(np.r_[np.linspace(a + .8 * r, b - .8 * r, max(n - 4, 2)), a, a + .10 * r, a + .36 * r, b - .36 * r, b - .10 * r, b]) if b - a > 1.7 * r else (a + b) / 2 + max(b - a, 1.9 * r) / 2 * -np.cos(np.linspace(0, np.pi, 9))     # (close together where it rounds off)
there = lambda i, x: any(a + .2 < x < b - .2 for a, b in END.get(i, []))
count = [0, 0, 0]
for l in (0, 1):
    L0 = sorted([i for i in np.where(LAY == l)[0] if abs(P[i][0] - FALL[1]) < 11], key=lambda i: P[i][0])
    for a, b in zip(L0[:-1], L0[1:]):
        y = (P[a][0] + RAD[a] + P[b][0] - RAD[b]) / 2
        for k in range(-13, 11):
            z0 = ZL(k) + (OFF[a] + OFF[b]) / 2
            if z0 < -50 or z0 > 8 or (own in (a, b) and abs(z0 - MLINE) < 2.2) or tear(z0, y) > .04 or not (there(a, z0) and there(b, z0)): continue
            if R.random() < .40:
                c0, span = y + R.normal(0, .10), R.choice([.36, .56, .85, 1.5], p=[.30, .38, .24, .08]) * R.uniform(.85, 1.2); lone = R.random() < .14; first = R.choice([-1, 1])
                for s in (-1, 1):
                    if lone and s == first: continue
                    w = span * R.uniform(.62, 1.25); m0 = c0 + R.normal(0, .09); lo, hi = m0 - w / 2, m0 + w / 2
                    if own in (a, b) or near[a] or near[b]:     # (the rod one goes on into stays free there)
                        if abs(z0 - MLINE) < 3.4: lo, hi = (max(lo, FALL[1] + .52), max(hi, FALL[1] + .9)) if y > FALL[1] else (min(lo, FALL[1] - .9), min(hi, FALL[1] - .52))
                    rx, rz = R.uniform(.105, .155), R.uniform(.095, .125); ns = int(np.clip(round((hi - lo) / .11), 6, 17)); yy = ends9(lo, hi, ns + 2, rx); x = z0 + s * (.275 + R.normal(0, .02)) + .03 * np.sin(yy * 5. + k) + (yy - m0) * R.normal(0, .06); zz = HIGH[l](yy) + (rz - .055) * .7 - .035
                    cut = None
                    if R.random() < .30 and abs(z0 - FALL[0]) < 17: cut = float(np.max(zz)) + rz * R.uniform(-.2, .15)
                    out.append(plant(np.stack([x, yy, zz], 1), rx, rz, np.round(R.uniform(20, 235)), cut, 7 if abs(z0 - FALL[0]) < 7 else 6)); count[0] += 1; count[2] += cut is not None
            if R.random() < .07 and there(a, z0 + SAR) and there(b, z0 + SAR) and not (min(abs(z0 - MLINE), abs(z0 + SAR - MLINE)) < 2.7 and (near[a] or near[b])):     # (and one along the furrow, from one disc to the next)
                x = ends9(z0 + .20, z0 + SAR * R.choice([.55, 1., 1.]) - .20, 14, .12); yy = y + .05 * np.sin(x * 2.2 + k); rz = R.uniform(.07, .10); out.append(plant(np.stack([x, yy, HIGH[l](yy) - .035 + .015 * np.sin(x * 3.)], 1), rz * 1.15, rz, np.round(R.uniform(20, 235)))); count[1] += 1
for q in range(12):     # (more of them at the nucleus's two ends, where there is room under the skin)
    s = -1 if q % 2 else 1; x = NUC[0] + s * (NSIZE[0] + R.uniform(-.7, 1.5)); y = NUC[1] + R.normal(0, .75) - .05 * s * 4; a = R.normal(0, .35); h = R.uniform(.25, .5); u = ends9(-h, h, 8, .14); yy = y + u * np.sin(a); out.append(plant(np.stack([x + u * np.cos(a), yy, HIGH[0](yy) + .05 + .06 * R.random() + 0 * u], 1), .14, .12, np.round(R.uniform(20, 235))))
say(count, 'power plants (across, along, of them open)', sum(m.tris for m in out[o0:]), 'triangles')
def lip(n=420):
    """The skin's edge where it tore: thin, rolled outward on itself, more here, less there, with a ragged edge. Its foot goes down under the skin round the window, and its inner side far down behind what lies in it: no slot stays open on either side."""
    N1, N2, N3 = Noise(3), Noise(14), Noise(25); a = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.stack([np.cos(a), np.sin(a), 0 * a], 1); roll = np.clip(.95 + .75 * N1((c * 4.3).astype(F)) + .35 * N2((c * 11.).astype(F)), .25, 2.0); rag = .10 * N3((c * 17.).astype(F)) + .06 * N1((c * 41.).astype(F))
    k = Tear.edge(a); ex, ey = WIN[2] * k * np.cos(a), WIN[3] * k * np.sin(a); tx, ty = np.roll(ex, -1) - np.roll(ex, 1), np.roll(ey, -1) - np.roll(ey, 1); l = np.hypot(tx, ty); nx, ny = ty / l, -tx / l; V, K = [], []
    for o, z, r, w, k9 in ((2.2, -1.2, 0, 0, 0), (1.5, -.35, 0, 0, 0), (1.05, -.03, 0, 0, 0), (.42, .035, .55, .6, 40), (.40, .075, .60, 1., 150), (.36, .150, .50, .5, 235), (.24, .200, .35, .2, 255), (.10, .175, .15, 0, 225), (.0, .095, .03, 0, 150), (-.03, .0, 0, 0, 90), (.0, -.15, 0, 0, 40), (.10, -.55, 0, 0, 0), (.34, -1.3, 0, 0, 0), (.90, -2.6, 0, 0, 0)):     # (out from the tear, up, how much the roll adds to both, how ragged, how far one looks on its inner side)
        d = o + r * (roll - .6) + w * rag; x, y = WIN[0] + ex + nx * d, WIN[1] + ey + ny * d; y = y + WIN[4] * (x - WIN[0]); V.append(np.stack([x, y, skin(x, y) + z * (np.clip(.45 + .75 * roll, .5, 1.8) if z > .05 else 1)], 1)); K.append(np.full(n, float(k9)))
    I = Tear.rings(len(V), n); m9 = len(V); V = np.concatenate(V).astype(F); m = Mesh(V, I); m = m if m.nrm[6 * n:8 * n, 2].mean() > 0 else Mesh(V, I[:, ::-1]); return m.set(kind=np.stack([np.full(len(V), 5.), np.concatenate(K), np.zeros(len(V)), np.zeros(len(V))], 1), uv=np.zeros((len(V), 2)))
out += [nucleus(NUC, NSIZE, lambda x, y, z: np.stack([x, y, z - low(y)], -1), .05, -.012), lip()]
META = {'mline': MLINE, 'fall': FALL.tolist(), 'notch': NOTCH, 'win': WIN}
def front(m):     # (what stands before the rest is drawn first, layer by layer: so what it hides costs nothing; the brushes last, for from further off, where a thread is less than a dot, they are left out: sets/mu_cell.js)
    I = m.idx.reshape(-1, 3); c = m.pos[I].mean(1); h = c[:, 2] + low(c[:, 1]); h[m.at['kind'][I[:, 0], 0] == 5] = 9; k = m.at['kind'][I[:, 0]]; h[(k[:, 0] == 0) & (k[:, 1] == 0) & (k[:, 3] == 160)] = -200; META['brush'] = int((h == -200).sum()); say('brushes', META['brush'], 'power plants', int((k[:, 0] == 1).sum()), 'rods', int((k[:, 0] == 0).sum()) - META['brush']); E9 = (99, 6.2, 5.6, 5.2, -99, -999); return join([cache_order(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at))) for a, b in zip(E9, E9[1:]) for ok in [(h < a) & (h >= b)] if ok.any()])
def light(m):     # (a smaller file: what lies over 6 um off is seen from further off only, so its places go in steps of 15 millionths of a millimetre; the leaning in steps of half a degree and the shade in steps of a sixtieth, everywhere)
    lo = m.pos.min(0); st = (m.pos.max(0) - lo) / 65535 * 16; g = (np.hypot(*(m.pos - FALL)[:, :2].T) > 6) & (m.at['kind'][:, 2] != CH[own]); m.pos[g] = (lo + np.round((m.pos[g] - lo) / st) * st).astype(F)
    for k in ('ao', 'key', 'thin'): m.at[k] = np.where(g, np.round(m.at[k] * 31) / 31, np.round(m.at[k] * 63) / 63)
    m.at['uv'] = np.where(g[:, None], np.round(m.at['uv'] * np.array([8192, 512])) / np.array([8192, 512]), m.at['uv'])
    q = m.nrm / np.abs(m.nrm).sum(1, keepdims=True); o = q[:, :2].copy(); b = q[:, 2] < 0; o[b] = (1 - np.abs(q[b][:, [1, 0]])) * np.where(q[b][:, :2] >= 0, 1, -1); o = np.round(o * 127) / 127; z = 1 - np.abs(o).sum(1); v = np.c_[o, z]; b = z < 0; v[b, :2] = (1 - np.abs(o[b][:, [1, 0]])) * np.where(o[b] >= 0, 1, -1); m.nrm = norm(v).astype(F)
finish(__file__, 'mu_cell', out, tear, FALL, KEY, META, keep=.13, light=light, order=front)
