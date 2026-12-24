"""The set 'airway': a piece of a small airway of the lung, about a millimetre wide, opened (step 2; airway_fold.py works out how its lining folds).

  python airway_fold.py <work folder>; python airway.py <work folder> [--quick]        writes data/airway.bin

In it:
  sur, nor, lit   the lining's inner face in five states from open to tight (KEYS), NU points round, NS along: place in the airway's own section (x, y), normal and hollow,
                  and the light that reaches it, from our end and from the far end, once for red light and once for green and blue (it goes from wall to wall and reddens)
  base            the same for the cells' base at the cut
  tuft            the ciliated cells: where they sit (round, along) and a free number
  muscle          the bundles, in the airway's straight coordinates (angle / 2 pi, height over the ring, along): the set bends and tightens them
  foam, vessel    the air sacs round it and the artery that always goes with it, in the set's own space
  cells, soft, web   pictures: the lining's cells from above (height, a free number, which are club cells), the soft tissue, the capillaries in an air sac's wall
"""
import sys, io, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from kit import *
from fut import write, KEY
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
WORK = sys.argv[1]; QUICK = '--quick' in sys.argv
Z = np.load(WORK + '/fold.npz'); B0, A0, INFO = Z['B'], Z['A'], Z['info']; KEYS = 5; NU, NS = 224, 60; RM = INFO[:, 0]; LEN = 1.16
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

# ---------------------------------------------------------------- the muscle: bundles that wind round it both ways and cross --
S0, S1 = .085, .74; NB, NQ, SID = 13, 42, 8; bun = []; nz2 = Noise(9)
for fam in (0, 1):
    sg = 1 if fam else -1
    for b in range(NB):
        a0 = (b + .5 * fam) / NB * 2 * np.pi + r.normal(0, .10); pitch = np.tan(np.deg2rad(23 + 5 * r.random())) * .5; q = np.linspace(-.02, 1, NQ); th = a0 + sg * q * (S1 - S0) / pitch; sv = S0 + q * (S1 - S0)
        k3 = np.stack([q * 3.1, np.full(NQ, b * 3.7), np.full(NQ, fam * 9.1)], 1); sv = sv + .022 * nz2(k3) * smoothstep(0, .12, q); th = th + .07 * nz2(k3 + 5)
        w = (.0275 + .010 * r.random()) * (1 + .30 * nz2(k3 * 1.7 + 9)) * (1 - .75 * smoothstep(.90, 1, q)); tk = .0088 + .0022 * r.random(); h = .0070 + .0068 * np.sin(th * NB * .5 + (np.pi if fam else 0) + sv * 9)   # (one way over, the other under, by turns)
        C = np.stack([th * .5, sv], 1); tg = norm(np.gradient(C, axis=0)); sd = np.stack([-tg[:, 1], tg[:, 0]], 1); ang = np.arange(SID) / SID * 2 * np.pi; ca = np.sign(np.cos(ang)) * np.abs(np.cos(ang)) ** .8; sa = np.sin(ang)
        U = C[:, None] + sd[:, None] * (ca[None, :, None] * w[:, None, None]); hgt = h[:, None] + sa[None] * tk; sS = U[..., 1]; cut = sS < S0 + 1e-4; sS = np.maximum(sS, S0)
        n2 = np.stack([sd[:, None, 0] * (ca / w[:, None]), sa[None] / tk * np.ones((NQ, 1)), sd[:, None, 1] * (ca / w[:, None])], -1); n2 = norm(n2); n2 = np.where(cut[..., None], np.array([0, 0, -1.]), n2)   # (round, out, along)
        p = np.stack([U[..., 0] / .5 / (2 * np.pi), hgt, sS], -1).reshape(-1, 3); ii = np.arange(NQ - 1)[:, None] * SID; jj = np.arange(SID)[None]; kk = (jj + 1) % SID; f = np.stack([ii + jj, ii + kk, ii + SID + jj, ii + kk, ii + SID + kk, ii + SID + jj], -1).reshape(-1, 3)
        if sg > 0: f = f[:, ::-1]
        m = Mesh(p.astype(F), f, n2.reshape(-1, 3).astype(F)); m.set(kind=np.stack([cut.ravel() * 255, np.tile(np.round((ca * .5 + .5) * 255), NQ), np.repeat(np.round(((q * 11) % 1) * 255), SID), np.full(NQ * SID, r.integers(0, 255))], 1).astype(F)); bun.append(m)
mus = join(bun); flat3 = (mus.pos[mus.idx[:, 1]] - mus.pos[mus.idx[:, 0]], mus.pos[mus.idx[:, 2]] - mus.pos[mus.idx[:, 0]]); mus.idx = mus.idx[np.linalg.norm(np.cross(*flat3), axis=1) > 1e-10]; mus = tidy(mus); say('muscle', mus.tris)
def mus_world(k=0): a = mus.pos[:, 0] * 2 * np.pi; R = RM[k] + mus.pos[:, 1]; er = np.stack([np.cos(a), np.sin(a)], 1); et = np.stack([-np.sin(a), np.cos(a)], 1); P = world(R * er[:, 0], R * er[:, 1], mus.pos[:, 2]); _, X, Tn = line(mus.pos[:, 2]); n = mus.nrm; e2 = er * n[:, 1:2] + et * n[:, :1]; return P.astype(F), norm(X * e2[:, :1] + np.array([0, 1, 0]) * e2[:, 1:2] + Tn * n[:, 2:3]).astype(F)
sleeve_a = np.arange(96) / 96 * 2 * np.pi; sg_ = np.linspace(0, .82, 24); sl = world((RM[0] - .003) * np.cos(sleeve_a)[None] * np.ones((24, 1)), (RM[0] - .003) * np.sin(sleeve_a)[None] * np.ones((24, 1)), np.broadcast_to(sg_[:, None], (24, 96))).reshape(-1, 3); sleeve = Mesh(sl.astype(F), grid(24, 96))

# ---------------------------------------------------------------- the air sacs and the artery --
VS = np.linspace(.16, 1.05, 34); va = -2.25; VC = world((.5 + .115) * np.cos(va) * np.ones(34), (.5 + .115) * np.sin(va) + .012 * np.sin(VS * 7), VS); VR = .082
ves = tube(VC, VR + .003 * np.sin(VS * 11), 28, caps=False); lum = tube(VC, VR * .80, 28, caps=False); lum.idx = lum.idx[:, ::-1]; lum.nrm = -lum.nrm
ring = np.arange(28); f = np.stack([ring, (ring + 1) % 28 + 28, ring + 28, ring, (ring + 1) % 28, (ring + 1) % 28 + 28], 1).reshape(-1, 3)[:, ::-1]; Tn0 = -(VC[1] - VC[0]) / np.linalg.norm(VC[1] - VC[0]); rim = Mesh(np.concatenate([ves.pos[:28], lum.pos[:28]]), f, np.broadcast_to(Tn0, (56, 3)).astype(F).copy())
nd = 9; a28 = np.arange(28) / 28 * 6.2832; T_, N_, B_ = frames(VC.astype(F)); rr = np.linspace(0, 1, nd); blood = np.concatenate([[(VC[1] + VC[0]) / 2]] + [VC[1] * .55 + VC[0] * .45 + (np.cos(a28)[:, None] * N_[0] + np.sin(a28)[:, None] * B_[0]) * VR * .80 * q for q in rr[1:]]); bf = [[0, 1 + (j + 1) % 28, 1 + j] for j in range(28)] + [t for i in range(nd - 2) for j in range(28) for t in ([1 + i * 28 + j, 1 + i * 28 + (j + 1) % 28, 1 + (i + 1) * 28 + j], [1 + i * 28 + (j + 1) % 28, 1 + (i + 1) * 28 + (j + 1) % 28, 1 + (i + 1) * 28 + j])]
bm = Mesh(blood.astype(F), np.array(bf), np.broadcast_to(Tn0, (len(blood), 3)).astype(F).copy()); g_ = np.cross(bm.pos[bm.idx[:, 1]] - bm.pos[bm.idx[:, 0]], bm.pos[bm.idx[:, 2]] - bm.pos[bm.idx[:, 0]]).sum(0) @ Tn0; bm.idx = bm.idx if g_ > 0 else bm.idx[:, ::-1]
for m, k in ((ves, 0), (lum, 60), (rim, 120), (bm, 200)): m.set(kind=np.full((len(m.pos), 1), k, F))
g2 = np.cross(rim.pos[rim.idx[:, 1]] - rim.pos[rim.idx[:, 0]], rim.pos[rim.idx[:, 2]] - rim.pos[rim.idx[:, 0]]).sum(0) @ Tn0; rim.idx = rim.idx if g2 > 0 else rim.idx[:, ::-1]
vessel = join([ves, rim, bm, lum]); say('vessel', vessel.tris)
q = rng(12); X = q.uniform(-1.3, 1.3, (9000, 3)); keep = []; D0 = .150
for p in X:                                                          # the sacs' middles: about .18 apart (a fifth of a millimetre)
    if len(keep) == 0 or np.min(np.linalg.norm(np.array(keep) - p, axis=1)) > D0: keep.append(p)
SAC = np.array(keep, F); tr = cKDTree(SAC); nzf = Noise(21); tv = cKDTree(VC); say('sacs', len(SAC))
GR = .118; cx_, cy_, cs_ = straight(SAC); KEEP = (np.linalg.norm(SAC, axis=1) < 1.05 - GR) & (np.hypot(cx_, cy_) < .90 + .10 * nzf(SAC, 1.9)) & (cs_ > .35); tk_ = cKDTree(SAC[KEEP])   # (they hang round the airway as a bunch: whole round sacs at its edge, nothing sliced off)
def foam(P):
    P = np.asarray(P, F); Q = P + .024 * np.stack([nzf(P, 4.4), nzf(P + 3, 4.4), nzf(P + 7, 4.4)], 1); d, i = tr.query(Q, k=9, workers=1); C = SAC[i]; o = np.full(len(P), 9., F); c0 = C[:, 0]
    for k in range(1, 9):
        e = C[:, k] - c0; l = np.linalg.norm(e, axis=1); b = ((d[:, k] ** 2 - d[:, 0] ** 2) / (2 * l)).astype(F); key = (np.minimum(i[:, 0], i[:, k]) * 7919 + np.maximum(i[:, 0], i[:, k]) * 104729) % 1000 / 1000.
        b = np.where(key < .16, 9., b); o = smin(o, b, .052)                                   # (some neighbours are one room: a sac opens into the passage it hangs on)
    x, y, sv = straight(P); rt = np.hypot(x, y); w = o - .0046; dk = tk_.query(Q, k=5, workers=1)[0].astype(F); U = dk[:, 0]
    for k in range(1, 5): U = smin(U, dk[:, k], .030)
    U = U - GR; w = np.maximum(U - .0046, np.minimum(w, -U - .0046))
    w = np.minimum(w, np.maximum(np.abs(rt - .548) - .010, U - .022)); w = np.where(rt < .548, np.maximum(w, np.minimum(.538 - rt, 1.15 - sv)), w)      # the airway's own outer coat; past its end the sacs close it
    dv, _ = tv.query(P, workers=1); w = np.minimum(w, np.abs(dv - VR - .016) - .008); w = np.maximum(w, VR + .010 - dv)
    front = .57 + .030 * nzf(P * [1, 1, 0], 2.3) + .07 * smoothstep(.6, 1.0, rt)
    return smax(smax(w, (front - sv).astype(F), .006), (np.linalg.norm(P, axis=1) - 1.055).astype(F), .010).astype(F)
hs = .011 if QUICK else .0062; NF = 19800
fo = solid(foam, [-1.08] * 3, [1.08, 1.08, .42], hs, 260000 if not QUICK else 120000, least=400)
Pm, Nm = mus_world(); mw = Mesh(Pm, mus.idx, Nm); wall = Mesh(world(A[0, ..., 0] * 1.02, A[0, ..., 1] * 1.02, np.broadcast_to(s[:, None], (NS, NU))).reshape(-1, 3).astype(F), IDX)
fr = Scene([fo, mw, sleeve]); o0 = fo.tris; ctr = fo.pos[fo.idx].mean(1); fo.idx = fo.idx[ctr[:, 2] > -.80]; fo = tidy(fo)
# only what an eye in front, above or at the sides can see stays
def visible(m, sc, eyes):
    ok = np.zeros(m.tris, bool); a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); n = norm(np.cross(b - a, c - a)); o = (a + b + c) / 3 + n * 1e-3
    for e in eyes: D = np.asarray(e, F) - o; L = np.linalg.norm(D, axis=1); D = (D / L[:, None]).astype(F); f = (D * n).sum(1) > 0; h = np.asarray(sc.e.run(o.astype(F), D, query='DISTANCE')) < L; ok |= f & ~h
    v = np.zeros(len(m.pos), bool); v[m.idx[ok]] = True; m.idx = m.idx[ok | (v[m.idx].sum(1) >= 1)]; return tidy(m)
EYES = [[x, y, z] for x, y, z in ((0, .4, 2.8), (0, 0, 2.6), (1.4, .7, 2.1), (-1.4, .7, 2.1), (.7, 1.6, 1.9), (0, 2.2, 1.6), (1.9, .3, 1.4), (-1.9, .3, 1.4), (.9, -.6, 2.3), (-.9, -.6, 2.3), (2.3, .8, .4), (0, 1.2, 1.2), (.5, .3, 1.3), (-.4, .1, 1.6), (1.2, .5, 1.2), (.9, .9, 1.5), (-.13, .03, .45), (-.05, -.1, .3), (0., .15, .3))]
fo = visible(fo, fr, EYES); o1 = fo.tris; fo = simplify(fo, NF); fo.nrm = grad(foam, fo.pos, .008); say('foam', o0, o1, fo.tris)
every = Scene([fo, mw, sleeve, wall, vessel]); 
for m, ry in ((fo, 96), (vessel, 96)): bake(m, every, KEY, rays=ry if not QUICK else 32, reach=.30, soft=.16, thick=.03); even(m, 'ao'); even(m, 'key')
bake(mw, every, KEY, rays=96 if not QUICK else 32, reach=.10, soft=.16, thick=.02); mus.set(ao=mw.at['ao'], key=mw.at['key'], thin=mw.at['thin'])
x, y, sv = straight(fo.pos); rt = np.hypot(x, y); fo.set(kind=np.stack([np.clip((rt - .53) / .5, 0, 1) * 255, np.where(np.abs(grad(foam, fo.pos, .003) @ np.array([0, 0, 1])) > .97, 255, 0)], 1).astype(F))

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
def web_pic(w=512):                                                   # the capillaries in an air sac's wall: a net so close that little is left between
    q = rng(7); n = 260; c = q.random((n, 2)) * w; g = np.stack(np.meshgrid(np.arange(w), np.arange(w)), -1).reshape(-1, 2).astype(F)
    W9 = lambda c: np.concatenate([c + [a * w, b * w] for a in (0, 1, -1) for b in (0, 1, -1)])
    for _ in range(4): _, i = cKDTree(W9(c)).query(g); j = i % n; sh = np.array([(a * w, b * w) for a in (0, 1, -1) for b in (0, 1, -1)])[i // n]; p = g - sh; c = np.stack([np.bincount(j, p[:, k], n) for k in (0, 1)], 1) / np.maximum(np.bincount(j, minlength=n), 1)[:, None] % w
    d, _ = cKDTree(W9(c)).query(g, k=2); e = (d[:, 1] - d[:, 0]) / 2; return (1 - smoothstep(4.0, 8.5, e + 1.6 * tile(9, w, w, 0, 3).ravel())).reshape(w, w)
def avif(a, q): b = io.BytesIO(); a = np.clip(np.round(np.asarray(a) * 255), 0, 255).astype(np.uint8); Image.fromarray(a).save(b, 'AVIF', quality=q, speed=4, subsampling='4:4:4'); return b.getvalue()
soft = soft_pic(); web = web_pic(); pics = dict(cells=avif(CELLS, 74), soft=avif(soft, 62), web=avif(np.repeat(web[..., None], 3, -1), 60))
Image.fromarray((np.clip(soft, 0, 1) * 255).astype(np.uint8)).save(WORK + '/soft.png'); Image.fromarray((web * 255).astype(np.uint8)).save(WORK + '/web.png'); Image.fromarray((CELLS * 255).astype(np.uint8)[:, :1024]).save(WORK + '/cells.png')
q16 = lambda v: np.clip(np.round(v / .55 * 32767), -32767, 32767).astype(np.int16)
TOWNS = np.load(WORK + '/towns.npz')['at']                               # (models/airway_towns.py)
write('airway', dict(muscle=mus, foam=fo, vessel=vessel), arrays=dict(sur=q16(A), base=q16(B[:, 0]), nor=NOR, lit=LIT, tuft=TUFT, town=np.round(TOWNS * 32767).astype(np.int16)), images=pics,
      meta=dict(nu=NU, ns=NS, keys=KEYS, rm=[round(float(v), 5) for v in RM], open=[round(float(v / INFO[0, 1]), 4) for v in INFO[:, 1]], p0=P0.tolist(), rc=round(float(RC), 6), az=round(float(AZ), 6), len=LEN, top=.55, lt=LT, cells=[nu, nv], s0=S0, s1=S1, per=round(PER, 5)))
