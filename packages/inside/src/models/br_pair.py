"""The one thorn the way goes to and the ending on it, as two bodies (the way down the brain: src/notes/br_cell.md). Seen along the way's view their outlines are, to the point, the ones the slice shows where the knife
goes through them (br_sect.py: thorn, ending), and the knife goes through their middle: so when the cut takes their front halves away, the drawing lies there in their place, and nothing has moved.
Each is blown up out of its outline: as deep at every place as the widest ball that finds room there. The axon the ending is a swelling of winds along the face of the cut. Ours. Run by br_gold.py, which packs it."""
import numpy as np
from scipy import ndimage as nd
from skimage import measure
import br_sect as S
F = np.float32
def lift(X, Y, h): """a place of the drawing, h before the face of the cut -> micrometres of the block"""; h = h + S.dip(np.asarray(X, F), np.asarray(Y, F)); return S.THORN + np.stack([X, Y + h * S.s12, h * S.c12], -1)
def room(D, q):
    """at each place within: the radius of the widest ball that lies within and covers it (q: micrometres a point), softened"""
    o = np.zeros_like(D); i, j = np.where(D > 0); k = np.argsort(D[i, j]); i, j = i[k], j[k]
    for a, b in zip(i, j):
        r = D[a, b]; n = int(r) + 1; a0, b0 = max(a - n, 0), max(b - n, 0); w = o[a0:a + n + 1, b0:b + n + 1]; y, x = np.ogrid[a0 - a:a0 - a + w.shape[0], b0 - b:b0 - b + w.shape[1]]; w[x * x + y * y <= r * r] = r   # (from the small to the large)
    m = (o > 0).astype(F); g = lambda a: nd.gaussian_filter(a, .05 / q); near = nd.distance_transform_edt(m == 0, return_indices=True)[1]; o = o[tuple(near)]; return np.maximum(g(o), .5) * q
def body(f, box, q, foot=None):
    x0, x1, y0, y1, h1 = box; x = np.arange(x0, x1, q).astype(F); y = np.arange(y1, y0, -q).astype(F); X, Y = np.meshgrid(x, y); d = f(X, Y); d = np.where(d > 1, 1, d).astype(F); D = nd.distance_transform_edt(d < 0).astype(F); R = room(D, q); h = np.arange(-h1, h1 + q, q).astype(F)
    a = np.hypot(h[None, None], np.maximum(d + R, 0)[..., None]) - R[..., None]; v, t, _, _ = measure.marching_cubes(nd.gaussian_filter(a, .6), 0.); px, py, z = x0 + v[:, 1] * q, y1 - v[:, 0] * q, v[:, 2] * q - h1
    if foot: z = z * S.S_(*foot, py) - .02 * S.S_(foot[1], foot[0], py)   # (its foot goes down into the branch, whose cut face lies there)
    return np.stack([px, py, z], 1).astype(F), t
def pair(simplify, Mesh, tidy, few=(3400, 5600)):
    """-> the two as meshes (micrometres of the block)"""
    out = []   # (fewer corners: along the axon wide apart, round it close, or it would lose its girth: so the axon is told to that step at a sixth of its length)
    for f, box, n, foot in ((S.thorn, (-.62, .62, -1.62, .10, .42), few[0], (-1.52, -1.12)), (S.ending, (-7.15, 7.45, -.12, 1.42, .60), few[1], None)):
        v, t = body(f, box, .0125 if foot else .020, foot); m = Mesh(lift(*v.T), t.astype(np.int64)); p = m.pos[m.idx]; vol = float(np.einsum('ij,ij->', p[:, 0] - m.pos.mean(0), np.cross(p[:, 1] - m.pos.mean(0), p[:, 2] - m.pos.mean(0)))); m.idx = m.idx if vol > 0 else m.idx[:, [0, 2, 1]]
        def nor(m): p = m.pos[m.idx]; g = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); o = np.zeros_like(m.pos); [np.add.at(o, m.idx[:, c], g) for c in range(3)]; return (o / np.maximum(np.linalg.norm(o, axis=1), 1e-12)[:, None]).astype(F)
        m.nrm = nor(m); x = m.pos[:, 0] - S.THORN[0]; far = np.maximum(np.abs(x) - .7, 0); m.pos[:, 0] -= np.sign(x) * far * .84; m = simplify(tidy(m), n); x = m.pos[:, 0] - S.THORN[0]; m.pos[:, 0] += np.sign(x) * np.maximum(np.abs(x) - .7, 0) * (1 / .16 - 1); m.nrm = nor(m); out.append(m); print('the pair:', 'thorn' if foot else 'ending', m.tris, 'triangles', m.pos.min(0).round(2), m.pos.max(0).round(2), flush=True)
    return out
