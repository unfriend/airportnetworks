# What the two wear, hung on them as cloth: a loose top without sleeves and shorts, cut a hand wider than the body, put on them while they stand with their arms a little out (as the sculptor made them), and then carried with
# them into the way they stand: the arms come down, the weight goes onto one leg, and the cloth falls into its folds by itself (Blender's cloth, shell_bpy.py). Offline only; kept in SHELL_TMP.
# The cloth is the figure's own mesh, moved: so every opening, sheet and paper place stays as it is.
import os, hashlib, subprocess, numpy as np, shell_body as B
from shell_body import nz, sm
from scipy.spatial import cKDTree
tri = lambda f: np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])


def even(v, f, n, x, lam=.6):
    L = B.laplace(f, len(v))
    for _ in range(n): x = x - lam * (L @ x)
    return x
def straight(x, z, y, ys, inside, c):   # how wide a tube is that falls plumb over whatever stands out furthest at each side of the body: for each direction round the axis c(y) the greatest reach of the points inside
    a = np.arctan2(x - c[0](y), z - c[1](y)); r = np.hypot(x - c[0](y), z - c[1](y)); K = 96; w = ((a[inside] / (2 * np.pi) + .5) * K).astype(int) % K; m = np.zeros(K); np.maximum.at(m, w, r[inside]); hole = m == 0
    if hole.any(): i = np.where(~hole)[0]; m[hole] = np.interp(np.where(hole)[0], i, m[i], period=K)
    g = np.exp(-(np.minimum(np.arange(K), K - np.arange(K)) / 2.2) ** 2); m = np.real(np.fft.ifft(np.fft.fft(m) * np.fft.fft(g / g.sum()))); return a, r, np.interp((a / (2 * np.pi) + .5) * K - .5, np.arange(K), m, period=K)
def laid(p, P, F, X):   # places on a pattern carried to where its cloth lies: both divided twice, each place in its nearest triangle
    import shell_fine as Q
    q = Q.Quads(P, F, P[:, :2], F)
    for _ in range(2): q = q.finer(); X = q.S(X)
    T = tri(q.f); c = q.v[T].mean(1); best = np.full(len(p), 9.); o = np.zeros((len(p), 3)); i = cKDTree(c).query(p, k=10)[1]
    for j in range(10):
        t = T[i[:, j]]; a, b, d = q.v[t[:, 0]], q.v[t[:, 1]], q.v[t[:, 2]]; e0, e1, r = b - a, d - a, p - a; A, B_, C, D, E = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1), (r * e0).sum(1), (r * e1).sum(1); m = np.maximum(A * C - B_ * B_, 1e-18); u, v = np.clip((C * D - B_ * E) / m, 0, 1), np.clip((A * E - B_ * D) / m, 0, 1); s = np.maximum(u + v, 1); u, v = u / s, v / s; l = np.linalg.norm(a + e0 * u[:, None] + e1 * v[:, None] - p, axis=1); k = l < best; best[k] = l[k]; o[k] = (X[t[:, 0]] * (1 - u - v)[:, None] + X[t[:, 1]] * u[:, None] + X[t[:, 2]] * v[:, None])[k]
    return o
def spread(L, id_, M, n, rounds):   # a piece's moves, known where it is, carried on a little beyond its edges
    from scipy.sparse import identity
    o = np.zeros((n, 3)); kn = np.zeros(n); o[id_] = M; kn[id_] = 1; P = identity(n) - L
    for _ in range(rounds): a, u = P @ (o * kn[:, None]), P @ kn; new = (kn == 0) & (u > 0); o[new] = a[new] / u[new][:, None]; kn[new] = 1
    return o
def bridged(v, f, arm, fork, hip):   # the body the shorts fall on, its seat closed: washed linen goes from one buttock to the other in one sweep, and what fell into the cleft looked painted on. Level by level the back's outline is bridged between its two heights; under the fork the legs part again
    from scipy.ndimage import gaussian_filter as g; st = .004; X, Y = np.arange(-.20, .2001, st), np.arange(fork - .06, hip + .15, st); b = (arm < .3) & (v[:, 1] > Y[0] - .02) & (v[:, 1] < Y[-1] + .02); xm = (v[b, 0].min() + v[b, 0].max()) / 2; F = f[b[f].all(1)]; t = np.linspace(0, 1, 7); s, t = [q.ravel() for q in np.meshgrid(t, t)]; W = np.stack([(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t], 1); P = np.einsum('kc,ncd->nkd', W, v[F]).reshape(-1, 3)
    at = lambda q: ((q[:, 1] - Y[0]) / st, (q[:, 0] - xm - X[0]) / st); i, j = [np.round(z).astype(int) for z in at(P)]; ok = (i >= 0) & (i < len(Y)) & (j >= 0) & (j < len(X)); Z = np.full((len(Y), len(X)), 9.); np.minimum.at(Z, (i[ok], j[ok]), P[ok, 2]); up = np.zeros_like(Z)
    for r in range(len(Y)):
        k = np.where((Z[r] < 0) & (abs(X) < .13))[0]
        if len(k) < 20: continue
        z = np.interp(np.arange(len(X)), k, Z[r, k]); a, c = [q[np.argmin(z[q])] for q in (np.where((X > -.13) & (X < -.015))[0], np.where((X < .13) & (X > .015))[0])]; q = np.arange(a, c + 1); up[r, q] = np.minimum(np.interp(q, [a, c], [z[a], z[c]]) + .004 * np.sin(np.pi * (q - a) / max(c - a, 1)) - z[q], 0)
    up = np.maximum(g(up, 2.0), -.045) * sm(fork - .040, fork + .020, Y)[:, None] * sm(hip + .145, hip + .09, Y)[:, None]; o = v.copy(); i, j = [np.round(z).astype(int) for z in at(v)]; n = np.where(b & (i >= 0) & (i < len(Y)) & (j >= 0) & (j < len(X)))[0]; i, j = i[n], j[n]; o[n, 2] += up[i, j] * (1 - sm(.010, .040, v[n, 2] - Z[i, j])); print('  the seat bridged by mm at most', round(-1e3 * float(up.min()), 1), flush=True); return o
FEEL = dict(size=.0085, steps=60, rest=70, quality=8, hits=3, mass=.25, weigh=1., grav=22., tension=18., shear=6., bend=5., damp=8., air=.6, friction=2., own=2.)   # (a heavy washed linen; frames to take the pose, frames to come to rest)
def worn(k, q, edges, cut, hard):
    """q: the figure half as fine as sculpted (shell_form.deep: half), v as it stands, rest as it is dressed: with its own trunk, but upright and with its limbs a little out; edges(v, n, arm): how far inside top, shorts, over the top's lower edge a place lies; cut: the garments' numbers
    (shell.py, CLOTH); hard: the body the cloth meets (points as it stands and as it was dressed, squares, how much arm). Back, twelve numbers a point of q: how far top and shorts lie from the skin there, and how far they slid along it to come there (known a little beyond their edges too)."""
    v, f = q.v, q.f; arm, legs = q.W[:, 0], q.W[:, 3]; a = q.rest.copy(); n = B.normals(v, tri(f)); top, leg, wa = edges(v, n, arm); na = B.normals(a, tri(f)); Na = nz(even(a, f, 30, na)); par = {**FEEL, **cut.get('feel', {})}
    key = hashlib.sha1(b''.join([np.round(v, 5).tobytes(), np.round(a, 5).tobytes(), repr(sorted(cut.items())).encode(), repr(par).encode(), open(__file__, 'rb').read(), open(os.path.join(B.HERE, 'shell_bpy.py'), 'rb').read()])).hexdigest()[:12]; at = os.path.join(os.environ.get('SHELL_TMP', '.'), f'cloth-{k}-{key}'); L = B.laplace(f, len(v))
    if not os.path.exists(at + '.npz'):
        ys = np.arange(v[:, 1].min(), v[:, 1].max(), .01); tr = arm < .3; mid = lambda i: (lambda c: (lambda y: np.interp(y, ys, c)))(np.array([a[m][:, i].mean() if (m := tr & (abs(a[:, 1] - y) < .012)).sum() > 6 else 0 for y in ys])); cx, cz = mid(0), mid(2); up = v[:, 1]; X = {}
        # the shorts: held round the waist; each leg a straight tube wider than the thigh; the fork lower than the body's
        ks = (leg > -.004) & (up < cut['belt'] + .012) & (arm < .5); S = a.copy(); ease = cut['wide'] * sm(cut['belt'] + .0, cut['belt'] - .10, up)
        for s in (1, -1):
            m = legs * s > .5; c = [None, None]; yl = a[m][:, 1]
            hip_, kn_ = (a[m & (abs(up - h) < .02)].mean(0) for h in (cut['hip'][1] - .10, cut['hip'][1] - .10 - cut['drop'])); ax = nz(kn_ - hip_); c = [lambda y, i=i: hip_[i] + (y - hip_[1]) * ax[i] / ax[1] for i in (0, 2)]; b = ks & (legs * s > .0); an, r, R = straight(a[:, 0], a[:, 2], a[:, 1], ys, b & (up < cut['hip'][1] - .03) & (legs * s > .3), c)
            t = sm(cut['hip'][1] + .06, cut['hip'][1] - .10, up) * sm(.15, .6, legs * s) * b; want = np.maximum(r + .006, R + ease); d = np.stack([np.sin(an), 0 * an, np.cos(an)], 1); S = S + d * (np.maximum(want - r, 0) * t)[:, None]
        t = 1 - np.clip(np.linalg.norm(S - a, axis=1) / .012, 0, 1); S = S + Na * ((.0045 + .7 * ease) * t)[:, None]; F0 = np.array([0, a[ks & (abs(legs) < .25) & (up < cut['hip'][1] + .02)][:, 1].min(), a[ks & (abs(legs) < .25) & (up < cut['hip'][1] - .02)][:, 2].mean()]); r = np.linalg.norm((a - F0) * [.9, .8, .6], axis=1); S[:, 1] -= cut['fork'] * np.exp(-(r / .06) ** 2); S = np.where(ks[:, None], even(S, f, 14, S), S); X['s'] = S
        # the top: from the shoulders over the breast, then plumb
        kt = (top > -.004) & (wa > -.012) & (arm < .6); low = kt & (up < cut['pit'] - .02); an, r, R = straight(a[:, 0], a[:, 2], a[:, 1], ys, low, (cx, cz)); R = r + (np.maximum(R * cut['full'], r) - r) * cut['plumb'] + .006; e = sm(cut['pit'] + .02, cut['pit'] - .09, up); d = np.stack([np.sin(an), 0 * an, np.cos(an)], 1); T = a + Na * .0045 + d * (np.maximum(R - r - .0045, .004) * e)[:, None]; rs = np.hypot(S[:, 0] - cx(up), S[:, 2] - cz(up)); rt = np.hypot(T[:, 0] - cx(up), T[:, 2] - cz(up)); T = T + d * (np.maximum(rs + .006 - rt, 0) * (ks & (up < cut['belt'] + .02)))[:, None]; T = np.where(kt[:, None], even(T, f, 10, T), T); X['t'] = T
        P, F_, I, pin, goal = [], [], [], [], []; c = 0
        for nm, kp in (('s', ks), ('t', kt)):
            fk = f[kp[f].all(1)]; i, j = np.unique(fk, return_inverse=True); P.append(X[nm][i]); F_.append(j.reshape(-1, 4) + c); I.append(i); c += len(i)
            if nm == 's': pin.append(sm(cut['belt'] - .022, cut['belt'] - .004, up[i])); goal.append(v[i] + n[i] * .0045)
            else: pin.append(cut['hold'] * np.maximum(sm(.012, .002, top[i]), sm(cut['shoulder'] - .012, cut['shoulder'] + .004, up[i]) * .6)); goal.append(v[i] + n[i] * .0045)
        hv, ha, hf, harm = hard; hy = hv[:, 1]; fb = hf[(hy[hf].min(1) > cut['hip'][1] - .50) & (hy[hf].max(1) < cut['shoulder'] + .13) & (harm[hf].max(1) < .55)]; i, j = np.unique(fb, return_inverse=True); np.savez(at + '_in.npz', part=np.repeat([0, 1], [len(z) for z in P]), P=np.concatenate(P), F=np.concatenate(F_), pin=np.concatenate(pin), goal=np.concatenate(goal), b0=bridged(ha[i], j.reshape(-1, 4), harm[i], F0[1], cut['hip'][1]), b1=bridged(hv[i], j.reshape(-1, 4), harm[i], F0[1], cut['hip'][1]), bf=j.reshape(-1, 4), **{'p_' + z: w for z, w in par.items()})
        print(k, 'cloth:', len(P[0]), 'and', len(P[1]), 'points', flush=True); out = subprocess.run([os.environ['INSIDE_BPY'], os.path.join(B.HERE, 'shell_bpy.py'), 'cloth', at + '_in.npz', at + '_out.npz'], capture_output=True, text=True); print('\\n'.join(z for z in (out.stdout + out.stderr).split('\\n') if 'cloth' in z or 'rror' in z)[-700:]); O = np.load(at + '_out.npz'); m = O['part']; xs, xt = (laid(P[z], O['P'], O['F'][m[O['F'][:, 0]] == z], O['x']) for z in (0, 1))
        D, M = [], []; ns = nz(even(v, f, 12, n)); FI = [f[kp[f].all(1)] for kp in (ks, kt)]
        for i, x, fi, g_ in ((I[1], xt, FI[1], (top, wa)), (I[0], xs, FI[0], (leg,))):   # cloth slides along the skin as it falls. So each place of the skin takes the cloth that came to lie over it, not what was cut from it, and the edges move with the cloth
            j = np.zeros(len(v), int); j[i] = np.arange(len(i)); u = v[i]; s = x - u; s = s - ns[i] * (s * ns[i]).sum(1, keepdims=True); s = spread(L, i, s, len(v), 60)
            for _ in range(20): s = s - .6 * (L @ s)
            T = cKDTree(v); m = v - s
            for _ in range(5): q_, w_ = T.query(m, k=4); w_, q_ = q_, w_; wt = 1 / (w_ + 1e-4); m = v - (s[q_] * wt[..., None]).sum(1) / wt.sum(1, keepdims=True)
            on = cKDTree(u).query(m)[0] < .012; y = np.zeros_like(v); y[on] = laid(m[on], u, j[fi], x) - v[on]; D.append(spread(L, np.where(on)[0], y[on], len(v), 6)); M.append(v - m); print(k, 'slid by mm at its edges:', *[np.round(1e3 * np.quantile(np.linalg.norm(s[i][abs(e[i]) < .008], axis=1), [.05, .5, .95]), 1).tolist() for e in g_], '; stands off', np.round(1e3 * np.quantile((y[on] * ns[on]).sum(1), [.02, .1, .5, .9, 1]), 1).tolist(), flush=True)
        np.savez(at + '.npz', D=np.concatenate(D + M, 1).astype(np.float32), pat=O['P'], goal=O['x'], F=O['F'])
    return np.load(at + '.npz')['D'].astype(float), at + '.npz'
def moved(d, top, leg, wa, arm):   # the two garments' moves put together at any places: each ends in a step that lies well behind its hem, so that the hem stands free over the skin and its shade lies on it
    legs = d[:, 3:] * sm(.0062, .0110, leg)[:, None]; on = sm(.0056, .0100, wa)[:, None]; up = d[:, :3] * sm(.0044, .0076, top)[:, None]; return (legs + (up - legs) * on) * np.where((arm > .7) | (top < -.001), 0, 1)[:, None]
