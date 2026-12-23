"""The living globe's maps, step 3: the ground's mesh. Points spread evenly over the sphere, then, round after round, a new
point where a triangle strays most from the relief (H.npy), so the triangles go to the mountains and the sea keeps only the
globe's own curve. Writes ground.bin: Uint32 points, Uint32 triangles, then per point two Int16 (the direction, folded onto
an octahedron) and one Uint16 (the height, 0 to 0.06), then the triangles' Uint16 (Uint32 over 65,535 points).
usage: python3 bake_mesh.py <work folder> <out file> [triangles] [even points]"""
import sys, time
import numpy as np
from scipy.spatial import ConvexHull
from cube import look
OUT, FILE = sys.argv[1], sys.argv[2]; TRI = int(sys.argv[3]) if len(sys.argv) > 3 else 80000; EVEN = int(sys.argv[4]) if len(sys.argv) > 4 else 9000
T0 = time.time(); say = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
H = np.load(f'{OUT}/H.npy')
at = lambda v: look(H, v.astype('f4').reshape(1, -1, 3)).reshape(v.shape[:-1])
i = np.arange(EVEN) + .5; ph = np.pi * (1 + 5 ** .5) * i; y = 1 - 2 * i / EVEN; r = np.sqrt(1 - y * y)
P = np.stack([r * np.cos(ph), y, r * np.sin(ph)], -1)
n = 9; bary = np.array([[a, b, n - a - b] for a in range(n + 1) for b in range(n + 1 - a) if max(a, b, n - a - b) < n], 'f8') / n
def tris(P):
    t = ConvexHull(P).simplices; a, b, c = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]
    flip = np.einsum('ij,ij->i', np.cross(b - a, c - a), a + b + c) < 0; t[flip] = t[flip][:, [0, 2, 1]]; return t
while True:
    t = tris(P); hp = at(P); need = TRI // 2 + 2 - len(P)
    if need <= 0: break
    q = np.einsum('kb,tbx->tkx', bary, P[t]); hq = np.einsum('kb,tb->tk', bary, hp[t].astype('f8'))
    ln = np.linalg.norm(q, axis=-1); d = q / ln[..., None]
    e = np.abs(at(d) - hq - (ln - 1) * .3)
    k = e.argmax(1); em = e[np.arange(len(t)), k]; o = np.argsort(-em)[:min(need, max(400, len(P) // 5))]; o = o[em[o] > 1e-5]
    new = d[o, k[o]]; new = new[np.sort(np.unique(np.round(new, 7), axis=0, return_index=True)[1])]      # (a point on an edge comes from both its triangles)
    P = np.concatenate([P, new]); say(len(P), 'worst', em.max(), 'last taken', em[o[-1]], 'median', np.median(em))
# order: neighbours near each other in the file, for the graphics card's cache
key = np.zeros(len(P), 'i8'); g = ((P + 1) / 2 * 1023).astype('i8')
for b in range(10):
    for c in range(3): key |= ((g[:, c] >> b) & 1) << (3 * b + c)
o = np.argsort(key); inv = np.empty(len(P), 'i8'); inv[o] = np.arange(len(P)); P = P[o]; hp = hp[o]; t = inv[t]
m = t.argmin(1); t = np.stack([t[np.arange(len(t)), (m + k) % 3] for k in range(3)], -1); t = t[np.lexsort((t[:, 2], t[:, 1], t[:, 0]))]
s = np.abs(P).sum(1, keepdims=True); u = P / s; x, z = u[:, 0].copy(), u[:, 2].copy(); neg = u[:, 1] < 0; sg = lambda v: np.where(v >= 0, 1, -1)
u0 = np.where(neg, (1 - np.abs(z)) * sg(x), x); u1 = np.where(neg, (1 - np.abs(x)) * sg(z), z)
v = np.stack([np.round(u0 * 32767), np.round(u1 * 32767)], -1).astype('<i2'); hh = np.round(np.clip(hp / .06, 0, 1) * 65535).astype('<u2')
rec = np.concatenate([v.view('<u2'), hh[:, None]], 1)
with open(FILE, 'wb') as f:
    f.write(np.array([len(P), len(t)], '<u4').tobytes()); f.write(rec.tobytes()); f.write((b'\0\0' if len(P) % 2 else b'')); f.write(t.astype('<u4' if len(P) > 65535 else '<u2').tobytes())
say('points', len(P), 'triangles', len(t), 'bytes', __import__('os').path.getsize(FILE))
