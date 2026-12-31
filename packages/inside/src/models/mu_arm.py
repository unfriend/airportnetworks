"""The opened upper arm, one muscle behind the other: data/mu_arm.bin (sets/mu_arm.js); where every number comes from: notes/mu_arm.md.
usage: node tools/forms/python.mjs packages/inside/src/models/mu_arm.py
Our own shapes, drawn from numbers after the anatomy books (origins, insertions, thicknesses: Gray's Anatomy, 20th edition, 1918, public domain); no scan and nobody's picture is in it. The frame is the branch's: millimetres, x across
the right arm (under nought: away from the body), y up along it, z out of it; the front of the biceps at the origin, as in models/mu_cut.py, whose cut goes through it at y = 0. The forearm stands lifted, as the figure holds it
once the arm is open. Each muscle is a body of its own, drawn along its line: how broad, how thick and how red it is from place to place; so they lie over one another with clefts between, down to the bone.
The bed under them is the relief the figure has there (data/shell.bin, models/shell_open.py, `muscles`), let down in its middle: so the wall round the opening still ends on it. When shell.bin's arms change this runs again."""
import os, sys, gzip, json, struct; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.spatial.transform import Rotation
HERE = os.path.dirname(os.path.abspath(__file__)); FIT = json.load(open(os.path.join(HERE, 'fit.json'))); N1, N2, N3 = Noise(41), Noise(52), Noise(63); R = rng(4)
AZ, GROOVE = 14.5, 3.4     # (half the biceps's depth at the cut, as in mu_cut.py; how deep the furrow between its two heads is, high up)

# ------------------------------------------------------------------ the figure's joints and its relief --
b_ = gzip.decompress(open(data_file(__file__, 'shell'), 'rb').read()); k_ = struct.unpack('<I', b_[4:8])[0]; H_ = json.loads(b_[8:8 + k_]); BASE = (8 + k_ + 3) // 4 * 4
def joints(w):
    s = np.array(FIT[w]['site']['muscle']['at']); m = H_['meta'][w]['move']['arm']; el, hinge, fore = (np.array(m[i:i + 3]) for i in (0, 3, 6)); a = {k: (np.array(v) - s) * 1000 for k, v in FIT[w]['arm'].items()}; E = (el - s) * 1000
    f = Rotation.from_rotvec(hinge).apply(a['wrist'] - E); lat = hinge / np.linalg.norm(hinge); lat = lat * (1 if lat[0] < 0 else -1); f, l = f / np.linalg.norm(f), float(np.linalg.norm(f)); lat = norm(lat - f * (lat @ f)); n = np.cross(f, lat); n = n * (1 if n[1] > 0 else -1)
    return dict(s=s, S=a['shoulder'], E=E, f=f, lat=lat, n=n, long=l, el=el, hinge=hinge, fore=fore)
def relief(w):
    l = H_['meshes'][w + '_arm'][0]; a = {n: np.frombuffer(b_, dict(u8='u1', u16='<u2', s16='<i2', u32='<u4')[t], c, BASE + o).astype(float) for n, (o, c, t) in l['arrays'].items()}; J = joints(w)
    p = a['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]) + np.array(l['box'][0]); q = ((p - J['el']) @ J['fore'] + .04).clip(0, .08) / .08; r = J['hinge'][None] * (q * q * (3 - 2 * q))[:, None]; p = J['el'] + Rotation.from_rotvec(r).apply(p - J['el']); return (p - J['s']) * 1000, a['index'].astype(int).reshape(-1, 3), a['aUv'].reshape(-1, 2) / 65535, a['aBake'].reshape(-1, 4) / 255
JW, JM = joints('w'), joints('m')
fore = lambda t, l=0., n=0.: JW['E'] + JW['f'] * t + JW['lat'] * l + JW['n'] * n     # (a place at the forearm: along it from the elbow, to its outer side, out of its front)

# ------------------------------------------------------------------------------------- the bodies --
# kinds: 0 flesh, 1 sinew, 2 bone, 3 artery, 4 vein, 5 nerve, 6 bed (fascia and fat), 7 the biceps above the cut, 8 the biceps below it
def limb(kind, rows, sides=36, step=3.2, chance=None, out=(0, 0, 1), square=2.25, groove=None, ridge=.32, ends=(1, 1), twist=0., zero=None):
    """rows: x, y, z, half its breadth, half its thickness, how red (0 sinew, 1 flesh)."""
    Q = np.array([np.r_[r[:6]] if len(r) == 6 else np.r_[r[0], r[1:]] for r in rows], float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[:, :3], axis=0), axis=1))]; n = max(6, int(t[-1] / step)); u = np.linspace(0, t[-1], n + 1); C = CubicSpline(t, Q[:, :3])(u); a, b, red = (PchipInterpolator(t, Q[:, k])(u) for k in (3, 4, 5))
    u0 = 0. if zero is None else float(np.interp(zero, C[:, 1], u))     # (zero: where along it, by its height, its ridges and its picture begin; it runs upwards then)
    T = norm(np.gradient(C, axis=0)); O = np.array(out, float) if np.ndim(out) == 1 else np.stack([np.interp(u, t, np.array(out, float)[:, k]) for k in range(3)], 1); O = norm(O - T * (np.broadcast_to(O, T.shape) * T).sum(1)[:, None]); S = np.cross(O, T); th = np.linspace(0, 2 * np.pi, sides, endpoint=False); cs, sn = np.cos(th), np.sin(th)
    r = (np.abs(cs) ** square + np.abs(sn) ** square) ** (-1 / square); x, z = (cs * r)[None] * a[:, None], (sn * r)[None] * b[:, None]     # (z: out)
    if groove is not None: g = groove(C[:, 1]); z = z - (g[:, None] * np.exp(-(x / (1.7 + .05 * a[:, None])) ** 2)) * (z > 0)
    c9 = R.random() if chance is None else chance; per = np.pi * (a.mean() + b.mean()); v = np.concatenate([[0], np.cumsum(np.hypot(np.diff(np.r_[x[len(x) // 2], x[len(x) // 2, 0]]), np.diff(np.r_[z[len(x) // 2], z[len(x) // 2, 0]])))])
    if ridge:     # (its bundles lift its skin a little: long low ridges, some 4 mm apart, that run a little aslant)
        u9 = u - u0; way = th[None] * per / (2 * np.pi) + twist * u9[:, None]; h = N1(P1(way / 3.4, u9[:, None] / 46, c9 * 9)).reshape(x.shape) + .5 * N2(P1(way / 1.7, u9[:, None] / 30, c9 * 5)).reshape(x.shape) + 1.3 * N3(P1(way / 13, u9[:, None] / 34, c9 * 3)).reshape(x.shape); k = 1 + ridge * red[:, None] * h / np.maximum(np.hypot(x, z), 1.5); x, z = x * k, z * k
    P = C[:, None] + S[:, None] * x[..., None] + O[:, None] * z[..., None]; da = np.roll(P, -1, 1) - np.roll(P, 1, 1); dk = np.gradient(P, axis=0); N = norm(np.cross(da, dk)); N *= np.sign((N * (P - C[:, None])).sum())
    i9 = np.r_[np.arange(sides), 0]; V, Nn = P[:, i9], N[:, i9]; uv = np.stack(np.broadcast_arrays(v[None], u[:, None]), -1); rd = np.repeat(red[:, None], sides + 1, 1); i = (np.arange(n)[:, None] * (sides + 1) + np.arange(sides)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + sides + 1], 1), np.stack([i + 1, i + sides + 2, i + sides + 1], 1)]); V, Nn, uv, rd = V.reshape(-1, 3), Nn.reshape(-1, 3), uv.reshape(-1, 2), rd.ravel()
    for e, on in zip((0, n), ends):     # (its ends: closed)
        if not on: continue
        j = len(V); m = e * (sides + 1) + np.arange(sides); V = np.concatenate([V, C[e][None]]); Nn = np.concatenate([Nn, (T[e] * (1 if e else -1))[None]]); uv = np.concatenate([uv, uv[m[:1]]]); rd = np.r_[rd, red[e]]; I = np.concatenate([I, np.stack([m, m + 1, np.full(sides, j)], 1)])
    t9 = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); bad = (t9 * Nn[I].mean(1)).sum(1) < 0; I[bad] = I[bad][:, ::-1]; m = Mesh(V.astype(F), I, Nn.astype(F)); q = len(V); m.set(uv=uv, kind=np.stack([np.full(q, float(kind)), rd * 255, np.full(q, c9 * 255), np.zeros(q)], 1)); return m
P1 = lambda a, b=0., c=0.: np.stack(np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F), np.asarray(c, F)), -1).astype(F).reshape(-1, 3)
B = []
# the biceps, in two parts: under the cut and over it. At the cut and a finger's breadth beyond it is what mu_cut.py draws (44 by 29 mm, `body`: thinner to its ends)
s_ = lambda y: 1 - .30 * (abs(y) / 78) ** 2; belly = lambda y: (0, y, -AZ, 22.12 * s_(y), (AZ + .12) * s_(y), 1)
def biceps():     # (one body from the forearm's sinew up to the shoulder, parted at the cut: drawn as two, each from the cut outwards, their bundles did not meet there, and a line went across the whole muscle)
    low = [belly(0), belly(-3), belly(-8), belly(-16), belly(-26), (-.3, -42, -14.8, 19.4, 13.4, 1), (-.8, -56, -16.2, 15.6, 11.8, 1), (-1.4, -67, -18.0, 11.0, 9.4, .8), (-2.0, -76, -19.8, 7.2, 6.2, .25), (-2.8, -86, -21.4, 4.8, 3.8, 0), (-4.5, -98, -22.6, 4.2, 2.7, 0), (*fore(20, 6, 14), 4.0, 2.4, 0), (*fore(40, 5, 4), 4.2, 2.2, 0)]; top = [belly(3), belly(8), belly(16), belly(26), (1.2, 46, -15.4, 19.6, 13.2, 1), (3.6, 70, -16.6, 18.0, 12.0, 1), (7.4, 95, -17.0, 15.2, 9.8, .9), (11.0, 122, -16.0, 11.0, 6.6, .4)]
    m = limb(8, low[::-1] + top, 60, 2.4, .30, ends=(1, 1), square=2.0, groove=lambda y: GROOVE * smoothstep(16, 74, y), twist=.02, zero=0.); n = 61; q = (len(m.pos) - 2) // n; y = m.pos[:q * n, 1].reshape(q, n); e = int(np.abs(y.mean(1)).argmin()); m.pos[e * n:e * n + n, 1] = 0; I = m.idx.reshape(-1, 3); up = m.pos[I][:, :, 1].mean(1) > 0; far = m.pos[I][:, :, 1].max(1) < -60; up &= ~far; out = []
    for ok, kd in ((~up, 8.), (up, 7.)): h = tidy(Mesh(m.pos, I[ok], m.nrm, **m.at)); k = h.at['kind'].copy(); k[:, 0] = kd; h.at['kind'] = k; out.append(h)
    return out
B += biceps()
# what lies behind it: the muscle that lies on the bone and bends the elbow too, the bone, the two heads one sees of the muscle that stretches it, the shoulder's muscle that ends half way down, the slim one at the inner side
B.append(limb(0, [(1.5, 47, -28.5, .8, .6, 0), (.5, 38, -29.6, 2.6, 1.2, .25), (-1.4, 26, -31.6, 6.4, 2.6, .8), (-3.4, 10, -34.6, 13, 5.4, 1), (-5, -12, -38.5, 22, 9, 1), (-6, -40, -39.5, 25, 10.5, 1), (-6.5, -66, -39, 23, 11, 1), (-6.5, -86, -39, 16, 9, .9), (-6, -102, -40, 9, 6, .3), (-5, -112, -42, 5, 4, 0)], 44, 3.0, .62, twist=.05))
B.append(limb(2, [(23, 126, -26, 17, 17, 0), (20, 104, -30, 13.5, 13.5, 0), (13, 60, -37, 11, 11.2, 0), (5, 8, -44, 10.4, 11, 0), (-2, -42, -48, 11.6, 10, 0), (-7, -76, -49, 17, 8.6, 0), (-10, -96, -48.5, 26, 9, 0), (-12, -108, -48, 21, 8.6, 0)], 32, 4.0, .5, ridge=0))
B.append(limb(0, [(-6, 104, -44, 12, 10, .6), (-13, 60, -55, 16, 14, 1), (-15, 15, -60, 17.5, 15, 1), (-15, -30, -62, 17, 13, 1), (-14, -66, -62, 13, 8, .5), (-12, -100, -62, 9, 4.5, 0)], 34, 4.0, .44, ends=(1, 1)))
B.append(limb(0, [(34, 108, -44, 13, 11, .9), (30, 60, -55, 16, 14, 1), (23, 15, -61, 17, 14.5, 1), (12, -30, -64, 17, 12.5, 1), (0, -66, -64, 13, 8, .5), (-8, -100, -63, 9, 4.5, 0)], 34, 4.0, .55))
B.append(limb(0, [(-9.5, 3, -37, 2.4, 1.8, 0), (-13, 18, -36, 7, 4.4, .4), (-15, 38, -32, 13, 7.5, 1), (-14, 62, -25, 19, 11, 1), (-8, 86, -17, 24, 12, 1), (0, 106, -12, 26, 12, 1), (8, 126, -10, 22, 12, 1)], 44, 3.4, .72, out=[(-.55, 0, .84)] * 4 + [(-.35, 0, .94), (-.1, .1, 1), (0, .2, 1)], twist=-.06))
B.append(limb(0, [(12, 26, -40, 3, 2.4, .1), (17, 46, -36, 6.5, 5, .9), (24, 78, -30, 8.5, 7.5, 1), (31, 112, -22, 9, 8, 1)], 26, 4.0, .80))
# the forearm: the one that runs from the upper arm's outer border to the wrist, its neighbour, and the group from the elbow's inner knob
B.append(limb(0, [(-19, -34, -50, 3.5, 5, .7), (-25, -56, -49, 7.5, 9.5, 1), (-27, -80, -42, 10.5, 12, 1), (*fore(8, 17, 16), 12.5, 12, 1), (*fore(42, 15, 13), 12.5, 10.5, 1), (*fore(82, 13, 11), 9.5, 8, 1), (*fore(112, 12, 9), 5.5, 4.5, .5), (*fore(136, 11, 8), 3.4, 2.2, 0), (*fore(205, 12, 6), 3, 1.8, 0)], 34, 3.6, .36, out=[(-.5, .1, .86)] * 3 + [tuple(JW['n'])] * 6, twist=.04))
B.append(limb(0, [(-27, -66, -56, 4, 5, .8), (*fore(0, 27, 6), 8, 9, 1), (*fore(40, 26, 2), 9, 9, 1), (*fore(90, 23, 0), 7, 7, .9), (*fore(130, 20, 0), 3.4, 3, 0), (*fore(200, 16, 0), 3, 2, 0)], 28, 4.2, .66, out=JW['n']))
B.append(limb(0, [(*fore(-10, -25, 3), 5, 4, .2), (*fore(14, -17, 9), 8.5, 6.5, 1), (*fore(48, -4, 8), 8.5, 6, 1), (*fore(82, 7, 4), 6, 4, .5), (*fore(100, 13, 0), 3, 2, 0)], 28, 3.6, .22, out=JW['n'], twist=.05))
B.append(limb(0, [(*fore(-10, -26, 0), 5, 4, .2), (*fore(20, -23, 7), 7.5, 7.5, 1), (*fore(60, -14, 9), 8, 7, 1), (*fore(98, -7, 9), 5.5, 4.5, .6), (*fore(126, -4, 9), 2.8, 2, 0), (*fore(205, 2, 9), 2.6, 1.6, 0)], 28, 3.8, .58, out=JW['n']))
B.append(limb(0, [(*fore(-10, -29, -4), 6, 5, .3), (*fore(24, -31, 2), 9, 9, 1), (*fore(70, -25, 4), 9.5, 8, 1), (*fore(120, -18, 5), 6, 5, .6), (*fore(150, -14, 6), 2.8, 2, 0), (*fore(205, -10, 6), 2.6, 1.6, 0)], 28, 4.2, .40, out=JW['n']))
B.append(limb(0, [(*fore(4, -4, -2), 20, 9, 1), (*fore(50, -2, -4), 24, 10, 1), (*fore(110, 0, -3), 20, 9, 1), (*fore(190, 0, -3), 15, 7, .5)], 30, 6.0, .50, out=JW['n']))
# vessels and the nerve: down the biceps's inner side in one sheath, over the elbow beside its tendon; a branch of each goes into it above the cut
line = [(29, 118, -34), (26, 84, -35), (24.5, 50, -34), (23.4, 16, -31), (21.4, -18, -30), (17.6, -48, -30), (12, -74, -31), (7.6, -96, -32), tuple(fore(14, -4, 9)), tuple(fore(42, 0, 2))]; L_ = np.array(line, float)
def pipe(kind, P, r, chance, sides=14, step=2.6): return limb(kind, [(*p, r * k, r * k, 0) for p, k in P], sides, step, chance, square=2, ridge=0)
B.append(pipe(3, [(p, 1) for p in line], 2.15, .3)); B.append(pipe(4, [((p[0] + 2.6 * np.cos(k * 1.3), p[1], p[2] + 2.6 * np.sin(k * 1.3)), 1) for k, p in enumerate(line)], 1.30, .5, 12)); B.append(pipe(4, [((p[0] - 2.4 * np.cos(k * 1.3 + .5), p[1], p[2] - 2.4 * np.sin(k * 1.3 + .5)), 1) for k, p in enumerate(line)], 1.15, .6, 12))
B.append(pipe(5, [((p[0] + d, p[1], p[2] + e), 1) for p, d, e in zip(line[:9], (-1, 0, 1, 1.4, 2.6, 4.4, 5.6, 6.4, 7), (4.6, 4.6, 4.5, 4.4, 3.8, 3.0, 2.2, 2.0, 2.0))], 1.75, .4, 14)); B.append(pipe(4, [(p, 1) for p in ((36, 110, -38), (33.5, 60, -39), (31, 10, -37), (28, -40, -37), (24, -80, -38), (20, -104, -38), tuple(fore(30, -26, 13)), tuple(fore(90, -24, 14)))], 2.2, .7))
for (y0, x1, y1, z1, kd, r, c) in ((52, 17.5, 33, -21, 3, .80, .2), (47, 17.6, 28, -23, 4, .75, .4), (64, 17.4, 38, -19, 5, .70, .6)): p0 = np.array([np.interp(y0, L_[::-1, 1], L_[::-1, k]) for k in range(3)]) + (0, 0, 3.6 if kd == 5 else 0); q = np.array([x1, y1, z1]); m = (p0 + q) / 2 + (2.6, 3, 2.4); b9 = pipe(kd, [(tuple(p0), 1.15), (tuple((p0 + m) / 2 + (.6, 0, .4)), 1), (tuple(m), .95), (tuple((m + q) / 2 + (.5, 0, .6)), .85), (tuple(q - (2.5, 1, 0)), .8)], r, c, 10, 1.4); v9 = b9.at['uv'][:, 1]; b9.at['kind'][:, 3] = 255 * smoothstep(.12, .80, v9 / v9.max()); B.append(b9)     # (the last number: how far it goes up with the lifted half it runs into)
# the sheet that fans out from the biceps's tendon over the forearm's inner group
def fan():
    nu, nv = 20, 12; u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); a = np.array([(-1.4, -66, -10.6), (1.0, -78, -14.2), (4, -92, -17.6)]); b = np.array([tuple(fore(0, -16, 20)), tuple(fore(30, -22, 18.5)), tuple(fore(62, -20, 18.5))]); A9 = CubicSpline([0, .5, 1], a)(v.ravel()); B9 = CubicSpline([0, .5, 1], b)(v.ravel()); t = u.ravel()[:, None]; P = A9 * (1 - t) + B9 * t + (JW['n'] * 1.0 + np.array([.3, 0, 1.2]))[None] * (4 * t * (1 - t)) * 1.6
    P = P.reshape(nu + 1, nv + 1, 3); N = norm(np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1))); N *= np.sign(N[..., 2].mean()); i = (np.arange(nu)[:, None] * (nv + 1) + np.arange(nv)[None]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + nv + 1], 1), np.stack([i + 1, i + nv + 2, i + nv + 1], 1)]); V, N = P.reshape(-1, 3), N.reshape(-1, 3); t9 = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]])
    if (t9 * N[I[:, 0]]).sum() < 0: I = I[:, ::-1]
    m = Mesh(V.astype(F), I, N.astype(F)); q = len(V); m.set(uv=np.stack([v.ravel() * 26, u.ravel() * 40], 1), kind=np.stack([np.full(q, 1.), np.zeros(q), np.full(q, 90.), 255 * np.clip(np.minimum(v.ravel(), 1 - v.ravel()) * 5, 0, 1) * np.clip((1 - u.ravel()) * 3, 0, 1)], 1)); return m
SHEET = fan()
# nothing stands out of the skin but the biceps itself in its opening: what does is pressed back in, a little under it (her skin; his is thicker)
def skin(w):
    l = H_['meshes'][w][0]; a = {n: np.frombuffer(b_, dict(u8='u1', u16='<u2', s16='<i2', u32='<u4')[t], c, BASE + o).astype(float) for n, (o, c, t) in l['arrays'].items()}; J = joints(w); p = a['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1]) + np.array(l['box'][0]); on = (np.linalg.norm(p - J['s'], axis=1) < .62) & (p[:, 0] < -.09); I = a['index'].astype(int).reshape(-1, 3); I = I[on[I].all(1)]
    q = ((p - J['el']) @ J['fore'] + .04).clip(0, .08) / .08; p = J['el'] + Rotation.from_rotvec(J['hinge'][None] * (q * q * (3 - 2 * q))[:, None]).apply(p - J['el']); return tidy(Mesh(((p - J['s']) * 1000).astype(F), I))
def pressed(m, w='w', to=None):
    J = joints(w); P = m.pos.astype(float); fa = smoothstep(-15, 30, (P - J['E']) @ J['f'])[:, None]; up = J['S'] + (J['E'] - J['S']) * np.clip((P - J['S']) @ (J['E'] - J['S']) / ((J['E'] - J['S']) @ (J['E'] - J['S'])), 0, 1)[:, None]; lo = J['E'] + J['f'] * np.maximum((P - J['E']) @ J['f'], 0)[:, None]; c = up * (1 - fa) + lo * fa; d = P - c; l = np.linalg.norm(d, axis=1); d /= np.maximum(l, 1e-6)[:, None]; r = to.e.run(c.astype(F), d.astype(F), query='DISTANCE'); r = np.where(r > 1e3, 1e3, r); free = 40 * (m.at['kind'][:, 0] >= 7) * smoothstep(-88, -52, P[:, 1]) * smoothstep(90, 66, P[:, 1]) * (1 - smoothstep(.30, .75, d[:, 0])); lim = r - 3.2 - .08 * np.minimum(r, 60) + free;   # (free: the belly stands up out of its opening; its sinew at the elbow does not, nor its side towards the body: there it lay over the opening's edge)
    k = np.minimum(l, np.where(l > lim - 4, lim - 4 * np.exp(-np.maximum(l - lim + 4, 0) / 4), l)); return (c + d * k[:, None]).astype(F), float((l > lim).mean())
SK = Scene([skin('w')])
for m in B + [SHEET]: m.pos, much = pressed(m, 'w', SK); m.normals() if much > 0 else None
for k, m in enumerate(B): t = ((m.pos - JW['E']) @ JW['f'])[m.idx.reshape(-1, 3)].max(1); B[k] = tidy(Mesh(m.pos, m.idx.reshape(-1, 3)[t < 134], m.nrm, **m.at)) if (t >= 134).any() else m     # (past the opening's end nobody sees them)
say(len(B), 'bodies', sum(m.tris for m in B), 'triangles')

# ------------------------------------------------------------------------------------------ the bed --
def bed(w):
    P, I, uv, bk = relief(w); a = {k: np.array(v) for k, v in FIT[w]['arm'].items()}; A = a['wrist'] - a['shoulder']; tw = np.linalg.norm(A); te = float((a['elbow'] - a['shoulder']) @ (A / tw)); t0, t1 = .20 * te, te + .52 * (tw - te); T = t0 - .035 + uv[:, 1] * (t1 - t0 + .07); ph = np.degrees(uv[:, 0] * 5 - 2.5); tc = t0 + .46 * (t1 - t0)
    wd = np.interp(T, [t0, tc, t1], [50, 68, 52]); wd = np.where(ph < 0, np.minimum(wd, 48), wd); v = (np.abs(ph) / wd) ** 2.6 + (np.abs(T - (t0 + t1) / 2) / ((t1 - t0) / 2)) ** 2.6     # (1: the opening's last line)
    J = joints(w); fa = smoothstep(-15, 45, (P - J['E']) @ J['f']); down = smoothstep(.96, .52, v) * (1 - .62 * fa); m = Mesh(P.astype(F), I); N = m.nrm; mid = np.where(fa[:, None] > .5, J['E'] + J['f'] * np.maximum((P - J['E']) @ J['f'], 0)[:, None], J['S'] + (J['E'] - J['S']) * np.clip((P - J['S']) @ (J['E'] - J['S']) / ((J['E'] - J['S']) @ (J['E'] - J['S'])), 0, 1)[:, None]); d = mid - P; l = np.linalg.norm(d, axis=1); Q = P + d / np.maximum(l, 1e-6)[:, None] * (np.minimum(26, l * .82) * down)[:, None]
    Q = Q + N * (.5 * N1((Q / 6).astype(F)) * (1 - down))[:, None]; m = Mesh(Q.astype(F), I); m.set(uv=np.stack([uv[:, 0] * 160, uv[:, 1] * 260], 1), kind=np.stack([np.full(len(Q), 6.), np.full(len(Q), 130.), np.full(len(Q), 120.), 255 * down], 1)); o = np.zeros(m.idx.size, np.uint32); z = simplify_attr(o, m.idx.astype(np.uint32).ravel(), m.pos, np.c_[m.nrm, down].astype(F), [.3, .3, .3, .2], 3 * 3200, .5); m = tidy(Mesh(m.pos, o[:z].reshape(-1, 3).astype(np.int64), m.nrm, **m.at)); say(w, 'its bed', m.tris); return m
BED = {w: bed(w) for w in 'wm'}

# -------------------------------------------------------------- his arm: a little longer and thicker (sets/mu_arm.js does the same) --
def his(P):
    w = lambda a, b, y: smoothstep(a, b, y)[:, None]; y = P[:, 1]; t = (P - JW['E']) @ JW['f']; g = smoothstep(-15, 45, t)[:, None]; U = P + w(28, 130, y) * (JM['S'] - JW['S']) + w(-28, -105, y) * (JM['E'] - JW['E']); q = P - JW['E']; k = JM['long'] / JW['long']; V = JM['E'] + (q @ JW['f'])[:, None] * k * JM['f'] + (q @ JW['lat'])[:, None] * 1.08 * JM['lat'] + (q @ JW['n'])[:, None] * 1.08 * JM['n']; return (U * (1 - g) + V * g).astype(F)

# ----------------------------------------------------------------- what is seen, and its light --
KEYL = norm(np.array([-.45, .62, .64], F)); deep = [m for m in B if m.at['kind'][0, 0] < 7]; al = join([seen(join([m for m in B if m.at['kind'][0, 0] >= 7]), Scene(B), 60), seen(join(deep), Scene(deep), 60)]);     # (what the biceps hides comes to light when its upper half is lifted away)
say('seen', al.tris); sc = Scene(B + [SHEET, BED['w']]); m = join([al, SHEET]); bake(m, sc, KEYL, rays=110, reach=22., soft=.22, thick=5., eps=.05); even(m, 'ao', 2); even(m, 'key', 2)
for w in 'wm': other = [Mesh(his(q.pos), q.idx) for q in B] if w == 'm' else B; bake(BED[w], Scene(other + [BED[w]]), KEYL, rays=70, reach=22., soft=.22, thick=5., eps=.05); even(BED[w], 'ao', 2); even(BED[w], 'key', 2)
def packed(m, scale=260.): m.set(uv=np.clip(m.at['uv'] / scale, 0, 1)); return cache_order(m)
sh = m.at['kind'][m.idx.reshape(-1, 3)[:, 0], 0] == 1; of = lambda ok: tidy(Mesh(m.pos, m.idx.reshape(-1, 3)[ok], m.nrm, **m.at))
j = lambda J: {k: np.round(J[k], 5).tolist() if k != 'long' else round(J[k], 3) for k in ('S', 'E', 'f', 'lat', 'n', 'long', 'hinge')}
film(data_file(__file__, 'mu_arm'), meshes={'arm': packed(of(~sh)), 'sheet': packed(of(sh)), 'bed_w': packed(BED['w']), 'bed_m': packed(BED['m'])}, order=lambda m: m, meta={'scale': 260., 'w': j(JW), 'm': j(JM)})
# (how each stands to the figure's own skin: how far the front of the bodies lies before the relief's middle)
say('bodies from', al.pos.min(0).round(1), 'to', al.pos.max(0).round(1))
