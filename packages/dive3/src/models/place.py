# The two spools joined to the bare arc, by another hand than thread.mjs: prints their middles, axes and ends (nm from the
# focus). Needs numpy; uses nuc.py's fit.   python3 place.py <1KX5.pdb>
import math
import numpy as np
from nuc import mid, d
u = np.cross(d, [1, 0, 0]); u /= np.linalg.norm(u); w = np.cross(d, u); core = mid[9:-9]
A = np.c_[2 * core @ u, 2 * core @ w, np.ones(len(core))]; cx, cy, _ = np.linalg.lstsq(A, (core @ u) ** 2 + (core @ w) ** 2, rcond=None)[0]
X = (mid - (cx * u + cy * w + (mid.mean(0) @ d) * d)) / 10          # nm about the spool's middle
def bare(s): a = s * .34 / 60; return np.array([60 * math.sin(a), -60 * (1 - math.cos(a)), 0]), np.array([math.cos(a), -math.sin(a), 0])
def frame(t, n): n = n - (n @ t) * t; n = n / np.linalg.norm(n); return np.stack([t, n, np.cross(t, n)], 1)
for name, s, way, deg in (('right', 50, 1, -75), ('left', -120, -1, 45)):
    a = math.radians(deg); E, T = bare(s); t = X[5] - X[0]
    R = frame(T * way, np.array([0, -math.cos(a), math.sin(a)])) @ frame(t / np.linalg.norm(t), -X[0]).T; Y = (X - X[0]) @ R.T + E; e = Y[-1] - Y[-6]
    print('place', name, 'middle', np.round(E - R @ X[0], 2), 'axis', np.round(R @ d, 2), 'exit', np.round(Y[-1], 2), 'way', np.round(e / np.linalg.norm(e), 2))
