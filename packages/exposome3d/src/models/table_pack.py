"""Puts the breakfast table together for the page: data/table.bin (notes/table.md). Its shapes in one mesh, its colours, the four lights that were baked, the light a glass of water gathers, the smoke and the steam.
usage: TABLE_WORK=<folder> python table_pack.py"""
import io, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
import numpy as np, numba, fut, kit
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from table_kit import *
TAU = 2 * np.pi
lo = np.load(os.path.join(WORK, 'lo.npz')); info = json.load(open(os.path.join(WORK, 'info.json'))); parts = info['parts']; NAMES = [n for n in parts if n + '.V' in lo]; LW = 2048
B = {k: np.load(os.path.join(WORK, f'bake-{k}.npy')).astype(np.float32) for k in ('dawn', 'risesky', 'risesun', 'candle', 'stove', 'sun')}
def each(a, name): x, y, w, h = [int(round(v * a.shape[0] / LW)) for v in parts[name]['rect']]; return (slice(max(0, y - 3), y + h + 3), slice(max(0, x - 3), x + w + 3))
for k, a in B.items():   # light goes a little way into fruit and wax before it comes out again
    for n in NAMES:
        s = parts[n]['soft'] * a.shape[0] / 1024
        if s > 0:
            q = each(a, n)
            for c, m in enumerate((1.5, 1., .6)): a[q + (c,)] = gaussian_filter(a[q + (c,)], s * m, mode='nearest')

# ------------------------------------------------------------------ what a glass of water does with the light that goes through it --
R0, R1 = GR[0][0], GR[1][0]; GH = GR[1][1]; GS = (R1 - R0) / GH
@numba.njit(cache=True)
def medium(x, y, z):
    r = np.sqrt(x * x + z * z); o = R0 + GS * y
    if y < 0 or y > GH or r > o: return 1.0
    if y > GBASE and r < o - GWALL: return 1.333 if y < GWATER else 1.0
    return 1.50
@numba.njit(cache=True)
def through(p, d):
    """One ray through the glass; gives where it leaves for good (as a point), its new direction, and what is left of it."""
    x, y, z = p; a, b, c = d; w = 1.
    for step in range(14):
        best = 9.; nx = ny = nz = 0.
        for k in range(2):   # the outer and the inner wall: r = q + s y
            q = R0 - (GWALL if k else 0.); A = a * a + c * c - GS * GS * b * b; Bq = x * a + z * c - GS * b * (q + GS * y); C = x * x + z * z - (q + GS * y) ** 2; D = Bq * Bq - A * C
            if D > 0 and abs(A) > 1e-9:
                for s in (-1., 1.):
                    t = (-Bq + s * np.sqrt(D)) / A
                    if 1e-6 < t < best:
                        yy = y + t * b
                        if (GBASE if k else 0.) <= yy <= GH: best = t; hx, hz = x + t * a, z + t * c; l = np.sqrt(hx * hx + hz * hz); m = np.sqrt(1 + GS * GS); nx, ny, nz = hx / l / m, -GS / m, hz / l / m
        for yy in (0., GBASE, GWATER, GH):
            if abs(b) > 1e-9:
                t = (yy - y) / b
                if 1e-6 < t < best:
                    hx, hz = x + t * a, z + t * c; r = np.sqrt(hx * hx + hz * hz)
                    if r <= R0 + GS * yy: best = t; nx, ny, nz = 0., 1., 0.
        if best > 8: return x, y, z, a, b, c, w, step
        e = 2e-6; n1 = medium(x + (best - e) * a, y + (best - e) * b, z + (best - e) * c); n2 = medium(x + (best + e) * a, y + (best + e) * b, z + (best + e) * c); x += best * a; y += best * b; z += best * c
        if n1 != n2:
            cs = a * nx + b * ny + c * nz
            if cs > 0: nx, ny, nz = -nx, -ny, -nz
            else: cs = -cs
            h = n1 / n2; k = 1 - h * h * (1 - cs * cs)
            if k <= 0: a += 2 * cs * nx; b += 2 * cs * ny; c += 2 * cs * nz   # (all of it thrown back)
            else: ct = np.sqrt(k); f = .5 * (((n1 * cs - n2 * ct) / (n1 * cs + n2 * ct)) ** 2 + ((n1 * ct - n2 * cs) / (n1 * ct + n2 * cs)) ** 2); w *= 1 - f; a, b, c = h * a + (h * cs - ct) * nx, h * b + (h * cs - ct) * ny, h * c + (h * cs - ct) * nz
            l = np.sqrt(a * a + b * b + c * c); a /= l; b /= l; c /= l
        x += 2 * e * a; y += 2 * e * b; z += 2 * e * c
    return x, y, z, a, b, c, 0., 99
@numba.njit(cache=True)
def shine(P, D, W, out, Mx, lift, straight):
    n = out.shape[0]; lost = 0
    for i in range(len(P)):
        r = through(P[i], D[i]); hit = r[7] > 0
        if not hit: continue
        if straight: x, y, z = P[i]; a, b, c = D[i]; w = 1.
        else: x, y, z, a, b, c, w, _ = r
        if b >= -1e-3 or w <= 0: lost += 1; continue
        t = (lift - y) / b; X = x + t * a + GLASS[0]; Z = z + t * c + GLASS[2]; u = (Mx[0, 0] * X + Mx[0, 1] * Z + Mx[0, 2]) * n - .5; v = (Mx[1, 0] * X + Mx[1, 1] * Z + Mx[1, 2]) * n - .5; j = int(np.floor(u)); k = int(np.floor(v)); f = u - j; g = v - k
        if 1 <= j < n - 2 and 1 <= k < n - 2: q = W[i] * w; out[k, j] += q * (1 - f) * (1 - g); out[k, j + 1] += q * f * (1 - g); out[k + 1, j] += q * (1 - f) * g; out[k + 1, j + 1] += q * f * g
    return lost
v, U = lo['cloth.V'], lo['cloth.U']; flat = (np.abs(v[:, 1] - T) < .02) & (np.hypot(v[:, 0] - GLASS[0], v[:, 2] - GLASS[2]) < .5); A_ = np.stack([v[flat, 0], v[flat, 2], np.ones(flat.sum())], 1); CLOTH = np.linalg.lstsq(A_, U[flat], rcond=None)[0].T; print('the cloth from above to its chart: at most', np.abs(A_ @ CLOTH.T - U[flat]).max() * LW, 'pixels off')
v, U = lo['top.V'], lo['top.U']; WOOD = np.linalg.lstsq(np.stack([v[:, 0], v[:, 2], np.ones(len(v))], 1), U, rcond=None)[0].T; rect = lambda n: (lambda q: [q[0] / LW, q[1] / LW, (q[0] + q[2]) / LW, (q[1] + q[3]) / LW])(parts[n]['rect'])
v, U = lo['wall.V'], lo['wall.U']; q = np.stack([(v - PW) @ UW, (v - PW) @ VW, np.ones(len(v))], 1); WALLM = np.linalg.lstsq(q, U, rcond=None)[0].T
def caustic():
    r = np.random.default_rng(3); lift = -.0066 + .0015; n = 3000000; gx, gy, gz = GLASS + [0, .0066, 0]; G0 = np.array([gx, gy, gz]); out = []
    area = abs(np.linalg.det(CLOTH[:, :2]))   # chart per unit of cloth
    def open_(p, d):   # does the ray from the window plane pass between its bars and stiles
        t = ((PW - p) @ NW) / (d @ NW); h = p + t[:, None] * d - PW; u, w = np.abs(h @ UW), np.abs(h @ VW); return (u < HW - .4 * STILE) & (w < HH - .4 * STILE) & (u > BAR) & (np.abs(h @ VW) > BAR)
    # the sun: a sheet of rays square to it, over the glass
    x, y, z = frame(-SUN); a = r.uniform(-.24, .24, (n, 2)); c0 = np.array([0, GH / 2, 0]); d = SUN + .0079 * np.sqrt(r.random(n))[:, None] * (lambda f: np.cos(f)[:, None] * x + np.sin(f)[:, None] * y)(r.uniform(0, TAU, n)); d = norm(d); P = c0 + a[:, :1] * x + a[:, 1:] * y - .8 * d; ok = open_(P + G0, d); S = 2048; o1, o2 = np.zeros((S, S)), np.zeros((S, S)); w = np.full(ok.sum(), .48 * .48 / n * 9. / np.pi * area * S * S); shine(P[ok], d[ok], w, o1, CLOTH, lift, False); shine(P[ok], d[ok], w, o2, CLOTH, lift, True); out.append((o1, o2))
    # the sky in the window: from anywhere in it to anywhere in a ball round the glass
    u, w_ = r.uniform(-HW + .02, HW - .02, n), r.uniform(-HH + .02, HH - .02, n); P = win(u, w_, 0.) - G0; to = c0 - P; L = np.linalg.norm(to, axis=1, keepdims=True); k = .165 / L; cm = np.sqrt(1 - k ** 2); ct = 1 - r.random((n, 1)) * (1 - cm); f = r.uniform(0, TAU, n)[:, None]; zz = to / L; xx = norm(np.cross(zz, [0., 1, 0])); yy = np.cross(zz, xx); st = np.sqrt(1 - ct ** 2); d = ct * zz + st * (np.cos(f) * xx + np.sin(f) * yy); ok = (np.abs(u) > BAR) & (np.abs(w_) > BAR); om = 2 * np.pi * (1 - cm[:, 0]); S = 1024; W_ = (d @ NW) * om * (2 * HW - .04) * (2 * HH - .04) / n / np.pi * area * S * S; o1, o2 = np.zeros((S, S)), np.zeros((S, S)); shine(P[ok] + .3 * d[ok] * 0, d[ok], W_[ok], o1, CLOTH, lift, False); shine(P[ok], d[ok], W_[ok], o2, CLOTH, lift, True); out.append((o1, o2)); return out
(s1, s2), (d1, d2) = caustic(); full = 9. / np.pi * -SUN[1]
print('the glass: of the sun', round(float(s1.sum() / s2.sum()), 2), 'goes on to the cloth, of the sky', round(float(d1.sum() / d2.sum()), 2))
q = each(B['sun'], 'cloth'); m = np.zeros((2048, 2048), bool); m[q] = True; sh = np.clip(gaussian_filter(s2, 1.5) / full, 0, 1); B['sun'] = np.where(m[..., None], B['sun'] * (1 - sh)[..., None] + gaussian_filter(s1, 1.1)[..., None], B['sun'])
m = np.zeros((1024, 1024), bool); m[each(B['dawn'], 'cloth')] = True
for k, g in (('dawn', 1.), ('risesky', 1.)): B[k] = np.where(m[..., None], np.maximum(B[k] + g * gaussian_filter(.94 * d1 - d2, 2.2)[..., None], .15 * B[k]), B[k])

# the wall begins a little under the opening's rounded edge: the places of the chart that lie there (and a texel round them, more above it, where the rounded edge hangs over) got no light, and take it from beside them
from scipy.ndimage import distance_transform_edt
for k in B:
    n = B[k].shape[0]; px = 1 / (WALLM[0, 0] * (512 if k in ('candle', 'stove') else n)); y, x = np.mgrid[:n, :n]; ab = np.linalg.solve(WALLM[:, :2], np.stack([(x.ravel() + .5) / n - WALLM[0, 2], (y.ravel() + .5) / n - WALLM[1, 2]])).reshape(2, n, n); d = np.maximum(np.abs(ab[0]) - (HW + .012 + SPLAY), ab[1] - (HH + .012 + .055)) - np.where(ab[1] > HH, .024, 0); inside = np.zeros((n, n), bool); inside[each(B[k], 'wall')] = True
    dark = inside & (d < .004 + 1.5 * px) & (ab[1] > -HH - .01); ok = inside & ~dark; i = distance_transform_edt(~ok, return_distances=False, return_indices=True); B[k] = np.where(dark[..., None], B[k][i[0], i[1]], B[k])

# and the edge itself, the last rows of the opening's upper side, dips in and out of the wall it is let into: where it lay under the plaster it is as light as the rest of the edge near it
from scipy.ndimage import percentile_filter
for k in B:
    n = B[k].shape[0]
    U = lo['revt.U'] * n; x0, x1, y1 = int(U[:, 0].min()), int(np.ceil(U[:, 0].max())), U[:, 1].max(); q = (slice(int(y1 - 3.5 * n / 1024), int(y1) + 4), slice(max(0, x0 - 2), x1 + 3)); a = B[k][q]; w = max(5, a.shape[1] // 4)
    B[k][q] = np.maximum(a, np.stack([gaussian_filter(percentile_filter(a[..., c], 82, size=(1, w), mode='nearest'), (0, w / 5), mode='nearest') for c in range(3)], -1))

# ------------------------------------------------------------------ pictures: how much light, and beside it, corner by corner, its colour --
LUM = np.array([.30, .55, .15], np.float32); TOP = dict(dawn=1., risesky=1., risesun=.5, candle=1.6, stove=1., sun=4.5)
def webp(a, q): f = io.BytesIO(); Image.fromarray(a).save(f, 'WEBP', quality=q, method=6); return f.getvalue()
def grey(k, q, size=None):
    a = B[k] @ LUM
    if size: s = a.shape[0] // size; a = a.reshape(size, s, size, s).mean((1, 3))
    return webp(np.clip(255 * np.sqrt(np.clip(a / TOP[k], 0, 1)) + .5, 0, 255).astype(np.uint8), q)
def tint(k, U):   # the colour of the light round about, 1 grey
    a = B[k]; s = 1024 / a.shape[0]; o = []; g = [gaussian_filter(a[..., c], 5) for c in range(3)]; u = [U[:, 1] * a.shape[0] - .5, U[:, 0] * a.shape[0] - .5]; c = np.stack([map_coordinates(x, u, order=1, mode='nearest') for x in g], 1); return np.clip(c / np.maximum(c @ LUM, 1e-5)[:, None], 0, 2)
V, N, F, at, o = [], [], [], {k: [] for k in ('uv', 'uv2', 'col', 'rough', 'ao', 'key', 'thin', 'kind', 'td', 'tr')}, 0
for n in NAMES:
    v, f, U, G, Mm = lo[n + '.V'], lo[n + '.F'], lo[n + '.U'], lo[n + '.G'], lo[n + '.M']; k = len(v); V.append(v); N.append(lo[n + '.N']); F.append(f + o); o += k; a = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum(); e1, e2 = U[f[:, 1]] - U[f[:, 0]], U[f[:, 2]] - U[f[:, 0]]; ppu = np.sqrt(np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]).sum() / a)
    paint = n + '.U2' in lo; at['uv'].append(U); at['uv2'].append(lo[n + '.U2'] if paint else np.full((k, 2), 1021.5 / 1024)); at['col'].append(np.ones((k, 3)) if paint else lo[n + '.C']); at['rough'].append(lo[n + '.R']); at['ao'].append(Mm[:, 0]); at['key'].append(Mm[:, 1]); at['thin'].append(Mm[:, 2])
    # grain: which tile, how many tiles to the light map's width (as a power), how deep, what kind of thing
    at['kind'].append(np.tile([G[0], np.round(16 * np.log2(max(G[1] / ppu, 1))), np.round(255 * G[2]), parts[n]['kind']], (k, 1))); at['td'].append(np.concatenate([tint('dawn', U) / 2, Mm[:, 3:]], 1)); at['tr'].append(np.concatenate([tint('risesun', U) / 2, np.full((k, 1), G[3])], 1))
m = kit.Mesh(np.concatenate(V), np.concatenate(F), np.concatenate(N)); m.at = {k: np.concatenate(v) for k, v in at.items()}; m = fut.order(m); fut.order = lambda q: q; b8 = lambda a: np.clip(np.round(np.asarray(a) * 255), 0, 255).astype(np.uint8)
arr = dict(uv2=np.round(np.clip(m.at.pop('uv2'), 0, 1) * 65535).astype(np.uint16), td=b8(m.at.pop('td')), tr=b8(m.at.pop('tr')))
# outside: the hillside in its two lights (red, green), their colours small beside it, and the branch (how much is covered, how bright)
rgb = lambda a: (255 * np.clip(np.concatenate([a, .5 * a[..., :1] * 0 + a[..., 1:2]], -1), 0, 1) + .5).astype(np.uint8); vw = np.load(os.path.join(WORK, 'view.npz')); lossless = lambda a: (lambda f: (Image.fromarray(a).save(f, 'WEBP', lossless=True, method=6), f.getvalue())[1])(io.BytesIO())
out_ = {'view': webp(rgb(vw['lum']), 84), 'viewc': webp((255 * vw['col'] + .5).astype(np.uint8), 95), 'tree': webp(rgb(np.load(os.path.join(WORK, 'tree.npy'))), 86), 'treeb': webp(rgb(np.load(os.path.join(WORK, 'treeb.npy'))), 84)}; print({k: len(v) for k, v in out_.items()})
paint = np.load(os.path.join(WORK, 'paint.npy')); pic = {'paint': webp(np.clip(255 * np.sqrt(np.clip(paint, 0, 1)) + .5, 0, 255).astype(np.uint8), 88), 'dawn': grey('dawn', 90), 'sky': grey('risesky', 86), 'bounce': grey('risesun', 84, 512), 'candle': grey('candle', 90, 512), 'stove': grey('stove', 88, 512), 'sun': grey('sun', 84), **out_}
meta = dict(top=TOP, cloth=CLOTH.tolist(), wall=WALLM.tolist(), wood=WOOD.tolist(), clothR=rect('cloth'), woodR=rect('top'), wallR=rect('wall'), level=info['level'], burnt=info['burnt'], T=T, PW=PW.tolist(), TH=float(TH), HW=HW, HH=HH, BAR=BAR, STILE=STILE, WALL=WALL, SUN=SUN.tolist(), FP=FP.tolist(), FN=FN.tolist(), FS=list(FS), lemon=LEMON.tolist(), wick=WICK.tolist(), glass=[*GLASS.tolist(), R0, R1, GH, GWALL, GBASE, GWATER], cup=CUP.tolist(), floor=FLOOR, tree=list(TREE), view=[*VX, *VY], viewT=vw['top'].tolist(), sun=list(VSUN))
# ------------------------------------------------------------------ smoke and steam: rows let go one after another, each followed as it ages --
for k, (dr, da) in dict(smoke=(1, 1), steam=(1, 1)).items():
    f = os.path.join(WORK, k + '.npz')
    if not os.path.exists(f): continue
    d = np.load(f)
    whole = ~np.isnan(d['P'][:, -1]).any((1, 2)); n = len(whole) if whole.all() else int(np.argmin(whole)); print(k, n, 'rows of', len(whole), 'followed to the end')
    if n < 40: continue
    P = d['P'][:n:dr, ::da].astype(float); c = P[:, 1].mean(1, keepdims=True); P[:, 0] = np.where(np.isnan(P[:, 0]), P[:, 1] - c + (np.array([0, .32, 0]) if k == 'smoke' else c * [1, 0, 1] + [0, .15, 0]), P[:, 0]); m_ = P.shape[2]; ok = ~np.isnan(P).any((2, 3))
    for i in range(P.shape[0]):   # (what was never reached stays where it was last)
        for j in range(P.shape[1]):
            if not ok[i, j]: P[i, j] = P[i, j - 1] if j else P[max(0, i - 1), j]
    if k == 'smoke':   # it leaves the wick's glowing tip as one thread, under two millimetres wide, and has its full width only once the air folds it: the rows drawn in about their middles while they are young
        a_ = np.arange(P.shape[1]) * float(d['out']); w_ = .20 + .80 * ss(.22, .95, a_); c = P.mean(2, keepdims=True); P = c + (P - c) * w_[None, :, None, None]; P[..., 1] -= (.32 * np.exp(-a_ / .05))[None, :, None]; m0 = P[:, 0].mean(1, keepdims=True); P[:, 0] -= m0 * [1, 0, 1]
    q = np.round(P / 40 * 4096).astype(np.int32); dq = q.copy(); dq[:, 1:] = q[:, 1:] - q[:, :-1]; dq[:, 2:] = q[:, 2:] - 2 * q[:, 1:-1] + q[:, :-2]; dq = np.clip(dq, -32767, 32767).astype(np.int16); arr[k] = np.ascontiguousarray(dq.transpose(3, 1, 0, 2)); meta[k] = [P.shape[0], P.shape[1], m_, float(d['every']) * dr, float(d['out']) * da]
fut.write('table', {'still': m}, arr, pic, meta)
