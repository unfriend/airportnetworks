"""body.py: one person: data/body.bin (every organ as one mesh, its number in aP.w; the skin; the great vessels) and data/light.bin (the
points of light: where the sugar is). --hi: the page's finer body_hi.bin and light_hi.bin. From ~/petraw (hra.py, vol.py's vol.npz and
posed.npz) and the finely folded brain of packages/cdk5live (fsaverage's surfaces)."""
import os, sys, json, struct, numpy as np
from scipy import ndimage as ni
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit; from kit import *; from hra import Body; import vol
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'data', ''); RAW = os.path.expanduser('~/petraw/'); HI = '--hi' in sys.argv
KEY = kit.norm(np.array([-.45, .62, .64], F)); FR = 1.0
CORO = ('coronary', 'descending_artery', 'marginal_artery', 'diagonal_branch', 'left_marginal', 'cardiac_vein', 'oblique_vein', 'posterior_vein_of', 'descending_branch')
def round_ends(v, f):
    """the reference's vessels stop at open, ragged cuts: each end drawn in to a round tip"""
    v = v.copy(); e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, n = np.unique(e, axis=0, return_counts=True); o = u[n == 1]
    if not len(o): return v
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; k = coo_matrix((np.ones(len(o)), (o[:, 0], o[:, 1])), (len(v), len(v))); _, lab = connected_components(k, directed=False); on = np.unique(o); t = 0
    for l in np.unique(lab[on]):
        q = on[lab[on] == l]
        if len(q) < 6: continue
        c = v[q].mean(0); r = float(np.linalg.norm(v[q] - c, axis=1).mean())
        if r < .0008 or r > .02: continue
        ax = np.linalg.svd(v[q] - c)[2][2]; near = np.linalg.norm(v - c, axis=1) < 3 * r; m = v[near].mean(0) - c; ax = ax if ax @ m > 0 else -ax; w = v - c; d = w @ ax; rad = w - d[:, None] * ax; h = 2.0 * r; hit = near & (d < h) & (np.linalg.norm(rad, axis=1) < 1.7 * r); d0 = np.clip(d[hit] / h, 0, 1)
        v[hit] = c + ax * np.maximum(d[hit], 0)[:, None] + rad[hit] * np.sqrt(1 - (1 - d0) ** 2)[:, None]; t += 1
    say('ends drawn in', t); return v
ORG = ['brain', 'thyroid', 'lungs', 'heart', 'liver', 'spleen', 'pancreas', 'kidneys', 'adrenal', 'intestine', 'muscle', 'marrow', 'fat', 'aorta', 'bladder', 'rest']   # (0 to 13: PET_DATA.organs' order)
R = {k: i for i, k in enumerate(ORG)}

class Grid:
    """a box of voxels round some points"""
    def __init__(s, lo, hi, h, pad=5): s.h = h; s.lo = np.asarray(lo, float) - pad * h; s.n = np.ceil((np.asarray(hi) + pad * h - s.lo) / h).astype(int)
    def fill(s, v, f):
        keep = vol.H, vol.LO, vol.N, vol.ax; vol.H, vol.LO, vol.N = s.h, s.lo, s.n; vol.ax = [s.lo[k] + (np.arange(s.n[k]) + .5) * s.h for k in range(3)]
        try: return vol.solid(v, f)
        finally: vol.H, vol.LO, vol.N, vol.ax = keep
    def xyz(s): return np.stack(np.meshgrid(*[s.lo[k] + (np.arange(s.n[k]) + .5) * s.h for k in range(3)], indexing='ij'), -1).astype(F)
    def mesh(s, q, lev=0.):   # (q: below lev inside)
        v, f, n, _ = marching_cubes(q, lev, allow_degenerate=False); return Mesh(s.lo + (v + .5) * s.h, f[:, ::-1])
def out(m):   # (its faces turned to look outwards)
    a, b, c = (m.pos[m.idx[:, i]] for i in range(3)); v = (a * np.cross(b, c)).sum() / 6; m.idx = m.idx if v > 0 else m.idx[:, ::-1]; return m.normals()
def fuse(parts, h=.0011, sig=1.5, tris=9000, close=0, least=400, own=False, gap=0, pad=5):
    """several closed pieces as one smooth body"""
    P = np.concatenate([p[0] for p in parts]); g = Grid(P.min(0), P.max(0), h, pad)
    k = np.cumsum([0] + [len(p[0]) for p in parts]); A = np.concatenate([p[1] + k[i] for i, p in enumerate(parts)]); q = flood(g, P, A, gap) if gap else g.fill(P, A)   # (all of them as one: most are only patches of one skin)
    if own:
        for v, f in parts: q |= g.fill(v, f)
    if close: k = int(round(close / h)); e = ni.distance_transform_edt(~q) <= k; q = ni.distance_transform_edt(e) > k
    q = ni.binary_fill_holes(q)
    if q.sum() < 200: say('   (not closed: taken as it is)'); return simplify(out(join([weld(v, f) for v, f in parts])), tris)
    m = pieces(out(g.mesh(-ni.gaussian_filter(q.astype(F), sig), -.5)), least); return simplify(m, tris)
def flood(g, v, f, gap):
    """inside is what cannot be reached from outside, with every hole narrower than gap closed"""
    a, b, c = (v[f[:, i]] for i in range(3)); n = np.maximum(1, np.ceil(np.maximum(np.linalg.norm(b - a, axis=1), np.linalg.norm(c - a, axis=1)) / g.h * 1.6)).astype(int); q = np.zeros(g.n, bool)
    for k in np.unique(n):
        w = [(i / k, j / k) for i in range(k + 1) for j in range(k + 1 - i)]; t = np.where(n == k)[0]
        for x, y in w: i = ((a[t] + (b[t] - a[t]) * x + (c[t] - a[t]) * y - g.lo) / g.h).astype(int); q[i[:, 0], i[:, 1], i[:, 2]] = True
    r = gap / 2 / g.h; s = ni.distance_transform_edt(~q) <= r; lab, _ = ni.label(~s); return ni.distance_transform_edt(lab != lab[0, 0, 0]) > r - .5
def weld(v, f): u, i = np.unique(np.round(v, 6), axis=0, return_inverse=True); f = i.ravel()[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; return Mesh(u, f)
def each(B, m, skip=('landmark', 'extraction')):
    o = []
    for i, p in B.P.items():
        if 'mesh' in B.J['nodes'][i] and m in p and not any(w in p for w in skip): o.append((p.split('/')[-1], *B.get(p)))
    return o

def binmesh(path, k):
    """a mesh back out of a .bin of kit.pack"""
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); at = 8 + n; m = h['meshes'][k]; g = lambda o, t, w: np.frombuffer(d, t, m['n'] * w, at + m[o]).reshape(-1, w); P = g('p', np.int16, 4)[:, :3] / 32767 * m['s'] + np.array(m['c']); C = (g('co', np.uint8, 4)[:, :3] / 255.) ** 2
    b = d[at + m['ix']:at + m['ix'] + m['ib']]; I = np.zeros(m['i'], np.int64); p = hi = 0
    for i in range(m['i']):
        q = b[p]; p += 1; c = q & 127; s = 7
        while q > 127: q = b[p]; p += 1; c |= (q & 127) << s; s += 7
        x = hi - (-(c + 1) // 2 if c & 1 else c // 2); I[i] = x; hi = max(hi, x + 1)
    return P, I.reshape(-1, 3), C

def ell(X, c, r, M=None): q = X - np.asarray(c, F); q = q @ np.asarray(M, F) if M is not None else q; q = q / np.asarray(r, F); l = np.linalg.norm(q, axis=-1); return (l - 1) * min(r)
def capsule(X, a, b, ra, rb): a, b = np.asarray(a, F), np.asarray(b, F); d = b - a; t = np.clip(((X - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(X - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)

def build():
    B = Body('VH_M_v110.glb'); Q = lambda lo, hi: hi if HI else lo; M = []; nz = Noise(7); Zf = np.load(RAW + 'vol.npz'); S = tuple(vol.N); get = lambda k: np.unpackbits(Zf[k])[:int(np.prod(S))].reshape(S).astype(bool); C = {}
    def add(name, m, col, gloss=.45, vary=.10, freq=.03, two=None):
        c = lin(col) if isinstance(col, str) else np.asarray(col, F); c = np.broadcast_to(c, (len(m.pos), 3)).astype(F); n = nz.fbm(m.pos, freq, 3)[:, None]
        if two is not None: c = lerp(c, lin(two), smoothstep(-.15, .45, n))
        m.set(col=np.clip(c * (1 + vary * n), 0, 1), gloss=F(gloss), room=F(R[name])); M.append(m); C.setdefault(name, []).append(m); say(name, m.tris); return m
    # the brain: the folded one, set where the reference's lies
    a = B.get('Allen_brain')[0]; lo, hi = a.min(0), a.max(0); P, I, col = binmesh(os.path.join(HERE, '..', '..', '..', '..', '..', '..', '..', 'packages', 'cdk5live', 'data', 'brain_hi.bin' if HI else 'brain.bin'), 'brain'); s = (hi[2] - lo[2]) / np.ptp(P[:, 2]) * 1.02; P = (P - (P.min(0) + P.max(0)) / 2) * s + (lo + hi) / 2 + [0, .003, 0]
    m = Mesh(P, I); m.set(col=col.astype(F), gloss=F(.8), room=F(0)); m = simplify_keep(m, Q(17000, 70000)); M.append(m); C['brain'] = [m]; say('brain', m.tris)
    # thyroid: two lobes and a bridge on the windpipe
    tr = B.get('trachea', 'larynx')[0]; k = (tr[:, 1] > .60) & (tr[:, 1] < .635); cx, cz = tr[k, 0].mean(), tr[k, 2].mean(); fr = tr[k, 2].max(); say('windpipe', cx.round(3), cz.round(3), fr.round(3), tr[k, 0].min().round(3), tr[k, 0].max().round(3))
    g = Grid([cx - .035, .585, cz - .03], [cx + .035, .67, fr + .02], .0007); X = g.xyz(); d = None
    for sd in (-1, 1):
        lobe = smin(ell(X, [cx + sd * .0185, .6235, cz + .006], [.0072, .0225, .0095], rot(.20 * sd)), ell(X, [cx + sd * .0145, .6125, cz + .012], [.0098, .0125, .0095]), .008); d = lobe if d is None else np.minimum(d, lobe)
    d = smin(d, ell(X, [cx, .6105, fr + .002], [.016, .0065, .0035]), .005) + .0009 * nz.fbm(X.reshape(-1, 3), .008, 2).reshape(d.shape); add('thyroid', simplify(out(g.mesh(d)), Q(1500, 5000)), '#a4402f', .5)
    # lungs, liver, spleen, pancreas, kidneys: pieces fused
    lg = [p for p in each(B, 'VH_M_lungs') if 'hilum' not in p[0]]; low = lambda n: 'basal' in n or n.endswith('t_superior_bronchopulmonary_segment'); mid = lambda n: 'right_lateral_b' in n or 'right_medial_b' in n; low_ = lambda n: low(n) and not mid(n) or 'basal' in n
    for sd in ('left', 'right'):
        for part in (0, 1, 2):
            q = [p[1:] for p in lg if sd in p[0] and (2 if low_(p[0]) else 1 if mid(p[0]) and 'basal' not in p[0] else 0) == part]
            if q: add('lungs', fuse(q, h=.0014, close=.003, tris=Q(2600, 8000), sig=1.3), '#9c5f5a', .42, .20, .016, '#7a4644')
    add('liver', fuse([p[1:] for p in each(B, 'VH_M_liver/') if 'ligament' not in p[0]], gap=.008, pad=9, sig=1.8, tris=Q(5000, 16000)), '#6a2719', .75, .10, .03, '#853626')
    add('rest', simplify(out(weld(*B.get('/VH_M_gallbladder_'))), 700), '#5c7434', .7)
    add('spleen', fuse([p[1:] for p in each(B, 'VH_M_spleen/')], gap=.006, pad=8, tris=Q(2500, 8000)), '#6a2436', .7, .1)
    add('pancreas', bumpy(fuse([p[1:] for p in each(B, 'VH_M_pancreas/')], h=.0009, close=.0022, tris=Q(4500, 14000)), nz, .0011, .006), '#d8a468', .4, .12, .008)
    [add('kidneys', fuse([p[1:] for p in each(B, 'VH_M_kidney') if p[0].endswith(e) and any(w in p[0] for w in ('capsule', 'outer_cortex', 'hilum'))], h=.0009, gap=.014, pad=12, sig=2.4, tris=Q(1900, 6000)), '#7d2b1d', .75, .08) for e in ('_L', '_R')]
    # adrenals: a thin three-winged cap on each kidney
    kv = np.concatenate([m.pos for m in C['kidneys']])
    for sd in (-1, 1):
        q = kv[np.sign(kv[:, 0] - .005) == sd]; top = q[q[:, 1] > q[:, 1].max() - .008].mean(0); c = top + [-.006 * sd, .008, .004]; g = Grid(c - .034, c + .034, .0007); X = g.xyz(); d = None
        for ang, ln in ((-38, .019), (38, .021), (180, .010)): t = np.radians(ang); e = c + np.array([np.sin(t) * .30 * ln, -np.cos(t) * ln * .75, np.sin(t) * ln]) ; w = ell(X, (c + [0, .006, 0] + e) / 2, [.0145, .0030, ln * .62], np.stack([[1, 0, 0], unit(np.cross(unit(e - c), [1, 0, 0])), unit(e - c)], 1)); d = w if d is None else smin(d, w, .004)
        add('adrenal', simplify(out(g.mesh(d + .0008 * nz.fbm(X.reshape(-1, 3), .007, 2).reshape(d.shape))), Q(1100, 3500)), '#e0a848', .5)
    # heart: chambers fused, the arteries on it
    hp = [p[1:] for p in each(B, 'VH_M_heart/') if 'valve' not in p[0] and 'papillary' not in p[0]]; pt = [p[1:] for p in each(B, 'pulmonary_trunk')]; hv = [p for p in each(B, 'cardiac_artery') + each(B, 'cardiac_vein') + [q for q in each(B, 'blood_vasculature') if any(w in q[0] for w in CORO) and 'Drummond' not in q[0]]]
    h = fuse(hp, h=.001, gap=.012, pad=12, sig=1.8, tris=Q(8000, 26000), own=True); from scipy.spatial import cKDTree; dv = cKDTree(np.concatenate([v for _, v, _ in hv])).query(h.pos)[0]; h = add('heart', bumpy(h, nz, .0006, .009), '#8f2b22', .7, .10, .02, '#a84f3c'); y = smoothstep(.0085, .001, dv + .005 * nz.fbm(h.pos, .008, 2)) * .46; h.at['col'] = lerp(h.at['col'], lin('#c98f5c'), y[:, None]).astype(F); h.pos = h.pos + h.nrm * (.0012 * y)[:, None].astype(F); h.normals()
    for n, v, f in hv: w = simplify(out(weld(v, f)), Q(500, 2600)); w.pos = w.pos + w.nrm * F(.0006); add('heart', w, '#4d4672' if 'vein' in n or 'sinus' in n else '#b8342a', .75)
    if pt: add('heart', fuse(pt, h=.001, tris=Q(900, 3000), gap=.004, pad=8), '#6d5a80', .7)
    # intestine
    for n, v, f in each(B, 'small_intestine'): add('intestine', simplify(out(weld(v, f)), Q(5000, 15000)), '#d3866f', .7, .12, .02)
    for n, v, f in [('colon', *B.get('VH_M_colon/', skip=('landmark', 'extraction', 'anal')))]: add('intestine', simplify(out(weld(v, f)), Q(6000, 18000)), '#bd7462', .65, .12, .02)
    # bladder and the pipes from the kidneys
    add('bladder', fuse([p[1:] for p in each(B, 'VH_M_urinary_bladder')], close=.004, tris=Q(900, 2500)), '#d8b487', .6)
    for n, v, f in each(B, 'ureter') + each(B, 'renal_pelvis'): add('bladder', simplify(out(weld(v, f)), Q(500, 1800)), '#dcc08e', .5)
    # the spine (its marrow is what is measured), pelvis and thighs, the windpipe
    for n, v, f in [('vert', *B.get('vertebral_column', skip=('landmark', 'extraction', 'disc', 'disk')))]: add('marrow', simplify(out(weld(v, f)), Q(16000, 60000)), '#d9c8a4', .3, .12, .01)
    for n, v, f in [('disc', *B.get('disc', 'disk', skip=('landmark', 'extraction', 'measure')))]:
        if len(f): add('rest', simplify(out(weld(v, f)), Q(1800, 5000)), '#a8b4b8', .5)
    add('rest', fuse([B.get('VH_M_pelvis')], h=.0012, gap=.006, pad=8, tris=Q(6000, 20000), sig=1.2), '#cdbf9f', .3, .1)
    add('rest', simplify(out(weld(*B.get('tracheobronchial', 'VH_M_larynx'))), Q(9000, 30000)), '#c9c0ae', .5, .1)
    # the great vessels
    for n, v, f in each(B, 'VH_M_aorta'): add('aorta', simplify(out(weld(v, f)), Q(max(200, len(f) // 9), max(400, len(f) // 3))), '#b3261c', .8)
    a, b = [], []
    for n, v, f in each(B, 'blood_vasculature'):
        if any(w in n for w in ('cardiac', 'aort', 'coronary', 'marginal_b', 'descending_artery', 'marginal_artery', 'of_left_', 'pulmonary_trunk', 'Drummond', 'diagonal', 'left_marginal', 'ocular', 'ophthalmic', 'opthalmic', 'retinal', 'ciliary', 'lood_vasc', 'capillar', 'brachioceph_a')) or any(w in n for w in ('brachiocephalic_artery', 'carotid', 'left_subclavian')) and n in [q[0] for q in each(B, 'VH_M_aorta')]: continue
        (b if 'vein' in n or 'cava' in n or 'sinus' in n else a).append((n, v, f))
    for L, col in ((a, '#a82a20'), (b, '#46507f')):
        P = np.concatenate([v for _, v, f in L]); k = np.cumsum([0] + [len(v) for _, v, f in L]); I = np.concatenate([f + k[i] for i, (_, v, f) in enumerate(L)]); w_ = weld(P, I); w_.pos = round_ends(w_.pos, w_.idx).astype(F); add('rest', simplify(out(w_), Q(14000, 60000)), col, .7)
    # the buttock muscle and the fat under the skin: between the skin, the bone and the organs
    skin = get('skin'); d = vol.dist(skin); bone = ni.distance_transform_edt(~(get('pelvis') | get('legs') | get('vert'))) * vol.H; X = np.stack(np.meshgrid(*vol.ax, indexing='ij'), -1).astype(F); box = Grid(vol.LO, vol.HI, vol.H, pad=0)
    def cut(q, y0, y1): j0, j1 = np.searchsorted(vol.ax[1], [y0, y1]); g = Grid([0] * 3, [0] * 3, vol.H, pad=0); g.lo = vol.LO + [0, j0 * vol.H, 0]; q = ni.gaussian_filter(q[:, j0:j1], 1.1); return out(g.mesh(np.pad(q, 1, constant_values=.02), 0.)) , g
    for sd in (-1, 1):
        # (a thick curved slab under the skin, from the sacrum down and out to the thigh, its bundles running that way)
        Mr = np.array([[np.cos(.62 * sd), np.sin(.62 * sd), 0], [-np.sin(.62 * sd), np.cos(.62 * sd), 0], [0, 0, 1]]); q = ell(X, [.100 * sd, .032, -.085], [.074, .128, .092], Mr); q = smax(smax(q, d + .014, .010), -(d + .056), .016); q = smax(q, .012 - X[..., 0] * sd, .010); q = ni.gaussian_filter(q, 1.2)
        m, g = cut(q, -.14, .22); m.pos = m.pos - F(vol.H); m = halved(halved(biggest(m))); m.normals(); ax = unit([.58 * sd, -.80, .10]); wd = unit(np.cross(ax, [0, 0, 1])); u = (m.pos - [.1 * sd, .03, -.09]) @ wd.astype(F); al = (m.pos - [.1 * sd, .03, -.09]) @ ax.astype(F)
        u = u + F(.0035) * nz.fbm(np.stack([u, al * F(.25), m.pos[:, 2] * F(.5)], 1), .022, 2) + F(.10) * al * u / F(.05); u = u + F(.0052) * nz.fbm(np.stack([u, al * F(.10), m.pos[:, 2] * F(.15)], 1) + F(7), .013, 2) + F(.0016) * nz.fbm(np.stack([u, al * F(.30), m.pos[:, 2] * F(.3)], 1) + F(3), .006, 2); dpt = F(.62) + F(.38) * smoothstep(-.35, .45, nz.fbm(np.stack([u, al * F(.35), m.pos[:, 2] * F(.3)], 1) + F(11), .012, 2)); w = 1 - dpt * (1 - np.abs(np.sin(np.pi * u / F(.0088))));   # (no two bundles of one width, no two grooves of one depth)
        w2 = np.abs(np.sin(np.pi * (u / F(.0027) + .3))); fine = F(.5) + F(.5) * nz.fbm(np.stack([u, al * F(.08), m.pos[:, 2] * F(.3)], 1), .003, 2)
        r = np.sqrt(w) * .86 + np.sqrt(w2) * .14; m.pos = m.pos + m.nrm * (.0021 * (r - .8))[:, None].astype(F); m.set(st=r.astype(F), fi=fine.astype(F)) if False else None; m.normals()
        from scipy.spatial import cKDTree; tr = cKDTree(m.pos); m = simplify(m, Q(9000, 30000)); k = tr.query(m.pos)[1]; r = r[k]; fine = fine[k]; end = smoothstep(.085, .118, np.abs(al[k])); m = add('muscle', m, '#8f2f27', .34, .10, .02)
        m.at['col'] = np.clip(lerp(m.at['col'] * (.42 + .75 * r + .25 * (fine - .5))[:, None], lin('#d8b7a0'), np.clip(end * .7 + smoothstep(.55, .25, r) * .25, 0, 1)[:, None]), 0, 1).astype(F)
    ang = np.arctan2(X[..., 0], X[..., 2]); e = (np.abs(X[..., 1] - .150 - .010 * np.cos(ang * 3)) / .082) ** 2.6 + (np.abs(ang) / 1.02) ** 2.6; e = e + .55 * nz.fbm(X.reshape(-1, 3) + 5, .040, 2).reshape(e.shape); th = .0235 * np.clip(1 - e, 0, 1) ** .36 - .012 * np.clip(e - 1, 0, 2); q = smax(d + .0035, -(d + .0035 + th), .0035)   # (a piece of the belly's own padding, its rim torn loose, no straight line on it)
    m, g = cut(smax(q, np.abs(X[..., 0]) - .181, .004), .03, .28); m.pos = m.pos - F(vol.H); m = halved(halved(biggest(m))); m.normals(); m = lobules(m, .0150, .0026); dp = m.at.pop('deep'); m_ = simplify(m, Q(11000, 34000))
    from scipy.spatial import cKDTree; k = cKDTree(m.pos).query(m_.pos)[1]; m_ = add('fat', m_, '#d29a48', .50, .14, .014, '#e4bf7c'); m_.at['col'] = np.clip(lerp(m_.at['col'], lin('#8e4a1c'), (.75 * smoothstep(.35, 1, dp[k]))[:, None]), 0, 1).astype(F)
    return M, C, get, d, B, X, bone

def unit(v): v = np.asarray(v, float); return v / np.linalg.norm(v)
def rot(a): return np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
def bumpy(m, nz, amp, size): m.pos = m.pos + m.nrm * (amp * nz.fbm(m.pos, size, 2))[:, None].astype(F); return m.normals()
def biggest(m):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(m.pos); e = np.concatenate([m.idx[:, [0, 1]], m.idx[:, [1, 2]]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False); k = np.bincount(lab).argmax(); return tidy(Mesh(m.pos, m.idx[lab[m.idx[:, 0]] == k], m.nrm))
def halved(m):   # (each triangle in four)
    f = m.idx; e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, k = np.unique(e, axis=0, return_inverse=True); k = k.ravel(); n = len(f); a, b, c = (len(m.pos) + k[i * n:(i + 1) * n] for i in range(3)); return Mesh(np.concatenate([m.pos, (m.pos[u[:, 0]] + m.pos[u[:, 1]]) / 2]), np.concatenate([np.stack([f[:, 0], a, c], 1), np.stack([a, f[:, 1], b], 1), np.stack([c, b, f[:, 2]], 1), np.stack([a, b, c], 1)]))
def lobules(m, size, amp):
    """fat's own look: soft cushions of all sizes, thin creases of connective tissue between them, smaller ones on the big; how deep in a crease: back as a value"""
    from scipy.spatial import cKDTree
    def cells(size, seed):
        r = rng(seed); lo, hi = m.pos.min(0) - size * 2, m.pos.max(0) + size * 2; n = int(np.prod(hi - lo) / size ** 3 * 1.5); g = r.uniform(lo, hi, (n, 3)); w = r.uniform(0, .55, n) * size; t = cKDTree(np.c_[g, np.sqrt(np.maximum(0, (.56 * size) ** 2 - w ** 2))]); d, _ = t.query(np.c_[m.pos, np.zeros(len(m.pos))], k=2); return np.clip((d[:, 1] - d[:, 0]) / size / .42, 0, 1)   # (a cell that is larger than its neighbours: its middle is nearer to everything)
    a, b = cells(size, 9), cells(size * .42, 10); f = lambda u: 1 - (1 - u) ** 2.6
    h = amp * (f(a) - .75) + amp * .22 * (f(b) - .75); m.pos = m.pos + m.nrm * h[:, None].astype(F); m.normals(); m.at['deep'] = (1 - np.minimum(a * 1.6, 1)).astype(F); return m
def simplify_keep(m, tris):
    """fewer triangles, every corner that stays with its own colour"""
    if m.tris <= tris: return m
    i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); n = simplify_attr(o, i, m.pos, np.concatenate([m.nrm, m.at['col']], 1), [.35] * 3 + [.2] * 3, int(tris) * 3, .05); q = Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), m.nrm); q.at = m.at; return tidy(q)

def skin_mesh(d, tris, h=.0016):
    """the reference's own fine skin, posed, as one closed surface: what the outside cannot flow into is inside, so that arm and chest do not stand in each
    other where the arms came down; back on the fine skin wherever it is still there; plain at the hips, as a shop's figure is"""
    p = np.load(RAW + 'posed.npz'); m = weld(p['v'].astype(float), p['f']); v = m.pos.astype(float); f = m.idx; n = len(v)
    import scipy.sparse as sp; from scipy.sparse.linalg import spsolve; from scipy.spatial import cKDTree
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); W = sp.coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); W.data[:] = 1; L = sp.diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1)) @ W - sp.identity(n)
    k = np.where((((v - [0, -.128, .056]) / [.086, .098, .112]) ** 2).sum(1) < 1)[0]; r = np.setdiff1d(np.arange(n), k); A = (L.T @ L).tocsr(); v[k] = spsolve(A[k][:, k].tocsc(), -(A[k][:, r] @ v[r]))
    lo = v.min(0) - 8 * h; N = np.ceil((v.max(0) + 8 * h - lo) / h).astype(int); sh = np.zeros(N, bool); T = v[f]
    for a in np.linspace(0, 1, 5):
        for b in np.linspace(0, 1 - a, max(1, int(round((1 - a) * 4)) + 1)): q = np.floor((T[:, 0] * a + T[:, 1] * b + T[:, 2] * (1 - a - b) - lo) / h).astype(int); sh[q[:, 0], q[:, 1], q[:, 2]] = True
    lab, k = ni.label(~sh); out_ = lab == lab[0, 0, 0]; S = ~out_;
    d = ni.gaussian_filter((ni.distance_transform_edt(~S) - ni.distance_transform_edt(S)).astype('f4') * h, 1.5) + h * .45
    # (where arm and chest, leg and leg meet: a soft fold, not a cut)
    x = [lo[i] + (np.arange(N[i]) + .5) * h for i in range(3)]
    for c, r, s in (((-.165, .455, 0), (.055, .12, .12), 4.5), ((.165, .455, 0), (.055, .12, .12), 4.5), ((0, -.120, .055), (.085, .115, .130), 15)):
        w = sum(((x[i].reshape([-1 if j == i else 1 for j in range(3)]) - c[i]) / r[i]) ** 2 for i in range(3)); w = np.clip(1.3 - w, 0, 1).astype('f4'); bx = tuple(slice(max(0, np.where(w.any(tuple(j for j in range(3) if j != i)))[0][0]), np.where(w.any(tuple(j for j in range(3) if j != i)))[0][-1] + 1) for i in range(3)); big = tuple(slice(max(0, b.start - 48), b.stop + 48) for b in bx); g = ni.gaussian_filter(d[big], s)[tuple(slice(b.start - B.start, b.stop - B.start) for b, B in zip(bx, big))]; w = w[bx]; d[bx] = d[bx] * (1 - w) + g * w
    from skimage.measure import marching_cubes; V, Fc, _, _ = marching_cubes(d, 0.); V = V * h + lo + h * .5; M = out(Mesh(V, Fc)); M = biggest(M); M.normals()
    t = cKDTree(v); nr = Mesh(v, f); nr.normals(); dd, i = t.query(M.pos, workers=-1); nn = nr.nrm[i]; s = ((M.pos - v[i]) * nn).sum(1); good = (nn * M.nrm).sum(1) > .75; w = np.where(good, np.clip(1 - np.abs(s) / .004, 0, 1), 0)
    for c, r in (((-.165, .455, 0), (.055, .12, .12)), ((.165, .455, 0), (.055, .12, .12)), ((0, -.120, .055), (.085, .115, .130))): w = w * np.clip((((M.pos - c) / r) ** 2).sum(1) - .5, 0, 1)
    M.pos = (M.pos - nn * (s * w)[:, None]).astype(F); 
    # (a last smoothing that takes no volume)
    f2 = M.idx; e = np.concatenate([f2[:, [0, 1]], f2[:, [1, 2]], f2[:, [2, 0]]]); q = len(M.pos); W = sp.coo_matrix((np.ones(2 * len(e), F), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (q, q)).tocsr(); W = sp.diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1).astype(F)) @ W; P = M.pos.astype(F)
    for i in range(5):
        for a in (.5, -.53): P = P + F(a) * (W @ P - P)
    M.pos = P.astype(F); M.normals(); t = cKDTree(M.pos); m = simplify(M, tris); m.nrm = M.nrm[t.query(m.pos, workers=-1)[1]]; return m   # (the fine surface's own directions: a sliver then shines no differently from its neighbours)

def light(get, d, X, bone, C, n):
    """where the sugar is: a level for every place (against the blood's 1), as a scan shows it: the brain's bark, the heart's wall, what the kidneys let go"""
    r = rng(21); nz = Noise(3); A = np.zeros(vol.N, F); W = np.full(vol.N, 15, np.uint8); H = vol.H; skin = get('skin'); er = lambda m, t: ni.distance_transform_edt(m) * H > t
    def put(m, room, a): A[m] = a if np.isscalar(a) else a[m]; W[m] = room
    A[skin] = .15; A[skin & (d > -.004)] = .34; A[skin & (d < -.004) & (d > -.013)] = .07
    hole = lambda k, c=2: ni.binary_fill_holes(ni.binary_closing(get(k), iterations=c)); put(get('pelvis'), 11, .32); put(get('legs') & (X[..., 1] > -.18), 15, .20); put(get('vert'), 11, 1.1); put(hole('lungs'), 2, .22); put(get('liver'), 4, 1.35); put(hole('spleen'), 5, 1.15); put(hole('pancreas'), 6, .95)
    put(get('small'), 9, .85); put(get('colon'), 9, .9); lump = nz.fbm(X.reshape(-1, 3)[(W == 9).ravel()], .035, 2); A[W == 9] *= np.clip(1 + 2.2 * lump, .25, 2.6)
    put(get('aorta'), 13, 1.); put(get('cava'), 15, .9); put(hole('rv'), 3, 1.0); put(hole('atria'), 3, .9); lv = ni.binary_fill_holes(ni.binary_closing(get('lv') | get('sept'), iterations=3)); put(lv, 3, 4.6); put(er(lv, .0125), 3, 1.)
    kd = hole('kidneys', 3); put(kd, 7, 1.9); put(er(kd, .012), 7, 5.5); 
    b = C['brain'][0]; g = Grid(b.pos.min(0), b.pos.max(0), H); 
    ix = np.round((np.stack(np.nonzero(np.ones(1)), 1) * 0)).astype(int); bi = np.zeros(vol.N, bool); sc = vol.fill(b.pos.astype(float), b.idx, 2).astype(int) + vol.fill(b.pos.astype(float), b.idx, 1) + vol.fill(b.pos.astype(float), b.idx, 0); bi = ni.binary_opening(ni.binary_fill_holes(sc >= 2)); put(bi, 0, 5.2); put(er(bi, .0065), 0, 2.1); mid = bi & (np.abs(X[..., 0]) < .032) & (np.abs(X[..., 1] - .823) < .020) & (np.abs(X[..., 2] - .004) < .034); put(mid, 0, 5.4); cb = bi & (X[..., 1] < .795) & (X[..., 2] < -.022); put(cb, 0, 4.0)
    bl = b_ = np.array([(m.pos.min(0) + m.pos.max(0)) / 2 for m in C['bladder'][:1]])[0]; R_ = np.maximum(np.ptp(C['bladder'][0].pos, axis=0) / 2, .02); put(((X - bl.astype(F)) / R_.astype(F) ** 1 > -9).all(-1) & (np.linalg.norm((X - bl.astype(F)) / R_.astype(F), axis=-1) < .96), 14, 9.)
    for m in C['bladder'][1:]: i = np.round((m.pos - vol.LO) / H - .5).astype(int); A[i[:, 0], i[:, 1], i[:, 2]] = 2.2; W[i[:, 0], i[:, 1], i[:, 2]] = 14
    for nm, a in (('thyroid', 1.6), ('adrenal', 1.5), ('muscle', .47)):
        for m in C[nm]: q = vol.solid(m.pos.astype(float), m.idx); put(q, R[nm], a)
    f = vol.solid(C['fat'][0].pos.astype(float), C['fat'][0].idx) & skin; put(f & (W == 15), 12, .20)
    # (what is dim is drawn dimmer than it is, or the muscles' sheer bulk would drown the organs, as on any screen of a scanner)
    p = np.where(skin | (A > 0), A, 0) ** 1.25; p *= np.where(W == 15, .55, 1) * np.where(W == 10, .9, 1); c = np.cumsum(p.ravel(), dtype=np.float64); i = np.searchsorted(c, r.random(n) * c[-1]); P = X.reshape(-1, 3)[i] + (r.random((n, 3)) - .5) * H + r.normal(size=(n, 3)) * .0011; w = W.ravel()[i]; print('points per organ', {o: int((w == k).sum()) for k, o in enumerate(ORG)})
    # one hot spot, in the right lung: a tumour, made up; its points come last in the file
    hs = np.array([-.062, .505, .012]); t = r.normal(size=(int(n * .012), 3)) * [.0085, .0075, .008]; t *= 1 + .5 * nz.fbm(t.astype(F) + 3, .01, 2)[:, None]; return P.astype(F), w, (hs + t).astype(F), hs

def main():
    M, C, get, d, B, X, bone = build(); say('all', sum(m.tris for m in M)); whole = join(M)
    ctx = Scene(M); rays = 96
    for name in ORG:
        ms = [m for m in M if int(m.at['room'][0]) == R[name]]; own = Scene(ms)
        for m in ms:
            bake(m, ctx, KEY, rays=rays, reach=.10, thick=.008, eps=3e-4); inn, key, sky = m.at['ao'].copy(), m.at['key'].copy(), m.at['sky'].copy(); bake(m, own, KEY, rays=rays, reach=.10, thick=.008, eps=3e-4); m.at['sky'] = inn; even(m, 'ao', 1); even(m, 'sky', 1); even(m, 'key', 1)   # (ao: the organ by itself, sky: among the others)
    say('light'); body = join(M); sk = skin_mesh(d, 60000 if HI else 22000); bake(sk, Scene([sk]), KEY, rays=64, reach=.25, thick=.02, eps=6e-4); sk.set(col=lin('#c98f78'), gloss=F(.4), room=F(15)); say('skin', sk.tris)
    import flow; fw, el = flow.build(get, d, HI); fs = Scene([fw]); bake(fw, fs, KEY, rays=48, reach=.06, thick=.008, eps=4e-4); even(fw, 'ao', 1); say('vessels lit', fw.tris)
    P, w, T, hs = light(get, d, X, bone, C, 260000 if HI else 100000); o = rng(4).permutation(len(P)); P, w = P[o], w[o]; L = np.zeros((len(P) + len(T), 4), np.int16); L[:len(P), :3] = np.round(P / FR * 32767); L[:len(P), 3] = w; L[len(P):, :3] = np.round(T / FR * 32767); L[len(P):, 3] = 16
    ctr = {}
    for name in ORG[:15]: v = np.concatenate([m.pos for m in C[name]]); a = np.concatenate([np.linalg.norm(np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]]), axis=1) for m in C[name]]); q = np.concatenate([m.pos[m.idx].mean(1) for m in C[name]]); ctr[name] = [round(float(x), 4) for x in (q * a[:, None]).sum(0) / a.sum()]
    e = '_hi' if HI else ''; pack(OUT + f'body{e}.bin', {'organs': body, 'skin': sk, 'flow': fw}, extra={'organs': ORG, 'centre': ctr, 'hot': [round(float(x), 4) for x in hs], 'needle': [round(float(x), 4) for x in el]}, frame=FR); pack(OUT + f'light{e}.bin', {}, extra={'points': len(P), 'hot': len(T)}, more={'light': L.ravel()}, frame=FR)
    # the same person once more, light enough to stand there twice (the networks) or to lie in the scanner
    few = [simplify_keep(m, max(260, int(m.tris * (.15 if HI else .16)))) for m in M]; sm = join(few); ss = simplify_keep(sk, 26000 if HI else 9000); say('small', sm.tris, ss.tris); pack(OUT + f'fig{e}.bin', {'organs': sm, 'skin': ss}, frame=FR)
    if '--keep' in sys.argv: import pickle; pickle.dump((M, C), open(RAW + 'parts.pkl', 'wb'))
if __name__ == '__main__': main()
