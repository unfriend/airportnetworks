"""vol.py: the reference body as volumes: the skin with its arms brought down and its groin smoothed, every organ filled, the parts the
reference does not have (thyroid, adrenals, buttock muscle, fat under the skin) shaped between those it has. Writes ~/petraw/vol.npz.
Frame: metres, x to the person's left, y up, z to the front (the reference's own)."""
import os, sys, time, numpy as np
from scipy import ndimage as ni
import embreex.rtcore as rtc, embreex.rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hra import Body
T0 = time.time(); say = lambda *a: print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)
H = .0025; LO = np.array([-.40, -.930, -.190]); N = np.array([320, 748, 146]); HI = LO + N * H
ax = [LO[k] + (np.arange(N[k]) + .5) * H for k in range(3)]
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def fill(v, f, axis=2):
    """the voxels inside a closed surface: rays along one axis, in and out"""
    sc = rs.EmbreeScene(rtc.EmbreeDevice()); T = v[f].astype('f4'); TriangleMesh(sc, T); a, b = [k for k in range(3) if k != axis]
    A, B = np.meshgrid(ax[a] + 1.3e-5, ax[b] + 2.1e-5, indexing='ij'); n = A.size; O = np.zeros((n, 3), 'f4'); O[:, a] = A.ravel(); O[:, b] = B.ravel(); O[:, axis] = LO[axis] - .05; D = np.zeros((n, 3), 'f4'); D[:, axis] = 1
    d = np.zeros((n, N[axis] + 1), 'i2'); live = np.arange(n); at = O[:, axis].astype(float).copy()
    for _ in range(80):
        o = O[live].copy(); o[:, axis] = at[live]; r = sc.run(o, D[live], output=True); h = r['primID'] >= 0; live = live[h]
        if not len(live): break
        t = at[live] + r['tfar'][h]; k = np.clip(np.ceil((t - LO[axis]) / H - .5).astype(int), 0, N[axis]); np.add.at(d, (live, k), 1); at[live] = t + 2e-5
    q = (np.cumsum(d[:, :-1], 1) & 1).astype(bool); q[d.sum(1) & 1 > 0] = False   # (an odd ray grazed an edge: left to the others)
    return np.moveaxis(q.reshape(N[a], N[b], N[axis]), 2, axis)
def solid(v, f): q = sum(fill(v, f, k).astype('i1') for k in (0, 1, 2)); return q >= 2
def blur(m, s): return ni.gaussian_filter(m.astype('f4'), s / H)
def ball(r): k = int(np.ceil(r / H)); g = np.mgrid[-k:k + 1, -k:k + 1, -k:k + 1] * H; return (g ** 2).sum(0) <= r * r
def dist(m): return (ni.distance_transform_edt(~m) - ni.distance_transform_edt(m)).astype('f4') * H   # (below 0 inside)

def pose(v, f):
    """both arms down: turned about the shoulder, then a little about the elbow; how much each corner goes along is spread over the skin"""
    x = np.abs(v[:, 0]); y = v[:, 1]; xb = np.interp(y, [-.2, -.05, 0, .1, .2, .3, .36, .42, .5, .58], [.34, .34, .305, .265, .215, .196, .187, .190, .195, .205]); w = np.clip((x - xb) / .02 + .5, 0, 1) * (y > -.12) * (y < .60)
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); import scipy.sparse as sp
    M = sp.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v), len(v))).tocsr(); M = sp.diags(1 / np.maximum(np.asarray(M.sum(1)).ravel(), 1)) @ M
    key = np.unique(np.round(v, 6), axis=0, return_inverse=True)[1].ravel(); c = np.bincount(key)
    for i in range(160): w = M @ w; w = (np.bincount(key, w) / c)[key] if i % 8 == 7 else w
    s = np.sign(v[:, 0]); p = np.stack([x, y], 1)
    def turn(p, at, deg, w): a = np.radians(deg) * w; c, n = np.cos(a), np.sin(a); q = p - at; return at + np.stack([q[:, 0] * c + q[:, 1] * n, -q[:, 0] * n + q[:, 1] * c], 1)
    d = np.array([.275, -.47]); d /= np.linalg.norm(d); along = (p - [.185, .5]) @ d
    p2 = turn(p, np.array([.300, .265]), 7, w * step(.20, .32, along)); p3 = turn(p2, np.array([.185, .490]), 15.5, w)
    o = v.copy(); o[:, 0] = s * p3[:, 0]; o[:, 1] = p3[:, 1]; return o, w

if __name__ == '__main__':
    B = Body('VH_M_v110.glb'); v, f = B.get('_skin'); v, w = pose(v, f); say('posed'); skin = solid(v, f); lab, n = ni.label(skin); k = np.bincount(lab.ravel())[1:].argmax() + 1; skin = ni.binary_fill_holes(lab == k); say('skin', skin.sum() * H ** 3 * 1000, 'litres')
    X, Y, Z = np.meshgrid(*ax, indexing='ij', sparse=True)
    # the groin: opened (what is narrower than the ball goes), only there, and softened into the thighs
    r = (np.abs(X) < .085) & (Y > -.215) & (Y < -.020) & (Z > .0); i0, i1 = [np.searchsorted(ax[0], q) for q in (-.14, .14)]; j0, j1 = [np.searchsorted(ax[1], q) for q in (-.29, .06)]; sub = skin[i0:i1, j0:j1]
    op = dist(~sub) if False else ni.distance_transform_edt(sub) * H; op = ni.distance_transform_edt(~(op > .040)) * H < .040; op &= sub; k = blur(r, .010)[i0:i1, j0:j1]; s0, s1 = blur(sub, .003), ni.gaussian_filter(op.astype('f4'), .008 / H); soft = blur(skin, .0016); soft[i0:i1, j0:j1] = soft[i0:i1, j0:j1] * (1 - k) + s1 * k; skin = soft > .5; say('groin')
    L = {}
    def put(name, *m, **k):
        a = B.get(*m, **k); L[name] = solid(*a) if len(a[1]) else None; say(name, len(a[1]), round(float(L[name].sum()) * H ** 3 * 1000, 3), 'l')
    for name, m in dict(brain='Allen_brain', lungs='VH_M_lungs', liver='VH_M_liver/', spleen='VH_M_spleen/', pancreas='VH_M_pancreas/', kidneys='kidney', small='small_intestine', colon='VH_M_colon', bladder='urinary_bladder', gall='gallbladder', lv='heart_left_ventricle', sept='interventricular_septum', rv='heart_right_ventricle', atria='cardiac_atrium', aorta='VH_M_aorta', cava='vena_cava', vert='vertebral_column', pelvis='VH_M_pelvis', legs='lower_limb', thymus='thymus').items(): put(name, m)
    np.savez_compressed(os.path.expanduser('~/petraw/vol.npz'), skin=np.packbits(skin), soft=(soft * 255).astype('u1'), **{k: np.packbits(m) for k, m in L.items()}); np.savez(os.path.expanduser('~/petraw/posed.npz'), v=v, f=f, w=w); say('done')
