"""The opened upper arm, one muscle behind the other: data/mu_arm.bin (sets/mu_arm.js); where every number comes from: notes/mu_arm.md.
usage: INSIDE_BP3D=<folder> node tools/forms/python.mjs packages/inside/src/models/mu_arm.py
The shapes are the right arm of BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0: every muscle, the bones, the brachial artery and the veins under the skin (PART: its element files). Made here: how they are bent and drawn out into
the two figures' own arms (the elbow turned, all brought right under the figure's own skin), where flesh goes over into sinew, the nerve beside the artery. The frame is the branch's: millimetres, x across the right arm (under nought: away from the
body), y up along it, z out of it; the front of the biceps at the origin, as in models/mu_cut.py, whose cut goes through it at y = 0: there, and a finger's breadth to each side, the biceps is that script's own body (44 by 29 mm).
One mesh, two sets of places: hers, and his (the array arm_m), corner for corner. When shell.bin's arms change this runs again."""
import os, sys, gzip, json, struct; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(HERE)
from organs_base import *
from scipy.interpolate import CubicSpline, RegularGridInterpolator
from scipy.ndimage import gaussian_filter, gaussian_filter1d, maximum_filter, maximum_filter1d
from scipy.sparse import coo_matrix
from scipy.spatial.transform import Rotation
FAT = dict(w=4.6, m=4.6)          # the fat under the skin, mm, where the arm is opened (hers and his: thinner than in life at her age, so that the window shows the muscle and not its cushion)
AX, AZ, BROAD = 22.12, 14.62, dict(w=1., m=1.26)     # half the biceps's breadth and depth at the cut (models/mu_cut.py, `rim`); his is so much larger from afar (MU.broad, sets/mu_arm.js: he comes down to the cut's own size on the way in)
PART = dict(hum='FJ3368', rad='FJ3349', uln='FJ3391', long='FJ1478', short='FJ1512', brach='FJ1486', cora='FJ1488', trl='FJ1477', trlong='FJ1479', trm='FJ1480', dela='FJ1467', delc='FJ1468', dels='FJ1513', brad='FJ1487', ecrl='FJ1490', ecrb='FJ1489', edc='FJ1492', edm='FJ1491', ecu='FJ1472', ecuu='FJ1517',
    pth='FJ1474', ptu='FJ1516', fcr='FJ1496', pl='FJ1502', fcu='FJ1473', fcuu='FJ1518', fds='FJ1475', fdsr='FJ1499', sup='FJ1505', anc='FJ1485', apl='FJ1484', art='FJ2271', cep='FJ2272', bas='FJ2270', mcv='FJ2287')
BONE, VEIN = ('hum', 'rad', 'uln'), ('cep', 'bas', 'mcv'); B3 = Parts3D(); raw = {k: B3.one(v)[1:] for k, v in PART.items()}

# ------------------------------------------------------------------ the figures' arms --
b_ = gzip.decompress(open(data_file(__file__, 'shell'), 'rb').read()); k_ = struct.unpack('<I', b_[4:8])[0]; H_ = json.loads(b_[8:8 + k_]); BASE = (8 + k_ + 3) // 4 * 4; SITE = {w: np.array(FIT[w]['site']['muscle']['at']) for w in 'wm'}
arr = lambda e: np.frombuffer(b_, dict(u8='u1', u16='<u2', s16='<i2', u32='<u4', f32='<f4')[e[2]], e[1], BASE + e[0])
def joints(w):
    m = H_['meta'][w]['move']['arm']; el, hinge, fore = (np.array(m[i:i + 3]) for i in (0, 3, 6)); a = {k: (np.array(v) - SITE[w]) * 1000 for k, v in FIT[w]['arm'].items()}; E = (el - SITE[w]) * 1000; return a['shoulder'], E, E + Rotation.from_rotvec(hinge).apply(a['wrist'] - E), el, hinge, fore
def lifted(w, p, arm=1.): _, _, _, el, hinge, fore = joints(w); q = ((p - el) @ fore + .04).clip(0, .08) / .08; return (el + Rotation.from_rotvec(hinge[None] * (q * q * (3 - 2 * q) * arm)[:, None]).apply(p - el) - SITE[w]) * 1000     # (as sets/shell.js, sway)
def skin(w):
    """The figure's skin round the right arm, the forearm lifted, in the branch's frame; whether a corner is the arm's; how far its opening must go to reach it (0 to 1; over 1: it stays)."""
    l = H_['meshes'][w][0]; A = {n: arr(e) for n, e in l['arrays'].items()}; p = A['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]) + np.array(l['box'][0]); I = A['index'].astype(np.int64).reshape(-1, 3)
    arm = A['aBake'].reshape(-1, 4)[:, 1] / 255; return lifted(w, p, arm), I, arm, arr(H_['arrays'][w + '_stage0']).reshape(-1, 4)[:, 3] / 32767.5, A['aBake'].reshape(-1, 4)[:, 0] / 255
def ring(w):
    """The window's own edge when it stands open: 192 places."""
    r = arr(H_['arrays'][w + '_ring']).reshape(4, 17, 192, 12)[3, 16] / 32767; return lifted(w, r[:, :3] * .5 + np.array(H_['meta'][w]['mid'])[3])

# --------------------------------------------------- the atlas's arm, and how it goes into theirs --
hum, rad, uln = (raw[k][0] for k in BONE)
def middle(P): s = np.linalg.lstsq(np.c_[2 * P, np.ones(len(P))], (P ** 2).sum(1), rcond=None)[0]; return s[:3]     # (of the ball the upper arm's bone ends in)
S0 = middle(hum[(hum[:, 1] > 1300) & (hum[:, 0] > -172)]); q_ = hum[(hum[:, 1] > 1040) & (hum[:, 1] < 1070)]; inn, out_ = q_[q_[:, 0].argmax()], q_[q_[:, 0].argmin()]; E0 = np.array([(inn[0] + out_[0]) / 2, 1046, hum[hum[:, 1] < 1046][:, 2].mean()]); W0 = (rad[rad[:, 1] < 818].mean(0) + uln[uln[:, 1] < 818].mean(0)) / 2
def frame(S, E, h): u = norm(E - S); h = h * (1 if h[0] < 0 else -1); l = norm(h - u * (h @ u)); n = np.cross(l, u); n = n * (1 if n[2] > 0 else -1); return np.stack([u, l, n])     # (down the arm, to its outer side, to the front)
A0 = frame(S0, E0, out_ - inn); f0 = norm(A0 @ (W0 - E0))
def mapping(w):
    S, E, W, _, h, _ = joints(w); A = frame(S, E, h); f1 = norm(A @ (W - E)); ku, kf = np.linalg.norm(E - S) / np.linalg.norm(E0 - S0), np.linalg.norm(W - E) / np.linalg.norm(W0 - E0); ax = np.cross(f0, f1); r = norm(ax) * np.arccos(np.clip(f0 @ f1, -1, 1)); bis = norm(np.array([1, 0, 0]) + f0)
    def go(P): c = (P - E0) @ A0.T; k = smoothstep(-45, 45, c @ bis)[:, None]; t = (c @ f0)[:, None]; q = c * [ku, 1, 1] * (1 - k) + (c + f0 * t * (kf - 1)) * k; return E + Rotation.from_rotvec(r * k).apply(q) @ A
    line = np.r_[S0 + (E0 - S0) * np.linspace(-.35, 1, 300)[:, None], E0 + (W0 - E0) * np.linspace(0, 1, 300)[1:, None]]; C = gaussian_filter1d(go(line), 8, axis=0, mode='nearest'); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; L -= L[np.argmin(np.linalg.norm(C - S, axis=1))]
    T = norm(np.gradient(C, axis=0)); l = norm(A[1] - T * (T @ A[1])[:, None]); n = np.cross(l, T); n *= np.sign(n[150, 2]); return go, dict(C=C, L=L, T=T, lat=l, n=n, te=float(L[np.argmin(np.linalg.norm(C - E, axis=1))]))
along = lambda ax, t, k: np.stack([np.interp(t, ax['L'], ax[k][:, j]) for j in range(3)], -1)
def polar(P, ax): i = cKDTree(ax['C']).query(P)[1]; d = P - ax['C'][i]; t = ax['L'][i] + (d * ax['T'][i]).sum(1); return t, np.arctan2((d * ax['lat'][i]).sum(1), (d * ax['n'][i]).sum(1)), np.linalg.norm(P - along(ax, t, 'C'), axis=1)     # (along the arm's own bent line, round it from the front to the outer side, out from it)
NT, NA = 240, 72; TH = np.linspace(-np.pi, np.pi, NA, endpoint=False)
def far_out(M, ax, ts, first, reach=130.):
    """How far from that line a mesh lies: its first wall from within, or its last."""
    sc = Scene([M]); C, l, n = (along(ax, ts, k) for k in ('C', 'lat', 'n')); D = np.cos(TH)[None, :, None] * n[:, None] + np.sin(TH)[None, :, None] * l[:, None]; O = np.broadcast_to(C[:, None], D.shape).reshape(-1, 3); D = norm(D.reshape(-1, 3))
    d = sc.e.run(O.astype(F), D.astype(F), query='DISTANCE') if first else reach - sc.e.run((O + D * reach).astype(F), (-D).astype(F), query='DISTANCE'); return np.where((d > 1e29) | (d < -1e29) | (d <= 0), np.nan, d).reshape(len(ts), NA)
RIM = ('nearest', 'wrap')
def whole(r, lo):
    m, q = np.nan_to_num(r), np.isfinite(r).astype(float); a, b = gaussian_filter(m, (5, 3), mode=RIM), gaussian_filter(q, (5, 3), mode=RIM); return np.where(q > 0, r, np.where(b > .02, a / np.maximum(b, .02), lo))
def weld(V, T, e=.02): _, f, i = np.unique(np.round(V / e).astype(np.int64), axis=0, return_index=True, return_inverse=True); T = i.ravel()[T]; return V[f], T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
def halve(V, T): e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, i = np.unique(e, axis=0, return_inverse=True); x, y, z = i.ravel().reshape(3, -1) + len(V); a, b, c = T.T; return np.concatenate([V, V[u].mean(1)]), np.concatenate([np.c_[a, x, z], np.c_[x, b, y], np.c_[z, y, c], np.c_[x, y, z]])
def smooth(V, T, n=6):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(V),) * 2).tocsr(); A.data[:] = 1; d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)[:, None]
    for _ in range(n):
        for k in (.5, -.53): V = V + k * (A @ V / d - V)
    return V
CUT_ = {}
for k, (V, T) in raw.items():
    V, T = weld(V, T); e = np.linalg.norm(V[T[:, 0]] - V[T[:, 1]], axis=1).mean()
    for _ in range(0 if k in VEIN or k == 'art' else 2 if e > 3.2 else 1): V, T = halve(V, T)
    CUT_[k] = (smooth(V, T, 3 if k in VEIN or k == 'art' else 8), T)
def into(w):
    """All parts in a figure's arm: drawn out from the arm's line until the muscles lie right under the figure's fat; {name: corners}, and what carries them."""
    go, ax = mapping(w); P = {k: go(V) for k, (V, T) in CUT_.items()}; te = ax['te']; ts = np.linspace(-60, ax['L'][-1] - 4, NT); V, I, arm, _ = skin(w)[:4]; ok = (arm > .5)[I].all(1); solid_ = join([Mesh(P[k], CUT_[k][1]) for k in P if k not in VEIN])
    b2 = dict(ax); b2['C'] = ax['C'] - ax['n'] * ((8. if w == 'w' else 2.) * np.clip(1 - (ax['L'] / te - .55) ** 2 / .36, 0, 1))[:, None]     # (their arms are fuller in front, or behind, than the atlas's)
    rs = far_out(Mesh(V, I[ok]), b2, ts, True); rs = whole(np.where(rs > 95, np.nan, rs), 45.); re = far_out(solid_, ax, ts, False); env = whole(np.where(re < 4, np.nan, re), 30.); env = gaussian_filter(maximum_filter(env, (5, 13), mode=RIM), (3., 2.5), mode=RIM); f = FAT[w] + 1.0
    k = np.clip(gaussian_filter(rs - f, (2.5, 2.), mode=RIM) / env, .5, 1.7); lim = gaussian_filter(rs, .8, mode=RIM) - f + .8; k[ts < 18] = k[np.argmin(abs(ts - 18))]; per = lambda a: RegularGridInterpolator((ts, np.r_[TH, np.pi]), np.c_[a, a[:, :1]], bounds_error=False, fill_value=None); K, Lm, Rs = per(k), per(lim), per(rs); O = {}
    for n, p in P.items():
        t, a, r = polar(p, ax); u = np.stack([t.clip(ts[0], ts[-1]), a], 1); r2 = r * K(u); cap = Rs(u) - 3.0 if n in VEIN else Lm(u); r2 = np.where(r2 > cap - 3, cap - 3 * np.exp(-np.maximum(r2 - cap + 3, 0) / 3), r2); C, l, nn, T = (along(b2, t, q) for q in ('C', 'lat', 'n', 'T')); O[n] = C + (t - t.clip(b2['L'][0], b2['L'][-1]))[:, None] * T + (nn * np.cos(a)[:, None] + l * np.sin(a)[:, None]) * r2[:, None]
    return O, b2
ARM = {w: into(w) for w in 'wm'}; say('the arm lies in both'); REACH = {w: a[1]['L'][-1] - 14 for w, a in ARM.items()}

# ------------------------------------------------------------------------------------- the biceps --
Y = np.r_[np.linspace(-99, -12, 34), -9.6, -7.4, -5.4, -3.8, -2.5, -1.5, -.7, 0.]; Y = np.r_[Y, -Y[Y > -11][::-1][1:], np.linspace(12, 66, 21)]; NS = 88; J0 = int(np.argmin(abs(Y))); PH = np.linspace(0, 2 * np.pi, NS, endpoint=False) - np.pi / 2     # (its rows, close together at the cut; round it from the back)
YM = Y + (joints('m')[1][1] + (Y - joints('w')[1][1]) * np.linalg.norm(joints('m')[1] - joints('m')[0]) / np.linalg.norm(joints('w')[1] - joints('w')[0]) - Y) * smoothstep(14, 60, np.abs(Y))     # (his arm is longer: his rows)
def biceps(w):     # (as rows round its middle, from the atlas's two heads; at the cut the body of models/mu_cut.py)
    Y = YM if w == 'm' else globals()['Y']
    P = ARM[w][0]; M = join([Mesh(P[k], CUT_[k][1]) for k in ('long', 'short')]); p = M.pos; box = np.array([[q[:, 0].min(), q[:, 0].max(), q[:, 2].min(), q[:, 2].max()] for q in (p[abs(p[:, 1] - y) < 2.5] for y in Y)]); box = gaussian_filter1d(box, 1.6, axis=0, mode='nearest'); c = np.stack([(box[:, 0] + box[:, 1]) / 2, (box[:, 2] + box[:, 3]) / 2], 1); hx, hz = (box[:, 1] - box[:, 0]) / 2, (box[:, 3] - box[:, 2]) / 2
    D = np.stack([np.cos(PH), np.zeros(NS), np.sin(PH)], 1); D = np.broadcast_to(D, (len(Y), NS, 3)).reshape(-1, 3); O = np.repeat(np.stack([c[:, 0], Y, c[:, 1]], 1), NS, 0); r = 80 - Scene([M]).e.run((O + D * 80).astype(F), (-D).astype(F), query='DISTANCE'); r = np.where((r < .3) | (r > 79), np.nan, r).reshape(len(Y), NS)
    for j in range(len(Y)): ok = np.isfinite(r[j]); r[j] = np.interp(PH, PH[ok], r[j][ok], period=2 * np.pi)
    r = gaussian_filter(r, (1.0, .8), mode=RIM); x, z = np.cos(PH)[None] * r, np.sin(PH)[None] * r
    # his is broader than what the cut shows: drawn a little smaller, from its front backwards, and more so toward the cut
    q = 1 - (1 - np.minimum(1, BROAD[w] * (24.5 + .05 * np.abs(Y)) / hx)[:, None]) * (1 - smoothstep(34, 62, np.abs(Y)))[:, None]; q = gaussian_filter1d(q, 2, axis=0, mode='nearest'); x, z = x * q, z * q + (hz[:, None] * (1 - q)); X, Z = c[:, :1] + x, c[:, 1:] + z
    s = BROAD[w] * (1 - .30 * (np.abs(Y) / 78) ** 2); e = np.arctan2(np.sin(PH) / AZ, np.cos(PH) / AX); ex, ez = np.cos(e)[None] * (AX * s)[:, None], np.sin(e)[None] * (AZ * s)[:, None] - AZ * BROAD[w]; g = (1 - smoothstep(12, 52, np.abs(Y)))[:, None]; X, Z = X * (1 - g) + ex * g, Z * (1 - g) + ez * g; return X, Z, hx * q[:, 0], Z.min(1) - (c[:, 1] - hz)
def biceps_mesh():
    B_ = {w: biceps(w) for w in 'wm'}
    for w in 'wm':     # (the muscle under it comes up to its back where it was made thinner)
        p = ARM[w][0]['brach']; up = np.interp(p[:, 1], YM if w == 'm' else Y, gaussian_filter1d(np.maximum(B_[w][3], 0), 2)); lo, hi = (np.array([np.percentile(p[abs(p[:, 1] - y) < 6, 2], q) for y in np.linspace(-90, 40, 27)]) for q in (15, 95)); g = np.linspace(-90, 40, 27); a = np.clip((p[:, 2] - np.interp(p[:, 1], g, lo)) / np.maximum(np.interp(p[:, 1], g, hi) - np.interp(p[:, 1], g, lo), 3), 0, 1.1); p[:, 2] += up * a * .92
    i = (np.arange(len(Y) - 1)[:, None] * (NS + 1) + np.arange(NS)[None]).ravel(); I = np.concatenate([np.stack([i, i + NS + 1, i + 1], 1), np.stack([i + 1, i + NS + 1, i + NS + 2], 1)]); j9 = np.r_[np.arange(NS), 0]; pos = {}
    for w, (X, Z, hx, _) in B_.items(): pos[w] = np.stack([X[:, j9], np.broadcast_to((YM if w == 'm' else Y)[:, None], X[:, j9].shape), Z[:, j9]], -1).reshape(-1, 3)
    n = len(Y) * (NS + 1); hx = B_['w'][2]; u = np.broadcast_to(np.arange(NS + 1)[None] * 113. / NS, (len(Y), NS + 1)).ravel(); a9 = PH[j9]
    end = -61 + 9 * np.cos(a9 - np.pi / 2) + 4.5 * np.sin(3 * a9 + 1) + 3 * np.sin(5 * a9 + .4); red = smoothstep(end[None] - 13, end[None] + 11, Y[:, None]).ravel(); at = dict(uv=np.stack([u, np.repeat(Y, NS + 1)], 1), kind=np.stack([np.full(n, 8.), red * 255, np.full(n, 77.), np.zeros(n)], 1)); out = []
    N = {w: Mesh(p.astype(F), I).nrm.reshape(len(Y), NS + 1, 3) for w, p in pos.items()}
    for w in N: a = norm(N[w][:, 0] + N[w][:, -1]); N[w][:, 0] = N[w][:, -1] = a
    up = I.reshape(-1) // (NS + 1); up = up.reshape(-1, 3).min(1) >= J0
    for ok, kd in ((~up, 8.), (up, 7.)): m = Mesh(pos['w'].astype(F), I[ok], N['w'].reshape(-1, 3).astype(F), pm=pos['m'].astype(F), nm=N['m'].reshape(-1, 3).astype(F), **at); m.at['kind'] = m.at['kind'].copy(); m.at['kind'][:, 0] = kd; out.append(tidy(m))
    return out

# ----------------------------------------------------------------------------- all the other parts --
def fibres(p, ax, flat=False):
    """A part's own line through its middle; for each corner how far along it and how far round it (mm), how thick the part is there against its thickest."""
    t, _, _ = polar(p, ax); lo, hi = np.percentile(t, [.2, 99.8]); b = np.linspace(lo, hi, max(8, int((hi - lo) / 6))); i = np.clip(np.searchsorted(b, t) - 1, 0, len(b) - 2); c = np.stack([np.bincount(i, p[:, k], len(b) - 1) / np.maximum(np.bincount(i, minlength=len(b) - 1), 1) for k in range(3)], 1); ok = np.bincount(i, minlength=len(b) - 1) > 3; m = (b[1:] + b[:-1]) / 2; c = np.stack([np.interp(m, m[ok], c[ok, k]) for k in range(3)], 1); c = gaussian_filter1d(c, 1.5, axis=0, mode='nearest')
    C = np.stack([np.interp(t, m, c[:, k]) for k in range(3)], 1); T = norm(np.gradient(c, axis=0)); O = norm(c - along(ax, m, 'C') + along(ax, m, 'n') * 1e-3); O = norm(O - T * (O * T).sum(1)[:, None]); O = norm(gaussian_filter1d(O, 2, axis=0, mode='nearest')); To = np.stack([np.interp(t, m, T[:, k]) for k in range(3)], 1); Oo = np.stack([np.interp(t, m, O[:, k]) for k in range(3)], 1); S = np.cross(Oo, To); d = p - C; x, z = (d * S).sum(1), (d * Oo).sum(1); r = np.hypot(x, z); th = np.arctan2(x, z)     # (nought: outwards; the seam lies at its back)
    rr = np.sqrt(np.bincount(i, r * r, len(b) - 1) / np.maximum(np.bincount(i, minlength=len(b) - 1), 1)); rr = gaussian_filter1d(np.interp(m, m[ok], rr[ok]), 1.2, mode='nearest'); return t, th, np.interp(t, m, rr) / rr.max(), float(np.percentile(rr, 75))
def part(name, kind, tris, sinew=(.30, .58), chance=0.):
    T = CUT_[name][1]; pw, pm = ARM['w'][0][name], ARM['m'][0][name]; t, th, thick, R9 = fibres(pw, ARM['w'][1]); red = np.zeros(len(pw)) if kind in (2, 4) else smoothstep(*sinew, thick); red = np.maximum(red, .9 * smoothstep(t[thick > .95].mean() + 6, t[thick > .95].mean() - 6, t)) if kind == 0 and name != 'cora' else red; m = Mesh(pw.astype(F), T.copy())
    if ((np.cross(pw[T[:, 1]] - pw[T[:, 0]], pw[T[:, 2]] - pw[T[:, 0]]) * (pw[T].mean(1) - pw.mean(0))).sum() < 0): T = T[:, ::-1]; m = Mesh(pw.astype(F), T.copy())
    n = len(pw); m.set(pm=pm.astype(F), nm=Mesh(pm.astype(F), T).nrm, uv=np.stack([th * R9, t], 1).astype(F), kind=np.stack([np.full(n, float(kind)), red * 255, np.full(n, chance * 255), np.zeros(n)], 1))
    o = np.zeros(m.idx.size, np.uint32); z = simplify_attr(o, m.idx.astype(np.uint32).ravel(), m.pos, np.c_[m.nrm, red, m.at['nm']].astype(F), [.35, .35, .35, .4, .2, .2, .2], 3 * tris, .2); m = tidy(Mesh(m.pos, o[:z].reshape(-1, 3).astype(np.int64), m.nrm, **m.at))
    # (a triangle over the seam gets corners of its own)
    a = m.at['uv'][m.idx][:, :, 0]; over = np.ptp(a, axis=1) > np.pi * R9
    if over.any():
        I = m.idx.copy(); q = I[over]; mv = (m.at['uv'][q][:, :, 0] < 0); w_ = np.unique(q[mv]); new = np.full(len(m.pos), -1); new[w_] = len(m.pos) + np.arange(len(w_)); q[mv] = new[q[mv]]; I[over] = q; at = {k: np.concatenate([v, v[w_]]) for k, v in m.at.items()}; at['uv'] = at['uv'].copy(); at['uv'][len(m.pos):, 0] += 2 * np.pi * R9; m = tidy(Mesh(np.concatenate([m.pos, m.pos[w_]]), I, np.concatenate([m.nrm, m.nrm[w_]]), **at))
    return m
BI = biceps_mesh(); say('the biceps', sum(m.tris for m in BI))
def ends(name, keep, kind):     # (of the biceps's two heads what lies beyond those rows: the sinew down to the forearm, the two up to the shoulder)
    m = part(name, kind, 2600, chance=.30); y = m.pos[:, 1]; ok = keep(y)[m.idx].all(1); return tidy(Mesh(m.pos, m.idx[ok], m.nrm, **m.at))
B = [ends(k, f, kd) for k in ('long', 'short') for f, kd in ((lambda y: y < -93, 8), (lambda y: y > 60, 7))]
for k, n, sin_ in (('brach', 4600, (.22, .5)), ('cora', 1000, (.3, .6)), ('trl', 3000, (.3, .55)), ('trlong', 2600, (.3, .55)), ('trm', 1600, (.3, .55)), ('dela', 2600, (.12, .30)), ('delc', 2200, (.12, .30)), ('dels', 1600, (.12, .30)), ('brad', 2800, (.34, .6)), ('ecrl', 1800, (.34, .6)), ('ecrb', 1200, (.34, .6)), ('edc', 1200, (.34, .6)), ('edm', 500, (.34, .6)), ('ecu', 700, (.34, .6)), ('ecuu', 700, (.34, .6)),
    ('pth', 1800, (.3, .55)), ('ptu', 500, (.3, .55)), ('fcr', 1500, (.36, .62)), ('pl', 1000, (.4, .66)), ('fcu', 900, (.34, .6)), ('fcuu', 900, (.34, .6)), ('fds', 1400, (.34, .6)), ('fdsr', 700, (.34, .6)), ('sup', 700, (.3, .5)), ('anc', 500, (.3, .5)), ('apl', 500, (.3, .5))): B.append(part(k, 0, n, sin_, (len(B) * .37) % 1))
for k in BONE: B.append(part(k, 2, 1600))
# the brachial artery with its two thin veins, and beside it the nerve that goes to the hand (the median nerve: before the artery above, on its inner side at the elbow; the atlas has no nerves)
ON, LINE = {}, {}
def pipes(name, kind, r, off, sides, chance, rows=46):
    out = {}
    for w in 'wm':
        p, ax = ARM[w][0][name], ARM[w][1]; t, _, _ = polar(p, ax); b = np.linspace(t.min() + 2, min(t.max() - 2, REACH[w]), rows); c = np.stack([p[np.argsort(abs(t - q))[:24]].mean(0) for q in b]); c = gaussian_filter1d(c, 1.5, axis=0, mode='nearest'); n, l = along(ax, b, 'n'), along(ax, b, 'lat'); u = np.linspace(0, 1, len(b)); dn, dl = off(u); C = c + n * np.broadcast_to(dn, u.shape)[:, None] - l * np.broadcast_to(dl, u.shape)[:, None]; 
        if True:     # (a vein under the skin lies on the flesh, not in it; what runs deep goes under the forearm's flesh below the elbow and stays there)
            if w not in ON: ON[w] = Scene([Mesh((q.pos if w == 'w' else q.at['pm']).astype(F), q.idx) for q in BI + B])
            t9, a9, r9 = polar(C, ax); Q = along(ax, t9, 'C'); D9 = norm(C - Q); h9 = 90 - ON[w].e.run((Q + D9 * 90).astype(F), (-D9).astype(F), query='DISTANCE'); h9 = np.where((h9 > 0) & (h9 < 90), h9, 0); deep = name == 'bas'; k9 = smoothstep(ax['te'] - 70, ax['te'] - 30, t9) if deep else 1.; m9 = 4 if len(t9) > 40 else 2; C = Q + D9 * (gaussian_filter1d(np.maximum(r9, maximum_filter1d((h9 + 1.0 * r) * k9, 2 * m9 + 1)), m9 * .6, mode='nearest') if name in VEIN else np.minimum(r9, np.where(h9 > 0, h9 - 7 * smoothstep(ax['te'] - 4, ax['te'] + 16, t9) + 99 * (1 - smoothstep(ax['te'] - 12, ax['te'] - 4, t9)), 999)))[:, None]
        LINE[w, name] = C if name != 'art' else None
        if name == 'mcv':     # (it runs from the one vein to the other)
            for e, k in ((0, 'bas'), (-1, 'cep')): o = LINE[w, k]; q9 = o[np.argmin(np.linalg.norm(o - C[e], axis=1))]; C = C + (q9 - C[e])[None] * (np.linspace(1, 0, len(C)) if e == 0 else np.linspace(0, 1, len(C)))[:, None] ** 2.5
        T = norm(np.gradient(C, axis=0)); N = norm(n - T * (n * T).sum(1)[:, None]); S = np.cross(N, T); th = np.linspace(0, 2 * np.pi, sides + 1); D = np.cos(th)[None, :, None] * N[:, None] + np.sin(th)[None, :, None] * S[:, None]; out[w] = ((C[:, None] + D * r).reshape(-1, 3), D.reshape(-1, 3)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    nb = len(b); i = (np.arange(nb - 1)[:, None] * (sides + 1) + np.arange(sides)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + sides + 1], 1), np.stack([i + 1, i + sides + 2, i + sides + 1], 1)]); P, N = out['w']; f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); I = I[:, ::-1] if (f * N[I[:, 0]]).sum() < 0 else I; q = len(P)
    return Mesh(P.astype(F), I, N.astype(F), pm=out['m'][0].astype(F), nm=out['m'][1].astype(F), uv=np.stack([np.tile(th * r, nb), np.repeat(L, sides + 1)], 1), kind=np.stack([np.full(q, float(kind)), np.zeros(q), np.full(q, chance * 255), np.zeros(q)], 1))
B += [pipes('cep', 4, 1.7, lambda u: (0, 0), 10, .7, 70), pipes('bas', 4, 1.9, lambda u: (0, 0), 10, .8, 60), pipes('art', 3, 2.0, lambda u: (0, 0), 12, .3), pipes('art', 4, 1.2, lambda u: (2.4 * np.sin(5 * u), 2.8 * np.cos(5 * u)), 9, .5), pipes('art', 4, 1.1, lambda u: (-2.4 * np.sin(5 * u + .5), -2.8 * np.cos(5 * u + .5)), 9, .6), pipes('art', 5, 1.9, lambda u: (4.2 * (1 - u), 1 + 5.5 * smoothstep(.3, .9, u)), 12, .4)]
B = [tidy(Mesh(q.pos, q.idx[(polar(q.pos, ARM['w'][1])[0] < REACH['w'])[q.idx].all(1)], q.nrm, **q.at)) for q in B]; say(len(B) + 2, 'parts', sum(m.tris for m in B + BI), 'triangles')

# ------------------------------------------------- the window: how far inside its edge a place lies --
HEM = Noise(77)
def hem(w, P):     # (and how far inside the edge of the muscles' white skin, which was slit a little further in; below the elbow it is whole)
    d, t = inside(w, P); te = ARM[w][1]['te']; return d - 3.4 - 2.6 * HEM((P / 15).astype(F)) - .8 * HEM((P / 4.5 + 7).astype(F)) - 26 * smoothstep(te - 18, te + 34, t), (d > -46) | ((t > 80) & (d > -60))
def inside(w, P):
    ax = ARM[w][1]; R = ring(w); tr, ar, _ = polar(R, ax); t, a, r = polar(P, ax); mid = np.arctan2(np.sin(ar).mean(), np.cos(ar).mean()); wrap = lambda x: (x - mid + np.pi) % (2 * np.pi) - np.pi; q = np.stack([tr, wrap(ar) * 40], 1); p = np.stack([t, wrap(a) * 40], 1); tr_ = np.r_[q, q[:1]]; line = np.concatenate([tr_[:-1] + (tr_[1:] - tr_[:-1]) * f for f in np.linspace(0, 1, 6, endpoint=False)]); d = cKDTree(line).query(p)[0]; x0, y0, x1, y1 = tr_[:-1, 0], tr_[:-1, 1], tr_[1:, 0], tr_[1:, 1]; X, Y9 = p[:, :1], p[:, 1:]; odd = (((y0 > Y9) != (y1 > Y9)) & (X < (x1 - x0) * (Y9 - y0) / np.where(y1 == y0, 1e-9, y1 - y0) + x0)).sum(1) % 2; return np.where(odd > 0, d, -d), t
# ---------------------- the skin over the shoulder's inner side: there the figure's arm runs on into chest and armpit, and without the person round it one looked in on torn ends of muscle --
def cape(rows=(26, 5.), up=10, na=60):
    """For her and for him the same net round the shoulder: along the arm's line, and over its end as over a ball. How far out it lies: where the arm has its own skin, right under that; elsewhere drawn on from there, evenly, as a shoulder is round. What lies in the window is cut away in the picture (kind's fourth number)."""
    a_ = np.linspace(-np.pi, np.pi, na, endpoint=False); out = {}; miss = np.zeros((rows[0] + up, na), bool)
    for w in 'wm':
        S, E = joints(w)[:2]; ax = ARM[w][1]; V, I, arm, _, _ = skin(w); t = np.r_[np.arange(rows[0])[::-1] * rows[1], np.zeros(up)]; f = np.r_[np.zeros(rows[0]), (np.arange(up) + 1) * (np.pi / 2 - .02) / up]; C, l, n, T = (along(ax, t, k) for k in ('C', 'lat', 'n', 'T'))
        D = norm((np.cos(a_)[None, :, None] * n[:, None] + np.sin(a_)[None, :, None] * l[:, None]) * np.cos(f)[:, None, None] - np.sin(f)[:, None, None] * T[:, None]); O = np.broadcast_to(C[:, None], D.shape)
        r = Scene([Mesh(V, I[(arm > .88)[I].all(1)])]).e.run(O.reshape(-1, 3).astype(F), D.reshape(-1, 3).astype(F), query='DISTANCE').reshape(D.shape[:2]); no = ~(r < 118) | (np.sin(f) > .62)[:, None];     # (and over the top: there the figure's skin runs on into the neck)
        r0 = (45. if w == 'w' else 56.) + (25. if w == 'w' else 34.) * smoothstep(.0, .6, np.sin(f))[:, None] * np.ones(na)
        R9 = ring(w); tr, ar, rr = polar(np.concatenate([R9 + (np.roll(R9, -1, 0) - R9) * v for v in np.linspace(0, 1, 5, endpoint=False)]), ax); d9, i9 = cKDTree(np.c_[tr, ar * 36]).query(np.stack([np.repeat(t, na), np.tile(a_ * 36, len(t))], 1)); held = (d9.reshape(no.shape) < 4.5) & (f[:, None] == 0) & no; r = np.where(held, rr[i9].reshape(no.shape), r)
        own = Scene([Mesh(V, I[(arm > .30)[I].all(1)])]).e.run(O.reshape(-1, 3).astype(F), D.reshape(-1, 3).astype(F), query='DISTANCE').reshape(no.shape); low = no & ~held & (t > 82)[:, None] & (own < 90); held |= low; r = np.where(low, own, r)     # (in the armpit the figure's own skin is still there, only not all the arm's: the piece lies on it, or its lower end stood off as a flap)
        free = no & ~held; q = np.where(free, r0, r)     # (at the window's edge it lies where that lies)
        for _ in range(3000): p = np.pad(np.pad(q, ((0, 0), (1, 1)), mode='wrap'), ((1, 1), (0, 0)), mode='edge'); p[-1] = q[-1].mean(); q = np.where(free, ((p[2:, 1:-1] + p[:-2, 1:-1] + p[1:-1, 2:] + p[1:-1, :-2]) / 4 + .012 * r0) / 1.012, r)
        miss |= no; out[w] = [C, D, q, no]
    near9 = maximum_filter(miss, (5, 5), mode=RIM); take = near9[:-1] & near9[1:]; take &= np.roll(take, -1, 1); i, j = np.where(take); k = (j + 1) % na; I = np.concatenate([np.c_[i * na + j, i * na + k, (i + 1) * na + j], np.c_[i * na + k, (i + 1) * na + k, (i + 1) * na + j]]); M = {}
    for w, (C, D, q, no) in out.items():
        far9 = gaussian_filter(no.astype(float), (1.2, 1.2), mode=RIM); P = (C[:, None] + D * (q - np.where(no | (np.sin(f) > .3)[:, None], -.5, .5))[..., None]).reshape(-1, 3); m = Mesh(P.astype(F), I); V, I3, arm, _, sky = skin(w); d3, j3 = cKDTree(V[arm > .86]).query(P); w3 = np.exp(-(d3 / 20.) ** 2)[:, None]; N3 = norm(w3 * Mesh(V, I3).nrm[arm > .86][j3] + (1 - w3) * m.nrm * (1 if (m.nrm * D.reshape(-1, 3))[I[:, 0]].sum() > 0 else -1)); T = I if (m.nrm * D.reshape(-1, 3))[I[:, 0]].sum() > 0 else I[:, ::-1]; n = len(P); d = inside(w, P)[0]
        M[w] = tidy(Mesh(P.astype(F), T, N3.astype(F)).set(kind=np.stack([np.full(n, 9.), np.zeros(n), np.full(n, 128.), np.clip(np.round(128 + 6 * d), 0, 255)], 1).astype(F), uv=np.full((n, 2), .5, F), ao=(w3[:, 0] * sky[arm > .86][j3] + (1 - w3[:, 0]) * (.78 + .2 * smoothstep(.45, .95, far9)).ravel()).astype(F), key=np.ones(n, F))); say('the shoulder of', w, M[w].tris, 'triangles, from', P.min(0).round(), 'to', P.max(0).round())
    return M
CAPE = cape()
if '--cape' in sys.argv:
    for w in 'wm':
        V, I, arm, st, _ = skin(w); sk = Mesh(V, I[((arm > .74) & (st > 1.0))[I].all(1)]); sk.normals(); [look([(CAPE[w], '#c08060'), (sk, '#e8c8b0')], f'cape_{w}_{nm}.png', cam=c, at=(0, 90, -20), size=(520, 520), high=300, ao=24) for nm, c in (('f', (-.3, .1, .95)), ('i', (.8, .1, .6)), ('u', (.3, .8, .5)))]
    sys.exit()
# ----------------------------------------------------------------- what is seen, and its light --
KEYL = norm(np.array([-.45, .62, .64], F)); al = join([seen(join(BI + B), Scene(BI + B), 60), seen(join([BI[0]] + B), Scene([BI[0]] + B), 60)][:1] + [seen(join(B), Scene([BI[0]] + B), 60)] + B[-6:]);     # (the vein that joins the two at the elbow is left out: most of it lies under the skin's lip, and what one saw of it was a stump)
key_ = np.unique(np.sort(al.idx, 1), axis=0, return_index=True)[1]     # (vessels and nerve stay whole: once the biceps's upper half is lifted away one looks in after them)
def once(m):     # (what both looks kept is there once)
    q = np.round(np.c_[m.pos, m.at['uv']] * 200).astype(np.int64); _, f, i = np.unique(np.c_[q, m.at['kind'][:, :3].astype(int)], axis=0, return_index=True, return_inverse=True); T = i.ravel()[m.idx]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; T = T[np.unique(np.sort(T, 1), axis=0, return_index=True)[1]]; return tidy(Mesh(m.pos[f], T, m.nrm[f], **{k: v[f] for k, v in m.at.items()}))
m = once(al); say('seen', m.tris, 'triangles', len(m.pos), 'corners'); bake(m, Scene(BI + B), KEYL, rays=110, reach=26., soft=.22, thick=5., eps=.05); even(m, 'ao', 2); even(m, 'key', 2)
win = {w: hem(w, m.pos if w == 'w' else m.at['pm']) for w in 'wm'}; code = {w: np.clip(np.round(128 + win[w][0] * 6), 0, 255) for w in 'wm'}; m.at['kind'][:, 3] = code['w']; m.set(kw=code['m'].astype(F))
if '--look' in sys.argv:
    pal = {0: '#a83a30', 7: '#b8483a', 8: '#b8483a', 2: '#d8cfb8', 3: '#d04030', 4: '#4a4a80', 5: '#e0c870'}; k = m.at['kind']; col = np.stack([lin(pal[int(x)]) for x in k[:, 0]]); col = np.where(((k[:, 0] == 0) | (k[:, 0] > 6))[:, None], lerp(lin('#e8dcc4')[None], col, k[:, 1:2] / 255), col)
    for w, p in (('w', m.pos), ('m', m.at['pm'])):
        M = Mesh(p, m.idx, m.nrm if w == 'w' else m.at['nm'], col=col * (.35 + .65 * (win[w][0] > 0))[:, None] if '--win' in sys.argv else col); V, I, arm, st = skin(w)[:4]; sk = Mesh(V, I[(st[I] > 1.0).any(1)]) ; sk.normals()
        for nm, c in (('f', (-.47, .05, .88)), ('l', (-.95, .05, .3)), ('m', (.75, 0, .66))): look([(M, None)], f'arm_{w}_{nm}.png', cam=c, at=(-10, -20, -20), size=(520, 900), high=440 if w == 'w' else 480, ao=24)
        look([(M, None), (sk, '#e8c8b0')], f'arm_{w}_s.png', cam=(-.47, .05, .88), at=(-20, -40, -10), size=(700, 900), high=440, ao=24)
m.set(uv=np.stack([np.clip(m.at['uv'][:, 0] / 400 + .5, 0, 1), np.clip(m.at['uv'][:, 1] / 640 + .2, 0, 1)], 1)); 
near_ = (win['w'][1] | win['m'][1] | ((m.at['kind'][:, 0] > 2.5) & (m.at['kind'][:, 0] < 5.5) & (polar(m.pos.astype(float), ARM['w'][1])[0] < ARM['w'][1]['te'] + 62)))[m.idx].any(1); say('through the window', int(near_.sum()), 'triangles'); m = cache_order(m) if near_.all() else m; import meshoptimizer as mo
def ordered(I): i = I.astype(np.uint32).ravel(); o = np.zeros_like(i); mo.optimize_vertex_cache(o, i, len(i), len(m.pos)); return o.reshape(-1, 3)
I = np.concatenate([ordered(m.idx[near_]), ordered(m.idx[~near_])]); _, first = np.unique(I.ravel(), return_index=True); seq = I.ravel()[np.sort(first)]; back_ = np.zeros(len(m.pos), np.int64); back_[seq] = np.arange(len(seq)); m = Mesh(m.pos[seq], back_[I], m.nrm[seq], **{k: v[seq] for k, v in m.at.items()})     # (first what is seen through the window, then what only an arm of glass shows)
pm = m.at.pop('pm').astype(float); nm = m.at.pop('nm'); wm = m.at.pop('kw'); lo, size = pm.min(0), np.ptp(pm, axis=0)
j = lambda w: (lambda S, E, W, el, h, f: dict(S=S.round(4).tolist(), E=E.round(4).tolist(), f=norm(W - E).round(5).tolist(), hinge=h.round(5).tolist()))(*joints(w))
for k in ('ao', 'key', 'thin'):     # (a smaller file: the shade in steps of a sixtieth, the corners' places and the picture's in steps of a fortieth of a millimetre, the leaning in steps of half a degree)
    if k in m.at: m.at[k] = np.round(m.at[k] * 63) / 63
m.at['uv'] = np.round(m.at['uv'] * 16384) / 16384; l9 = m.pos.min(0); s9 = np.ptp(m.pos, 0) / 65535 * 4; m.pos = (l9 + np.round((m.pos - l9) / s9) * s9).astype(F)
q9 = m.nrm / np.abs(m.nrm).sum(1, keepdims=True).clip(1e-9); b9 = q9[:, 2] < 0; o9 = q9[:, :2].copy(); o9[b9] = (1 - np.abs(q9[b9][:, [1, 0]])) * np.where(q9[b9][:, :2] >= 0, 1, -1); o9 = np.round(o9 * 127) / 127; v9 = np.c_[o9, 1 - np.abs(o9).sum(1)]; b9 = v9[:, 2] < 0; v9[b9, :2] = (1 - np.abs(o9[b9][:, [1, 0]])) * np.where(o9[b9] >= 0, 1, -1); m.nrm = norm(v9).astype(F)
film(data_file(__file__, 'mu_arm'), meshes={'arm': m, 'cape_w': CAPE['w'], 'cape_m': CAPE['m']}, order=lambda m: m, arrays={'arm_m': (np.round((pm - lo) / size * 16383) * 4).astype(np.uint16), 'win_m': wm.astype(np.uint8)}, meta={'uv': [400., 640.], 'seen': int(near_.sum()), 'broad': BROAD['m'], 'w': j('w'), 'm': j('m'), 'box_m': [lo.tolist(), size.tolist()]})
say('from', m.pos.min(0).round(1), 'to', m.pos.max(0).round(1))
