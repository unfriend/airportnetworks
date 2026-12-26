"""A block of the healthy tile's liver, 640 x 640 x 110 um (data/block.bin). Its cut face is the painted slice (slice.py), so its
openings lie where the slice has none of the finder's cells; below it they wind on down as tunnels through layers of cells, which
are ours: only the cut face's cells are the data's. Red cells stand in the openings.
usage: python block.py <data.json> <out.bin> [triangles]
"""
import json, os, sys
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage import measure
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import kit as Q, land as L, paint
F = np.float32
DEEP, H = 110.0, 1.8

if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); t = D['tile']; a, b, s = t['patch']; side = 2 * a + s; want = int(sys.argv[3]) if len(sys.argv) > 3 else 170000; S = paint.Section(t); r = np.random.default_rng(12)
    px = 1024; g = side / px; _, nuc, full = S.paint(0, 0, side, px); full = nd.gaussian_filter(full, .8 / g); q = full > .5; e = nd.distance_transform_edt(~q) * g > 2.3; q = nd.distance_transform_edt(~e) * g > 2.5; lab, n = nd.label(~q); q |= np.isin(lab, 1 + np.flatnonzero(np.bincount(lab.ravel())[1:] * g * g < 120))     # (slits too thin for a red cell stay a line in the picture)
    sd = np.where(q, -nd.distance_transform_edt(q), nd.distance_transform_edt(~q)) * g; sd = nd.gaussian_filter(sd, .7 / g).astype(F); Q.say('openings', n, 'open', round(float((~q).mean()), 3))
    at = lambda M, x, z, o=1: nd.map_coordinates(M, [np.asarray(z) / g - .5, np.asarray(x) / g - .5], order=o, mode='nearest').astype(F); N = [paint.Noise(900 + k) for k in range(6)]
    W = lambda x, z: np.stack([30 * N[0].f(x, z, 170, 2) + 9 * N[2](x, z, 60), 30 * N[1].f(x, z, 170, 2) + 9 * N[3](x, z, 60)], -1); down = lambda y: np.clip(-y / DEEP, 0, 1) ** 1.15
    # the cells in layers: the slice's own, then ones below that keep to its walls
    p2, k2 = S.p, S.k; lay = [np.stack([p2[:, 0], np.full(len(p2), -4.) + r.normal(0, 2.2, len(p2)), p2[:, 1]], 1)]; kk = [k2]
    for l in range(1, 6):
        y = -4 - 21.0 * l + r.normal(0, 3.5, len(p2)); w = W(p2[:, 0], p2[:, 1]) * down(y)[:, None]; j = r.normal(0, 3.6, (len(p2), 2)); lay.append(np.stack([p2[:, 0] + w[:, 0] + j[:, 0], y, p2[:, 1] + w[:, 1] + j[:, 1]], 1)); kk.append(k2)
    C = np.concatenate(lay).astype(F); K = np.concatenate(kk); keep = K != paint.RBC; C, K = C[keep], K[keep]; T3 = cKDTree(C)
    # the tissue as a field, sampled whole
    nx = int(side / H) + 3; ny = int(DEEP / H) + 3; ax = (np.arange(nx) - 1) * H; ay = -DEEP + (np.arange(ny) - 1) * H; V = np.empty((nx, ny, nx), F); Z, X = np.meshgrid(ax, ax); w0 = W(X, Z)   # (V[x, y, z])
    for j, y in enumerate(ay):
        k = float(down(np.array(min(y, 0.)))); x, z = X, Z
        for _ in range(3): w = W(x, z) * k; x, z = X - w[..., 0], Z - w[..., 1]        # (back up along the tunnel to the slice)
        v = at(sd, x, z); near = np.abs(v) < 7; P = np.stack([X[near], np.full(near.sum(), y), Z[near]], 1); d, _ = T3.query(P, 2); gr = np.exp(-((d[:, 1] - d[:, 0]) / 3.2) ** 2); d6 = np.clip((-y - .5) / 7, 0, 1)
        ve = 1 - paint.sm(6., 13., S.at(S.wall, x[near], z[near])); v[near] += (1 - .86 * ve) * d6 * (2.6 * gr - 1.3 + .5 * N[4].f(P[:, 0] + .7 * y, P[:, 2] - .6 * y, 5, 2)); V[:, j, :] = v      # (negative inside; a furrow where two cells meet; the vein's own wall is smooth)
    Y = ay[None, :, None]; box = np.maximum(np.maximum(Y - 0, -DEEP - Y), np.maximum(np.maximum(-ax, ax - side)[:, None, None], np.maximum(-ax, ax - side)[None, None, :])).astype(F); V = np.maximum(V, box)
    core = nd.gaussian_filter(V, .7); V = np.maximum(core, box); v, f, _, _ = measure.marching_cubes(V, 0., spacing=(H,) * 3); m = Q.Mesh(v + [-H, -DEEP - H, -H], f[:, ::-1]); Q.say('raw', m.tris); m = Q.pieces(m, 300); vol = np.einsum('ij,ij->i', m.pos[m.idx[:, 0]], np.cross(m.pos[m.idx[:, 1]], m.pos[m.idx[:, 2]])).sum()
    if vol < 0: m.idx = m.idx[:, ::-1]
    m = Q.simplify(m, want * 2, agg=6); m = Q.seen(m, Q.Scene([m]), rays=160); Q.say('seen', m.tris); m = Q.simplify(m, want, agg=7); m.normals(); Q.say('mesh', m.tris)
    # the cut faces apart from the walls of the openings: their corners twice, their normals straight
    fn = Q.norm(np.cross(m.pos[m.idx[:, 1]] - m.pos[m.idx[:, 0]], m.pos[m.idx[:, 2]] - m.pos[m.idx[:, 0]])); c = m.pos[m.idx].mean(1); e = 1.1; faces = [(c[:, 1] > -e) & (fn[:, 1] > .8), (c[:, 2] > side - e) & (fn[:, 2] > .8), (c[:, 0] < e) & (fn[:, 0] < -.8), (c[:, 2] < e) & (fn[:, 2] < -.8), (c[:, 0] > side - e) & (fn[:, 0] > .8)]; floor = (c[:, 1] < -DEEP + e) & (fn[:, 1] < -.8); wall = ~np.any(faces, 0) & ~floor
    A = Q.Mesh(m.pos, m.idx[wall]); A = Q.tidy(A); A.normals(); parts = [A]; A.set(mem=0.); nr = [(0, 1, 0), (0, 0, 1), (-1, 0, 0), (0, 0, -1), (1, 0, 0)]
    for k, q in enumerate(faces): M = Q.tidy(Q.Mesh(m.pos, m.idx[q])); M.nrm[:] = nr[k]; M.set(mem=1.); parts.append(M)
    full_ = Q.Mesh(m.pos, m.idx); m = Q.join(parts); Q.say('walls', A.tris, 'cut faces', sum(p.tris for p in parts[1:]))
    sc = Q.Scene([full_]); Q.bake(m, sc, L.SUN * np.array([1, 1.9, -1.0]), rays=72, reach=70., soft=.10, thick=7., eps=.12); [Q.even(m, k, 2) for k in ('ao', 'key', 'sky')]
    # the walls' colours: a liver cell's flesh, each cell its own shade; paler and smoother where the fibres of a vessel are
    d, i = T3.query(m.pos, 2); tone = r.uniform(-1, 1, len(C))[i[:, 0]]; fib = S.at(S.fibre, m.pos[:, 0], m.pos[:, 2]); base = Q.lerp(Q.lin('#d8887f'), Q.lin('#c56a6e'), np.clip(.5 + .5 * tone, 0, 1)[:, None]); base = Q.lerp(base, Q.lin('#ecbdb4'), (np.clip(fib * 1.3, 0, 1) * .8)[:, None]); gr = np.exp(-((d[:, 1] - d[:, 0]) / 2.6) ** 2); wx, wz = m.pos[:, 0], m.pos[:, 2]
    for _ in range(3): w = W(wx, wz) * down(m.pos[:, 1])[:, None]; wx, wz = m.pos[:, 0] - w[:, 0], m.pos[:, 2] - w[:, 1]
    ve = 1 - paint.sm(6., 13., S.at(S.wall, wx, wz)); flat = N[5].f(m.pos[:, 0] + m.pos[:, 2], m.pos[:, 1] * 2.2, 16, 2); base = Q.lerp(base, Q.lerp(Q.lin('#f0c9c0'), Q.lin('#d9988f'), np.clip(.35 + .5 * flat, 0, 1)[:, None]), (ve * .9)[:, None]); base = base * (1 - .32 * (gr * (1 - .85 * ve))[:, None]); m.set(col=base, gloss=.55)
    # the pictures of the four sides: the cells next to each, everything filled (where it is open the block has no face)
    paint.REACH = paint.REACH * 4; rows = []
    for k, (u, d0) in enumerate((((C[:, 0]), side - C[:, 2]), (C[:, 2], C[:, 0]), (C[:, 0], C[:, 2]), (C[:, 2], side - C[:, 0]))):
        n0 = np.abs(d0) < 9.5; types = list(paint.KIND); inv = {paint.HEP: 'Epithelial', paint.DUCT: 'Epithelial', paint.FIB: 'Fibroblasts', paint.LYM: 'Lymphocytes', paint.NEU: 'Neutrophils', paint.MAC: 'Macrophages', paint.APO: 'Apoptotic Body', paint.RBC: 'Red blood cell'}
        Z2 = paint.Section({'x': u[n0], 'y': -C[n0, 1], 'type': np.array([types.index(inv[q]) for q in K[n0]]), 'types': types}, seed=30 + k); Z2.wall[:] = 99; Z2.slits, Z2.taper = 20, True; w, h = 1600, 275; yy, xx = np.mgrid[0:h, 0:w].astype(F); I, _, _ = Z2._paint((xx + .5) * side / w, (yy + .5) * DEEP / h, side / w); rows.append(I)
    pic = np.concatenate(rows, 0)
    # the red cells: in the middle of the openings, each with the way its tunnel runs
    ro = np.argwhere(sd > 3.4); w = np.minimum(sd[ro[:, 0], ro[:, 1]], 9) ** -.7; pick = r.choice(len(ro), 9000, p=w / w.sum(), replace=False); P = []
    for q in pick:
        x, z = (ro[q][1] + .5) * g, (ro[q][0] + .5) * g; y = -r.uniform(0, 1) * 104
        if x < 8 or z < 8 or x > side - 8 or z > side - 8: continue
        if all((x - o[0]) ** 2 + (z - o[2]) ** 2 + min(abs(y - o[1]), 104 - abs(y - o[1])) ** 2 > 7.6 ** 2 for o in P): P.append((x, y, z))
        if len(P) >= 620: break
    P = np.array(P); w = W(P[:, 0], P[:, 2]); red = np.concatenate([P, w, r.uniform(0, 1, (len(P), 1)), at(sd, P[:, 0], P[:, 2])[:, None]], 1).astype(F); Q.say('red cells', len(P))
    Q.pack(sys.argv[2], {'block': m}, extra={'side': side, 'deep': DEEP}, more={'red': red, 'cut': L.picture(pic, dict(quality=88, method=6))})
