"""The candle's smoke and the coffee's steam: warm air worked out as a flow (Boussinesq, 2 mm cells), and in it sheets of smoke as they are really drawn out: every point that leaves the wick is carried
along, and the points that left together stay one line; the lines one after another make the sheet (a streak surface). Nothing is painted: the thread that thins as it speeds up, its two bright edges,
the bend, the rolls are the flow's own (notes/table.md).
usage: TABLE_WORK=<folder> python table_smoke.py smoke|steam|look <which> ...      writes <folder>/<which>.npz: P (around, leaving time, age, 3) in cm from the wick / the coffee's middle; look: pictures"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba
from scipy import fft
from table_kit import WORK
H = .002; G = 9.81
@numba.njit(parallel=True, cache=True, fastmath=True)
def carry(F, U, V, W, dt, out, h):   # back along the flow, linear, then MacCormack's correction kept within bounds
    nx, ny, nz = F.shape; k = dt / h
    for i in numba.prange(nx):
        for j in range(ny):
            for l in range(nz):
                x = i - k * U[i, j, l]; y = j - k * V[i, j, l]; z = l - k * W[i, j, l]
                if y < 0: y = 0.
                if y > ny - 1.001: y = ny - 1.001
                a = int(np.floor(x)); b = int(y); c = int(np.floor(z)); u = x - a; v = y - b; w = z - c; a0 = a % nx; a1 = (a + 1) % nx; c0 = c % nz; c1 = (c + 1) % nz
                out[i, j, l] = ((F[a0, b, c0] * (1 - w) + F[a0, b, c1] * w) * (1 - v) + (F[a0, b + 1, c0] * (1 - w) + F[a0, b + 1, c1] * w) * v) * (1 - u) + ((F[a1, b, c0] * (1 - w) + F[a1, b, c1] * w) * (1 - v) + (F[a1, b + 1, c0] * (1 - w) + F[a1, b + 1, c1] * w) * v) * u
@numba.njit(parallel=True, cache=True, fastmath=True)
def mend(F, A, B, U, V, W, dt, out, h):
    nx, ny, nz = F.shape; k = dt / h
    for i in numba.prange(nx):
        for j in range(ny):
            for l in range(nz):
                x = i - k * U[i, j, l]; y = min(max(j - k * V[i, j, l], 0.), ny - 1.001); z = l - k * W[i, j, l]; a = int(np.floor(x)); b = int(y); c = int(np.floor(z)); lo = 1e9; hi = -1e9
                for p in (a % nx, (a + 1) % nx):
                    for q in (b, b + 1):
                        for r in (c % nz, (c + 1) % nz): f = F[p, q, r]; lo = min(lo, f); hi = max(hi, f)
                out[i, j, l] = min(max(A[i, j, l] + .5 * (F[i, j, l] - B[i, j, l]), lo), hi)
def advect(F, U, V, W, dt, t1, t2): carry(F, U, V, W, dt, t1, H); carry(t1, U, V, W, -dt, t2, H); o = np.empty_like(F); mend(F, t1, t2, U, V, W, dt, o, H); return o
@numba.njit(parallel=True, cache=True, fastmath=True)
def at(P, U, V, W, o, h):   # the flow at points (places in cells)
    nx, ny, nz = U.shape
    for n in numba.prange(len(P)):
        x, y, z = P[n, 0], min(max(P[n, 1], 0.), ny - 1.001), P[n, 2]; a = int(np.floor(x)); b = int(y); c = int(np.floor(z)); u = x - a; v = y - b; w = z - c
        for k in range(3): o[n, k] = 0
        for p in range(2):
            for q in range(2):
                for r in range(2): s = (u if p else 1 - u) * (v if q else 1 - v) * (w if r else 1 - w); i, j, l = (a + p) % nx, b + q, (c + r) % nz; o[n, 0] += s * U[i, j, l]; o[n, 1] += s * V[i, j, l]; o[n, 2] += s * W[i, j, l]
class Flow:
    def __init__(s, nx, ny, nz, nu=1.9e-5, kap=2.6e-5, seed=1):
        s.n = (nx, ny, nz); s.U, s.V, s.W, s.B = [np.zeros(s.n, np.float32) for _ in range(4)]; kx, ky, kz = np.meshgrid(fft.fftfreq(nx, H) * 2 * np.pi, fft.fftfreq(ny, H) * 2 * np.pi, fft.rfftfreq(nz, H) * 2 * np.pi, indexing='ij'); s.k = [a.astype(np.float32) for a in (kx, ky, kz)]; s.k2 = (kx ** 2 + ky ** 2 + kz ** 2).astype(np.float32); s.nu, s.kap = nu, kap; s.a, s.b = np.empty(s.n, np.float32), np.empty(s.n, np.float32)
        y = np.arange(ny); s.sponge = (1 - .10 * np.clip((y - (ny - 26)) / 22, 0, 1) - .10 * np.clip((5 - y) / 5, 0, 1)).astype(np.float32)[None, :, None]; s.r = np.random.default_rng(seed); s.t = 0.
    def step(s, dt, heat, push=None):
        U, V, W, B = s.U, s.V, s.W, s.B; q = [advect(F, U, V, W, dt, s.a, s.b) for F in (U, V, W, B)]; q[3] += dt * heat; q[1] += dt * q[3]
        if push: push(q, dt, s.t)
        q[3] *= s.sponge ** 2; f = [fft.rfftn(a * (s.sponge if i < 3 else 1), workers=2) for i, a in enumerate(q)]; e = np.exp(-s.nu * s.k2 * dt); div = sum(k * a for k, a in zip(s.k, f[:3])) / np.maximum(s.k2, 1e-9)
        for i in range(3): f[i] = (f[i] - s.k[i] * div) * e
        f[3] *= np.exp(-s.kap * s.k2 * dt); s.U, s.V, s.W, s.B = [fft.irfftn(a, s.n, workers=2).astype(np.float32) for a in f]; s.t += dt
class Lines:
    """The sheet's points: rows let go one after another, each a closed line of m points."""
    def __init__(s, m, every, life, out): s.m, s.every, s.life, s.P, s.born, s.rec, s.out, s.next, s.nrec = m, every, life, [], [], [], out, 0., 0.
def drive(name, flow, heat, push, row, dt, warm, T, every, out, age, h0):
    """warm: s before the first smoke. every: s between rows let go; out: s between the places written down; age: how long a point is followed."""
    m = len(row(0)); nr = int(round(T / every)); na = int(round(age / out)) + 1; R = np.full((nr, na, m, 3), np.nan, np.float32); P = np.zeros((nr, m, 3)); live = np.zeros(nr, bool); born = np.arange(nr) * every; t0 = time.time(); steps = int(round((warm + T + age) / dt)); v = np.empty((nr * m, 3)); v2 = np.empty((nr * m, 3))
    for n in range(steps):
        t = n * dt - warm; flow.step(dt, heat(t), push)
        if t < -dt / 2: continue
        k = [i for i in range(nr) if not live[i] and born[i] <= t + dt and born[i] > t - 9]
        L = np.where(live)[0]
        if len(L):
            Q = P[L].reshape(-1, 3); a = v[:len(Q)]; b = v2[:len(Q)]; c = Q / H + h0; at(c, flow.U, flow.V, flow.W, a, H); at(c + a * (dt / H), flow.U, flow.V, flow.W, b, H); Q2 = Q + .5 * dt * (a + b); P[L] = Q2.reshape(-1, m, 3)
        for i in k: live[i] = True; P[i] = R[i, 0] = row(born[i])
        for i in np.where(live)[0]:
            g = (t + dt - born[i]) / out; j = int(round(g))
            if abs(g - j) < dt / out / 2 + 1e-6 and 0 <= j < na: R[i, j] = P[i]
            if g > na: live[i] = False
        if n % 100 == 0: print(f'  {name} {t:.2f} s: fastest up {flow.V.max():.2f} m/s, {live.sum()} rows  [{time.time() - t0:.0f} s]', flush=True)
        if n % 200 == 0: np.savez(os.path.join(WORK, name + '.npz'), P=(R * 100).astype(np.float32), every=every, out=out)
    np.savez(os.path.join(WORK, name + '.npz'), P=(R * 100).astype(np.float32), every=every, out=out)
def smoke():
    nx, ny, nz = 60, 224, 60; F = Flow(nx, ny, nz, seed=3); X, Y, Z = np.meshgrid(np.arange(nx), np.arange(ny), np.arange(nz), indexing='ij'); h0 = np.array([nx / 2, 14, nz / 2]); src = np.exp(-(((X - h0[0]) ** 2 + (Z - h0[2]) ** 2) * H * H / .0030 ** 2 + ((Y - h0[1]) * H / .004) ** 2)).astype(np.float32); r = np.random.default_rng(5)
    # before: the flame's tall warm column; after: the glowing wick, cooling
    heat = lambda t: src * (240. if t < -.15 else 46. + 120. * np.exp(-(t + .15) / .5))
    modes = [(r.uniform(-1, 1, 3) * [55, 26, 55], r.uniform(0, 6.28), r.uniform(1.5, 5), r.normal(size=3)) for _ in range(7)]; XYZ = np.stack([X, Y, Z], -1) * H; wav = [((XYZ @ k).astype(np.float32), ph, w, a / np.linalg.norm(a)) for k, ph, w, a in modes]
    def push(q, dt, t):   # the still air of a room is never quite still; and the breath that put the flame out, from the left in front
        t = t - 1.2
        for a, ph, w, d in wav:
            c = np.sin(a + ph + w * t) * (.036 * dt)
            for i in range(3): q[i] += c * np.float32(d[i])
        if -.22 < t < -.05: g = np.exp(-(((X - h0[0]) * H + .01) ** 2 + ((Y - h0[1]) * H - .012) ** 2 + ((Z - h0[2]) * H) ** 2) / .016 ** 2).astype(np.float32) * dt; q[0] += 1.5 * g; q[2] -= .9 * g
    def row(t): a = np.arange(24) / 24 * 2 * np.pi; turn = .5 + .25 * np.sin(1.3 * t); x, z = .0030 * np.cos(a), .0012 * np.sin(a); return np.stack([x * np.cos(turn) - z * np.sin(turn), .0032 + 0 * a, x * np.sin(turn) + z * np.cos(turn)], 1)
    drive('smoke', F, heat, push, row, .00625, 1.2, 5.0, .05, .05, 2.1, h0)
def steam():
    nx, ny, nz = 72, 150, 72; F = Flow(nx, ny, nz, seed=9); X, Y, Z = np.meshgrid(np.arange(nx), np.arange(ny), np.arange(nz), indexing='ij'); h0 = np.array([nx / 2, 8, nz / 2]); rr = np.hypot(X - h0[0], Z - h0[2]) * H; r = np.random.default_rng(6); src = (np.clip((.040 - rr) / .006, 0, 1) * np.exp(-((Y - h0[1]) * H / .003) ** 2)).astype(np.float32)
    modes = [(r.uniform(-1, 1, 3) * [60, 30, 60], r.uniform(0, 6.28), r.uniform(.6, 2.2), r.normal(size=3)) for _ in range(7)]; XYZ = np.stack([X, Y, Z], -1) * H; wav = [((XYZ @ k).astype(np.float32), ph, w, a / np.linalg.norm(a)) for k, ph, w, a in modes]; wall = ((rr > .042) & (rr < .052) & (Y * H < h0[1] * H + .016)); 
    def push(q, dt, t):
        for a, ph, w, d in wav:
            c = np.sin(a + ph + w * t) * (.030 * dt)
            for i in range(3): q[i] += c * np.float32(d[i])
        for i in range(3): q[i][wall] = 0
    def row(t): a = np.arange(20) / 20 * 2 * np.pi; b = .4 * np.sin(.9 * t); x, z = .0235 * np.cos(a) + .004 * np.sin(t * .7), .0085 * np.sin(a) + .005 * np.sin(t * .53 + 1); return np.stack([x * np.cos(b) - z * np.sin(b), .0015 + 0 * a, x * np.sin(b) + z * np.cos(b)], 1)
    drive('steam', F, lambda t: src * 1.35, push, row, .006, 4., 7.2, .06, .09, 3.24, h0)
def look(name, out, times, slow=1.):   # a quick picture of the sheet, thin where it is drawn out, bright where it is seen edge on
    from PIL import Image
    d = np.load(os.path.join(WORK, name + '.npz')); P = d['P']; ev, ou = float(d['every']), float(d['out']); nr, na, m, _ = P.shape; pics = []
    for t in times:
        rows = []
        for i in range(nr):
            g = (t - i * ev) / ou
            if 0 <= g < na - 1: j = int(g); p = P[i, j] * (1 - g + j) + P[i, j + 1] * (g - j); rows.append(p)
        S = np.array(rows); W_, H_ = 420, 900; img = np.zeros((H_, W_), np.float32)
        if len(S) > 3:
            from scipy.ndimage import zoom
            S = np.concatenate([S, S[:, :1]], 1); S = np.nan_to_num(np.stack([zoom(S[..., k], (6, 6), order=1) for k in range(3)], -1)); q = np.cross(S[1:, :-1] - S[:-1, :-1], S[:-1, 1:] - S[:-1, :-1]); x = (S[:-1, :-1, 0] / 14 + .5) * W_; y = H_ - (S[:-1, :-1, 1] / 32 + .02) * H_; x, y = x.astype(int), y.astype(int); ok = (x >= 0) & (x < W_) & (y >= 0) & (y < H_); np.add.at(img, (y[ok], x[ok]), 1.)
        pics.append(img)
    I = np.concatenate(pics, 1); I = 1 - np.exp(-I * .10); Image.fromarray((255 * np.sqrt(I)).astype(np.uint8)).save(out)
if __name__ == '__main__':
    if sys.argv[1] == 'look': look(sys.argv[2], sys.argv[3], [float(x) for x in sys.argv[4].split(',')])
    else: dict(smoke=smoke, steam=steam)[sys.argv[1]]()
