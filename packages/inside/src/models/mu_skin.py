"""A muscle fibre's skin, cut across: what ties it to the felt outside and to the threads inside: data/mu_skin.bin (sets/mu_skin.js; where every number comes from: notes/net.md, "The fibre's skin").
usage: node tools/forms/python.mjs packages/inside/src/models/mu_skin.py        (half a minute)
Our own shape, grown from numbers, but for one thing: the body that sits in the skin is measured atoms out of the Protein Data Bank (CC0).
  9C3C   the skin's own holder as it is in muscle (Liu, Su, Xia, Zhou, Nature 2025; 3.4 A): the outer and inner part of dystroglycan, the four sarcoglycans, sarcospan, the end of dystrophin and of dystrobrevin
The frame of the cut: thousandths of a millimetre, x along the fibre, y into it, z out of the cut's face; 0 on the skin, over a disc of the outermost rod. A knife has gone through skin and rods at z = 0, and what stood before it is gone.
Here: the outermost rods and power plants, cut flat, and the torn edge of the felt round the place. All that is smaller: sets/mu_skin.js. The body's own frame: nanometres, y out of the fibre, 0 in the middle of the skin, x the way dystrophin goes."""
import os, sys; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from cell_parts import *
from mol_base import Soft, skinned, entry, atoms, fewer
SAR = 2.6; R = rng(31); ROUND = 30.; WIN = (0., .75, 2.75, 2.45, 0.); KEY = SOFTBOX     # (WIN: the window in the skin: x, z, its half axes)
back = lambda x, z: -(np.asarray(z) ** 2) / (2 * ROUND)     # (how high the fibre's round leaves the skin, out of it)
tear = Tear(WIN, back); ZL = lambda k: SAR * k; place = lambda x, y, z: np.stack([x, np.broadcast_to(y, np.shape(x)) + 0., z], -1)
# the rods, one behind the other from the skin inwards: (middle, how broad)
ROWS = [(.60, .94), (1.60, 1.0), (2.62, .98), (3.62, .96)]
P = np.array([(y, -.16 + .04 * R.normal()) for y, w in ROWS] + [(1.10, -1.02), (2.12, -1.0), (3.1, -1.0), (.84, -1.75), (1.64, -1.8)]); RAD = np.array([.60 * w for _, w in ROWS] + [.60] * 5); n = len(P); S = Rods(P, np.r_[[w / 2 for _, w in ROWS], np.full(5, .5)], RAD, place, ZL, SAR, 0., gap=.030, p=9); out = []
def flat(m, top):     # (the knife: what stood over it lies in its plane, and looks up)
    over = m.pos[:, 2] > top; nrm = m.nrm.copy(); nrm[over] = [0, 0, 1]; m.pos[over, 2] = top; return Mesh(m.pos, m.idx, nrm).set(**{k: m.at[k] for k in ('kind', 'uv')})
for i in range(n): m = S.rod(i, -2.95 if i == 0 else -4.4, 2.75 if i == 0 else 4.4, float(round(R.uniform(20, 235))), float(np.clip(R.normal(0, .012), -.03, .03)) if i else 0., (0, 0), fine=lambda x: 0, step=16. if i < 4 else 40.); out.append(flat(m, 0.) if i < 4 else m)
# (power plants between two rods and, a pair of them, right under the skin, where it stands out a little for them: sets/mu_skin.js, SKIN)
for x, y, a, w in ((1.42, .015, .42, .19), (-1.24, .02, .36, .17), (-.46, 1.10, .30, .13), (.44, 1.10, .27, .12), (2.2, 1.10, .28, .12), (-2.95, 1.10, .30, .13), (3.02, 2.11, .30, .12), (.42, 2.11, .3, .12), (-2.2, 2.11, .3, .12)): out.append(pod([x, y, -.10], a, w, .16, float(round(R.uniform(20, 235))), place, lean=R.normal(0, .03), bend=R.normal(0, .04), cut=.095, nu=13, nv=16))
say(len(out), 'rods and power plants', sum(m.tris for m in out), 'triangles')
# (the torn edge: a thin sheet, the skin with its felt, a tenth of a thousandth of a millimetre thick, that bends up a little where it broke. Its foot goes under the skin round the window, its inner side far down behind the cut. aKind.y: how near the break, 0 to 255)
def torn(n=200):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.stack([np.cos(a), np.sin(a), 0 * a], 1); N1, N2 = Noise(5), Noise(17); up = np.clip(1 + .8 * N1((c * 1.7).astype(F)) + .10 * N2((c * 9.).astype(F)), .45, 1.9); jag = .07 * N2((c * 3.1).astype(F)) + .022 * N1((c * 19.).astype(F))
    k = tear.edge(a); ex, ez = WIN[2] * k * np.cos(a), WIN[3] * k * np.sin(a); tx, tz = np.roll(ex, -1) - np.roll(ex, 1), np.roll(ez, -1) - np.roll(ez, 1); l = np.hypot(tx, tz); nx, nz = tz / l, -tx / l; V, W = [], []
    for o, h, j, w in ((.62, -.30, 0, 0), (.44, -.07, 0, 0), (.32, -.008, .2, 0), (.21, .016, .5, .1), (.12, .040, .8, .4), (.055, .060, 1, .8), (.012, .062, 1, 1), (-.014, .045, 1, 1), (-.016, .010, 1, .8), (0., -.05, .7, .5), (.03, -.16, .3, .2), (.08, -.36, 0, 0), (.22, -.70, 0, 0)):
        d = o + jag * j * (1 if o > 0 else .8); x, z = WIN[0] + ex + nx * d, WIN[1] + ez + nz * d; V.append(np.stack([x, -(back(x, z) + h * (up if h > 0 else 1)), z], 1)); W.append(np.full(n, 255. * w))
    V = np.concatenate(V).astype(F); I = Tear.rings(13, n); m = Mesh(V, I); m = m if m.nrm[3 * n:4 * n, 1].mean() < 0 else Mesh(V, I[:, ::-1]); W = np.concatenate(W); return m.set(kind=np.stack([0 * W + 5., W, 0 * W, 0 * W], 1), uv=np.zeros((len(V), 2)))
lip = torn()
al = tidy(join([lip] + out)); bake(al, Scene([join([lip] + out)]), KEY, rays=140, reach=.8, soft=.35, thick=.25, eps=.02); even(al, 'ao', 1); even(al, 'key', 2)
# ------------------------------------------------------------------ the body in the skin --
st = entry('9C3C'); NAMES = 'ABabgdnDV'; X, r, C, N, A, _ = atoms(st, NAMES); ca = lambda c, i: np.mean([[a.pos.x, a.pos.y, a.pos.z] for q in st[0][c] if q.seqid.num in i for a in q if a.name == 'CA'], 0) / 10
up = np.array([0, 0, 1.])     # (its long axis is the picture's own, and it goes out of the cell: its outer part has the high numbers)
GREASE = {'LEU', 'ILE', 'VAL', 'PHE', 'ALA', 'MET', 'TRP', 'GLY'}; span = X[np.isin(C, [NAMES.index('n')])]; mid = float(np.median(span[:, 2])); axis = X[C < 7][:, :2].mean(0); to = ca('D', range(3040, 3056))[:2] - axis; to = np.r_[to / np.linalg.norm(to), 0]; M = np.stack([to, up, np.cross(to, up)]); Y = (X - np.r_[axis, mid]) @ M.T
say('the body, nm:', Y.min(0).round(1), Y.max(0).round(1), 'middle of the skin at', round(mid, 2)); centre = {c: Y[C == i].mean(0).round(2).tolist() for i, c in enumerate(NAMES)}; say(centre)
from scipy.spatial import cKDTree
T = {c: cKDTree(X[C == i]) for i, c in enumerate(NAMES)}; touch = {a + b: int(T[a].count_neighbors(T[b], .45)) for i, a in enumerate(NAMES) for b in NAMES[i + 1:]}; touch = {k: v for k, v in touch.items() if v}; say('atoms nearer than .45 nm:', touch)
def body(tris, h, s, iso):
    f = Soft(Y, r, np.ones(len(Y)), h, s, iso); m = pieces(skinned(f.G, f.lo, h), 200); q = fewer(m, tris, err=3); q = Mesh(q.pos, q.idx, q.nrm); bake(q, Scene([q]), (0, 0, 1), rays=90, reach=3., eps=.05, key_rays=1); even(q, 'ao'); who = C[cKDTree(Y).query(q.pos)[1]]; ao = np.clip(q.at['ao'] * 1.3, 0, 1); q.set(kind=np.stack([who.astype(float), 255 * ao, 0 * ao, 0 * ao], 1)); q.at = {'kind': q.at['kind']}; say('   the body', q.tris); return q
B = [body(5200, .13, .20, .40), body(560, .30, .55, .36), body(110, .5, .95, .33)]
film(data_file(__file__, 'mu_skin'), meshes={'cell': al, 'body': B[0], 'body1': B[1], 'body2': B[2]}, arrays={}, meta={'sar': SAR, 'win': WIN, 'round': ROUND, 'tris': al.tris, 'centre': centre, 'touch': touch, 'from': 'PDB 9C3C (CC0)'})
