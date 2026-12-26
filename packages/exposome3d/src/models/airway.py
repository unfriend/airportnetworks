"""The set 'airway': a piece of a small airway of the lung, about a millimetre wide, opened (step 2; airway_fold.py works out how its lining folds).

  python airway_fold.py <work folder>; python airway.py <work folder> [--quick]        writes data/airway.bin

In it:
  sur, nor, lit   the lining's inner face in six states from open to tight (KEYS), NU points round, NS along: place in the airway's own section (x, y), normal and hollow,
                  and the light that reaches it, from our end and from the far end, once for red light and once for green and blue (it goes from wall to wall and reddens)
  base            the same for the cells' base at the cut
  muc             how far from the lining the mucus stands that gathers in the folds: a ball rolled along the wall does not reach into them
  tuft            the ciliated cells: where they sit (round, along) and a free number
  shade           how much light the muscle's side of the tube gets between the sacs
  foam, vessel    the air sacs round it and the artery that always goes with it, in the set's own space
  cells, soft, web, mus   pictures: the lining's cells from above (height, a free number, which are club cells), the soft tissue, the capillaries of the air sacs, the muscle on the tube's outside (height, its fibres)
"""
import sys, io, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *
from fut import write, KEY
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
WORK = sys.argv[1]; QUICK = '--quick' in sys.argv
Z = np.load(WORK + '/fold.npz'); B0, A0, INFO = Z['B'], Z['A'], Z['info']; KEYS = len(B0); NU, NS = 224, 60; RM = INFO[:, 0]; LEN = 1.16
P0 = np.array([-.13, .03, .56]); TURN = np.deg2rad(66); AZ = np.deg2rad(17); RC = LEN / TURN       # the airway's middle line: from the cut that faces you, turned a little and bending away to the right

def line(s): a = AZ + np.asarray(s) / RC; return np.stack([P0[0] + RC * (np.cos(AZ) - np.cos(a)), np.full_like(a, P0[1]), P0[2] - RC * (np.sin(a) - np.sin(AZ))], -1), np.stack([np.cos(a), 0 * a, np.sin(a)], -1), np.stack([np.sin(a), 0 * a, -np.cos(a)], -1)
def world(x, y, s): c, X, _ = line(s); return c + X * np.asarray(x)[..., None] + np.array([0, 1, 0]) * np.asarray(y)[..., None]
def straight(P):                                                     # and back: (x, y, s) of a point in space
    u = P0[2] + RC * np.sin(AZ) - P[:, 2]; v = P0[0] + RC * np.cos(AZ) - P[:, 0]; return RC - np.hypot(u, v), P[:, 1] - P0[1], (np.arctan2(u, v) - AZ) * RC

# ---------------------------------------------------------------- the lining --
def again(X):                                                        # fewer points round and along, the same line
    ni, nj = X.shape[2], X.shape[1]; u = np.arange(NU) / NU * ni; i = u.astype(int); f = (u - i)[None, None, :, None]; Y = X[:, :, i] * (1 - f) + X[:, :, (i + 1) % ni] * f
    v = np.arange(NS) / (NS - 1) * (nj - 1); j = np.minimum(v.astype(int), nj - 2); g = (v - j)[None, :, None, None]; return Y[:, j] * (1 - g) + Y[:, j + 1] * g
A = again(A0); B = again(B0); s = np.arange(NS) / (NS - 1) * LEN
du = np.roll(A, -1, 2) - np.roll(A, 1, 2); dv = np.gradient(A, s, axis=1); du3 = np.concatenate([du, 0 * du[..., :1]], -1); dv3 = np.concatenate([dv, np.ones_like(dv[..., :1])], -1); N = norm(np.cross(dv3, du3)); inw = -(N[..., 0] * A[..., 0] + N[..., 1] * A[..., 1]).mean(); N = N if inw > 0 else -N; say('lining', A.shape, 'faces in', inw)

from scipy import ndimage as ndi
def pools(k, ball):                                                  # the mucus: all of the opening that a ball of this size cannot reach
    M = A[k].copy(); n = 320; ax = (np.arange(n) + .5) / n - .5; gx, gy = np.meshgrid(ax, ax)
    if ball <= 0: return M
    from skimage.draw import polygon
    for j in range(NS):
        im = np.zeros((n, n), bool); q = (A[k, j] + .5) * n - .5; rr, cc = polygon(q[:, 1], q[:, 0], im.shape); im[rr, cc] = True; d = ndi.distance_transform_edt(im) / n; b = min(ball, .62 * d.max()); er = np.stack([gx[d > b], gy[d > b]], 1); w, i = cKDTree(er).query(A[k, j]); c_ = er[i]; M[k * 0 + j] = c_ + (A[k, j] - c_) * np.minimum(1, b / np.maximum(w, 1e-6))[:, None]
    for _ in range(3): M = .5 * M + .25 * (np.roll(M, 1, 1) + np.roll(M, -1, 1)); M = .6 * M + .2 * (np.concatenate([M[:1], M[:-1]]) + np.concatenate([M[1:], M[-1:]]))
    g = np.linalg.norm(M - A[k], axis=-1); return A[k] + (M - A[k]) * smoothstep(.004, .014, g)[..., None]
MUC = np.stack([pools(k, [0, 0, .030, .046, .060, .070][k]) for k in range(KEYS)]); say('mucus stands', [round(float(np.linalg.norm(MUC[k] - A[k], axis=-1).max()), 3) for k in range(KEYS)])

def scene_of(ms):
    e = rtcs.EmbreeScene(); [TriangleMesh(e, m.pos[m.idx].astype(F)) for m in ms]; return e
def grid(nv, nu): i = np.arange(nv - 1)[:, None]; j = np.arange(nu)[None]; k = (j + 1) % nu; return np.stack([i * nu + j, i * nu + k, i * nu + nu + j, i * nu + k, i * nu + nu + k, i * nu + nu + j], -1).reshape(-1, 3)
LAMP = norm(np.array([-.42, .46, .80])); IDX = grid(NS, NU)
lit = np.zeros((KEYS, NS, NU, 4), F); hol = np.zeros((KEYS, NS, NU), F); NR = 48 if QUICK else 160
for k in range(KEYS):
    S = np.broadcast_to(s[:, None], A[k].shape[:2]); P = world(A[k, ..., 0], A[k, ..., 1], S).reshape(-1, 3); c, X, Tn = line(S.reshape(-1)); n = N[k].reshape(-1, 3); W = norm(X * n[:, :1] + np.array([0, 1, 0]) * n[:, 1:2] + Tn * n[:, 2:3])
    e = scene_of([Mesh(P.astype(F), IDX)]); T, Bn = onb(W.astype(F)); r = rng(k); ph = r.random(len(P)) * 6.283; cs, sn = np.cos(ph)[:, None], np.sin(ph)[:, None]; T, Bn = T * cs + Bn * sn, Bn * cs - T * sn; O = (P + W * .0015).astype(F)
    direct = np.zeros((len(P), 2), F); hits = []; ho = np.zeros(len(P), F)
    for h in hemi(NR, k):
        D = (T * h[0] + Bn * h[1] + W * h[2]).astype(F); q = e.run(O, D, query='INTERSECT', output=True); pid = np.asarray(q['primID']); d = np.asarray(q['tfar']); miss = pid < 0
        front = miss & (D @ np.array([-np.sin(AZ + .5), 0, np.cos(AZ + .5)]) > 0); env = .30 + .35 * np.clip(D[:, 1] * .5 + .5, 0, 1) + 4.2 * np.exp((D @ LAMP - 1) * 9); direct[:, 0] += np.where(front, env, 0); direct[:, 1] += miss & ~front; hits.append(np.where(miss, -1, IDX[np.maximum(pid, 0), 0])); ho += np.where(miss, 1, np.clip(d / .22, 0, 1))
    direct /= NR; hits = np.stack(hits, 1); ok = hits >= 0; at = np.maximum(hits, 0)
    for ch, alb in ((0, .74), (1, .36)):
        E = direct.copy()
        for _ in range(7):
            E = direct + alb * np.where(ok[..., None], E[at], 0).sum(1) / NR; E = E.reshape(NS, NU, 2); E = .6 * E + .1 * (np.roll(E, 1, 1) + np.roll(E, -1, 1) + np.concatenate([E[:1], E[:-1]]) + np.concatenate([E[1:], E[-1:]])); E = E.reshape(-1, 2)
        lit[k, ..., ch] = E[:, 0].reshape(NS, NU); lit[k, ..., 2 + ch] = E[:, 1].reshape(NS, NU)
    hol[k] = (ho / NR).reshape(NS, NU); say('light', k, 'ours', np.percentile(lit[k, ..., 0], [5, 50, 95]).round(3), 'far', np.percentile(lit[k, ..., 2], [5, 50, 95]).round(3), 'hollow', np.percentile(hol[k], [2, 50]).round(2))
code = lambda v, top: np.clip(np.round(np.sqrt(np.clip(v / top, 0, 1)) * 255), 0, 255).astype(np.uint8); LT = [2.4, 1.2]
LIT = np.concatenate([code(lit[..., :2], LT[0]), code(lit[..., 2:], LT[1])], -1); NOR = np.concatenate([np.round((N * .5 + .5) * 255), np.round(hol[..., None] * 255)], -1).clip(0, 255).astype(np.uint8)

# ---------------------------------------------------------------- its cells --
CELL = .0225; PER = 2 * np.pi * .452 * 1.10; nu = int(round(PER / CELL)); nv = int(round(LEN / CELL / .92)); r = rng(3); say('cells', nu, 'x', nv, nu * nv)
c = np.stack([((np.arange(nu)[None] + .5 * (np.arange(nv)[:, None] % 2)) / nu * PER + r.normal(0, .0055, (nv, nu))).ravel() % PER, ((np.arange(nv)[:, None] + .5) / nv * LEN + r.normal(0, .0048, (nv, nu))).ravel()], 1)
wrap = lambda c: np.concatenate([c, c + [PER, 0], c - [PER, 0]])
for _ in range(6):                                                    # they press on one another: each moves to the middle of its room
    g = np.stack([r.random(180000) * PER, r.random(180000) * LEN], 1); _, i = cKDTree(wrap(c)).query(g); j = i % len(c); off = (i // len(c) == 1) * PER - (i // len(c) == 2) * PER; q = g - np.stack([off, 0 * off], 1)
    n_ = np.bincount(j, minlength=len(c)); m_ = np.stack([np.bincount(j, q[:, k], len(c)) for k in (0, 1)], 1) / np.maximum(n_, 1)[:, None]; c = np.where(n_[:, None] > 3, .5 * c + .5 * m_, c); c[:, 0] %= PER
nz = Noise(4); patch = nz(np.stack([c[:, 0] * 6, c[:, 1] * 6, 0 * c[:, 0]], 1)); club = r.random(len(c)) < np.clip(.22 + .30 * patch, .05, .6); say('club cells', club.mean().round(3))
TW, TH = 2048, 656; gx, gy = np.meshgrid((np.arange(TW) + .5) / TW * PER, (np.arange(TH) + .5) / TH * LEN); G = np.stack([gx.ravel(), gy.ravel()], 1); d, i = cKDTree(wrap(c)).query(G, k=3, workers=2); j = i % len(c)
edge = np.clip((d[:, 1] - d[:, 0]) / CELL, 0, 1); cl = club[j[:, 0]]; hh = r.random(len(c)); big = .75 + .5 * hh[j[:, 0]]
dome = np.sqrt(np.clip(1 - (d[:, 0] / (CELL * .60)) ** 2, 0, 1)); H = np.where(cl, .30 + .68 * dome * np.minimum(big, 1) * smoothstep(0, .16, edge), .16 + .16 * smoothstep(0, .30, edge) * dome)
H = H.reshape(TH, TW); CLB = (cl * smoothstep(0, .14, edge)).reshape(TH, TW); CELLS = np.stack([H, hh[j[:, 0]].reshape(TH, TW), CLB], -1)
t = np.where(~club)[0]; t = t[np.argsort(c[t, 1])]; TUFT = np.stack([c[t, 0] / PER * 65535, c[t, 1] / LEN * 65535, hh[t] * 65535], 1).round().clip(0, 65535).astype(np.uint16); say('ciliated', len(t))

# ---------------------------------------------------------------- the muscle on the tube's outside, as a height: bundles that wind round it both ways, spring from the wall, split, join, pass over and under one another and sink into it again --
SM = .80; HM = .027
def muscle_pic(w=2048, h=512):
    u, v = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h * SM); a = u * 2 * np.pi; Pc = 2 * np.pi * .5; cyl = np.stack([np.cos(a) * .5, np.sin(a) * .5, v], -1).astype(F); n1, n2, n3 = Noise(41), Noise(42), Noise(43); th = np.deg2rad(27); ph = []
    for fam, NB in ((0, 14), (1, 12)):
        sg = 1 if fam else -1; ph.append(NB * (v / (Pc * np.tan(th)) - sg * u) + .42 * n1(cyl + fam * 5, 3.1) + .16 * n1(cyl + 9 + fam * 3, 8.) + .3 * fam)
    H, G = [], []
    for fam, NB in ((0, 14), (1, 12)):
        p = ph[fam]; i = np.floor(p); x = p - i - .5; k = np.mod(i, NB); hs_ = lambda q: np.modf(np.abs(np.sin(k * 12.9898 + q + fam * 3.7)) * 43758.5)[0]; own = np.stack([k * 3.1, k * 0 + fam * 11, k * 0], -1).astype(F)
        q = smoothstep(-.80, .02, n2(cyl + own, 2.6) + .25 * (hs_(1.) - .5)); wd = (.31 + .17 * hs_(2.)) * (.45 + .55 * q) * (1 + .22 * n3(cyl + own, 6.)); e = x / wd; dome = np.clip(1 - e * e, 0, 1) ** .72
        fas = n3(np.stack([e * 2.2 + k * 5, cyl[..., 0] * 3 + cyl[..., 2] * 2, cyl[..., 1] * 3 + fam * 7], -1).astype(F), 1.0); fib = .6 * n3(np.stack([x * 46 + k * 9, cyl[..., 0] * 5, cyl[..., 1] * 5 + cyl[..., 2] * 3], -1).astype(F), 1.) + .4 * n1(np.stack([x * 120 + k * 9, cyl[..., 0] * 9, cyl[..., 1] * 9], -1).astype(F), 1.)
        lift = .5 + .5 * np.cos(np.pi * ph[1 - fam] + np.pi * i); H.append(dome * q * (.62 + .22 * hs_(3.)) * (1 + .16 * fas) * (.74 + .42 * lift * smoothstep(0, .5, dome)) + .030 * fib * dome * q); G.append(np.clip(.5 + .42 * fib + .16 * fas, 0, 1))
    o = np.clip(.5 + (H[0] - H[1]) / .10, 0, 1); hh = smax(H[0], H[1], .09); hh = np.clip(hh - .02, 0, 1); return np.stack([hh, G[0] * o + G[1] * (1 - o), 0 * hh], -1).astype(F)
MUS = muscle_pic(); say('muscle covers', float((MUS[..., 0] > .12).mean()), 'highest', float(MUS[..., 0].max()))
sleeve_a = np.arange(96) / 96 * 2 * np.pi; sg_ = np.linspace(0, .82, 24); sl = world((RM[0] + .012) * np.cos(sleeve_a)[None] * np.ones((24, 1)), (RM[0] + .012) * np.sin(sleeve_a)[None] * np.ones((24, 1)), np.broadcast_to(sg_[:, None], (24, 96))).reshape(-1, 3); sleeve = Mesh(sl.astype(F), grid(24, 96))

# ---------------------------------------------------------------- the air sacs and the artery --
VS = np.linspace(.16, 1.05, 34); va = -2.25; VC = world((.5 + .115) * np.cos(va) * np.ones(34), (.5 + .115) * np.sin(va) + .012 * np.sin(VS * 7), VS); VR = .082
ves = tube(VC, VR + .003 * np.sin(VS * 11), 28, caps=False); lum = tube(VC, VR * .80, 28, caps=False); lum.idx = lum.idx[:, ::-1]; lum.nrm = -lum.nrm
ring = np.arange(28); f = np.stack([ring, (ring + 1) % 28 + 28, ring + 28, ring, (ring + 1) % 28, (ring + 1) % 28 + 28], 1).reshape(-1, 3)[:, ::-1]; Tn0 = -(VC[1] - VC[0]) / np.linalg.norm(VC[1] - VC[0]); rim = Mesh(np.concatenate([ves.pos[:28], lum.pos[:28]]), f, np.broadcast_to(Tn0, (56, 3)).astype(F).copy())
nd = 9; a28 = np.arange(28) / 28 * 6.2832; T_, N_, B_ = frames(VC.astype(F)); rr = np.linspace(0, 1, nd); blood = np.concatenate([[(VC[1] + VC[0]) / 2]] + [VC[1] * .55 + VC[0] * .45 + (np.cos(a28)[:, None] * N_[0] + np.sin(a28)[:, None] * B_[0]) * VR * .80 * q for q in rr[1:]]); bf = [[0, 1 + (j + 1) % 28, 1 + j] for j in range(28)] + [t for i in range(nd - 2) for j in range(28) for t in ([1 + i * 28 + j, 1 + i * 28 + (j + 1) % 28, 1 + (i + 1) * 28 + j], [1 + i * 28 + (j + 1) % 28, 1 + (i + 1) * 28 + (j + 1) % 28, 1 + (i + 1) * 28 + j])]
bm = Mesh(blood.astype(F), np.array(bf), np.broadcast_to(Tn0, (len(blood), 3)).astype(F).copy()); g_ = np.cross(bm.pos[bm.idx[:, 1]] - bm.pos[bm.idx[:, 0]], bm.pos[bm.idx[:, 2]] - bm.pos[bm.idx[:, 0]]).sum(0) @ Tn0; bm.idx = bm.idx if g_ > 0 else bm.idx[:, ::-1]
for m, k in ((ves, 0), (lum, 60), (rim, 120), (bm, 200)): m.set(kind=np.full((len(m.pos), 1), k, F))
g2 = np.cross(rim.pos[rim.idx[:, 1]] - rim.pos[rim.idx[:, 0]], rim.pos[rim.idx[:, 2]] - rim.pos[rim.idx[:, 0]]).sum(0) @ Tn0; rim.idx = rim.idx if g2 > 0 else rim.idx[:, ::-1]
vessel = join([ves, rim, bm, lum]); say('vessel', vessel.tris)
# bubbles of many sizes that press on one another: whole and round on the outside of the bunch, thin curved walls between them; about a third of those in front are opened by a round window
q = rng(12); X = q.uniform(-1.25, 1.25, (26000, 3)); RR = .078 + .060 * q.random(26000) ** 1.2; cx_, cy_, cs_ = straight(X); rt_ = np.hypot(cx_, cy_); nzf = Noise(21); tv = cKDTree(VC); wob = nzf(X.astype(F), 2.1)
side = (rt_ > .530 + .60 * RR) & (cs_ > .52 + .62 * RR + .05 * wob) & (rt_ < .82 + .13 * wob); back_ = cs_ > 1.175 + .60 * RR; ok_ = (side | (back_ & (rt_ < .86))) & (np.linalg.norm(X, axis=1) < 1.055 - RR) & (X[:, 2] > -.80) & (tv.query(X)[0] > VR + .012 + .62 * RR); keep = []
for j in np.where(ok_)[0]:
    if len(keep) == 0 or np.min(np.linalg.norm(X[keep] - X[j], axis=1) - .665 * (RR[keep] + RR[j])) > 0: keep.append(j)
SAC, SR = X[keep].astype(F), RR[keep].astype(F); tr = cKDTree(SAC); TONE = q.random(len(SAC)).astype(F); say('sacs', len(SAC))
# each is one thin sheet: a sphere, flat where it meets a neighbour (the plane where both reach equally far), round at the corners; an open one has a round mouth with a rolled lip, and from it doors lead on into one or two neighbours
fwd = norm(np.array([.10, .22, 1.])); opened = q.random(len(SAC)) < .52; AXIS = norm(fwd + q.normal(0, .34, (len(SAC), 3))); doors = [[] for _ in SAC]
for a in np.where(opened)[0]:
    d = np.linalg.norm(SAC - SAC[a], axis=1); b = np.where((d < .95 * (SR + SR[a])) & (d > 0))[0]
    for c_ in b[np.argsort((SAC[b] - SAC[a]) @ AXIS[a])][:2]: t_ = (d[c_] ** 2 + SR[a] ** 2 - SR[c_] ** 2) / (2 * d[c_] ** 2); D_ = (SAC[a] * (1 - t_) + SAC[c_] * t_, .58 * min(SR[a], SR[c_])); doors[a].append(D_); doors[c_].append(D_)
def sac(a, nt=9, nr=16):
    c, r0, z = SAC[a], SR[a], AXIS[a]; e1 = norm(np.cross(z, [.3, 1, .2])); e2 = np.cross(z, e1); t0 = (.62 + .30 * TONE[a]) if opened[a] else 0.; fi = np.arange(nr) / nr * 2 * np.pi; tq = np.arange(nt + 1) / nt; th = t0 * (1 + .20 * np.sin(2 * fi + 40 * TONE[a]) + .12 * np.sin(3 * fi + 90 * TONE[a]))[None] * (1 - tq)[:, None] + np.pi * tq[:, None]
    d = (np.sin(th)[..., None] * (np.cos(fi)[:, None] * e1 + np.sin(fi)[:, None] * e2)[None] + np.cos(th)[..., None] * z).reshape(-1, 3); R = r0 * (1 + .13 * nzf((c + d * r0).astype(F), 5.)); dd = SAC - c; L = np.linalg.norm(dd, axis=1); nb_ = np.where((L > 0) & (L < r0 + SR + .02))[0]
    pl = [(dd[b] / L[b], (L[b] ** 2 + r0 ** 2 - SR[b] ** 2) / (2 * L[b]) - .0016) for b in nb_]; x, y, sv = (float(v[0]) for v in straight(c[None])); o_, X_, _ = line(np.array([sv])); rt = np.hypot(x, y); out_ = (X_[0] * x + np.array([0, 1, 0]) * y) / rt; pl.append((-out_, rt - .526)); dv, iv = tv.query(c); pl.append(((VC[iv] - c) / dv, dv - VR - .006))
    for n_, t_ in pl: k = d @ n_; R = smin(R.astype(F), np.where(k > .05, max(t_, .2 * r0) / np.maximum(k, .05), 9.).astype(F), F(.13 * r0))
    P = c + d * R[:, None]; I = grid(nt + 1, nr); m = Mesh(P.astype(F), I); m.normals()
    if (m.nrm * d).sum() < 0: m.idx = m.idx[:, ::-1]; m.normals()
    if t0:   # (the lip: the sheet rolls inwards and a little back)
        e = P[:nr]; n0 = m.nrm[:nr]; back = norm(P[nr:2 * nr] - e); lip = np.stack([e - n0 * .0030 - back * .0030, e - n0 * .0068 - back * .0005, e - n0 * .0072 + back * .010], 0); P2 = np.concatenate([lip[::-1].reshape(-1, 3), P]); I2 = grid(nt + 4, nr); m2 = Mesh(P2.astype(F), I2); m2.normals()
        if (m2.nrm[3 * nr:] * d).sum() < 0: m2.idx = m2.idx[:, ::-1]; m2.normals()
        m = m2
    v = np.full(len(m.pos), .06)
    for p_, r_ in doors[a]: v = np.minimum(v, np.linalg.norm(m.pos - p_, axis=1) - r_)
    m.idx = m.idx[(v[m.idx] > 0).any(1)]; return m.set(door=v, tone=TONE[a])
fo = join([sac(a, 7, 20) if opened[a] else sac(a, 7, 13) for a in range(len(SAC))])
wall = Mesh(world(A[0, ..., 0] * 1.02, A[0, ..., 1] * 1.02, np.broadcast_to(s[:, None], (NS, NU))).reshape(-1, 3).astype(F), IDX)
fr = Scene([fo, sleeve, vessel]); o0 = fo.tris
# only what an eye in front, above or at the sides can see stays
def visible(m, sc, eyes, both=False):
    ok = np.zeros(m.tris, bool); a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); n = norm(np.cross(b - a, c - a)); o = (a + b + c) / 3 + n * 1e-3
    for e in eyes: D = np.asarray(e, F) - o; L = np.linalg.norm(D, axis=1); D = (D / L[:, None]).astype(F); f = (D * n).sum(1) > 0; h = np.asarray(sc.e.run(o.astype(F), D, query='DISTANCE')) < L; ok |= f & ~h; h = np.asarray(sc.e.run((o - n * 2e-3).astype(F), D, query='DISTANCE')) < L; ok |= ~f & ~h & both
    v = np.zeros(len(m.pos), bool); v[m.idx[ok]] = True; m.idx = m.idx[ok | (v[m.idx].sum(1) >= (2 if both else 1))]; return tidy(m)
EYES = [[x, y, z] for x, y, z in ((0, .4, 2.8), (0, 0, 2.6), (1.4, .7, 2.1), (-1.4, .7, 2.1), (.7, 1.6, 1.9), (0, 2.2, 1.6), (1.9, .3, 1.4), (-1.9, .3, 1.4), (.9, -.6, 2.3), (-.9, -.6, 2.3), (2.3, .8, .4), (0, 1.2, 1.2), (.5, .3, 1.3), (-.4, .1, 1.6), (1.2, .5, 1.2), (.9, .9, 1.5), (-.13, .03, .45), (-.05, -.1, .3), (0., .15, .3))]
fo = visible(fo, fr, EYES, True); say('air sacs', o0, fo.tris)
every = Scene([fo, sleeve, wall, vessel])
for m, ry in ((fo, 96), (vessel, 96)): bake(m, every, KEY, rays=ry if not QUICK else 32, reach=.30, soft=.16, thick=.03); even(m, 'ao'); even(m, 'key')
inn = Mesh(fo.pos, fo.idx[:, ::-1], -fo.nrm); bake(inn, every, KEY, rays=64 if not QUICK else 32, reach=.22, soft=.16, thick=.03); even(inn, 'ao'); even(inn, 'key')   # (and the sheet's other side, for who looks into an open one)
on = lambda v: np.clip(v * (255 if v.max() <= 1.001 else 1), 0, 255); fo.set(kind=np.stack([np.clip((fo.at['door'] + .02) / .08, 0, 1) * 255, fo.at['tone'] * 255, on(inn.at['ao']), on(inn.at['key'])], 1).astype(F)); fo.at.pop('door'); fo.at.pop('tone')
SW, SH = 96, 40; sa, ss = np.meshgrid(np.arange(SW) / SW * 2 * np.pi, (np.arange(SH) + .5) / SH * SM); sp = world(.525 * np.cos(sa), .525 * np.sin(sa), ss); _, X_, _ = line(ss); sk = Mesh(sp.reshape(-1, 3).astype(F), grid(SH, SW), norm(X_ * np.cos(sa)[..., None] + np.array([0, 1, 0]) * np.sin(sa)[..., None]).reshape(-1, 3).astype(F)); bake(sk, Scene([fo, sleeve, vessel]), KEY, rays=128 if not QUICK else 32, reach=.30, soft=.16, thick=.03); even(sk, 'ao', 2); even(sk, 'key', 2)
SHADE = np.stack([sk.at['ao'], sk.at['key']], -1).reshape(SH, SW, 2); SHADE = SHADE / (255 if SHADE.max() > 2 else 1); say('shade', SHADE.min((0, 1)), SHADE.max((0, 1)))

# ---------------------------------------------------------------- pictures --
def tile(f, w, h, o, seed, stretch=(1, 1), n=4):                       # noise that meets itself at the edges
    nn = Noise(seed); a = np.arange(w) / w * 2 * np.pi; b = np.arange(h) / h * 2 * np.pi; Aa, Bb = np.meshgrid(a, b); r1 = f * stretch[0] / 6.283; r2 = f * stretch[1] / 6.283
    P = np.stack([np.cos(Aa) * r1, np.sin(Aa) * r1, np.cos(Bb) * r2 + o], -1).reshape(-1, 3); return (nn.fbm(P, 1., n) + nn.fbm(P[:, [2, 0, 1]] + np.stack([np.sin(Bb).ravel() * r2, 0 * Aa.ravel(), 0 * Aa.ravel()], 1), 1., n)).reshape(h, w)
def soft_pic(w=1024, h=512):                                          # loose tissue: pale fibres that run round in waves, long nuclei, small vessels with red cells
    q = rng(31); yy, xx = np.mgrid[0:h, 0:w]; wav = 14 * tile(5, w, h, 0, 1) + 5 * np.sin(xx / w * 2 * np.pi * 9 + 2 * tile(3, w, h, 4, 2)); v = (yy + wav) / h; col = np.empty((h, w, 3), F); col[:] = lin('#eec4b8')
    fib = np.zeros((h, w), F)
    for k in range(5): g = 34 * (1 + .55 * k); ph = 3.2 * tile(7 + 3 * k, w, h, k * 3, 40 + k, (1, .5)); fib = np.maximum(fib, np.clip(1 - np.abs(((v * g + ph) % 1) - .5) * (5.5 + k), 0, 1) * (.55 + .45 * tile(16, w, h, k, 60 + k)))
    col = col * (1 - .30 * smoothstep(.0, .5, tile(4, w, h, 9, 5) + .2))[..., None]; col = lerp(col, lin('#fbe6dc'), (fib * .75)[..., None]); gap = smoothstep(.25, .75, tile(11, w, h, 2, 6)); col = lerp(col, lin('#b8685f'), (gap * .5 * (1 - fib))[..., None])
    wrapd = lambda cx, cy: (((xx - cx + w / 2) % w) - w / 2, ((yy - cy + h / 2) % h) - h / 2)
    for _ in range(120):
        cx, cy = q.random() * w, q.random() * h; dx, dy = wrapd(cx, cy); a = q.normal(0, .25); L, T = q.uniform(9, 15), q.uniform(2.4, 3.6); e = ((dx * np.cos(a) + dy * np.sin(a)) / L) ** 2 + ((dy * np.cos(a) - dx * np.sin(a)) / T) ** 2; col = lerp(col, lin('#7c3a52'), (.72 * smoothstep(1.25, .6, e))[..., None])
    for _ in range(11):
        cx, cy = q.random() * w, q.random() * h; dx, dy = wrapd(cx, cy); a = q.normal(0, .3); L, T = q.uniform(17, 34), q.uniform(11, 16); u_ = dx * np.cos(a) + dy * np.sin(a); v_ = dy * np.cos(a) - dx * np.sin(a); e = np.sqrt((u_ / L) ** 2 + (v_ / T) ** 2)
        col = lerp(col, lin('#c9827a'), smoothstep(1.28, 1.12, e)[..., None]); col = lerp(col, lin('#5a1216'), smoothstep(1.02, .92, e)[..., None])
        for _ in range(9): rx, ry = q.uniform(-.68, .68, 2); e2 = np.hypot(u_ - rx * L, (v_ - ry * T) * 1.25) / 6.4; col = lerp(col, lin('#c3281f') * (.75 + .5 * smoothstep(.2, .8, e2))[..., None], (smoothstep(1.05, .88, e2) * smoothstep(1.0, .9, e))[..., None])
    return np.sqrt(np.clip(col, 0, 1))
def web_pic(w=1024):                                                  # the air sacs' small vessels: feeding ones that branch, and between them the net, its meshes of many sizes
    yy, xx = np.mgrid[0:w, 0:w]; nx, ny = 30 * tile(5, w, w, 0, 3) + 13 * tile(17, w, w, 6, 13), 30 * tile(5, w, w, 4, 4) + 13 * tile(17, w, w, 7, 14); g = np.stack([(xx + nx).ravel(), (yy + ny).ravel()], 1).astype(F); sh_ = [(a, b) for a in (0, 1, -1) for b in (0, 1, -1)]; out = np.zeros(w * w, F)
    for n, wd, seed, lev, rel in ((30, 9., 7, 1., 3), (130, 5.4, 8, .80, 3), (1500, 6.4, 9, .46, 2)):
        q = rng(seed); c = q.random((n, 2)) * w; W9 = lambda c: np.concatenate([c + [a * w, b * w] for a, b in sh_])
        for _ in range(rel): _, i = cKDTree(W9(c)).query(g[::7]); j = i % n; p = g[::7] - np.array(sh_)[i // n] * w; c = np.stack([np.bincount(j, p[:, k], n) for k in (0, 1)], 1) / np.maximum(np.bincount(j, minlength=n), 1)[:, None] % w
        d, i = cKDTree(W9(c)).query(g, k=2); e = (d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.maximum(np.linalg.norm(W9(c)[i[:, 0]] - W9(c)[i[:, 1]], axis=1), 1)); t = wd * (.75 + .5 * np.clip(tile(6, w, w, seed, seed + 5).ravel() + .5, 0, 1)); thin = smoothstep(-.16, .10, tile(9 if n < 100 else 14, w, w, seed + 1, seed + 9).ravel()); t = t * (.30 + .70 * thin) if n < 200 else t * (.55 + .45 * thin); out = np.maximum(out, lev * (.45 + .55 * thin) * np.clip(1 - (e / t / 1.3) ** 2, 0, 1) ** .8)
    return out.reshape(w, w)
def avif(a, q): b = io.BytesIO(); a = np.clip(np.round(np.asarray(a) * 255), 0, 255).astype(np.uint8); Image.fromarray(a).save(b, 'AVIF', quality=q, speed=4, subsampling='4:4:4'); return b.getvalue()
soft = soft_pic(); web = web_pic(); pics = dict(cells=avif(CELLS, 54), soft=avif(soft, 58), web=avif(np.repeat(web[..., None], 3, -1), 46), mus=avif(MUS, 60)); say('pictures', {k: len(v) // 1024 for k, v in pics.items()}); Image.fromarray((MUS * 255).astype(np.uint8)).save(WORK + '/mus.png')
Image.fromarray((np.clip(soft, 0, 1) * 255).astype(np.uint8)).save(WORK + '/soft.png'); Image.fromarray((web * 255).astype(np.uint8)).save(WORK + '/web.png'); Image.fromarray((CELLS * 255).astype(np.uint8)[:, :1024]).save(WORK + '/cells.png')
q16 = lambda v, k=1: np.clip(np.round(v / .55 * 32767 / k) * k, -32767, 32767).astype(np.int16)      # (k: the last bits, which nobody sees, left out: the file packs better)
TOWNS = np.load(WORK + '/towns.npz')['at']                               # (models/airway_towns.py)
write('airway', dict(foam=fo, vessel=vessel), arrays=dict(sur=q16(A, 8), muc=np.clip(np.round((MUC - A) / .1 * 127), -127, 127).astype(np.int8), shade=np.round(SHADE * 255).clip(0, 255).astype(np.uint8), base=q16(B[:, 0]), nor=NOR, lit=(np.round(LIT / 3.) * 3).clip(0, 255).astype(np.uint8), tuft=TUFT, town=np.round(TOWNS * 32767).astype(np.int16)), images=pics,
      meta=dict(nu=NU, ns=NS, keys=KEYS, rm=[round(float(v), 5) for v in RM], open=[round(float(v / INFO[0, 1]), 4) for v in INFO[:, 1]], p0=P0.tolist(), rc=round(float(RC), 6), az=round(float(AZ), 6), len=LEN, top=.55, lt=LT, cells=[nu, nv], mus=[SM, HM], shade=[SW, SH], per=round(PER, 5)))
