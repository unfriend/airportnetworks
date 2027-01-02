"""The liver cut open, from its own skin to our cell (sets/lv_cut.js, data/lv_cut.bin): one even cut, in plates one inside the other, each a picture of 1024 points and its heights. Every plate draws the same tissue: the
blocks, a six-sided net with a vein in each one's middle and three vessels at most corners; the cords of cells that run to that vein (lv_cell.py); in our cell the nucleus (lv_nuc.py). Lengths: micrometres.
After: Kiernan 1833 and any histology atlas (a block 1 to 1.3 mm across, its middle vein .1 mm and thin-walled, at a corner a wide thin-walled portal vein, a small thick-walled artery, a bile duct lined with cubes); a pig's
liver shows the pale borders this plain, a person's faintly: the card says so. What lies where is ours; no picture of anyone's liver is in it.
  python lv_cut.py paint 0 1 2 ..   those plates, kept in $LV_WORK        sheet 0 1 2 ..   a look at them        pack   data/lv_cut.bin and the nucleus's plates
Frame: 0 the gene that is copied, 9 mm under the liver's skin; y out of the liver; the picture's up is -z."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lv_light import *
import lv_nuc as NU, lv_cell as CE, lv_trees as TR
from lv_cell import P2, smin2, big, N1, N2, N3, N4
PITCH = 1150.; VEIN = np.array([35., -365.])     # (from block to block; where our block's middle vein stands from the gene)
class Tissue:
    def __init__(s, half=31000., seed=5):
        r = rng(seed); n = int(half / PITCH) + 3; q = np.array([[(i + .5 * (j & 1)) * PITCH, j * PITCH * .866] for j in range(-n, n + 1) for i in range(-n, n + 1)]); q = q[np.argsort(np.hypot(*q.T))]; j = r.normal(size=q.shape) * 78; j[:7] *= .45; s.c = q + j + VEIN; t = s.t = cKDTree(s.c); s.rise = r.uniform(-24, 24, len(q)); s.rise[0] = 26; s.lean = r.normal(size=(len(q), 2)) * .016; s.lean[0] = 0
        from scipy.spatial import Voronoi
        v = Voronoi(s.c[np.abs(s.c).max(1) < half]).vertices; v = v[np.abs(v).max(1) < half - 500]; v = v[np.argsort(np.hypot(*(v - VEIN).T))]; k = r.uniform(size=len(v)) < .80; k[:9] = True; v = v[k]; m = len(v); s.v = v; s.vt = cKDTree(v); a = r.uniform(0, 6.283, m); s.ang = a; s.pv = r.uniform(50, 74, m); s.ha = r.uniform(19, 26, m); s.bd = r.uniform(22, 29, m); s.big = np.zeros(m)
        far = np.hypot(*v.T); f = np.flatnonzero((far > 3300)); g = f[r.permutation(len(f))][:26]; keep = []
        for i in g:
            if all(np.hypot(*(v[i] - v[k])) > 4600 for k in keep): keep.append(i)
        for i in keep: k = r.uniform(2.6, 5.2); s.pv[i] *= k; s.ha[i] *= k * .62; s.bd[i] *= k * .62; s.big[i] = 1
        s.keep = keep; w = []   # (a few large veins that carry the blood out: where a block would stand)
        for i in r.permutation(len(s.c)):
            if np.hypot(*s.c[i]) > 3000 and all(np.hypot(*(s.c[i] - q[:2])) > 5200 for q in w) and all(np.hypot(*(s.c[i] - v[k])) > 1900 for k in keep): w.append((*s.c[i], r.uniform(330, 640), r.uniform(0, 3.14), r.uniform(.68, .95)))
            if len(w) > 12: break
        s.veins = np.array(w + [(-11900., -5200., 1450., .5, .74), (8200., 10600., 1050., 2.2, .80)])   # (and two of the liver's great veins, in the window's side)
    def outer(s, half=78000., seed=8):
        """the same tissue as the five wide plates have it. Our block and the six about it stay as the finer plates drew them; from there on no two blocks are alike: some large, some small (a power diagram: each seed has a weight), many
        without a vein, for the knife went by it, others with one full of blood; veins cut across and along, tracts from a thread to a quarter of a millimetre. What lies open gathers about the larger tracts (lv_trees.py): strewn evenly it was a dotted cloth"""
        if hasattr(s, 'out'): return s.out
        import copy
        from scipy.spatial import ConvexHull
        r = rng(seed); t = copy.copy(s); n = int(half / PITCH) + 3; q = np.array([[(i + .5 * (j & 1)) * PITCH, j * PITCH * .866] for j in range(-n, n + 1) for i in range(-n, n + 1)]) + VEIN; d, _ = s.t.query(q); q = q[d > 700]; m0 = len(s.c); c = np.r_[s.c, q + r.normal(size=q.shape) * 90]; far = np.hypot(*(c - VEIN).T); k = smoothstep(1500, 3600, far)[:, None]; k[:7] = 0; ring = ((far > 1500) & (far < 2700))[:, None]; c = c + r.normal(size=c.shape) * np.where(k > 0, np.where(ring, 215, 70 + 190 * k), 0)     # (ring: the ones next to the six about ours: these give the six their outer corners, and they were a honeycomb)
        for turn in range(12):     # (none on top of another)
            a = cKDTree(c).query_pairs(760, output_type='ndarray'); v = c[a[:, 0]] - c[a[:, 1]]; l = np.linalg.norm(v, axis=1, keepdims=True); mv = v / np.maximum(l, 1) * (760 - l) * .4; f = far > 1500; np.add.at(c, a[:, 0], mv * f[a[:, 0]][:, None]); np.add.at(c, a[:, 1], -mv * f[a[:, 1]][:, None])
        W = np.where(far > 1500, r.beta(1.6, 1.6, len(c)) * 7.6e5 - 2.6e5, 0.) * np.clip(k[:, 0] + .35 + .5 * ring[:, 0], 0, 1); W[:7] = 0; t.c, t.w, t.lift = c, W, np.sqrt(W.max() - W); t.t = cKDTree(np.c_[c, t.lift]); M = len(c); ext = lambda a, b: np.r_[a, b[len(a):]]
        t.rise = ext(s.rise, r.uniform(-24, 24, M)); t.lean = ext(s.lean, r.normal(size=(M, 2)) * .016); out = far > 1500; t.tone = np.where(out, r.normal(size=M), 0.); t.hue = np.where(out, r.normal(size=M), 0.); t.vein = np.where(out, 40 * np.exp(r.normal(size=M) * .42), 46.); t.vein[out & (r.uniform(size=M) < .42)] = -60.; t.vo = np.where(out, smoothstep(.05, .75, r.uniform(size=M)), 1.); t.bend = True; t.oval = np.where(out, 1 + r.gamma(1.1, .45, M), 1.); t.dir = r.uniform(0, 3.14, M); t.off = np.where(out[:, None], r.normal(size=(M, 2)) * 75, 0.)
        H = ConvexHull(np.c_[c / 1000, ((c / 1000) ** 2).sum(1) - W / 1e6]); T3 = H.simplices[H.equations[:, 2] < -1e-9]; p = c[T3]; A = 2 * (p[:, 1:] - p[:, :1]); B = (p[:, 1:] ** 2).sum(2) - W[T3[:, 1:]] - ((p[:, 0] ** 2).sum(1) - W[T3[:, 0]])[:, None]; v = np.linalg.solve(A, B[..., None])[..., 0]; v = v[np.abs(v).max(1) < half - 500]
        d, i = s.vt.query(v); old = d < 2.; near = np.hypot(*(v - VEIN).T) < 800; u = r.uniform(size=len(v)); R2 = np.hypot(*v.T); y = slab(v[:, 0], v[:, 1]); V = opened_by(); tr = np.minimum(V['pbig'](np.c_[v[:, 0], y, v[:, 1]] / 1000., 6.), V['pv'](np.c_[v[:, 0], y, v[:, 1]] / 1000., 1.6) * 2.2); keep = np.where(near, old, u < .13 + .36 * smoothstep(3800, 1500, R2) + .45 * np.exp(-(np.maximum(tr, 0) / 2.0) ** 2)); v, i, old = v[keep], i[keep], (old & near)[keep]; n = len(v); z = np.clip(.80 * np.exp(r.normal(size=n) * .55), .38, 2.3); pick = lambda a, b: np.where(old, a[i], b); 
        big_ = np.argsort(-z); gone = np.zeros(n, bool); tr_ = cKDTree(v)     # (round a wide one no other: the nearest corner decides what is drawn, and it was cut off straight)
        for i_ in big_[:int(n * .35)]:
            if not gone[i_]:
                for j_ in tr_.query_ball_point(v[i_], 250 + 170 * z[i_]): gone[j_] |= j_ != i_ and not old[j_]
        gone |= (~old) & (np.array([any(old[j_] for j_ in q_) for q_ in tr_.query_ball_point(v, 300)])); v, i, old, z, n = v[~gone], i[~gone], old[~gone], z[~gone], int((~gone).sum()); t.v, t.vt = v, cKDTree(v); t.co = np.where(old, 1., smoothstep(.05, .75, r.uniform(size=n))); t.ang = pick(s.ang, r.uniform(0, 6.283, n)); t.pv, t.ha, t.bd = pick(s.pv, 58 * z), pick(s.ha, 21 * z ** .75), pick(s.bd, 24 * z ** .75); t.big = np.zeros(n); t.keep, t.veins = [], np.zeros((0, 5)); s.out = t; return t
    def warp(s, x, z):
        X, Z = x + 34 * N1(P2(x / 330, z / 330, 1)) + 10 * N1(P2(x / 90, z / 90, 8)), z + 34 * N1(P2(x / 330, z / 330, 21)) + 10 * N1(P2(x / 90, z / 90, 28))
        if hasattr(s, 'bend'): w = smoothstep(1100, 2600, np.hypot(x - VEIN[0], z - VEIN[1])); X = X + w * (190 * N1(P2(x / 1900, z / 1900, 4)) + 75 * N1(P2(x / 620, z / 620, 5))); Z = Z + w * (190 * N1(P2(x / 1900, z / 1900, 24)) + 75 * N1(P2(x / 620, z / 620, 25)))     # (from the second ring on no border is straight)
        return X, Z
    def middle(s, x, z): X, Z = s.warp(x, z); q = np.stack([X.ravel(), Z.ravel()], 1); _, i = s.t.query(np.c_[q, 0 * q[:, 0]] if hasattr(s, 'lift') else q, workers=3); q = s.c[i]; return q[:, 0].reshape(x.shape), q[:, 1].reshape(x.shape)
    def blocks(s, x, z):
        """which block, how far from its edge, how far from its vein (um), and the nearest corner's three vessels: how far outside each"""
        X, Z = s.warp(x, z); p = np.stack([X.ravel(), Z.ravel()], 1); up = hasattr(s, 'lift'); d, i = s.t.query(np.c_[p, 0 * p[:, 0]] if up else p, k=2, workers=3); a, b = s.c[i[:, 0]], s.c[i[:, 1]]; e = (d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(a - b, axis=1)); _, j = s.vt.query(p, workers=3); q = p - s.v[j]; ca, sa = np.cos(s.ang[j]), np.sin(s.ang[j]); u = q[:, 0] * ca + q[:, 1] * sa; w = -q[:, 0] * sa + q[:, 1] * ca; pv, ha, bd = s.pv[j], s.ha[j], s.bd[j]; kn = 70 * np.maximum(1, pv / 62) if up else 70; n = N2(P2(X.ravel() / kn, Z.ravel() / kn)) * .12 + 1; W = lambda q: q.reshape(x.shape)
        A = np.hypot((u + .34 * pv) / 1.18, w * 1.12) / n - pv; h = np.hypot(u - pv * 1.02 - ha * .9, w - ha * .55) - ha; k = np.hypot(u - pv * .62 - bd * .5, w + pv * .80 + bd * .55) - bd * n; T = np.minimum(np.minimum(A - 20, h - 26), k - 24) ; 
        if up: o = i[:, 0]; g = p - a; rr = np.hypot(*g.T); g = g - s.off[o]; f = np.cos(s.dir[o]), np.sin(s.dir[o]); q = np.sqrt(s.oval[o]); more = dict(tone=W(s.tone[o]), hue=W(s.hue[o]), vein=W(np.hypot((g[:, 0] * f[0] + g[:, 1] * f[1]) / q, (g[:, 1] * f[0] - g[:, 0] * f[1]) * q) - s.vein[o]), vr=W(np.abs(s.vein[o])), vo=W(s.vo[o]), co=W(s.co[j])); d[:, 0] = rr
        return dict(**(more if up else {}), id=W(i[:, 0]), e=W(e), r=W(d[:, 0]), pv=W(A), ha=W(h), bd=W(k), t=W(T), k=W(pv / 62), dx=W(p[:, 0] - a[:, 0]), dz=W(p[:, 1] - a[:, 1]), at=W(j))
# the colours: a cell's stuff at the edge of a block, and round its middle vein; the pale stuff of the borders and the walls; blood
EDGE, MIDDLE, PALE, WALLC, BLOOD, BILE = C_('#7d4431'), C_('#5a261b'), C_('#c49a82'), C_('#cfa48e'), C_('#5c1411'), C_('#8d9a3c')
def bent(x, z, s, k, turn=.7):
    """a grain of this size (um) in no rows: turned, and bent by a broader one (the noise has its net along the picture's sides, and that was seen)"""
    a, b = s * 1.3 * N1(P2(x / (4.5 * s), z / (4.5 * s), k)), s * 1.3 * N1(P2(x / (4.5 * s), z / (4.5 * s), k + 40)); X, Z = x + a, z + b; c, q = np.cos(turn), np.sin(turn); return N2(P2((X * c + Z * q) / s, (Z * c - X * q) / (s * 1.25), k))
def patches(x, z):
    """where on the face the blocks are to be told apart, 0 to 1: in fields of some millimetres, for at one strength everywhere they were orange peel"""
    z8 = lambda s, k, o, f=8: ndimage.zoom(N1.fbm(P2(x / s, z / s, k)[::f, ::f], 1, o), f, order=1)[:x.shape[0], :x.shape[1]]; return np.clip(.42 + .95 * z8(5600, 71, 2) + .55 * z8(1900, 72, 2), 0, 1).astype(F)
def ground(p, T, C=None):
    """the tissue as broad as the plate shows it: heights and colours without the cells"""
    s = 4; x, z = p.x[::s, ::s], p.z[::s, ::s]; B = T.blocks(x, z); n = p.n; up = lambda a: ndimage.zoom(np.pad(a, ((0, 1), (0, 1)), mode='edge'), s, order=1, grid_mode=True, mode='nearest')[:n, :n].astype(F); near = p.um * SS
    o = {k: up(B[k]) for k in ('e', 'r', 'pv', 'ha', 'bd', 't', 'k', 'tone', 'hue', 'vein', 'vr', 'vo', 'co') if k in B}; ri = T.rise[B['id']] + 1000 * 0 + (B['dx'] * T.lean[B['id'], 0] + B['dz'] * T.lean[B['id'], 1]); o['rise'] = up(ri); return o
def tissue(p, T, C=None, cells=None):
    g = ground(p, T); x, z = p.x, p.z; um = p.um; e, r = g['e'], g['r']; zone = smoothstep(90, 520, r) * .75 + .25 * smoothstep(300, 30, e); nn = N1.fbm(P2(x / 260, z / 260, 3)[::4, ::4], 1, 3); nn = ndimage.zoom(nn, 4, order=1)[:p.n, :p.n]; alb = mixc(np.broadcast_to(MIDDLE, (*x.shape, 3)), np.broadcast_to(EDGE, (*x.shape, 3)), zone + .35 * nn).astype(F); lift = smoothstep(215, 460, np.maximum(np.abs(x), np.abs(z))); g['rise'] = g['rise'] * lift; own = smoothstep(1000, 1900, np.hypot(x, z))
    if 'tone' in g: q = ndimage.gaussian_filter(g['tone'], 30 / um); alb = alb * np.exp(.075 * own * q)[..., None] * (1 + np.array([.0, .045, .03]) * (own * np.clip(ndimage.gaussian_filter(g['hue'], 30 / um), -1.5, 1.5))[..., None])
    wide_ = 'tone' in g; ours = 1 - smoothstep(780, 1350, np.hypot(x - VEIN[0], z - VEIN[1])); ours = (ours if p.w < 3000 else .15 * ours).astype(F) if wide_ else np.ones(x.shape, F); g['rise'] = g['rise'] * ours + ndimage.gaussian_filter(g['rise'], 60 / um) * (1 - ours) if wide_ else g['rise']     # (ours: where the finer plates lie, and at the stop; round it the same things are drawn quietly)
    h = g['rise'] + (26 * (1 - np.clip(r / 620, 0, 1.2) ** 2) - 20) * lift * (.45 + .55 * ours);   # (level round our cell, for the finer plates that lie there)
    wet = np.full(x.shape, .42, F); q_ = np.ones(x.shape, F)
    if wide_ and p.w < 20000:     # (the blocks come and go beyond those about ours; the cords stay everywhere, or the ground between was out of focus)
        q_ = (.62 - .12 * smoothstep(5500, 9000, np.hypot(x, z))) * (.12 + .88 * patches(x, z)); near_ = smoothstep(3100, 800, np.hypot(x - VEIN[0], z - VEIN[1])); q_ = (q_ + ((1. if p.w < 3000 else .80) - q_) * near_).astype(F); alb = mixc(mixc(np.broadcast_to(MIDDLE, alb.shape), np.broadcast_to(EDGE, alb.shape), .52 + .35 * nn), alb, q_).astype(F); h = g['rise'] + (h - g['rise']) * q_; ours = ours * q_
    # the cords, from where they are to be told apart
    if C is not None:
        s = 2 if um > 5 else 1 if um > 1 else 4 if um > .1 else 8; gap = big(lambda a, b: C.gap(a, b), x, z, s).astype(F); w = 1.2 + um * .7; k = smoothstep(-w, w, gap); f = float(smoothstep(5.2, 2.6, um)) if um < 5 else .58; alb = mixc(alb, BLOOD * (.75 + .35 * smoothstep(6, 0, gap))[..., None], k * f * .92); h = h + f * (np.where(gap < 0, 2.2 * smoothstep(0, -9, gap), -9 * smoothstep(0, 4, gap))); wet = wet + .25 * k * f
        if 3000 < p.w < 20000:     # (towards this plate's side its cords run together, in tongues, the mean kept: the wider plate cannot hold lines so close, and where they stopped one saw the plate's square)
            far_ = smoothstep(.56, .90, np.maximum(np.abs(x), np.abs(z)) / (p.w / 2) + .30 * nn + .22 * ndimage.zoom(N2.fbm(P2(x / (p.w / 7), z / (p.w / 7), 63)[::4, ::4], 1, 2), 4, order=1)[:p.n, :p.n]).astype(F); b_ = lambda a: ndimage.gaussian_filter(a, 26 / um, mode='nearest'); h = mixc(h[..., None], b_(h)[..., None], far_)[..., 0].astype(F); wet = mixc(wet[..., None], b_(wet)[..., None], far_)[..., 0].astype(F); alb = mixc(alb, np.stack([b_(alb[..., c]) for c in range(3)], -1), far_).astype(F)
        if cells is not None: h, alb, wet = CE.plain(p, cells, gap, h, alb, wet, (.78 + .30 * zone + .3 * nn)[..., None] * np.array([1.04, .98, .96], F))
    else: alb = alb * (1 + .13 * bent(x, z, max(34., 5 * um), 3))[..., None]
    # the borders: a thin pale seam in a groove, wider towards a corner; round the vessels at a corner pale stuff
    part_ = 1 - own * np.clip(.42 - .95 * ndimage.zoom(N2.fbm(P2(x / 620, z / 620, 61)[::4, ::4], 1, 2), 4, order=1)[:p.n, :p.n], 0, .88); part_ = part_ * (.25 + .75 * q_); st_ = .30 + .70 * q_; sh_ = .82 + .18 * q_; sw = 5.5 + 7 * smoothstep(260, 40, g['t']) + .6 * um; seam = part_ * smoothstep(sw * 1.5, sw * .5, e + 3 * nn) ; tr = smoothstep(6, -8, g['t'] + 9 * nn); pale = np.maximum(seam * .85 * (.48 + .52 * ours), tr * (.62 + .38 * ours) * st_); fib = .5 + .5 * N3(P2(x / 7, z / 7)); alb = mixc(alb, mixc(np.broadcast_to(C_('#a97c66'), alb.shape), np.broadcast_to(PALE, alb.shape), ours) * (.72 + .38 * fib)[..., None], pale); h = h * (1 - tr) + (g['rise'] * .3 - 4) * tr - 13 * smoothstep(34, 4, e) * (1 - tr) * part_ * (.35 + .65 * ours); wet = wet * (1 - pale) + .30 * pale
    # what is hollow: its wall, its way down, what is in it
    def tube(d, R, wall, deep, col, inner, rim=4., blood=True, free=1.):
        nonlocal h, alb, wet
        w = smoothstep(wall + .8 * um, wall - .8 * um, d); hole = smoothstep(.6 * um, -.6 * um, d); alb = mixc(alb, np.broadcast_to(col, alb.shape), w * st_); h = h * (1 - w) + rim * w; c = np.clip(-d / np.maximum(R, 1), 0, 1); dn = np.clip(-d / (wall * 1.2 + 6), 0, 1); a = mixc(np.broadcast_to(inner, alb.shape), np.broadcast_to(BLOOD, alb.shape) * np.broadcast_to(.34 + .12 * (1 - free), x.shape)[..., None] if blood else BLOOD, smoothstep(.15 * free - .01, .85 * free + .01, dn) if blood else 0 * dn); alb = mixc(alb, a, hole * sh_); h = np.where(d < 0, rim - deep * R * (.15 + .85 * free) * np.sqrt(np.clip(1 - (1 - c) ** 2, 0, 1)), h); wet = wet * (1 - w) + (.35 + (.35 * free - .25 * (1 - free)) * hole) * w
    R0 = (g['vr'] if 'vr' in g else 46.) * (1 + .1 * nn); cv = g['vein'] - .1 * nn * R0 if 'vein' in g else r - R0; dull = lambda a, b: mixc(np.broadcast_to(C_(a), alb.shape), np.broadcast_to(b, alb.shape), ours); tube(cv, R0, 7., 1.7, dull('#9c6c58', WALLC * .86), C_('#b8604c'), free=g.get('vo', 1.))
    k = g['k']; tube(g['pv'], 62 * k, 7 * np.sqrt(k), 1.7, dull('#a87a66', WALLC * .95), C_('#c0705a'), free=g.get('co', 1.)); tube(g['ha'] + 6 * np.sqrt(k), 16 * k, 13 * np.sqrt(k), 1.5, dull('#b47866', C_('#e79a86')), dull('#7a2a22', C_('#c4473c'))); tube(g['bd'] + 11 * np.sqrt(k), 13 * k, 11.5 * np.sqrt(k), 1.0, dull('#9a8263', C_('#bdb074')), dull('#4e4c27', BILE * .50), blood=False)
    for (vx, vz, R, a, q) in T.veins:
        if max(abs(vx - p.at[0]), abs(vz - p.at[1])) > p.w / 2 + 6500: continue
        u = (x - vx) * np.cos(a) + (z - vz) * np.sin(a); v = -(x - vx) * np.sin(a) + (z - vz) * np.cos(a); d = np.hypot(u, v / q) * (1 + .05 * nn) - R; tube(d, R, max(34., .085 * R), 1.3, WALLC * .9, C_('#a9543f'))
    p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), np.clip(wet, 0, 1).astype(F); return p
# where the window lies on the two figures' livers (data/organs_fine.bin, src/models/fit.json): our cell, metres from the way's place in the figure's frame, and which way the liver's skin faces over it: the same numbers in src/ways/liver.js and src/wings/liver.js
CELL, OUTW = (.0009, .0134, -.0032), norm(np.array([-.277, .060, .959]))
# ------------------------------------------------------------------ the whole face, from a hand's breadth --
CREASE = ((.80, -.22, -.9755, 21000.), (.62, .97, .2431, 31000.), (.60, -.98, .199, 38000.), (.70, -.60, .80, 43000.))     # (a wedge: the knife went in flat, and met a second, steeper cut from above; to the right, the left and the lower left it comes out at a slant. How steep, which way, from where on, um. sets/organs.js has the same, SLAB)
BOW = (.007, .006, .004, .004)     # (how each of them is bent, 1/mm: the line in which the cut meets the skin then runs in a bow)
def slab(x, z): q = np.stack([k * (x * a + z * b - c + w * (x * b - z * a) ** 2 / 1000) for (k, a, b, c), w in zip(CREASE, BOW)]) / 1000; r = q * q; q = np.maximum(.5 * (q + np.sqrt(r + 4)) - 1 / np.sqrt(r + 16), 0); return (1000 * np.sqrt((q * q).sum(0))).astype(F)     # (no sharp fold: a blade that turned in the hand)
def face(p, T, show_):
    """a plate of the outer face: what the small blocks look like from there (show_: how much of their pattern, 0 to 1), the liver's own mottle over it, and the vessels the knife met (lv_trees.py)"""
    x, z, um = p.x, p.z, p.um; z8 = lambda s, k, o, f=4: ndimage.zoom(N1.fbm(P2(x / s, z / s, k)[::f, ::f], 1, o), f, order=1)[:p.n, :p.n]
    g = 1100 / um; soft = lambda a: ndimage.gaussian_filter(a, g, mode='nearest')
    if show_:
        q = (show_ * (.12 + .88 * patches(x, z))).astype(F); p.h = soft(p.h) * (1 - q) + p.h * q
        for c in range(3): p.alb[..., c] = soft(p.alb[..., c]) * (1 - q) + p.alb[..., c] * q
    v0, v1, v2, v3 = z8(21000, 43, 2, 8), z8(8000, 3, 3, 8), z8(2300, 13, 3), z8(520, 23, 2); fine_ = .6 * bent(x, z, max(150., 4 * um), 11) * np.clip(.5 + 1.1 * v2, 0, 1) + .7 * bent(x, z, max(390., 6 * um), 12, 2.1) * np.clip(.4 - 1.1 * v1, 0, 1); g3 = bent(x, z, max(85., 3.4 * um), 13, 1.2); near = smoothstep(4500, 9000, np.hypot(x, z))
    # a cut liver is not one colour: broad darker and redder fields where more blood stands in it, paler and browner ones, and a fine grain
    m = (.27 * v0 * near + .22 * v1 + .19 * v2 + .14 * v3 + .09 * fine_ + .075 * g3)[..., None]; p.alb = p.alb * (1 + m) * (1 + np.array([-.02, .13, .09]) * np.clip(.9 * v0 * near + .7 * v1 + .5 * v2, -1, 1)[..., None]); p.h = p.h + 210 * v0 * near + 120 * v1 + 48 * v2 + 17 * v3 + 4.5 * fine_ + 3.5 * g3
    # the knife's own fine drag over it
    k = z8(300, 33, 2); d = np.sin((x * .32 + z * .95) / 260. + 2.2 * v1 + .8 * k); p.h = p.h + 5. * d * smoothstep(-.2, .6, v2); p.wet = np.clip(.50 + .34 * smoothstep(-.35, .55, v1 + .5 * v2), 0, 1).astype(F)
def laid_open(p):
    """the vessels the knife met (lv_trees.py), on the four widest plates; and the face's own lie, slab"""
    x, z, um = p.x, p.z, p.um; z8 = lambda s, k, o, f=4: ndimage.zoom(N1.fbm(P2(x / s, z / s, k)[::f, ::f], 1, o), f, order=1)[:p.n, :p.n]; v1, v2, v3, k = z8(8000, 3, 3, 8), z8(2300, 13, 3), z8(520, 23, 2), z8(300, 33, 2); fine_ = bent(x, z, max(150., 4 * um), 11); h, alb, wet = p.h, p.alb, p.wet
    s = 2; X, Z = x[::s, ::s] / 1000., z[::s, ::s] / 1000.; Y = slab(x[::s, ::s], z[::s, ::s]) / 1000. + .05 * v1[::s, ::s]; up = lambda a: ndimage.zoom(np.pad(a, ((0, 1), (0, 1)), mode='edge'), s, order=1, grid_mode=True, mode='nearest')[:p.n, :p.n].astype(F); V = opened_by(); mm = um / 1000.; n_ = lambda s_, k: N1(P2(X / s_, Z / s_, k)).astype(F); X, Z = X + .50 * n_(6.5, 81) + .17 * n_(1.7, 82) + .05 * n_(.55, 83), Z + .50 * n_(6.5, 85) + .17 * n_(1.7, 86) + .05 * n_(.55, 87); pt = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1); at = lambda k: up(V[k](pt).reshape(X.shape))
    def deep_(k):
        """(how far inside its edge, how deep)"""
        e, d = TR.opened(V[k], X, Y, Z); i = ndimage.distance_transform_edt(e >= 0, return_distances=False, return_indices=True) if (e < 0).any() else None; return up(e), up(ndimage.gaussian_filter(d[tuple(i)], 2.2)) if i is not None else 0 * x
    e = .75 * mm; on = lambda d, w=0.: smoothstep(w + e, w - e, d); un = np.clip(.5 + .75 * v3 + .45 * v2 + .2 * fine_, 0, 1); tint = (1 + .14 * v2 + .14 * v3 + .10 * fine_)[..., None]; streak = (1 + .16 * k + .10 * fine_)[..., None]
    def put(w, c): nonlocal alb; alb = mixc(alb, c, w)
    # a tract: its three ways in one thin pale skin, uneven, here and there hardly there, even with the flesh; the skin fills the corners between them
    dp, hp = deep_('pv'); oa, ob = at('ha'), at('bd'); pb = smoothstep(.9, .0, at('pbig')); hp = hp * (1 - .6 * (1 - pb) * smoothstep(.0, .2, v1)); wide = .035 + .05 * pb; J = lambda a, b, r: np.minimum(a, b) - np.maximum(r - np.abs(a - b), 0) ** 2 / (4 * r)
    sl = J(J(dp - wide * 1.1, oa - .03 - .10 * pb, .25 + 1.9 * pb), ob - .03 - .10 * pb, .25 + 1.9 * pb) + (.05 + .16 * pb) * (.5 - un); w = smoothstep(e + .02, -e - .03 - .05 * pb, sl); put(w * (.50 + .40 * un), C_('#94695a') * tint); h = h + w * (5 * fine_ + 7 * v3); wet = wet * (1 - w) + .40 * w
    w = on(dp, .025 + .035 * pb); put(w * (.25 + .45 * un), C_('#935d4c') * tint); hole = on(dp); c = smoothstep(.15, 1.8 + 4.6 * pb, hp); put(hole, mixc(C_('#69372b') * streak, np.broadcast_to(C_('#260908'), alb.shape), .90 * c)); h = np.where(hole > .5, h - 1000 * hp, h); wet = np.where(hole > .5, .70 * (1 - .65 * smoothstep(1.2, 5, hp)), wet)
    for kind, o, wall, lumen in (('ha', oa, '#b07463', '#4e0f0c'), ('bd', ob, '#8f7458', '#3a361c')):     # (the artery: a thick wall, a small way; the duct: a tan wall, its way dark, a little green)
        l, hl = deep_(kind + '_'); w = on(o) * (1 - hole); put(w * (.80 + .15 * un), C_(wall) * tint); w = on(l) * (1 - hole); put(w, C_(lumen) * (1 - .6 * smoothstep(.1, .9, hl))[..., None]); h = h - w * 1000 * np.minimum(hl, 1.8); wet = np.where(w > .5, .75, wet)
    # the veins that leave the liver: no skin of their own, a wall one hardly sees; dark where they go in under the flesh, a little old blood on the floor
    dv, hv = deep_('v'); large = smoothstep(.9, .0, at('vbig')); full = (1 - large) * smoothstep(-.16, .02, v1); hv = hv * (1 - .80 * full); wall = .02 + .05 * large * (.4 + un); w = on(dv, wall); put(w * (.25 + .40 * un), C_('#96604e') * tint); hole = on(dv); c = smoothstep(.2, 1.8 + 5.6 * large, hv); pool = smoothstep(.15, .6, v1 + .4 * v2 + .25 * c) * smoothstep(.5, 1.6, hv); pool = np.maximum(pool, .9 * full)
    put(hole, mixc(mixc(C_('#6e392c') * streak, np.broadcast_to(C_('#260807'), alb.shape), .90 * c), np.broadcast_to(C_('#300907'), alb.shape), .6 * pool)); h = np.where(hole > .5, h - 1000 * hv, h); wet = np.where(hole > .5, (.78 - .40 * full) * (1 - .65 * smoothstep(1.2, 5, hv)), wet)
    p.h, p.alb, p.wet = (h + slab(x, z)).astype(F), np.clip(alb, 0, 1).astype(F), np.clip(wet, 0, 1).astype(F); return p
V_ = None
def opened_by():
    """the vessels as the fields face() asks: each kind's, without those that would come up where the finer plates lie (2.5 mm)"""
    global V_
    if V_ is None:
        G = TR.grown(); v, q = TR.apart(*(TR.turned(TR.fewer(TR.steep(TR.kept(G[k], 2.5)))) for k in 'vp')); a, b = (TR.steep(t, .42) for t in TR.tracts(q)); thin = lambda P, k: np.c_[P[:, :3], P[:, 3] * k, P[:, 4:]]; V_ = {k: TR.Field(P) for k, P in dict(v=v, vbig=v[v[:, 3] > 1.1], pv=q, pbig=q[q[:, 3] > .9], ha=a, ha_=thin(a, .42), bd=b, bd_=thin(b, .76)).items()}; say('vessels', len(v), len(q))
    return V_
def ways(C, half=78.):
    """the red cells in the channels near our cell: rows of places, each cell going on to the next one's. A row a stretch of channel between two forks"""
    from skimage.morphology import skeletonize
    um = .5; n = int(2 * half / um); g = (np.arange(n) + .5) * um - half; X, Z = np.meshgrid(g, g); G = C.gap(X, Z); S = skeletonize(G > 1.4); deg = ndimage.convolve(S.astype(int), np.ones((3, 3), int), mode='constant') * S; fork = ndimage.binary_dilation(deg > 3, np.ones((3, 3))); L, m = ndimage.label(S & ~fork, np.ones((3, 3))); r = rng(31); out = []
    for i in range(1, m + 1):
        v, u = np.nonzero(L == i)
        if len(v) < 24: continue
        P = np.stack([g[u], g[v]], 1); d = np.linalg.norm(P[:, None] - P[None], axis=2); near = (d < 1.2 * um * 1.42).sum(1); o = [int(np.argmin(near))]; left = np.ones(len(P), bool); left[o[0]] = False
        while left.any():
            q = np.where(left, d[o[-1]], 9e9); j = int(np.argmin(q))
            if q[j] > 3: break
            o.append(j); left[j] = False
        Y = P[o]; Y = ndimage.gaussian_filter1d(Y, 7, axis=0, mode='nearest'); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Y, axis=0), axis=1))]
        if l[-1] < 13: continue
        k = max(1, int(l[-1] / 7.6)); t = np.clip(np.arange(k + 1) * l[-1] / k + np.r_[0, r.uniform(-1.6, 1.6, k - 1), 0], 0, l[-1]); C3 = np.stack([np.interp(t, l, Y[:, 0]), r.uniform(-4.4, -2.6, k + 1), np.interp(t, l, Y[:, 1])], 1); T = np.gradient(C3, axis=0) if k > 1 else np.repeat((C3[1] - C3[0])[None], 2, 0); A = norm(np.cross(norm(T), [0, 1, 0]) * r.uniform(-.5, .5, (k + 1, 1)) + norm(T) * r.uniform(.2, .8, (k + 1, 1)) + np.array([0, 1., 0]) * r.uniform(.45, 1., (k + 1, 1)) + r.normal(size=(k + 1, 3)) * .2); size = r.uniform(.90, 1.03, k + 1); size[0] = size[-1] = 0.
        for j in range(k): out.append(np.r_[C3[j], size[j], C3[j + 1], size[j + 1], T[j], T[j + 1], A[j], A[j + 1]])
    W = np.array(out, np.float32); say('ways', m, 'red cells', len(W)); return W
T_ = None
def the():
    global T_
    T_ = T_ or Tissue(); return T_

class Round:
    """the cords as the three widest plates that show them have them: about our cell as all the finer ones do, farther out towards the veins of the uneven blocks (Tissue.outer)"""
    def __init__(s, C, T): s.C, s.D = C, CE.Cords(T, 9450., 'waves_wide')
    def gap(s, x, z):
        w = smoothstep(1300, 1600, np.maximum(np.abs(x), np.abs(z))); g = s.C.gap(x, z); return g * (1 - w) + s.D.gap(x, z) * w if w.max() > 0 else g
def world(): T = the(); C = CE.Cords(T); return T, C, CE.Cells(C)
SHOW = {0: .20, 1: .50, 2: 0}     # (how plain the blocks are on the outer plates: in a person one hardly sees them from there; the net of them comes out as one goes nearer; from the third plate on tissue() does it itself)
def draw(k):
    p = Plate(WIDE[k]); u = p.um; fine = WIDE[k] < 19000; T, C, cells = world() if fine else (the(), None, None)
    if k < 5: T = T.outer(); C = C and Round(C, T)
    if k == 0: tissue(p, T)
    else: tissue(p, T, C if k > 1 else None, cells if WIDE[k] < 2900 else None)
    if k in SHOW: face(p, T, SHOW[k])
    if k < 4: laid_open(p)
    if WIDE[k] < 410:
        W = CE.Inside(C, cells); h, alb, wet, inc = CE.cellular(p, W, p.h, p.alb, p.wet); p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), wet.astype(F)
        if u < .02: h, alb, wet, s = NU.nucleus(p); p.h = (p.h * (1 - s) + h * s).astype(F); p.alb = mixc(p.alb, alb, s).astype(F); p.wet = (p.wet * (1 - s) + wet * s).astype(F)
    near, wide, bl = (max(6, 9 * u), max(60, 60 * u), 2.) if u > .25 else (1.0, 6., .25) if u > .05 else (.35, 2.4, .10) if u > .02 else (.16, 1.1, .05) if u > .006 else (.07, .4, .02) if u > .003 else (.02, .25, .006); light(p, near, wide, soft=.65 if k < 3 else .35, bleed=bl)
    if k == 0:     # (the film of water on the figure's own face is worked out from a coarser copy of this lie (organs.js): a hole's steep walls in it drew a second, pale outline round each)
        m = ndimage.gaussian_filter((p.nrm[..., 1] < .80).astype(F), 2.5) > .05; w = (~m).astype(F); g = 14; b = ndimage.gaussian_filter(w, g) + 1e-4; N = np.stack([ndimage.gaussian_filter(p.nrm[..., i] * w, g) / b for i in range(3)], -1); p.nrm = np.where(m[..., None], norm(N + np.array([0, 1e-4, 0])), p.nrm).astype(F); p.wet = np.where(m, p.wet * .5, p.wet).astype(F)
    return p
Q = {0: (66, 50, 1536), 1: (62, 50, 1280), 2: (60, 50, 1024), 3: (56, 50, 1024), 4: (56, 50, 1024), 5: (56, 50, 1024), 6: (54, 48, 1024), 7: (54, 48, 1024), 8: (54, 48, 1024), 9: (54, 48, 1024), 10: (54, 46, 1024), 11: (54, 46, 1024), 12: (54, 46, 1024), 13: (56, 48, 1024)}
def written():
    T, C, _ = world(); im, arr, meta = packed(range(0, 10), Q); W = ways(C); arr['ways'] = np.round(np.c_[W[:, :3] * 100, W[:, 3:4] * 1000, W[:, 4:7] * 100, W[:, 7:8] * 1000, W[:, 8:14] * 1000, W[:, 14:20] * 10000]).astype(np.int16).ravel()
    W2 = CE.Inside(C, None).O; W2 = W2[(W2[:, 7] == 3) & (W2[:, 8] < .62)]; q = W2[np.argmin(np.hypot(W2[:, 0] - 4.6, W2[:, 1] - 2.6))]; v = T.v[np.argmin(np.hypot(*(T.v - np.array([60., 330.])).T))]; g = np.arange(-190., 190., 2.); X, Z = np.meshgrid(v[0] + g, v[1] + g); B = T.blocks(X, Z); low = lambda k: np.unravel_index(np.argmin(np.where(np.hypot(X - v[0], Z - v[1]) < 185, B[k], 9e9)), X.shape); say('the corner', v)
    names = {k: [round(float(X[low(k)]), 1), 2., round(float(Z[low(k)]), 1)] for k in ('pv', 'ha', 'bd')}; names['power'] = [round(float(q[0]), 2), .08, round(float(q[1]), 2)]
    film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'ways': len(W), 'names': names})
    im, arr, meta = packed(range(10, LAST + 1), Q); film(data_file(__file__, 'mol_nuc'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'names': NU.names()})
def fronted(n=5):
    """only the outer plates made anew, put before the inner ones as they lie in the file (python lv_cut.py front)"""
    f = os.path.join(HERE, '../../data/lv_cut.bin'); d = gzip.decompress(open(f, 'rb').read()); m = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + m]); at = (8 + m + 3) // 4 * 4; M = H['meta']; was = len(M['plates']) - 10; T = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16}
    # (the first of the inner ones has its broad tone from the plate before it as that was: the new ones are brought to it, so that nothing of the change is seen where they meet)
    i0 = n + was; o, l = H['images'][f'c{i0}'][:2]; c = np.asarray(Image.open(io.BytesIO(d[at + o:at + o + l])).convert('RGB')) / 255.; rim = lambda a: np.concatenate([a[:len(a) // 12].reshape(-1, 3), a[-len(a) // 12:].reshape(-1, 3)]).mean(0); z = got(n - 1)['c']; q = WIDE[n] / WIDE[n - 1] / 2; i, j = int(len(z) * (.5 - q)), int(len(z) * (.5 + q)); import lv_light; lv_light.GAIN = rim(c * c * 1.55) / rim(z[i:j, i:j]); say('brought to the inner ones by', np.round(lv_light.GAIN, 3)); im, arr, meta = packed(range(0, n), Q)
    for k in range(n, 10):
        for c in 'cn': o, l = H['images'][f'{c}{k + was}'][:2]; im[f'{c}{k}'] = d[at + o:at + o + l]
        o, l, t = H['arrays'][f'h{k + was}']; arr[f'h{k}'] = np.frombuffer(d, T[t], l, at + o).copy(); meta.append({**M['plates'][k + was], 'k': k})
    o, l, t = H['arrays']['ways']; arr['ways'] = np.frombuffer(d, T[t], l, at + o).copy(); film(data_file(__file__, 'lv_cut'), arrays=arr, images=im, meta={'net': NET, 'plates': meta, 'ways': M['ways'], 'names': M['names']})
def finest():
    """only the nucleus's two finest plates made anew (1.3 and .5 um: nothing but the thread on its spools), hung into the coarser ones as they lie in the file (python lv_nuc.py grow; python lv_cut.py finest)"""
    f = os.path.join(HERE, '../../data/mol_nuc.bin'); d = gzip.decompress(open(f, 'rb').read()); m = struct.unpack('<I', d[4:8])[0]; H = json.loads(d[8:8 + m]); at = (8 + m + 3) // 4 * 4; M = H['meta']; P = M['plates']; im, arr, meta = {}, {}, P[:2]; n = M['net']
    for q in P[:2]:
        for c in 'cn': o, l = H['images'][f"{c}{q['k']}"][:2]; im[f"{c}{q['k']}"] = d[at + o:at + o + l]
        o, l, t = H['arrays'][f"h{q['k']}"]; arr[f"h{q['k']}"] = np.frombuffer(d, np.uint16, l, at + o).copy()
    k0, name = WIDE.index(P[1]['w']), P[1]['k']; v = np.cumsum(np.cumsum(arr[f'h{name}'].reshape(n, n).astype(np.int64), axis=1), axis=0) & 65535; np.save(f'{WORK}/net{k0}.npy', P[1]['lo'] + (P[1]['hi'] - P[1]['lo']) * v / 65535.); c = np.asarray(Image.open(io.BytesIO(im[f'c{name}'])).convert('RGB')) / 255.; np.save(f'{WORK}/tone{k0}.npy', (c * c * 1.55).astype(np.float32))
    for k in (k0 + 1, k0 + 2): p = Plate(WIDE[k]); h, alb, wet, s = NU.nucleus(p); p.h, p.alb, p.wet = h.astype(F), np.clip(alb, 0, 1).astype(F), wet.astype(F); light(p, .012, .16, bleed=.003); keep(p, k); show(p, f't{k}')
    i2, a2, m2 = packed([k0 + 1, k0 + 2], Q)
    for q in m2: new = name + q['k'] - k0; im[f'c{new}'] = i2[f"c{q['k']}"]; im[f'n{new}'] = i2[f"n{q['k']}"]; arr[f'h{new}'] = a2[f"h{q['k']}"]; meta = meta + [{**q, 'k': new}]
    film(data_file(__file__, 'mol_nuc'), arrays=arr, images=im, meta={'net': n, 'plates': meta, 'names': M['names']})
def main(a):
    if a[0] == 'finest': finest()
    if a[0] == 'front': fronted()
    if a[0] == 'try': [show(draw(int(k)), f't{k}') or say('drawn', k, WIDE[int(k)]) for k in a[1:]]
    if a[0] == 'paint':
        for k in a[1:]: p = draw(int(k)); keep(p, int(k)); show(p, f't{k}'); say('painted', k, WIDE[int(k)])
    if a[0] == "pack": written()
if __name__ == '__main__': main(sys.argv[1:])
