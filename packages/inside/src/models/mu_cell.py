"""The inside of one fibre of the arm's muscle, laid bare by a window torn into its skin: data/mu_cell.bin (sets/mu_cell.js; where every number comes from: notes/mu_cell.md).
usage: node tools/forms/python.mjs packages/inside/src/models/mu_cell.py        (a minute)
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the heart cell's (ht_cell.py), so that both ways share one maker: thousandths of a millimetre, x along the fibre, z out of it, the fall's end at FALL.
How it is made: rods (myofibrils) of unequal width stand side by side as crowded things do (cell_parts.py, Rods): each the cell of one of many points, its corners rounded. All of them sway a little together, so none is ruled; each is a
little out of step with the next, as in the electron microscope. The outer layer is broken away in the middle, in a round, ragged hole, and here and there a rod of the next layer too: each broke at a disc, where such a rod parts, and its end is a rough face. The power
plants of such a muscle lie by the discs, a pair at each, one on either side of it: bedded half their depth in the furrow between two rods, many bent out of it over a rod's back, close on its skin (Ogata and Yamasaki, notes/mu_cell.md); a few run along a furrow; some are broken open. Under the skin one nucleus, bedded in."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
MLINE = -20.; FALL = np.array([MLINE - .28, -2.9, 5.6], F); WIN = (-21.0, -2.6, 33.0, 13.2, .05); SAR = 2.6; NOTCH = .10; R = rng(23); KEY = np.array([.62, .60, .60])     # (as in ht_cell.py and sets/flesh.js; KEY: the lamp's side, as the fibre stands in the picture)
low = lambda y: (np.asarray(y) - FALL[1]) ** 2 / 56.; skin = lambda x, y: 7.35 - low(y); tear = Tear(WIN, skin); ZL = lambda k: MLINE + SAR / 2 + SAR * k     # (low: how far the fibre's round lets a place down; ZL: the discs; a rod's own are off by OFF)
NUC, NSIZE = np.array([-6.4, -3.9, 6.22]), np.array([4.9, 1.75, .62])
def place(x, y, z):     # (from flat to the fibre's round, and the sway all share, none at the fall; and the bed the nucleus lies in)
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)); g = 1 - np.exp(-((x - FALL[0]) / 8.) ** 2 - ((y - FALL[1]) / 5.) ** 2); u = y - FALL[1]
    dy = .17 * np.sin(.21 * x + .33 * u + 1.1) + .075 * np.sin(.55 * x - .8 * u + .4); dz = .07 * np.sin(.17 * x + .5 * u + 2.) + .05 * np.sin(.43 * x + 1.2 * u)
    bed = .34 * np.exp(-(((x - NUC[0]) / 5.0) ** 2 + ((y - NUC[1]) / 1.9) ** 2) ** 1.5); return np.stack([x, y + g * dy, z - low(y) + g * dz - bed], -1)
# layers that follow the skin: 0 the one we end on, 1 over it at the window's ends and sides, -1 under it. (y, z) as if the fibre were flat
WIDE, DEEP = 1.10, .93; P, LAY, SZ = [], [], []
for l in (2, 1, 0, -1, -2):
    s = np.clip(R.normal(1, .25, 31), .60, 1.50); m = 15
    if l == 0: s[m - 1:m + 2] = (1.0, 1.0, 1.04); s[m - 2], s[m + 2] = .86, 1.12
    y = np.r_[0, np.cumsum((s[1:] + s[:-1]) / 2)] * WIDE; y = y - y[m] + (0 if l == 0 else (l % 2) * .5 * WIDE + R.normal(0, .08))
    for i in range(31): P.append((FALL[1] + y[i], 5.6 + NOTCH - .54 + l * DEEP)); LAY.append(l); SZ.append(s[i])
P, LAY, SZ = np.array(P), np.array(LAY), np.array(SZ); n = len(P); own = int(np.argmin(np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16))); far = np.clip((np.hypot(*(P - P[own]).T) - 1.3) / 1.2, 0, 1); P[:, 1] += R.normal(0, .065, n) * far
near = np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.16) < 1.75; RAD = np.clip(R.normal(.655, .02, n) * SZ, .42, .98); RAD[own] = .600; CH = np.round(R.random(n) * 200 + 20); CH[near] = 243. + np.arange(near.sum()) % 7; CH[own] = 250.     # (243 to 249: those round the one that opens stay bare there, sets/flesh_cell.js)
OFF = R.normal(0, .060, n) + np.where(R.random(n) < .30, R.choice([-1, 1], n) * R.uniform(.13, .26, n), 0); OFF = np.where(near, np.clip(OFF, -.09, .09), OFF); OFF[own] = 0
S = Rods(P, SZ, RAD, place, ZL, SAR, MLINE); out = []; W1 = Noise(77)
from scipy.ndimage import gaussian_filter1d
def rod(i, a, b, ends=(0, 0), step=15.5, relief=False):
    """One rod from a to b. relief: near by it is a trace thinner in its pale bands. ends: 1 where it broke, at a disc: a ragged rim and a rough face, as if crumbled."""
    if i == own: return [S.rod(i, a, b, CH[i], OFF[i], ends, own=True, fine=lambda x: 2 if abs(x - FALL[0]) < 7 else 1 if abs(x - FALL[0]) < 14 else 0)]
    th = np.radians(np.arange(-16, 197, step)); m = len(th); r = S.outline(i, th); x = [a, b]; o = OFF[i]; T = []
    for q in range(-18, 17):
        v = ZL(q) + o; x += [v, v + SAR / 2] if abs(v - FALL[0]) < 9 else [v]
        if relief: x += [v - .56, v - .44, v - .08, v + .08, v + .44, v + .56]
    x = np.unique(np.round([v for v in x if v in (a, b) or a + .34 < v < b - .34], 4)); e0 = [(b, -1)] * ends[1] + [(a, 1)] * ends[0]; x = np.unique(np.r_[x, [v + g * d for v, g in e0 for d in (.05, .28)]])
    f = np.abs(((x - o - ZL(0)) / SAR + .5) % 1 - .5) * SAR; k = np.where(relief & (f > .07) & (f < .5), .955, 1.) if relief else np.ones(len(x)); dr = np.gradient(r, th); ny, nz = r * np.cos(th) + dr * np.sin(th), r * np.sin(th) - dr * np.cos(th); l = np.hypot(ny, nz); V, N = [], []
    for v, kk in zip(x, k):
        dx = np.zeros(m); s = kk
        for w, g in e0:
            t = np.clip(1 - np.abs(v - w) / .30, 0, 1); jag = .07 * W1(np.stack([np.cos(th) * 3.1 + i, np.sin(th) * 3.1, 0 * th + w], 1).astype(F)) + .04 * W1(np.stack([np.cos(th) * 9. + i, np.sin(th) * 9., 0 * th + w], 1).astype(F)); dx += t * jag; s = s * (1 - .05 * t * t)
        V.append(place(v + dx, P[i][0] + s * r * np.cos(th), P[i][1] + s * r * np.sin(th))); N.append(np.stack([0 * th, ny / l, nz / l], 1))
    q = np.arange(len(x) - 1)[:, None] * m; j = np.arange(m - 1)[None]; I = np.concatenate([np.stack([q + j, q + m + j, q + j + 1], -1).reshape(-1, 3), np.stack([q + j + 1, q + m + j, q + m + j + 1], -1).reshape(-1, 3)]); V, N = np.concatenate(V), np.concatenate(N); X = np.repeat(x, m); TH = np.tile(th, len(x))
    uv = lambda X, th: np.stack([((X - ZL(0) - o) / SAR + 32) / 64, np.clip(((th - np.pi / 2) * RAD[i] * .92) / 8 + .5, 0, 1)], 1); put = lambda V, I, N, X, th, side, w: Mesh(V, faced(V, I, N), N).set(kind=np.stack([np.zeros(len(V)), np.broadcast_to(side, len(V)) * 1., np.full(len(V), CH[i]), np.full(len(V), float(w))], 1), uv=uv(X, th)); out = [put(V, I, N, X, TH, 0., 0.)]
    for v, g in e0:
        g = -g; m2 = 22; t2 = np.linspace(0, 2 * np.pi, m2, endpoint=False); r2 = S.outline(i, t2) * .97; c, s = np.cos(t2), np.sin(t2); C, NN = [], []
        for f in (.0, .28, .52, .76, .95):     # (the face: threads that parted a little higher here and lower there, in clumps)
            def top(f2, t3): a, b = f2 * np.interp(t3 % 6.2832, np.r_[t2, 6.2832], np.r_[r2, r2[0]]) * np.cos(t3), f2 * np.interp(t3 % 6.2832, np.r_[t2, 6.2832], np.r_[r2, r2[0]]) * np.sin(t3); q9 = np.stack([a + i * 1.7, b, 0 * a + v], 1).astype(F); return a, b, .05 * (1 - f2 * f2) + .085 * W1(q9 * F(4.2)) + .045 * W1(q9 * F(9.)) - .02
            t3 = t2 if f else t2[:1]; a, b, h = top(np.full(len(t3), f), t3); C.append(place(v + g * h, P[i][0] + a, P[i][1] + b)); e9 = .02; hy = (top(np.hypot(a + e9, b) / np.interp(np.arctan2(b, a + e9) % 6.2832, np.r_[t2, 6.2832], np.r_[r2, r2[0]]), np.arctan2(b, a + e9))[2] - h) / e9; hz = (top(np.hypot(a, b + e9) / np.interp(np.arctan2(b + e9, a) % 6.2832, np.r_[t2, 6.2832], np.r_[r2, r2[0]]), np.arctan2(b + e9, a))[2] - h) / e9; NN.append(norm(np.stack([np.full(len(t3), float(g)), -hy, -hz], 1)))
        j = np.arange(m2); k = (j + 1) % m2; tri = [np.stack([0 * j, 1 + j, 1 + k], 1)] + [q for n9 in range(3) for q in (np.stack([1 + m2 * n9 + j, 1 + m2 * n9 + m2 + j, 1 + m2 * n9 + k], 1), np.stack([1 + m2 * n9 + k, 1 + m2 * n9 + m2 + j, 1 + m2 * n9 + m2 + k], 1))]; n8 = 1 + 4 * m2
        out.append(put(np.concatenate(C), np.concatenate(tri), np.concatenate(NN), np.full(n8, v), np.full(n8, np.pi / 2), 255., 160.))
    return out
END = {}; ragged = lambda s: float(np.clip(R.normal(0, 1.0), -1.6, 1.6)); at9 = lambda k, i: ZL(k) + OFF[i] + float(R.normal(0, .025))     # (a rod breaks at a disc as a rule, clean across)
for i in range(n):
    l, dy = LAY[i], P[i][0] - FALL[1]
    if abs(dy) > 15.8 or l in (2, -2): continue
    step = 13.5 if abs(dy) < 3.4 else 15.5 if abs(dy) < 7 else 19.; go = lambda a, b, ends=(0, 0): out.extend(rod(i, a, b, ends, step, abs(dy) < 3.0 and l == 0)); END.setdefault(i, [])
    if l == -1:
        if min(abs(dy - 5.6), abs(dy + 6.4)) < 1.7: go(-40., 4.); END[i].append((-40., 4.))
        continue
    if l == 0 and (4.7 < dy < 6.3 or -6.9 < dy < -5.9): a, b = at9(-3 if dy > 0 else -1, i), at9(3 if dy > 0 else 5, i); go(-62, a, (0, 1)); go(b, 20., (1, 0)); END[i] += [(-62, a), (b, 20.)]; continue     # (two holes one looks a layer deeper through)
    if l == 0 or abs(dy) > 11.0: go(-62, 20.); END[i].append((-62, 20.)); continue     # (the layer over it: at the sides whole; in the middle it stops, in a round, ragged hole)
    e = (dy / 11.4) ** 2; a, b = at9(int(round(-6.6 + 4.2 * e + 1.1 * R.normal() - (abs(dy) < 2.2))), i), at9(max(int(round(6.2 - 3.8 * e + 1.1 * R.normal())), 4), i); go(-62, a, (0, 1)); go(b, 20., (1, 0)); END[i] += [(-62, a), (b, 20.)]
say(len(END), 'rods', sum(m.tris for m in out), 'triangles'); o0 = len(out)
# ---- the power plants
def over(l, r, soft=.045):     # (how high a thing of half thickness r lies on this layer, across it: over each rod's crest, and down into each furrow until it touches both)
    y = np.linspace(FALL[1] - 14, FALL[1] + 14, 1400); h = np.full(1400, -9.); t = np.radians(np.arange(4, 177, 3.))
    for i in np.where(LAY == l)[0]: q = S.outline(i, t) + r; a = P[i][0] + q * np.cos(t); o = np.argsort(a); h = np.maximum(h, np.interp(y, a[o], (P[i][1] + q * np.sin(t))[o], -9., -9.))
    k = np.exp(-.5 * (np.arange(-24, 25) * .02 / soft) ** 2); h = np.convolve(np.pad(h, 24, 'edge'), k / k.sum(), 'valid'); return lambda v: np.interp(v, y, h)
HIGH = {(l, r): over(l, r) for l in (0, 1) for r in (.08, .11, .14)}; seat = lambda l, r: HIGH[l, min((.08, .11, .14), key=lambda q: abs(q - r))]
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
def lay(l, xy, r, y0, wide, n, ends=(0, .10, .36)):
    """The way of one on the rods: its bends rounded, its places close together where it rounds off at its ends, and everywhere as deep as it lies: in the furrow (y0) held by both rods, on a rod's back sunk in to its middle (wide: how broad the rod is)."""
    xy = np.asarray(xy, float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]; u = np.linspace(0, s[-1], 160); q = np.stack([np.interp(u, s, xy[:, k]) for k in (0, 1)], 1); w = min(.09, s[-1] * .12) / (u[1] - u[0]); q = np.stack([gaussian_filter1d(np.pad(q[:, k], 60, mode='reflect', reflect_type='odd'), w)[60:-60] for k in (0, 1)], 1); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; L = s[-1]; e = min(r, L * .3)
    at = np.unique(np.r_[np.linspace(.8 * e, L - .8 * e, max(n - 4, 3)), [x * e for x in ends], [L - x * e for x in ends]]); x, y = (np.interp(at, s, q[:, k]) for k in (0, 1)); return np.stack([x, y, seat(l, r)(y) - (.55 + .47 * smoothstep(.12, .55, np.abs(y - y0) / wide)) * r], 1)
there = lambda i, x: any(a + .2 < x < b - .2 for a, b in END.get(i, []))
count = [0, 0, 0]
for l in (0, 1):
    L0 = sorted([i for i in np.where(LAY == l)[0] if abs(P[i][0] - FALL[1]) < 13], key=lambda i: P[i][0])
    for f, (a, b) in enumerate(zip(L0[:-1], L0[1:])):
        g9 = np.linspace(P[a][0], P[b][0], 80); y = float(g9[np.argmin(seat(l, .08)(g9))])     # (the furrow: where a thin thing lies deepest between the two)
        for k in range(-17, 15):
            z0 = ZL(k) + (OFF[a] + OFF[b]) / 2; mine = abs(z0 - MLINE)
            if z0 < -56 or z0 > 14 or (own in (a, b) and mine < 2.2) or tear(z0, y) > .04 or not (there(a, z0) and there(b, z0)): continue
            if R.random() < (.50 if l == 0 else .26):
                lone, first = R.random() < .10, R.choice([-1, 1]); free = [(i, g) for i, g in ((a, -1), (b, 1)) if not ((i == own or near[i]) and mine < 4.0)]     # (the rod one goes on into, and those beside it, stay free there)
                for s in (-1, 1):
                    if lone and s == first: continue
                    r = float(R.uniform(.095, .150)); far_ = .15 + .9 * r + R.uniform(.0, .05); run = float(R.uniform(.24, .56)); how = R.choice(3, p=[.50, .40, .10]) if free else 0; yy = y + R.normal(0, .012)
                    if how == 0: xy = [(z0 + s * far_, yy), (z0 + s * (far_ + run + .10), yy + R.normal(0, .015))]
                    else:
                        i, g = free[R.integers(len(free))]; r = min(r, .125); w = float(R.uniform(.55, .95) if how == 1 else 1.9) * RAD[i]; x0 = z0 + s * (far_ + .02); lean = R.normal(0, .07)
                        xy = [(x0 + s * run, yy), (x0, yy), (x0 + lean * w, yy + g * w)] if how == 1 else [(x0 + s * .05, yy), (x0 + .5 * lean, yy + g * w * .5), (x0 + lean, yy + g * w)]
                    fine9 = abs(z0 - FALL[0]) < 8; C = lay(l, xy, r, y, .5 * (RAD[a] + RAD[b]), (9 if fine9 else 7) if how == 0 else 13 if fine9 else 9, (0, .10, .36) if fine9 else (0, .25));     # (further along the rods, where one is never near: fewer corners)
                    cut = float(np.max(C[:, 2])) + r * R.uniform(-.05, .20) if how == 0 and R.random() < .42 and abs(z0 - FALL[0]) < 15 else None
                    out.append(plant(C, r * (1.15 if how == 0 else 1.08), r * (.92 if how == 0 else .80), np.round(R.uniform(20, 235)), cut, 8 if abs(z0 - FALL[0]) < 7 else 6 if fine9 else 5)); count[0] += 1; count[2] += cut is not None
            if R.random() < .06 and there(a, z0 + SAR) and there(b, z0 + SAR) and not (min(mine, abs(z0 + SAR - MLINE)) < 2.7 and (near[a] or near[b])):     # (and one along the furrow, from one disc to the next)
                r = float(R.uniform(.075, .10)); x = np.linspace(z0 + .24, z0 + SAR * R.choice([.62, .92, .92]), 8); out.append(plant(lay(l, np.stack([x, y + .02 * np.sin(x * 2.2 + k)], 1), r, y, 1., 15), r * 1.1, r, np.round(R.uniform(20, 235)))); count[1] += 1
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
def front(m):     # (what stands before the rest is drawn first, layer by layer: so what it hides costs nothing)
    I = m.idx.reshape(-1, 3); c = m.pos[I].mean(1); h = c[:, 2] + low(c[:, 1]); h[m.at['kind'][I[:, 0], 0] == 5] = 9; k = m.at['kind'][I[:, 0]]; META['far'] = 17.; say('power plants', int((k[:, 0] == 1).sum()), 'rods', int((k[:, 0] == 0).sum())); E9 = (99, 6.2, 5.6, 5.2, -99); return join([cache_order(tidy(Mesh(m.pos, I[ok], m.nrm, **m.at))) for a, b in zip(E9, E9[1:]) for ok in [(h < a) & (h >= b)] if ok.any()])
def light(m):     # (a smaller file: what lies over 6 um off is seen from further off only, so its places go in steps of 15 millionths of a millimetre; the leaning in steps of half a degree and the shade in steps of a sixtieth, everywhere)
    lo = m.pos.min(0); st = (m.pos.max(0) - lo) / 65535 * 16; g = (np.hypot(*(m.pos - FALL)[:, :2].T) > 6) & (m.at['kind'][:, 2] != CH[own]); m.pos[g] = (lo + np.round((m.pos[g] - lo) / st) * st).astype(F)
    for k in ('ao', 'key', 'thin'): m.at[k] = np.where(g, np.round(m.at[k] * 25) / 25, np.round(m.at[k] * 63) / 63)
    m.at['uv'] = np.where(g[:, None], np.round(m.at['uv'] * np.array([8192, 512])) / np.array([8192, 512]), m.at['uv'])
    q = m.nrm / np.abs(m.nrm).sum(1, keepdims=True); o = q[:, :2].copy(); b = q[:, 2] < 0; o[b] = (1 - np.abs(q[b][:, [1, 0]])) * np.where(q[b][:, :2] >= 0, 1, -1); o = np.round(o * 127) / 127; z = 1 - np.abs(o).sum(1); v = np.c_[o, z]; b = z < 0; v[b, :2] = (1 - np.abs(o[b][:, [1, 0]])) * np.where(o[b] >= 0, 1, -1); m.nrm = norm(v).astype(F)
finish(__file__, 'mu_cell', out, tear, FALL, KEY, META, keep=.13, light=light, order=front)
