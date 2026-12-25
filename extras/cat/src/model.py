# From the sculpture (body.py) to the mesh the headset draws: the surface found on a fine grid, thinned (more left on the
# face and paws), its normals taken from the sculpture itself, each corner bound to the bones whose shapes it lies on, laid
# flat for the coat. model.py <work folder> [triangles]: writes work/mesh.npz (coat.py and pack.py read it)
import sys, os, time
import numpy as np, body as B
from skimage.measure import marching_cubes
import fast_simplification, xatlas
work = sys.argv[1]; NTRI = int(sys.argv[2]) if len(sys.argv) > 2 else 7600
os.makedirs(work, exist_ok=True); t0 = time.time()
def say(*a): print('%5.1f s' % (time.time() - t0), *a, flush=True)

# ---- the surface: a coarse look first, then the fine grid only where the surface is
h = .085
lo = np.array([-7.6, -.6, -45.5]); hi = np.array([7.6, 34.2, 27.2]); n = np.ceil((hi - lo) / h).astype(int) + 1
bk = 8; nb = -(-n // bk); n = nb * bk + 1
cc = np.stack(np.meshgrid(*[lo[a] + (np.arange(nb[a]) + .5) * bk * h for a in range(3)], indexing='ij'), -1).reshape(-1, 3)
near = np.abs(B.f(cc)) < bk * h * 1.45
vol = np.full(n, 1.0, np.float32)
sg = B.f(cc) < 0
for q, inside in zip(np.argwhere(np.ones(nb, bool)), sg):
    if inside: vol[tuple(slice(q[a] * bk, q[a] * bk + bk + 1) for a in range(3))] = -1.0
g = np.arange(bk + 1); go = np.stack(np.meshgrid(g, g, g, indexing='ij'), -1).reshape(-1, 3)
ix = np.argwhere(near.reshape(nb)); pts = (ix[:, None, :] * bk + go[None]).reshape(-1, 3)
d = B.f(lo + pts * h); vol[pts[:, 0], pts[:, 1], pts[:, 2]] = d
v, f, _, _ = marching_cubes(vol, 0.0); v = lo + v * h
f = f[:, ::-1] if np.einsum('ij,ij->i', np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), v[f].mean(1) - np.array([0, 18, 0])).sum() < 0 else f
# (the largest piece only: the grid can leave a crumb inside the mouth)
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
A = sp.coo_matrix((np.ones(len(f) * 3), (f.ravel(), np.roll(f, 1, 1).ravel())), (len(v),) * 2)
_, lab = connected_components(A, False); big = np.bincount(lab).argmax(); f = f[lab[f[:, 0]] == big]
say('surface', len(v), len(f))

# ---- thinned: the head and the paws are blown up first, so they keep more
def warp(p):
    q = p.copy()
    def blow(c, r0, r1, s, m):
        d = np.linalg.norm(p - c, axis=1); w = np.clip((r1 - d) / (r1 - r0), 0, 1); w = w * w * (3 - 2 * w)
        return (p - c) * ((s - 1) * w * m)[:, None]
    q += blow(B.H(0, -.6, 2.0), 4.0, 9.5, 1.9, 1.0)
    for S in (1, -1): q += blow(B.H(2.06 * S, 0, 3.0), 1.2, 2.6, 1.7, 1.0)
    eb, eR, eL = B.ear_frame(); ec = eb + eR[:, 1] * eL * .5
    for S in (1, -1): q += blow(ec * (S, 1, 1), 2.2, 5.6, 1.85, 1.0)   # (the ears: thin leaves, their rims are seen against the light)
    for z in (-15, -8, -1, 6, 12): q += blow(np.array((0, 24.5, z)), 2.0, 7.5, 1.32, 1.0)   # (the back and the rump: when it bends, they are the outline)
    for S in (1, -1): q += blow(np.array((4.6 * S, 16.5, -15.0)), 2.5, 7.0, 1.30, 1.0)   # (the haunches: round when it sits or lies)
    for j in range(1, 8): q += blow(B.jt('tail%d' % j), 1.2, 4.2, 1.30, 1.0)
    for j in ('toesFL', 'toesFR', 'toesHL', 'toesHR'): q += blow(B.jt(j) + (0, 0, 1.2), 2.2, 5.0, 1.45, 1.0)
    return q
vw = warp(v)
o = fast_simplification.simplify(vw.astype(np.float32), f.astype(np.int32), target_count=60000, agg=3)
import subprocess
np.savez(os.path.join(work, 'thick.npz'), v=o[0].astype(float), f=o[1].astype(np.int32), n=NTRI)
subprocess.run([os.environ.get('BPY', 'python3'), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'thin.py'), os.path.join(work, 'thick.npz'), os.path.join(work, 'thin.npz')], check=True, stdout=subprocess.DEVNULL)
o = np.load(os.path.join(work, 'thin.npz')); vd, fd = o['v'], o['f'].astype(np.int64)
# (back from the blown-up shape: each corner takes the nearest point of the fine surface)
from scipy.spatial import cKDTree
kd = cKDTree(vw); dd, ii = kd.query(vd, k=6); w = 1 / (dd + 1e-6); w /= w.sum(1, keepdims=True); vd = (v[ii] * w[..., None]).sum(1)
def grad(p, e=.03):
    G = np.stack([B.f(p + e * a) - B.f(p - e * a) for a in np.eye(3)], 1); return G / (np.linalg.norm(G, axis=1, keepdims=True) + 1e-9)
for _ in range(4): vd -= grad(vd) * np.clip(B.f(vd), -.08, .08)[:, None] * .8
# (a triangle folded over by the thinning shows as a speck: its corners are eased towards their neighbours, back on the surface)
def folded():
    n_ = np.cross(vd[fd[:, 1]] - vd[fd[:, 0]], vd[fd[:, 2]] - vd[fd[:, 0]]); l_ = np.linalg.norm(n_, axis=1); g_ = grad(vd[fd].mean(1)); gm = grad(vd); gm = gm[fd].mean(1)
    e_ = np.max([np.linalg.norm(vd[fd[:, a]] - vd[fd[:, (a + 1) % 3]], axis=1) for a in range(3)], axis=0)
    return (np.maximum((n_ * g_).sum(1), (n_ * gm).sum(1)) / (l_ + 1e-12) < .30) | (l_ / (e_ * e_ + 1e-12) < .03)
for it in range(40):
    bad = folded()
    if it == 0: n0 = int(bad.sum())
    if not bad.any(): break
    ed = np.concatenate([fd[:, [0, 1]], fd[:, [1, 2]], fd[:, [2, 0]]]); sm_ = np.zeros_like(vd); ct = np.zeros(len(vd)); np.add.at(sm_, ed[:, 0], vd[ed[:, 1]]); np.add.at(ct, ed[:, 0], 1)
    k = np.unique(fd[bad]); vd[k] += (sm_[k] / np.maximum(ct[k], 1)[:, None] - vd[k]) * .45
    for _ in range(2): vd[k] -= grad(vd[k]) * np.clip(B.f(vd[k]), -.08, .08)[:, None] * .8
say('folded triangles', n0, 'then', int(folded().sum()), 'after', it, 'at', np.round(vd[fd[folded()]].mean(1)[:6], 1).tolist())
used = np.unique(fd); m = -np.ones(len(vd), int); m[used] = np.arange(len(used)); vd, fd = vd[used], m[fd]
ar = np.linalg.norm(np.cross(vd[fd[:, 1]] - vd[fd[:, 0]], vd[fd[:, 2]] - vd[fd[:, 0]]), axis=1); fd = fd[ar > 1e-6]
nrm = grad(vd)
fn = np.cross(vd[fd[:, 1]] - vd[fd[:, 0]], vd[fd[:, 2]] - vd[fd[:, 0]]); vn_ = np.zeros_like(vd)
for a in range(3): np.add.at(vn_, fd[:, a], fn)
vn_ /= np.linalg.norm(vn_, axis=1, keepdims=True) + 1e-12
bad = ~np.isfinite(nrm).all(1) | ((nrm * vn_).sum(1) < .2); nrm[bad] = vn_[bad]
say('thinned', len(vd), len(fd), 'off the surface by at most %.3f cm' % np.abs(B.f(vd)).max(), 'on the head', int((vd[fd].mean(1)[:, 2] > 15).sum()))

# ---- the bones: each corner by how near it is to each shape (its bones), smoothed over the mesh, four at most
t, c, R, r, k, bs, mm = B.PACK
W = np.zeros((len(vd), len(B.BONES))); idx = {b: i for i, b in enumerate(B.BONES)}
D = B.each(vd, t, c, R, r, mm)
dm = D.min(1, keepdims=True)
kap = np.array([{'0': .35}.get('', .75 if p['n'].rstrip('~')[:3] in ('rib', 'bel', 'rum', 'spi', 'bri', 'nec', 'thr', 'thi', 'ham', 'bla', 'arm', 'tri') else .35) for p in B.P])
E = np.exp(-(D - dm) / kap)
for i, p in enumerate(B.P):
    for bn, w in p['b'].items(): W[:, idx[bn]] += E[:, i] * w
W /= W.sum(1, keepdims=True)
# (a side's bones only on its side)
for bn, j in idx.items():
    if bn[-1] in 'LR' and not bn.startswith('tail'):
        s = 1 if bn[-1] == 'L' else -1; W[:, j] *= np.clip((vd[:, 0] * s + .5) / 1.0, 0, 1)
W /= W.sum(1, keepdims=True)
# (welded neighbours for the smoothing)
Ad = sp.coo_matrix((np.ones(len(fd) * 6), (np.concatenate([fd.ravel(), np.roll(fd, 1, 1).ravel()]), np.concatenate([np.roll(fd, 1, 1).ravel(), fd.ravel()]))), (len(vd),) * 2).tocsr()
Ad.data[:] = 1; deg = np.asarray(Ad.sum(1)).ravel(); L = sp.diags(1 / deg) @ Ad
headness = np.clip((vd[:, 2] - 13.5) / 3, 0, 1) * np.clip((vd[:, 1] - 18) / 3, 0, 1)
for _ in range(7): W = W * (1 - .55 * (1 - headness))[:, None] + (L @ W) * (.55 * (1 - headness))[:, None]
for _ in range(2): W = W * .75 + (L @ W) * .25
# (the loose skin over the withers rides on the top edges of the blades: what one sees working over a walking cat's back)
for S in 'LR':
    q = 1 if S == 'L' else -1; g = .85 * np.exp(-((vd[:, 0] * q - 1.7) / 1.8) ** 2 - ((vd[:, 1] - 24.4) / 2.4) ** 2 - ((vd[:, 2] - 6.6) / 3.0) ** 2) * np.clip(vd[:, 0] * q / 1.2 + .5, 0, 1)
    W *= (1 - g)[:, None]; W[:, idx['blade' + S]] += g
# the lower jaw: what lies under the mouth's slit follows the jaw, by its angle about the hinge
hj = B.jt('jaw'); y, z = vd[:, 1] - hj[1], vd[:, 2] - hj[2]; ang = np.arctan2(-y, z); rr = np.hypot(y, z)
front = np.clip((z - .2) / 2.2, 0, 1) * np.clip((9 - rr) / 2, 0, 1) * (vd[:, 1] > 18)
jawy = np.clip((ang - B.drop(np.abs(vd[:, 0]) / B.HS) - .42) / .16, 0, 1) * front
hw = W[:, idx['head']] + W[:, idx['jaw']]; W[:, idx['jaw']] = 0
sel = front > 0; W[:, idx['head']] = hw
jw = jawy * np.clip(1 - W[:, idx['neck']] - W[:, idx['neck2']], 0, 1)
W *= (1 - jw)[:, None]; W[:, idx['jaw']] += jw
# the lids: on the ball round each eye, the upper by its height over the corner line
for S, s in (('L', 1), ('R', -1)):
    e = B.jt('eye' + S); q = (vd - e) * (s, 1, 1) / B.HS; ca, sa = np.cos(B.TILT), np.sin(B.TILT); u = ca * q[:, 0] + sa * q[:, 1]; vv = -sa * q[:, 0] + ca * q[:, 1]
    rad = np.linalg.norm(q, axis=1); edge = np.array([B.lens(a - .16 * s * b_ * s, b, 1.0) for a, b, b_ in zip(q[:, 0], q[:, 1], q[:, 2])])
    wl = np.clip(1 - np.maximum(edge, 0) / .62, 0, 1) ** 1.3 * np.clip((1.75 - rad) / .25, 0, 1) * (q[:, 2] > -.2)
    up = np.clip(vv / .22 + .15, 0, 1); cor = np.clip((1.02 - np.abs(u)) / .3, 0, 1)
    for nm, w in (('lidU', wl * up * cor), ('lidD', wl * (1 - up) * cor)): W *= (1 - w)[:, None]; W[:, idx[nm + S]] += w
W = np.clip(W, 0, None); o4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o4, 1); w4 /= w4.sum(1, keepdims=True)
say('bound', {b: int((o4[:, 0] == i).sum()) for b, i in idx.items() if (o4[:, 0] == i).sum() < 6})

# ---- laid flat
# (laid out in a few ways; the one that fills its square best gives the finest hair)
area = np.linalg.norm(np.cross(vd[fd[:, 1]] - vd[fd[:, 0]], vd[fd[:, 2]] - vd[fd[:, 0]]), axis=1).sum() / 2
def flat(straight, most, side):
    at = xatlas.Atlas(); at.add_mesh(vd.astype(np.float32), fd.astype(np.uint32), nrm.astype(np.float32))
    co = xatlas.ChartOptions(); co.max_cost = 6.0; co.normal_deviation_weight = 1.0; co.roundness_weight = .02; co.straightness_weight = straight; co.normal_seam_weight = 0; co.max_iterations = 4
    if most: co.max_chart_area = area / most
    po = xatlas.PackOptions(); po.resolution = side; po.padding = 5; po.bilinear = True; po.create_image = False
    at.generate(co, po); return at.utilization * min(at.width, at.height) / max(at.width, at.height), at
tries = [flat(a, b, c) for a in (3.0, 6.0, 9.0) for b in (0, 14, 20) for c in (1024, 1060, 1100)]
say('laid flat, how full:', ' '.join('%.2f' % t[0] for t in tries))
at = max(tries, key=lambda t: t[0])[1]; vm, fu, uv = at[0]
say('flat: charts', at.chart_count, 'atlas', at.width, at.height, 'use %.2f' % at.utilization, 'corners', len(vm))
uv = uv * (at.width, at.height) / max(at.width, at.height)
# (an ear is a thin sheet: at its rim the corners that front and back share are parted, each lit as its own side is, or the
# rim shades into dark notches)
nc = nrm[vm].copy(); eb, eR, eL = B.ear_frame(); fa = np.cross(vd[vm][fu[:, 1]] - vd[vm][fu[:, 0]], vd[vm][fu[:, 2]] - vd[vm][fu[:, 0]]); sg = np.where(vd[vm][fu].mean(1)[:, 0] < 0, -1., 1.)
isear = (W[:, idx['earL']] + W[:, idx['earR']])[vm][fu].min(1) > .55; inn = ((fa * np.stack([sg, sg * 0 + 1, sg * 0 + 1], 1)) @ eR)[:, 2] > 0; fu = fu.copy(); vm = vm.copy(); more = 0
at_ = {}
for i in range(len(fu)):
    for j in range(3): at_.setdefault(int(fu[i, j]), []).append((i, j))
for c_, l in at_.items():
    if not all(isear[i] for i, _ in l): continue
    for sd in (True, False):
        q = [(i, j) for i, j in l if inn[i] == sd]
        if not q: continue
        n_ = sum(fa[i] for i, _ in q); n_ = n_ / (np.linalg.norm(n_) + 1e-12)
        if len(q) == len(l): to = c_
        elif sd: to = c_
        else:
            to = len(vm); vm = np.append(vm, vm[c_]); uv = np.vstack([uv, uv[c_]]); nc = np.vstack([nc, nc[c_]]); more += 1
            for i, j in q: fu[i, j] = to
        o_ = nrm[vm[to]]; k_ = np.clip((.95 - n_ @ o_) / .25, 0, 1) * .85; n_ = n_ * k_ + o_ * (1 - k_); nc[to] = n_ / np.linalg.norm(n_)
say('the ears\' rims parted at', more, 'corners')
np.savez(os.path.join(work, 'mesh.npz'), v=vd[vm], n=nc, uv=uv, f=fu, bi=o4[vm], bw=w4[vm], bones=np.array(B.BONES), weld=vm)
say('written')
