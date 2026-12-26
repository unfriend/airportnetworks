# The nucleus the core's set stands in: its double skin with the gates in it, the ribosomes on it, and inside the clouds of chromatin round an open
# middle, a nucleolus behind; the light in it worked out here. Micrometres from the nucleus's middle, y up, z towards the seat. Raw arrays for models/core.mjs.
# usage: python -I packages/infection/src/models/core-room.py <folder core-parts.py wrote to> [--only skin,clouds]
import sys, os, json
import numpy as np, trimesh
from scipy.ndimage import gaussian_filter
from scipy.spatial import Delaunay, cKDTree
from skimage.measure import marching_cubes
OUT = sys.argv[1]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None; HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'core-parts.py')).read().split('\ndef gate():')[0].replace('SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[4].split(\',\') if len(sys.argv) > 4 else None; os.makedirs(OUT, exist_ok=True)', ''); exec(src)   # (its helpers: surface, fewer, drop, light, save, lin, spin)
unit = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)

# ------------------------------------------------------------------ the nucleus's shape: an egg of half axes 3.1, 4.27, 3.1 with low swells, none near the gate
AX = np.array([3.1, 4.27, 3.1]); GATE = np.array([.2, 3.8, 1.4]); G0 = unit(GATE); K0 = np.linalg.norm(GATE) / (1 / np.linalg.norm(G0 / AX))
W = rng.normal(0, 1, (26, 3)) * np.r_[np.full(10, 2.2), np.full(16, 11)][:, None]; PH = rng.uniform(0, 6.28, 26); AM = np.r_[np.full(10, .010), np.full(16, .0011)]
def shell(d, h=0.):   # directions -> places on the skin's middle line, h micrometres out along its normal (h: a number or one each)
    d = unit(np.asarray(d, float))
    def e(d):
        far = np.arccos(np.clip(d @ G0, -1, 1)); k = 1 - np.exp(-(far / .33) ** 2); return d * (K0 / np.linalg.norm(d / AX, axis=-1) * (1 + k * (np.sin(d @ W.T + PH) @ AM)))[..., None]
    t = unit(np.cross(d, np.where(np.abs(d[..., :1]) < .7, [[1., 0, 0]], [[0, 0, 1.]]))); b = np.cross(d, t); s = 2e-3
    n = unit(np.cross(e(d + t * s) - e(d - t * s), e(d + b * s) - e(d - b * s))); n *= np.sign((n * d).sum(-1, keepdims=True)); return e(d) + n * np.reshape(h, (-1, 1) if np.ndim(h) else ()), n
T0 = unit(np.cross([0, 1, 0], G0)); B0 = np.cross(G0, T0); R0 = 3.5
def flat(P): d = unit(P); a = np.arccos(np.clip(d @ G0, -1, 1)); x, y = d @ T0, d @ B0; l = np.maximum(np.hypot(x, y), 1e-9); return np.c_[x / l, y / l] * (a * R0)[:, None]
def round_(q): r = np.linalg.norm(q, axis=1); a = r / R0; e = q / np.maximum(r, 1e-9)[:, None]; return np.cos(a)[:, None] * G0 + np.sin(a)[:, None] * (e[:, :1] * T0 + e[:, 1:] * B0)

# where the gates stand: never nearer than .15 to each other, most .2 to .35 apart, here and there a pair
def gates():
    P = [GATE]; r = np.random.default_rng(21); need = [.27]
    for k in range(60000):
        d = unit(r.normal(0, 1, 3)); p = shell(d[None])[0][0]; w = .15 if r.random() < .1 else .23 + .16 * r.random(); q = np.linalg.norm(np.array(P) - p, axis=1)
        if np.all(q > np.minimum(w, np.array(need))): P.append(p); need.append(w)
        if len(P) > 1500: break
    return np.array(P)
def frame(n, a):   # y along n, turned by a about it: a quaternion x y z w
    x = unit(np.cross([0, 0, 1.], n)); z = np.cross(x, n); R = np.stack([x, n, z], -1) @ spin(a); return trimesh.transformations.quaternion_from_matrix(np.block([[R, np.zeros((3, 1))], [np.zeros((1, 3)), 1]]))[[1, 2, 3, 0]]

THROAT, HALF = .046, .0185
def skin():
    r = np.random.default_rng(8); G = gates(); d, n = shell(G); far = np.linalg.norm(G - GATE, axis=1); order = np.argsort(far); G, n, far = G[order], n[order], far[order]; near = int((far < 1.05).sum()); print(len(G), 'gates,', near, 'with a lip of their own; to the next', np.sort(cKDTree(G).query(G, 2)[0][:, 1])[[0, len(G) // 2, -1]].round(3))
    turn = r.uniform(0, 6.28, len(G)); Q = np.array([frame(n[i], turn[i]) for i in range(len(G))]); np.c_[G, far].astype('f4').tofile(OUT + '/gates.at'); Q.astype('f4').tofile(OUT + '/gates.turn')
    # points of the skin: rings round each near gate, and between them a loose net that widens
    pts = []
    for i in range(near):
        x = unit(np.cross([0, 0, 1.], n[i])); z = np.cross(x, n[i]); m = 40 if i == 0 else 26 if far[i] < .5 else 18
        for j, rr in enumerate([THROAT, THROAT + .0016, THROAT + .0058, THROAT + .0115, THROAT + HALF, THROAT + .032]):
            a = (np.arange(m) + .5 * (j % 2)) / m * 2 * np.pi; pts.append(flat(G[i] + rr * (np.cos(a)[:, None] * x + np.sin(a)[:, None] * z)))
    rings = np.concatenate(pts); space = lambda q: np.clip(.0135 + .085 * np.maximum(np.linalg.norm(q, axis=1) - .22, 0), .0135, .34)
    at = flat(G[:near]); R1 = 2.75 * R0; u = r.random(900000)   # (thrown densest where the net is finest)
    rr = np.geomspace(.01, R1, 4000); dens = rr / space(np.c_[rr, 0 * rr]) ** 2; cum = np.cumsum(dens * np.gradient(rr)); print('about', int(cum[-1] * 2 * np.pi * .7), 'points'); rad = np.interp(u * cum[-1], cum, rr); ang = r.random(len(u)) * 6.2832; C = np.c_[rad * np.cos(ang), rad * np.sin(ang)]
    C = C[cKDTree(at).query(C)[0] > THROAT + .036]; S = space(C); C = C[cKDTree(rings).query(C)[0] > .6 * S]; S = space(C); keep = []; cell = {}
    for i in range(len(C)):   # (taken one by one, none too near another)
        c, s = C[i], S[i]; L = int(np.floor(np.log2(s / .0135) * 2)); g = .0135 * 2 ** (L / 2); ok = True
        for l in (L - 1, L, L + 1):
            gl = .0135 * 2 ** (l / 2); a2, b2 = int(np.floor(c[0] / gl)), int(np.floor(c[1] / gl))
            for x in (-1, 0, 1):
                for y in (-1, 0, 1):
                    for j in cell.get((l, a2 + x, b2 + y), ()):
                        if (C[j, 0] - c[0]) ** 2 + (C[j, 1] - c[1]) ** 2 < (.92 * s) ** 2: ok = False; break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: keep.append(i); cell.setdefault((L, int(np.floor(c[0] / g)), int(np.floor(c[1] / g))), []).append(i)
    C = C[keep]; edge = np.linspace(0, 2 * np.pi, 41)[:-1]; pts2 = np.concatenate([rings, C, np.c_[R1 * np.cos(edge), R1 * np.sin(edge)]]); D = Delaunay(pts2).simplices
    # (nothing over the holes)
    P3, N3 = shell(round_(pts2)); i3 = cKDTree(G[:near]).query(P3)[1]; w = P3 - G[i3]; off = np.linalg.norm(w - (w * n[i3]).sum(1)[:, None] * n[i3], axis=1); inside = off < THROAT + 1e-4; D = D[~(inside[D].all(1) & (i3[D].max(1) == i3[D].min(1)))]
    h = np.where(off < THROAT + HALF, np.sqrt(np.maximum(HALF ** 2 - np.maximum(THROAT + HALF - off, 0) ** 2, 0)), HALF); h[off > .3] = HALF; use = np.unique(D); o = np.full(len(pts2), -1); o[use] = np.arange(len(use)); D = o[D]; P3, N3, h, off = P3[use], N3[use], h[use], off[use]
    print('skin:', len(D), 'triangles')
    # the ribosomes: many in curls of six to twelve, some alone, none on a gate
    kt = cKDTree(G); R = []; rt = lambda p: len(R) and np.min(np.linalg.norm(np.array(R)[:, :3] - p, axis=1)) < .031
    def put(q, a):
        p, m = shell(round_(q[None]))
        if kt.query(p[0])[0] < .088 or rt(p[0]): return False
        R.append([*(p[0] + m[0] * (HALF + .0005)), a, np.linalg.norm(q)]); return True
    for k in range(4000):
        if len(R) > 430: break
        q = r.normal(0, .62, 2); l = np.linalg.norm(q)
        if l > 1.55: continue
        if r.random() < .3: put(q, r.uniform(0, 6.28)); continue
        a = r.uniform(0, 6.28); c = r.uniform(-1.0, 1.0); c = np.sign(c) * (.35 + abs(c))
        for j in range(r.integers(5, 13)):
            if not put(q, a + 1.57): break
            q = q + .0335 * np.array([np.cos(a), np.sin(a)]); a += c * (.45 + .09 * j)
    R = np.array(R); R = R[np.argsort(R[:, 4])]; _, m = shell(R[:, :3]); Q = np.array([frame(m[i], R[i, 3]) for i in range(len(R))]); np.c_[R[:, :3], R[:, 4]].astype('f4').tofile(OUT + '/ribo.at'); Q.astype('f4').tofile(OUT + '/ribo.turn'); print(len(R), 'ribosomes')
    # the light on it: what stands on it keeps some off
    part = lambda nm: trimesh.Trimesh(np.fromfile(f'{OUT}/{nm}.pos', 'f4').reshape(-1, 3) / 1000, np.fromfile(f'{OUT}/{nm}.idx', 'u4').reshape(-1, 3), process=False); g1, g2, rb = part('gate1'), part('gate2'), part('ribo1'); stand = []
    def put2(m, p, q): M = trimesh.transformations.quaternion_matrix(q[[3, 0, 1, 2]]); M[:3, 3] = p; c = m.copy(); c.apply_transform(M); stand.append(c)
    Qg = np.fromfile(OUT + '/gates.turn', 'f4').reshape(-1, 4).astype(float)
    for i in range(min(220, len(G))): put2(g1 if i < 9 else g2, G[i], Qg[i])
    for i in range(len(R)): put2(rb, R[i, :3], Q[i])
    for side in (1, -1):
        V = P3 + N3 * (side * h)[:, None]; F = D if side > 0 else D[:, ::-1]; m = trimesh.Trimesh(V, F, process=False)
        if (m.vertex_normals * N3).sum() * side < 0: m = trimesh.Trimesh(V, F[:, ::-1], process=False)
        scene = trimesh.util.concatenate(stand + [m]); ao, sun = light(m, scene, .13, n=40) if side > 0 else (np.full(len(V), 1.), np.full(len(V), 1.))
        v = np.sin(V @ np.array([5.1, 2.3, 4.2]) + 2 * np.sin(V @ np.array([-3.1, 6.2, 1.9]))); col = (lin('#9a88cc') if side > 0 else lin('#6a62ad')) * (1 + .07 * v)[:, None]
        lip = np.exp(-np.maximum(off - THROAT, 0) / .02)[:, None]; col = col * (1 - .25 * lip); save('skin' if side > 0 else 'wall', m, col, .5 if side > 0 else .62, ao, sun)
    json.dump(dict(near=near, gate=GATE.tolist(), normal=n[0].tolist(), axes=(AX * K0).tolist()), open(OUT + '/skin.json', 'w')); print('gate', G[0], n[0], AX * K0)

# ------------------------------------------------------------------ where the clouds lie: heaps of chromatin (their pictures: core-heaps.py), great ones first, smaller ones in what is
# left, with channels between. An open middle, a nucleolus behind it, a way in under the gate; none before the middle, where you look in. How the light falls on each: a share and which
# way it grows. As the net of proteins comes a heap goes outwards, those before and in the middle furthest
OPEN = (np.array([.25, .06, .75]), np.array([1.30, .92, 1.25])); NUCLEOLUS = np.array([1.15, .30, -1.70]); NG = np.array([.0815716, .81688651, .57100132]); EYE = np.array([0, .87, 4.96])
def clouds():
    r = np.random.default_rng(33); H = []; E = AX * .985
    # (free: a way down from the gate, and all along the eye's way out into the open, as wide as it sees near by: the way's keys, src/script.mjs)
    TRAIL = np.array([(0.19, 3.76, 1.42, 0.119), (0.19, 3.67, 1.34, 0.132), (0.19, 3.57, 1.32, 0.157), (0.19, 3.46, 1.36, 0.196), (0.18, 3.32, 1.49, 0.255), (0.18, 3.12, 1.70, 0.337), (0.17, 2.83, 2.01, 0.445), (0.16, 2.44, 2.39, 0.576), (0.15, 1.95, 2.80, 0.721), (0.13, 1.45, 3.19, 0.856), (0.12, 1.03, 3.50, 0.967), (0.11, 0.79, 3.71, 1.042)]); T2 = np.concatenate([TRAIL[:-1] + (TRAIL[1:] - TRAIL[:-1]) * k for k in (0, .5)])
    # (and free before the eye: where the threads fly on ahead of it, and the sight of them. LEAD: every half second from 6.5 s after they are handed over, [s, x, y, z, the view's width], what the set flies them by)
    PITCH = np.radians([31.6, 32.1, 31.1, 29.0, 26.2, 23.2, 20.1, 17.3, 14.9, 13.1]); AHEAD = [(5.5, .3, -.2), (6, .5, 0), (6.2, .7, .1), (6, .8, .1), (5.6, .85, .1), (5, .8, .05), (4.6, .75, 0), (4.2, .6, -.1), (3.9, .45, -.25), (3.7, .3, -.4)]
    LEAD = np.array([TRAIL[i, :3] + TRAIL[i, 3] * (np.array([0, -np.sin(a), -np.cos(a)]) * d + np.array([1, 0, 0]) * x + np.array([0, np.cos(a), -np.sin(a)]) * y) for i, (a, (d, x, y)) in enumerate(zip(PITCH, AHEAD))]); np.c_[6.5 + .5 * np.arange(10), LEAD, TRAIL[:10, 3]].astype('f4').tofile(OUT + '/lead.at')
    SIGHT = np.array([(*(TRAIL[i, :3] * (1 - u) + LEAD[i] * u), TRAIL[i, 3] * (.35 + .35 * u)) for i in range(10) for u in (.25, .4, .55, .7, .85, 1, 1.12)])
    def way(p, s): t = max(0, (GATE - p) @ NG); return (t > 1.7 or np.linalg.norm(np.cross(p - GATE, NG)) > .12 + s * .85 + .12 * t) and np.all(np.linalg.norm(T2[:, :3] - p, axis=1) > 1.2 * T2[:, 3] + .66 * s) and np.all(np.linalg.norm(SIGHT[:, :3] - p, axis=1) > SIGHT[:, 3] + .60 * s)
    ok = lambda p, s: np.linalg.norm(p / (E - s * .55)) < 1 and np.linalg.norm((p - OPEN[0]) / (OPEN[1] + s * .75)) > 1 and p[2] < .25 + 1.0 * max(0, np.hypot(p[0] / 1.0, p[1] / .8) - 1.8) and np.linalg.norm(p - NUCLEOLUS) > .70 + s * .5 and way(p, s)
    P = np.zeros((0, 3)); S = np.zeros(0)
    def take(p, s, near):
        nonlocal P, S
        if len(P) and np.any(np.linalg.norm(P - p, axis=1) < near * (S + s)): return
        P = np.r_[P, p[None]]; S = np.r_[S, s]
    for p, s in (((-.52, -.60, -.55), .50), ((.42, -.80, -.30), .46), ((.02, -.20, -1.35), .48), ((1.22, -.66, -.35), .42), ((-1.62, -.70, .15), .60), ((-.55, -1.34, .22), .46), ((.72, -1.46, .05), .48), ((1.95, -1.05, .05), .50), ((-2.05, .55, -.35), .55), ((-1.05, 1.05, -.95), .50), ((2.15, .62, -.35), .55), ((-1.1, .1, -1.75), .50), ((-.25, .85, -2.0), .55), ((.95, 1.38, -.9), .46)): take(np.array(p), s, .3)
    for lo, hi, n, near in ((.44, .62, 5000, .66), (.27, .42, 9000, .64), (.15, .25, 14000, .62)):
        for k in range(n):
            d = unit(r.normal(0, 1, 3)); f = r.uniform(.30, .99) ** .45; s = r.uniform(lo, hi); p = d * E * f
            if -3.0 < p[1] and ok(p, s): take(p, s, near)
    n = len(P); make = r.integers(0, 11, n); roll = r.uniform(0, 6.28, n); P = np.r_[P, NUCLEOLUS[None]]; S = np.r_[S, .92]; make = np.r_[make, 11]; roll = np.r_[roll, .3]; print(n, 'heaps thrown')
    # what is never seen goes (balls half as wide as the heaps stand for them)
    ball = trimesh.creation.icosphere(2, 1.); B = trimesh.util.concatenate([trimesh.Trimesh(ball.vertices * s * .60 + p, ball.faces, process=False) for p, s in zip(P, S)]); who = np.repeat(np.arange(n + 1), len(ball.faces)); q = sphere(40); seen = np.zeros(n + 1)
    V = lambda yaw, pitch: np.array([np.sin(yaw) * np.cos(pitch), np.sin(pitch), np.cos(yaw) * np.cos(pitch)]); eyes = [GATE - NG * t for t in (.05, .25, .5)] + [np.array([.15, 3.2, 1.6]), np.array([.12, 2.6, 2.4]), np.array([.05, 1.9, 3.3])] + [V(np.radians(y), np.radians(z)) * 3.6 * w for w in (1.4, 1.75) for y in (-50, -28, -9, 0, 9, 28, 50) for z in (-12, 10, 34)]
    O = (P[:, None] + S[:, None, None] * .66 * q).reshape(-1, 3); W_ = np.repeat(np.arange(n + 1), len(q))
    for e in eyes: d = e - O; l = np.linalg.norm(d, axis=1); k = np.where((d * (O - P[W_])).sum(1) > 0)[0]; free = ~rays(B, O[k], d[k] / l[k, None], 99); np.add.at(seen, W_[k][free], 1)
    keep = seen > 6; keep[-1] = True; P, S, make, roll = P[keep], S[keep], make[keep], roll[keep]; n = len(P); print(n, 'seen')
    B = trimesh.util.concatenate([trimesh.Trimesh(ball.vertices * s * .62 + p, ball.faces, process=False) for p, s in zip(P, S)]); q = sphere(72); L = np.zeros((n, 8)); dirs = sphere(160)
    for i in range(n):
        O = P[i] + q * S[i] * .72; near = B; ao = np.zeros(len(q)); sw = np.zeros(len(q))
        for u in dirs:
            c = q @ u; k = c > .05; ao[k] += c[k] * ~rays(B, O[k], np.repeat(u[None], k.sum(), 0), 1.3); sw[k] += c[k]
        ao /= sw; sun = np.zeros(len(q))
        for j in range(16): t = sphere(16)[j] * .45 * np.sqrt((j + .5) / 16); u = unit(KEY + t); sun += ~rays(B, O, np.repeat(u[None], len(q), 0), 9.)
        sun /= 16; k = (q @ KEY > -.35); M = np.c_[np.ones(len(q)), q]
        for c, y, w in ((0, ao, np.ones(len(q))), (4, sun, k * 1.)): L[i, c:c + 4] = np.linalg.lstsq((M * w[:, None]).T @ (M * w[:, None]) + np.diag([1e-3, 2, 2, 2]), (M * w[:, None]).T @ (y * w), rcond=None)[0]
    d = P - np.array([.15, 0, -.1]); e = unit(d * [1, 1.05, .45] + [0, 0, -.30]); k = np.linalg.norm(d / [2.35, 1.75, 2.0], axis=1); go = e * np.clip(1.25 - .60 * k, 0, 1.0)[:, None]; go[-1] = [.40, -.05, -.45]; inside = np.linalg.norm((P + go) / (E * 1.02), axis=1); go *= np.clip(1 - 1.6 * np.maximum(inside - 1, 0), 0, 1)[:, None]
    hue = np.array([(int(np.sin(p @ [1.7, 2.3, 1.1]) * 3.4 + np.sin(p @ [-2.1, .9, 1.9]) * 3.4 + 20)) % 7 for p in P]); PAL = np.array([lin(c) for c in ('#6f68c4', '#5f63bd', '#7b6cc6', '#5569b8', '#8674c2', '#6158ae', '#6d7cc6')]); C = PAL[hue] * r.uniform(.88, 1.12, (n, 1)); C[-1] = lin('#7a6fd0')
    big = np.argsort(-S[:-1]); o = np.r_[big, n - 1]; np.c_[P, S, make, roll, C, L, go][o].astype('f4').tofile(OUT + '/heaps.at'); print('open', L[:, 0].mean().round(2), 'sun', L[:, 4].mean().round(2), np.percentile(L[:, 4], [5, 50, 95]).round(2), 'by size', [(int((S > k).sum())) for k in (.43, .26, 0)])
    # where the copies of the eight threads come to lie: on the heaps' lit sides that you see, colony by colony, the first eight far apart. [place, along, which one it came from]
    Q = []; q = sphere(110)
    for i in range(n - 1):
        O = P[i] + q * S[i] * .70; d = unit(EYE - O); k = ((d * q).sum(1) > .30) & (q @ KEY > -.1) & (np.abs(O[:, 0]) < 2.2) & (O[:, 1] > -1.4) & (O[:, 1] < 1.15) & (O[:, 2] > -1.7) & (S[i] > .22)
        k &= (L[i, 4] + q @ L[i, 5:8]) > .30
        if k.any(): k[k] = ~rays(B, O[k] + d[k] * S[i] * .1, d[k], 99);
        if k.any(): k[k] = ~rays(B, O[k] + KEY * S[i] * .1, np.repeat(KEY[None], k.sum(), 0), 99); Q += [(*x, *unit(np.cross(y, r.normal(0, 1, 3))), *(y * .02)) for x, y in zip(O[k], q[k])]
    Q = np.array(Q); print(len(Q), 'places for a copy'); W1 = np.array([(-.60, -.38, -.20), (.38, -.55, 0), (1.18, -.45, -.05), (-.05, .02, -1.05), (-1.45, -.45, .5), (-.05, -.78, .1), (1.80, -.80, .4), (-1.05, .30, -1.4)]); got = [int(np.argmin(np.linalg.norm(Q[:, :3] - w, axis=1))) for w in W1]; par = list(range(8)); free = np.ones(len(Q), bool); free[got] = False
    while len(got) < 520 and free.any():
        f = np.where(free)[0]; D = np.linalg.norm(Q[f, None, :3] - Q[got][None, :, :3], axis=2); j = D.argmin(1); m = D[np.arange(len(f)), j]; w = np.where(m < .055, 9, m) * r.uniform(.6, 1.6, len(f)); b = int(np.argmin(w)); got.append(f[b]); par.append(int(j[b])); free[f[b]] = False
    c = Q[got]; c[:, :3] += r.normal(0, .02, (len(c), 3)); np.c_[c[:, :6], par].astype('f4').tofile(OUT + '/copies.at'); print(len(c), 'copies')

for n_, f in dict(skin=skin, clouds=clouds).items():
    if not ONLY or n_ in ONLY: f()
