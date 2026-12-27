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
LOW = dict(w=(-.092, -.22), m=(-.099, -.26))   # (where the neck is cut under the cut head: how high at that middle, how much lower to the front; metres from the head's bone)
def ringed(P, n): # a closed line of places, evenly stepped and smooth
    from scipy.interpolate import CubicSpline
    P = np.asarray(P, float); Q = np.concatenate([P, P[:1]]); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; S = CubicSpline(t, Q, bc_type='periodic'); u = np.linspace(0, t[-1], 4000); X = S(u); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; return S(np.interp(np.linspace(0, L[-1], n, endpoint=False), L, u))
def soft(a, w, wrap=True):   # evened out along the ring
    from scipy.ndimage import gaussian_filter1d as g; return g(a, w, axis=-1 if a.ndim < 3 else 1, mode='wrap' if wrap else 'nearest')
def near_(x, w, o):   # evened out along the ring; on the last line, where the skin has its corners on it, the skin's own place as long as it is no leap
    y = soft(x, w); return np.where(abs(x - y) < .004, x, y) if o >= 1 else y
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
        h = hi + (lo - hi) * max(o, .012); m = c + up * h + R @ np.array([0, 0, .004]); r = near_(M.hit(np.tile(m, (NU, 1)), d), .8, o); C = m + d * r[:, None]; t = nz(np.roll(C, -1, 0) - np.roll(C, 1, 0)); f = nz(np.cross(t, -d)); f *= np.sign((f @ up).mean()); half = r.mean(); n = nz(d * 1. + up * np.clip(np.gradient(np.full(NU, 0.)), 0, 0)[:, None])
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
def middle(k, S, HF):   # the head opened to its middle plane, the half towards the visitor gone, down to a cut through the throat. The front is a cone that opens flatter and flatter from the cheek until it lies in the middle plane itself: so the last line is the head's own outline, and nothing stands out over it
    R, c = HF; M = Mesh_(S.pos, S.idx); m = np.array([.024, -.014]); low = LOW[k]; a0, r = profile(M, R, c, m)   # (m lies where every place of the outline is seen from, the throat behind the chin too)
    line = lambda z: low[0] + low[1] * (z - m[0]); most = lambda a, s: s * (m[1] - low[0]) / np.maximum(-np.sin(a) + s * low[1] * np.cos(a), 1e-3); hit = lambda q: np.maximum(-.05, 1 - M.hit(np.c_[np.ones(len(q)), q[:, 1], q[:, 0]] @ R.T + c, np.tile(-R[:, 0], (len(q), 1))))
    r = np.minimum(r - .0003, most(a0, 1.)); F = np.stack([m[0] + r * np.cos(a0), m[1] + r * np.sin(a0)], 1); F = ringed(F, NU); a = np.arctan2(F[:, 1] - m[1], F[:, 0] - m[0]); out = []; e_ = np.stack([np.cos(a), np.sin(a)], 1); face = nz(M.N[M.T].mean(1)); tilt = np.radians(90)
    for o in np.linspace(0, 1, NO):
        ph = tilt * (1 - max(o, .004)); d = np.c_[np.full(NU, np.sin(ph)), e_[:, 1] * np.cos(ph), e_[:, 0] * np.cos(ph)]; b = np.array([0, m[1], m[0]]); far = lambda l: l - M.hit((b + d * l) @ R.T + c, -d @ R.T); l = far(.5); l = np.where(l > .155, far(.155), l); l = soft(l, .7) if o < 1 else np.linalg.norm(F - m, axis=1); q = m + e_ * (l * np.cos(ph))[:, None]; x = l * np.sin(ph)
        t = most(a, o ** .8 if o < 1 else 1.); cut = l * np.cos(ph) > t - 1e-5; q = np.where(cut[:, None], m + e_ * t[:, None], q); xc = hit(q); x = np.where(cut, near_(np.where(cut, xc, x), .7, o), x); x = np.clip(x, .0002, .12) if o < 1 else np.where(cut, np.clip(x, .0002, .12), .0002)
        C = np.c_[x, q[:, 1], q[:, 0]]; i2 = nz(m - q); A_ = np.minimum(.010, .3 * np.linalg.norm(q - m, axis=1)) * sm(0, .010, x) * (1 - soft(1. * cut, 1.)); E = np.c_[-(x - .0001), i2[:, 1] * A_, i2[:, 0] * A_]; n = face[np.maximum(M.tri((C + np.where(cut[:, None], [1., 0, 0], d) * .02) @ R.T + c, -np.where(cut[:, None], [1., 0, 0], d) @ R.T), 0)] @ R; n = nz(soft(n.T, 1.5).T); L = np.maximum(np.linalg.norm(E, axis=1), 1e-6); co = np.clip(-(E * n).sum(1) / L, 0, 1); C, E = C @ R.T + c, E @ R.T; rest = np.maximum(L - .0046, .001); out.append(np.c_[C, E, co, np.clip(.0045 / rest, .1, .8), lit(M, C, E, -3, R[:, 0])])
    def st(p):
        T = np.full(len(p), 2.); q = (p - c) @ R; i = np.where((q[:, 0] > -.05) & (q[:, 1] > -.24) & (abs(q[:, 2]) < .2) & (p[:, 1] > c[1] - .2))[0]; q = q[i]; w = np.arctan2(q[:, 0], np.hypot(q[:, 2] - m[0], q[:, 1] - m[1])); T[i] = np.clip(np.maximum(1 - w / tilt, np.maximum((m[1] - q[:, 1]) / np.maximum(m[1] - line(q[:, 2]), 1e-3), 0) ** 1.25), 0, 2); return T   # (all of that half goes, the lids' and lips' folds too)
    # what is hair over the scalp: the same head bald has its own outline
    v0 = B.quiet(k); M0 = Mesh_(v0 - B.bone(v0, 'head'), B.M.tris(B.cage()[0])); _, rb = profile(M0, np.eye(3), np.zeros(3), m); rb = np.interp(a, a0, rb, period=2 * np.pi); l = np.linalg.norm(F - m, axis=1); over = np.where(F[:, 1] > line(F[:, 0]) + .004, l - rb, 0); cap = dict(w=.0085, m=.0060)[k]; over = np.minimum(over, cap) + np.maximum(over - .024, 0); h = soft(sm(.0012, .0030, over), 1.); print(k, 'hair over the scalp in the middle: mm', np.round(1e3 * np.quantile(over[h > .5], [0, .5, 1]), 1) if (h > .5).any() else 0); G = m + e_ * (l - np.maximum(over, 0) * h)[:, None]
    return np.array(out), st, (G, m, F)
def arm_axis(k):
    J = B.figure(k)[1]; s, e, w = (np.array(J[n + '.R'][2], float) for n in ('upperarm01', 'lowerarm01', 'wrist')); A_ = nz(w - s); te, tw = (e - s) @ A_, (w - s) @ A_; b = (e - s) - A_ * te; return s, A_, te, tw, b, (s, e, w)
def arm_frame(k):   # a chart of the right arm: how far along it, and round it from a line a little outside its front; places inside it on a soft curve through the elbow
    s, A_, te, tw, b, J = arm_axis(k); d0 = np.array([-np.sin(np.radians(24)), 0, np.cos(np.radians(24))]); d0 = nz(d0 - A_ * (d0 @ A_)); e1 = np.cross(A_, d0); e1 = e1 * (1 if e1[0] < 0 else -1)   # (round: over nought away from the body)
    mid = lambda t: s + np.asarray(t)[..., None] * A_ + b * np.clip(1 - ((np.asarray(t) - te) / np.where(np.asarray(t) < te, te, tw - te)) ** 2, 0, 1)[..., None] * .8; return dict(s=s, A=A_, te=te, tw=tw, d0=d0, e1=e1, mid=mid, J=J)
def arm_at(G, M, t, ph):   # the skin there
    d = np.cos(ph)[:, None] * G['d0'] + np.sin(ph)[:, None] * G['e1']; o = G['mid'](t); r = M.hit(o, d); return o + d * r[:, None], d, r
def arm(k, S):
    G = arm_frame(k); A_ = np.asarray(S.at['arm']); f = S.idx[(A_[S.idx] > .02).all(1) & (S.pos[S.idx][:, :, 0] < 0).all(1)]; M = Mesh_(S.pos, S.idx); Ma = Mesh_(S.pos, f); t0, t1 = .20 * G['te'], G['te'] + .52 * (G['tw'] - G['te']); tc, ha = t0 + .46 * (t1 - t0), (t1 - t0) / 2; a = np.linspace(0, 2 * np.pi, 400, endpoint=False); rb = .040; q = 2.6; co, si = np.cos(a), np.sin(a); y = np.sign(si) * abs(si) ** (2 / q); x = np.sign(co) * abs(co) ** (2 / q); T_ = (t0 + t1) / 2 + ha * y; wd = np.interp(T_, [t0, tc, t1], np.radians([50, 68, 52])); wd = np.where(x < 0, np.minimum(wd, np.radians(48)), wd); F = ringed(np.stack([x * wd * rb, T_], 1)[::4], NU); G['made'] = muscles(k, G, (t0, t1, Ma)); from scipy.interpolate import RegularGridInterpolator as Grid; rho = Grid(G['rho'][:2], G['rho'][2], bounds_error=False, fill_value=None); mid_ = F.mean(0)
    def fam(o): e = np.abs(F[:, 1] - tc) / np.where(F[:, 1] > tc, t1 - tc, tc - t0); u = o ** .6 if o < 1 else 1 + .6 * (o - 1); return np.stack([F[:, 0] * o * (1 - max(0, 1 - o) * .85 * e ** 1.7), tc + (F[:, 1] - tc) * u], 1)
    at = lambda q: arm_at(G, Ma, q[:, 1], q[:, 0] / rb); out = []
    for o in np.linspace(0, 1, NO):
        q = fam(max(o, .004)); C, d, r = at(q); C = soft(C.T, .8).T; e = 2e-3; px, py = at(q + [e, 0])[0] - at(q - [e, 0])[0], at(q + [0, e])[0] - at(q - [0, e])[0]; n = nz(np.cross(px, py)); n *= np.sign((n * d).sum(1))[:, None]; n = nz(soft(n.T, 2).T); t = np.roll(C, -1, 0) - np.roll(C, 1, 0); to = mid_ - q; q2 = q + to * np.minimum(1, .0035 / np.maximum(np.linalg.norm(to, axis=1), 1e-6))[:, None]; q2[:, 0] = np.where(abs(q2[:, 0]) > abs(q[:, 0]), q[:, 0], q2[:, 0]); d2 = np.cos(q2[:, 0] / rb)[:, None] * G['d0'] + np.sin(q2[:, 0] / rb)[:, None] * G['e1']; E = G['mid'](q2[:, 1]) + d2 * (soft(rho(np.c_[q2[:, 0] / rb, q2[:, 1]]), 1.) - .0012)[:, None] - C; L = np.linalg.norm(E, axis=1); co = np.clip(-(E * n).sum(1) / np.maximum(L, 1e-9), 0, 1); w = np.c_[C, E, co, np.clip(.0042 * (1 + .3 * lump(C, 60)) / np.maximum(L - .0046, .001), .15, .85)]   # (down to the muscles as they lie there: no slit between)
        out.append(np.c_[w, lit(M, C, w[:, 3:6], -1, G['d0'])])
    def st(p, share):
        T = np.full(len(p), 2.); v = p - G['s']; t = v @ G['A']; i = np.where((share > .45) & (p[:, 0] < 0) & (t > -.03) & (t < G['tw'] + .03) & (np.linalg.norm(p - G['mid'](t), axis=1) < .080))[0]; v = p[i] - G['mid'](t[i]); ph = np.arctan2(v @ G['e1'], v @ G['d0']); T[i] = stage(np.c_[ph * rb, t[i]], fam); return T
    return np.array(out), st, G, (t0, t1, Ma)


def muscles(k, G, box, n=(214, 230)):   # what lies under the opened arm's skin: the muscles in relief, each a spindle between its tendons; how red (1) or sinewy (0) each place is
    t0, t1, M = box; te, tw = G['te'], G['tw']; ph = np.linspace(-2.5, 2.5, n[0]); t = np.linspace(t0 - .035, t1 + .035, n[1]); P, T = np.meshgrid(ph, t, indexing='ij'); u = T.ravel() / te; v = (T.ravel() - te) / (tw - te); f = np.degrees(P.ravel()); s = np.where(u < 1, u, 1 + v)   # (s: 0 shoulder, 1 elbow, 2 wrist)
    H, red, who = np.zeros(len(f)), np.full(len(f), .12), np.full(len(f), -1)
    def spindle(path, width, high, belly, i, split=0):   # path, width: (s, degrees); belly: where the red begins and ends
        c = np.interp(s, *np.array(path, float).T); w = np.interp(s, *np.array(width, float).T); a, b = path[0][0], path[-1][0]; e = np.clip(np.minimum((s - a) / .10, (b - s) / .10), 0, 1); x = (f - c) / np.maximum(w, 1); z = high * np.sqrt(np.clip(1 - abs(x) ** 2.3, 0, 1)) * (.30 + .70 * sm(belly[0] - .10, belly[0] + .14, s) * (1 - sm(belly[1] - .14, belly[1] + .10, s))) * e
        if split: z = z - split * np.exp(-(x / .10) ** 2) * (1 - sm(.62, .80, s))
        g = (z > H) & (abs(x) < 1) & (s > a) & (s < b); H[g] = z[g]; who[g] = i; red[g] = (sm(belly[0] - .05, belly[0] + .06, s + .05 * np.sin(f * .5)) * (1 - sm(belly[1] - .06, belly[1] + .06, s + .045 * np.sin(f * .7 + 1))))[g]
    spindle([(-.3, 95), (1.0, 88)], [(-.3, 42), (.6, 40), (1, 14)], .0050, (-.1, .75), 0); spindle([(-.3, -98), (1, -92)], [(-.3, 36), (.6, 38), (1, 16)], .0050, (0, .8), 1)   # the triceps, both sides
    spindle([(-.1, 36), (.62, 40)], [(-.1, 19), (.62, 17)], .0050, (3, 3), 11)   # the upper arm's bone, bare between the shoulder's muscle and the one that begins half way down
    spindle([(.42, 50), (1.08, 26)], [(.42, 12), (.8, 25), (1.08, 10)], .0064, (.45, .98), 2); spindle([(-.3, 46), (.36, 64)], [(-.3, 62), (.05, 44), (.36, 7)], .0092, (-.3, .28), 3)   # brachialis, deltoid
    spindle([(.02, -6), (.55, -6), (.92, 4), (1.16, 14)], [(.02, 9), (.16, 14), (.32, 31), (.62, 38), (.85, 20), (.95, 6.5), (1.16, 4)], .0128, (.20, .86), 4, .0040); spindle([(.80, -4), (.95, -14), (1.14, -36)], [(.80, 3), (.95, 9), (1.14, 13)], .0056, (3, 3), 12)   # biceps, its tendon going down between the forearm's muscles
    spindle([(.74, 66), (1.1, 44), (1.5, 26), (2, 20)], [(.74, 9), (1.05, 21), (1.25, 18), (1.55, 7), (2, 3)], .0066, (.76, 1.42), 5); spindle([(.86, 92), (1.2, 74), (1.6, 58), (2, 50)], [(.86, 9), (1.2, 20), (1.55, 9), (2, 5)], .0054, (.9, 1.45), 6)   # brachioradialis, the long extensor
    spindle([(.92, -52), (1.12, -22), (1.42, 8)], [(.92, 10), (1.15, 15), (1.42, 5)], .0052, (.96, 1.36), 7); spindle([(.93, -58), (1.25, -28), (1.6, -8), (2, 2)], [(.93, 9), (1.2, 15), (1.5, 8), (2, 4)], .0058, (.98, 1.42), 8)   # pronator, flexors
    spindle([(.93, -66), (1.3, -50), (1.65, -30), (2, -20)], [(.93, 9), (1.25, 14), (1.5, 7), (2, 3)], .0050, (.98, 1.40), 9); spindle([(.95, -80), (1.4, -78), (2, -62)], [(.95, 12), (1.3, 20), (1.7, 13), (2, 8)], .0050, (1.0, 1.65), 10)
    from scipy.ndimage import gaussian_filter as g; h = g(H.reshape(n), .7); C, d, r = arm_at(G, M, T.ravel(), P.ravel()); r = np.where(r > .075, np.nan, r).reshape(n); from scipy.ndimage import distance_transform_edt as edt; j = edt(np.isnan(r), return_distances=False, return_indices=True); r = r[j[0], j[1]].ravel(); r = g(r.reshape(n), 2.5).ravel(); rho = np.maximum(r - .0082 - (.0132 - h.ravel()) * np.minimum(1, r / .04), .006); G['rho'] = (ph, t, rho.reshape(n)); X = G['mid'](T.ravel()) + d * rho[:, None]; X = X.reshape(*n, 3); N = np.cross(np.gradient(X, axis=0), np.gradient(X, axis=1)); N = nz(N); N *= np.sign((N * d.reshape(*n, 3)).sum(2).mean()); low = g(h, 6) - h; i, j = np.meshgrid(np.arange(n[0] - 1), np.arange(n[1] - 1), indexing='ij'); a = (i * n[1] + j).ravel(); I = np.concatenate([np.c_[a, a + n[1], a + 1], np.c_[a + n[1], a + n[1] + 1, a + 1]])
    if (np.cross(X.reshape(-1, 3)[I[:, 1]] - X.reshape(-1, 3)[I[:, 0]], X.reshape(-1, 3)[I[:, 2]] - X.reshape(-1, 3)[I[:, 0]]) * N.reshape(-1, 3)[I[:, 0]]).sum() < 0: I = I[:, ::-1]
    return X.reshape(-1, 3), I, N.reshape(-1, 3), g(red.reshape(n), .8).ravel(), g((who == 11).reshape(n) * 1., .7).ravel(), np.clip(1 - np.maximum(low, 0) / .0036, .18, 1).ravel(), np.stack([(P.ravel() + 2.5) / 5, (T.ravel() - t[0]) / (t[-1] - t[0])], 1)


STILL, PALATE = .042, dict(w=(.036, -.036), m=(.047, -.034))   # (how far round the soft palate the giver's head is left as it is, metres; where the palate lies: to the front and up from the head's bone)
def outline(P, a, b, n):   # a line of places from its point a to its point b (numbers of points), n places evenly along it
    Q = P[a:b + 1] if b >= a else P[b:a + 1][::-1]; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; u = np.linspace(0, t[-1], n); return np.stack([np.interp(u, t, Q[:, i]) for i in (0, 1)], 1)
def marks_of(P, tip, low):   # the places of an outline (z, y; from the throat up over the face and the crown down the nape): throat at the cut, throat's corner, chin, lips' height, nose tip, crown, back of the head, nape, nape at the cut
    c = P[:, 1].argmax(); t = tip; f = P[:t]; top = P[c, 1]; h = top - P[t, 1]; chin = np.where((f[:, 1] < P[t, 1] - .32 * h) & (f[:, 1] > P[t, 1] - .75 * h))[0]; chin = chin[f[chin, 0].argmax()]; g = np.arange(0, chin); a, b = P[0], P[chin]; n = np.array([b[1] - a[1], -(b[0] - a[0])]); n /= np.linalg.norm(n); corner = g[((P[g] - a) @ n).argmin()] if (P[g] - a) @ n @ np.ones(len(g)) < 0 else g[((P[g] - a) @ n).argmax()]
    r = np.arange(c, len(P)); back = r[P[r, 0].argmin()]; q = np.arange(back, len(P)); nape = q[P[q, 0].argmax()]; return [0, int(corner), int(chin), int(t), int(c), int(back), int(nape), len(P) - 1]
def plate(k, HF, prof, S):   # the flu story's own section through a head (packages/infection/data/head.bin, made there from CC0 and CC BY sources), brought to this head's outline: what lies in its middle plane and the hollows behind it
    import gzip, struct, json; from scipy.interpolate import RBFInterpolator
    d = gzip.decompress(open(os.path.join(B.HERE, '../../../infection/data/head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; TY = {'u8': np.uint8, 'u16': np.uint16, 's16': np.int16, 'u32': np.uint32}; R, c = HF; F, m, whole = prof
    y = json.load(open(os.path.join(B.HERE, '../../../infection/src/models/you-profile.json'))); out = []
    # the giver's places (its palate at .25, 1.523, looking along -x) into this head's plane: first as a whole, nose tip on nose tip and crown on crown, then its outline onto this outline, mark by mark, and all between them smoothly
    cut = lambda q: q[:, 1] > LOW[k][0] + LOW[k][1] * (q[:, 0] - m[0]) + .001; i = np.arange(len(F)); low = i[~cut(F)]; i = np.roll(i, -(low[F[low, 0].argmax()] + 1)); M_ = F[i[cut(F[i])]]; t1 = np.where((M_[:, 1] < .055) & (M_[:, 1] > -.055), M_[:, 0], -9).argmax(); m1 = marks_of(M_, t1, LOW[k])
    G0 = F.copy(); F = F.copy(); F[abs(F[:, 1] - LOW[k][0] - LOW[k][1] * (F[:, 0] - m[0])) < .0012, 1] -= .003; fr, na = (np.array(y[q])[np.sort(np.unique(np.round(np.array(y[q]), 5), axis=0, return_index=True)[1])] for q in ('front', 'nape')); ref = np.concatenate([fr[::-1], na[1:]]); rt = np.array(y['tip']); crown = ref[ref[:, 1].argmax()]; tip, top = M_[t1], M_[m1[4]]; sc = (top[1] - tip[1]) / (crown[1] - rt[1]); to = lambda q: np.stack([tip[0] - (q[:, 0] - rt[0]) * sc, tip[1] + (q[:, 1] - rt[1]) * sc], 1)
    G_ = to(ref); G_ = G_[cut(G_)]; G_ = G_[G_[:, 0] > -.2]; t2 = np.linalg.norm(G_ - tip, axis=1).argmin(); m2 = marks_of(G_, t2, LOW[k]); N_ = [8, 8, 14, 22, 26, 14, 8]; a_, b_ = (np.concatenate([outline(P, q[i], q[i + 1], N_[i])[:-1] for i in range(7)] + [P[-1:]]) for P, q in ((G_, m2), (M_, m1))); print(k, 'plate: scale', round(float(sc), 3), 'marks', [[round(float(v) * 1e3) for v in P[i]] for P, q in ((G_, m2), (M_, m1)) for i in q], 'moved by mm', np.round(1e3 * np.quantile(np.linalg.norm(a_ - b_, axis=1), [.5, 1]), 1))
    skin_ = Mesh_(S.pos, S.idx); g0 = to(np.array([[.25, 1.523]]))[0]; an = np.arange(24) * np.pi / 12; ring = np.concatenate([[[0, 0]]] + [np.stack([np.cos(an), np.sin(an)], 1) * v for v in (.010, .020, .030, .038, STILL)]); a_, b_ = (np.concatenate([u, v]) for u, v in ((a_, g0 + ring * sc), (b_, np.array(PALATE[k]) + ring)))
    W = RBFInterpolator(a_, b_ - a_, kernel='thin_plate_spline', smoothing=1e-7); warp = lambda q: q + W(q)
    for name, lev in (('plate', 0), ('wall', 1)):
        l = h['meshes'][name][lev]; A = {q: np.frombuffer(d, TY[t], cn, base + at) for q, (at, cn, t) in l['arrays'].items()}; v = np.array(l['box'][0]) + A['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]); f = A['index'].reshape(-1, 3).astype(int); col = (A['aCol'].reshape(-1, 4) / 255.) ; bk = A['aBake'].reshape(-1, 4) / 255.; kd = A['aKind'].reshape(-1, 4)[:, 0]
        q = warp(to(np.stack([v[:, 0] / 100 + .25, v[:, 1] / 100 + 1.523], 1))); X = np.c_[np.minimum(v[:, 2] / 100, .0002) * sc, q[:, 1], q[:, 0]]
        if lev: room = skin_.hit(np.c_[np.full(len(X), -.0005), X[:, 1:]] @ R.T + c, np.tile(-R[:, 0], (len(X), 1))); X[:, 0] = np.maximum(X[:, 0], -np.maximum(np.where(room < .3, room, 0) - .0035, .0002))   # (the hollows stay under the other cheek's skin)
        far = outside(X[:, [2, 1]], F); keep = far[f].min(1) < 0; i = np.where(far > -.0002)[0]; S2 = np.roll(F, -1, 0) - F; b = X[i][:, [2, 1]]; t = np.clip(((b[:, None] - F) * S2).sum(2) / (S2 * S2).sum(1), 0, 1); z = F + t[..., None] * S2; j = np.linalg.norm(b[:, None] - z, axis=2).argmin(1); X[i, 2], X[i, 1] = z[np.arange(len(i)), j].T   # (what reaches over the line is drawn back onto it: one clean edge under the wall)
        ok = keep & (np.linalg.norm(np.cross(X[f[:, 1]] - X[f[:, 0]], X[f[:, 2]] - X[f[:, 0]]), axis=1) > 1e-10) & (X[f][:, :, 0].max(1) < .001) & (outside(X[f].mean(1)[:, [2, 1]], F) < .0004); out.append((X, f[ok], col, bk, kd, v))
    # her hair, his: cut through like the clay it is made of, from the scalp to the outline
    e = np.linalg.norm(whole - G0, axis=1); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(whole, axis=0), axis=1))]; ks = np.linspace(-.02, 1, 5); q = (G0[:, None] + (whole - G0)[:, None] * ks[None, :, None]).reshape(-1, 2); on = np.where(np.maximum(e, np.roll(e, -1)) > .0006)[0]; on = on[on < NU - 1]; f = np.concatenate([np.stack([on * 5 + t, on * 5 + 5 + t, on * 5 + 6 + t], 1) for t in range(4)] + [np.stack([on * 5 + t, on * 5 + 6 + t, on * 5 + 1 + t], 1) for t in range(4)]); clay = np.sqrt(np.array(dict(w=[.80, .725, .64], m=[.775, .71, .635])[k])); nq = len(q)
    out.append((np.c_[np.full(nq, .0001), q[:, 1], q[:, 0]], f, np.tile(np.r_[clay, .62], (nq, 1)), np.tile([1., 1, 0, 0], (nq, 1)), np.full(nq, h['meta']['hair']), np.stack([np.repeat(u, 5) * 10 * 24.5 - 10, (np.tile(ks, NU) * np.repeat(e, 5)) * 50 * 38 - 20], 1)))
    # what lies on the cut's line, for the neck's own cut face: which part each place belongs to
    X, f, col, _, kd, _ = out[0]; z = np.linspace(-.07, .08, 301); p = np.c_[z, LOW[k][0] + LOW[k][1] * (z - m[0]) + .0025]; A2, B2, C2 = (X[f[:, i]][:, [2, 1]] for i in range(3)); cr = lambda a, b, q: (b[:, 0] - a[:, 0]) * (q[1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (q[0] - a[:, 0]); hit = []
    for q in p: u, v_, w_ = cr(A2, B2, q), cr(B2, C2, q), cr(C2, A2, q); t = np.where(((u >= 0) & (v_ >= 0) & (w_ >= 0)) | ((u <= 0) & (v_ <= 0) & (w_ <= 0)))[0]; hit.append(int(np.median(kd[f[t[-1]]])) if len(t) else -1)
    hit = np.array(hit); span = lambda ok, a, b: (lambda q: (float(q.min()), float(q.max())) if len(q) else None)(z[np.isin(hit, ok) & (z > a) & (z < b)]); print(k, 'on the cut:', ' '.join(f'{round(1e3 * float(a))}:{h}' for a, h, g in zip(z, hit, np.r_[-9, hit[:-1]]) if h != g))
    cord = span([9], -.04, .05) or (0, .012); v0 = z[(z > cord[1]) & np.isin(hit, [3, 4, 21])]; gap = np.where(np.diff(v0) > .004)[0]; v0 = v0[:gap[0] + 1] if len(gap) else v0; v0 = (float(v0.min()), float(v0.max())); q = M_[M_[:, 0] > .02]; front = float(q[(q[:, 1] - LOW[k][1] * (q[:, 0] - m[0])).argmin(), 0]); hc = (cord[1] - cord[0]) / 2 + .0015; rp = min(.0088, (front - .0035 - v0[1] - .0070) / 2); neck = [(v0[0] + v0[1]) / 2, (v0[1] - v0[0]) / 2, (cord[0] + cord[1]) / 2, hc, front - .0035 - rp, rp]; neck = [round(q, 4) for q in neck]; print(k, 'neck', neck, 'throat', round(front, 4))
    return out, (*warp(to(np.array([[.25, 1.523]])))[0], neck)   # (and where the giver's palate lies in this head: z, y from its bone)
def picture():   # the flu story's own picture over that section (packages/infection/data/head.bin, models/head_paint.py): what is pale and dark in each tissue, and its fine relief
    import gzip, struct, json, io; from PIL import Image
    d = gzip.decompress(open(os.path.join(B.HERE, '../../../infection/data/head.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; h = json.loads(d[8:8 + n]); base = (8 + n + 3) // 4 * 4; a, c = h['images']['whole'][:2]; b = io.BytesIO(); Image.open(io.BytesIO(d[base + a:base + a + c])).convert('RGB').save(b, 'WEBP', quality=82, method=6); assert h['meta']['pics']['whole'] == [-10, -20, 24.5, 38]
    return b.getvalue(), dict(pale=h['meta']['pale'], dark=h['meta']['dark'], hair=h['meta']['hair'])
def profile_points(a, r, m): return np.stack([m[0] + r * np.cos(a), m[1] + r * np.sin(a)], 1)
def lump(p, f): p = np.asarray(p) * f; return (np.sin(p[:, 0] * 1.7 + 2.1 * np.sin(p[:, 1] * .7)) + np.sin(p[:, 1] * 2.3 + 1.3 * np.sin(p[:, 2] * 1.1 + p[:, 0])) + np.sin(p[:, 1] * 4.1 + p[:, 0] * 3.3 + 1)) / 3   # (uneven, as living things are; -1 to 1)
def keys(eighths, soft_=.2):   # the key's directions as a figure turned so far sees it
    a = eighths * np.pi / 4; K = nz(np.array([-.62, .66, .58])); K = np.array([K[0] * np.cos(a) - K[2] * np.sin(a), K[1], K[0] * np.sin(a) + K[2] * np.cos(a)]); t = nz(np.cross(K, [0, 1, 0])); b = np.cross(K, t); return [nz(K + soft_ * np.sqrt((j + .5) / 12) * (t * np.cos(2.4 * j) + b * np.sin(2.4 * j))) for j in range(12)]
MARGIN = dict(w=1.09, m=1.215)   # (about how high the ribs end and the belly's wall begins)
def layers(k, p, xm, fat0, mus0):   # fat and flesh as they lie in a body, metres: over the chest the muscle that moves the arm, the ribs with theirs between them; at the belly the two straight muscles beside the white line, thick in their middles, a thin seam at their borders, then three flat ones, one on the other. The fat is thin over the breastbone, thick below the navel and at the sides
    y = p[:, 1]; x = abs(p[:, 0] - xm); b = 1 - sm(MARGIN[k] - .035, MARGIN[k] + .025, y); g = dict(w=1., m=1.12)[k]; straight = .0125 * g * np.sqrt(np.clip(1 - ((x - .031 * g) / (.027 * g)) ** 2, 0, 1)); flank = .0175 * g * sm(.056 * g, .090 * g, x); belly = np.maximum(straight, flank) + .0022; chest = np.interp(y, *np.array(mus0).T) * (1.12 - .30 * np.exp(-(x / .024) ** 2))
    fat = np.interp(y, *np.array(fat0).T); fat = fat * (1 - .45 * np.exp(-(x / .026) ** 2) * (1 - b)) * (1 + .35 * b * sm(.05, .10, x)) * (1 - .35 * b * np.exp(-((x - .060 * g) / .012) ** 2)); fat = fat + dict(w=.0095, m=.0025)[k] * (1 - b) * sm(.045, .085, x) * np.exp(-((y - dict(w=1.20, m=1.32)[k]) / .055) ** 2)   # (her breast's own)
    return soft(fat, 1.), soft(belly * b + chest * (1 - b), 1.)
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
        p = fam(max(o, .004)); z = near_(fz(p), 1.0, o); C = np.c_[p, z]; e = 2e-3; nx = (fz(p - [e * 2, 0]) - fz(p + [e * 2, 0])) / (4 * e); ny = (fz(p - [0, e * 2]) - fz(p + [0, e * 2])) / (4 * e); n = nz(soft(np.stack([nx, ny, np.ones(NU)], 0), 2.0).T); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); i2 = nz(np.c_[t[:, 1], -t[:, 0]]); i2 *= np.sign(((p.mean(0) - p) * i2).sum(1).sum()) or 1; i2 = nz(soft(i2.T, 1.5).T)
        fat, mus = layers(k, p, xm(p[:, 1]), fat0, mus0); fat = fat * (1 + .34 * lump(C, 26) + .18 * lump(C, 61)); mus = mus * (1 + .14 * lump(C + .3, 24)); D = .0046 + fat + mus + .001; wide = np.abs(p[:, 0] - xm(p[:, 1])); half = max(np.ptp(p[:, 0]) / 2, 1e-4); A_ = .030 * min(1, half / .085)
        inn = (i2 * n[:, :2]).sum(1); dz = np.clip((D * min(1, half / .05) + A_ * inn) / n[:, 2], .22 * A_, .05); E = np.c_[i2 * A_, -dz]; L = np.linalg.norm(E, axis=1); hit = O.hit(C + E / L[:, None] * .002, E / L[:, None]) + .002; free = np.clip(hit - .0015, .004, 1); from scipy.ndimage import minimum_filter1d; free = soft(minimum_filter1d(free, 5, mode='wrap'), 2.5); s = np.minimum(1, free / L); s = soft(s, 1.5); E = E * s[:, None]; L = L * s
        l0 = L; e_ = E; inner = soft((C + E).T, .022 / (np.linalg.norm(np.diff(C, axis=0), axis=1).mean() + 1e-9) * min(1, half / .085)).T; E = inner - C; L = np.linalg.norm(E, axis=1); q = np.clip(L / l0, .6, 1.5); E = E * (np.minimum(l0 * q, np.maximum(free, .004)) / np.maximum(L, 1e-9))[:, None]; L = np.linalg.norm(E, axis=1); co = -(E * n).sum(1) / np.maximum(L, 1e-9)   # (the body's own wall is calm: what the skin does over it, the fat takes up)
        m0 = l0 * mus / D; share = np.clip(1 - m0 / np.maximum(L - .0046 * np.minimum(1, L / .012), 1e-4), .12, .88)
        at = C + E * .55; f = nz(np.cross(np.roll(C, -1, 0) - np.roll(C, 1, 0), E)); f *= np.sign(f[:, 2].mean()); sun = np.stack([soft(np.mean([(M.hit(at + f * .002, np.tile(d, (NU, 1))) > 3) * 1. for d in keys(a)], 0), 1.5) for a in (-1, 0, 1, 2)], 1); out.append(np.c_[C, E, co, share, sun])
        if o in (.25, .5, 1): print(k, 'open', o, 'wall mm', np.round(1e3 * L[::16]).astype(int), 'kept from organs', np.round(s[::16], 2))
    return np.array(out), trunk_stage(S.pos, S, fam, F, M), fam, F
def trunk_stage(P, S, fam, F, M=None):   # the stage of each point of a form
    M = M or Mesh_(S.pos, S.idx); T = np.full(len(P), 2.); near = (P[:, 0] > F[:, 0].min() - .06) & (P[:, 0] < F[:, 0].max() + .06) & (P[:, 1] > F[:, 1].min() - .06) & (P[:, 1] < F[:, 1].max() + .06); i = np.where(near)[0]; z = 1 - M.hit(np.c_[P[i, :2], np.ones(len(i))], np.tile([0, 0, -1.], (len(i), 1))); i = i[abs(P[i, 2] - z) < .012]; T[i] = stage(P[i, :2], fam); return T
def lining(k, S, F, fam, kit, st=.0045, deep=.0095, tris=5000):
    """The hollow of the trunk from within: a closed skin a finger's breadth inside the figure's, over clefts and under arms alike (worked out from how deep each place lies in the body, so it can poke through nowhere and has no hole). Its front goes with the opening."""
    from skimage.measure import marching_cubes; from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as g, label, binary_dilation as grow
    a, u = np.asarray(S.at['arm']), np.round(np.asarray(S.at['uv'])[:, 1], 6); w, c = np.unique(u, return_counts=True); band = u == w[c.argmax()]; f = S.idx[~band[S.idx].any(1)]; tr = S.pos[(a < .3) & (S.pos[:, 1] > F[:, 1].min()) & (S.pos[:, 1] < F[:, 1].max())]
    lo = np.array([tr[:, 0].min() - .03, F[:, 1].min() - .04, tr[:, 2].min() - .02]); hi = np.array([tr[:, 0].max() + .03, F[:, 1].max() + .055, tr[:, 2].max() + .02]); n = np.ceil((hi - lo) / st).astype(int); X, Y = np.meshgrid(lo[0] + (np.arange(n[0]) + .5) * st, lo[1] + (np.arange(n[1]) + .5) * st, indexing='ij'); X, Y = X.ravel(), Y.ravel()
    def within(T):   # which small cubes lie inside: along each line from the front every skin met counts one in or one out
        m = Mesh_(S.pos, T); q = S.pos[T]; nz_ = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])[:, 2]; z = np.full(len(X), 1.); C = np.zeros((len(X), n[2] + 1)); last = np.zeros(len(X), int); live = np.arange(len(X))
        for _ in range(20):
            h = m.tri(np.c_[X[live], Y[live], z[live]], np.tile([0, 0, -1.], (len(live), 1))); i = np.asarray(h); ok = i >= 0; o = np.c_[X[live], Y[live], z[live]][ok]; live = live[ok]
            if not len(live): break
            z[live] -= m.hit(o, np.tile([0, 0, -1.], (len(live), 1))); j = np.clip(np.ceil((hi[2] - z[live]) / st - .5), 0, n[2]).astype(int); np.add.at(C, (live, j), np.sign(nz_[i[ok]])); last[live] = j; z[live] -= 2e-5
        return ((np.cumsum(C, 1)[:, :-1] > .5) & (np.arange(n[2]) < last[:, None])).reshape(n)
    I = within(f[a[f].max(1) < .55]) & ~grow(within(f[a[f].min(1) > .4]), iterations=1); L, _ = label(I); I = L == np.bincount(L.ravel())[1:].argmax() + 1; I[:, [0, -1]] = False; D = g((edt(I) - edt(~I)) * st, 1.1)
    V, T, _, _ = marching_cubes(D, deep); P = np.stack([lo[0] + (V[:, 0] + .5) * st, lo[1] + (V[:, 1] + .5) * st, hi[2] - (V[:, 2] + .5) * st], 1); T = T.astype(int); N = np.zeros_like(P); m = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); [np.add.at(N, T[:, i], m) for i in range(3)]; N = nz(N)
    if (N * (P - P.mean(0))).sum() < 0: T, N = T[:, ::-1], -N
    o = np.zeros(3 * len(T), np.uint32); z = kit.simplify_attr(o, T.astype(np.uint32).ravel(), P.astype(np.float32), N.astype(np.float32), [.2, .2, .2], 3 * tris, .05); g_ = kit.tidy(kit.Mesh(P, o[:z].reshape(-1, 3), N)); P, N, T = g_.pos, g_.nrm, g_.idx
    front = 1 - Mesh_(S.pos, S.idx).hit(np.c_[P[:, :2], np.ones(len(P))], np.tile([0, 0, -1.], (len(P), 1))); at = np.full(len(P), 2.); i = np.where((P[:, 2] > front - .040) & (N[:, 2] > .02))[0]; at[i] = np.minimum(stage(P[i, :2], fam), 1.98)
    M = Mesh_(P, T[(at[T] > 1).any(1)]); e = P - N * .001; x = nz(np.cross(N, np.where(abs(N[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); y = np.cross(N, x); ao = np.zeros(len(P))   # (how much of the room each place sees through the opening)
    for j in range(64): q = (j + .5) / 64; t = j * 2.399963; ao += np.clip(M.hit(e, x * (np.sqrt(q) * np.cos(t)) + y * (np.sqrt(q) * np.sin(t)) - N * np.sqrt(1 - q)) / .5, 0, 1) ** .7
    print(k, 'lining', len(T), 'triangles, sky', np.round(np.quantile(ao / 64, [.1, .5, .9]), 2)); return kit.Mesh(P, T, N, ao=ao / 64, key=np.zeros(len(P)), thin=np.zeros(len(P))), at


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
    zs, zr = ray(s), ray(r); ok = (zr > -5) & (zs - zr < .06) & (zs > -5); top_ = F[:, 1].max(); mx_ = abs(X - np.interp(Y, np.arange(41) * B.STEP, B.bend(k)[0])); hand = (mx_ < .027 - .25 * np.maximum(top_ - .030 - Y, 0)) & (Y > top_ - .070) & (Y < top_ + .012); ok = ok | hand; sd = (edt(ok) - edt(~ok)) * st; j = edt(~(ok & (zr > -5)), return_distances=False, return_indices=True); dp = np.clip((zs - zr)[j[0], j[1]], 0, .04); dp = g(dp, 1.5); mx = abs(X - np.interp(Y, np.arange(41) * B.STEP, B.bend(k)[0])); top = F[:, 1].max(); gr = sm(.020, .027, mx) * (1 - sm(.052, .078, mx + (.05 * sm(.0, -.12, Y - top + .18)) * -1)) * (1 - sm(-.045, -.025, Y - top))   # (the breastbone and the collarbones are bone; only what joins the ribs to it is gristle)
    chest = g((edt(edt(~ok) * st < .017) * st > .012) * 1., 3); side = np.clip(mx / .1, 0, 1); return np.stack([np.clip(sd / .008 * 127 + 128, 0, 255), dp / .04 * 255, np.where(chest > .5, gr, side) * 255, chest * 255], 2).astype(np.uint8), [lo[0], lo[1], st * size[0], st * size[1]]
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
def buried(S):   # skin that lies inside the body (an arm's inner side in the armpit, a band's underside): nothing in clay, but a bright leaf in glass. 1: hidden
    u = np.round(np.asarray(S.at['uv'])[:, 1], 6); w, c = np.unique(u, return_counts=True); band = u == w[c.argmax()]; T = S.idx[~band[S.idx].any(1)]; q = S.pos[T]; n = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); m = Mesh_(S.pos, T); vote = np.zeros(len(S.pos))
    for d in ([.05, .02, 1.], [1., .03, .04], [-1., .04, -.03], [.03, .05, -1.]):
        d = nz(np.array(d)); p = S.pos + S.nrm * .0012; live = np.arange(len(p)); wind = np.zeros(len(p)); D = lambda: np.tile(d, (len(live), 1))
        for _ in range(14):
            i = np.asarray(m.tri(p[live], D())); ok = i >= 0; live, i = live[ok], i[ok]
            if not len(live): break
            p[live] += d * (m.hit(p[live], D()) + 2e-5)[:, None]; wind[live] += np.sign(n[i] @ d)
        vote += wind > .5
    h = (vote >= 3) * 1.; E = np.concatenate([S.idx[:, [0, 1]], S.idx[:, [1, 2]], S.idx[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]])
    for f in (.75, .45): g = h.copy(); np.maximum.at(g, E[:, 0], h[E[:, 1]] * f); h = np.maximum(h, g)   # (it fades out over two rows more, or its border is a bright line)
    return np.where(band, np.maximum(h, .74), np.where(np.asarray(S.at['uv'])[:, 1] > .935, np.maximum(h, .7), h))   # (the clothes' edges only hint at themselves, and her knot does not shine through her face)
def plain(S, gone, kit, tris, name, back=False, HF=None, size=1., k='w'):   # the same skin, coarser, without its paper: for glass. back: the far half, plain and dark, seen from within: a breath inside, without what lies buried, without the knot, the ears laid flat (each would stand as a black scrap before the clear head)
    u, inv = np.unique(np.round(S.pos, 6), axis=0, return_inverse=True); inv = inv.ravel(); T = S.idx; N = np.zeros_like(u); np.add.at(N, inv, S.nrm); N = nz(N); G = np.zeros(len(u)); np.maximum.at(G, inv, gone)
    if back:
        from shell_hair import ear
        T = T[(gone[T] < .9).any(1) & (np.asarray(S.at['uv'])[:, 1][T].min(1) < .935)]; R, c = HF; q = (u - c) @ R / size; e = (ear(k, q) > .05) & (q[:, 1] > -.045) & (abs(q[:, 0]) < .13); flat = q.copy(); flat[:, 0] = np.sign(q[:, 0]) * np.minimum(abs(q[:, 0]), dict(w=.0750, m=.0795)[k]); u = np.where(e[:, None], flat * size @ R.T + c, u); N[e] = np.sign(q[e, :1]) * R[:, 0]
    I = inv[T]; I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    o = np.zeros(I.size, np.uint32); z = kit.simplify_attr(o, I.astype(np.uint32).ravel(), u.astype(np.float32), np.c_[N, G].astype(np.float32), [.12] * 3 + [.05], 3 * tris, .03); m = kit.cache_order(kit.tidy(kit.Mesh(u - N * .0006 * back, o[:z].reshape(-1, 3), N, dim=G))); d = m.at.pop('dim'); print('   glass,', name, len(I), 'to', len(m.idx), 'triangles'); return m, d
def rows(m, n=22):   # its triangles in rows from the crown down, so that what a level line has passed need not be drawn. Gives each row's top, foot and first triangle
    y = m.pos[:, 1][m.idx]; c = y.mean(1); b = np.minimum(((c.max() - c) / np.ptp(c) * n).astype(int), n - 1); o = np.argsort(b, kind='stable'); m.idx = m.idx[o]; b, y = b[o], y[o]; return [[round(float(y[b == i].max()), 3), round(float(y[b == i].min()), 3), int((b < i).sum())] for i in range(n) if (b == i).any()]
def skeleton(k, S, HF, kit, tris=12000):
    """What stands in the glass figure besides its organs (the trunk's bones are theirs): skull, arms and legs, BodyParts3D's own bones, each laid by the figure's joints: a piece's two ends go where its two joints are, turned as elbow, thumb and foot say."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc; from scipy.optimize import minimize
    al = bones(); v, f, K = al['ribs']; f = f[(K[f] == 1).all(1)]; u, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True); G = inv.ravel()[f]; n = len(u); _, l = cc(coo_matrix((np.ones(3 * len(G)), (G.ravel(), np.roll(G, 1, 1).ravel())), (n, n)), directed=False); lab = l[G[:, 0]]; J = B.figure(k)[1]; at = lambda q: np.array(J[q][2], float); sc = B.WHO[k]['tall'] / 2.; out = []
    def frame(a, b, ref): y = nz(b - a); x = nz(ref - y * (ref @ y)); return np.stack([x, y, np.cross(x, y)])
    def lay(ids, a, b, ra, ta, tb, rt, rt2=None, wide=None):   # from between a and b (ra: a way to its side) to between ta and tb; rt2: that way at the far end, if the piece is twisted
        A_, L, Lt = frame(a, b, ra), np.linalg.norm(b - a), np.linalg.norm(tb - ta); w = wide or np.clip(Lt / L, sc * .82, sc * 1.12); T1 = frame(ta, tb, rt); T2 = frame(ta, tb, rt if rt2 is None else rt2); ang = np.arctan2(T2[0] @ T1[2], T2[0] @ T1[0])
        for i in ids:
            m = G[lab == i]; p, ix = np.unique(m, return_inverse=True); q = (u[p] - a) @ A_.T; t = ang * np.clip(q[:, 1] / L, 0, 1); x, z = q[:, 0] * w, q[:, 2] * w; c_, s_ = np.cos(t), np.sin(t); out.append((ta + (x * c_ - z * s_)[:, None] * T1[0] + (q[:, 1] / L * Lt)[:, None] * T1[1] + (x * s_ + z * c_)[:, None] * T1[2], ix.reshape(-1, 3)))
    C = {i: u[np.unique(G[lab == i])] for i in np.unique(lab)}; low = lambda p, e: p[p[:, 1] < p[:, 1].min() + e].mean(0); high = lambda p, e: p[p[:, 1] > p[:, 1].max() - e].mean(0)
    for g_, q in ((1, '.L'), (-1, '.R')):
        P = {i: p for i, p in C.items() if p[:, 0].mean() * g_ > .04}; box = lambda y0, y1, x0, x1, size: max((i for i, p in P.items() if abs(p[:, 1].min() - y0) < .03 and abs(p[:, 1].max() - y1) < .03 and x0 < abs(p[:, 0].mean()) < x1), key=lambda i: len(P[i])); side = np.array([1. * g_, 0, 0])
        hum, rad, uln = box(.29, .646, .16, .28, 0), box(.032, .294, .27, .33, 0), box(.032, .314, .22, .27, 0); sh, el, wr = P[hum][(P[hum][:, 1] > .60)], low(P[hum], .02), (low(P[rad], .015) * .6 + low(P[uln], .015) * .4); sh = sh[abs(sh[:, 0]) < np.median(abs(sh[:, 0]))].mean(0); s_, e_, w_ = at('upperarm01' + q), at('lowerarm01' + q), at('wrist' + q); hinge = -g_ * nz(np.cross(nz(e_ - s_), nz(w_ - e_))); thumb = nz(at('finger1-1' + q) - at('finger5-1' + q)); lay([hum], sh, el, side, s_, e_, hinge); lay([rad, uln], el, wr, side, e_, w_, hinge, thumb)
        hand = [i for i, p in P.items() if p[:, 1].max() < .045 and p[:, 1].min() > -.2 and abs(p[:, 0].mean()) > .24]; ends = {}
        for i in hand: m = P[i].mean(0); d = np.linalg.svd(P[i] - m, full_matrices=False)[2][0]; h = (P[i] - m) @ d; a, b = m + d * h.min(), m + d * h.max(); ends[i] = (a, b, np.ptp(h)) if a[1] > b[1] else (b, a, np.ptp(h))
        mc = sorted([i for i in hand if ends[i][2] > .050 and ends[i][0][1] > -.02], key=lambda i: -abs(ends[i][1][0]))[:5]; used = []   # (from the thumb to the little finger)
        for nf, i in enumerate(mc):
            js = [f'finger1-{a}' for a in (1, 2, 3)] if nf == 0 else [f'metacarpal{nf}'] + [f'finger{nf + 1}-{a}' for a in (1, 2, 3)]; T_ = [at(a + q) for a in js]; T_.append(T_[-1] + (T_[-1] - T_[-2]) * .74); c = i
            for a, b in zip(T_[:-1], T_[1:]):
                lay([c], ends[c][0], ends[c][1], side, a, b, thumb); used.append(c); nx = [x for x in hand if x not in used and x not in mc and np.linalg.norm(ends[x][0] - ends[c][1]) < .016 and ends[x][1][1] < ends[c][1][1]]
                if not nx: break
                c = min(nx, key=lambda x: np.linalg.norm(ends[x][0] - ends[c][1]))
        lay([i for i in hand if i not in used and P[i][:, 1].mean() > -.01], wr, ends[mc[2]][0], side, w_, at('metacarpal2' + q), thumb, wide=sc)
        fem, tib, fib, pat = box(-.48, .061, .06, .14, 0), box(-.914, -.475, .06, .11, 0), box(-.935, -.493, .10, .14, 0), box(-.488, -.443, .07, .12, 0); hip = P[fem][P[fem][:, 1] > .0]; hip = hip[abs(hip[:, 0]) < abs(hip[:, 0]).min() + .03].mean(0); kn = (low(P[fem], .02) + high(P[tib], .02)) / 2; an = low(P[tib], .02); h_, k_, a_ = at('upperleg01' + q), at('lowerleg01' + q), at('foot' + q); fw = at('toe2-1' + q) - a_; fw[1] = 0; fw = nz(fw); lat = g_ * np.cross([0, 1., 0], fw); lay([fem, pat], hip, kn, side, h_, k_, lat); lay([tib, fib], kn, an, side, k_, a_, lat)
        ft = [i for i, p in P.items() if p[:, 1].max() < -.90 and i not in (tib, fib)]; toe = np.array([.13 * g_, 0, .10]) - an * [1, 0, 1]; toe[1] = 0; toe = nz(toe); X1 = np.stack([g_ * np.cross([0, 1., 0], toe), [0, 1., 0], toe]); X2 = np.stack([lat, [0, 1., 0], fw]); sole = min(P[i][:, 1].min() for i in ft)
        for i in ft: m = G[lab == i]; p, ix = np.unique(m, return_inverse=True); x = (u[p] - an) @ X1.T * sc * .97 @ X2 + a_; x[:, 1] = .008 + (u[p][:, 1] - sole) * (a_[1] - .008) / (an[1] - sole); out.append((x, ix.reshape(-1, 3)))
    # the skull: as large and as nodding as leaves it under the skin all round
    R, c0 = HF; v, f, _ = al['core']; m = v[:, 1] > .74; f = f[m[f].all(1)]; u2, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True); G2 = inv.ravel()[f]; _, l2 = cc(coo_matrix((np.ones(3 * len(G2)), (G2.ravel(), np.roll(G2, 1, 1).ravel())), (len(u2), len(u2))), directed=False); w = np.bincount(l2[G2[:, 0]]).argmax(); G2 = G2[l2[G2[:, 0]] == w]; p, ix = np.unique(G2, return_inverse=True); q = u2[p]; mid = (q.min(0) + q.max(0)) / 2; q = q - mid; hd = (S.pos[:, 1] > c0[1] - .09) & (np.asarray(S.at['uv'])[:, 1] < .93); 
    def go(x, q=q): n = x[2]; T = np.array([[1, 0, 0], [0, np.cos(n), -np.sin(n)], [0, np.sin(n), np.cos(n)]]); return (q * x[3:6] @ T.T + [0, x[0], x[1]]) @ R.T + c0
    o_ = c0 + R @ np.array([0, .055, .0]); D_ = Mesh_(S.pos, S.idx); g0 = go([.045, .005, 0, sc * .95, sc * .95, sc * .95]) - o_; ra = np.linalg.norm(g0, axis=1); w_ = np.round(g0 / ra[:, None] * 9).astype(int); _, bin_ = np.unique(w_, axis=0, return_inverse=True); bin_ = bin_.ravel(); top = np.zeros(bin_.max() + 1); np.maximum.at(top, bin_, ra); dh = (g0 @ R) / ra[:, None]; few = q[(ra > top[bin_] - .0004) & ((dh[:, 1] > -.2) | (dh[:, 2] > .30))]; dh = dh[(ra > top[bin_] - .0004) & ((dh[:, 1] > -.2) | (dh[:, 2] > .30))]; heavy = 1 + 3. * ((dh[:, 1] < -.45) & (dh[:, 2] > .3)) + 1. * (dh[:, 2] > .75)   # (the chin and the brow say most; what looks down into the neck says nothing)   # (its outermost points, each way from the head's middle)
    def cover(x, q=few): z = go(x, q) - o_; l_ = np.linalg.norm(z, axis=1); d = z / l_[:, None]; return .5 - D_.hit(o_ + d * .5, -d) - l_   # (how far under the skin along the line from the middle)
    def cost(x): c_ = cover(x); return (np.maximum(0, .0045 - c_) ** 2).mean() * 4e6 + (heavy * np.maximum(0, c_ - .008)).sum() / heavy.sum() * 500 + 20 * x[2] ** 2 + 12 * ((np.array(x[3:6]) / sc - .97) ** 2).sum() + 60 * (x[3] / x[5] - 1) ** 2
    best = min((minimize(cost, [y, z, 0, sc, sc, sc], method='Nelder-Mead', options=dict(maxiter=1100, initial_simplex=np.array([[y, z, 0, sc, sc, sc]] * 7) + np.r_[np.zeros((1, 6)), np.diag([-.010, .010, .1, .05, .08, .05])])) for y in (.03, .055) for z in (.0, .02)), key=lambda a: a.fun); x = best.x; d = cover(x); print(k, 'skull', x.round(3), 'of', round(sc, 3), 'cover mm', np.round(1e3 * np.quantile(d, [0, .02, .5, .9]), 1)); out.append((go(x), ix.reshape(-1, 3)))
    o = np.cumsum([0] + [len(a) for a, _ in out]); V, T = np.concatenate([a for a, _ in out]), np.concatenate([b + n_ for (_, b), n_ in zip(out, o)]); N = np.zeros_like(V); m = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); [np.add.at(N, T[:, i], m) for i in range(3)]; N = nz(N); vol = (np.cross(V[T[:, 0]], V[T[:, 1]]) * V[T[:, 2]]).sum()
    if vol < 0: T, N = T[:, ::-1], -N
    dim = np.concatenate([np.full(len(a), .50 if np.ptp(a, 0).max() < .11 else .30 if a[:, 1].mean() > c0[1] - .1 else 0.) for a, _ in out]); D = Mesh_(S.pos, S.idx); inside = D.hit(V, np.tile([0, 0, 1.], (len(V), 1))) < 1; print(k, 'skeleton', len(out), 'pieces', len(T), 'triangles', 'span', V.min(0).round(2), V.max(0).round(2), 'under skin', round(float(inside.mean()), 3)); z = np.zeros(3 * len(T), np.uint32)
    if len(T) > tris: c_ = kit.simplify_attr(z, T.astype(np.uint32).ravel(), V.astype(np.float32), N.astype(np.float32), [.1, .1, .1], 3 * tris, .1); T = z[:c_].reshape(-1, 3)
    g_ = kit.cache_order(kit.tidy(kit.Mesh(V, T, N, dim=dim))); return g_, g_.at.pop('dim')
def balls(k, S, HF):   # what a hand or a pointer meets: a few balls a region, in the closed figure's own metres: [x, y, z, radius]
    J = B.figure(k)[1]; at = lambda n: np.array(J[n][2], float); R, c = HF; h = lambda *p: c + R @ np.array(p); y0, y1 = at('upperleg01.L')[1], at('neck01')[1]; X = B.bend(k)[0]; tr = S.pos[(np.asarray(S.at['arm']) < .3)]; o = dict(head=[[*h(0, .075, .0), .098], [*h(0, .02, .03), .070]], nose=[[*h(0, .030, .092), .024]])
    def across(f, g, n):   # places in the trunk's half depth at share f of its height, g of its half width to the left
        y = y0 + (y1 - y0) * f; q = tr[abs(tr[:, 1] - y) < .02]; m, w = (q[:, 0].max() + q[:, 0].min()) / 2, np.ptp(q[:, 0]) / 2; z = q[abs(q[:, 0] - m - g * w) < .03][:, 2]; return [m + g * w, y, (z.max() * .6 + z.min() * .4), n]
    o['chest'] = [across(.80, 0, .10), across(.72, .42, .09)]; o['ribs'] = [across(.72, -.45, .09), across(.55, -.48, .085)]; o['belly'] = [across(.42, 0, .10), across(.22, 0, .105)]; s, e, w, f = at('upperarm01.R'), at('lowerarm01.R'), at('wrist.R'), at('finger3-2.R'); o['arm'] = [[*(s * .8 + e * .2), .062], [*(s * .35 + e * .65), .055], [*(e * .75 + w * .25), .050], [*(e * .2 + w * .8), .042], [*(w * .4 + f * .6), .055]]
    return {n: [[round(float(x), 4) for x in b] for b in v] for n, v in o.items()}
def turned_(axis, a): x, y, z = nz(np.array(axis, float)); K_ = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + np.sin(a) * K_ + (1 - np.cos(a)) * K_ @ K_
def parted(S, fns, kit):   # the figure's skin with a corner wherever an edge crosses an opening's last line, so that the cut runs along the line and not along the skin's own triangles
    for q, f in enumerate(fns):
        arm = np.asarray(S.at['arm']); T = f(S.pos, arm); E = np.sort(np.concatenate([S.idx[:, [0, 1]], S.idx[:, [1, 2]], S.idx[:, [2, 0]]]), 1); E = np.unique(E[(T[E[:, 0]] < 1) != (T[E[:, 1]] < 1)], axis=0); n = len(S.pos)
        if not len(E): continue
        a, b = np.where((T[E[:, 0]] < 1)[:, None], E, E[:, ::-1]).T; lo, hi = np.zeros(len(E)), np.ones(len(E))
        for _ in range(11): u = (lo + hi) / 2; t = f(S.pos[a] + (S.pos[b] - S.pos[a]) * u[:, None], arm[a] + (arm[b] - arm[a]) * u); lo, hi = np.where(t < 1, u, lo), np.where(t < 1, hi, u)
        u = np.clip((lo + hi) / 2, .01, .99); mix = lambda v: np.concatenate([v, (v[a].T * (1 - u) + v[b].T * u).T]); at = {x: mix(np.asarray(v)) for x, v in S.at.items() if x != 'line'}; ln = np.asarray(S.at['line']) if 'line' in S.at else np.zeros((n, 4)); mid = np.where(ln[a] == ln[b], ln[a], 0); at = {x: np.concatenate([v, v[n:]]) for x, v in at.items()}; go, stay = mid.copy(), mid.copy(); go[:, q], stay[:, q] = .999, 1.05; at['line'] = np.concatenate([ln, go, stay]); h = len(E); two = lambda v: (lambda w: np.concatenate([w, w[n:]]))(mix(v)); no = {(int(x), int(y)): n + i for i, (x, y) in enumerate(E)}; key = lambda x, y: no.get((x, y) if x < y else (y, x)); cut = set(E.ravel().tolist()); m = np.isin(S.idx, E).sum(1) >= 2; out = []
        for tri in S.idx[m].tolist():
            c = [key(tri[i], tri[(i + 1) % 3]) for i in range(3)]; w = [i for i in range(3) if c[i] is None]
            if len(w) == 3: out.append(tri); continue
            i = w[0]; x, y, z = tri[i], tri[(i + 1) % 3], tri[(i + 2) % 3]; d, e = c[(i + 1) % 3], c[(i + 2) % 3]; o1, o2 = (0, h) if T[z] < 1 else (h, 0); out += [[z, e + o1, d + o1], [x, y, d + o2], [x, d + o2, e + o2]]   # (x and y lie on one side, z on the other)
        print('   parted along opening', q, len(S.idx), 'to', len(S.idx) - int(m.sum()) + len(out), 'triangles'); S = kit.Mesh(two(S.pos), np.concatenate([S.idx[~m], np.array(out, np.int64)]), nz(two(S.nrm)), **at)
    return kit.cache_order(S)
def opened(k, forms, kit):   # a figure's openings, as the story's file has them: the rings, each form's stages, the picture of the ribs, the arm's muscles, the head's middle
    S = forms[0]; a = np.asarray(S.at['arm']); tr = a[S.idx].max(1) < .4; HF = head_frame(k); R0, c0 = HF; fit = {}
    R, T, fam, F = trunk(k, S, tr, organs(k)); pic, box = ribs(k, F, S); c = [float(np.interp(1.1, np.arange(41) * B.STEP, B.bend(k)[0])), 1.1, 0.]; Rs, sts, cap, vt = skull(k, S, HF); Rh, sth, prof = middle(k, S, HF); Ra, sta, G, lim = arm(k, S); M_ = Mesh_(S.pos, S.idx); S0 = S; S = parted(S, [lambda p, a: trunk_stage(p, S0, fam, F, M_), lambda p, a: sts(p), lambda p, a: sth(p), sta], kit); ln = S.at.pop('line') if 'line' in S.at else np.zeros((len(S.pos), 4)); at_line = ln; forms[0] = S; T = trunk_stage(S.pos, S0, fam, F, M_); gone = buried(S); print(k, 'buried', round(float((gone > .9).mean()), 3)); mids = [c, c0.tolist(), c0.tolist(), G['mid'](np.array([G['te']]))[0].tolist()]; ring = np.zeros((4, NO, NU, 12), np.int16)
    for i, (Q, m) in enumerate(zip((R, Rs, Rh, Ra), mids)): Q = Q.copy(); Q[:, :, :3] = (Q[:, :, :3] - m) / .5; Q[:, :, 3:6] /= .1; ring[i] = np.round(np.clip(Q, -1, 1) * 32767)
    # the ring runs so that the wall's front is its front (sets/shell.js draws no backs), and the light that comes in through the opening: the skin that is gone by then throws no shadow
    sign = [int(np.sign((np.cross(np.roll(Q[-1, :, :3], -1, 0) - np.roll(Q[-1, :, :3], 1, 0), Q[-1, :, 3:6]) @ np.array(d, float)).sum())) for Q, d in ((R, [0, 0, 1]), (Rs, cap['up']), (Rh, R0[:, 0]), (Ra, G['d0']))]; ts = (T, sts(S.pos), sth(S.pos), sta(S.pos, np.asarray(S.at['arm'])))
    for i, (Q, t, first, up) in enumerate(zip((R, Rs, Rh, Ra), ts, (-1, -2, -3, -1), ([0, 0, 1], cap['up'], R0[:, 0], G['d0']))):
        for j, o in enumerate(np.linspace(0, 1, NO)):
            C, E = Q[j, :, :3], Q[j, :, 3:6]; b = np.arange(NU); b2 = (b + 1) % NU; band = np.concatenate([np.c_[b, b2, b + NU], np.c_[b2, b2 + NU, b + NU]]) + len(S.pos); M2 = Mesh_(np.concatenate([S.pos, C, C + E]), np.concatenate([S.idx[(np.maximum(t, 0)[S.idx] >= o - 1e-6).all(1)], band])); ring[i, j, :, 8:12] = np.round(32767 * np.clip(lit(M2, C, E, first, np.array(up, float)), 0, 1))
        if sign[i] > 0: ring[i], sign[i] = ring[i][:, ::-1].copy(), -1
        print(k, 'wall', i, 'lit at half and full', ring[i, [8, 16], :, 8:12].mean((1, 2)).round(-1) / 32767)
    st = []
    for g in forms: t = np.stack([T, sts(g.pos), sth(g.pos), sta(g.pos, np.asarray(g.at['arm']))], 1); t = np.where(ln > 0, ln, np.where(t >= 1, np.maximum(t, 1.05), np.minimum(t, .999))); st.append(np.round(np.clip(t / 2, 0, 1) * 65535).astype(np.uint16))
    X, I, N, red, bone, ao, uv = G['made']; col = np.array([.56, .42, .35]) * (1 - red[:, None]) + np.array([.27, .046, .034]) * red[:, None]; col = col * (1 - bone[:, None]) + np.array([.66, .54, .38]) * bone[:, None]; o = np.zeros(3 * len(I), np.uint32); z = kit.simplify_attr(o, I.astype(np.uint32).ravel(), X.astype(np.float32), np.c_[N, red, ao].astype(np.float32), [.3, .3, .3, .2, .1], 3 * 9000, .5); M = {'arm': kit.cache_order(kit.tidy(kit.Mesh(X, o[:z].reshape(-1, 3), N, uv=uv, col=col, rough=.5 - .1 * red, ao=ao, thin=red * 0)))}; join = []
    halves, pal = plate(k, HF, prof, S)
    for X, I, col, bk, kd, gv in halves:
        N = np.zeros_like(X); n = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); [np.add.at(N, I[:, q], n) for q in range(3)]; N = nz(N); first = not join; flat = first or len(join) == 2
        if flat: N[:] = [1, 0, 0]; I = np.where((n[:, 0] < 0)[:, None], I[:, ::-1], I)
        W = np.concatenate([N * .5, np.sqrt(np.clip(col[:, :3], 0, 1))], 1).astype(np.float32); o = np.zeros(3 * len(I), np.uint32); z = kit.simplify_attr(o, I.astype(np.uint32).ravel(), X.astype(np.float32), W, [.4, .4, .4, .5, .5, .5], 3 * (7000 if first else 3500), .02 if len(join) < 2 else 1e-5); join.append(kit.tidy(kit.Mesh(X @ R0.T + c0, o[:z].reshape(-1, 3), N @ R0.T, col=col[:, :3] ** 2, rough=col[:, 3], ao=bk[:, 0], uv=np.stack([(gv[:, 0] + 10) / 24.5, (gv[:, 1] + 20) / 38], 1), kind=np.c_[kd, kd * 0, kd * 0, kd * 0])))
    ln, at = lining(k, S, F, fam, kit); ln.at['at'] = at; ln = kit.cache_order(ln); at = ln.at.pop('at'); st.append(np.round(np.clip(np.stack([at, at * 0 + 2, at * 0 + 2, at * 0 + 2], 1) / 2, 0, 1) * 65535).astype(np.uint16)); M['lining'] = ln; M['bones'], dim = skeleton(k, S, HF, kit); M['far'], gf = plain(S, gone, kit, 21000, 'far'); M['night'], _ = plain(S, gone, kit, 9000, 'back', True, HF, B.WHO[k]['head']['size'], k); b_ = M['bones']; o_ = np.zeros(b_.idx.size, np.uint32); z_ = kit.simplify_attr(o_, b_.idx.astype(np.uint32).ravel(), b_.pos.astype(np.float32), np.c_[b_.nrm, dim].astype(np.float32), [.1] * 3 + [.02], 3 * 5000, .05); f_ = kit.cache_order(kit.tidy(kit.Mesh(b_.pos, o_[:z_].reshape(-1, 3), b_.nrm, dim=dim))); df = f_.at.pop('dim'); M['bones1'] = f_; hid = [np.round(255 * np.asarray(a)).astype(np.uint8) for a in (gone, dim, gf, df)]; line = {n: rows(m) for n, m in (('', S), ('bones', M['bones']), ('far', M['far']), ('night', M['night']), ('bones1', f_))}; print('   bones, far', len(f_.idx), 'triangles'); M['head'] = kit.cache_order(kit.join(join)); M['vault'] = kit.cache_order(kit.Mesh(vt[0], vt[1], vt[2], col=np.tile([.50, .34, .30], (len(vt[0]), 1)), rough=np.full(len(vt[0]), .5), ao=vt[4], key=vt[3] / 2)); print(k, 'plate', len(M['head'].idx), 'triangles; arm', len(M['arm'].idx))
    # how head and forearm move: the head straightens as it is cut, the forearm lifts as the arm opens
    ang = np.arccos(np.clip((np.trace(R0) - 1) / 2, -1, 1)); ax = np.array([R0[2, 1] - R0[1, 2], R0[0, 2] - R0[2, 0], R0[1, 0] - R0[0, 1]]) / max(2 * np.sin(ang), 1e-9); J = B.figure(k)[1]; el = G['mid'](np.array([G['te']]))[0]; low = nz(G['J'][2] - G['J'][1]); hinge = nz(np.cross(low, nz(np.array([.22, 0, 1.])))); lift = np.radians(58)
    move = dict(head=[*c0.tolist(), *(-ax * ang).tolist(), float(J['neck01'][2][1]), float(c0[1] - .01)], arm=[*el.tolist(), *(hinge * lift).tolist(), *low.tolist()])
    fit = dict(head=dict(at=c0.round(5).tolist(), turn=R0.round(5).tolist(), about='q = turn * p + at takes a place of the straight head (from its bone; x its left, y up, z its front) into the figure'), brain=brain(k, S, HF), skull=dict(at=np.round(cap['at'], 5).tolist(), up=np.round(cap['up'], 5).tolist(), wall=.0153, about='the opened skull: its rim lies in the plane through at, square to up; the bone wall is so thick with skin and hair'), lifted=dict(elbow=el.round(5).tolist(), axis=hinge.round(5).tolist(), degrees=58, about='w_arm, m_arm at 1: the forearm has turned so far about the elbow'))
    fit['palate'] = dict(at=(c0 + [0, pal[1], pal[0]]).round(4).tolist(), out=[1, 0, 0], note='the soft palate, in the middle plane of the head cut open and standing straight (w_head, m_head at .5 and more); seen from the left')
    fit['tall'] = round(float(S.pos[:, 1].max()), 3)   # (as they stand, hair and all)
    hem = np.full(len(S.pos), 65535, np.uint16); from scipy.spatial import cKDTree; C_ = R[-1, :, :3]; C_ = np.concatenate([C_ + (np.roll(C_, -1, 0) - C_) * u for u in np.arange(8) / 8]); hd = np.where(np.minimum(T, np.where(at_line[:, 0] > 0, at_line[:, 0], 9)) < 1, 0, cKDTree(C_).query(S.pos)[0]); hem[:] = np.round(np.clip(hd, 0, .0655) * 1e6)   # (how far each place lies outside the opened trunk's line, micrometres: the cloth ends before it)
    return ring, st, hid, pic, hem, M, dict(balls=balls(k, S, HF), ribs=box, mid=mids, sign=sign, move=move, axes=np.round(R0.T.ravel(), 5).tolist(), neck=pal[2], rows=line, front=[[round(float(x), 4) for x in q] for q in F[::8]]), fit
if __name__ == '__main__':
    import pickle
    sys.path.insert(0, os.path.join(B.HERE, '../../../../tools/forms'))
    for k in sys.argv[1] if len(sys.argv) > 1 else 'wm': import kit; opened(k, pickle.load(open(os.path.join(os.environ['SHELL_TMP'], f'made-{k}.pkl'), 'rb'))[0])
