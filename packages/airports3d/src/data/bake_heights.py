"""The living globe's maps, step 5: heights for the program. relief.bin: 1024 x 512 bytes, north first from 180 W, the highest
ground of each cell (0 water, 255 = 0.06 of the radius); ports.bin: one Uint16 an airport (65535 = 0.06), the ground.bin mesh's
own height under it, so a marker stands on the drawn ground. usage: python3 bake_heights.py <work folder> <maps folder> <airports.json>"""
import sys, json
import numpy as np
from scipy.spatial import cKDTree
OUT, TO, PORTS = sys.argv[1:4]
H = np.load(f'{OUT}/H.npy'); w = np.load(f'{OUT}/water.npy')
c = H.reshape(512, 8, 1024, 8).max((1, 3)); land = (w.reshape(512, 8, 1024, 8) < .5).mean((1, 3)) > .08
np.where(land, np.clip(np.ceil(c / .06 * 255), 1, 255), 0).astype('u1').tofile(f'{TO}/relief.bin')
b = open(f'{TO}/ground.bin', 'rb').read(); n, m = np.frombuffer(b, '<u4', 2)
r = np.frombuffer(b, '<u2', n * 3, 8).reshape(-1, 3); a = r[:, :2].view('<i2') / 32767; h = r[:, 2] / 65535 * .06
x, z = a[:, 0].copy(), a[:, 1].copy(); y = 1 - abs(x) - abs(z); s = lambda v: np.where(v < 0, -1, 1); q = y < 0
x[q], z[q] = ((1 - abs(z)) * s(x))[q], ((1 - abs(x)) * s(z))[q]
P = np.stack([x, y, z], -1); P /= np.linalg.norm(P, axis=1, keepdims=True)
t = np.frombuffer(b, '<u2', m * 3, 8 + n * 6 + (2 if n % 2 else 0)).reshape(-1, 3); A, B, C = (P[t[:, k]] * (1 + h[t[:, k]])[:, None] for k in range(3))
ll = np.radians(np.array(json.load(open(PORTS)))); D = np.stack([np.cos(ll[:, 0]) * np.cos(ll[:, 1]), np.sin(ll[:, 0]), -np.cos(ll[:, 0]) * np.sin(ll[:, 1])], -1)
mid = P[t].mean(1); _, near = cKDTree(mid / np.linalg.norm(mid, axis=1, keepdims=True)).query(D, k=60)
g = np.zeros(len(D)); miss = 0
def under(d, k):
    e1, e2 = B[k] - A[k], C[k] - A[k]; pv = np.cross(d, e2); det = np.einsum('ij,ij->i', e1, pv); u = np.einsum('ij,ij->i', -A[k], pv) / det
    qv = np.cross(-A[k], e1); v = qv @ d / det; tt = np.einsum('ij,ij->i', e2, qv) / det; ok = (u > -1e-6) & (v > -1e-6) & (u + v < 1 + 1e-6) & (tt > 0)
    return tt[ok].max() - 1 if ok.any() else None
for i, d in enumerate(D):
    r = under(d, near[i])
    if r is None: r = under(d, np.arange(m))      # (a wide triangle of the sea beside many small ones)
    if r is None: miss += 1
    else: g[i] = r
np.clip(np.round(g / .06 * 65535), 0, 65535).astype('<u2').tofile(f'{TO}/ports.bin'); print('airports', len(D), 'highest', g.max(), 'missed', miss)
