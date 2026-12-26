# Where the figures open: for each opening a family of lines from a first slit to its last edge, as rings of places on the skin (a row for each stage), and for each point of the skin the stage at which it goes.
# The wall round an opening is drawn along these rings (sets/shell.js): C where the skin ends, E where the wall's inner edge lies from there, how steeply it goes into the body, how much of it is fat.
# The organs' places and the bones': shell_fit.py. Our own numbers.
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shell_body as B, shell_fit as A
nz = B.nz; sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
NU, NO = 192, 17
class Mesh_:
    def __init__(s, V, T):
        from embreex import rtcore_scene as rs, mesh_construction as mc
        s.V, s.T = V, T; s.s = rs.EmbreeScene(); s.m = mc.TriangleMesh(s.s, V[T].astype(np.float32)); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); s.N = np.zeros_like(V); [np.add.at(s.N, T[:, i], n) for i in range(3)]; s.N = nz(s.N)
    def hit(s, o, d): r = s.s.run(np.asarray(o, np.float32), np.asarray(d, np.float32), query='DISTANCE'); return r
    def tri(s, o, d): return s.s.run(np.asarray(o, np.float32), np.asarray(d, np.float32), query='INTERSECT')
def ringed(P, n): # a closed line of places, evenly stepped and smooth
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); Q = np.concatenate([P, P[:1]]); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; S = CubicSpline(t, Q, bc_type='periodic'); u = np.linspace(0, t[-1], 4000); X = S(u); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; return S(np.interp(np.linspace(0, L[-1], n, endpoint=False), L, u))
def soft(a, w, wrap=True):   # evened out along the ring
    from scipy.ndimage import gaussian_filter1d as g; return g(a, w, axis=-1 if a.ndim < 3 else 1, mode='wrap' if wrap else 'nearest')
def outside(p, R):   # how far outside a closed line (under nought: inside), in the plane
    a, b = R, np.roll(R, -1, 0); s = b - a; l2 = np.maximum((s * s).sum(1), 1e-12); o = np.empty(len(p))
    for c in range(0, len(p), 4000):
        q = p[c:c + 4000, None] - a; t = np.clip((q * s).sum(2) / l2, 0, 1); d = np.sqrt(((q - t[..., None] * s) ** 2).sum(2)).min(1); y = p[c:c + 4000, None, 1]; x = p[c:c + 4000, None, 0]; up = (a[:, 1] > y) != (b[:, 1] > y); X = a[:, 0] + (y - a[:, 1]) * s[:, 0] / np.where(s[:, 1] == 0, 1e-12, s[:, 1]); o[c:c + 4000] = np.where((up & (x < X)).sum(1) % 2 == 1, -d, d)
    return o
def stage(p, fam, top=1.98, n=67):   # the stage at which each place of the plane goes: 0 at the slit, 1 on the last line, more beyond
    o = np.linspace(0, top, n); last = np.full(len(p), 1.); T = np.full(len(p), top); done = np.zeros(len(p), bool)
    for i, x in enumerate(o):
        d = outside(p, fam(max(x, 1e-3))); hit = (d <= 0) & ~done; T[hit] = 0 if i == 0 else o[i - 1] + (o[1]) * last[hit] / np.maximum(last[hit] - d[hit], 1e-9); done |= hit; last = d
    return T


def head_frame(k):   # how the figure's head stands: q = R (p - c0) + c takes a place of the straight head (x sideways, y up, z to the front, from its bone) to where it is
    v0 = B.quiet(k); v = B.figure(k)[0]; w = B.share(*B.HEAD[:2], *B.HEAD[3:]) > .97; a, b = v0[w], v[w]; ca, cb = a.mean(0), b.mean(0); U, _, Vt = np.linalg.svd((a - ca).T @ (b - cb)); R = (Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T); h = B.bone(v0, 'head'); return R, cb + R @ (h - ca)
def wall(C, n, i3, A_, D, fat, mus, O=None):   # from the skin's edge C inwards: along the skin by A_ (i3), into it by D
    E = i3 * np.asarray(A_)[..., None] - n * np.asarray(D)[..., None]; L = np.linalg.norm(E, axis=1); co = -(E * n).sum(1) / np.maximum(L, 1e-9); return np.c_[C, E, co, np.broadcast_to(fat / (fat + mus), L.shape)]
def lit(M, C, E, first, up):   # how much of the key reaches the wall's face, for four turns of the base from `first` eighths on
    at = C + E * .55; f = nz(np.cross(np.roll(C, -1, 0) - np.roll(C, 1, 0), E)); f *= np.sign((f @ up).mean()) or 1; return np.stack([soft(np.mean([(M.hit(at + f * .002, np.tile(d, (len(C), 1))) > 3) * 1. for d in keys(a)], 0), 1.5) for a in range(first, first + 4)], 1)


def skull(k, S, HF):   # the cap: a plane that sinks from the crown to a line over the brows and through the back of the head
    R, c = HF; M = Mesh_(S.pos, S.idx); a, b = dict(w=(.080, .034), m=(.084, .038))[k]; up = R @ nz(np.array([0, .19, -(a - b)])); lo = float(up @ (R @ np.array([0, a, .10]))); P = (S.pos - c) @ up; hd = S.pos[:, 1] > c[1] - .02; hi = P[hd].max(); e1 = nz(np.cross(up, R @ [0, 0, 1.])); e2 = np.cross(e1, up); th = np.linspace(0, 2 * np.pi, NU, endpoint=False); d = np.cos(th)[:, None] * e2 - np.sin(th)[:, None] * e1; out = []
    for o in np.linspace(0, 1, NO):
        h = hi + (lo - hi) * max(o, .012); m = c + up * h + R @ np.array([0, 0, .004]); r = soft(M.hit(np.tile(m, (NU, 1)), d), .8); C = m + d * r[:, None]; t = nz(np.roll(C, -1, 0) - np.roll(C, 1, 0)); f = nz(np.cross(t, -d)); f *= np.sign((f @ up).mean()); half = r.mean(); n = nz(d * 1. + up * np.clip(np.gradient(np.full(NU, 0.)), 0, 0)[:, None])
        e = .004; r2 = np.minimum(M.hit(np.tile(m + up * e, (NU, 1)), d), r); sl = np.clip(soft((r - r2) / e, 2), -.5, 4); n = nz(d + up * sl[:, None]); L = .0046 + .0030 + .0062; L = L * min(1, half / .035); E = -d * L - up * .0004; co = -(E * n).sum(1) / np.linalg.norm(E, axis=1); out.append(np.c_[C, E, co, np.full(NU, .33), lit(M, C, E, -2, up)])
    def st(p): T = np.full(len(p), 2.); q = (p - c) @ up; m = p[:, 1] > c[1] - .06; T[m] = np.clip((hi - q[m]) / (hi - lo), 0, 1.98); return T
    cap = dict(at=(c + up * lo).tolist(), up=up.tolist()); return np.array(out), st, cap, vault(k, S, HF, cap, st)


def profile(M, R, c, m=(.045, -.01), n=720):   # the head's outline in its own middle plane, seen from a place in it: how far, for each angle (from the front, upwards)
    a = np.linspace(-np.pi, np.pi, n, endpoint=False); d = np.stack([np.zeros(n) + .0, np.sin(a), np.cos(a)], 1); o = np.array([.0004, m[1], m[0]]) + d * .5; r = .5 - M.hit(o @ R.T + c, -d @ R.T); ok = (r > .02) & (r < .45); return a, np.interp(a, a[ok], r[ok], period=2 * np.pi)
def vault(k, S, HF, cap, st, n=(96, 30)):   # the skull from within: what one looks into round the brain, down to its base; goes with the cap
    from scipy.ndimage import gaussian_filter as g
    R, c = HF; M = Mesh_(S.pos, S.idx); up, m = np.array(cap['up']), np.array(cap['at']); m = c + R @ np.array([0, float(up @ (m - c)) / float(up @ R[:, 1]), .004]); e1 = nz(np.cross(up, R @ [0, 0, 1.])); e2 = np.cross(e1, up); th = np.linspace(0, 2 * np.pi, n[0], endpoint=False); ph = np.linspace(-1.35, np.pi / 2, n[1]); T, P = np.meshgrid(th, ph, indexing='ij'); d = (np.cos(T)[..., None] * e2 - np.sin(T)[..., None] * e1) * np.cos(P)[..., None] - np.sin(P)[..., None] * up
    r = M.hit(np.tile(m, (T.size, 1)), d.reshape(-1, 3)).reshape(T.shape); r = np.minimum(r, .11); r = g(r, [3, 1.6], mode=['wrap', 'nearest']) - .0128; r = np.minimum(r, .066 / np.maximum(np.sin(P), .05)); r = g(r, [1.5, 1.2], mode=['wrap', 'nearest']); X = m + d * r[..., None]; dx = np.roll(X, -1, 0) - np.roll(X, 1, 0); N = nz(np.cross(dx, np.gradient(X, axis=1))); N *= -np.sign((N * d).sum(2).mean()); i, j = np.meshgrid(np.arange(n[0]), np.arange(n[1] - 1), indexing='ij'); a = (i * n[1] + j).ravel(); b = (((i + 1) % n[0]) * n[1] + j).ravel(); I = np.concatenate([np.c_[a, b, a + 1], np.c_[b, b + 1, a + 1]]); X, N = X.reshape(-1, 3), N.reshape(-1, 3)
    if (np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]) * N[I[:, 0]]).sum() < 0: I = I[:, ::-1]
    return X, I, N, st(X), np.clip(1 - .75 * sm(-.1, 1.2, P.ravel()), .2, 1)
def middle(k, S, HF):   # the head opened from the nose backwards to its middle plane, her or his left half gone, down to a line through the throat
    R, c = HF; M = Mesh_(S.pos, S.idx); m = (.045, -.010); a, r = profile(M, R, c, m); low = dict(w=(-.128, -.18), m=(-.140, -.18))[k]; r = np.minimum(r - .0016, (m[1] - low[0]) / np.maximum(-np.sin(a) + low[1] * np.cos(a), 1e-3)); r = np.where(np.sin(a) < 0, r, np.minimum(r, 1)); F = np.stack([m[0] + r * np.cos(a), m[1] + r * np.sin(a)], 1)[::4]; F = ringed(F, NU); out = []
    hit = lambda q: np.maximum(-.05, 1 - M.hit(np.c_[np.ones(len(q)), q[:, 1], q[:, 0]] @ R.T + c, np.tile(-R[:, 0], (len(q), 1))))
    fam = lambda o: np.array(m) + (F - m) * (o ** .8 if o < 1 else o)
    for o in np.linspace(0, 1, NO):
        q = fam(max(o, .004)); x = np.clip(soft(hit(q), .7), .0004, .12); C = np.c_[x, q[:, 1], q[:, 0]]; i2 = nz(np.array(m) - q); A_ = np.minimum(.010, .3 * np.linalg.norm(q - m, axis=1)) * sm(0, .010, x); E = np.c_[-(x - .0003), i2[:, 1] * A_, i2[:, 0] * A_]; e = .003; gz, gy = (hit(q - [e, 0]) - hit(q + [e, 0])) / (2 * e), (hit(q - [0, e]) - hit(q + [0, e])) / (2 * e); n = nz(soft(np.clip(np.stack([np.ones(NU), gy, gz]), -4, 4), 1.5).T); L = np.linalg.norm(E, axis=1); co = np.clip(-(E * n).sum(1) / L, 0, 1); C, E = C @ R.T + c, E @ R.T; rest = np.maximum(L - .0046, .001); out.append(np.c_[C, E, co, np.clip(.0045 / rest, .1, .8), lit(M, C, E, -3, R[:, 0])])
    def st(p):
        T = np.full(len(p), 2.); q = (p - c) @ R; i = np.where((q[:, 0] > -.0008) & (q[:, 1] > -.24) & (abs(q[:, 2]) < .2) & (p[:, 1] > c[1] - .2))[0]; T[i] = stage(q[i][:, [2, 1]], fam); return T   # (all of that half goes, the lids' and lips' folds too)
    return np.array(out), st, (a, profile(M, R, c, m)[1], m)


def arm_axis(k):
    J = B.figure(k)[1]; s, e, w = (np.array(J[n + '.R'][2], float) for n in ('upperarm01', 'lowerarm01', 'wrist')); A_ = nz(w - s); te, tw = (e - s) @ A_, (w - s) @ A_; b = (e - s) - A_ * te; return s, A_, te, tw, b, (s, e, w)
def arm_frame(k):   # a chart of the right arm: how far along it, and round it from a line a little outside its front; places inside it on a soft curve through the elbow
    s, A_, te, tw, b, J = arm_axis(k); d0 = np.array([-np.sin(np.radians(24)), 0, np.cos(np.radians(24))]); d0 = nz(d0 - A_ * (d0 @ A_)); e1 = np.cross(A_, d0); e1 = e1 * (1 if e1[0] < 0 else -1)   # (round: over nought away from the body)
    mid = lambda t: s + np.asarray(t)[..., None] * A_ + b * np.clip(1 - ((np.asarray(t) - te) / np.where(np.asarray(t) < te, te, tw - te)) ** 2, 0, 1)[..., None] * .8; return dict(s=s, A=A_, te=te, tw=tw, d0=d0, e1=e1, mid=mid, J=J)
def arm_at(G, M, t, ph):   # the skin there
    d = np.cos(ph)[:, None] * G['d0'] + np.sin(ph)[:, None] * G['e1']; o = G['mid'](t); r = M.hit(o, d); return o + d * r[:, None], d, r
def arm(k, S):
    G = arm_frame(k); A_ = np.asarray(S.at['arm']); f = S.idx[(A_[S.idx] > .02).all(1) & (S.pos[S.idx][:, :, 0] < 0).all(1)]; M = Mesh_(S.pos, S.idx); Ma = Mesh_(S.pos, f); t0, t1 = .20 * G['te'], G['te'] + .52 * (G['tw'] - G['te']); tc, ha = t0 + .46 * (t1 - t0), (t1 - t0) / 2; a = np.linspace(0, 2 * np.pi, 400, endpoint=False); rb = .040; q = 2.6; co, si = np.cos(a), np.sin(a); y = np.sign(si) * abs(si) ** (2 / q); x = np.sign(co) * abs(co) ** (2 / q); T_ = (t0 + t1) / 2 + ha * y; wd = np.interp(T_, [t0, tc, t1], np.radians([46, 60, 48])); F = ringed(np.stack([x * wd * rb, T_], 1)[::4], NU)
    def fam(o): e = np.abs(F[:, 1] - tc) / np.where(F[:, 1] > tc, t1 - tc, tc - t0); u = o ** .6 if o < 1 else 1 + .6 * (o - 1); return np.stack([F[:, 0] * o * (1 - max(0, 1 - o) * .85 * e ** 1.7), tc + (F[:, 1] - tc) * u], 1)
    at = lambda q: arm_at(G, Ma, q[:, 1], q[:, 0] / rb); out = []
    for o in np.linspace(0, 1, NO):
        q = fam(max(o, .004)); C, d, r = at(q); C = soft(C.T, .8).T; e = 2e-3; px, py = at(q + [e, 0])[0] - at(q - [e, 0])[0], at(q + [0, e])[0] - at(q - [0, e])[0]; n = nz(np.cross(px, py)); n *= np.sign((n * d).sum(1))[:, None]; n = nz(soft(n.T, 2).T); t = np.roll(C, -1, 0) - np.roll(C, 1, 0); i3 = nz(np.cross(n, t)); i3 *= np.sign((i3 * (C.mean(0) - C)).sum()); half = min(1, np.ptp(q[:, 0]) / 2 / .016); w = wall(C, n, i3, np.full(NU, .0085 * half), np.full(NU, .0046 + .0052) * max(half, .3), .0042 * (1 + .3 * lump(C, 60)), .0010); out.append(np.c_[w, lit(M, C, w[:, 3:6], -1, G['d0'])])
    def st(p, share):
        T = np.full(len(p), 2.); v = p - G['s']; t = v @ G['A']; i = np.where((share > .05) & (p[:, 0] < 0) & (t > -.03) & (t < G['tw'] + .03))[0]; v = p[i] - G['mid'](t[i]); ph = np.arctan2(v @ G['e1'], v @ G['d0']); T[i] = stage(np.c_[ph * rb, t[i]], fam); return T
    return np.array(out), st, G, (t0, t1, Ma)


def muscles(k, G, box, n=(150, 230)):   # what lies under the opened arm's skin: the muscles in relief, each a spindle between its tendons; how red (1) or sinewy (0) each place is
    t0, t1, M = box; te, tw = G['te'], G['tw']; ph = np.linspace(-1.75, 1.75, n[0]); t = np.linspace(t0 - .035, t1 + .035, n[1]); P, T = np.meshgrid(ph, t, indexing='ij'); u = T.ravel() / te; v = (T.ravel() - te) / (tw - te); f = np.degrees(P.ravel()); s = np.where(u < 1, u, 1 + v)   # (s: 0 shoulder, 1 elbow, 2 wrist)
    H, red, who = np.zeros(len(f)), np.full(len(f), .25), np.full(len(f), -1)
    def spindle(path, width, high, belly, i, split=0):   # path, width: (s, degrees); belly: where the red begins and ends
        c = np.interp(s, *np.array(path, float).T); w = np.interp(s, *np.array(width, float).T); a, b = path[0][0], path[-1][0]; e = np.clip(np.minimum((s - a) / .10, (b - s) / .10), 0, 1); x = (f - c) / np.maximum(w, 1); z = high * np.sqrt(np.clip(1 - abs(x) ** 2.3, 0, 1)) * (.30 + .70 * sm(belly[0] - .10, belly[0] + .14, s) * (1 - sm(belly[1] - .14, belly[1] + .10, s))) * e
        if split: z = z - split * np.exp(-(x / .10) ** 2) * (1 - sm(.55, .75, s))
        g = (z > H) & (abs(x) < 1) & (s > a) & (s < b); H[g] = z[g]; who[g] = i; red[g] = (sm(belly[0] - .05, belly[0] + .06, s + .05 * np.sin(f * .5)) * (1 - sm(belly[1] - .06, belly[1] + .06, s + .045 * np.sin(f * .7 + 1))))[g]
    spindle([(-.3, 95), (1.0, 88)], [(-.3, 42), (.6, 40), (1, 14)], .0050, (-.1, .75), 0); spindle([(-.3, -98), (1, -92)], [(-.3, 36), (.6, 38), (1, 16)], .0050, (0, .8), 1)   # the triceps, both sides
    spindle([(.40, 48), (1.08, 26)], [(.40, 14), (.8, 24), (1.08, 10)], .0050, (.42, .98), 2); spindle([(-.3, 44), (.50, 58)], [(-.3, 66), (.1, 52), (.50, 8)], .0072, (-.3, .44), 3)   # brachialis, deltoid
    spindle([(.02, -6), (.55, -6), (.92, 4), (1.16, 14)], [(.02, 14), (.3, 33), (.62, 37), (.85, 20), (.96, 6), (1.16, 3)], .0098, (.18, .88), 4, .0022)   # biceps, its tendon going down between the forearm's muscles
    spindle([(.74, 66), (1.1, 44), (1.5, 26), (2, 20)], [(.74, 9), (1.05, 21), (1.25, 18), (1.55, 7), (2, 3)], .0066, (.76, 1.42), 5); spindle([(.86, 92), (1.2, 74), (1.6, 58), (2, 50)], [(.86, 9), (1.2, 20), (1.55, 9), (2, 5)], .0054, (.9, 1.45), 6)   # brachioradialis, the long extensor
    spindle([(.92, -52), (1.12, -22), (1.42, 8)], [(.92, 10), (1.15, 15), (1.42, 5)], .0052, (.96, 1.36), 7); spindle([(.93, -58), (1.25, -28), (1.6, -8), (2, 2)], [(.93, 9), (1.2, 15), (1.5, 8), (2, 4)], .0058, (.98, 1.42), 8)   # pronator, flexors
    spindle([(.93, -66), (1.3, -50), (1.65, -30), (2, -20)], [(.93, 9), (1.25, 14), (1.5, 7), (2, 3)], .0050, (.98, 1.40), 9); spindle([(.95, -80), (1.4, -78), (2, -62)], [(.95, 12), (1.3, 20), (1.7, 13), (2, 8)], .0050, (1.0, 1.65), 10)
    from scipy.ndimage import gaussian_filter as g; h = g(H.reshape(n), .7); C, d, r = arm_at(G, M, T.ravel(), P.ravel()); r = np.where(r > .075, np.nan, r).reshape(n); from scipy.ndimage import distance_transform_edt as edt; j = edt(np.isnan(r), return_distances=False, return_indices=True); r = r[j[0], j[1]].ravel(); r = g(r.reshape(n), 2.5).ravel(); X = G['mid'](T.ravel()) + d * np.maximum(r - .0108 - (.0098 - h.ravel()) * np.minimum(1, r / .04), .006)[:, None]; X = X.reshape(*n, 3); N = np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1)); N = nz(N); N *= np.sign((N * d.reshape(*n, 3)).sum(2).mean()); low = g(h, 6) - h; i, j = np.meshgrid(np.arange(n[0] - 1), np.arange(n[1] - 1), indexing='ij'); a = (i * n[1] + j).ravel(); I = np.concatenate([np.c_[a, a + n[1], a + 1], np.c_[a + n[1], a + n[1] + 1, a + 1]])
    if (np.cross(X.reshape(-1, 3)[I[:, 1]] - X.reshape(-1, 3)[I[:, 0]], X.reshape(-1, 3)[I[:, 2]] - X.reshape(-1, 3)[I[:, 0]]) * N.reshape(-1, 3)[I[:, 0]]).sum() < 0: I = I[:, ::-1]
    return X.reshape(-1, 3), I, N.reshape(-1, 3), g(red.reshape(n), .8).ravel(), np.clip(1 - np.maximum(low, 0) / .0030, .25, 1).ravel(), np.stack([(P.ravel() + 1.75) / 3.5, (T.ravel() - t[0]) / (t[-1] - t[0])], 1)


def plate(k, HF, prof):   # the flu story's own section through a head (packages/infection/data/head.bin, made there from CC0 and CC BY sources), brought to this head's outline: what lies in its middle plane and the hollows behind it
    import gzip, struct, json
    d = gzip.decompress(open(os.path.join(B.HERE, '../../../infection/data/head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; TY = {'u8': np.uint8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32}; R, c = HF; a0, r0, m = prof
    y = json.load(open(os.path.join(B.HERE, '../../../infection/src/models/you-profile.json'))); out = []; ref = np.concatenate([np.array(y['front']), np.array(y['nape'])]); s = .985 if k == 'w' else 1.05
    # the giver's places (its palate at .25, 1.523, looking along -x) into this head's plane, first as a whole: nose tip on nose tip, crown on crown
    M_ = profile_points(a0, r0, m)[np.sin(a0) > -.45]; tip, top = M_[M_[:, 0].argmax()], M_[M_[:, 1].argmax()]; hd = ref[ref[:, 1] > 1.45]; rt = hd[hd[:, 0].argmin()]; crown = ref[ref[:, 1].argmax()]; sc = (top[1] - tip[1]) / (crown[1] - rt[1]); to = lambda q: np.stack([tip[0] - (q[:, 0] - rt[0]) * sc, tip[1] + (q[:, 1] - rt[1]) * sc], 1); e = to(ref) - m; ang, rr = np.arctan2(e[:, 1], e[:, 0]), np.linalg.norm(e, axis=1); bins = np.linspace(-np.pi, np.pi, 361); r1 = np.array([rr[abs((ang - b + np.pi) % (2 * np.pi) - np.pi) < .03].max() if (abs((ang - b + np.pi) % (2 * np.pi) - np.pi) < .03).any() else np.nan for b in bins]); ok = ~np.isnan(r1); r1 = np.interp(bins, bins[ok], r1[ok], period=2 * np.pi); mine = np.interp(bins, a0, r0, period=2 * np.pi); from scipy.ndimage import gaussian_filter1d as g; K_ = g(np.clip(mine / r1, .75, 1.3), 2.0, mode='wrap'); print(k, 'plate scale', round(float(sc), 3), 'outline to outline', K_.min().round(2), K_.max().round(2))
    for name, lev in (('plate', 0), ('wall', 1)):
        l = h['meshes'][name][lev]; A = {q: np.frombuffer(d, TY[t], cn, base + at) for q, (at, cn, t) in l['arrays'].items()}; v = np.array(l['box'][0]) + A['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]); f = A['index'].reshape(-1, 3).astype(int); col = (A['aCol'].reshape(-1, 4) / 255.) ; bk = A['aBake'].reshape(-1, 4) / 255.; kd = A['aKind'].reshape(-1, 4)[:, 0]
        q = to(np.stack([v[:, 0] / 100 + .25, v[:, 1] / 100 + 1.523], 1)); e = q - m; an, r = np.arctan2(e[:, 1], e[:, 0]), np.linalg.norm(e, axis=1); kk = np.interp(an, bins, K_, period=2 * np.pi); o = np.interp(an, bins, r1, period=2 * np.pi); f1 = 1 + (kk - 1) * sm(.35, 1., r / o); q = m + e * f1[:, None]; X = np.c_[np.minimum(v[:, 2] / 100, .0002) * sc, q[:, 1], q[:, 0]]; lim = np.interp(an, a0, r0, period=2 * np.pi); keep = (np.linalg.norm(q - m, axis=1) < lim + .0004) & (X[:, 1] > -.16) & (X[:, 0] < .001); out.append((X, f[keep[f].all(1)], col, bk, kd))
    return out
def profile_points(a, r, m): return np.stack([m[0] + r * np.cos(a), m[1] + r * np.sin(a)], 1)
def lump(p, f): p = np.asarray(p) * f; return (np.sin(p[:, 0] * 1.7 + 2.1 * np.sin(p[:, 1] * .7)) + np.sin(p[:, 1] * 2.3 + 1.3 * np.sin(p[:, 2] * 1.1 + p[:, 0])) + np.sin(p[:, 1] * 4.1 + p[:, 0] * 3.3 + 1)) / 3   # (uneven, as living things are; -1 to 1)
def keys(eighths, soft_=.2):   # the key's directions as a figure turned so far sees it
    a = eighths * np.pi / 4; K = nz(np.array([-.62, .66, .58])); K = np.array([K[0] * np.cos(a) - K[2] * np.sin(a), K[1], K[0] * np.sin(a) + K[2] * np.cos(a)]); t = nz(np.cross(K, [0, 1, 0])); b = np.cross(K, t); return [nz(K + soft_ * np.sqrt((j + .5) / 12) * (t * np.cos(2.4 * j) + b * np.sin(2.4 * j))) for j in range(12)]
def trunk(k, S, tr, org):
    """S: the figure's near form; tr: which of its triangles are trunk; org: the organs, placed."""
    M = Mesh_(S.pos, S.idx); X, _ = B.bend(k); q = S.pos[S.idx[tr]]; line = []
    for y, s in A.CUT[k]: m = abs(q[:, :, 1] - y).min(1) < .012; x = q[m][:, :, 0]; mid, w = np.interp(y, np.arange(41) * B.STEP, X), (x.max() - x.min()) / 2; c = (x.max() + x.min()) / 2; line.append([(mid * (1 - s) + s * c + s * w * g, y) for g in (1, -1)])
    F = ringed([a[0] for a in line] + [a[1] for a in line[-2:0:-1]], NU); cy = F[:, 1].min() * .52 + F[:, 1].max() * .48; xm = lambda y: np.interp(y, np.arange(41) * B.STEP, X); top, bot = F[:, 1].max() - cy, cy - F[:, 1].min()
    def fam(o):   # a slit over the pit of the stomach grows up and down, then sideways: an almond half way
        a = o ** .5 if o < 1 else 1 + .5 * (o - 1); y = (F[:, 1] - cy); e = np.abs(y) / np.where(y > 0, top, bot); lens = 1 - max(0, 1 - o) * .85 * e ** 1.7; Y = cy + y * a; return np.stack([xm(Y) + (F[:, 0] - xm(F[:, 1])) * o * lens, Y], 1)
    fz = lambda xy: (lambda r: 1 - r)(M.hit(np.c_[xy, np.ones(len(xy))], np.tile([0, 0, -1.], (len(xy), 1))))
    O = Mesh_(*org); out = []; fat0 = dict(w=[(.80, .020), (.90, .020), (1.0, .018), (1.08, .012), (1.2, .012), (1.29, .008), (1.33, .006)], m=[(.89, .016), (1.0, .018), (1.1, .015), (1.2, .009), (1.33, .007), (1.44, .006), (1.48, .005)])[k]; mus0 = dict(w=[(.80, .010), (.95, .012), (1.08, .012), (1.2, .017), (1.33, .014)], m=[(.89, .011), (1.05, .013), (1.2, .017), (1.33, .020), (1.48, .016)])[k]
    for o in np.linspace(0, 1, NO):
        p = fam(max(o, .004)); z = soft(fz(p), 1.0); C = np.c_[p, z]; e = 2e-3; nx = (fz(p - [e * 2, 0]) - fz(p + [e * 2, 0])) / (4 * e); ny = (fz(p - [0, e * 2]) - fz(p + [0, e * 2])) / (4 * e); n = nz(soft(np.stack([nx, ny, np.ones(NU)], 0), 2.0).T); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); i2 = nz(np.c_[t[:, 1], -t[:, 0]]); i2 *= np.sign(((p.mean(0) - p) * i2).sum(1).sum()) or 1; i2 = nz(soft(i2.T, 1.5).T)
        fat, mus = np.interp(p[:, 1], *np.array(fat0).T), np.interp(p[:, 1], *np.array(mus0).T); fat = fat * (1 + .30 * lump(C, 26) + .16 * lump(C, 61)); mus = mus * (1 + .22 * lump(C + .3, 24)); D = .0046 + fat + mus + .001; wide = np.abs(p[:, 0] - xm(p[:, 1])); half = max(np.ptp(p[:, 0]) / 2, 1e-4); A_ = .030 * min(1, half / .085)
        inn = (i2 * n[:, :2]).sum(1); dz = np.clip((D * min(1, half / .05) + A_ * inn) / n[:, 2], .22 * A_, .05); E = np.c_[i2 * A_, -dz]; L = np.linalg.norm(E, axis=1); hit = O.hit(C + E / L[:, None] * .002, E / L[:, None]) + .002; free = np.clip(hit - .0015, .004, 1); from scipy.ndimage import minimum_filter1d; free = soft(minimum_filter1d(free, 5, mode='wrap'), 2.5); s = np.minimum(1, free / L); s = soft(s, 1.5); E = E * s[:, None]; L = L * s; co = -(E * n).sum(1) / np.maximum(L, 1e-9)
        at = C + E * .55; f = nz(np.cross(np.roll(C, -1, 0) - np.roll(C, 1, 0), E)); f *= np.sign(f[:, 2].mean()); sun = np.stack([soft(np.mean([(M.hit(at + f * .002, np.tile(d, (NU, 1))) > 3) * 1. for d in keys(a)], 0), 1.5) for a in (-1, 0, 1, 2)], 1); out.append(np.c_[C, E, co, fat / (fat + mus), sun])
        if o in (.25, .5, 1): print(k, 'open', o, 'wall mm', np.round(1e3 * L[::16]).astype(int), 'kept from organs', np.round(s[::16], 2))
    return np.array(out), trunk_stage(S.pos, S, fam, F, M), fam, F
def trunk_stage(P, S, fam, F, M=None):   # the stage of each point of a form
    M = M or Mesh_(S.pos, S.idx); T = np.full(len(P), 2.); near = (P[:, 0] > F[:, 0].min() - .06) & (P[:, 0] < F[:, 0].max() + .06) & (P[:, 1] > F[:, 1].min() - .06) & (P[:, 1] < F[:, 1].max() + .06); i = np.where(near)[0]; z = 1 - M.hit(np.c_[P[i, :2], np.ones(len(i))], np.tile([0, 0, -1.], (len(i), 1))); i = i[abs(P[i, 2] - z) < .012]; T[i] = stage(P[i, :2], fam); return T
def bones():   # packages/future's own model of BodyParts3D: the cage (ribs, gristle, breastbone), its places in its own units
    import gzip, struct, json
    d = gzip.decompress(open(os.path.join(B.HERE, '../../../future/data/body.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; TY = {'u8': np.uint8, 's8': np.int8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32, 'f32': np.float32}; o = {}
    for m in ('ribs', 'core'):
        l = h['meshes'][m][0]; a = {k: np.frombuffer(d, TY[t], c, base + at) for k, (at, c, t) in l['arrays'].items()}; v = np.array(l['box'][0]) + a['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]); o[m] = (v, a['index'].reshape(-1, 3).astype(int), a['aKind'].reshape(-1, 4)[:, 0] if 'aKind' in a else None)
    return o
def ribs(k, F, S, size=(288, 448)):
    """The cage seen from the front, a picture: how far inside a rib or the breastbone (128: its edge, 8 mm either way), how deep it lies under the skin (0 to 40 mm), how much of it is gristle."""
    from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as g
    lo, hi = F.min(0) - .03, F.max(0) + .03; w = max((hi - lo)[0], (hi - lo)[1] * size[0] / size[1]); st = w / size[0]; mid = (lo + hi) / 2; lo = mid - [st * size[0] / 2, st * size[1] / 2]; xs, ys = lo[0] + (np.arange(size[0]) + .5) * st, lo[1] + (np.arange(size[1]) + .5) * st; X, Y = np.meshgrid(xs, ys); q = np.c_[X.ravel(), Y.ravel()]
    v, f, K = bones()['ribs']; f = f[(K[f] == 3).all(1)]; r = Mesh_(A.bones(k, v), f); s = Mesh_(S.pos, S.idx); ray = lambda m: 1 - m.hit(np.c_[q, np.ones(len(q))], np.tile([0, 0, -1.], (len(q), 1))).reshape(X.shape)
    zs, zr = ray(s), ray(r); ok = (zr > -5) & (zs - zr < .06) & (zs > -5); sd = (edt(ok) - edt(~ok)) * st; j = edt(~ok, return_distances=False, return_indices=True); dp = np.clip((zs - zr)[j[0], j[1]], 0, .04); dp = g(dp, 1.5); mx = abs(X - np.interp(Y, np.arange(41) * B.STEP, B.bend(k)[0])); top = F[:, 1].max(); gr = sm(.020, .027, mx) * (1 - sm(.052, .078, mx + (.05 * sm(.0, -.12, Y - top + .18)) * -1)) * (1 - sm(-.045, -.025, Y - top))   # (the breastbone and the collarbones are bone; only what joins the ribs to it is gristle)
    chest = g((edt(edt(~ok) * st < .017) * st > .012) * 1., 3); return np.stack([np.clip(sd / .008 * 127 + 128, 0, 255), dp / .04 * 255, gr * 255, chest * 255], 2).astype(np.uint8), [lo[0], lo[1], st * size[0], st * size[1]]
def organs(k):   # all that must stay whole behind the wall
    a = B.WHO[k]; o = A.atlas(a['skin']); V, T, n = [], [], 0
    for name, (p, f) in o.items():
        if name in ('skin', 'eyes', 'mouth', 'brain', 'cord', 'bones', 'spine') or 'vessel' in name: continue
        V.append(B.placed(k, p - [a['midx'], B.sole(k), 0], False)); T.append(f.astype(int) + n); n += len(p)
    return np.concatenate(V), np.concatenate(T)
OPEN = ('open', 'skull', 'head', 'arm')
def meat(n=512, seed=2):   # a tile of cut fat and cut muscle, 32 mm across: R how far a place is from its lobule's edge, G the lobule's own number, B and A the same for a muscle's bundles
    from scipy.spatial import cKDTree
    rg = np.random.default_rng(seed); g = (np.arange(n) + .5) / n; X, Y = np.meshgrid(g, g); q = np.c_[X.ravel(), Y.ravel()]; w = lambda a, f, s: a * np.sin(2 * np.pi * (f[0] * q[:, 0] + f[1] * q[:, 1]) + s)
    def cells(m, warp, squash=1.):
        c = rg.random((m, 2)); d2 = None
        for _ in range(3):   # (a little more even than chance)
            t = cKDTree(c, boxsize=1); d, j = t.query(c, k=6); v = c[:, None] - c[j[:, 1:]]; v -= np.round(v); c = (c + .10 * (v / np.maximum(d[:, 1:, None], 1e-4) * np.maximum(0, .9 / m ** .5 - d[:, 1:, None])).sum(1)) % 1
        z = (q + np.stack([sum(w(a, f, s) for a, f, s in warp), sum(w(a, f[::-1], s + 1) for a, f, s in warp)], 1)) % 1; d, j = cKDTree(c, boxsize=1).query(z, k=2); return ((d[:, 1] - d[:, 0]) * m ** .5).reshape(n, n), rg.random(m)[j[:, 0]].reshape(n, n)
    W1 = [(.012, (3, 2), 0), (.006, (7, 5), 2), (.003, (13, 17), 4)]; a, b = cells(95, W1); a2, b2 = cells(420, W1); c, d = cells(240, [(.008, (5, 3), 1), (.004, (11, 8), 3)]); e, f = cells(1700, [(.004, (5, 3), 1)])
    F = np.clip(a * 1.6, 0, 1) * .72 + np.clip(a2 * 1.4, 0, 1) * .28; Mu = np.clip(c * 1.9, 0, 1) * .65 + np.clip(e * 1.5, 0, 1) * .35; return (np.stack([F, b * .7 + b2 * .3, Mu, d * .6 + f * .4], 2) * 255).astype(np.uint8)
def brain(k, S, HF):   # how the atlas's brain must shift and nod to lie in this head: as far from the skin as may be, all round
    from scipy.optimize import minimize
    a = B.WHO[k]; b = A.atlas(a['skin'])['brain'][0]; mid = (b.min(0) + b.max(0)) / 2; q = b[::9] - mid; R, c = HF; hd = (S.pos[:, 1] > c[1] - .05) & (np.asarray(S.at['uv'])[:, 1] < .93); P, N = S.pos[hd], S.nrm[hd]; t = B.cKDTree(P)
    def go(x, q=q): n = x[3]; T = np.array([[1, 0, 0], [0, np.cos(n), -np.sin(n)], [0, np.sin(n), np.cos(n)]]); return (q * x[4] @ T.T + x[:3]) @ R.T + c
    def cover(x): p = go(x); d, i = t.query(p); sd = -((p - P[i]) * N[i]).sum(1); return np.where(sd > 0, d, sd)
    f = lambda x: (np.maximum(0, .0145 - cover(x)) ** 2).mean() * 1e7 + 20 * x[3] ** 2 + 4e3 * (1 - x[4]) ** 2 + 1e4 * max(0, x[4] - 1) + 1e2 * abs(x[0]); best = None
    for z in (-.01, .005, .015): x0 = np.array([0, .066, z, 0, 1.]); q1 = minimize(f, x0, method='Nelder-Mead', options=dict(maxiter=500, initial_simplex=np.array([x0] + [x0 + np.eye(5)[i] * h for i, h in enumerate((.006, .010, .010, .1, -.03))]))); best = q1 if best is None or q1.fun < best.fun else best
    r = best; x = r.x; d = cover(x); print(k, 'brain in the head', x.round(3), 'cover mm min %.0f 2%% %.0f median %.0f' % (1e3 * d.min(), 1e3 * np.quantile(d, .02), 1e3 * np.median(d)))
    n = x[3]; T = np.array([[1, 0, 0], [0, np.cos(n), -np.sin(n)], [0, np.sin(n), np.cos(n)]]); return {'from': mid.round(5).tolist(), 'turn': (R @ T).round(5).tolist(), 'scale': round(float(x[4]), 4), 'to': (R @ x[:3] + c).round(5).tolist()}
def turned_(axis, a): x, y, z = nz(np.array(axis, float)); K_ = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + np.sin(a) * K_ + (1 - np.cos(a)) * K_ @ K_
def opened(k, forms, kit):   # a figure's openings, as the story's file has them: the rings, each form's stages, the picture of the ribs, the arm's muscles, the head's middle
    S = forms[0]; a = np.asarray(S.at['arm']); tr = a[S.idx].max(1) < .4; HF = head_frame(k); R0, c0 = HF; fit = {}
    R, T, fam, F = trunk(k, S, tr, organs(k)); pic, box = ribs(k, F, S); c = [float(np.interp(1.1, np.arange(41) * B.STEP, B.bend(k)[0])), 1.1, 0.]; Rs, sts, cap, vt = skull(k, S, HF); Rh, sth, prof = middle(k, S, HF); Ra, sta, G, lim = arm(k, S); mids = [c, c0.tolist(), c0.tolist(), G['mid'](np.array([G['te']]))[0].tolist()]; ring = np.zeros((4, NO, NU, 12), np.int16)
    for i, (Q, m) in enumerate(zip((R, Rs, Rh, Ra), mids)): Q = Q.copy(); Q[:, :, :3] = (Q[:, :, :3] - m) / .5; Q[:, :, 3:6] /= .1; ring[i] = np.round(np.clip(Q, -1, 1) * 32767)
    sign = [int(np.sign((np.cross(np.roll(Q[-1, :, :3], -1, 0) - np.roll(Q[-1, :, :3], 1, 0), Q[-1, :, 3:6]) @ np.array(d, float)).sum())) for Q, d in ((R, [0, 0, 1]), (Rs, cap['up']), (Rh, R0[:, 0]), (Ra, G['d0']))]; print(k, 'faces', sign)
    st = []
    for g in forms: t = np.stack([T if g is S else trunk_stage(g.pos, S, fam, F), sts(g.pos), sth(g.pos), sta(g.pos, np.asarray(g.at['arm']))], 1); st.append(np.round(np.clip(t / 2, 0, 1) * 65535).astype(np.uint16))
    X, I, N, red, ao, uv = muscles(k, G, lim); col = np.array([.56, .42, .35]) * (1 - red[:, None]) + np.array([.27, .046, .034]) * red[:, None]; o = np.zeros(3 * len(I), np.uint32); z = kit.simplify_attr(o, I.astype(np.uint32).ravel(), X.astype(np.float32), np.c_[N, red, ao].astype(np.float32), [.3, .3, .3, .2, .1], 3 * 9000, .5); M = {'arm': kit.cache_order(kit.tidy(kit.Mesh(X, o[:z].reshape(-1, 3), N, uv=uv, col=col, rough=.5 - .1 * red, ao=ao, thin=red * 0)))}; join = []
    for X, I, col, bk, kd in plate(k, HF, prof):
        N = np.zeros_like(X); n = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); [np.add.at(N, I[:, q], n) for q in range(3)]; N = nz(N); first = not join
        if first: N[:] = [1, 0, 0]; I = np.where((n[:, 0] < 0)[:, None], I[:, ::-1], I)
        W = np.concatenate([N * .5, np.sqrt(np.clip(col[:, :3], 0, 1))], 1).astype(np.float32); o = np.zeros(3 * len(I), np.uint32); z = kit.simplify_attr(o, I.astype(np.uint32).ravel(), X.astype(np.float32), W, [.4, .4, .4, .5, .5, .5], 3 * (7000 if first else 3500), .02); join.append(kit.tidy(kit.Mesh(X @ R0.T + c0, o[:z].reshape(-1, 3), N @ R0.T, col=col[:, :3] ** 2, rough=col[:, 3], ao=bk[:, 0])))
    M['head'] = kit.cache_order(kit.join(join)); M['vault'] = kit.cache_order(kit.Mesh(vt[0], vt[1], vt[2], col=np.tile([.50, .34, .30], (len(vt[0]), 1)), rough=np.full(len(vt[0]), .5), ao=vt[4], key=vt[3] / 2)); print(k, 'plate', len(M['head'].idx), 'triangles; arm', len(M['arm'].idx))
    # how head and forearm move: the head straightens as it is cut, the forearm lifts as the arm opens
    ang = np.arccos(np.clip((np.trace(R0) - 1) / 2, -1, 1)); ax = np.array([R0[2, 1] - R0[1, 2], R0[0, 2] - R0[2, 0], R0[1, 0] - R0[0, 1]]) / max(2 * np.sin(ang), 1e-9); J = B.figure(k)[1]; el = G['mid'](np.array([G['te']]))[0]; low = nz(G['J'][2] - G['J'][1]); hinge = nz(np.cross(low, nz(np.array([.22, 0, 1.])))); lift = np.radians(58)
    move = dict(head=[*c0.tolist(), *(-ax * ang).tolist(), float(J['neck01'][2][1]), float(c0[1] - .01)], arm=[*el.tolist(), *(hinge * lift).tolist(), *low.tolist()])
    fit = dict(head=dict(at=c0.round(5).tolist(), turn=R0.round(5).tolist(), about='q = turn * p + at takes a place of the straight head (from its bone; x its left, y up, z its front) into the figure'), brain=brain(k, S, HF), skull=dict(at=np.round(cap['at'], 5).tolist(), up=np.round(cap['up'], 5).tolist(), wall=.0153, about='the opened skull: its rim lies in the plane through at, square to up; the bone wall is so thick with skin and hair'), lifted=dict(elbow=el.round(5).tolist(), axis=hinge.round(5).tolist(), degrees=58, about='w_arm, m_arm at 1: the forearm has turned so far about the elbow'))
    fit['tall'] = round(float(S.pos[:, 1].max()), 3)   # (as they stand, hair and all)
    return ring, st, pic, M, dict(ribs=box, mid=mids, sign=sign, move=move, front=[[round(float(x), 4) for x in q] for q in F[::8]]), fit
if __name__ == '__main__':
    import pickle
    sys.path.insert(0, os.path.join(B.HERE, '../../../../tools/forms'))
    for k in sys.argv[1] if len(sys.argv) > 1 else 'wm': import kit; opened(k, pickle.load(open(os.path.join(os.environ['SHELL_TMP'], f'made-{k}.pkl'), 'rb'))[0])
