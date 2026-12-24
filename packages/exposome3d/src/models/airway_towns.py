# Where the specks of the airway's last picture settle: the brightest town lights on the side of the Earth that faces you as sets/europe.js begins (europe_edge 1), so that the one picture becomes the other.
# usage: python airway_towns.py <work folder of europe_maps.py, with g_nl.npy> <out.npz>     (then airway.py reads it)
import sys, numpy as np
from scipy.spatial import cKDTree
W, OUT = sys.argv[1:3]; rad = np.pi / 180; C0 = (float(sys.argv[3]), float(sys.argv[4])); SUB = float(sys.argv[5]); S = .34; N = 760
gl = np.load(W + '/g_nl.npy').astype(np.float32); gl = gl / (255 if gl.max() > 2 else 1); v = np.clip(gl[..., 0] * .6 + gl[..., 1] * .4 - (.035 + np.clip(gl[..., 2] - gl[..., 0], 0, 1)) - .03, 0, 1); L = np.clip(v * 1.15, 0, 1) ** 1.6
n = L.shape[0]; yy, xx = np.mgrid[0:n, 0:n]; dx, dy = (xx + .5) / n - .5, (yy + .5) / n - .5; m = np.hypot(dx, dy); r = .5 * m / np.maximum(.625 - m, 1e-3); ok = (m < .49) & (r < 1.995); px, py = dx / np.maximum(m, 1e-6) * r, -dy / np.maximum(m, 1e-6) * r
k = np.sqrt(np.clip(1 - r * r / 4, 0, 1)); G = np.stack([px * k, py * k, 1 - r * r / 2], -1)      # (the ball's own frame, as sets/europe.js: Europe's middle at +z)
norm = lambda a: a / np.linalg.norm(a)
def di(la, lo): la, lo = la * rad, lo * rad - C0[1] * rad; c, z = np.cos(la), np.sin(la); x = c * np.cos(lo); a = C0[0] * rad; return np.array([c * np.sin(lo), z * np.cos(a) - x * np.sin(a), z * np.sin(a) + x * np.cos(a)])
VIEW = (0, 10, 3.2, 0, .1, 0); AT = np.array([-.75, .62, -.35]); e, D = VIEW[1] * rad, VIEW[2]; seat = np.array([VIEW[3], VIEW[4] + D * np.sin(e), VIEW[5] + D * np.cos(e)]); way = norm(AT - seat); limb = norm(seat - way * (seat @ way)); side = np.cross(way, limb)
lon = C0[1] + 120 + (76 - 120) * S; S0 = di(SUB, lon); H = np.arccos(-np.tan(42 * rad) * np.tan(SUB * rad)) / rad; T = di(42, lon - H); T = norm(T - S0 * (T @ S0)); B = np.cross(S0, T); Q = np.stack([way, limb, side], 1) @ np.stack([S0, T, B], 0)
P = G @ Q.T; see = (P @ (seat / .9)) > 1.06; night = P @ way < -.06; w = np.where(ok & see & night, L, 0)
idx = np.argsort(-w.ravel())[:60000]; idx = idx[w.ravel()[idx] > .012]; pts = P.reshape(-1, 3)[idx]; val = w.ravel()[idx]; keep = np.ones(len(idx), bool); t = cKDTree(pts)      # (brightest first, none nearer than a hundredth to a brighter one)
for i in range(len(idx)):
    if keep[i]: j = np.array(t.query_ball_point(pts[i], .013)); keep[j[j > i]] = False
pts, val = pts[keep][:N], val[keep][:N]; print('towns', len(pts), 'of', keep.sum(), 'dimmest', val[-1].round(3)); np.savez(OUT, at=pts.astype(np.float32), light=val.astype(np.float32))
