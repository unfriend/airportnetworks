"""The thread between the scenes "entry" and "genome": DNA round its spools, in nanometres (part of data/genome.bin: genome.py calls it).

A nucleosome is 1AOI (Luger et al. 1997, from a frog): 146 pairs of letters in 1.65 turns round eight histones. Between two of them the DNA runs on straight, 42 pairs (two units of 21): 188 pairs
from one to the next, about what a human cell has. How the next one is turned about the DNA between is free: of many turns the one is taken that follows a drawn line best and touches nothing. So the
sizes, the windings and the lengths between are measured, the way of the whole is a drawing. About the gene in the middle the DNA lies bare, as it does where a gene is being read."""
from entry import *

def spool():
    """1AOI with the DNA's two ends: where it comes in and goes out, and which way it runs there"""
    A = atoms('1AOI'); g = lambda c, r: A.x[(A.c == c) & (A.r == r) & (A.n == "C1'")]; ri = sorted(set(A.r[A.c == 'I'])); rj = sorted(set(A.r[A.c == 'J']))[::-1]; P = []
    for a, b in zip(ri, rj):
        p, q = g('I', a), g('J', b)
        if len(p) and len(q): P.append((p[0] + q[0]) / 2)
    P = np.array(P); o = A.x[~np.isin(A.c, ['I', 'J'])].mean(0); A = A.at(np.eye(3), 0, o); P = P - o; S = np.stack([ndimage.uniform_filter1d(P[:, k], 11, mode='nearest') for k in range(3)], 1); return A, S
def ends(S):
    n = len(S); f = lambda i, j: norm(S[j] - S[i]); return (S[3], f(1, 12)), (S[n - 4], f(n - 13, n - 2))   # (place and way: in, out)
def frame(t, up): z = norm(t); x = norm(up - z * (up @ z)); return np.stack([x, np.cross(z, x), z], 1)
def rot(v, a): v = norm(v); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K

def grow(S, start, way, line, count, taken, r, gap=11.2, units=2):
    """A chain of `count` spools from a point on, along `line` (points it should follow in turn). Returns the spools (centre, turn) and the DNA units between (place, turn)"""
    (pi, ti), (po, to) = ends(S); N, D = [], []; p, t = np.array(start, float), norm(np.array(way, float)); up = norm(np.cross(t, [.31, .2, .93])); k = 0; unit = UNIT * RISE
    for i in range(count):
        for u in range(units): D.append((p + t * unit * u, frame(t, rot(t, .3 * u) @ up)))
        e = p + t * unit * units; best = None; F0 = frame(ti, np.array([.2, .9, .3])); goal = line[min(k, len(line) - 1)]
        for a in np.linspace(0, 2 * np.pi, 48, endpoint=False):
            for tip in (0, .35, -.35):
                T1 = rot(norm(np.cross(t, up)), tip) @ t; R = frame(T1, rot(T1, a) @ up) @ F0.T; c = e - R @ pi; o = c + R @ po; w = R @ to; aim = o + w * 14
                hit = sum(max(0, gap - np.linalg.norm(c - q)) for q in taken) + 2 * sum(max(0, 8.0 - np.linalg.norm(o + w * h - q)) for q in taken for h in (5, 10, 15))
                cost = np.linalg.norm(aim - goal) + 6 * hit + 1.5 * abs(tip) + 2 * r.random()
                if best is None or cost < best[0]: best = (cost, R, c, o, w)
        _, R, c, p, t = best; up = R @ norm(np.array([.2, .9, .3])); N.append((c, R)); taken.append(c)
        while k < len(line) - 1 and np.linalg.norm(p - line[k]) < 24: k += 1
    return N, D
def row(L): return [[round(float(x), 2) for x in c] + quat(R)[:4] for c, R in L]
def meshes():
    A, S = spool(); H = A[~np.isin(A.c, ['I', 'J'])]; D = A[np.isin(A.c, ['I', 'J'])]; hc = {c: lin(h) for c, h in zip('ABCDEFGH', ['#8d7fbf', '#7a86bd', '#a286b6', '#86759f'] * 2)}; out = {}
    for k, nh, nd, B in (('nuc', 560, 1240, 1.4),):
        lo = False; a = skin(H, nh, .8, .10, grow=1.05, nsoft=.5, soft=.2 if lo else .42); paint(a, H, lambda A: np.array([hc[c] for c in A.c]), .5, .6); b = skin(D, nd, B, .1 if lo else .07, grow=1.35 if lo else 1.0, soft=.12 if lo else .42); paint(b, Atoms(D.x, np.where(D.c == 'I', 'C', 'D'), D.r, D.n, D.m, D.e), dna_col, .5, .5); light(a, [b], rays=128); light(b, [a], rays=128); m = join([a, b]); m.set(key=1.0); out[k] = m
    I = ideal()
    for k, tris, B, h in (('cord', 330, 1.5, .06),):
        w = I[(I.r >= -4) & (I.r < UNIT + 4)]; m = skin(w, int(tris * 29 / 21), B, h, soft=.36 if k == 'cord' else .15, grow=1.0 if k == 'cord' else 1.3); paint(m, w, dna_col, .5, .5); light(m, rays=96, reach=1.2); m.set(key=1.0); z = m.pos[:, 2] / RISE; out[k] = cut_mesh(m, (z > -.75) & (z < UNIT - .25)); say(f'   {k}', out[k].tris)
    # from further off: a drum with a round cord in its 1.65 turns, and a square rod with a twist
    hub = tube(np.array([[0, y, 0] for y in (-2.3, -2.1, 2.1, 2.3)]) @ axle(S).T, [.1, 2.9, 2.9, .1], 8, '#8478b4'); out['nucl'] = join([hub, tube(S[2:-2:5], 1.0, 4, '#e0bd84', cap=False)]); L = UNIT * RISE
    out['cordl'] = tube(np.array([[0, 0, z] for z in np.linspace(-.1, L + .1, 7)]), 1.0, 4, '#e0bd84', twist=2 * np.pi / 3.57, cap=False); say('   from afar', out['nucl'].tris, out['cordl'].tris); return out, S
def axle(S): c = S - S.mean(0); y = norm(np.linalg.svd(c)[2][2]); x = norm(np.cross(y, [.3, .2, 1])); return np.stack([x, y, np.cross(x, y)], 1)
def tube(P, r, n, col, twist=0, cap=True):
    P = np.asarray(P, float); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; u = norm(np.cross(t[0], [.31, .9, .2])); V, N, I = [], [], []; r = np.broadcast_to(r, len(P)); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    for i in range(len(P)):
        u = norm(u - t[i] * (u @ t[i])); w = np.cross(t[i], u)
        for j in range(n): a = 2 * np.pi * j / n + twist * s[i]; q = np.cos(a) * u + np.sin(a) * w; V.append(P[i] + r[i] * q * (1 + (.25 * np.cos(2 * np.pi * j / n) if twist else 0))); N.append(q)
        if i < len(P) - 1:
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; I += [[a, b, a + n], [b, b + n, a + n]]
    m = Mesh(np.array(V), np.array(I), np.array(N)); m.set(col=np.tile(lin(col), (len(V), 1)), ao=.75, key=1.0); return m
def threads(S, seed=5):
    """The one in the middle, bare for 30 nm to either side of the gene, and those further off (each a drawn line the chain follows)"""
    r = rng(seed); near = [np.array([0, y, 0.]) for y in range(-34, 35, 8)]; N, D = [], []; unit = UNIT * RISE; BARE = 4
    for i in range(-BARE, BARE): D.append((np.array([0, unit * i, 0.]), frame(np.array([0, 1., 0]), rot(np.array([0, 1., 0]), 0) @ np.array([1., 0, 0]))))
    w = Noise(12)
    for s in (1, -1):
        line = [np.array([9 * np.sin(.045 * y * s + s) , s * y, 5 * np.cos(.06 * y) - 4]) for y in range(44, 190, 13)]; n, d = grow(S, [0, s * unit * BARE, 0], [0, s, 0], line, 13, near, r); N += n; D += d
    FN, FD = [], []
    for a, b in (((-150, 20, -62), (120, 128, -95)), ((-120, -70, -40), (60, -140, -75)), ((-88, 130, -55), (-52, -120, -34)), ((62, 140, -45), (104, -110, -70)), ((-30, 130, -100), (40, -130, -90)), ((20, -96, -58), (150, -30, -96))):
        a, b = np.array(a, float), np.array(b, float); q = norm(np.cross(b - a, [.2, .1, 1.])); line = [a + (b - a) * u + q * 16 * np.sin(5 * u + a[0]) for u in np.linspace(.08, 1.15, 16)]; n, d = grow(S, a, line[1] - a, line, 15, near, r); FN += n; FD += d
    for c, R in N + FN: assert np.isfinite(c).all()
    say('   spools', len(N), 'and', len(FN), ' the nearest to us', max(c[2] for c, _ in N).round(1)); return dict(n=row(N), d=row(D), fn=row(FN), fd=row(FD), unit=round(unit, 4))
