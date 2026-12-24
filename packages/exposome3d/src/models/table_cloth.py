"""The linen cloth of the breakfast table: laid down with a little too much of it on the top, it falls over the front edge and the left end and settles (notes/table.md). A small solver of its own:
threads that do not stretch, a cloth that shears easily and bends softly, the table a rounded slab that holds it by friction, and the plates' weight on it.
usage: TABLE_WORK=<folder> python table_cloth.py [seconds]      writes <folder>/cloth.npy: (n, m, 3), s from left to right, t from the back to the front edge"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba
from table_kit import *
SEC = float(sys.argv[1]) if len(sys.argv) > 1 else 3.
NX, NZ = 201, 153; H = .008; TURN = np.radians(-5.); C0 = np.array([-.515, .222])    # threads every .008 (3 mm); how it is turned; its middle
@numba.njit(cache=True, fastmath=True)
def slab(x, y, z):   # the table: how deep a point is in it, and the way out
    rad = .013; cx = min(max(x, -1.08 + rad), 1.12 - rad); cz = min(max(z, -.5 + rad), .5 - rad); cy = min(max(y, -1.5), -.36 - rad); dx, dy, dz = x - cx, y - cy, z - cz; l = np.sqrt(dx * dx + dy * dy + dz * dz)
    if l > 1e-9: return l - rad, dx / l, dy / l, dz / l
    a, b, c = -.36 - y, 1.12 - abs(x - .02) + .02 - .04, .5 - abs(z)
    if a < c: return -a, 0., 1., 0.
    return -c, 0., 0., 1. if z > 0 else -1.
@numba.njit(cache=True, fastmath=True)
def pull(P, W, i, j, L, k):
    dx = P[i, 0] - P[j, 0]; dy = P[i, 1] - P[j, 1]; dz = P[i, 2] - P[j, 2]; l = np.sqrt(dx * dx + dy * dy + dz * dz); w = W[i] + W[j]
    if l < 1e-9 or w == 0: return
    c = k * (l - L) / l / w; a = W[i] * c; b = W[j] * c; P[i, 0] -= a * dx; P[i, 1] -= a * dy; P[i, 2] -= a * dz; P[j, 0] += b * dx; P[j, 1] += b * dy; P[j, 2] += b * dz
@numba.njit(cache=True, fastmath=True)
def run(P, V, W, load, nx, nz, H, steps, dt, its, mu, wall):
    n = len(P); Q = P.copy()
    for st in range(steps):
        damp = .994 if st < steps * .6 else .97
        for i in range(n):
            if W[i] == 0: Q[i] = P[i]; continue
            V[i, 1] -= 24.5 * dt * (1 + load[i]); V[i] *= damp; Q[i] = P[i]; P[i] += V[i] * dt
        for it in range(its):
            for a in range(nx):
                for b in range(nz):
                    i = a * nz + b
                    if a + 1 < nx: pull(P, W, i, i + nz, H, 1.)
                    if b + 1 < nz: pull(P, W, i, i + 1, H, 1.)
                    if a + 1 < nx and b + 1 < nz: pull(P, W, i, i + nz + 1, H * 1.41421356, .22); pull(P, W, i + 1, i + nz, H * 1.41421356, .22)
                    if it % 2 == 0:
                        if a + 2 < nx: pull(P, W, i, i + 2 * nz, 2 * H, .16)
                        if b + 2 < nz: pull(P, W, i, i + 2, 2 * H, .16)
                        if a + 6 < nx: pull(P, W, i, i + 6 * nz, 6 * H, .075)
                        if b + 6 < nz: pull(P, W, i, i + 6, 6 * H, .075)
                        if a + 14 < nx: pull(P, W, i, i + 14 * nz, 14 * H, .022)
                        if b + 14 < nz: pull(P, W, i, i + 14, 14 * H, .022)
            for i in range(n):
                d, x, y, z = slab(P[i, 0], P[i, 1], P[i, 2]); d -= .0035
                if d < 0 and W[i] > 0:
                    P[i, 0] -= d * x; P[i, 1] -= d * y; P[i, 2] -= d * z; tx = P[i, 0] - Q[i, 0]; ty = P[i, 1] - Q[i, 1]; tz = P[i, 2] - Q[i, 2]; k = tx * x + ty * y + tz * z; tx -= k * x; ty -= k * y; tz -= k * z; l = np.sqrt(tx * tx + ty * ty + tz * tz); m = mu * (-d + .00004 * (1 + 8 * load[i])); f = 1. if l <= m else m / l
                    P[i, 0] -= f * tx; P[i, 1] -= f * ty; P[i, 2] -= f * tz
                d = (P[i, 0] - wall[0]) * wall[3] + (P[i, 1] - wall[1]) * wall[4] + (P[i, 2] - wall[2]) * wall[5] - .02
                if d < 0: P[i, 0] -= d * wall[3]; P[i, 2] -= d * wall[5]
        # (cloth against cloth, roughly: a grid of cells, points of far-off threads kept apart)
        if st % 3 == 0:
            c = .010; m = 1 << 17; head = np.full(m, -1, np.int64); nxt = np.empty(n, np.int64)
            for i in range(n): h = (int(np.floor(P[i, 0] / c)) * 73856093 ^ int(np.floor(P[i, 1] / c)) * 19349663 ^ int(np.floor(P[i, 2] / c)) * 83492791) & (m - 1); nxt[i] = head[h]; head[h] = i
            for i in range(n):
                if P[i, 1] > -.375: continue
                gx, gy, gz = int(np.floor(P[i, 0] / c)), int(np.floor(P[i, 1] / c)), int(np.floor(P[i, 2] / c))
                for u in range(-1, 2):
                    for v in range(-1, 2):
                        for w in range(-1, 2):
                            j = head[((gx + u) * 73856093 ^ (gy + v) * 19349663 ^ (gz + w) * 83492791) & (m - 1)]
                            while j >= 0:
                                if j > i and (abs(i // nz - j // nz) > 2 or abs(i % nz - j % nz) > 2):
                                    dx = P[i, 0] - P[j, 0]; dy = P[i, 1] - P[j, 1]; dz = P[i, 2] - P[j, 2]; l = np.sqrt(dx * dx + dy * dy + dz * dz)
                                    if 1e-9 < l < .0085: e = .5 * (.0085 - l) / l; P[i, 0] += e * dx; P[i, 1] += e * dy; P[i, 2] += e * dz; P[j, 0] -= e * dx; P[j, 1] -= e * dy; P[j, 2] -= e * dz
                                j = nxt[j]
        for i in range(n): V[i] = (P[i] - Q[i]) / dt
    return P
if __name__ == '__main__':
    r = np.random.default_rng(4); a, b = np.meshgrid(np.arange(NX), np.arange(NZ), indexing='ij'); x, z = (a - (NX - 1) / 2) * H, (b - (NZ - 1) / 2) * H; c, d = np.cos(TURN), np.sin(TURN); s = .990; X, Z = C0[0] + s * (x * c - z * d), C0[1] + s * (x * d + z * c)
    h = 0
    for k in range(8): q, f, ph = r.uniform(0, np.pi), r.uniform(4, 13), r.uniform(0, 6.28); h = h + r.uniform(.3, 1) / f * np.sin(f * (X * np.cos(q) + Z * np.sin(q)) + ph)
    P = np.stack([X, T + .008 + .28 * (h - h.min()), Z], -1).reshape(-1, 3); load = np.zeros(len(P))
    for at, rr in ((PLATE, .115), (DISH, .11), (GLASS, .07)): load[np.hypot(P[:, 0] - at[0], P[:, 2] - at[2]) < rr] = 6
    w0 = PW + WALL * NW; t0 = time.time(); V = np.zeros_like(P); W = np.ones(len(P)); dt = 1 / 240; per = .5
    for k in range(int(SEC / per)):
        Q = P.copy(); P = run(P, V, W, load, NX, NZ, H, int(per / dt), dt, 14, .62, np.r_[w0, NW]); print(f'{(k + 1) * per:.1f} s: lowest {P[:, 1].min():.3f}, moved most {np.abs(P - Q).max():.4f}, on the top on average {np.abs(P - Q)[P[:, 1] > T - .01].mean():.5f}  [{time.time() - t0:.0f} s]', flush=True)
    os.makedirs(WORK, exist_ok=True); np.save(os.path.join(WORK, 'cloth.npy'), P.reshape(NX, NZ, 3).astype(np.float32))
