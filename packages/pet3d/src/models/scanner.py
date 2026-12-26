"""scanner.py: the long scanner of sets/scan.js: data/scan.bin (--hi: scan_hi.bin). Its measures are those of the longest built (a bore of 76 cm, crystals over
1.94 m in a ring of 78.6 cm, eight units one behind the other; Spencer and others 2021); its housing, its insides and its table are drawn after how such machines
are built, not after one maker's drawings. Cut open towards us from A0 to A1 (0 is towards us, a quarter turn is up). Three meshes: gantry (what stands), couch
(what comes in, in the place where it ends up; its mattress is pressed in by the very person of fig.bin who lies on it) and stand (the table's foot).
The crystals themselves are drawn by the set; here is only how much light gets to them (array ao, a value a corner of their grid)."""
import os, sys, json, struct, numpy as np
from scipy import ndimage as ni
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'data', ''); HI = '--hi' in sys.argv
KEY = norm(np.array([-.52, .74, .43], F)); FR = 3.0; TAU = 2 * np.pi
NA, NX, LX, RD, RB, RO, X0, YF = 48, 40, .97, .393, .38, .80, -.02, -.96; dA = TAU / NA; A0, A1 = -3 * dA, 16 * dA; UP = .035   # (UP: how much higher the person lies than the ring's middle)
polar = lambda x, r, t: np.stack(np.broadcast_arrays(x, r * np.sin(t), r * np.cos(t)), -1).astype(F)
def boxy(r, t):   # (the housing is a rounded square, not a barrel; its bore is round)
    s = (np.abs(np.cos(t)) ** 3.4 + np.abs(np.sin(t)) ** 3.4) ** (-1 / 3.4); k = smoothstep(.50, .66, r); return r * (1 + k * (s - 1))
def sweep(sec, ts, col, gloss, shape=boxy, flip=False):
    sec = np.asarray(sec, float); x, r = sec[:, 0], sec[:, 1]; n = len(sec); P = np.stack([polar(x, shape(r, np.full(n, t)), t) for t in ts]); i, j = np.meshgrid(np.arange(len(ts) - 1), np.arange(n - 1), indexing='ij'); a = (i * n + j).ravel(); q = np.concatenate([np.stack([a, a + 1, a + n], 1), np.stack([a + 1, a + n + 1, a + n], 1)])
    m = Mesh(P.reshape(-1, 3), q[:, ::-1] if flip else q); return m.set(col=lin(col), gloss=F(gloss))
def face(outer, inner, t, side, col, gloss, shape=boxy):   # (what the cut shows of a shell: between its two outlines, point by point)
    o, i = np.asarray(outer, float), np.asarray(inner, float); n = len(o); P = np.concatenate([polar(q[:, 0], shape(q[:, 1], np.full(n, t)), t) for q in (o, i)]); k = np.arange(n - 1); f = np.concatenate([np.stack([k, k + 1, k + n], 1), np.stack([k + 1, k + n + 1, k + n], 1)]); nr = np.array([0, np.cos(t), -np.sin(t)]) * side
    m = Mesh(P, f); fn = np.cross(m.pos[f[:, 1]] - m.pos[f[:, 0]], m.pos[f[:, 2]] - m.pos[f[:, 0]]).sum(0)
    if fn @ nr < 0: m.idx = m.idx[:, ::-1]
    m.nrm = np.broadcast_to(nr, P.shape).astype(F).copy(); return m.set(col=lin(col), gloss=F(gloss))
CUBE = None
def box(lo, hi, bev=.0):   # (a box in x, r, t's own measure, its edges broken where bev is given; each face its own corners)
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); c, h = (lo + hi) / 2, (hi - lo) / 2; V, N, I = [], [], []
    for a in range(3):
        for s in (-1, 1):
            u, v = (a + 1) % 3, (a + 2) % 3; o = len(V)
            for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)): w = np.zeros(3); w[a] = s * h[a]; w[u] = p * (h[u] - bev); w[v] = q * (h[v] - bev); V.append(c + w); n = np.zeros(3); n[a] = s; N.append(n)
            I += [[o, o + 1, o + 2], [o, o + 2, o + 3]] if s > 0 else [[o, o + 2, o + 1], [o, o + 3, o + 2]]
    if bev:   # (the broken edges: a strip between two faces that meet, and a corner between three; found by the corners' places)
        W = np.array(V); M = np.array(N); f = lambda s, a, k: next(i for i in range(24) if M[i][a] == np.sign(s[a]) and all(np.sign(W[i] - c)[b] == s[b] for b in range(3)))
        for a in range(3):
            u, v = (a + 1) % 3, (a + 2) % 3
            for p in (-1, 1):
                for q in (-1, 1):
                    s0, s1 = np.zeros(3), np.zeros(3); s0[a], s1[a] = -1, 1; s0[u] = s1[u] = p; s0[v] = s1[v] = q; A, B, C, D = f(s0, u, 0), f(s1, u, 0), f(s1, v, 0), f(s0, v, 0); d = np.zeros(3); d[u], d[v] = p, q
                    for t in ([A, B, C], [A, C, D]): g = np.cross(W[t[1]] - W[t[0]], W[t[2]] - W[t[0]]); I.append(t if g @ d > 0 else t[::-1])
        for s in np.stack(np.meshgrid(*[[-1, 1]] * 3), -1).reshape(-1, 3).astype(float): t = [f(s, a, 0) for a in range(3)]; g = np.cross(W[t[1]] - W[t[0]], W[t[2]] - W[t[0]]); I.append(t if g @ s > 0 else t[::-1])
    return np.array(V), np.array(N), np.array(I)
def radial(x, r0, r1, t, hx, ht, col, gloss, bev=.0):   # (a box that stands on the ring at angle t: along x, outwards, round)
    v, n, i = box((-hx, r0, -ht), (hx, r1, ht), bev); er, et = np.array([0, np.sin(t), np.cos(t)]), np.array([0, np.cos(t), -np.sin(t)]); M = np.stack([[1, 0, 0], er, et]); P = v @ M; P[:, 0] += x; m = Mesh(P, i, n @ M)
    if np.linalg.det(M) < 0: m.idx = m.idx[:, ::-1]
    return m.set(col=lin(col), gloss=F(gloss))
def rounded(lo, hi, r, tris, col, gloss, extra=None):   # (a housing with soft edges)
    lo, hi = np.asarray(lo, F), np.asarray(hi, F); c, h = (lo + hi) / 2, (hi - lo) / 2 - r
    def f(X):
        q = np.abs(X - c) - h; d = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r; return (d if extra is None else extra(X, d)).astype(F)
    return solid(f, lo, hi, .012, tris).set(col=lin(col), gloss=F(gloss))

def person():
    """the skin of the one who lies there, turned as sets/scan.js lays them down"""
    b = open(OUT + 'fig_hi.bin', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); at = 8 + n; m = h['meshes']['skin']; p = np.frombuffer(b, np.int16, m['n'] * 4, at + m['p']).reshape(-1, 4)[:, :3] / 32767 * m['s']; d = np.frombuffer(b, np.uint8, m['ib'], at + m['ix']); ix, v, s, top = [], 0, 0, -1
    for q in d.tolist():
        v |= (q & 127) << s; s += 7
        if q < 128: c = v // 2 if v % 2 == 0 else -(v + 1) // 2; k = top + 1 - c; ix.append(k); top = max(top, k); v = s = 0
    return Mesh(np.stack([-p[:, 1] + X0, p[:, 2] + UP, -p[:, 0]], 1), np.array(ix).reshape(-1, 3))
def under(m, gx, gz):   # (how low the person comes over each place of the couch)
    a = m.pos[m.idx]; o = np.full((len(gx), len(gz)), 9., F); dx, dz = gx[1] - gx[0], gz[1] - gz[0]
    for u in np.linspace(0, 1, 9):
        for w in np.linspace(0, 1 - u, max(1, int(round((1 - u) * 8)) + 1)): q = a[:, 0] * u + a[:, 1] * w + a[:, 2] * (1 - u - w); i, j = np.round((q[:, 0] - gx[0]) / dx).astype(int), np.round((q[:, 2] - gz[0]) / dz).astype(int); k = (i >= 0) & (j >= 0) & (i < len(gx)) & (j < len(gz)); np.minimum.at(o, (i[k], j[k]), q[k, 1])
    return o
def sheet(X, Y, Z, col, gloss, up=1):   # (a surface given on a grid)
    n, k = X.shape; i, j = np.meshgrid(np.arange(n - 1), np.arange(k - 1), indexing='ij'); a = (i * k + j).ravel(); f = np.concatenate([np.stack([a, a + 1, a + k], 1), np.stack([a + 1, a + k + 1, a + k], 1)]); m = Mesh(np.stack([X, Y, Z], -1).reshape(-1, 3), f)
    if m.nrm[:, 1].mean() * up < 0: m.idx = m.idx[:, ::-1]; m.normals()
    return m.set(col=lin(col), gloss=F(gloss))

# ------------------------------------------------------------------ the parts --
def housing():
    hx, q = 1.16, 11 if HI else 5; sec = []
    def arc(cx, cr, r, a, b, n=q): sec.extend([[cx + r * np.cos(t), cr + r * np.sin(t)] for t in np.linspace(np.radians(a), np.radians(b), n)])
    # from inside the bore: the liner's end, a lip that opens like a trumpet, the front, a soft shoulder, the side with its joints
    groove = lambda x: [[x - .0045, RO], [x - .0030, RO - .0075], [x + .0030, RO - .0075], [x + .0045, RO]]
    half = [[LX + .012, RB]]; [half.append([LX + .012 + .118 * np.sin(t), RB + .118 * (1 - np.cos(t))]) for t in np.linspace(.12, np.radians(84), 14 if HI else 7)]; half += [[hx - .004, .60], [hx - .003, .607], [hx + .004, .611], [hx + .004, RO - .135]]
    half += [[hx + .004 - .13 + .13 * np.cos(t), RO - .13 + .13 * np.sin(t)] for t in np.linspace(.12, np.pi / 2, q)]
    side = [[.98, RO]] + groove(.90)[::-1] + [[.75, RO], [.60, RO]] + groove(.45)[::-1] + [[.30, RO], [.15, RO]]; o = half + side; sec = np.array(o + [[0, RO]] + [[-x, r] for x, r in o[::-1]])
    # (its inner side: the same line a wall's breadth further in)
    d = np.gradient(sec, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); nr = np.stack([d[:, 1], -d[:, 0]], 1); nr = ni.gaussian_filter1d(nr, 2, axis=0, mode='nearest'); nr /= np.linalg.norm(nr, axis=1, keepdims=True); mid = sec.mean(0) * [0, 1]; s = np.sign(((mid - sec) * nr).sum(1)); s[:] = np.sign(np.median(s)); inn = sec + nr * s[:, None] * .020
    ts = np.linspace(A1, A0 + TAU, 121 if HI else 49); M = [sweep(sec, ts, '#dfe5ee', .62), sweep(inn, ts, '#5b6678', .2, flip=True)]
    for m, sg in zip(M, (1, -1)):   # (outwards is outwards: away from the wall's middle)
        c = m.pos - np.concatenate([np.stack([polar(((sec + inn) / 2)[:, 0], boxy(((sec + inn) / 2)[:, 1], np.full(len(sec), t)), t) for t in ts]).reshape(-1, 3)])
        if (c * m.nrm).sum() < 0: m.idx = m.idx[:, ::-1]; m.normals()
    # grey joints: what lies in a groove is dark
    x = np.abs(M[0].pos[:, 0]); r = np.hypot(M[0].pos[:, 1], M[0].pos[:, 2]); g = (np.minimum(np.abs(x - .90), np.abs(x - .45)) < .0036) & (r > .7); M[0].at['col'][g] = lin('#39424f')
    for t, sd in ((A1, -1), (A0, 1)): M.append(face(sec, inn, t, sd, '#aeb9c8', .35))
    return M, sec
def insides():
    """what the cut lays open, unit by unit: behind each block of crystals its light sensors on a green board, a cold plate with fins, its electronics and
    its cable; eight units between steel rings, held by rails, with the pipes of the cooling water and the cables to the outside"""
    M = []; r = rng(5); w = 2 * LX / NX; ring = lambda x, h, r0, r1, col, gloss, t0, t1, n: sweep([[x - h, r0], [x + h, r0], [x + h, r1], [x - h, r1], [x - h, r0]], np.linspace(t0, t1, n), col, gloss, shape=lambda q, t: q)
    for t_, sd in ((A1, 1), (A0, -1)):   # (sd: which way the ring goes on from the cut)
        for c in range(3 if HI else 2):
            t = t_ + sd * (c + .5) * dA
            for j in range(NX):
                x = -LX + (j + .5) * w; hx, ht = w * .5 * .93, lambda q: q * dA * .5 * .93; u = r.random(5)
                M += [radial(x, .4150, .4185, t, hx, ht(.415), '#8fa0b0', .3), radial(x, .4192, .4230, t, hx, ht(.42), ('#1f7a5c', '#1b6d58')[(j + c) % 2], .5)]
                if not HI: M += [radial(x, .4255, .452, t, hx, ht(.43), '#a9b4c0', .7), radial(x, .457, .494, t, hx * .86, ht(.44) * .8, '#232a36', .4)]; continue
                M += [radial(x, .4250, .4300, t, hx, ht(.425), '#7f8a98', .8, .0008)]
                for k in range(6): v, n, i = box((-hx, .4300, -.0011), (hx, .4500, .0011)); er, et = np.array([0, np.sin(t), np.cos(t)]), np.array([0, np.cos(t), -np.sin(t)]); B = np.stack([[1, 0, 0], er, et]); P = v @ B + et * ((k - 2.5) * .0092); P[:, 0] += x; m = Mesh(P, i[:, ::-1] if np.linalg.det(B) < 0 else i, n @ B); M.append(m.set(col=lin('#6f7a88'), gloss=F(.75)))
                M += [radial(x, .4530, .4900, t, hx * .84, ht(.44) * .82, ('#2a3240', '#303a4a')[(j // 5 + c) % 2], .45, .002), radial(x + hx * .3, .4900, .4990, t, hx * .28, ht(.44) * .30, '#c79a45', .8, .001)]
                e = polar(np.array([x + hx * .3] * 3 + [x + .02 * (u[0] - .5)] * 2), np.array([.498, .515, .535 + .02 * u[1], .585, .640]), t + sd * np.array([0, .004, .02 * (u[2] - .3), .035 * u[3], .05 * u[3]])); M.append(tube(spline(e, 9), .0026, 5, caps=False).set(col=lin(('#d9772b', '#3a4250', '#3a4250')[int(u[4] * 3)]), gloss=F(.4)))
        a, b = t_ + sd * .012, t_ + sd * .62
        for k in range(9): x = -LX + k * LX / 4; M.append(ring(x, .0055, .4235, .675, '#94a0ae', .75, *sorted((a, b)), 9))
        z = np.linspace(-1.03, 1.03, 60 if HI else 24)
        for q, dt, rr, col, g in ((.606, .055, .0130, '#7d8896', .8), (.606, .30, .0130, '#7d8896', .8), (.545, .040, .0085, '#c07a42', .9), (.545, .085, .0085, '#c07a42', .9), (.563, .130, .0075, '#2f6fb5', .5)): M.append(tube(polar(z, q + 0 * z, t_ + sd * dt), rr, 10 if HI else 6).set(col=lin(col), gloss=F(g)))
        for k in range(9 if HI else 5): u = r.random(4); q = .690 + .028 * u[0] + .006 * np.sin(z * (3 + 4 * u[1]) + 9 * u[2]); M.append(tube(polar(z, q, t_ + sd * (.03 + .022 * k + .012 * np.sin(z * 4 * u[3] + 7 * u[0]))), .0055 + .002 * u[1], 7 if HI else 4).set(col=lin(('#20262f', '#2b323d', '#d9772b', '#20262f', '#3d6ea5', '#59636f', '#20262f', '#2b323d', '#8f3b34')[k]), gloss=F(.35)))
        for k in range(8):   # (a supply between two rings)
            x = -LX + (k + .5) * LX / 4; M.append(radial(x, .625, .668, t_ + sd * .11, .085, .040, '#46525f', .4, .003)); M.append(radial(x - .03, .632, .660, t_ + sd * .048, .018, .0012, '#101319', .5)); M.append(radial(x + .05, .640, .648, t_ + sd * .0475, .004, .0012, '#58e0a0', .5))
    return M
def couch(P):
    gx = np.linspace(-1.06, .985, 260 if HI else 120); gz = np.linspace(-.292, .292, 90 if HI else 40); U = under(P, gx, gz); mid = np.abs(gz) < .17; lo = U[:, mid].min(1); lo = np.where(lo > 5, np.nan, lo); k = np.where(np.isfinite(lo))[0]; lo = np.interp(np.arange(len(gx)), k, lo[k]); YP = -.166
    base = np.clip(lo + .012, YP + .034, YP + .062); base = ni.gaussian_filter1d(base, 16 * len(gx) / 260, mode='nearest'); base = np.maximum(base, YP + .034 + .052 * smoothstep(-.80, -.90, gx))   # (a pad of even thickness, a pillow under the head)
    X, Z = np.meshgrid(gx, gz, indexing='ij'); s = np.abs(Z) / .292; top = base[:, None] + .046 * s ** 2.4; free = U - .0012; h = np.minimum(top, free); h = np.minimum(ni.gaussian_filter(h, 1.6 * len(gx) / 260), free); e = np.minimum((.292 - np.abs(Z)) / .022, np.minimum((X - gx[0]) / .03, (gx[-1] - X) / .03)); e = np.clip(e, 0, 1); pal = YP + .058 * (np.abs(Z) / .30) ** 2; Y = pal + (h - pal) * np.sqrt(1 - (1 - e) ** 2)
    M = [sheet(X, Y, Z, '#27313f', .22)]
    x = np.r_[np.linspace(-1.12, -1.0, 12), np.linspace(-.9, 1.9, 26)]; v = np.linspace(-1, 1, 33 if HI else 17); wd = .305 * np.sqrt(np.clip(1 - np.clip((-.98 - x) / .1405, 0, 1) ** 2.4, 0, 1)); X, V = np.meshgrid(x, v, indexing='ij'); Z = V * wd[:, None]; q = np.abs(Z) / .30; Y = YP + .058 * q ** 2; th = .017 * np.sqrt(np.clip(1 - V ** 6, 0, 1))
    M += [sheet(X, Y, Z, '#20262f', .55), sheet(X, Y - th, Z, '#aab4c0', .5, up=-1)]
    for s in (-1, 1): z = s * .3065; xs = np.linspace(-.96, 1.9, 40); M.append(tube(np.stack([xs, 0 * xs + YP + .058 * 1.03 - .004, 0 * xs + z], 1), .0062, 8).set(col=lin('#c2cbd6'), gloss=F(.8)))
    return M
def stand():
    M = [rounded((-.98, YF, -.46), (.98, -.60, .46), .05, 1600 if HI else 700, '#5a6577', .35)]
    M += [rounded((1.42, -.262, -.285), (2.86, -.192, .285), .030, 900 if HI else 400, '#d5dce6', .55), rounded((1.62, -.80, -.21), (2.66, -.24, .21), .06, 1200 if HI else 500, '#9aa5b5', .5), rounded((1.46, YF, -.30), (2.80, -.80, .30), .055, 1000 if HI else 450, '#dfe5ee', .55)]
    for s in (-1, 1): M.append(rounded((1.44, -.246, s * .286 - .006), (2.84, -.216, s * .286 + .006), .005, 300 if HI else 160, '#6d7887', .8))
    return M

def main():
    P = person(); H, sec = housing(); I = insides(); C = couch(P); S = stand(); say('parts', sum(m.tris for m in H), sum(m.tris for m in I), sum(m.tris for m in C), sum(m.tris for m in S))
    # the crystals, as a wall with a thickness, and the floor: they throw shadows too
    ts = np.linspace(A1, A0 + TAU, 60); W = [sweep([[-LX, RD], [LX, RD], [LX, RD + .021], [-LX, RD + .021], [-LX, RD]], ts, '#ffffff', 0, shape=lambda q, t: q)]; fl = Mesh([[-9, YF, -9], [9, YF, -9], [9, YF, 9], [-9, YF, 9]], [[0, 2, 1], [0, 3, 2]])
    ctx = Scene(H + I + C + S + W + [fl]); out = {}
    I = [seen(join(I), ctx, 48)]; say('insides one can see', I[0].tris)
    for name, ms in (('gantry', H + I), ('couch', C), ('stand', S)):
        for m in ms: bake(m, ctx, KEY, rays=128 if HI else 80, reach=.42 if m is not I[0] else .10, soft=.16, thick=.004, eps=5e-4); m.set(room=F(0)); m.at['thin'][:] = 0
        for m in ms[:2]: even(m, 'ao', 1); even(m, 'sky', 1); even(m, 'key', 1)
        out[name] = join(ms); say(name, out[name].tris)
    g = Mesh(np.concatenate([polar(-LX + np.arange(NX + 1) * 2 * LX / NX, RD - .001, np.full(NX + 1, a * dA)) for a in range(NA + 1)]), [[0, 1, 2]]); a = np.repeat(np.arange(NA + 1), NX + 1) * dA; g.nrm = np.stack([0 * a, -np.sin(a), -np.cos(a)], 1).astype(F); g.at = {}; bake(g, ctx, KEY, rays=128, reach=.5, soft=.2, thick=.004, eps=1e-3); ao = np.stack([g.at['ao'], g.at['key']], 1)
    e = '_hi' if HI else ''; pack(OUT + f'scan{e}.bin', out, more={'ao': np.clip(np.round(ao * 255), 0, 255).astype(np.uint8).ravel()}, frame=FR); print(os.path.getsize(OUT + f'scan{e}.bin') / 1e6, 'MB')
if __name__ == '__main__': main()
