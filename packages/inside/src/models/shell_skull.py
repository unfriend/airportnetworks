"""The skull and the neck's seven bones for the figures of glass, each a smooth closed form: BodyParts3D 4.0 (CC BY 4.0, (c) The Database Center for Life Science), its bones and teeth read as solids, what lies behind
the face (the ethmoid's plates, the conchae, the sinuses, the brain's room) filled or left out, so that a look through it meets one front and one back and no leaves between. Kept in $INSIDE_WORK/skull.pkl:
{skull, jaw: Mesh, c1 .. c7: Mesh}, in BodyParts3D's millimetres turned to x left, y up, z front.
  node tools/forms/python.mjs packages/inside/src/models/shell_skull.py [--look]"""
import sys, pickle
from organs_base import *
KEPT = WORK + '/skull.pkl'
UP, LOW = ['FJ1265', 'FJ1266', 'FJ1267', 'FJ1262', 'FJ1264', 'FJ1261', 'FJ1263', 'FJ1279', 'FJ1280', 'FJ1281', 'FJ1277', 'FJ1278', 'FJ1276', 'FJ1275'], ['FJ1258', 'FJ1259', 'FJ1260', 'FJ1255', 'FJ1257', 'FJ1254', 'FJ1256', 'FJ1272', 'FJ1273', 'FJ1274', 'FJ1269', 'FJ1271', 'FJ1268', 'FJ1270']
SHELLS = ['frontal bone', 'occipital bone', 'sphenoid bone'] + [f'{s} {b} bone' for s in ('left', 'right') for b in ('parietal', 'temporal', 'zygomatic', 'nasal', 'lacrimal')] + ['left maxilla', 'right maxilla']
dist = lambda o: ndi.distance_transform_edt(o)
def closed(o, r): return dist(dist(~o) <= r) > r   # (gaps under 2 r cells shut)
def skin(o, lo, h, blur, n, at=0., weigh=.25):
    """Filled cells as a smooth form of n triangles, its directions the field's own."""
    g = ndi.gaussian_filter(signed(np.pad(o, 4), h), blur); v, f, *_ = measure.marching_cubes(g, at); G = np.stack(np.gradient(g), -1); d = np.stack([ndi.map_coordinates(G[..., i], v.T, order=1) for i in range(3)], 1); m = pieces(Mesh((v - 4) * h + lo, f), 300); d = norm(np.stack([ndi.map_coordinates(G[..., i], ((m.pos - lo) / h + 4).T, order=1) for i in range(3)], 1))
    m.nrm = d.astype(F); T = m.idx; a = np.cross(m.pos[T[:, 1]] - m.pos[T[:, 0]], m.pos[T[:, 2]] - m.pos[T[:, 0]])
    if (a * d[T[:, 0]]).sum() < 0: m.idx = T[:, ::-1].copy()
    return simplify(m, n)
def made():
    P = Parts3D(); by = lambda n: P.parts(n, 'partof'); out = {}; h = 1.0; parts = [p for n in SHELLS for p in by(n)]; lo = np.array([-84., 1412, -26]); n = np.array([172, 236, 226])
    def cells(L, lo=lo, n=n, h=h, r=1.8):   # which cells the faces of these go through or enclose, part by part
        w = np.zeros(n, bool)
        for p in L:
            q = np.round((dots(p[1], p[2], 0.35 * h) - lo) / h).astype(int); q = q[((q >= 0) & (q < n)).all(1)]; a, b = q.min(0) - 4, q.max(0) + 5; a = np.maximum(a, 0); e = np.zeros(np.minimum(b, n) - a, bool); e[tuple((q - a).T)] = 1; w[tuple(slice(i, i + s) for i, s in zip(a, e.shape))] |= dist(ndi.binary_fill_holes(np.pad(dist(~e) <= r, 1)))[1:-1, 1:-1, 1:-1] > r
        return w
    bone = cells(parts); X = [lo[i] + np.arange(n[i]) * h for i in range(3)]; x, y, z = np.meshgrid(*X, indexing='ij')
    free = ~bone
    # the brain's room: what a ball of 14 mm reaches within the cranium
    far = dist(~closed(bone, 3)); core = (far > 13) & (y > 1500); lab, _ = ndi.label(core); c = lab[tuple(((np.array([0, 1570, 55]) - lo) / h).astype(int))]; ball = dist(lab != c) <= 13.5; print('the brain\'s room, ml', int((ball & free).sum() / 1000)); o = bone | ball
    # behind the face: the jaw's own sinuses are holes of their own; the nose is left open 24 mm deep, behind that it is filled; the orbits stay open
    o = closed(o, 1.6); o = ndi.binary_fill_holes(o)
    mid = cells(by('ethmoid')) | cells(by('vomer')); box = (abs(x + .8) < 19) & (y > 1472) & (y < 1532) & (z < 163) & (z > 96); o |= closed(o | mid, 6.5) & box & ((z < 150) | (y > 1503)); o = closed(o, 1.6)   # (between the orbits it is one piece; the nose's opening stays open some three centimetres deep)
    # the base: from below it is one calm floor (the pterygoids, the styloids and the many small holes are nothing one sees through glass), open only where the neck comes in
    o = closed(o, 3.0) & (o | (y < 1512) & (z < 128)) | o
    lab, k = ndi.label(o); o = lab == np.bincount(lab.ravel())[1:].argmax() + 1
    T = cells([P.one(i) for i in UP]); T2 = cells([P.one(i) for i in LOW]); gum = lambda t, up: t   # (the teeth: each its own, its roots within the bone)
    out['skull'] = (o, T); jaw = cells(by('mandible')); jaw = closed(jaw, 1.2); out['jaw'] = (jaw, T2)
    M = {}
    for a, (s, t), k in (('skull', out['skull'], 4700), ('jaw', out['jaw'], 1700)):
        # bone soft, teeth sharper: two smoothings of the same field, the finer one near the teeth
        q = s | t; g = signed(np.pad(q, 4), h); near = np.clip(1.6 - dist(~np.pad(t & ~closed(s, 2.5), 4)) / 2.5, 0, 1); G_ = ndi.gaussian_filter(g, 1.5) * (1 - near) + ndi.gaussian_filter(g, .75) * near; v, f, *_ = measure.marching_cubes(G_, -.1); D = np.stack(np.gradient(ndi.gaussian_filter(G_, .7)), -1); m = pieces(Mesh((v - 4) * h + lo, f), 800); at = ((m.pos - lo) / h + 4).T; m.nrm = norm(np.stack([ndi.map_coordinates(D[..., i], at, order=1) for i in range(3)], 1)).astype(F); I = m.idx; c = np.cross(m.pos[I[:, 1]] - m.pos[I[:, 0]], m.pos[I[:, 2]] - m.pos[I[:, 0]])
        if (c * m.nrm[I[:, 0]]).sum() < 0: m.idx = I[:, ::-1].copy()
        print(a, len(m.idx), 'triangles', flush=True); M[a + '_fine'] = m; M[a] = simplify(m, k)
    h2 = .8
    for i, nm in enumerate(('atlas', 'axis', 'third', 'fourth', 'fifth', 'sixth', 'seventh')):
        p = by(nm if i < 2 else nm + ' cervical vertebra'); lo2 = p[0][1].min(0) - 6; n2 = np.ceil((np.ptp(p[0][1], 0) + 12) / h2).astype(int); o = cells(p, lo2, n2, h2); o = closed(o, 1.5); M[f'c{i + 1}'] = skin(o, lo2, h2, 1.5, 340); print(nm, len(M[f'c{i + 1}'].idx))
    pickle.dump(M, open(KEPT, 'wb'), 4); return M
def kept(): return pickle.load(open(KEPT, 'rb')) if os.path.exists(KEPT) else made()
if __name__ == '__main__':
    M = made() if '--kept' not in sys.argv else kept(); A = [(M[a], c) for a, c in (('skull', '#c9c6bd'), ('jaw', '#c9c6bd'))] + [(M[f'c{i}'], '#b9b6ad') for i in range(1, 8)]; fn = [look(A, f'skull{i}.png', cam=c, size=(520, 640), high=270, ao=12) for i, c in enumerate(([0, 0, 1], [.7, .1, .8], [1, 0, 0], [.4, -.6, .8]))]
    from PIL import Image; I = [Image.open(f) for f in fn]; o = Image.new('RGB', (520 * 4, 640)); [o.paste(q, (520 * i, 0)) for i, q in enumerate(I)]; o.save(LOOK + '/skull.png')
