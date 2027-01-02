# His hair, cropped short, laid anew on the finished data file. As it was modelled (shell_hair.py, his) it is combed from the forehead back into the nape, in masses a hand long: from outside, and with its edge three
# straight lines at the temple, it was a cap of brown clay. A barber's short cut is another thing: it grows from a whorl behind the crown, forwards on top, downwards at the sides; its locks are short and lie over one
# another like thatch, each of its own tone, dark at the roots; it is longest on top, a few millimetres at the sides, and runs out to single hairs round the ears and in the nape, where the scalp shows through. The form
# under it stays as it is (its outline is a short cut's already, and the skull's opening runs over it); what is laid anew is what the two pictures say: the fine normals and the openness of `m`, and the blue of
# `m_cloth`: up to .56 how much hair there is, from there on how dark it lies (sets/shell.js, HAIR, draws the single hairs along the same ways, WHORL). Our own numbers.
# shell.py pack ends with this step; by itself: node tools/forms/python.mjs packages/inside/src/models/shell_crop.py (once: `meta.crop`). --look <folder>: three pictures of it, nothing written; --from <file>: another file's figures
import io, gzip, json, os, struct, sys, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G, distance_transform_edt as edt; from scipy.spatial import cKDTree
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/shell.bin')
nz = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
MID = -6.2                                        # (as SETS.shell.faces.m.mid: his face's middle, mm beside the middle of the head's ball)
WHORL = dict(S=[-.14, .86, -.49], K=[.20, -.80, .57])   # (every way is a circle through these two places of the skull: from the whorl, S, to K under the chin; the same two in SETS.shell.faces.m, from and to)
# the hairline: degrees round from the front (about an upright line through the head's middle), millimetres over the brows' middle. Forehead, the corner over the temple, the temple's point, the sideburn, round the ear, the nape
LINE = [(0, 31), (14, 31), (26, 33), (34, 33), (40, 27), (44, 14), (47, 3), (52, -8), (55.5, -20), (57, -36), (58, -50), (60.5, -55), (63.5, -54), (65.5, -46), (67, -36), (72, -26), (82, -20), (94, -22), (102, -31), (107, -46), (110, -64), (113, -82), (120, -98), (132, -108), (150, -114), (180, -117)]


class Bin:   # the data file, opened: numbers and pictures by name, and back again
    def __init__(s, path):
        d = s.d = bytearray(gzip.decompress(open(path, 'rb').read())); n = struct.unpack('<I', d[4:8])[0]; s.H = json.loads(bytes(d[8:8 + n])); s.base = (8 + n + 3) // 4 * 4
    def mesh(s, k):
        m = s.H['meshes'][k][0]; A = m['arrays']; T = dict(u16=np.uint16, s16=np.int16, u8=np.uint8, u32=np.uint32); get = lambda q: np.frombuffer(bytes(s.d[s.base + A[q][0]:s.base + A[q][0] + A[q][1] * np.dtype(T[A[q][2]]).itemsize]), T[A[q][2]])
        P = get('position').reshape(-1, 3) / 65535. * np.array(m['box'][1]) + np.array(m['box'][0]); e = get('aN').reshape(-1, 2) / 32767.; N = np.c_[e, 1 - abs(e).sum(1)]; t = np.clip(-N[:, 2], 0, 1); N[:, 0] -= np.sign(N[:, 0]) * t; N[:, 1] -= np.sign(N[:, 1]) * t; return P, nz(N), get('aUv').reshape(-1, 2) / 65535., get('index').reshape(-1, 3).astype(int)
    def pic(s, k): o = s.H['images'][k]; return np.asarray(Image.open(io.BytesIO(bytes(s.d[s.base + o[0]:s.base + o[0] + o[1]]))))
    def put(s, k, a, **o):
        b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', method=6, **o); b = b.getvalue(); q = s.H['images'][k]; was = q[1]; s.d[s.base + q[0]:s.base + q[0] + q[1]] = bytes(q[1]); s.d += bytes(-(len(s.d) - s.base) % 4); q[0] = len(s.d) - s.base; q[1] = len(b); s.d += b; print(k, was // 1024, 'kB, now', len(b) // 1024)
    def save(s, path): j = json.dumps(s.H, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(s.d[s.base:]), 9, mtime=0); open(path, 'wb').write(z); print('shell.bin', len(z) // 1024, 'kB')


def drawn(S, A, T, shape, Z=None):   # triangles drawn into a picture (S: their corners in it), their corners' numbers evened between; with Z the nearest wins
    O = np.zeros((*shape, A.shape[1]), np.float32); D = np.full(shape, -1e9); h, w = shape
    for a, b, c in T:
        (x0, y0), (x1, y1), (x2, y2) = S[a], S[b], S[c]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        u0, u1, v0, v1 = max(0, int(min(x0, x1, x2))), min(w, int(max(x0, x1, x2)) + 2), max(0, int(min(y0, y1, y2))), min(h, int(max(y0, y1, y2)) + 2)
        if u1 <= u0 or v1 <= v0: continue
        X, Y = np.meshgrid(np.arange(u0, u1) + .5, np.arange(v0, v1) + .5); v = ((X - x0) * (y2 - y0) - (x2 - x0) * (Y - y0)) / d; u = ((x1 - x0) * (Y - y0) - (X - x0) * (y1 - y0)) / d; on = (v > -.02) & (u > -.02) & (u + v < 1.02)
        if Z is not None: z = (1 - u - v) * Z[a] + v * Z[b] + u * Z[c]; on &= z > D[v0:v1, u0:u1]
        else: z = np.zeros_like(X)
        if on.any(): D[v0:v1, u0:u1][on] = z[on]; O[v0:v1, u0:u1][on] = ((1 - u - v)[..., None] * A[a] + v[..., None] * A[b] + u[..., None] * A[c])[on]
    return O, D > -1e8


def way(p):   # which way the hair lies at each place (mm from the ball's middle)
    d = nz(p); S, K = nz(np.array(WHORL['S'])), nz(np.array(WHORL['K'])); a, b = d - K, d - S; return nz(-a / (a * a).sum(1)[:, None] + b / (b * b).sum(1)[:, None])


def crop(B, seed=5):
    k = 'm'; P, N, uv, I = B.mesh(k); X = B.H['meta'][k]; C = np.array(X['balls']['head'][0][:3]); R = np.array(X['axes']).reshape(3, 3); q = (P - C) @ R.T * 1000; f = q - [MID, 0, 0]; near = np.linalg.norm(q, axis=1) < 158; T = I[near[I].all(1)]; W = 2048; rg = np.random.default_rng(seed)
    T = T[(f[T][:, :, 1].mean(1) > -150)]; use = np.unique(T)
    # the head without any lock on it: each corner looks the way those within a finger's breadth do
    t = cKDTree(q[use]); w_, j = t.query(q[use], k=160); w_ = np.exp(-.5 * (w_ / 9.) ** 2); base = np.zeros_like(N); base[use] = nz((w_[..., None] * N[use][j]).sum(1)); lip_ = (sm(20, 28, f[use][:, 1]) * sm(56, 44, f[use][:, 1]) * sm(60, 72, f[use][:, 2]))[:, None]; base[use] = nz(base[use] * (1 - .62 * lip_) + .62 * lip_ * nz((q[use] * [1, .55, 1])) @ R)   # (over the brow it was modelled as a quiff with a hollow under it: a fringe has none)
    O, on = drawn(uv * W, np.c_[q, N, base].astype(np.float32), T, (W, W)); ys, xs = np.where(on); p = O[ys, xs, :3].astype(float); n0, n1 = nz(O[ys, xs, 3:6].astype(float)), nz(O[ys, xs, 6:9].astype(float)); ff = p - [MID, 0, 0]; nf = n1 @ R.T   # (p, ff, nf: the head's own frame)
    # how far behind the hairline, mm over the skin itself
    az = lambda v: np.degrees(np.arctan2(abs(v[:, 0]), v[:, 2] + 5)); L = np.array(LINE, float); s = np.r_[0, np.cumsum(np.hypot(np.diff(L[:, 0]) * 1.2, np.diff(L[:, 1])))]; from scipy.interpolate import PchipInterpolator as PI; z_ = np.linspace(0, s[-1], 700); la, ly = PI(s, L[:, 0])(z_), PI(s, L[:, 1])(z_); M, A = [], []
    a_ = az(ff); tree = {}
    for side in (-1, 1):
        wob = 1.5 * np.sin(z_ * .11 + side) + .9 * np.sin(z_ * .27 + 2 * side) + .5 * np.sin(z_ * .71 + side * 3); h = np.where(np.sign(ff[:, 0]) == side)[0]; t2 = cKDTree(np.c_[a_[h] * 1.2, ff[h, 1]]); _, j = t2.query(np.c_[la * 1.2, ly + wob]); M.append(p[h][j])
        A.append((side, np.c_[la, ly + wob]))
    far = cKDTree(np.concatenate(M)).query(p)[0]; up = np.zeros(len(p), bool)
    for side, l in A:   # inside or out: the line is one loop with the crown in it
        h = np.where(np.sign(ff[:, 0]) == side)[0]; x, y = a_[h], ff[h, 1]; l = np.r_[l, [[180.1, -117], [180.1, 300], [-.1, 300], [-.1, 31]]]; odd = np.zeros(len(h), bool)
        for (x0, y0), (x1, y1) in zip(l, np.roll(l, -1, 0)):
            if y0 != y1: odd ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
        up[h] = odd
    far = np.where(up, far, -far); y, z = ff[:, 1], ff[:, 2]
    # short: 0 on top, 1 at the sides and behind; how soon it is full; how full it gets
    short = sm(46, 6, y) * sm(70, 40, z); nape = sm(-40, -95, y) * sm(-10, -40, z); side = sm(20, -5, y) * sm(60, 50, z) * sm(-30, 0, z); front = sm(44, 30, a_) * (y > 10); run = 9 + 4 * short + 26 * nape; full = 1 - .10 * short - .10 * nape - .22 * sm(-22, -40, y) * sm(5, 25, z); dens = np.clip((far + 1.5) / run, 0, 1) ** .85 * full * (far > -1.5)
    # the locks: roots strewn evenly, closer where it is shorter
    room = lambda i: 3.5 - 1.4 * short[i]; cand = rg.permutation(np.where(far > -.5 + 2.5 * front)[0]); gap = room(cand); got = []; grid = {}
    for i, g in zip(cand, gap):
        c = tuple((p[i] // 4).astype(int)); ok = True
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    for j in grid.get((c[0] + dx, c[1] + dy, c[2] + dz), ()):
                        e = p[i] - p[j]
                        if e @ e < g * g: ok = False; break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: grid.setdefault(c, []).append(i); got.append(i)
    got = np.array(got); F = way(p); tp = cKDTree(p); e = .30; t1 = nz(F - nf * (F * nf).sum(1)[:, None]); t2 = np.cross(nf, t1); H = np.zeros((3, len(p))); tone = np.zeros(len(p)); big = np.sin(p @ [.09, .05, .07] + 1) * np.sin(p @ [-.05, .11, .06])
    for i in got:
        S_ = short[i]; n = nf[i]; turn = rg.normal(0, .30 - .10 * S_) + .22 * big[i]; a = t1[i] * np.cos(turn) + t2[i] * np.sin(turn); b = np.cross(n, a); l = (20 - 11 * S_ - 1.5 * nape[i]) * rg.uniform(.75, 1.35); w = (3.1 - 1.55 * S_) * rg.uniform(.65, 1.4); h = (1.35 - .95 * S_ - .15 * nape[i]) * rg.uniform(.7, 1.3) * min(1., .35 + .65 * max(far[i], 0) / run[i]); sit = rg.uniform(0, .55) * h; l = min(l, max(6, far[i] + rg.uniform(-2.5, 6))) if front[i] > .5 else l; bend = rg.normal(0, .25)   # (a fringe ends where it was cut, a lock here, a lock there)
        gr = rg.integers(2, 5); ph = rg.uniform(0, 6.28); own = rg.uniform(0, 1); tilt = rg.uniform(-.35, .35)
        J = np.array(tp.query_ball_point(p[i] + a * l * .4, l * .75 + w)); r = p[J] - p[i]; J = J[abs(r @ n) < 9]
        if not len(J): continue
        for m, o in enumerate((None, t1, t2)):
            r = p[J] - p[i] + (0 if o is None else e * o[J]); u = (r @ a) / l; v = r @ b - bend * l * .25 * np.clip(u, 0, 2) ** 2; qq = (u + .2) / 1.2; half = w * np.sqrt(np.clip(1 - np.clip((qq - .45) / .55, 0, 1) ** 1.8, 0, 1)) * np.clip(qq / .2, 0, 1); k_ = (qq > 0) & (qq < 1) & (abs(v) < half)
            if not k_.any(): continue
            x = v[k_] / half[k_]; g = qq[k_]; bump = 1 - abs(x) ** 2.2; y_ = sit + h * bump ** .7 * (.25 + .85 * g) * (1 + tilt * x) - .16 * h * (.5 + .5 * np.cos(np.pi * gr * x + ph)) * np.minimum(1, 3 * bump); i_ = J[k_]; win = y_ > H[m, i_]; H[m, i_[win]] = y_[win]
            if m == 0: tone[i_[win]] = ((.16 + .84 * own) * (.36 + .64 * g ** .8) * (.80 + .20 * bump))[win]
    bare_ = H[0] <= 0; H[:, bare_] = .10; tone[bare_] = .30   # (between two locks lies another, lower one: a hole was a black dot)
    print('locks', len(got), 'dots', len(p), 'dots a mm', round(float(np.sqrt(len(p) / 1.0)) / 260, 2)); over = front * sm(-9, -7, far) * ~bare_; take = np.maximum(np.clip(dens * 1.6, 0, 1) * sm(-1.5, 3, far), over); H *= take   # (over: the fringe's own locks hang over the line)
    nw = nz(nf - ((H[1] - H[0]) / e)[:, None] * t1 - ((H[2] - H[0]) / e)[:, None] * t2)
    pad = np.zeros((W, W)); pad[ys, xs] = H[0]; wt = np.zeros((W, W)); wt[ys, xs] = 1; lo = (G(pad, 4) / np.maximum(G(wt, 4), 1e-3))[ys, xs]; ao = np.clip(1 + (H[0] - lo) * .55, .45, 1.12)
    patch = sum(np.sin(p @ (nz(rg.normal(0, 1, 3)) * w_) + rg.uniform(0, 6.28)) for w_ in (.35, .45, .55, .62, .7, .8, .9)) / 7 ** .5; tone = np.clip(tone * np.clip(1 + (H[0] - lo) * (.6 + .8 * short), .4, 1.4) * (1.06 + .24 * patch) + .08, 0, 1)   # (patch: hands of locks a centimetre across, a little paler or darker)
    # into the two pictures: where hair is or was. The brows keep theirs
    pic = B.pic(k).copy(); cl = B.pic(k + '_cloth').copy(); brow = (z > 42) & (y < 0) & (abs(ff[:, 0]) < 61); old = cl[np.clip(ys // 2, 0, 1023), np.clip(xs // 2, 0, 1023), 2] / 255.; ear = sm(70, 74, abs(ff[:, 0])) * sm(-26, -34, y) * sm(-104, -98, y) * sm(36, 32, z) * sm(-32, -26, z) * (1 - sm(-4, 0, far))
    wasp = np.zeros((W, W)); wasp[ys, xs] = old * ~brow; wasp = (G(wasp, 7) / np.maximum(G(wt, 7), 1e-3))[ys, xs]; mix = np.maximum(sm(.01, .12, wasp), sm(-5, -.5, far)) * ~brow * (1 - ear); print('of it laid anew', round(float(mix.mean()), 2))
    nw = nw @ R; D = nw - n0; E = np.sign(D) * np.sqrt(np.clip(abs(D), 0, 1)) * .5 + .5; a8 = pic[ys, xs].astype(float) / 255; opn = np.clip(np.maximum(a8[:, 3], .78 * take + a8[:, 3] * (1 - take)) * (1 - take + take * ao), 0, 1); m_ = mix[:, None]; a8[:, :3] = a8[:, :3] * (1 - m_) + E * m_; a8[:, 3] = a8[:, 3] * (1 - mix) + opn * mix
    hang = over * (.30 + .62 * sm(-6.5, 0, far)); solid = sm(.66, .86, np.maximum(dens, hang)); blue = (.16 + .40 * np.clip(np.maximum(dens, hang) / .80, 0, 1)) * (1 - solid) + (.57 + .43 * (1 - tone)) * solid; blue = np.where(brow, old, blue * ((far > -1.5) | (over > 0)) * (1 - ear))   # (from .57 on the darker the higher: so that what thins out at the edge runs through the pale end, not through the dark one)
    full2 = np.zeros((W, W, 5), np.float32); full2[..., :4] = pic / 255.; full2[ys, xs, :4] = a8; bl = np.zeros((W, W), np.float32); bl[ys, xs] = blue; gap, (gi, gj) = edt(~on, return_indices=True); edge = (gap > 0) & (gap < 5) & (np.zeros((W, W), bool) | (on[gi, gj])); full2[edge, :4] = full2[gi[edge], gj[edge], :4]; bl[edge] = bl[gi[edge], gj[edge]]; touched = on | edge
    b2 = (bl * touched).reshape(W // 2, 2, W // 2, 2).sum((1, 3)) / np.maximum(touched.reshape(W // 2, 2, W // 2, 2).sum((1, 3)), 1); t2_ = touched.reshape(W // 2, 2, W // 2, 2).any((1, 3)); cl[t2_, 2] = np.round(np.clip(b2[t2_], 0, 1) * 255).astype(np.uint8)
    return np.round(np.clip(full2[..., :4], 0, 1) * 255).astype(np.uint8), cl, (q, f, N, uv, T, R)


def views(pic, cl, G_, out, name='crop'):   # three pictures of it in a plain light, to judge it by before the story is opened
    q, f, N, uv, T, R = G_; ims = []; n = 620; sc = 2.9; hair = np.array([.42, .33, .24]) ** 2.2; skin = np.array([.80, .62, .51]) ** 2.2
    for ax, dr in (([0, 0, -1], [1, 0, 0]), ([.80, 0, -.60], [.60, 0, .80]), ([-1, 0, 0], [0, 0, -1])):
        ax, dr = np.array(ax, float), np.array(dr, float); S = np.c_[n / 2 + sc * (f @ ax), n / 2 - 35 - sc * f[:, 1]]; O, on = drawn(S, np.c_[uv, N @ R.T, f].astype(np.float32), T, (n, n), f @ dr); u, v = O[..., 0], O[..., 1]; W = len(pic); s = pic[np.clip((v * W).astype(int), 0, W - 1), np.clip((u * W).astype(int), 0, W - 1)] / 255.; e = s[..., :3] * 2 - 1; e = e * abs(e); nn = nz(O[..., 2:5] + e @ R.T); w = len(cl); b = cl[np.clip((v * w).astype(int), 0, w - 1), np.clip((u * w).astype(int), 0, w - 1), 2] / 255.
        h = sm(.16, .56, b)[..., None]; l = .30 * s[..., 3:] * (.6 + .4 * nn[..., 1:2]) + .95 * np.clip(nn @ nz(ax * -.5 + [0, .75, 0] + dr * .55), 0, 1)[..., None]; tn = (1.55 - 1.20 * np.clip((b - .57) / .43, 0, 1) ** 2)[..., None]; c = (skin * (1 - h) + hair * tn * h) * l * 1.25; c[~on] = .25; ims.append((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
    Image.fromarray(np.concatenate(ims, 1)).save(os.path.join(out, name + '.png'))


def put(path=FILE, src=None):
    B = Bin(src or path)
    if B.H['meta'].get('crop'): print('shell_crop: done before'); return
    pic, cl, _ = crop(B); B.put('m', pic, quality=90, exact=True, alpha_quality=86); B.put('m_cloth', cl, quality=92); B.H['meta']['crop'] = 1; B.save(path)
if __name__ == '__main__':
    o = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
    if o('--look'): B = Bin(o('--from') or FILE); pic, cl, g = crop(B); views(pic, cl, g, o('--look'))
    else: put(FILE, o('--from'))
