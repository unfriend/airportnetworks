"""Where the arm ends when the person has gone from it: data/shell_end.bin (sets/shell.js, SEAM). Over one's own room the two figures leave by one plane that moves from their far side up to the arm; its last place,
between shoulder and chest, and the picture of what is cut there.
usage: node tools/forms/python.mjs packages/inside/src/models/shell_end.py [--look <folder>]      after every new form of a figure (shell.py w, m); the hair and the sheets do not matter
The plane is ours, fitted to the crease round the shoulder of each figure: in front the groove between deltoid and chest, below the armpit, behind the deltoid's back edge. What lies on it is drawn here, after textbook
sections through the shoulder (sagittal, through the middle of the upper arm's round head); no scan, no picture of a person: the head of the bone with its gristle, the shoulder's roof over it, the four muscles that hold
it, the deltoid round them all, arms' muscles, artery, vein and nerves in the fat of the armpit."""
import os, sys, io, json, numpy as np; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms')); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.append(HERE)
from kit import film, data_file, smoothstep as sm
from shell_crop import Bin
from PIL import Image
from scipy.ndimage import distance_transform_edt as EDT, gaussian_filter as G, label
from scipy.spatial import cKDTree
# tilt: how far the plane's normal is turned from her side to the front, degrees (so turned the plane looks past whoever stands before the arm); lean: how far it leans out at the top; at: the armpit's highest place,
# metres from the joint (x and z of the figure, y under the joint); back: how far from there towards the arm; up: how far over the armpit it begins to bend away from the arm
SEAM = dict(w=dict(tilt=27, lean=.09, at=(-.1500, -.075, -.018), back=-.0035, up=.022), m=dict(tilt=27, lean=.12, at=(-.1620, -.088, -.008), back=-.011, up=.028))
# the bone's head, mm from the joint in the plane (forwards, up), its radius; the fat under the skin: over the shoulder, in the armpit
BODY = dict(w=dict(head=(3, 13), r=21.5, fat=(4.6, 9.0)), m=dict(head=(3, 16), r=25.0, fat=(3.2, 6.0)))
W, MM, LOW = 512, .385, 9     # the picture (and, `_rim`, how far within its outline a dot lies: 128 and 20 a millimetre): dots, millimetres a dot, and how far its middle lies under the joint, mm
unit = lambda v: v / np.linalg.norm(v)
B, FIT = Bin(data_file(__file__, 'shell')), json.load(open(os.path.join(HERE, 'fit.json')))

def plane(k):
    q, f = SEAM[k], FIT[k]['arm']; S = np.array(f['shoulder']); a = np.radians(q['tilt']); h = np.array([np.cos(a), 0, np.sin(a)]); n = unit(h + [0, q['lean'], 0])
    at = np.array([q['at'][0], S[1] + q['at'][1], q['at'][2]]); d = at @ n + q['back']; e1 = unit(np.array([0, 0, 1.]) - n * n[2]); e2 = np.cross(e1, n); e2 *= np.sign(e2[1]); return n, d, at, S + n * (d - S @ n) - e2 * LOW * .001, e1, e2

def beyond(k, P, arm, cloth, off=-.05):     # metres beyond what stays; the same words as in sets/shell.js, GONE
    n, d, at, *_ = plane(k); y = P[..., 1] - at[1]; b = np.maximum(0, .002 - y); w = sm(.35, .65, arm); rest = np.maximum(cloth, (1 - sm(-.004, .008, y)) * (1 - w)); s = P @ n - d - 10 * np.maximum(0, SEAM[k]['up'] - np.maximum(y, -.012)) ** 2 * (1 - rest) * w * float(off <= 0); return s - (max(off, 0) * (1 - rest) + (off - (.25 + .40 * float(1 - sm(0, .10, off))) * np.minimum(b, .5)) * rest) - 2 * b * w * (1 - cloth)

def face(k):
    """What one sees from beyond the plane, straight on to it: which dots show the inside of what stays."""
    P, N, uv, I = B.mesh(k); q = B.H['meshes'][k][0]['arrays']['aBake']; arm = np.frombuffer(bytes(B.d[B.base + q[0]:B.base + q[0] + q[1]]), np.uint8).reshape(-1, 4)[:, 1] / 255.; C = B.pic(k + '_cloth')[:, :, 0] / 255.; h = len(C); cloth = sm(.44, .56, C[(uv[:, 1] * h).astype(int).clip(0, h - 1), (uv[:, 0] * h).astype(int).clip(0, h - 1)])
    n, d, at, O, e1, e2 = plane(k); F = beyond(k, P, arm, cloth); S = np.c_[(P - O) @ e1, -((P - O) @ e2)] * 1000 / MM + W / 2; Z = P @ n; T = I[(F[I].min(1) < 0) & ((abs(S[I] - W / 2) < W * .7).all(-1)).all(-1)]; A = np.c_[P, arm, cloth]; D = np.full((W, W), -1e9); M = np.zeros((W, W), np.int8)
    for t in T:
        (x0, y0), (x1, y1), (x2, y2) = S[t]; e = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(e) < 1e-9: continue
        u0, u1, v0, v1 = max(0, int(min(x0, x1, x2))), min(W, int(max(x0, x1, x2)) + 2), max(0, int(min(y0, y1, y2))), min(W, int(max(y0, y1, y2)) + 2)
        if u1 <= u0 or v1 <= v0: continue
        X, Y = np.meshgrid(np.arange(u0, u1) + .5, np.arange(v0, v1) + .5); v = ((X - x0) * (y2 - y0) - (x2 - x0) * (Y - y0)) / e; u = ((x1 - x0) * (Y - y0) - (X - x0) * (y1 - y0)) / e; on = (v > -.01) & (u > -.01) & (u + v < 1.01); z = (1 - u - v) * Z[t[0]] + v * Z[t[1]] + u * Z[t[2]]; on &= z > D[v0:v1, u0:u1]
        if not on.any(): continue
        V = (1 - u - v)[..., None] * A[t[0]] + v[..., None] * A[t[1]] + u[..., None] * A[t[2]]; on &= beyond(k, V[..., :3], V[..., 3], V[..., 4]) < 0; D[v0:v1, u0:u1][on] = z[on]; M[v0:v1, u0:u1][on] = 1 if e > 0 else 2     # (1: its back; the picture stands on its head)
    a = M == 1; b = M == 2; l, c = label(a if a[W // 2 - 70:W // 2 - 20, W // 2].mean() > .5 else b); s = l[W // 2 - 50, W // 2]; return G((l == s).astype(float), 1.0) > .5

def cells(X, Y, size, seed, stretch=None):     # bundles side by side: how far from the seam between two, and a number of each its own
    r = np.random.default_rng(seed); m = int(210 / size); g = np.stack(np.meshgrid(np.arange(-m // 2, m // 2), np.arange(-m // 2, m // 2)), -1).reshape(-1, 2) * size + r.uniform(-.42, .42, (m * m if m % 2 == 0 else (m // 2 - (-m // 2)) ** 2, 2)) * size
    q = np.stack([X, Y], -1).reshape(-1, 2); D, I = cKDTree(g).query(q, k=2, workers=-1); return ((D[:, 1] - D[:, 0]) * .5).reshape(X.shape), r.uniform(0, 1, len(g))[I[:, 0]].reshape(X.shape)
def noise(size, seed, n=3):
    r = np.random.default_rng(seed); o = 0
    for i in range(n): o = o + G(r.normal(size=(W, W)), size / MM / 2 ** i, mode='wrap') * (size / MM / 2 ** i) * 3.5 / 2 ** i
    return o * .5
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
SKIN, CUTIS, FAT, FATD, WALL, RED, DARK, FILM, GRISTLE, SHELL, MARROW, PALE = (rgb(h) for h in ('d9ae96', 'd8b39b', 'd9b27c', 'c6975e', 'e0c8a4', '83362d', '5f231e', 'b78a76', 'c9cdc8', 'dccaa8', 'b0805c', 'd8c6ae'))

def section(k):
    """The picture: x forwards, y up (mm from the bone's head); k9 the figure's own size."""
    M = face(k); Y, X = np.mgrid[0:W, 0:W]; X, Y = (X + .5 - W / 2) * MM, (W / 2 - Y - .5) * MM - LOW; q = BODY[k]; hx, hy = q['head']; x, y = X - hx, Y - hy; r = np.hypot(x, y); a = np.degrees(np.arctan2(y, x)); K = q['r'] / 21.5; IN = EDT(M) * MM; n1, n2, n3 = noise(9, 1), noise(3.2, 2), noise(1.2, 3)
    low = sm(-34 * K, -62 * K, y); fat = q['fat'][0] + (q['fat'][1] - q['fat'][0]) * np.maximum(low, .55 * sm(-60, -140, np.where(a > 0, a - 360, a)) * sm(0, -30, y)) + 1.1 * n1; col = np.zeros((W, W, 3)); put = lambda c, w: col.__setitem__(slice(None), col * (1 - w[..., None]) + (c if np.ndim(c) == 3 else np.broadcast_to(c, col.shape)) * w[..., None]); edge = lambda d, s=.35: np.clip(.5 - d / s, 0, 1)
    # fat: lobules in thin paler walls
    c1, i1 = cells(X + 1.1 * n2, Y + 1.1 * n1, 4.4, 11); c2, i2 = cells(X + .5 * n3, Y, 1.9, 12); f = FATD + (FAT - FATD) * (.45 + .55 * i1)[..., None] * (.85 + .15 * i2)[..., None]; f = f + (WALL - f) * (.34 * np.exp(-c1 / .34) + .10 * np.exp(-c2 / .25))[..., None]; fatty = f; put(f, np.ones((W, W)))
    def meat(size, seed, sx=1., turn=0.):     # flesh cut across: bundles, pale seams, each bundle a little lighter or darker, its fibres as a fine grain
        t = np.radians(turn); u, v = X * np.cos(t) + Y * np.sin(t), -X * np.sin(t) + Y * np.cos(t); g1, j1 = cells(u * sx + 1.6 * n2, v + 1.6 * noise(3.4, seed), size * 1.7, seed); g2, j2 = cells(u * sx + .7 * n3, v + .5 * n2, size * .55, seed + 1); m = DARK + (RED - DARK) * (.42 + .36 * j1 + .24 * (j2 - .5) + .10 * n1)[..., None]; return m + (FILM - m) * (.34 * np.exp(-g1 / .30) * np.clip(.6 + .5 * n1, .15, 1) + .07 * np.exp(-g2 / .20))[..., None]
    def part(d, size, seed, sx=1., turn=0., rim=.5, film=.55): put(WALL * .93, edge(d - rim)); put(meat(size, seed, sx, turn), edge(d)); put(FILM, film * np.exp(-(d / .35) ** 2))
    oval = lambda cx, cy, rx, ry, t, bend=0., g=1.: (lambda u, v: (np.sqrt(((u) / rx) ** 2 + ((v - bend * (u / rx) ** 2 * ry) / ry) ** 2) - 1) * min(rx, ry) * K * g)(((x / K / g - cx) * np.cos(np.radians(t)) + (y / K / g - cy) * np.sin(np.radians(t))), (-(x / K / g - cx) * np.sin(np.radians(t)) + (y / K / g - cy) * np.cos(np.radians(t)))) + .55 * n2 + .5 * n1
    R = q['r']
    # the deltoid: from in front over the top to the back, right under the fat; its inner side lies round what holds the joint, and it runs out below, in front sooner than behind
    full = np.where(a < -90, a + 360, a); inner = R + (11.5 + 3.5 * np.cos(np.radians(full - 88)) ** 2 * sm(40, 80, full) * sm(150, 110, full)) * K + .9 * n1; dl = np.maximum(fat - IN, inner - r); ends = np.minimum(full + 47, 226 - full); dl = np.maximum(dl, IN - fat - 46 * K * sm(-6, 62, ends) ** 1.2)
    part(dl, 3.1, 21, 1.25, 0)
    sept = np.abs(((full + 7 * n1 + 5 * np.sin(r / 5)) / 21 + .5) % 1 - .5) * 21 * np.radians(1) * r; put(FILM * 1.04, .55 * np.exp(-(sept / .42) ** 2) * edge(dl + .6) * sm(-.35, .5, n1))     # (the sheets of sinew that run into it)
    # round the joint: behind it the muscle that turns the arm out, above it the one that lifts it, in front the one that turns it in: all sinew where they reach the bone
    part(oval(-29, -9, 8.5, 17, 9, 0), 2.6, 31, 1, 30); part(oval(-25.5, -31, 7.2, 8.4, 20), 2.3, 33); part(oval(27.5, -6, 5.6, 17.5, -8), 2.5, 35, 1, 10); part(oval(-3, 29, 17, 5.2, 4, -.35), 2.4, 37, 1, 0)
    cuff = np.maximum(r - (R + 3.4 * K + .35 * n1), R - r); put(PALE, edge(cuff)); put(PALE * .86, .22 * edge(cuff) * (.5 + .5 * np.sin(np.radians(a) * 90 + 3 * n2)))
    # the shoulder's roof: a flat bone over it, spongy inside
    roof = oval(-1, 42.5 if k == 'w' else 41, 17.5, 5.0, 3, -.30); roof = np.maximum(roof, 3.0 - (IN - fat * .55)); g3, j3 = cells(X + .5 * n3, Y + .5 * n2, 1.35, 41); mar = MARROW + (SHELL - MARROW) * (.75 * np.exp(-g3 / .20))[..., None] * .8 + (j3[..., None] - .5) * .05; put(WALL, edge(roof - .7)); put(SHELL, edge(roof)); put(mar, edge(roof + 1.25, .6))
    # the head of the arm's bone: gristle on its outer face, a thin hard shell, a fine honeycomb that is denser towards the joint
    hd = r - R; put(GRISTLE * .80, edge(hd - .25)); put(GRISTLE, edge(hd)); gr = 2.3 * K * sm(-60, -20, np.degrees(np.arcsin(np.clip(y / np.maximum(r, 1), -1, 1)))) + .2; put(SHELL, edge(hd + gr)); g4, j4 = cells((X + .6 * n3) * (1 + .15 * np.cos(np.radians(a))), Y + .6 * n2, 1.5, 43); deep = sm(0, R * .9, -hd); hon = MARROW * (1.02 - .12 * deep)[..., None] + (SHELL - MARROW) * ((.80 - .30 * deep) * np.exp(-g4 / .19))[..., None] + (j4[..., None] - .5) * .05; put(hon, edge(hd + gr + 1.0, .7)); put(SHELL * .96, .35 * np.exp(-((y / K + 7 - .10 * x / K + .9 * n2) / .55) ** 2) * edge(hd + gr + 1.2))     # (where it once grew)
    # under the joint: behind, the long head of the muscle that stretches the arm and the broad one from the back; in front the two slender ones to the forearm and the bone; the chest's sinew before them
    g = 1.06 if k == 'w' else 1.22     # (they fill the arm below it, his thicker one the more)
    fold = lambda a0, a1, deep: np.maximum(np.maximum(fat * .75 - IN, IN - fat * .75 - deep * K * np.clip(sm(a0, a0 + 16, full) * sm(a1, a1 - 16, full), 0, 1) ** .6), np.maximum(a0 - full, full - a1) * .3)
    part(fold(-86, -38, 10.5), 2.4, 59, 1, 20); part(fold(212, 262, 12.5), 2.6, 53, 1, -20)     # (the chest's own in the fold before the armpit, the broad one from the back in the fold behind it)
    part(oval(-15, -38, 10.5, 9.0, 25, 0, g), 2.3, 51); part(oval(12.5, -38, 7.6, 11.0, -12, 0, g), 2.2, 55); part(oval(21.0, -33.5, 4.0, 9.5, 8, 0, g), 2.0, 57)
    def ring(cx, cy, ro, ri, wall, hole, sq=1.): d = np.hypot((x / K / g - cx), (y / K / g - cy) / sq) * K; put(WALL, edge(d - ro * K - .45)); put(wall, edge(d - ro * K)); put(hole, edge(d - ri * K))
    ring(-.5, -50.5, 3.3, 2.1, PALE, rgb('4a1512')); ring(6.0, -55.0, 3.6, 3.0, rgb('93686a'), rgb('351a22'), .72)
    for cx, cy, ro in ((-5.2, -46.0, 1.9), (2.0, -44.0, 2.1), (-6.0, -54.5, 1.8), (4.6, -49.0, 1.5)):
        ring(cx, cy, ro, ro - .35, rgb('cdb58a'), rgb('dfcfa6')); g5, j5 = cells(X, Y, .95, 61); put(rgb('cdb58a'), edge(np.hypot(x / K / g - cx, y / K / g - cy) * K - (ro - .3) * K) * np.exp(-g5 / .12) * .7)
    # the skin, a line of two kinds: the pale cutis, and outermost what one sees of it from outside
    put(CUTIS, edge(IN - 1.9 - .15 * n2)); put(SKIN * .93, edge(IN - .5)); out = ~M; i = EDT(out, return_indices=True)[1]; col = col[i[0], i[1]]
    # calm: one even light, a breath of shade where things lie side by side, and no colour that shouts
    grey = (col * [.35, .45, .20]).sum(-1, keepdims=True); col = grey + (col - grey) * .86; h = G(grey[..., 0], .8); gy, gx = np.gradient(h); col = np.clip(col * (1 + .9 * (gy * .8 - gx * .6))[..., None], 0, 1); return np.round(col * 255).astype(np.uint8), M

if __name__ == '__main__':
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else ''; I, meta, L = {}, {}, []
    for k in 'wm':
        c, M = section(k); b = io.BytesIO(); Image.fromarray(c).save(b, 'WEBP', quality=82, method=6); I[k] = b.getvalue(); D = (EDT(M) - EDT(~M)) * MM + .4 + .8 * sm(W / 2 - ((plane(k)[2] - plane(k)[3]) @ plane(k)[5] * 1000 + 4) / MM, W / 2 - (plane(k)[2] - plane(k)[3]) @ plane(k)[5] * 1000 / MM, np.arange(W) + .5)[:, None]; D = D.reshape(W // 2, 2, W // 2, 2).mean((1, 3)); b = io.BytesIO(); Image.fromarray(np.round(128 + 20 * D).clip(0, 255).astype(np.uint8)).save(b, 'WEBP', quality=90, method=6); I[k + '_rim'] = b.getvalue(); n, d, at, O, e1, e2 = plane(k); meta[k] = dict(n=n.round(5).tolist(), d=round(float(d), 5), pit=round(float(at[1]), 5), up=SEAM[k]['up'], o=O.round(5).tolist(), e1=e1.round(5).tolist(), e2=e2.round(5).tolist()); L.append(np.where(M[..., None], c, c // 4)); print(k, 'the face', round(M.sum() * MM * MM / 100), 'cm2')
    # (the outline a hair wider than what is cut, and more so at the armpit, where the arm's own skin stands before it: between the two one saw through)
    film(data_file(__file__, 'shell_end'), images=I, meta=dict(**meta, wide=W * MM / 1000))
    if look: Image.fromarray(np.hstack(L)).save(os.path.join(look, 'end.png'))
