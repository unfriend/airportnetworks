"""The inside of one heart cell, as a window torn into its skin lays it bare: data/ht_cell.bin (sets/ht_cell.js; where every number comes from: notes/ht_cell.md).
usage: node tools/forms/python.mjs packages/inside/src/models/ht_cell.py        (a few seconds)
Our own shape, grown from numbers: no scan and nobody's picture is in it. The frame is the giver's cell (packages/muscle, heart_cells 1): thousandths of a millimetre, x along the cell, z out of the wall, the nucleus near x = 2,
the disc at which the next cell begins near x = -40; its skin is a half-round some 10.9 by 10 from the middle line, and lies aslant by .11.
How it is made (cell_parts.py): rods of muscle (myofibrils) and rows of power plants (mitochondria) take turns across the cell, layer over layer, as in the electron microscope: each rod is the cell of one of many points, its corners
rounded, the same outline from end to end; in the columns between them a long soft oval to nearly every sarcomere. The upper layers are broken away over the middle, in steps: there each rod stops near a disc of its own, and one looks at its
flat end. Some of the power plants are broken open, a flat face with their folds. The nucleus lies in the middle of the cell, power plants crowd at its end."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
MLINE = -20.; FALL = np.array([MLINE - .28, -2.9, 5.6], F); WIN = (-20.5, -2.25, 27.0, 7.9, .11); SAR = 2.0; NOTCH = .10; DISC = -40.; R = rng(31); KEY = SOFTBOX     # (where the fall ends: sets/flesh.js, HT.fall, the top of a rod; WIN: HT.open; NOTCH: so far under the rod's top the fall ends)
yc = lambda x: WIN[4] * x; skin = lambda x, y: 10.0 * np.sqrt(np.clip(1 - ((y - yc(x) + .6) / 10.9) ** 2, 0, 1)); tear = Tear(WIN, skin); ZL = lambda k: MLINE + SAR / 2 + SAR * k; N1 = Noise(3)
low = lambda y: (np.asarray(y) - FALL[1]) ** 2 / 95.
def place(x, y, z): d = x - FALL[0]; g = 1 - np.exp(-(d / 8.) ** 2); return np.stack([x, y + (WIN[4] * d + .20 * np.sin(.17 * x + .6)) * g, z - low(y) + .10 * np.sin(.13 * x + 1.) * g], -1)     # (from straight to how the cell lies, and the sway all share; level where the fall ends)
# across the cell: rods, and columns of power plants between them; every layer half a step on from the one under it
RW, MW, DEEP = 1.42, .98, 1.32; P, LAY, KIND = [], [], []
for l in range(-1, 4):
    y, k = FALL[1] - (0 if l % 2 == 0 else (RW + MW) / 2), 0; row = [(y, 0)]
    for s in (-1, 1):
        q = y; was = 0
        while abs(q - FALL[1]) < 11.5: nxt = 0 if was else (1 if R.random() < .86 or abs(q - FALL[1]) < 3 else 0); q += s * ((RW if was == 0 else MW) + (RW if nxt == 0 else MW)) / 2; row.append((q, nxt)); was = nxt
    for q, kd in row: P.append((q, 5.6 + NOTCH - .70 + l * DEEP + (.02 if kd == 0 else .10))); LAY.append(l); KIND.append(kd)
P = np.array(P); LAY, KIND = np.array(LAY), np.array(KIND); n = len(P); own = int(np.argmin(np.hypot(P[:, 0] - FALL[1], P[:, 1] - 5.02))); keep = np.hypot(*(P - P[own]).T); P = P + R.normal(0, 1, P.shape) * np.array([.09, .06]) * np.clip((keep - .3) / 2., 0, 1)[:, None]
SZ = np.where(KIND == 0, RW, MW) / 2; RAD = np.where(KIND == 0, np.clip(R.normal(.80, .04, n), .70, .88), .52); P[own, 1] = 5.6 + NOTCH - .70; RAD[own] = .72; CH = np.round(R.random(n) * 200 + 20); m_ = (KIND == 0) & (keep < 2.9); CH[m_] = 243. + np.arange(m_.sum()) % 7; CH[own] = 250.; OFF = np.clip(R.normal(0, .10, n), -.2, .2); OFF[keep < 1.9] *= .35; OFF[own] = 0     # (each rod a little out of step with the next; close round the one we go on into hardly)
S = Rods(P, SZ, RAD, place, ZL, SAR, MLINE, gap=.03, p=9); out = []; NUC, NR = np.array([2.6, FALL[1] + .4, 4.9]), np.array([5.6, 2.3, 2.35])
top = float(S.outline(own, np.array([np.pi / 2]))[0]); P[own, 1] += 5.6 + NOTCH - (P[own, 1] + top); say('the rod of the fall: its top at', round(P[own, 1] + float(S.outline(own, np.array([np.pi / 2]))[0]), 3))
def ends_(i):
    """Where the layer of this one is broken away: (up to here from the left, from here on to the right), or None: whole."""
    l, dy = LAY[i], P[i][0] - FALL[1]
    if l <= 0: return None
    j = float(N1(np.array([[P[i][0] / 2.1, l * 3.7, 2.]], F))[0]) * 1.9; side = {1: 5.0, 2: 6.6, 3: 9.}[l]
    if abs(dy) > side + .5 * j: return None
    a, b = {1: (-32., -9.), 2: (-38., -2.), 3: (-43., 4.)}[l]; return ZL(round((a + 1.7 * j - ZL(0)) / SAR)), ZL(round((b - 1.7 * j - ZL(0)) / SAR))
runs = lambda i: [(-52., 13.)] if ends_(i) is None else [(-52., ends_(i)[0]), (ends_(i)[1], 13.)]
fits = lambda i, x: P[i][1] + RAD[i] * 1.0 - low(P[i][0]) < skin(x, P[i][0] + WIN[4] * (x - FALL[0])) - .30
in_nuc = lambda x, y, z, more=0.: ((x - NUC[0]) / (NR[0] + more)) ** 2 + ((y - NUC[1]) / (NR[1] + more)) ** 2 + ((z - NUC[2]) / (NR[2] + more)) ** 2 < 1
for i in np.where(KIND == 0)[0]:
    l, dy = LAY[i], P[i][0] - FALL[1]; fine = lambda x: 2 if abs(x - FALL[0]) < 6 and abs(dy) < 4 and l == 0 else 1 if abs(x - FALL[0]) < 13 else 0; near = l == 0 and abs(dy) < 5
    if not fits(i, -20): continue
    for a, b in runs(i):
        e = [a > -52, b < 13]; h = NUC[0] - NR[0] * np.sqrt(max(0, 1 - ((P[i][0] - NUC[1]) / (NR[1] + .55)) ** 2 - ((P[i][1] - NUC[2]) / (NR[2] + .5)) ** 2)) if in_nuc(NUC[0], P[i][0], P[i][1], .55) else 99.     # (what would run into the nucleus stops before it)
        if h < b: b = ZL(int(np.floor((h - .3 - ZL(0)) / SAR))); e[1] = True
        if b - a < 1.5: continue
        a, b = a + e[0] * R.uniform(-.25, .35), b + e[1] * R.uniform(-.35, .25); out.append(S.rod(i, a, b, CH[i], OFF[i], tuple(e), own=i == own, fine=fine, whole=l > 0 and i != own, step=14.8 if near else 17.))
        for x in [ZL(round((DISC + 2.0 * float(N1(np.array([[P[i][0] / 1.7, P[i][1] / 1.7, 7.]], F))[0]) * 1.6 - ZL(0)) / SAR))]:
            if a + .4 < x < b - .4: out.append(S.plate(i, x))
say(len(out), 'rods', sum(m.tris for m in out), 'triangles'); o0 = len(out)
W_ = np.linspace(-np.pi / 2, np.pi / 2, 61)
def plant(i, c, half, chance, cut=None, fat=1., waist=None, lean=0., bend=0., rise=0., y=0., z=0., nu=11, nv=14, pw=3.0):
    """One power plant (mitochondrion) of the heart, seated between its rods: across the cell it has the outline the crowd leaves it (as a rod has: Rods.outline), a hair more, so it touches them; along it a long soft oval, now and then waisted or bent.
    cut: open at this share of its height, a flat face; its corners carry what the folds are drawn by (sets/ht_cell.js, HT.plants): how far out (uv y, 1 at the rim) and where across it (kind's last, 0 to 255)."""
    y0, z0 = P[i][0] + y, P[i][1] + z; full = lambda a: np.maximum(1 - np.abs(a) ** pw, 0) ** .5 * (1 - (.20 * np.exp(-((a - waist) / .22) ** 2) if waist is not None else 0)) * (1 + .05 * np.sin(4 * a + chance))
    v = np.arange(nv) * 2 * np.pi / nv; r = S.outline(i, v) * 1.035 * fat; u = np.linspace(-1, 1, nu); u = np.sign(u) * np.abs(u) ** .80; rn = lambda w: np.interp(np.mod(w, 2 * np.pi), np.r_[v, 2 * np.pi], np.r_[r, r[0]])
    def at(a, w): q = full(a) * rn(w); return np.stack([a * half, q * np.cos(w) + bend * a * a * half, q * np.sin(w)], -1)
    a, w = np.meshgrid(u, v, indexing='ij'); V = at(a, w); e = 2e-2; q = np.clip(a, -.985, .985); N = norm(np.cross(at(q, w + e) - at(q, w - e), at(q + e / 4, w) - at(q - e / 4, w))); N[0] = [-1, 0, 0]; N[-1] = [1, 0, 0]
    if (N[nu // 2] * (V[nu // 2] - [0, bend * u[nu // 2] ** 2 * half, 0])).sum() < 0: N[1:-1] = -N[1:-1]
    V, N = V.reshape(-1, 3), N.reshape(-1, 3); g = np.arange(nu - 1)[:, None] * nv; j = np.arange(nv)[None]; k = (j + 1) % nv; I = np.stack([g + j, g + nv + j, g + k, g + k, g + nv + j, g + nv + k], -1).reshape(-1, 3); K = np.zeros(len(V)); F9 = np.zeros(len(V)); X9 = np.zeros(len(V))
    if cut is not None:
        zr, yr, zl, yl = rn(W_) * np.sin(W_), rn(W_) * np.cos(W_), rn(np.pi - W_) * np.sin(W_), rn(np.pi - W_) * np.cos(W_); zr, zl = np.maximum.accumulate(zr), np.maximum.accumulate(zl); high = min(zr[-1], zl[-1]); C = cut * high
        s9 = np.linspace(-1, 1, 801); ok = np.where(full(s9) * high > C * 1.0005)[0]; xa, xb = s9[ok[0]], s9[ok[-1]]; n = 15 if nu < 16 else 25; t = np.linspace(0, np.pi, n); xx = (xa + xb) / 2 - (xb - xa) / 2 * np.cos(t); fz = np.maximum(C / np.maximum(full(xx), 1e-3), C); right, left = np.interp(fz, zr, yr) * full(xx), -np.interp(fz, zl, yl) * full(xx); right[[0, -1]] = left[[0, -1]] = 0
        x_ = np.r_[xx, xx[-2:0:-1]]; y_ = np.r_[right, left[-2:0:-1]]; n = len(x_); gone = V[I][:, :, 2].min(1) > C - 1e-6; I = I[~gone]; V[:, 2] = np.minimum(V[:, 2], C); o = len(V); wide = max(np.abs(right).max(), np.abs(left).max()); xm = (xa + xb) / 2
        L = [np.array([[xm * half, bend * xm ** 2 * half, C + .004]])] + [np.stack([(xm + f * (x_ - xm)) * half, f * y_ + bend * (xm + f * (x_ - xm)) ** 2 * half, np.full(n, C + h)], 1) for f, h in ((.60, .004), (.985, .004), (1., -.012))]; j = np.arange(n); k = (j + 1) % n
        f = [np.stack([0 * j + o, o + 1 + j, o + 1 + k], 1)] + [g for q in (0, 1) for g in (np.stack([o + 1 + n * q + j, o + 1 + n + n * q + j, o + 1 + n * q + k], 1), np.stack([o + 1 + n * q + k, o + 1 + n + n * q + j, o + 1 + n + n * q + k], 1))]
        V = np.concatenate([V] + L); N = np.concatenate([N, np.tile([0, 0, 1.], (1 + 2 * n, 1)), norm(np.stack([(x_ - xm), y_ / wide, np.full(n, 1.)], 1))]); I = np.concatenate([I] + f); K = np.r_[K, np.full(1 + 3 * n, 255.)]; F9 = np.r_[F9, 0, np.full(n, .60), np.full(n, .985), np.full(n, 1.)]; X9 = np.r_[X9, 127.5, *[127.5 + 127.5 * np.clip(f * y_ / wide, -1, 1) for f in (.60, .985, 1.)]]
    A = np.array([[np.cos(lean), -np.sin(lean), 0], [np.sin(lean), np.cos(lean), 0], [0, 0, 1]]); V, N = V @ A.T, N @ A.T; V[:, 2] += rise * V[:, 0]; V = V + [c, y0, z0]; I = faced(V, I, N); up = (N[I][:, :, 2] > -.40).any(1); V = place(V[:, 0], V[:, 1], V[:, 2])
    m = tidy(Mesh(V, I[up], N, k=K, f=F9, x=X9)); K, F9, X9 = m.at.pop('k'), m.at.pop('f'), m.at.pop('x'); return m.set(kind=np.stack([np.ones(len(m.pos)), K, np.full(len(m.pos), float(chance)), X9], 1), uv=np.stack([(m.pos[:, 0] + 64) / 128, F9], 1))
def plants(i, y, z, x0, x1, ry, rz, near):
    """A column of power plants: nearly one to a sarcomere, between its two discs; now and then a short one, or one that goes on into the next."""
    k = int(np.ceil((x0 - ZL(0)) / SAR))
    while ZL(k) < x1 - .6:
        u = R.random(); w = 1 if u < .80 else 2 if u < .90 else .55; a, b = ZL(k) + R.uniform(.06, .20), ZL(k) + w * SAR - R.uniform(.06, .22); k += max(1, int(w)); c = (a + b) / 2; h = (b - a) / 2; g = R.uniform(.90, 1.08)
        if R.random() < .02 or b > x1 + .5 or tear(c, y + WIN[4] * (c - FALL[0])) > .30 or in_nuc(c, y, z, .55): continue
        if near and abs(c - FALL[0]) < 3.2 and R.random() < .15: continue
        close = near and abs(c - FALL[0]) < 3.4 and abs(y - FALL[1]) < 3.; op = R.random() < (.60 if near else .42); out.append(plant(i, c, h, np.round(R.uniform(20, 235)), cut=R.uniform(.30, .72) if op else None, fat=g * R.uniform(.94, 1.03), waist=R.uniform(-.35, .35) if R.random() < .24 else None, lean=R.normal(0, .030), bend=R.normal(0, .035), rise=R.normal(0, .02), y=R.normal(0, .015), z=.09 + R.normal(0, .035), nu=23 if close else 13 if near else 9, nv=26 if close else 14 if near else 10))
for i in np.where(KIND == 1)[0]:
    if LAY[i] < 0 or not fits(i, -20): continue
    for a, b in runs(i): plants(i, P[i][0], P[i][1] + .10, a, b, .515, .60, LAY[i] == 0 and abs(P[i][0] - FALL[1]) < 5)
for k in range(34):     # (they crowd at the nucleus's end)
    t = R.uniform(0, 1); x = NUC[0] - NR[0] - R.uniform(-.6, 3.4) * (1 - .5 * t); y = NUC[1] + R.uniform(-1.6, 1.6) * (1 - .35 * abs(x - NUC[0] + NR[0]) / 3.4); z = 5.55 + R.uniform(-.1, .75)
    if not in_nuc(x, y, z, .35): out.append(pod([x, y, z], R.uniform(.45, .85), R.uniform(.28, .38), R.uniform(.28, .38), np.round(R.uniform(20, 235)), place, lean=R.normal(0, .35), rise=R.normal(0, .12), cut=.05 if R.random() < .25 else None, pw=2.6))
say(len(out) - o0, 'power plants', sum(m.tris for m in out[o0:]), 'triangles')
lip = tear.lip(high=1.25, tuck=True)
# (the torn edge goes under the vessel that runs over the cell (sets/ht_cell.js, HT.file): it stood up beside it as a grey rag)
x_, y_, z_ = lip.pos.T.astype(float); a = y_ - (8.75 + .0725 * x_ + .0004 * x_ ** 2); r_ = 3.3; under = 7.35 + .057 * x_ - np.sqrt(np.maximum(r_ ** 2 - a ** 2, 0)) - .1; k = (np.abs(a) < r_) & (z_ > under); lip.pos[k, 2] = under[k]
out += [nucleus(NUC, NR, place, .02, -.004), lip]
finish(__file__, 'ht_cell', out, tear, FALL, KEY, {'mline': MLINE, 'fall': FALL.tolist(), 'notch': NOTCH, 'win': WIN}, reach=1.3)
