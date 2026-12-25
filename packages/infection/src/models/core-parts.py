# The small parts of the core's picture, from what was measured (src/notes/core.md: sources and terms), as raw arrays for models/core.mjs: one eighth of a
# gate of the nucleus and whole gates for further off, its loose arms outside and its basket inside, a ribosome. Nanometres, y up (out of the nucleus).
# usage: python -I packages/infection/src/models/core-parts.py <folder with 7R5J.cif.gz and 4UG0.cif.gz> <folder to write to> [--only gate,ribo]
import sys, os, json
import numpy as np, gemmi, trimesh, fast_simplification
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None; os.makedirs(OUT, exist_ok=True)
KEY = np.array([-.62, .66, .58]); KEY /= np.linalg.norm(KEY); rng = np.random.default_rng(5)
lin = lambda h: np.array([(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))])

def surface(P, w, cell, sigma, iso):   # points (n, 3) of weight w each -> a closed soft surface
    lo = P.min(0) - 4 * sigma - 2 * cell; n = np.ceil((P.max(0) + 4 * sigma + 2 * cell - lo) / cell).astype(int); g = np.zeros(n, np.float32); i = np.round((P - lo) / cell).astype(int)
    np.add.at(g, (i[:, 0], i[:, 1], i[:, 2]), w); g = gaussian_filter(g, sigma / cell) / cell ** 3; v, f, _, _ = marching_cubes(g, iso); m = trimesh.Trimesh(v * cell + lo, f, process=True)
    if m.volume < 0: m.invert()
    return m
def fewer(m, n):
    v, f = m.vertices.astype(np.float32), m.faces.astype(np.int32)
    for k in range(12):
        if len(f) <= n * 1.02: break
        v, f = fast_simplification.simplify(v, f, target_count=int(n), agg=5 + k)
    return trimesh.Trimesh(v, f, process=True)
def drop(m, least):   # crumbs out
    k = trimesh.graph.connected_components(m.face_adjacency, nodes=np.arange(len(m.faces)), min_len=least); q = np.zeros(len(m.faces), bool); [q.__setitem__(c, True) for c in k]; m.update_faces(q); m.remove_unreferenced_vertices(); return m
def sphere(n):
    i = np.arange(n) + .5; y = 1 - 2 * i / n; a = i * 2.399963; r = np.sqrt(1 - y * y); return np.c_[r * np.cos(a), y, r * np.sin(a)]
def rays(scene, O, D, far):   # which of the rays O + t D meet something nearer than far
    loc, ray, _ = scene.ray.intersects_location(O, D, multiple_hits=False); hit = np.zeros(len(O), bool); hit[ray] = np.linalg.norm(loc - O[ray], axis=1) < far; return hit
def light(m, scene, reach, key=KEY, n=72, spread=.32):   # how open each point lies (as a plain surface takes it), its share of the key's light
    V, N = np.asarray(m.vertices), np.asarray(m.vertex_normals); d = sphere(2 * n); ao = np.zeros(len(V)); sw = np.zeros(len(V)); O = V + N * reach * .004
    for u in d:
        c = N @ u; k = c > .03
        if k.any(): ao[k] += c[k] * ~rays(scene, O[k], np.repeat(u[None], k.sum(), 0), reach); sw[k] += c[k]
    sun = np.zeros(len(V)); S = 14
    for j in range(S):
        t = sphere(S)[j] * spread * np.sqrt((j + .5) / S); u = key + t; u /= np.linalg.norm(u); sun += ~rays(scene, O, np.repeat(u[None], len(V), 0), 6 * reach)
    return ao / np.maximum(sw, 1e-9), sun / S
def like(m, full):   # which way the full surface faces beside each point of a thinned one (it is lit as if it were whole)
    from scipy.spatial import cKDTree
    v, nn = np.asarray(full.vertices), np.asarray(full.vertex_normals); d, i = cKDTree(v).query(np.asarray(m.vertices), 12); own = np.asarray(m.vertex_normals); w = np.exp(-(d / (d[:, 3:4] + 1e-9)) ** 2) * np.clip((nn[i] * own[:, None]).sum(2) + .15, 0, 1); n = (nn[i] * w[..., None]).sum(1) + own * 1e-3; return n / np.linalg.norm(n, axis=1)[:, None]
def save(name, m, col, rough, ao, sun, thick=None, nrm=None):
    n = len(m.vertices); col = np.broadcast_to(col, (n, 3)); d = dict(pos=np.asarray(m.vertices, np.float32), nrm=np.asarray(m.vertex_normals if nrm is None else nrm, np.float32), idx=np.asarray(m.faces, np.uint32), col=np.asarray(col, np.float32), rough=np.full(n, rough, np.float32), ao=np.asarray(ao, np.float32), sun=np.asarray(sun, np.float32), thick=np.zeros(n, np.float32) if thick is None else np.asarray(thick, np.float32))
    for k, a in d.items(): a.tofile(os.path.join(OUT, f'{name}.{k}'))
    print(f'{name}: {len(m.faces)} triangles, {n} points; open {ao.mean():.2f}, key {sun.mean():.2f}', flush=True)
def tube(P, R, sides=7):   # a bent tube along points P, radii R, closed at both ends
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T[0], [0, .3, 1.]); u /= np.linalg.norm(u); V = []; F = []; n = len(P)
    for i in range(n):
        u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); w = np.cross(T[i], u); a = np.arange(sides) / sides * 2 * np.pi; V.append(P[i] + R[i] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * w))
    V = np.concatenate(V + [P[:1] - T[:1] * R[0] * .6, P[-1:] + T[-1:] * R[-1] * .9])
    for i in range(n - 1):
        for j in range(sides): a, b = i * sides + j, i * sides + (j + 1) % sides; F += [[a, b + sides, b], [a, a + sides, b + sides]]
    e = n * sides
    for j in range(sides): k = (j + 1) % sides; F += [[e, j, k], [e + 1, (n - 1) * sides + k, (n - 1) * sides + j]]
    m = trimesh.Trimesh(V, F, process=False); 
    if m.volume < 0: m.invert()
    return m
def lumpy(m, by=.42):   # knobbly as protein is: the same bumps at the same place, so where a tube closes on itself no seam shows
    V, N = np.asarray(m.vertices), np.asarray(m.vertex_normals); f = lambda k, a: np.sin(V @ np.array(k) + a); m.vertices = V + N * (by * (f([1.31, .74, .92], .3) * f([-.63, 1.42, .55], 1.1) + .8 * f([.52, -.87, 1.47], 2.)))[:, None]; return m
bend = lambda P, n: (lambda t, s: np.c_[[np.interp(s, t, gaussian_filter(np.interp(np.linspace(0, 1, 200), t, P[:, k]), 9, mode='nearest')[np.round(t * 199).astype(int)]) for k in range(3)]].T)(np.linspace(0, 1, len(P)), np.linspace(0, 1, n))
def spin(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])

def gate():
    st = gemmi.read_structure(os.path.join(SRC, '7R5J.cif.gz')); C = 993.6; H0 = 978; A = []
    for ch in st[0]:
        p = np.array([[*r.find_atom('CA', '*').pos] for r in ch if r.find_atom('CA', '*')]); r = np.hypot(p[:, 0] - C, p[:, 1] - C)
        if r.mean() > 640 and len(p) > 1500: continue   # (glycoprotein 210: inside the double skin, not to be seen)
        A.append(np.c_[p[:, 0] - C, p[:, 2] - H0, -(p[:, 1] - C)] / 10)
    A = np.concatenate(A); print('one eighth:', len(A), 'residues; ring', np.hypot(A[:, 0], A[:, 2]).min().round(1), 'to', np.hypot(A[:, 0], A[:, 2]).max().round(1), 'nm from the axis; height', A[:, 1].min().round(1), A[:, 1].max().round(1))
    one = drop(surface(A, 1., .7, 1.05, 1.6), 900); one = trimesh.smoothing.filter_taubin(one, iterations=6); print('one eighth, full', len(one.faces))
    # the loose arms outside: eight, no two alike; the basket: eight struts to a ring, and what is loose between them
    arms = []; basket = []; thinA = []; thinB = []
    for k in range(8):
        a = k * np.pi / 4 + .25; e = np.array([np.cos(a), 0, np.sin(a)]); s = np.array([-e[2], 0, e[0]]); L = rng.uniform(34, 52); lean = rng.uniform(-.75, .35); side = rng.uniform(-.55, .55); q = np.linspace(0, 1, 9)
        P = e * 46 + np.array([0, 30, 0]) + np.outer(q * L * .92, [0, 1, 0]) + np.outer((q ** 1.7) * L, e * lean + s * side) + np.cumsum(rng.normal(0, 1.7, (9, 3)), 0); P0 = P; P = bend(P0, 13); q = np.linspace(0, 1, 13); w = rng.uniform(17, 24); swell = lambda x: 2.5 - 1.1 * x + .75 * np.sin(x * w + k); R = swell(q); thinA.append((P, R)); q = np.linspace(0, 1, 30); arms.append(lumpy(tube(bend(P0, 30), swell(q), 9)))
        P = np.array([e * 47 + [0, -29, 0], e * 49 + [0, -42, 0], e * 44 + [0, -60, 0], e * 34 + [0, -78, 0], e * 25 + [0, -90, 0]]) + np.cumsum(rng.normal(0, .9, (5, 3)), 0); P0 = P; P = bend(P0, 12); w = rng.uniform(14, 20); swell = lambda x: 2.5 + .7 * np.sin(x * w) - .5 * x; R = swell(np.linspace(0, 1, 12)); thinB.append((P, R)); basket.append(lumpy(tube(bend(P0, 30), swell(np.linspace(0, 1, 30)), 11)))
    a = np.linspace(0, 2 * np.pi, 33); P = np.c_[24.5 * np.cos(a) + rng.normal(0, .5, 33), -91 + rng.normal(0, .7, 33), 24.5 * np.sin(a) + rng.normal(0, .5, 33)]; P[-1] = P[0]; a = np.linspace(0, 2 * np.pi, 97)   # (we go through this ring: round, and lumpy as protein is)
    P = np.c_[(24.5 + .5 * np.sin(5 * a + 1) + .35 * np.sin(9 * a)) * np.cos(a), -91 + .7 * np.sin(4 * a), (24.5 + .5 * np.sin(5 * a + 1) + .35 * np.sin(9 * a)) * np.sin(a)]; P[-1] = P[0]; basket.append(lumpy(tube(P, 2.4 + .45 * np.sin(16 * a) + .25 * np.sin(23 * a), 12)))
    arms, basket = trimesh.util.concatenate(arms), trimesh.util.concatenate(basket)
    # the double skin round it, for the light alone
    r = np.r_[46, 47.2, 50.5, 55, 62, 80, 130]; h = np.r_[0, 9, 15, 17.5, 18.5, 18.5, 18.5]; skin = trimesh.creation.revolve(np.c_[np.r_[r, r[::-1]], np.r_[h, -h[::-1]]], sections=48); skin.apply_transform(np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]]))
    turned = lambda m, k: trimesh.Trimesh(m.vertices @ spin(k * np.pi / 4).T, m.faces, process=False)
    whole = trimesh.util.concatenate([turned(one, k) for k in range(8)]); coarse = fewer(one, 9000); scene = trimesh.util.concatenate([turned(coarse, k) for k in range(8)] + [arms, basket, skin])
    IV, IN, NU = lin('#dccbb4'), lin('#8f97cf'), lin('#b8a6c9')
    def tone(V):   # the outer ring old ivory, the inner one a cool blue, the ring inside a dusty lilac; every part a breath off its neighbour
        h, r = V[:, 1], np.hypot(V[:, 0], V[:, 2]); k = np.clip((h - 9) / 9, 0, 1)[:, None]; j = np.clip((-h - 11) / 9, 0, 1)[:, None]; c = IN * (1 - k - j) + IV * k + NU * j
        w = np.sin(V @ np.array([.21, .13, .17]) + 1.7 * np.sin(V @ np.array([-.11, .19, .23]))); return np.clip(c * (1 + .10 * w[:, None]), 0, 1)
    for i, n in enumerate([4800]): m = fewer(one, n); ao, sun = light(m, scene, 26); save(f'eighth{i}', m, tone(m.vertices), .62, ao, sun, nrm=like(m, one))
    for nm, m0, c in (('arms', arms, IV * .96), ('basket', basket, NU)): ao, sun = light(m0, scene, 26); save(nm, m0, c, .66, ao, sun)
    soft = trimesh.util.concatenate([trimesh.Trimesh(whole.vertices, whole.faces, process=False)])
    A8 = np.concatenate([A @ spin(k * np.pi / 4).T for k in range(8)]); bulk = drop(surface(A8, 1., 1.6, 2.6, .9), 400); full = trimesh.util.concatenate([bulk, arms, basket])
    for i, (n, sd, na, nb) in enumerate([(2000, 4, 7, 6), (560, 3, 4, 3)]):   # (their arms made again with fewer sides: thinned out as they are they fall to slivers)
        b = fewer(bulk, n); thin = lambda L, k, sd, f: trimesh.util.concatenate([tube(P[np.linspace(0, len(P) - 1, k).round().astype(int)], R[np.linspace(0, len(P) - 1, k).round().astype(int)] * f, sd) for P, R in L]); m = trimesh.util.concatenate([b, thin(thinA, na, sd, 1.15), thin(thinB, nb, 3, 1.1)]); ao, sun = light(m, scene, 26); save(f'gate{i}', m, tone(m.vertices), .62, ao, sun, nrm=like(m, full))
    # far off: a low lip of eight lobes with its dark way through
    a = np.linspace(0, 2 * np.pi, 17)[:-1]; rows = [(0, 3), (29, 6), (46, 35), (61, 26), (67, 12)]; V = []; F = []
    for r, h in rows: V += [[r * (1 + (.05 if r > 40 else -.03) * np.cos(8 * x)) * np.cos(x), h + (4 if 40 < r < 62 else 0) * np.cos(8 * x), r * (1 + (.05 if r > 40 else -.03) * np.cos(8 * x)) * np.sin(x)] for x in a]
    for i in range(len(rows) - 1):
        for j in range(16): p, q = i * 16 + j, i * 16 + (j + 1) % 16; F += [[p, q + 16, p + 16]] + ([[p, q, q + 16]] if i else [])
    m = trimesh.Trimesh(np.array(V), F, process=False); m.fix_normals(); m.vertices = np.array(V)
    if m.vertex_normals[40][1] < 0: m.invert()
    ao, sun = light(m, trimesh.util.concatenate([m]), 40); r = np.hypot(m.vertices[:, 0], m.vertices[:, 2]); ao = ao * np.clip((r - 14) / 26, .04, 1); save('gate2', m, tone(m.vertices), .66, ao, sun * np.clip((r - 20) / 20, 0, 1))
    json.dump(dict(throat=46, thick=18.5), open(os.path.join(OUT, 'gate.json'), 'w'))

def ribo():
    st = gemmi.read_structure(os.path.join(SRC, '4UG0.cif.gz')); st.setup_entities(); big = {}; name = {}
    for e in st.entities:
        for s in e.subchains: name[s] = e.name
    doc = gemmi.cif.read(os.path.join(SRC, '4UG0.cif.gz')).sole_block(); desc = {r[0]: r[1] for r in doc.find('_entity.', ['id', 'pdbx_description'])}
    L, S, X = [], [], []
    for ch in st[0]:
        sub = ch.get_polymer(); 
        if not len(sub): continue
        d = desc.get(name.get(sub[0].subchain, ''), '').upper(); p = np.array([[*a.pos] for r in sub for a in r if a.name in ('P', 'CA', "C4'")])
        if not len(p): continue
        small = '40S' in d or '18S' in d; (S if small else L).append(p)
        if any(k in d for k in (' L23A', ' L35', ' L26', ' L17', ' L19', ' UL23', ' UL29', ' UL24')) and not small: X.append(p.mean(0))
    print('large', sum(map(len, L)), 'small', sum(map(len, S)), 'at the way out', len(X)); L, S = np.concatenate(L) / 10, np.concatenate(S) / 10; c = L.mean(0); down = np.mean(X, 0) / 10 - c; down /= np.linalg.norm(down); a = S.mean(0) - c; a -= down * (a @ down); a /= np.linalg.norm(a); R = np.array([a, -down, np.cross(a, -down)]); L, S = (L - c) @ R.T, (S - c) @ R.T
    P = np.r_[L, S]; lift = -np.percentile(P[:, 1], .5) + 1.; P[:, 1] += lift; m0 = drop(surface(P, 1., .8, 1.75, 1.7), 300); m0 = trimesh.smoothing.filter_taubin(m0, iterations=8); floor = trimesh.creation.box((160, 1, 160)); floor.apply_translation([0, -.5, 0]); print('size', m0.extents.round(1), 'full', len(m0.faces)); smallc = S.mean(0) + [0, lift, 0]; largec = L.mean(0) + [0, lift, 0]
    for i, n in enumerate([420, 64, 22]):
        m = fewer(m0, n); ao, sun = light(m, trimesh.util.concatenate([fewer(m0, 3000), floor]), 14); d = np.linalg.norm(m.vertices - smallc, axis=1) - np.linalg.norm(m.vertices - largec, axis=1); k = np.clip(.5 - d / 5, 0, 1)[:, None]; save(f'ribo{i}', m, lin('#6e8f97') * (1 - k) + lin('#94a99b') * k, .7, ao, sun, nrm=like(m, m0))

for n, f in dict(gate=gate, ribo=ribo).items():
    if not ONLY or n in ONLY: f()
